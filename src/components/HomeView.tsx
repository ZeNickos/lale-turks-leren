import React, { useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Brain,
  CheckCircle2,
  GraduationCap,
  Layers,
  Mic,
  Sparkles,
  Volume2,
  X,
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
  PartnerNote,
  UserProgress,
} from '../types';
import { LaleMascot } from './LaleMascot';
import { WordIllustration } from './WordIllustration';
import { PartnerSyncCard } from './PartnerSyncCard';
import { speakText } from '../utils/speech';
import { getDueSrsWordIds } from '../utils/storage';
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
  latestNote: PartnerNote | null;
  onConnectCode: (code: string) => void;
  onDisconnectCode: () => void;
  onSendPartnerNote: (targetText: string, nativeText: string) => void;
  onSrsReview: (wordId: string, remembered: boolean) => void;
  onJumpToLearn: (categoryId: CategoryId, mode: LearnMode) => void;
  onOpenGrammar: () => void;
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
  latestNote,
  onConnectCode,
  onDisconnectCode,
  onSendPartnerNote,
  onSrsReview,
  onJumpToLearn,
  onOpenGrammar,
  onOpenConversations,
  onClaimQuest,
  onListenAudio,
}) => {
  const [levelFilter, setLevelFilter] = useState<'ALL' | CefrLevel>('ALL');
  const [srsOpen, setSrsOpen] = useState(false);
  const [srsFlipped, setSrsFlipped] = useState(false);
  const isTr = direction === 'tr-nl';
  const ui = getUiText(direction);
  const targetLang = getTargetLangCode(direction);
  const vocabList = getVocabForDirection(direction);
  const quests = getDailyQuestsForDirection(direction);

  const SRS_DAILY_CAP = 25;
  const srsDoneToday = progress.dailyCounts.srsReviewsDone || 0;
  const srsRemainingBudget = Math.max(0, SRS_DAILY_CAP - srsDoneToday);
  const dueIds = getDueSrsWordIds(progress);
  const allDueWords = vocabList.filter((w) => dueIds.includes(w.id));
  const dueWords = allDueWords.slice(0, srsRemainingBudget);
  const srsCapReached = srsRemainingBudget === 0 && allDueWords.length > 0;
  const activeSrsWord = dueWords[0] ? resolveVocabItem(dueWords[0], direction) : null;
  const activeSrsCat = activeSrsWord
    ? CATEGORIES.find((c) => c.id === activeSrsWord.categoryId)
    : null;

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
              onClick={() => onJumpToLearn('meest-gebruikt', 'slimstampen')}
            >
              <Brain size={14} /> {isTr ? 'Akıllı Tekrar (20)' : 'SlimStampen (20)'}
            </button>
            <button
              className="quick-chip"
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
            <button className="quick-chip" onClick={onOpenGrammar}>
              <GraduationCap size={14} />{' '}
              {isTr ? 'Dil Bilgisi (0→Uzman)' : 'Grammatica (0→Expert)'}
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
        latestNote={latestNote}
        onConnectCode={onConnectCode}
        onDisconnect={onDisconnectCode}
        onSendNote={onSendPartnerNote}
      />

      {/* Smart SRS Spaced Repetition Card */}
      {progress.learnedWordIds.length > 0 && (
        <div
          className="companion-card"
          style={{
            marginTop: 14,
            background: dueWords.length > 0 ? 'var(--lavender-soft)' : 'var(--mint-soft)',
            borderColor: 'var(--border-ink)',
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
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <Brain size={24} color="#49308A" />
              <div>
                <strong style={{ fontSize: 15.5 }}>
                  {isTr
                    ? 'Aralıklı Tekrar (SRS Hafıza)'
                    : 'Slim Herhalen (SRS Geheugen)'}
                </strong>
                <p style={{ fontSize: 12.5, color: 'var(--ink-muted)', marginTop: 2 }}>
                  {srsCapReached
                    ? isTr
                      ? `Harika! Günlük ${SRS_DAILY_CAP} tekrar limitini tamamladın (zihin yorgunluğunu önlemek için). Yarın devam edelim!`
                      : `Top! Je hebt je gezonde daglimiet van ${SRS_DAILY_CAP} herhalingen gehaald (tegen review fatigue). Morgen weer verder!`
                    : dueWords.length > 0
                    ? isTr
                      ? `Bugünkü oturumda ${dueWords.length} kelime hazır (${srsDoneToday}/${SRS_DAILY_CAP} günlük limit${
                          allDueWords.length > dueWords.length
                            ? ` • toplam kuyruk: ${allDueWords.length}`
                            : ''
                        })`
                      : `Vandaag staan er ${dueWords.length} ${
                          dueWords.length === 1 ? 'woord' : 'woorden'
                        } klaar (${srsDoneToday}/${SRS_DAILY_CAP} daglimiet${
                          allDueWords.length > dueWords.length
                            ? ` • totaal wachtrij: ${allDueWords.length}`
                            : ''
                        })`
                    : isTr
                    ? 'Harika! Bugünkü tüm tekrarlarını bitirdin!'
                    : 'Top! Je hebt alle herhalingen voor vandaag al gedaan!'}
                </p>
              </div>
            </div>
            {dueWords.length > 0 && !srsOpen && (
              <button
                className="btn-coral"
                style={{ padding: '9px 16px', fontSize: 13 }}
                onClick={() => {
                  setSrsOpen(true);
                  setSrsFlipped(false);
                }}
              >
                {isTr ? `Tekrarı Başlat (${dueWords.length})` : `Start herhaling (${dueWords.length})`}
              </button>
            )}
            {srsOpen && (
              <button
                className="btn-soft"
                style={{ padding: '6px 10px' }}
                onClick={() => setSrsOpen(false)}
              >
                <X size={15} />
              </button>
            )}
          </div>

          {srsOpen && activeSrsWord && (
            <div
              style={{
                marginTop: 14,
                background: '#FFFFFF',
                borderRadius: 22,
                padding: '18px 16px',
                border: '1.5px solid var(--border-ink)',
                textAlign: 'center',
              }}
            >
              <span className="mono-label">
                {isTr
                  ? `OTURUMDA KALAN: ${dueWords.length} • BUGÜN: ${srsDoneToday}/${SRS_DAILY_CAP}`
                  : `NOG IN DEZE SESSIE: ${dueWords.length} • VANDAAG: ${srsDoneToday}/${SRS_DAILY_CAP}`}
              </span>
              <div style={{ display: 'flex', justifyContent: 'center', margin: '8px 0' }}>
                <WordIllustration
                  name={activeSrsWord.illustration}
                  emoji={activeSrsWord.emoji}
                  bg={activeSrsCat?.softBg}
                  size={84}
                />
              </div>
              <div className="serif-title" style={{ fontSize: 28 }}>
                {activeSrsWord.target}
              </div>
              <button
                className="btn-soft"
                style={{ marginTop: 8, padding: '6px 12px', fontSize: 12.5 }}
                onClick={() => {
                  speakText(activeSrsWord.target, targetLang);
                  onListenAudio();
                }}
              >
                <Volume2 size={14} /> {ui.learn.listen}
              </button>

              {!srsFlipped ? (
                <div style={{ marginTop: 14 }}>
                  <button
                    className="btn-dark"
                    style={{ width: '100%' }}
                    onClick={() => setSrsFlipped(true)}
                  >
                    {isTr ? 'Anlamını göster' : 'Toon betekenis'}
                  </button>
                </div>
              ) : (
                <div style={{ marginTop: 12 }}>
                  <div style={{ fontSize: 19, fontWeight: 700 }}>{activeSrsWord.native}</div>
                  <div className="mono-label" style={{ marginTop: 3 }}>
                    🗣️ {activeSrsWord.phonetic}
                  </div>
                  <div
                    style={{
                      display: 'grid',
                      gridTemplateColumns: '1fr 1fr',
                      gap: 8,
                      marginTop: 14,
                    }}
                  >
                    <button
                      className="btn-soft"
                      onClick={() => {
                        onSrsReview(activeSrsWord.id, false);
                        setSrsFlipped(false);
                      }}
                    >
                      {isTr ? 'Unuttum (yarın yine)' : 'Vergeten (morgen weer)'}
                    </button>
                    <button
                      className="btn-coral"
                      onClick={() => {
                        onSrsReview(activeSrsWord.id, true);
                        setSrsFlipped(false);
                      }}
                    >
                      {isTr ? 'Hatırladım! (+10 XP)' : 'Weet ik nog! (+10 XP)'}
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* Daily Mini-Assignments */}
      <div className="section-head">
        <h2>{ui.home.dailyQuests}</h2>
        <span className="mono-label">
          {ui.home.doneCount(completedQuestsCount, quests.length)}
        </span>
      </div>
      <div className="quest-list">
        {quests.map((quest, qIdx) => {
          const current = Math.min(quest.target, getQuestCount(quest.type));
          const isDone = current >= quest.target;
          const isClaimed = progress.dailyCounts.claimedQuestIds.includes(quest.id);
          const pct = Math.round((current / quest.target) * 100);
          const isFirstSpeak = qIdx === 0 && quest.type === 'speak';

          return (
            <div
              key={quest.id}
              className={`quest-card ${isDone ? 'completed' : ''}`}
              style={
                isFirstSpeak && !isDone
                  ? { background: 'var(--coral-soft)', borderColor: '#B03520' }
                  : undefined
              }
            >
              <div style={{ flex: 1 }}>
                {isFirstSpeak && !isDone && (
                  <span
                    className="mono-label"
                    style={{
                      display: 'inline-block',
                      background: '#B03520',
                      color: '#FFFFFF',
                      padding: '2px 8px',
                      borderRadius: 999,
                      fontWeight: 700,
                      marginBottom: 5,
                    }}
                  >
                    🎙️ {isTr ? '1. ADIM • GÜNE KONUŞARAK BAŞLA' : 'STAP 1 • START MET SPREKEN'}
                  </span>
                )}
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
          {(['ALL', 'A1', 'A2', 'B1', 'B2'] as const).map((lvl) => (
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
                : lvl === 'B1'
                ? ui.home.filterB1
                : ui.home.filterB2}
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
