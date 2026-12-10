import React, { useEffect, useState } from 'react';
import {
  BarChart3,
  BookOpen,
  Flame,
  Home,
  ListChecks,
  MessageCircle,
  Sparkles,
  Zap,
} from 'lucide-react';
import { CategoryId, LearnMode, TabId, UserProgress } from './types';
import { getLevelInfo, loadProgress, requestPersistentStorage, saveProgress } from './utils/storage';
import { VOCAB_ITEMS } from './data/curriculum';
import { LaleMascot } from './components/LaleMascot';
import { HomeView } from './components/HomeView';
import { LearnView } from './components/LearnView';
import { ConversationView } from './components/ConversationView';
import { WordListView } from './components/WordListView';
import { ProgressView } from './components/ProgressView';

export function App() {
  const [progress, setProgress] = useState<UserProgress>(() => loadProgress());
  const [activeTab, setActiveTab] = useState<TabId>('vandaag');
  const [selectedCategory, setSelectedCategory] = useState<CategoryId>('meest-gebruikt');
  const [selectedMode, setSelectedMode] = useState<LearnMode>('les');
  const [toast, setToast] = useState<string | null>(null);
  const [nameInput, setNameInput] = useState(progress.userName || '');

  useEffect(() => {
    requestPersistentStorage();
  }, []);

  useEffect(() => {
    saveProgress(progress);
  }, [progress]);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => {
      setToast((curr) => (curr === msg ? null : curr));
    }, 2400);
  };

  const handleJumpToLearn = (cat: CategoryId, mode: LearnMode) => {
    setSelectedCategory(cat);
    setSelectedMode(mode);
    setActiveTab('leren');
  };

  const handleMarkLearned = (wordId: string) => {
    setProgress((prev) => {
      const already = prev.learnedWordIds.includes(wordId);
      if (already) return prev;
      showToast('✨ +15 XP! Woord toegevoegd aan je lijst');
      return {
        ...prev,
        xp: prev.xp + 15,
        learnedWordIds: [...prev.learnedWordIds, wordId],
        dailyCounts: {
          ...prev.dailyCounts,
          wordsLearned: prev.dailyCounts.wordsLearned + 1,
        },
      };
    });
  };

  const handleFlashcardResult = (wordId: string, known: boolean) => {
    setProgress((prev) => {
      const learned =
        known && !prev.learnedWordIds.includes(wordId)
          ? [...prev.learnedWordIds, wordId]
          : prev.learnedWordIds;
      const xpAdd = known ? 10 : 3;
      showToast(known ? '🎉 +10 XP! Goed onthouden!' : '👍 +3 XP! We oefenen hem later nog eens');
      return {
        ...prev,
        xp: prev.xp + xpAdd,
        learnedWordIds: learned,
        dailyCounts: {
          ...prev.dailyCounts,
          flashcardsDone: prev.dailyCounts.flashcardsDone + 1,
        },
      };
    });
  };

  const handleSpokenSuccess = (wordId: string) => {
    setProgress((prev) => {
      const spoken = prev.spokenWordIds.includes(wordId)
        ? prev.spokenWordIds
        : [...prev.spokenWordIds, wordId];
      showToast('🎤 +20 XP! Super uitgesproken!');
      return {
        ...prev,
        xp: prev.xp + 20,
        spokenWordIds: spoken,
        dailyCounts: {
          ...prev.dailyCounts,
          spokenDone: prev.dailyCounts.spokenDone + 1,
        },
      };
    });
  };

  const handleListenAudio = () => {
    setProgress((prev) => ({
      ...prev,
      dailyCounts: {
        ...prev.dailyCounts,
        audioListened: prev.dailyCounts.audioListened + 1,
      },
    }));
  };

  const handleClaimQuest = (questId: string, xpReward: number) => {
    setProgress((prev) => {
      if (prev.dailyCounts.claimedQuestIds.includes(questId)) return prev;
      showToast(`🏆 Dagopdracht voltooid! +${xpReward} XP`);
      return {
        ...prev,
        xp: prev.xp + xpReward,
        dailyCounts: {
          ...prev.dailyCounts,
          claimedQuestIds: [...prev.dailyCounts.claimedQuestIds, questId],
        },
      };
    });
  };

  const handleCompleteConversation = (_scenarioId: string, xpReward: number) => {
    setProgress((prev) => {
      showToast(`💬 Gesprek voltooid! +${xpReward} XP`);
      return {
        ...prev,
        xp: prev.xp + xpReward,
      };
    });
  };

  const handleFinishOnboarding = (e: React.FormEvent) => {
    e.preventDefault();
    setProgress((prev) => ({
      ...prev,
      userName: nameInput.trim() || 'Vriend',
      onboarded: true,
    }));
  };

  const levelInfo = getLevelInfo(progress.xp);
  const fluencyPct = Math.round(
    (progress.learnedWordIds.length / VOCAB_ITEMS.length) * 100
  );

  const navItems: { id: TabId; label: string; shortLabel: string; icon: React.ElementType }[] = [
    { id: 'vandaag', label: 'Vandaag', shortLabel: 'Vandaag', icon: Home },
    { id: 'leren', label: 'Leren', shortLabel: 'Leren', icon: BookOpen },
    { id: 'gesprek', label: 'Gesprekken', shortLabel: 'Gesprek', icon: MessageCircle },
    { id: 'woorden', label: 'Woordenlijst', shortLabel: 'Woorden', icon: ListChecks },
    { id: 'voortgang', label: 'Voortgang', shortLabel: 'Score', icon: BarChart3 },
  ];

  return (
    <div className="app-shell">
      {/* XP Toast */}
      {toast && (
        <div className="xp-toast">
          <Sparkles size={15} color="#FFD466" />
          {toast}
        </div>
      )}

      {/* Friendly Onboarding Modal */}
      {!progress.onboarded && (
        <div className="onboarding-overlay">
          <form className="onboarding-card" onSubmit={handleFinishOnboarding}>
            <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 12 }}>
              <LaleMascot mood="happy" size={110} />
            </div>
            <span className="mono-label">MERHABA • WELKOM</span>
            <h1 className="serif-title" style={{ fontSize: 30, marginTop: 4 }}>
              Hoi! Ik ben Dodo
            </h1>
            <p
              style={{
                fontSize: 14.5,
                color: 'var(--ink-muted)',
                marginTop: 8,
                lineHeight: 1.45,
              }}
            >
              Samen bouwen we van 0 naar vloeiend Turks — met {VOCAB_ITEMS.length}+ woorden,
              plaatjes, audio, flashcards en spreek-oefeningen. Hoe mag ik je noemen?
            </p>
            <input
              type="text"
              className="search-input"
              style={{ paddingLeft: 18, marginTop: 18, textAlign: 'center' }}
              placeholder="Jouw naam..."
              value={nameInput}
              onChange={(e) => setNameInput(e.target.value)}
              autoFocus
            />
            <button
              type="submit"
              className="btn-coral"
              style={{ width: '100%', marginTop: 14, padding: '14px' }}
            >
              Laten we beginnen!
            </button>
          </form>
        </div>
      )}

      {/* DESKTOP SIDEBAR (Web Version >= 900px) */}
      <aside className="desktop-sidebar" aria-label="Hoofdmenu">
        <div>
          <div className="brand-mark">
            <LaleMascot mood="happy" size={42} />
            <div>
              <div className="brand-title">Dodo</div>
              <div className="mono-label" style={{ fontSize: 10 }}>
                TURKS TAALMAATJE
              </div>
            </div>
          </div>

          <nav className="sidebar-nav">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  className={`sidebar-nav-btn ${activeTab === item.id ? 'active' : ''}`}
                  onClick={() => setActiveTab(item.id)}
                >
                  <Icon size={19} />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        {/* Sidebar Fluency & Stats Card */}
        <div className="sidebar-stats-card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div className="stat-pill streak" style={{ padding: '4px 10px', fontSize: 12 }}>
              <Flame size={13} fill="#FF7862" /> {progress.streak}d
            </div>
            <div className="stat-pill xp" style={{ padding: '4px 10px', fontSize: 12 }}>
              <Zap size={13} fill="#FFD466" /> {progress.xp} XP
            </div>
          </div>
          <div style={{ marginTop: 12 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12.5 }}>
              <strong>Level {levelInfo.level}</strong>
              <span className="mono-label">{fluencyPct}%</span>
            </div>
            <div style={{ fontSize: 12, color: 'var(--ink-muted)', marginTop: 2 }}>
              {progress.learnedWordIds.length} / {VOCAB_ITEMS.length} woorden geleerd
            </div>
            <div className="quest-bar-wrap" style={{ marginTop: 8 }}>
              <div
                className="quest-bar-fill"
                style={{ width: `${Math.max(fluencyPct, 3)}%`, background: 'var(--coral)' }}
              />
            </div>
          </div>
        </div>
      </aside>

      {/* MOBILE TOP HEADER (< 900px) */}
      <header className="top-bar">
        <div className="brand-mark">
          <LaleMascot mood="happy" size={34} />
          <span className="brand-title">Dodo</span>
        </div>
        <div className="header-pills">
          <div className="stat-pill streak" title="Dagen op rij">
            <Flame size={14} fill="#FF7862" />
            {progress.streak}
          </div>
          <div className="stat-pill xp" title="Jouw XP punten">
            <Zap size={14} fill="#FFD466" />
            {progress.xp} XP
          </div>
        </div>
      </header>

      {/* MAIN CONTENT */}
      <main className="main-content">
        {activeTab === 'vandaag' && (
          <HomeView
            progress={progress}
            onJumpToLearn={handleJumpToLearn}
            onOpenConversations={() => setActiveTab('gesprek')}
            onClaimQuest={handleClaimQuest}
            onListenAudio={handleListenAudio}
          />
        )}

        {activeTab === 'leren' && (
          <LearnView
            selectedCategory={selectedCategory}
            selectedMode={selectedMode}
            progress={progress}
            onSelectCategory={setSelectedCategory}
            onSelectMode={setSelectedMode}
            onMarkLearned={handleMarkLearned}
            onFlashcardResult={handleFlashcardResult}
            onSpokenSuccess={handleSpokenSuccess}
            onListenAudio={handleListenAudio}
          />
        )}

        {activeTab === 'gesprek' && (
          <ConversationView
            onCompleteConversation={handleCompleteConversation}
            onListenAudio={handleListenAudio}
          />
        )}

        {activeTab === 'woorden' && (
          <WordListView
            progress={progress}
            onStartLearning={() => handleJumpToLearn('meest-gebruikt', 'les')}
            onListenAudio={handleListenAudio}
            onMarkLearned={handleMarkLearned}
          />
        )}

        {activeTab === 'voortgang' && (
          <ProgressView
            progress={progress}
            onRestoreProgress={(restored) => {
              setProgress(restored);
              showToast('✅ Voortgang succesvol hersteld!');
            }}
          />
        )}
      </main>

      {/* MOBILE FLOATING BOTTOM NAV (< 900px) */}
      <div className="bottom-nav-wrap">
        <nav className="bottom-nav" aria-label="Mobiele navigatie">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                className={`nav-item ${activeTab === item.id ? 'active' : ''}`}
                onClick={() => setActiveTab(item.id)}
              >
                <Icon size={18} />
                <span>{item.shortLabel}</span>
              </button>
            );
          })}
        </nav>
      </div>
    </div>
  );
}

export default App;
