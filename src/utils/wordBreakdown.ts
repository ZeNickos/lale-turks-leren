import { LearningDirection, VocabItem } from '../types';
import { resolveVocabItem } from './i18n';

export interface MorphemePart {
  text: string;
  role: string; // e.g. "Stam", "Bezit (ons)", "Locatief (in/op)"
  meaning: string; // e.g. "huis", "ons", "in / op / bij"
  ruleHint?: string; // e.g. "4-voudige klinkerharmonie" or "KeTÇaP verzachting (p → b)"
  kind: 'root' | 'plural' | 'possessive' | 'case' | 'tense' | 'person' | 'deriv' | 'prefix';
}

export interface RelatedForm {
  label: string; // e.g. "Şimdiki (ik)", "Şimdiki (hij/u)", "Geçmiş (Imperfectum)"
  value: string; // e.g. "ik heb", "hij/u heeft", "had / hadden"
  highlight?: boolean;
}

export interface WordBreakdownResult {
  word: string;
  parts: MorphemePart[];
  summary: string;
  grammarTip?: string;
  relatedForms?: RelatedForm[];
}

function cleanWord(raw: string): string {
  return raw.replace(/^[“”"'«»(¿¡]+|[.,!?;:”“"'»)]+$/g, '').trim();
}

// Curated high-frequency Turkish examples with crystal-clear breakdowns (pronouns, KeTÇaP, common verbs & phrases)
const CURATED_TR_BREAKDOWNS: Record<string, { parts: MorphemePart[]; summary: string; grammarTip?: string }> = {
  benim: {
    parts: [
      { text: 'ben', role: 'Stam (Persoonlijk voornaamwoord)', meaning: 'ik', kind: 'root' },
      { text: '-im', role: 'Genitief (van / bezit)', meaning: 'van mij → mijn', ruleHint: 'Uitzondering: bij "ben" en "biz" is de van-uitgang -im (niet -in)!', kind: 'possessive' },
    ],
    summary: 'mijn / van mij',
    grammarTip: 'Let op: "ben" = ik, "-im" = van mij. Samen "benim" (mijn). Het woord erna krijgt óók een bezitsuitgang: benim ad-ım (mijn naam).',
  },
  senin: {
    parts: [
      { text: 'sen', role: 'Stam (Persoonlijk voornaamwoord)', meaning: 'jij', kind: 'root' },
      { text: '-in', role: 'Genitief (van / bezit)', meaning: 'van jou → jouw', ruleHint: '4-voudige klinkerharmonie na "e" → -in', kind: 'possessive' },
    ],
    summary: 'jouw / van jou',
    grammarTip: '"sen" = jij, "-in" = van jou. Het woord erna krijgt ook "-in/-ın": senin ad-ın (jouw naam).',
  },
  onun: {
    parts: [
      { text: 'o', role: 'Stam', meaning: 'hij / zij / het', kind: 'root' },
      { text: '-n-', role: 'Tussenletter', meaning: 'buffer', ruleHint: 'Voorkomt botsing tussen klinkers (o + u)', kind: 'deriv' },
      { text: '-un', role: 'Genitief (van / bezit)', meaning: 'van hem/haar → zijn/haar', kind: 'possessive' },
    ],
    summary: 'zijn / haar',
  },
  bizim: {
    parts: [
      { text: 'biz', role: 'Stam', meaning: 'wij', kind: 'root' },
      { text: '-im', role: 'Genitief (van / bezit)', meaning: 'van ons → ons/onze', ruleHint: 'Uitzondering: net als "benim" krijgt "biz" -im!', kind: 'possessive' },
    ],
    summary: 'ons / onze',
  },
  sizin: {
    parts: [
      { text: 'siz', role: 'Stam', meaning: 'jullie / u', kind: 'root' },
      { text: '-in', role: 'Genitief (van / bezit)', meaning: 'van jullie / uw', kind: 'possessive' },
    ],
    summary: 'jullie / uw',
  },
  onların: {
    parts: [
      { text: 'o', role: 'Stam', meaning: 'hij / zij', kind: 'root' },
      { text: '-n-lar', role: 'Meervoud', meaning: 'zij (meervoud)', kind: 'plural' },
      { text: '-ın', role: 'Genitief (van / bezit)', meaning: 'van hen → hun', kind: 'possessive' },
    ],
    summary: 'hun / van hen',
  },
  adım: {
    parts: [
      { text: 'ad', role: 'Stam', meaning: 'naam', kind: 'root' },
      { text: '-ım', role: 'Bezit (mijn)', meaning: 'mijn', ruleHint: '4-voudige klinkerharmonie na "a" → -ım', kind: 'possessive' },
    ],
    summary: 'mijn naam',
    grammarTip: '"ad" = naam, "-ım" = mijn. Daarom zeg je "(Benim) adım..." = Mijn naam is...',
  },
  adın: {
    parts: [
      { text: 'ad', role: 'Stam', meaning: 'naam', kind: 'root' },
      { text: '-ın', role: 'Bezit (jouw)', meaning: 'jouw', ruleHint: '4-voudige klinkerharmonie na "a" → -ın', kind: 'possessive' },
    ],
    summary: 'jouw naam',
  },
  adınız: {
    parts: [
      { text: 'ad', role: 'Stam', meaning: 'naam', kind: 'root' },
      { text: '-ınız', role: 'Bezit (uw / jullie)', meaning: 'uw / jullie', kind: 'possessive' },
    ],
    summary: 'uw naam (beleefd)',
  },
  bana: {
    parts: [
      { text: 'ban', role: 'Stam (ben)', meaning: 'ik', ruleHint: 'Uitzondering: ben + -e wordt altijd "bana"!', kind: 'root' },
      { text: '-a', role: 'Richting (Datief)', meaning: 'aan / naar mij', kind: 'case' },
    ],
    summary: 'aan mij / naar mij',
  },
  sana: {
    parts: [
      { text: 'san', role: 'Stam (sen)', meaning: 'jij', ruleHint: 'Uitzondering: sen + -e wordt altijd "sana"!', kind: 'root' },
      { text: '-a', role: 'Richting (Datief)', meaning: 'aan / naar jou', kind: 'case' },
    ],
    summary: 'aan jou / naar jou',
  },
  bende: {
    parts: [
      { text: 'ben', role: 'Stam', meaning: 'ik', kind: 'root' },
      { text: '-de', role: 'Plaats (Locatief)', meaning: 'bij mij', kind: 'case' },
    ],
    summary: 'bij mij / ik heb het bij me',
  },
  sende: {
    parts: [
      { text: 'sen', role: 'Stam', meaning: 'jij', kind: 'root' },
      { text: '-de', role: 'Plaats (Locatief)', meaning: 'bij jou', kind: 'case' },
    ],
    summary: 'bij jou',
  },
  benimle: {
    parts: [
      { text: 'benim', role: 'Stam (ben + -im)', meaning: 'mijn / mij', kind: 'root' },
      { text: '-le', role: 'Instrumenteel (ile)', meaning: 'met', kind: 'case' },
    ],
    summary: 'met mij',
  },
  seninle: {
    parts: [
      { text: 'senin', role: 'Stam (sen + -in)', meaning: 'jouw / jou', kind: 'root' },
      { text: '-le', role: 'Instrumenteel (ile)', meaning: 'met', kind: 'case' },
    ],
    summary: 'met jou',
  },
  burada: {
    parts: [
      { text: 'bura', role: 'Stam', meaning: 'deze plek', kind: 'root' },
      { text: '-da', role: 'Plaats (Locatief)', meaning: 'op / in', kind: 'case' },
    ],
    summary: 'hier (op deze plek)',
  },
  orada: {
    parts: [
      { text: 'ora', role: 'Stam', meaning: 'die plek', kind: 'root' },
      { text: '-da', role: 'Plaats (Locatief)', meaning: 'op / in', kind: 'case' },
    ],
    summary: 'daar (op die plek)',
  },
  nerede: {
    parts: [
      { text: 'nere', role: 'Stam', meaning: 'welke plek', kind: 'root' },
      { text: '-de', role: 'Plaats (Locatief)', meaning: 'op / in', kind: 'case' },
    ],
    summary: 'waar?',
  },
  nereden: {
    parts: [
      { text: 'nere', role: 'Stam', meaning: 'welke plek', kind: 'root' },
      { text: '-den', role: 'Herkomst (Ablatief)', meaning: 'vanuit / vanaf', kind: 'case' },
    ],
    summary: 'waar vandaan?',
  },
  nereye: {
    parts: [
      { text: 'nere', role: 'Stam', meaning: 'welke plek', kind: 'root' },
      { text: '-y-', role: 'Tussenletter', meaning: 'buffer', kind: 'deriv' },
      { text: '-e', role: 'Richting (Datief)', meaning: 'naar', kind: 'case' },
    ],
    summary: 'waarheen?',
  },
  teşekkürler: {
    parts: [
      { text: 'teşekkür', role: 'Stam', meaning: 'dank', kind: 'root' },
      { text: '-ler', role: 'Meervoud', meaning: 'meerdere (danken)', ruleHint: '2-voudige klinkerharmonie na "ü" → -ler', kind: 'plural' },
    ],
    summary: 'bedankt / dank je wel',
  },
  istiyorum: {
    parts: [
      { text: 'isti', role: 'Stam (istemek)', meaning: 'willen', ruleHint: 'Klinkervernauwing: iste- → isti- vóór -yor', kind: 'root' },
      { text: '-yor', role: 'Tijd (nu bezig)', meaning: 'wil (nu)', kind: 'tense' },
      { text: '-um', role: 'Persoon (ik)', meaning: 'ik', kind: 'person' },
    ],
    summary: 'ik wil',
  },
  seviyorum: {
    parts: [
      { text: 'sev', role: 'Stam (sevmek)', meaning: 'houden van / leuk vinden', kind: 'root' },
      { text: '-iyor', role: 'Tijd (nu bezig)', meaning: 'hou van', kind: 'tense' },
      { text: '-um', role: 'Persoon (ik)', meaning: 'ik', kind: 'person' },
    ],
    summary: 'ik hou van / ik vind leuk',
  },
  biliyorum: {
    parts: [
      { text: 'bil', role: 'Stam (bilmek)', meaning: 'weten', kind: 'root' },
      { text: '-iyor', role: 'Tijd (nu bezig)', meaning: 'weet', kind: 'tense' },
      { text: '-um', role: 'Persoon (ik)', meaning: 'ik', kind: 'person' },
    ],
    summary: 'ik weet het',
  },
  bilmiyorum: {
    parts: [
      { text: 'bil', role: 'Stam (bilmek)', meaning: 'weten', kind: 'root' },
      { text: '-mi', role: 'Ontkenning (-me)', meaning: 'niet', ruleHint: 'e → i vernauwing vóór -yor', kind: 'deriv' },
      { text: '-yor', role: 'Tijd (nu bezig)', meaning: 'weet', kind: 'tense' },
      { text: '-um', role: 'Persoon (ik)', meaning: 'ik', kind: 'person' },
    ],
    summary: 'ik weet het niet',
  },
  misin: {
    parts: [
      { text: 'mi', role: 'Vraagpartikel', meaning: 'vraag (ja/nee)', kind: 'deriv' },
      { text: '-sin', role: 'Persoon (jij)', meaning: 'jij', kind: 'person' },
    ],
    summary: 'vraagvorm voor "jij" (schrijf je altijd los van het woord ervoor!)',
  },
  mısın: {
    parts: [
      { text: 'mı', role: 'Vraagpartikel', meaning: 'vraag (ja/nee)', kind: 'deriv' },
      { text: '-sın', role: 'Persoon (jij)', meaning: 'jij', kind: 'person' },
    ],
    summary: 'vraagvorm voor "jij" (4-voudige klinkerharmonie)',
  },
  musun: {
    parts: [
      { text: 'mu', role: 'Vraagpartikel', meaning: 'vraag (ja/nee)', kind: 'deriv' },
      { text: '-sun', role: 'Persoon (jij)', meaning: 'jij', kind: 'person' },
    ],
    summary: 'vraagvorm voor "jij" (na o/u → mu)',
  },
  misiniz: {
    parts: [
      { text: 'mi', role: 'Vraagpartikel', meaning: 'vraag (ja/nee)', kind: 'deriv' },
      { text: '-siniz', role: 'Persoon (u / jullie)', meaning: 'u / jullie', kind: 'person' },
    ],
    summary: 'beleefde vraagvorm voor "u / jullie"',
  },
  mısınız: {
    parts: [
      { text: 'mı', role: 'Vraagpartikel', meaning: 'vraag (ja/nee)', kind: 'deriv' },
      { text: '-sınız', role: 'Persoon (u / jullie)', meaning: 'u / jullie', kind: 'person' },
    ],
    summary: 'beleefde vraagvorm voor "u / jullie"',
  },
  // Vaste positiewoorden (altijd volledig meerlaags ontleed met 3e pers. bezit + zamir n'si + naamval!)
  arkasında: {
    parts: [
      { text: 'arka', role: 'Stam', meaning: 'achterkant', kind: 'root' },
      { text: '-sı', role: 'Bezit (3e pers.)', meaning: 'zijn/haar/de', ruleHint: 'Tussenletter "s" omdat "arka" op een klinker eindigt', kind: 'possessive' },
      { text: '-n-', role: 'Tussenletter (zamir n’si)', meaning: 'verbindingsletter', ruleHint: 'Verplicht tussen 3e-persoons bezit (-sı) en een naamval (-da)', kind: 'deriv' },
      { text: '-da', role: 'Plaats (Locatief)', meaning: 'op / bij / in', ruleHint: '2-voudige klinkerharmonie (a/ı → -da)', kind: 'case' },
    ],
    summary: 'achter (letterlijk: aan de achterkant ervan)',
    grammarTip: 'Turkse positiewoorden zoals "arkasında", "önünde" en "yanında" zijn opgebouwd als: positie-stam + 3e pers. bezit + tussenletter -n- + naamval!',
  },
  önünde: {
    parts: [
      { text: 'ön', role: 'Stam', meaning: 'voorkant', kind: 'root' },
      { text: '-ü', role: 'Bezit (3e pers.)', meaning: 'zijn/haar/de', ruleHint: '4-voudige klinkerharmonie na "ö" → -ü', kind: 'possessive' },
      { text: '-n-', role: 'Tussenletter (zamir n’si)', meaning: 'verbindingsletter', ruleHint: 'Verplicht tussen 3e-persoons bezit (-ü) en naamval (-de)', kind: 'deriv' },
      { text: '-de', role: 'Plaats (Locatief)', meaning: 'op / bij / voor', ruleHint: '2-voudige klinkerharmonie (ö/ü → -de)', kind: 'case' },
    ],
    summary: 'voor (letterlijk: aan de voorkant ervan)',
  },
  yanında: {
    parts: [
      { text: 'yan', role: 'Stam', meaning: 'zijkant / zijde', kind: 'root' },
      { text: '-ı', role: 'Bezit (3e pers.)', meaning: 'zijn/haar/de', ruleHint: '4-voudige klinkerharmonie na "a" → -ı', kind: 'possessive' },
      { text: '-n-', role: 'Tussenletter (zamir n’si)', meaning: 'verbindingsletter', ruleHint: 'Verplicht tussen 3e-persoons bezit (-ı) en naamval (-da)', kind: 'deriv' },
      { text: '-da', role: 'Plaats (Locatief)', meaning: 'bij / naast', kind: 'case' },
    ],
    summary: 'naast (letterlijk: aan de zijkant ervan)',
  },
  içinde: {
    parts: [
      { text: 'iç', role: 'Stam', meaning: 'binnenkant', kind: 'root' },
      { text: '-i', role: 'Bezit (3e pers.)', meaning: 'zijn/haar/de', kind: 'possessive' },
      { text: '-n-', role: 'Tussenletter (zamir n’si)', meaning: 'verbindingsletter', ruleHint: 'Verplicht tussen 3e-persoons bezit (-i) en naamval (-de)', kind: 'deriv' },
      { text: '-de', role: 'Plaats (Locatief)', meaning: 'in', kind: 'case' },
    ],
    summary: 'in / binnenin (letterlijk: aan de binnenkant ervan)',
  },
  dışında: {
    parts: [
      { text: 'dış', role: 'Stam', meaning: 'buitenkant', kind: 'root' },
      { text: '-ı', role: 'Bezit (3e pers.)', meaning: 'zijn/haar/de', kind: 'possessive' },
      { text: '-n-', role: 'Tussenletter (zamir n’si)', meaning: 'verbindingsletter', ruleHint: 'Verplicht tussen 3e-persoons bezit (-ı) en naamval (-da)', kind: 'deriv' },
      { text: '-da', role: 'Plaats (Locatief)', meaning: 'buiten / op', kind: 'case' },
    ],
    summary: 'buiten (letterlijk: aan de buitenkant ervan)',
  },
  üstünde: {
    parts: [
      { text: 'üst', role: 'Stam', meaning: 'bovenkant', kind: 'root' },
      { text: '-ü', role: 'Bezit (3e pers.)', meaning: 'zijn/haar/de', kind: 'possessive' },
      { text: '-n-', role: 'Tussenletter (zamir n’si)', meaning: 'verbindingsletter', ruleHint: 'Verplicht tussen 3e-persoons bezit (-ü) en naamval (-de)', kind: 'deriv' },
      { text: '-de', role: 'Plaats (Locatief)', meaning: 'op', kind: 'case' },
    ],
    summary: 'bovenop (letterlijk: op de bovenkant ervan)',
  },
  altında: {
    parts: [
      { text: 'alt', role: 'Stam', meaning: 'onderkant', kind: 'root' },
      { text: '-ı', role: 'Bezit (3e pers.)', meaning: 'zijn/haar/de', kind: 'possessive' },
      { text: '-n-', role: 'Tussenletter (zamir n’si)', meaning: 'verbindingsletter', ruleHint: 'Verplicht tussen 3e-persoons bezit (-ı) en naamval (-da)', kind: 'deriv' },
      { text: '-da', role: 'Plaats (Locatief)', meaning: 'onder / bij', kind: 'case' },
    ],
    summary: 'onder (letterlijk: aan de onderkant ervan)',
  },
  arasında: {
    parts: [
      { text: 'ara', role: 'Stam', meaning: 'tussenruimte', kind: 'root' },
      { text: '-sı', role: 'Bezit (3e pers.)', meaning: 'hun/de', ruleHint: 'Tussenletter "s" omdat "ara" op een klinker eindigt', kind: 'possessive' },
      { text: '-n-', role: 'Tussenletter (zamir n’si)', meaning: 'verbindingsletter', ruleHint: 'Verplicht tussen 3e-persoons bezit (-sı) en naamval (-da)', kind: 'deriv' },
      { text: '-da', role: 'Plaats (Locatief)', meaning: 'in / tussen', kind: 'case' },
    ],
    summary: 'tussen (letterlijk: in de tussenruimte ervan)',
  },
  karşısında: {
    parts: [
      { text: 'karşı', role: 'Stam', meaning: 'overkant', kind: 'root' },
      { text: '-sı', role: 'Bezit (3e pers.)', meaning: 'de/zijn', ruleHint: 'Tussenletter "s" na klinker', kind: 'possessive' },
      { text: '-n-', role: 'Tussenletter (zamir n’si)', meaning: 'verbindingsletter', kind: 'deriv' },
      { text: '-da', role: 'Plaats (Locatief)', meaning: 'op / aan', kind: 'case' },
    ],
    summary: 'tegenover (aan de overkant ervan)',
  },
  ortasında: {
    parts: [
      { text: 'orta', role: 'Stam', meaning: 'midden', kind: 'root' },
      { text: '-sı', role: 'Bezit (3e pers.)', meaning: 'het/zijn', ruleHint: 'Tussenletter "s" na klinker', kind: 'possessive' },
      { text: '-n-', role: 'Tussenletter (zamir n’si)', meaning: 'verbindingsletter', kind: 'deriv' },
      { text: '-da', role: 'Plaats (Locatief)', meaning: 'in / op', kind: 'case' },
    ],
    summary: 'in het midden van',
  },
  kitabı: {
    parts: [
      { text: 'kitab', role: 'Stam (kitap)', meaning: 'boek', ruleHint: 'KeTÇaP-verzachting: p → b vóór klinker!', kind: 'root' },
      { text: '-ı', role: 'Accusatief / Bezit 3e pers.', meaning: 'het boek / zijn boek', kind: 'case' },
    ],
    summary: 'het boek (bepaald) of zijn/haar boek',
  },
  sokağa: {
    parts: [
      { text: 'sokağ', role: 'Stam (sokak)', meaning: 'straat', ruleHint: 'KeTÇaP-verzachting: k → ğ vóór klinker!', kind: 'root' },
      { text: '-a', role: 'Richting (Datief)', meaning: 'naar / op', kind: 'case' },
    ],
    summary: 'naar buiten / de straat op',
  },
  ağacın: {
    parts: [
      { text: 'ağac', role: 'Stam (ağaç)', meaning: 'boom', ruleHint: 'KeTÇaP-verzachting: ç → c vóór klinker!', kind: 'root' },
      { text: '-ın', role: 'Genitief (van)', meaning: 'van de', kind: 'case' },
    ],
    summary: 'van de boom',
  },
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

// Extra core Turkish root dictionary so stem validation & KeTÇaP recovery stay 100% reliable
const EXTRA_TR_ROOTS: Record<string, string> = {
  arka: 'achterkant',
  ön: 'voorkant',
  yan: 'zijkant',
  iç: 'binnenkant',
  dış: 'buitenkant',
  üst: 'bovenkant',
  alt: 'onderkant',
  ara: 'tussenruimte',
  karşı: 'overkant',
  orta: 'midden',
  kenar: 'rand / oever',
  köşe: 'hoek',
  ad: 'naam',
  ev: 'huis',
  el: 'hand',
  göz: 'oog',
  baş: 'hoofd',
  kapı: 'deur',
  masa: 'tafel',
  oda: 'kamer',
  araba: 'auto',
  sokak: 'straat',
  kitap: 'boek',
  ağaç: 'boom',
  çocuk: 'kind',
  köpek: 'hond',
  kedi: 'kat',
  yemek: 'eten / maaltijd',
  ekmek: 'brood',
  bardak: 'glas',
  tabak: 'bord',
  yatak: 'bed',
  mutfak: 'keuken',
  ayak: 'voet',
  kulak: 'oor',
  kalp: 'hart',
  renk: 'kleur',
  kağıt: 'papier',
  okul: 'school',
  iş: 'werk',
  şehir: 'stad',
  deniz: 'zee',
  su: 'water',
  çay: 'thee',
  kahve: 'koffie',
  arkadaş: 'vriend(in)',
  aile: 'familie',
  kardeş: 'broer / zus',
  anne: 'moeder',
  baba: 'vader',
  bilet: 'kaartje',
  bavul: 'koffer',
  çanta: 'tas',
  durak: 'halte',
  kilit: 'slot',
  cep: 'zak (jaszak)',
  yastık: 'kussen',
};

interface RootLookup {
  target: string;
  native: string;
  ketcapHint?: string;
}

function findRootInVocab(
  candidateStem: string,
  vocabList: VocabItem[],
  direction: LearningDirection
): RootLookup | null {
  const isTrTarget = direction === 'nl-tr';
  const norm = (s: string) =>
    isTrTarget ? s.toLocaleLowerCase('tr-TR').trim() : s.toLowerCase().trim();
  const c = norm(candidateStem);
  if (c.length < 2) return null;

  // Build candidate variants + KeTÇaP reverse softening (b->p, d->t, c->ç, ğ->k)
  const checks: { form: string; ketcapHint?: string }[] = [{ form: c }];
  if (isTrTarget && c.length >= 3) {
    const last = c[c.length - 1];
    const base = c.slice(0, -1);
    if (last === 'b') checks.push({ form: base + 'p', ketcapHint: 'KeTÇaP-verzachting: p → b vóór klinker' });
    if (last === 'd') checks.push({ form: base + 't', ketcapHint: 'KeTÇaP-verzachting: t → d vóór klinker' });
    if (last === 'c') checks.push({ form: base + 'ç', ketcapHint: 'KeTÇaP-verzachting: ç → c vóór klinker' });
    if (last === 'ğ') checks.push({ form: base + 'k', ketcapHint: 'KeTÇaP-verzachting: k → ğ vóór klinker' });
  }

  // 1. Check curated core Turkish roots first for instant, accurate base meanings
  if (isTrTarget) {
    for (const chk of checks) {
      if (EXTRA_TR_ROOTS[chk.form]) {
        return {
          target: chk.form,
          native: EXTRA_TR_ROOTS[chk.form],
          ketcapHint: chk.ketcapHint,
        };
      }
    }
  }

  // 2. Check full 3,200+ curriculum vocabulary
  for (const item of vocabList) {
    const res = resolveVocabItem(item, direction);
    const primary = norm(res.target.split('/')[0]);
    const bare = primary.replace(/^(de|het|een)\s+/, '');
    const verbStem =
      isTrTarget && /(mek|mak)$/.test(bare) && bare.length >= 5
        ? bare.slice(0, -3)
        : bare;
    for (const chk of checks) {
      if (chk.form === bare || chk.form === verbStem) {
        return {
          target: res.target.split('/')[0].trim(),
          native: res.native,
          ketcapHint: chk.ketcapHint,
        };
      }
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

  const isWholeWordInVocab = Boolean(findRootInVocab(lower, vocabList, 'nl-tr'));
  let stem = lower;
  const suffixes: MorphemePart[] = [];

  // Guard helper: if the whole word is already a known vocab entry (like "aile" or "anne"),
  // only peel a suffix when the remaining stem is ALSO a recognized root or suffix chain!
  const isValidSplit = (rem: string, allowUnknownIfNotInVocab = true): boolean => {
    if (rem.length < 2) return false;
    if (findRootInVocab(rem, vocabList, 'nl-tr')) return true;
    if (/(ler|lar|im|ım|um|üm|in|ın|un|ün|imiz|ımız|umuz|ümüz|iniz|ınız|unuz|ünüz)$/.test(rem)) {
      return true;
    }
    return allowUnknownIfNotInVocab && !isWholeWordInVocab;
  };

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

  // 2. Nominal suffixes — strict right-to-left Turkish morphotaxis:
  //    Stam + Meervoud (-lar/-ler) + Bezit (-(s)ı/-(i)m/...) + Tussenletter (-n- / zamir n'si) + Naamval
  if (!matchedVerb) {
    let peeledCase = false;

    // 2a. Case endings (Locative, Ablative, Instrumental, Genitive, Dative, Accusative)
    const caseRules: { re: RegExp; role: string; meaning: string; ruleHint?: string; isNominalCase: boolean }[] = [
      { re: /(den|dan)$/, role: 'Herkomst (Ablatief)', meaning: 'uit / vanaf', ruleHint: '2-voudige klinkerharmonie', isNominalCase: true },
      { re: /(ten|tan)$/, role: 'Herkomst (Ablatief)', meaning: 'uit / vanaf', ruleHint: 'Fıstıkçı Şahap: d → t na harde letter', isNominalCase: true },
      { re: /(de|da)$/, role: 'Plaats (Locatief)', meaning: 'in / op / bij', ruleHint: '2-voudige klinkerharmonie', isNominalCase: true },
      { re: /(te|ta)$/, role: 'Plaats (Locatief)', meaning: 'in / op / bij', ruleHint: 'Fıstıkçı Şahap: d → t na harde letter', isNominalCase: true },
      { re: /(yle|yla|le|la)$/, role: 'Instrumenteel', meaning: 'met', ruleHint: 'Verkorte vorm van "ile" (met)', isNominalCase: false },
      { re: /(nin|nın|nun|nün)$/, role: 'Genitief (van)', meaning: 'van', ruleHint: 'Tussenletter "n" + bezitsrelatie', isNominalCase: false },
      { re: /(ye|ya)$/, role: 'Richting (Datief)', meaning: 'naar / aan', ruleHint: 'Tussenletter "y" + richting', isNominalCase: true },
      { re: /(e|a)$/, role: 'Richting (Datief)', meaning: 'naar / aan', isNominalCase: true },
      { re: /(yi|yı|yu|yü)$/, role: 'Accusatief (bepaald)', meaning: 'de / het (lijdend voorwerp)', ruleHint: 'Tussenletter "y" na klinker', isNominalCase: true },
      { re: /(i|ı|u|ü)$/, role: 'Accusatief / Bezit 3e pers.', meaning: 'de / het / zijn / haar', isNominalCase: true },
    ];

    // Helper: check if `rem` can cleanly peel further (zamir n'si + 3rd-pers. possessive, possessive, plural, or direct valid root)
    const canResolveNominalRemainder = (rem: string, allowZamirN: boolean): boolean => {
      if (rem.length < 2) return false;
      if (findRootInVocab(rem, vocabList, 'nl-tr')) return true;
      if (allowZamirN) {
        const znS = rem.match(/(si|sı|su|sü)n$/);
        if (znS && rem.length - znS[0].length >= 2) {
          const r = rem.slice(0, rem.length - znS[0].length);
          if (findRootInVocab(r, vocabList, 'nl-tr') || /(ler|lar)$/.test(r)) return true;
        }
        const znV = rem.match(/(i|ı|u|ü)n$/);
        if (znV && rem.length - znV[0].length >= 2) {
          const r = rem.slice(0, rem.length - znV[0].length);
          if (findRootInVocab(r, vocabList, 'nl-tr') || /(ler|lar)$/.test(r)) return true;
        }
      }
      if (/(ler|lar|imiz|ımız|umuz|ümüz|iniz|ınız|unuz|ünüz|miz|mız|muz|müz|im|ım|um|üm|in|ın|un|ün|si|sı|su|sü)$/.test(rem)) {
        return true;
      }
      return false;
    };

    for (const cRule of caseRules) {
      const m = stem.match(cRule.re);
      if (m && stem.length - m[0].length >= 2) {
        const rem = stem.slice(0, stem.length - m[0].length);
        // Require a real resolvable stem or suffix chain (prevents false splits on base words like "aile" or "kedi"!)
        const isOneLetter = m[0].length === 1;
        if (isOneLetter) {
          if (!canResolveNominalRemainder(rem, cRule.isNominalCase)) continue;
        } else {
          if (!canResolveNominalRemainder(rem, cRule.isNominalCase) && !isValidSplit(rem, true)) {
            continue;
          }
        }
        suffixes.unshift({
          text: `-${m[1]}`,
          role: cRule.role,
          meaning: cRule.meaning,
          ruleHint: cRule.ruleHint,
          kind: 'case',
        });
        stem = rem;
        peeledCase = cRule.isNominalCase;
        break;
      }
    }

    // 2b. Tussenletter -n- (zamir n'si) + 3e persoons bezit (-sı/-si/-su/-sü of -ı/-i/-u/-ü)
    //     Always appears between 3rd-person possessive and a case ending: e.g. arka + -sı + -n- + -da!
    let peeledZamirPoss = false;
    if (peeledCase) {
      const znWithS = stem.match(/(si|sı|su|sü)(n)$/);
      if (znWithS && stem.length - znWithS[0].length >= 2) {
        const rem = stem.slice(0, stem.length - znWithS[0].length);
        if (findRootInVocab(rem, vocabList, 'nl-tr') || /(ler|lar)$/.test(rem)) {
          suffixes.unshift({
            text: '-n-',
            role: 'Tussenletter (zamir n’si)',
            meaning: 'verbindingsletter',
            ruleHint: 'Verplicht tussen 3e-persoons bezit en een naamval',
            kind: 'deriv',
          });
          suffixes.unshift({
            text: `-${znWithS[1]}`,
            role: 'Bezit (3e pers.)',
            meaning: 'zijn / haar / de',
            ruleHint: 'Tussenletter "s" omdat de stam op een klinker eindigt',
            kind: 'possessive',
          });
          stem = rem;
          peeledZamirPoss = true;
        }
      }

      if (!peeledZamirPoss) {
        const znVowel = stem.match(/(i|ı|u|ü)(n)$/);
        if (znVowel && stem.length - znVowel[0].length >= 2) {
          const rem = stem.slice(0, stem.length - znVowel[0].length);
          const pluralRem = /(ler|lar)$/.test(rem) ? rem.slice(0, -3) : null;
          if (
            findRootInVocab(rem, vocabList, 'nl-tr') ||
            (pluralRem && findRootInVocab(pluralRem, vocabList, 'nl-tr'))
          ) {
            suffixes.unshift({
              text: '-n-',
              role: 'Tussenletter (zamir n’si)',
              meaning: 'verbindingsletter',
              ruleHint: 'Verplicht tussen 3e-persoons bezit en een naamval',
              kind: 'deriv',
            });
            suffixes.unshift({
              text: `-${znVowel[1]}`,
              role: 'Bezit (3e pers.)',
              meaning: 'zijn / haar / de',
              ruleHint: '4-voudige klinkerharmonie',
              kind: 'possessive',
            });
            stem = rem;
            peeledZamirPoss = true;
          }
        }
      }
    }

    // 2c. Possessive endings (if not already peeled via zamir n'si above)
    if (!peeledZamirPoss) {
      const possRules: { re: RegExp; role: string; meaning: string; ruleHint?: string }[] = [
        { re: /(imiz|ımız|umuz|ümüz|miz|mız|muz|müz)$/, role: 'Bezit (ons)', meaning: 'ons / onze', ruleHint: '4-voudige klinkerharmonie' },
        { re: /(iniz|ınız|unuz|ünüz|niz|nız|nuz|nüz)$/, role: 'Bezit (jullie/uw)', meaning: 'jullie / uw', ruleHint: '4-voudige klinkerharmonie' },
        { re: /(leri|ları)$/, role: 'Bezit (hun)', meaning: 'hun', ruleHint: 'Meervoud + 3e pers. bezit' },
        { re: /(im|ım|um|üm)$/, role: 'Bezit (mijn)', meaning: 'mijn', ruleHint: '4-voudige klinkerharmonie' },
        { re: /(in|ın|un|ün)$/, role: 'Bezit (jouw)', meaning: 'jouw', ruleHint: '4-voudige klinkerharmonie' },
        { re: /(si|sı|su|sü)$/, role: 'Bezit (3e pers.)', meaning: 'zijn / haar', ruleHint: 'Tussenletter "s" na klinker' },
        { re: /(m)$/, role: 'Bezit (mijn)', meaning: 'mijn', ruleHint: 'Na een klinker alleen -m (bijv. odam)' },
      ];

      for (const pRule of possRules) {
        const m = stem.match(pRule.re);
        if (m && stem.length - m[0].length >= 2) {
          const rem = stem.slice(0, stem.length - m[0].length);
          const pluralRem = /(ler|lar)$/.test(rem) ? rem.slice(0, -3) : null;
          if (
            findRootInVocab(rem, vocabList, 'nl-tr') ||
            (pluralRem && findRootInVocab(pluralRem, vocabList, 'nl-tr')) ||
            (m[0].length >= 3 && /(ler|lar)$/.test(rem))
          ) {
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
    }

    // 2d. Plural (-ler / -lar)
    const plM = stem.match(/(ler|lar)$/);
    if (plM && stem.length - plM[0].length >= 2) {
      const rem = stem.slice(0, stem.length - plM[0].length);
      if (findRootInVocab(rem, vocabList, 'nl-tr') || suffixes.length > 0 || !isWholeWordInVocab) {
        suffixes.unshift({
          text: `-${plM[1]}`,
          role: 'Meervoud',
          meaning: 'meerdere (-en/-s)',
          ruleHint: '2-voudige klinkerharmonie (e/i/ö/ü → -ler, a/ı/o/u → -lar)',
          kind: 'plural',
        });
        stem = rem;
      }
    }

    // 2e. Derivational (-siz/-sız/-suz/-süz, -lik/-lık/-luk/-lük)
    const derivM = stem.match(/(siz|sız|suz|süz)$/);
    if (derivM && stem.length - derivM[0].length >= 2) {
      const rem = stem.slice(0, stem.length - derivM[0].length);
      if (findRootInVocab(rem, vocabList, 'nl-tr')) {
        suffixes.unshift({
          text: `-${derivM[1]}`,
          role: 'Zonder (-siz)',
          meaning: 'zonder',
          kind: 'deriv',
        });
        stem = rem;
      }
    }
  }

  const rootMatch = findRootInVocab(stem, vocabList, 'nl-tr');
  const rootPart: MorphemePart = {
    text: stem,
    role: rootMatch ? `Stam (${rootMatch.target})` : 'Stam',
    meaning: rootMatch ? rootMatch.native : 'grondwoord',
    ruleHint: rootMatch?.ketcapHint,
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

interface DutchVerbDef {
  inf: string;
  tr: string;
  ik: string;
  jij: string;
  hij: string;
  wij: string;
  pastSg: string;
  pastPl: string;
  participle: string;
}

const DUTCH_CORE_VERBS: DutchVerbDef[] = [
  { inf: 'hebben', tr: 'sahip olmak / var olmak', ik: 'heb', jij: 'hebt', hij: 'heeft', wij: 'hebben', pastSg: 'had', pastPl: 'hadden', participle: 'gehad' },
  { inf: 'zijn', tr: 'olmak', ik: 'ben', jij: 'bent', hij: 'is', wij: 'zijn', pastSg: 'was', pastPl: 'waren', participle: 'geweest' },
  { inf: 'gaan', tr: 'gitmek', ik: 'ga', jij: 'gaat', hij: 'gaat', wij: 'gaan', pastSg: 'ging', pastPl: 'gingen', participle: 'gegaan' },
  { inf: 'komen', tr: 'gelmek', ik: 'kom', jij: 'komt', hij: 'komt', wij: 'komen', pastSg: 'kwam', pastPl: 'kwamen', participle: 'gekomen' },
  { inf: 'kunnen', tr: '-ebilmek (yapabilmek)', ik: 'kan', jij: 'kunt', hij: 'kan', wij: 'kunnen', pastSg: 'kon', pastPl: 'konden', participle: 'gekund' },
  { inf: 'willen', tr: 'istemek', ik: 'wil', jij: 'wilt', hij: 'wil', wij: 'willen', pastSg: 'wilde', pastPl: 'wilden', participle: 'gewild' },
  { inf: 'moeten', tr: 'zorunda olmak (-meli)', ik: 'moet', jij: 'moet', hij: 'moet', wij: 'moeten', pastSg: 'moest', pastPl: 'moesten', participle: 'gemoeten' },
  { inf: 'mogen', tr: 'izni olmak', ik: 'mag', jij: 'mag', hij: 'mag', wij: 'mogen', pastSg: 'mocht', pastPl: 'mochten', participle: 'gemogen' },
  { inf: 'zullen', tr: 'gelecek / nezaket (-ecek / acaba)', ik: 'zal', jij: 'zult', hij: 'zal', wij: 'zullen', pastSg: 'zou', pastPl: 'zouden', participle: '—' },
  { inf: 'doen', tr: 'yapmak', ik: 'doe', jij: 'doet', hij: 'doet', wij: 'doen', pastSg: 'deed', pastPl: 'deden', participle: 'gedaan' },
  { inf: 'zien', tr: 'görmek', ik: 'zie', jij: 'ziet', hij: 'ziet', wij: 'zien', pastSg: 'zag', pastPl: 'zagen', participle: 'gezien' },
  { inf: 'weten', tr: 'bilmek', ik: 'weet', jij: 'weet', hij: 'weet', wij: 'weten', pastSg: 'wist', pastPl: 'wisten', participle: 'geweten' },
  { inf: 'werken', tr: 'çalışmak', ik: 'werk', jij: 'werkt', hij: 'werkt', wij: 'werken', pastSg: 'werkte', pastPl: 'werkten', participle: 'gewerkt' },
  { inf: 'wonen', tr: 'yaşamak / oturmak', ik: 'woon', jij: 'woont', hij: 'woont', wij: 'wonen', pastSg: 'woonde', pastPl: 'woonden', participle: 'gewoond' },
  { inf: 'spreken', tr: 'konuşmak', ik: 'spreek', jij: 'spreekt', hij: 'spreekt', wij: 'spreken', pastSg: 'sprak', pastPl: 'spraken', participle: 'gesproken' },
  { inf: 'kopen', tr: 'satın almak', ik: 'koop', jij: 'koopt', hij: 'koopt', wij: 'kopen', pastSg: 'kocht', pastPl: 'kochten', participle: 'gekocht' },
  { inf: 'nemen', tr: 'almak', ik: 'neem', jij: 'neemt', hij: 'neemt', wij: 'nemen', pastSg: 'nam', pastPl: 'namen', participle: 'genomen' },
  { inf: 'eten', tr: 'yemek yemek', ik: 'eet', jij: 'eet', hij: 'eet', wij: 'eten', pastSg: 'at', pastPl: 'aten', participle: 'gegeten' },
  { inf: 'drinken', tr: 'içmek', ik: 'drink', jij: 'drinkt', hij: 'drinkt', wij: 'drinken', pastSg: 'dronk', pastPl: 'dronken', participle: 'gedronken' },
  { inf: 'geven', tr: 'vermek', ik: 'geef', jij: 'geeft', hij: 'geeft', wij: 'geven', pastSg: 'gaf', pastPl: 'gaven', participle: 'gegeven' },
  { inf: 'vinden', tr: 'bulmak / düşünmek', ik: 'vind', jij: 'vindt', hij: 'vindt', wij: 'vinden', pastSg: 'vond', pastPl: 'vonden', participle: 'gevonden' },
  { inf: 'blijven', tr: 'kalmak', ik: 'blijf', jij: 'blijft', hij: 'blijft', wij: 'blijven', pastSg: 'bleef', pastPl: 'bleven', participle: 'gebleven' },
  { inf: 'lopen', tr: 'yürümek', ik: 'loop', jij: 'loopt', hij: 'loopt', wij: 'lopen', pastSg: 'liep', pastPl: 'liepen', participle: 'gelopen' },
  { inf: 'lezen', tr: 'okumak', ik: 'lees', jij: 'leest', hij: 'leest', wij: 'lezen', pastSg: 'las', pastPl: 'lazen', participle: 'gelezen' },
  { inf: 'zoeken', tr: 'aramak', ik: 'zoek', jij: 'zoekt', hij: 'zoekt', wij: 'zoeken', pastSg: 'zocht', pastPl: 'zochten', participle: 'gezocht' },
  { inf: 'betalen', tr: 'ödemek', ik: 'betaal', jij: 'betaalt', hij: 'betaalt', wij: 'betalen', pastSg: 'betaalde', pastPl: 'betaalden', participle: 'betaald' },
  { inf: 'wachten', tr: 'beklemek', ik: 'wacht', jij: 'wacht', hij: 'wacht', wij: 'wachten', pastSg: 'wachtte', pastPl: 'wachtten', participle: 'gewacht' },
  { inf: 'helpen', tr: 'yardım etmek', ik: 'help', jij: 'helpt', hij: 'helpt', wij: 'helpen', pastSg: 'hielp', pastPl: 'hielpen', participle: 'geholpen' },
  { inf: 'maken', tr: 'yapmak / hazırlamak', ik: 'maak', jij: 'maakt', hij: 'maakt', wij: 'maken', pastSg: 'maakte', pastPl: 'maakten', participle: 'gemaakt' },
  { inf: 'zeggen', tr: 'söylemek / demek', ik: 'zeg', jij: 'zegt', hij: 'zegt', wij: 'zeggen', pastSg: 'zei', pastPl: 'zeiden', participle: 'gezegd' },
  { inf: 'kijken', tr: 'bakmak / izlemek', ik: 'kijk', jij: 'kijkt', hij: 'kijkt', wij: 'kijken', pastSg: 'keek', pastPl: 'keken', participle: 'gekeken' },
  { inf: 'praten', tr: 'konuşmak / sohbet etmek', ik: 'praat', jij: 'praat', hij: 'praat', wij: 'praten', pastSg: 'praatte', pastPl: 'praatten', participle: 'gepraat' },
  { inf: 'beginnen', tr: 'başlamak', ik: 'begin', jij: 'begint', hij: 'begint', wij: 'beginnen', pastSg: 'begon', pastPl: 'begonnen', participle: 'begonnen' },
  { inf: 'begrijpen', tr: 'anlamak', ik: 'begrijp', jij: 'begrijpt', hij: 'begrijpt', wij: 'begrijpen', pastSg: 'begreep', pastPl: 'begrepen', participle: 'begrepen' },
  { inf: 'bestellen', tr: 'sipariş vermek', ik: 'bestel', jij: 'bestelt', hij: 'bestelt', wij: 'bestellen', pastSg: 'bestelde', pastPl: 'bestelden', participle: 'besteld' },
  { inf: 'passen', tr: 'denemek / uymak', ik: 'pas', jij: 'past', hij: 'past', wij: 'passen', pastSg: 'paste', pastPl: 'pasten', participle: 'gepast' },
  { inf: 'innemen', tr: 'ilaç almak / içmek', ik: 'neem in', jij: 'neemt in', hij: 'neemt in', wij: 'nemen in', pastSg: 'nam in', pastPl: 'namen in', participle: 'ingenomen' },
];

const CURATED_NL_WORDS: Record<
  string,
  {
    parts: MorphemePart[];
    summary: string;
    grammarTip: string;
    relatedForms?: RelatedForm[];
  }
> = {
  ik: {
    parts: [{ text: 'ik', role: 'Özne zamiri', meaning: 'ben', kind: 'person' }],
    summary: 'ben (özne)',
    grammarTip: '"ik" ile fiil her zaman kök (stam) halindedir: "ik heb", "ik begrijp", "ik werk".',
    relatedForms: [
      { label: 'Özne', value: 'ik', highlight: true },
      { label: 'Nesne (beni/bana)', value: 'mij / me' },
      { label: 'İyelik (benim)', value: 'mijn' },
    ],
  },
  jij: {
    parts: [{ text: 'jij', role: 'Samimi özne zamiri', meaning: 'sen (vurgulu)', kind: 'person' }],
    summary: 'sen (samimi)',
    grammarTip: '"jij" fiilden önce gelirse fiil +t alır ("jij werkt"), ama fiilden SONRA gelirse +t düşer ("werk je?")!',
    relatedForms: [
      { label: 'Özne', value: 'jij / je', highlight: true },
      { label: 'Nesne', value: 'jou / je' },
      { label: 'İyelik', value: 'jouw / je' },
      { label: 'Resmi', value: 'u' },
    ],
  },
  je: {
    parts: [{ text: 'je', role: 'Samimi zamir', meaning: 'sen / seni / senin (günlük)', kind: 'person' }],
    summary: 'sen / senin (en yaygın günlük hal)',
    grammarTip: 'Günlük Hollandacada "jij/jou/jouw" yerine çok sık kısaca "je" kullanılır. Fiilden sonra gelirse fiildeki -t düşer ("Heb je...?")!',
    relatedForms: [
      { label: 'Günlük', value: 'je', highlight: true },
      { label: 'Vurgulu özne', value: 'jij' },
      { label: 'Vurgulu iyelik', value: 'jouw' },
    ],
  },
  hij: {
    parts: [{ text: 'hij', role: 'Özne zamiri (erkek)', meaning: 'o (erkek)', kind: 'person' }],
    summary: 'o (erkek)',
    grammarTip: 'Türkçede tek "o" vardır; Hollandacada erkek için "hij", kadın için "zij" kullanılır. Fiil her zaman +t alır ("hij werkt", "hij heeft").',
    relatedForms: [
      { label: 'Özne', value: 'hij', highlight: true },
      { label: 'Nesne (onu/ona)', value: 'hem' },
      { label: 'İyelik (onun)', value: 'zijn' },
    ],
  },
  zij: {
    parts: [{ text: 'zij', role: 'Özne zamiri', meaning: 'o (kadın) veya onlar', kind: 'person' }],
    summary: 'o (kadın) / onlar',
    grammarTip: 'Tekil kadın için "zij heeft / zij werkt", çoğul "onlar" için "zij hebben / zij werken" kullanılır!',
    relatedForms: [
      { label: 'Özne', value: 'zij / ze', highlight: true },
      { label: 'Nesne / İyelik (kadın)', value: 'haar' },
      { label: 'İyelik (onların)', value: 'hun' },
    ],
  },
  wij: {
    parts: [{ text: 'wij', role: 'Özne zamiri', meaning: 'biz', kind: 'person' }],
    summary: 'biz',
    grammarTip: '"wij" ile fiil her zaman yalın/çoğul (-en) halindedir: "wij hebben", "wij gaan".',
    relatedForms: [
      { label: 'Özne', value: 'wij / we', highlight: true },
      { label: 'Nesne (bizi/bize)', value: 'ons' },
      { label: 'İyelik (bizim)', value: 'ons / onze' },
    ],
  },
  de: {
    parts: [{ text: 'de', role: 'Belirli artikel', meaning: 'belirli (de-kelimeleri & TÜM çoğullar)', kind: 'deriv' }],
    summary: 'belirli artikel (isimlerin ~%75’i ve tüm çoğullar)',
    grammarTip: 'Tüm çoğullar her zaman "de" alır (de huizen, de boeken). Belirsiz tekil için "een" kullanılır.',
    relatedForms: [
      { label: 'Belirli (de)', value: 'de', highlight: true },
      { label: 'Belirli (nötr)', value: 'het' },
      { label: 'Belirsiz (bir)', value: 'een' },
    ],
  },
  het: {
    parts: [{ text: 'het', role: 'Artikel / Zamir', meaning: 'nötr belirli artikel VEYA "o / bunu"', kind: 'deriv' }],
    summary: 'nötr artikel (het huis) veya zamir ("Ik begrijp het" = Bunu anlıyorum)',
    grammarTip: 'İsim önünde nötr artikeldir ("het boek"). Fiilden sonra tek başına gelirse "bunu / onu" anlamına gelir ("Ik begrijp het").',
    relatedForms: [
      { label: 'Nötr / Zamir', value: 'het', highlight: true },
      { label: 'Diğer artikel', value: 'de' },
      { label: 'Belirsiz', value: 'een' },
    ],
  },
  een: {
    parts: [{ text: 'een', role: 'Belirsiz artikel', meaning: 'bir (hem de hem het için)', kind: 'deriv' }],
    summary: 'bir (belirsiz)',
    grammarTip: 'Hem de- hem het-kelimeleriyle kullanılır. Olumsuzu asla "niet een" değil, "geen" olur!',
    relatedForms: [
      { label: 'Belirsiz', value: 'een', highlight: true },
      { label: 'Olumsuzu', value: 'geen' },
      { label: 'Belirli', value: 'de / het' },
    ],
  },
  ook: {
    parts: [{ text: 'ook', role: 'Zarf', meaning: 'da / de / ayrıca', kind: 'root' }],
    summary: 'da / de ("Heeft u ook koorts?" = Ateşiniz de var mı?)',
    grammarTip: 'Türkçedeki ayrı yazılan "da/de" bağlacının tam karşılığıdır.',
  },
  koorts: {
    parts: [{ text: 'koorts', role: 'İsim (de koorts)', meaning: 'ateş (hastalık)', kind: 'root' }],
    summary: 'ateş ("koorts hebben" = ateşi olmak)',
    grammarTip: 'Hollandacada ateş için "koorts hebben" (ateşe sahip olmak) denir: "Ik heb geen koorts" (Ateşim yok).',
  },
  gelukkig: {
    parts: [{ text: 'gelukkig', role: 'Sıfat / Zarf', meaning: 'mutlu VEYA neyse ki / çok şükür', kind: 'root' }],
    summary: 'mutlu / neyse ki ("Nee, gelukkig niet" = Hayır, neyse ki değil)',
    grammarTip: 'Cümle içinde "neyse ki / şükür ki" anlamında çok sık kullanılır!',
  },
  deze: {
    parts: [{ text: 'deze', role: 'İşaret zamiri (yakın)', meaning: 'bu (de-kelimeleri & çoğullar)', kind: 'deriv' }],
    summary: 'bu (yakın, de-kelimesi)',
    grammarTip: '"deze" her zaman de-kelimeleri (deze tafel) ve tüm çoğullar (deze huizen) içindir; tekil het-kelimeleri için "dit" kullanılır!',
    relatedForms: [
      { label: 'de (yakın)', value: 'deze', highlight: true },
      { label: 'de (uzak)', value: 'die' },
      { label: 'het (yakın)', value: 'dit' },
      { label: 'het (uzak)', value: 'dat' },
    ],
  },
  die: {
    parts: [{ text: 'die', role: 'İşaret / İlgi zamiri', meaning: 'şu / o (de-kelimeleri & çoğullar)', kind: 'deriv' }],
    summary: 'şu / o (uzak, de-kelimesi)',
    grammarTip: 'Uzak bir de-kelimesini veya çoğulu gösterir ("die auto"). Tekil het-kelimesi için "dat" kullanılır.',
    relatedForms: [
      { label: 'de (yakın)', value: 'deze' },
      { label: 'de (uzak)', value: 'die', highlight: true },
      { label: 'het (yakın)', value: 'dit' },
      { label: 'het (uzak)', value: 'dat' },
    ],
  },
  dit: {
    parts: [{ text: 'dit', role: 'İşaret zamiri (yakın)', meaning: 'bu (tekil het-kelimeleri)', kind: 'deriv' }],
    summary: 'bu (yakın, het-kelimesi)',
    grammarTip: '"dit" sadece tekil het-kelimeleri içindir (dit huis, dit boek). de-kelimeleri için "deze" kullanılır.',
    relatedForms: [
      { label: 'de (yakın)', value: 'deze' },
      { label: 'de (uzak)', value: 'die' },
      { label: 'het (yakın)', value: 'dit', highlight: true },
      { label: 'het (uzak)', value: 'dat' },
    ],
  },
  dat: {
    parts: [{ text: 'dat', role: 'İşaret / Bağlaç', meaning: 'şu / o (het-kelimesi) veya "ki / -dığını"', kind: 'deriv' }],
    summary: 'şu / o (het) veya yan cümle bağlacı',
    grammarTip: 'İsim önünde tekil het-kelimesini gösterir ("dat huis"). Bağlaç olarak kullanıldığında fiili sona atar ("Ik denk dat het regent").',
    relatedForms: [
      { label: 'de (yakın)', value: 'deze' },
      { label: 'de (uzak)', value: 'die' },
      { label: 'het (yakın)', value: 'dit' },
      { label: 'het (uzak)', value: 'dat', highlight: true },
    ],
  },
  waar: {
    parts: [{ text: 'waar', role: 'Soru kelimesi', meaning: 'nerede / neye (edatla birleşebilir)', kind: 'root' }],
    summary: 'nerede? ("waar ... van" = neden / neyden)',
    grammarTip: '"Waar heeft u last van?" kalıbında "waar + van" birleşip "neyden şikayetçisiniz?" anlamı verir! Soru kelimesinden sonra fiil hemen 2. sırada gelir.',
    relatedForms: [
      { label: 'Nerede', value: 'waar', highlight: true },
      { label: 'Ne zaman', value: 'wanneer' },
      { label: 'Neden', value: 'waarom' },
      { label: 'Nasıl', value: 'hoe' },
      { label: 'Ne', value: 'wat' },
    ],
  },
  niet: {
    parts: [{ text: 'niet', role: 'Olumsuzluk', meaning: 'değil / -me (fiil, sıfat, belirli isim)', kind: 'deriv' }],
    summary: 'değil / olumsuz yapma',
    grammarTip: 'Fiilleri, sıfatları ve belirli şeyleri ("mijn auto", "de trein") olumsuz yapar. Belirsiz isim ("een ...") için "geen" kullanılır!',
    relatedForms: [
      { label: 'Fiil / belirli', value: 'niet', highlight: true },
      { label: 'Belirsiz (een)', value: 'geen' },
    ],
  },
  geen: {
    parts: [{ text: 'geen', role: 'Olumsuzluk', meaning: 'hiç / yok ("niet + een" yerine)', kind: 'deriv' }],
    summary: 'yok / hiç (belirsiz isimlerle)',
    grammarTip: 'Hollandacada asla "niet een" denmez — onun yerine her zaman "geen" kullanılır: "Ik heb geen tijd" (Vaktim yok).',
    relatedForms: [
      { label: 'Fiil / belirli', value: 'niet' },
      { label: 'Belirsiz (een)', value: 'geen', highlight: true },
    ],
  },
  u: {
    parts: [{ text: 'u', role: 'Resmi zamir (Siz)', meaning: 'siz (resmi hitap)', kind: 'person' }],
    summary: 'siz (resmi — eczane, otel, büyükler)',
    grammarTip: 'Resmi "u" ile fiil her zaman tekil 3. şahıs gibi çekimlenir ("u heeft", "u bent", "u kunt"). İyelik hali "uw" olur.',
    relatedForms: [
      { label: 'Özne', value: 'u', highlight: true },
      { label: 'İyelik (sizin)', value: 'uw' },
      { label: 'Samimi (sen)', value: 'jij / je' },
    ],
  },
  uw: {
    parts: [{ text: 'uw', role: 'Resmi iyelik zamiri', meaning: 'sizin', kind: 'possessive' }],
    summary: 'sizin (resmi)',
    grammarTip: 'Resmi "u" zamirinin iyelik halidir: "uw paspoort" (pasaportunuz), "uw kamer" (odanız).',
    relatedForms: [
      { label: 'Resmi özne', value: 'u' },
      { label: 'Resmi iyelik', value: 'uw', highlight: true },
      { label: 'Samimi iyelik', value: 'jouw / je' },
    ],
  },
  mijn: {
    parts: [{ text: 'mijn', role: 'İyelik zamiri', meaning: 'benim', kind: 'possessive' }],
    summary: 'benim',
    grammarTip: 'Türkçede ek olarak (-im) gelir, Hollandacada ismin önüne ayrı yazılır: "mijn huis" (evim).',
    relatedForms: [
      { label: 'Özne', value: 'ik' },
      { label: 'Nesne', value: 'mij / me' },
      { label: 'İyelik', value: 'mijn', highlight: true },
    ],
  },
  last: {
    parts: [{ text: 'last', role: 'İsim (de last)', meaning: 'şikayet / rahatsızlık ("last hebben van")', kind: 'root' }],
    summary: 'rahatsızlık / şikayet ("last van" = -den şikayeti olmak)',
    grammarTip: 'Doktorda ve eczanede çok sık duyulan sabit kalıptır: "last hebben van ..." (bir şeyden şikayeti/ağrısı olmak).',
  },
  goedendag: {
    parts: [
      { text: 'goeden', role: 'Sıfat (goed)', meaning: 'iyi', kind: 'root' },
      { text: 'dag', role: 'İsim (de dag)', meaning: 'gün', kind: 'root' },
    ],
    summary: 'iyi günler (resmi/kibar selamlama)',
    grammarTip: 'Gün boyu resmi ortamlarda (eczane, otel, dükkan) kullanılan kibar selamlamadır.',
    relatedForms: [
      { label: 'Sabah', value: 'goedemorgen' },
      { label: 'Öğlen/Gün', value: 'goedendag', highlight: true },
      { label: 'Akşam', value: 'goedenavond' },
      { label: 'Samimi', value: 'hoi / hallo' },
    ],
  },
};

/**
 * Rich Dutch word & conjugation analyzer for Turkish learners (tr-nl):
 * Explains WHY this exact verb tense/person form is used (e.g. "heeft" vs "heb / had")
 * and shows all key conjugations/forms side-by-side!
 */
function analyzeDutchWord(word: string, vocabList: VocabItem[]): WordBreakdownResult {
  const clean = cleanWord(word);
  const lower = clean.toLowerCase();

  // 1. Check curated core Dutch verbs (all tenses & persons!)
  for (const v of DUTCH_CORE_VERBS) {
    let matchedRole: string | null = null;
    let whyNotOther = '';
    let activeKey: 'ik' | 'jij' | 'hij' | 'wij' | 'past' | 'part' | null = null;

    if (lower === v.hij && lower !== v.ik && lower !== v.wij) {
      matchedRole =
        v.hij === v.jij
          ? 'Şimdiki zaman (jij / hij / zij / u)'
          : 'Şimdiki zaman (hij / zij / het / u)';
      whyNotOther = `"${clean}" şu anki zamandır (Presens) ve "${v.hij === v.jij ? 'jij / hij / zij / u' : 'hij / zij / u'}" ile kullanılır. Geçmiş zaman olsaydı "${v.pastSg}" olurdu; "ik" ile "${v.ik}" kullanılır.`;
      activeKey = 'hij';
    } else if (lower === v.jij && lower !== v.ik) {
      matchedRole = 'Şimdiki zaman (jij / je)';
      whyNotOther = `"${clean}" şimdiki zamandır ve "jij" (sen) ile kullanılır. "ik" için "${v.ik}", geçmiş zaman için "${v.pastSg}" kullanılır.`;
      activeKey = 'jij';
    } else if (lower === v.ik) {
      matchedRole = 'Şimdiki zaman (ik — kök/stam)';
      whyNotOther = `"${clean}" fiilin şimdiki zaman "ik" halidir (veya "jij" fiilden sonra gelirse: "${v.ik} je?"). Geçmiş zaman için "${v.pastSg}" kullanılır.`;
      activeKey = 'ik';
    } else if (lower === v.inf || lower === v.wij) {
      matchedRole = 'Yalın hal (infinitif) / Çoğul (wij, jullie, zij)';
      whyNotOther = `"${clean}" fiilin temel halidir ve çoğullarla (wij/jullie/zij) veya modal fiilden sonra en sonda kullanılır. Tekil şimdiki zamanda "${v.ik} / ${v.hij}", geçmişte "${v.pastSg}" olur.`;
      activeKey = 'wij';
    } else if (lower === v.pastSg || lower === v.pastPl) {
      matchedRole =
        lower === v.pastSg
          ? 'Geçmiş zaman — Imperfectum (tekil: ik/jij/hij/u)'
          : 'Geçmiş zaman — Imperfectum (çoğul: wij/jullie/zij)';
      whyNotOther = `"${clean}" geçmiş zamandır (hikaye/durum). Şimdiki zaman (şu an) olsaydı "${v.ik} / ${v.hij}" kullanılırdı!`;
      activeKey = 'past';
    } else if (v.participle !== '—' && lower === v.participle) {
      matchedRole = 'Geçmiş ortaç (Perfectum: heb/ben + ...)';
      whyNotOther = `"${clean}" tamamlanmış geçmiş zaman (Perfectum) için cümle sonunda kullanılır (örn. "Ik heb/ben ${v.participle}"). Şimdiki zaman için "${v.ik} / ${v.hij}" kullanılır.`;
      activeKey = 'part';
    }

    if (matchedRole) {
      const relatedForms: RelatedForm[] = [
        { label: 'ik (şimdi)', value: v.ik, highlight: activeKey === 'ik' },
        { label: 'jij (şimdi)', value: v.jij, highlight: activeKey === 'jij' },
        { label: 'hij / zij / u', value: v.hij, highlight: activeKey === 'hij' },
        { label: 'wij / jullie / zij', value: v.wij, highlight: activeKey === 'wij' },
        { label: 'Geçmiş (Imperfectum)', value: `${v.pastSg} / ${v.pastPl}`, highlight: activeKey === 'past' },
      ];
      if (v.participle !== '—') {
        relatedForms.push({
          label: 'Perfectum (heb/ben +)',
          value: v.participle,
          highlight: activeKey === 'part',
        });
      }

      return {
        word: clean,
        parts: [
          {
            text: clean,
            role: `${v.inf} (${v.tr})`,
            meaning: matchedRole,
            kind: activeKey === 'past' || activeKey === 'part' ? 'tense' : 'root',
          },
        ],
        summary: `${v.inf} = ${v.tr}`,
        grammarTip: whyNotOther,
        relatedForms,
      };
    }
  }

  // 2. Check curated Dutch pronouns, demonstratives, question words & key idioms
  if (CURATED_NL_WORDS[lower]) {
    return {
      word: clean,
      ...CURATED_NL_WORDS[lower],
    };
  }

  const rootMatch = findRootInVocab(lower, vocabList, 'tr-nl');
  const parts: MorphemePart[] = [];

  // 3. Regular Perfectum (ge-...-t/-d/-en)
  if (lower.startsWith('ge') && lower.length >= 6 && /(t|d|en)$/.test(lower)) {
    const inner = lower.slice(2);
    parts.push({ text: 'ge-', role: 'Ön ek (Perfectum)', meaning: 'geçmiş zaman ortacı', kind: 'prefix' });
    parts.push({ text: inner, role: 'Fiil kökü + ek', meaning: rootMatch?.native || 'fiil', kind: 'root' });
    return {
      word: clean,
      parts,
      summary: rootMatch?.native || 'Perfectum (geçmiş zaman) fiil formu',
      grammarTip: 'Hollandacada Perfectum genellikle "ge- + kök + -t/-d" (’t kofschip kuralı) ile kurulur ve cümle sonunda durur.',
    };
  }

  // 4. Diminutive (-je / -tje / -pje)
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

  // 5. Regular Imperfectum (-te / -de / -ten / -den)
  if (/(ten|den|te|de)$/.test(lower) && lower.length >= 5) {
    const m = lower.match(/(ten|den|te|de)$/)!;
    const stem = lower.slice(0, lower.length - m[0].length);
    const infHit = findRootInVocab(stem + 'en', vocabList, 'tr-nl') || findRootInVocab(stem, vocabList, 'tr-nl');
    if (infHit) {
      return {
        word: clean,
        parts: [
          { text: stem, role: `Kök (${infHit.target})`, meaning: infHit.native, kind: 'root' },
          { text: `-${m[1]}`, role: 'Geçmiş zaman (Imperfectum)', meaning: m[1].endsWith('n') ? 'çoğul geçmiş' : 'tekil geçmiş', kind: 'tense' },
        ],
        summary: `${infHit.target} (${infHit.native}) — geçmiş zaman`,
        grammarTip: `Düzenli fiillerde geçmiş zaman "kök + -te/-de" ile yapılır (’t kofschip kuralı). Şimdiki zaman için "${stem} / ${stem}t" kullanılır.`,
        relatedForms: [
          { label: 'ik (şimdi)', value: stem },
          { label: 'jij/hij/u', value: `${stem}t` },
          { label: 'Geçmiş', value: clean, highlight: true },
        ],
      };
    }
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
