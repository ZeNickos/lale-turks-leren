import { CategoryId, VocabItem } from '../types';

export type CompactVocabTuple = [
  turkish: string,
  dutch: string,
  phonetic: string,
  emoji: string,
  exampleTr?: string,
  exampleNl?: string
];

const SPECIFIC_EXAMPLES: Record<string, { exampleTr: string; exampleNl: string }> = {
  'sık sık': { exampleTr: 'Arkadaşlarımla sık sık kahve içerim.', exampleNl: 'Ik drink vaak koffie met mijn vrienden.' },
  'bazen': { exampleTr: 'Bazen akşamları parkta yürürüm.', exampleNl: 'Soms wandel ik ’s avonds in het park.' },
  'her zaman': { exampleTr: 'Her zaman vaktinde gelmeye çalışırım.', exampleNl: 'Ik probeer altijd op tijd te komen.' },
  'asla': { exampleTr: 'Bunu asla unutmayacağım.', exampleNl: 'Dit zal ik nooit vergeten.' },
  'hemen': { exampleTr: 'Hemen geliyorum, iki dakika bekle!', exampleNl: 'Ik kom meteen, wacht twee minuten!' },
  'belki': { exampleTr: 'Belki yarın birlikte sinemaya gideriz.', exampleNl: 'Misschien gaan we morgen samen naar de bioscoop.' },
  'zaten': { exampleTr: 'Ben bunu zaten biliyordum.', exampleNl: 'Ik wist dit al / toch al.' },
  'hâlâ': { exampleTr: 'Dışarıda hâlâ yağmur yağıyor.', exampleNl: 'Het regent buiten nog steeds.' },
  'sadece': { exampleTr: 'Sadece bir fincan çay istiyorum.', exampleNl: 'Ik wil alleen een kopje thee.' },
  'bile': { exampleTr: 'O bile bu sorunun cevabını bilmiyor.', exampleNl: 'Zelfs hij weet het antwoord op deze vraag niet.' },
  'yani': { exampleTr: 'Yani yarın saat onda buluşuyoruz, değil mi?', exampleNl: 'Dus we spreken morgen om tien uur af, toch?' },
  'çünkü': { exampleTr: 'Evde kaldım çünkü hava çok soğuktu.', exampleNl: 'Ik bleef thuis omdat het heel koud was.' },
  'ama': { exampleTr: 'Gelmek isterdim ama bugün çok işim var.', exampleNl: 'Ik zou graag willen komen, maar ik heb het vandaag erg druk.' },
  'fakat': { exampleTr: 'Plan güzel fakat biraz pahalı.', exampleNl: 'Het plan is mooi, maar een beetje duur.' },
  'eğer': { exampleTr: 'Eğer vaktin varsa, bize uğra.', exampleNl: 'Als je tijd hebt, kom dan even bij ons langs.' },
  'şimdi': { exampleTr: 'Şimdi ne yapmak istiyorsun?', exampleNl: 'Wat wil je nu doen?' },
  'sonra': { exampleTr: 'Yemekten sonra biraz yürüyüş yapalım.', exampleNl: 'Laten we na het eten een stukje wandelen.' },
  'önce': { exampleTr: 'Çıkmadan önce anahtarını almayı unutma.', exampleNl: 'Vergeet niet je sleutel te pakken voordat je vertrekt.' },
  'bugün': { exampleTr: 'Bugün hava gerçekten harika.', exampleNl: 'Vandaag is het weer echt geweldig.' },
  'yarın': { exampleTr: 'Yarın sabah erken kalkmam gerekiyor.', exampleNl: 'Morgenochtend moet ik vroeg opstaan.' },
  'dün': { exampleTr: 'Dün çok güzel bir film izledik.', exampleNl: 'Gisteren hebben we een heel mooie film gekeken.' },
  'burada': { exampleTr: 'Burada oturmak çok keyifli.', exampleNl: 'Het is heel fijn om hier te zitten.' },
  'orada': { exampleTr: 'Orada küçük ama güzel bir kafe var.', exampleNl: 'Daar is een klein maar leuk café.' },
  'neden': { exampleTr: 'Neden bu kadar geç kaldın?', exampleNl: 'Waarom ben je zo laat?' },
  'nasıl': { exampleTr: 'İstasyona nasıl gidebilirim?', exampleNl: 'Hoe kan ik naar het station gaan?' },
  'nerede': { exampleTr: 'En yakın eczane nerede?', exampleNl: 'Waar is de dichtstbijzijnde apotheek?' },
  'ne zaman': { exampleTr: 'Tren ne zaman kalkıyor?', exampleNl: 'Wanneer vertrekt de trein?' },
  'biraz': { exampleTr: 'Biraz Türkçe konuşabiliyorum.', exampleNl: 'Ik kan een beetje Turks spreken.' },
  'çok': { exampleTr: 'Bu yemek çok lezzetli olmuş!', exampleNl: 'Dit eten is heel lekker geworden!' },
  'az': { exampleTr: 'Bugün vaktim biraz az.', exampleNl: 'Vandaag heb ik weinig tijd.' },
  'daha': { exampleTr: 'Biraz daha yavaş konuşabilir misiniz?', exampleNl: 'Kunt u iets langzamer praten?' },
  'hiç': { exampleTr: 'Hiç sorun değil, merak etme.', exampleNl: 'Helemaal geen probleem, maak je geen zorgen.' },
  'tabii': { exampleTr: 'Tabii, sana memnuniyetle yardım ederim.', exampleNl: 'Natuurlijk, ik help je graag.' },
  'maalesef': { exampleTr: 'Maalesef bu beden kalmadı.', exampleNl: 'Helaas is deze maat op.' },
  'acaba': { exampleTr: 'Acaba yarın hava nasıl olacak?', exampleNl: 'Ik vraag me af hoe het weer morgen wordt.' },
  'galiba': { exampleTr: 'Galiba şemsiyemi evde unuttum.', exampleNl: 'Ik denk dat ik mijn paraplu thuis ben vergeten.' },
  'keşke': { exampleTr: 'Keşke biraz daha vaktimiz olsaydı.', exampleNl: 'Was er maar wat meer tijd geweest.' },
  'ayrıca': { exampleTr: 'Ayrıca şehir merkezi çok yakın.', exampleNl: 'Bovendien is het stadscentrum heel dichtbij.' },
  'hatta': { exampleTr: 'Türkçe anlıyor, hatta biraz konuşuyor.', exampleNl: 'Hij begrijpt Turks, hij spreekt het zelfs een beetje.' },
  'gibi': { exampleTr: 'Senin gibi ben de kahveyi çok seviyorum.', exampleNl: 'Net als jij hou ik heel veel van koffie.' },
  'için': { exampleTr: 'Senin için küçük bir hediye aldım.', exampleNl: 'Ik heb een klein cadeautje voor je gekocht.' },
  'kadar': { exampleTr: 'Akşama kadar çalışmam lazım.', exampleNl: 'Ik moet tot de avond werken.' },
  'veya': { exampleTr: 'Çay veya kahve içer misin?', exampleNl: 'Drink je thee of koffie?' },
  'hepsi': { exampleTr: 'Hepsi toplam ne kadar tutuyor?', exampleNl: 'Hoeveel kost alles bij elkaar?' },
};

function hashWord(seed: string): number {
  let h = 0;
  for (let i = 0; i < seed.length; i++) {
    h = (h * 31 + seed.charCodeAt(i)) >>> 0;
  }
  return h;
}

function makeDefaultExample(
  categoryId: CategoryId,
  tr: string,
  nl: string
): { exampleTr: string; exampleNl: string } {
  const cleanTr = tr.split('/')[0].trim();
  const lowerTr = cleanTr.toLocaleLowerCase('tr-TR');
  const cleanNl = nl.split('/')[0].trim().toLowerCase();

  if (SPECIFIC_EXAMPLES[lowerTr]) {
    return SPECIFIC_EXAMPLES[lowerTr];
  }

  // If the entry itself is already a multi-word phrase/sentence, show it directly in a short realistic frame
  const wordCount = cleanTr.split(/\s+/).length;
  const h = hashWord(`${lowerTr}|${cleanNl}`);

  if (wordCount >= 3) {
    return {
      exampleTr: `${cleanTr}`,
      exampleNl: `${nl}`,
    };
  }

  const pick = <T,>(arr: T[]): T => arr[h % arr.length];

  switch (categoryId) {
    case 'werkwoorden':
    case 'werkwoorden-plus':
      return pick([
        { exampleTr: `Bugün biraz ${lowerTr} istiyorum.`, exampleNl: `Vandaag wil ik een beetje ${cleanNl}.` },
        { exampleTr: `Yarın birlikte ${lowerTr} ister misin?`, exampleNl: `Wil je morgen samen ${cleanNl}?` },
        { exampleTr: `Her gün ${lowerTr} çok faydalı.`, exampleNl: `Elke dag ${cleanNl} is heel nuttig.` },
        { exampleTr: `Şimdi ${lowerTr} için güzel bir zaman.`, exampleNl: `Nu is een goed moment om te ${cleanNl}.` },
      ]);
    case 'gevoelens':
      return pick([
        { exampleTr: `Bugün kendimi oldukça ${lowerTr} hissediyorum.`, exampleNl: `Vandaag voel ik me behoorlijk ${cleanNl}.` },
        { exampleTr: `Bu durum gerçekten çok ${lowerTr}.`, exampleNl: `Deze situatie is echt heel ${cleanNl}.` },
        { exampleTr: `Neden bu kadar ${lowerTr} görünüyorsun?`, exampleNl: `Waarom zie je er zo ${cleanNl} uit?` },
        { exampleTr: `Her şey çok ${lowerTr} gidiyor.`, exampleNl: `Alles gaat heel ${cleanNl}.` },
      ]);
    case 'kleuren-vormen':
      return pick([
        { exampleTr: `Bu ${lowerTr} rengi çok beğendim!`, exampleNl: `Ik vind deze ${cleanNl} kleur erg mooi!` },
        { exampleTr: `Bunun ${lowerTr} olanı var mı?`, exampleNl: `Heb je hier ook een ${cleanNl} versie van?` },
        { exampleTr: `En sevdiğim ton ${lowerTr}.`, exampleNl: `Mijn favoriete tint is ${cleanNl}.` },
      ]);
    case 'eten-drinken':
      return pick([
        { exampleTr: `Biraz ${lowerTr} alabilir miyim, lütfen?`, exampleNl: `Mag ik een beetje ${cleanNl}, alsjeblieft?` },
        { exampleTr: `Bu ${lowerTr} gerçekten çok taze ve lezzetli!`, exampleNl: `Deze/dit ${cleanNl} is echt heel vers en lekker!` },
        { exampleTr: `Kahvaltıda genellikle ${lowerTr} yerim.`, exampleNl: `Bij het ontbijt neem ik meestal ${cleanNl}.` },
        { exampleTr: `Akşam için biraz ${lowerTr} almamız lazım.`, exampleNl: `Voor vanavond moeten we wat ${cleanNl} halen.` },
      ]);
    case 'kleding':
      return pick([
        { exampleTr: `Bu ${lowerTr} sana çok yakışmış!`, exampleNl: `Deze/dit ${cleanNl} staat je heel goed!` },
        { exampleTr: `Bu ${lowerTr} için orta beden var mı?`, exampleNl: `Heeft u deze/dit ${cleanNl} ook in maat M?` },
        { exampleTr: `Yeni bir ${lowerTr} almak istiyorum.`, exampleNl: `Ik wil graag een nieuwe ${cleanNl} kopen.` },
      ]);
    case 'reizen':
      return pick([
        { exampleTr: `Afedersiniz, ${lowerTr} ne tarafta?`, exampleNl: `Pardon, welke kant op is ${cleanNl}?` },
        { exampleTr: `Buradan ${lowerTr} yürüyerek on dakika sürer.`, exampleNl: `Vanaf hier is het tien minuten lopen naar ${cleanNl}.` },
        { exampleTr: `Yarın sabah ${lowerTr} için yola çıkıyoruz.`, exampleNl: `Morgenochtend vertrekken we richting ${cleanNl}.` },
      ]);
    case 'dieren':
      return pick([
        { exampleTr: `Parkta çok tatlı bir ${lowerTr} gördük.`, exampleNl: `In het park zagen we een heel schattige ${cleanNl}.` },
        { exampleTr: `Çocuklar ${lowerTr} görmeyi çok seviyor.`, exampleNl: `Kinderen vinden het geweldig om een ${cleanNl} te zien.` },
        { exampleTr: `Doğada ${lowerTr} sessizce dolaşıyor.`, exampleNl: `In de natuur loopt de ${cleanNl} rustig rond.` },
      ]);
    case 'familie':
      return pick([
        { exampleTr: `Hafta sonu ${lowerTr} ile buluşacağız.`, exampleNl: `In het weekend spreken we af met ${cleanNl}.` },
        { exampleTr: `Benim ${lowerTr} çok sıcakkanlı biridir.`, exampleNl: `Mijn ${cleanNl} is een heel hartelijk persoon.` },
        { exampleTr: `Dün akşam ${lowerTr} bizi aradı.`, exampleNl: `Gisteravond belde ${cleanNl} ons op.` },
      ]);
    case 'dagelijks':
      return pick([
        { exampleTr: `Evde her gün ${lowerTr} kullanıyorum.`, exampleNl: `Thuis gebruik ik elke dag ${cleanNl}.` },
        { exampleTr: `Masada bir ${lowerTr} duruyor.`, exampleNl: `Op tafel ligt/staat een ${cleanNl}.` },
        { exampleTr: `Lütfen bana ${lowerTr} uzatır mısın?`, exampleNl: `Zou je mij ${cleanNl} even kunnen aangeven?` },
      ]);
    case 'gesprekken':
      return {
        exampleTr: `${cleanTr}`,
        exampleNl: `${nl}`,
      };
    case 'meest-gebruikt':
    case 'cijfers-tijd':
    case 'grammatica':
      return pick([
        { exampleTr: `Günlük sohbette "${cleanTr}" ifadesini sık duyarsın.`, exampleNl: `In een dagelijks gesprek hoor je "${cleanTr}" (${cleanNl}) vaak.` },
        { exampleTr: `Kısa bir cümlede "${lowerTr}" demeyi dene!`, exampleNl: `Probeer "${lowerTr}" (${cleanNl}) eens in een korte zin te gebruiken!` },
        { exampleTr: `Arkadaşınla konuşurken "${lowerTr}" çok işine yarar.`, exampleNl: `Als je met vrienden praat, komt "${lowerTr}" (${cleanNl}) goed van pas.` },
        { exampleTr: `Bu ifade önemli: "${cleanTr}" → ${cleanNl}.`, exampleNl: `Belangrijk om te onthouden: "${cleanTr}" betekent "${cleanNl}".` },
        { exampleTr: `Bir diyalogda "${lowerTr}" doğal bir akış sağlar.`, exampleNl: `In een dialoog geeft "${lowerTr}" (${cleanNl}) een natuurlijke klank.` },
      ]);
    case 'lichaam':
      return pick([
        { exampleTr: `Sağlığımız için "${lowerTr}" çok önemli.`, exampleNl: `Voor onze gezondheid is "${cleanNl}" heel belangrijk.` },
        { exampleTr: `Doktora "${lowerTr}" hakkında bilgi verdim.`, exampleNl: `Ik heb de dokter verteld over "${cleanNl}".` },
        { exampleTr: `Spor yaparken "${lowerTr}" dikkat etmek gerekir.`, exampleNl: `Tijdens het sporten moet je goed letten op "${cleanNl}".` },
      ]);
    case 'maatschappij':
    case 'cultuur':
    case 'verdieping-b2':
      return pick([
        { exampleTr: `Bugün derste "${lowerTr}" konusunu tartıştık.`, exampleNl: `Vandaag bespraken we het onderwerp "${cleanNl}".` },
        { exampleTr: `Haberlerde "${lowerTr}" hakkında ilginç bir yazı vardı.`, exampleNl: `In het nieuws stond een interessant stuk over "${cleanNl}".` },
        { exampleTr: `Bu proje için "${lowerTr}" büyük rol oynuyor.`, exampleNl: `Voor dit project speelt "${cleanNl}" een grote rol.` },
      ]);
    default:
      return pick([
        { exampleTr: `Bak, şurada bir ${lowerTr} var.`, exampleNl: `Kijk, daar is een ${cleanNl}.` },
        { exampleTr: `Bu ${lowerTr} gerçekten çok güzel.`, exampleNl: `Deze/dit ${cleanNl} is echt heel mooi.` },
        { exampleTr: `Sende bir ${lowerTr} var mı?`, exampleNl: `Heb jij een ${cleanNl}?` },
      ]);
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
