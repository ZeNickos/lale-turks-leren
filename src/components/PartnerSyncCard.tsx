import React, { useState } from 'react';
import {
  Check,
  Copy,
  Flame,
  Heart,
  Link2,
  Lock,
  Send,
  Unlink,
  Volume2,
  Zap,
} from 'lucide-react';
import { LearningDirection, PartnerNote, UserProgress } from '../types';
import { getLevelInfo } from '../utils/storage';
import { normalizeSyncCode, PartnerLink } from '../utils/firebaseSync';
import { speakText } from '../utils/speech';
import { DodoFeather, DodoMiniHat } from './DodoStampIcons';

interface PartnerSyncCardProps {
  direction: LearningDirection;
  mySyncCode: string;
  partnerLink: PartnerLink | null;
  partnerSyncStatus: 'idle' | 'connecting' | 'synced' | 'error';
  myProgress: UserProgress;
  partnerProgress: UserProgress | null;
  latestNote?: PartnerNote | null;
  onConnectPartner: (link: PartnerLink) => void;
  onDisconnectPartner: () => void;
  onSendNote?: (targetText: string, nativeText: string) => void;
}

export const PartnerSyncCard: React.FC<PartnerSyncCardProps> = ({
  direction,
  mySyncCode,
  partnerLink,
  partnerSyncStatus,
  myProgress,
  partnerProgress,
  latestNote,
  onConnectPartner,
  onDisconnectPartner,
  onSendNote,
}) => {
  const isTr = direction === 'tr-nl';
  const defaultPartnerLang: LearningDirection = isTr ? 'nl-tr' : 'tr-nl';

  const [inputCode, setInputCode] = useState(partnerLink?.code || '');
  const [selectedPartnerLang, setSelectedPartnerLang] = useState<LearningDirection>(
    partnerLink?.partnerLang || defaultPartnerLang
  );
  const [editing, setEditing] = useState(!partnerLink);
  const [copiedMine, setCopiedMine] = useState(false);
  const [showSendBox, setShowSendBox] = useState(false);
  const [noteTarget, setNoteTarget] = useState('');
  const [noteNative, setNoteNative] = useState('');

  const quickNotes = isTr
    ? [
        { target: 'Sen harikasın!', native: 'Je bent geweldig!' },
        { target: 'Seni çok seviyorum!', native: 'Ik hou heel veel van jou!' },
        { target: 'Bugün harika gidiyorsun!', native: 'Je doet het vandaag super!' },
      ]
    : [
        { target: 'Ik ben trots op jou!', native: 'Seninle gurur duyuyorum!' },
        { target: 'Je doet het geweldig!', native: 'Harika gidiyorsun!' },
        { target: 'Zullen we koffie drinken?', native: 'Bir kahve içelim mi?' },
      ];

  const myLevel = getLevelInfo(myProgress.xp, direction);
  const partnerDir: LearningDirection = partnerLink?.partnerLang || defaultPartnerLang;
  const partnerLevel = partnerProgress
    ? getLevelInfo(partnerProgress.xp, partnerDir)
    : null;

  const handleCopyMyCode = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(mySyncCode).catch(() => {});
    }
    setCopiedMine(true);
    setTimeout(() => setCopiedMine(false), 1800);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = normalizeSyncCode(inputCode);
    if (!clean || clean.length < 4) return;
    onConnectPartner({ code: clean, partnerLang: selectedPartnerLang });
    setEditing(false);
  };

  const langBadge = (dir: LearningDirection) =>
    dir === 'tr-nl'
      ? isTr
        ? '🇳🇱 HOLLANDACA'
        : '🇳🇱 NEDERLANDS'
      : isTr
      ? '🇹🇷 TÜRKÇE'
      : '🇹🇷 TURKS';

  if (!partnerLink || editing) {
    return (
      <div className="companion-card" style={{ marginTop: 18, padding: '18px 20px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <Heart size={22} fill="#FF7862" color="#1F1E1C" />
          <div>
            <strong style={{ fontSize: 15.5 }}>
              {isTr
                ? `Partnerini Takip Et (${langBadge(direction)} için)`
                : `Partner volgen (voor ${langBadge(direction)})`}
            </strong>
            <p style={{ fontSize: 12.5, color: 'var(--ink-muted)', marginTop: 2 }}>
              {isTr
                ? 'Partnerinin kişisel kodunu gir ve hangi dilini takip etmek istediğini seç. Sadece okuyabilirsin — kimse diğerinin ilerlemesini değiştiremez! Aynı dili öğrenirken bile eşleşebilirsiniz.'
                : 'Vul de persoonlijke code van je partner in en kies welke taal je wilt volgen. 100% alleen-lezen — niemand kan elkaars voortgang aanpassen, en jullie kunnen zelfs dezelfde taal leren!'}
            </p>
          </div>
        </div>

        {/* Shareable own personal code pill */}
        <div
          style={{
            marginTop: 12,
            padding: '9px 12px',
            borderRadius: 14,
            background: 'var(--cream-deep)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 8,
            flexWrap: 'wrap',
          }}
        >
          <span style={{ fontSize: 12.5 }}>
            {isTr ? 'Senin paylaşabileceğin kodun:' : 'Jouw code om te delen:'}{' '}
            <strong style={{ fontFamily: 'monospace', fontSize: 13.5 }}>{mySyncCode}</strong>
          </span>
          <button
            type="button"
            className="btn-soft"
            style={{ padding: '5px 10px', fontSize: 11.5 }}
            onClick={handleCopyMyCode}
          >
            {copiedMine ? <Check size={13} color="#1F5E34" /> : <Copy size={13} />}{' '}
            {copiedMine
              ? isTr
                ? 'Kopyalandı!'
                : 'Gekopieerd!'
              : isTr
              ? 'Kopyala'
              : 'Kopieer'}
          </button>
        </div>

        <form onSubmit={handleSubmit} style={{ marginTop: 12 }}>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <input
              type="text"
              className="search-input"
              style={{ paddingLeft: 16, flex: 1, minWidth: 180 }}
              placeholder={
                isTr
                  ? 'Partnerinin kodu (örn. nick-4821)...'
                  : 'Code van je partner (bijv. selin-4821)...'
              }
              value={inputCode}
              onChange={(e) => setInputCode(e.target.value)}
            />
            <button
              type="submit"
              className="btn-coral"
              style={{ padding: '10px 18px' }}
              disabled={normalizeSyncCode(inputCode).length < 4}
            >
              <Link2 size={15} /> {isTr ? 'Takip et' : 'Koppel'}
            </button>
            {partnerLink && (
              <button
                type="button"
                className="btn-soft"
                onClick={() => setEditing(false)}
              >
                {isTr ? 'İptal' : 'Annuleer'}
              </button>
            )}
          </div>

          {/* Choose WHICH language of the partner to follow */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              marginTop: 10,
              flexWrap: 'wrap',
            }}
          >
            <span className="mono-label" style={{ fontSize: 11 }}>
              {isTr ? 'PARTNERİN HANGİ DİLİ:' : 'WELKE TAAL VAN JE PARTNER:'}
            </span>
            <button
              type="button"
              className={`quick-chip ${selectedPartnerLang === 'nl-tr' ? 'primary' : ''}`}
              style={{ padding: '5px 11px', fontSize: 12 }}
              onClick={() => setSelectedPartnerLang('nl-tr')}
            >
              🇹🇷 {isTr ? 'Türkçe öğreniyor' : 'Leert Turks'}
            </button>
            <button
              type="button"
              className={`quick-chip ${selectedPartnerLang === 'tr-nl' ? 'primary' : ''}`}
              style={{ padding: '5px 11px', fontSize: 12 }}
              onClick={() => setSelectedPartnerLang('tr-nl')}
            >
              🇳🇱 {isTr ? 'Hollandaca öğreniyor' : 'Leert Nederlands'}
            </button>
          </div>
        </form>
      </div>
    );
  }

  return (
    <div className="companion-card" style={{ marginTop: 18, padding: '18px 20px' }}>
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 10,
          marginBottom: 14,
          flexWrap: 'wrap',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
          <Heart size={18} fill="#FF7862" color="#1F1E1C" />
          <strong style={{ fontSize: 16 }}>
            {isTr ? 'Birlikte İlerleme' : 'Samen Leren'}
          </strong>
          <span
            className="mono-label"
            style={{
              background:
                partnerSyncStatus === 'synced'
                  ? 'var(--mint-soft)'
                  : partnerSyncStatus === 'error'
                  ? 'var(--coral-soft)'
                  : 'var(--yellow-soft)',
              color: partnerSyncStatus === 'synced' ? '#1F5E34' : 'var(--ink)',
              padding: '3px 9px',
              borderRadius: 999,
              fontWeight: 700,
            }}
          >
            {partnerSyncStatus === 'synced'
              ? `● LIVE • ${partnerLink.code}`
              : partnerSyncStatus === 'error'
              ? 'OFFLINE'
              : 'SYNC...'}
          </span>
          <span
            className="mono-label"
            style={{
              background: 'rgba(31,30,28,0.06)',
              padding: '3px 8px',
              borderRadius: 999,
              display: 'inline-flex',
              alignItems: 'center',
              gap: 4,
            }}
          >
            <Lock size={10} /> {isTr ? 'Salt okunur' : 'Alleen-lezen'}
          </span>
        </div>

        <div style={{ display: 'flex', gap: 6 }}>
          <button
            className="btn-soft"
            style={{ padding: '5px 10px', fontSize: 11.5 }}
            onClick={() => {
              setInputCode(partnerLink.code);
              setSelectedPartnerLang(partnerLink.partnerLang);
              setEditing(true);
            }}
          >
            {isTr ? 'Değiştir' : 'Wijzigen'}
          </button>
          <button
            className="btn-soft"
            style={{ padding: '5px 10px', fontSize: 11.5 }}
            onClick={onDisconnectPartner}
            title={isTr ? 'Bağlantıyı kes' : 'Ontkoppelen'}
          >
            <Unlink size={13} />
          </button>
        </div>
      </div>

      {/* Side-by-side Level-Themed cards (background dynamically evolves with each person's level!) */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(2, 1fr)',
          gap: 12,
        }}
      >
        {/* MY CARD — themed by myLevel */}
        <div
          style={{
            background: myLevel.cardBg,
            borderRadius: 24,
            padding: '16px 14px',
            border: `1.5px solid ${myLevel.cardBorder}`,
            textAlign: 'center',
            position: 'relative',
            overflow: 'hidden',
          }}
        >
          <DodoFeather
            size={26}
            style={{ position: 'absolute', top: 8, right: 10, opacity: 0.24, transform: 'rotate(14deg)' }}
          />
          <span className="mono-label" style={{ color: myLevel.accentColor, fontWeight: 700 }}>
            {isTr ? 'SEN' : 'JIJ'} • {langBadge(direction)}
          </span>
          <div className="serif-title" style={{ fontSize: 22, marginTop: 4 }}>
            {myProgress.userName || (isTr ? 'Sen' : 'Jij')}
          </div>
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 5,
              marginTop: 5,
              padding: '3px 10px',
              borderRadius: 999,
              background: 'rgba(255,255,255,0.78)',
              fontSize: 11.5,
              fontWeight: 800,
              color: myLevel.accentColor,
            }}
          >
            <DodoMiniHat size={15} /> Lvl {myLevel.level} • {myLevel.tierName}
          </div>
          <div
            style={{
              display: 'flex',
              justifyContent: 'center',
              gap: 6,
              marginTop: 9,
              flexWrap: 'wrap',
            }}
          >
            <span className="stat-pill" style={{ padding: '4px 9px', fontSize: 12 }}>
              <Flame size={13} fill="#FF7862" /> {myProgress.streak}d
            </span>
            <span className="stat-pill" style={{ padding: '4px 9px', fontSize: 12 }}>
              <Zap size={13} fill="#FFD466" /> {myProgress.xp} XP
            </span>
          </div>
          <div style={{ fontSize: 12, fontWeight: 700, marginTop: 8, color: myLevel.accentColor }}>
            {myProgress.learnedWordIds.length} {isTr ? 'kelime' : 'woorden'}
          </div>
          <div
            style={{
              height: 6,
              borderRadius: 999,
              background: 'rgba(255,255,255,0.65)',
              overflow: 'hidden',
              marginTop: 7,
            }}
          >
            <div
              style={{
                width: `${Math.max(myLevel.percent, 6)}%`,
                height: '100%',
                background: myLevel.accentColor,
                borderRadius: 999,
              }}
            />
          </div>
        </div>

        {/* PARTNER CARD — themed by partnerLevel (strictly read-only!) */}
        <div
          style={{
            background: partnerLevel ? partnerLevel.cardBg : 'linear-gradient(135deg, #FFF2BD 0%, #FFD970 100%)',
            borderRadius: 24,
            padding: '16px 14px',
            border: `1.5px solid ${partnerLevel ? partnerLevel.cardBorder : '#E5B43C'}`,
            textAlign: 'center',
            position: 'relative',
            overflow: 'hidden',
          }}
        >
          <DodoFeather
            size={26}
            style={{ position: 'absolute', top: 8, right: 10, opacity: 0.24, transform: 'rotate(14deg)' }}
          />
          <span
            className="mono-label"
            style={{ color: partnerLevel ? partnerLevel.accentColor : '#7A5400', fontWeight: 700 }}
          >
            PARTNER • {langBadge(partnerDir)}
          </span>
          {partnerProgress && partnerLevel ? (
            <>
              <div className="serif-title" style={{ fontSize: 22, marginTop: 4 }}>
                {partnerProgress.userName || 'Partner'}
              </div>
              <div
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 5,
                  marginTop: 5,
                  padding: '3px 10px',
                  borderRadius: 999,
                  background: 'rgba(255,255,255,0.78)',
                  fontSize: 11.5,
                  fontWeight: 800,
                  color: partnerLevel.accentColor,
                }}
              >
                <DodoMiniHat size={15} /> Lvl {partnerLevel.level} • {partnerLevel.tierName}
              </div>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'center',
                  gap: 6,
                  marginTop: 9,
                  flexWrap: 'wrap',
                }}
              >
                <span className="stat-pill" style={{ padding: '4px 9px', fontSize: 12 }}>
                  <Flame size={13} fill="#FF7862" /> {partnerProgress.streak}d
                </span>
                <span className="stat-pill" style={{ padding: '4px 9px', fontSize: 12 }}>
                  <Zap size={13} fill="#FFD466" /> {partnerProgress.xp} XP
                </span>
              </div>
              <div
                style={{
                  fontSize: 12,
                  fontWeight: 700,
                  marginTop: 8,
                  color: partnerLevel.accentColor,
                }}
              >
                {partnerProgress.learnedWordIds.length} {isTr ? 'kelime' : 'woorden'}
              </div>
              <div
                style={{
                  height: 6,
                  borderRadius: 999,
                  background: 'rgba(255,255,255,0.65)',
                  overflow: 'hidden',
                  marginTop: 7,
                }}
              >
                <div
                  style={{
                    width: `${Math.max(partnerLevel.percent, 6)}%`,
                    height: '100%',
                    background: partnerLevel.accentColor,
                    borderRadius: 999,
                  }}
                />
              </div>
            </>
          ) : (
            <div style={{ padding: '14px 4px', fontSize: 12.5, color: '#7A5400' }}>
              {isTr
                ? `"${partnerLink.code}" kodu için ${langBadge(partnerDir)} ilerlemesi bekleniyor...`
                : `Wachten op ${langBadge(partnerDir)} voortgang van "${partnerLink.code}"...`}
            </div>
          )}
        </div>
      </div>

      {/* Latest Partner Note */}
      {latestNote && (
        <div
          style={{
            marginTop: 12,
            background: 'var(--cream-deep)',
            borderRadius: 18,
            padding: '12px 14px',
            border: '1.5px solid rgba(31,30,28,0.08)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 10,
          }}
        >
          <div>
            <span className="mono-label">
              💌 {latestNote.fromName}
            </span>
            <div style={{ fontWeight: 700, fontSize: 14.5, marginTop: 2 }}>
              “{latestNote.targetText}”
            </div>
            <div style={{ fontSize: 12.5, color: 'var(--ink-muted)' }}>
              {latestNote.nativeText}
            </div>
          </div>
          <button
            className="btn-soft"
            style={{ padding: '7px 10px', flexShrink: 0 }}
            onClick={() =>
              speakText(latestNote.targetText, latestNote.fromDir === 'tr-nl' ? 'tr' : 'nl')
            }
          >
            <Volume2 size={15} />
          </button>
        </div>
      )}

      {/* Send Partner Word/Love Note */}
      {onSendNote && (
        <div style={{ marginTop: 12 }}>
          {!showSendBox ? (
            <button
              className="btn-soft"
              style={{ width: '100%', padding: '9px 14px', fontSize: 13 }}
              onClick={() => setShowSendBox(true)}
            >
              <Send size={14} />{' '}
              {isTr ? 'Partnerine mesaj / kelime gönder' : 'Stuur een lief woordje naar je partner'}
            </button>
          ) : (
            <div
              style={{
                background: 'var(--cream-deep)',
                borderRadius: 18,
                padding: 12,
              }}
            >
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 8 }}>
                {quickNotes.map((qn) => (
                  <button
                    key={qn.target}
                    type="button"
                    className="quick-chip"
                    style={{ fontSize: 12, padding: '5px 10px' }}
                    onClick={() => {
                      onSendNote(qn.target, qn.native);
                      setShowSendBox(false);
                    }}
                  >
                    💌 {qn.target}
                  </button>
                ))}
              </div>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!noteTarget.trim()) return;
                  onSendNote(noteTarget.trim(), noteNative.trim() || noteTarget.trim());
                  setNoteTarget('');
                  setNoteNative('');
                  setShowSendBox(false);
                }}
                style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}
              >
                <input
                  type="text"
                  className="search-input"
                  style={{ flex: 1, minWidth: 140, padding: '8px 12px', fontSize: 13 }}
                  placeholder={isTr ? 'Mesajın...' : 'Jouw berichtje...'}
                  value={noteTarget}
                  onChange={(e) => setNoteTarget(e.target.value)}
                />
                <input
                  type="text"
                  className="search-input"
                  style={{ flex: 1, minWidth: 120, padding: '8px 12px', fontSize: 13 }}
                  placeholder={isTr ? 'Çevirisi (opsiyonel)' : 'Vertaling (optioneel)'}
                  value={noteNative}
                  onChange={(e) => setNoteNative(e.target.value)}
                />
                <button type="submit" className="btn-coral" style={{ padding: '8px 14px', fontSize: 12.5 }}>
                  <Send size={13} />
                </button>
              </form>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
