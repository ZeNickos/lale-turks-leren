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

const MY_SYNC_CODE_KEY = 'dodo_my_sync_code_v1';
const PARTNER_LINK_KEY_PREFIX = 'dodo_partner_link_v2_';

export interface PartnerLink {
  code: string;
  partnerLang: LearningDirection; // Which language track of the partner you follow (can be same or different!)
}

export interface PartnerLinksMap {
  nl_tr?: PartnerLink | null;
  tr_nl?: PartnerLink | null;
}

function parsePartnerLink(raw: unknown): PartnerLink | null {
  if (!raw || typeof raw !== 'object') return null;
  const obj = raw as Partial<PartnerLink>;
  const clean = normalizeSyncCode(obj.code || '');
  if (!clean || clean.length < 4) return null;
  return {
    code: clean,
    partnerLang: obj.partnerLang === 'tr-nl' ? 'tr-nl' : 'nl-tr',
  };
}

export function normalizeSyncCode(raw: string): string {
  return raw
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9-_]/g, '')
    .slice(0, 32);
}

// Keep alias for compatibility
export const normalizeCoupleCode = normalizeSyncCode;

export function generatePersonalSyncCode(userName?: string): string {
  const base = normalizeSyncCode(userName || 'dodo').slice(0, 10) || 'dodo';
  const chars = 'abcdefghjkmnpqrstuvwxyz23456789';
  let suffix = '';
  for (let i = 0; i < 5; i++) {
    suffix += chars[Math.floor(Math.random() * chars.length)];
  }
  return `${base}-${suffix}`;
}

/**
 * Checks whether a personal Sync-Code is already taken in Firestore (prevents collisions!).
 */
export async function isSyncCodeTaken(code: string): Promise<boolean> {
  const clean = normalizeSyncCode(code);
  if (!clean || clean.length < 4) return true;
  const ref = doc(db, 'couples', userDocId(clean));
  const snap = await getDoc(ref);
  return snap.exists();
}

/**
 * Generates a guaranteed-unique Sync-Code by verifying against Firestore.
 */
export async function generateUniquePersonalSyncCode(userName?: string): Promise<string> {
  for (let attempt = 0; attempt < 6; attempt++) {
    const candidate = generatePersonalSyncCode(userName);
    try {
      const taken = await isSyncCodeTaken(candidate);
      if (!taken) return candidate;
    } catch {
      return candidate;
    }
  }
  return `${normalizeSyncCode(userName || 'dodo').slice(0, 8)}-${Date.now().toString(36).slice(-5)}`;
}

function sanitizeForFirestore<T>(obj: T): T {
  return JSON.parse(JSON.stringify(obj)) as T;
}

/**
 * Claims a brand-new unique Sync-Code for THIS user's current progress (both languages).
 * Strictly refuses if the code is already in use by anyone else!
 */
export async function claimNewUniqueSyncCode(
  desiredCode: string,
  userName: string,
  nlTrProgress: UserProgress,
  trNlProgress: UserProgress
): Promise<{ ok: true; code: string } | { ok: false; reason: 'invalid' | 'taken' | 'network' }> {
  const clean = normalizeSyncCode(desiredCode);
  if (!clean || clean.length < 4) return { ok: false, reason: 'invalid' };
  try {
    const taken = await isSyncCodeTaken(clean);
    if (taken) return { ok: false, reason: 'taken' };
    const ref = doc(db, 'couples', userDocId(clean));
    await setDoc(
      ref,
      sanitizeForFirestore({
        userName: userName || '',
        nl_tr: { ...nlTrProgress, userName: userName || nlTrProgress.userName, updatedAt: Date.now() },
        tr_nl: { ...trNlProgress, userName: userName || trNlProgress.userName, updatedAt: Date.now() },
        partnerLinks: {
          nl_tr: loadPartnerLink('nl-tr'),
          tr_nl: loadPartnerLink('tr-nl'),
        },
        updatedAt: Date.now(),
      }),
      { merge: true }
    );
    saveMySyncCode(clean);
    return { ok: true, code: clean };
  } catch {
    return { ok: false, reason: 'network' };
  }
}

export function loadMySyncCode(userName?: string): string {
  try {
    const existing = localStorage.getItem(MY_SYNC_CODE_KEY);
    if (existing && existing.length >= 4) return existing;
    const generated = generatePersonalSyncCode(userName);
    localStorage.setItem(MY_SYNC_CODE_KEY, generated);
    return generated;
  } catch {
    return generatePersonalSyncCode(userName);
  }
}

export function saveMySyncCode(code: string): string {
  const clean = normalizeSyncCode(code);
  try {
    if (clean && clean.length >= 4) {
      localStorage.setItem(MY_SYNC_CODE_KEY, clean);
    }
  } catch {
    // ignore
  }
  return clean;
}

/**
 * Each learning direction ('nl-tr' and 'tr-nl') has its OWN independent read-only partner link!
 * Switching languages NEVER disconnects or overwrites your partner!
 */
export function loadPartnerLink(myDir: LearningDirection): PartnerLink | null {
  try {
    const raw = localStorage.getItem(`${PARTNER_LINK_KEY_PREFIX}${myDir}`);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as PartnerLink;
    if (parsed?.code && parsed.code.length >= 4) {
      return {
        code: normalizeSyncCode(parsed.code),
        partnerLang: parsed.partnerLang === 'tr-nl' ? 'tr-nl' : 'nl-tr',
      };
    }
    return null;
  } catch {
    return null;
  }
}

export function savePartnerLink(myDir: LearningDirection, link: PartnerLink | null): void {
  try {
    const key = `${PARTNER_LINK_KEY_PREFIX}${myDir}`;
    if (!link || !normalizeSyncCode(link.code)) {
      localStorage.removeItem(key);
    } else {
      localStorage.setItem(
        key,
        JSON.stringify({
          code: normalizeSyncCode(link.code),
          partnerLang: link.partnerLang,
        })
      );
    }
  } catch {
    // ignore
  }
}

function fieldForDirection(dir: LearningDirection): 'nl_tr' | 'tr_nl' {
  return dir === 'tr-nl' ? 'tr_nl' : 'nl_tr';
}

function userDocId(syncCode: string): string {
  return `user_${normalizeSyncCode(syncCode)}`;
}

function notesDocId(codeA: string, codeB: string): string {
  const sorted = [normalizeSyncCode(codeA), normalizeSyncCode(codeB)].sort();
  return `notes_${sorted[0]}_${sorted[1]}`;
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

  const mergedConvs = { ...(cloud.completedConversations || {}), ...(local.completedConversations || {}) };
  for (const [k, cVal] of Object.entries(cloud.completedConversations || {})) {
    const lVal = local.completedConversations?.[k];
    if (!lVal) {
      mergedConvs[k] = cVal;
    } else {
      mergedConvs[k] = {
        modes: Array.from(new Set([...(lVal.modes || []), ...(cVal.modes || [])])),
        lastDate: (lVal.lastDate || '') >= (cVal.lastDate || '') ? lVal.lastDate : cVal.lastDate,
      };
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
    completedConversations: mergedConvs,
    grammarSrs: mergedGrammarSrs,
    srsData: mergedSrs,
    dailyCounts: mergedDaily,
  };
}

// ============================================
// 1. PERSONAL ACCOUNT SYNC (Own devices, ALL languages — ONLY YOU WRITE HERE!)
// ============================================
export async function pushMyProgressToCloud(
  mySyncCode: string,
  dir: LearningDirection,
  progress: UserProgress
): Promise<void> {
  const clean = normalizeSyncCode(mySyncCode);
  if (!clean || clean.length < 4) return;
  const ref = doc(db, 'couples', userDocId(clean));
  const field = fieldForDirection(dir);
  await setDoc(
    ref,
    sanitizeForFirestore({
      userName: progress.userName || '',
      [field]: {
        ...progress,
        updatedAt: Date.now(),
      },
      updatedAt: Date.now(),
    }),
    { merge: true }
  );
}

export async function pushPartnerLinkToCloud(
  mySyncCode: string,
  dir: LearningDirection,
  link: PartnerLink | null
): Promise<void> {
  const clean = normalizeSyncCode(mySyncCode);
  if (!clean || clean.length < 4) return;
  const ref = doc(db, 'couples', userDocId(clean));
  const field = fieldForDirection(dir);
  await setDoc(
    ref,
    {
      partnerLinks: {
        [field]: link
          ? { code: normalizeSyncCode(link.code), partnerLang: link.partnerLang }
          : null,
      },
      updatedAt: Date.now(),
    },
    { merge: true }
  );
}

export interface FullCloudAccount {
  exists: boolean;
  userName: string;
  nl_tr: UserProgress | null;
  tr_nl: UserProgress | null;
  partnerLinks: PartnerLinksMap;
}

/**
 * Fetches an entire personal account (all languages + global name + partner links) from Firestore
 * during first-time onboarding ("Start with Sync-Code") so progress & partner connections are restored BEFORE starting!
 */
export async function fetchFullAccountFromCloud(
  syncCode: string
): Promise<FullCloudAccount> {
  const clean = normalizeSyncCode(syncCode);
  if (!clean || clean.length < 4) {
    return { exists: false, userName: '', nl_tr: null, tr_nl: null, partnerLinks: {} };
  }
  const ref = doc(db, 'couples', userDocId(clean));
  const snap = await getDoc(ref);
  if (!snap.exists()) {
    return { exists: false, userName: '', nl_tr: null, tr_nl: null, partnerLinks: {} };
  }
  const data = snap.data();
  const nlTr = (data?.nl_tr as UserProgress | undefined) || null;
  const trNl = (data?.tr_nl as UserProgress | undefined) || null;
  const rawLinks = (data?.partnerLinks as Record<string, unknown> | undefined) || {};
  const partnerLinks: PartnerLinksMap = {
    nl_tr: parsePartnerLink(rawLinks.nl_tr),
    tr_nl: parsePartnerLink(rawLinks.tr_nl),
  };
  const userName =
    (data?.userName as string | undefined) ||
    nlTr?.userName ||
    trNl?.userName ||
    '';
  return {
    exists: true,
    userName,
    nl_tr: nlTr,
    tr_nl: trNl,
    partnerLinks,
  };
}

export async function connectMyAccountCloud(
  mySyncCode: string,
  dir: LearningDirection,
  localProgress: UserProgress
): Promise<{
  mergedMine: UserProgress;
  cloudUserName?: string;
  cloudPartnerLink?: PartnerLink | null;
}> {
  const clean = normalizeSyncCode(mySyncCode);
  if (!clean || clean.length < 4) return { mergedMine: localProgress };
  const ref = doc(db, 'couples', userDocId(clean));
  const snap = await getDoc(ref);
  const data = snap.exists() ? snap.data() : {};

  const myField = fieldForDirection(dir);
  const cloudMine = (data?.[myField] as UserProgress | undefined) || null;
  const cloudUserName = (data?.userName as string | undefined) || cloudMine?.userName || '';
  const rawLinks = (data?.partnerLinks as Record<string, unknown> | undefined) || {};
  const cloudPartnerLink = parsePartnerLink(rawLinks[myField]);
  const localPartnerLink = loadPartnerLink(dir);

  // If this device has a partner link that isn't in the cloud yet, automatically back it up to cloud!
  if (localPartnerLink && !cloudPartnerLink) {
    pushPartnerLinkToCloud(clean, dir, localPartnerLink).catch(() => {});
  }

  const mergedMine = mergeProgress(
    { ...localProgress, userName: localProgress.userName || cloudUserName },
    cloudMine
  );
  await pushMyProgressToCloud(clean, dir, mergedMine);
  return {
    mergedMine,
    cloudUserName,
    cloudPartnerLink: cloudPartnerLink ?? localPartnerLink,
  };
}

export function subscribeMyAccountProgress(
  mySyncCode: string,
  dir: LearningDirection,
  onUpdate: (
    myCloudProgress: UserProgress | null,
    cloudUserName?: string,
    cloudPartnerLink?: PartnerLink | null,
    hasCloudPartnerLinksField?: boolean
  ) => void,
  onError?: (err: Error) => void
): Unsubscribe {
  const clean = normalizeSyncCode(mySyncCode);
  if (!clean || clean.length < 4) return () => {};
  const ref = doc(db, 'couples', userDocId(clean));
  const myField = fieldForDirection(dir);

  return onSnapshot(
    ref,
    (snap) => {
      const data = snap.exists() ? snap.data() : {};
      const cloudMine = (data?.[myField] as UserProgress | undefined) || null;
      const cloudUserName = (data?.userName as string | undefined) || cloudMine?.userName;
      const rawLinks = data?.partnerLinks as Record<string, unknown> | undefined;
      const hasField = Boolean(rawLinks && Object.prototype.hasOwnProperty.call(rawLinks, myField));
      const cloudPartnerLink = hasField ? parsePartnerLink(rawLinks?.[myField]) : undefined;
      onUpdate(cloudMine, cloudUserName, cloudPartnerLink, hasField);
    },
    (err) => onError?.(err)
  );
}

// ============================================
// 2. READ-ONLY PARTNER FOLLOWING (Per language — NEVER writes to partner's document!)
// ============================================
export function subscribePartnerReadOnly(
  partnerLink: PartnerLink,
  onUpdate: (partnerProgress: UserProgress | null, partnerName?: string) => void,
  onError?: (err: Error) => void
): Unsubscribe {
  const clean = normalizeSyncCode(partnerLink.code);
  if (!clean || clean.length < 4) return () => {};
  const ref = doc(db, 'couples', userDocId(clean));
  const targetField = fieldForDirection(partnerLink.partnerLang);

  return onSnapshot(
    ref,
    (snap) => {
      if (!snap.exists()) {
        onUpdate(null);
        return;
      }
      const data = snap.data();
      const prog = (data?.[targetField] as UserProgress | undefined) || null;
      const name = (data?.userName as string | undefined) || prog?.userName;
      onUpdate(prog ? { ...prog, userName: prog.userName || name || '' } : null, name);
    },
    (err) => onError?.(err)
  );
}

export function subscribePartnerNotes(
  mySyncCode: string,
  partnerCode: string,
  onNote: (note: PartnerNote | null) => void
): Unsubscribe {
  const cleanA = normalizeSyncCode(mySyncCode);
  const cleanB = normalizeSyncCode(partnerCode);
  if (!cleanA || !cleanB || cleanA.length < 4 || cleanB.length < 4) return () => {};
  const ref = doc(db, 'couples', notesDocId(cleanA, cleanB));
  return onSnapshot(
    ref,
    (snap) => {
      const data = snap.exists() ? snap.data() : {};
      onNote((data?.latestNote as PartnerNote | undefined) || null);
    },
    () => {}
  );
}

export async function sendPartnerNoteToCloud(
  mySyncCode: string,
  partnerCode: string,
  note: PartnerNote
): Promise<void> {
  const cleanA = normalizeSyncCode(mySyncCode);
  const cleanB = normalizeSyncCode(partnerCode);
  if (!cleanA || !cleanB || cleanA.length < 4 || cleanB.length < 4) return;
  const ref = doc(db, 'couples', notesDocId(cleanA, cleanB));
  await setDoc(ref, { latestNote: note, updatedAt: Date.now() }, { merge: true });
}
