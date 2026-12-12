import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Headphones,
  HelpCircle,
  Keyboard,
  ListChecks,
  Puzzle,
  RotateCcw,
  Snail,
  Sparkles,
  TextCursorInput,
  Volume2,
  XCircle,
} from 'lucide-react';
import { Category, LearningDirection, VocabItem } from '../types';
import { getVocabForDirection } from '../data/curriculum';
import { WordIllustration } from './WordIllustration';
import { WordBreakdownBar } from './WordBreakdownPopover';
import { evaluateTurkishResponse, speakText } from '../utils/speech';
import { getTargetLangCode, getUiText, resolveVocabItem } from '../utils/i18n';

type QuizSubMode = 'keuze' | 'zin' | 'bouwen' | 'luister' | 'typen';

interface QuizModeProps {
  direction: LearningDirection;
  category: Category;
  words: VocabItem[];
  currentIndex?: number;
  onIndexChange?: (nextIndex: number) => void;
  onCorrectAnswer: (wordId: string, xp: number) => void;
  onWrongAnswer?: (wordId: string) => void;
  onListenAudio: () => void;
}

const TURKISH_CHARS = ['ç', 'ğ', 'ı', 'İ', 'ö', 'ş', 'ü'];
const DUTCH_CHARS = ['ij', 'ui', 'eu', 'oe', 'ë', 'é', 'ï'];

function buildSentenceBlank(targetWord: string, exampleTarget: string): {
  sentenceWithBlank: string;
  missingToken: string;
} {
  const base = targetWord.split('/')[0].trim();
  const escaped = base.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const regex = new RegExp(`\\b${escaped}[a-zA-ZçğıİöşüÇĞÖŞÜëéï]*`, 'i');
  const match = exampleTarget.match(regex);

  if (match && match[0]) {
    return {
      sentenceWithBlank: exampleTarget.replace(match[0], '_______'),
      missingToken: match[0],
    };
  }

  const tokens = exampleTarget.split(' ');
  let longest = tokens[0] || base;
  for (const t of tokens) {
    const clean = t.replace(/[.,!?]/g, '');
    if (clean.length > longest.replace(/[.,!?]/g, '').length) {
      longest = t;
    }
  }
  const cleanMissing = longest.replace(/[.,!?]/g, '');
  return {
    sentenceWithBlank: exampleTarget.replace(cleanMissing, '_______'),
    missingToken: cleanMissing,
  };
}

function splitSentenceWords(sentence: string): string[] {
  // Take first clause if separated by | or →
  const primary = sentence.split('|')[0].split('→')[0].trim();
  return primary
    .replace(/[.,!?"]/g, '')
    .split(/\s+/)
    .filter(Boolean);
}

export const QuizMode: React.FC<QuizModeProps> = ({
  direction,
  category,
  words,
  currentIndex,
  onIndexChange,
  onCorrectAnswer,
  onWrongAnswer,
  onListenAudio,
}) => {
  const ui = getUiText(direction);
  const isTr = direction === 'tr-nl';
  const targetLang = getTargetLangCode(direction);
  const helperKeys = isTr ? DUTCH_CHARS : TURKISH_CHARS;

  const [subMode, setSubMode] = useState<QuizSubMode>('keuze');
  const [internalIdx, setInternalIdx] = useState(currentIndex ?? 0);
  const idx = typeof currentIndex === 'number' ? currentIndex : internalIdx;

  const setIdx = (next: number) => {
    const wrapped = ((next % words.length) + words.length) % words.length;
    setInternalIdx(wrapped);
    onIndexChange?.(wrapped);
  };

  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [typedValue, setTypedValue] = useState('');
  const [result, setResult] = useState<'idle' | 'correct' | 'wrong'>('idle');
  const [showHint, setShowHint] = useState(false);
  const [streak, setStreak] = useState(0);

  // Sentence Builder state
  const [builtIndices, setBuiltIndices] = useState<number[]>([]);

  const rawWord = words[idx % words.length] || words[0];
  const currentWord = useMemo(
    () => resolveVocabItem(rawWord, direction),
    [rawWord, direction]
  );

  // Reset per-question interaction state whenever word or subMode changes
  useEffect(() => {
    setSelectedOption(null);
    setTypedValue('');
    setResult('idle');
    setShowHint(false);
    setBuiltIndices([]);
  }, [currentWord.id, subMode]);

  const sentenceData = useMemo(
    () => buildSentenceBlank(currentWord.target, currentWord.exampleTarget),
    [currentWord]
  );

  const sentenceTokens = useMemo(
    () => splitSentenceWords(currentWord.exampleTarget),
    [currentWord]
  );

  const shuffledTokens = useMemo(() => {
    const indexed = sentenceTokens.map((word, i) => ({ word, origIdx: i }));
    const seed = idx + currentWord.id.length * 13;
    return [...indexed].sort((a, b) => {
      const ha = (a.word.charCodeAt(0) * 37 + a.origIdx * 17 + seed) % 101;
      const hb = (b.word.charCodeAt(0) * 37 + b.origIdx * 17 + seed) % 101;
      return ha - hb;
    });
  }, [sentenceTokens, idx, currentWord.id]);

  // Options for Woordkeuze, Zin aanvullen, and Luister-dictee
  const options = useMemo(() => {
    const targetAnswer =
      subMode === 'zin'
        ? sentenceData.missingToken
        : subMode === 'luister'
        ? currentWord.native
        : currentWord.target.split('/')[0].trim();

    const allVocab = getVocabForDirection(direction);
    const pool = words.length >= 4 ? words : allVocab;
    const distractors: string[] = [];
    let cursor = (idx + 1) % pool.length;
    let safety = 0;

    while (distractors.length < 3 && safety < pool.length * 2) {
      safety++;
      const candidate = resolveVocabItem(pool[cursor], direction);
      cursor = (cursor + 1) % pool.length;
      const label =
        subMode === 'luister'
          ? candidate.native
          : candidate.target.split('/')[0].trim();
      if (
        candidate.id !== currentWord.id &&
        label.toLowerCase() !== targetAnswer.toLowerCase() &&
        !distractors.includes(label)
      ) {
        distractors.push(label);
      }
    }

    const all = [targetAnswer, ...distractors];
    const seed = idx + currentWord.id.length;
    return all.sort((a, b) => {
      const ha = (a.charCodeAt(0) * 31 + seed * 7) % 97;
      const hb = (b.charCodeAt(0) * 31 + seed * 7) % 97;
      return ha - hb;
    });
  }, [currentWord, words, idx, subMode, sentenceData, direction]);

  const expectedAnswer =
    subMode === 'zin'
      ? sentenceData.missingToken
      : subMode === 'luister'
      ? currentWord.native
      : subMode === 'bouwen'
      ? sentenceTokens.join(' ')
      : currentWord.target.split('/')[0].trim();

  const advanceNext = () => {
    setIdx(idx + 1);
  };

  const handleChooseOption = (opt: string) => {
    if (result !== 'idle') return;
    setSelectedOption(opt);
    const isCorrect = opt.toLowerCase() === expectedAnswer.toLowerCase();
    if (isCorrect) {
      setResult('correct');
      setStreak((s) => s + 1);
      speakText(
        subMode === 'zin' ? currentWord.exampleTarget : currentWord.target.split('/')[0].trim(),
        targetLang
      );
      onListenAudio();
      onCorrectAnswer(currentWord.id, 15);
    } else {
      setResult('wrong');
      setStreak(0);
      onWrongAnswer?.(currentWord.id);
    }
  };

  const handleCheckSentenceBuild = () => {
    if (result !== 'idle' || builtIndices.length === 0) return;
    const builtSentence = builtIndices.map((i) => shuffledTokens[i].word).join(' ');
    const targetSentence = sentenceTokens.join(' ');
    const evalRes = evaluateTurkishResponse(builtSentence, [targetSentence]);

    if (evalRes.passed) {
      setResult('correct');
      setStreak((s) => s + 1);
      speakText(currentWord.exampleTarget, targetLang);
      onListenAudio();
      onCorrectAnswer(currentWord.id, 20);
    } else {
      setResult('wrong');
      setStreak(0);
      onWrongAnswer?.(currentWord.id);
    }
  };

  const handleCheckTyped = (e: React.FormEvent) => {
    e.preventDefault();
    if (!typedValue.trim() || result !== 'idle') return;

    const accepted = currentWord.target.split('/').map((s) => s.trim());
    const evalRes = evaluateTurkishResponse(typedValue, accepted);

    if (evalRes.passed) {
      setResult('correct');
      setStreak((s) => s + 1);
      speakText(accepted[0], targetLang);
      onListenAudio();
      onCorrectAnswer(currentWord.id, 20);
    } else {
      setResult('wrong');
      setStreak(0);
      onWrongAnswer?.(currentWord.id);
    }
  };

  return (
    <div style={{ maxWidth: 700, margin: '0 auto' }}>
      {/* 5 Exercise Sub-modes */}
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          gap: 7,
          marginBottom: 14,
          justifyContent: 'center',
        }}
      >
        <button
          className={`quick-chip ${subMode === 'keuze' ? 'primary' : ''}`}
          style={{ padding: '8px 12px', fontSize: 12.5 }}
          onClick={() => setSubMode('keuze')}
        >
          <ListChecks size={14} /> {ui.quiz.choice}
        </button>
        <button
          className={`quick-chip ${subMode === 'zin' ? 'primary' : ''}`}
          style={{ padding: '8px 12px', fontSize: 12.5 }}
          onClick={() => setSubMode('zin')}
        >
          <TextCursorInput size={14} /> {ui.quiz.fillBlank}
        </button>
        <button
          className={`quick-chip ${subMode === 'bouwen' ? 'primary' : ''}`}
          style={{ padding: '8px 12px', fontSize: 12.5 }}
          onClick={() => setSubMode('bouwen')}
        >
          <Puzzle size={14} /> {isTr ? 'Cümle kur' : 'Zin bouwen'}
        </button>
        <button
          className={`quick-chip ${subMode === 'luister' ? 'primary' : ''}`}
          style={{ padding: '8px 12px', fontSize: 12.5 }}
          onClick={() => {
            setSubMode('luister');
            speakText(currentWord.target.split('/')[0].trim(), targetLang);
            onListenAudio();
          }}
        >
          <Headphones size={14} /> {isTr ? 'Dinle & Seç' : 'Luister'}
        </button>
        <button
          className={`quick-chip ${subMode === 'typen' ? 'primary' : ''}`}
          style={{ padding: '8px 12px', fontSize: 12.5 }}
          onClick={() => setSubMode('typen')}
        >
          <Keyboard size={14} /> {ui.quiz.typeWord}
        </button>
      </div>

      <div className="lesson-card">
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: 12,
          }}
        >
          <span className="mono-label">
            {ui.quiz.questionCount((idx % words.length) + 1, words.length)}
          </span>
          {streak > 0 && (
            <span
              className="mono-label"
              style={{
                background: 'var(--yellow-soft)',
                color: '#7A5400',
                padding: '3px 10px',
                borderRadius: 999,
                fontWeight: 700,
              }}
            >
              {ui.quiz.streak(streak)}
            </span>
          )}
        </div>

        {/* Visual (hidden in audio-first Listening mode until answered!) */}
        {subMode !== 'luister' && (
          <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 10 }}>
            <WordIllustration
              name={currentWord.illustration}
              emoji={currentWord.emoji}
              bg={category.softBg}
              size={104}
            />
          </div>
        )}

        {/* MODE 1: WOORDKEUZE */}
        {subMode === 'keuze' && (
          <>
            <span className="mono-label">{ui.quiz.pickPrompt}</span>
            <h2 className="serif-title" style={{ fontSize: 30, marginTop: 4 }}>
              {currentWord.native}
            </h2>
            <div style={{ marginTop: 10 }}>
              <button
                className="btn-soft"
                style={{ fontSize: 12.5, padding: '6px 12px' }}
                onClick={() => {
                  speakText(expectedAnswer, targetLang);
                  onListenAudio();
                }}
              >
                <Volume2 size={14} /> {ui.quiz.listenHint}
              </button>
            </div>

            <div className="quiz-options-grid">
              {options.map((opt) => {
                const isSelected = selectedOption === opt;
                const isRight = opt.toLowerCase() === expectedAnswer.toLowerCase();
                let cls = 'quiz-option';
                if (result !== 'idle') {
                  if (isRight) cls += ' correct';
                  else if (isSelected) cls += ' wrong';
                }
                return (
                  <button key={opt} className={cls} onClick={() => handleChooseOption(opt)}>
                    <span>{opt}</span>
                  </button>
                );
              })}
            </div>
          </>
        )}

        {/* MODE 2: ZIN AANVULLEN */}
        {subMode === 'zin' && (
          <>
            <span className="mono-label">{ui.quiz.fillPrompt}</span>
            <div
              style={{
                background: 'var(--bg-cream)',
                borderRadius: 20,
                padding: '16px 18px',
                marginTop: 10,
                border: '1.5px solid var(--border-soft)',
              }}
            >
              <div className="serif-title" style={{ fontSize: 22, lineHeight: 1.35 }}>
                {result === 'correct'
                  ? currentWord.exampleTarget
                  : sentenceData.sentenceWithBlank}
              </div>
              <div style={{ fontSize: 14, color: 'var(--ink-muted)', marginTop: 6 }}>
                &ldquo;{currentWord.exampleNative}&rdquo;
              </div>
            </div>

            <div style={{ marginTop: 10 }}>
              <button
                className="btn-soft"
                style={{ fontSize: 12.5, padding: '6px 12px' }}
                onClick={() => {
                  speakText(currentWord.exampleTarget, targetLang);
                  onListenAudio();
                }}
              >
                <Volume2 size={14} /> {ui.quiz.listenSentence}
              </button>
            </div>

            <div className="quiz-options-grid">
              {options.map((opt) => {
                const isSelected = selectedOption === opt;
                const isRight = opt.toLowerCase() === expectedAnswer.toLowerCase();
                let cls = 'quiz-option';
                if (result !== 'idle') {
                  if (isRight) cls += ' correct';
                  else if (isSelected) cls += ' wrong';
                }
                return (
                  <button key={opt} className={cls} onClick={() => handleChooseOption(opt)}>
                    <span>{opt}</span>
                  </button>
                );
              })}
            </div>
          </>
        )}

        {/* MODE 3: ZIN BOUWEN (Sentence Builder with Word Tiles!) */}
        {subMode === 'bouwen' && (
          <>
            <span className="mono-label">
              {isTr
                ? 'KELİMELERİ DOĞRU SIRAYA KOYARAK CÜMLEYİ KUR'
                : 'ZET DE WOORDBLOKKEN IN DE JUISTE VOLGORDE'}
            </span>
            <div style={{ fontSize: 17, fontWeight: 700, marginTop: 8 }}>
              &ldquo;{currentWord.exampleNative}&rdquo;
            </div>
            <div style={{ marginTop: 8 }}>
              <button
                className="btn-soft"
                style={{ fontSize: 12.5, padding: '6px 12px' }}
                onClick={() => {
                  speakText(currentWord.exampleTarget, targetLang);
                  onListenAudio();
                }}
              >
                <Volume2 size={14} /> {ui.quiz.listenSentence}
              </button>
            </div>

            {/* Constructed sentence dropzone */}
            <div
              style={{
                minHeight: 62,
                background: '#FFFFFF',
                border: '1.5px dashed var(--border-ink)',
                borderRadius: 18,
                padding: '12px 14px',
                marginTop: 14,
                display: 'flex',
                flexWrap: 'wrap',
                gap: 8,
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              {builtIndices.length === 0 ? (
                <span style={{ fontSize: 13, color: 'var(--ink-soft)' }}>
                  {isTr
                    ? 'Aşağıdaki kelimelere sırayla dokun...'
                    : 'Tik op de woordblokken hieronder...'}
                </span>
              ) : (
                builtIndices.map((shuffledPos, posInBuilt) => (
                  <button
                    key={`${shuffledPos}-${posInBuilt}`}
                    type="button"
                    disabled={result !== 'idle'}
                    onClick={() =>
                      setBuiltIndices((prev) => prev.filter((_, i) => i !== posInBuilt))
                    }
                    style={{
                      background: 'var(--yellow)',
                      border: '1.5px solid var(--ink)',
                      borderRadius: 14,
                      padding: '8px 13px',
                      fontSize: 15,
                      fontWeight: 700,
                    }}
                  >
                    {shuffledTokens[shuffledPos]?.word}
                  </button>
                ))
              )}
            </div>

            {/* Available word tiles */}
            <div
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                gap: 8,
                justifyContent: 'center',
                marginTop: 14,
              }}
            >
              {shuffledTokens.map((tok, sIdx) => {
                const used = builtIndices.includes(sIdx);
                return (
                  <button
                    key={`${tok.word}-${sIdx}`}
                    type="button"
                    disabled={used || result !== 'idle'}
                    onClick={() => setBuiltIndices((prev) => [...prev, sIdx])}
                    style={{
                      background: used ? 'rgba(31,30,28,0.06)' : '#FFFFFF',
                      color: used ? 'transparent' : 'var(--ink)',
                      border: `1.5px solid ${used ? 'transparent' : 'var(--border-ink)'}`,
                      borderRadius: 14,
                      padding: '8px 14px',
                      fontSize: 15,
                      fontWeight: 700,
                      cursor: used ? 'default' : 'pointer',
                    }}
                  >
                    {tok.word}
                  </button>
                );
              })}
            </div>

            {result === 'idle' && (
              <div style={{ display: 'flex', gap: 8, justifyContent: 'center', marginTop: 16 }}>
                <button
                  type="button"
                  className="btn-soft"
                  onClick={() => setBuiltIndices([])}
                >
                  <RotateCcw size={14} /> {isTr ? 'Temizle' : 'Wis'}
                </button>
                <button
                  type="button"
                  className="btn-coral"
                  disabled={builtIndices.length !== shuffledTokens.length}
                  onClick={handleCheckSentenceBuild}
                >
                  {ui.quiz.checkAnswer}
                </button>
              </div>
            )}
          </>
        )}

        {/* MODE 4: LUISTER-DICTEE (Audio-First Listening Comprehension!) */}
        {subMode === 'luister' && (
          <>
            <span className="mono-label">
              {isTr
                ? 'DİNLE VE DOĞRU ANLAMI SEÇ (METİNSİZ!)'
                : 'LUISTER EN KIES DE JUISTE BETEKENIS (ZONDER TEKST!)'}
            </span>
            <div style={{ display: 'flex', justifyContent: 'center', gap: 10, margin: '18px 0 8px' }}>
              <button
                className="btn-coral"
                style={{ padding: '14px 24px', fontSize: 16 }}
                onClick={() => {
                  speakText(currentWord.target.split('/')[0].trim(), targetLang, false);
                  onListenAudio();
                }}
              >
                <Volume2 size={20} /> {ui.learn.listen}
              </button>
              <button
                className="btn-soft"
                onClick={() => {
                  speakText(currentWord.target.split('/')[0].trim(), targetLang, true);
                  onListenAudio();
                }}
              >
                <Snail size={18} /> {ui.learn.slow}
              </button>
            </div>
            {result !== 'idle' && (
              <div className="serif-title" style={{ fontSize: 26, marginTop: 6 }}>
                {currentWord.target}
              </div>
            )}

            <div className="quiz-options-grid">
              {options.map((opt) => {
                const isSelected = selectedOption === opt;
                const isRight = opt.toLowerCase() === expectedAnswer.toLowerCase();
                let cls = 'quiz-option';
                if (result !== 'idle') {
                  if (isRight) cls += ' correct';
                  else if (isSelected) cls += ' wrong';
                }
                return (
                  <button key={opt} className={cls} onClick={() => handleChooseOption(opt)}>
                    <span>{opt}</span>
                  </button>
                );
              })}
            </div>
          </>
        )}

        {/* MODE 5: TYP HET WOORD */}
        {subMode === 'typen' && (
          <form onSubmit={handleCheckTyped}>
            <span className="mono-label">{ui.quiz.typePrompt}</span>
            <h2 className="serif-title" style={{ fontSize: 30, marginTop: 4 }}>
              {currentWord.native}
            </h2>

            <div style={{ display: 'flex', justifyContent: 'center', gap: 8, marginTop: 10 }}>
              <button
                type="button"
                className="btn-soft"
                style={{ fontSize: 12.5, padding: '6px 12px' }}
                onClick={() => {
                  speakText(expectedAnswer, targetLang);
                  onListenAudio();
                }}
              >
                <Volume2 size={14} /> {ui.learn.listen}
              </button>
              <button
                type="button"
                className="btn-soft"
                style={{ fontSize: 12.5, padding: '6px 12px' }}
                onClick={() => setShowHint((h) => !h)}
              >
                <HelpCircle size={14} />{' '}
                {showHint ? ui.quiz.startsWith(expectedAnswer.slice(0, 2)) : ui.quiz.hint}
              </button>
            </div>

            <input
              type="text"
              className="search-input"
              style={{
                paddingLeft: 18,
                marginTop: 14,
                textAlign: 'center',
                fontSize: 17,
                fontWeight: 600,
              }}
              placeholder={ui.quiz.typePlaceholder}
              value={typedValue}
              onChange={(e) => setTypedValue(e.target.value)}
              disabled={result !== 'idle'}
              autoFocus
            />

            <div className="tr-keyboard">
              {helperKeys.map((ch) => (
                <button
                  key={ch}
                  type="button"
                  className="tr-key"
                  disabled={result !== 'idle'}
                  onClick={() => setTypedValue((v) => v + ch)}
                >
                  {ch}
                </button>
              ))}
            </div>

            {result === 'idle' && (
              <button
                type="submit"
                className="btn-coral"
                style={{ width: '100%', marginTop: 14 }}
                disabled={!typedValue.trim()}
              >
                {ui.quiz.checkAnswer}
              </button>
            )}
          </form>
        )}

        {/* Feedback Banner */}
        {result !== 'idle' && (
          <div
            style={{
              marginTop: 18,
              padding: '14px 16px',
              borderRadius: 20,
              background: result === 'correct' ? 'var(--mint-soft)' : 'var(--coral-soft)',
              border: `1.5px solid ${result === 'correct' ? '#2E8B57' : '#D9534F'}`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 12,
              textAlign: 'left',
              flexWrap: 'wrap',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              {result === 'correct' ? (
                <CheckCircle2 size={24} color="#1F5E34" />
              ) : (
                <XCircle size={24} color="#B03520" />
              )}
              <div>
                <strong>
                  {result === 'correct'
                    ? ui.quiz.correctMsg
                    : ui.quiz.wrongMsg(expectedAnswer)}
                </strong>
                <div style={{ fontSize: 12.5, color: 'var(--ink-muted)', marginTop: 2 }}>
                  {currentWord.target} = {currentWord.native} ({currentWord.phonetic})
                </div>
              </div>
            </div>

            <button className="btn-dark" onClick={advanceNext}>
              {ui.learn.next} <ArrowRight size={15} />
            </button>
          </div>
        )}

        {/* Interactive Word-by-Word Grammar Breakdown in Oefenen (Woordkeuze, Bouwen, Zin, Luister, Typen) */}
        {result !== 'idle' && (
          <div style={{ textAlign: 'left', marginTop: 10 }}>
            <WordBreakdownBar
              key={`quiz-${currentWord.id}-${subMode}-${idx}`}
              sentence={`${currentWord.target.split('/')[0].trim()} ${currentWord.exampleTarget || ''}`}
              direction={direction}
              onListenAudio={onListenAudio}
            />
          </div>
        )}

        {result === 'idle' && subMode !== 'typen' && subMode !== 'bouwen' && (
          <div style={{ marginTop: 16, display: 'flex', justifyContent: 'flex-end' }}>
            <button
              className="btn-soft"
              style={{ fontSize: 12.5, padding: '7px 13px' }}
              onClick={advanceNext}
            >
              {ui.quiz.skip} <Sparkles size={13} />
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
