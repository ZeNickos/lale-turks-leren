export type LearningDirection = 'nl-tr' | 'tr-nl';

export type CefrLevel = 'A1' | 'A2' | 'B1' | 'B2';

export type CategoryId =
  | 'meest-gebruikt'
  | 'cijfers-tijd'
  | 'familie'
  | 'dieren'
  | 'eten-drinken'
  | 'dagelijks'
  | 'kleding'
  | 'lichaam'
  | 'kleuren-vormen'
  | 'reizen'
  | 'werkwoorden'
  | 'werkwoorden-plus'
  | 'gevoelens'
  | 'gesprekken'
  | 'cultuur'
  | 'maatschappij'
  | 'verdieping-b2'
  | 'grammatica';

export type TabId = 'vandaag' | 'leren' | 'grammatica' | 'gesprek' | 'woorden' | 'voortgang';

export type LearnMode = 'les' | 'slimstampen' | 'quiz' | 'flashcards' | 'spreken' | 'videos';

export interface VocabItem {
  id: string;
  categoryId: CategoryId;
  turkish: string;
  dutch: string;
  phonetic: string;
  exampleTr: string;
  exampleNl: string;
  visualTip: string;
  illustration: string;
  emoji?: string;
  isGrammar?: boolean;
  grammarRule?: string;
}

export interface YouTubeLesson {
  id: string;
  categoryId: CategoryId;
  title: string;
  channel: string;
  duration: string;
  level: 'Beginner 0' | 'A1 Basis' | 'A2 Dagelijks' | 'B1 Vloeiend';
  description: string;
  searchQuery: string;
}

export interface Category {
  id: CategoryId;
  level: CefrLevel;
  name: string;
  turkishName: string;
  shortDesc: string;
  color: string;
  softBg: string;
  accentText: string;
  tabLabel: string;
  iconEmoji: string;
  youtubeSearchQuery: string;
}

export interface DailyQuest {
  id: string;
  title: string;
  description: string;
  target: number;
  xpReward: number;
  actionTab: TabId;
  actionCategory?: CategoryId;
  actionMode?: LearnMode;
  type: 'learn_words' | 'flashcards' | 'speak' | 'listen';
}

export interface SrsEntry {
  level: number; // 0..4 -> 1d, 3d, 7d, 14d, 30d
  nextReviewDate: string; // YYYY-MM-DD
}

export interface GrammarSrsEntry {
  reviewCount: number; // 1 -> +7d, 2+ -> +30d
  nextReviewDate: string; // YYYY-MM-DD
}

export interface PartnerNote {
  id: string;
  fromDir: LearningDirection;
  fromName: string;
  targetText: string;
  nativeText: string;
  createdAt: number;
}

export interface ConversationProgressEntry {
  modes: ('beginner' | 'build' | 'advanced')[];
  lastDate: string; // YYYY-MM-DD
}

export interface UserProgress {
  userName: string;
  dailyGoalMinutes: number;
  onboarded: boolean;
  xp: number;
  streak: number;
  lastActiveDate: string;
  learnedWordIds: string[];
  reviewWordIds: string[];
  spokenWordIds: string[];
  completedGrammarIds?: string[];
  completedConversations?: Record<string, ConversationProgressEntry>;
  grammarSrs?: Record<string, GrammarSrsEntry>;
  srsData?: Record<string, SrsEntry>;
  dailyCounts: {
    date: string;
    wordsLearned: number;
    flashcardsDone: number;
    spokenDone: number;
    audioListened: number;
    srsReviewsDone?: number;
    claimedQuestIds: string[];
  };
}
