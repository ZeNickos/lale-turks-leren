import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Brain,
  Check,
  ExternalLink,
  Gamepad2,
  Layers,
  Mic,
  MicOff,
  RotateCcw,
  Search,
  Shuffle,
  Snail,
  Sparkles,
  Volume2,
  Youtube,
} from 'lucide-react';
import {
  CATEGORIES,
  getVocabForDirection,
  getYouTubeLessonsForDirection,
} from '../data/curriculum';
import { CategoryId, CefrLevel, LearningDirection, LearnMode, UserProgress } from '../types';
import { WordIllustration } from './WordIllustration';
import { LaleMascot, MascotMood } from './LaleMascot';
import { QuizMode } from './QuizMode';
import { SlimStampenView } from './SlimStampenView';
import { splitIntoChunks } from '../utils/slimStampen';
import {
  evaluatePronunciation,
  isIosDevice,
  isSpeechRecognitionSupported,
  PronunciationResult,
  speakText,
  stopSpeaking,
} from '../utils/speech';
import {
  getCategoryDisplay,
  getRecognitionLang,
  getTargetLangCode,
  getUiText,
  resolveVocabItem,
} from '../utils/i18n';

interface LearnViewProps {
  direction: LearningDirection;
  viewMode: 'categories' | 'session';
  selectedCategory: CategoryId;
  selectedMode: LearnMode;
  progress: UserProgress;
  onSelectCategory: (cat: CategoryId) => void;
  onShowCategories: () => void;
  onSelectMode: (mode: LearnMode) => void;
  onMarkLearned: (wordId: string) => void;
  onFlashcardResult: (wordId: string, known: boolean) => void;
  onSpokenSuccess: (wordId: string) => void;
  onListenAudio: () => void;
}

export const LearnView: React.FC<LearnViewProps> = ({
  direction,
  viewMode,
  selectedCategory,
  selectedMode,
  progress,
  onSelectCategory,
  onShowCategories,
  onSelectMode,
  onMarkLearned,
  onFlashcardResult,
  onSpokenSuccess,
  onListenAudio,
}) => {
  const [levelFilter, setLevelFilter] = useState<'ALL' | CefrLevel>('ALL');
  const ui = getUiText(direction);
  const targetLang = getTargetLangCode(direction);
  const recLang = getRecognitionLang(direction);
  const uiLang: 'nl' | 'tr' = direction === 'tr-nl' ? 'tr' : 'nl';

  const category = CATEGORIES.find((c) => c.id === selectedCategory) || CATEGORIES[0];
  const catDisp = getCategoryDisplay(category, direction);
  const allVocab = getVocabForDirection(direction);
  const allCategoryWords = allVocab.filter((w) => w.categoryId === selectedCategory);
  const chunks = splitIntoChunks(allCategoryWords, 20);
  const allVideos = getYouTubeLessonsForDirection(direction);
  const videos = allVideos.filter((v) => v.categoryId === selectedCategory);

  // Active 20-word chunk index (-1 means "All words in category")
  const [activeChunkIdx, setActiveChunkIdx] = useState<number>(() => {
    const firstIncomplete = chunks.findIndex((ch) =>
      ch.words.some((w) => !progress.learnedWordIds.includes(w.id))
    );
    return firstIncomplete >= 0 ? firstIncomplete : 0;
  });

  const activeChunk =
    activeChunkIdx >= 0 && chunks[activeChunkIdx] ? chunks[activeChunkIdx] : chunks[0];
  const rawWords =
    activeChunkIdx === -1 ? allCategoryWords : activeChunk?.words || allCategoryWords;
  const previousChunkWords =
    activeChunkIdx > 0
      ? chunks.slice(0, activeChunkIdx).flatMap((c) => c.words)
      : [];

  const [isShuffled, setIsShuffled] = useState(false);
  const [shuffledWords, setShuffledWords] = useState(rawWords);
  const [index, setIndex] = useState(() => {
    const firstUnlearned = rawWords.findIndex(
      (w) => !progress.learnedWordIds.includes(w.id)
    );
    return firstUnlearned >= 0 ? firstUnlearned : 0;
  });
  const [flipped, setFlipped] = useState(false);
  const [reverseCard, setReverseCard] = useState(false);
  const [focusMenuOpen, setFocusMenuOpen] = useState(false);
  const [customYtQuery, setCustomYtQuery] = useState('');

  const [isListening, setIsListening] = useState(false);
  const [shadowingMode, setShadowingMode] = useState(false);
  const [liveTranscript, setLiveTranscript] = useState('');
  const [manualSpeakInput, setManualSpeakInput] = useState('');
  const [speechResult, setSpeechResult] = useState<PronunciationResult | null>(null);
  const [speechError, setSpeechError] = useState<string | null>(null);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const recognitionRef = useRef<any>(null);
  const watchdogRef = useRef<number | null>(null);
  const dictationInputRef = useRef<HTMLInputElement | null>(null);
  const latestTranscriptRef = useRef('');
  const evaluatedRef = useRef(false);
  const isIos = isIosDevice();

  const words = isShuffled ? shuffledWords : rawWords;
  const learnedInCatCount = rawWords.filter((w) =>
    progress.learnedWordIds.includes(w.id)
  ).length;
  const allLearnedInCat = rawWords.length > 0 && learnedInCatCount === rawWords.length;

  const triggerShuffle = () => {
    const copy = [...rawWords];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    setShuffledWords(copy);
    setIsShuffled(true);
    setIndex(0);
    setFlipped(false);
    setSpeechResult(null);
    setSpeechError(null);
  };

  // Reset to first incomplete 20-word chunk when category or language direction changes
  useEffect(() => {
    const freshCatWords = getVocabForDirection(direction).filter(
      (w) => w.categoryId === selectedCategory
    );
    const freshChunks = splitIntoChunks(freshCatWords, 20);
    const firstIncChunk = freshChunks.findIndex((ch) =>
      ch.words.some((w) => !progress.learnedWordIds.includes(w.id))
    );
    const targetChunkIdx = firstIncChunk >= 0 ? firstIncChunk : 0;
    const chunkWords = freshChunks[targetChunkIdx]?.words || freshCatWords;
    const firstUnlearned = chunkWords.findIndex(
      (w) => !progress.learnedWordIds.includes(w.id)
    );
    setActiveChunkIdx(targetChunkIdx);
    setIsShuffled(false);
    setShuffledWords(chunkWords);
    setIndex(firstUnlearned >= 0 ? firstUnlearned : 0);
    setFlipped(false);
    setSpeechResult(null);
    setSpeechError(null);
    stopListening();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedCategory, direction]);

  const handleSelectChunk = (chunkIdx: number) => {
    const targetWords =
      chunkIdx === -1 ? allCategoryWords : chunks[chunkIdx]?.words || allCategoryWords;
    const firstUnlearned = targetWords.findIndex(
      (w) => !progress.learnedWordIds.includes(w.id)
    );
    setActiveChunkIdx(chunkIdx);
    setIsShuffled(false);
    setShuffledWords(targetWords);
    setIndex(firstUnlearned >= 0 ? firstUnlearned : 0);
    setFlipped(false);
    setSpeechResult(null);
    setSpeechError(null);
  };

  useEffect(() => {
    setFlipped(false);
    setFocusMenuOpen(false);
    setSpeechResult(null);
    setSpeechError(null);
    stopListening();
  }, [selectedMode]);

  const rawCurrent = words[index] || words[0];
  const currentWord = rawCurrent ? resolveVocabItem(rawCurrent, direction) : null;
  const isLearned = currentWord
    ? progress.learnedWordIds.includes(currentWord.id)
    : false;

  const handleNext = () => {
    setFlipped(false);
    setSpeechResult(null);
    setSpeechError(null);
    setIndex((prev) => (prev + 1) % words.length);
  };

  const handlePrev = () => {
    setFlipped(false);
    setSpeechResult(null);
    setSpeechError(null);
    setIndex((prev) => (prev - 1 + words.length) % words.length);
  };

  const handlePlayAudio = (text: string, slow = false) => {
    speakText(text, targetLang, slow);
    onListenAudio();
  };

  const stopListening = () => {
    if (watchdogRef.current) {
      window.clearTimeout(watchdogRef.current);
      watchdogRef.current = null;
    }
    if (recognitionRef.current) {
      try {
        recognitionRef.current.onstart = null;
        recognitionRef.current.onresult = null;
        recognitionRef.current.onerror = null;
        recognitionRef.current.onend = null;
        recognitionRef.current.abort();
      } catch {
        // ignore
      }
      recognitionRef.current = null;
    }
    setIsListening(false);
  };

  const evaluateSpokenText = (spoken: string) => {
    if (!currentWord) return;
    const targetPhrase = shadowingMode
      ? currentWord.exampleTarget.split('|')[0].trim()
      : currentWord.target.split('/')[0].trim();
    const res = evaluatePronunciation(targetPhrase, spoken, uiLang);
    setSpeechResult(res);
    if (res.passed) {
      onSpokenSuccess(currentWord.id);
    }
  };

  const startSpeakingPractice = () => {
    if (!currentWord) return;
    stopListening();
    stopSpeaking();
    setSpeechResult(null);
    setSpeechError(null);
    setLiveTranscript('');
    latestTranscriptRef.current = '';
    evaluatedRef.current = false;

    // On iOS Safari / iOS PWA, Apple's webkitSpeechRecognition freezes WebKit on the 2nd attempt!
    // Focus the native iPhone keyboard dictation input instead — 100% reliable and never freezes!
    if (isIos) {
      dictationInputRef.current?.focus();
      setSpeechError(
        direction === 'tr-nl'
          ? '📱 iPhone’da en sorunsuz yöntem: Klavyenin sağ altındaki mikrofon 🎙️ tuşuna dokunup konuş, ardından "Kontrol et"e bas!'
          : '📱 Op iPhone werkt de microfoon 🎙️ rechtsonder op je toetsenbord het beste (bevriest nooit!). Tik op 🎙️, spreek in en druk op Check!'
      );
      return;
    }

    if (!isSpeechRecognitionSupported()) {
      setSpeechError(
        direction === 'tr-nl'
          ? 'Tarayıcın doğrudan mikrofon tanımayı desteklemiyor. Aşağıdaki kutuya dokunup telefon klavyendeki mikrofon 🎙️ ile konuşabilirsin!'
          : 'Je browser ondersteunt directe spraakherkenning niet. Tik op het vakje hieronder en gebruik de microfoon 🎙️ op je telefoon-toetsenbord!'
      );
      return;
    }

    const SpeechRecognitionCtor =
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    const recognition = new SpeechRecognitionCtor();
    recognition.lang = recLang;
    recognition.interimResults = true;
    recognition.continuous = false;
    recognition.maxAlternatives = 3;

    recognition.onstart = () => setIsListening(true);

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    recognition.onresult = (event: any) => {
      let combined = '';
      let hasFinal = false;
      const finals: string[] = [];

      for (let i = 0; i < event.results.length; i++) {
        const res = event.results[i];
        if (res.isFinal) {
          hasFinal = true;
          for (let j = 0; j < res.length; j++) {
            finals.push(res[j].transcript);
          }
        }
        combined += res[0]?.transcript || '';
      }

      const cleanLive = combined.trim();
      if (cleanLive) {
        latestTranscriptRef.current = cleanLive;
        setLiveTranscript(cleanLive);
      }

      if (hasFinal && finals.length > 0 && !evaluatedRef.current) {
        evaluatedRef.current = true;
        if (watchdogRef.current) {
          window.clearTimeout(watchdogRef.current);
          watchdogRef.current = null;
        }
        const targetPhrase = shadowingMode
          ? currentWord.exampleTarget.split('|')[0].trim()
          : currentWord.target.split('/')[0].trim();
        let best = evaluatePronunciation(targetPhrase, finals[0] || '', uiLang);
        for (const alt of finals.slice(1)) {
          const candidate = evaluatePronunciation(targetPhrase, alt, uiLang);
          if (candidate.score > best.score) best = candidate;
        }
        setSpeechResult(best);
        if (best.passed) {
          onSpokenSuccess(currentWord.id);
        }
      }
    };

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    recognition.onerror = (event: any) => {
      stopListening();
      if (evaluatedRef.current) return;
      if (latestTranscriptRef.current) {
        evaluatedRef.current = true;
        evaluateSpokenText(latestTranscriptRef.current);
        return;
      }
      if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
        setSpeechError(
          direction === 'tr-nl'
            ? 'Mikrofon izni kapalı olabilir. Tarayıcı izinlerini kontrol et veya aşağıdaki kutuda klavye mikrofonunu 🎙️ kullan!'
            : 'Microfoontoestemming staat mogelijk uit. Controleer je browserinstellingen of gebruik het vakje hieronder!'
        );
      } else {
        setSpeechError(
          direction === 'tr-nl'
            ? 'Ses duyulmadı. Mikrofona dokunup net konuş, veya aşağıdaki kutuyu kullan!'
            : 'Ik hoorde niets. Tik op de microfoon en spreek duidelijk in, of gebruik het vakje hieronder!'
        );
      }
    };

    recognition.onend = () => {
      if (watchdogRef.current) {
        window.clearTimeout(watchdogRef.current);
        watchdogRef.current = null;
      }
      setIsListening(false);
      recognitionRef.current = null;
      if (!evaluatedRef.current && latestTranscriptRef.current) {
        evaluatedRef.current = true;
        evaluateSpokenText(latestTranscriptRef.current);
      }
    };

    recognitionRef.current = recognition;
    // 8-second safety watchdog so the mic can NEVER freeze or hang!
    watchdogRef.current = window.setTimeout(() => {
      if (!evaluatedRef.current && latestTranscriptRef.current) {
        evaluatedRef.current = true;
        evaluateSpokenText(latestTranscriptRef.current);
      }
      stopListening();
    }, 8000);

    try {
      recognition.start();
    } catch {
      stopListening();
    }
  };

  const openYouTubeSearch = (query: string) => {
    const url = `https://www.youtube.com/results?search_query=${encodeURIComponent(query)}`;
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  const speakingMood: MascotMood = isListening
    ? 'listening'
    : speechResult?.passed
    ? 'celebrating'
    : speechResult
    ? 'encouraging'
    : 'curious';

  const isFocusSession =
    (selectedMode === 'slimstampen' || selectedMode === 'quiz') && !focusMenuOpen;

  // ============================================
  // CATEGORIES OVERVIEW (Home screen of Leren!)
  // ============================================
  if (viewMode === 'categories') {
    const visibleCategories =
      levelFilter === 'ALL'
        ? CATEGORIES
        : CATEGORIES.filter((c) => c.level === levelFilter);

    return (
      <div>
        <div className="section-head" style={{ marginTop: 0 }}>
          <div>
            <h1 className="serif-title" style={{ fontSize: 28 }}>
              {ui.home.chooseCategory}
            </h1>
            <p style={{ fontSize: 13.5, color: 'var(--ink-muted)', marginTop: 3 }}>
              {ui.home.categoryMeta(CATEGORIES.length, allVocab.length)}
            </p>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
            {(['ALL', 'A1', 'A2', 'B1', 'B2'] as const).map((lvl) => (
              <button
                key={lvl}
                className={`quick-chip ${levelFilter === lvl ? 'primary' : ''}`}
                style={{ padding: '6px 12px', fontSize: 12 }}
                onClick={() => setLevelFilter(lvl)}
              >
                {lvl === 'ALL'
                  ? ui.home.filterAll(CATEGORIES.length)
                  : lvl === 'A1'
                  ? ui.home.filterA1
                  : lvl === 'A2'
                  ? ui.home.filterA2
                  : lvl === 'B1'
                  ? ui.home.filterB1
                  : ui.home.filterB2}
              </button>
            ))}
          </div>
        </div>

        {/* Quick resume card for the last active category */}
        <button
          className="companion-card"
          onClick={() => onSelectCategory(category.id)}
          style={{
            width: '100%',
            textAlign: 'left',
            marginBottom: 16,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 12,
            background: category.softBg,
            cursor: 'pointer',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <span style={{ fontSize: 28 }}>{category.iconEmoji}</span>
            <div>
              <span className="mono-label" style={{ color: category.accentText, fontWeight: 700 }}>
                {uiLang === 'tr' ? 'KALDIĞIN YERDEN DEVAM ET' : 'GA VERDER WAAR JE GEBLEVEN BENT'}
              </span>
              <div style={{ fontSize: 16, fontWeight: 700, marginTop: 2 }}>
                {catDisp.title}
              </div>
            </div>
          </div>
          <span className="btn-dark" style={{ padding: '8px 14px', fontSize: 12.5, flexShrink: 0 }}>
            {uiLang === 'tr' ? 'Devam et' : 'Verder'} <ArrowRight size={14} />
          </span>
        </button>

        <div className="category-grid">
          {visibleCategories.map((cat) => {
            const disp = getCategoryDisplay(cat, direction);
            const catWords = allVocab.filter((w) => w.categoryId === cat.id);
            const learnedInCat = catWords.filter((w) =>
              progress.learnedWordIds.includes(w.id)
            ).length;
            const sampleWord = catWords[0];

            return (
              <button
                key={cat.id}
                className="category-tile"
                style={{ background: cat.color }}
                onClick={() => onSelectCategory(cat.id)}
              >
                <div>
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: 6,
                    }}
                  >
                    <span
                      className="mono-label"
                      style={{
                        color: cat.accentText,
                        fontWeight: 700,
                        background: 'rgba(255,255,255,0.55)',
                        padding: '2px 7px',
                        borderRadius: 999,
                      }}
                    >
                      {cat.level}
                    </span>
                    <span
                      className="mono-label"
                      style={{ color: cat.accentText, fontWeight: 700 }}
                    >
                      {learnedInCat}/{catWords.length}
                    </span>
                  </div>
                  <h3>{disp.title}</h3>
                  <p
                    style={{
                      fontSize: 12.5,
                      color: 'rgba(31, 30, 28, 0.78)',
                      marginTop: 4,
                      lineHeight: 1.35,
                    }}
                  >
                    {disp.shortDesc}
                  </p>
                </div>
                {sampleWord && (
                  <div style={{ alignSelf: 'flex-end', marginTop: 8 }}>
                    <WordIllustration
                      name={sampleWord.illustration}
                      emoji={sampleWord.emoji}
                      bg={cat.softBg}
                      size={58}
                    />
                  </div>
                )}
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  return (
    <div>
      {/* Clean top navigation bar: Back to Categories (stays inside Leren!) + Active Category + Chunk toggle */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 8,
          marginBottom: 12,
          padding: '8px 12px',
          background: isFocusSession ? 'var(--bg-card)' : category.softBg,
          border: '1.5px solid var(--border-ink)',
          borderRadius: 18,
          flexWrap: 'wrap',
        }}
      >
        <button
          className="btn-soft"
          style={{ padding: '6px 12px', fontSize: 12.5, background: '#FFFFFF' }}
          onClick={() => {
            stopSpeaking();
            onShowCategories();
          }}
        >
          <ArrowLeft size={14} />{' '}
          {uiLang === 'tr' ? 'Tüm kategoriler' : 'Alle categorieën'}
        </button>

        <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 14, fontWeight: 700 }}>
          <span>{category.iconEmoji}</span>
          <span>{catDisp.title}</span>
          {chunks.length > 1 && activeChunkIdx >= 0 && (
            <span className="mono-label" style={{ opacity: 0.78 }}>
              • {uiLang === 'tr' ? `Bölüm ${activeChunkIdx + 1}/${chunks.length}` : `Deel ${activeChunkIdx + 1}/${chunks.length}`}
            </span>
          )}
        </div>

        {(selectedMode === 'slimstampen' || selectedMode === 'quiz') ? (
          <button
            className="quick-chip"
            style={{
              padding: '4px 10px',
              fontSize: 11.5,
              background: isFocusSession ? 'var(--lavender-soft)' : '#FFFFFF',
              color: '#49308A',
              fontWeight: 700,
            }}
            onClick={() => setFocusMenuOpen((v) => !v)}
          >
            {isFocusSession
              ? uiLang === 'tr'
                ? '🎯 Odak • Bölümler ▾'
                : '🎯 Focus • Delen ▾'
              : uiLang === 'tr'
              ? '🎯 Odak moduna dön'
              : '🎯 Terug naar focus'}
          </button>
        ) : (
          <span
            className="mono-label"
            style={{
              background: '#FFFFFF',
              padding: '4px 10px',
              borderRadius: 999,
              fontWeight: 700,
              color: category.accentText,
            }}
          >
            {category.level} • {ui.learn.learnedCount(learnedInCatCount, rawWords.length)}
          </span>
        )}
      </div>

      {/* Mode Switcher — ALWAYS visible (also in Focus Mode!) so switching learning styles takes 1 tap */}
      <div className="mode-tabs" style={{ marginBottom: 14 }}>
        <button
          className={`mode-tab ${selectedMode === 'slimstampen' ? 'active' : ''}`}
          onClick={() => {
            setFocusMenuOpen(false);
            onSelectMode('slimstampen');
          }}
        >
          <Brain size={16} />
          {uiLang === 'tr' ? 'Akıllı Tekrar' : 'SlimStampen'}
        </button>
        <button
          className={`mode-tab ${selectedMode === 'les' ? 'active' : ''}`}
          onClick={() => onSelectMode('les')}
        >
          <BookOpen size={16} />
          {ui.learn.modes.les}
        </button>
        <button
          className={`mode-tab ${selectedMode === 'quiz' ? 'active' : ''}`}
          onClick={() => {
            setFocusMenuOpen(false);
            onSelectMode('quiz');
          }}
        >
          <Gamepad2 size={16} />
          {ui.learn.modes.quiz}
        </button>
        <button
          className={`mode-tab ${selectedMode === 'flashcards' ? 'active' : ''}`}
          onClick={() => onSelectMode('flashcards')}
        >
          <Layers size={16} />
          {ui.learn.modes.flashcards}
        </button>
        <button
          className={`mode-tab ${selectedMode === 'spreken' ? 'active' : ''}`}
          onClick={() => onSelectMode('spreken')}
        >
          <Mic size={16} />
          {ui.learn.modes.spreken}
        </button>
        <button
          className={`mode-tab ${selectedMode === 'videos' ? 'active' : ''}`}
          onClick={() => onSelectMode('videos')}
        >
          <Youtube size={16} />
          {ui.learn.modes.videos}
        </button>
      </div>

      {/* Category banner + 20-word chunks selector: collapsed automatically in Focus Mode */}
      {!isFocusSession && (
        <>
          <div
            style={{
              background: category.color,
              borderRadius: 24,
              padding: '15px 18px',
              border: '1.5px solid var(--border-ink)',
              marginBottom: 14,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: 10,
            }}
          >
            <div>
              <span className="mono-label" style={{ color: category.accentText, fontWeight: 700 }}>
                {ui.learn.levelPrefix} {category.level} • {catDisp.tabLabel}
              </span>
              <h1 className="serif-title" style={{ fontSize: 25, marginTop: 2 }}>
                {catDisp.title}
              </h1>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
              <div
                style={{
                  background: 'rgba(255,255,255,0.78)',
                  padding: '7px 14px',
                  borderRadius: 999,
                  fontSize: 13,
                  fontWeight: 700,
                }}
              >
                {ui.learn.learnedCount(learnedInCatCount, rawWords.length)}
              </div>
              <button
                className={isShuffled || allLearnedInCat ? 'btn-dark' : 'btn-soft'}
                style={{ padding: '7px 14px', fontSize: 12.5 }}
                onClick={triggerShuffle}
              >
                <Shuffle size={14} />
                {isShuffled ? ui.learn.reshuffle : ui.learn.shuffle}
              </button>
            </div>
          </div>

          {allLearnedInCat && !isShuffled && (
            <div
              style={{
                background: 'var(--mint-soft)',
                border: '1.5px solid rgba(45, 130, 74, 0.3)',
                borderRadius: 18,
                padding: '12px 16px',
                marginBottom: 14,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 10,
                flexWrap: 'wrap',
              }}
            >
              <span style={{ fontSize: 13.5, fontWeight: 700, color: '#1F5E34' }}>
                {ui.learn.allDoneBanner(rawWords.length, catDisp.title)}
              </span>
              <button
                className="btn-coral"
                style={{ padding: '8px 14px', fontSize: 12.5 }}
                onClick={triggerShuffle}
              >
                <Shuffle size={14} /> {ui.learn.practiceShuffle}
              </button>
            </div>
          )}

          {/* 20-Word Chunks Selector (Bölüm 1, 2, 3...) */}
          {chunks.length > 1 && (
            <div
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                gap: 7,
                marginBottom: 14,
                alignItems: 'center',
              }}
            >
              {chunks.map((ch) => {
                const learnedCount = ch.words.filter((w) =>
                  progress.learnedWordIds.includes(w.id)
                ).length;
                const done = learnedCount === ch.words.length;
                const active = activeChunkIdx === ch.index;
                return (
                  <button
                    key={ch.index}
                    className={`quick-chip ${active ? 'primary' : ''}`}
                    style={{
                      padding: '6px 12px',
                      fontSize: 12,
                      background: active
                        ? 'var(--ink)'
                        : done
                        ? 'var(--mint-soft)'
                        : 'var(--bg-card)',
                    }}
                    onClick={() => handleSelectChunk(ch.index)}
                  >
                    {done ? '✅ ' : ''}
                    {direction === 'tr-nl' ? `Bölüm ${ch.index + 1}` : `Deel ${ch.index + 1}`} (
                    {ch.startNum}–{ch.endNum}) • {learnedCount}/{ch.words.length}
                  </button>
                );
              })}
              <button
                className={`quick-chip ${activeChunkIdx === -1 ? 'primary' : ''}`}
                style={{ padding: '6px 12px', fontSize: 12 }}
                onClick={() => handleSelectChunk(-1)}
              >
                {direction === 'tr-nl'
                  ? `Tümü (${allCategoryWords.length})`
                  : `Alles (${allCategoryWords.length})`}
              </button>
            </div>
          )}
        </>
      )}

      {/* MODE: SLIMSTAMPEN (Adaptive ACT-R 20-Word Chunks!) */}
      {selectedMode === 'slimstampen' && activeChunk && (
        <SlimStampenView
          direction={direction}
          category={category}
          chunk={
            activeChunkIdx === -1
              ? {
                  index: 0,
                  startNum: 1,
                  endNum: allCategoryWords.length,
                  words: allCategoryWords,
                }
              : activeChunk
          }
          previousChunkWords={previousChunkWords}
          hasNextChunk={activeChunkIdx >= 0 && activeChunkIdx + 1 < chunks.length}
          learnedWordIds={progress.learnedWordIds}
          onWordMastered={onMarkLearned}
          onNextChunk={() => handleSelectChunk(activeChunkIdx + 1)}
          onListenAudio={onListenAudio}
        />
      )}

      {/* MODE 0: QUIZ (Synced to current category index!) */}
      {selectedMode === 'quiz' && (
        <QuizMode
          direction={direction}
          category={category}
          words={words}
          currentIndex={index}
          onIndexChange={setIndex}
          onCorrectAnswer={(wordId) => onMarkLearned(wordId)}
          onListenAudio={onListenAudio}
        />
      )}

      {/* MODE 1: VISUAL LESSON */}
      {selectedMode === 'les' && currentWord && (
        <div className="lesson-card">
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: 14,
            }}
          >
            <span className="mono-label">
              {ui.learn.cardCount(index + 1, words.length)}
            </span>
            {isLearned && (
              <span
                style={{
                  background: 'var(--mint-soft)',
                  color: '#1F5E34',
                  padding: '4px 10px',
                  borderRadius: 999,
                  fontSize: 12,
                  fontWeight: 700,
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 4,
                }}
              >
                <Check size={13} /> {ui.learn.learnedBadge}
              </span>
            )}
          </div>

          <div className="lesson-split">
            <div className="lesson-visual-col">
              <div style={{ display: 'flex', justifyContent: 'center', margin: '6px 0' }}>
                <WordIllustration
                  name={currentWord.illustration}
                  emoji={currentWord.emoji}
                  bg={category.softBg}
                  size={150}
                />
              </div>

              <div className="turkish-word-big">{currentWord.target}</div>
              <div className="phonetic-pill">🗣️ {currentWord.phonetic}</div>
              <div className="dutch-meaning">{currentWord.native}</div>

              <div
                style={{
                  display: 'flex',
                  justifyContent: 'center',
                  gap: 10,
                  marginTop: 14,
                }}
              >
                <button
                  className="btn-dark"
                  onClick={() => handlePlayAudio(currentWord.target, false)}
                >
                  <Volume2 size={16} /> {ui.learn.listen}
                </button>
                <button
                  className="btn-soft"
                  onClick={() => handlePlayAudio(currentWord.target, true)}
                >
                  <Snail size={16} /> {ui.learn.slow}
                </button>
              </div>
            </div>

            <div>
              {currentWord.grammarRule && (
                <div
                  style={{
                    background: 'var(--lavender-soft)',
                    border: '1.5px solid rgba(73, 48, 138, 0.2)',
                    borderRadius: 16,
                    padding: '12px 14px',
                    marginBottom: 12,
                    textAlign: 'left',
                    fontSize: 13.5,
                  }}
                >
                  <div className="mono-label" style={{ color: '#49308A', marginBottom: 4 }}>
                    {ui.learn.grammarRule}
                  </div>
                  <strong>{currentWord.grammarRule}</strong>
                </div>
              )}

              <div
                style={{
                  background: 'var(--bg-cream)',
                  borderRadius: 18,
                  padding: '14px 16px',
                  textAlign: 'left',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 12,
                }}
              >
                <div>
                  <div className="mono-label">{ui.learn.exampleSentence}</div>
                  <div style={{ fontWeight: 700, fontSize: 15, marginTop: 4 }}>
                    {currentWord.exampleTarget}
                  </div>
                  <div style={{ fontSize: 13.5, color: 'var(--ink-muted)', marginTop: 2 }}>
                    {currentWord.exampleNative}
                  </div>
                </div>
                <button
                  onClick={() => handlePlayAudio(currentWord.exampleTarget, false)}
                  aria-label={ui.learn.listen}
                  style={{
                    width: 38,
                    height: 38,
                    borderRadius: '50%',
                    background: '#FFFFFF',
                    border: '1.5px solid var(--border-ink)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                  }}
                >
                  <Volume2 size={16} />
                </button>
              </div>

              <div className="tip-box">
                <strong style={{ display: 'block', marginBottom: 4 }}>
                  {ui.learn.visualTipTitle}
                </strong>
                {currentWord.visualTip}
              </div>

              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 10,
                  marginTop: 20,
                }}
              >
                <button className="btn-soft" onClick={handlePrev}>
                  <ArrowLeft size={16} /> {ui.learn.prev}
                </button>

                <button
                  className="btn-coral"
                  style={{ flex: 1 }}
                  onClick={() => {
                    onMarkLearned(currentWord.id);
                    handleNext();
                  }}
                >
                  <Sparkles size={16} />
                  {isLearned ? ui.learn.next : ui.learn.markLearned}
                </button>

                <button className="btn-soft" onClick={handleNext}>
                  <ArrowRight size={16} />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MODE 2: FLASHCARDS */}
      {selectedMode === 'flashcards' && currentWord && (
        <div className="flashcard-wrap">
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              marginBottom: 8,
            }}
          >
            <span className="mono-label">
              {ui.learn.flashcardCount(index + 1, words.length)}
            </span>
            <button
              className="btn-soft"
              style={{ padding: '6px 12px', fontSize: 12 }}
              onClick={() => {
                setReverseCard((r) => !r);
                setFlipped(false);
              }}
            >
              <RotateCcw size={13} />
              {reverseCard ? ui.learn.dirReverse : ui.learn.dirForward}
            </button>
          </div>

          <div className="flashcard-scene" onClick={() => setFlipped((f) => !f)}>
            <div className={`flashcard-inner ${flipped ? 'flipped' : ''}`}>
              <div className="flashcard-face flashcard-front">
                <span className="mono-label" style={{ marginBottom: 8 }}>
                  {reverseCard ? ui.learn.nativeLangUpper : ui.learn.targetLangUpper} •{' '}
                  {ui.learn.tapToFlip}
                </span>
                <WordIllustration
                  name={currentWord.illustration}
                  emoji={currentWord.emoji}
                  bg={category.softBg}
                  size={136}
                />
                <div className="turkish-word-big" style={{ fontSize: 34 }}>
                  {reverseCard ? currentWord.native : currentWord.target}
                </div>
                {!reverseCard && (
                  <button
                    className="btn-soft"
                    style={{ marginTop: 14 }}
                    onClick={(e) => {
                      e.stopPropagation();
                      handlePlayAudio(currentWord.target, false);
                    }}
                  >
                    <Volume2 size={15} /> {ui.learn.listen}
                  </button>
                )}
              </div>

              <div className="flashcard-face flashcard-back">
                <span className="mono-label" style={{ marginBottom: 6 }}>
                  {reverseCard ? ui.learn.targetLangUpper : ui.learn.nativeLangUpper}
                </span>
                <div className="turkish-word-big" style={{ fontSize: 34 }}>
                  {reverseCard ? currentWord.target : currentWord.native}
                </div>
                <div className="phonetic-pill">🗣️ {currentWord.phonetic}</div>
                <p
                  style={{
                    fontSize: 14,
                    color: 'var(--ink-muted)',
                    maxWidth: 340,
                    marginTop: 6,
                    lineHeight: 1.45,
                  }}
                >
                  <strong>{currentWord.exampleTarget}</strong>
                  <br />
                  {currentWord.exampleNative}
                </p>
                <button
                  className="btn-dark"
                  style={{ marginTop: 16 }}
                  onClick={(e) => {
                    e.stopPropagation();
                    handlePlayAudio(currentWord.target, false);
                  }}
                >
                  <Volume2 size={15} /> {ui.learn.listenPronunciation}
                </button>
              </div>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
            <button
              className="btn-soft"
              style={{ padding: '13px 14px', justifyContent: 'center' }}
              onClick={() => {
                onFlashcardResult(currentWord.id, false);
                handleNext();
              }}
            >
              {ui.learn.practiceAgain}
            </button>
            <button
              className="btn-coral"
              style={{ padding: '13px 14px' }}
              onClick={() => {
                onFlashcardResult(currentWord.id, true);
                handleNext();
              }}
            >
              <Check size={16} /> {ui.learn.iKnowIt}
            </button>
          </div>
        </div>
      )}

      {/* MODE 3: SPEAKING & SHADOWING PRACTICE */}
      {selectedMode === 'spreken' && currentWord && (
        <div className="lesson-card" style={{ maxWidth: 660, margin: '0 auto' }}>
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: 8,
            }}
          >
            <span className="mono-label">
              {ui.learn.speakCount(index + 1, words.length)}
            </span>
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
                className={`quick-chip ${!shadowingMode ? 'primary' : ''}`}
                style={{ border: 'none', padding: '5px 11px', fontSize: 11.5 }}
                onClick={() => {
                  setShadowingMode(false);
                  setSpeechResult(null);
                }}
              >
                {direction === 'tr-nl' ? 'Kelime' : 'Woord'}
              </button>
              <button
                className={`quick-chip ${shadowingMode ? 'primary' : ''}`}
                style={{ border: 'none', padding: '5px 11px', fontSize: 11.5 }}
                onClick={() => {
                  setShadowingMode(true);
                  setSpeechResult(null);
                }}
              >
                🔁 Shadowing ({direction === 'tr-nl' ? 'Tam cümle' : 'Hele zin'})
              </button>
            </div>
          </div>

          <div
            style={{
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
              gap: 16,
              marginTop: 12,
            }}
          >
            <LaleMascot mood={speakingMood} size={78} />
            <WordIllustration
              name={currentWord.illustration}
              emoji={currentWord.emoji}
              bg={category.softBg}
              size={92}
            />
          </div>

          <p style={{ fontSize: 13.5, color: 'var(--ink-muted)', marginTop: 10 }}>
            {shadowingMode
              ? direction === 'tr-nl'
                ? 'Cümleyi dinle ve ritmiyle hemen tekrar et (Shadowing):'
                : 'Luister naar de zin en spreek hem direct op ritme na (Shadowing):'
              : ui.learn.speakPrompt}
          </p>
          <div
            className="turkish-word-big"
            style={{ fontSize: shadowingMode ? 24 : 34, lineHeight: 1.25 }}
          >
            {shadowingMode
              ? currentWord.exampleTarget.split('|')[0].trim()
              : currentWord.target.split('/')[0].trim()}
          </div>
          {!shadowingMode && <div className="phonetic-pill">🗣️ {currentWord.phonetic}</div>}
          <div style={{ fontSize: 15, fontWeight: 600, color: 'var(--ink-muted)', marginTop: shadowingMode ? 8 : 0 }}>
            {ui.learn.meaning}:{' '}
            {shadowingMode ? currentWord.exampleNative : currentWord.native}
          </div>

          <div style={{ display: 'flex', justifyContent: 'center', gap: 8, marginTop: 12 }}>
            <button
              className="btn-soft"
              onClick={() =>
                handlePlayAudio(
                  shadowingMode
                    ? currentWord.exampleTarget.split('|')[0].trim()
                    : currentWord.target.split('/')[0].trim(),
                  false
                )
              }
            >
              <Volume2 size={15} /> {ui.learn.listenFirst}
            </button>
            <button
              className="btn-soft"
              onClick={() =>
                handlePlayAudio(
                  shadowingMode
                    ? currentWord.exampleTarget.split('|')[0].trim()
                    : currentWord.target.split('/')[0].trim(),
                  true
                )
              }
            >
              <Snail size={15} /> {ui.learn.slow}
            </button>
          </div>

          <button
            className={`mic-btn ${isListening ? 'listening' : ''}`}
            onClick={isListening ? stopListening : startSpeakingPractice}
            aria-label={ui.learn.tapMic}
          >
            {isListening ? <MicOff size={34} /> : <Mic size={34} />}
          </button>
          <div className="mono-label">
            {isListening ? ui.learn.listeningNow : ui.learn.tapMic}
          </div>

          {isListening && liveTranscript && (
            <div
              style={{
                marginTop: 8,
                fontSize: 14,
                fontWeight: 600,
                color: 'var(--ink)',
              }}
            >
              🎙️ &ldquo;{liveTranscript}&rdquo;
            </div>
          )}

          {/* iPhone Keyboard Dictation Fallback (always works on iOS PWA!) */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!manualSpeakInput.trim()) return;
              evaluateSpokenText(manualSpeakInput.trim());
              setManualSpeakInput('');
            }}
            style={{
              display: 'flex',
              gap: 8,
              marginTop: 14,
              maxWidth: 420,
              marginInline: 'auto',
            }}
          >
            <input
              ref={dictationInputRef}
              type="text"
              className="search-input"
              style={{ paddingLeft: 14, fontSize: 14, padding: '10px 14px' }}
              placeholder={
                isIos
                  ? direction === 'tr-nl'
                    ? 'Buraya dokun → klavye 🎙️ ile söyle!'
                    : 'Tik hier → spreek in via toetsenbord 🎙️!'
                  : direction === 'tr-nl'
                  ? 'Klavye mikrofonu 🎙️ ile söyle veya yaz...'
                  : 'Of spreek in via toetsenbord 🎙️...'
              }
              value={manualSpeakInput}
              onChange={(e) => setManualSpeakInput(e.target.value)}
            />
            <button
              type="submit"
              className="btn-soft"
              style={{ padding: '8px 14px', fontSize: 12.5, flexShrink: 0 }}
              disabled={!manualSpeakInput.trim()}
            >
              {direction === 'tr-nl' ? 'Kontrol et' : 'Check'}
            </button>
          </form>

          {speechResult && (
            <div
              style={{
                marginTop: 16,
                padding: '14px 16px',
                borderRadius: 20,
                background: speechResult.passed ? 'var(--mint-soft)' : 'var(--coral-soft)',
                border: `1.5px solid ${speechResult.passed ? '#2E8B57' : '#D9534F'}`,
                textAlign: 'left',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <strong>
                  {speechResult.passed ? ui.learn.spokenGood : ui.learn.spokenClose}
                </strong>
                <span className="mono-label" style={{ fontWeight: 700 }}>
                  MATCH: {speechResult.score}%
                </span>
              </div>
              <p style={{ fontSize: 13.5, marginTop: 4 }}>{speechResult.feedback}</p>
              <p style={{ fontSize: 12.5, color: 'var(--ink-muted)', marginTop: 4 }}>
                {ui.learn.heard}: &ldquo;<strong>{speechResult.transcript}</strong>&rdquo;
              </p>
            </div>
          )}

          {speechError && (
            <div
              style={{
                marginTop: 14,
                padding: '12px 14px',
                borderRadius: 16,
                background: 'var(--yellow-soft)',
                fontSize: 13,
                textAlign: 'left',
              }}
            >
              {speechError}
              <div style={{ marginTop: 8 }}>
                <button
                  className="btn-dark"
                  style={{ fontSize: 12, padding: '7px 12px' }}
                  onClick={() => {
                    onSpokenSuccess(currentWord.id);
                    setSpeechResult({
                      transcript: currentWord.target,
                      score: 100,
                      passed: true,
                      feedback:
                        direction === 'tr-nl'
                          ? 'Yüksek sesle çalıştığın için süper! (+20 XP)'
                          : 'Super dat je hardop geoefend hebt! (+20 XP)',
                    });
                    setSpeechError(null);
                  }}
                >
                  {ui.learn.practicedOutLoud}
                </button>
              </div>
            </div>
          )}

          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              marginTop: 20,
            }}
          >
            <button className="btn-soft" onClick={handlePrev}>
              <ArrowLeft size={16} /> {ui.learn.prev}
            </button>
            <button className="btn-dark" onClick={handleNext}>
              {ui.learn.nextWord} <ArrowRight size={16} />
            </button>
          </div>
        </div>
      )}

      {/* MODE 4: YOUTUBE VIDEOS */}
      {selectedMode === 'videos' && (
        <div>
          <div className="companion-card" style={{ padding: 18, marginBottom: 14 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <LaleMascot mood="happy" size={56} />
              <div>
                <strong style={{ fontSize: 15.5 }}>
                  {ui.learn.ytTitle(catDisp.title)}
                </strong>
                <p style={{ fontSize: 13, color: 'var(--ink-muted)', marginTop: 2 }}>
                  {ui.learn.ytSubtitle}
                </p>
              </div>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                const q = customYtQuery.trim()
                  ? direction === 'tr-nl'
                    ? `Hollandaca öğreniyorum ${customYtQuery.trim()}`
                    : `Turks leren ${customYtQuery.trim()}`
                  : catDisp.ytQuery;
                openYouTubeSearch(q);
              }}
              style={{ display: 'flex', gap: 8, marginTop: 14 }}
            >
              <div style={{ position: 'relative', flex: 1 }}>
                <Search
                  size={16}
                  style={{
                    position: 'absolute',
                    left: 14,
                    top: '50%',
                    transform: 'translateY(-50%)',
                    color: 'var(--ink-muted)',
                  }}
                />
                <input
                  type="text"
                  className="search-input"
                  placeholder={ui.learn.ytPlaceholder(catDisp.title)}
                  value={customYtQuery}
                  onChange={(e) => setCustomYtQuery(e.target.value)}
                />
              </div>
              <button type="submit" className="btn-coral" style={{ padding: '10px 18px' }}>
                {ui.learn.search}
              </button>
            </form>
          </div>

          <div className="video-grid">
            {videos.map((video) => (
              <div
                key={video.id}
                style={{
                  background: 'var(--bg-card)',
                  border: '1.5px solid var(--border-ink)',
                  borderRadius: 22,
                  padding: 18,
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                }}
              >
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span
                      className="mono-label"
                      style={{
                        background: category.softBg,
                        color: category.accentText,
                        padding: '3px 9px',
                        borderRadius: 999,
                        fontWeight: 700,
                      }}
                    >
                      {video.level} • {video.duration}
                    </span>
                    <Youtube size={20} color="#E62117" />
                  </div>
                  <h3 className="serif-title" style={{ fontSize: 18, marginTop: 10 }}>
                    {video.title}
                  </h3>
                  <p style={{ fontSize: 13, color: 'var(--ink-muted)', marginTop: 6, lineHeight: 1.45 }}>
                    {video.description}
                  </p>
                </div>
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    marginTop: 14,
                  }}
                >
                  <span className="mono-label">{video.channel}</span>
                  <button
                    className="btn-dark"
                    style={{ padding: '8px 14px', fontSize: 12.5 }}
                    onClick={() => openYouTubeSearch(video.searchQuery)}
                  >
                    {ui.learn.openYt} <ExternalLink size={13} />
                  </button>
                </div>
              </div>
            ))}
          </div>

          <button
            className="btn-soft"
            style={{ width: '100%', padding: '13px', justifyContent: 'center', marginTop: 14 }}
            onClick={() => openYouTubeSearch(catDisp.ytQuery)}
          >
            <Youtube size={17} color="#E62117" />
            {ui.learn.moreYt(catDisp.title)}
          </button>
        </div>
      )}
    </div>
  );
};
