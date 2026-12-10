export interface StoryLine {
  tr: string;
  nl: string;
}

export interface StoryQuestion {
  qNl: string;
  qTr: string;
  options: { nl: string; tr: string; isCorrect: boolean }[];
}

export interface MiniStory {
  id: string;
  level: 'A0' | 'A1' | 'A2' | 'B1';
  emoji: string;
  color: string;
  accentText: string;
  titleNl: string;
  titleTr: string;
  lines: StoryLine[];
  questions: StoryQuestion[];
}

export const MINI_STORIES: MiniStory[] = [
  {
    id: 'st-cat-park',
    level: 'A0',
    emoji: '🐱',
    color: '#A8DFB5',
    accentText: '#1F5E34',
    titleNl: 'De kleine kat in het park',
    titleTr: 'Parktaki Küçük Kedi',
    lines: [
      { tr: 'Bugün hava çok güzel ve sıcak.', nl: 'Vandaag is het weer heel mooi en warm.' },
      { tr: 'Güneş parlıyor.', nl: 'De zon schijnt.' },
      { tr: 'Parkta küçük bir kedi var.', nl: 'In het park is een kleine kat.' },
      { tr: 'Bu kedi çok tatlı ve mutlu.', nl: 'Deze kat is heel lief en blij.' },
      { tr: 'Kedi biraz su içiyor ve uyuyor.', nl: 'De kat drinkt een beetje water en slaapt.' },
    ],
    questions: [
      {
        qNl: 'Hoe is het weer in het verhaaltje?',
        qTr: 'Hikayede hava nasıl?',
        options: [
          { nl: 'Mooi en warm', tr: 'Güzel ve sıcak', isCorrect: true },
          { nl: 'Koud met regen', tr: 'Soğuk ve yağmurlu', isCorrect: false },
          { nl: 'Sneeuw en wind', tr: 'Karlı ve rüzgarlı', isCorrect: false },
        ],
      },
      {
        qNl: 'Wat doet de kat aan het einde?',
        qTr: 'Kedi sonunda ne yapıyor?',
        options: [
          { nl: 'Hij drinkt water en slaapt', tr: 'Su içiyor ve uyuyor', isCorrect: true },
          { nl: 'Hij rijdt in een auto', tr: 'Araba sürüyor', isCorrect: false },
          { nl: 'Hij leest een boek', tr: 'Kitap okuyor', isCorrect: false },
        ],
      },
    ],
  },
  {
    id: 'st-istanbul-morning',
    level: 'A1',
    emoji: '🫖',
    color: '#FFD466',
    accentText: '#7A5400',
    titleNl: 'Een ochtend in Istanbul',
    titleTr: 'İstanbul’da Bir Sabah',
    lines: [
      { tr: 'Saat sekiz. Günaydın İstanbul!', nl: 'Het is acht uur. Goedemorgen Istanbul!' },
      { tr: 'Mutfakta sıcak çay ve taze ekmek var.', nl: 'In de keuken is er warme thee en vers brood.' },
      { tr: 'Masada peynir, zeytin ve domates duruyor.', nl: 'Op tafel staan kaas, olijven en tomaat.' },
      { tr: 'Pencereden mavi denizi ve martıları görüyorum.', nl: 'Door het raam zie ik de blauwe zee en de meeuwen.' },
      { tr: 'Kahvaltı çok lezzetli! Bugün harika bir gün olacak.', nl: 'Het ontbijt is heel lekker! Vandaag wordt een geweldige dag.' },
    ],
    questions: [
      {
        qNl: 'Hoe laat is het in het verhaal?',
        qTr: 'Hikayede saat kaç?',
        options: [
          { nl: 'Acht uur', tr: 'Saat sekiz', isCorrect: true },
          { nl: 'Vijf uur', tr: 'Saat beş', isCorrect: false },
          { nl: 'Twaalf uur', tr: 'Saat on iki', isCorrect: false },
        ],
      },
      {
        qNl: 'Wat ziet de verteller door het raam?',
        qTr: 'Anlatıcı pencereden ne görüyor?',
        options: [
          { nl: 'De blauwe zee en meeuwen', tr: 'Mavi denizi ve martıları', isCorrect: true },
          { nl: 'Een grote trein', tr: 'Büyük bir tren', isCorrect: false },
          { nl: 'Een school', tr: 'Bir okul', isCorrect: false },
        ],
      },
    ],
  },
  {
    id: 'st-amsterdam-bike',
    level: 'A1',
    emoji: '🚲',
    color: '#A8D5FF',
    accentText: '#1A4B7A',
    titleNl: 'Fietsen in Amsterdam',
    titleTr: 'Amsterdam’da Bisiklet',
    lines: [
      { tr: 'Cumartesi sabahı bisikletime biniyorum.', nl: 'Op zaterdagochtend stap ik op mijn fiets.' },
      { tr: 'Sokaklar çok canlı ve renkli.', nl: 'De straten zijn heel levendig en kleurrijk.' },
      { tr: 'Köprünün yanında küçük bir fırın var.', nl: 'Naast de brug is een kleine bakkerij.' },
      { tr: 'İki sıcak kahve ve taze elmalı turta alıyorum.', nl: 'Ik koop twee warme koffies en verse appeltaart.' },
      { tr: 'Arkadaşımla parkta oturup sohbet ediyoruz.', nl: 'Met mijn vriend(in) zitten we in het park en kletsen we.' },
    ],
    questions: [
      {
        qNl: 'Waar is de kleine bakkerij?',
        qTr: 'Küçük fırın nerede?',
        options: [
          { nl: 'Naast de brug', tr: 'Köprünün yanında', isCorrect: true },
          { nl: 'Op het vliegveld', tr: 'Havalimanında', isCorrect: false },
          { nl: 'In het ziekenhuis', tr: 'Hastanede', isCorrect: false },
        ],
      },
      {
        qNl: 'Op welke dag gebeurt dit?',
        qTr: 'Bu hangi gün oluyor?',
        options: [
          { nl: 'Zaterdagochtend', tr: 'Cumartesi sabahı', isCorrect: true },
          { nl: 'Maandagavond', tr: 'Pazartesi akşamı', isCorrect: false },
          { nl: 'Woensdagmiddag', tr: 'Çarşamba öğleden sonra', isCorrect: false },
        ],
      },
    ],
  },
  {
    id: 'st-market-day',
    level: 'A2',
    emoji: '🧺',
    color: '#FF9E8A',
    accentText: '#8A2B18',
    titleNl: 'Op de markt',
    titleTr: 'Pazar Günü Alışveriş',
    lines: [
      { tr: 'Pazar günü büyük pazara gidiyoruz.', nl: 'Op zondag gaan we naar de grote markt.' },
      { tr: 'Tezgahlarda kırmızı çilekler, sarı muzlar ve yeşil elmalar var.', nl: 'Op de kramen liggen rode aardbeien, gele bananen en groene appels.' },
      { tr: 'Satıcı gülümsüyor ve "Hoş geldiniz!" diyor.', nl: 'De verkoper glimlacht en zegt "Welkom!".' },
      { tr: 'İki kilo portakal ve biraz beyaz peynir seçiyoruz.', nl: 'We kiezen twee kilo sinaasappels en een beetje witte kaas.' },
      { tr: 'Fiyatlar çok ucuz ve her şey taze!', nl: 'De prijzen zijn heel goedkoop en alles is vers!' },
    ],
    questions: [
      {
        qNl: 'Welk fruit kopen ze op de markt?',
        qTr: 'Pazardan hangi meyveyi alıyorlar?',
        options: [
          { nl: 'Twee kilo sinaasappels', tr: 'İki kilo portakal', isCorrect: true },
          { nl: 'Drie watermeloenen', tr: 'Üç karpuz', isCorrect: false },
          { nl: 'Vijf peren', tr: 'Beş armut', isCorrect: false },
        ],
      },
      {
        qNl: 'Hoe zijn de prijzen op de markt?',
        qTr: 'Pazarda fiyatlar nasıl?',
        options: [
          { nl: 'Heel goedkoop', tr: 'Çok ucuz', isCorrect: true },
          { nl: 'Heel duur', tr: 'Çok pahalı', isCorrect: false },
          { nl: 'Gesloten', tr: 'Kapalı', isCorrect: false },
        ],
      },
    ],
  },
  {
    id: 'st-coffee-baklava',
    level: 'A2',
    emoji: '☕',
    color: '#FFC2DC',
    accentText: '#8A2454',
    titleNl: 'Koffie & Baklava',
    titleTr: 'Kahve ve Baklava',
    lines: [
      { tr: 'Akşamüstü dışarıda hafif yağmur yağıyor.', nl: 'In de namiddag regent het buiten zachtjes.' },
      { tr: 'Sıcak ve rahat bir kafeye giriyoruz.', nl: 'We gaan een warm en gezellig café binnen.' },
      { tr: 'Garson bize menüyü getiriyor.', nl: 'De ober brengt ons de menukaart.' },
      { tr: 'Orta şekerli Türk kahvesi ve fıstıklı baklava sipariş ediyoruz.', nl: 'We bestellen Turkse koffie met een beetje suiker en pistache-baklava.' },
      { tr: 'Müzik çok sakin, kendimizi çok mutlu hissediyoruz.', nl: 'De muziek is heel rustig, we voelen ons heel gelukkig.' },
    ],
    questions: [
      {
        qNl: 'Waarom gaan ze het café binnen?',
        qTr: 'Neden kafeye giriyorlar?',
        options: [
          { nl: 'Het regent buiten en het café is warm', tr: 'Dışarıda yağmur yağıyor ve kafe sıcak', isCorrect: true },
          { nl: 'Ze zoeken hun paspoort', tr: 'Pasaportlarını arıyorlar', isCorrect: false },
          { nl: 'Ze wachten op een vliegtuig', tr: 'Uçak bekliyorlar', isCorrect: false },
        ],
      },
      {
        qNl: 'Wat bestellen ze?',
        qTr: 'Ne sipariş ediyorlar?',
        options: [
          { nl: 'Turkse koffie en baklava', tr: 'Türk kahvesi ve baklava', isCorrect: true },
          { nl: 'Soep en brood', tr: 'Çorba ve ekmek', isCorrect: false },
          { nl: 'Koud water en salade', tr: 'Soğuk su ve salata', isCorrect: false },
        ],
      },
    ],
  },
  {
    id: 'st-weekend-sea',
    level: 'B1',
    emoji: '🌊',
    color: '#D4C4FF',
    accentText: '#49308A',
    titleNl: 'Weekend aan zee',
    titleTr: 'Deniz Kenarında Hafta Sonu',
    lines: [
      { tr: 'Geçen hafta sonu trenle deniz kenarına gittik.', nl: 'Afgelopen weekend zijn we met de trein naar zee gegaan.' },
      { tr: 'Otelimiz plaja çok yakındı, sadece beş dakika yürüyüş mesafesindeydi.', nl: 'Ons hotel was heel dicht bij het strand, slechts vijf minuten lopen.' },
      { tr: 'Öğleden sonra kumda yürüyüp yeni kelimeler pratik yaptık.', nl: '’s Middags wandelden we op het zand en oefenden we nieuwe woorden.' },
      { tr: 'Akşam güzel bir restoranda balık ve salata yedik.', nl: '’s Avonds aten we vis en salade in een mooi restaurant.' },
      { tr: 'Birlikte dil öğrenmek hem eğlenceli hem de çok kolay!', nl: 'Samen een taal leren is zowel leuk als heel makkelijk!' },
    ],
    questions: [
      {
        qNl: 'Hoe zijn ze naar zee gereisd?',
        qTr: 'Deniz kenarına nasıl gittiler?',
        options: [
          { nl: 'Met de trein', tr: 'Trenle', isCorrect: true },
          { nl: 'Met het vliegtuig', tr: 'Uçakla', isCorrect: false },
          { nl: 'Met de bus', tr: 'Otobüsle', isCorrect: false },
        ],
      },
      {
        qNl: 'Wat hebben ze ’s avonds gegeten?',
        qTr: 'Akşam ne yediler?',
        options: [
          { nl: 'Vis en salade', tr: 'Balık ve salata', isCorrect: true },
          { nl: 'Pizza en ijs', tr: 'Pizza ve dondurma', isCorrect: false },
          { nl: 'Brood en kaas', tr: 'Ekmek ve peynir', isCorrect: false },
        ],
      },
    ],
  },
];
