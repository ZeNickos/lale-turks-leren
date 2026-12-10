import React, { useRef, useState } from 'react';
import {
  Award,
  Download,
  Flame,
  Mic,
  ShieldCheck,
  Sparkles,
  Star,
  Trophy,
  Upload,
} from 'lucide-react';
import { CATEGORIES, getVocabForDirection } from '../data/curriculum';
import { LearningDirection, PartnerNote, UserProgress } from '../types';
import { getLevelInfo } from '../utils/storage';
import { getCategoryDisplay, getUiText } from '../utils/i18n';
import { LaleMascot } from './LaleMascot';
import { PartnerSyncCard } from './PartnerSyncCard';

interface ProgressViewProps {
  direction: LearningDirection;
  progress: UserProgress;
  coupleCode: string;
  syncStatus: 'idle' | 'connecting' | 'synced' | 'error';
  partnerProgress: UserProgress | null;
  latestNote: PartnerNote | null;
  onConnectCode: (code: string) => void;
  onDisconnectCode: () => void;
  onSendPartnerNote: (targetText: string, nativeText: string) => void;
  onRestoreProgress?: (restored: UserProgress) => void;
}

export const ProgressView: React.FC<ProgressViewProps> = ({
  direction,
  progress,
  coupleCode,
  syncStatus,
  partnerProgress,
  latestNote,
  onConnectCode,
  onDisconnectCode,
  onSendPartnerNote,
  onRestoreProgress,
}) => {
  const ui = getUiText(direction);
  const vocabList = getVocabForDirection(direction);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [backupStatus, setBackupStatus] = useState<string | null>(null);

  const handleDownloadBackup = () => {
    const blob = new Blob([JSON.stringify(progress, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    const prefix = direction === 'tr-nl' ? 'dodo-hollandaca' : 'dodo-turks';
    a.download = `${prefix}-voortgang-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setBackupStatus(ui.progress.backupSaved);
  };

  const handleImportBackup = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result)) as UserProgress;
        if (parsed && Array.isArray(parsed.learnedWordIds)) {
          onRestoreProgress?.(parsed);
          setBackupStatus(ui.progress.backupRestored);
        } else {
          setBackupStatus(ui.progress.backupInvalid);
        }
      } catch {
        setBackupStatus(ui.progress.backupInvalid);
      }
    };
    reader.readAsText(file);
  };

  const levelInfo = getLevelInfo(progress.xp, direction);
  const totalWords = vocabList.length;
  const learnedCount = progress.learnedWordIds.length;
  const overallScore = Number(((learnedCount / totalWords) * 10).toFixed(1));

  const ringSegments = [
    { label: 'A1 Basis', cats: ['meest-gebruikt', 'cijfers-tijd', 'kleuren-vormen'], color: '#FFD466', soft: '#FFF3CC' },
    { label: 'A1 Mens & Natuur', cats: ['familie', 'dieren'], color: '#A8DFB5', soft: '#E3F6E8' },
    { label: 'A2 Leven', cats: ['eten-drinken', 'dagelijks', 'kleding', 'lichaam'], color: '#FF9E8A', soft: '#FFE7E1' },
    { label: 'A2 Actie & Reis', cats: ['reizen', 'werkwoorden'], color: '#A8D5FF', soft: '#E3F2FF' },
    { label: 'B1 Spreken', cats: ['gevoelens', 'gesprekken', 'cultuur', 'maatschappij'], color: '#FFC2DC', soft: '#FFEAF3' },
    { label: 'Grammatica', cats: ['grammatica'], color: '#D4C4FF', soft: '#F0EAFF' },
  ];

  const radius = 84;
  const circumference = 2 * Math.PI * radius;
  const segmentLength = circumference / ringSegments.length;
  const gap = 10;

  const isTr = direction === 'tr-nl';
  const badges = [
    {
      id: 'first-word',
      title: isTr ? 'İlk Adım' : 'Eerste Stap',
      desc: isTr ? '1 kelime öğrenildi' : '1 woord geleerd',
      unlocked: learnedCount >= 1,
      color: '#FFD466',
      icon: Star,
    },
    {
      id: 'ten-words',
      title: isTr ? 'Kelime Avcısı' : 'Woordverzamelaar',
      desc: isTr ? '10 kelime öğrenildi' : '10 woorden geleerd',
      unlocked: learnedCount >= 10,
      color: '#A8DFB5',
      icon: Sparkles,
    },
    {
      id: 'speaker',
      title: isTr ? 'Konuşmacı' : 'Spraakmaker',
      desc: isTr ? '3 kelime seslendirildi' : '3 woorden ingesproken',
      unlocked: progress.spokenWordIds.length >= 3,
      color: '#A8D5FF',
      icon: Mic,
    },
    {
      id: 'xp-200',
      title: isTr ? '200 XP Kahramanı' : '200 XP Held',
      desc: isTr ? '200 puan kazanıldı' : '200 punten behaald',
      unlocked: progress.xp >= 200,
      color: '#FF9E8A',
      icon: Trophy,
    },
  ];

  return (
    <div>
      <div style={{ marginBottom: 14 }}>
        <span className="mono-label">{ui.progress.eyebrow}</span>
        <h1 className="serif-title" style={{ fontSize: 30, marginTop: 2 }}>
          {ui.progress.title}
        </h1>
      </div>

      <div style={{ marginBottom: 18 }}>
        <PartnerSyncCard
          direction={direction}
          coupleCode={coupleCode}
          syncStatus={syncStatus}
          myProgress={progress}
          partnerProgress={partnerProgress}
          latestNote={latestNote}
          onConnectCode={onConnectCode}
          onDisconnect={onDisconnectCode}
          onSendNote={onSendPartnerNote}
        />
      </div>

      <div className="progress-grid">
        <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          <div
            className="companion-card"
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              padding: '24px 20px',
            }}
          >
            <div style={{ position: 'relative', width: 210, height: 210 }}>
              <svg width="210" height="210" viewBox="0 0 210 210">
                {ringSegments.map((seg, idx) => {
                  const segWords = vocabList.filter((w) => seg.cats.includes(w.categoryId));
                  const segLearned = segWords.filter((w) =>
                    progress.learnedWordIds.includes(w.id)
                  ).length;
                  const ratio = segWords.length > 0 ? segLearned / segWords.length : 0;
                  const arcLen = Math.max(10, (segmentLength - gap) * Math.max(0.18, ratio));
                  const offset = -(idx * segmentLength);

                  return (
                    <g key={seg.label} transform="rotate(-90 105 105)">
                      <circle
                        cx="105"
                        cy="105"
                        r={radius}
                        fill="none"
                        stroke={seg.soft}
                        strokeWidth="16"
                        strokeDasharray={`${segmentLength - gap} ${circumference}`}
                        strokeDashoffset={offset}
                        strokeLinecap="round"
                      />
                      <circle
                        cx="105"
                        cy="105"
                        r={radius}
                        fill="none"
                        stroke={seg.color}
                        strokeWidth="16"
                        strokeDasharray={`${arcLen} ${circumference}`}
                        strokeDashoffset={offset}
                        strokeLinecap="round"
                      />
                    </g>
                  );
                })}
              </svg>

              <div
                style={{
                  position: 'absolute',
                  inset: 0,
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  textAlign: 'center',
                }}
              >
                <span className="serif-title" style={{ fontSize: 44 }}>
                  {overallScore.toFixed(1)}
                </span>
                <span className="mono-label">{ui.progress.scoreLabel}</span>
                <span
                  style={{
                    fontSize: 11,
                    lineHeight: 1.25,
                    fontWeight: 700,
                    color: 'var(--ink-muted)',
                    marginTop: 4,
                    maxWidth: 126,
                  }}
                >
                  Level {levelInfo.level} • {levelInfo.title}
                </span>
              </div>
            </div>

            <div
              style={{
                width: '100%',
                background: '#FF7862',
                color: '#FFFFFF',
                borderRadius: 22,
                padding: '15px 18px',
                marginTop: 18,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <Flame size={28} fill="#FFD466" color="#FFFFFF" />
                <div>
                  <strong style={{ fontSize: 16, display: 'block' }}>
                    {ui.progress.streakDays(progress.streak)}
                  </strong>
                  <span style={{ fontSize: 12.5, opacity: 0.92 }}>
                    {ui.progress.xpMeta(
                      progress.xp,
                      levelInfo.nextLevelXp - levelInfo.currentLevelXp,
                      levelInfo.level + 1
                    )}
                  </span>
                </div>
              </div>
              <LaleMascot mood="happy" size={48} />
            </div>
          </div>

          <div>
            <div className="section-head" style={{ marginTop: 4 }}>
              <h2>{ui.progress.badges}</h2>
              <Award size={18} />
            </div>
            <div className="badges-grid">
              {badges.map((badge) => {
                const Icon = badge.icon;
                return (
                  <div
                    key={badge.id}
                    style={{
                      background: badge.unlocked ? badge.color : 'var(--bg-card)',
                      opacity: badge.unlocked ? 1 : 0.58,
                      border: '1.5px solid var(--border-ink)',
                      borderRadius: 22,
                      padding: '16px 14px',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 6,
                    }}
                  >
                    <div
                      style={{
                        width: 38,
                        height: 38,
                        borderRadius: '50%',
                        background: '#FFFFFF',
                        border: '1.5px solid var(--ink)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      <Icon size={18} />
                    </div>
                    <strong style={{ fontSize: 14.5 }}>{badge.title}</strong>
                    <span style={{ fontSize: 12, color: 'var(--ink-muted)' }}>
                      {badge.desc}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        <div className="companion-card" style={{ padding: '20px 22px' }}>
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'baseline',
              marginBottom: 16,
            }}
          >
            <h2 className="serif-title" style={{ fontSize: 21 }}>
              {ui.progress.byCategory}
            </h2>
            <span className="mono-label">
              {ui.progress.wordsLabel(learnedCount, totalWords)}
            </span>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 13 }}>
            {CATEGORIES.map((cat) => {
              const disp = getCategoryDisplay(cat, direction);
              const catWords = vocabList.filter((w) => w.categoryId === cat.id);
              const catLearned = catWords.filter((w) =>
                progress.learnedWordIds.includes(w.id)
              ).length;
              const pct = Math.round((catLearned / catWords.length) * 100);

              return (
                <div key={cat.id}>
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      marginBottom: 5,
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
                      <span>{cat.iconEmoji}</span>
                      <strong style={{ fontSize: 14 }}>{disp.title}</strong>
                      <span
                        className="mono-label"
                        style={{
                          fontSize: 10,
                          padding: '1px 6px',
                          borderRadius: 999,
                          background: cat.softBg,
                          color: cat.accentText,
                        }}
                      >
                        {cat.level}
                      </span>
                    </div>
                    <span className="mono-label" style={{ fontWeight: 700 }}>
                      {catLearned}/{catWords.length}
                    </span>
                  </div>
                  <div
                    style={{
                      height: 9,
                      background: 'rgba(31, 30, 28, 0.07)',
                      borderRadius: 999,
                      overflow: 'hidden',
                    }}
                  >
                    <div
                      style={{
                        height: '100%',
                        width: `${Math.max(pct, 3)}%`,
                        background: cat.color,
                        borderRadius: 999,
                        border: '1px solid rgba(31, 30, 28, 0.14)',
                        transition: 'width 0.4s ease',
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Progress Safety & Backup Card */}
      <div className="companion-card" style={{ marginTop: 18, padding: '18px 20px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <ShieldCheck size={22} color="#1F5E34" />
          <div>
            <strong style={{ fontSize: 15 }}>{ui.progress.backupTitle}</strong>
            <p style={{ fontSize: 12.5, color: 'var(--ink-muted)', marginTop: 2 }}>
              {ui.progress.backupDesc}
            </p>
          </div>
        </div>

        <div style={{ display: 'flex', gap: 10, marginTop: 14, flexWrap: 'wrap' }}>
          <button className="btn-dark" onClick={handleDownloadBackup}>
            <Download size={15} /> {ui.progress.saveBackup}
          </button>
          <button
            className="btn-soft"
            onClick={() => fileInputRef.current?.click()}
          >
            <Upload size={15} /> {ui.progress.restoreBackup}
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json"
            style={{ display: 'none' }}
            onChange={handleImportBackup}
          />
        </div>
        {backupStatus && (
          <p style={{ fontSize: 12.5, fontWeight: 600, color: '#1F5E34', marginTop: 8 }}>
            {backupStatus}
          </p>
        )}
      </div>
    </div>
  );
};
