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

export function getLevelInfo(
  xp: number,
  dir: LearningDirection = 'nl-tr'
): {
  level: number;
  title: string;
  currentLevelXp: number;
  nextLevelXp: number;
  percent: number;
} {
  const levels =
    dir === 'tr-nl'
      ? [
          { min: 0, title: 'Meraklı Başlangıç' },
          { min: 80, title: 'İlk Kelimeler' },
          { min: 180, title: 'Kafe Siparişçisi' },
          { min: 320, title: 'Cümle Kurucu' },
          { min: 500, title: 'Amsterdam Kaşifi' },
          { min: 750, title: 'Akıcı Konuşmacı' },
        ]
      : [
          { min: 0, title: 'Nieuwsgierige Starter' },
          { min: 80, title: 'Eerste Woordjes' },
          { min: 180, title: 'Çay-Besteller' },
          { min: 320, title: 'Taalbouwer' },
          { min: 500, title: 'Istanbul Ontdekker' },
          { min: 750, title: 'Turkse Spraakmaker' },
        ];

  let idx = 0;
  for (let i = 0; i < levels.length; i++) {
    if (xp >= levels[i].min) idx = i;
  }

  const currentMin = levels[idx].min;
  const nextMin = levels[idx + 1]?.min ?? currentMin + 300;
  const percent = Math.min(
    100,
    Math.round(((xp - currentMin) / (nextMin - currentMin)) * 100)
  );

  return {
    level: idx + 1,
    title: levels[idx].title,
    currentLevelXp: xp - currentMin,
    nextLevelXp: nextMin - currentMin,
    percent,
  };
}
