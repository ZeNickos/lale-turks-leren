import { CATEGORIES, DAILY_QUESTS, YOUTUBE_LESSONS } from './categories';
import { VOCAB_A1 } from './vocabA1';
import { VOCAB_A2 } from './vocabA2';
import { VOCAB_B1 } from './vocabB1';
import { VOCAB_PACK_1 } from './vocabPack1';
import { VOCAB_PACK_2 } from './vocabPack2';
import { VOCAB_PACK_3 } from './vocabPack3';
import { VOCAB_PACK_4 } from './vocabPack4';
import { VOCAB_PACK_5 } from './vocabPack5';
import { VocabItem } from '../types';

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
];

// Deduplicate by normalized Turkish term while preserving order
const seen = new Set<string>();
export const VOCAB_ITEMS: VocabItem[] = RAW_VOCAB.filter((item) => {
  const key = item.turkish.toLocaleLowerCase('tr-TR').trim();
  if (seen.has(key)) return false;
  seen.add(key);
  return true;
});
