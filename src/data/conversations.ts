export interface ConversationChoice {
  turkish: string;
  dutch: string;
  isCorrect: boolean;
  wrongHint?: string;
}

export interface ConversationStep {
  id: string;
  npcTr: string;
  npcNl: string;
  dutchInstruction: string; // Shown in Gevorderd mode: "Zeg in het Turks: ..."
  hintTr: string;
  acceptedAnswers: string[]; // Valid Turkish responses for typing/speaking
  choices: ConversationChoice[]; // Shown in Beginner mode
}

export interface ConversationScenario {
  id: string;
  title: string;
  turkishTitle: string;
  level: 'A0' | 'A1' | 'A2' | 'B1';
  npcName: string;
  npcRole: string;
  emoji: string;
  color: string;
  softBg: string;
  accentText: string;
  description: string;
  closingNpcTr: string;
  closingNpcNl: string;
  steps: ConversationStep[];
}

import { EXTRA_CONVERSATIONS } from './conversationsExtra';

export const BASE_CONVERSATIONS: ConversationScenario[] = [
  {
    id: 'bakkerij',
    title: 'In de Bakkerij',
    turkishTitle: 'Fırında',
    level: 'A1',
    npcName: 'Ahmet',
    npcRole: 'Bakker',
    emoji: '🥐',
    color: '#FFD466',
    softBg: '#FFF3CC',
    accentText: '#7A5400',
    description: 'Bestel vers brood en simit, vraag de prijs en reken vriendelijk af.',
    closingNpcTr: 'Rica ederim! Afiyet olsun, iyi günler!',
    closingNpcNl: 'Graag gedaan! Eet smakelijk, een fijne dag!',
    steps: [
      {
        id: 'bk-1',
        npcTr: 'Günaydın! Hoş geldiniz. Ne istersiniz?',
        npcNl: 'Goedemorgen! Welkom. Wat mag het zijn?',
        dutchInstruction: 'Begroet de bakker en vraag beleefd om een brood.',
        hintTr: 'Günaydın! Bir ekmek lütfen.',
        acceptedAnswers: [
          'Günaydın, bir ekmek lütfen',
          'Merhaba, bir ekmek lütfen',
          'Bir ekmek lütfen',
          'Bir ekmek istiyorum',
          'Bir ekmek alabilir miyim',
        ],
        choices: [
          {
            turkish: 'Günaydın! Bir ekmek lütfen.',
            dutch: 'Goedemorgen! Mag ik een brood, alsjeblieft?',
            isCorrect: true,
          },
          {
            turkish: 'İyi akşamlar! Ekmek istemiyorum.',
            dutch: 'Goedenavond! Ik wil geen brood.',
            isCorrect: false,
            wrongHint: 'Let op: het is ochtend (Günaydın) en je wilt juist wél een brood bestellen!',
          },
          {
            turkish: 'Günaydın! Ekmek nerede var?',
            dutch: 'Goedemorgen! Waar is er brood?',
            isCorrect: false,
            wrongHint: 'Je staat al bij de bakker — bestel direct met "Bir ekmek lütfen"!',
          },
        ],
      },
      {
        id: 'bk-2',
        npcTr: 'Tabii, taze ekmek var! Başka bir şey ister misiniz?',
        npcNl: 'Natuurlijk, we hebben vers brood! Wilt u verder nog iets?',
        dutchInstruction: 'Zeg: "Ja, twee simit alsjeblieft."',
        hintTr: 'Evet, iki simit lütfen.',
        acceptedAnswers: [
          'Evet, iki simit lütfen',
          'İki simit lütfen',
          'İki simit istiyorum',
          'Evet, iki simit istiyorum',
        ],
        choices: [
          {
            turkish: 'Evet, iki simit lütfen.',
            dutch: 'Ja, twee simit alsjeblieft.',
            isCorrect: true,
          },
          {
            turkish: 'Hayır, iki simit lütfen.',
            dutch: 'Nee, twee simit alsjeblieft.',
            isCorrect: false,
            wrongHint: 'Je zegt "Hayır" (nee) terwijl je toch twee simit bestelt — gebruik "Evet" (ja)!',
          },
          {
            turkish: 'Evet, başka bir şey yok.',
            dutch: 'Ja, er is niets anders.',
            isCorrect: false,
            wrongHint: 'Hij vraagt of jij nog iets extra wilt: bestel met "Evet, iki simit lütfen."!',
          },
        ],
      },
      {
        id: 'bk-3',
        npcTr: 'Buyurun, sıcak simitleriniz hazır!',
        npcNl: 'Alstublieft, uw warme simits zijn klaar!',
        dutchInstruction: 'Vraag in het Turks hoeveel het kost.',
        hintTr: 'Bu ne kadar?',
        acceptedAnswers: ['Bu ne kadar', 'Ne kadar', 'Hepsi ne kadar', 'Borcum ne kadar'],
        choices: [
          {
            turkish: 'Teşekkürler! Bu ne kadar?',
            dutch: 'Dank u wel! Hoeveel kost dit?',
            isCorrect: true,
          },
          {
            turkish: 'Teşekkürler! Bu ne zaman?',
            dutch: 'Dank u wel! Wanneer is dit?',
            isCorrect: false,
            wrongHint: 'Let op het verschil: "ne zaman" = wanneer, "ne kadar" = hoeveel (prijs)!',
          },
          {
            turkish: 'Teşekkürler! Bu nerede?',
            dutch: 'Dank u wel! Waar is dit?',
            isCorrect: false,
            wrongHint: '"nerede" betekent waar — vraag naar de prijs met "Bu ne kadar?"!',
          },
        ],
      },
      {
        id: 'bk-4',
        npcTr: 'Toplam elli lira. Buyurun para üstünüz.',
        npcNl: 'Dat is dan vijftig lira. Alstublieft uw wisselgeld.',
        dutchInstruction: 'Bedank de bakker en wens een fijne dag.',
        hintTr: 'Çok teşekkürler, iyi günler!',
        acceptedAnswers: [
          'Çok teşekkürler, iyi günler',
          'Çok teşekkürler, görüşürüz',
          'Teşekkürler, görüşürüz',
          'Teşekkürler, iyi günler',
          'Teşekkürler',
        ],
        choices: [
          {
            turkish: 'Çok teşekkürler, iyi günler!',
            dutch: 'Heel erg bedankt, een fijne dag!',
            isCorrect: true,
          },
          {
            turkish: 'Rica ederim, hoş geldiniz!',
            dutch: 'Graag gedaan, welkom!',
            isCorrect: false,
            wrongHint: '"Rica ederim" en "Hoş geldiniz" zegt de winkelier — jij bedankt met "Çok teşekkürler!"',
          },
          {
            turkish: 'Özür dilerim, ne kadar?',
            dutch: 'Sorry, hoeveel kost het?',
            isCorrect: false,
            wrongHint: 'Je hebt al betaald en krijgt wisselgeld terug — bedank hem vriendelijk!',
          },
        ],
      },
    ],
  },
  {
    id: 'supermarkt',
    title: 'In de Supermarkt',
    turkishTitle: 'Süpermarkette',
    level: 'A1',
    npcName: 'Elif',
    npcRole: 'Medewerker',
    emoji: '🛒',
    color: '#A8DFB5',
    softBg: '#E3F6E8',
    accentText: '#1F5E34',
    description: 'Vraag waar producten liggen, koop fruit en water, en reken af bij de kassa.',
    closingNpcTr: 'Harika! İyi günler dilerim, yine bekleriz!',
    closingNpcNl: 'Geweldig! Een fijne dag gewenst, graag tot ziens!',
    steps: [
      {
        id: 'sm-1',
        npcTr: 'Merhaba! Size nasıl yardımcı olabilirim?',
        npcNl: 'Hallo! Hoe kan ik u helpen?',
        dutchInstruction: 'Vraag beleefd waar het water is.',
        hintTr: 'Afedersiniz, su nerede?',
        acceptedAnswers: [
          'Afedersiniz, su nerede',
          'Merhaba, su nerede',
          'Su nerede',
          'Su var mı',
        ],
        choices: [
          {
            turkish: 'Afedersiniz, su nerede?',
            dutch: 'Pardon, waar is het water?',
            isCorrect: true,
          },
          {
            turkish: 'Ben Hollandalıyım.',
            dutch: 'Ik ben Nederlands.',
            isCorrect: false,
            wrongHint: 'Je zoekt water in de supermarkt — gebruik "Su nerede?"!',
          },
          {
            turkish: 'Deniz bugün çok sakin.',
            dutch: 'De zee is vandaag heel rustig.',
            isCorrect: false,
            wrongHint: 'Vraag waar het water (su) staat!',
          },
        ],
      },
      {
        id: 'sm-2',
        npcTr: 'Su hemen solda, peynirin yanında. Başka bir şey arıyor musunuz?',
        npcNl: 'Water is meteen links, naast de kaas. Zoekt u nog iets anders?',
        dutchInstruction: 'Zeg: "Ja, ik wil drie appels en kaas."',
        hintTr: 'Evet, üç elma ve peynir istiyorum.',
        acceptedAnswers: [
          'Evet, üç elma ve peynir istiyorum',
          'Üç elma ve peynir lütfen',
          'Elma ve peynir istiyorum',
          'Evet, elma ve peynir',
        ],
        choices: [
          {
            turkish: 'Evet, üç elma ve peynir istiyorum.',
            dutch: 'Ja, ik wil drie appels en kaas.',
            isCorrect: true,
          },
          {
            turkish: 'Hayır, araba çok hızlı.',
            dutch: 'Nee, de auto is heel snel.',
            isCorrect: false,
            wrongHint: 'Je wilt appels (elma) en kaas (peynir) kopen!',
          },
          {
            turkish: 'İyi geceler!',
            dutch: 'Goedenacht!',
            isCorrect: false,
            wrongHint: 'Je bent nog midden in je boodschappen.',
          },
        ],
      },
      {
        id: 'sm-3',
        npcTr: 'Kasa burada. Nakit para mı, kart mı?',
        npcNl: 'De kassa is hier. Contant geld of pinpas?',
        dutchInstruction: 'Zeg: "Met pinpas (kaart) alsjeblieft, dank je wel."',
        hintTr: 'Kart lütfen, teşekkürler.',
        acceptedAnswers: [
          'Kart lütfen, teşekkürler',
          'Kart lütfen',
          'Kart ile',
          'Nakit para lütfen',
          'Kart',
        ],
        choices: [
          {
            turkish: 'Kart lütfen, teşekkürler.',
            dutch: 'Pinpas alsjeblieft, dank je wel.',
            isCorrect: true,
          },
          {
            turkish: 'Kaplumbağa yavaş yürür.',
            dutch: 'De schildpad loopt langzaam.',
            isCorrect: false,
            wrongHint: 'Ze vraagt hoe je wilt betalen: contant (nakit) of kaart (kart)!',
          },
          {
            turkish: 'Evim çok sıcak.',
            dutch: 'Mijn huis is heel warm.',
            isCorrect: false,
            wrongHint: 'Kies "Kart lütfen" om te pinnen!',
          },
        ],
      },
    ],
  },
  {
    id: 'cafe',
    title: 'In een Turks Café',
    turkishTitle: 'Kafede',
    level: 'A2',
    npcName: 'Kerem',
    npcRole: 'Ober',
    emoji: '🫖',
    color: '#FF9E8A',
    softBg: '#FFE7E1',
    accentText: '#8A2B18',
    description: 'Bestel warme çay of Turkse koffie, zeg dat het lekker is en vraag de rekening.',
    closingNpcTr: 'Hemen getiriyorum! Çok teşekkürler, görüşürüz!',
    closingNpcNl: 'Ik breng hem meteen! Heel erg bedankt, tot ziens!',
    steps: [
      {
        id: 'cf-1',
        npcTr: 'Hoş geldiniz! Ne içmek istersiniz?',
        npcNl: 'Welkom! Wat wilt u graag drinken?',
        dutchInstruction: 'Bestel één warme thee en één water alsjeblieft.',
        hintTr: 'Bir sıcak çay ve bir su lütfen.',
        acceptedAnswers: [
          'Bir sıcak çay ve bir su lütfen',
          'Bir çay ve bir su lütfen',
          'Bir çay lütfen',
          'Sıcak çay istiyorum',
        ],
        choices: [
          {
            turkish: 'Bir sıcak çay ve bir su lütfen.',
            dutch: 'Eén warme thee en één water alsjeblieft.',
            isCorrect: true,
          },
          {
            turkish: 'Havalimanı nerede?',
            dutch: 'Waar is het vliegveld?',
            isCorrect: false,
            wrongHint: 'De ober vraagt wat je wilt drinken — bestel çay en su!',
          },
          {
            turkish: 'Ben kitap okuyorum.',
            dutch: 'Ik lees een boek.',
            isCorrect: false,
            wrongHint: 'Gebruik "Bir çay lütfen" om thee te bestellen.',
          },
        ],
      },
      {
        id: 'cf-2',
        npcTr: 'Buyurun çayınız! Nasıl, beğendiniz mi?',
        npcNl: 'Alstublieft uw thee! Hoe is het, vindt u het lekker?',
        dutchInstruction: 'Zeg dat het heel lekker is en bedank hem.',
        hintTr: 'Çok lezzetli, teşekkürler!',
        acceptedAnswers: [
          'Çok lezzetli, teşekkürler',
          'Çok güzel, teşekkürler',
          'Çok lezzetli',
          'Harika, teşekkürler',
        ],
        choices: [
          {
            turkish: 'Çok lezzetli, teşekkürler!',
            dutch: 'Heel lekker, dank je wel!',
            isCorrect: true,
          },
          {
            turkish: 'Hayır, yorgunum.',
            dutch: 'Nee, ik ben moe.',
            isCorrect: false,
            wrongHint: 'Geef een compliment met "Çok lezzetli" (heel lekker)!',
          },
          {
            turkish: 'Üzgünüm, geç kaldım.',
            dutch: 'Het spijt me, ik ben te laat.',
            isCorrect: false,
            wrongHint: 'Hij vraagt of de thee lekker is!',
          },
        ],
      },
      {
        id: 'cf-3',
        npcTr: 'Afiyet olsun! Başka bir arzunuz var mı?',
        npcNl: 'Eet/drink smakelijk! Heeft u nog een andere wens?',
        dutchInstruction: 'Zeg: "Nee bedankt, de rekening alstublieft."',
        hintTr: 'Hayır teşekkürler, hesap lütfen.',
        acceptedAnswers: [
          'Hayır teşekkürler, hesap lütfen',
          'Hesap lütfen',
          'Hesabı alabilir miyim',
        ],
        choices: [
          {
            turkish: 'Hayır teşekkürler, hesap lütfen.',
            dutch: 'Nee bedankt, de rekening alstublieft.',
            isCorrect: true,
          },
          {
            turkish: 'Evet, yarın görüşürüz.',
            dutch: 'Ja, tot morgen.',
            isCorrect: false,
            wrongHint: 'Vraag om de rekening met "Hesap lütfen"!',
          },
          {
            turkish: 'Bunun Türkçesi ne?',
            dutch: 'Wat is dit in het Turks?',
            isCorrect: false,
            wrongHint: 'Je wilt afrekenen — zeg "Hesap lütfen"!',
          },
        ],
      },
    ],
  },
  {
    id: 'kennismaken',
    title: 'Kennismaken',
    turkishTitle: 'Tanışma',
    level: 'A2',
    npcName: 'Zeynep',
    npcRole: 'Nieuwe vriendin',
    emoji: '👋',
    color: '#FFC2DC',
    softBg: '#FFEAF3',
    accentText: '#8A2454',
    description: 'Stel jezelf voor, vertel dat je Nederlands bent en Turks leert.',
    closingNpcTr: 'Harika! Türkçe çok güzel konuşuyorsun. Yarın kahve içelim!',
    closingNpcNl: 'Geweldig! Je spreekt heel mooi Turks. Laten we morgen koffie drinken!',
    steps: [
      {
        id: 'km-1',
        npcTr: 'Merhaba! Benim adım Zeynep. Nasılsın?',
        npcNl: 'Hallo! Mijn naam is Zeynep. Hoe gaat het?',
        dutchInstruction: 'Zeg: "Hallo! Het gaat goed met mij, dank je wel. En met jou?"',
        hintTr: 'Merhaba! İyiyim, teşekkürler. Sen nasılsın?',
        acceptedAnswers: [
          'Merhaba, iyiyim teşekkürler, sen nasılsın',
          'İyiyim teşekkürler, sen nasılsın',
          'Merhaba, iyiyim teşekkürler',
          'İyiyim teşekkürler',
        ],
        choices: [
          {
            turkish: 'Merhaba! İyiyim, teşekkürler. Sen nasılsın?',
            dutch: 'Hallo! Het gaat goed, bedankt. Hoe gaat het met jou?',
            isCorrect: true,
          },
          {
            turkish: 'Hesap lütfen!',
            dutch: 'De rekening alstublieft!',
            isCorrect: false,
            wrongHint: 'Zeynep vraagt hoe het met je gaat! Antwoord met "İyiyim".',
          },
          {
            turkish: 'Sağa dön, sonra düz git.',
            dutch: 'Ga naar rechts, en dan rechtdoor.',
            isCorrect: false,
            wrongHint: 'Beantwoord haar vriendelijke begroeting!',
          },
        ],
      },
      {
        id: 'km-2',
        npcTr: 'Ben de iyiyim! Nerelisin?',
        npcNl: 'Met mij gaat het ook goed! Waar kom je vandaan?',
        dutchInstruction: 'Vertel in het Turks dat je Nederlands bent en Turks leert.',
        hintTr: 'Ben Hollandalıyım ve Türkçe öğreniyorum.',
        acceptedAnswers: [
          'Ben Hollandalıyım ve Türkçe öğreniyorum',
          'Hollandalıyım, Türkçe öğreniyorum',
          'Ben Hollandalıyım',
          'Hollandalıyım',
        ],
        choices: [
          {
            turkish: 'Ben Hollandalıyım ve Türkçe öğreniyorum.',
            dutch: 'Ik ben Nederlands en ik leer Turks.',
            isCorrect: true,
          },
          {
            turkish: 'İki bilet istiyorum.',
            dutch: 'Ik wil twee kaartjes.',
            isCorrect: false,
            wrongHint: 'Ze vraagt waar je vandaan komt — gebruik "Hollandalıyım"!',
          },
          {
            turkish: 'Çorba çok sıcak.',
            dutch: 'De soep is heel warm.',
            isCorrect: false,
            wrongHint: 'Vertel dat je uit Nederland komt (Hollandalıyım)!',
          },
        ],
      },
      {
        id: 'km-3',
        npcTr: 'Ne güzel! Tanıştığımıza çok memnun oldum.',
        npcNl: 'Wat leuk! Heel fijn om je te ontmoeten.',
        dutchInstruction: 'Zeg: "Ook aangenaam!" (Ben de memnun oldum).',
        hintTr: 'Ben de memnun oldum!',
        acceptedAnswers: ['Ben de memnun oldum', 'Memnun oldum', 'Ben de çok memnun oldum'],
        choices: [
          {
            turkish: 'Ben de memnun oldum!',
            dutch: 'Ik ook, aangenaam!',
            isCorrect: true,
          },
          {
            turkish: 'Hayır, peynir yok.',
            dutch: 'Nee, er is geen kaas.',
            isCorrect: false,
            wrongHint: 'Zeg dat je het ook leuk vindt haar te ontmoeten: "Ben de memnun oldum!"',
          },
          {
            turkish: 'Saat beş.',
            dutch: 'Het is vijf uur.',
            isCorrect: false,
            wrongHint: 'Gebruik "Memnun oldum"!',
          },
        ],
      },
    ],
  },
  {
    id: 'weg-vragen',
    title: 'De Weg Vragen',
    turkishTitle: 'Yol Tarifi',
    level: 'B1',
    npcName: 'Emre',
    npcRole: 'Voorbijganger in Istanbul',
    emoji: '🧭',
    color: '#A8D5FF',
    softBg: '#E3F2FF',
    accentText: '#1A4B7A',
    description: 'Vraag de weg naar de metro, vraag iemand langzamer te praten en bedank.',
    closingNpcTr: 'Sorun değil! İyi yolculuklar, kendine iyi bak!',
    closingNpcNl: 'Geen probleem! Goede reis, pas goed op jezelf!',
    steps: [
      {
        id: 'wg-1',
        npcTr: 'Buyurun, nasıl yardımcı olabilirim?',
        npcNl: 'Zegt u het maar, hoe kan ik helpen?',
        dutchInstruction: 'Vraag beleefd waar het metrostation is.',
        hintTr: 'Afedersiniz, metro istasyonu nerede?',
        acceptedAnswers: [
          'Afedersiniz, metro istasyonu nerede',
          'Metro istasyonu nerede',
          'Metro nerede',
        ],
        choices: [
          {
            turkish: 'Afedersiniz, metro istasyonu nerede?',
            dutch: 'Pardon, waar is het metrostation?',
            isCorrect: true,
          },
          {
            turkish: 'Pazardan meyve aldım.',
            dutch: 'Ik heb fruit van de markt gekocht.',
            isCorrect: false,
            wrongHint: 'Je zoekt de metro — vraag "Metro istasyonu nerede?"!',
          },
          {
            turkish: 'Bugün çok mutluyum.',
            dutch: 'Vandaag ben ik heel blij.',
            isCorrect: false,
            wrongHint: 'Gebruik "nerede?" (waar?) om de weg te vragen.',
          },
        ],
      },
      {
        id: 'wg-2',
        npcTr: 'Buradan hemen sağa dönüp caddeden dümdüz devam edince solda göreceksiniz.',
        npcNl: '(Snel gesproken) Hier meteen rechtsaf en rechtdoor de laan af, dan zie je hem links.',
        dutchInstruction: 'Dat ging te snel! Vraag hem of hij iets langzamer wil praten.',
        hintTr: 'Lütfen biraz yavaş konuşur musun?',
        acceptedAnswers: [
          'Lütfen biraz yavaş konuşur musun',
          'Yavaş konuşur musun',
          'Biraz yavaş konuşur musun',
          'Tekrar söyler misin',
          'Anlamadım',
        ],
        choices: [
          {
            turkish: 'Lütfen biraz yavaş konuşur musun?',
            dutch: 'Kun je alsjeblieft wat langzamer praten?',
            isCorrect: true,
          },
          {
            turkish: 'Bir bardak su lütfen.',
            dutch: 'Een glas water alsjeblieft.',
            isCorrect: false,
            wrongHint: 'Hij praatte te snel — vraag "Yavaş konuşur musun?"!',
          },
          {
            turkish: 'Ailemi çok seviyorum.',
            dutch: 'Ik hou heel veel van mijn familie.',
            isCorrect: false,
            wrongHint: 'Vraag hem langzamer te spreken (yavaş konuşur musun?).',
          },
        ],
      },
      {
        id: 'wg-3',
        npcTr: 'Tabii! Sağa dön, sonra düz git. Çok yakın!',
        npcNl: 'Natuurlijk! Ga naar rechts, en dan rechtdoor. Heel dichtbij!',
        dutchInstruction: 'Zeg: "Ik snap het! Heel erg bedankt."',
        hintTr: 'Anladım! Çok teşekkürler.',
        acceptedAnswers: [
          'Anladım, çok teşekkürler',
          'Anladım, teşekkürler',
          'Çok teşekkürler',
          'Teşekkürler',
        ],
        choices: [
          {
            turkish: 'Anladım! Çok teşekkürler.',
            dutch: 'Ik snap het! Heel erg bedankt.',
            isCorrect: true,
          },
          {
            turkish: 'Kedi parkta koşuyor.',
            dutch: 'De kat rent in het park.',
            isCorrect: false,
            wrongHint: 'Laat weten dat je het begrijpt (Anladım) en bedank hem!',
          },
          {
            turkish: 'Bilet ne kadar?',
            dutch: 'Hoeveel kost een kaartje?',
            isCorrect: false,
            wrongHint: 'Bedank Emre voor de duidelijke uitleg!',
          },
        ],
      },
    ],
  },
];

const LEVEL_ORDER: Record<ConversationScenario['level'], number> = {
  A0: 0,
  A1: 1,
  A2: 2,
  B1: 3,
};

export const CONVERSATION_SCENARIOS: ConversationScenario[] = [
  ...EXTRA_CONVERSATIONS,
  ...BASE_CONVERSATIONS,
].sort((a, b) => LEVEL_ORDER[a.level] - LEVEL_ORDER[b.level]);
