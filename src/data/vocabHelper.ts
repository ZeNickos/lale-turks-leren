import { CategoryId, VocabItem } from '../types';

export type CompactVocabTuple = [
  turkish: string,
  dutch: string,
  phonetic: string,
  emoji: string,
  exampleTr?: string,
  exampleNl?: string
];

function makeDefaultExample(
  categoryId: CategoryId,
  tr: string,
  nl: string
): { exampleTr: string; exampleNl: string } {
  const cleanTr = tr.split('/')[0].trim();
  const cleanNl = nl.split('/')[0].trim().toLowerCase();

  switch (categoryId) {
    case 'werkwoorden':
    case 'werkwoorden-plus':
      return {
        exampleTr: `Bugün ${cleanTr.toLocaleLowerCase('tr-TR')} istiyorum.`,
        exampleNl: `Vandaag wil ik ${cleanNl}.`,
      };
    case 'gevoelens':
      return {
        exampleTr: `Bu gerçekten çok ${cleanTr.toLocaleLowerCase('tr-TR')}.`,
        exampleNl: `Dit is echt heel ${cleanNl}.`,
      };
    case 'kleuren-vormen':
      return {
        exampleTr: `Bu renk ${cleanTr.toLocaleLowerCase('tr-TR')}, çok güzel!`,
        exampleNl: `Dit is ${cleanNl}, heel mooi!`,
      };
    case 'eten-drinken':
      return {
        exampleTr: `Biraz ${cleanTr.toLocaleLowerCase('tr-TR')} alabilir miyim?`,
        exampleNl: `Mag ik een beetje ${cleanNl} krijgen?`,
      };
    case 'kleding':
      return {
        exampleTr: `Bu ${cleanTr.toLocaleLowerCase('tr-TR')} çok şık duruyor.`,
        exampleNl: `Deze/dit ${cleanNl} staat heel mooi.`,
      };
    case 'reizen':
      return {
        exampleTr: `Afedersiniz, ${cleanTr.toLocaleLowerCase('tr-TR')} nerede?`,
        exampleNl: `Pardon, waar is ${cleanNl}?`,
      };
    case 'gesprekken':
      return {
        exampleTr: `${cleanTr}`,
        exampleNl: `${nl}`,
      };
    case 'meest-gebruikt':
    case 'cijfers-tijd':
    case 'grammatica':
      return {
        exampleTr: `Türkçede "${cleanTr}" kelimesi çok sık kullanılır.`,
        exampleNl: `In het Turks wordt "${cleanTr}" (${cleanNl}) heel vaak gebruikt.`,
      };
    case 'lichaam':
      return {
        exampleTr: `Sağlığımız için "${cleanTr.toLocaleLowerCase('tr-TR')}" çok önemli.`,
        exampleNl: `Voor onze gezondheid is "${cleanNl}" heel belangrijk.`,
      };
    case 'maatschappij':
    case 'cultuur':
    case 'verdieping-b2':
      return {
        exampleTr: `Bugün "${cleanTr.toLocaleLowerCase('tr-TR')}" hakkında konuşuyoruz.`,
        exampleNl: `Vandaag praten we over "${cleanNl}".`,
      };
    default:
      return {
        exampleTr: `Bu bir ${cleanTr.toLocaleLowerCase('tr-TR')}.`,
        exampleNl: `Dit is een ${cleanNl}.`,
      };
  }
}

export function trToDutchPhonetic(tr: string): string {
  return tr
    .split('/')[0]
    .trim()
    .replace(/Ç/g, 'Tsj')
    .replace(/ç/g, 'tsj')
    .replace(/Ş/g, 'Sj')
    .replace(/ş/g, 'sj')
    .replace(/C/g, 'Dzj')
    .replace(/c/g, 'dzj')
    .replace(/Ğ|ğ/g, '')
    .replace(/ı/g, 'uh')
    .replace(/İ/g, 'I')
    .replace(/ü/g, 'uu')
    .replace(/ö/g, 'eu')
    .replace(/y/g, 'j');
}

export function buildCompactVocab(
  categoryId: CategoryId,
  prefix: string,
  entries: string[]
): VocabItem[] {
  return entries.map((line, i) => {
    const parts = line.split('|');
    const turkish = (parts[0] || '').trim();
    const dutch = (parts[1] || '').trim();
    const emoji = (parts[2] || '✨').trim();
    const exTr = parts[3]?.trim();
    const exNl = parts[4]?.trim();
    const phonetic = trToDutchPhonetic(turkish);
    const def = makeDefaultExample(categoryId, turkish, dutch);
    return {
      id: `${prefix}-${i + 1}`,
      categoryId,
      turkish,
      dutch,
      phonetic,
      exampleTr: exTr || def.exampleTr,
      exampleNl: exNl || def.exampleNl,
      visualTip: `Visualiseer "${dutch}" ${emoji} en spreek hardop uit: ${phonetic}.`,
      illustration: 'badge',
      emoji,
    };
  });
}

export function buildVocabPack(
  categoryId: CategoryId,
  prefix: string,
  rows: CompactVocabTuple[]
): VocabItem[] {
  return rows.map((row, i) => {
    const [turkish, dutch, phonetic, emoji, exTr, exNl] = row;
    const def = makeDefaultExample(categoryId, turkish, dutch);
    return {
      id: `${prefix}-${i + 1}`,
      categoryId,
      turkish,
      dutch,
      phonetic,
      exampleTr: exTr || def.exampleTr,
      exampleNl: exNl || def.exampleNl,
      visualTip: `Visualiseer "${dutch}" ${emoji} en spreek hardop uit: ${phonetic}.`,
      illustration: 'badge',
      emoji,
    };
  });
}
