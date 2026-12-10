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
import { Category, VocabItem } from '../types';
import { VOCAB_ITEMS } from '../data/curriculum';
import { WordIllustration } from './WordIllustration';
import { evaluateTurkishResponse, speakTurkish } from '../utils/speech';

type QuizSubMode = 'keuze' | 'zin' | 'typen';

interface QuizModeProps {
  category: Category;
  words: VocabItem[];
  onCorrectAnswer: (wordId: string, xp: number) => void;
  onListenAudio: () => void;
}

const TURKISH_CHARS = ['ç', 'ğ', 'ı', 'İ', 'ö', 'ş', 'ü'];

function buildSentenceBlank(word: VocabItem): {
  sentenceWithBlank: string;
  missingToken: string;
} {
  const base = word.turkish.split('/')[0].trim();
  const example = word.exampleTr;

  // Try to match the base word (case-insensitive) inside the example sentence
  const escaped = base.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const regex = new RegExp(`\\b${escaped}[a-zA-ZçğıİöşüÇĞÖŞÜ]*`, 'i');
  const match = example.match(regex);

  if (match && match[0]) {
    return {
      sentenceWithBlank: example.replace(match[0], '_______'),
      missingToken: match[0],
    };
  }

  // Fallback: blank the longest meaningful word in the sentence
  const tokens = example.split(' ');
  let longest = tokens[0] || base;
  for (const t of tokens) {
    const clean = t.replace(/[.,!?]/g, '');
    if (clean.length > longest.replace(/[.,!?]/g, '').length) {
      longest = t;
    }
  }
  const cleanMissing = longest.replace(/[.,!?]/g, '');
  return {
    sentenceWithBlank: example.replace(cleanMissing, '_______'),
    missingToken: cleanMissing,
  };
}

export const QuizMode: React.FC<QuizModeProps> = ({
  category,
  words,
  onCorrectAnswer,
  onListenAudio,
}) => {
  const [subMode, setSubMode] = useState<QuizSubMode>('keuze');
  const [idx, setIdx] = useState(0);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [typedValue, setTypedValue] = useState('');
  const [result, setResult] = useState<'idle' | 'correct' | 'wrong'>('idle');
  const [showHint, setShowHint] = useState(false);
  const [streak, setStreak] = useState(0);

  const currentWord = words[idx % words.length] || words[0];

  const sentenceData = useMemo(
    () => buildSentenceBlank(currentWord),
    [currentWord]
  );

  // Build 4 deterministic shuffled options for current word
  const options = useMemo(() => {
    const targetAnswer =
      subMode === 'zin'
        ? sentenceData.missingToken
        : currentWord.turkish.split('/')[0].trim();

    const pool = words.length >= 4 ? words : VOCAB_ITEMS;
    const distractors: string[] = [];
    let cursor = (idx + 1) % pool.length;
    let safety = 0;

    while (distractors.length < 3 && safety < pool.length * 2) {
      safety++;
      const candidate = pool[cursor];
      cursor = (cursor + 1) % pool.length;
      const label = candidate.turkish.split('/')[0].trim();
      if (
        candidate.id !== currentWord.id &&
        label.toLowerCase() !== targetAnswer.toLowerCase() &&
        !distractors.includes(label)
      ) {
        distractors.push(label);
      }
    }

    const all = [targetAnswer, ...distractors];
    // Deterministic shuffle based on idx + word id length
    const seed = idx + currentWord.id.length;
    return all.sort((a, b) => {
      const ha = (a.charCodeAt(0) * 31 + seed * 7) % 97;
      const hb = (b.charCodeAt(0) * 31 + seed * 7) % 97;
      return ha - hb;
    });
  }, [currentWord, words, idx, subMode, sentenceData]);

  const expectedAnswer =
    subMode === 'zin'
      ? sentenceData.missingToken
      : currentWord.turkish.split('/')[0].trim();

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
      speakTurkish(subMode === 'zin' ? currentWord.exampleTr : expectedAnswer);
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

    const accepted = currentWord.turkish.split('/').map((s) => s.trim());
    const evalRes = evaluateTurkishResponse(typedValue, accepted);

    if (evalRes.passed) {
      setResult('correct');
      setStreak((s) => s + 1);
      speakTurkish(accepted[0]);
      onListenAudio();
      onCorrectAnswer(currentWord.id, 20);
    } else {
      setResult('wrong');
      setStreak(0);
    }
  };

  return (
    <div style={{ maxWidth: 680, margin: '0 auto' }}>
      {/* Sub-mode switcher: Woordkeuze | Zin aanvullen | Typen */}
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
          <ListChecks size={15} /> Woordkeuze
        </button>
        <button
          className={`quick-chip ${subMode === 'zin' ? 'primary' : ''}`}
          style={{ justifyContent: 'center', padding: '10px 10px' }}
          onClick={() => {
            setSubMode('zin');
            resetQuestion();
          }}
        >
          <TextCursorInput size={15} /> Zin aanvullen
        </button>
        <button
          className={`quick-chip ${subMode === 'typen' ? 'primary' : ''}`}
          style={{ justifyContent: 'center', padding: '10px 10px' }}
          onClick={() => {
            setSubMode('typen');
            resetQuestion();
          }}
        >
          <Keyboard size={15} /> Typ het woord
        </button>
      </div>

      <div className="lesson-card">
        {/* Top bar */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: 12,
          }}
        >
          <span className="mono-label">
            OEFENING {(idx % words.length) + 1} / {words.length}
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
              🔥 {streak} OP RIJ
            </span>
          )}
        </div>

        {/* Visual Prompt */}
        <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 10 }}>
          <WordIllustration
            name={currentWord.illustration}
            emoji={currentWord.emoji}
            bg={category.softBg}
            size={112}
          />
        </div>

        {/* MODE A: WOORDKEUZE */}
        {subMode === 'keuze' && (
          <>
            <span className="mono-label">KIES HET JUISTE TURKSE WOORD</span>
            <h2 className="serif-title" style={{ fontSize: 30, marginTop: 4 }}>
              {currentWord.dutch}
            </h2>
            <div style={{ marginTop: 10 }}>
              <button
                className="btn-soft"
                style={{ fontSize: 12.5, padding: '6px 12px' }}
                onClick={() => {
                  speakTurkish(expectedAnswer);
                  onListenAudio();
                }}
              >
                <Volume2 size={14} /> Luister hint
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

        {/* MODE B: ZIN AANVULLEN */}
        {subMode === 'zin' && (
          <>
            <span className="mono-label">VUL HET JUISTE WOORD IN DE ZIN IN</span>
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
                  ? currentWord.exampleTr
                  : sentenceData.sentenceWithBlank}
              </div>
              <div style={{ fontSize: 14, color: 'var(--ink-muted)', marginTop: 6 }}>
                &ldquo;{currentWord.exampleNl}&rdquo;
              </div>
            </div>

            <div style={{ marginTop: 10 }}>
              <button
                className="btn-soft"
                style={{ fontSize: 12.5, padding: '6px 12px' }}
                onClick={() => {
                  speakTurkish(currentWord.exampleTr);
                  onListenAudio();
                }}
              >
                <Volume2 size={14} /> Luister de hele zin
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

        {/* MODE C: TYP HET WOORD */}
        {subMode === 'typen' && (
          <form onSubmit={handleCheckTyped}>
            <span className="mono-label">TYP HET TURKSE WOORD</span>
            <h2 className="serif-title" style={{ fontSize: 30, marginTop: 4 }}>
              {currentWord.dutch}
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
                  speakTurkish(expectedAnswer);
                  onListenAudio();
                }}
              >
                <Volume2 size={14} /> Luister
              </button>
              <button
                type="button"
                className="btn-soft"
                style={{ fontSize: 12.5, padding: '6px 12px' }}
                onClick={() => setShowHint((h) => !h)}
              >
                <HelpCircle size={14} />{' '}
                {showHint ? `Begint met: ${expectedAnswer.slice(0, 2)}...` : 'Hint'}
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
              placeholder="Typ je antwoord in het Turks..."
              value={typedValue}
              onChange={(e) => setTypedValue(e.target.value)}
              disabled={result !== 'idle'}
              autoFocus
            />

            {/* Special Turkish character keys */}
            <div className="tr-keyboard">
              {TURKISH_CHARS.map((ch) => (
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
                Controleer antwoord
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
                    ? 'Harika! Helemaal goed!'
                    : `Bijna! Het juiste antwoord is: "${expectedAnswer}"`}
                </strong>
                <div style={{ fontSize: 12.5, color: 'var(--ink-muted)', marginTop: 2 }}>
                  {currentWord.turkish} = {currentWord.dutch} ({currentWord.phonetic})
                </div>
              </div>
            </div>

            <button
              className="btn-dark"
              onClick={() => resetQuestion(idx + 1)}
            >
              Volgende <ArrowRight size={15} />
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
              Sla over <Sparkles size={13} />
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
