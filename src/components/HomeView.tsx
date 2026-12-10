import React, { useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Layers,
  Mic,
  Sparkles,
  Volume2,
} from 'lucide-react';
import { CATEGORIES, DAILY_QUESTS, VOCAB_ITEMS } from '../data/curriculum';
import { CategoryId, CefrLevel, LearnMode, UserProgress } from '../types';
import { LaleMascot } from './LaleMascot';
import { WordIllustration } from './WordIllustration';
import { speakTurkish } from '../utils/speech';

interface HomeViewProps {
  progress: UserProgress;
  onJumpToLearn: (categoryId: CategoryId, mode: LearnMode) => void;
  onOpenConversations: () => void;
  onClaimQuest: (questId: string, xp: number) => void;
  onListenAudio: () => void;
}

export const HomeView: React.FC<HomeViewProps> = ({
  progress,
  onJumpToLearn,
  onOpenConversations,
  onClaimQuest,
  onListenAudio,
}) => {
  const [levelFilter, setLevelFilter] = useState<'ALL' | CefrLevel>('ALL');

  const hour = new Date().getHours();
  const greeting =
    hour < 12 ? 'Goedemorgen' : hour < 18 ? 'Goedemiddag' : 'Goedenavond';
  const displayName = progress.userName || 'vriend';

  const dayIndex = new Date().getDate() % VOCAB_ITEMS.length;
  const wordOfTheDay = VOCAB_ITEMS[dayIndex];
  const wotdCategory = CATEGORIES.find((c) => c.id === wordOfTheDay.categoryId);

  const getQuestCount = (type: string) => {
    switch (type) {
      case 'learn_words':
        return progress.dailyCounts.wordsLearned;
      case 'flashcards':
        return progress.dailyCounts.flashcardsDone;
      case 'speak':
        return progress.dailyCounts.spokenDone;
      default:
        return progress.dailyCounts.audioListened;
    }
  };

  const completedQuestsCount = DAILY_QUESTS.filter(
    (q) => getQuestCount(q.type) >= q.target
  ).length;

  const companionLine =
    completedQuestsCount === DAILY_QUESTS.length
      ? `Wauw ${displayName}, je hebt alle dagopdrachten al gehaald! Harika! 🎉`
      : progress.learnedWordIds.length === 0
      ? `Wat gaan we vandaag leren? We hebben ${VOCAB_ITEMS.length} woorden en zinnen klaarstaan van A1 tot B1!`
      : `Je kent al ${progress.learnedWordIds.length} van de ${VOCAB_ITEMS.length} woorden! Wat gaan we vandaag samen oefenen?`;

  const visibleCategories =
    levelFilter === 'ALL'
      ? CATEGORIES
      : CATEGORIES.filter((c) => c.level === levelFilter);

  return (
    <div>
      {/* Top Hero Row: 2 columns on desktop, stacked on mobile */}
      <div className="home-top-grid">
        {/* Conversational Companion Card */}
        <section className="companion-card">
          <div className="companion-row">
            <LaleMascot
              mood={completedQuestsCount === DAILY_QUESTS.length ? 'celebrating' : 'happy'}
              size={84}
            />
            <div className="speech-bubble">
              <span className="mono-label">LALE • JOUW TAALMAATJE</span>
              <h1>
                {greeting}, {displayName}!
              </h1>
              <p>{companionLine}</p>
            </div>
          </div>

          <div className="quick-replies">
            <button
              className="quick-chip primary"
              onClick={() => onJumpToLearn('meest-gebruikt', 'les')}
            >
              <BookOpen size={14} /> Start met plaatjes
            </button>
            <button
              className="quick-chip"
              onClick={() => onJumpToLearn('meest-gebruikt', 'quiz')}
            >
              <Sparkles size={14} /> Quiz & typen
            </button>
            <button
              className="quick-chip"
              onClick={onOpenConversations}
            >
              <Layers size={14} /> Gesprek (Bakkerij)
            </button>
            <button
              className="quick-chip"
              onClick={() => onJumpToLearn('gesprekken', 'spreken')}
            >
              <Mic size={14} /> Spreek in
            </button>
          </div>
        </section>

        {/* Word of the Day */}
        <div className="wotd-card">
          <WordIllustration
            name={wordOfTheDay.illustration}
            emoji={wordOfTheDay.emoji}
            bg={wotdCategory?.color}
            size={88}
          />
          <div style={{ flex: 1 }}>
            <span className="mono-label">WOORD VAN VANDAAG</span>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 4 }}>
              <span className="serif-title" style={{ fontSize: 28 }}>
                {wordOfTheDay.turkish}
              </span>
              <button
                onClick={() => {
                  speakTurkish(wordOfTheDay.turkish);
                  onListenAudio();
                }}
                aria-label="Luister uitspraak"
                style={{
                  width: 34,
                  height: 34,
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
            <div style={{ fontSize: 16, fontWeight: 700, marginTop: 2 }}>
              {wordOfTheDay.dutch}
            </div>
            <div className="mono-label" style={{ marginTop: 4 }}>
              uitspraak: {wordOfTheDay.phonetic}
            </div>
          </div>
        </div>
      </div>

      {/* Daily Mini-Assignments */}
      <div className="section-head">
        <h2>Dagelijkse opdrachten</h2>
        <span className="mono-label">
          {completedQuestsCount}/{DAILY_QUESTS.length} KLAAR
        </span>
      </div>
      <div className="quest-list">
        {DAILY_QUESTS.map((quest) => {
          const current = Math.min(quest.target, getQuestCount(quest.type));
          const isDone = current >= quest.target;
          const isClaimed = progress.dailyCounts.claimedQuestIds.includes(quest.id);
          const pct = Math.round((current / quest.target) * 100);

          return (
            <div
              key={quest.id}
              className={`quest-card ${isDone ? 'completed' : ''}`}
            >
              <div style={{ flex: 1 }}>
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 8,
                  }}
                >
                  <strong style={{ fontSize: 14.5 }}>{quest.title}</strong>
                  <span
                    className="mono-label"
                    style={{
                      color: isDone ? '#1F5E34' : '#B03520',
                      fontWeight: 700,
                      whiteSpace: 'nowrap',
                      flexShrink: 0,
                    }}
                  >
                    +{quest.xpReward} XP
                  </span>
                </div>
                <p
                  style={{
                    fontSize: 12.5,
                    color: 'var(--ink-muted)',
                    marginTop: 2,
                  }}
                >
                  {quest.description} ({current}/{quest.target})
                </p>
                <div className="quest-bar-wrap">
                  <div
                    className="quest-bar-fill"
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>

              {isDone && !isClaimed ? (
                <button
                  className="btn-coral"
                  style={{ padding: '8px 13px', fontSize: 12.5 }}
                  onClick={() => onClaimQuest(quest.id, quest.xpReward)}
                >
                  <Sparkles size={14} /> Claim
                </button>
              ) : isClaimed ? (
                <CheckCircle2 size={24} color="#2E8B57" />
              ) : (
                <button
                  className="btn-dark"
                  style={{ padding: '8px 13px', fontSize: 12.5 }}
                  onClick={() =>
                    onJumpToLearn(
                      quest.actionCategory || 'meest-gebruikt',
                      quest.actionMode || 'les'
                    )
                  }
                >
                  Start <ArrowRight size={13} />
                </button>
              )}
            </div>
          );
        })}
      </div>

      {/* Categories Grid with A1 / A2 / B1 Fluency Path */}
      <div className="section-head">
        <div>
          <h2>Kies een categorie</h2>
          <p style={{ fontSize: 13, color: 'var(--ink-muted)', marginTop: 2 }}>
            {CATEGORIES.length} thema&apos;s • {VOCAB_ITEMS.length} woorden & zinnen van 0 naar vloeiend
          </p>
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
          {(['ALL', 'A1', 'A2', 'B1'] as const).map((lvl) => (
            <button
              key={lvl}
              className={`quick-chip ${levelFilter === lvl ? 'primary' : ''}`}
              style={{ padding: '6px 12px', fontSize: 12 }}
              onClick={() => setLevelFilter(lvl)}
            >
              {lvl === 'ALL'
                ? `Alles (${CATEGORIES.length})`
                : lvl === 'A1'
                ? 'A1 Basis'
                : lvl === 'A2'
                ? 'A2 Dagelijks'
                : 'B1 Vloeiend'}
            </button>
          ))}
        </div>
      </div>

      <div className="category-grid">
        {visibleCategories.map((cat) => {
          const catWords = VOCAB_ITEMS.filter((w) => w.categoryId === cat.id);
          const learnedInCat = catWords.filter((w) =>
            progress.learnedWordIds.includes(w.id)
          ).length;
          const sampleWord = catWords[0];

          return (
            <button
              key={cat.id}
              className="category-tile"
              style={{ background: cat.color }}
              onClick={() => onJumpToLearn(cat.id, 'les')}
            >
              <div>
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 6,
                  }}
                >
                  <span
                    className="mono-label"
                    style={{
                      color: cat.accentText,
                      fontWeight: 700,
                      background: 'rgba(255,255,255,0.55)',
                      padding: '2px 7px',
                      borderRadius: 999,
                    }}
                  >
                    {cat.level}
                  </span>
                  <span
                    className="mono-label"
                    style={{ color: cat.accentText, fontWeight: 700 }}
                  >
                    {learnedInCat}/{catWords.length}
                  </span>
                </div>
                <h3>{cat.name}</h3>
                <p
                  style={{
                    fontSize: 12.5,
                    color: 'rgba(31, 30, 28, 0.78)',
                    marginTop: 4,
                    lineHeight: 1.35,
                  }}
                >
                  {cat.shortDesc}
                </p>
              </div>
              {sampleWord && (
                <div style={{ alignSelf: 'flex-end', marginTop: 8 }}>
                  <WordIllustration
                    name={sampleWord.illustration}
                    emoji={sampleWord.emoji}
                    bg={cat.softBg}
                    size={58}
                  />
                </div>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
};
