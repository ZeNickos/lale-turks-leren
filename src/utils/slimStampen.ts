import { VocabItem } from '../types';

export const CHUNK_SIZE = 20;

export interface WordChunk {
  index: number; // 0-based
  startNum: number; // 1-based display
  endNum: number;
  words: VocabItem[];
}

export function splitIntoChunks(words: VocabItem[], size = CHUNK_SIZE): WordChunk[] {
  const chunks: WordChunk[] = [];
  for (let i = 0; i < words.length; i += size) {
    const slice = words.slice(i, i + size);
    chunks.push({
      index: chunks.length,
      startNum: i + 1,
      endNum: i + slice.length,
      words: slice,
    });
  }
  return chunks;
}

export interface Encounter {
  timeSec: number;
  correct: boolean;
  rtMs: number;
}

export interface SlimItemState {
  wordId: string;
  alpha: number; // Personal rate of forgetting (0.15 = easy, 0.30 = default, 0.60 = tricky)
  encounters: Encounter[];
  correctStreak: number;
  mastered: boolean;
}

/**
 * Computes ACT-R inspired memory activation A(t) for a word at current time nowSec.
 * Lower activation = closer to being forgotten -> should be rehearsed sooner!
 */
export function computeActivation(state: SlimItemState, nowSec: number): number {
  if (state.encounters.length === 0) return -999;
  let sum = 0;
  for (const enc of state.encounters) {
    const elapsed = Math.max(1, nowSec - enc.timeSec);
    // Failed encounters contribute weaker memory trace
    const weight = enc.correct ? 1.0 : 0.45;
    sum += weight * Math.pow(elapsed, -state.alpha);
  }
  return Math.log(Math.max(sum, 1e-6));
}

export function recordSlimAnswer(
  prev: SlimItemState | undefined,
  wordId: string,
  correct: boolean,
  rtMs: number,
  nowSec: number,
  isTyping = false
): SlimItemState {
  const base: SlimItemState = prev || {
    wordId,
    alpha: 0.3,
    encounters: [],
    correctStreak: 0,
    mastered: false,
  };

  let nextAlpha = base.alpha;
  if (!correct) {
    // Forgot it -> increase rate of forgetting so SlimStampen repeats it much sooner
    nextAlpha = Math.min(0.62, base.alpha + 0.08);
  } else if (isTyping) {
    // Typing naturally takes longer (especially on mobile / with special Turkish keys):
    // NEVER penalize a correct typed answer by raising alpha!
    if (rtMs < 5500) {
      nextAlpha = Math.max(0.16, base.alpha - 0.06);
    } else if (rtMs < 11000) {
      nextAlpha = Math.max(0.18, base.alpha - 0.035);
    } else {
      nextAlpha = Math.max(0.2, base.alpha - 0.015);
    }
  } else if (rtMs < 2400) {
    // Fast & accurate choice recall -> strong memory trace, lower rate of forgetting
    nextAlpha = Math.max(0.16, base.alpha - 0.05);
  } else if (rtMs < 4800) {
    // Accurate normal pace -> gently lower rate of forgetting
    nextAlpha = Math.max(0.18, base.alpha - 0.025);
  } else {
    // Slow choice recall -> slight hesitation, keep alpha gently improving
    nextAlpha = Math.max(0.22, base.alpha - 0.005);
  }

  const nextStreak = correct ? base.correctStreak + 1 : 0;
  // Typing proves active recall, so 2 consecutive accurate typed answers (or 3 choice answers) anchors the word!
  const mastered = isTyping
    ? nextStreak >= 3 || (nextStreak >= 2 && nextAlpha <= 0.34)
    : nextStreak >= 4 || (nextStreak >= 3 && nextAlpha <= 0.28);

  return {
    wordId,
    alpha: Number(nextAlpha.toFixed(3)),
    encounters: [...base.encounters, { timeSec: nowSec, correct, rtMs }],
    correctStreak: nextStreak,
    mastered,
  };
}

export interface NextSlimPick {
  word: VocabItem;
  isNewIntroduction: boolean;
  isOldChunkReview: boolean;
  reason: 'new' | 'due' | 'old-chunk' | 'reinforce';
}

const ACTIVATION_THRESHOLD = -0.78;

/**
 * SlimStampen adaptive scheduler:
 * - Introduces words gradually inside the active 20-word chunk
 * - Immediately repeats any seen word whose memory activation drops below threshold
 * - Periodically weaves in words from previous chunks so older chunks stay sharp!
 */
export function pickNextSlimItem(
  chunkWords: VocabItem[],
  previousChunkWords: VocabItem[],
  states: Record<string, SlimItemState>,
  nowSec: number,
  lastWordId: string | null,
  turnNumber: number
): NextSlimPick | null {
  if (chunkWords.length === 0) return null;

  const seenInChunk = chunkWords.filter((w) => (states[w.id]?.encounters.length || 0) > 0);
  const unseenInChunk = chunkWords.filter((w) => (states[w.id]?.encounters.length || 0) === 0);

  // 1. Check if any seen word in this chunk is dropping below activation threshold
  const scoredSeen: { word: VocabItem; act: number }[] = [];
  for (const w of seenInChunk) {
    if (w.id === lastWordId && seenInChunk.length > 1) continue;
    scoredSeen.push({ word: w, act: computeActivation(states[w.id], nowSec) });
  }
  scoredSeen.sort((a, b) => a.act - b.act);

  // If a seen word is about to be forgotten (or was just missed), pick randomly among those tied near the lowest activation!
  if (scoredSeen.length > 0 && scoredSeen[0].act < ACTIVATION_THRESHOLD) {
    const minAct = scoredSeen[0].act;
    const tiedDue = scoredSeen.filter((s) => s.act <= minAct + 0.08);
    const chosen = tiedDue[Math.floor(Math.random() * tiedDue.length)].word;
    return {
      word: chosen,
      isNewIntroduction: false,
      isOldChunkReview: false,
      reason: 'due',
    };
  }

  // 2. Every 4th turn on Chunk 2+, weave in a review word from previous chunks!
  if (previousChunkWords.length > 0 && turnNumber > 0 && turnNumber % 4 === 0) {
    const candidates = previousChunkWords.filter((w) => w.id !== lastWordId);
    const pool = candidates.length > 0 ? candidates : previousChunkWords;
    // Pick the one with lowest activation (with random tie-breaking)
    let bestOld = pool[0];
    let bestOldAct = Infinity;
    for (const w of pool) {
      const st = states[w.id];
      const act = st ? computeActivation(st, nowSec) : -2 + Math.random() * 0.5;
      if (act < bestOldAct) {
        bestOldAct = act;
        bestOld = w;
      }
    }
    return {
      word: bestOld,
      isNewIntroduction: false,
      isOldChunkReview: true,
      reason: 'old-chunk',
    };
  }

  // 3. Introduce a RANDOM unseen word in the 20-word chunk!
  if (unseenInChunk.length > 0) {
    const randomNew = unseenInChunk[Math.floor(Math.random() * unseenInChunk.length)];
    return {
      word: randomNew,
      isNewIntroduction: true,
      isOldChunkReview: false,
      reason: 'new',
    };
  }

  // 4. All 20 words have been seen: drill among the lowest-activation unmastered words in random order!
  const unmastered = chunkWords.filter(
    (w) => !states[w.id]?.mastered && w.id !== lastWordId
  );
  const drillPool = unmastered.length > 0 ? unmastered : chunkWords.filter((w) => w.id !== lastWordId);
  const finalPool = drillPool.length > 0 ? drillPool : chunkWords;

  const scoredPool = finalPool
    .map((w) => ({
      word: w,
      act: states[w.id] ? computeActivation(states[w.id], nowSec) : -999,
    }))
    .sort((a, b) => a.act - b.act);

  const minPoolAct = scoredPool[0].act;
  const tiedPool = scoredPool.filter((s) => s.act <= minPoolAct + 0.08);
  const pick = tiedPool[Math.floor(Math.random() * tiedPool.length)].word;

  return {
    word: pick,
    isNewIntroduction: false,
    isOldChunkReview: false,
    reason: 'reinforce',
  };
}
