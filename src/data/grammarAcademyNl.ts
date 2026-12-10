import { GrammarModule } from './grammarAcademyTr';

export const DUTCH_GRAMMAR_MODULES: GrammarModule[] = [
  // ============================================
  // AŞAMA 0: TELAFFUZ & HARFLER
  // ============================================
  {
    id: 'nl-g1',
    stage: '0',
    number: 1,
    emoji: '🔤',
    color: '#FFD466',
    softBg: '#FFF3CC',
    accentText: '#7A5400',
    title: 'Hollandaca Alfabe & Özel Sesler',
    subtitle: 'ui, ij, oe, eu, g ve sch seslerini gerçek telaffuzuyla öğren!',
    intro:
      'Hollandaca alfabesi Türkçeye çok benzer ama bazı harf birleşimleri (özellikle ui, ij, oe, eu ve boğazdan gelen g) çok farklı okunur. Bu 9 kartı dinleyip öğrendiğinde Hollandaca kelimeleri çok daha rahat okuyabileceksin!',
    keyTakeaway:
      'En önemlileri: oe = u • eu = ö • ui = öy • ij/ei = ey • j = y • g/ch = boğazdan hırıltılı h • sch = s + g.',
    soundCards: [
      { letter: 'oe', soundHint: 'Türkçedeki "u" gibi okunur', exampleTarget: 'Boek', exampleNative: 'Kitap (buk)' },
      { letter: 'eu', soundHint: 'Türkçedeki "ö" gibi okunur', exampleTarget: 'Deur', exampleNative: 'Kapı (dör)' },
      { letter: 'ui', soundHint: '"öy" benzeri yuvarlak bir ses', exampleTarget: 'Huis', exampleNative: 'Ev (höys)' },
      { letter: 'ij / ei', soundHint: 'İkisi de "ey" gibi okunur', exampleTarget: 'Trein', exampleNative: 'Tren (treyn)' },
      { letter: 'uu / u', soundHint: 'Uzun "üü" (uu) veya kısa "ü" (u)', exampleTarget: 'Muur', exampleNative: 'Duvar (müür)' },
      { letter: 'ie', soundHint: 'Net "i" sesi (Türkçedeki i)', exampleTarget: 'Fiets', exampleNative: 'Bisiklet (fits)' },
      { letter: 'g / ch', soundHint: 'Boğazdan gelen yumuşak hırıltılı "h"', exampleTarget: 'Goed', exampleNative: 'İyi (hut)' },
      { letter: 'sch', soundHint: '"s" + boğazdan "h/g" birleşimi', exampleTarget: 'School', exampleNative: 'Okul (shool)' },
      { letter: 'j / w', soundHint: 'j = "y" gibi • w = hafif "v" gibi', exampleTarget: 'Ja / Water', exampleNative: 'Evet (ya) / Su (va-tır)' },
    ],
    examples: [
      { target: 'Mijn huis is heel mooi.', native: 'Benim evim çok güzel.', breakdown: 'Mijn (meyn) • huis (höys) • mooi (mooy).' },
      { target: 'Goedemorgen! Hoe gaat het?', native: 'Günaydın! Nasılsın?', breakdown: 'Goe-de-mor-gen • Hoe (hu) • gaat (haat).' },
    ],
    drills: [
      {
        prompt: 'Hollandacadaki "oe" harf birleşimi (örneğin "Boek" = kitap) nasıl okunur?',
        audioText: 'Boek',
        options: ['Türkçedeki "u" gibi (buk)', '"ö" gibi', '"o-e" diye ayrı ayrı'],
        correctIndex: 0,
        explanation: '"oe" Hollandacada her zaman "u" sesini verir: Boek = buk, Goed = hut!',
      },
      {
        prompt: '"Huis" (ev) kelimesindeki "ui" sesi nasıl telaffuz edilir?',
        audioText: 'Huis',
        options: ['"öy" benzeri (höys)', '"u-i" gibi', '"ay" gibi'],
        correctIndex: 0,
        explanation: '"ui" Hollandacanın en karakteristik sesidir — "öy" gibi okunur: Huis, Buiten!',
      },
      {
        prompt: '"Fiets" (bisiklet) kelimesindeki "ie" nasıl okunur?',
        audioText: 'Fiets',
        options: ['Net bir "i" gibi (fits)', '"ay" gibi', '"e" gibi'],
        correctIndex: 0,
        explanation: '"ie" her zaman Türkçedeki net "i" sesini verir: Fiets = fits, Niet = nit!',
      },
    ],
  },
  {
    id: 'nl-g2',
    stage: '0',
    number: 2,
    emoji: '📏',
    color: '#A8DFB5',
    softBg: '#E3F6E8',
    accentText: '#1F5E34',
    title: 'Uzun & Kısa Ünlüler (Yazım Kuralı)',
    subtitle: 'Neden "maan → manen" ama "man → mannen" olur?',
    intro:
      'Hollandacada seslerin uzun veya kısa olması kelimenin anlamını tamamen değiştirir! Örneğin "man" (adam) kısadır, "maan" (ay) uzundur. Çoğul yaparken bu uzunluğu korumak için harika bir kural vardır:',
    keyTakeaway:
      'Kısa ünlüyü kısa tutmak için ünsüzü ÇİFT yaz (man → mannen). Uzun ünlü açık hecedeyse tek harf yeter (maan → ma-nen)!',
    tableHeaders: ['Tekil', 'Çoğul', 'Neden?'],
    tableRows: [
      { left: 'Man (kısa a)', right: 'Mannen', example: 'Twee mannen', translation: 'Kısa a kalsın diye çift "n"' },
      { left: 'Maan (uzun aa)', right: 'Manen', example: 'De manen', translation: 'Açık hece (ma-nen) zaten uzun!' },
      { left: 'Kat (kısa a)', right: 'Katten', example: 'Drie katten', translation: 'Kısa a kalsın diye çift "t"' },
      { left: 'Boom (uzun oo)', right: 'Bomen', example: 'Grote bomen', translation: 'Açık hece (bo-men) → tek "o"!' },
    ],
    examples: [
      { target: 'Ik zie een man en de maan.', native: 'Bir adam ve ayı görüyorum.', breakdown: 'man (kısa) vs. maan (uzun aa).' },
      { target: 'In het park staan grote bomen.', native: 'Parkta büyük ağaçlar var.', breakdown: 'boom → bomen (tek o ile uzun okunur!).' },
    ],
    drills: [
      {
        prompt: '"Boom" (ağaç — uzun oo) kelimesinin doğru çoğulu hangisidir?',
        audioText: 'Bomen',
        options: ['Bomen', 'Boomen', 'Bommen'],
        correctIndex: 0,
        explanation: 'Açık hecede (bo-men) tek "o" zaten uzun okunur! "Bommen" ise "bombalar" demektir!',
      },
      {
        prompt: '"Kat" (kedi — kısa a) kelimesinin doğru çoğulu hangisidir?',
        audioText: 'Katten',
        options: ['Katten', 'Katen', 'Kaaten'],
        correctIndex: 0,
        explanation: 'Kısa "a" sesini korumak için "t" harfi çift yazılır: Katten!',
      },
    ],
  },

  // ============================================
  // AŞAMA A1: TEMEL YAPI
  // ============================================
  {
    id: 'nl-g3',
    stage: 'A1',
    number: 3,
    emoji: '🏷️',
    color: '#A8D5FF',
    softBg: '#E3F2FF',
    accentText: '#1A4B7A',
    title: 'De ve Het Artikelleri & Küçültme (-je)',
    subtitle: 'Hollandacanın en çok sorulan konusu — pratik kurallarla kolaylaşır!',
    intro:
      'Hollandacada her ismin önünde "de" veya "het" artikeli bulunur (Türkçede artikeller yoktur). Kelimelerin yaklaşık %75’i "de", %25’i "het" alır. Ama tahmin etmeni çok kolaylaştıran altın kurallar var!',
    keyTakeaway:
      'Çoğul olan HER ŞEY = "de" • İnsanlar ve meslekler = "de" • Küçültmeler (-je/-tje) = HER ZAMAN "het" • Diller ve sporlar = "het"!',
    tableHeaders: ['Kategori', 'Artikel', 'Örnekler'],
    tableRows: [
      { left: 'Tüm çoğullar', right: 'HER ZAMAN de', example: 'de huizen, de boeken', translation: 'evler, kitaplar' },
      { left: 'İnsanlar & meslekler', right: 'de', example: 'de man, de vrouw, de dokter', translation: 'adam, kadın, doktor' },
      { left: 'Küçültmeler (-je/-tje)', right: 'HER ZAMAN het', example: 'het huisje, het koffietje', translation: 'evcik, kahvecik' },
      { left: 'Diller & sporlar', right: 'het', example: 'het Nederlands, het voetbal', translation: 'Hollandaca, futbol' },
      { left: 'Belirsiz ("bir")', right: 'een', example: 'een huis, een kat', translation: 'bir ev, bir kedi' },
    ],
    examples: [
      { target: 'Het huis is groot, maar de huizen zijn mooi.', native: 'Ev büyük, ama evler güzel.', breakdown: 'Tekil: het huis → Çoğulda her zaman: de huizen!' },
      { target: 'Mag ik een koffietje?', native: 'Bir kahvecik alabilir miyim?', breakdown: 'koffie (de) → koffietje (her zaman het!).' },
    ],
    drills: [
      {
        prompt: '"Huizen" (evler — çoğul) kelimesinin artikeli nedir?',
        audioText: 'de huizen',
        options: ['de huizen', 'het huizen', 'een huizen'],
        correctIndex: 0,
        explanation: 'Tekili "het huis" olsa bile, tüm çoğullar HER ZAMAN "de" alır: de huizen!',
      },
      {
        prompt: '"Katje" (kedicik — -je ile bitiyor) kelimesinin artikeli nedir?',
        audioText: 'het katje',
        options: ['het katje', 'de katje', 'die katje'],
        correctIndex: 0,
        explanation: '-je / -tje ile biten tüm küçültme kelimeleri istisnasız "het" alır!',
      },
    ],
  },
  {
    id: 'nl-g4',
    stage: 'A1',
    number: 4,
    emoji: '🧱',
    color: '#FFC2DC',
    softBg: '#FFEAF3',
    accentText: '#8A2454',
    title: 'V2 Kuralı: Hollandaca Cümle Yapısı',
    subtitle: 'Türkçede fiil en sondadır, Hollandacada HER ZAMAN 2. sıradadır!',
    intro:
      'Bu kuralı kavradığında Hollandaca cümle kurmak bir bulmaca gibi kolaylaşır: Düz bir Hollandaca cümlede çekimli fiil (eylem) HER ZAMAN 2. pozisyonda durur. Cümleye zamanla ("Vandaag") başlarsan, özne ("ik") hemen fiilin arkasına kayar!',
    keyTakeaway:
      'Normal: [Ik] [leer] [vandaag] [Nederlands]. • Zaman başa gelirse: [Vandaag] [leer] [ik] [Nederlands] — Fiil yine 2. sırada!',
    tableHeaders: ['Pozisyon 1', 'Pozisyon 2 (FİİL!)', 'Devamı'],
    tableRows: [
      { left: 'Ik', right: 'drink', example: 'elke ochtend koffie.', translation: 'Her sabah kahve içiyorum.' },
      { left: 'Elke ochtend', right: 'drink', example: 'ik koffie.', translation: 'Her sabah kahve içiyorum (devrik!).' },
      { left: 'Morgen', right: 'gaan', example: 'wij naar Amsterdam.', translation: 'Yarın Amsterdam’a gidiyoruz.' },
      { left: 'In het park', right: 'loopt', example: 'een kleine hond.', translation: 'Parkta küçük bir köpek yürüyor.' },
    ],
    examples: [
      { target: 'Vandaag leer ik tien nieuwe woorden.', native: 'Bugün on yeni kelime öğreniyorum.', breakdown: '1. Vandaag • 2. leer (FİİL) • 3. ik • 4. tien nieuwe woorden.' },
      { target: 'In Turkije drinken mensen veel thee.', native: 'Türkiye’de insanlar çok çay içer.', breakdown: '1. In Turkije • 2. drinken (FİİL) • 3. mensen.' },
    ],
    drills: [
      {
        prompt: '"Vandaag" (Bugün) ile başlayan doğru Hollandaca cümle hangisi?',
        audioText: 'Vandaag werk ik thuis.',
        options: ['Vandaag werk ik thuis.', 'Vandaag ik werk thuis.', 'Vandaag thuis werk ik.'],
        correctIndex: 0,
        explanation: 'V2 kuralı! 1. sırada "Vandaag" varsa, 2. sırada mutlaka fiil ("werk") gelmelidir: Vandaag werk ik thuis.',
      },
      {
        prompt: '"Morgen" (Yarın) ile başlayan doğru cümle hangisi?',
        audioText: 'Morgen ga ik fietsen.',
        options: ['Morgen ga ik fietsen.', 'Morgen ik ga fietsen.', 'Ik morgen ga fietsen.'],
        correctIndex: 0,
        explanation: 'Çekimli fiil "ga" her zaman 2. pozisyonda: Morgen ga ik fietsen!',
      },
    ],
  },
  {
    id: 'nl-g5',
    stage: 'A1',
    number: 5,
    emoji: '⚡',
    color: '#FF9E8A',
    softBg: '#FFE7E1',
    accentText: '#8A2B18',
    title: 'Şimdiki Zaman & Hebben / Zijn',
    subtitle: 'Stam + t kuralı ve Hollandacanın en önemli 2 fiili',
    intro:
      'Hollandacada şimdiki zaman çok düzenli ve sadedir: fiilin sonundaki "-en" ekini atınca "stam" (kök) kalır. "Ik" için sadece kökü kullanırsın; "jij / hij / zij" için köke bir "-t" eklersin!',
    keyTakeaway:
      'Werken → Ik werk • Jij werkt • Hij/Zij werkt • Wij/Jullie/Zij werken. (Hebben = sahip olmak, Zijn = olmak — düzensizdir, ezberle!)',
    tableHeaders: ['Kişi', 'Werken (çalışmak)', 'Hebben / Zijn'],
    tableRows: [
      { left: 'Ik (Ben)', right: 'werk (kök)', example: 'ik heb / ik ben', translation: 'sahibim / ben ...im' },
      { left: 'Jij / Je (Sen)', right: 'werkt (kök + t)', example: 'jij hebt / jij bent', translation: 'sahipsin / sen ...sin' },
      { left: 'Hij / Zij / Het', right: 'werkt (kök + t)', example: 'hij heeft / hij is', translation: 'sahip / o ...dir' },
      { left: 'Wij / Jullie / Zij', right: 'werken (mastar)', example: 'wij hebben / wij zijn', translation: 'sahibiz / biz ...iz' },
    ],
    examples: [
      { target: 'Ik ben blij en ik heb veel energie.', native: 'Mutluyum ve çok enerjim var.', breakdown: 'ik ben (ben ...im) • ik heb (benim var).' },
      { target: 'Hij spreekt heel goed Nederlands.', native: 'O çok iyi Hollandaca konuşuyor.', breakdown: 'spreken → stam spreek + t = spreekt.' },
    ],
    drills: [
      {
        prompt: '"Leren" (öğrenmek) fiili "Hij" (O) ile nasıl çekimlenir?',
        audioText: 'Hij leert Nederlands.',
        options: ['Hij leert', 'Hij leer', 'Hij leren'],
        correctIndex: 0,
        explanation: 'Kök "leer" + t = "leert": Hij leert Nederlands!',
      },
      {
        prompt: '"O’nun bir kedisi var" (hebben) cümlesi nasıl söylenir?',
        audioText: 'Zij heeft een kat.',
        options: ['Zij heeft een kat.', 'Zij hebt een kat.', 'Zij heb een kat.'],
        correctIndex: 0,
        explanation: '"Hebben" fiili hij/zij ile "heeft" olur: Zij heeft een kat!',
      },
    ],
  },

  // ============================================
  // AŞAMA A2: OLUMSUZLUK, SORU & ZAMANLAR
  // ============================================
  {
    id: 'nl-g6',
    stage: 'A1',
    number: 6,
    emoji: '🚫',
    color: '#D4C4FF',
    softBg: '#F0EAFF',
    accentText: '#49308A',
    title: 'Niet ve Geen Farkı (Olumsuzluk)',
    subtitle: 'Ne zaman "geen", ne zaman "niet" kullanılır?',
    intro:
      'Hollandacada "değil / yok" demek için iki kelime vardır: "geen" ve "niet". Kural aslında çok nettir: "geen" sadece belirsiz isimlerin (önünde "een" olan veya sayılamayan isimlerin) önünde kullanılır. Diğer her şeyde "niet" kullanılır!',
    keyTakeaway:
      'Bir ismin önünde "een" varsa → "een" yerine "geen" koy (een auto → geen auto). Sıfat, fiil veya "de/het/mijn" varsa → "niet" kullan!',
    tableHeaders: ['Durum', 'Kullanım', 'Örnek'],
    tableRows: [
      { left: 'een + isim', right: 'geen', example: 'Ik heb geen auto.', translation: 'Arabam yok.' },
      { left: 'Sayılamayan isim', right: 'geen', example: 'Ik drink geen koffie.', translation: 'Kahve içmiyorum.' },
      { left: 'Sıfat (güzel, soğuk)', right: 'niet', example: 'Het is niet koud.', translation: 'Hava soğuk değil.' },
      { left: 'Fiil (eylem)', right: 'niet', example: 'Ik begrijp het niet.', translation: 'Bunu anlamıyorum.' },
      { left: 'Belirli isim (de/het/mijn)', right: 'niet', example: 'Dat is mijn tas niet.', translation: 'O benim çantam değil.' },
    ],
    examples: [
      { target: 'Ik heb geen tijd vandaag.', native: 'Bugün hiç vaktim yok.', breakdown: 'tijd (sayılamayan isim) → geen tijd!' },
      { target: 'Nederlands is niet moeilijk!', native: 'Hollandaca zor değil!', breakdown: 'moeilijk (sıfat) → niet moeilijk!' },
    ],
    drills: [
      {
        prompt: '"Ben çay içmiyorum" cümlesinde hangisi doğrudur?',
        audioText: 'Ik drink geen thee.',
        options: ['Ik drink geen thee.', 'Ik drink niet thee.', 'Ik geen drink thee.'],
        correctIndex: 0,
        explanation: '"Thee" belirsiz/sayılamayan bir isimdir → bu yüzden "geen thee" kullanılır!',
      },
      {
        prompt: '"Hava bugün sıcak değil" (warm = sıcak) nasıl söylenir?',
        audioText: 'Het is vandaag niet warm.',
        options: ['Het is vandaag niet warm.', 'Het is vandaag geen warm.', 'Het geen is warm.'],
        correctIndex: 0,
        explanation: '"Warm" bir sıfattır → sıfatları olumsuz yapmak için her zaman "niet" kullanılır!',
      },
    ],
  },
  {
    id: 'nl-g7',
    stage: 'A1',
    number: 7,
    emoji: '❓',
    color: '#FFD466',
    softBg: '#FFF3CC',
    accentText: '#7A5400',
    title: 'Soru Cümleleri (Inversie) & Soru Kelimeleri',
    subtitle: 'Sadece Fiil ile Özneyi yer değiştir — ve "jij" kuralına dikkat et!',
    intro:
      'Hollandacada soru sormak için Türkçedeki "mi/mı" gibi bir ek yoktur. Bunun yerine Fiili 1. sıraya, Özneyi 2. sıraya alırsın! Çok önemli bir detay: "jij/je" fiilden sonra gelirse fiilin sonundaki "-t" düşer!',
    keyTakeaway:
      'Jij spreekt (Konuşuyorsun) → Spreek jij? (Konuşuyor musun? — "t" düştü!). Soru kelimeleri: Wie (Kim), Wat (Ne), Waar (Nerede), Wanneer (Ne zaman), Waarom (Neden), Hoe (Nasıl).',
    tableHeaders: ['Düz Cümle', 'Soru Cümlesi', 'Anlamı'],
    tableRows: [
      { left: 'Jij werkt vandaag.', right: 'Werk jij vandaag?', example: 't düşer!', translation: 'Bugün çalışıyor musun?' },
      { left: 'Hij woont in Utrecht.', right: 'Woont hij in Utrecht?', example: 'hij ile t kalır!', translation: 'O Utrecht’te mi yaşıyor?' },
      { left: 'Wat / Waar / Wie', right: 'Soru kelimesi + FİİL', example: 'Waar woon jij?', translation: 'Nerede yaşıyorsun?' },
      { left: 'Hoeveel / Hoe laat', right: 'Ne kadar / Saat kaç', example: 'Hoeveel kost dit?', translation: 'Bu ne kadar?' },
    ],
    examples: [
      { target: 'Spreek jij een beetje Nederlands?', native: 'Biraz Hollandaca konuşuyor musun?', breakdown: 'Spreek (t düştü!) + jij + een beetje Nederlands?' },
      { target: 'Waarom leer jij Nederlands?', native: 'Neden Hollandaca öğreniyorsun?', breakdown: 'Waarom + leer (FİİL) + jij?' },
    ],
    drills: [
      {
        prompt: '"Jij woont in Nederland" cümlesini nasıl soruya çevirirsin?',
        audioText: 'Woon jij in Nederland?',
        options: ['Woon jij in Nederland?', 'Woont jij in Nederland?', 'Jij woon in Nederland?'],
        correctIndex: 0,
        explanation: '"Jij" fiilden hemen sonra geldiği için "-t" harfi düşer: Woon jij...?',
      },
      {
        prompt: '"Bu ne kadar?" sorusu Hollandacada nasıl sorulur?',
        audioText: 'Hoeveel kost dit?',
        options: ['Hoeveel kost dit?', 'Waar kost dit?', 'Wie kost dit?'],
        correctIndex: 0,
        explanation: 'Hoeveel = ne kadar! Hoeveel kost dit?',
      },
    ],
  },
  {
    id: 'nl-g8',
    stage: 'A2',
    number: 8,
    emoji: '⏮️',
    color: '#A8DFB5',
    softBg: '#E3F6E8',
    accentText: '#1F5E34',
    title: 'Geçmiş Zaman (Perfectum) & Gelecek (Gaan)',
    subtitle: 'Günlük Hollandacada dün ve yarın hakkında konuşmak',
    intro:
      'Hollandalılar dün yaptıkları şeyleri anlatırken %90 oranında "Perfectum" kullanır: 2. sırada "hebben" (veya gitmek/gelmek gibi hareket fiillerinde "zijn"), cümlenin en sonunda ise "ge-" ile başlayan geçmiş zaman ortacı (gewerkt, geleerd)!',
    keyTakeaway:
      'Geçmiş: Ik heb [ne] ge-kök-t/d (Ik heb koffie gedronken). Gelecek: Ik ga [ne] [mastar fiil] (Morgen ga ik koken).',
    tableHeaders: ['Zaman', 'Formül', 'Örnek'],
    tableRows: [
      { left: 'Geçmiş (hebben)', right: 'heb/heeft + ... + ge-...-t/d', example: 'Ik heb hard gewerkt.', translation: 'Çok çalıştım.' },
      { left: 'Geçmiş (zijn — hareket)', right: 'ben/is + ... + gegaan/gekomen', example: 'Ik ben naar huis gegaan.', translation: 'Eve gittim.' },
      { left: 'Gelecek (gaan)', right: 'ga/gaat + ... + mastar fiil', example: 'Wij gaan naar Turkije reizen.', translation: 'Türkiye’ye seyahat edeceğiz.' },
    ],
    examples: [
      { target: 'Gisteren heb ik een nieuw boek gelezen.', native: 'Dün yeni bir kitap okudum.', breakdown: 'heb (2. sıra) ... gelezen (en sonda!).' },
      { target: 'Morgen ga ik Nederlands oefenen.', native: 'Yarın Hollandaca pratik yapacağım.', breakdown: 'ga (2. sıra) ... oefenen (en sonda!).' },
    ],
    drills: [
      {
        prompt: '"Dün çok çalıştım" (werken → gewerkt) cümlesi hangisidir?',
        audioText: 'Gisteren heb ik hard gewerkt.',
        options: ['Gisteren heb ik hard gewerkt.', 'Gisteren ik heb gewerkt hard.', 'Gisteren ben ik gewerkt.'],
        correctIndex: 0,
        explanation: '2. sırada "heb" yardımcı fiili, en sonda ise "gewerkt" yer alır!',
      },
      {
        prompt: '"Yarın yemek yapacağım" (koken = yemek yapmak) nasıl söylenir?',
        audioText: 'Morgen ga ik koken.',
        options: ['Morgen ga ik koken.', 'Morgen ik koken ga.', 'Morgen heb ik koken.'],
        correctIndex: 0,
        explanation: 'Gelecek planları için "gaan" 2. sıraya, asıl fiil "koken" en sona konur!',
      },
    ],
  },

  // ============================================
  // AŞAMA B1-B2: UZMANLIK & AKICILIK
  // ============================================
  {
    id: 'nl-g9',
    stage: 'A2',
    number: 9,
    emoji: '🎯',
    color: '#A8D5FF',
    softBg: '#E3F2FF',
    accentText: '#1A4B7A',
    title: 'Modal Fiiller & Ayrılabilen Fiiller (Opbellen)',
    subtitle: 'Willen, kunnen, moeten, mogen ve Hollandacaya özgü ayrılan fiiller',
    intro:
      'Modal fiillerle ("ik wil", "ik kan", "ik moet", "mag ik") asıl eylem her zaman cümlenin en sonuna mastar halde gider. Ayrılabilen fiillerde ise (örneğin "opbellen" = aramak, "meegaan" = birlikte gitmek) önek cümlenin sonuna ayrılır!',
    keyTakeaway:
      'Modal: Ik wil Nederlands [leren]. • Ayrılabilen fiil (opbellen): Ik [bel] je morgen [op]!',
    tableHeaders: ['Tür', 'Örnek Fiil', 'Cümle içinde'],
    tableRows: [
      { left: 'Willen (istemek)', right: 'ik wil / jij wilt', example: 'Ik wil thee drinken.', translation: 'Çay içmek istiyorum.' },
      { left: 'Kunnen (yapabilmek)', right: 'ik kan / jij kunt', example: 'Kun je mij helpen?', translation: 'Bana yardım edebilir misin?' },
      { left: 'Moeten (zorunda olmak)', right: 'ik moet / wij moeten', example: 'Ik moet nu gaan.', translation: 'Şimdi gitmeliyim.' },
      { left: 'Ayrılabilen: opbellen', right: 'bel ... op', example: 'Ik bel je later op.', translation: 'Seni sonra ararım.' },
      { left: 'Ayrılabilen: opstaan', right: 'sta ... op', example: 'Ik sta om zeven uur op.', translation: 'Saat yedide kalkıyorum.' },
    ],
    examples: [
      { target: 'Mag ik een kopje koffie bestellen?', native: 'Bir fincan kahve sipariş edebilir miyim?', breakdown: 'Mag (2. sıra) ... bestellen (en sonda!).' },
      { target: 'Ga je morgen met ons mee?', native: 'Yarın bizimle geliyor musun?', breakdown: 'meegaan → Ga ... mee!' },
    ],
    drills: [
      {
        prompt: '"opstaan" (kalkmak) fiili ile "Saat sekizde kalkıyorum" nasıl söylenir?',
        audioText: 'Ik sta om acht uur op.',
        options: ['Ik sta om acht uur op.', 'Ik opsta om acht uur.', 'Ik op om acht uur sta.'],
        correctIndex: 0,
        explanation: '"opstaan" ayrılabilen bir fiildir: "sta" 2. sırada kalır, "op" en sona gider!',
      },
      {
        prompt: '"Bana yardım edebilir misin?" kibar sorusu hangisidir?',
        audioText: 'Kun je mij helpen?',
        options: ['Kun je mij helpen?', 'Kun je helpen mij?', 'Mij kun je helpen?'],
        correctIndex: 0,
        explanation: 'Modal fiil "kun" başta, asıl fiil "helpen" cümlenin en sonunda: Kun je mij helpen?',
      },
    ],
  },
  {
    id: 'nl-g10',
    stage: 'B1-B2',
    number: 10,
    emoji: '🔗',
    color: '#FF9E8A',
    softBg: '#FFE7E1',
    accentText: '#8A2B18',
    title: 'Yan Cümleler (Omdat, Dat, Als, Terwijl, Hoewel)',
    subtitle: 'İronik ama harika: Yan cümlede Hollandaca fiili tıpkı Türkçedeki gibi EN SONA gider!',
    intro:
      'İşte Hollandacada akıcı ve uzun cümleler kurmanın en büyük sırrı: "omdat" (çünkü), "dat" (-dığını/ki), "als" (eğer), "terwijl" (-iken) veya "hoewel" (-e rağmen) gibi bir yan cümle bağlacı kullandığında, o yan cümlenin FİİLİ tıpkı Türkçedeki gibi EN SONA (SOV!) gider!',
    keyTakeaway:
      'Omdat / Dat / Als / Terwijl / Hoewel → FİİL EN SONDA! (…omdat ik Nederlands LEER). Yan cümle başa gelirse, ana cümle hemen FİİLLE başlar: Als ik tijd heb, KOM ik!',
    tableHeaders: ['Bağlaç', 'Anlamı', 'Fiil en sonda!'],
    tableRows: [
      { left: 'omdat', right: 'çünkü / -dığı için', example: '…omdat het mooi weer is.', translation: '…çünkü hava güzel.' },
      { left: 'dat', right: '-dığını (sanıyorum ki)', example: 'Ik denk dat hij morgen komt.', translation: 'Yarın geleceğini düşünüyorum.' },
      { left: 'als', right: 'eğer / -dığında', example: 'Als ik tijd heb, kom ik.', translation: 'Vaktim olursa gelirim.' },
      { left: 'terwijl', right: '-iken (aynı anda)', example: 'Ik studeer terwijl ik muziek luister.', translation: 'Müzik dinlerken ders çalışıyorum.' },
      { left: 'hoewel', right: '-e rağmen', example: 'Hoewel het regent, gaan wij fietsen.', translation: 'Yağmur yağmasına rağmen bisiklete biniyoruz.' },
    ],
    examples: [
      { target: 'Ik leer Nederlands omdat ik hier woon.', native: 'Hollandaca öğreniyorum çünkü burada yaşıyorum.', breakdown: 'omdat + ik + hier + woon (FİİL EN SONDA!).' },
      { target: 'Hoewel Nederlands soms moeilijk is, vind ik het heel leuk.', native: 'Hollandaca bazen zor olmasına rağmen çok hoşuma gidiyor.', breakdown: 'Yan cümle başta → ana cümle hemen fiille ("vind ik") başlar!' },
      { target: 'Zij kookt terwijl hij de tafel dekt.', native: 'O (erkek) masayı kurarken, o (kadın) yemek pişiriyor.', breakdown: 'terwijl + hij + de tafel + dekt (en sonda!).' },
    ],
    drills: [
      {
        prompt: '"...çünkü hava bugün sıcak" (omdat) yan cümlesi nasıl biter?',
        audioText: 'omdat het vandaag warm is',
        options: ['…omdat het vandaag warm is.', '…omdat het is vandaag warm.', '…omdat is het vandaag warm.'],
        correctIndex: 0,
        explanation: '"omdat" bağlacından sonra fiil ("is") her zaman yan cümlenin en sonuna gider!',
      },
      {
        prompt: '"Yağmur yağmasına rağmen dışarı çıkıyorum" cümlesinde "hoewel" nasıl kullanılır?',
        audioText: 'Hoewel het regent, ga ik naar buiten.',
        options: ['Hoewel het regent, ga ik naar buiten.', 'Hoewel regent het, ik ga naar buiten.', 'Hoewel het regent, ik ga naar buiten.'],
        correctIndex: 0,
        explanation: 'Yan cümle başta olduğunda (Hoewel het regent), ana cümle hemen FİİL ile başlar: ga ik!',
      },
      {
        kind: 'order',
        prompt: 'Yan cümleyi kur (fiil en sonda!): "Müzik dinlerken çalışıyorum."',
        audioText: 'Ik werk terwijl ik muziek luister.',
        tokens: ['Ik', 'werk', 'terwijl', 'ik', 'muziek', 'luister'],
        explanation: '"terwijl" bağlacından sonra fiil ("luister") en sona gider!',
      },
    ],
  },
];
