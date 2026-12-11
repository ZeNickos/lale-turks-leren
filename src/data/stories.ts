export interface StoryLine {
  tr: string;
  nl: string;
  paragraphBreak?: boolean; // Starts a new book paragraph visually
}

export interface StoryGlossaryEntry {
  surfaceTr: string; // Lowercase word as it appears in Turkish text
  lemmaTr: string; // Root/dictionary form in Turkish
  surfaceNl: string; // Lowercase word as it appears in Dutch text
  lemmaNl: string; // Root/dictionary form in Dutch
  meaningNl: string; // Dutch meaning of the Turkish word
  meaningTr: string; // Turkish meaning of the Dutch word
}

export interface StoryQuestion {
  qNl: string;
  qTr: string;
  // For A2/B1 immersion: ask in target language! (qTr when learning Turkish, qNl when learning Dutch)
  useTargetLang?: boolean;
  options: { nl: string; tr: string; isCorrect: boolean }[];
}

export type StorySceneId =
  | 'park-cat'
  | 'garden-tea'
  | 'neighbor'
  | 'istanbul-morning'
  | 'amsterdam-bike'
  | 'lost-keys'
  | 'market'
  | 'rain-cafe'
  | 'train'
  | 'sea-weekend'
  | 'kitchen-recipe'
  | 'night-ferry';

export interface MiniStory {
  id: string;
  level: 'A0' | 'A1' | 'A2' | 'B1';
  scene: StorySceneId;
  emoji: string;
  color: string;
  accentText: string;
  titleNl: string;
  titleTr: string;
  summaryNl: string;
  summaryTr: string;
  lines: StoryLine[];
  glossary: StoryGlossaryEntry[];
  questions: StoryQuestion[];
}

import { EXTRA_STORIES } from './storiesExtra';

export const BASE_STORIES: MiniStory[] = [
  // ============================================
  // A0 — 3 Korte Verhalen (5–6 zinnen)
  // ============================================
  {
    id: 'st-cat-park',
    level: 'A0',
    scene: 'park-cat',
    emoji: '🐱',
    color: '#A8DFB5',
    accentText: '#1F5E34',
    titleNl: 'De kleine kat in het park',
    titleTr: 'Parktaki Küçük Kedi',
    summaryNl: 'Een rustige zonnige middag en een nieuwsgierige gast op een bankje.',
    summaryTr: 'Güneşli sakin bir öğleden sonra ve banktaki meraklı bir misafir.',
    lines: [
      { tr: 'Bugün hava çok güzel ve sıcak.', nl: 'Vandaag is het weer heel mooi en warm.' },
      { tr: 'Güneş parlıyor ve kuşlar şarkı söylüyor.', nl: 'De zon schijnt en de vogels zingen.' },
      { tr: 'Ben parkta eski bir bankta oturuyorum.', nl: 'Ik zit op een oud bankje in het park.' },
      { tr: 'Birden küçük, turuncu bir kedi yanıma geliyor.', nl: 'Plotseling komt er een kleine, oranje kat naast me zitten.', paragraphBreak: true },
      { tr: 'Ona biraz su veriyorum ve başını okşuyorum.', nl: 'Ik geef hem een beetje water en aai zijn kopje.' },
      { tr: 'Kedi mutlu oluyor ve hemen güneşin altında uyuyor.', nl: 'De kat wordt blij en valt meteen in slaap in de zon.' },
    ],
    glossary: [
      { surfaceTr: 'parlıyor', lemmaTr: 'parlamak', surfaceNl: 'schijnt', lemmaNl: 'schijnen', meaningNl: 'schijnt', meaningTr: 'parlıyor' },
      { surfaceTr: 'bankta', lemmaTr: 'bank', surfaceNl: 'bankje', lemmaNl: 'het bankje', meaningNl: 'op een bankje', meaningTr: 'bankta' },
      { surfaceTr: 'birden', lemmaTr: 'birden', surfaceNl: 'plotseling', lemmaNl: 'plotseling', meaningNl: 'plotseling / ineens', meaningTr: 'birden / aniden' },
      { surfaceTr: 'yanıma', lemmaTr: 'yan', surfaceNl: 'naast', lemmaNl: 'naast', meaningNl: 'naast mij', meaningTr: 'yanında' },
      { surfaceTr: 'okşuyorum', lemmaTr: 'okşamak', surfaceNl: 'aai', lemmaNl: 'aaien', meaningNl: 'ik aai', meaningTr: 'okşuyorum' },
    ],
    questions: [
      {
        qNl: 'Waarom valt de kat meteen naast de verteller in slaap?',
        qTr: 'Kedi neden hemen anlatıcının yanında uyuyor?',
        options: [
          { nl: 'Omdat hij zich veilig, blij en warm voelt in de zon', tr: 'Çünkü güneşte kendini mutlu, rahat ve güvende hissediyor', isCorrect: true },
          { nl: 'Omdat het buiten koud is en regent', tr: 'Çünkü dışarıda hava soğuk ve yağmurlu', isCorrect: false },
          { nl: 'Omdat de verteller heel hard roept', tr: 'Çünkü anlatıcı çok yüksek sesle bağırıyor', isCorrect: false },
        ],
      },
      {
        qNl: 'Wat doet de verteller om de kat op zijn gemak te stellen?',
        qTr: 'Anlatıcı kediyi rahatlatmak için ne yapıyor?',
        options: [
          { nl: 'Hij geeft hem wat water en aait hem zachtjes', tr: 'Ona biraz su veriyor ve başını okşuyor', isCorrect: true },
          { nl: 'Hij rent snel met hem naar huis', tr: 'Onunla hızla eve koşuyor', isCorrect: false },
          { nl: 'Hij zingt een luid liedje voor de vogels', tr: 'Kuşlar için yüksek sesle şarkı söylüyor', isCorrect: false },
        ],
      },
    ],
  },
  {
    id: 'st-garden-tea',
    level: 'A0',
    scene: 'garden-tea',
    emoji: '🫖',
    color: '#FFD466',
    accentText: '#7A5400',
    titleNl: 'Thee in de tuin',
    titleTr: 'Bahçede Çay',
    summaryNl: 'Een kort moment van rust in de middag met warme thee en een goed boek.',
    summaryTr: 'Öğleden sonra sıcak çay ve güzel bir kitapla kısa bir huzur anı.',
    lines: [
      { tr: 'Saat dört ve işim bitti.', nl: 'Het is vier uur en mijn werk is klaar.' },
      { tr: 'Bugün biraz yorgunum ama çok huzurluyum.', nl: 'Vandaag ben ik een beetje moe, maar heel rustig.' },
      { tr: 'Mutfakta sıcak çay hazırlıyorum.', nl: 'In de keuken zet ik warme thee.' },
      { tr: 'Bahçeye çıkıyorum ve yeşil ağacın altına oturuyorum.', nl: 'Ik loop de tuin in en ga onder de groene boom zitten.', paragraphBreak: true },
      { tr: 'Yeni kitabımı açıyorum ve yavaşça okuyorum.', nl: 'Ik sla mijn nieuwe boek open en lees rustig.' },
      { tr: 'Çay çok güzel kokuyor; akşam yavaşça başlıyor.', nl: 'De thee ruikt heerlijk; de avond begint langzaam.' },
    ],
    glossary: [
      { surfaceTr: 'bitti', lemmaTr: 'bitmek', surfaceNl: 'klaar', lemmaNl: 'klaar zijn', meaningNl: 'is afgelopen / klaar', meaningTr: 'bitti / hazır' },
      { surfaceTr: 'huzurluyum', lemmaTr: 'huzurlu', surfaceNl: 'rustig', lemmaNl: 'rustig / vredig', meaningNl: 'ik ben vredig / rustig', meaningTr: 'huzurlu / sakin' },
      { surfaceTr: 'hazırlıyorum', lemmaTr: 'hazırlamak', surfaceNl: 'zet', lemmaNl: 'thee zetten', meaningNl: 'ik maak klaar / zet', meaningTr: 'hazırlıyorum' },
      { surfaceTr: 'ağacın', lemmaTr: 'ağaç', surfaceNl: 'boom', lemmaNl: 'de boom', meaningNl: 'van de boom', meaningTr: 'ağaç' },
      { surfaceTr: 'kokuyor', lemmaTr: 'kokmak', surfaceNl: 'ruikt', lemmaNl: 'ruiken', meaningNl: 'ruikt', meaningTr: 'kokuyor' },
    ],
    questions: [
      {
        qNl: 'Hoe voelt de verteller zich na het werk?',
        qTr: 'Anlatıcı işten sonra kendini nasıl hissediyor?',
        options: [
          { nl: 'Een beetje moe, maar tevreden en rustig', tr: 'Biraz yorgun ama huzurlu ve sakin', isCorrect: true },
          { nl: 'Boos omdat hij nog moet werken', tr: 'Hâlâ çalışması gerektiği için sinirli', isCorrect: false },
          { nl: 'Haastig omdat hij de trein moet halen', tr: 'Trene yetişmesi gerektiği için aceleci', isCorrect: false },
        ],
      },
      {
        qNl: 'Waarom kiest de verteller ervoor om in de tuin te zitten?',
        qTr: 'Anlatıcı neden bahçede oturmayı seçiyor?',
        options: [
          { nl: 'Om ontspannen onder de boom thee te drinken en te lezen', tr: 'Ağacın altında rahatça çay içip kitap okumak için', isCorrect: true },
          { nl: 'Omdat de keuken gesloten is', tr: 'Çünkü mutfak kapalı', isCorrect: false },
          { nl: 'Omdat hij op een grote groep vrienden wacht', tr: 'Çünkü büyük bir arkadaş grubunu bekliyor', isCorrect: false },
        ],
      },
    ],
  },
  {
    id: 'st-new-neighbor',
    level: 'A0',
    scene: 'neighbor',
    emoji: '🏡',
    color: '#FFC2DC',
    accentText: '#8A2454',
    titleNl: 'De nieuwe buur',
    titleTr: 'Yeni Komşu',
    summaryNl: 'Een onverwacht klopje op de deur met een warm welkomstgebaar.',
    summaryTr: 'Kapının beklenmedik bir şekilde çalması ve sıcak bir hoş geldin jesti.',
    lines: [
      { tr: 'Sabah kapı çalıyor.', nl: '’s Ochtends wordt er op de deur geklopt.' },
      { tr: 'Kapıyı açıyorum ve gülümseyen bir komşu görüyorum.', nl: 'Ik doe de deur open en zie een glimlachende buur.' },
      { tr: 'Adı Deniz ve yan dairede yaşıyor.', nl: 'Ze heet Deniz en woont in het appartement naast mij.' },
      { tr: 'Elinde taze sıcak kurabiyeler var.', nl: 'In haar hand heeft ze verse, warme koekjes.', paragraphBreak: true },
      { tr: '"Hoş geldin! Bunları senin için yaptım," diyor.', nl: '"Welkom! Ik heb deze voor jou gebakken," zegt ze.' },
      { tr: 'Çok seviniyorum ve onu yarın kahveye davet ediyorum.', nl: 'Ik ben heel blij en nodig haar morgen uit voor koffie.' },
    ],
    glossary: [
      { surfaceTr: 'çalıyor', lemmaTr: 'çalmak', surfaceNl: 'geklopt', lemmaNl: 'kloppen', meaningNl: 'belt aan / klopt', meaningTr: 'kapı çalmak' },
      { surfaceTr: 'gülümseyen', lemmaTr: 'gülümsemek', surfaceNl: 'glimlachende', lemmaNl: 'glimlachen', meaningNl: 'glimlachend', meaningTr: 'gülümseyen' },
      { surfaceTr: 'dairede', lemmaTr: 'daire', surfaceNl: 'appartement', lemmaNl: 'het appartement', meaningNl: 'in het appartement', meaningTr: 'daire' },
      { surfaceTr: 'seviniyorum', lemmaTr: 'sevinmek', surfaceNl: 'blij', lemmaNl: 'blij zijn', meaningNl: 'ik ben heel blij', meaningTr: 'sevinmek' },
      { surfaceTr: 'davet', lemmaTr: 'davet etmek', surfaceNl: 'nodig', lemmaNl: 'uitnodigen', meaningNl: 'uitnodiging / uitnodigen', meaningTr: 'davet etmek' },
    ],
    questions: [
      {
        qNl: 'Wat laat zien dat de verteller pas net is verhuisd?',
        qTr: 'Anlatıcının yeni taşındığını ne gösteriyor?',
        options: [
          { nl: 'De buur zegt "Welkom!" en brengt zelfgebakken koekjes', tr: 'Komşusu "Hoş geldin!" diyor ve ev yapımı kurabiye getiriyor', isCorrect: true },
          { nl: 'De verteller woont al tien jaar in de straat', tr: 'Anlatıcı on yıldır aynı sokakta yaşıyor', isCorrect: false },
          { nl: 'De deur is kapot', tr: 'Kapı bozuk', isCorrect: false },
        ],
      },
      {
        qNl: 'Wat gaat er morgen waarschijnlijk gebeuren?',
        qTr: 'Yarın muhtemelen ne olacak?',
        options: [
          { nl: 'Ze gaan samen koffie drinken en elkaar beter leren kennen', tr: 'Birlikte kahve içip birbirlerini daha iyi tanıyacaklar', isCorrect: true },
          { nl: 'Deniz verhuist naar een andere stad', tr: 'Deniz başka bir şehre taşınacak', isCorrect: false },
          { nl: 'Ze praten nooit meer met elkaar', tr: 'Bir daha hiç konuşmayacaklar', isCorrect: false },
        ],
      },
    ],
  },

  // ============================================
  // A1 — 3 Verhalen (8 zinnen elk)
  // ============================================
  {
    id: 'st-istanbul-morning',
    level: 'A1',
    scene: 'istanbul-morning',
    emoji: '🌅',
    color: '#FFD466',
    accentText: '#7A5400',
    titleNl: 'Een ochtend in Istanbul',
    titleTr: 'İstanbul’da Bir Sabah',
    summaryNl: 'De geur van warme simit, meeuwen boven de Bosporus en een onverwachte ontmoeting op de hoek.',
    summaryTr: 'Sıcak simit kokusu, Boğaz’da martılar ve köşede beklenmedik bir karşılaşma.',
    lines: [
      { tr: 'Saat sekiz ve güneş Boğaz’ın üstünde yavaşça yükseliyor.', nl: 'Het is acht uur en de zon komt langzaam op boven de Bosporus.' },
      { tr: 'Pencereyi açıyorum; dışarıdan martıların sesi ve deniz kokusu geliyor.', nl: 'Ik open het raam; van buiten komen het geluid van meeuwen en de geur van de zee.' },
      { tr: 'Bugün erken uyandım çünkü köşedeki fırından taze simit almak istiyorum.', nl: 'Vandaag werd ik vroeg wakker, omdat ik verse simit wil halen bij de bakker op de hoek.' },
      { tr: 'Aşağı iniyorum ve dar sokaktan yavaşça yürüyorum.', nl: 'Ik loop naar beneden en wandel rustig door de smalle straat.', paragraphBreak: true },
      { tr: 'Fırının önünde uzun bir sıra var ama kimse acele etmiyor.', nl: 'Voor de bakkerij staat een lange rij, maar niemand heeft haast.' },
      { tr: 'İki sıcak simit alıyorum ve eve dönüp demli bir çay koyuyorum.', nl: 'Ik koop twee warme simits, ga terug naar huis en schenk sterke thee in.' },
      { tr: 'Masada beyaz peynir, siyah zeytin ve taze domates hazır duruyor.', nl: 'Op tafel staan witte kaas, zwarte olijven en verse tomaat al klaar.', paragraphBreak: true },
      { tr: 'Balkonda kahvaltı yaparken bu şehri neden bu kadar sevdiğimi bir kez daha anlıyorum.', nl: 'Terwijl ik op het balkon ontbijt, begrijp ik opnieuw waarom ik zo veel van deze stad hou.' },
    ],
    glossary: [
      { surfaceTr: 'yükseliyor', lemmaTr: 'yükselmek', surfaceNl: 'op', lemmaNl: 'opkomen', meaningNl: 'stijgt op / komt op', meaningTr: 'yükselmek' },
      { surfaceTr: 'martıların', lemmaTr: 'martı', surfaceNl: 'meeuwen', lemmaNl: 'de meeuw', meaningNl: 'van de meeuwen', meaningTr: 'martı' },
      { surfaceTr: 'erken', lemmaTr: 'erken', surfaceNl: 'vroeg', lemmaNl: 'vroeg', meaningNl: 'vroeg', meaningTr: 'erken' },
      { surfaceTr: 'dar', lemmaTr: 'dar', surfaceNl: 'smalle', lemmaNl: 'smal', meaningNl: 'smal', meaningTr: 'dar' },
      { surfaceTr: 'sıra', lemmaTr: 'sıra', surfaceNl: 'rij', lemmaNl: 'de rij', meaningNl: 'rij (wachtrij)', meaningTr: 'sıra' },
      { surfaceTr: 'acele', lemmaTr: 'acele etmek', surfaceNl: 'haast', lemmaNl: 'haast hebben', meaningNl: 'haast', meaningTr: 'acele' },
      { surfaceTr: 'demli', lemmaTr: 'demli', surfaceNl: 'sterke', lemmaNl: 'sterk getrokken', meaningNl: 'sterk getrokken (thee)', meaningTr: 'demli' },
    ],
    questions: [
      {
        qNl: 'Waarom is de verteller vandaag vroeg opgestaan?',
        qTr: 'Anlatıcı bugün neden erken uyanmış?',
        options: [
          { nl: 'Om verse, warme simit te halen bij de bakker op de hoek', tr: 'Köşedeki fırından taze sıcak simit almak için', isCorrect: true },
          { nl: 'Omdat hij een vroege vlucht moest halen', tr: 'Erken bir uçağa yetişmesi gerektiği için', isCorrect: false },
          { nl: 'Omdat de buren te veel lawaai maakten', tr: 'Komşular çok gürültü yaptığı için', isCorrect: false },
        ],
      },
      {
        qNl: 'Welke sfeer hangt er volgens het verhaal in de stad?',
        qTr: 'Hikayeye göre şehirde nasıl bir atmosfer var?',
        options: [
          { nl: 'Ontspannen en warm — zelfs in de rij heeft niemand haast', tr: 'Sakin ve sıcak — sırada bile kimse acele etmiyor', isCorrect: true },
          { nl: 'Gestrest en luidruchtig door het verkeer', tr: 'Trafik yüzünden stresli ve gürültülü', isCorrect: false },
          { nl: 'Verlaten en koud in de winter', tr: 'Kışın ıssız ve soğuk', isCorrect: false },
        ],
      },
    ],
  },
  {
    id: 'st-amsterdam-bike',
    level: 'A1',
    scene: 'amsterdam-bike',
    emoji: '🚲',
    color: '#A8D5FF',
    accentText: '#1A4B7A',
    titleNl: 'Fietsen in Amsterdam',
    titleTr: 'Amsterdam’da Bisiklet',
    summaryNl: 'Een zaterdagochtend langs de grachten, verse appeltaart en bijpraten in het Vondelpark.',
    summaryTr: 'Kanallar boyunca bir cumartesi sabahı, taze elmalı turta ve parkta sohbet.',
    lines: [
      { tr: 'Cumartesi sabahı hava serin ama pırıl pırıl güneşli.', nl: 'Op zaterdagochtend is het fris maar stralend zonnig.' },
      { tr: 'Kalın atkımı takıp bisikletime biniyorum.', nl: 'Ik doe mijn dikke sjaal om en stap op mijn fiets.' },
      { tr: 'Kanalların kenarındaki sokaklar çok canlı ve renkli görünüyor.', nl: 'De straten langs de grachten zien er heel levendig en kleurrijk uit.' },
      { tr: 'Eski taş köprünün hemen yanında küçük, şirin bir fırın var.', nl: 'Vlak naast de oude stenen brug zit een klein, knus bakkertje.', paragraphBreak: true },
      { tr: 'Orada duruyorum ve iki sıcak kahve ile taze elmalı turta alıyorum.', nl: 'Ik stop daar en haal twee warme koffies en verse appeltaart.' },
      { tr: 'Paketi dikkatlice bisikletin önündeki sepete koyuyorum.', nl: 'Ik zet het pakketje voorzichtig in het mandje voorop mijn fiets.' },
      { tr: 'Beş dakika sonra parkta beni bekleyen arkadaşımla buluşuyorum.', nl: 'Vijf minuten later ontmoet ik mijn vriendin die al in het park op me wacht.', paragraphBreak: true },
      { tr: 'Güneşli bir bankta oturup hem kahvemizi içiyoruz hem de bütün hafta hakkında sohbet ediyoruz.', nl: 'Op een zonnig bankje drinken we onze koffie en kletsen we bij over de hele week.' },
    ],
    glossary: [
      { surfaceTr: 'serin', lemmaTr: 'serin', surfaceNl: 'fris', lemmaNl: 'fris', meaningNl: 'fris / koel', meaningTr: 'serin' },
      { surfaceTr: 'atkımı', lemmaTr: 'atkı', surfaceNl: 'sjaal', lemmaNl: 'de sjaal', meaningNl: 'mijn sjaal', meaningTr: 'atkı' },
      { surfaceTr: 'kanalların', lemmaTr: 'kanal', surfaceNl: 'grachten', lemmaNl: 'de gracht', meaningNl: 'van de grachten', meaningTr: 'kanal' },
      { surfaceTr: 'dikkatlice', lemmaTr: 'dikkatli', surfaceNl: 'voorzichtig', lemmaNl: 'voorzichtig', meaningNl: 'voorzichtig', meaningTr: 'dikkatlice' },
      { surfaceTr: 'sepete', lemmaTr: 'sepet', surfaceNl: 'mandje', lemmaNl: 'het mandje', meaningNl: 'in het mandje', meaningTr: 'sepet' },
      { surfaceTr: 'sohbet', lemmaTr: 'sohbet etmek', surfaceNl: 'kletsen', lemmaNl: 'bijkletsen', meaningNl: 'gezellig praten', meaningTr: 'sohbet etmek' },
    ],
    questions: [
      {
        qNl: 'Waarom zet de verteller het pakketje zo voorzichtig in het mandje?',
        qTr: 'Anlatıcı paketi sepete neden dikkatlice koyuyor?',
        options: [
          { nl: 'Omdat er warme koffie en verse appeltaart in zit die niet mag omvallen', tr: 'İçinde dökülmemesi gereken sıcak kahve ve elmalı turta olduğu için', isCorrect: true },
          { nl: 'Omdat het mandje vol met boeken zit', tr: 'Sepet kitaplarla dolu olduğu için', isCorrect: false },
          { nl: 'Omdat de fiets kapot is', tr: 'Bisiklet bozuk olduğu için', isCorrect: false },
        ],
      },
      {
        qNl: 'Hoe weet je dat het geen hartje zomer is?',
        qTr: 'Mevsimin sıcak bir yaz günü olmadığını nereden anlıyorsun?',
        options: [
          { nl: 'Het is fris en de verteller doet een dikke sjaal om', tr: 'Hava serin ve anlatıcı kalın atkısını takıyor', isCorrect: true },
          { nl: 'Alle winkels zijn gesloten door de sneeuw', tr: 'Kar yüzünden tüm dükkanlar kapalı', isCorrect: false },
          { nl: 'Ze zitten binnen bij de kachel', tr: 'İçeride sobanın yanında oturuyorlar', isCorrect: false },
        ],
      },
    ],
  },
  {
    id: 'st-lost-keys',
    level: 'A1',
    scene: 'lost-keys',
    emoji: '🔑',
    color: '#FF9E8A',
    accentText: '#8A2B18',
    titleNl: 'Waar zijn de sleutels?',
    titleTr: 'Anahtarlar Nerede?',
    summaryNl: 'Klaar om naar het werk te gaan, maar één klein ding gooit de hele ochtend in de war.',
    summaryTr: 'İşe çıkmaya hazır, ama küçük bir şey bütün sabahı karıştırıyor.',
    lines: [
      { tr: 'Salı sabahı işe gitmek için tam zamanında hazırlanıyorum.', nl: 'Op dinsdagochtend maak ik me precies op tijd klaar om naar mijn werk te gaan.' },
      { tr: 'Montumu giyiyorum, çantamı alıyorum ve kapıya yöneliyorum.', nl: 'Ik trek mijn jas aan, pak mijn tas en loop naar de deur.' },
      { tr: 'Ama cebime elimi attığımda anahtarlarım orada değil!', nl: 'Maar als ik in mijn zak voel, zitten mijn sleutels er niet!', paragraphBreak: true },
      { tr: 'Önce masanın üstüne, sonra koltuğun yastıklarının altına bakıyorum.', nl: 'Eerst kijk ik op tafel, en daarna onder de kussens van de bank.' },
      { tr: 'Mutfakta da yoklar; saat geç oluyor ve biraz telaşlanıyorum.', nl: 'In de keuken liggen ze ook niet; het wordt laat en ik begin een beetje te stressen.' },
      { tr: 'Derin bir nefes alıp dün akşam eve girdiğim anı düşünüyorum.', nl: 'Ik haal diep adem en denk terug aan het moment dat ik gisteravond thuiskwam.', paragraphBreak: true },
      { tr: 'Sonunda gülerek kapıyı açıyorum: anahtarlar bütün gece dışarıda, kilidin üstünde kalmış!', nl: 'Uiteindelijk doe ik lachend de deur open: de sleutels hebben de hele nacht buiten in het slot gezeten!' },
      { tr: 'Neyse ki güvenli bir apartmanda yaşıyorum ve otobüsü hâlâ yakalayabiliyorum.', nl: 'Gelukkig woon ik in een veilig gebouw en kan ik de bus nog net halen.' },
    ],
    glossary: [
      { surfaceTr: 'montumu', lemmaTr: 'mont', surfaceNl: 'jas', lemmaNl: 'de jas', meaningNl: 'mijn jas', meaningTr: 'mont' },
      { surfaceTr: 'cebime', lemmaTr: 'cep', surfaceNl: 'zak', lemmaNl: 'de jaszak', meaningNl: 'in mijn zak', meaningTr: 'cep' },
      { surfaceTr: 'yastıklarının', lemmaTr: 'yastık', surfaceNl: 'kussens', lemmaNl: 'het kussen', meaningNl: 'van de kussens', meaningTr: 'yastık' },
      { surfaceTr: 'telaşlanıyorum', lemmaTr: 'telaşlanmak', surfaceNl: 'stressen', lemmaNl: 'stressen / in paniek raken', meaningNl: 'ik raak een beetje gestrest', meaningTr: 'telaşlanmak' },
      { surfaceTr: 'kilidin', lemmaTr: 'kilit', surfaceNl: 'slot', lemmaNl: 'het slot', meaningNl: 'van het slot', meaningTr: 'kilit' },
      { surfaceTr: 'yakalayabiliyorum', lemmaTr: 'yakalamak', surfaceNl: 'halen', lemmaNl: 'halen (bus)', meaningNl: 'ik kan nog halen', meaningTr: 'yetişmek / yakalamak' },
    ],
    questions: [
      {
        qNl: 'Hoe vindt de verteller uiteindelijk de sleutels terug?',
        qTr: 'Anlatıcı anahtarları sonunda nasıl buluyor?',
        options: [
          { nl: 'Door even rustig na te denken over hoe hij gisteravond thuiskwam', tr: 'Derin nefes alıp dün akşam eve nasıl girdiğini düşünerek', isCorrect: true },
          { nl: 'Zijn buurman belt aan met de sleutels', tr: 'Komşusu anahtarlarla kapıyı çalıyor', isCorrect: false },
          { nl: 'Hij vindt ze in de koelkast', tr: 'Onları buzdolabında buluyor', isCorrect: false },
        ],
      },
      {
        qNl: 'Waarom moet hij aan het einde toch lachen?',
        qTr: 'Sonunda neden gülüyor?',
        options: [
          { nl: 'Omdat hij het hele huis doorzocht terwijl ze gewoon in de voordeur zaten', tr: 'Tüm evi aradığı halde anahtarlar bütün gece kapının kilidinde kaldığı için', isCorrect: true },
          { nl: 'Omdat het eigenlijk zondag is en hij vrij heeft', tr: 'Aslında pazar günü olduğu ve izinli olduğu için', isCorrect: false },
          { nl: 'Omdat zijn kat ermee aan het spelen was', tr: 'Kedisi anahtarlarla oynadığı için', isCorrect: false },
        ],
      },
    ],
  },
];

const LEVEL_ORDER: Record<MiniStory['level'], number> = {
  A0: 0,
  A1: 1,
  A2: 2,
  B1: 3,
};

export const MINI_STORIES: MiniStory[] = [
  ...BASE_STORIES,
  ...EXTRA_STORIES,
].sort((a, b) => LEVEL_ORDER[a.level] - LEVEL_ORDER[b.level]);
