import React, { useRef, useState } from 'react';
import {
  Award,
  Check,
  Cloud,
  Copy,
  Download,
  Flame,
  KeyRound,
  LogOut,
  Mic,
  Pencil,
  RefreshCw,
  ShieldCheck,
  Shuffle,
  Sparkles,
  Star,
  Trophy,
  Upload,
  User,
} from 'lucide-react';
import { CATEGORIES, getVocabForDirection } from '../data/curriculum';
import { LearningDirection, PartnerNote, UserProgress } from '../types';
import { getLevelInfo } from '../utils/storage';
import { normalizeSyncCode, PartnerLink } from '../utils/firebaseSync';
import { getCategoryDisplay, getUiText } from '../utils/i18n';
import { LaleMascot } from './LaleMascot';
import { DodoMiniHat } from './DodoStampIcons';
import { PartnerSyncCard } from './PartnerSyncCard';

interface ProgressViewProps {
  direction: LearningDirection;
  progress: UserProgress;
  mySyncCode: string;
  mySyncStatus: 'idle' | 'connecting' | 'synced' | 'error';
  lastSyncedAt?: number | null;
  syncingNow?: boolean;
  onForceSyncNow?: () => void;
  partnerLink: PartnerLink | null;
  partnerSyncStatus: 'idle' | 'connecting' | 'synced' | 'error';
  partnerProgress: UserProgress | null;
  latestNote: PartnerNote | null;
  onSwitchAccountByCode: (code: string) => Promise<string | null>;
  onClaimNewMySyncCode: (newCode: string) => Promise<string | null>;
  onGenerateFreshSyncCode: () => Promise<void>;
  onLogoutDevice: () => void;
  onChangeGlobalName: (name: string) => void;
  onConnectPartner: (link: PartnerLink) => void;
  onDisconnectPartner: () => void;
  onSendPartnerNote: (targetText: string, nativeText: string) => void;
  onRestoreProgress?: (restored: UserProgress) => void;
}

export const ProgressView: React.FC<ProgressViewProps> = ({
  direction,
  progress,
  mySyncCode,
  mySyncStatus,
  lastSyncedAt,
  syncingNow,
  onForceSyncNow,
  partnerLink,
  partnerSyncStatus,
  partnerProgress,
  latestNote,
  onSwitchAccountByCode,
  onClaimNewMySyncCode,
  onGenerateFreshSyncCode,
  onLogoutDevice,
  onChangeGlobalName,
  onConnectPartner,
  onDisconnectPartner,
  onSendPartnerNote,
  onRestoreProgress,
}) => {
  const ui = getUiText(direction);
  const vocabList = getVocabForDirection(direction);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [backupStatus, setBackupStatus] = useState<string | null>(null);
  const [syncInput, setSyncInput] = useState('');
  const [switchingAccount, setSwitchingAccount] = useState(false);
  const [switchError, setSwitchError] = useState<string | null>(null);
  const [editingMyCode, setEditingMyCode] = useState(false);
  const [newCodeInput, setNewCodeInput] = useState('');
  const [claimingCode, setClaimingCode] = useState(false);
  const [claimError, setClaimError] = useState<string | null>(null);
  const [confirmLogout, setConfirmLogout] = useState(false);
  const [copiedCode, setCopiedCode] = useState(false);
  const [nameEdit, setNameEdit] = useState(progress.userName || '');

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

      {/* Level & Dynamic Theme Showcase Card */}
      <div
        className="companion-card"
        style={{
          marginBottom: 16,
          padding: '18px 20px',
          background: levelInfo.cardBg,
          borderColor: levelInfo.cardBorder,
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 12,
            flexWrap: 'wrap',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div
              style={{
                width: 54,
                height: 54,
                borderRadius: 18,
                background: 'rgba(255,255,255,0.88)',
                border: `1.5px solid ${levelInfo.cardBorder}`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <DodoMiniHat size={34} />
            </div>
            <div>
              <span
                className="mono-label"
                style={{ color: levelInfo.accentColor, fontWeight: 700 }}
              >
                {isTr ? `SEVİYE ${levelInfo.level} • ${levelInfo.tierName.toUpperCase()}` : `LEVEL ${levelInfo.level} • ${levelInfo.tierName.toUpperCase()}`}
              </span>
              <div className="serif-title" style={{ fontSize: 23, lineHeight: 1.15 }}>
                {levelInfo.title}
              </div>
            </div>
          </div>
          <div
            style={{
              background: 'rgba(255,255,255,0.78)',
              padding: '6px 12px',
              borderRadius: 999,
              fontWeight: 800,
              fontSize: 13,
              color: levelInfo.accentColor,
            }}
          >
            {levelInfo.currentLevelXp} / {levelInfo.nextLevelXp} XP
          </div>
        </div>
        <div
          style={{
            height: 10,
            borderRadius: 999,
            background: 'rgba(255,255,255,0.65)',
            overflow: 'hidden',
            marginTop: 12,
          }}
        >
          <div
            style={{
              width: `${Math.max(levelInfo.percent, 4)}%`,
              height: '100%',
              background: levelInfo.accentColor,
              borderRadius: 999,
              transition: 'width 0.35s ease',
            }}
          />
        </div>
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            fontSize: 12,
            marginTop: 7,
            color: levelInfo.accentColor,
            fontWeight: 600,
            flexWrap: 'wrap',
            gap: 6,
          }}
        >
          <span>
            {isTr
              ? `Seviye ${levelInfo.level + 1} için ${levelInfo.nextLevelXp - levelInfo.currentLevelXp} XP kaldı`
              : `Nog ${levelInfo.nextLevelXp - levelInfo.currentLevelXp} XP tot Level ${levelInfo.level + 1}`}
          </span>
          {levelInfo.nextTierLevel && (
            <span>
              🎨{' '}
              {isTr
                ? `Yeni kart teması: Seviye ${levelInfo.nextTierLevel}`
                : `Nieuw kaart-thema bij Level ${levelInfo.nextTierLevel}`}
            </span>
          )}
        </div>
      </div>

      {/* Personal Account & Cross-Device Sync Settings (separate from Partner Code!) */}
      <div
        className="companion-card"
        style={{ marginBottom: 16, padding: '18px 20px', background: 'var(--blue-soft)' }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 10,
            flexWrap: 'wrap',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
            <KeyRound size={20} color="#1A4B7A" />
            <strong style={{ fontSize: 15.5 }}>
              {isTr
                ? 'Kişisel Hesap & Cihazlar Arası Senkronizasyon Kodun'
                : 'Mijn Eigen Sync-Code (voor al jouw apparaten)'}
            </strong>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
            <span
              className="mono-label"
              style={{
                background:
                  mySyncStatus === 'synced'
                    ? 'var(--mint-soft)'
                    : mySyncStatus === 'error'
                    ? 'var(--coral-soft)'
                    : '#FFFFFF',
                color:
                  mySyncStatus === 'synced'
                    ? '#1F5E34'
                    : mySyncStatus === 'error'
                    ? '#B03520'
                    : 'var(--ink)',
                padding: '3px 9px',
                borderRadius: 999,
                fontWeight: 700,
                display: 'inline-flex',
                alignItems: 'center',
                gap: 4,
              }}
            >
              <Cloud size={12} />{' '}
              {mySyncStatus === 'synced'
                ? lastSyncedAt
                  ? `${isTr ? 'KAYITLI' : 'GESYNCT'} • ${new Date(lastSyncedAt).toLocaleTimeString([], {
                      hour: '2-digit',
                      minute: '2-digit',
                    })}`
                  : isTr
                  ? 'BULUTTA KAYITLI'
                  : 'GESYNCT IN CLOUD'
                : mySyncStatus === 'error'
                ? 'OFFLINE'
                : 'SYNC...'}
            </span>
            {onForceSyncNow && (
              <button
                type="button"
                className="btn-soft"
                style={{ padding: '4px 10px', fontSize: 11.5 }}
                disabled={syncingNow}
                onClick={onForceSyncNow}
              >
                <RefreshCw size={12} />{' '}
                {syncingNow
                  ? isTr
                    ? 'Senkronize...'
                    : 'Bezig...'
                  : isTr
                  ? 'Şimdi senkronize et'
                  : 'Nu synchroniseren'}
              </button>
            )}
          </div>
        </div>

        <p style={{ fontSize: 12.5, color: 'var(--ink-muted)', marginTop: 6, lineHeight: 1.45 }}>
          {isTr
            ? 'Bu kod sadece SENİN tüm dillerdeki ilerlemeni telefon, tablet ve bilgisayar arasında senkronize eder. Partner kodundan tamamen ayrıdır — sadece sen değiştirebilirsin!'
            : 'Deze code synchroniseert alleen JOUW eigen voortgang voor álle talen tussen je telefoon, laptop en tablet. Volledig los van de partnercode — niemand anders kan jouw voortgang aanpassen!'}
        </p>

        {/* Display, Copy, or Change YOUR OWN personal Sync-Code (strictly unique!) */}
        <div
          style={{
            marginTop: 10,
            padding: '10px 14px',
            borderRadius: 14,
            background: '#FFFFFF',
            border: '1.5px solid var(--border-ink)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 8,
            flexWrap: 'wrap',
          }}
        >
          <span style={{ fontSize: 13 }}>
            {isTr ? 'Aktif kişisel kodun:' : 'Jouw actieve Sync-Code:'}{' '}
            <strong style={{ fontFamily: 'monospace', fontSize: 15, color: '#1A4B7A' }}>
              {mySyncCode}
            </strong>
          </span>
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            <button
              type="button"
              className="btn-soft"
              style={{ padding: '6px 11px', fontSize: 12 }}
              onClick={() => {
                if (navigator.clipboard) {
                  navigator.clipboard.writeText(mySyncCode).catch(() => {});
                }
                setCopiedCode(true);
                setTimeout(() => setCopiedCode(false), 1800);
              }}
            >
              {copiedCode ? <Check size={13} color="#1F5E34" /> : <Copy size={13} />}{' '}
              {copiedCode
                ? isTr
                  ? 'Kopyalandı!'
                  : 'Gekopieerd!'
                : isTr
                ? 'Kopyala'
                : 'Kopieer'}
            </button>
            <button
              type="button"
              className="btn-soft"
              style={{ padding: '6px 11px', fontSize: 12 }}
              onClick={() => {
                setEditingMyCode((v) => !v);
                setNewCodeInput('');
                setClaimError(null);
              }}
            >
              <Pencil size={12} /> {isTr ? 'Kodumu değiştir' : 'Eigen code aanpassen'}
            </button>
          </div>
        </div>

        {/* Change own code to a brand-new unique code (blocked if already taken!) */}
        {editingMyCode && (
          <div
            style={{
              marginTop: 10,
              padding: '12px 14px',
              borderRadius: 16,
              background: '#FFFFFF',
              border: '1.5px dashed var(--border-ink)',
            }}
          >
            <div style={{ fontSize: 12.5, fontWeight: 700, marginBottom: 6 }}>
              {isTr
                ? 'Kendi mevcut ilerlemen için yeni ve benzersiz bir kod belirle:'
                : 'Kies een nieuwe, unieke Sync-Code voor jouw huidige voortgang:'}
            </div>
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                const clean = normalizeSyncCode(newCodeInput);
                if (clean.length < 4) return;
                setClaimingCode(true);
                setClaimError(null);
                const err = await onClaimNewMySyncCode(clean);
                if (err) {
                  setClaimError(err);
                } else {
                  setEditingMyCode(false);
                  setNewCodeInput('');
                }
                setClaimingCode(false);
              }}
              style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}
            >
              <input
                type="text"
                className="search-input"
                style={{ flex: 1, minWidth: 160, padding: '8px 12px', fontSize: 13.5, fontFamily: 'monospace' }}
                placeholder={isTr ? 'Yeni benzersiz kod (örn. selin-92)...' : 'Nieuwe unieke code (bijv. nick-92)...'}
                value={newCodeInput}
                onChange={(e) => {
                  setNewCodeInput(e.target.value);
                  setClaimError(null);
                }}
              />
              <button
                type="submit"
                className="btn-coral"
                style={{ padding: '8px 13px', fontSize: 12.5 }}
                disabled={claimingCode || normalizeSyncCode(newCodeInput).length < 4}
              >
                {claimingCode
                  ? isTr
                    ? 'Kontrol ediliyor...'
                    : 'Controleren...'
                  : isTr
                  ? 'Kaydet'
                  : 'Opslaan'}
              </button>
              <button
                type="button"
                className="btn-soft"
                style={{ padding: '8px 11px', fontSize: 12 }}
                disabled={claimingCode}
                onClick={async () => {
                  setClaimingCode(true);
                  setClaimError(null);
                  await onGenerateFreshSyncCode();
                  setClaimingCode(false);
                  setEditingMyCode(false);
                }}
              >
                <Shuffle size={12} /> {isTr ? 'Otomatik üret' : 'Genereer uniek'}
              </button>
            </form>
            {claimError && (
              <div
                style={{
                  marginTop: 8,
                  padding: '8px 10px',
                  borderRadius: 10,
                  background: 'var(--coral-soft)',
                  color: '#8A2B18',
                  fontSize: 12,
                  fontWeight: 600,
                }}
              >
                ⚠️ {claimError}
              </div>
            )}
          </div>
        )}

        {/* Switch entire account on this device using an existing personal Sync-Code (clean replace, no mixing!) */}
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            const clean = normalizeSyncCode(syncInput);
            if (clean.length < 4) return;
            setSwitchingAccount(true);
            setSwitchError(null);
            const err = await onSwitchAccountByCode(clean);
            if (err) {
              setSwitchError(err);
            } else {
              setSyncInput('');
            }
            setSwitchingAccount(false);
          }}
          style={{ display: 'flex', gap: 8, marginTop: 10, flexWrap: 'wrap' }}
        >
          <input
            type="text"
            className="search-input"
            style={{ flex: 1, minWidth: 180, paddingLeft: 14, fontSize: 13.5, fontFamily: 'monospace' }}
            placeholder={
              isTr
                ? 'Başka hesaba geç (kodunu gir)...'
                : 'Wissel account met je eigen code...'
            }
            value={syncInput}
            onChange={(e) => {
              setSyncInput(e.target.value);
              setSwitchError(null);
            }}
          />
          <button
            type="submit"
            className="btn-dark"
            style={{ padding: '9px 15px', fontSize: 12.5 }}
            disabled={
              switchingAccount ||
              normalizeSyncCode(syncInput).length < 4 ||
              normalizeSyncCode(syncInput) === mySyncCode
            }
          >
            <RefreshCw size={13} />{' '}
            {switchingAccount
              ? isTr
                ? 'Yükleniyor...'
                : 'Ophalen...'
              : isTr
              ? 'Hesaba geç'
              : 'Wissel account'}
          </button>
        </form>
        {switchError && (
          <div
            style={{
              marginTop: 8,
              padding: '8px 12px',
              borderRadius: 12,
              background: 'var(--coral-soft)',
              color: '#8A2B18',
              fontSize: 12.5,
              fontWeight: 600,
            }}
          >
            {switchError}
          </div>
        )}

        {/* Global Name setting (shared across all languages!) */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!nameEdit.trim()) return;
            onChangeGlobalName(nameEdit.trim());
          }}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            marginTop: 12,
            paddingTop: 12,
            borderTop: '1px solid rgba(31,30,28,0.1)',
            flexWrap: 'wrap',
          }}
        >
          <User size={16} color="#1A4B7A" />
          <input
            type="text"
            className="search-input"
            style={{ flex: 1, minWidth: 160, padding: '8px 12px', fontSize: 13.5 }}
            placeholder={isTr ? 'Adın (tüm diller için)' : 'Jouw naam (voor alle talen)'}
            value={nameEdit}
            onChange={(e) => setNameEdit(e.target.value)}
          />
          <button
            type="submit"
            className="btn-soft"
            style={{ padding: '8px 13px', fontSize: 12.5, background: '#FFFFFF' }}
            disabled={!nameEdit.trim() || nameEdit.trim() === (progress.userName || '')}
          >
            {isTr ? 'Adımı kaydet' : 'Naam opslaan'}
          </button>
        </form>

        {/* Log out on this device (returns cleanly to Start as new / Start with code) */}
        <div
          style={{
            marginTop: 12,
            paddingTop: 10,
            borderTop: '1px solid rgba(31,30,28,0.08)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 8,
            flexWrap: 'wrap',
          }}
        >
          <span style={{ fontSize: 12, color: 'var(--ink-muted)' }}>
            {isTr
              ? 'Bu cihazdan çıkış yap (bulut ilerlemen güvende kalır)'
              : 'Uitloggen op dit apparaat (je cloud-voortgang blijft veilig)'}
          </span>
          {!confirmLogout ? (
            <button
              type="button"
              className="btn-soft"
              style={{ padding: '6px 11px', fontSize: 12, background: '#FFFFFF', color: '#8A2B18' }}
              onClick={() => setConfirmLogout(true)}
            >
              <LogOut size={13} /> {isTr ? 'Çıkış yap' : 'Uitloggen'}
            </button>
          ) : (
            <div style={{ display: 'flex', gap: 6 }}>
              <button
                type="button"
                className="btn-soft"
                style={{ padding: '6px 10px', fontSize: 12, background: '#FFFFFF' }}
                onClick={() => setConfirmLogout(false)}
              >
                {isTr ? 'İptal' : 'Annuleer'}
              </button>
              <button
                type="button"
                className="btn-coral"
                style={{ padding: '6px 11px', fontSize: 12 }}
                onClick={() => {
                  setConfirmLogout(false);
                  onLogoutDevice();
                }}
              >
                {isTr ? 'Evet, çıkış yap' : 'Ja, log uit'}
              </button>
            </div>
          )}
        </div>
      </div>

      <div style={{ marginBottom: 18 }}>
        <PartnerSyncCard
          direction={direction}
          mySyncCode={mySyncCode}
          partnerLink={partnerLink}
          partnerSyncStatus={partnerSyncStatus}
          myProgress={progress}
          partnerProgress={partnerProgress}
          latestNote={latestNote}
          onConnectPartner={onConnectPartner}
          onDisconnectPartner={onDisconnectPartner}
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
