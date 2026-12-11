import { LearningDirection, UserProgress } from '../types';

const DIRECTION_KEY = 'dodo_learning_direction_v1';
const GLOBAL_NAME_KEY = 'dodo_global_username_v1';

export function loadGlobalUserName(): string {
  try {
    const direct = localStorage.getItem(GLOBAL_NAME_KEY);
    if (direct && direct.trim()) return direct.trim();
    // Migrate seamlessly from either existing progress key if present
    for (const key of ['lale_turks_progress_v1', 'dodo_dutch_progress_v1']) {
      const raw = localStorage.getItem(key);
      if (!raw) continue;
      const parsed = JSON.parse(raw) as Partial<UserProgress>;
      if (parsed?.userName && parsed.userName.trim()) {
        const found = parsed.userName.trim();
        localStorage.setItem(GLOBAL_NAME_KEY, found);
        return found;
      }
    }
    return '';
  } catch {
    return '';
  }
}

export function saveGlobalUserName(name: string): void {
  try {
    const clean = name.trim();
    if (clean) {
      localStorage.setItem(GLOBAL_NAME_KEY, clean);
    }
  } catch {
    // ignore
  }
}

function getStorageKeys(dir: LearningDirection) {
  if (dir === 'tr-nl') {
    return {
      main: 'dodo_dutch_progress_v1',
      backup: 'dodo_dutch_progress_backup_v1',
    };
  }
  // Keep original keys for nl-tr so user's existing Turkish progress is 100% preserved!
  return {
    main: 'lale_turks_progress_v1',
    backup: 'lale_turks_progress_backup_v1',
  };
}

export function loadDirection(): LearningDirection {
  try {
    const saved = localStorage.getItem(DIRECTION_KEY);
    return saved === 'tr-nl' ? 'tr-nl' : 'nl-tr';
  } catch {
    return 'nl-tr';
  }
}

export function saveDirection(dir: LearningDirection): void {
  try {
    localStorage.setItem(DIRECTION_KEY, dir);
  } catch {
    // ignore
  }
}

export function requestPersistentStorage(): void {
  if (typeof navigator !== 'undefined' && navigator.storage?.persist) {
    navigator.storage.persist().catch(() => {});
  }
}

export function getTodayKey(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

const SRS_INTERVALS = [1, 3, 7, 14, 30];

export function addDaysToKey(baseKey: string, days: number): string {
  const date = new Date(`${baseKey}T12:00:00`);
  date.setDate(date.getDate() + days);
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function updateSrsMap(
  current: Record<string, { level: number; nextReviewDate: string }> | undefined,
  wordId: string,
  remembered: boolean
): Record<string, { level: number; nextReviewDate: string }> {
  const today = getTodayKey();
  const prev = current?.[wordId];
  const nextLevel = remembered
    ? Math.min(SRS_INTERVALS.length - 1, (prev?.level ?? -1) + 1)
    : 0;
  const intervalDays = remembered ? SRS_INTERVALS[nextLevel] : 1;
  return {
    ...(current || {}),
    [wordId]: {
      level: nextLevel,
      nextReviewDate: addDaysToKey(today, intervalDays),
    },
  };
}

export function getDueSrsWordIds(progress: UserProgress): string[] {
  const today = getTodayKey();
  const srs = progress.srsData || {};
  return progress.learnedWordIds.filter((id) => {
    const entry = srs[id];
    if (!entry) return true; // Newly learned without SRS entry yet -> due for review!
    return entry.nextReviewDate <= today;
  });
}

export function updateGrammarSynthesisSrs(
  current: Record<string, { reviewCount: number; nextReviewDate: string }> | undefined,
  moduleId: string
): Record<string, { reviewCount: number; nextReviewDate: string }> {
  const today = getTodayKey();
  const prev = current?.[moduleId];
  const nextCount = (prev?.reviewCount || 0) + 1;
  // 1st completion -> review after 7 days; 2nd+ completion -> review after 30 days!
  const intervalDays = nextCount === 1 ? 7 : 30;
  return {
    ...(current || {}),
    [moduleId]: {
      reviewCount: nextCount,
      nextReviewDate: addDaysToKey(today, intervalDays),
    },
  };
}

export function getDaysUntilDate(targetKey: string): number {
  const today = new Date(`${getTodayKey()}T12:00:00`);
  const target = new Date(`${targetKey}T12:00:00`);
  return Math.round((target.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
}

export function getDefaultProgress(): UserProgress {
  const today = getTodayKey();
  return {
    userName: '',
    dailyGoalMinutes: 10,
    onboarded: false,
    xp: 0,
    streak: 1,
    lastActiveDate: today,
    learnedWordIds: [],
    reviewWordIds: [],
    spokenWordIds: [],
    dailyCounts: {
      date: today,
      wordsLearned: 0,
      flashcardsDone: 0,
      spokenDone: 0,
      audioListened: 0,
      claimedQuestIds: [],
    },
  };
}

export function loadProgress(dir: LearningDirection = 'nl-tr'): UserProgress {
  const globalName = loadGlobalUserName();
  try {
    const keys = getStorageKeys(dir);
    const raw = localStorage.getItem(keys.main) || localStorage.getItem(keys.backup);
    if (!raw) {
      const base = getDefaultProgress();
      return globalName
        ? { ...base, userName: globalName, onboarded: true }
        : base;
    }
    const parsed = JSON.parse(raw) as UserProgress;
    const resolvedName = globalName || parsed.userName || '';
    const resolvedOnboarded = Boolean(parsed.onboarded || globalName);
    const today = getTodayKey();

    if (parsed.dailyCounts?.date !== today) {
      const lastDate = new Date(parsed.lastActiveDate || today);
      const nowDate = new Date(today);
      const diffDays = Math.round(
        (nowDate.getTime() - lastDate.getTime()) / (1000 * 60 * 60 * 24)
      );

      let nextStreak = parsed.streak || 1;
      if (diffDays === 1) {
        nextStreak += 1;
      } else if (diffDays > 1) {
        nextStreak = 1;
      }

      return {
        ...getDefaultProgress(),
        ...parsed,
        userName: resolvedName,
        onboarded: resolvedOnboarded,
        streak: nextStreak,
        lastActiveDate: today,
        dailyCounts: {
          date: today,
          wordsLearned: 0,
          flashcardsDone: 0,
          spokenDone: 0,
          audioListened: 0,
          claimedQuestIds: [],
        },
      };
    }

    return {
      ...getDefaultProgress(),
      ...parsed,
      userName: resolvedName,
      onboarded: resolvedOnboarded,
    };
  } catch {
    const base = getDefaultProgress();
    return globalName
      ? { ...base, userName: globalName, onboarded: true }
      : base;
  }
}

export function saveProgress(
  progress: UserProgress,
  dir: LearningDirection = 'nl-tr'
): void {
  try {
    const keys = getStorageKeys(dir);
    const serialized = JSON.stringify(progress);
    localStorage.setItem(keys.main, serialized);
    localStorage.setItem(keys.backup, serialized);
  } catch {
    // ignore storage errors
  }
}

export interface LevelInfo {
  level: number;
  title: string;
  badgeEmoji: string;
  tierName: string;
  cardBg: string;
  cardBorder: string;
  accentColor: string;
  nextTierLevel: number | null;
  currentLevelXp: number;
  nextLevelXp: number;
  percent: number;
}

interface LevelTier {
  minLevel: number;
  badgeEmoji: string;
  tierNl: string;
  tierTr: string;
  titleNl: string;
  titleTr: string;
  cardBg: string;
  cardBorder: string;
  accentColor: string;
}

const LEVEL_TIERS: LevelTier[] = [
  {
    minLevel: 1,
    badgeEmoji: '🌱',
    tierNl: 'Starter',
    tierTr: 'Başlangıç',
    titleNl: 'Nieuwsgierige Starter',
    titleTr: 'Meraklı Başlangıç',
    cardBg: 'linear-gradient(135deg, #E3F2FF 0%, #C6E2FF 100%)',
    cardBorder: '#7EB8F0',
    accentColor: '#1A4B7A',
  },
  {
    minLevel: 3,
    badgeEmoji: '🌿',
    tierNl: 'Ontdekker',
    tierTr: 'Kaşif',
    titleNl: 'Woordenontdekker',
    titleTr: 'Kelime Kaşifi',
    cardBg: 'linear-gradient(135deg, #DCF8E6 0%, #B4EBC8 100%)',
    cardBorder: '#5EC483',
    accentColor: '#1F5E34',
  },
  {
    minLevel: 5,
    badgeEmoji: '☀️',
    tierNl: 'Zonnestraal',
    tierTr: 'Güneş',
    titleNl: 'Çay- & Koffieprater',
    titleTr: 'Kafe Sohbetçisi',
    cardBg: 'linear-gradient(135deg, #FFF2BD 0%, #FFD970 100%)',
    cardBorder: '#E5B43C',
    accentColor: '#7A5400',
  },
  {
    minLevel: 8,
    badgeEmoji: '🌸',
    tierNl: 'Koraal',
    tierTr: 'Mercan',
    titleNl: 'Zinnenbouwer',
    titleTr: 'Cümle Ustası',
    cardBg: 'linear-gradient(135deg, #FFE2DA 0%, #FFB7A5 100%)',
    cardBorder: '#EC7C63',
    accentColor: '#8A2B18',
  },
  {
    minLevel: 11,
    badgeEmoji: '🔮',
    tierNl: 'Lavendel',
    tierTr: 'Lavanta',
    titleNl: 'Taalkenner',
    titleTr: 'Dil Bilgini',
    cardBg: 'linear-gradient(135deg, #EEE5FF 0%, #D4C0FF 100%)',
    cardBorder: '#9A78E8',
    accentColor: '#49308A',
  },
  {
    minLevel: 15,
    badgeEmoji: '🌊',
    tierNl: 'Egeïsch',
    tierTr: 'Turkuaz',
    titleNl: 'Vloeiende Spreker',
    titleTr: 'Akıcı Konuşmacı',
    cardBg: 'linear-gradient(135deg, #D1F7F2 0%, #8CE3D8 100%)',
    cardBorder: '#3BB8A8',
    accentColor: '#0F5959',
  },
  {
    minLevel: 20,
    badgeEmoji: '🏆',
    tierNl: 'Gouden Zonsondergang',
    tierTr: 'Altın Gün Batımı',
    titleNl: 'Taalmeester',
    titleTr: 'Dil Üstadı',
    cardBg: 'linear-gradient(135deg, #FFE29F 0%, #FFB3A7 55%, #FF8FB1 100%)',
    cardBorder: '#E06B88',
    accentColor: '#6E1F34',
  },
  {
    minLevel: 30,
    badgeEmoji: '👑',
    tierNl: 'Aurora Legende',
    tierTr: 'Aurora Efsanesi',
    titleNl: 'Tweetalige Legende',
    titleTr: 'İki Dilli Efsane',
    cardBg: 'linear-gradient(135deg, #DCD3FF 0%, #B8EBFF 50%, #FFE2B3 100%)',
    cardBorder: '#7F68D8',
    accentColor: '#35206E',
  },
];

/**
 * Progressive, unlimited XP curve:
 * Lvl 1->2: 100 XP, Lvl 2->3: 150 XP, Lvl 3->4: 200 XP, ..., Lvl N->N+1: 100 + (N-1)*50 XP
 */
export function getLevelInfo(
  xp: number,
  dir: LearningDirection = 'nl-tr'
): LevelInfo {
  const safeXp = Math.max(0, Math.floor(xp || 0));
  let level = 1;
  let remaining = safeXp;
  let neededForNext = 100;

  while (remaining >= neededForNext) {
    remaining -= neededForNext;
    level += 1;
    neededForNext = 100 + (level - 1) * 50;
  }

  let tierIdx = 0;
  for (let i = 0; i < LEVEL_TIERS.length; i++) {
    if (level >= LEVEL_TIERS[i].minLevel) tierIdx = i;
  }
  const tier = LEVEL_TIERS[tierIdx];
  const nextTier = LEVEL_TIERS[tierIdx + 1] || null;
  const percent = Math.min(100, Math.round((remaining / neededForNext) * 100));

  return {
    level,
    title: dir === 'tr-nl' ? tier.titleTr : tier.titleNl,
    badgeEmoji: tier.badgeEmoji,
    tierName: dir === 'tr-nl' ? tier.tierTr : tier.tierNl,
    cardBg: tier.cardBg,
    cardBorder: tier.cardBorder,
    accentColor: tier.accentColor,
    nextTierLevel: nextTier ? nextTier.minLevel : null,
    currentLevelXp: remaining,
    nextLevelXp: neededForNext,
    percent,
  };
}
