import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  Eye,
  EyeOff,
  Flame,
  HelpCircle,
  Mic,
  MicOff,
  RotateCcw,
  Send,
  Sparkles,
  Volume2,
} from 'lucide-react';
import {
  CONVERSATION_SCENARIOS,
  ConversationChoice,
  ConversationScenario,
} from '../data/conversations';
import { LearningDirection } from '../types';
import { LaleMascot } from './LaleMascot';
import {
  evaluateTurkishResponse,
  isSpeechRecognitionSupported,
  speakText,
  stopSpeaking,
} from '../utils/speech';
import {
  getRecognitionLang,
  getTargetLangCode,
  getUiText,
} from '../utils/i18n';

interface ConversationViewProps {
  direction: LearningDirection;
  onCompleteConversation: (scenarioId: string, xp: number) => void;
  onListenAudio: () => void;
}

interface ChatMessage {
  sender: 'npc' | 'user';
  target: string; // Spoken in target language (Turkish in nl-tr, Dutch in tr-nl)
  native?: string; // Translation in learner's language
}

const TURKISH_CHARS = ['ç', 'ğ', 'ı', 'İ', 'ö', 'ş', 'ü'];
const DUTCH_CHARS = ['ij', 'ui', 'eu', 'oe', 'ë', 'é', 'ï'];

export const ConversationView: React.FC<ConversationViewProps> = ({
  direction,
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
  const [difficulty, setDifficulty] = useState<'beginner' | 'advanced'>('beginner');
  const [stepIdx, setStepIdx] = useState(0);
  const [shuffledChoices, setShuffledChoices] = useState<ConversationChoice[]>([]);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [showTranslations, setShowTranslations] = useState(true);
  const [wrongFeedback, setWrongFeedback] = useState<string | null>(null);
  const [typedReply, setTypedReply] = useState('');
  const [showHint, setShowHint] = useState(false);
  const [completed, setCompleted] = useState(false);
  const [isListening, setIsListening] = useState(false);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const recognitionRef = useRef<any>(null);
  const turnSeqRef = useRef(0);

  // Reset open scenario if direction changes
  useEffect(() => {
    turnSeqRef.current += 1;
    stopSpeaking();
    setActiveScenario(null);
  }, [direction]);

  const shuffleChoices = (choices: ConversationChoice[]) => {
    const copy = [...choices];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  };

  const getNpcPair = (npcTr: string, npcNl: string) =>
    isTrToNl ? { target: npcNl, native: npcTr } : { target: npcTr, native: npcNl };

  const getChoicePair = (ch: ConversationChoice) =>
    isTrToNl
      ? { target: ch.dutch, native: ch.turkish }
      : { target: ch.turkish, native: ch.dutch };

  const startScenario = (scenario: ConversationScenario) => {
    turnSeqRef.current += 1;
    stopSpeaking();
    setActiveScenario(scenario);
    setStepIdx(0);
    setWrongFeedback(null);
    setTypedReply('');
    setShowHint(false);
    setCompleted(false);
    const firstStep = scenario.steps[0];
    setShuffledChoices(shuffleChoices(firstStep.choices));
    const pair = getNpcPair(firstStep.npcTr, firstStep.npcNl);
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
    setShowHint(false);

    const nextIdx = stepIdx + 1;
    const newMessages: ChatMessage[] = [
      ...messages,
      { sender: 'user', target: userTarget, native: userNative },
    ];

    let npcLineToSpeak = '';
    if (nextIdx < activeScenario.steps.length) {
      const nextStep = activeScenario.steps[nextIdx];
      const pair = getNpcPair(nextStep.npcTr, nextStep.npcNl);
      newMessages.push({
        sender: 'npc',
        target: pair.target,
        native: pair.native,
      });
      setMessages(newMessages);
      setStepIdx(nextIdx);
      setShuffledChoices(shuffleChoices(nextStep.choices));
      npcLineToSpeak = pair.target;
    } else {
      const pair = getNpcPair(activeScenario.closingNpcTr, activeScenario.closingNpcNl);
      newMessages.push({
        sender: 'npc',
        target: pair.target,
        native: pair.native,
      });
      setMessages(newMessages);
      setCompleted(true);
      onCompleteConversation(
        activeScenario.id,
        difficulty === 'advanced' ? 60 : 40
      );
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
    if (choice.isCorrect) {
      const pair = getChoicePair(choice);
      advanceConversation(pair.target, pair.native, true);
    } else {
      setWrongFeedback(
        isTrToNl ? ui.conv.wrongGeneric : choice.wrongHint || ui.conv.wrongGeneric
      );
    }
  };

  const handleAdvancedSubmit = (textToCheck: string) => {
    if (!activeScenario || !textToCheck.trim()) return;
    const currentStep = activeScenario.steps[stepIdx];
    const correctChoice = currentStep.choices.find((c) => c.isCorrect);

    const accepted = isTrToNl
      ? [correctChoice?.dutch || '']
      : currentStep.acceptedAnswers;
    const hintStr = isTrToNl ? correctChoice?.dutch || '' : currentStep.hintTr;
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

  const toggleVoiceReply = () => {
    if (isListening) {
      try {
        recognitionRef.current?.stop();
      } catch {
        // ignore
      }
      setIsListening(false);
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

    stopSpeaking();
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
        combined += event.results[i][0]?.transcript || '';
        if (event.results[i].isFinal) isFinal = true;
      }
      if (combined.trim()) {
        latestSpoken = combined.trim();
        setTypedReply(latestSpoken);
      }
      if (isFinal && latestSpoken && !submitted) {
        submitted = true;
        handleAdvancedSubmit(latestSpoken);
      }
    };
    recognition.onerror = () => {
      setIsListening(false);
      if (latestSpoken && !submitted) {
        submitted = true;
        handleAdvancedSubmit(latestSpoken);
        return;
      }
      setWrongFeedback(
        isTrToNl
          ? 'Seni tam duyamadım — tekrar konuş veya klavyendeki 🎙️ ile yaz.'
          : 'Ik hoorde je niet goed — probeer nog eens of gebruik de 🎙️-knop op je iPhone-toetsenbord.'
      );
    };
    recognition.onend = () => {
      setIsListening(false);
      if (latestSpoken && !submitted) {
        submitted = true;
        handleAdvancedSubmit(latestSpoken);
      }
    };

    recognitionRef.current = recognition;
    try {
      recognition.start();
    } catch {
      setIsListening(false);
    }
  };

  // SCENARIO SELECTION SCREEN
  if (!activeScenario) {
    const visibleScenarios =
      levelFilter === 'ALL'
        ? CONVERSATION_SCENARIOS
        : CONVERSATION_SCENARIOS.filter((s) => s.level === levelFilter);

    return (
      <div>
        <div className="companion-card" style={{ marginBottom: 16 }}>
          <div className="companion-row">
            <LaleMascot mood="happy" size={76} />
            <div className="speech-bubble">
              <span className="mono-label">
                {ui.conv.eyebrow(CONVERSATION_SCENARIOS.length)}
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
          {visibleScenarios.map((sc) => (
            <button
              key={sc.id}
              className="category-tile"
              style={{ background: sc.color, minHeight: 165 }}
              onClick={() => startScenario(sc)}
            >
              <div>
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                  }}
                >
                  <span
                    className="mono-label"
                    style={{
                      background: 'rgba(255,255,255,0.6)',
                      color: sc.accentText,
                      padding: '2px 8px',
                      borderRadius: 999,
                      fontWeight: 700,
                    }}
                  >
                    {sc.level} • {ui.conv.steps(sc.steps.length)}
                  </span>
                  <span style={{ fontSize: 28 }}>{sc.emoji}</span>
                </div>
                <h3 style={{ marginTop: 10 }}>
                  {isTrToNl ? sc.turkishTitle : sc.title}
                </h3>
                <div className="mono-label" style={{ color: sc.accentText, marginTop: 2 }}>
                  {isTrToNl ? sc.title : sc.turkishTitle} • {ui.conv.withNpc} {sc.npcName}
                </div>
                {!isTrToNl && (
                  <p
                    style={{
                      fontSize: 12.5,
                      color: 'rgba(31, 30, 28, 0.8)',
                      marginTop: 6,
                      lineHeight: 1.38,
                    }}
                  >
                    {sc.description}
                  </p>
                )}
              </div>
            </button>
          ))}
        </div>
      </div>
    );
  }

  // ACTIVE CONVERSATION SCREEN
  const currentStep = activeScenario.steps[stepIdx];
  const correctChoice = currentStep?.choices.find((c) => c.isCorrect);
  const advInstruction = isTrToNl
    ? `🇹🇷 Hollandaca şöyle söyle: "${correctChoice?.turkish || ''}"`
    : `🇳🇱 ${currentStep?.dutchInstruction || ''}`;
  const advHint = isTrToNl ? correctChoice?.dutch || '' : currentStep?.hintTr || '';

  return (
    <div style={{ maxWidth: 760, margin: '0 auto' }}>
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 10,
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

        <div
          style={{
            display: 'inline-flex',
            background: 'rgba(31, 30, 28, 0.07)',
            padding: 4,
            borderRadius: 999,
            gap: 4,
          }}
        >
          <button
            className={`quick-chip ${difficulty === 'beginner' ? 'primary' : ''}`}
            style={{ border: 'none', padding: '6px 13px', fontSize: 12 }}
            onClick={() => {
              setDifficulty('beginner');
              setWrongFeedback(null);
            }}
          >
            {ui.conv.modeBeginner}
          </button>
          <button
            className={`quick-chip ${difficulty === 'advanced' ? 'primary' : ''}`}
            style={{ border: 'none', padding: '6px 13px', fontSize: 12 }}
            onClick={() => {
              setDifficulty('advanced');
              setWrongFeedback(null);
            }}
          >
            <Flame size={13} /> {ui.conv.modeAdvanced}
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

      {/* Scenario Banner */}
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
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <span style={{ fontSize: 32 }}>{activeScenario.emoji}</span>
          <div>
            <span className="mono-label" style={{ color: activeScenario.accentText, fontWeight: 700 }}>
              {isTrToNl ? activeScenario.title : activeScenario.turkishTitle} • {activeScenario.npcName}
            </span>
            <h2 className="serif-title" style={{ fontSize: 22 }}>
              {isTrToNl ? activeScenario.turkishTitle : activeScenario.title}
            </h2>
          </div>
        </div>
        <span
          style={{
            background: 'rgba(255,255,255,0.75)',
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

      {/* Chat Transcript */}
      <div className="chat-container">
        {messages.map((msg, i) => (
          <div
            key={i}
            className={`chat-row ${msg.sender === 'user' ? 'chat-row-user' : 'chat-row-npc'}`}
          >
            <div className={`chat-bubble ${msg.sender === 'user' ? 'user' : 'npc'}`}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <strong style={{ fontSize: 15.5 }}>{msg.target}</strong>
                <button
                  onClick={() => {
                    speakText(msg.target, targetLang);
                    onListenAudio();
                  }}
                  aria-label={ui.learn.listen}
                  style={{
                    width: 28,
                    height: 28,
                    borderRadius: '50%',
                    background:
                      msg.sender === 'user'
                        ? 'rgba(255,255,255,0.2)'
                        : 'var(--bg-cream)',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                  }}
                >
                  <Volume2 size={14} />
                </button>
              </div>
              {showTranslations && msg.native && (
                <div
                  style={{
                    fontSize: 12.5,
                    marginTop: 4,
                    opacity: msg.sender === 'user' ? 0.85 : 0.72,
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
            border: '1.5px solid rgba(217, 83, 79, 0.4)',
            fontSize: 13.5,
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
          <p style={{ fontSize: 14, color: 'var(--ink-muted)', marginTop: 6 }}>
            {ui.conv.finishedBody(
              difficulty === 'advanced' ? 60 : 40,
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
                onClick={() => {
                  setDifficulty('advanced');
                  startScenario(activeScenario);
                }}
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
        <div className="companion-card" style={{ marginTop: 14 }}>
          <span className="mono-label">{ui.conv.pickReply}</span>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 9, marginTop: 10 }}>
            {shuffledChoices.map((ch) => {
              const pair = getChoicePair(ch);
              return (
                <button
                  key={ch.turkish}
                  className="reply-choice-btn"
                  onClick={() => handleSelectChoice(ch)}
                >
                  <div style={{ textAlign: 'left' }}>
                    <strong style={{ fontSize: 15, display: 'block' }}>{pair.target}</strong>
                    {showTranslations && (
                      <span style={{ fontSize: 12.5, color: 'var(--ink-muted)' }}>
                        {pair.native}
                      </span>
                    )}
                  </div>
                  <span
                    onClick={(e) => {
                      e.stopPropagation();
                      speakText(pair.target, targetLang);
                      onListenAudio();
                    }}
                    role="button"
                    aria-label={ui.learn.listen}
                    style={{
                      width: 34,
                      height: 34,
                      borderRadius: '50%',
                      background: 'var(--bg-cream)',
                      border: '1px solid var(--border-ink)',
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0,
                    }}
                  >
                    <Volume2 size={15} />
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      ) : (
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
