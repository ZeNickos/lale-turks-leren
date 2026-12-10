import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  HelpCircle,
  Keyboard,
  ListChecks,
  Sparkles,
  TextCursorInput,
  Volume2,
  XCircle,
} from 'lucide-react';
import { Category, LearningDirection, VocabItem } from '../types';
import { getVocabForDirection } from '../data/curriculum';
import { WordIllustration } from './WordIllustration';
import { evaluateTurkishResponse, speakText } from '../utils/speech';
import { getTargetLangCode, getUiText, resolveVocabItem } from '../utils/i18n';

type QuizSubMode = 'keuze' | 'zin' | 'typen';

interface QuizModeProps {
  direction: LearningDirection;
  category: Category;
  words: VocabItem[];
  onCorrectAnswer: (wordId: string, xp: number) => void;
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

export const QuizMode: React.FC<QuizModeProps> = ({
  direction,
  category,
  words,
  onCorrectAnswer,
  onListenAudio,
}) => {
  const ui = getUiText(direction);
  const targetLang = getTargetLangCode(direction);
  const helperKeys = direction === 'tr-nl' ? DUTCH_CHARS : TURKISH_CHARS;

  const [subMode, setSubMode] = useState<QuizSubMode>('keuze');
  const [idx, setIdx] = useState(0);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [typedValue, setTypedValue] = useState('');
  const [result, setResult] = useState<'idle' | 'correct' | 'wrong'>('idle');
  const [showHint, setShowHint] = useState(false);
  const [streak, setStreak] = useState(0);

  const rawWord = words[idx % words.length] || words[0];
  const currentWord = useMemo(
    () => resolveVocabItem(rawWord, direction),
    [rawWord, direction]
  );

  const sentenceData = useMemo(
    () => buildSentenceBlank(currentWord.target, currentWord.exampleTarget),
    [currentWord]
  );

  const options = useMemo(() => {
    const targetAnswer =
      subMode === 'zin'
        ? sentenceData.missingToken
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
      const label = candidate.target.split('/')[0].trim();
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
      : currentWord.target.split('/')[0].trim();

  const resetQuestion = (nextIdx?: number) => {
    setSelectedOption(null);
    setTypedValue('');
    setResult('idle');
    setShowHint(false);
    if (typeof nextIdx === 'number') {
      setIdx(nextIdx % words.length);
    }
  };

  const handleChooseOption = (opt: string) => {
    if (result !== 'idle') return;
    setSelectedOption(opt);
    const isCorrect = opt.toLowerCase() === expectedAnswer.toLowerCase();
    if (isCorrect) {
      setResult('correct');
      setStreak((s) => s + 1);
      speakText(
        subMode === 'zin' ? currentWord.exampleTarget : expectedAnswer,
        targetLang
      );
      onListenAudio();
      onCorrectAnswer(currentWord.id, 15);
    } else {
      setResult('wrong');
      setStreak(0);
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
    }
  };

  return (
    <div style={{ maxWidth: 680, margin: '0 auto' }}>
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(3, 1fr)',
          gap: 8,
          marginBottom: 14,
        }}
      >
        <button
          className={`quick-chip ${subMode === 'keuze' ? 'primary' : ''}`}
          style={{ justifyContent: 'center', padding: '10px 10px' }}
          onClick={() => {
            setSubMode('keuze');
            resetQuestion();
          }}
        >
          <ListChecks size={15} /> {ui.quiz.choice}
        </button>
        <button
          className={`quick-chip ${subMode === 'zin' ? 'primary' : ''}`}
          style={{ justifyContent: 'center', padding: '10px 10px' }}
          onClick={() => {
            setSubMode('zin');
            resetQuestion();
          }}
        >
          <TextCursorInput size={15} /> {ui.quiz.fillBlank}
        </button>
        <button
          className={`quick-chip ${subMode === 'typen' ? 'primary' : ''}`}
          style={{ justifyContent: 'center', padding: '10px 10px' }}
          onClick={() => {
            setSubMode('typen');
            resetQuestion();
          }}
        >
          <Keyboard size={15} /> {ui.quiz.typeWord}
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

        <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 10 }}>
          <WordIllustration
            name={currentWord.illustration}
            emoji={currentWord.emoji}
            bg={category.softBg}
            size={112}
          />
        </div>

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
                  <button
                    key={opt}
                    className={cls}
                    onClick={() => handleChooseOption(opt)}
                  >
                    <span>{opt}</span>
                  </button>
                );
              })}
            </div>
          </>
        )}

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
              <div className="serif-title" style={{ fontSize: 23, lineHeight: 1.35 }}>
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
                  <button
                    key={opt}
                    className={cls}
                    onClick={() => handleChooseOption(opt)}
                  >
                    <span>{opt}</span>
                  </button>
                );
              })}
            </div>
          </>
        )}

        {subMode === 'typen' && (
          <form onSubmit={handleCheckTyped}>
            <span className="mono-label">{ui.quiz.typePrompt}</span>
            <h2 className="serif-title" style={{ fontSize: 30, marginTop: 4 }}>
              {currentWord.native}
            </h2>

            <div
              style={{
                display: 'flex',
                justifyContent: 'center',
                gap: 8,
                marginTop: 10,
              }}
            >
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

            <button className="btn-dark" onClick={() => resetQuestion(idx + 1)}>
              {ui.learn.next} <ArrowRight size={15} />
            </button>
          </div>
        )}

        {result === 'idle' && subMode !== 'typen' && (
          <div style={{ marginTop: 16, display: 'flex', justifyContent: 'flex-end' }}>
            <button
              className="btn-soft"
              style={{ fontSize: 12.5, padding: '7px 13px' }}
              onClick={() => resetQuestion(idx + 1)}
            >
              {ui.quiz.skip} <Sparkles size={13} />
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
