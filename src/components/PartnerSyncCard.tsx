import React, { useState } from 'react';
import { Cloud, Flame, Heart, Link2, Send, Unlink, Volume2, Zap } from 'lucide-react';
import { LearningDirection, PartnerNote, UserProgress } from '../types';
import { getLevelInfo } from '../utils/storage';
import { normalizeCoupleCode } from '../utils/firebaseSync';
import { speakText } from '../utils/speech';

interface PartnerSyncCardProps {
  direction: LearningDirection;
  coupleCode: string;
  syncStatus: 'idle' | 'connecting' | 'synced' | 'error';
  myProgress: UserProgress;
  partnerProgress: UserProgress | null;
  latestNote?: PartnerNote | null;
  onConnectCode: (code: string) => void;
  onDisconnect: () => void;
  onSendNote?: (targetText: string, nativeText: string) => void;
}

export const PartnerSyncCard: React.FC<PartnerSyncCardProps> = ({
  direction,
  coupleCode,
  syncStatus,
  myProgress,
  partnerProgress,
  latestNote,
  onConnectCode,
  onDisconnect,
  onSendNote,
}) => {
  const [inputCode, setInputCode] = useState(coupleCode || '');
  const [editing, setEditing] = useState(!coupleCode);
  const [showSendBox, setShowSendBox] = useState(false);
  const [noteTarget, setNoteTarget] = useState('');
  const [noteNative, setNoteNative] = useState('');
  const isTr = direction === 'tr-nl';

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
  const partnerDir: LearningDirection = isTr ? 'nl-tr' : 'tr-nl';
  const partnerLevel = partnerProgress
    ? getLevelInfo(partnerProgress.xp, partnerDir)
    : null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = normalizeCoupleCode(inputCode);
    if (!clean) return;
    onConnectCode(clean);
    setEditing(false);
  };

  if (!coupleCode || editing) {
    return (
      <div className="companion-card" style={{ marginTop: 18, padding: '18px 20px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <Cloud size={22} color="#1A4B7A" />
          <div>
            <strong style={{ fontSize: 15.5 }}>
              {isTr
                ? 'Birlikte Öğren & Bulut Senkronizasyonu'
                : 'Samen leren & Cloud Sync'}
            </strong>
            <p style={{ fontSize: 12.5, color: 'var(--ink-muted)', marginTop: 2 }}>
              {isTr
                ? 'İkiniz de aynı eşleşme kodunu girin (örn. nick-dodo): ilerlemeniz tüm cihazlarda senkronize olur ve birbirinizin puanını canlı görürsünüz!'
                : 'Vul samen dezelfde koppelcode in (bijv. nick-dodo): jullie voortgang synct automatisch op elk apparaat én jullie zien elkaars voortgang live!'}
            </p>
          </div>
        </div>

        <form
          onSubmit={handleSubmit}
          style={{ display: 'flex', gap: 8, marginTop: 12, flexWrap: 'wrap' }}
        >
          <input
            type="text"
            className="search-input"
            style={{ paddingLeft: 16, flex: 1, minWidth: 180 }}
            placeholder={isTr ? 'Eşleşme kodu (örn. nick-dodo)...' : 'Koppelcode (bijv. nick-dodo)...'}
            value={inputCode}
            onChange={(e) => setInputCode(e.target.value)}
          />
          <button type="submit" className="btn-coral" style={{ padding: '10px 18px' }}>
            <Link2 size={15} /> {isTr ? 'Bağlan' : 'Koppel'}
          </button>
          {coupleCode && (
            <button
              type="button"
              className="btn-soft"
              onClick={() => setEditing(false)}
            >
              {isTr ? 'İptal' : 'Annuleer'}
            </button>
          )}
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
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <Heart size={18} fill="#FF7862" color="#1F1E1C" />
          <strong style={{ fontSize: 16 }}>
            {isTr ? 'Birlikte İlerleme' : 'Samen Leren'}
          </strong>
          <span
            className="mono-label"
            style={{
              background:
                syncStatus === 'synced'
                  ? 'var(--mint-soft)'
                  : syncStatus === 'error'
                  ? 'var(--coral-soft)'
                  : 'var(--yellow-soft)',
              color: syncStatus === 'synced' ? '#1F5E34' : 'var(--ink)',
              padding: '3px 9px',
              borderRadius: 999,
              fontWeight: 700,
            }}
          >
            {syncStatus === 'synced'
              ? `● LIVE • ${coupleCode}`
              : syncStatus === 'error'
              ? 'OFFLINE'
              : 'SYNC...'}
          </span>
        </div>

        <div style={{ display: 'flex', gap: 6 }}>
          <button
            className="btn-soft"
            style={{ padding: '5px 10px', fontSize: 11.5 }}
            onClick={() => {
              setInputCode(coupleCode);
              setEditing(true);
            }}
          >
            {isTr ? 'Kod değiştir' : 'Code wijzigen'}
          </button>
          <button
            className="btn-soft"
            style={{ padding: '5px 10px', fontSize: 11.5 }}
            onClick={onDisconnect}
            title={isTr ? 'Bağlantıyı kes' : 'Ontkoppelen'}
          >
            <Unlink size={13} />
          </button>
        </div>
      </div>

      {/* Side-by-side Ready-style pastel cards */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(2, 1fr)',
          gap: 12,
        }}
      >
        {/* MY CARD (Soft Sky Blue) */}
        <div
          style={{
            background: '#B5DBFF',
            borderRadius: 24,
            padding: '16px 14px',
            border: '1.5px solid rgba(31, 30, 28, 0.12)',
            textAlign: 'center',
          }}
        >
          <span className="mono-label" style={{ color: '#1A4B7A', fontWeight: 700 }}>
            {isTr ? 'SEN • 🇳🇱 HOLLANDACA' : 'JIJ • 🇹🇷 TURKS'}
          </span>
          <div className="serif-title" style={{ fontSize: 22, marginTop: 4 }}>
            {myProgress.userName || (isTr ? 'Sen' : 'Jij')}
          </div>
          <div
            style={{
              display: 'flex',
              justifyContent: 'center',
              gap: 8,
              marginTop: 10,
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
          <div style={{ fontSize: 12.5, fontWeight: 700, marginTop: 10 }}>
            {myProgress.learnedWordIds.length}{' '}
            {isTr ? 'kelime' : 'woorden'} • Lvl {myLevel.level}
          </div>
        </div>

        {/* PARTNER CARD (Sunny Butter Yellow) */}
        <div
          style={{
            background: '#FFD970',
            borderRadius: 24,
            padding: '16px 14px',
            border: '1.5px solid rgba(31, 30, 28, 0.12)',
            textAlign: 'center',
          }}
        >
          <span className="mono-label" style={{ color: '#7A5400', fontWeight: 700 }}>
            {isTr ? 'PARTNER • 🇹🇷 TÜRKÇE' : 'PARTNER • 🇳🇱 NEDERLANDS'}
          </span>
          {partnerProgress ? (
            <>
              <div className="serif-title" style={{ fontSize: 22, marginTop: 4 }}>
                {partnerProgress.userName || 'Partner'}
              </div>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'center',
                  gap: 8,
                  marginTop: 10,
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
              <div style={{ fontSize: 12.5, fontWeight: 700, marginTop: 10 }}>
                {partnerProgress.learnedWordIds.length}{' '}
                {isTr ? 'kelime' : 'woorden'} • Lvl {partnerLevel?.level || 1}
              </div>
            </>
          ) : (
            <div style={{ marginTop: 12 }}>
              <div className="serif-title" style={{ fontSize: 18 }}>
                {isTr ? 'Partner bekleniyor...' : 'Wacht op partner...'}
              </div>
              <p style={{ fontSize: 12, color: 'rgba(31,30,28,0.75)', marginTop: 6 }}>
                {isTr
                  ? `Diğer cihazda "${coupleCode}" kodunu girin!`
                  : `Vul "${coupleCode}" in op het andere apparaat!`}
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Social Learning: Live Love/Word Note between Partners! */}
      {latestNote && (
        <div
          style={{
            marginTop: 12,
            background: '#FFFFFF',
            border: '1.5px solid var(--border-soft)',
            borderRadius: 18,
            padding: '11px 14px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 10,
          }}
        >
          <div>
            <span className="mono-label" style={{ fontSize: 10 }}>
              💌 {latestNote.fromName}
            </span>
            <div style={{ fontWeight: 700, fontSize: 14.5, marginTop: 2 }}>
              {latestNote.targetText}
            </div>
            {latestNote.nativeText && (
              <div style={{ fontSize: 12.5, color: 'var(--ink-muted)' }}>
                {latestNote.nativeText}
              </div>
            )}
          </div>
          <button
            type="button"
            onClick={() =>
              speakText(
                latestNote.targetText,
                latestNote.fromDir === 'nl-tr' ? 'nl' : 'tr'
              )
            }
            aria-label="Luister berichtje"
            style={{
              width: 34,
              height: 34,
              borderRadius: '50%',
              background: 'var(--bg-cream)',
              border: '1.5px solid var(--border-ink)',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
            }}
          >
            <Volume2 size={15} />
          </button>
        </div>
      )}

      {onSendNote && (
        <div style={{ marginTop: 10 }}>
          {!showSendBox ? (
            <button
              type="button"
              className="btn-soft"
              style={{ width: '100%', padding: '8px 12px', fontSize: 12.5 }}
              onClick={() => setShowSendBox(true)}
            >
              💌 {isTr ? 'Partnerine Türkçe bir cümle gönder' : 'Stuur je partner een Nederlands zinnetje'}
            </button>
          ) : (
            <div
              style={{
                background: 'var(--bg-cream)',
                borderRadius: 18,
                padding: 12,
                border: '1px solid var(--border-soft)',
              }}
            >
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 8 }}>
                {quickNotes.map((q) => (
                  <button
                    key={q.target}
                    type="button"
                    className="quick-chip"
                    style={{ fontSize: 11.5, padding: '5px 10px' }}
                    onClick={() => {
                      onSendNote(q.target, q.native);
                      setShowSendBox(false);
                    }}
                  >
                    {q.target}
                  </button>
                ))}
              </div>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!noteTarget.trim()) return;
                  onSendNote(noteTarget.trim(), noteNative.trim());
                  setNoteTarget('');
                  setNoteNative('');
                  setShowSendBox(false);
                }}
                style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}
              >
                <input
                  type="text"
                  className="search-input"
                  style={{ paddingLeft: 12, flex: 1, minWidth: 140, padding: '8px 12px' }}
                  placeholder={isTr ? 'Türkçe cümle...' : 'Nederlands zinnetje...'}
                  value={noteTarget}
                  onChange={(e) => setNoteTarget(e.target.value)}
                />
                <input
                  type="text"
                  className="search-input"
                  style={{ paddingLeft: 12, flex: 1, minWidth: 120, padding: '8px 12px' }}
                  placeholder={isTr ? 'Hollandaca çeviri (opsiyonel)' : 'Turkse vertaling (optioneel)'}
                  value={noteNative}
                  onChange={(e) => setNoteNative(e.target.value)}
                />
                <button type="submit" className="btn-dark" style={{ padding: '8px 14px' }}>
                  <Send size={14} />
                </button>
              </form>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
