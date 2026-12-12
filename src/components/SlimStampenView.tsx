import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  Brain,
  CheckCircle2,
  HelpCircle,
  Keyboard,
  Lightbulb,
  ListChecks,
  RotateCcw,
  Sparkles,
  Volume2,
  XCircle,
  Zap,
} from 'lucide-react';
import { Category, LearningDirection, VocabItem } from '../types';
import {
  NextSlimPick,
  pickNextSlimItem,
  recordSlimAnswer,
  SlimItemState,
  WordChunk,
} from '../utils/slimStampen';
import {
  computeTypingDiff,
  evaluateTurkishResponse,
  speakText,
  TypingDiffResult,
} from '../utils/speech';
import { getTargetLangCode, getUiText, resolveVocabItem } from '../utils/i18n';
import { WordIllustration } from './WordIllustration';
import { LaleMascot } from './LaleMascot';
import { WordBreakdownBar } from './WordBreakdownPopover';

interface SlimStampenViewProps {
  direction: LearningDirection;
  category: Category;
  chunk: WordChunk;
  previousChunkWords: VocabItem[];
  hasNextChunk: boolean;
  learnedWordIds: string[];
  onWordMastered: (wordId: string) => void;
  onNextChunk: () => void;
  onListenAudio: () => void;
}

const TURKISH_CHARS = ['ç', 'ğ', 'ı', 'İ', 'ö', 'ş', 'ü'];
const DUTCH_CHARS = ['ij', 'ui', 'eu', 'oe', 'ë', 'é', 'ï'];

export const SlimStampenView: React.FC<SlimStampenViewProps> = ({
  direction,
  category,
  chunk,
  previousChunkWords,
  hasNextChunk,
  learnedWordIds,
  onWordMastered,
  onNextChunk,
  onListenAudio,
}) => {
  const isTr = direction === 'tr-nl';
  const ui = getUiText(direction);
  const targetLang = getTargetLangCode(direction);
  const helperKeys = isTr ? DUTCH_CHARS : TURKISH_CHARS;

  const sessionStorageKey = `dodo_slim_session_v1_${direction}_${category.id}_${chunk.index}`;
  const styleStorageKey = `dodo_slim_style_v1_${direction}`;

  const [answerStyle, setAnswerStyle] = useState<'auto' | 'choice' | 'type'>(() => {
    try {
      const saved = localStorage.getItem(styleStorageKey);
      if (saved === 'choice' || saved === 'type' || saved === 'auto') return saved;
    } catch {
      // ignore
    }
    return 'auto';
  });
  const [states, setStates] = useState<Record<string, SlimItemState>>({});
  const [turn, setTurn] = useState(0);
  const [currentPick, setCurrentPick] = useState<NextSlimPick | null>(null);
  const [phase, setPhase] = useState<'study' | 'test' | 'feedback'>('study');
  const [selectedOpt, setSelectedOpt] = useState<string | null>(null);
  const [typed, setTyped] = useState('');
  const [hintLevel, setHintLevel] = useState(0);
  const [lastResult, setLastResult] = useState<{
    correct: boolean;
    rtMs: number;
    fast: boolean;
    gaveUp?: boolean;
    typingDiff?: TypingDiffResult;
  } | null>(null);

  const sessionStartRef = useRef(Date.now());
  const questionStartRef = useRef(Date.now());
  const lastWordIdRef = useRef<string | null>(null);

  const getNowSec = () => Math.max(1, (Date.now() - sessionStartRef.current) / 1000);

  const buildFreshInitialStates = (forceFreshReplay = false): Record<string, SlimItemState> => {
    const initial: Record<string, SlimItemState> = {};
    if (!forceFreshReplay) {
      for (const w of chunk.words) {
        if (learnedWordIds.includes(w.id)) {
          initial[w.id] = {
            wordId: w.id,
            alpha: 0.28,
            encounters: [{ timeSec: 0.1, correct: true, rtMs: 2500 }],
            correctStreak: 0,
            mastered: false,
          };
        }
      }
    }
    return initial;
  };

  const handleRestartSession = () => {
    try {
      localStorage.removeItem(sessionStorageKey);
    } catch {
      // ignore
    }
    sessionStartRef.current = Date.now();
    // For replay of an already-learned chunk, pre-seed encounters so user tests right away without 20 study screens!
    const initial = buildFreshInitialStates(false);
    setStates(initial);
    setTurn(0);
    lastWordIdRef.current = null;
    const first = pickNextSlimItem(chunk.words, previousChunkWords, initial, 2, null, 0);
    setCurrentPick(first);
    setPhase(first?.isNewIntroduction ? 'study' : 'test');
    setSelectedOpt(null);
    setTyped('');
    setHintLevel(0);
    setLastResult(null);
    questionStartRef.current = Date.now();
  };

  const handleChangeAnswerStyle = (nextStyle: 'auto' | 'choice' | 'type') => {
    setAnswerStyle(nextStyle);
    try {
      localStorage.setItem(styleStorageKey, nextStyle);
    } catch {
      // ignore
    }
    // If user explicitly chooses Typing or Choice while on a study screen of an already-seen word, jump straight into test!
    if (nextStyle !== 'auto' && phase === 'study' && currentPick && learnedWordIds.includes(currentPick.word.id)) {
      setPhase('test');
      questionStartRef.current = Date.now();
    }
  };

  // Initialize or restore saved session when chunk or direction changes
  useEffect(() => {
    sessionStartRef.current = Date.now();
    let restoredStates: Record<string, SlimItemState> | null = null;
    let restoredTurn = 0;

    try {
      const raw = localStorage.getItem(sessionStorageKey);
      if (raw) {
        const parsed = JSON.parse(raw) as {
          states?: Record<string, SlimItemState>;
          turn?: number;
        };
        if (parsed?.states && Object.keys(parsed.states).length > 0) {
          restoredStates = parsed.states;
          restoredTurn = parsed.turn || 0;
        }
      }
    } catch {
      // ignore
    }

    const initial = restoredStates || buildFreshInitialStates(false);
    setStates(initial);
    setTurn(restoredTurn);
    lastWordIdRef.current = null;
    const first = pickNextSlimItem(chunk.words, previousChunkWords, initial, 2, null, restoredTurn);
    setCurrentPick(first);
    setPhase(first?.isNewIntroduction ? 'study' : 'test');
    setSelectedOpt(null);
    setTyped('');
    setHintLevel(0);
    setLastResult(null);
    questionStartRef.current = Date.now();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [chunk.index, category.id, direction]);

  // Persist SlimStampen session progress so leaving & returning resumes right where you left off!
  useEffect(() => {
    if (Object.keys(states).length === 0 && turn === 0) return;
    try {
      localStorage.setItem(sessionStorageKey, JSON.stringify({ states, turn }));
    } catch {
      // ignore
    }
  }, [states, turn, sessionStorageKey]);

  const resolvedWord = useMemo(
    () => (currentPick ? resolveVocabItem(currentPick.word, direction) : null),
    [currentPick, direction]
  );

  // Build 4 shuffled options for Choice mode
  const options = useMemo(() => {
    if (!resolvedWord) return [];
    const targetAnswer = resolvedWord.target.split('/')[0].trim();
    const pool = [...chunk.words, ...previousChunkWords];
    const distractors: string[] = [];
    for (const item of pool) {
      if (distractors.length >= 3) break;
      const res = resolveVocabItem(item, direction);
      const label = res.target.split('/')[0].trim();
      if (
        res.id !== resolvedWord.id &&
        label.toLowerCase() !== targetAnswer.toLowerCase() &&
        !distractors.includes(label)
      ) {
        distractors.push(label);
      }
    }
    const all = [targetAnswer, ...distractors];
    const seed = turn * 19 + resolvedWord.id.length * 7;
    return all.sort((a, b) => {
      const ha = (a.charCodeAt(0) * 31 + seed) % 97;
      const hb = (b.charCodeAt(0) * 31 + seed) % 97;
      return ha - hb;
    });
  }, [resolvedWord, chunk.words, previousChunkWords, direction, turn]);

  // Compute chunk mastery stats (clearly labeled as in-session reinforcement to prevent contradiction with learnedWordIds!)
  const previouslyLearnedCount = chunk.words.filter((w) => learnedWordIds.includes(w.id)).length;
  const isRefreshRound = chunk.words.length > 0 && previouslyLearnedCount === chunk.words.length;
  const masteredInChunk = chunk.words.filter((w) => states[w.id]?.mastered).length;
  const learningInChunk = chunk.words.filter(
    (w) => (states[w.id]?.encounters.length || 0) > 0 && !states[w.id]?.mastered
  ).length;
  const chunkComplete = chunk.words.length > 0 && masteredInChunk === chunk.words.length;
  const masteryPct = Math.round((masteredInChunk / Math.max(1, chunk.words.length)) * 100);

  // Desirable Difficulties (Robert Bjork) — graduated scaffolding:
  // First 2 recalls (correctStreak < 2) = Choice (Seçmeli) so you truly learn the word first;
  // Only at a later stage (correctStreak >= 2, or an already-known word from an earlier chunk) = Type (Yazmalı)!
  const activeItemState = currentPick ? states[currentPick.word.id] : undefined;
  const activeStreak = activeItemState?.correctStreak || 0;
  const effectiveAnswerStyle: 'choice' | 'type' =
    answerStyle === 'auto'
      ? activeStreak >= 2 || (currentPick?.reason === 'old-chunk' && activeStreak >= 1)
        ? 'type'
        : 'choice'
      : answerStyle;

  const buildHintMask = (targetRaw: string, revealCount: number): string => {
    const clean = targetRaw.split('/')[0].trim();
    let lettersShown = 0;
    return clean
      .split('')
      .map((ch) => {
        if (ch === ' ' || ch === '-' || ch === "'") return ch;
        if (lettersShown < revealCount) {
          lettersShown += 1;
          return ch;
        }
        return '_';
      })
      .join(' ');
  };

  const advanceToNext = (updatedStates: Record<string, SlimItemState>) => {
    const nextTurn = turn + 1;
    const nowSec = getNowSec();
    const nextPick = pickNextSlimItem(
      chunk.words,
      previousChunkWords,
      updatedStates,
      nowSec,
      lastWordIdRef.current,
      nextTurn
    );
    setTurn(nextTurn);
    setCurrentPick(nextPick);
    setPhase(nextPick?.isNewIntroduction ? 'study' : 'test');
    setSelectedOpt(null);
    setTyped('');
    setHintLevel(0);
    setLastResult(null);
    questionStartRef.current = Date.now();
  };

  const handleStudyDone = () => {
    if (!currentPick) return;
    // Record initial study exposure as an encounter and move to next adaptive pick
    const nowSec = getNowSec();
    const wordId = currentPick.word.id;
    lastWordIdRef.current = wordId;
    const nextState: SlimItemState = {
      wordId,
      alpha: 0.32,
      encounters: [{ timeSec: nowSec, correct: true, rtMs: 3000 }],
      correctStreak: 0,
      mastered: false,
    };
    const nextStates = { ...states, [wordId]: nextState };
    setStates(nextStates);
    // Immediately test OR advance so the user quickly practices the new word
    advanceToNext(nextStates);
  };

  const submitAnswer = (
    isCorrect: boolean,
    gaveUp = false,
    typingDiff?: TypingDiffResult
  ) => {
    if (!currentPick || !resolvedWord || phase !== 'test') return;
    const rtMs = Date.now() - questionStartRef.current;
    const nowSec = getNowSec();
    const wordId = currentPick.word.id;
    lastWordIdRef.current = wordId;

    const updatedItem = recordSlimAnswer(
      states[wordId],
      wordId,
      isCorrect,
      rtMs,
      nowSec,
      effectiveAnswerStyle === 'type'
    );
    const updatedStates = { ...states, [wordId]: updatedItem };
    setStates(updatedStates);
    setLastResult({
      correct: isCorrect,
      rtMs,
      fast: isCorrect && rtMs < 2600 && !typingDiff?.hasDifference,
      gaveUp,
      typingDiff,
    });
    setPhase('feedback');

    // Always play pronunciation audio so the learner hears the word right away (even on mistake / "Geen idee")
    speakText(resolvedWord.target.split('/')[0].trim(), targetLang);
    onListenAudio();

    if (isCorrect) {
      if (updatedItem.mastered || updatedItem.correctStreak >= 2) {
        onWordMastered(wordId);
      }
    }
  };

  if (!currentPick || !resolvedWord) return null;

  const badgeText =
    currentPick.reason === 'new'
      ? isTr
        ? '✨ YENİ KELİME'
        : '✨ NIEUW WOORD'
      : currentPick.reason === 'old-chunk'
      ? isTr
        ? '🔄 ÖNCEKİ BÖLÜMDEN TEKRAR'
        : '🔄 HERHALING UIT EERDER DEEL'
      : currentPick.reason === 'due'
      ? isTr
        ? '🧠 TAM ZAMANINDA TEKRAR'
        : '🧠 NET OP TIJD HERHALEN'
      : isTr
      ? '⚡ PEKİŞTİRME'
      : '⚡ VERSTERKEN';

  return (
    <div style={{ maxWidth: 700, margin: '0 auto' }}>
      {/* SlimStampen Mastery Bar */}
      <div
        className="companion-card"
        style={{ padding: '14px 18px', marginBottom: 14 }}
      >
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: 8,
            flexWrap: 'wrap',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
            <Brain size={19} color="#49308A" />
            <strong style={{ fontSize: 14.5 }}>
              {isTr ? 'Akıllı Tekrar' : 'SlimStampen'} •{' '}
              {isTr ? `Bölüm ${chunk.index + 1}` : `Deel ${chunk.index + 1}`} (
              {chunk.startNum}–{chunk.endNum})
            </strong>
            {isRefreshRound && (
              <span
                className="mono-label"
                style={{
                  background: 'var(--mint-soft)',
                  color: '#1F5E34',
                  padding: '2px 8px',
                  borderRadius: 999,
                  fontWeight: 700,
                }}
              >
                🔁 {isTr ? 'Pekiştirme turu' : 'Verankeringsronde'}
              </span>
            )}
          </div>

          <div
            style={{
              display: 'inline-flex',
              background: 'rgba(31,30,28,0.06)',
              padding: 3,
              borderRadius: 999,
              gap: 4,
            }}
          >
            <button
              className={`quick-chip ${answerStyle === 'auto' ? 'primary' : ''}`}
              style={{ border: 'none', padding: '5px 10px', fontSize: 11.5 }}
              onClick={() => handleChangeAnswerStyle('auto')}
            >
              <Zap size={12} /> {isTr ? 'Akıllı' : 'Auto'}
            </button>
            <button
              className={`quick-chip ${answerStyle === 'choice' ? 'primary' : ''}`}
              style={{ border: 'none', padding: '5px 10px', fontSize: 11.5 }}
              onClick={() => handleChangeAnswerStyle('choice')}
            >
              <ListChecks size={13} /> {isTr ? 'Seçmeli' : 'Keuze'}
            </button>
            <button
              className={`quick-chip ${answerStyle === 'type' ? 'primary' : ''}`}
              style={{ border: 'none', padding: '5px 10px', fontSize: 11.5 }}
              onClick={() => handleChangeAnswerStyle('type')}
            >
              <Keyboard size={13} /> {isTr ? 'Yazmalı' : 'Typen'}
            </button>
            <button
              type="button"
              className="quick-chip"
              style={{ border: 'none', padding: '5px 8px', fontSize: 11.5 }}
              onClick={handleRestartSession}
              title={isTr ? 'Bu bölümü sıfırla ve baştan çalış' : 'Dit deel opnieuw starten'}
              aria-label={isTr ? 'Baştan başla' : 'Opnieuw starten'}
            >
              <RotateCcw size={13} />
            </button>
          </div>
        </div>

        {/* 3-segment visual chunk bar: Mastered (green) + Learning (yellow) + New (grey) */}
        <div
          style={{
            height: 10,
            borderRadius: 999,
            background: 'rgba(31,30,28,0.08)',
            overflow: 'hidden',
            display: 'flex',
            marginTop: 10,
          }}
        >
          <div
            style={{
              width: `${(masteredInChunk / chunk.words.length) * 100}%`,
              background: '#2E8B57',
              transition: 'width 0.35s ease',
            }}
          />
          <div
            style={{
              width: `${(learningInChunk / chunk.words.length) * 100}%`,
              background: '#FFD466',
              transition: 'width 0.35s ease',
            }}
          />
        </div>

        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            fontSize: 12,
            color: 'var(--ink-muted)',
            marginTop: 6,
            flexWrap: 'wrap',
            gap: 6,
          }}
        >
          <span>
            🟢 {masteredInChunk}{' '}
            {isTr ? 'bu oturumda pekiştirildi' : 'in deze sessie verankerd'} • 🟡{' '}
            {learningInChunk} {isTr ? 'aktif tekrar' : 'actief'} • ⚪{' '}
            {chunk.words.length - masteredInChunk - learningInChunk}{' '}
            {isTr ? 'sırada' : 'in wachtrij'}
          </span>
          <strong style={{ color: 'var(--ink)' }}>{masteryPct}%</strong>
        </div>
      </div>

      {/* Chunk Completed Celebration Banner */}
      {chunkComplete && (
        <div
          className="companion-card"
          style={{
            background: 'var(--mint-soft)',
            borderColor: '#2E8B57',
            marginBottom: 14,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 12,
            flexWrap: 'wrap',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <LaleMascot mood="celebrating" size={52} />
            <div>
              <strong style={{ color: '#1F5E34', fontSize: 15 }}>
                🎉 {isTr ? `Bölüm ${chunk.index + 1} tamamlandı!` : `Deel ${chunk.index + 1} helemaal onder de knie!`}
              </strong>
              <p style={{ fontSize: 12.5, color: 'var(--ink-muted)' }}>
                {hasNextChunk
                  ? isTr
                    ? 'Bir sonraki 20 kelimelik bölüme geçebilirsin (eski kelimeler otomatik tekrar edilir)!'
                    : 'Ga door naar de volgende 20 woorden — oude woorden blijven automatisch herhaald worden!'
                  : isTr
                  ? 'Bu kategorideki tüm bölümleri bitirdin!'
                  : 'Je hebt alle delen in deze categorie doorlopen!'}
              </p>
            </div>
          </div>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <button className="btn-soft" onClick={handleRestartSession}>
              <RotateCcw size={14} /> {isTr ? 'Tekrar çalış' : 'Opnieuw oefenen'}
            </button>
            {hasNextChunk && (
              <button className="btn-coral" onClick={onNextChunk}>
                <Sparkles size={15} />{' '}
                {isTr ? `Bölüm ${chunk.index + 2}’ye geç` : `Naar Deel ${chunk.index + 2}`}{' '}
                <ArrowRight size={15} />
              </button>
            )}
          </div>
        </div>
      )}

      {/* Main SlimStampen Card */}
      <div className="lesson-card">
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: 10,
          }}
        >
          <span
            className="mono-label"
            style={{
              background:
                currentPick.reason === 'old-chunk'
                  ? 'var(--blue-soft)'
                  : currentPick.reason === 'due'
                  ? 'var(--lavender-soft)'
                  : 'var(--yellow-soft)',
              padding: '4px 10px',
              borderRadius: 999,
              fontWeight: 700,
              color: 'var(--ink)',
            }}
          >
            {badgeText}
          </span>
          <span className="mono-label">
            {isTr ? `TUR ${turn + 1}` : `BEURT ${turn + 1}`}
          </span>
        </div>

        {/* Hide illustration/emoji during active recall ('test') so memory retrieves the word, not the picture! */}
        {phase !== 'test' && (
          <div style={{ display: 'flex', justifyContent: 'center', margin: '6px 0' }}>
            <WordIllustration
              name={resolvedWord.illustration}
              emoji={resolvedWord.emoji}
              bg={category.softBg}
              size={104}
            />
          </div>
        )}

        {/* PHASE 1: NEW WORD STUDY INTRODUCTION */}
        {phase === 'study' && (
          <div>
            <div className="turkish-word-big">{resolvedWord.target}</div>
            <div className="phonetic-pill">🗣️ {resolvedWord.phonetic}</div>
            <div className="dutch-meaning">{resolvedWord.native}</div>

            <div style={{ marginTop: 12 }}>
              <button
                className="btn-soft"
                onClick={() => {
                  speakText(resolvedWord.target, targetLang);
                  onListenAudio();
                }}
              >
                <Volume2 size={15} /> {ui.learn.listen}
              </button>
            </div>

            <div className="tip-box" style={{ marginTop: 14 }}>
              <strong>{resolvedWord.exampleTarget}</strong>
              <div style={{ color: 'var(--ink-muted)', marginTop: 2 }}>
                {resolvedWord.exampleNative}
              </div>
              <WordBreakdownBar
                key={`study-${resolvedWord.id}`}
                sentence={resolvedWord.target}
                direction={direction}
                onListenAudio={onListenAudio}
              />
            </div>

            <button
              className="btn-coral"
              style={{ width: '100%', marginTop: 18 }}
              onClick={() => {
                speakText(resolvedWord.target, targetLang);
                onListenAudio();
                handleStudyDone();
              }}
            >
              <Zap size={16} />{' '}
              {isTr ? 'Gördüm, devam et!' : 'Gezien, ga door!'}
            </button>
          </div>
        )}

        {/* PHASE 2 & 3: ADAPTIVE TEST & FEEDBACK */}
        {phase !== 'study' && (
          <div>
            <span className="mono-label">
              {isTr ? 'DOĞRU HOLLANDACA KARŞILIĞI NEDİR?' : 'WAT IS DE JUISTE TURKSE VERTALING?'}
            </span>
            <h2 className="serif-title" style={{ fontSize: 30, marginTop: 4 }}>
              {resolvedWord.native}
            </h2>

            {effectiveAnswerStyle === 'choice' ? (
              <div className="quiz-options-grid">
                {options.map((opt) => {
                  const targetAns = resolvedWord.target.split('/')[0].trim();
                  const isRight = opt.toLowerCase() === targetAns.toLowerCase();
                  const isSel = selectedOpt === opt;
                  let cls = 'quiz-option';
                  if (phase === 'feedback') {
                    if (isRight) cls += ' correct';
                    else if (isSel) cls += ' wrong';
                  }
                  return (
                    <button
                      key={opt}
                      className={cls}
                      disabled={phase !== 'test'}
                      onClick={() => {
                        setSelectedOpt(opt);
                        submitAnswer(isRight);
                      }}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>
            ) : (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!typed.trim() || phase !== 'test') return;
                  const accepted = resolvedWord.target.split('/').map((s) => s.trim());
                  const res = evaluateTurkishResponse(typed, accepted);
                  const diff = computeTypingDiff(typed, res.matchedExpected || accepted[0]);
                  submitAnswer(res.passed, false, diff);
                }}
              >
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
                  value={typed}
                  onChange={(e) => setTyped(e.target.value)}
                  disabled={phase !== 'test'}
                  autoFocus
                />
                {hintLevel > 0 && phase === 'test' && (
                  <div
                    className="tip-box"
                    style={{
                      marginTop: 10,
                      padding: '8px 14px',
                      background: 'var(--yellow-soft)',
                      borderColor: '#E5B84B',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: 10,
                      flexWrap: 'wrap',
                    }}
                  >
                    <span style={{ fontFamily: 'monospace', fontSize: 16, fontWeight: 700, letterSpacing: 1 }}>
                      💡 {buildHintMask(resolvedWord.target, hintLevel)}
                    </span>
                  </div>
                )}

                <div className="tr-keyboard">
                  {helperKeys.map((ch) => (
                    <button
                      key={ch}
                      type="button"
                      className="tr-key"
                      disabled={phase !== 'test'}
                      onClick={() => setTyped((v) => v + ch)}
                    >
                      {ch}
                    </button>
                  ))}
                </div>
                {phase === 'test' && (
                  <div style={{ marginTop: 14, display: 'flex', flexDirection: 'column', gap: 8 }}>
                    <button
                      type="submit"
                      className="btn-coral"
                      style={{ width: '100%' }}
                      disabled={!typed.trim()}
                    >
                      {ui.quiz.checkAnswer}
                    </button>
                    <div style={{ display: 'flex', gap: 8 }}>
                      <button
                        type="button"
                        className="btn-soft"
                        style={{ flex: 1, justifyContent: 'center', fontSize: 13 }}
                        onClick={() => {
                          const primaryLen = resolvedWord.target.split('/')[0].trim().replace(/\s+/g, '').length;
                          const maxHint = Math.max(1, Math.ceil(primaryLen * 0.6));
                          setHintLevel((h) => Math.min(maxHint, h + 1));
                        }}
                      >
                        <Lightbulb size={15} />{' '}
                        {hintLevel === 0
                          ? isTr
                            ? 'İpucu al'
                            : 'Hint'
                          : isTr
                          ? 'Bir harf daha'
                          : 'Nog een letter'}
                      </button>
                      <button
                        type="button"
                        className="btn-soft"
                        style={{ flex: 1, justifyContent: 'center', fontSize: 13, color: '#8A2B18' }}
                        onClick={() => submitAnswer(false, true)}
                      >
                        <HelpCircle size={15} />{' '}
                        {isTr ? 'Bilmiyorum' : 'Geen idee'}
                      </button>
                    </div>
                  </div>
                )}
              </form>
            )}

            {phase === 'feedback' && lastResult && (
              <div style={{ marginTop: 18 }}>
                <div
                  style={{
                    padding: '14px 16px',
                    borderRadius: 20,
                    background:
                      lastResult.correct && lastResult.typingDiff?.hasDifference
                        ? 'var(--yellow-soft)'
                        : lastResult.correct
                        ? 'var(--mint-soft)'
                        : 'var(--coral-soft)',
                    border: `1.5px solid ${
                      lastResult.correct && lastResult.typingDiff?.hasDifference
                        ? '#D99B26'
                        : lastResult.correct
                        ? '#2E8B57'
                        : '#D9534F'
                    }`,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 12,
                    textAlign: 'left',
                    flexWrap: 'wrap',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    {lastResult.correct ? (
                      <CheckCircle2
                        size={24}
                        color={lastResult.typingDiff?.hasDifference ? '#8A5A00' : '#1F5E34'}
                      />
                    ) : (
                      <XCircle size={24} color="#B03520" />
                    )}
                    <div>
                      <strong>
                        {lastResult.correct && lastResult.typingDiff?.hasDifference
                          ? isTr
                            ? '✓ Doğru sayıldı — küçük bir yazım farkına dikkat!'
                            : '✓ Goed gerekend — let op een kleine spelfout!'
                          : lastResult.fast
                          ? isTr
                            ? '⚡ Çok hızlı ve doğru! Hafızan güçleniyor!'
                            : '⚡ Razendsnel & goed! Sterk in je geheugen!'
                          : lastResult.correct
                          ? ui.quiz.correctMsg
                          : lastResult.gaveUp
                          ? isTr
                            ? `Sorun değil! Doğrusu: "${resolvedWord.target}" — bunu birazdan tekrar soracağım.`
                            : `Geen probleem! Het antwoord is "${resolvedWord.target}" — ik herhaal deze snel weer.`
                          : isTr
                          ? `Doğrusu: "${resolvedWord.target}" — bunu yakında tekrar soracağım!`
                          : `Juiste antwoord: "${resolvedWord.target}" — ik herhaal deze snel weer!`}
                      </strong>
                      <div style={{ fontSize: 12.5, color: 'var(--ink-muted)', marginTop: 2 }}>
                        {resolvedWord.target} ({resolvedWord.phonetic}) •{' '}
                        {(lastResult.rtMs / 1000).toFixed(1)}s
                      </div>
                    </div>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <button
                      type="button"
                      className="btn-soft"
                      style={{ padding: '7px 11px' }}
                      onClick={() => {
                        speakText(resolvedWord.target.split('/')[0].trim(), targetLang);
                        onListenAudio();
                      }}
                      aria-label={ui.learn.listenPronunciation}
                    >
                      <Volume2 size={15} />
                    </button>
                    <button
                      className="btn-dark"
                      onClick={() => advanceToNext(states)}
                    >
                      {ui.learn.next} <ArrowRight size={15} />
                    </button>
                  </div>
                </div>

                {/* Letter-by-letter spelling diff whenever a typo or missing accent occurred */}
                {lastResult.typingDiff?.hasDifference && !lastResult.gaveUp && (
                  <div
                    style={{
                      marginTop: 10,
                      padding: '11px 14px',
                      borderRadius: 16,
                      background: '#FFFFFF',
                      border: '1.5px solid var(--border-ink)',
                      textAlign: 'left',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 6,
                    }}
                  >
                    <div style={{ fontSize: 13, display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                      <span className="mono-label" style={{ minWidth: 88, fontSize: 10.5 }}>
                        {isTr ? 'SENİN YAZDIĞIN:' : 'JIJ TYPTE:'}
                      </span>
                      <span style={{ fontSize: 16, fontWeight: 700, letterSpacing: 0.4 }}>
                        {lastResult.typingDiff.typedChars.map((c, idx) => (
                          <span
                            key={idx}
                            style={
                              c.status === 'same'
                                ? { color: 'var(--ink)' }
                                : {
                                    color: '#B03520',
                                    background: '#FFE0DA',
                                    borderRadius: 4,
                                    padding: '0 2px',
                                    textDecoration: c.status === 'extra' ? 'line-through' : 'underline',
                                  }
                            }
                          >
                            {c.char}
                          </span>
                        ))}
                      </span>
                    </div>
                    <div style={{ fontSize: 13, display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                      <span className="mono-label" style={{ minWidth: 88, fontSize: 10.5 }}>
                        {isTr ? 'DOĞRU YAZIM:' : 'JUISTE SPELLING:'}
                      </span>
                      <span style={{ fontSize: 16, fontWeight: 700, letterSpacing: 0.4 }}>
                        {lastResult.typingDiff.expectedChars.map((c, idx) => (
                          <span
                            key={idx}
                            style={
                              c.status === 'same'
                                ? { color: 'var(--ink)' }
                                : {
                                    color: '#1F5E34',
                                    background: '#D5F5DF',
                                    borderRadius: 4,
                                    padding: '0 2px',
                                    borderBottom: '2px solid #1F5E34',
                                  }
                            }
                          >
                            {c.char}
                          </span>
                        ))}
                      </span>
                    </div>
                  </div>
                )}

                {/* Contextual Example Sentence + Interactive Word Breakdown */}
                {resolvedWord.exampleTarget && (
                  <div
                    className="tip-box"
                    style={{
                      marginTop: 10,
                      textAlign: 'left',
                    }}
                  >
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: 10,
                      }}
                    >
                      <div>
                        <strong style={{ fontSize: 13.5 }}>{resolvedWord.exampleTarget}</strong>
                        <div style={{ color: 'var(--ink-muted)', fontSize: 12.5, marginTop: 2 }}>
                          {resolvedWord.exampleNative}
                        </div>
                      </div>
                      <button
                        type="button"
                        className="btn-soft"
                        style={{ padding: '6px 10px', flexShrink: 0 }}
                        onClick={() => {
                          speakText(resolvedWord.exampleTarget, targetLang);
                          onListenAudio();
                        }}
                      >
                        <Volume2 size={14} />
                      </button>
                    </div>
                    <WordBreakdownBar
                      key={`fb-${resolvedWord.id}-${turn}`}
                      sentence={`${resolvedWord.target.split('/')[0].trim()} ${resolvedWord.exampleTarget}`}
                      direction={direction}
                      onListenAudio={onListenAudio}
                    />
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
