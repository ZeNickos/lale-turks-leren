import React, { useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  Eye,
  EyeOff,
  Play,
  Snail,
  Sparkles,
  Volume2,
} from 'lucide-react';
import { MINI_STORIES, MiniStory } from '../data/stories';
import { LearningDirection } from '../types';
import { speakText, stopSpeaking } from '../utils/speech';
import { getTargetLangCode } from '../utils/i18n';
import { LaleMascot } from './LaleMascot';

interface StoriesViewProps {
  direction: LearningDirection;
  onCompleteStory: (storyId: string, xp: number) => void;
  onListenAudio: () => void;
}

export const StoriesView: React.FC<StoriesViewProps> = ({
  direction,
  onCompleteStory,
  onListenAudio,
}) => {
  const isTr = direction === 'tr-nl';
  const targetLang = getTargetLangCode(direction);

  const [activeStory, setActiveStory] = useState<MiniStory | null>(null);
  const [revealedLines, setRevealedLines] = useState<number[]>([]);
  const [showAllTrans, setShowAllTrans] = useState(false);
  const [playingIdx, setPlayingIdx] = useState<number | null>(null);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [claimed, setClaimed] = useState(false);

  const openStory = (story: MiniStory) => {
    stopSpeaking();
    setActiveStory(story);
    setRevealedLines([]);
    setShowAllTrans(false);
    setPlayingIdx(null);
    setAnswers({});
    setClaimed(false);
  };

  const toggleLine = (idx: number) => {
    setRevealedLines((prev) =>
      prev.includes(idx) ? prev.filter((i) => i !== idx) : [...prev, idx]
    );
  };

  const playLine = async (text: string, idx: number, slow = false) => {
    setPlayingIdx(idx);
    await speakText(text, targetLang, slow);
    onListenAudio();
    setPlayingIdx((curr) => (curr === idx ? null : curr));
  };

  const playFullStory = async () => {
    if (!activeStory) return;
    for (let i = 0; i < activeStory.lines.length; i++) {
      const line = activeStory.lines[i];
      const text = isTr ? line.nl : line.tr;
      setPlayingIdx(i);
      await speakText(text, targetLang, false);
      onListenAudio();
      await new Promise((r) => setTimeout(r, 250));
    }
    setPlayingIdx(null);
  };

  if (!activeStory) {
    return (
      <div>
        <div className="companion-card" style={{ marginBottom: 16 }}>
          <div className="companion-row">
            <LaleMascot mood="happy" size={74} />
            <div className="speech-bubble">
              <span className="mono-label">
                {isTr ? 'COMPREHENSIBLE INPUT • 6 MİNİ HİKAYE' : 'COMPREHENSIBLE INPUT • 6 MINI-VERHAALTJES'}
              </span>
              <h1 style={{ fontSize: 23 }}>
                {isTr ? 'Kısa hikayelerle doğal öğren!' : 'Leer natuurlijk met korte verhaaltjes!'}
              </h1>
              <p>
                {isTr
                  ? 'Cümle cümle Hollandaca dinle, çevirisini görmek için herhangi bir cümleye dokun ve 2 kısa soruyu yanıtla!'
                  : 'Luister zin voor zin in het Turks, tik op een zin voor de vertaling en beantwoord 2 begripsvragen!'}
              </p>
            </div>
          </div>
        </div>

        <div className="category-grid">
          {MINI_STORIES.map((st) => (
            <button
              key={st.id}
              className="category-tile"
              style={{ background: st.color, minHeight: 158 }}
              onClick={() => openStory(st)}
            >
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span
                    className="mono-label"
                    style={{
                      background: 'rgba(255,255,255,0.65)',
                      color: st.accentText,
                      padding: '2px 8px',
                      borderRadius: 999,
                      fontWeight: 700,
                    }}
                  >
                    {st.level} • {st.lines.length} {isTr ? 'CÜMLE' : 'ZINNEN'}
                  </span>
                  <span style={{ fontSize: 28 }}>{st.emoji}</span>
                </div>
                <h3 style={{ marginTop: 10 }}>{isTr ? st.titleTr : st.titleNl}</h3>
                <div className="mono-label" style={{ color: st.accentText, marginTop: 4 }}>
                  {isTr ? st.titleNl : st.titleTr}
                </div>
              </div>
              <div
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 6,
                  fontSize: 12.5,
                  fontWeight: 700,
                  marginTop: 10,
                }}
              >
                <BookOpen size={14} /> {isTr ? 'Oku & Dinle' : 'Lees & Luister'}
              </div>
            </button>
          ))}
        </div>
      </div>
    );
  }

  const allCorrect = activeStory.questions.every((q, qIdx) => {
    const picked = answers[qIdx];
    return picked !== undefined && q.options[picked]?.isCorrect;
  });

  return (
    <div style={{ maxWidth: 740, margin: '0 auto' }}>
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
            stopSpeaking();
            setActiveStory(null);
          }}
        >
          <ArrowLeft size={15} /> {isTr ? 'Tüm hikayeler' : 'Alle verhaaltjes'}
        </button>

        <div style={{ display: 'flex', gap: 8 }}>
          <button className="btn-dark" onClick={playFullStory}>
            <Play size={14} /> {isTr ? 'Tümünü dinle' : 'Luister hele verhaal'}
          </button>
          <button
            className="btn-soft"
            style={{ fontSize: 12.5 }}
            onClick={() => setShowAllTrans((s) => !s)}
          >
            {showAllTrans ? <EyeOff size={14} /> : <Eye size={14} />}
            {showAllTrans
              ? isTr
                ? 'Çeviriyi gizle'
                : 'Verberg NL'
              : isTr
              ? 'Çeviriyi göster'
              : 'Toon NL'}
          </button>
        </div>
      </div>

      {/* Story Header */}
      <div
        style={{
          background: activeStory.color,
          borderRadius: 24,
          padding: '16px 20px',
          border: '1.5px solid var(--border-ink)',
          marginBottom: 14,
          display: 'flex',
          alignItems: 'center',
          gap: 14,
        }}
      >
        <span style={{ fontSize: 36 }}>{activeStory.emoji}</span>
        <div>
          <span className="mono-label" style={{ color: activeStory.accentText, fontWeight: 700 }}>
            {activeStory.level} • {isTr ? activeStory.titleNl : activeStory.titleTr}
          </span>
          <h2 className="serif-title" style={{ fontSize: 24 }}>
            {isTr ? activeStory.titleTr : activeStory.titleNl}
          </h2>
        </div>
      </div>

      {/* Story Lines */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        {activeStory.lines.map((line, i) => {
          const targetText = isTr ? line.nl : line.tr;
          const nativeText = isTr ? line.tr : line.nl;
          const isOpen = showAllTrans || revealedLines.includes(i);
          const isPlaying = playingIdx === i;

          return (
            <div
              key={i}
              onClick={() => toggleLine(i)}
              style={{
                background: isPlaying ? 'var(--yellow-soft)' : 'var(--bg-card)',
                border: `1.5px solid ${isPlaying ? 'var(--ink)' : 'var(--border-soft)'}`,
                borderRadius: 20,
                padding: '14px 16px',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 12,
                transition: 'all 0.15s ease',
              }}
            >
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 16.5, fontWeight: 700, lineHeight: 1.4 }}>
                  {targetText}
                </div>
                {isOpen ? (
                  <div style={{ fontSize: 13.5, color: 'var(--ink-muted)', marginTop: 4 }}>
                    {nativeText}
                  </div>
                ) : (
                  <div className="mono-label" style={{ marginTop: 4, fontSize: 10 }}>
                    {isTr ? 'Çeviri için dokun' : 'Tik voor vertaling'}
                  </div>
                )}
              </div>

              <div style={{ display: 'flex', gap: 6, flexShrink: 0 }}>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    playLine(targetText, i, false);
                  }}
                  aria-label="Luister"
                  style={{
                    width: 36,
                    height: 36,
                    borderRadius: '50%',
                    background: '#1F1E1C',
                    color: '#FFFFFF',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <Volume2 size={15} />
                </button>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    playLine(targetText, i, true);
                  }}
                  aria-label="Langzaam"
                  style={{
                    width: 36,
                    height: 36,
                    borderRadius: '50%',
                    background: '#FFFFFF',
                    border: '1.5px solid var(--border-ink)',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <Snail size={15} />
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Comprehension Questions */}
      <div className="companion-card" style={{ marginTop: 18 }}>
        <span className="mono-label">
          {isTr ? 'ANLAMA SORULARI (+35 XP)' : 'BEGRIPSVRAAGJES (+35 XP)'}
        </span>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16, marginTop: 12 }}>
          {activeStory.questions.map((q, qIdx) => (
            <div key={qIdx}>
              <strong style={{ fontSize: 15, display: 'block', marginBottom: 8 }}>
                {qIdx + 1}. {isTr ? q.qTr : q.qNl}
              </strong>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 7 }}>
                {q.options.map((opt, oIdx) => {
                  const picked = answers[qIdx] === oIdx;
                  let bg = '#FFFFFF';
                  let borderColor = 'var(--border-ink)';
                  if (picked) {
                    bg = opt.isCorrect ? 'var(--mint-soft)' : 'var(--coral-soft)';
                    borderColor = opt.isCorrect ? '#2E8B57' : '#D9534F';
                  }
                  return (
                    <button
                      key={oIdx}
                      onClick={() =>
                        setAnswers((prev) => ({ ...prev, [qIdx]: oIdx }))
                      }
                      style={{
                        background: bg,
                        border: `1.5px solid ${borderColor}`,
                        borderRadius: 15,
                        padding: '10px 14px',
                        textAlign: 'left',
                        fontSize: 14,
                        fontWeight: 600,
                      }}
                    >
                      {isTr ? opt.tr : opt.nl}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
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
            <strong style={{ color: '#1F5E34', display: 'flex', alignItems: 'center', gap: 6 }}>
              <CheckCircle2 size={18} />
              {isTr ? 'Harika! Hikayeyi tamamen anladın!' : 'Super! Je hebt het hele verhaaltje begrepen!'}
            </strong>
            {!claimed ? (
              <button
                className="btn-coral"
                style={{ padding: '8px 16px', fontSize: 13 }}
                onClick={() => {
                  setClaimed(true);
                  onCompleteStory(activeStory.id, 35);
                }}
              >
                <Sparkles size={14} /> {isTr ? '+35 XP Al' : 'Claim +35 XP'}
              </button>
            ) : (
              <span className="mono-label" style={{ color: '#1F5E34', fontWeight: 700 }}>
                +35 XP ✓
              </span>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
