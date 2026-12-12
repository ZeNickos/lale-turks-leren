import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookMarked,
  CheckCircle2,
  GraduationCap,
  GripVertical,
  RotateCcw,
  Sparkles,
  Volume2,
  XCircle,
} from 'lucide-react';
import {
  GrammarDrill,
  GrammarModule,
  GrammarStage,
  TURKISH_GRAMMAR_MODULES,
} from '../data/grammarAcademyTr';
import { TURKISH_GRAMMAR_EXTRA_MODULES } from '../data/grammarAcademyTrExtra';
import { TURKISH_GRAMMAR_FINAL_MODULES } from '../data/grammarAcademyTrFinal';
import { DUTCH_GRAMMAR_MODULES } from '../data/grammarAcademyNl';
import { DUTCH_GRAMMAR_EXTRA_MODULES } from '../data/grammarAcademyNlExtra';
import { DUTCH_GRAMMAR_FINAL_MODULES } from '../data/grammarAcademyNlFinal';
import { EXTRA_DRILLS_TR } from '../data/grammarDrillsTr';
import { EXTRA_DRILLS_NL } from '../data/grammarDrillsNl';
import { APPLIED_DRILLS_NL, APPLIED_DRILLS_TR } from '../data/grammarAppliedDrills';
import { PRODUCTION_AND_BALANCE_TR } from '../data/grammarProductionTr';
import { PRODUCTION_AND_BALANCE_NL } from '../data/grammarProductionNl';
import { GRAMMAR_DEEP_DIVE } from '../data/grammarDeepDive';

const TR_MODULE_ORDER = [
  'tr-g1', 'tr-g2', 'tr-g11', 'tr-syn-0', // Blok 0: Alfabet, Klinkerharmonie, Klankregels + Meesterproef 0
  'tr-g3', 'tr-g4', 'tr-g5', 'tr-g8', 'tr-g6', 'tr-syn-a1', // Blok A1: SOV, Zijn/Vragen, Naamvallen, Bezit, -iyor + Meesterproef A1
  'tr-g7', 'tr-g9', 'tr-g12', 'tr-g13', 'tr-g14', 'tr-g16', 'tr-syn-a2', // Blok A2: -di/-ecek, Kunnen/Moeten, Geniş Zaman, Emir/İstek/Koşul, -miş, Achterzetsels + Meesterproef A2
  'tr-g15', 'tr-g17', 'tr-g10', 'tr-g18', 'tr-syn-b1', // Blok B1-B2: Çatı, Samengestelde tijden, Deelwoorden/Gerundia, Voegwoorden/Indirecte rede + Eindsynthese
];

const NL_MODULE_ORDER = [
  'nl-g1', 'nl-g2', 'nl-syn-0', // Blok 0: Alfabe, Uzun/Kısa Ünlüler + Sentez 0
  'nl-g3', 'nl-g18', 'nl-g4', 'nl-g5', 'nl-g11', 'nl-g6', 'nl-g7', 'nl-syn-a1', // Blok A1: De/Het, Meervoud, V2, Şimdiki Zaman, Zamirler, Niet/Geen, Inversie + Sentez A1
  'nl-g12', 'nl-g13', 'nl-g9', 'nl-g19', 'nl-g20', 'nl-g8', 'nl-g14', 'nl-syn-a2', // Blok A2: Sıfat -e, Edatlar, Modal/Ayrılabilen, Om...te, Dan/Als & Zich, Perfectum, Imperfectum + Sentez A2
  'nl-g15', 'nl-g10', 'nl-g21', 'nl-g16', 'nl-g17', 'nl-syn-b1', // Blok B1-B2: TMP & Tang, Yan Cümleler, İlgi Cümleleri (die/dat/waar), Er (4 sır), Passief & Zou + Final Sentez
];

function buildOrderedModules(all: GrammarModule[], order: string[]): GrammarModule[] {
  const byId = new Map(all.map((m) => [m.id, m]));
  const ordered: GrammarModule[] = [];
  let lessonCounter = 0;
  order.forEach((id) => {
    const found = byId.get(id);
    if (found) {
      if (found.isSynthesis) {
        ordered.push({ ...found, number: 0 });
      } else {
        lessonCounter += 1;
        ordered.push({ ...found, number: lessonCounter });
      }
    }
  });
  return ordered;
}

const ORDERED_TR_MODULES = buildOrderedModules(
  [...TURKISH_GRAMMAR_MODULES, ...TURKISH_GRAMMAR_EXTRA_MODULES, ...TURKISH_GRAMMAR_FINAL_MODULES],
  TR_MODULE_ORDER
);
const ORDERED_NL_MODULES = buildOrderedModules(
  [...DUTCH_GRAMMAR_MODULES, ...DUTCH_GRAMMAR_EXTRA_MODULES, ...DUTCH_GRAMMAR_FINAL_MODULES],
  NL_MODULE_ORDER
);
import { LearningDirection, UserProgress } from '../types';
import { evaluateTurkishResponse, speakText, stopSpeaking } from '../utils/speech';
import { getDaysUntilDate, getTodayKey } from '../utils/storage';
import { getTargetLangCode } from '../utils/i18n';
import { LaleMascot } from './LaleMascot';
import { WordBreakdownBar } from './WordBreakdownPopover';

function getModuleXp(mod: GrammarModule): number {
  if (!mod.isSynthesis) return 30;
  return mod.stage === 'B1-B2' ? 100 : 60;
}

interface GrammarAcademyViewProps {
  direction: LearningDirection;
  progress: UserProgress;
  onCompleteModule: (moduleId: string, xp: number) => void;
  onListenAudio: () => void;
}

interface QueuedDrill {
  drill: GrammarDrill;
  isRetry: boolean;
}

function fisherYatesShuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export const GrammarAcademyView: React.FC<GrammarAcademyViewProps> = ({
  direction,
  progress,
  onCompleteModule,
  onListenAudio,
}) => {
  const isTr = direction === 'tr-nl';
  const targetLang = getTargetLangCode(direction);
  const modules = isTr ? ORDERED_NL_MODULES : ORDERED_TR_MODULES;
  const completedIds = progress.completedGrammarIds || [];

  const [stageFilter, setStageFilter] = useState<'ALL' | GrammarStage>('ALL');
  const [activeModule, setActiveModule] = useState<GrammarModule | null>(null);
  const [lessonTab, setLessonTab] = useState<'theory' | 'practice'>('theory');
  const [drillQueue, setDrillQueue] = useState<QueuedDrill[]>([]);
  const [drillIdx, setDrillIdx] = useState(0);
  const [shuffledOptions, setShuffledOptions] = useState<{ text: string; isCorrect: boolean }[]>([]);
  const [shuffledTokens, setShuffledTokens] = useState<{ word: string; origIdx: number }[]>([]);
  const [pickedOpt, setPickedOpt] = useState<number | null>(null);
  const [orderIndices, setOrderIndices] = useState<number[]>([]);
  const [dragFromPos, setDragFromPos] = useState<number | null>(null);
  const [fillValue, setFillValue] = useState('');
  const [showHint, setShowHint] = useState(false);
  const [drillOutcome, setDrillOutcome] = useState<'idle' | 'correct' | 'wrong'>('idle');
  const [correctCount, setCorrectCount] = useState(0);
  const [finishedDrills, setFinishedDrills] = useState(false);

  const helperKeys = isTr
    ? ['ij', 'ui', 'eu', 'oe', 'ë', 'é', 'ï']
    : ['ç', 'ğ', 'ı', 'İ', 'ö', 'ş', 'ü'];

  const getAllDrillsFor = (mod: GrammarModule): GrammarDrill[] => {
    const applied = isTr
      ? APPLIED_DRILLS_NL[mod.id] || []
      : APPLIED_DRILLS_TR[mod.id] || [];
    const extra = isTr
      ? EXTRA_DRILLS_NL[mod.id] || []
      : EXTRA_DRILLS_TR[mod.id] || [];
    const prod = isTr
      ? PRODUCTION_AND_BALANCE_NL[mod.id] || []
      : PRODUCTION_AND_BALANCE_TR[mod.id] || [];
    const combined = [...mod.drills, ...applied, ...extra, ...prod];
    // Ramp difficulty smoothly: recognition ('choice') → construction ('order'/'fill') → free production ('produce')!
    const rank = (d: GrammarDrill) => {
      if (!d.kind || d.kind === 'choice') return 0;
      if (d.kind === 'order') return 1;
      if (d.kind === 'fill') return 2;
      return 3; // 'produce' always at the end (Output Hypothesis!)
    };
    return [...combined].sort((a, b) => rank(a) - rank(b));
  };

  const resetCurrentQuestionState = () => {
    setPickedOpt(null);
    setOrderIndices([]);
    setDragFromPos(null);
    setFillValue('');
    setShowHint(false);
    setDrillOutcome('idle');
  };

  const initQueueFor = (mod: GrammarModule) => {
    const all = getAllDrillsFor(mod).map((drill) => ({ drill, isRetry: false }));
    setDrillQueue(all);
    setDrillIdx(0);
    resetCurrentQuestionState();
    setCorrectCount(0);
    setFinishedDrills(false);
  };

  const openModule = (mod: GrammarModule) => {
    stopSpeaking();
    setActiveModule(mod);
    // Synthesis / Meesterproef starts directly in practice mode!
    setLessonTab(mod.isSynthesis ? 'practice' : 'theory');
    initQueueFor(mod);
  };

  const resetDrills = () => {
    if (!activeModule) return;
    initQueueFor(activeModule);
  };

  const currentQueued = drillQueue[drillIdx];
  const currentDrill = currentQueued?.drill;
  const currentKind = currentDrill?.kind || 'choice';

  // Truly random Fisher-Yates shuffle every time a new question loads!
  useEffect(() => {
    if (!currentDrill) return;
    if (currentDrill.options) {
      const indexed = currentDrill.options.map((text, origIdx) => ({
        text,
        isCorrect: origIdx === (currentDrill.correctIndex ?? 0),
      }));
      setShuffledOptions(fisherYatesShuffle(indexed));
    } else {
      setShuffledOptions([]);
    }

    if (currentDrill.tokens) {
      const indexed = currentDrill.tokens.map((word, origIdx) => ({ word, origIdx }));
      let shuffled = fisherYatesShuffle(indexed);
      // Avoid accidentally dealing already-solved order when there are >= 3 tokens
      if (
        shuffled.length >= 3 &&
        shuffled.every((t, i) => t.origIdx === i)
      ) {
        shuffled = [...shuffled.slice(1), shuffled[0]];
      }
      setShuffledTokens(shuffled);
    } else {
      setShuffledTokens([]);
    }
  }, [drillIdx, drillQueue]);

  const queueMistakeForRetry = () => {
    if (!currentDrill) return;
    setDrillQueue((prev) => [...prev, { drill: currentDrill, isRetry: true }]);
  };

  const handleDropReorder = (toPos: number) => {
    if (dragFromPos === null || dragFromPos === toPos || drillOutcome !== 'idle') return;
    setOrderIndices((prev) => {
      const copy = [...prev];
      const [moved] = copy.splice(dragFromPos, 1);
      copy.splice(toPos, 0, moved);
      return copy;
    });
    setDragFromPos(null);
  };

  const handleCheckOrder = () => {
    if (!currentDrill?.tokens || drillOutcome !== 'idle') return;
    const built = orderIndices.map((i) => shuffledTokens[i].word).join(' ');
    const target = currentDrill.tokens.join(' ');
    const evalRes = evaluateTurkishResponse(built, [target]);
    if (evalRes.passed) {
      setDrillOutcome('correct');
      setCorrectCount((c) => c + 1);
      if (currentDrill.audioText) {
        speakText(currentDrill.audioText, targetLang);
        onListenAudio();
      }
    } else {
      setDrillOutcome('wrong');
      queueMistakeForRetry();
    }
  };

  const handleCheckFill = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentDrill?.acceptedAnswers || !fillValue.trim() || drillOutcome !== 'idle') return;
    const evalRes = evaluateTurkishResponse(fillValue, currentDrill.acceptedAnswers);
    if (evalRes.passed) {
      setDrillOutcome('correct');
      setCorrectCount((c) => c + 1);
      if (currentDrill.audioText) {
        speakText(currentDrill.audioText, targetLang);
        onListenAudio();
      }
    } else {
      setDrillOutcome('wrong');
      queueMistakeForRetry();
    }
  };

  const completedCount = modules.filter((m) => completedIds.includes(m.id)).length;
  const progressPct = Math.round((completedCount / modules.length) * 100);
  const todayKey = getTodayKey();
  const grammarSrs = progress.grammarSrs || {};

  const isSynthesisDue = (mod: GrammarModule): boolean => {
    if (!mod.isSynthesis || !completedIds.includes(mod.id)) return false;
    const entry = grammarSrs[mod.id];
    if (!entry) return false;
    return entry.nextReviewDate <= todayKey;
  };

  const dueSynthesisModules = modules.filter(isSynthesisDue);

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
          {/* Due 7/30-day Synthesis Spaced Repetition Banner */}
          {dueSynthesisModules.length > 0 && (
            <div
              style={{
                marginTop: 14,
                padding: '12px 14px',
                borderRadius: 18,
                background: 'var(--yellow-soft)',
                border: '1.5px solid #7A5400',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 10,
                flexWrap: 'wrap',
              }}
            >
              <div style={{ fontSize: 13.5, color: '#7A5400', fontWeight: 700 }}>
                ⏰{' '}
                {isTr
                  ? `${dueSynthesisModules.length} Sentez Sınavı unutma eğrisine karşı tekrar bekliyor!`
                  : `${dueSynthesisModules.length} Meesterproef staat klaar voor je 7/30-dagen herhaling tegen de vergeetcurve!`}
              </div>
              <button
                className="btn-dark"
                style={{ padding: '7px 13px', fontSize: 12.5 }}
                onClick={() => openModule(dueSynthesisModules[0])}
              >
                {isTr ? 'Hemen tekrar et' : 'Nu herhalen'} <ArrowRight size={14} />
              </button>
            </div>
          )}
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
                  : '0: Klank & Fundament'
                : st === 'A1'
                ? isTr
                  ? 'A1: Temel & Soru'
                  : 'A1: De Basis'
                : st === 'A2'
                ? isTr
                  ? 'A2: Zamanlar & Edatlar'
                  : 'A2: Tijden & Relaties'
                : isTr
                ? 'B1–B2: Uzmanlık'
                : 'B1–B2: Verdieping'}
            </button>
          ))}
        </div>

        {/* Module Cards Grid */}
        <div className="video-grid">
          {visible.map((mod) => {
            const isDone = completedIds.includes(mod.id);
            const isDue = isSynthesisDue(mod);
            const srsEntry = grammarSrs[mod.id];
            const daysLeft = srsEntry ? getDaysUntilDate(srsEntry.nextReviewDate) : null;
            const modXp = getModuleXp(mod);
            return (
              <button
                key={mod.id}
                onClick={() => openModule(mod)}
                style={{
                  background: isDue
                    ? 'var(--coral-soft)'
                    : isDone
                    ? 'var(--mint-soft)'
                    : mod.isSynthesis
                    ? 'var(--yellow-soft)'
                    : 'var(--bg-card)',
                  border: `1.5px solid ${
                    isDue
                      ? '#D9534F'
                      : isDone
                      ? '#2E8B57'
                      : mod.isSynthesis
                      ? '#7A5400'
                      : 'var(--border-ink)'
                  }`,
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
                        background: mod.isSynthesis ? '#1E1E1E' : mod.color,
                        color: mod.isSynthesis ? '#FFFFFF' : mod.accentText,
                        padding: '3px 9px',
                        borderRadius: 999,
                        fontWeight: 700,
                      }}
                    >
                      {mod.isSynthesis
                        ? isTr
                          ? `🏆 SENTEZ • ${mod.stage}`
                          : `🏆 MEESTERPROEF • ${mod.stage}`
                        : `${isTr ? `DERS ${mod.number}` : `LES ${mod.number}`} • ${mod.stage}`}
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
                    gap: 8,
                    flexWrap: 'wrap',
                  }}
                >
                  <span className="mono-label">
                    {getAllDrillsFor(mod).length} {isTr ? 'ALIŞTIRMA' : 'OEFENINGEN'} • +{modXp} XP
                  </span>
                  {isDue ? (
                    <span
                      className="mono-label"
                      style={{
                        background: '#D9534F',
                        color: '#FFFFFF',
                        padding: '3px 8px',
                        borderRadius: 999,
                        fontWeight: 700,
                      }}
                    >
                      ⏰{' '}
                      {isTr
                        ? `${srsEntry?.reviewCount === 1 ? '7' : '30'} günlük tekrar!`
                        : `${srsEntry?.reviewCount === 1 ? '7' : '30'}-dagen herhaling!`}
                    </span>
                  ) : mod.isSynthesis && isDone && daysLeft !== null && daysLeft > 0 ? (
                    <span className="mono-label" style={{ color: '#1F5E34', fontWeight: 700 }}>
                      🗓️ {isTr ? `${daysLeft} gün sonra tekrar` : `Herhaling over ${daysLeft}d`}
                    </span>
                  ) : (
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
  // ACTIVE GRAMMAR MODULE LESSON VIEW
  // ============================================
  const isCompleted = completedIds.includes(activeModule.id);
  const modIdx = modules.findIndex((m) => m.id === activeModule.id);
  const nextModule = modIdx >= 0 && modIdx + 1 < modules.length ? modules[modIdx + 1] : null;
  const totalInQueue = drillQueue.length;
  const passedModule = finishedDrills;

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

      {/* Switch cleanly between Uitleg (Theory) and Oefenen (8-9 Interactive Drills) */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          gap: 6,
          background: 'rgba(31, 30, 28, 0.06)',
          padding: 5,
          borderRadius: 16,
          marginBottom: 16,
        }}
      >
        <button
          className={`mode-tab ${lessonTab === 'theory' ? 'active' : ''}`}
          style={{ flexDirection: 'row', justifyContent: 'center', padding: '10px' }}
          onClick={() => setLessonTab('theory')}
        >
          📖 {isTr ? 'Konu Anlatımı' : 'Uitleg & Voorbeelden'}
        </button>
        <button
          className={`mode-tab ${lessonTab === 'practice' ? 'active' : ''}`}
          style={{ flexDirection: 'row', justifyContent: 'center', padding: '10px' }}
          onClick={() => setLessonTab('practice')}
        >
          🎯 {isTr ? `Alıştırmalar (${totalInQueue})` : `Oefenen (${totalInQueue})`}
        </button>
      </div>

      {/* THEORY TAB */}
      {lessonTab === 'theory' && (
        <div>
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

      {/* Deep-Dive Background Explanation ("Waarom werkt dit zo?") */}
      {GRAMMAR_DEEP_DIVE[activeModule.id] && (
        <div
          className="companion-card"
          style={{
            marginBottom: 16,
            background: '#FFFDF7',
            borderColor: '#E5D5B5',
          }}
        >
          <span className="mono-label" style={{ color: '#7A5400', fontWeight: 700 }}>
            📖 {isTr ? 'DİLİN MANTIĞI • NEDEN BÖYLE?' : 'ACHTERGROND • WAAROM WERKT DIT ZO?'}
          </span>
          <p
            style={{
              fontSize: 14,
              lineHeight: 1.6,
              color: '#1F2937',
              marginTop: 10,
            }}
          >
            {GRAMMAR_DEEP_DIVE[activeModule.id].why}
          </p>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
              gap: 10,
              marginTop: 12,
            }}
          >
            <div
              style={{
                background: 'var(--blue-soft)',
                borderRadius: 16,
                padding: '12px 14px',
                border: '1px solid rgba(26, 75, 122, 0.14)',
              }}
            >
              <div
                className="mono-label"
                style={{ fontSize: 10.5, color: '#1A4B7A', fontWeight: 700 }}
              >
                🇳🇱 ⇄ 🇹🇷 {isTr ? 'TÜRKÇE VE HOLLANDACA FARKI' : 'NEDERLANDS VS. TURKS'}
              </div>
              <p style={{ fontSize: 13, lineHeight: 1.5, color: '#1F2937', marginTop: 5 }}>
                {GRAMMAR_DEEP_DIVE[activeModule.id].nlVsTr}
              </p>
            </div>

            <div
              style={{
                background: 'var(--coral-soft)',
                borderRadius: 16,
                padding: '12px 14px',
                border: '1px solid rgba(138, 43, 24, 0.14)',
              }}
            >
              <div
                className="mono-label"
                style={{ fontSize: 10.5, color: '#8A2B18', fontWeight: 700 }}
              >
                ⚠️ {isTr ? 'EN SIK YAPILAN HATA' : 'PAS OP VOOR DEZE VALKUIL'}
              </div>
              <p style={{ fontSize: 13, lineHeight: 1.5, color: '#1F2937', marginTop: 5 }}>
                {GRAMMAR_DEEP_DIVE[activeModule.id].commonTrap}
              </p>
            </div>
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
                <WordBreakdownBar
                  sentence={ex.target}
                  direction={direction}
                  onListenAudio={onListenAudio}
                />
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

          <button
            className="btn-coral"
            style={{ width: '100%', padding: '14px' }}
            onClick={() => setLessonTab('practice')}
          >
            🎯{' '}
            {isTr
              ? `${totalInQueue} Alıştırmayla Hemen Pratik Yap!`
              : `Oefen direct met ${totalInQueue} vragen!`}{' '}
            <ArrowRight size={16} />
          </button>
        </div>
      )}

      {/* INTERACTIVE STEP-BY-STEP DRILL DECK */}
      {lessonTab === 'practice' && (
        <div className="companion-card">
          {finishedDrills ? (
            <div style={{ textAlign: 'center', padding: '14px 8px' }}>
              <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 10 }}>
                <LaleMascot mood={passedModule ? 'celebrating' : 'encouraging'} size={86} />
              </div>
              <span className="mono-label">
                {isTr ? 'TAMAMLANDI' : 'VOLTOOID'} • {correctCount} {isTr ? 'DOĞRU' : 'GOED'}
              </span>
              <h2 className="serif-title" style={{ fontSize: 28, marginTop: 4 }}>
                {isTr
                  ? 'Harika! Tüm soruları doğru tamamladın! 🎉'
                  : 'Top gedaan! Je hebt elke vraag onder de knie! 🎉'}
              </h2>
              <p style={{ fontSize: 14, color: 'var(--ink-muted)', marginTop: 6 }}>
                {isTr
                  ? 'Hata yaptığın sorular dahil hepsini başarıyla çözdün!'
                  : 'Inclusief eventuele herhaalde foutjes heb je nu alles goed beantwoord!'}
              </p>

              <div
                style={{
                  display: 'flex',
                  justifyContent: 'center',
                  gap: 10,
                  marginTop: 18,
                  flexWrap: 'wrap',
                }}
              >
                <button className="btn-soft" onClick={resetDrills}>
                  <RotateCcw size={15} /> {isTr ? 'Tekrar çalış' : 'Opnieuw oefenen'}
                </button>
                {passedModule && (!isCompleted || isSynthesisDue(activeModule)) && (
                  <button
                    className="btn-coral"
                    onClick={() =>
                      onCompleteModule(activeModule.id, getModuleXp(activeModule))
                    }
                  >
                    <Sparkles size={15} />{' '}
                    {activeModule.isSynthesis
                      ? isTr
                        ? `Sentez Sınavını Tamamla (+${getModuleXp(activeModule)} XP)`
                        : `Meesterproef Voltooien (+${getModuleXp(activeModule)} XP)`
                      : isTr
                      ? `Dersi Tamamla (+${getModuleXp(activeModule)} XP)`
                      : `Module Voltooien (+${getModuleXp(activeModule)} XP)`}
                  </button>
                )}
                {nextModule && (
                  <button className="btn-dark" onClick={() => openModule(nextModule)}>
                    {nextModule.isSynthesis
                      ? isTr
                        ? `Sonraki: 🏆 Sentez (${nextModule.stage})`
                        : `Volgende: 🏆 Meesterproef (${nextModule.stage})`
                      : isTr
                      ? `Sonraki: Ders ${nextModule.number}`
                      : `Volgende: Les ${nextModule.number}`}{' '}
                    <ArrowRight size={15} />
                  </button>
                )}
              </div>
            </div>
          ) : (
            currentDrill && (
              <div>
                {/* Progress bar */}
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    marginBottom: 8,
                  }}
                >
                  <span className="mono-label">
                    {isTr
                      ? `SORU ${drillIdx + 1} / ${totalInQueue}`
                      : `VRAAG ${drillIdx + 1} VAN ${totalInQueue}`}
                  </span>
                  <span className="mono-label" style={{ color: '#1F5E34', fontWeight: 700 }}>
                    ✓ {correctCount} {isTr ? 'DOĞRU' : 'GOED'}
                  </span>
                </div>
                <div className="quest-bar-wrap" style={{ height: 8, marginBottom: 16 }}>
                  <div
                    className="quest-bar-fill"
                    style={{
                      width: `${Math.round(((drillIdx + 1) / Math.max(1, totalInQueue)) * 100)}%`,
                      background: '#49308A',
                    }}
                  />
                </div>

                {/* Exercise Kind Badge + Retry Badge */}
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 8 }}>
                  {currentQueued?.isRetry && (
                    <span
                      className="mono-label"
                      style={{
                        background: 'var(--coral-soft)',
                        color: '#8A2B18',
                        padding: '3px 9px',
                        borderRadius: 999,
                        fontWeight: 700,
                      }}
                    >
                      🔁 {isTr ? 'TEKRAR DENEME' : 'HERHALING VAN EEN FOUTJE'}
                    </span>
                  )}
                  <span
                    className="mono-label"
                    style={{
                      background:
                        currentKind === 'produce'
                          ? 'var(--coral-soft)'
                          : currentKind === 'order'
                          ? 'var(--yellow-soft)'
                          : currentKind === 'fill'
                          ? 'var(--blue-soft)'
                          : 'var(--lavender-soft)',
                      color: 'var(--ink)',
                      padding: '3px 9px',
                      borderRadius: 999,
                      fontWeight: 700,
                    }}
                  >
                    {currentKind === 'produce'
                      ? isTr
                        ? '🚀 SERBEST ÜRETİM • TAM CÜMLE KUR'
                        : '🚀 VRIJE PRODUCTIE • BOUW ZELF DE ZIN'
                      : currentKind === 'order'
                      ? isTr
                        ? '🧩 SÜRÜKLE VEYA DOKUN • CÜMLE KUR'
                        : '🧩 SLEEP OF TIK • ZIN BOUWEN'
                      : currentKind === 'fill'
                      ? isTr
                        ? '✍️ KENDİN UYGULA • BOŞLUĞU DOLDUR'
                        : '✍️ ZELF TOEPASSEN • INVULLEN'
                      : isTr
                      ? '🎯 DOĞRU SEÇENEĞİ SEÇ'
                      : '🎯 KIES HET JUISTE ANTWOORD'}
                  </span>
                </div>

                {/* Question prompt */}
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'flex-start',
                    gap: 10,
                  }}
                >
                  <h2 className="serif-title" style={{ fontSize: 21, lineHeight: 1.3 }}>
                    {currentDrill.prompt}
                  </h2>
                  {/* Audio button hidden during free production until answered so user really constructs it! */}
                  {currentDrill.audioText && (currentKind !== 'produce' || drillOutcome !== 'idle') && (
                    <button
                      type="button"
                      className="btn-soft"
                      style={{ padding: '7px 11px', flexShrink: 0 }}
                      onClick={() => {
                        speakText(currentDrill.audioText!, targetLang);
                        onListenAudio();
                      }}
                    >
                      <Volume2 size={15} />
                    </button>
                  )}
                </div>

                {/* KIND 1: DRAG & DROP / TAP WORD ORDER BUILDER */}
                {currentKind === 'order' && (
                  <div>
                    <div
                      onDragOver={(e) => e.preventDefault()}
                      style={{
                        minHeight: 68,
                        background: '#FFFFFF',
                        border: '2px dashed var(--border-ink)',
                        borderRadius: 20,
                        padding: '12px 14px',
                        marginTop: 14,
                        display: 'flex',
                        flexWrap: 'wrap',
                        gap: 8,
                        alignItems: 'center',
                      }}
                    >
                      {orderIndices.length === 0 ? (
                        <span style={{ fontSize: 13.5, color: 'var(--ink-soft)' }}>
                          {isTr
                            ? 'Aşağıdaki kelimelere dokun veya sürükleyerek sıraya koy...'
                            : 'Tik op de woordblokken hieronder (en sleep ze om te herschikken)...'}
                        </span>
                      ) : (
                        orderIndices.map((sIdx, pos) => (
                          <button
                            key={`${sIdx}-${pos}`}
                            type="button"
                            draggable={drillOutcome === 'idle'}
                            onDragStart={() => setDragFromPos(pos)}
                            onDragOver={(e) => e.preventDefault()}
                            onDrop={() => handleDropReorder(pos)}
                            disabled={drillOutcome !== 'idle'}
                            onClick={() =>
                              setOrderIndices((prev) => prev.filter((_, i) => i !== pos))
                            }
                            style={{
                              background: 'var(--yellow)',
                              border: '1.5px solid var(--ink)',
                              borderRadius: 14,
                              padding: '9px 13px',
                              fontSize: 15,
                              fontWeight: 700,
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: 5,
                              cursor: drillOutcome === 'idle' ? 'grab' : 'default',
                            }}
                          >
                            <GripVertical size={13} opacity={0.55} />
                            {shuffledTokens[sIdx]?.word}
                          </button>
                        ))
                      )}
                    </div>

                    {/* Word bank */}
                    <div
                      style={{
                        display: 'flex',
                        flexWrap: 'wrap',
                        gap: 8,
                        marginTop: 14,
                        justifyContent: 'center',
                      }}
                    >
                      {shuffledTokens.map((tok, sIdx) => {
                        const used = orderIndices.includes(sIdx);
                        return (
                          <button
                            key={`${tok.word}-${sIdx}`}
                            type="button"
                            disabled={used || drillOutcome !== 'idle'}
                            onClick={() => setOrderIndices((prev) => [...prev, sIdx])}
                            style={{
                              background: used ? 'rgba(31,30,28,0.06)' : '#FFFFFF',
                              color: used ? 'transparent' : 'var(--ink)',
                              border: `1.5px solid ${used ? 'transparent' : 'var(--border-ink)'}`,
                              borderRadius: 14,
                              padding: '9px 15px',
                              fontSize: 15,
                              fontWeight: 700,
                              cursor: used ? 'default' : 'pointer',
                            }}
                          >
                            {tok.word}
                          </button>
                        );
                      })}
                    </div>

                    {drillOutcome === 'idle' && (
                      <div style={{ display: 'flex', gap: 8, justifyContent: 'center', marginTop: 16 }}>
                        <button
                          type="button"
                          className="btn-soft"
                          onClick={() => setOrderIndices([])}
                        >
                          <RotateCcw size={14} /> {isTr ? 'Temizle' : 'Wis'}
                        </button>
                        <button
                          type="button"
                          className="btn-coral"
                          disabled={orderIndices.length !== shuffledTokens.length}
                          onClick={handleCheckOrder}
                        >
                          {isTr ? 'Cevabı kontrol et' : 'Controleer volgorde'}
                        </button>
                      </div>
                    )}
                  </div>
                )}

                {/* KIND 2: ACTIVE FILL-IN-THE-BLANK TYPING */}
                {currentKind === 'fill' && (
                  <form onSubmit={handleCheckFill} style={{ marginTop: 16 }}>
                    <div
                      style={{
                        background: '#FFFFFF',
                        border: '1.5px solid var(--border-soft)',
                        borderRadius: 20,
                        padding: '16px 16px',
                        display: 'flex',
                        flexWrap: 'wrap',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: 8,
                        fontSize: 18,
                        fontWeight: 700,
                      }}
                    >
                      {currentDrill.sentenceBefore && <span>{currentDrill.sentenceBefore}</span>}
                      <input
                        type="text"
                        className="search-input"
                        style={{
                          width: 170,
                          padding: '8px 12px',
                          textAlign: 'center',
                          fontSize: 16,
                          fontWeight: 700,
                        }}
                        placeholder="..."
                        value={fillValue}
                        onChange={(e) => setFillValue(e.target.value)}
                        disabled={drillOutcome !== 'idle'}
                        autoFocus
                      />
                      {currentDrill.sentenceAfter && <span>{currentDrill.sentenceAfter}</span>}
                    </div>

                    <div className="tr-keyboard">
                      {helperKeys.map((ch) => (
                        <button
                          key={ch}
                          type="button"
                          className="tr-key"
                          disabled={drillOutcome !== 'idle'}
                          onClick={() => setFillValue((v) => v + ch)}
                        >
                          {ch}
                        </button>
                      ))}
                    </div>

                    {drillOutcome === 'idle' && (
                      <button
                        type="submit"
                        className="btn-coral"
                        style={{ width: '100%', marginTop: 14 }}
                        disabled={!fillValue.trim()}
                      >
                        {isTr ? 'Cevabı kontrol et' : 'Controleer antwoord'}
                      </button>
                    )}
                  </form>
                )}

                {/* KIND 2B: OPEN ACTIVE PRODUCTION (OUTPUT HYPOTHESIS) */}
                {currentKind === 'produce' && (
                  <form onSubmit={handleCheckFill} style={{ marginTop: 14 }}>
                    {currentDrill.sourcePrompt && (
                      <div
                        style={{
                          background: 'var(--cream-deep)',
                          border: '1.5px solid var(--border-ink)',
                          borderRadius: 18,
                          padding: '14px 16px',
                          marginBottom: 12,
                          fontSize: 16.5,
                          fontWeight: 700,
                        }}
                      >
                        <span className="mono-label" style={{ display: 'block', marginBottom: 4 }}>
                          {isTr ? '🇹🇷 HOLLANDACAYA ÇEVİR:' : '🇳🇱 BOUW IN HET TURKS:'}
                        </span>
                        “{currentDrill.sourcePrompt}”
                      </div>
                    )}

                    <input
                      type="text"
                      className="search-input"
                      style={{
                        width: '100%',
                        padding: '12px 14px',
                        fontSize: 16,
                        fontWeight: 600,
                      }}
                      placeholder={
                        isTr
                          ? 'Tam Hollandaca cümleyi buraya yaz...'
                          : 'Typ hier de volledige Turkse zin...'
                      }
                      value={fillValue}
                      onChange={(e) => setFillValue(e.target.value)}
                      disabled={drillOutcome !== 'idle'}
                      autoFocus
                    />

                    <div className="tr-keyboard">
                      {helperKeys.map((ch) => (
                        <button
                          key={ch}
                          type="button"
                          className="tr-key"
                          disabled={drillOutcome !== 'idle'}
                          onClick={() => setFillValue((v) => v + ch)}
                        >
                          {ch}
                        </button>
                      ))}
                    </div>

                    {currentDrill.hint && drillOutcome === 'idle' && (
                      <div style={{ marginTop: 10 }}>
                        {showHint ? (
                          <div
                            style={{
                              fontSize: 13,
                              background: 'var(--yellow-soft)',
                              padding: '7px 12px',
                              borderRadius: 12,
                              color: '#7A5400',
                              fontWeight: 600,
                            }}
                          >
                            💡 {currentDrill.hint}
                          </div>
                        ) : (
                          <button
                            type="button"
                            className="btn-soft"
                            style={{ padding: '5px 11px', fontSize: 12 }}
                            onClick={() => setShowHint(true)}
                          >
                            💡 {isTr ? 'Küçük ipucu göster' : 'Toon kleine hint'}
                          </button>
                        )}
                      </div>
                    )}

                    {drillOutcome === 'idle' && (
                      <button
                        type="submit"
                        className="btn-coral"
                        style={{ width: '100%', marginTop: 12 }}
                        disabled={!fillValue.trim()}
                      >
                        {isTr ? 'Cümlemi kontrol et' : 'Controleer mijn zin'}
                      </button>
                    )}
                  </form>
                )}

                {/* KIND 3: SHUFFLED MULTIPLE CHOICE */}
                {currentKind === 'choice' && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 9, marginTop: 16 }}>
                    {shuffledOptions.map((opt, oIdx) => {
                      const answered = drillOutcome !== 'idle';
                      let bg = '#FFFFFF';
                      let border = 'var(--border-ink)';
                      if (answered) {
                        if (opt.isCorrect) {
                          bg = 'var(--mint-soft)';
                          border = '#2E8B57';
                        } else if (oIdx === pickedOpt) {
                          bg = 'var(--coral-soft)';
                          border = '#D9534F';
                        }
                      }
                      return (
                        <button
                          key={oIdx}
                          type="button"
                          disabled={answered}
                          onClick={() => {
                            setPickedOpt(oIdx);
                            if (opt.isCorrect) {
                              setDrillOutcome('correct');
                              setCorrectCount((c) => c + 1);
                              if (currentDrill.audioText) {
                                speakText(currentDrill.audioText, targetLang);
                                onListenAudio();
                              }
                            } else {
                              setDrillOutcome('wrong');
                              queueMistakeForRetry();
                            }
                          }}
                          style={{
                            background: bg,
                            border: `1.5px solid ${border}`,
                            borderRadius: 16,
                            padding: '13px 16px',
                            textAlign: 'left',
                            fontSize: 15,
                            fontWeight: 600,
                          }}
                        >
                          {opt.text}
                        </button>
                      );
                    })}
                  </div>
                )}

                {/* Instant Explanation & Next Button */}
                {drillOutcome !== 'idle' && (
                  <div
                    style={{
                      marginTop: 16,
                      padding: '14px 16px',
                      borderRadius: 18,
                      background:
                        drillOutcome === 'correct' ? 'var(--mint-soft)' : 'var(--coral-soft)',
                      border: `1.5px solid ${
                        drillOutcome === 'correct' ? '#2E8B57' : '#D9534F'
                      }`,
                    }}
                  >
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'flex-start',
                        gap: 8,
                        fontSize: 13.5,
                        color: drillOutcome === 'correct' ? '#1F5E34' : '#8A2B18',
                      }}
                    >
                      {drillOutcome === 'correct' ? (
                        <CheckCircle2 size={18} style={{ flexShrink: 0, marginTop: 2 }} />
                      ) : (
                        <XCircle size={18} style={{ flexShrink: 0, marginTop: 2 }} />
                      )}
                      <div>
                        {drillOutcome === 'wrong' && currentKind === 'order' && currentDrill.tokens && (
                          <strong style={{ display: 'block', marginBottom: 3 }}>
                            {isTr ? 'Doğru sıra:' : 'Juiste volgorde:'} {currentDrill.tokens.join(' ')}
                          </strong>
                        )}
                        {drillOutcome === 'wrong' &&
                          (currentKind === 'fill' || currentKind === 'produce') &&
                          currentDrill.acceptedAnswers && (
                            <strong style={{ display: 'block', marginBottom: 3 }}>
                              {isTr ? 'Örnek doğru cevap:' : 'Voorbeeld goed antwoord:'}{' '}
                              {currentDrill.audioText || currentDrill.acceptedAnswers[0]}
                            </strong>
                          )}
                        <span>{currentDrill.explanation}</span>
                        {drillOutcome === 'wrong' && (
                          <div style={{ fontWeight: 700, marginTop: 4 }}>
                            🔁{' '}
                            {isTr
                              ? 'Bu soru sonda tekrar karşına çıkacak!'
                              : 'Geen zorgen — deze vraag komt aan het einde nog een keer terug!'}
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Interactive word-by-word grammar breakdown for this question's target sentence */}
                    {(() => {
                      const breakdownSentence =
                        currentDrill.audioText ||
                        (currentDrill.tokens ? currentDrill.tokens.join(' ') : '') ||
                        (currentDrill.acceptedAnswers ? currentDrill.acceptedAnswers[0] : '') ||
                        (currentDrill.options && currentDrill.correctIndex !== undefined
                          ? currentDrill.options[currentDrill.correctIndex]
                          : '');
                      return breakdownSentence ? (
                        <WordBreakdownBar
                          key={`${activeModule.id}-${drillIdx}`}
                          sentence={breakdownSentence}
                          direction={direction}
                          onListenAudio={onListenAudio}
                        />
                      ) : null;
                    })()}

                    <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 12 }}>
                      <button
                        className="btn-dark"
                        onClick={() => {
                          if (drillIdx + 1 < drillQueue.length) {
                            setDrillIdx((i) => i + 1);
                            resetCurrentQuestionState();
                          } else {
                            setFinishedDrills(true);
                          }
                        }}
                      >
                        {drillIdx + 1 < drillQueue.length
                          ? isTr
                            ? 'Sonraki soru'
                            : 'Volgende vraag'
                          : isTr
                          ? 'Sonucu gör'
                          : 'Bekijk resultaat'}{' '}
                        <ArrowRight size={15} />
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )
          )}
        </div>
      )}
    </div>
  );
};
