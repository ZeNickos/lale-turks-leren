import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  Eye,
  EyeOff,
  Flame,
  HelpCircle,
  Mic,
  MicOff,
  Puzzle,
  RotateCcw,
  Send,
  Snail,
  Sparkles,
  Volume2,
} from 'lucide-react';
import {
  CONVERSATION_SCENARIOS,
  ConversationChoice,
  ConversationScenario,
} from '../data/conversations';
import {
  getLocalizedNpcName,
  getLocalizedSpeakerLabel,
  getScenarioMeta,
  localizeDutchDialogue,
} from '../data/conversationLocalization';
import { ConversationProgressEntry, LearningDirection } from '../types';
import { LaleMascot } from './LaleMascot';
import {
  evaluateTurkishResponse,
  isIosDevice,
  isSpeechRecognitionSupported,
  speakText,
  stopSpeaking,
} from '../utils/speech';
import {
  getRecognitionLang,
  getTargetLangCode,
  getUiText,
} from '../utils/i18n';

export type ConversationDifficulty = 'beginner' | 'build' | 'advanced';

interface ConversationViewProps {
  direction: LearningDirection;
  completedConversations?: Record<string, ConversationProgressEntry>;
  onCompleteConversation: (
    scenarioId: string,
    xp: number,
    mode?: ConversationDifficulty
  ) => void;
  onListenAudio: () => void;
}

interface ChatMessage {
  sender: 'npc' | 'user';
  target: string;
  native?: string;
}

const TURKISH_CHARS = ['ç', 'ğ', 'ı', 'İ', 'ö', 'ş', 'ü'];
const DUTCH_CHARS = ['ij', 'ui', 'eu', 'oe', 'ë', 'é', 'ï'];

function fisherYates<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export const ConversationView: React.FC<ConversationViewProps> = ({
  direction,
  completedConversations = {},
  onCompleteConversation,
  onListenAudio,
}) => {
  const ui = getUiText(direction);
  const targetLang = getTargetLangCode(direction);
  const recLang = getRecognitionLang(direction);
  const isTrToNl = direction === 'tr-nl';
  const helperKeys = isTrToNl ? DUTCH_CHARS : TURKISH_CHARS;

  const [activeScenario, setActiveScenario] = useState<ConversationScenario | null>(null);
  const [levelFilter, setLevelFilter] = useState<'ALL' | 'A0' | 'A1' | 'A2' | 'B1'>('ALL');
  const [difficulty, setDifficulty] = useState<ConversationDifficulty>('beginner');
  const [stepIdx, setStepIdx] = useState(0);
  const [shuffledChoices, setShuffledChoices] = useState<ConversationChoice[]>([]);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  // Default FALSE ("Desirable Difficulty"): prevent lazy reading of native translation!
  const [showTranslations, setShowTranslations] = useState(false);
  const [wrongFeedback, setWrongFeedback] = useState<string | null>(null);
  const [typedReply, setTypedReply] = useState('');
  const [pickedWordIndices, setPickedWordIndices] = useState<number[]>([]);
  const [showHint, setShowHint] = useState(false);
  const [completed, setCompleted] = useState(false);
  const [isListening, setIsListening] = useState(false);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const recognitionRef = useRef<any>(null);
  const watchdogRef = useRef<number | null>(null);
  const advInputRef = useRef<HTMLInputElement | null>(null);
  const turnSeqRef = useRef(0);
  const isIos = isIosDevice();

  useEffect(() => {
    turnSeqRef.current += 1;
    stopSpeaking();
    setActiveScenario(null);
  }, [direction]);

  const localizeForDir = (sc: ConversationScenario, text: string) => {
    if (!isTrToNl) return text;
    const meta = getScenarioMeta(sc);
    return localizeDutchDialogue(text, sc.npcName, meta.dutchNpcName);
  };

  const getNpcPair = (sc: ConversationScenario, npcTr: string, npcNl: string) => {
    const cleanNl = localizeForDir(sc, npcNl);
    return isTrToNl
      ? { target: cleanNl, native: npcTr }
      : { target: npcTr, native: cleanNl };
  };

  const getChoicePair = (sc: ConversationScenario, ch: ConversationChoice) => {
    const cleanNl = localizeForDir(sc, ch.dutch);
    return isTrToNl
      ? { target: cleanNl, native: ch.turkish }
      : { target: ch.turkish, native: cleanNl };
  };

  const startScenario = (scenario: ConversationScenario, overrideDiff?: ConversationDifficulty) => {
    if (overrideDiff) setDifficulty(overrideDiff);
    turnSeqRef.current += 1;
    stopSpeaking();
    setActiveScenario(scenario);
    setStepIdx(0);
    setWrongFeedback(null);
    setTypedReply('');
    setPickedWordIndices([]);
    setShowHint(false);
    setCompleted(false);
    const firstStep = scenario.steps[0];
    setShuffledChoices(fisherYates(firstStep.choices));
    const pair = getNpcPair(scenario, firstStep.npcTr, firstStep.npcNl);
    setMessages([{ sender: 'npc', target: pair.target, native: pair.native }]);
    speakText(pair.target, targetLang);
    onListenAudio();
  };

  useEffect(() => {
    return () => {
      turnSeqRef.current += 1;
      stopSpeaking();
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch {
          // ignore
        }
      }
    };
  }, []);

  // Build Scaffolding Word Bank (target tokens + 2 smart distractor tokens from wrong options!)
  const wordBank = useMemo(() => {
    if (!activeScenario || completed) return { tokens: [] as string[], targetSentence: '' };
    const step = activeScenario.steps[stepIdx];
    if (!step) return { tokens: [] as string[], targetSentence: '' };
    const correctCh = step.choices.find((c) => c.isCorrect);
    if (!correctCh) return { tokens: [] as string[], targetSentence: '' };

    const targetSentence = getChoicePair(activeScenario, correctCh).target;
    const cleanWords = targetSentence
      .replace(/[.,!?]/g, '')
      .split(/\s+/)
      .filter(Boolean);

    const lowerSet = new Set(cleanWords.map((w) => w.toLowerCase()));
    const decoys: string[] = [];
    for (const ch of step.choices) {
      if (ch.isCorrect) continue;
      const wrongSentence = getChoicePair(activeScenario, ch).target;
      const wTokens = wrongSentence
        .replace(/[.,!?]/g, '')
        .split(/\s+/)
        .filter(Boolean);
      for (const tok of wTokens) {
        if (decoys.length >= 2) break;
        if (!lowerSet.has(tok.toLowerCase()) && !decoys.some((d) => d.toLowerCase() === tok.toLowerCase())) {
          decoys.push(tok);
        }
      }
      if (decoys.length >= 2) break;
    }

    return {
      tokens: fisherYates([...cleanWords, ...decoys]),
      targetSentence,
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeScenario, stepIdx, completed, direction]);

  const advanceConversation = async (
    userTarget: string,
    userNative?: string,
    playUserAudioFirst = false
  ) => {
    if (!activeScenario) return;
    const myTurn = ++turnSeqRef.current;
    stopSpeaking();
    setWrongFeedback(null);
    setTypedReply('');
    setPickedWordIndices([]);
    setShowHint(false);

    const nextIdx = stepIdx + 1;
    const newMessages: ChatMessage[] = [
      ...messages,
      { sender: 'user', target: userTarget, native: userNative },
    ];

    let npcLineToSpeak = '';
    if (nextIdx < activeScenario.steps.length) {
      const nextStep = activeScenario.steps[nextIdx];
      const pair = getNpcPair(activeScenario, nextStep.npcTr, nextStep.npcNl);
      newMessages.push({
        sender: 'npc',
        target: pair.target,
        native: pair.native,
      });
      setMessages(newMessages);
      setStepIdx(nextIdx);
      setShuffledChoices(fisherYates(nextStep.choices));
      npcLineToSpeak = pair.target;
    } else {
      const pair = getNpcPair(
        activeScenario,
        activeScenario.closingNpcTr,
        activeScenario.closingNpcNl
      );
      newMessages.push({
        sender: 'npc',
        target: pair.target,
        native: pair.native,
      });
      setMessages(newMessages);
      setCompleted(true);
      const xpReward =
        difficulty === 'advanced' ? 60 : difficulty === 'build' ? 50 : 40;
      onCompleteConversation(activeScenario.id, xpReward, difficulty);
      npcLineToSpeak = pair.target;
    }

    if (playUserAudioFirst) {
      await speakText(userTarget, targetLang);
      if (myTurn !== turnSeqRef.current) return;
      await new Promise((r) => setTimeout(r, 260));
      if (myTurn !== turnSeqRef.current) return;
    }

    await speakText(npcLineToSpeak, targetLang);
    onListenAudio();
  };

  const handleSelectChoice = (choice: ConversationChoice) => {
    if (!activeScenario) return;
    if (choice.isCorrect) {
      const pair = getChoicePair(activeScenario, choice);
      advanceConversation(pair.target, pair.native, true);
    } else {
      setWrongFeedback(
        isTrToNl ? ui.conv.wrongGeneric : choice.wrongHint || ui.conv.wrongGeneric
      );
    }
  };

  const handleCheckWordBank = () => {
    if (!activeScenario || pickedWordIndices.length === 0) return;
    const built = pickedWordIndices.map((i) => wordBank.tokens[i]).join(' ');
    const currentStep = activeScenario.steps[stepIdx];
    const correctChoice = currentStep.choices.find((c) => c.isCorrect);
    const pair = correctChoice ? getChoicePair(activeScenario, correctChoice) : null;
    const accepted = isTrToNl
      ? [wordBank.targetSentence]
      : [wordBank.targetSentence, ...currentStep.acceptedAnswers];
    const evalRes = evaluateTurkishResponse(built, accepted);

    if (evalRes.passed) {
      advanceConversation(pair?.target || built, pair?.native, true);
    } else {
      setWrongFeedback(
        isTrToNl
          ? 'Kelime sırasını veya fazla (tuzak) kelimeyi kontrol et! İpucu butonuna bakabilirsin.'
          : 'Kijk nog even naar de woordvolgorde of of er een fopwoord tussen zit!'
      );
    }
  };

  const handleAdvancedSubmit = (textToCheck: string) => {
    if (!activeScenario || !textToCheck.trim()) return;
    const currentStep = activeScenario.steps[stepIdx];
    const correctChoice = currentStep.choices.find((c) => c.isCorrect);
    const localizedDutch = correctChoice
      ? localizeForDir(activeScenario, correctChoice.dutch)
      : '';

    const accepted = isTrToNl
      ? [localizedDutch, correctChoice?.dutch || ''].filter(Boolean)
      : currentStep.acceptedAnswers;
    const hintStr = isTrToNl ? localizedDutch : currentStep.hintTr;
    const promptNative = isTrToNl
      ? `Hollandaca söyle: "${correctChoice?.turkish || ''}"`
      : currentStep.dutchInstruction;

    const evalRes = evaluateTurkishResponse(textToCheck, accepted);

    if (evalRes.passed) {
      advanceConversation(textToCheck.trim(), promptNative, false);
    } else {
      setWrongFeedback(ui.conv.wrongAdv(hintStr));
    }
  };

  const stopVoiceReply = () => {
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

  const toggleVoiceReply = () => {
    if (isListening) {
      stopVoiceReply();
      return;
    }

    stopVoiceReply();
    stopSpeaking();

    // Prevent iOS Safari / PWA WebKit freeze by using native iPhone keyboard dictation 🎙️!
    if (isIos) {
      advInputRef.current?.focus();
      setWrongFeedback(
        isTrToNl
          ? '📱 iPhone’da klavyenin sağ altındaki mikrofon 🎙️ tuşuna basıp konuş, sonra gönder!'
          : '📱 Op iPhone werkt de microfoon 🎙️ rechtsonder op je toetsenbord het beste (bevriest nooit!). Spreek in en tik op versturen!'
      );
      return;
    }

    if (!isSpeechRecognitionSupported()) {
      setWrongFeedback(
        isTrToNl
          ? 'Konuşma tanıma en iyi Chrome veya Edge’de çalışır. Cevabını yazabilirsin!'
          : 'Spraakherkenning werkt het beste in Chrome of Edge. Je kunt je antwoord ook gewoon typen!'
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

    let latestSpoken = '';
    let submitted = false;

    recognition.onstart = () => setIsListening(true);
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    recognition.onresult = (event: any) => {
      let combined = '';
      let isFinal = false;
      for (let i = 0; i < event.results.length; i++) {
        combined += event.results[i][0].transcript;
        if (event.results[i].isFinal) isFinal = true;
      }
      latestSpoken = combined.trim();
      setTypedReply(latestSpoken);
      if (isFinal && latestSpoken && !submitted) {
        submitted = true;
        stopVoiceReply();
        handleAdvancedSubmit(latestSpoken);
      }
    };
    recognition.onerror = () => {
      stopVoiceReply();
      if (latestSpoken && !submitted) {
        submitted = true;
        handleAdvancedSubmit(latestSpoken);
        return;
      }
      setWrongFeedback(
        isTrToNl
          ? 'Seni tam duyamadım — tekrar konuş veya klavyendeki 🎙️ ile yaz.'
          : 'Ik hoorde je niet goed — probeer nog eens of typ je antwoord!'
      );
    };
    recognition.onend = () => {
      if (watchdogRef.current) {
        window.clearTimeout(watchdogRef.current);
        watchdogRef.current = null;
      }
      setIsListening(false);
      recognitionRef.current = null;
      if (latestSpoken && !submitted) {
        submitted = true;
        handleAdvancedSubmit(latestSpoken);
      }
    };

    recognitionRef.current = recognition;
    watchdogRef.current = window.setTimeout(() => {
      if (latestSpoken && !submitted) {
        submitted = true;
        handleAdvancedSubmit(latestSpoken);
      }
      stopVoiceReply();
    }, 8000);

    try {
      recognition.start();
    } catch {
      stopVoiceReply();
    }
  };

  // ============================================
  // SCENARIO SELECTION SCREEN
  // ============================================
  if (!activeScenario) {
    const visibleScenarios =
      levelFilter === 'ALL'
        ? CONVERSATION_SCENARIOS
        : CONVERSATION_SCENARIOS.filter((s) => s.level === levelFilter);

    const completedCount = CONVERSATION_SCENARIOS.filter(
      (s) => (completedConversations[s.id]?.modes?.length || 0) > 0
    ).length;

    return (
      <div>
        <div className="companion-card" style={{ marginBottom: 16 }}>
          <div className="companion-row">
            <LaleMascot mood="happy" size={76} />
            <div className="speech-bubble">
              <span className="mono-label">
                {ui.conv.eyebrow(CONVERSATION_SCENARIOS.length)} • {completedCount}/
                {CONVERSATION_SCENARIOS.length} {isTrToNl ? 'TAMAMLANDI' : 'VOLTOOID'}
              </span>
              <h1 style={{ fontSize: 24 }}>{ui.conv.title}</h1>
              <p>{ui.conv.body}</p>
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 7, marginBottom: 16 }}>
          {(['ALL', 'A0', 'A1', 'A2', 'B1'] as const).map((lvl) => (
            <button
              key={lvl}
              className={`quick-chip ${levelFilter === lvl ? 'primary' : ''}`}
              style={{ padding: '7px 13px', fontSize: 12.5 }}
              onClick={() => setLevelFilter(lvl)}
            >
              {lvl === 'ALL'
                ? ui.conv.all(CONVERSATION_SCENARIOS.length)
                : lvl === 'A0'
                ? ui.conv.a0
                : lvl === 'A1'
                ? ui.conv.a1
                : lvl === 'A2'
                ? ui.conv.a2
                : ui.conv.b1}
            </button>
          ))}
        </div>

        <div className="category-grid">
          {visibleScenarios.map((sc) => {
            const meta = getScenarioMeta(sc);
            const prog = completedConversations[sc.id];
            const modesDone = prog?.modes || [];
            const hasBeginner = modesDone.includes('beginner');
            const hasBuild = modesDone.includes('build');
            const hasAdv = modesDone.includes('advanced');
            const isAnyDone = modesDone.length > 0;

            return (
              <button
                key={sc.id}
                className="category-tile"
                style={{ background: sc.color, minHeight: 178 }}
                onClick={() => startScenario(sc)}
              >
                <div style={{ width: '100%' }}>
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      gap: 6,
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: 5, flexWrap: 'wrap' }}>
                      <span
                        className="mono-label"
                        style={{
                          background: 'rgba(255,255,255,0.75)',
                          color: '#1F2937',
                          padding: '2px 8px',
                          borderRadius: 999,
                          fontWeight: 700,
                        }}
                      >
                        {sc.level} • {ui.conv.steps(sc.steps.length)}
                      </span>
                      <span
                        className="mono-label"
                        style={{
                          background:
                            meta.register === 'formal'
                              ? 'rgba(31, 41, 55, 0.85)'
                              : 'rgba(255, 255, 255, 0.55)',
                          color: meta.register === 'formal' ? '#FFFFFF' : '#1F2937',
                          padding: '2px 7px',
                          borderRadius: 999,
                          fontWeight: 700,
                          fontSize: 10,
                        }}
                      >
                        {meta.register === 'formal'
                          ? isTrToNl
                            ? '🎩 Resmi (U)'
                            : '🎩 Formeel (Siz)'
                          : isTrToNl
                          ? '👋 Samimi (Jij)'
                          : '👋 Informeel (Sen)'}
                      </span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                      {isAnyDone && <CheckCircle2 size={18} color="#1F5E34" />}
                      <span style={{ fontSize: 26 }}>{sc.emoji}</span>
                    </div>
                  </div>

                  <h3 style={{ marginTop: 10, color: '#111827' }}>
                    {isTrToNl ? meta.trTitle : sc.title}
                  </h3>
                  <div
                    className="mono-label"
                    style={{ color: '#1F2937', marginTop: 2, fontWeight: 700, opacity: 0.85 }}
                  >
                    {isTrToNl ? meta.trSetting : sc.turkishTitle.toUpperCase()} •{' '}
                    {getLocalizedSpeakerLabel(sc, direction)}
                  </div>
                  <p
                    style={{
                      fontSize: 12.5,
                      color: '#1F2937',
                      marginTop: 6,
                      lineHeight: 1.38,
                      fontWeight: 500,
                    }}
                  >
                    {isTrToNl ? `🎯 ${meta.goalTr}` : sc.description}
                  </p>
                </div>

                {/* Zeigarnik Progress Stars per Scenario (Kies / Bouwen / Typ-Spreek) */}
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    width: '100%',
                    marginTop: 10,
                    paddingTop: 8,
                    borderTop: '1px solid rgba(31, 41, 55, 0.14)',
                    fontSize: 11,
                    fontWeight: 700,
                    color: '#1F2937',
                  }}
                >
                  <div style={{ display: 'flex', gap: 6 }}>
                    <span style={{ opacity: hasBeginner ? 1 : 0.45 }}>
                      {hasBeginner ? '★' : '☆'} {isTrToNl ? 'Seç' : 'Kies'}
                    </span>
                    <span style={{ opacity: hasBuild ? 1 : 0.45 }}>
                      {hasBuild ? '★' : '☆'} {isTrToNl ? 'Kur' : 'Bouw'}
                    </span>
                    <span style={{ opacity: hasAdv ? 1 : 0.45 }}>
                      {hasAdv ? '★' : '☆'} {isTrToNl ? 'Konuş' : 'Spreek'}
                    </span>
                  </div>
                  {prog?.lastDate && (
                    <span style={{ opacity: 0.72, fontSize: 10.5 }}>{prog.lastDate.slice(5)}</span>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  // ============================================
  // ACTIVE CONVERSATION SCREEN
  // ============================================
  const activeMeta = getScenarioMeta(activeScenario);
  const npcDisplayName = getLocalizedNpcName(activeScenario, direction);
  const currentStep = activeScenario.steps[stepIdx];
  const correctChoice = currentStep?.choices.find((c) => c.isCorrect);
  const localizedCorrectDutch = correctChoice
    ? localizeForDir(activeScenario, correctChoice.dutch)
    : '';
  const advInstruction = isTrToNl
    ? `🇹🇷 Hollandaca şöyle söyle: "${correctChoice?.turkish || ''}"`
    : `🇳🇱 ${currentStep?.dutchInstruction || ''}`;
  const advHint = isTrToNl ? localizedCorrectDutch : currentStep?.hintTr || '';

  return (
    <div style={{ maxWidth: 760, margin: '0 auto' }}>
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 8,
          marginBottom: 12,
          flexWrap: 'wrap',
        }}
      >
        <button
          className="btn-soft"
          onClick={() => {
            turnSeqRef.current += 1;
            stopSpeaking();
            setActiveScenario(null);
          }}
        >
          <ArrowLeft size={15} /> {ui.conv.allChats}
        </button>

        {/* 3-Step Scaffolding Difficulty Switcher: Kies -> Bouwen (Woordbank) -> Gevorderd */}
        <div
          style={{
            display: 'inline-flex',
            background: 'rgba(31, 30, 28, 0.07)',
            padding: 4,
            borderRadius: 999,
            gap: 3,
          }}
        >
          <button
            className={`quick-chip ${difficulty === 'beginner' ? 'primary' : ''}`}
            style={{ border: 'none', padding: '6px 11px', fontSize: 12 }}
            onClick={() => {
              setDifficulty('beginner');
              setWrongFeedback(null);
            }}
          >
            🎯 {isTrToNl ? 'Seç' : 'Kies'}
          </button>
          <button
            className={`quick-chip ${difficulty === 'build' ? 'primary' : ''}`}
            style={{ border: 'none', padding: '6px 11px', fontSize: 12 }}
            onClick={() => {
              setDifficulty('build');
              setPickedWordIndices([]);
              setWrongFeedback(null);
            }}
          >
            <Puzzle size={13} /> {isTrToNl ? 'Cümle Kur' : 'Bouwen'}
          </button>
          <button
            className={`quick-chip ${difficulty === 'advanced' ? 'primary' : ''}`}
            style={{ border: 'none', padding: '6px 11px', fontSize: 12 }}
            onClick={() => {
              setDifficulty('advanced');
              setWrongFeedback(null);
            }}
          >
            <Flame size={13} /> {isTrToNl ? 'Yaz / Konuş' : 'Typ / Spreek'}
          </button>
        </div>

        <button
          className="btn-soft"
          style={{ padding: '7px 12px', fontSize: 12 }}
          onClick={() => setShowTranslations((s) => !s)}
        >
          {showTranslations ? <EyeOff size={14} /> : <Eye size={14} />}
          {showTranslations ? ui.conv.hideTrans : ui.conv.showTrans}
        </button>
      </div>

      {/* Scenario Banner with Register Badge */}
      <div
        style={{
          background: activeScenario.color,
          borderRadius: 22,
          padding: '14px 18px',
          border: '1.5px solid var(--border-ink)',
          marginBottom: 14,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 10,
          flexWrap: 'wrap',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <span style={{ fontSize: 32 }}>{activeScenario.emoji}</span>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
              <span className="mono-label" style={{ color: '#1F2937', fontWeight: 700 }}>
                {isTrToNl ? activeMeta.trSetting : activeScenario.turkishTitle.toUpperCase()} •{' '}
                {npcDisplayName}
              </span>
              <span
                className="mono-label"
                style={{
                  background:
                    activeMeta.register === 'formal' ? '#1F2937' : 'rgba(255,255,255,0.75)',
                  color: activeMeta.register === 'formal' ? '#FFFFFF' : '#1F2937',
                  padding: '2px 7px',
                  borderRadius: 999,
                  fontSize: 10,
                  fontWeight: 700,
                }}
              >
                {activeMeta.register === 'formal'
                  ? isTrToNl
                    ? '🎩 Resmi (U)'
                    : '🎩 Formeel (Siz)'
                  : isTrToNl
                  ? '👋 Samimi (Jij)'
                  : '👋 Informeel (Sen)'}
              </span>
            </div>
            <h2 className="serif-title" style={{ fontSize: 22, color: '#111827', marginTop: 2 }}>
              {isTrToNl ? activeMeta.trTitle : activeScenario.title}
            </h2>
          </div>
        </div>
        <span
          style={{
            background: 'rgba(255,255,255,0.82)',
            color: '#111827',
            padding: '5px 12px',
            borderRadius: 999,
            fontSize: 12.5,
            fontWeight: 700,
          }}
        >
          {completed
            ? ui.conv.completedBadge
            : ui.conv.stepOf(stepIdx + 1, activeScenario.steps.length)}
        </span>
      </div>

      {/* Chat Transcript with Normal (1.0x) AND Slow (0.75x Snail) Audio Buttons! */}
      <div className="chat-container">
        {messages.map((msg, i) => (
          <div
            key={i}
            className={`chat-row ${msg.sender === 'user' ? 'chat-row-user' : 'chat-row-npc'}`}
          >
            <div className={`chat-bubble ${msg.sender === 'user' ? 'user' : 'npc'}`}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <strong style={{ fontSize: 15.5, flex: 1 }}>{msg.target}</strong>
                <button
                  onClick={() => {
                    speakText(msg.target, targetLang, false);
                    onListenAudio();
                  }}
                  aria-label={ui.learn.listen}
                  title={ui.learn.listen}
                  style={{
                    width: 28,
                    height: 28,
                    borderRadius: '50%',
                    background:
                      msg.sender === 'user'
                        ? 'rgba(255,255,255,0.22)'
                        : 'var(--bg-cream)',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                  }}
                >
                  <Volume2 size={14} />
                </button>
                <button
                  onClick={() => {
                    speakText(msg.target, targetLang, true);
                    onListenAudio();
                  }}
                  aria-label={ui.learn.slow}
                  title={`${ui.learn.slow} (0.75x)`}
                  style={{
                    width: 28,
                    height: 28,
                    borderRadius: '50%',
                    background:
                      msg.sender === 'user'
                        ? 'rgba(255,255,255,0.16)'
                        : 'var(--bg-cream)',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                  }}
                >
                  <Snail size={14} />
                </button>
              </div>
              {showTranslations && msg.native && (
                <div
                  style={{
                    fontSize: 12.5,
                    marginTop: 4,
                    opacity: msg.sender === 'user' ? 0.88 : 0.78,
                  }}
                >
                  {msg.native}
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      {wrongFeedback && (
        <div
          style={{
            marginTop: 12,
            padding: '11px 14px',
            borderRadius: 16,
            background: 'var(--coral-soft)',
            border: '1.5px solid rgba(217, 83, 79, 0.45)',
            fontSize: 13.5,
            color: '#7F1D1D',
            fontWeight: 600,
          }}
        >
          💡 {wrongFeedback}
        </div>
      )}

      {completed ? (
        <div
          className="companion-card"
          style={{ marginTop: 16, textAlign: 'center', background: 'var(--mint-soft)' }}
        >
          <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 8 }}>
            <LaleMascot mood="celebrating" size={76} />
          </div>
          <h2 className="serif-title" style={{ fontSize: 24 }}>
            <CheckCircle2
              size={22}
              style={{ display: 'inline', verticalAlign: '-3px', marginRight: 6 }}
            />
            {ui.conv.finishedTitle}
          </h2>
          <p style={{ fontSize: 14, color: '#1F2937', marginTop: 6 }}>
            {ui.conv.finishedBody(
              difficulty === 'advanced' ? 60 : difficulty === 'build' ? 50 : 40,
              difficulty === 'beginner'
            )}
          </p>
          <div
            style={{
              display: 'flex',
              justifyContent: 'center',
              gap: 10,
              marginTop: 16,
              flexWrap: 'wrap',
            }}
          >
            <button className="btn-soft" onClick={() => startScenario(activeScenario)}>
              <RotateCcw size={15} /> {ui.conv.tryAgain}
            </button>
            {difficulty === 'beginner' && (
              <button
                className="btn-coral"
                onClick={() => startScenario(activeScenario, 'build')}
              >
                <Puzzle size={15} />{' '}
                {isTrToNl ? 'Şimdi Cümle Kur (+50 XP)' : 'Nu in Bouw-modus (+50 XP)'}
              </button>
            )}
            {difficulty === 'build' && (
              <button
                className="btn-coral"
                onClick={() => startScenario(activeScenario, 'advanced')}
              >
                <Sparkles size={15} /> {ui.conv.tryAdvanced}
              </button>
            )}
            <button className="btn-dark" onClick={() => setActiveScenario(null)}>
              {ui.conv.otherChat}
            </button>
          </div>
        </div>
      ) : difficulty === 'beginner' ? (
        /* MODE 1: CHOICE (Translations hidden by default for Desirable Difficulty!) */
        <div className="companion-card" style={{ marginTop: 14 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
            <span className="mono-label">{ui.conv.pickReply}</span>
            {!showTranslations && (
              <span className="mono-label" style={{ opacity: 0.72, fontSize: 10.5 }}>
                🧠 {isTrToNl ? 'İpucu için yukarıdaki 👁️ butonuna bas' : 'Vertaling verborgen — klik 👁️ voor hint'}
              </span>
            )}
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 9, marginTop: 10 }}>
            {shuffledChoices.map((ch) => {
              const pair = getChoicePair(activeScenario, ch);
              return (
                <button
                  key={ch.turkish}
                  className="reply-choice-btn"
                  onClick={() => handleSelectChoice(ch)}
                >
                  <div style={{ textAlign: 'left' }}>
                    <strong style={{ fontSize: 15, display: 'block' }}>{pair.target}</strong>
                    {showTranslations && (
                      <span style={{ fontSize: 12.5, color: '#374151' }}>
                        {pair.native}
                      </span>
                    )}
                  </div>
                  <div style={{ display: 'flex', gap: 6, flexShrink: 0 }}>
                    <span
                      onClick={(e) => {
                        e.stopPropagation();
                        speakText(pair.target, targetLang, false);
                        onListenAudio();
                      }}
                      role="button"
                      aria-label={ui.learn.listen}
                      style={{
                        width: 32,
                        height: 32,
                        borderRadius: '50%',
                        background: 'var(--bg-cream)',
                        border: '1px solid var(--border-ink)',
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      <Volume2 size={14} />
                    </span>
                    <span
                      onClick={(e) => {
                        e.stopPropagation();
                        speakText(pair.target, targetLang, true);
                        onListenAudio();
                      }}
                      role="button"
                      aria-label={ui.learn.slow}
                      title={`${ui.learn.slow} (0.75x)`}
                      style={{
                        width: 32,
                        height: 32,
                        borderRadius: '50%',
                        background: 'var(--bg-cream)',
                        border: '1px solid var(--border-ink)',
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      <Snail size={14} />
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      ) : difficulty === 'build' ? (
        /* MODE 2: SCAFFOLDING WORD BANK (+2 smart decoy words!) */
        <div className="companion-card" style={{ marginTop: 14 }}>
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: 8,
            }}
          >
            <span className="mono-label" style={{ color: '#49308A', fontWeight: 700 }}>
              🧩{' '}
              {isTrToNl
                ? 'CÜMLE KUR (KELİME BANKASI + TUZAK KELİMELER)'
                : 'BOUW JE REACTIE (WOORDBANK + 2 FOPWOORDEN)'}
            </span>
            <button
              className="btn-soft"
              style={{ padding: '5px 11px', fontSize: 12 }}
              onClick={() => setShowHint((h) => !h)}
            >
              <HelpCircle size={13} /> {showHint ? ui.conv.hideHint : ui.quiz.hint}
            </button>
          </div>

          <p style={{ fontSize: 15.5, fontWeight: 700, marginTop: 8 }}>{advInstruction}</p>

          {showHint && (
            <div
              style={{
                marginTop: 8,
                padding: '9px 12px',
                borderRadius: 14,
                background: 'var(--yellow-soft)',
                fontSize: 13.5,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
              }}
            >
              <span>
                {ui.conv.example}: <strong>{advHint}</strong>
              </span>
              <button
                onClick={() => {
                  speakText(advHint, targetLang);
                  onListenAudio();
                }}
                aria-label={ui.learn.listen}
              >
                <Volume2 size={15} />
              </button>
            </div>
          )}

          {/* Sentence assembly zone */}
          <div
            style={{
              minHeight: 58,
              background: '#FFFFFF',
              border: '2px dashed var(--border-ink)',
              borderRadius: 18,
              padding: '10px 12px',
              marginTop: 12,
              display: 'flex',
              flexWrap: 'wrap',
              gap: 7,
              alignItems: 'center',
            }}
          >
            {pickedWordIndices.length === 0 ? (
              <span style={{ fontSize: 13, color: 'var(--ink-soft)' }}>
                {isTrToNl
                  ? 'Aşağıdaki kelimelere dokunarak doğru Hollandaca cümleyi kur...'
                  : 'Tik op de juiste woorden hieronder (laat de fopwoorden liggen!)...'}
              </span>
            ) : (
              pickedWordIndices.map((tokIdx, pos) => (
                <button
                  key={`${tokIdx}-${pos}`}
                  type="button"
                  onClick={() =>
                    setPickedWordIndices((prev) => prev.filter((_, i) => i !== pos))
                  }
                  style={{
                    background: 'var(--yellow)',
                    border: '1.5px solid var(--ink)',
                    borderRadius: 12,
                    padding: '7px 12px',
                    fontSize: 14.5,
                    fontWeight: 700,
                  }}
                >
                  {wordBank.tokens[tokIdx]}
                </button>
              ))
            )}
          </div>

          {/* Shuffled Word Bank (correct words + 2 decoy words) */}
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 12 }}>
            {wordBank.tokens.map((word, idx) => {
              const used = pickedWordIndices.includes(idx);
              return (
                <button
                  key={`${word}-${idx}`}
                  type="button"
                  disabled={used}
                  onClick={() => {
                    setPickedWordIndices((prev) => [...prev, idx]);
                    setWrongFeedback(null);
                  }}
                  style={{
                    background: used ? 'rgba(31,30,28,0.06)' : '#FFFFFF',
                    color: used ? 'transparent' : 'var(--ink)',
                    border: `1.5px solid ${used ? 'transparent' : 'var(--border-ink)'}`,
                    borderRadius: 12,
                    padding: '8px 13px',
                    fontSize: 14.5,
                    fontWeight: 700,
                    cursor: used ? 'default' : 'pointer',
                  }}
                >
                  {word}
                </button>
              );
            })}
          </div>

          <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end', marginTop: 14 }}>
            <button
              type="button"
              className="btn-soft"
              onClick={() => {
                setPickedWordIndices([]);
                setWrongFeedback(null);
              }}
            >
              <RotateCcw size={14} /> {isTrToNl ? 'Temizle' : 'Wis'}
            </button>
            <button
              type="button"
              className="btn-coral"
              disabled={pickedWordIndices.length === 0}
              onClick={handleCheckWordBank}
            >
              {isTrToNl ? 'Cevabı gönder' : 'Verstuur reactie'} <Send size={14} />
            </button>
          </div>
        </div>
      ) : (
        /* MODE 3: ADVANCED (Free Typing / Speaking) */
        <div className="companion-card" style={{ marginTop: 14 }}>
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: 8,
            }}
          >
            <span className="mono-label" style={{ color: '#B03520', fontWeight: 700 }}>
              {ui.conv.advHeader}
            </span>
            <button
              className="btn-soft"
              style={{ padding: '5px 11px', fontSize: 12 }}
              onClick={() => setShowHint((h) => !h)}
            >
              <HelpCircle size={13} /> {showHint ? ui.conv.hideHint : ui.quiz.hint}
            </button>
          </div>

          <p style={{ fontSize: 16, fontWeight: 700, marginTop: 8 }}>{advInstruction}</p>

          {showHint && (
            <div
              style={{
                marginTop: 8,
                padding: '9px 12px',
                borderRadius: 14,
                background: 'var(--yellow-soft)',
                fontSize: 13.5,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
              }}
            >
              <span>
                {ui.conv.example}: <strong>{advHint}</strong>
              </span>
              <button
                onClick={() => {
                  speakText(advHint, targetLang);
                  onListenAudio();
                }}
                aria-label={ui.learn.listen}
              >
                <Volume2 size={15} />
              </button>
            </div>
          )}

          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleAdvancedSubmit(typedReply);
            }}
            style={{ display: 'flex', gap: 8, marginTop: 12 }}
          >
            <input
              ref={advInputRef}
              type="text"
              className="search-input"
              style={{ paddingLeft: 16, flex: 1 }}
              placeholder={ui.conv.advPlaceholder}
              value={typedReply}
              onChange={(e) => setTypedReply(e.target.value)}
            />
            <button
              type="button"
              onClick={toggleVoiceReply}
              aria-label={ui.learn.tapMic}
              style={{
                width: 46,
                height: 46,
                borderRadius: '50%',
                background: isListening ? '#E84A35' : 'var(--coral)',
                color: '#FFFFFF',
                border: '2px solid var(--ink)',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
              }}
            >
              {isListening ? <MicOff size={19} /> : <Mic size={19} />}
            </button>
            <button type="submit" className="btn-dark" style={{ padding: '0 18px' }}>
              <Send size={16} />
            </button>
          </form>

          <div className="tr-keyboard">
            {helperKeys.map((ch) => (
              <button
                key={ch}
                type="button"
                className="tr-key"
                onClick={() => setTypedReply((v) => v + ch)}
              >
                {ch}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
