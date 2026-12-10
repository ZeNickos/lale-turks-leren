import { initializeApp } from 'firebase/app';
import {
  doc,
  getDoc,
  getFirestore,
  onSnapshot,
  setDoc,
  Unsubscribe,
} from 'firebase/firestore';
import { LearningDirection, PartnerNote, UserProgress } from '../types';

const firebaseConfig = {
  apiKey: 'AIzaSyAdFx3FkEU2FDrtM24fBT-ySX2a29kmGOM',
  authDomain: 'dodo-d95e9.firebaseapp.com',
  projectId: 'dodo-d95e9',
  storageBucket: 'dodo-d95e9.firebasestorage.app',
  messagingSenderId: '918747934279',
  appId: '1:918747934279:web:9bb081a70c1bcb3c7ccb62',
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

const COUPLE_CODE_KEY = 'dodo_couple_code_v1';

export function normalizeCoupleCode(raw: string): string {
  return raw
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9-_]/g, '')
    .slice(0, 32);
}

export function loadCoupleCode(): string {
  try {
    return localStorage.getItem(COUPLE_CODE_KEY) || '';
  } catch {
    return '';
  }
}

export function saveCoupleCode(code: string): void {
  try {
    const clean = normalizeCoupleCode(code);
    if (clean) {
      localStorage.setItem(COUPLE_CODE_KEY, clean);
    } else {
      localStorage.removeItem(COUPLE_CODE_KEY);
    }
  } catch {
    // ignore
  }
}

function fieldForDirection(dir: LearningDirection): 'nl_tr' | 'tr_nl' {
  return dir === 'tr-nl' ? 'tr_nl' : 'nl_tr';
}

function partnerFieldForDirection(dir: LearningDirection): 'nl_tr' | 'tr_nl' {
  return dir === 'tr-nl' ? 'nl_tr' : 'tr_nl';
}

/**
 * Safely merges local and cloud progress so learned words, XP, and streaks are NEVER lost!
 */
export function mergeProgress(
  local: UserProgress,
  cloud?: Partial<UserProgress> | null
): UserProgress {
  if (!cloud) return local;

  const mergedLearned = Array.from(
    new Set([...(local.learnedWordIds || []), ...(cloud.learnedWordIds || [])])
  );
  const mergedSpoken = Array.from(
    new Set([...(local.spokenWordIds || []), ...(cloud.spokenWordIds || [])])
  );
  const mergedReview = Array.from(
    new Set([...(local.reviewWordIds || []), ...(cloud.reviewWordIds || [])])
  );
  const mergedGrammar = Array.from(
    new Set([...(local.completedGrammarIds || []), ...(cloud.completedGrammarIds || [])])
  );

  const sameDay = local.dailyCounts?.date === cloud.dailyCounts?.date;
  const mergedDaily = sameDay
    ? {
        date: local.dailyCounts.date,
        wordsLearned: Math.max(
          local.dailyCounts.wordsLearned || 0,
          cloud.dailyCounts?.wordsLearned || 0
        ),
        flashcardsDone: Math.max(
          local.dailyCounts.flashcardsDone || 0,
          cloud.dailyCounts?.flashcardsDone || 0
        ),
        spokenDone: Math.max(
          local.dailyCounts.spokenDone || 0,
          cloud.dailyCounts?.spokenDone || 0
        ),
        audioListened: Math.max(
          local.dailyCounts.audioListened || 0,
          cloud.dailyCounts?.audioListened || 0
        ),
        srsReviewsDone: Math.max(
          local.dailyCounts.srsReviewsDone || 0,
          cloud.dailyCounts?.srsReviewsDone || 0
        ),
        claimedQuestIds: Array.from(
          new Set([
            ...(local.dailyCounts.claimedQuestIds || []),
            ...(cloud.dailyCounts?.claimedQuestIds || []),
          ])
        ),
      }
    : (local.dailyCounts?.date || '') >= (cloud.dailyCounts?.date || '')
    ? local.dailyCounts
    : cloud.dailyCounts || local.dailyCounts;

  const mergedSrs = { ...(cloud.srsData || {}), ...(local.srsData || {}) };
  for (const [k, cVal] of Object.entries(cloud.srsData || {})) {
    const lVal = local.srsData?.[k];
    if (!lVal || cVal.level > lVal.level || cVal.nextReviewDate > lVal.nextReviewDate) {
      mergedSrs[k] = cVal;
    }
  }

  const mergedGrammarSrs = { ...(cloud.grammarSrs || {}), ...(local.grammarSrs || {}) };
  for (const [k, cVal] of Object.entries(cloud.grammarSrs || {})) {
    const lVal = local.grammarSrs?.[k];
    if (!lVal || cVal.reviewCount > lVal.reviewCount || cVal.nextReviewDate > lVal.nextReviewDate) {
      mergedGrammarSrs[k] = cVal;
    }
  }

  return {
    ...local,
    userName: local.userName || cloud.userName || '',
    onboarded: Boolean(local.onboarded || cloud.onboarded),
    xp: Math.max(local.xp || 0, cloud.xp || 0),
    streak: Math.max(local.streak || 1, cloud.streak || 1),
    lastActiveDate:
      (local.lastActiveDate || '') >= (cloud.lastActiveDate || '')
        ? local.lastActiveDate
        : cloud.lastActiveDate || local.lastActiveDate,
    learnedWordIds: mergedLearned,
    spokenWordIds: mergedSpoken,
    reviewWordIds: mergedReview,
    completedGrammarIds: mergedGrammar,
    grammarSrs: mergedGrammarSrs,
    srsData: mergedSrs,
    dailyCounts: mergedDaily,
  };
}

export interface CoupleCloudSnapshot {
  myCloudProgress: UserProgress | null;
  partnerProgress: UserProgress | null;
  latestNote: PartnerNote | null;
}

export async function sendPartnerNoteToCloud(
  coupleCode: string,
  note: PartnerNote
): Promise<void> {
  const clean = normalizeCoupleCode(coupleCode);
  if (!clean) return;
  const ref = doc(db, 'couples', clean);
  await setDoc(ref, { latestNote: note }, { merge: true });
}

/**
 * Push current direction's progress to Firestore under couples/{coupleCode}
 */
export async function pushProgressToCloud(
  coupleCode: string,
  dir: LearningDirection,
  progress: UserProgress
): Promise<void> {
  const clean = normalizeCoupleCode(coupleCode);
  if (!clean) return;
  const ref = doc(db, 'couples', clean);
  const field = fieldForDirection(dir);
  await setDoc(
    ref,
    {
      [field]: {
        ...progress,
        updatedAt: Date.now(),
      },
    },
    { merge: true }
  );
}

/**
 * Fetch once and merge on initial couple connection
 */
export async function connectAndMergeCloud(
  coupleCode: string,
  dir: LearningDirection,
  localProgress: UserProgress
): Promise<{ mergedMine: UserProgress; partner: UserProgress | null }> {
  const clean = normalizeCoupleCode(coupleCode);
  const ref = doc(db, 'couples', clean);
  const snap = await getDoc(ref);
  const data = snap.exists() ? snap.data() : {};

  const myField = fieldForDirection(dir);
  const partnerField = partnerFieldForDirection(dir);

  const cloudMine = (data?.[myField] as UserProgress | undefined) || null;
  const partner = (data?.[partnerField] as UserProgress | undefined) || null;

  const mergedMine = mergeProgress(localProgress, cloudMine);
  await pushProgressToCloud(clean, dir, mergedMine);

  return { mergedMine, partner };
}

/**
 * Subscribe to real-time updates for both your own cross-device progress and your partner's progress!
 */
export function subscribeCoupleProgress(
  coupleCode: string,
  dir: LearningDirection,
  onUpdate: (snapshot: CoupleCloudSnapshot) => void,
  onError?: (err: Error) => void
): Unsubscribe {
  const clean = normalizeCoupleCode(coupleCode);
  const ref = doc(db, 'couples', clean);
  const myField = fieldForDirection(dir);
  const partnerField = partnerFieldForDirection(dir);

  return onSnapshot(
    ref,
    (snap) => {
      const data = snap.exists() ? snap.data() : {};
      onUpdate({
        myCloudProgress: (data?.[myField] as UserProgress | undefined) || null,
        partnerProgress: (data?.[partnerField] as UserProgress | undefined) || null,
        latestNote: (data?.latestNote as PartnerNote | undefined) || null,
      });
    },
    (err) => {
      onError?.(err);
    }
  );
}
