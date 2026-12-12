import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookmarkCheck,
  BookmarkPlus,
  BookOpen,
  CheckCircle2,
  Eye,
  Pause,
  Play,
  RotateCcw,
  Snail,
  Sparkles,
  Volume2,
  X,
  Zap,
} from 'lucide-react';
import { MINI_STORIES, MiniStory, StoryLine } from '../data/stories';
import { getVocabForDirection } from '../data/curriculum';
import { LearningDirection, VocabItem } from '../types';
import { speakText, stopSpeaking } from '../utils/speech';
import { getTargetLangCode, resolveVocabItem } from '../utils/i18n';
import { LaleMascot } from './LaleMascot';
import { InkStarBurst } from './DodoStampIcons';
import { StorySceneArt } from './StorySceneArt';
import { WordBreakdownCard } from './WordBreakdownPopover';

interface StoriesViewProps {
  direction: LearningDirection;
  learnedWordIds?: string[];
  onSaveWordToSrs?: (wordId: string, label: string) => void;
  onCompleteStory: (storyId: string, xp: number) => void;
  onListenAudio: () => void;
}

interface WordLookupResult {
  surface: string;
  lemma: string;
  meaning: string;
  vocabId: string | null;
  lineIndex: number;
  lineTarget: string;
  lineNative: string;
}

function cleanToken(raw: string): string {
  return raw.replace(/^[“”"'«»(¿¡]+|[.,!?;:”“"'»)]+$/g, '').trim();
}

function normalizeLookup(s: string, isTrTarget: boolean): string {
  return isTrTarget
    ? s.toLocaleLowerCase('tr-TR').replace(/[’']/g, '')
    : s.toLowerCase().replace(/[’']/g, '');
}

/**
 * Looks up a clicked word first in the story's curated glossary (exact + lemma),
 * then in the 3,200+ word curriculum via exact match and stem/prefix matching!
 */
function lookupClickedWord(
  rawWord: string,
  lineIndex: number,
  line: StoryLine,
  story: MiniStory,
  direction: LearningDirection,
  vocabList: VocabItem[]
): WordLookupResult {
  const isTrUi = direction === 'tr-nl'; // learning Dutch
  const targetIsTurkish = !isTrUi;
  const surface = cleanToken(rawWord);
  const norm = normalizeLookup(surface, targetIsTurkish);
  const lineTarget = isTrUi ? line.nl : line.tr;
  const lineNative = isTrUi ? line.tr : line.nl;

  // 1. Check story's curated glossary first (best accuracy for inflected forms!)
  const glMatch = story.glossary.find((g) => {
    const gSurf = normalizeLookup(targetIsTurkish ? g.surfaceTr : g.surfaceNl, targetIsTurkish);
    const gLem = normalizeLookup(targetIsTurkish ? g.lemmaTr : g.lemmaNl, targetIsTurkish);
    return gSurf === norm || gLem === norm;
  });

  // Helper to find matching vocabId in 3k curriculum for real SRS linking
  const findVocabMatch = (candidates: string[]): VocabItem | null => {
    const normCandidates = candidates
      .map((c) => normalizeLookup(c, targetIsTurkish))
      .filter((c) => c.length >= 2);

    // Pass A: Exact match on primary word
    for (const item of vocabList) {
      const res = resolveVocabItem(item, direction);
      const primary = normalizeLookup(res.target.split('/')[0].trim(), targetIsTurkish);
      const bare = primary.replace(/^(de|het|een)\s+/, '');
      if (normCandidates.includes(primary) || normCandidates.includes(bare)) {
        return item;
      }
    }

    // Pass B: Stem prefix match (great for Turkish agglutinative suffixes like parkta -> park, evden -> ev)
    let best: VocabItem | null = null;
    let bestLen = 0;
    for (const item of vocabList) {
      const res = resolveVocabItem(item, direction);
      const primary = normalizeLookup(res.target.split('/')[0].trim(), targetIsTurkish);
      const bare = primary.replace(/^(de|het|een)\s+/, '');
      if (bare.includes(' ') || bare.length < 3) continue;
      // Turkish verbs end in -mek/-mak; strip to get stem
      const stem =
        targetIsTurkish && /(mek|mak)$/.test(bare) && bare.length >= 5
          ? bare.slice(0, -3)
          : bare;
      if (stem.length < 3) continue;
      for (const cand of normCandidates) {
        if (cand.startsWith(stem) && stem.length > bestLen) {
          best = item;
          bestLen = stem.length;
        }
      }
    }
    return best;
  };

  if (glMatch) {
    const lemma = targetIsTurkish ? glMatch.lemmaTr : glMatch.lemmaNl;
    const meaning = targetIsTurkish ? glMatch.meaningNl : glMatch.meaningTr;
    const vocabHit = findVocabMatch([lemma, surface]);
    return {
      surface,
      lemma,
      meaning,
      vocabId: vocabHit?.id || null,
      lineIndex,
      lineTarget,
      lineNative,
    };
  }

  // 2. Fallback: look up directly in 3,200+ curriculum
  const vocabHit = findVocabMatch([surface]);
  if (vocabHit) {
    const res = resolveVocabItem(vocabHit, direction);
    return {
      surface,
      lemma: res.target.split('/')[0].trim(),
      meaning: res.native,
      vocabId: vocabHit.id,
      lineIndex,
      lineTarget,
      lineNative,
    };
  }

  // 3. Graceful fallback: show sentence context + audio so the reader is never stuck
  return {
    surface,
    lemma: surface,
    meaning: isTrUi
      ? 'Bu kelimenin bağlamı için aşağıdaki cümle çevirisine bakabilirsin.'
      : 'Tik hieronder op "Toon zin" om dit woord in de context van de zin te zien.',
    vocabId: null,
    lineIndex,
    lineTarget,
    lineNative,
  };
}

export const StoriesView: React.FC<StoriesViewProps> = ({
  direction,
  learnedWordIds = [],
  onSaveWordToSrs,
  onCompleteStory,
  onListenAudio,
}) => {
  const isTr = direction === 'tr-nl';
  const targetLang = getTargetLangCode(direction);
  const vocabList = useMemo(() => getVocabForDirection(direction), [direction]);

  const [levelFilter, setLevelFilter] = useState<'ALL' | 'A0' | 'A1' | 'A2' | 'B1'>('ALL');
  const [activeStory, setActiveStory] = useState<MiniStory | null>(null);

  // Shadowing audio player state
  const [isPlaying, setIsPlaying] = useState(false);
  const [playingIdx, setPlayingIdx] = useState<number | null>(null);
  const [pausedAtIdx, setPausedAtIdx] = useState<number>(0);
  const [slowSpeed, setSlowSpeed] = useState(false);
  const playSessionRef = useRef(0);
  const slowSpeedRef = useRef(false);
  slowSpeedRef.current = slowSpeed;

  // Word-by-word lookup popup state
  const [lookup, setLookup] = useState<WordLookupResult | null>(null);
  const [showLineTransInPopup, setShowLineTransInPopup] = useState(false);
  const [savedLocalIds, setSavedLocalIds] = useState<string[]>([]);

  // Comprehension questions (hidden until user clicks "Klaar met lezen?")
  const [showQuestions, setShowQuestions] = useState(false);
  const [revealedQHints, setRevealedQHints] = useState<number[]>([]);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [claimed, setClaimed] = useState(false);

  useEffect(() => {
    return () => {
      playSessionRef.current += 1;
      stopSpeaking();
    };
  }, []);

  const stopAudioPlayback = (resetCursor = false) => {
    playSessionRef.current += 1;
    stopSpeaking();
    setIsPlaying(false);
    if (resetCursor) {
      setPlayingIdx(null);
      setPausedAtIdx(0);
    }
  };

  const openStory = (story: MiniStory) => {
    stopAudioPlayback(true);
    setActiveStory(story);
    setLookup(null);
    setShowLineTransInPopup(false);
    setShowQuestions(false);
    setRevealedQHints([]);
    setAnswers({});
    setClaimed(false);
  };

  const startPlaybackFrom = async (startIdx: number) => {
    if (!activeStory) return;
    playSessionRef.current += 1;
    const sessionId = playSessionRef.current;
    stopSpeaking();
    setIsPlaying(true);

    for (let i = startIdx; i < activeStory.lines.length; i++) {
      if (playSessionRef.current !== sessionId) return;
      const line = activeStory.lines[i];
      const text = isTr ? line.nl : line.tr;
      setPlayingIdx(i);
      setPausedAtIdx(i);
      await speakText(text, targetLang, slowSpeedRef.current);
      if (playSessionRef.current !== sessionId) return;
      onListenAudio();
      await new Promise((r) => setTimeout(r, 260));
    }

    if (playSessionRef.current === sessionId) {
      setIsPlaying(false);
      setPlayingIdx(null);
      setPausedAtIdx(0);
    }
  };

  const handleTogglePlayPause = () => {
    if (!activeStory) return;
    if (isPlaying) {
      // Pause right on the active sentence so resuming continues smoothly!
      playSessionRef.current += 1;
      stopSpeaking();
      setIsPlaying(false);
    } else {
      const startAt = pausedAtIdx < activeStory.lines.length ? pausedAtIdx : 0;
      startPlaybackFrom(startAt);
    }
  };

  const handleWordClick = (rawWord: string, lineIdx: number, line: StoryLine) => {
    if (!activeStory) return;
    const cleaned = cleanToken(rawWord);
    if (!cleaned) return;
    const result = lookupClickedWord(cleaned, lineIdx, line, activeStory, direction, vocabList);
    setLookup(result);
    setShowLineTransInPopup(false);
    // Pause full story if playing so audio doesn't overlap
    if (isPlaying) {
      playSessionRef.current += 1;
      stopSpeaking();
      setIsPlaying(false);
    }
    speakText(cleaned, targetLang, slowSpeedRef.current);
    onListenAudio();
  };

  const handleSaveLookupToSrs = () => {
    if (!lookup || !lookup.vocabId || !onSaveWordToSrs) return;
    onSaveWordToSrs(lookup.vocabId, lookup.lemma);
    setSavedLocalIds((prev) =>
      prev.includes(lookup.vocabId!) ? prev : [...prev, lookup.vocabId!]
    );
  };

  // Group story lines into clean book paragraphs
  const paragraphs = useMemo(() => {
    if (!activeStory) return [] as { line: StoryLine; idx: number }[][];
    const groups: { line: StoryLine; idx: number }[][] = [];
    let current: { line: StoryLine; idx: number }[] = [];
    activeStory.lines.forEach((line, idx) => {
      if (line.paragraphBreak && current.length > 0) {
        groups.push(current);
        current = [];
      }
      current.push({ line, idx });
    });
    if (current.length > 0) groups.push(current);
    return groups;
  }, [activeStory]);

  const filteredStories =
    levelFilter === 'ALL'
      ? MINI_STORIES
      : MINI_STORIES.filter((s) => s.level === levelFilter);

  // ============================================
  // STORY LIBRARY OVERVIEW
  // ============================================
  if (!activeStory) {
    return (
      <div>
        <div className="companion-card" style={{ marginBottom: 14 }}>
          <div className="companion-row">
            <LaleMascot mood="happy" size={74} />
            <div className="speech-bubble">
              <span className="mono-label">
                {isTr
                  ? `COMPREHENSIBLE INPUT • ${MINI_STORIES.length} KISA HİKAYE (A0–B1)`
                  : `COMPREHENSIBLE INPUT • ${MINI_STORIES.length} VERHALEN (A0–B1)`}
              </span>
              <h1 style={{ fontSize: 23 }}>
                {isTr ? 'Kitap okur gibi doğal öğren!' : 'Leer door simpelweg te lezen!'}
              </h1>
              <p>
                {isTr
                  ? 'A0’dan B1’e büyüyen hikayeleri kesintisiz oku, anlamadığın kelimelere dokunup SRS’e kaydet ve sesli takiple (shadowing) birlikte oku.'
                  : 'Lees doorlopende verhalen van A0 tot B1, tik op een los woord voor betekenis + SRS, en lees hardop mee met de shadowing-speler.'}
              </p>
            </div>
          </div>

          {/* Level Filters (matching Conversations!) */}
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 12 }}>
            {(['ALL', 'A0', 'A1', 'A2', 'B1'] as const).map((lvl) => (
              <button
                key={lvl}
                type="button"
                className={`quick-chip ${levelFilter === lvl ? 'primary' : ''}`}
                style={{ padding: '6px 12px', fontSize: 12 }}
                onClick={() => setLevelFilter(lvl)}
              >
                {lvl === 'ALL'
                  ? isTr
                    ? `Tümü (${MINI_STORIES.length})`
                    : `Alle (${MINI_STORIES.length})`
                  : lvl === 'A0'
                  ? '🌱 A0'
                  : lvl === 'A1'
                  ? '🌿 A1'
                  : lvl === 'A2'
                  ? '☀️ A2'
                  : '🏆 B1'}
              </button>
            ))}
          </div>
        </div>

        <div className="category-grid">
          {filteredStories.map((st) => (
            <button
              key={st.id}
              className="category-tile"
              style={{
                background: '#FFFCF5',
                padding: 0,
                overflow: 'hidden',
                minHeight: 220,
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                textAlign: 'left',
              }}
              onClick={() => openStory(st)}
            >
              <div style={{ width: '100%', position: 'relative' }}>
                <StorySceneArt scene={st.scene} height={92} />
                <span
                  className="mono-label"
                  style={{
                    position: 'absolute',
                    top: 10,
                    left: 10,
                    background: 'rgba(255,255,255,0.92)',
                    color: st.accentText,
                    padding: '3px 9px',
                    borderRadius: 999,
                    fontWeight: 800,
                    fontSize: 10.5,
                  }}
                >
                  {st.level} • {st.lines.length} {isTr ? 'CÜMLE' : 'ZINNEN'}
                </span>
              </div>

              <div style={{ padding: '12px 15px 14px', flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                <div>
                  <h3 style={{ fontSize: 17, color: '#111827', lineHeight: 1.25 }}>
                    {isTr ? st.titleTr : st.titleNl}
                  </h3>
                  <div className="mono-label" style={{ color: st.accentText, marginTop: 3, fontSize: 10.5 }}>
                    {isTr ? st.titleNl : st.titleTr}
                  </div>
                  <p style={{ fontSize: 12.5, color: '#374151', marginTop: 6, lineHeight: 1.4 }}>
                    {isTr ? st.summaryTr : st.summaryNl}
                  </p>
                </div>

                <div
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 6,
                    fontSize: 12.5,
                    fontWeight: 700,
                    color: st.accentText,
                    marginTop: 10,
                  }}
                >
                  <BookOpen size={14} /> {isTr ? 'Oku & Dinle' : 'Lees & Luister'}
                </div>
              </div>
            </button>
          ))}
        </div>
      </div>
    );
  }

  // ============================================
  // ACTIVE BOOK PAGE READER
  // ============================================
  const xpReward =
    activeStory.level === 'B1'
      ? 60
      : activeStory.level === 'A2'
      ? 45
      : activeStory.level === 'A1'
      ? 35
      : 25;

  const allCorrect = activeStory.questions.every((q, qIdx) => {
    const picked = answers[qIdx];
    return picked !== undefined && q.options[picked]?.isCorrect;
  });

  const isLookupAlreadySaved =
    Boolean(lookup?.vocabId) &&
    (learnedWordIds.includes(lookup!.vocabId!) || savedLocalIds.includes(lookup!.vocabId!));

  return (
    <div style={{ maxWidth: 740, margin: '0 auto', paddingBottom: lookup ? 150 : 20 }}>
      {/* Top Bar: Back button */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 8,
          marginBottom: 12,
        }}
      >
        <button
          className="btn-soft"
          onClick={() => {
            stopAudioPlayback(true);
            setActiveStory(null);
          }}
        >
          <ArrowLeft size={15} /> {isTr ? 'Tüm hikayeler' : 'Alle verhalen'}
        </button>

        <span
          className="mono-label"
          style={{
            background: activeStory.color,
            color: activeStory.accentText,
            padding: '4px 10px',
            borderRadius: 999,
            fontWeight: 800,
          }}
        >
          {activeStory.level} • {activeStory.lines.length} {isTr ? 'CÜMLE' : 'ZINNEN'}
        </span>
      </div>

      {/* Book Page Container */}
      <article
        style={{
          background: '#FFFCF5',
          borderRadius: 28,
          border: '1.5px solid var(--border-ink)',
          overflow: 'hidden',
          boxShadow: '0 8px 24px rgba(31, 30, 28, 0.06)',
        }}
      >
        {/* Atmospheric Dual-Coding Header Illustration */}
        <div style={{ position: 'relative' }}>
          <StorySceneArt scene={activeStory.scene} height={156} />
          <div
            style={{
              position: 'absolute',
              inset: 0,
              background:
                'linear-gradient(180deg, rgba(31,30,28,0.02) 35%, rgba(31,30,28,0.68) 100%)',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'flex-end',
              padding: '18px 22px',
              color: '#FFFFFF',
            }}
          >
            <span
              className="mono-label"
              style={{ color: 'rgba(255,255,255,0.88)', fontWeight: 700, fontSize: 11 }}
            >
              {activeStory.level} • {isTr ? activeStory.titleNl : activeStory.titleTr}
            </span>
            <h1 className="serif-title" style={{ fontSize: 27, color: '#FFFFFF', lineHeight: 1.15, marginTop: 2 }}>
              {isTr ? activeStory.titleTr : activeStory.titleNl}
            </h1>
          </div>
        </div>

        {/* Sleek Sticky Shadowing Audio Player */}
        <div
          style={{
            position: 'sticky',
            top: 0,
            zIndex: 20,
            background: 'rgba(255, 252, 245, 0.96)',
            backdropFilter: 'blur(8px)',
            borderBottom: '1px solid rgba(31, 30, 28, 0.1)',
            padding: '11px 18px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 10,
            flexWrap: 'wrap',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <button
              type="button"
              className="btn-dark"
              style={{ padding: '8px 15px', fontSize: 13 }}
              onClick={handleTogglePlayPause}
            >
              {isPlaying ? <Pause size={14} /> : <Play size={14} />}
              {isPlaying
                ? isTr
                  ? 'Duraklat'
                  : 'Pauze'
                : pausedAtIdx > 0
                ? isTr
                  ? 'Devam et'
                  : 'Hervat'
                : isTr
                ? 'Sesli oku (Shadowing)'
                : 'Lees voor (Shadowing)'}
            </button>

            <button
              type="button"
              className={`quick-chip ${slowSpeed ? 'primary' : ''}`}
              style={{ padding: '7px 11px', fontSize: 12 }}
              onClick={() => setSlowSpeed((s) => !s)}
              title={isTr ? 'Okuma hızı' : 'Voorleessnelheid'}
            >
              {slowSpeed ? <Snail size={13} /> : <Zap size={13} />}
              {slowSpeed ? '0.75x' : '1.0x'}
            </button>

            {(isPlaying || pausedAtIdx > 0) && (
              <button
                type="button"
                className="btn-soft"
                style={{ padding: '7px 9px' }}
                onClick={() => stopAudioPlayback(true)}
                aria-label={isTr ? 'Baştan başlat' : 'Opnieuw'}
              >
                <RotateCcw size={13} />
              </button>
            )}
          </div>

          <span className="mono-label" style={{ fontSize: 11, color: '#374151' }}>
            {playingIdx !== null
              ? isTr
                ? `CÜMLE ${playingIdx + 1} / ${activeStory.lines.length}`
                : `ZIN ${playingIdx + 1} / ${activeStory.lines.length}`
              : isTr
              ? '💡 ANLAMAK İÇİN KELİMEYE DOKUN'
              : '💡 TIK OP EEN WOORD VOOR BETEKENIS'}
          </span>
        </div>

        {/* Continuous Flowing Book Text (No boxes, no per-line buttons!) */}
        <div
          style={{
            padding: '24px 24px 28px',
            fontFamily: '"Fraunces", Georgia, serif',
            fontSize: 19,
            lineHeight: 2.05,
            color: '#1F1E1C',
          }}
        >
          {paragraphs.map((para, pIdx) => (
            <p
              key={pIdx}
              style={{
                marginBottom: pIdx < paragraphs.length - 1 ? 20 : 0,
              }}
            >
              {para.map(({ line, idx }) => {
                const targetText = isTr ? line.nl : line.tr;
                const isShadowActive = playingIdx === idx;
                const tokens = targetText.split(/\s+/);

                return (
                  <span
                    key={idx}
                    style={{
                      background: isShadowActive ? '#FFF0A8' : 'transparent',
                      borderRadius: 8,
                      padding: isShadowActive ? '2px 5px' : '0',
                      transition: 'background 0.25s ease',
                      marginRight: 6,
                    }}
                  >
                    {tokens.map((tok, tIdx) => {
                      const isSelectedWord =
                        lookup?.lineIndex === idx &&
                        cleanToken(tok) === lookup.surface;
                      return (
                        <React.Fragment key={tIdx}>
                          <span
                            role="button"
                            tabIndex={0}
                            onClick={() => handleWordClick(tok, idx, line)}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter' || e.key === ' ') {
                                e.preventDefault();
                                handleWordClick(tok, idx, line);
                              }
                            }}
                            style={{
                              cursor: 'pointer',
                              borderRadius: 6,
                              padding: '1px 2px',
                              background: isSelectedWord ? '#FFD466' : 'transparent',
                              borderBottom: isSelectedWord
                                ? '2px solid #1F1E1C'
                                : '1px dotted rgba(31, 30, 28, 0.22)',
                              transition: 'background 0.15s ease',
                            }}
                          >
                            {tok}
                          </span>
                          {tIdx < tokens.length - 1 ? ' ' : ''}
                        </React.Fragment>
                      );
                    })}
                  </span>
                );
              })}
            </p>
          ))}
        </div>

        {/* End-of-Page Ink Starburst Vignette + Gate: Reveal Questions ONLY after reading! */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 10,
            padding: '4px 24px 16px',
            opacity: 0.72,
          }}
        >
          <span style={{ height: 1, width: 42, background: 'rgba(27,26,24,0.18)' }} />
          <InkStarBurst size={20} color="#1B1A18" />
          <span style={{ height: 1, width: 42, background: 'rgba(27,26,24,0.18)' }} />
        </div>

        {!showQuestions && (
          <div
            style={{
              padding: '0 24px 24px',
              borderTop: '1px dashed rgba(31, 30, 28, 0.12)',
              paddingTop: 18,
              textAlign: 'center',
            }}
          >
            <button
              type="button"
              className="btn-coral"
              style={{ width: '100%', padding: '14px 18px', fontSize: 15 }}
              onClick={() => {
                stopAudioPlayback(false);
                setLookup(null);
                setShowQuestions(true);
              }}
            >
              📖{' '}
              {isTr
                ? `Okumayı bitirdin mi? Anlama sorularını yanıtla (+${xpReward} XP)`
                : `Klaar met lezen? Beantwoord de begripsvragen (+${xpReward} XP)`}{' '}
              <ArrowRight size={16} />
            </button>
          </div>
        )}
      </article>

      {/* Comprehension Questions (Shown only AFTER reading; A2/B1 asked in target language!) */}
      {showQuestions && (
        <div className="companion-card" style={{ marginTop: 16 }}>
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: 8,
            }}
          >
            <span className="mono-label" style={{ fontWeight: 700 }}>
              {isTr
                ? `ANLAMA SORULARI (+${xpReward} XP)`
                : `BEGRIPSVRAGEN (+${xpReward} XP)`}
            </span>
            {(activeStory.level === 'A2' || activeStory.level === 'B1') && (
              <span
                className="mono-label"
                style={{
                  background: 'var(--lavender-soft)',
                  color: '#49308A',
                  padding: '3px 9px',
                  borderRadius: 999,
                  fontWeight: 700,
                }}
              >
                🎯 {isTr ? 'Hedef dilde sorular (Hollandaca)' : 'Vragen in het Turks (A2/B1)'}
              </span>
            )}
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 18, marginTop: 14 }}>
            {activeStory.questions.map((q, qIdx) => {
              // On A2/B1, display question & options in the TARGET language!
              const askInTarget = Boolean(q.useTargetLang);
              const qPrimary = askInTarget
                ? isTr
                  ? q.qNl
                  : q.qTr
                : isTr
                ? q.qTr
                : q.qNl;
              const qHint = isTr ? q.qTr : q.qNl;
              const hintVisible = revealedQHints.includes(qIdx);

              return (
                <div key={qIdx}>
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'flex-start',
                      justifyContent: 'space-between',
                      gap: 8,
                      marginBottom: 8,
                    }}
                  >
                    <strong style={{ fontSize: 15.5, lineHeight: 1.4 }}>
                      {qIdx + 1}. {qPrimary}
                    </strong>
                    {askInTarget && (
                      <button
                        type="button"
                        className="btn-soft"
                        style={{ padding: '4px 8px', fontSize: 11, flexShrink: 0 }}
                        onClick={() =>
                          setRevealedQHints((prev) =>
                            prev.includes(qIdx) ? prev.filter((x) => x !== qIdx) : [...prev, qIdx]
                          )
                        }
                      >
                        <Eye size={12} /> {isTr ? 'TR' : 'NL'}
                      </button>
                    )}
                  </div>

                  {askInTarget && hintVisible && (
                    <div
                      style={{
                        fontSize: 12.5,
                        color: 'var(--ink-muted)',
                        marginBottom: 8,
                        fontStyle: 'italic',
                      }}
                    >
                      💡 {qHint}
                    </div>
                  )}

                  <div style={{ display: 'flex', flexDirection: 'column', gap: 7 }}>
                    {q.options.map((opt, oIdx) => {
                      const picked = answers[qIdx] === oIdx;
                      let bg = '#FFFFFF';
                      let borderColor = 'var(--border-ink)';
                      if (picked) {
                        bg = opt.isCorrect ? 'var(--mint-soft)' : 'var(--coral-soft)';
                        borderColor = opt.isCorrect ? '#2E8B57' : '#D9534F';
                      }
                      const optLabel = askInTarget
                        ? isTr
                          ? opt.nl
                          : opt.tr
                        : isTr
                        ? opt.tr
                        : opt.nl;

                      return (
                        <button
                          key={oIdx}
                          type="button"
                          onClick={() => setAnswers((prev) => ({ ...prev, [qIdx]: oIdx }))}
                          style={{
                            background: bg,
                            border: `1.5px solid ${borderColor}`,
                            borderRadius: 15,
                            padding: '11px 14px',
                            textAlign: 'left',
                            fontSize: 14,
                            fontWeight: 600,
                            color: '#1F2937',
                          }}
                        >
                          {optLabel}
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>

          {allCorrect && (
            <div
              style={{
                marginTop: 16,
                padding: '14px 16px',
                borderRadius: 18,
                background: 'var(--mint-soft)',
                border: '1.5px solid #2E8B57',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 10,
                flexWrap: 'wrap',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <CheckCircle2 size={22} color="#1F5E34" />
                <strong style={{ color: '#1F5E34' }}>
                  {isTr ? 'Harika! Hikayeyi tamamen anladın!' : 'Geweldig! Je hebt het verhaal helemaal begrepen!'}
                </strong>
              </div>
              {!claimed ? (
                <button
                  type="button"
                  className="btn-coral"
                  onClick={() => {
                    setClaimed(true);
                    onCompleteStory(activeStory.id, xpReward);
                  }}
                >
                  <Sparkles size={15} /> {isTr ? `+${xpReward} XP Al` : `Claim +${xpReward} XP`}
                </button>
              ) : (
                <span className="mono-label" style={{ color: '#1F5E34', fontWeight: 700 }}>
                  ✓ +{xpReward} XP
                </span>
              )}
            </div>
          )}
        </div>
      )}

      {/* Floating Word-by-Word Lookup + SRS Save Popup */}
      {lookup && (
        <div
          style={{
            position: 'fixed',
            left: '50%',
            transform: 'translateX(-50%)',
            bottom: 'calc(78px + env(safe-area-inset-bottom, 0px))',
            width: 'min(94vw, 560px)',
            background: '#FFFFFF',
            border: '2px solid #1F1E1C',
            borderRadius: 22,
            padding: '14px 16px',
            boxShadow: '0 14px 36px rgba(31, 30, 28, 0.22)',
            zIndex: 60,
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'flex-start',
              justifyContent: 'space-between',
              gap: 10,
            }}
          >
            <div style={{ flex: 1 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                <strong style={{ fontSize: 18, color: '#111827' }}>{lookup.surface}</strong>
                {lookup.lemma.toLowerCase() !== lookup.surface.toLowerCase() && (
                  <span
                    className="mono-label"
                    style={{
                      background: 'var(--yellow-soft)',
                      color: '#7A5400',
                      padding: '2px 8px',
                      borderRadius: 999,
                      fontWeight: 700,
                      fontSize: 11,
                    }}
                  >
                    {isTr ? 'Kök:' : 'Stam:'} {lookup.lemma}
                  </span>
                )}
                <button
                  type="button"
                  onClick={() => {
                    speakText(lookup.surface, targetLang, slowSpeedRef.current);
                    onListenAudio();
                  }}
                  aria-label="Luister woord"
                  style={{
                    width: 30,
                    height: 30,
                    borderRadius: '50%',
                    background: '#1F1E1C',
                    color: '#FFFFFF',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <Volume2 size={13} />
                </button>
              </div>
              <div style={{ fontSize: 14.5, color: '#1F2937', marginTop: 4, fontWeight: 600 }}>
                {lookup.meaning}
              </div>
            </div>

            <button
              type="button"
              onClick={() => setLookup(null)}
              aria-label="Sluiten"
              style={{
                width: 30,
                height: 30,
                borderRadius: '50%',
                background: 'rgba(31,30,28,0.08)',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
              }}
            >
              <X size={15} />
            </button>
          </div>

          <WordBreakdownCard
            word={lookup.surface}
            direction={direction}
            onListenAudio={onListenAudio}
            compact
          />

          {showLineTransInPopup && (
            <div
              style={{
                marginTop: 9,
                padding: '8px 11px',
                borderRadius: 12,
                background: 'var(--cream-deep)',
                fontSize: 12.5,
                color: '#374151',
                lineHeight: 1.4,
              }}
            >
              {lookup.lineNative}
            </div>
          )}

          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 8,
              marginTop: 11,
              flexWrap: 'wrap',
            }}
          >
            <button
              type="button"
              className="btn-soft"
              style={{ padding: '6px 11px', fontSize: 12 }}
              onClick={() => setShowLineTransInPopup((s) => !s)}
            >
              <Eye size={13} />{' '}
              {showLineTransInPopup
                ? isTr
                  ? 'Cümleyi gizle'
                  : 'Verberg zin'
                : isTr
                ? 'Tüm cümleyi çevir'
                : 'Toon hele zin'}
            </button>

            {lookup.vocabId && onSaveWordToSrs && (
              <button
                type="button"
                className={isLookupAlreadySaved ? 'btn-soft' : 'btn-coral'}
                style={{ padding: '7px 13px', fontSize: 12.5 }}
                disabled={isLookupAlreadySaved}
                onClick={handleSaveLookupToSrs}
              >
                {isLookupAlreadySaved ? (
                  <>
                    <BookmarkCheck size={14} color="#1F5E34" />{' '}
                    {isTr ? 'SRS’te kayıtlı' : 'In SRS bewaard'}
                  </>
                ) : (
                  <>
                    <BookmarkPlus size={14} />{' '}
                    {isTr ? '+ SRS’e kaydet' : '+ Bewaar in SRS'}
                  </>
                )}
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
