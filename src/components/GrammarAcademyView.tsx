import React, { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookMarked,
  CheckCircle2,
  GraduationCap,
  Sparkles,
  Volume2,
  XCircle,
} from 'lucide-react';
import {
  GrammarModule,
  GrammarStage,
  TURKISH_GRAMMAR_MODULES,
} from '../data/grammarAcademyTr';
import { DUTCH_GRAMMAR_MODULES } from '../data/grammarAcademyNl';
import { LearningDirection, UserProgress } from '../types';
import { speakText, stopSpeaking } from '../utils/speech';
import { getTargetLangCode } from '../utils/i18n';
import { LaleMascot } from './LaleMascot';

interface GrammarAcademyViewProps {
  direction: LearningDirection;
  progress: UserProgress;
  onCompleteModule: (moduleId: string, xp: number) => void;
  onListenAudio: () => void;
}

export const GrammarAcademyView: React.FC<GrammarAcademyViewProps> = ({
  direction,
  progress,
  onCompleteModule,
  onListenAudio,
}) => {
  const isTr = direction === 'tr-nl';
  const targetLang = getTargetLangCode(direction);
  const modules = isTr ? DUTCH_GRAMMAR_MODULES : TURKISH_GRAMMAR_MODULES;
  const completedIds = progress.completedGrammarIds || [];

  const [stageFilter, setStageFilter] = useState<'ALL' | GrammarStage>('ALL');
  const [activeModule, setActiveModule] = useState<GrammarModule | null>(null);
  const [drillAnswers, setDrillAnswers] = useState<Record<number, number>>({});

  const openModule = (mod: GrammarModule) => {
    stopSpeaking();
    setActiveModule(mod);
    setDrillAnswers({});
  };

  const completedCount = modules.filter((m) => completedIds.includes(m.id)).length;
  const progressPct = Math.round((completedCount / modules.length) * 100);

  // ============================================
  // MODULE OVERVIEW / ROADMAP
  // ============================================
  if (!activeModule) {
    const visible =
      stageFilter === 'ALL'
        ? modules
        : modules.filter((m) => m.stage === stageFilter);

    return (
      <div>
        {/* Academy Hero */}
        <div className="companion-card" style={{ marginBottom: 16 }}>
          <div className="companion-row">
            <LaleMascot mood="happy" size={76} />
            <div className="speech-bubble">
              <span className="mono-label">
                {isTr
                  ? 'HOLLANDACA DİL BİLGİSİ AKADEMİSİ • 0’DAN UZMANLIĞA'
                  : 'TURKSE GRAMMATICA ACADEMIE • VAN 0 TOT EXPERT'}
              </span>
              <h1 style={{ fontSize: 24 }}>
                {isTr
                  ? 'Adım adım Hollandaca dil bilgisi'
                  : 'Stap voor stap Turkse grammatica'}
              </h1>
              <p>
                {isTr
                  ? 'Harflerin okunuşundan cümle yapısına, de/het kurallarından yan cümlelere kadar görsel tablolar, sesli örnekler ve mini testlerle öğren!'
                  : 'Van uitspraak en speciale letters tot klinkerharmonie, zinsopbouw, werkwoordstijden en expert-regels — met audio, tabellen en directe oefeningen!'}
              </p>
            </div>
          </div>

          {/* Academy progress bar */}
          <div style={{ marginTop: 14 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13 }}>
              <strong>
                <GraduationCap
                  size={16}
                  style={{ display: 'inline', verticalAlign: '-3px', marginRight: 6 }}
                />
                {isTr
                  ? `${completedCount} / ${modules.length} ders tamamlandı`
                  : `${completedCount} van ${modules.length} modules voltooid`}
              </strong>
              <span className="mono-label" style={{ fontWeight: 700 }}>
                {progressPct}%
              </span>
            </div>
            <div className="quest-bar-wrap" style={{ height: 9, marginTop: 6 }}>
              <div
                className="quest-bar-fill"
                style={{ width: `${Math.max(progressPct, 4)}%`, background: '#49308A' }}
              />
            </div>
          </div>
        </div>

        {/* Stage Filter Pills */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 7, marginBottom: 16 }}>
          {(['ALL', '0', 'A1', 'A2', 'B1-B2'] as const).map((st) => (
            <button
              key={st}
              className={`quick-chip ${stageFilter === st ? 'primary' : ''}`}
              style={{ padding: '7px 13px', fontSize: 12.5 }}
              onClick={() => setStageFilter(st)}
            >
              {st === 'ALL'
                ? isTr
                  ? `Hepsi (${modules.length})`
                  : `Alle modules (${modules.length})`
                : st === '0'
                ? isTr
                  ? '0: Telaffuz & Sesler'
                  : '0: Uitspraak & Klank'
                : st === 'A1'
                ? isTr
                  ? 'A1: Temel Yapı'
                  : 'A1: Fundament'
                : st === 'A2'
                ? isTr
                  ? 'A2: Zamanlar & Soru'
                  : 'A2: Tijden & Bezit'
                : isTr
                ? 'B1–B2: Uzmanlık'
                : 'B1–B2: Expert'}
            </button>
          ))}
        </div>

        {/* Module Cards Grid */}
        <div className="video-grid">
          {visible.map((mod) => {
            const isDone = completedIds.includes(mod.id);
            return (
              <button
                key={mod.id}
                onClick={() => openModule(mod)}
                style={{
                  background: isDone ? 'var(--mint-soft)' : 'var(--bg-card)',
                  border: `1.5px solid ${isDone ? '#2E8B57' : 'var(--border-ink)'}`,
                  borderRadius: 24,
                  padding: '18px 18px',
                  textAlign: 'left',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  gap: 10,
                  transition: 'transform 0.16s ease',
                }}
              >
                <div>
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      gap: 8,
                    }}
                  >
                    <span
                      className="mono-label"
                      style={{
                        background: mod.color,
                        color: mod.accentText,
                        padding: '3px 9px',
                        borderRadius: 999,
                        fontWeight: 700,
                      }}
                    >
                      {isTr ? `DERS ${mod.number}` : `LES ${mod.number}`} • {mod.stage}
                    </span>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                      {isDone && <CheckCircle2 size={19} color="#1F5E34" />}
                      <span style={{ fontSize: 26 }}>{mod.emoji}</span>
                    </div>
                  </div>

                  <h3 className="serif-title" style={{ fontSize: 20, marginTop: 10 }}>
                    {mod.title}
                  </h3>
                  <p
                    style={{
                      fontSize: 13,
                      color: 'var(--ink-muted)',
                      marginTop: 5,
                      lineHeight: 1.42,
                    }}
                  >
                    {mod.subtitle}
                  </p>
                </div>

                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    marginTop: 4,
                  }}
                >
                  <span className="mono-label">
                    {mod.drills.length} {isTr ? 'ALIŞTIRMA' : 'OEFENINGEN'} • +30 XP
                  </span>
                  <span
                    style={{
                      fontSize: 12.5,
                      fontWeight: 700,
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 4,
                    }}
                  >
                    <BookMarked size={14} />{' '}
                    {isDone
                      ? isTr
                        ? 'Tekrar bak'
                        : 'Herbekijk'
                      : isTr
                      ? 'Derse başla'
                      : 'Start les'}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  // ============================================
  // ACTIVE GRAMMAR MODULE LESSON VIEW
  // ============================================
  const isCompleted = completedIds.includes(activeModule.id);
  const allDrillsCorrect = activeModule.drills.every(
    (d, i) => drillAnswers[i] === d.correctIndex
  );
  const modIdx = modules.findIndex((m) => m.id === activeModule.id);
  const nextModule = modIdx >= 0 && modIdx + 1 < modules.length ? modules[modIdx + 1] : null;

  return (
    <div style={{ maxWidth: 820, margin: '0 auto' }}>
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: 10,
          marginBottom: 14,
          flexWrap: 'wrap',
        }}
      >
        <button
          className="btn-soft"
          onClick={() => {
            stopSpeaking();
            setActiveModule(null);
          }}
        >
          <ArrowLeft size={15} /> {isTr ? 'Tüm dersler' : 'Alle grammatica-lessen'}
        </button>

        {isCompleted && (
          <span
            style={{
              background: 'var(--mint-soft)',
              color: '#1F5E34',
              padding: '6px 12px',
              borderRadius: 999,
              fontSize: 12.5,
              fontWeight: 700,
              display: 'inline-flex',
              alignItems: 'center',
              gap: 5,
            }}
          >
            <CheckCircle2 size={15} /> {isTr ? 'Tamamlandı' : 'Voltooid'}
          </span>
        )}
      </div>

      {/* Module Banner */}
      <div
        style={{
          background: activeModule.color,
          borderRadius: 26,
          padding: '20px 22px',
          border: '1.5px solid var(--border-ink)',
          marginBottom: 16,
          display: 'flex',
          alignItems: 'center',
          gap: 16,
        }}
      >
        <span style={{ fontSize: 42 }}>{activeModule.emoji}</span>
        <div>
          <span
            className="mono-label"
            style={{ color: activeModule.accentText, fontWeight: 700 }}
          >
            {isTr ? `DERS ${activeModule.number}` : `LES ${activeModule.number}`} •{' '}
            {isTr ? 'SEVİYE' : 'FASE'} {activeModule.stage}
          </span>
          <h1 className="serif-title" style={{ fontSize: 26, marginTop: 2 }}>
            {activeModule.title}
          </h1>
          <p style={{ fontSize: 13.5, color: 'rgba(31,30,28,0.82)', marginTop: 4 }}>
            {activeModule.subtitle}
          </p>
        </div>
      </div>

      {/* Explanation & Golden Rule */}
      <div className="companion-card" style={{ marginBottom: 16 }}>
        <p style={{ fontSize: 15, lineHeight: 1.6 }}>{activeModule.intro}</p>
        <div
          style={{
            marginTop: 14,
            background: 'var(--yellow-soft)',
            border: '1.5px solid rgba(31,30,28,0.16)',
            borderRadius: 18,
            padding: '13px 16px',
            fontSize: 14,
            lineHeight: 1.5,
          }}
        >
          <strong style={{ display: 'block', marginBottom: 3 }}>
            ⭐ {isTr ? 'Altın Kural:' : 'Gouden Regel:'}
          </strong>
          {activeModule.keyTakeaway}
        </div>
      </div>

      {/* Interactive Sound Cards (Module 1: Alphabet & Special Letters!) */}
      {activeModule.soundCards && (
        <div className="companion-card" style={{ marginBottom: 16 }}>
          <span className="mono-label">
            {isTr
              ? 'SES KARTLARI • DİNLEMEK İÇİN DOKUN'
              : 'KLANKKAARTEN • TIK OM TE LUISTEREN'}
          </span>
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(170px, 1fr))',
              gap: 10,
              marginTop: 12,
            }}
          >
            {activeModule.soundCards.map((sc) => (
              <button
                key={sc.letter}
                type="button"
                onClick={() => {
                  speakText(sc.exampleTarget, targetLang, false);
                  onListenAudio();
                }}
                style={{
                  background: '#FFFFFF',
                  border: '1.5px solid var(--border-ink)',
                  borderRadius: 20,
                  padding: '14px 13px',
                  textAlign: 'left',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 6,
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span className="serif-title" style={{ fontSize: 24 }}>
                    {sc.letter}
                  </span>
                  <span
                    style={{
                      width: 30,
                      height: 30,
                      borderRadius: '50%',
                      background: 'var(--yellow-soft)',
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <Volume2 size={14} />
                  </span>
                </div>
                <div style={{ fontSize: 12.5, color: 'var(--ink-muted)', lineHeight: 1.35 }}>
                  {sc.soundHint}
                </div>
                <div
                  style={{
                    marginTop: 2,
                    paddingTop: 6,
                    borderTop: '1px dashed var(--border-soft)',
                    fontSize: 13,
                  }}
                >
                  <strong>{sc.exampleTarget}</strong> — {sc.exampleNative}
                </div>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Visual Reference Table */}
      {activeModule.tableRows && activeModule.tableHeaders && (
        <div className="companion-card" style={{ marginBottom: 16, overflowX: 'auto' }}>
          <span className="mono-label">
            {isTr ? 'GÖRSEL ÖZET TABLOSU' : 'VISUEEL OVERZICHT'}
          </span>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 12 }}>
            {activeModule.tableRows.map((row, idx) => (
              <div
                key={idx}
                style={{
                  background: '#FFFFFF',
                  border: '1.5px solid var(--border-soft)',
                  borderRadius: 16,
                  padding: '11px 14px',
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))',
                  gap: 8,
                  alignItems: 'center',
                }}
              >
                <div>
                  <div className="mono-label" style={{ fontSize: 10 }}>
                    {activeModule.tableHeaders?.[0]}
                  </div>
                  <strong style={{ fontSize: 14 }}>{row.left}</strong>
                </div>
                <div>
                  <div className="mono-label" style={{ fontSize: 10 }}>
                    {activeModule.tableHeaders?.[1]}
                  </div>
                  <span
                    style={{
                      display: 'inline-block',
                      background: activeModule.softBg,
                      color: activeModule.accentText,
                      padding: '2px 9px',
                      borderRadius: 999,
                      fontWeight: 700,
                      fontSize: 13,
                      marginTop: 2,
                    }}
                  >
                    {row.right}
                  </span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
                  <div>
                    <strong style={{ fontSize: 14 }}>{row.example}</strong>
                    <div style={{ fontSize: 12, color: 'var(--ink-muted)' }}>
                      {row.translation}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      speakText(row.example, targetLang);
                      onListenAudio();
                    }}
                    aria-label="Luister voorbeeld"
                    style={{
                      width: 32,
                      height: 32,
                      borderRadius: '50%',
                      background: 'var(--bg-cream)',
                      border: '1px solid var(--border-ink)',
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0,
                    }}
                  >
                    <Volume2 size={14} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Audio Example Sentences with Breakdown */}
      <div className="companion-card" style={{ marginBottom: 16 }}>
        <span className="mono-label">
          {isTr ? 'SESLİ ÖRNEK CÜMLELER' : 'VOORBEELDZINNEN MET UITLEG'}
        </span>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginTop: 12 }}>
          {activeModule.examples.map((ex, i) => (
            <div
              key={i}
              style={{
                background: '#FFFFFF',
                borderRadius: 18,
                padding: '13px 16px',
                border: '1.5px solid var(--border-soft)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 12,
              }}
            >
              <div>
                <strong style={{ fontSize: 16 }}>{ex.target}</strong>
                <div style={{ fontSize: 13.5, color: 'var(--ink)', marginTop: 2 }}>
                  {ex.native}
                </div>
                <div style={{ fontSize: 12.5, color: 'var(--ink-muted)', marginTop: 4 }}>
                  🔍 {ex.breakdown}
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  speakText(ex.target, targetLang);
                  onListenAudio();
                }}
                aria-label="Luister voorbeeldzin"
                style={{
                  width: 38,
                  height: 38,
                  borderRadius: '50%',
                  background: '#1F1E1C',
                  color: '#FFFFFF',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                }}
              >
                <Volume2 size={16} />
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Interactive Grammar Drills */}
      <div className="companion-card">
        <span className="mono-label">
          {isTr
            ? 'HEMEN PRATİK YAP (+30 XP)'
            : 'DIRECT OEFENEN (+30 XP)'}
        </span>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 18, marginTop: 14 }}>
          {activeModule.drills.map((drill, dIdx) => {
            const picked = drillAnswers[dIdx];
            const answered = picked !== undefined;
            const isRight = picked === drill.correctIndex;

            return (
              <div
                key={dIdx}
                style={{
                  background: '#FFFFFF',
                  border: '1.5px solid var(--border-soft)',
                  borderRadius: 20,
                  padding: '15px 16px',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                  <strong style={{ fontSize: 15 }}>
                    {dIdx + 1}. {drill.prompt}
                  </strong>
                  {drill.audioText && (
                    <button
                      type="button"
                      className="btn-soft"
                      style={{ padding: '5px 10px', fontSize: 12, flexShrink: 0 }}
                      onClick={() => {
                        speakText(drill.audioText!, targetLang);
                        onListenAudio();
                      }}
                    >
                      <Volume2 size={13} />
                    </button>
                  )}
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 10 }}>
                  {drill.options.map((opt, oIdx) => {
                    let bg = 'var(--bg-cream)';
                    let border = 'var(--border-ink)';
                    if (answered) {
                      if (oIdx === drill.correctIndex) {
                        bg = 'var(--mint-soft)';
                        border = '#2E8B57';
                      } else if (oIdx === picked) {
                        bg = 'var(--coral-soft)';
                        border = '#D9534F';
                      }
                    }
                    return (
                      <button
                        key={oIdx}
                        type="button"
                        onClick={() => {
                          setDrillAnswers((prev) => ({ ...prev, [dIdx]: oIdx }));
                          if (oIdx === drill.correctIndex && drill.audioText) {
                            speakText(drill.audioText, targetLang);
                            onListenAudio();
                          }
                        }}
                        style={{
                          background: bg,
                          border: `1.5px solid ${border}`,
                          borderRadius: 14,
                          padding: '10px 14px',
                          textAlign: 'left',
                          fontSize: 14,
                          fontWeight: 600,
                        }}
                      >
                        {opt}
                      </button>
                    );
                  })}
                </div>

                {answered && (
                  <div
                    style={{
                      marginTop: 10,
                      fontSize: 13,
                      color: isRight ? '#1F5E34' : '#8A2B18',
                      display: 'flex',
                      alignItems: 'flex-start',
                      gap: 7,
                    }}
                  >
                    {isRight ? (
                      <CheckCircle2 size={17} style={{ flexShrink: 0, marginTop: 2 }} />
                    ) : (
                      <XCircle size={17} style={{ flexShrink: 0, marginTop: 2 }} />
                    )}
                    <span>{drill.explanation}</span>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Complete & Next Module Footer */}
        <div
          style={{
            marginTop: 20,
            padding: '16px 18px',
            borderRadius: 20,
            background: allDrillsCorrect ? 'var(--mint-soft)' : 'var(--bg-cream)',
            border: `1.5px solid ${allDrillsCorrect ? '#2E8B57' : 'var(--border-soft)'}`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 12,
            flexWrap: 'wrap',
          }}
        >
          <div>
            <strong>
              {allDrillsCorrect
                ? isTr
                  ? '🎉 Harika! Tüm alıştırmaları doğru yaptın!'
                  : '🎉 Super! Alle oefeningen goed gemaakt!'
                : isTr
                ? 'Dersi tamamlamak için yukarıdaki alıştırmaları çöz.'
                : 'Maak de oefeningen hierboven om deze module af te ronden.'}
            </strong>
          </div>

          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            {allDrillsCorrect && !isCompleted && (
              <button
                className="btn-coral"
                onClick={() => onCompleteModule(activeModule.id, 30)}
              >
                <Sparkles size={15} />{' '}
                {isTr ? 'Dersi Tamamla (+30 XP)' : 'Module Voltooien (+30 XP)'}
              </button>
            )}
            {nextModule && (
              <button
                className="btn-dark"
                onClick={() => openModule(nextModule)}
              >
                {isTr ? `Sonraki: Ders ${nextModule.number}` : `Volgende: Les ${nextModule.number}`}{' '}
                <ArrowRight size={15} />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
