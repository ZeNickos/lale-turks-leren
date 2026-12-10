export type GrammarStage = '0' | 'A1' | 'A2' | 'B1-B2';

export interface SoundCard {
  letter: string;
  soundHint: string;
  exampleTarget: string;
  exampleNative: string;
}

export interface GrammarTableRow {
  left: string;
  right: string;
  example: string;
  translation: string;
}

export interface GrammarDrill {
  kind?: 'choice' | 'order' | 'fill' | 'produce';
  prompt: string;
  audioText?: string;
  // For 'choice' (default)
  options?: string[];
  correctIndex?: number;
  // For 'order' (drag & drop / tap words into correct order)
  tokens?: string[];
  // For 'fill' & 'produce' (actively type word/suffix or construct entire sentence from scratch)
  sentenceBefore?: string;
  sentenceAfter?: string;
  sourcePrompt?: string;
  hint?: string;
  acceptedAnswers?: string[];
  explanation: string;
}

export interface GrammarModule {
  id: string;
  stage: GrammarStage;
  number: number;
  isSynthesis?: boolean;
  emoji: string;
  color: string;
  softBg: string;
  accentText: string;
  title: string;
  subtitle: string;
  intro: string;
  keyTakeaway: string;
  soundCards?: SoundCard[];
  tableHeaders?: [string, string, string];
  tableRows?: GrammarTableRow[];
  examples: { target: string; native: string; breakdown: string }[];
  drills: GrammarDrill[];
}

export const TURKISH_GRAMMAR_MODULES: GrammarModule[] = [
  // ============================================
  // FASE 0: UITSPRAAK & KLANK
  // ============================================
  {
    id: 'tr-g1',
    stage: '0',
    number: 1,
    emoji: '🔤',
    color: '#FFD466',
    softBg: '#FFF3CC',
    accentText: '#7A5400',
    title: 'Het Turkse Alfabet & Speciale Letters',
    subtitle: 'Leer elke letter precies uitspreken — Turks is 100% fonetisch!',
    intro:
      'Goed nieuws: in het Turks spreek je élke letter altijd op precies dezelfde manier uit (geen rare uitzonderingen zoals in het Engels!). Er zijn maar 9 letters die anders klinken dan in het Nederlands. Zodra je die kent, kun je elk Turks woord meteen lezen!',
    keyTakeaway:
      'Onthoud vooral: c = dzj • ç = tsj • ş = sj • ı (zonder punt) = doffe u • ğ = stil (verlengt de klinker ervoor).',
    soundCards: [
      { letter: 'Ç / ç', soundHint: 'Klinkt als "tsj" (tsjilpen)', exampleTarget: 'Çay', exampleNative: 'Thee (tsjaj)' },
      { letter: 'Ş / ş', soundHint: 'Klinkt als "sj" (sjaal)', exampleTarget: 'Şehir', exampleNative: 'Stad (sje-hier)' },
      { letter: 'C / c', soundHint: 'Klinkt als "dzj" (jeans)', exampleTarget: 'Cam', exampleNative: 'Glas (dzjam)' },
      { letter: 'I / ı', soundHint: 'Doffe "u" zonder puntje (als in "de")', exampleTarget: 'Sıcak', exampleNative: 'Warm (su-dzjak)' },
      { letter: 'İ / i', soundHint: 'Heldere "ie" mét puntje (ook als hoofdletter!)', exampleTarget: 'İyi', exampleNative: 'Goed (ie-jie)' },
      { letter: 'Ğ / ğ', soundHint: 'Yumuşak g: stil! Rekt de letter ervoor op', exampleTarget: 'Dağ', exampleNative: 'Berg (daa)' },
      { letter: 'Ö / ö', soundHint: 'Klinkt als "eu" (deur)', exampleTarget: 'Göz', exampleNative: 'Oog (geuz)' },
      { letter: 'Ü / ü', soundHint: 'Klinkt als "uu" (muur)', exampleTarget: 'Güneş', exampleNative: 'Zon (guu-nesj)' },
      { letter: 'Y / y', soundHint: 'Klinkt altijd als Nederlandse "j"', exampleTarget: 'Yarın', exampleNative: 'Morgen (ja-run)' },
    ],
    examples: [
      { target: 'Çiçek çok güzel.', native: 'De bloem is heel mooi.', breakdown: 'Çi-çek (tsjie-tsjek) • çok (tsjok) • gü-zel (guu-zel)' },
      { target: 'İstanbul çok büyük.', native: 'Istanbul is heel groot.', breakdown: 'Hoofdletter İ houdt zijn puntje!' },
    ],
    drills: [
      {
        prompt: 'Hoe spreek je de Turkse letter "ş" uit (zoals in "Teşekkürler")?',
        audioText: 'Teşekkürler',
        options: ['Als "sj" (zoals in sjaal)', 'Als "s" (zoals in zon)', 'Als "tsj" (zoals in tsjilpen)'],
        correctIndex: 0,
        explanation: 'De ş met een haakje eronder klinkt altijd als "sj": Te-sjek-kuur-ler!',
      },
      {
        prompt: 'Wat doet de "ğ" (yumuşak g) in een woord zoals "Dağ" (berg)?',
        audioText: 'Dağ',
        options: ['Hij is stil en rekt de klinker ervoor op', 'Hij klinkt als een harde Nederlandse G', 'Hij klinkt als een K'],
        correctIndex: 0,
        explanation: 'De ğ spreek je niet uit — hij maakt de "a" ervoor zacht en lang: Daa!',
      },
      {
        prompt: 'Hoe klinkt de Turkse "c" (zonder haakje), zoals in "Sıcak"?',
        audioText: 'Sıcak',
        options: ['Als "dzj" (zoals in jeans)', 'Als een K', 'Als een S'],
        correctIndex: 0,
        explanation: 'De c klinkt als "dzj" (Sıcak = su-dzjak). Met een haakje (ç) wordt het "tsj"!',
      },
    ],
  },
  {
    id: 'tr-g2',
    stage: '0',
    number: 2,
    emoji: '🎵',
    color: '#A8DFB5',
    softBg: '#E3F6E8',
    accentText: '#1F5E34',
    title: 'Klinkerharmonie (Het Geheim van Turks)',
    subtitle: 'Waarom Turks zo muzikaal klinkt — en hoe je elke uitgang kiest',
    intro:
      'Turks is een "plaktaal": je plakt achtervoegsels achter woorden. Klinkerharmonie zorgt ervoor dat de klinker in het achtervoegsel altijd past bij de LAATSTE klinker van het woord, zodat je mond geen moeilijke sprongen hoeft te maken!',
    keyTakeaway:
      '2-weg harmonie (voor -ler/-lar, -de/-da, -e/-a): Zware klinkers (a, ı, o, u) krijgen een A • Lichte klinkers (e, i, ö, ü) krijgen een E!',
    tableHeaders: ['Laatste klinker', 'Achtervoegsel', 'Voorbeeld'],
    tableRows: [
      { left: 'a, ı, o, u (Zwaar / Achter)', right: '-lar / -da / -a', example: 'Araba → Arabalar', translation: 'Auto → Auto’s' },
      { left: 'e, i, ö, ü (Licht / Voor)', right: '-ler / -de / -e', example: 'Kedi → Kediler', translation: 'Kat → Katten' },
      { left: '4-weg: a, ı', right: '-ı (bijv. mı)', example: 'Kapı → Kapım', translation: 'Mijn deur' },
      { left: '4-weg: e, i', right: '-i (bijv. mi)', example: 'Ev → Evim', translation: 'Mijn huis' },
      { left: '4-weg: o, u', right: '-u (bijv. mu)', example: 'Okul → Okulum', translation: 'Mijn school' },
      { left: '4-weg: ö, ü', right: '-ü (bijv. mü)', example: 'Göz → Gözüm', translation: 'Mijn oog' },
    ],
    examples: [
      { target: 'Kitap → Kitaplar', native: 'Boek → Boeken', breakdown: 'Laatste klinker is "a" (zwaar) → dus -lar!' },
      { target: 'Çiçek → Çiçekler', native: 'Bloem → Bloemen', breakdown: 'Laatste klinker is "e" (licht) → dus -ler!' },
    ],
    drills: [
      {
        prompt: 'Wat is het meervoud van "Köpek" (hond)? Kijk naar de laatste klinker "e"!',
        audioText: 'Köpekler',
        options: ['Köpekler', 'Köpeklar', 'Köpeks'],
        correctIndex: 0,
        explanation: 'De laatste klinker van Köpek is "e" (licht) → daarom plak je "-ler" erachter!',
      },
      {
        prompt: 'Wat is het meervoud van "Elma" (appel)?',
        audioText: 'Elmalar',
        options: ['Elmalar', 'Elmaler', 'Elmeler'],
        correctIndex: 0,
        explanation: 'De laatste klinker van Elma is "a" (zwaar) → dus "-lar": Elmalar!',
      },
      {
        prompt: 'Welke vraagvorm hoort achter "Güzel" (mooi)? (Is het mooi?)',
        audioText: 'Güzel mi?',
        options: ['Güzel mi?', 'Güzel mı?', 'Güzel mu?'],
        correctIndex: 0,
        explanation: 'De laatste klinker is "e" → in 4-weg klinkerharmonie hoort daar "mi" bij!',
      },
    ],
  },

  // ============================================
  // FASE A1: FUNDAMENT
  // ============================================
  {
    id: 'tr-g3',
    stage: 'A1',
    number: 3,
    emoji: '🧱',
    color: '#A8D5FF',
    softBg: '#E3F2FF',
    accentText: '#1A4B7A',
    title: 'Zinsopbouw (SOV) — Werkwoord Achteraan',
    subtitle: 'Waarom Turkse zinnen precies andersom lijken dan Nederlandse',
    intro:
      'In het Nederlands zetten we het werkwoord op plek 2 ("Ik DRINK thee"). In het Turks staat het werkwoord (de actie) bijna altijd helemaal ACHTERAAN: Subject (Wie) → Object (Wat) → Verb (Actie).',
    keyTakeaway:
      'Volgorde: [WIE] + [WANNEER/WAAR] + [WAT] + [ACTIE]. Omdat de persoonsuitgang al aan het werkwoord zit, mag je "Ben" (ik) zelfs vaak weglaten!',
    tableHeaders: ['Onderdeel', 'Turks', 'Betekenis'],
    tableRows: [
      { left: '1. Wie (Subject)', right: 'Ben', example: 'Ben', translation: 'Ik (mag weg!)' },
      { left: '2. Wanneer / Waar', right: 'Bugün kafede', example: 'Bugün kafede', translation: 'Vandaag in het café' },
      { left: '3. Wat (Object)', right: 'çay', example: 'çay', translation: 'thee' },
      { left: '4. Actie (Verb)', right: 'içiyorum', example: 'içiyorum', translation: 'drink ik' },
    ],
    examples: [
      { target: 'Ben her gün Türkçe öğreniyorum.', native: 'Ik leer elke dag Turks.', breakdown: 'Ben (ik) • her gün (elke dag) • Türkçe (Turks) • öğreniyorum (leer).' },
      { target: 'Yarın İstanbul’a gidiyorum.', native: 'Morgen ga ik naar Istanbul.', breakdown: 'Yarın (morgen) • İstanbul’a (naar Istanbul) • gidiyorum (ga ik).' },
    ],
    drills: [
      {
        prompt: 'Welke zin heeft de juiste Turkse SOV-volgorde voor "Ik lees een boek"?',
        audioText: 'Ben kitap okuyorum.',
        options: ['Ben kitap okuyorum.', 'Ben okuyorum kitap.', 'Okuyorum ben kitap.'],
        correctIndex: 0,
        explanation: 'In het Turks staat het werkwoord (okuyorum) helemaal achteraan: Ben + kitap + okuyorum.',
      },
      {
        prompt: 'Waar staat de tijdsbepaling ("Bugün" = vandaag) meestal in een Turkse zin?',
        options: ['Vooraan, vóór het lijdend voorwerp en werkwoord', 'Helemaal achter het werkwoord', 'Midden in het werkwoord'],
        correctIndex: 0,
        explanation: 'Tijd (Bugün) komt vroeg in de zin, en de actie sluit de zin altijd af!',
      },
    ],
  },
  {
    id: 'tr-g4',
    stage: 'A1',
    number: 4,
    emoji: '✨',
    color: '#FFC2DC',
    softBg: '#FFEAF3',
    accentText: '#8A2454',
    title: 'Zijn, Hebben & Ontkennen (Var / Yok / Değil)',
    subtitle: 'Het Turks heeft geen apart werkwoord voor "hebben" of "zijn"!',
    intro:
      'In het Turks zeg je niet "Ik ben blij" met een los woordje "ben", maar je plakt "-im/-um" achter "blij" (Mutluyum). En in plaats van "Ik heb een kat" zeg je letterlijk "Mijn kat bestaat" (Kedim var)!',
    keyTakeaway:
      'Var = er is / ik heb • Yok = er is niet / ik heb geen • Değil = niet (achter bijvoeglijke naamwoorden).',
    tableHeaders: ['Concept', 'Turks patroon', 'Voorbeeld'],
    tableRows: [
      { left: 'Ik ben ...', right: 'woord + -(y)im/ım/um/üm', example: 'Mutluyum / İyiyim', translation: 'Ik ben blij / Ik ben goed' },
      { left: 'Jij bent ...', right: 'woord + -sin/sın/sun/sün', example: 'Mutlusun', translation: 'Jij bent blij' },
      { left: 'Er is / Ik heb', right: '... var', example: 'Çay var / Kedim var', translation: 'Er is thee / Ik heb een kat' },
      { left: 'Er is niet', right: '... yok', example: 'Zamanım yok', translation: 'Ik heb geen tijd' },
      { left: 'Niet (ontkenning)', right: '... değil', example: 'Zor değil', translation: 'Het is niet moeilijk' },
    ],
    examples: [
      { target: 'Ben yorgun değilim.', native: 'Ik ben niet moe.', breakdown: 'yorgun (moe) + değil (niet) + im (ik ben).' },
      { target: 'Evde kahve var mı?', native: 'Is er koffie in huis?', breakdown: 'Evde (thuis) + kahve (koffie) + var mı (is er?).' },
    ],
    drills: [
      {
        prompt: 'Hoe zeg je "Het is niet koud" (soğuk = koud)?',
        audioText: 'Soğuk değil.',
        options: ['Soğuk değil.', 'Değil soğuk.', 'Soğuk yok.'],
        correctIndex: 0,
        explanation: '"Değil" komt altijd achter het woord dat je ontkent: Soğuk değil!',
      },
      {
        prompt: 'Hoe zeg je "Ik heb geen tijd" (zamanım = mijn tijd)?',
        audioText: 'Zamanım yok.',
        options: ['Zamanım yok.', 'Zamanım değil.', 'Yok zamanım var.'],
        correctIndex: 0,
        explanation: 'Voor "niet hebben / er is niet" gebruik je altijd "yok": Zamanım yok!',
      },
    ],
  },
  {
    id: 'tr-g5',
    stage: 'A1',
    number: 5,
    emoji: '🧩',
    color: '#FF9E8A',
    softBg: '#FFE7E1',
    accentText: '#8A2B18',
    title: 'Naamvallen als LEGO-blokjes (-de, -e, -den, -i)',
    subtitle: 'Eén woord + één blokje = in, naar, vanuit of specifiek!',
    intro:
      'Waar het Nederlands losse voorzetsels gebruikt (in, op, naar, vanuit), klikt het Turks een klein LEGO-blokje aan het einde van het woord. Kijk hoe logisch dit werkt met het woord "Ev" (huis):',
    keyTakeaway:
      '-de/-da = in/op/bij • -e/-a = naar toe • -den/-dan = vanuit/vanaf • -i/-ı/-u/-ü = specifiek "de/het" (lijdend voorwerp).',
    tableHeaders: ['Uitgang', 'Betekenis', 'Met "Ev" (huis)'],
    tableRows: [
      { left: '-de / -da (-te/-ta)', right: 'In / op / bij', example: 'Evde / Parkta', translation: 'Thuis / In het park' },
      { left: '-e / -a', right: 'Naar toe', example: 'Eve / Okula', translation: 'Naar huis / Naar school' },
      { left: '-den / -dan (-ten/-tan)', right: 'Vanuit / vanaf', example: 'Evden / İşten', translation: 'Vanuit huis / Van werk' },
      { left: '-i / -ı / -u / -ü', right: 'Specifiek object (de/het)', example: 'Evi görüyorum', translation: 'Ik zie HET huis' },
    ],
    examples: [
      { target: 'Sabah evden işe gidiyorum.', native: '’s Ochtends ga ik van huis naar werk.', breakdown: 'ev-den (vanuit huis) • iş-e (naar werk).' },
      { target: 'Bu kitabı çok seviyorum.', native: 'Ik vind dit boek heel leuk.', breakdown: 'kitap + ı → kitabı (specifiek boek, p verzacht naar b!).' },
    ],
    drills: [
      {
        prompt: 'Hoe zeg je "Ik ga NAAR huis" (ev = huis, gidiyorum = ik ga)?',
        audioText: 'Eve gidiyorum.',
        options: ['Eve gidiyorum.', 'Evde gidiyorum.', 'Evden gidiyorum.'],
        correctIndex: 0,
        explanation: 'Richting "naar toe" is altijd -e/-a: Ev + e = Eve!',
      },
      {
        prompt: 'Wat betekent "Okuldan geliyorum"? (okul = school, geliyorum = ik kom)',
        audioText: 'Okuldan geliyorum.',
        options: ['Ik kom VAN school', 'Ik ben OP school', 'Ik ga NAAR school'],
        correctIndex: 0,
        explanation: '-den/-dan betekent altijd "vanuit / vanaf": Okuldan = van school!',
      },
    ],
  },

  // ============================================
  // FASE A2: TIJDEN & BEZIT
  // ============================================
  {
    id: 'tr-g6',
    stage: 'A1',
    number: 6,
    emoji: '▶️',
    color: '#D4C4FF',
    softBg: '#F0EAFF',
    accentText: '#49308A',
    title: 'Tegenwoordige Tijd (-iyor) & Vragen',
    subtitle: 'Praten over wat je NU doet — positief, ontkennend en vragend',
    intro:
      'De allerbelangrijkste werkwoordstijd in het Turks! Haal -mek/-mak van het hele werkwoord af (dat geeft de stam), plak er -(i/ı/u/ü)yor aan vast, en klik de persoon erachter (-um = ik, -sun = jij).',
    keyTakeaway:
      'Stam + (i/ı/u/ü)yor + persoon. Voor ontkenning zet je gewoon -m- vóór iyor: Geliyorum (ik kom) → Gelmiyorum (ik kom niet)!',
    tableHeaders: ['Persoon', 'Uitgang', 'Gelmek (komen)'],
    tableRows: [
      { left: 'Ben (Ik)', right: '-iyorum', example: 'Geliyorum', translation: 'Ik kom' },
      { left: 'Sen (Jij)', right: '-iyorsun', example: 'Geliyorsun', translation: 'Jij komt' },
      { left: 'O (Hij/Zij)', right: '-iyor', example: 'Geliyor', translation: 'Hij/zij komt' },
      { left: 'Biz (Wij)', right: '-iyoruz', example: 'Geliyoruz', translation: 'Wij komen' },
      { left: 'Ontkenning', right: '-m + iyor', example: 'Gelmiyorum', translation: 'Ik kom niet' },
      { left: 'Vraag', right: '-iyor musun?', example: 'Geliyor musun?', translation: 'Kom je?' },
    ],
    examples: [
      { target: 'Türkçe konuşuyor musun?', native: 'Spreek je Turks?', breakdown: 'konuş-uyor (spreekt) + mu-sun (vraag + jij).' },
      { target: 'Kahve içmiyorum, çay içiyorum.', native: 'Ik drink geen koffie, ik drink thee.', breakdown: 'iç-mi-yor-um = ik drink niet.' },
    ],
    drills: [
      {
        prompt: 'Hoe zeg je "Ik weet het niet" (bilmek = weten, stam = bil)?',
        audioText: 'Bilmiyorum.',
        options: ['Bilmiyorum.', 'Biliyorum.', 'Bil değilim.'],
        correctIndex: 0,
        explanation: 'Voeg -m- toe vóór -iyorum: Bil + m + iyorum = Bilmiyorum!',
      },
      {
        prompt: 'Hoe vraag je "Begrijp je het?" (anlamak = begrijpen)?',
        audioText: 'Anlıyor musun?',
        options: ['Anlıyor musun?', 'Anlıyorsun?', 'Anlıyor misin?'],
        correctIndex: 0,
        explanation: 'Na "-yor" (eindigt op o) komt altijd "mu": Anlıyor musun?',
      },
    ],
  },
  {
    id: 'tr-g7',
    stage: 'A2',
    number: 7,
    emoji: '⏳',
    color: '#FFD466',
    softBg: '#FFF3CC',
    accentText: '#7A5400',
    title: 'Verleden (-di) & Toekomst (-ecek / -acak)',
    subtitle: 'Vertel over gisteren én maak plannen voor morgen',
    intro:
      'Met twee superlogische uitgangen kun je direct in het verleden en de toekomst praten! Voor het verleden plak je -di/-dı/-du/-dü achter de stam; voor de toekomst -ecek (licht) of -acak (zwaar).',
    keyTakeaway:
      'Verleden: Stam + di/dı + m/n/-/k (Geldim = ik kwam). Toekomst: Stam + ecek/acak + im/ım (Geleceğim = ik zal komen).',
    tableHeaders: ['Tijd', 'Formule', 'Voorbeeld (Gitmek / Yapmak)'],
    tableRows: [
      { left: 'Verleden (Ik)', right: 'stam + di/dı/ti/tı + m', example: 'Gittim / Yaptım', translation: 'Ik ging / Ik deed' },
      { left: 'Verleden (Jij)', right: 'stam + di/dı + n', example: 'Gittin / Yaptın', translation: 'Jij ging / Jij deed' },
      { left: 'Toekomst (Ik)', right: 'stam + eceğim / acağım', example: 'Gideceğim / Yapacağım', translation: 'Ik zal gaan / doen' },
      { left: 'Toekomst (Jij)', right: 'stam + eceksin / acaksın', example: 'Gideceksin', translation: 'Jij zult gaan' },
    ],
    examples: [
      { target: 'Dün yeni bir kitap okudum.', native: 'Gisteren heb ik een nieuw boek gelezen.', breakdown: 'oku (stam) + du (verleden) + m (ik).' },
      { target: 'Yarın birlikte kahve içeceğiz.', native: 'Morgen gaan we samen koffie drinken.', breakdown: 'iç + eceğ + iz (wij zullen drinken).' },
    ],
    drills: [
      {
        prompt: 'Hoe zeg je "Ik heb het begrepen" (anlamak = begrijpen, stam = anla)?',
        audioText: 'Anladım.',
        options: ['Anladım.', 'Anlıyorum.', 'Anlayacağım.'],
        correctIndex: 0,
        explanation: 'Stam anla + dı (verleden, klinkerharmonie met a) + m (ik) = Anladım!',
      },
      {
        prompt: 'Wat betekent "Yarın geleceğim"?',
        audioText: 'Yarın geleceğim.',
        options: ['Ik zal morgen komen', 'Ik kwam gisteren', 'Ik kom niet'],
        correctIndex: 0,
        explanation: '-ecek / -eceğim is de toekomende tijd: "ik zal komen"!',
      },
    ],
  },
  {
    id: 'tr-g8',
    stage: 'A1',
    number: 8,
    emoji: '🔑',
    color: '#A8DFB5',
    softBg: '#E3F6E8',
    accentText: '#1F5E34',
    title: 'Bezit & Combinaties (Benim evim)',
    subtitle: 'Hoe je "mijn", "jouw", "ons" en woorden zoals "Turkse koffie" bouwt',
    intro:
      'In het Turks plak je het bezit gewoon achter het zelfstandig naamwoord! Zeg je "Evim", dan betekent dat al "mijn huis" — "Benim" ervoor zetten mag, maar hoeft niet eens.',
    keyTakeaway:
      '-(i/ı/u/ü)m = mijn • -(i/ı/u/ü)n = jouw • -(s)i/ı/u/ü = zijn/haar • -(i)miz = ons. Bij twee woorden samen krijgt het 2e woord -(s)i: Türk kahvesi!',
    tableHeaders: ['Bezit', 'Achtervoegsel', 'Met "Ev" / "Araba"'],
    tableRows: [
      { left: 'Mijn (Benim)', right: '-(i)m', example: 'Evim / Arabam', translation: 'Mijn huis / Mijn auto' },
      { left: 'Jouw (Senin)', right: '-(i)n', example: 'Evin / Araban', translation: 'Jouw huis / Jouw auto' },
      { left: 'Zijn/Haar (Onun)', right: '-(s)i', example: 'Evi / Arabası', translation: 'Zijn/haar huis / auto' },
      { left: 'Ons (Bizim)', right: '-(i)miz', example: 'Evimiz / Arabamız', translation: 'Ons huis / Onze auto' },
      { left: 'Samenstelling', right: 'Woord 1 + Woord 2-(s)i', example: 'Türk kahvesi', translation: 'Turkse koffie' },
    ],
    examples: [
      { target: 'Benim adım Nick, senin adın ne?', native: 'Mijn naam is Nick, wat is jouw naam?', breakdown: 'ad-ım (mijn naam) • ad-ın (jouw naam).' },
      { target: 'Mercimek çorbası çok lezzetli.', native: 'De linzensoep is heel lekker.', breakdown: 'mercimek (linzen) + çorba-sı (soep-van).' },
    ],
    drills: [
      {
        prompt: 'Hoe zeg je "Mijn sleutel" (anahtar = sleutel)?',
        audioText: 'Anahtarım',
        options: ['Anahtarım', 'Anahtarim', 'Anahtarın'],
        correctIndex: 0,
        explanation: 'Laatste klinker is "a" → 4-weg klinkerharmonie geeft -ım: Anahtarım!',
      },
      {
        prompt: 'Waarom staat er "-si" achter "kahve" in "Türk kahvesi"?',
        audioText: 'Türk kahvesi',
        options: ['Omdat het een samenstelling is (koffie van Turkije)', 'Omdat het meervoud is', 'Omdat het verleden tijd is'],
        correctIndex: 0,
        explanation: 'Bij Turkse samenstellingen krijgt het tweede woord altijd -(s)i/ı/u/ü!',
      },
    ],
  },

  // ============================================
  // FASE B1-B2: EXPERT & NUANCE
  // ============================================
  {
    id: 'tr-g9',
    stage: 'A2',
    number: 9,
    emoji: '💪',
    color: '#A8D5FF',
    softBg: '#E3F2FF',
    accentText: '#1A4B7A',
    title: 'Kunnen, Moeten & Willen (-ebilmek / -meli)',
    subtitle: 'Beleefd vragen, mogelijkheden en plannen uitdrukken als een native',
    intro:
      'Wil je vloeiend en beleefd klinken in Turkije? Met deze drie modale bouwblokken kun je alles vragen, voorstellen en uitleggen: "-ebil-" (kunnen/mogen), "-meli/-malı" (moeten) en "-mek istiyorum" (willen).',
    keyTakeaway:
      'Stam + ebil/abil + ir miyim? = "Mag/kan ik ...?" (Superbeleefd! Bijv. "Bir çay alabilir miyim?").',
    tableHeaders: ['Betekenis', 'Uitgang', 'Voorbeeld'],
    tableRows: [
      { left: 'Kunnen / Mogen', right: 'stam + ebil / abil', example: 'Gelebilirim', translation: 'Ik kan komen' },
      { left: 'Beleefd vragen', right: 'stam + ebilir miyim?', example: 'Alabilir miyim?', translation: 'Mag ik ... krijgen?' },
      { left: 'Moeten', right: 'stam + meli / malı', example: 'Gitmeliyim', translation: 'Ik moet gaan' },
      { left: 'Willen', right: 'hele werkwoord + istiyorum', example: 'Öğrenmek istiyorum', translation: 'Ik wil leren' },
    ],
    examples: [
      { target: 'Bana yardım edebilir misin?', native: 'Kun je mij helpen?', breakdown: 'yardım ed-ebil-ir mi-sin (hulp kunnen-doen vraag-jij).' },
      { target: 'Her gün biraz pratik yapmalıyım.', native: 'Ik moet elke dag een beetje oefenen.', breakdown: 'yap-malı-yım (doen-moeten-ik).' },
    ],
    drills: [
      {
        prompt: 'Hoe vraag je superbeleefd "Mag ik één koffie krijgen?" (almak = nemen/krijgen)?',
        audioText: 'Bir kahve alabilir miyim?',
        options: ['Bir kahve alabilir miyim?', 'Bir kahve almalıyım.', 'Bir kahve aldım.'],
        correctIndex: 0,
        explanation: 'Al-abil-ir miyim? ("Kan/mag ik nemen?") is de gouden beleefdheidsformule in Turkije!',
      },
      {
        prompt: 'Wat betekent "Şimdi eve gitmeliyim"?',
        audioText: 'Şimdi eve gitmeliyim.',
        options: ['Ik moet nu naar huis gaan', 'Ik wil nu naar huis gaan', 'Ik ging naar huis'],
        correctIndex: 0,
        explanation: '-meli/-malı betekent altijd "moeten": git-meli-yim = ik moet gaan!',
      },
    ],
  },
  {
    id: 'tr-g10',
    stage: 'B1-B2',
    number: 10,
    emoji: '🌿',
    color: '#FF9E8A',
    softBg: '#FFE7E1',
    accentText: '#8A2B18',
    title: 'Deelwoorden & Gerundia (Sıfat-fiil & Zarf-fiil)',
    subtitle: 'Hoe het Turks bijzinnen bouwt met -ken, -ince, -erek, -meden en -dik!',
    intro:
      'Het Turks gebruikt bijna geen losse voegwoorden zoals "terwijl", "zodra", "zonder te" of "dat" op de Nederlandse manier. In plaats daarvan vervormt het Turks werkwoorden met krachtige achtervoegsels die meteen een hele bijzin vormen — de kroon op vloeiend B1–B2 Turks!',
    keyTakeaway:
      '-ken = terwijl • -ince = zodra/toen • -erek = door te • -meden = zonder te • -diğ-im / -dığ-ım = "dat ik..." / "wat ik..." (bijzin!).',
    tableHeaders: ['Achtervoegsel', 'Betekenis', 'Voorbeeld'],
    tableRows: [
      { left: '-ken', right: 'Terwijl / tijdens', example: 'Müzik dinlerken çalışıyorum.', translation: 'Terwijl ik muziek luister, studeer ik.' },
      { left: '-(y)ince / -ınca', right: 'Zodra / toen', example: 'Eve gelince seni ararım.', translation: 'Zodra ik thuiskom, bel ik je.' },
      { left: '-(y)erek / -arak', right: 'Door te / al ...-end', example: 'Konuşarak öğreniyorum.', translation: 'Ik leer door te praten.' },
      { left: '-meden / -madan', right: 'Zonder te / voordat', example: 'Kahvaltı yapmadan çıktım.', translation: 'Ik ging weg zonder te ontbijten.' },
      { left: '-dik + bezit (-diğim)', right: 'Dat / wat (bijzin)', example: 'Okuduğum kitap çok güzel.', translation: 'Het boek dat ik lees is heel mooi.' },
    ],
    examples: [
      { target: 'Eve gelince birlikte yemek yapalım.', native: 'Zodra we thuiskomen, laten we samen koken.', breakdown: 'gel-ince = zodra (we) komen.' },
      { target: 'Senin söylediğin şarkıyı çok sevdim.', native: 'Ik vond het liedje dat jij zei/zong heel leuk.', breakdown: 'söyle-diğ-in = dat jij zei (k → ğ verzachting!).' },
      { target: 'Türkçe pratik yaparak çok hızlı gelişiyorsun.', native: 'Door Turks te oefenen ga je heel snel vooruit.', breakdown: 'yap-arak = door te doen.' },
    ],
    drills: [
      {
        kind: 'order',
        prompt: 'Sleep naar de juiste volgorde: "Zodra ik thuiskom, bel ik je."',
        audioText: 'Eve gelince seni ararım.',
        tokens: ['Eve', 'gelince', 'seni', 'ararım'],
        explanation: 'gel-ince = zodra ik kom! Eve gelince seni ararım.',
      },
      {
        kind: 'order',
        prompt: 'Sleep de woorden: "Terwijl ik muziek luister, studeer ik Turks."',
        audioText: 'Müzik dinlerken Türkçe çalışıyorum.',
        tokens: ['Müzik', 'dinlerken', 'Türkçe', 'çalışıyorum'],
        explanation: 'dinler-ken = terwijl ik luister!',
      },
      {
        kind: 'fill',
        prompt: 'Vul het achtervoegsel in voor "zonder te" (-meden / -madan): "Ik ging weg zonder koffie te drinken." (içmek = drinken)',
        audioText: 'Kahve içmeden çıktım.',
        sentenceBefore: 'Kahve',
        sentenceAfter: 'çıktım.',
        acceptedAnswers: ['içmeden'],
        explanation: 'iç (lichte klinker i) + meden = içmeden (zonder te drinken)!',
      },
      {
        kind: 'fill',
        prompt: 'Vul in met "-erek/-arak" ("door te"): "Ik leer door te praten." (konuşmak = praten)',
        audioText: 'Konuşarak öğreniyorum.',
        sentenceBefore: '',
        sentenceAfter: 'öğreniyorum.',
        acceptedAnswers: ['konuşarak'],
        explanation: 'konuş (zware klinker u) + arak = konuşarak (door te praten)!',
      },
      {
        prompt: 'Wat betekent "Okuduğum kitap çok güzel"?',
        audioText: 'Okuduğum kitap çok güzel.',
        options: ['Het boek dat ik lees/las is heel mooi', 'Ik ga een mooi boek lezen', 'Terwijl ik een boek lees'],
        correctIndex: 0,
        explanation: 'oku-duğ-um ("dat ik lees/las") is de beroemde Turkse -dik-bijzin met bezit (-um)!',
      },
      {
        prompt: 'Wat betekent "Düşünmeden konuştum"? (düşünmek = nadenken)',
        audioText: 'Düşünmeden konuştum.',
        options: ['Ik sprak zonder na te denken', 'Ik sprak door na te denken', 'Zodra ik nadacht, sprak ik'],
        correctIndex: 0,
        explanation: '-meden/-madan betekent altijd "zonder te": düşünmeden = zonder na te denken!',
      },
    ],
  },
];
