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
import { LaleMascot } from './LaleMascot';
import {
  evaluateTurkishResponse,
  isSpeechRecognitionSupported,
  speakTurkish,
  stopSpeaking,
} from '../utils/speech';

interface ConversationViewProps {
  onCompleteConversation: (scenarioId: string, xp: number) => void;
  onListenAudio: () => void;
}

interface ChatMessage {
  sender: 'npc' | 'user';
  turkish: string;
  dutch?: string;
}

const TURKISH_CHARS = ['ç', 'ğ', 'ı', 'İ', 'ö', 'ş', 'ü'];

export const ConversationView: React.FC<ConversationViewProps> = ({
  onCompleteConversation,
  onListenAudio,
}) => {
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

  const shuffleChoices = (choices: ConversationChoice[]) => {
    const copy = [...choices];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  };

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
    setMessages([
      {
        sender: 'npc',
        turkish: firstStep.npcTr,
        dutch: firstStep.npcNl,
      },
    ]);
    speakTurkish(firstStep.npcTr);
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
    userTr: string,
    userNl?: string,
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
      { sender: 'user', turkish: userTr, dutch: userNl },
    ];

    let npcLineToSpeak = '';
    if (nextIdx < activeScenario.steps.length) {
      const nextStep = activeScenario.steps[nextIdx];
      newMessages.push({
        sender: 'npc',
        turkish: nextStep.npcTr,
        dutch: nextStep.npcNl,
      });
      setMessages(newMessages);
      setStepIdx(nextIdx);
      setShuffledChoices(shuffleChoices(nextStep.choices));
      npcLineToSpeak = nextStep.npcTr;
    } else {
      newMessages.push({
        sender: 'npc',
        turkish: activeScenario.closingNpcTr,
        dutch: activeScenario.closingNpcNl,
      });
      setMessages(newMessages);
      setCompleted(true);
      onCompleteConversation(
        activeScenario.id,
        difficulty === 'advanced' ? 60 : 40
      );
      npcLineToSpeak = activeScenario.closingNpcTr;
    }

    // Play strictly sequentially — NEVER simultaneously!
    if (playUserAudioFirst) {
      await speakTurkish(userTr);
      if (myTurn !== turnSeqRef.current) return;
      await new Promise((r) => setTimeout(r, 260));
      if (myTurn !== turnSeqRef.current) return;
    }

    await speakTurkish(npcLineToSpeak);
    onListenAudio();
  };

  const handleSelectChoice = (choice: ConversationChoice) => {
    if (choice.isCorrect) {
      advanceConversation(choice.turkish, choice.dutch, true);
    } else {
      setWrongFeedback(
        choice.wrongHint || 'Dat past niet helemaal in dit gesprek — probeer een andere reactie!'
      );
    }
  };

  const handleAdvancedSubmit = (textToCheck: string) => {
    if (!activeScenario || !textToCheck.trim()) return;
    const currentStep = activeScenario.steps[stepIdx];
    const evalRes = evaluateTurkishResponse(textToCheck, currentStep.acceptedAnswers);

    if (evalRes.passed) {
      advanceConversation(textToCheck.trim(), currentStep.dutchInstruction);
    } else {
      setWrongFeedback(
        `Bijna! Probeer iets zoals: "${currentStep.hintTr}" (of klik op Hint).`
      );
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
        'Spraakherkenning werkt het beste in Chrome of Edge. Je kunt je antwoord ook gewoon typen!'
      );
      return;
    }

    const SpeechRecognitionCtor =
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    const recognition = new SpeechRecognitionCtor();
    recognition.lang = 'tr-TR';
    recognition.interimResults = false;

    recognition.onstart = () => setIsListening(true);
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    recognition.onresult = (event: any) => {
      const spoken = event.results[0][0].transcript || '';
      setTypedReply(spoken);
      handleAdvancedSubmit(spoken);
    };
    recognition.onerror = () => {
      setIsListening(false);
      setWrongFeedback('Ik hoorde je niet goed — probeer nog eens in te spreken of typ je antwoord.');
    };
    recognition.onend = () => setIsListening(false);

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
              <span className="mono-label">ROLLENSPEL • {CONVERSATION_SCENARIOS.length} GESPREKKEN</span>
              <h1 style={{ fontSize: 24 }}>Oefen echte Turkse gesprekken!</h1>
              <p>
                Begin met de supermakkelijke <strong>A0 Mini-gesprekjes</strong> (voorstellen,
                hobby&apos;s, dieren) of oefen situaties zoals de bakkerij en supermarkt. De antwoorden
                staan steeds door elkaar!
              </p>
            </div>
          </div>
        </div>

        {/* Level Filter Pills */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 7, marginBottom: 16 }}>
          {(['ALL', 'A0', 'A1', 'A2', 'B1'] as const).map((lvl) => (
            <button
              key={lvl}
              className={`quick-chip ${levelFilter === lvl ? 'primary' : ''}`}
              style={{ padding: '7px 13px', fontSize: 12.5 }}
              onClick={() => setLevelFilter(lvl)}
            >
              {lvl === 'ALL'
                ? `Alles (${CONVERSATION_SCENARIOS.length})`
                : lvl === 'A0'
                ? '🌱 A0 Heel Makkelijk'
                : lvl === 'A1'
                ? 'A1 Basis'
                : lvl === 'A2'
                ? 'A2 Dagelijks'
                : 'B1 Vloeiend'}
            </button>
          ))}
        </div>

        <div className="category-grid">
          {visibleScenarios.map((sc) => (
            <button
              key={sc.id}
              className="category-tile"
              style={{ background: sc.color, minHeight: 175 }}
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
                    {sc.level} • {sc.steps.length} STAPPEN
                  </span>
                  <span style={{ fontSize: 28 }}>{sc.emoji}</span>
                </div>
                <h3 style={{ marginTop: 10 }}>{sc.title}</h3>
                <div className="mono-label" style={{ color: sc.accentText, marginTop: 2 }}>
                  {sc.turkishTitle} • met {sc.npcName}
                </div>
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
              </div>
            </button>
          ))}
        </div>
      </div>
    );
  }

  // ACTIVE CONVERSATION SCREEN
  const currentStep = activeScenario.steps[stepIdx];

  return (
    <div style={{ maxWidth: 760, margin: '0 auto' }}>
      {/* Top Scenario Header */}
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
          <ArrowLeft size={15} /> Alle gesprekken
        </button>

        {/* Beginner vs Gevorderd Toggle */}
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
            🟢 Kies reactie
          </button>
          <button
            className={`quick-chip ${difficulty === 'advanced' ? 'primary' : ''}`}
            style={{ border: 'none', padding: '6px 13px', fontSize: 12 }}
            onClick={() => {
              setDifficulty('advanced');
              setWrongFeedback(null);
            }}
          >
            <Flame size={13} /> Gevorderd (Typ/Spreek)
          </button>
        </div>

        <button
          className="btn-soft"
          style={{ padding: '7px 12px', fontSize: 12 }}
          onClick={() => setShowTranslations((s) => !s)}
        >
          {showTranslations ? <EyeOff size={14} /> : <Eye size={14} />}
          {showTranslations ? 'Verberg NL' : 'Toon NL'}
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
              {activeScenario.turkishTitle} • {activeScenario.npcName} ({activeScenario.npcRole})
            </span>
            <h2 className="serif-title" style={{ fontSize: 22 }}>
              {activeScenario.title}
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
            ? 'Voltooid!'
            : `Stap ${stepIdx + 1}/${activeScenario.steps.length}`}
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
                <strong style={{ fontSize: 15.5 }}>{msg.turkish}</strong>
                <button
                  onClick={() => {
                    speakTurkish(msg.turkish);
                    onListenAudio();
                  }}
                  aria-label="Luister bericht"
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
              {showTranslations && msg.dutch && (
                <div
                  style={{
                    fontSize: 12.5,
                    marginTop: 4,
                    opacity: msg.sender === 'user' ? 0.85 : 0.72,
                  }}
                >
                  {msg.dutch}
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Wrong feedback banner */}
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

      {/* Response Area */}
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
            Gesprek geslaagd! Harika!
          </h2>
          <p style={{ fontSize: 14, color: 'var(--ink-muted)', marginTop: 6 }}>
            Je hebt dit gesprek in het Turks helemaal afgerond (+
            {difficulty === 'advanced' ? 60 : 40} XP).
            {difficulty === 'beginner' &&
              ' Klaar voor meer uitdaging? Probeer hem nu in Gevorderd-modus!'}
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
              <RotateCcw size={15} /> Nog een keer
            </button>
            {difficulty === 'beginner' && (
              <button
                className="btn-coral"
                onClick={() => {
                  setDifficulty('advanced');
                  startScenario(activeScenario);
                }}
              >
                <Sparkles size={15} /> Probeer op Gevorderd
              </button>
            )}
            <button className="btn-dark" onClick={() => setActiveScenario(null)}>
              Ander gesprek kiezen
            </button>
          </div>
        </div>
      ) : difficulty === 'beginner' ? (
        /* BEGINNER MODE: Clickable Reply Choices */
        <div className="companion-card" style={{ marginTop: 14 }}>
          <span className="mono-label">KIES JOUW REACTIE IN HET TURKS</span>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 9, marginTop: 10 }}>
            {shuffledChoices.map((ch) => (
              <button
                key={ch.turkish}
                className="reply-choice-btn"
                onClick={() => handleSelectChoice(ch)}
              >
                <div style={{ textAlign: 'left' }}>
                  <strong style={{ fontSize: 15, display: 'block' }}>{ch.turkish}</strong>
                  {showTranslations && (
                    <span style={{ fontSize: 12.5, color: 'var(--ink-muted)' }}>
                      {ch.dutch}
                    </span>
                  )}
                </div>
                <span
                  onClick={(e) => {
                    e.stopPropagation();
                    speakTurkish(ch.turkish);
                    onListenAudio();
                  }}
                  role="button"
                  aria-label="Luister optie"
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
            ))}
          </div>
        </div>
      ) : (
        /* ADVANCED MODE: Dutch Prompt -> Type or Speak Turkish! */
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
              🔥 GEVORDERD • REAGEER IN HET TURKS
            </span>
            <button
              className="btn-soft"
              style={{ padding: '5px 11px', fontSize: 12 }}
              onClick={() => setShowHint((h) => !h)}
            >
              <HelpCircle size={13} /> {showHint ? 'Verberg hint' : 'Hint'}
            </button>
          </div>

          <p style={{ fontSize: 16, fontWeight: 700, marginTop: 8 }}>
            🇳🇱 {currentStep.dutchInstruction}
          </p>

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
                Voorbeeld: <strong>{currentStep.hintTr}</strong>
              </span>
              <button
                onClick={() => {
                  speakTurkish(currentStep.hintTr);
                  onListenAudio();
                }}
                aria-label="Luister voorbeeld"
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
              placeholder="Typ je Turkse reactie of gebruik de microfoon..."
              value={typedReply}
              onChange={(e) => setTypedReply(e.target.value)}
            />
            <button
              type="button"
              onClick={toggleVoiceReply}
              aria-label={isListening ? 'Stop inspreken' : 'Spreek reactie in'}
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
            {TURKISH_CHARS.map((ch) => (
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
