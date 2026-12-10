import React, { useState } from 'react';
import { Cloud, Flame, Heart, Link2, Unlink, Zap } from 'lucide-react';
import { LearningDirection, UserProgress } from '../types';
import { getLevelInfo } from '../utils/storage';
import { normalizeCoupleCode } from '../utils/firebaseSync';

interface PartnerSyncCardProps {
  direction: LearningDirection;
  coupleCode: string;
  syncStatus: 'idle' | 'connecting' | 'synced' | 'error';
  myProgress: UserProgress;
  partnerProgress: UserProgress | null;
  onConnectCode: (code: string) => void;
  onDisconnect: () => void;
}

export const PartnerSyncCard: React.FC<PartnerSyncCardProps> = ({
  direction,
  coupleCode,
  syncStatus,
  myProgress,
  partnerProgress,
  onConnectCode,
  onDisconnect,
}) => {
  const [inputCode, setInputCode] = useState(coupleCode || '');
  const [editing, setEditing] = useState(!coupleCode);
  const isTr = direction === 'tr-nl';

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
    </div>
  );
};
