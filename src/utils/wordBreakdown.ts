import { LearningDirection, VocabItem } from '../types';
import { resolveVocabItem } from './i18n';

export interface MorphemePart {
  text: string;
  role: string; // e.g. "Stam", "Bezit (ons)", "Locatief (in/op)"
  meaning: string; // e.g. "huis", "ons", "in / op / bij"
  ruleHint?: string; // e.g. "4-voudige klinkerharmonie" or "KeTÇaP verzachting (p → b)"
  kind: 'root' | 'plural' | 'possessive' | 'case' | 'tense' | 'person' | 'deriv' | 'prefix';
}

export interface WordBreakdownResult {
  word: string;
  parts: MorphemePart[];
  summary: string;
  grammarTip?: string;
}

function cleanWord(raw: string): string {
  return raw.replace(/^[“”"'«»(¿¡]+|[.,!?;:”“"'»)]+$/g, '').trim();
}

// Curated high-frequency Turkish examples with crystal-clear breakdowns (especially KeTÇaP / irregulars / common grammar forms)
const CURATED_TR_BREAKDOWNS: Record<string, { parts: MorphemePart[]; summary: string; grammarTip?: string }> = {
  evimiz: {
    parts: [
      { text: 'ev', role: 'Stam', meaning: 'huis', kind: 'root' },
      { text: '-imiz', role: 'Bezit (ons)', meaning: 'ons', ruleHint: '4-voudige klinkerharmonie na "e" → -imiz', kind: 'possessive' },
    ],
    summary: 'ons huis',
    grammarTip: 'In het Turks plak je "ons" (-imiz/-ımız/-umuz/-ümüz) direct achter het woord zelf.',
  },
  evimizde: {
    parts: [
      { text: 'ev', role: 'Stam', meaning: 'huis', kind: 'root' },
      { text: '-imiz', role: 'Bezit (ons)', meaning: 'ons', kind: 'possessive' },
      { text: '-de', role: 'Plaats (Locatief)', meaning: 'in / bij', ruleHint: '2-voudige klinkerharmonie (e → -de)', kind: 'case' },
    ],
    summary: 'in ons huis',
  },
  evim: {
    parts: [
      { text: 'ev', role: 'Stam', meaning: 'huis', kind: 'root' },
      { text: '-im', role: 'Bezit (mijn)', meaning: 'mijn', ruleHint: '4-voudige klinkerharmonie na "e" → -im', kind: 'possessive' },
    ],
    summary: 'mijn huis',
  },
  evde: {
    parts: [
      { text: 'ev', role: 'Stam', meaning: 'huis', kind: 'root' },
      { text: '-de', role: 'Plaats (Locatief)', meaning: 'in / thuis', kind: 'case' },
    ],
    summary: 'thuis / in huis',
  },
  evden: {
    parts: [
      { text: 'ev', role: 'Stam', meaning: 'huis', kind: 'root' },
      { text: '-den', role: 'Herkomst (Ablatief)', meaning: 'uit / vanaf', kind: 'case' },
    ],
    summary: 'vanuit huis / het huis uit',
  },
  kitabım: {
    parts: [
      { text: 'kitab', role: 'Stam (kitap)', meaning: 'boek', ruleHint: 'KeTÇaP-verzachting: p → b vóór een klinker!', kind: 'root' },
      { text: '-ım', role: 'Bezit (mijn)', meaning: 'mijn', ruleHint: '4-voudige klinkerharmonie na "a" → -ım', kind: 'possessive' },
    ],
    summary: 'mijn boek',
    grammarTip: 'De stam is "kitap", maar omdat er een klinker (-ım) achter komt verzacht p naar b (KeTÇaP).',
  },
  kitabımız: {
    parts: [
      { text: 'kitab', role: 'Stam (kitap)', meaning: 'boek', ruleHint: 'KeTÇaP: p → b', kind: 'root' },
      { text: '-ımız', role: 'Bezit (ons)', meaning: 'ons', kind: 'possessive' },
    ],
    summary: 'ons boek',
  },
  mutfakta: {
    parts: [
      { text: 'mutfak', role: 'Stam', meaning: 'keuken', kind: 'root' },
      { text: '-ta', role: 'Plaats (Locatief)', meaning: 'in', ruleHint: 'Fıstıkçı Şahap: na harde "k" wordt -da → -ta!', kind: 'case' },
    ],
    summary: 'in de keuken',
    grammarTip: 'Na een harde medeklinker (f, s, t, k, ç, ş, h, p) verhardt -da altijd naar -ta.',
  },
  gideceğim: {
    parts: [
      { text: 'gid', role: 'Stam (gitmek)', meaning: 'gaan', ruleHint: 'KeTÇaP: t → d vóór klinker', kind: 'root' },
      { text: '-eceğ', role: 'Toekomst', meaning: 'zal / ga', ruleHint: 'KeTÇaP: -ecek → -eceğ vóór -im', kind: 'tense' },
      { text: '-im', role: 'Persoon (ik)', meaning: 'ik', kind: 'person' },
    ],
    summary: 'ik zal gaan / ik ga straks',
  },
  gidiyorum: {
    parts: [
      { text: 'gid', role: 'Stam (gitmek)', meaning: 'gaan', ruleHint: 'KeTÇaP: t → d', kind: 'root' },
      { text: '-iyor', role: 'Nu bezig (-iyor)', meaning: 'ben aan het', kind: 'tense' },
      { text: '-um', role: 'Persoon (ik)', meaning: 'ik', kind: 'person' },
    ],
    summary: 'ik ga (nu)',
  },
  geliyorum: {
    parts: [
      { text: 'gel', role: 'Stam (gelmek)', meaning: 'komen', kind: 'root' },
      { text: '-iyor', role: 'Nu bezig (-iyor)', meaning: 'ben aan het', kind: 'tense' },
      { text: '-um', role: 'Persoon (ik)', meaning: 'ik', kind: 'person' },
    ],
    summary: 'ik kom (nu)',
  },
  gittim: {
    parts: [
      { text: 'git', role: 'Stam (gitmek)', meaning: 'gaan', kind: 'root' },
      { text: '-ti', role: 'Verleden tijd', meaning: 'ging (zelf gezien)', ruleHint: 'Fıstıkçı Şahap: na "t" wordt -di → -ti', kind: 'tense' },
      { text: '-m', role: 'Persoon (ik)', meaning: 'ik', kind: 'person' },
    ],
    summary: 'ik ben gegaan / ik ging',
  },
  kardeşim: {
    parts: [
      { text: 'kardeş', role: 'Stam', meaning: 'broer / zus', kind: 'root' },
      { text: '-im', role: 'Bezit (mijn)', meaning: 'mijn', kind: 'possessive' },
    ],
    summary: 'mijn broer / zus',
  },
  arkadaşım: {
    parts: [
      { text: 'arkadaş', role: 'Stam', meaning: 'vriend(in)', kind: 'root' },
      { text: '-ım', role: 'Bezit (mijn)', meaning: 'mijn', kind: 'possessive' },
    ],
    summary: 'mijn vriend(in)',
  },
  arkadaşlarımız: {
    parts: [
      { text: 'arkadaş', role: 'Stam', meaning: 'vriend', kind: 'root' },
      { text: '-lar', role: 'Meervoud', meaning: 'vrienden', kind: 'plural' },
      { text: '-ımız', role: 'Bezit (ons)', meaning: 'onze', kind: 'possessive' },
    ],
    summary: 'onze vrienden',
  },
  arabamız: {
    parts: [
      { text: 'araba', role: 'Stam', meaning: 'auto', kind: 'root' },
      { text: '-mız', role: 'Bezit (ons)', meaning: 'onze', ruleHint: 'Na een klinker valt de eerste klinker van -ımız weg → -mız', kind: 'possessive' },
    ],
    summary: 'onze auto',
  },
  arabaya: {
    parts: [
      { text: 'araba', role: 'Stam', meaning: 'auto', kind: 'root' },
      { text: '-y-', role: 'Tussenletter', meaning: 'buffer', ruleHint: 'Voorkomt botsing tussen twee klinkers (a + a)', kind: 'deriv' },
      { text: '-a', role: 'Richting (Datief)', meaning: 'naar / in', kind: 'case' },
    ],
    summary: 'naar / in de auto',
  },
  nasılsın: {
    parts: [
      { text: 'nasıl', role: 'Stam', meaning: 'hoe', kind: 'root' },
      { text: '-sın', role: 'Persoon (jij)', meaning: 'ben jij', kind: 'person' },
    ],
    summary: 'hoe gaat het met je? (letterlijk: hoe-ben-jij)',
  },
  iyiyim: {
    parts: [
      { text: 'iyi', role: 'Stam', meaning: 'goed', kind: 'root' },
      { text: '-y-', role: 'Tussenletter', meaning: 'buffer', kind: 'deriv' },
      { text: '-im', role: 'Persoon (ik)', meaning: 'ik ben', kind: 'person' },
    ],
    summary: 'het gaat goed met mij (goed-ben-ik)',
  },
  görüşürüz: {
    parts: [
      { text: 'gör', role: 'Stam (görmek)', meaning: 'zien', kind: 'root' },
      { text: '-üş', role: 'Wederkerig', meaning: 'elkaar', kind: 'deriv' },
      { text: '-ür', role: 'Aorist (Geniş Zaman)', meaning: 'zullen', kind: 'tense' },
      { text: '-üz', role: 'Persoon (wij)', meaning: 'wij', kind: 'person' },
    ],
    summary: 'tot ziens! (letterlijk: wij zien elkaar weer)',
  },
  öğreniyorum: {
    parts: [
      { text: 'öğren', role: 'Stam (öğrenmek)', meaning: 'leren', kind: 'root' },
      { text: '-iyor', role: 'Nu bezig (-iyor)', meaning: 'ben aan het', kind: 'tense' },
      { text: '-um', role: 'Persoon (ik)', meaning: 'ik', kind: 'person' },
    ],
    summary: 'ik leer / ik ben aan het leren',
  },
  hollandalıyım: {
    parts: [
      { text: 'Hollanda', role: 'Stam', meaning: 'Nederland', kind: 'root' },
      { text: '-lı', role: 'Herkomst', meaning: 'afkomstig uit', kind: 'deriv' },
      { text: '-yım', role: 'Persoon (ik)', meaning: 'ik ben', kind: 'person' },
    ],
    summary: 'ik ben Nederlands',
  },
  anlamadım: {
    parts: [
      { text: 'anla', role: 'Stam (anlamak)', meaning: 'begrijpen', kind: 'root' },
      { text: '-ma', role: 'Ontkenning', meaning: 'niet', kind: 'deriv' },
      { text: '-dı', role: 'Verleden tijd', meaning: 'heb', kind: 'tense' },
      { text: '-m', role: 'Persoon (ik)', meaning: 'ik', kind: 'person' },
    ],
    summary: 'ik heb het niet begrepen',
  },
};

function findRootInVocab(
  candidateStem: string,
  vocabList: VocabItem[],
  direction: LearningDirection
): { target: string; native: string } | null {
  const isTrTarget = direction === 'nl-tr';
  const norm = (s: string) =>
    isTrTarget ? s.toLocaleLowerCase('tr-TR').trim() : s.toLowerCase().trim();
  const c = norm(candidateStem);
  if (c.length < 2) return null;

  // Also test KeTÇaP reverse softening (b->p, d->t, c->ç, ğ->k)
  const variants = [c];
  if (isTrTarget && c.length >= 3) {
    const last = c[c.length - 1];
    const base = c.slice(0, -1);
    if (last === 'b') variants.push(base + 'p');
    if (last === 'd') variants.push(base + 't');
    if (last === 'c') variants.push(base + 'ç');
    if (last === 'ğ') variants.push(base + 'k');
  }

  for (const item of vocabList) {
    const res = resolveVocabItem(item, direction);
    const primary = norm(res.target.split('/')[0]);
    const bare = primary.replace(/^(de|het|een)\s+/, '');
    const verbStem =
      isTrTarget && /(mek|mak)$/.test(bare) && bare.length >= 5
        ? bare.slice(0, -3)
        : bare;
    if (variants.includes(bare) || variants.includes(verbStem)) {
      return { target: res.target.split('/')[0].trim(), native: res.native };
    }
  }
  return null;
}

/**
 * Rule-based Turkish agglutinative morpheme analyzer (peels suffixes right-to-left).
 */
function analyzeTurkishWord(word: string, vocabList: VocabItem[]): WordBreakdownResult {
  const clean = cleanWord(word);
  const lower = clean.toLocaleLowerCase('tr-TR').replace(/[’']/g, '');

  if (CURATED_TR_BREAKDOWNS[lower]) {
    return {
      word: clean,
      ...CURATED_TR_BREAKDOWNS[lower],
    };
  }

  // First check if the whole word itself is an exact uninflected root in vocabList
  const exactRoot = findRootInVocab(lower, vocabList, 'nl-tr');
  if (exactRoot) {
    return {
      word: clean,
      parts: [
        {
          text: clean,
          role: 'Grondwoord (Stam)',
          meaning: exactRoot.native,
          kind: 'root',
        },
      ],
      summary: exactRoot.native,
      grammarTip: 'Dit is een los grondwoord zonder achtervoegsels.',
    };
  }

  let stem = lower;
  const suffixes: MorphemePart[] = [];

  // 1. Verb tense + person endings
  const verbEndings: { re: RegExp; parts: MorphemePart[] }[] = [
    {
      re: /(iyor|ıyor|uyor|üyor)(um)$/,
      parts: [
        { text: '-$1', role: 'Tijd (nu bezig)', meaning: 'bezig met', kind: 'tense' },
        { text: '-$2', role: 'Persoon (ik)', meaning: 'ik', kind: 'person' },
      ],
    },
    {
      re: /(iyor|ıyor|uyor|üyor)(sun)$/,
      parts: [
        { text: '-$1', role: 'Tijd (nu bezig)', meaning: 'bezig met', kind: 'tense' },
        { text: '-$2', role: 'Persoon (jij)', meaning: 'jij', kind: 'person' },
      ],
    },
    {
      re: /(iyor|ıyor|uyor|üyor)(uz)$/,
      parts: [
        { text: '-$1', role: 'Tijd (nu bezig)', meaning: 'bezig met', kind: 'tense' },
        { text: '-$2', role: 'Persoon (wij)', meaning: 'wij', kind: 'person' },
      ],
    },
    {
      re: /(iyor|ıyor|uyor|üyor)(sunuz)$/,
      parts: [
        { text: '-$1', role: 'Tijd (nu bezig)', meaning: 'bezig met', kind: 'tense' },
        { text: '-$2', role: 'Persoon (jullie/u)', meaning: 'jullie / u', kind: 'person' },
      ],
    },
    {
      re: /(iyor|ıyor|uyor|üyor)$/,
      parts: [{ text: '-$1', role: 'Tijd (nu bezig)', meaning: 'hij/zij is aan het', kind: 'tense' }],
    },
    {
      re: /(eceğ|acağ)(im|ım)$/,
      parts: [
        { text: '-$1', role: 'Toekomst (-ecek/-acak)', meaning: 'zal / gaat', ruleHint: 'KeTÇaP: k → ğ', kind: 'tense' },
        { text: '-$2', role: 'Persoon (ik)', meaning: 'ik', kind: 'person' },
      ],
    },
    {
      re: /(ecek|acak)(sin|sın)$/,
      parts: [
        { text: '-$1', role: 'Toekomst', meaning: 'zult / gaat', kind: 'tense' },
        { text: '-$2', role: 'Persoon (jij)', meaning: 'jij', kind: 'person' },
      ],
    },
    {
      re: /(eceğ|acağ)(iz|ız)$/,
      parts: [
        { text: '-$1', role: 'Toekomst', meaning: 'zullen', ruleHint: 'KeTÇaP: k → ğ', kind: 'tense' },
        { text: '-$2', role: 'Persoon (wij)', meaning: 'wij', kind: 'person' },
      ],
    },
    {
      re: /(di|dı|du|dü|ti|tı|tu|tü)(m)$/,
      parts: [
        { text: '-$1', role: 'Verleden tijd', meaning: 'deed (zelf gezien)', kind: 'tense' },
        { text: '-$2', role: 'Persoon (ik)', meaning: 'ik', kind: 'person' },
      ],
    },
    {
      re: /(di|dı|du|dü|ti|tı|tu|tü)(n)$/,
      parts: [
        { text: '-$1', role: 'Verleden tijd', meaning: 'deed', kind: 'tense' },
        { text: '-$2', role: 'Persoon (jij)', meaning: 'jij', kind: 'person' },
      ],
    },
    {
      re: /(di|dı|du|dü|ti|tı|tu|tü)(k)$/,
      parts: [
        { text: '-$1', role: 'Verleden tijd', meaning: 'deden', kind: 'tense' },
        { text: '-$2', role: 'Persoon (wij)', meaning: 'wij', kind: 'person' },
      ],
    },
    {
      re: /(miş|mış|muş|müş)(im|ım|um|üm)?$/,
      parts: [
        { text: '-$1', role: 'Gehoorde verleden tijd', meaning: 'blijkbaar / gehoord', kind: 'tense' },
      ],
    },
  ];

  let matchedVerb = false;
  for (const rule of verbEndings) {
    const m = stem.match(rule.re);
    if (m && stem.length - m[0].length >= 2) {
      matchedVerb = true;
      const expanded = rule.parts.map((p) => ({
        ...p,
        text: p.text.replace('$1', m[1] || '').replace('$2', m[2] || ''),
      }));
      suffixes.unshift(...expanded);
      stem = stem.slice(0, stem.length - m[0].length);
      // Check optional verb negation (-me/-ma/-mi/-mı) right before tense
      const negM = stem.match(/(me|ma|mi|mı|mu|mü)$/);
      if (negM && stem.length - negM[0].length >= 2) {
        const testStem = stem.slice(0, stem.length - negM[0].length);
        if (findRootInVocab(testStem, vocabList, 'nl-tr')) {
          suffixes.unshift({ text: `-${negM[1]}`, role: 'Ontkenning', meaning: 'niet', kind: 'deriv' });
          stem = testStem;
        }
      }
      break;
    }
  }

  // 2. Nominal suffixes (Case -> Possessive -> Plural) if not already matched as conjugated verb
  if (!matchedVerb) {
    // 2a. Case endings (Locative, Ablative, Instrumental, Genitive, Dative)
    const caseRules: { re: RegExp; role: string; meaning: string; ruleHint?: string }[] = [
      { re: /(den|dan)$/, role: 'Herkomst (Ablatief)', meaning: 'uit / vanaf', ruleHint: '2-voudige klinkerharmonie' },
      { re: /(ten|tan)$/, role: 'Herkomst (Ablatief)', meaning: 'uit / vanaf', ruleHint: 'Fıstıkçı Şahap: d → t na harde letter' },
      { re: /(de|da)$/, role: 'Plaats (Locatief)', meaning: 'in / op / bij', ruleHint: '2-voudige klinkerharmonie' },
      { re: /(te|ta)$/, role: 'Plaats (Locatief)', meaning: 'in / op / bij', ruleHint: 'Fıstıkçı Şahap: d → t na harde letter' },
      { re: /(yle|yla|le|la)$/, role: 'Instrumenteel', meaning: 'met', ruleHint: 'Verkorte vorm van "ile" (met)' },
      { re: /(nin|nın|nun|nün)$/, role: 'Genitief (van)', meaning: 'van', ruleHint: 'Tussenletter "n" + bezitsrelatie' },
      { re: /(ye|ya)$/, role: 'Richting (Datief)', meaning: 'naar / aan', ruleHint: 'Tussenletter "y" + richting' },
      { re: /(e|a)$/, role: 'Richting (Datief)', meaning: 'naar / aan' },
    ];

    for (const cRule of caseRules) {
      const m = stem.match(cRule.re);
      if (m && stem.length - m[0].length >= 2) {
        const rem = stem.slice(0, stem.length - m[0].length);
        // Only strip 1-letter dative (-e/-a) if the remainder is a known stem or ends in possessive/plural
        if (m[0].length === 1 && !findRootInVocab(rem, vocabList, 'nl-tr') && !/(ler|lar|im|ım|um|üm|imiz|ımız|umuz|ümüz)$/.test(rem)) {
          continue;
        }
        suffixes.unshift({
          text: `-${m[1]}`,
          role: cRule.role,
          meaning: cRule.meaning,
          ruleHint: cRule.ruleHint,
          kind: 'case',
        });
        stem = rem;
        break;
      }
    }

    // 2b. Possessive endings (-imiz/-ımız/-umuz/-ümüz, -iniz, -im/-ım/-um/-üm, -in/-ın)
    const possRules: { re: RegExp; role: string; meaning: string; ruleHint?: string }[] = [
      { re: /(imiz|ımız|umuz|ümüz|miz|mız|muz|müz)$/, role: 'Bezit (ons)', meaning: 'ons / onze', ruleHint: '4-voudige klinkerharmonie' },
      { re: /(iniz|ınız|unuz|ünüz|niz|nız|nuz|nüz)$/, role: 'Bezit (jullie/uw)', meaning: 'jullie / uw', ruleHint: '4-voudige klinkerharmonie' },
      { re: /(im|ım|um|üm)$/, role: 'Bezit (mijn)', meaning: 'mijn', ruleHint: '4-voudige klinkerharmonie' },
      { re: /(in|ın|un|ün)$/, role: 'Bezit (jouw)', meaning: 'jouw', ruleHint: '4-voudige klinkerharmonie' },
      { re: /(si|sı|su|sü)$/, role: 'Bezit (zijn/haar)', meaning: 'zijn / haar', ruleHint: 'Tussenletter "s" na klinker' },
    ];

    for (const pRule of possRules) {
      const m = stem.match(pRule.re);
      if (m && stem.length - m[0].length >= 2) {
        const rem = stem.slice(0, stem.length - m[0].length);
        // Verify remainder looks like a real stem or plural
        if (findRootInVocab(rem, vocabList, 'nl-tr') || /(ler|lar)$/.test(rem) || m[0].length >= 3) {
          suffixes.unshift({
            text: `-${m[1]}`,
            role: pRule.role,
            meaning: pRule.meaning,
            ruleHint: pRule.ruleHint,
            kind: 'possessive',
          });
          stem = rem;
          break;
        }
      }
    }

    // 2c. Plural (-ler / -lar)
    const plM = stem.match(/(ler|lar)$/);
    if (plM && stem.length - plM[0].length >= 2) {
      suffixes.unshift({
        text: `-${plM[1]}`,
        role: 'Meervoud',
        meaning: 'meerdere (-en/-s)',
        ruleHint: '2-voudige klinkerharmonie (e/i/ö/ü → -ler, a/ı/o/u → -lar)',
        kind: 'plural',
      });
      stem = stem.slice(0, stem.length - plM[0].length);
    }

    // 2d. Derivational (-li/-lı/-lu/-lü, -siz/-sız/-suz/-süz)
    const derivM = stem.match(/(siz|sız|suz|süz)$/);
    if (derivM && stem.length - derivM[0].length >= 2) {
      suffixes.unshift({
        text: `-${derivM[1]}`,
        role: 'Zonder (-siz)',
        meaning: 'zonder',
        kind: 'deriv',
      });
      stem = stem.slice(0, stem.length - derivM[0].length);
    }
  }

  const rootMatch = findRootInVocab(stem, vocabList, 'nl-tr');
  const rootPart: MorphemePart = {
    text: stem,
    role: rootMatch ? `Stam (${rootMatch.target})` : 'Stam',
    meaning: rootMatch ? rootMatch.native : 'grondwoord',
    kind: 'root',
  };

  const parts = [rootPart, ...suffixes];
  const summary =
    suffixes.length > 0
      ? `${parts.map((p) => p.text).join(' + ')}${rootMatch ? ` → ${rootMatch.native}` : ''}`
      : rootMatch?.native || 'Enkelvoudig Turks woord';

  return {
    word: clean,
    parts,
    summary,
    grammarTip:
      suffixes.length > 0
        ? 'Het Turks plakt betekenis van links naar rechts op de stam: Stam + Meervoud + Bezit + Naamval (of Tijd + Persoon).'
        : 'Dit woord staat in de basisvorm zonder extra achtervoegsels.',
  };
}

/**
 * Simple Dutch morpheme analyzer for Turkish learners (tr-nl):
 * recognizes de/het, diminutives (-je/-tje), plurals (-en/-s), past participles (ge-...), separable prefixes.
 */
function analyzeDutchWord(word: string, vocabList: VocabItem[]): WordBreakdownResult {
  const clean = cleanWord(word);
  const lower = clean.toLowerCase();
  const rootMatch = findRootInVocab(lower, vocabList, 'tr-nl');

  const parts: MorphemePart[] = [];

  if (lower.startsWith('ge') && lower.length >= 6 && /(t|d|en)$/.test(lower)) {
    const inner = lower.slice(2);
    parts.push({ text: 'ge-', role: 'Ön ek (Perfectum)', meaning: 'geçmiş zaman ortacı', kind: 'prefix' });
    parts.push({ text: inner, role: 'Fiil kökü + ek', meaning: rootMatch?.native || 'fiil', kind: 'root' });
    return {
      word: clean,
      parts,
      summary: rootMatch?.native || 'Perfectum (geçmiş zaman) fiil formu',
      grammarTip: 'Hollandacada Perfectum genellikle "ge- + kök + -t/-d" (’t kofschip kuralı) ile kurulur.',
    };
  }

  if (/(tje|pje|etje|je)$/.test(lower) && lower.length >= 5) {
    const m = lower.match(/(etje|tje|pje|je)$/)!;
    const stem = lower.slice(0, lower.length - m[0].length);
    const stemHit = findRootInVocab(stem, vocabList, 'tr-nl');
    parts.push({ text: stem, role: 'Kök', meaning: stemHit?.native || 'isim', kind: 'root' });
    parts.push({ text: `-${m[0]}`, role: 'Küçültme (-je)', meaning: 'küçük / sevimli (her zaman "het"!)', kind: 'deriv' });
    return {
      word: clean,
      parts,
      summary: stemHit ? `küçük ${stemHit.native}` : 'Küçültme eki alan isim (het-kelimesi)',
      grammarTip: 'Hollandacada -je/-tje eki alan TÜM kelimeler otomatik olarak "het" artikeli alır!',
    };
  }

  if (rootMatch) {
    return {
      word: clean,
      parts: [{ text: clean, role: 'Temel kelime', meaning: rootMatch.native, kind: 'root' }],
      summary: rootMatch.native,
      grammarTip: 'Kelimeyi artikeliyle (de/het) birlikte blok halinde hatırlamak çok işe yarar.',
    };
  }

  return {
    word: clean,
    parts: [{ text: clean, role: 'Kelime', meaning: 'Hollandaca kelime', kind: 'root' }],
    summary: clean,
  };
}

export function analyzeWordMorphemes(
  word: string,
  direction: LearningDirection,
  vocabList: VocabItem[]
): WordBreakdownResult {
  if (direction === 'tr-nl') {
    return analyzeDutchWord(word, vocabList);
  }
  return analyzeTurkishWord(word, vocabList);
}
