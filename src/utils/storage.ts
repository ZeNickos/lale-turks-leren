import { UserProgress } from '../types';

const STORAGE_KEY = 'lale_turks_progress_v1';
const BACKUP_KEY = 'lale_turks_progress_backup_v1';

// Request persistent storage on iOS/Chrome so progress is protected against automatic eviction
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

export function loadProgress(): UserProgress {
  try {
    const raw = localStorage.getItem(STORAGE_KEY) || localStorage.getItem(BACKUP_KEY);
    if (!raw) return getDefaultProgress();
    const parsed = JSON.parse(raw) as UserProgress;
    const today = getTodayKey();

    // Reset daily counts if it's a new day & update streak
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
    };
  } catch {
    return getDefaultProgress();
  }
}

export function saveProgress(progress: UserProgress): void {
  try {
    const serialized = JSON.stringify(progress);
    localStorage.setItem(STORAGE_KEY, serialized);
    localStorage.setItem(BACKUP_KEY, serialized);
  } catch {
    // ignore storage errors
  }
}

export function getLevelInfo(xp: number): {
  level: number;
  title: string;
  currentLevelXp: number;
  nextLevelXp: number;
  percent: number;
} {
  const levels = [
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
