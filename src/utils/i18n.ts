import { Category, CategoryId, LearningDirection, VocabItem } from '../types';

export function isDutchLearning(dir: LearningDirection): boolean {
  return dir === 'tr-nl';
}

export function getTargetLangCode(dir: LearningDirection): 'tr' | 'nl' {
  return dir === 'tr-nl' ? 'nl' : 'tr';
}

export function getRecognitionLang(dir: LearningDirection): 'tr-TR' | 'nl-NL' {
  return dir === 'tr-nl' ? 'nl-NL' : 'tr-TR';
}

/**
 * Generates a helpful Turkish-friendly phonetic hint for Dutch words (for Turkish learners starting from 0).
 */
export function dutchToTurkishPhonetic(dutch: string): string {
  const clean = dutch.split('/')[0].trim();
  return clean
    .replace(/sch/gi, 'sh')
    .replace(/ij|ei/gi, 'ey')
    .replace(/ui/gi, 'öy')
    .replace(/eu/gi, 'ö')
    .replace(/oe/gi, 'u')
    .replace(/uu/gi, 'üü')
    .replace(/aa/gi, 'aa')
    .replace(/oo/gi, 'oo')
    .replace(/ee/gi, 'ee')
    .replace(/ie/gi, 'ii')
    .replace(/ou|au/gi, 'av')
    .replace(/ch/gi, 'h')
    .replace(/j/gi, 'y')
    .replace(/w/gi, 'v');
}

export interface ResolvedVocab {
  id: string;
  categoryId: CategoryId;
  target: string; // Word to learn (Turkish in nl-tr, Dutch in tr-nl)
  native: string; // Translation in user's UI language
  phonetic: string;
  exampleTarget: string;
  exampleNative: string;
  visualTip: string;
  illustration: string;
  emoji?: string;
  isGrammar?: boolean;
  grammarRule?: string;
}

// Accurate het-word set for automatic de/het chunking on legacy bare Dutch nouns in tr-nl mode
const HET_NOUNS = new Set([
  'huis', 'water', 'brood', 'boek', 'kind', 'meisje', 'bed', 'raam', 'glas', 'mes',
  'bord', 'ei', 'vlees', 'fruit', 'zout', 'ijs', 'bier', 'ontbijt', 'eten', 'drinken',
  'dier', 'paard', 'schaap', 'konijn', 'varken', 'hert', 'bos', 'meer', 'strand', 'eiland',
  'weer', 'licht', 'vuur', 'hout', 'zand', 'gras', 'blad', 'hart', 'hoofd', 'oog', 'oor',
  'haar', 'gezicht', 'been', 'lichaam', 'bloed', 'bot', 'ziekenhuis', 'medicijn', 'recept',
  'hemd', 'overhemd', 'shirt', 't-shirt', 'pak', 'vest', 'ondergoed', 'zwempak', 'horloge',
  'station', 'vliegveld', 'vliegtuig', 'hotel', 'ticket', 'kaartje', 'paspoort', 'centrum',
  'plein', 'museum', 'park', 'land', 'dorp', 'adres', 'nummer', 'geld', 'werk', 'kantoor',
  'bedrijf', 'project', 'contract', 'salaris', 'examen', 'huiswerk', 'diploma', 'concert',
  'theater', 'festival', 'lied', 'boekje', 'koffietje', 'katje', 'huisje', 'kopje', 'glasje',
  'nieuws', 'internet', 'onderzoek', 'bewijs', 'probleem', 'antwoord', 'voorbeeld', 'verschil',
  'resultaat', 'doel', 'plan', 'idee', 'gevoel', 'geluk', 'verdriet', 'geduld', 'vertrouwen',
  'respect', 'recht', 'verbod', 'risico', 'detail', 'proces', 'weekend', 'jaar', 'uur', 'kwartier',
  'seizoen', 'moment', 'begin', 'einde', 'midden', 'leven', 'verhaal', 'woord', 'gesprek',
]);

const NOUN_CATEGORIES = new Set<CategoryId>([
  'eten-drinken',
  'dieren',
  'dagelijks',
  'kleding',
  'lichaam',
  'familie',
  'reizen',
  'maatschappij',
]);

function applyDutchArticleChunk(rawDutch: string, categoryId: CategoryId): string {
  const trimmed = rawDutch.trim();
  // Skip phrases, already-articled words, verbs, adjectives, or sentences
  if (
    !NOUN_CATEGORIES.has(categoryId) ||
    /^(de|het|een)\s/i.test(trimmed) ||
    trimmed.includes(' ') ||
    trimmed.includes('?') ||
    trimmed.includes('!') ||
    trimmed.length < 2
  ) {
    return trimmed;
  }
  const primary = trimmed.split('/')[0].trim();
  const lower = primary.toLowerCase();
  // Skip common infinitive verbs or adjectives that might appear in noun categories
  if (/(en|ig|lijk|isch|baar|loos)$/.test(lower) && !HET_NOUNS.has(lower) && !['regen', 'deken', 'laken', 'kussen', 'bekken', 'oven', 'haven', 'molen', 'wagen', 'keuken', 'tuin'].includes(lower)) {
    return trimmed;
  }
  const article = HET_NOUNS.has(lower) || lower.endsWith('je') ? 'het' : 'de';
  return `${article} ${lower}`;
}

export function resolveVocabItem(
  item: VocabItem,
  dir: LearningDirection
): ResolvedVocab {
  if (dir === 'nl-tr') {
    return {
      id: item.id,
      categoryId: item.categoryId,
      target: item.turkish,
      native: item.dutch,
      phonetic: item.phonetic,
      exampleTarget: item.exampleTr,
      exampleNative: item.exampleNl,
      visualTip: item.visualTip,
      illustration: item.illustration,
      emoji: item.emoji,
      isGrammar: item.isGrammar,
      grammarRule: item.grammarRule,
    };
  }

  // tr-nl: Turkish speaker learning Dutch!
  if (item.id.startsWith('nlgr-') || item.id.startsWith('nlmp-')) {
    return {
      id: item.id,
      categoryId: item.categoryId,
      target: item.dutch,
      native: item.turkish,
      phonetic: item.phonetic,
      exampleTarget: item.exampleNl,
      exampleNative: item.exampleTr,
      visualTip: item.visualTip,
      illustration: item.illustration,
      emoji: item.emoji,
      isGrammar: item.isGrammar,
      grammarRule: item.grammarRule,
    };
  }

  const dutchTarget = applyDutchArticleChunk(item.dutch, item.categoryId);
  const turkishNative = item.turkish;
  const phoneticHint = dutchToTurkishPhonetic(dutchTarget);

  return {
    id: item.id,
    categoryId: item.categoryId,
    target: dutchTarget,
    native: turkishNative,
    phonetic: phoneticHint,
    exampleTarget: item.exampleNl,
    exampleNative: item.exampleTr,
    visualTip: `"${turkishNative}" kelimesini aklında canlandır ve Hollandaca yüksek sesle söyle: ${phoneticHint}.`,
    illustration: item.illustration,
    emoji: item.emoji,
    isGrammar: item.isGrammar,
    grammarRule: item.grammarRule,
  };
}

const CATEGORY_TR_DESC: Record<CategoryId, string> = {
  'meest-gebruikt': 'En önemli ilk kelimeler, selamlaşmalar ve günlük kalıplar',
  'cijfers-tijd': 'Sayılar, haftanın günleri, saatler ve randevular',
  'eten-drinken': 'Kahvaltı, fırın, market, restoran ve içecekler (de/het ile!)',
  werkwoorden: 'Cümle kurmak için en temel günlük Hollandaca fiiller',
  familie: 'Aile bireyleri, arkadaşlar ve kendini tanıtma',
  'kleuren-vormen': 'Renkler, şekiller, ölçüler ve malzemeler',
  dieren: 'Hayvanlar, deniz, dağlar, mevsimler ve hava durumu',
  dagelijks: 'Evdeki odalar, ev işleri ve günlük eşyalar (de/het ile!)',
  kleding: 'Giysiler, bedenler, deneme ve alışveriş (de/het ile!)',
  lichaam: 'Vücut, aile hekimi, eczane ve sağlık (de/het ile!)',
  reizen: 'Toplu taşıma, istasyon, otel, havaalanı ve yol tarifi',
  'werkwoorden-plus': 'Ayrılabilen fiiller ve sabit kalıplar (opgeven, wachten op, denken aan)',
  gevoelens: 'Duygular, karakter özellikleri ve ince nüanslar',
  gesprekken: 'Akıcı sohbetler, Hollanda doğrudanlığı ve günlük görgü kuralları',
  cultuur: 'İş, eğitim, müzik, spor, hobiler ve günlük kültür',
  grammatica: 'even, maar, toch, wel, eens, hoor, gewoon, eigenlijk — doğal konuşma sırları!',
  maatschappij: 'Haberler, teknoloji, sürdürülebilirlik ve fikirlerini savunma',
  'verdieping-b2': 'Akıcı B2 ifadeleri, deyimler ve günlük konuşmaların %98’ini anlama',
};

const CATEGORY_TR_TAB: Record<CategoryId, string> = {
  'meest-gebruikt': 'TEMEL',
  'cijfers-tijd': 'ZAMAN',
  'eten-drinken': 'YİYECEK',
  werkwoorden: 'FİİLLER',
  familie: 'AİLE',
  'kleuren-vormen': 'RENKLER',
  dieren: 'DOĞA',
  dagelijks: 'EV',
  kleding: 'GİYİM',
  lichaam: 'SAĞLIK',
  reizen: 'SEYAHAT',
  'werkwoorden-plus': 'FİİL+',
  gevoelens: 'DUYGU',
  gesprekken: 'SOHBET',
  cultuur: 'KÜLTÜR',
  grammatica: 'NÜANS',
  maatschappij: 'TOPLUM',
  'verdieping-b2': 'B2 PRO',
};

export function getCategoryDisplay(cat: Category, dir: LearningDirection) {
  if (dir === 'nl-tr') {
    return {
      title: cat.name,
      subtitle: cat.turkishName,
      shortDesc: cat.shortDesc,
      tabLabel: cat.tabLabel,
      ytQuery: cat.youtubeSearchQuery,
    };
  }
  return {
    title: cat.turkishName,
    subtitle: cat.name,
    shortDesc: CATEGORY_TR_DESC[cat.id] || cat.shortDesc,
    tabLabel: CATEGORY_TR_TAB[cat.id] || cat.turkishName.toLocaleUpperCase('tr-TR'),
    ytQuery: `Hollandaca öğreniyorum ${cat.turkishName} başlangıç telaffuz`,
  };
}

export function getUiText(dir: LearningDirection) {
  if (dir === 'tr-nl') {
    return {
      appTagline: 'HOLLANDACA DİL ARKADAŞIN',
      switchLabel: '🇹🇷 Turks leren',
      switchShort: '🇹🇷 TR',
      nav: {
        vandaag: 'Bugün',
        leren: 'Öğren',
        gesprek: 'Sohbet',
        woorden: 'Kelimeler',
        voortgang: 'İlerleme',
      },
      onboarding: {
        eyebrow: 'WELKOM • HOŞ GELDİN',
        title: 'Merhaba! Ben Dodo',
        body: 'Seninle 0’dan akıcı Hollandacaya — 3.000 sık kullanılan kelime ve kalıp, resimler, sesli telaffuz, bilgi kartları ve gerçek sohbetlerle! Sana nasıl sesleneyim?',
        placeholder: 'Adın...',
        cta: 'Hadi başlayalım!',
      },
      greetings: {
        morning: 'Günaydın',
        afternoon: 'İyi günler',
        evening: 'İyi akşamlar',
        friend: 'arkadaşım',
      },
      home: {
        mascotBadge: 'DODO • DİL ARKADAŞIN',
        allQuestsDone: (name: string) =>
          `Harika ${name}, bugünkü tüm görevleri tamamladın! Geweldig! 🎉`,
        zeroWords: (total: number) =>
          `Bugün ne öğrenelim? 0’dan B1’e ${total} Hollandaca kelime ve cümle hazır!`,
        someWords: (learned: number, total: number) =>
          `Şimdiden ${total} kelimeden ${learned} tanesini öğrendin! Bugün ne çalışalım?`,
        quickPictures: 'Resimlerle başla',
        quickQuiz: 'Test & yazma',
        quickChat: 'Sohbet (Fırın)',
        quickSpeak: 'Telaffuz çalış',
        wotdLabel: 'GÜNÜN KELİMESİ',
        pronunciation: 'okunuş',
        dailyQuests: 'Günlük görevler',
        doneCount: (a: number, b: number) => `${a}/${b} TAMAM`,
        claim: 'Al',
        start: 'Başla',
        chooseCategory: 'Bir kategori seç',
        categoryMeta: (_cats: number, _words: number) =>
          '3.000 sık kullanılan kelime ve kalıp — günlük konuşmaların %98’ini anla',
        filterAll: (n: number) => `Hepsi (${n})`,
        filterA1: 'A1 Başlangıç',
        filterA2: 'A2 Günlük',
        filterB1: 'B1 Akıcı',
        filterB2: 'B2 İleri',
        learnedOf: (a: number, b: number) => `${a} / ${b} kelime öğrenildi`,
      },
      learn: {
        levelPrefix: 'SEVİYE',
        learnedCount: (a: number, b: number) => `${a}/${b} öğrenildi`,
        shuffle: 'Karıştır',
        reshuffle: 'Tekrar karıştır',
        allDoneBanner: (n: number, name: string) =>
          `🎉 ${name} kategorisindeki tüm ${n} kelimeyi öğrendin!`,
        practiceShuffle: 'Hepsini Karışık Çalış',
        modes: {
          les: 'Resimler',
          quiz: 'Alıştırma',
          flashcards: 'Kartlar',
          spreken: 'Konuş',
          videos: 'YouTube',
        },
        cardCount: (i: number, n: number) => `KART ${i} / ${n}`,
        learnedBadge: 'Öğrenildi',
        listen: 'Dinle',
        slow: 'Yavaş',
        grammarRule: 'DİL BİLGİSİ KURALI',
        exampleSentence: 'ÖRNEK CÜMLE',
        visualTipTitle: '💡 Dodo’dan görsel ipucu:',
        prev: 'Önceki',
        next: 'Sonraki',
        markLearned: 'Öğrendim! (+15 XP)',
        flashcardCount: (i: number, n: number) => `BİLGİ KARTI ${i} / ${n}`,
        dirForward: 'Hollandaca → TR',
        dirReverse: 'TR → Hollandaca',
        targetLangUpper: 'HOLLANDACA',
        nativeLangUpper: 'TÜRKÇE',
        tapToFlip: 'ÇEVİRMEK İÇİN DOKUN',
        listenPronunciation: 'Telaffuzu dinle',
        practiceAgain: 'Biraz daha çalış',
        iKnowIt: 'Biliyorum! (+10 XP)',
        speakCount: (i: number, n: number) => `KONUŞMA ALIŞTIRMASI ${i}/${n}`,
        speakPrompt: 'Bu Hollandaca kelimeyi yüksek sesle söyle:',
        meaning: 'Anlamı',
        listenFirst: 'Önce dinle',
        listeningNow: 'DİNLİYORUM... ŞİMDİ KONUŞ!',
        tapMic: 'KONUŞMAK İÇİN MİKROFONA DOKUN',
        spokenGood: '🎉 Harika telaffuz!',
        spokenClose: '🔁 Çok yaklaştın!',
        heard: 'Duyduğum',
        practicedOutLoud: 'Yüksek sesle çalıştım (+20 XP)',
        nextWord: 'Sonraki kelime',
        ytTitle: (name: string) => `${name} için YouTube Hollandaca dersleri`,
        ytSubtitle: 'Gerçek Hollandaca telaffuzu ve günlük cümleleri videolardan dinle!',
        ytPlaceholder: (name: string) => `${name} hakkında YouTube videosu ara...`,
        search: 'Ara',
        openYt: 'YouTube’da aç',
        moreYt: (name: string) => `${name} için daha fazla YouTube videosu bul`,
      },
      quiz: {
        choice: 'Kelime seç',
        fillBlank: 'Cümle tamamla',
        typeWord: 'Kelimeyi yaz',
        questionCount: (i: number, n: number) => `ALIŞTIRMA ${i} / ${n}`,
        streak: (n: number) => `🔥 ${n} ÜST ÜSTE`,
        pickPrompt: 'DOĞRU HOLLANDACA KELİMEYİ SEÇ',
        fillPrompt: 'CÜMLEDEKİ BOŞLUĞU DOLDUR',
        typePrompt: 'HOLLANDACA KELİMEYİ YAZ',
        listenHint: 'İpucu dinle',
        listenSentence: 'Tüm cümleyi dinle',
        hint: 'İpucu',
        startsWith: (s: string) => `Başlangıcı: ${s}...`,
        typePlaceholder: 'Cevabını Hollandaca yaz...',
        checkAnswer: 'Cevabı kontrol et',
        correctMsg: 'Geweldig! Tamamen doğru!',
        wrongMsg: (ans: string) => `Yaklaştın! Doğru cevap: "${ans}"`,
        skip: 'Atla',
      },
      conv: {
        eyebrow: (n: number) => `ROL YAPMA • ${n} SOHBET`,
        title: 'Gerçek Hollandaca sohbetler çalış!',
        body: 'Çok kolay A0 Mini-sohbetlerle başla (tanışma, hobiler, hayvanlar) veya fırın ve süpermarket gibi günlük durumları çalış!',
        all: (n: number) => `Hepsi (${n})`,
        a0: '🌱 A0 Çok Kolay',
        a1: 'A1 Başlangıç',
        a2: 'A2 Günlük',
        b1: 'B1 Akıcı',
        steps: (n: number) => `${n} ADIM`,
        withNpc: 'ile',
        allChats: 'Tüm sohbetler',
        modeBeginner: '🟢 Cevap seç',
        modeAdvanced: 'İleri (Yaz/Konuş)',
        hideTrans: 'TR Gizle',
        showTrans: 'TR Göster',
        completedBadge: 'Tamamlandı!',
        stepOf: (a: number, b: number) => `Adım ${a}/${b}`,
        finishedTitle: 'Sohbet tamamlandı! Geweldig!',
        finishedBody: (xp: number, isBeg: boolean) =>
          `Bu Hollandaca sohbeti başarıyla tamamladın (+${xp} XP).${
            isBeg ? ' Daha fazla meydan okuma ister misin? Şimdi İleri modda dene!' : ''
          }`,
        tryAgain: 'Tekrar oyna',
        tryAdvanced: 'İleri modda dene',
        otherChat: 'Başka sohbet seç',
        pickReply: 'HOLLANDACA CEVABINI SEÇ',
        advHeader: '🔥 İLERİ • HOLLANDACA CEVAP VER',
        hideHint: 'İpucunu gizle',
        example: 'Örnek',
        advPlaceholder: 'Hollandaca cevabını yaz veya mikrofona konuş...',
        wrongGeneric: 'Bu cevap sohbete tam uymadı — başka bir seçenek dene!',
        wrongAdv: (hint: string) => `Yaklaştın! Şöyle bir şey dene: "${hint}" (veya İpucu’na tıkla).`,
      },
      words: {
        eyebrow: 'ÖZET • KELİME HAZİNESİ',
        title: 'Kelime Listem',
        subtitle: (a: number, b: number) => `Toplam ${b} kelimeden ${a} tanesini öğrendin.`,
        shuffleBtn: (n: number) => `Listeyi Karışık Çalış (${n})`,
        learnedTab: (n: number) => `Öğrendiklerim (${n})`,
        allTab: (n: number) => `Tüm kelimeler (${n})`,
        searchPlaceholder: 'Hollandaca veya Türkçe kelime ara...',
        allCats: 'Hepsi',
        emptyTitle: 'Listen henüz boş!',
        noMatchTitle: 'Kelime bulunamadı',
        emptyBody: 'Bir derste "Öğrendim!" butonuna tıkladığında her kelime çevirisiyle burada listelenir.',
        noMatchBody: 'Başka bir arama kelimesi dene veya tüm kelimelere bak.',
        learnFirst: 'İlk kelimeni öğren',
        backToList: 'Kelime listesine dön',
        shuffleSession: (n: number) => `🔀 Karışık Çalışma (${n} kelime)`,
        wordOf: (a: number, b: number) => `KELİME ${a}/${b}`,
        showingLimit: (total: number) =>
          `İlk 150 / ${total} kelime gösteriliyor — arama çubuğunu veya kategori filtrelerini kullan ya da hepsini Karışık Çalış!`,
      },
      progress: {
        eyebrow: 'İLERLEMEM • AKICI HOLLANDACA YOLUNDA',
        title: 'Hollandaca Yolculuğun',
        scoreLabel: 'DİL PUANI / 10',
        streakDays: (n: number) => `${n} günlük seri!`,
        xpMeta: (xp: number, left: number, nextLvl: number) =>
          `Toplam ${xp} XP • Seviye ${nextLvl} için ${left} XP kaldı`,
        badges: 'Kazanılan rozetler',
        byCategory: 'Kategori bazlı ilerleme',
        wordsLabel: (a: number, b: number) => `${a}/${b} KELİME`,
        backupTitle: 'İlerlemeni güvenle sakla',
        backupDesc:
          'İlerlemen güncellemelerde otomatik korunur. Başka cihaza aktarmak için buradan yedek alabilirsin.',
        saveBackup: 'Yedek kaydet',
        restoreBackup: 'Yedekten geri yükle',
        backupSaved: 'Yedek dosyası indirildi!',
        backupRestored: 'İlerleme geri yüklendi!',
        backupInvalid: 'Geçersiz yedek dosyası.',
      },
      toasts: {
        learned: '✨ +15 XP! Kelime listene eklendi',
        flashKnown: '🎉 +10 XP! Harika hatırladın!',
        flashReview: '👍 +3 XP! Sonra tekrar çalışırız',
        spoken: '🎤 +20 XP! Süper telaffuz!',
        quest: (xp: number) => `🏆 Günlük görev tamamlandı! +${xp} XP`,
        chat: (xp: number) => `💬 Sohbet tamamlandı! +${xp} XP`,
        restored: '✅ İlerleme başarıyla geri yüklendi!',
      },
    };
  }

  // Default: nl-tr (Nederlands -> Turks)
  return {
    appTagline: 'TURKS TAALMAATJE',
    switchLabel: '🇳🇱 Hollandaca öğren',
    switchShort: '🇳🇱 NL',
    nav: {
      vandaag: 'Vandaag',
      leren: 'Leren',
      gesprek: 'Gesprekken',
      woorden: 'Woordenlijst',
      voortgang: 'Voortgang',
    },
    onboarding: {
      eyebrow: 'MERHABA • WELKOM',
      title: 'Hoi! Ik ben Dodo',
      body: 'Samen bouwen we van 0 naar vloeiend Turks — met 3.000 hoogfrequente woorden & zinnen, plaatjes, audio, flashcards en spreek-oefeningen. Hoe mag ik je noemen?',
      placeholder: 'Jouw naam...',
      cta: 'Laten we beginnen!',
    },
    greetings: {
      morning: 'Goedemorgen',
      afternoon: 'Goedemiddag',
      evening: 'Goedenavond',
      friend: 'vriend',
    },
    home: {
      mascotBadge: 'DODO • JOUW TAALMAATJE',
      allQuestsDone: (name: string) =>
        `Wauw ${name}, je hebt alle dagopdrachten al gehaald! Harika! 🎉`,
      zeroWords: (total: number) =>
        `Wat gaan we vandaag leren? We hebben ${total} woorden en zinnen klaarstaan van A1 tot B1!`,
      someWords: (learned: number, total: number) =>
        `Je kent al ${learned} van de ${total} woorden! Wat gaan we vandaag samen oefenen?`,
      quickPictures: 'Start met plaatjes',
      quickQuiz: 'Quiz & typen',
      quickChat: 'Gesprek (Bakkerij)',
      quickSpeak: 'Spreek in',
      wotdLabel: 'WOORD VAN VANDAAG',
      pronunciation: 'uitspraak',
      dailyQuests: 'Dagelijkse opdrachten',
      doneCount: (a: number, b: number) => `${a}/${b} KLAAR`,
      claim: 'Claim',
      start: 'Start',
      chooseCategory: 'Kies een categorie',
      categoryMeta: (_cats: number, _words: number) =>
        '3.000 hoogfrequente woorden & zinnen — voor 98% begrip van alledaagse gesprekken',
      filterAll: (n: number) => `Alles (${n})`,
      filterA1: 'A1 Basis',
      filterA2: 'A2 Dagelijks',
      filterB1: 'B1 Vloeiend',
      filterB2: 'B2 Expert',
      learnedOf: (a: number, b: number) => `${a} / ${b} woorden geleerd`,
    },
    learn: {
      levelPrefix: 'NIVEAU',
      learnedCount: (a: number, b: number) => `${a}/${b} geleerd`,
      shuffle: 'Shuffle',
      reshuffle: 'Opnieuw shufflen',
      allDoneBanner: (n: number, name: string) =>
        `🎉 Je hebt alle ${n} woorden in ${name} geleerd!`,
      practiceShuffle: 'Oefen alles in Shuffle',
      modes: {
        les: 'Plaatjes',
        quiz: 'Oefenen',
        flashcards: 'Flashcards',
        spreken: 'Spreek in',
        videos: 'YouTube',
      },
      cardCount: (i: number, n: number) => `KAART ${i} VAN ${n}`,
      learnedBadge: 'Geleerd',
      listen: 'Luister',
      slow: 'Langzaam',
      grammarRule: 'BOUWREGEL',
      exampleSentence: 'VOORBEELDZIN',
      visualTipTitle: '💡 Visueel ezelsbruggetje van Dodo:',
      prev: 'Vorige',
      next: 'Volgende',
      markLearned: 'Geleerd! (+15 XP)',
      flashcardCount: (i: number, n: number) => `FLASHCARD ${i} / ${n}`,
      dirForward: 'Turks → NL',
      dirReverse: 'NL → Turks',
      targetLangUpper: 'TURKS',
      nativeLangUpper: 'NEDERLANDS',
      tapToFlip: 'TIK OM OM TE DRAAIEN',
      listenPronunciation: 'Luister uitspraak',
      practiceAgain: 'Nog even oefenen',
      iKnowIt: 'Ken ik! (+10 XP)',
      speakCount: (i: number, n: number) => `SPREEKOEFENING ${i}/${n}`,
      speakPrompt: 'Spreek dit Turkse woord hardop in:',
      meaning: 'Betekenis',
      listenFirst: 'Luister eerst',
      listeningNow: 'IK LUISTER... SPREEK NU IN!',
      tapMic: 'TIK OP DE MICROFOON OM TE SPREKEN',
      spokenGood: '🎉 Goed uitgesproken!',
      spokenClose: '🔁 Bijna!',
      heard: 'Ik hoorde',
      practicedOutLoud: 'Ik heb het hardop geoefend (+20 XP)',
      nextWord: 'Volgende woord',
      ytTitle: (name: string) => `YouTube lessen voor ${name}`,
      ytSubtitle: 'Kijk korte video’s om de echte Turkse klank en zinnen te horen!',
      ytPlaceholder: (name: string) => `Zoek YouTube video over ${name.toLowerCase()}...`,
      search: 'Zoek',
      openYt: 'Open op YouTube',
      moreYt: (name: string) => `Meer YouTube-video’s vinden voor ${name}`,
    },
    quiz: {
      choice: 'Woordkeuze',
      fillBlank: 'Zin aanvullen',
      typeWord: 'Typ het woord',
      questionCount: (i: number, n: number) => `OEFENING ${i} / ${n}`,
      streak: (n: number) => `🔥 ${n} OP RIJ`,
      pickPrompt: 'KIES HET JUISTE TURKSE WOORD',
      fillPrompt: 'VUL HET JUISTE WOORD IN DE ZIN IN',
      typePrompt: 'TYP HET TURKSE WOORD',
      listenHint: 'Luister hint',
      listenSentence: 'Luister de hele zin',
      hint: 'Hint',
      startsWith: (s: string) => `Begint met: ${s}...`,
      typePlaceholder: 'Typ je antwoord in het Turks...',
      checkAnswer: 'Controleer antwoord',
      correctMsg: 'Harika! Helemaal goed!',
      wrongMsg: (ans: string) => `Bijna! Het juiste antwoord is: "${ans}"`,
      skip: 'Sla over',
    },
    conv: {
      eyebrow: (n: number) => `ROLLENSPEL • ${n} GESPREKKEN`,
      title: 'Oefen echte Turkse gesprekken!',
      body: 'Begin met de supermakkelijke A0 Mini-gesprekjes (voorstellen, hobby’s, dieren) of oefen situaties zoals de bakkerij en supermarkt. De antwoorden staan steeds door elkaar!',
      all: (n: number) => `Alles (${n})`,
      a0: '🌱 A0 Heel Makkelijk',
      a1: 'A1 Basis',
      a2: 'A2 Dagelijks',
      b1: 'B1 Vloeiend',
      steps: (n: number) => `${n} STAPPEN`,
      withNpc: 'met',
      allChats: 'Alle gesprekken',
      modeBeginner: '🟢 Kies reactie',
      modeAdvanced: 'Gevorderd (Typ/Spreek)',
      hideTrans: 'Verberg NL',
      showTrans: 'Toon NL',
      completedBadge: 'Voltooid!',
      stepOf: (a: number, b: number) => `Stap ${a}/${b}`,
      finishedTitle: 'Gesprek geslaagd! Harika!',
      finishedBody: (xp: number, isBeg: boolean) =>
        `Je hebt dit gesprek in het Turks helemaal afgerond (+${xp} XP).${
          isBeg ? ' Klaar voor meer uitdaging? Probeer hem nu in Gevorderd-modus!' : ''
        }`,
      tryAgain: 'Nog een keer',
      tryAdvanced: 'Probeer op Gevorderd',
      otherChat: 'Ander gesprek kiezen',
      pickReply: 'KIES JOUW REACTIE IN HET TURKS',
      advHeader: '🔥 GEVORDERD • REAGEER IN HET TURKS',
      hideHint: 'Verberg hint',
      example: 'Voorbeeld',
      advPlaceholder: 'Typ je Turkse reactie of gebruik de microfoon...',
      wrongGeneric: 'Dat past niet helemaal in dit gesprek — probeer een andere reactie!',
      wrongAdv: (hint: string) => `Bijna! Probeer iets zoals: "${hint}" (of klik op Hint).`,
    },
    words: {
      eyebrow: 'OVERZICHT • WOORDENSCHAT',
      title: 'Mijn Woordenlijst',
      subtitle: (a: number, b: number) => `Je hebt ${a} van de ${b} woorden & zinnen geleerd.`,
      shuffleBtn: (n: number) => `Oefen lijst in Shuffle (${n})`,
      learnedTab: (n: number) => `Geleerd (${n})`,
      allTab: (n: number) => `Alle woorden (${n})`,
      searchPlaceholder: 'Zoek op Turks of Nederlands woord...',
      allCats: 'Alles',
      emptyTitle: 'Je lijst is nog leeg!',
      noMatchTitle: 'Geen woorden gevonden',
      emptyBody: 'Zodra je in een les op "Geleerd!" klikt, verschijnt elk woord hier overzichtelijk met vertaling.',
      noMatchBody: 'Probeer een ander zoekwoord of bekijk alle woorden.',
      learnFirst: 'Leer je eerste woord',
      backToList: 'Terug naar woordenlijst',
      shuffleSession: (n: number) => `🔀 Shuffle Oefensessie (${n} woorden)`,
      wordOf: (a: number, b: number) => `WOORD ${a}/${b}`,
      showingLimit: (total: number) =>
        `Toont de eerste 150 van ${total} woorden — gebruik de zoekbalk of categoriefilters om gericht te zoeken, of oefen alles in Shuffle!`,
    },
    progress: {
      eyebrow: 'MIJN VOORTGANG • OP WEG NAAR VLOEIEND',
      title: 'Jouw Turkse Reis',
      scoreLabel: 'TAALSCORE / 10',
      streakDays: (n: number) => `${n} ${n === 1 ? 'dag' : 'dagen'} reeks!`,
      xpMeta: (xp: number, left: number, nextLvl: number) =>
        `${xp} XP totaal • Nog ${left} XP tot level ${nextLvl}`,
      badges: 'Behaalde badges',
      byCategory: 'Voortgang per categorie',
      wordsLabel: (a: number, b: number) => `${a}/${b} WOORDEN`,
      backupTitle: 'Voortgang veilig bewaren',
      backupDesc:
        'Je voortgang blijft automatisch bewaard bij updates. Maak hier ook een backup voor een ander apparaat.',
      saveBackup: 'Backup opslaan',
      restoreBackup: 'Backup herstellen',
      backupSaved: 'Backup-bestand gedownload!',
      backupRestored: 'Voortgang hersteld!',
      backupInvalid: 'Ongeldig backup-bestand.',
    },
    toasts: {
      learned: '✨ +15 XP! Woord toegevoegd aan je lijst',
      flashKnown: '🎉 +10 XP! Goed onthouden!',
      flashReview: '👍 +3 XP! We oefenen hem later nog eens',
      spoken: '🎤 +20 XP! Super uitgesproken!',
      quest: (xp: number) => `🏆 Dagopdracht voltooid! +${xp} XP`,
      chat: (xp: number) => `💬 Gesprek voltooid! +${xp} XP`,
      restored: '✅ Voortgang succesvol hersteld!',
    },
  };
}
