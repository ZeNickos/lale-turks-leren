import { CATEGORIES, DAILY_QUESTS, YOUTUBE_LESSONS } from './categories';
import {
  DAILY_QUESTS_TR,
  DUTCH_GRAMMAR_FOR_TR,
  YOUTUBE_LESSONS_TR_TO_NL,
} from './dutchGrammarForTr';
import { VOCAB_A1 } from './vocabA1';
import { VOCAB_A2 } from './vocabA2';
import { VOCAB_B1 } from './vocabB1';
import { VOCAB_PACK_1 } from './vocabPack1';
import { VOCAB_PACK_2 } from './vocabPack2';
import { VOCAB_PACK_3 } from './vocabPack3';
import { VOCAB_PACK_4 } from './vocabPack4';
import { VOCAB_PACK_5 } from './vocabPack5';
import { VOCAB_3K_A1 } from './vocab3kA1';
import { VOCAB_3K_A2 } from './vocab3kA2';
import { VOCAB_3K_B1 } from './vocab3kB1';
import { VOCAB_3K_B2 } from './vocab3kB2';
import { VOCAB_3K_SCENES_1 } from './vocab3kScenes1';
import { VOCAB_3K_SCENES_2 } from './vocab3kScenes2';
import { VOCAB_3K_B2_PLUS } from './vocab3kB2Plus';
import { DailyQuest, LearningDirection, VocabItem, YouTubeLesson } from '../types';

export { CATEGORIES, DAILY_QUESTS, YOUTUBE_LESSONS };

const RAW_VOCAB: VocabItem[] = [
  ...VOCAB_A1,
  ...VOCAB_A2,
  ...VOCAB_B1,
  ...VOCAB_PACK_1,
  ...VOCAB_PACK_2,
  ...VOCAB_PACK_3,
  ...VOCAB_PACK_4,
  ...VOCAB_PACK_5,
  ...VOCAB_3K_A1,
  ...VOCAB_3K_A2,
  ...VOCAB_3K_B1,
  ...VOCAB_3K_B2,
  ...VOCAB_3K_SCENES_1,
  ...VOCAB_3K_SCENES_2,
  ...VOCAB_3K_B2_PLUS,
];

// Deduplicate by normalized Turkish term while preserving order
const seen = new Set<string>();
export const VOCAB_ITEMS: VocabItem[] = RAW_VOCAB.filter((item) => {
  // Replace old Turkish grammar rules (isGrammar) in 'grammatica' with our new Functiewoorden & Smeerolie!
  if (item.categoryId === 'grammatica' && item.isGrammar) return false;
  const key = item.turkish.toLocaleLowerCase('tr-TR').trim();
  if (seen.has(key)) return false;
  seen.add(key);
  return true;
});

const VOCAB_ITEMS_TR_TO_NL: VocabItem[] = [
  ...DUTCH_GRAMMAR_FOR_TR,
  ...VOCAB_ITEMS.filter((w) => w.categoryId !== 'grammatica'),
  ...VOCAB_ITEMS.filter((w) => w.categoryId === 'grammatica'),
];

export function getVocabForDirection(dir: LearningDirection): VocabItem[] {
  return dir === 'tr-nl' ? VOCAB_ITEMS_TR_TO_NL : VOCAB_ITEMS;
}

export function getDailyQuestsForDirection(dir: LearningDirection): DailyQuest[] {
  return dir === 'tr-nl' ? DAILY_QUESTS_TR : DAILY_QUESTS;
}

export function getYouTubeLessonsForDirection(dir: LearningDirection): YouTubeLesson[] {
  return dir === 'tr-nl' ? YOUTUBE_LESSONS_TR_TO_NL : YOUTUBE_LESSONS;
}
