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
  choices: ConversationChoice[]; // Shown in Beginner mode (can have 1 or 2 valid choices!)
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
  // ============================================
  // A1 — IN DE BAKKERIJ (4 stappen)
  // ============================================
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
    closingNpcNl: 'Graag gedaan! Eet smakelijk, fijne dag nog!',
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
            turkish: 'Günaydın! Ekmek ne zaman geldi?',
            dutch: 'Goedemorgen! Wanneer kwam het brood binnen?',
            isCorrect: false,
            wrongHint: 'Hij vraagt wat je wilt bestellen — zeg direct "Bir ekmek lütfen."',
          },
        ],
      },
      {
        id: 'bk-2',
        npcTr: 'Tabii, taze ekmek var! Başka bir şey ister misiniz?',
        npcNl: 'Natuurlijk, we hebben vers brood! Wil je verder nog iets?',
        dutchInstruction: 'Bestel twee simit (of zeg "Nee bedankt, dat was het").',
        hintTr: 'Evet, iki simit lütfen.',
        acceptedAnswers: [
          'Evet, iki simit lütfen',
          'İki simit lütfen',
          'İki simit istiyorum',
          'Evet, iki simit istiyorum',
          'Hayır, teşekkürler, bu kadar',
        ],
        choices: [
          {
            turkish: 'Evet, iki simit lütfen.',
            dutch: 'Ja, twee simit alsjeblieft.',
            isCorrect: true,
          },
          {
            turkish: 'Hayır teşekkürler, sadece bu kadar.',
            dutch: 'Nee bedankt, dat was het.',
            isCorrect: true,
          },
          {
            turkish: 'Hayır, iki simit lütfen.',
            dutch: 'Nee, twee simit alsjeblieft.',
            isCorrect: false,
            wrongHint: 'Je zegt "Hayır" (nee) terwijl je toch twee simit bestelt — gebruik "Evet" (ja)!',
          },
        ],
      },
      {
        id: 'bk-3',
        npcTr: 'Buyurun, paketiniz hazır!',
        npcNl: 'Alstublieft, je tasje is klaar!',
        dutchInstruction: 'Vraag in het Turks hoeveel het kost.',
        hintTr: 'Teşekkürler! Hepsi ne kadar?',
        acceptedAnswers: ['Teşekkürler, hepsi ne kadar', 'Bu ne kadar', 'Ne kadar', 'Hepsi ne kadar', 'Borcum ne kadar'],
        choices: [
          {
            turkish: 'Teşekkürler! Hepsi ne kadar?',
            dutch: 'Bedankt! Hoeveel is het bij elkaar?',
            isCorrect: true,
          },
          {
            turkish: 'Teşekkürler! Bu ne zaman?',
            dutch: 'Bedankt! Wanneer is dit?',
            isCorrect: false,
            wrongHint: 'Let op het verschil: "ne zaman" = wanneer, "ne kadar" = hoeveel (prijs)!',
          },
          {
            turkish: 'Teşekkürler! Ekmek nerede?',
            dutch: 'Bedankt! Waar is het brood?',
            isCorrect: false,
            wrongHint: 'Je hebt het brood al gekregen — vraag naar de prijs met "Hepsi ne kadar?"',
          },
        ],
      },
      {
        id: 'bk-4',
        npcTr: 'Toplam elli lira. Buyurun para üstünüz.',
        npcNl: 'Dat is dan vijf euro. Alstublieft, je wisselgeld.',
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
            dutch: 'Heel erg bedankt, fijne dag nog!',
            isCorrect: true,
          },
          {
            turkish: 'Rica ederim, hoş geldiniz!',
            dutch: 'Graag gedaan, welkom!',
            isCorrect: false,
            wrongHint: '"Rica ederim" en "Hoş geldiniz" zegt de bakker — jij bedankt met "Çok teşekkürler!"',
          },
          {
            turkish: 'Özür dilerim, ne kadar tuttu?',
            dutch: 'Sorry, hoeveel was het?',
            isCorrect: false,
            wrongHint: 'Je hebt al betaald en krijgt wisselgeld terug — bedank hem vriendelijk!',
          },
        ],
      },
    ],
  },

  // ============================================
  // A1 — IN DE SUPERMARKT (4 stappen)
  // ============================================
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
    description: 'Vraag waar producten liggen, koop fruit en kaas, kies een tasje en reken af.',
    closingNpcTr: 'Harika! İyi günler dilerim, yine bekleriz!',
    closingNpcNl: 'Super! Fijne dag nog en graag tot ziens!',
    steps: [
      {
        id: 'sm-1',
        npcTr: 'Merhaba! Size nasıl yardımcı olabilirim?',
        npcNl: 'Hoi! Waarmee kan ik je helpen?',
        dutchInstruction: 'Vraag beleefd waar het water staat.',
        hintTr: 'Pardon, su nerede?',
        acceptedAnswers: [
          'Pardon, su nerede',
          'Affedersiniz, su nerede',
          'Merhaba, su nerede',
          'Su nerede',
          'Sular nerede',
        ],
        choices: [
          {
            turkish: 'Pardon, su nerede?',
            dutch: 'Sorry, waar staat het water?',
            isCorrect: true,
          },
          {
            turkish: 'Pardon, su ne kadar?',
            dutch: 'Sorry, hoeveel kost het water?',
            isCorrect: false,
            wrongHint: 'Je zoekt waar het water staat ("nerede?"), niet hoeveel het kost ("ne kadar?")!',
          },
          {
            turkish: 'Pardon, su istemiyorum.',
            dutch: 'Sorry, ik wil geen water.',
            isCorrect: false,
            wrongHint: 'Met "istemiyorum" zeg je dat je het NIET wilt — vraag met "su nerede?"',
          },
        ],
      },
      {
        id: 'sm-2',
        npcTr: 'Su hemen solda, peynirin yanında. Başka bir şey arıyor musunuz?',
        npcNl: 'Het water staat meteen links, naast de kaas. Zoek je verder nog iets?',
        dutchInstruction: 'Zeg: "Ja, ik zoek nog verse appels en kaas."',
        hintTr: 'Evet, taze elma ve peynir arıyorum.',
        acceptedAnswers: [
          'Evet, taze elma ve peynir arıyorum',
          'Evet, elma ve peynir istiyorum',
          'Elma ve peynir arıyorum',
          'Evet, üç elma ve peynir lütfen',
        ],
        choices: [
          {
            turkish: 'Evet, taze elma ve peynir arıyorum.',
            dutch: 'Ja, ik zoek nog verse appels en kaas.',
            isCorrect: true,
          },
          {
            turkish: 'Evet, taze elma ve peynir arıyorsun.',
            dutch: 'Ja, jij zoekt verse appels en kaas.',
            isCorrect: false,
            wrongHint: 'Let op de persoon: "-yorum" = ik zoek (arıyorum), "-yorsun" = jij zoekt!',
          },
          {
            turkish: 'Hayır, elma ve peynir aldım bile.',
            dutch: 'Nee, ik heb al appels en kaas gepakt.',
            isCorrect: false,
            wrongHint: 'Je bent er nog naar op zoek — gebruik "arıyorum" (ik zoek)!',
          },
        ],
      },
      {
        id: 'sm-3',
        npcTr: 'Kasa burada. Poşet ister misiniz?',
        npcNl: 'Hier is de kassa. Wil je er een tasje bij?',
        dutchInstruction: 'Zeg of je een tasje wilt (of dat je je eigen tas mee hebt).',
        hintTr: 'Hayır teşekkürler, kendi çantam var.',
        acceptedAnswers: [
          'Hayır teşekkürler, kendi çantam var',
          'Evet, küçük bir poşet lütfen',
          'Evet, bir poşet lütfen',
          'Hayır, teşekkürler',
        ],
        choices: [
          {
            turkish: 'Hayır teşekkürler, kendi çantam var.',
            dutch: 'Nee bedankt, ik heb mijn eigen tas bij me.',
            isCorrect: true,
          },
          {
            turkish: 'Evet, küçük bir poşet lütfen.',
            dutch: 'Ja, graag een klein tasje.',
            isCorrect: true,
          },
          {
            turkish: 'Evet, poşet istemiyorum.',
            dutch: 'Ja, ik wil geen tasje.',
            isCorrect: false,
            wrongHint: '"Evet" (ja) en "istemiyorum" (ik wil niet) spreken elkaar tegen!',
          },
        ],
      },
      {
        id: 'sm-4',
        npcTr: 'Tamam! Nakit mi ödeyeceksiniz, kartla mı?',
        npcNl: 'Prima! Wil je contant betalen of pinnen?',
        dutchInstruction: 'Zeg: "Met pinpas (kaart) alsjeblieft, dank je wel."',
        hintTr: 'Kartla lütfen, teşekkürler.',
        acceptedAnswers: [
          'Kartla lütfen, teşekkürler',
          'Kart lütfen, teşekkürler',
          'Kartla lütfen',
          'Kart lütfen',
          'Nakit lütfen',
        ],
        choices: [
          {
            turkish: 'Kartla lütfen, teşekkürler.',
            dutch: 'Pinnen graag, dank je wel.',
            isCorrect: true,
          },
          {
            turkish: 'Nakit ödeyeceğim, teşekkürler.',
            dutch: 'Ik betaal contant, dank je wel.',
            isCorrect: true,
          },
          {
            turkish: 'Kartım evde kaldı, ne kadar?',
            dutch: 'Mijn pas ligt thuis, hoeveel is het?',
            isCorrect: false,
            wrongHint: 'Kies duidelijk hoe je gaat betalen: "Kartla lütfen" of "Nakit ödeyeceğim"!',
          },
        ],
      },
    ],
  },

  // ============================================
  // A2 — OP HET TERRAS / IN HET CAFÉ (5 stappen met kleine wending)
  // ============================================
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
    description: 'Bestel een drankje, vang een kleine wending op, bestel iets lekkers en vraag de rekening.',
    closingNpcTr: 'Hemen getiriyorum! Çok teşekkürler, yine bekleriz!',
    closingNpcNl: 'Komt eraan! Heel erg bedankt, tot de volgende keer!',
    steps: [
      {
        id: 'cf-1',
        npcTr: 'Hoş geldiniz! Ne içmek istersiniz?',
        npcNl: 'Welkom! Wat zou je graag willen drinken?',
        dutchInstruction: 'Bestel een kopje thee (of koffie) en een glas water.',
        hintTr: 'Bir fincan çay ve bir su alabilir miyim?',
        acceptedAnswers: [
          'Bir fincan çay ve bir su alabilir miyim',
          'Bir çay ve bir su lütfen',
          'Bir kahve ve bir su lütfen',
          'Bir sıcak çay lütfen',
        ],
        choices: [
          {
            turkish: 'Bir fincan çay ve bir su alabilir miyim?',
            dutch: 'Mag ik een kopje thee en een glas water?',
            isCorrect: true,
          },
          {
            turkish: 'Bir filtre kahve ve bir su lütfen.',
            dutch: 'Een kopje koffie en een water graag.',
            isCorrect: true,
          },
          {
            turkish: 'Çay içmedim, sadece su içtim.',
            dutch: 'Ik heb geen thee gedronken, alleen water.',
            isCorrect: false,
            wrongHint: 'Let op de tijd: "içtim" is verleden tijd — je moet nu nog bestellen!',
          },
        ],
      },
      {
        id: 'cf-2',
        npcTr: 'Maalesef taze demlenmiş çay bitti, beş dakika bekler misiniz yoksa kahve mi getireyim?',
        npcNl: 'Helaas is de verse thee net op — wil je vijf minuutjes wachten of zal ik een koffie brengen?',
        dutchInstruction: 'Reageer op de wending: zeg dat vijf minuten wachten prima is (of neem toch koffie).',
        hintTr: 'Sorun değil, beş dakika beklerim.',
        acceptedAnswers: [
          'Sorun değil, beş dakika beklerim',
          'Sorun değil, beklerim',
          'O zaman bir kahve alayım',
          'Kahve olsun lütfen',
        ],
        choices: [
          {
            turkish: 'Sorun değil, beş dakika beklerim.',
            dutch: 'Geen probleem, ik wacht wel vijf minuutjes.',
            isCorrect: true,
          },
          {
            turkish: 'O zaman bir kahve alayım, lütfen.',
            dutch: 'Doe dan maar een kopje koffie, alsjeblieft.',
            isCorrect: true,
          },
          {
            turkish: 'Dün beş dakika bekledim.',
            dutch: 'Gisteren heb ik vijf minuten gewacht.',
            isCorrect: false,
            wrongHint: '"Dün bekledim" is verleden tijd — gebruik "beklerim" (ik wacht wel)!',
          },
        ],
      },
      {
        id: 'cf-3',
        npcTr: 'Harika! Yanında tatlı veya kurabiye ister misiniz?',
        npcNl: 'Top! Wil je er misschien iets lekkers of een stukje taart bij?',
        dutchInstruction: 'Zeg: "Ja graag, een stukje taart" of "Nee bedankt, alleen het drankje".',
        hintTr: 'Evet, bir dilim kek lütfen.',
        acceptedAnswers: [
          'Evet, bir dilim kek lütfen',
          'Evet, tatlı lütfen',
          'Hayır teşekkürler, sadece içecek yeter',
          'Hayır, teşekkürler',
        ],
        choices: [
          {
            turkish: 'Evet, bir dilim kek lütfen.',
            dutch: 'Ja lekker, een stukje taart graag.',
            isCorrect: true,
          },
          {
            turkish: 'Hayır teşekkürler, sadece içecek yeter.',
            dutch: 'Nee bedankt, alleen iets te drinken is genoeg.',
            isCorrect: true,
          },
          {
            turkish: 'Evet, hiçbir şey istemiyorum.',
            dutch: 'Ja, ik wil helemaal niets.',
            isCorrect: false,
            wrongHint: '"Evet" (ja) en "hiçbir şey istemiyorum" (ik wil niets) spreken elkaar tegen!',
          },
        ],
      },
      {
        id: 'cf-4',
        npcTr: 'Buyurun siparişiniz! Nasıl, beğendiniz mi?',
        npcNl: 'Alsjeblieft, je bestelling! En, smaakt het?',
        dutchInstruction: 'Geef een compliment: zeg dat het heel lekker is.',
        hintTr: 'Çok lezzetli, ellerinize sağlık!',
        acceptedAnswers: [
          'Çok lezzetli, ellerinize sağlık',
          'Çok lezzetli, teşekkürler',
          'Çok güzel, teşekkürler',
          'Harika, teşekkürler',
        ],
        choices: [
          {
            turkish: 'Çok lezzetli, teşekkürler!',
            dutch: 'Heerlijk, dank je wel!',
            isCorrect: true,
          },
          {
            turkish: 'Hiç beğenmediniz mi?',
            dutch: 'Vond u het helemaal niet lekker?',
            isCorrect: false,
            wrongHint: 'De ober vraagt of JIJ het lekker vindt — geef zelf een compliment!',
          },
          {
            turkish: 'Çok pahalıydı, teşekkürler.',
            dutch: 'Het was erg duur, bedankt.',
            isCorrect: false,
            wrongHint: 'Hij vraagt naar de smaak ("beğendiniz mi?"), niet naar de prijs!',
          },
        ],
      },
      {
        id: 'cf-5',
        npcTr: 'Afiyet olsun! Başka bir arzunuz var mı?',
        npcNl: 'Geniet ervan! Kan ik nog iets anders voor je halen?',
        dutchInstruction: 'Zeg: "Nee bedankt, mag ik de rekening?"',
        hintTr: 'Hayır teşekkürler, hesabı alabilir miyim?',
        acceptedAnswers: [
          'Hayır teşekkürler, hesabı alabilir miyim',
          'Hayır teşekkürler, hesap lütfen',
          'Hesap lütfen',
          'Hesabı alabilir miyim',
        ],
        choices: [
          {
            turkish: 'Hayır teşekkürler, hesabı alabilir miyim?',
            dutch: 'Nee bedankt, mag ik de rekening?',
            isCorrect: true,
          },
          {
            turkish: 'Evet, hesabı dün ödedim.',
            dutch: 'Ja, ik heb de rekening gisteren betaald.',
            isCorrect: false,
            wrongHint: 'Je wilt nu afrekenen — vraag beleefd met "hesabı alabilir miyim?"',
          },
          {
            turkish: 'Hayır, menüyü getirmeyin.',
            dutch: 'Nee, breng de menukaart maar niet.',
            isCorrect: false,
            wrongHint: 'Je bent klaar en wilt betalen — vraag om "hesap" (de rekening)!',
          },
        ],
      },
    ],
  },

  // ============================================
  // A2 — KENNISMAKEN (5 stappen)
  // ============================================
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
    description: 'Stel jezelf voor, praat over je herkomst, werk of studie en wat je leuk vindt aan de stad.',
    closingNpcTr: 'Harika! Gerçekten çok güzel konuşuyorsun. Yakında yine kahve içelim!',
    closingNpcNl: 'Geweldig! Je spreekt al echt goed. Laten we binnenkort weer koffie drinken!',
    steps: [
      {
        id: 'km-1',
        npcTr: 'Merhaba! Benim adım Zeynep. Nasılsın?',
        npcNl: 'Hoi! Ik ben Zeynep. Hoe gaat het met je?',
        dutchInstruction: 'Zeg dat het goed gaat en vraag hoe het met haar gaat.',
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
            dutch: 'Hoi! Goed hoor, dank je. En met jou?',
            isCorrect: true,
          },
          {
            turkish: 'Merhaba! İyisin, teşekkürler.',
            dutch: 'Hoi! Het gaat goed met jou, bedankt.',
            isCorrect: false,
            wrongHint: 'Let op de uitgang: "-im" = ik (İyiyim), "-sin" = jij (İyisin)!',
          },
          {
            turkish: 'Hoşça kal, sonra görüşürüz!',
            dutch: 'Doei, tot later!',
            isCorrect: false,
            wrongHint: 'Het gesprek begint net — begroet haar terug en antwoord met "İyiyim"!',
          },
        ],
      },
      {
        id: 'km-2',
        npcTr: 'Ben de iyiyim! Nerelisin ve ne zamandır dil öğreniyorsun?',
        npcNl: 'Met mij ook goed! Waar kom je vandaan en hoe lang leer je de taal al?',
        dutchInstruction: 'Vertel waar je vandaan komt en dat je al een paar maanden oefent.',
        hintTr: 'Hollanda’dan geliyorum, birkaç aydır öğreniyorum.',
        acceptedAnswers: [
          'Hollanda’dan geliyorum, birkaç aydır öğreniyorum',
          'Ben Hollandalıyım ve Türkçe öğreniyorum',
          'Hollandalıyım, Türkçe öğreniyorum',
          'Birkaç aydır öğreniyorum',
        ],
        choices: [
          {
            turkish: 'Ben Hollandalıyım, birkaç aydır öğreniyorum.',
            dutch: 'Ik kom uit Nederland en ik leer het nu een paar maanden.',
            isCorrect: true,
          },
          {
            turkish: 'Ben Hollanda’ya gidiyorum, yarın döneceğim.',
            dutch: 'Ik ga naar Nederland en kom morgen terug.',
            isCorrect: false,
            wrongHint: 'Ze vraagt waar je vandaan komt ("Nerelisin?") en hoe lang je al leert!',
          },
          {
            turkish: 'Sen nerelisin, ben bilmiyorum.',
            dutch: 'Waar kom jij vandaan, ik weet het niet.',
            isCorrect: false,
            wrongHint: 'Beantwoord eerst haar vraag over jouw eigen herkomst!',
          },
        ],
      },
      {
        id: 'km-3',
        npcTr: 'Ne güzel! Peki burada çalışıyor musun yoksa öğrenci misin?',
        npcNl: 'Wat leuk! En werk je hier of studeer je?',
        dutchInstruction: 'Vertel of je werkt of studeert.',
        hintTr: 'Burada çalışıyorum.',
        acceptedAnswers: [
          'Burada çalışıyorum',
          'Bir şirkette çalışıyorum',
          'Üniversitede öğrenciyim',
          'Öğrenciyim',
        ],
        choices: [
          {
            turkish: 'Burada bir şirkette çalışıyorum.',
            dutch: 'Ik werk hier bij een bedrijf.',
            isCorrect: true,
          },
          {
            turkish: 'Üniversitede öğrenciyim.',
            dutch: 'Ik studeer aan de universiteit.',
            isCorrect: true,
          },
          {
            turkish: 'Burada hiç çalışmadın mı?',
            dutch: 'Heb jij hier nooit gewerkt?',
            isCorrect: false,
            wrongHint: 'Ze vraagt naar JOUW werk of studie — gebruik de ik-vorm ("çalışıyorum" of "öğrenciyim")!',
          },
        ],
      },
      {
        id: 'km-4',
        npcTr: 'Bu şehri seviyor musun? En çok neresi hoşuna gidiyor?',
        npcNl: 'Vind je deze stad leuk? Wat vind je het mooist?',
        dutchInstruction: 'Zeg dat je de stad leuk vindt, vooral het centrum en de parken.',
        hintTr: 'Evet, çok seviyorum! Özellikle parklar çok güzel.',
        acceptedAnswers: [
          'Evet, çok seviyorum, özellikle parklar çok güzel',
          'Evet, bu şehri çok seviyorum',
          'Evet, merkez çok güzel',
          'Çok seviyorum',
        ],
        choices: [
          {
            turkish: 'Evet, çok seviyorum! Özellikle parklar ve kafeler çok güzel.',
            dutch: 'Ja, ik vind het geweldig! Vooral de parken en cafés zijn heel leuk.',
            isCorrect: true,
          },
          {
            turkish: 'Hayır, bu şehirde hiç yaşamadım.',
            dutch: 'Nee, ik heb nooit in deze stad gewoond.',
            isCorrect: false,
            wrongHint: 'Ze vraagt of je de stad leuk vindt ("seviyor musun?"), niet of je er vroeger woonde!',
          },
          {
            turkish: 'Evet, park nerede bilmiyorum.',
            dutch: 'Ja, ik weet niet waar het park is.',
            isCorrect: false,
            wrongHint: 'Vertel wat je er mooi aan vindt ("Özellikle parklar çok güzel")!',
          },
        ],
      },
      {
        id: 'km-5',
        npcTr: 'Tanıştığımıza gerçekten çok memnun oldum!',
        npcNl: 'Ik vond het echt heel gezellig om je te ontmoeten!',
        dutchInstruction: 'Zeg: "Ik ook, heel aangenaam!"',
        hintTr: 'Ben de çok memnun oldum!',
        acceptedAnswers: ['Ben de çok memnun oldum', 'Ben de memnun oldum', 'Memnun oldum'],
        choices: [
          {
            turkish: 'Ben de çok memnun oldum!',
            dutch: 'Ik ook, heel leuk om je te leren kennen!',
            isCorrect: true,
          },
          {
            turkish: 'Sen de memnun oldun mu?',
            dutch: 'Vond jij het ook leuk?',
            isCorrect: false,
            wrongHint: 'Zij zei al dat ze het leuk vond — antwoord warm met "Ben de çok memnun oldum!"',
          },
          {
            turkish: 'Üzgünüm, seni tanımıyorum.',
            dutch: 'Sorry, ik ken je niet.',
            isCorrect: false,
            wrongHint: 'Jullie hebben net kennisgemaakt! Gebruik "Ben de çok memnun oldum!"',
          },
        ],
      },
    ],
  },

  // ============================================
  // B1 — DE WEG VRAGEN (6 stappen met realistische OV-wending!)
  // ============================================
  {
    id: 'weg-vragen',
    title: 'De Weg Vragen',
    turkishTitle: 'Yol Tarifi',
    level: 'B1',
    npcName: 'Emre',
    npcRole: 'Voorbijganger',
    emoji: '🧭',
    color: '#A8D5FF',
    softBg: '#E3F2FF',
    accentText: '#1A4B7A',
    description: 'Vraag de weg naar het station, vang een OV-storing op, vraag naar de tram en de reistijd.',
    closingNpcTr: 'Rica ederim! İyi yolculuklar, kendine iyi bak!',
    closingNpcNl: 'Graag gedaan! Goede reis en een fijne dag!',
    steps: [
      {
        id: 'wg-1',
        npcTr: 'Buyurun, size nasıl yardımcı olabilirim?',
        npcNl: 'Zegt u het maar, waarmee kan ik u helpen?',
        dutchInstruction: 'Vraag beleefd waar het metrostation is.',
        hintTr: 'Affedersiniz, metro istasyonu nerede?',
        acceptedAnswers: [
          'Affedersiniz, metro istasyonu nerede',
          'Pardon, metro istasyonu nerede',
          'Metro istasyonu nerede',
          'Metro nerede',
        ],
        choices: [
          {
            turkish: 'Affedersiniz, metro istasyonu nerede?',
            dutch: 'Pardon, weet u waar het metrostation is?',
            isCorrect: true,
          },
          {
            turkish: 'Affedersiniz, metro kaçta kapandı?',
            dutch: 'Pardon, hoe laat ging de metro dicht?',
            isCorrect: false,
            wrongHint: 'Je zoekt de locatie van het station ("nerede?"), niet de sluitingstijd!',
          },
          {
            turkish: 'Affedersiniz, metrodan yeni indim.',
            dutch: 'Pardon, ik ben net uit de metro gestapt.',
            isCorrect: false,
            wrongHint: 'Je moet er juist nog heen — vraag "metro istasyonu nerede?"',
          },
        ],
      },
      {
        id: 'wg-2',
        npcTr: 'Buradan hemen sağa dönüp caddeden dümdüz devam edince solda göreceksiniz ama bugün hat kapalı.',
        npcNl: '(Snel gesproken) U gaat hier meteen rechtsaf en rechtdoor, maar die lijn rijdt vandaag trouwens niet.',
        dutchInstruction: 'Dat ging te snel! Vraag beleefd of hij wat langzamer wil praten.',
        hintTr: 'Pardon, biraz daha yavaş konuşabilir misiniz?',
        acceptedAnswers: [
          'Pardon, biraz daha yavaş konuşabilir misiniz',
          'Lütfen biraz yavaş konuşur musunuz',
          'Biraz yavaş konuşur musun',
          'Tekrar söyler misiniz',
        ],
        choices: [
          {
            turkish: 'Pardon, biraz daha yavaş konuşabilir misiniz?',
            dutch: 'Sorry, zou u iets langzamer kunnen praten?',
            isCorrect: true,
          },
          {
            turkish: 'Pardon, biraz daha hızlı yürüyebilir misiniz?',
            dutch: 'Sorry, kunt u iets sneller lopen?',
            isCorrect: false,
            wrongHint: 'Let op het werkwoord: "yürümek" = lopen, "konuşmak" = praten!',
          },
          {
            turkish: 'Teşekkürler, her şeyi hemen anladım.',
            dutch: 'Bedankt, ik heb alles meteen begrepen.',
            isCorrect: false,
            wrongHint: 'Het ging juist te snel — vraag hem beleefd om het langzamer te herhalen!',
          },
        ],
      },
      {
        id: 'wg-3',
        npcTr: 'Tabii! Bugün metroda çalışma var, çalışmıyor. Onun yerine tramvaya binebilirsiniz.',
        npcNl: 'Natuurlijk! Er zijn vandaag werkzaamheden bij de metro, hij rijdt niet. U kunt beter de tram nemen.',
        dutchInstruction: 'Vraag welke tramlijn je moet nemen.',
        hintTr: 'Anladım, hangi tramvaya binmeliyim?',
        acceptedAnswers: [
          'Anladım, hangi tramvaya binmeliyim',
          'Hangi tramvay gidiyor',
          'Hangi tramvaya binmem lazım',
          'Hangi numara',
        ],
        choices: [
          {
            turkish: 'Anladım, merkeze hangi tramvaya binmeliyim?',
            dutch: 'Ik snap het, welke tram moet ik nemen naar het centrum?',
            isCorrect: true,
          },
          {
            turkish: 'Anladım, tramvay dün saat kaçta kalktı?',
            dutch: 'Ik snap het, hoe laat vertrok de tram gisteren?',
            isCorrect: false,
            wrongHint: 'Je wilt weten WELKE tram je nu moet nemen ("hangi tramvaya binmeliyim?")!',
          },
          {
            turkish: 'O zaman yine metroya bineceğim.',
            dutch: 'Dan neem ik toch gewoon de metro.',
            isCorrect: false,
            wrongHint: 'De metro rijdt vandaag niet wegens werkzaamheden — vraag naar de tram!',
          },
        ],
      },
      {
        id: 'wg-4',
        npcTr: 'Beş numaralı tramvaya binin. Durak hemen köşeyi dönünce solda.',
        npcNl: 'Neemt u tram vijf. De halte is meteen om de hoek aan de linkerkant.',
        dutchInstruction: 'Vraag hoe lang het ongeveer duurt met de tram.',
        hintTr: 'Tramvayla yaklaşık kaç dakika sürer?',
        acceptedAnswers: [
          'Tramvayla yaklaşık kaç dakika sürer',
          'Kaç dakika sürer',
          'Ne kadar sürer',
          'Çok uzak mı',
        ],
        choices: [
          {
            turkish: 'Tramvayla yaklaşık kaç dakika sürer?',
            dutch: 'Hoeveel minuten duurt het ongeveer met de tram?',
            isCorrect: true,
          },
          {
            turkish: 'Tramvay bileti nerede satılmıyor?',
            dutch: 'Waar worden geen tramkaartjes verkocht?',
            isCorrect: false,
            wrongHint: 'Vraag naar de reistijd met "kaç dakika sürer?" (hoeveel minuten duurt het?)',
          },
          {
            turkish: 'Durak neden sağda değil?',
            dutch: 'Waarom is de halte niet rechts?',
            isCorrect: false,
            wrongHint: 'Je weet al waar de halte is — vraag nu hoe lang de rit duurt!',
          },
        ],
      },
      {
        id: 'wg-5',
        npcTr: 'Yaklaşık on dakika sürer, dördüncü durakta inin. Kartınız var mı?',
        npcNl: 'Het duurt ongeveer tien minuten, bij de vierde halte stapt u uit. Heeft u een OV-kaart?',
        dutchInstruction: 'Zeg: "Ja, ik heb een kaart" (of "Nee, kan ik met mijn pinpas inchecken?").',
        hintTr: 'Evet, kartım var. / Banka kartıyla ödeyebilir miyim?',
        acceptedAnswers: [
          'Evet, kartım var',
          'Hayır, banka kartıyla ödeyebilir miyim',
          'Kartla ödeyebilir miyim',
          'Evet, var',
        ],
        choices: [
          {
            turkish: 'Evet, ulaşım kartım var.',
            dutch: 'Ja, ik heb een OV-kaart bij me.',
            isCorrect: true,
          },
          {
            turkish: 'Hayır, banka kartıyla ödeyebilir miyim?',
            dutch: 'Nee, kan ik ook met mijn pinpas inchecken?',
            isCorrect: true,
          },
          {
            turkish: 'Evet, dördüncü durakta binmedim.',
            dutch: 'Ja, ik ben niet bij de vierde halte ingestapt.',
            isCorrect: false,
            wrongHint: 'Hij vraagt of je een kaart hebt ("Kartınız var mı?")!',
          },
        ],
      },
      {
        id: 'wg-6',
        npcTr: 'Harika, banka kartı da geçiyor! Hemen köşeden sola dönün, tam karşınızda.',
        npcNl: 'Helemaal goed, pinnen werkt ook! Sla hier op de hoek linksaf, dan ziet u hem recht voor u.',
        dutchInstruction: 'Zeg dat alles duidelijk is en bedank hem hartelijk.',
        hintTr: 'Her şey çok net, yardımınız için çok teşekkürler!',
        acceptedAnswers: [
          'Her şey çok net, çok teşekkürler',
          'Anladım, çok teşekkürler',
          'Yardımınız için çok teşekkürler',
          'Çok teşekkürler',
        ],
        choices: [
          {
            turkish: 'Her şey çok net, yardımınız için çok teşekkürler!',
            dutch: 'Helemaal duidelijk, heel erg bedankt voor uw hulp!',
            isCorrect: true,
          },
          {
            turkish: 'Rica ederim, size ben yardım ettim.',
            dutch: 'Graag gedaan, ik heb u geholpen.',
            isCorrect: false,
            wrongHint: 'HIJ heeft jou geholpen — bedank hem met "yardımınız için çok teşekkürler!"',
          },
          {
            turkish: 'Hiç anlamadım, metro nerede?',
            dutch: 'Ik snap er niets van, waar is de metro?',
            isCorrect: false,
            wrongHint: 'Hij heeft net de tramroute uitgelegd — bedank hem vriendelijk!',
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
