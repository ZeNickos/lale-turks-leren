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
import {
  CATEGORIES,
  getDailyQuestsForDirection,
  getVocabForDirection,
} from '../data/curriculum';
import {
  CategoryId,
  CefrLevel,
  LearningDirection,
  LearnMode,
  UserProgress,
} from '../types';
import { LaleMascot } from './LaleMascot';
import { WordIllustration } from './WordIllustration';
import { PartnerSyncCard } from './PartnerSyncCard';
import { speakText } from '../utils/speech';
import {
  getCategoryDisplay,
  getTargetLangCode,
  getUiText,
  resolveVocabItem,
} from '../utils/i18n';

interface HomeViewProps {
  direction: LearningDirection;
  progress: UserProgress;
  coupleCode: string;
  syncStatus: 'idle' | 'connecting' | 'synced' | 'error';
  partnerProgress: UserProgress | null;
  onConnectCode: (code: string) => void;
  onDisconnectCode: () => void;
  onJumpToLearn: (categoryId: CategoryId, mode: LearnMode) => void;
  onOpenConversations: () => void;
  onClaimQuest: (questId: string, xp: number) => void;
  onListenAudio: () => void;
}

export const HomeView: React.FC<HomeViewProps> = ({
  direction,
  progress,
  coupleCode,
  syncStatus,
  partnerProgress,
  onConnectCode,
  onDisconnectCode,
  onJumpToLearn,
  onOpenConversations,
  onClaimQuest,
  onListenAudio,
}) => {
  const [levelFilter, setLevelFilter] = useState<'ALL' | CefrLevel>('ALL');
  const ui = getUiText(direction);
  const targetLang = getTargetLangCode(direction);
  const vocabList = getVocabForDirection(direction);
  const quests = getDailyQuestsForDirection(direction);

  const hour = new Date().getHours();
  const greeting =
    hour < 12
      ? ui.greetings.morning
      : hour < 18
      ? ui.greetings.afternoon
      : ui.greetings.evening;
  const displayName = progress.userName || ui.greetings.friend;

  const dayIndex = new Date().getDate() % vocabList.length;
  const wordOfTheDayRaw = vocabList[dayIndex];
  const wordOfTheDay = resolveVocabItem(wordOfTheDayRaw, direction);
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

  const completedQuestsCount = quests.filter(
    (q) => getQuestCount(q.type) >= q.target
  ).length;

  const companionLine =
    completedQuestsCount === quests.length
      ? ui.home.allQuestsDone(displayName)
      : progress.learnedWordIds.length === 0
      ? ui.home.zeroWords(vocabList.length)
      : ui.home.someWords(progress.learnedWordIds.length, vocabList.length);

  const visibleCategories =
    levelFilter === 'ALL'
      ? CATEGORIES
      : CATEGORIES.filter((c) => c.level === levelFilter);

  return (
    <div>
      {/* Top Hero Row */}
      <div className="home-top-grid">
        <section className="companion-card">
          <div className="companion-row">
            <LaleMascot
              mood={completedQuestsCount === quests.length ? 'celebrating' : 'happy'}
              size={84}
            />
            <div className="speech-bubble">
              <span className="mono-label">{ui.home.mascotBadge}</span>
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
              <BookOpen size={14} /> {ui.home.quickPictures}
            </button>
            <button
              className="quick-chip"
              onClick={() => onJumpToLearn('meest-gebruikt', 'quiz')}
            >
              <Sparkles size={14} /> {ui.home.quickQuiz}
            </button>
            <button className="quick-chip" onClick={onOpenConversations}>
              <Layers size={14} /> {ui.home.quickChat}
            </button>
            <button
              className="quick-chip"
              onClick={() => onJumpToLearn('gesprekken', 'spreken')}
            >
              <Mic size={14} /> {ui.home.quickSpeak}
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
            <span className="mono-label">{ui.home.wotdLabel}</span>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 4 }}>
              <span className="serif-title" style={{ fontSize: 28 }}>
                {wordOfTheDay.target}
              </span>
              <button
                onClick={() => {
                  speakText(wordOfTheDay.target, targetLang);
                  onListenAudio();
                }}
                aria-label={ui.learn.listenPronunciation}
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
              {wordOfTheDay.native}
            </div>
            <div className="mono-label" style={{ marginTop: 4 }}>
              {ui.home.pronunciation}: {wordOfTheDay.phonetic}
            </div>
          </div>
        </div>
      </div>

      {/* Live Partner Progress & Cloud Sync Card */}
      <PartnerSyncCard
        direction={direction}
        coupleCode={coupleCode}
        syncStatus={syncStatus}
        myProgress={progress}
        partnerProgress={partnerProgress}
        onConnectCode={onConnectCode}
        onDisconnect={onDisconnectCode}
      />

      {/* Daily Mini-Assignments */}
      <div className="section-head">
        <h2>{ui.home.dailyQuests}</h2>
        <span className="mono-label">
          {ui.home.doneCount(completedQuestsCount, quests.length)}
        </span>
      </div>
      <div className="quest-list">
        {quests.map((quest) => {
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
                  <div className="quest-bar-fill" style={{ width: `${pct}%` }} />
                </div>
              </div>

              {isDone && !isClaimed ? (
                <button
                  className="btn-coral"
                  style={{ padding: '8px 13px', fontSize: 12.5 }}
                  onClick={() => onClaimQuest(quest.id, quest.xpReward)}
                >
                  <Sparkles size={14} /> {ui.home.claim}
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
                  {ui.home.start} <ArrowRight size={13} />
                </button>
              )}
            </div>
          );
        })}
      </div>

      {/* Categories Grid */}
      <div className="section-head">
        <div>
          <h2>{ui.home.chooseCategory}</h2>
          <p style={{ fontSize: 13, color: 'var(--ink-muted)', marginTop: 2 }}>
            {ui.home.categoryMeta(CATEGORIES.length, vocabList.length)}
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
                ? ui.home.filterAll(CATEGORIES.length)
                : lvl === 'A1'
                ? ui.home.filterA1
                : lvl === 'A2'
                ? ui.home.filterA2
                : ui.home.filterB1}
            </button>
          ))}
        </div>
      </div>

      <div className="category-grid">
        {visibleCategories.map((cat) => {
          const catDisp = getCategoryDisplay(cat, direction);
          const catWords = vocabList.filter((w) => w.categoryId === cat.id);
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
                <h3>{catDisp.title}</h3>
                <p
                  style={{
                    fontSize: 12.5,
                    color: 'rgba(31, 30, 28, 0.78)',
                    marginTop: 4,
                    lineHeight: 1.35,
                  }}
                >
                  {catDisp.shortDesc}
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
