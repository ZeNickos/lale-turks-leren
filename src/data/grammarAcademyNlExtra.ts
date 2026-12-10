import { GrammarModule } from './grammarAcademyTr';

export const DUTCH_GRAMMAR_EXTRA_MODULES: GrammarModule[] = [
  // ============================================
  // A1: ZAMİRLER (PRONOMINA)
  // ============================================
  {
    id: 'nl-g11',
    stage: 'A1',
    number: 6,
    emoji: '👤',
    color: '#FFC2DC',
    softBg: '#FFEAF3',
    accentText: '#8A2454',
    title: 'Zamirler: Hij/Hem/Zijn, Zij/Haar & Deze/Dit',
    subtitle: 'Türkçede tek bir "o" vardır; Hollandacada cinsiyet ve de/het ayrımı!',
    intro:
      'Türkçede "o" hem erkek hem kadın hem de nesneler için kullanılır ve iyelik ekleri kelimenin sonuna eklenir. Hollandacada ise özne (hij/zij), nesne (hem/haar), iyelik (zijn/haar) ve işaret zamirleri (deze/die vs. dit/dat) ayrı ayrı seçilir!',
    keyTakeaway:
      'Erkek: hij / hem / zijn • Kadın: zij / haar / haar. İşaret zamirleri: "de" kelimeleri (ve çoğullar) → deze (bu) / die (şu) • "het" kelimeleri → dit (bu) / dat (şu)!',
    tableHeaders: ['Özne', 'Nesne (onu/ona)', 'İyelik (onun)'],
    tableRows: [
      { left: 'ik (ben)', right: 'mij / me', example: 'mijn boek', translation: 'benim kitabım' },
      { left: 'jij / je (sen)', right: 'jou / je', example: 'jouw / je tas', translation: 'senin çantan' },
      { left: 'hij (o — erkek)', right: 'hem', example: 'zijn auto', translation: 'onun arabası' },
      { left: 'zij / ze (o — kadın)', right: 'haar', example: 'haar huis', translation: 'onun evi' },
      { left: 'wij / we (biz)', right: 'ons', example: 'ons huis / onze auto', translation: 'bizim evimiz / arabamız' },
      { left: 'de-kelime (işaret)', right: 'deze (bu) / die (şu)', example: 'deze hond / die huizen', translation: 'bu köpek / şu evler' },
      { left: 'het-kelime (işaret)', right: 'dit (bu) / dat (şu)', example: 'dit huis / dat boek', translation: 'bu ev / şu kitap' },
    ],
    examples: [
      { target: 'Ik zie hem, maar ik ken zijn naam niet.', native: 'Onu (erkek) görüyorum ama adını bilmiyorum.', breakdown: 'hem (onu) • zijn (onun — erkek).' },
      { target: 'Dit huis is groot, maar die tuin is klein.', native: 'Bu ev büyük, ama şu bahçe küçük.', breakdown: 'het huis → dit huis • de tuin → die tuin.' },
      { target: 'Ik geef haar een cadeau voor haar verjaardag.', native: 'Ona (kadın) doğum günü için bir hediye veriyorum.', breakdown: 'haar = hem "ona" hem "onun"!' },
    ],
    drills: [
      {
        kind: 'order',
        prompt: 'Kelimeleri sürükle: "Onu (erkek) her gün görüyorum."',
        audioText: 'Ik zie hem elke dag.',
        tokens: ['Ik', 'zie', 'hem', 'elke', 'dag'],
        explanation: 'Erkek için nesne zamiri "hem": Ik zie hem elke dag!',
      },
      {
        kind: 'order',
        prompt: 'Kelimeleri sürükle: "Bu ev çok güzel." (het huis!)',
        audioText: 'Dit huis is heel mooi.',
        tokens: ['Dit', 'huis', 'is', 'heel', 'mooi'],
        explanation: '"huis" bir het-kelimesidir → "bu ev" = Dit huis!',
      },
      {
        kind: 'fill',
        prompt: 'Doğru işaret zamirini yaz ("deze" mi "dit" mi?): "Bu köpek çok tatlı." (de hond!)',
        audioText: 'Deze hond is heel lief.',
        sentenceBefore: '',
        sentenceAfter: 'hond is heel lief.',
        acceptedAnswers: ['deze'],
        explanation: '"de hond" bir de-kelimesidir → yakındaki için "deze hond"!',
      },
      {
        kind: 'fill',
        prompt: 'Eksik iyelik zamirini yaz ("zijn" mi "haar" mı?): "Bu onun (kadın) çantası."',
        audioText: 'Dat is haar tas.',
        sentenceBefore: 'Dat is',
        sentenceAfter: 'tas.',
        acceptedAnswers: ['haar'],
        explanation: 'Kadınlar için iyelik zamiri her zaman "haar": haar tas!',
      },
      {
        prompt: '"Şu kitaplar" (çoğul — de boeken!) Hollandacada nasıl söylenir?',
        audioText: 'die boeken',
        options: ['die boeken', 'dat boeken', 'dit boeken'],
        correctIndex: 0,
        explanation: 'Tüm çoğullar "de" alır → bu yüzden "şu" için her zaman "die": die boeken!',
      },
      {
        prompt: '"Bizim evimiz" (het huis!) için "ons" mu "onze" mi kullanılır?',
        audioText: 'ons huis',
        options: ['ons huis (het-kelime)', 'onze huis', 'wij huis'],
        correctIndex: 0,
        explanation: 'Tekil "het" kelimelerinde "ons" (ons huis), "de" ve çoğul kelimelerde "onze" (onze auto) kullanılır!',
      },
    ],
  },

  // ============================================
  // A2: SIFAT ÇEKİMİ (-e / YOK)
  // ============================================
  {
    id: 'nl-g12',
    stage: 'A2',
    number: 9,
    emoji: '🎨',
    color: '#A8D5FF',
    softBg: '#E3F2FF',
    accentText: '#1A4B7A',
    title: 'Sıfat Çekimi: Ne zaman "-e" eklenir?',
    subtitle: 'Neden "een grote hond" ve "het grote huis", ama "een groot huis"?',
    intro:
      'Hollandacada bir sıfatı ismin önüne koyduğunda neredeyse HER ZAMAN sonuna bir "-e" eklersin! Sadece TEK BİR istisna vardır — bunu ezberlediğinde sıfatları hatasız kullanırsın:',
    keyTakeaway:
      'İsmin önünde neredeyse her zaman sıfat + e! TEK İSTİSNA: Belirsiz (een / geen / artikelsiz) + TEKİL + HET-kelimesi → "-e" YOK! (een groot huis, geen nieuw boek).',
    tableHeaders: ['Durum', 'Sıfat (-e?)', 'Örnek'],
    tableRows: [
      { left: 'de-kelime (belirli/belirsiz)', right: '+ e', example: 'de grote hond / een grote hond', translation: 'büyük köpek / büyük bir köpek' },
      { left: 'het-kelime + HET/DIT/DAT', right: '+ e', example: 'het grote huis / mijn nieuwe boek', translation: 'büyük ev / yeni kitabım' },
      { left: 'Tüm çoğullar', right: '+ e', example: 'grote huizen / nieuwe boeken', translation: 'büyük evler / yeni kitaplar' },
      { left: 'TEK İSTİSNA: een/geen + tekil HET', right: '-e YOK!', example: 'een groot huis / geen koud water', translation: 'büyük bir ev / soğuk su değil' },
      { left: 'İsimden SONRA (yüklem)', right: '-e YOK!', example: 'Het huis is groot.', translation: 'Ev büyük.' },
    ],
    examples: [
      { target: 'Ik koop een nieuw boek, maar ik lees het nieuwe boek morgen.', native: 'Yeni bir kitap alıyorum ama yeni kitabı yarın okuyacağım.', breakdown: 'een nieuw boek (belirsiz het → -e yok!) vs. het nieuwe boek (belirli → +e!).' },
      { target: 'Zij heeft een lieve hond en een klein katje.', native: 'Onun tatlı bir köpeği ve küçük bir kediciği var.', breakdown: 'de hond → een lieve hond • het katje → een klein katje (-e yok!).' },
    ],
    drills: [
      {
        kind: 'fill',
        prompt: 'Doğru sıfatı yaz ("groot" mu "grote" mi?): "Büyük bir ev." (het huis!)',
        audioText: 'een groot huis',
        sentenceBefore: 'Wij wonen in een',
        sentenceAfter: 'huis.',
        acceptedAnswers: ['groot'],
        explanation: 'TEK İSTİSNA! een + tekil het-kelimesi (het huis) → "-e" yok: een groot huis!',
      },
      {
        kind: 'fill',
        prompt: 'Doğru sıfatı yaz ("groot" mu "grote" mi?): "Büyük ev." (het huis — belirli!)',
        audioText: 'het grote huis',
        sentenceBefore: 'Zie je het',
        sentenceAfter: 'huis daar?',
        acceptedAnswers: ['grote'],
        explanation: 'Önünde "het" (belirli artikel) varsa sıfat her zaman "-e" alır: het grote huis!',
      },
      {
        kind: 'order',
        prompt: 'Kelimeleri sürükle: "Onun küçük bir kediciği var." (het katje!)',
        audioText: 'Zij heeft een klein katje.',
        tokens: ['Zij', 'heeft', 'een', 'klein', 'katje'],
        explanation: 'een + tekil het-kelimesi (het katje) → klein (-e yok)!',
      },
      {
        kind: 'order',
        prompt: 'Kelimeleri sürükle: "Ben taze sıcak kahve içiyorum." (de koffie!)',
        audioText: 'Ik drink warme koffie.',
        tokens: ['Ik', 'drink', 'warme', 'koffie'],
        explanation: '"de koffie" bir de-kelimesidir → sıfat "-e" alır: warme koffie!',
      },
      {
        prompt: '"Güzel bir araba" (de auto!) nasıl söylenir?',
        audioText: 'een mooie auto',
        options: ['een mooie auto', 'een mooi auto', 'het mooie auto'],
        correctIndex: 0,
        explanation: '"auto" bir de-kelimesidir, bu yüzden "een" olsa bile sıfat "-e" alır: een mooie auto!',
      },
      {
        prompt: '"Soğuk su" (het water — artikelsiz, tekil het!) nasıl söylenir?',
        audioText: 'koud water',
        options: ['koud water', 'koude water', 'de koude water'],
        correctIndex: 0,
        explanation: 'Artikelsiz tekil het-kelimesi ("het water") istisnaya girer → "-e" yok: koud water!',
      },
    ],
  },

  // ============================================
  // A2: EDATLAR (PREPOSITIES)
  // ============================================
  {
    id: 'nl-g13',
    stage: 'A2',
    number: 10,
    emoji: '🧭',
    color: '#A8DFB5',
    softBg: '#E3F6E8',
    accentText: '#1F5E34',
    title: 'Yer & Zaman Edatları (In, Op, Aan, Bij, Naar)',
    subtitle: 'Neden "op school", "in de trein" ve "aan tafel" diyoruz?',
    intro:
      'Türkçede -de/-da eki neredeyse tüm yerler için tek başına yeterlidir. Hollandacada ise her durum için farklı bir edat seçilir (in, op, aan, bij, naar, om, over). Bu en sık kullanılan kalıpları öğrenmek seni anında doğal konuşturur!',
    keyTakeaway:
      'Yer: in (içinde: in de trein, in huis) • op (üstünde/kurumda: op school, op het werk, op tafel) • aan (kenarında: aan tafel, aan zee) • bij (yanında/birinin evinde: bij mij) • naar (-e doğru). Zaman: om (saatlerde: om 8 uur) • op (günlerde: op maandag) • in (ay/mevsim: in juli).',
    tableHeaders: ['Edat', 'Kullanım Alanı', 'Klasik Kalıplar'],
    tableRows: [
      { left: 'in', right: 'İçinde / kapalı alan / ay-yıl', example: 'in de trein, in Amsterdam, in mei', translation: 'trende, Amsterdam’da, mayısta' },
      { left: 'op', right: 'Üstünde / iş-okul / günler', example: 'op tafel, op school, op maandag', translation: 'masada, okulda, pazartesi günü' },
      { left: 'aan', right: 'Kenarında / yüzeyinde', example: 'aan tafel, aan de muur, aan zee', translation: 'masada (otururken), duvarda, deniz kenarında' },
      { left: 'bij', right: 'Yanında / birinin evinde', example: 'bij mijn vrienden, bij de bakker', translation: 'arkadaşlarımda, fırında' },
      { left: 'om / over', right: 'Tam saat / ... sonra', example: 'om acht uur / over tien minuten', translation: 'saat 8’de / 10 dakika sonra' },
    ],
    examples: [
      { target: 'Op maandag werk ik op kantoor, maar ik eet aan tafel thuis.', native: 'Pazartesi ofiste çalışıyorum ama evde masada yemek yiyorum.', breakdown: 'op maandag (gün) • op kantoor (ofiste) • aan tafel (masada oturarak).' },
      { target: 'De trein vertrekt om negen uur en ik ben in de trein.', native: 'Tren saat dokuzda kalkıyor ve ben trendeyim.', breakdown: 'om + saat • in de trein (trenin içinde).' },
    ],
    drills: [
      {
        kind: 'fill',
        prompt: 'Doğru zaman edatını yaz ("om", "op" veya "in"): "Saat yedide kalkıyorum."',
        audioText: 'Ik sta om zeven uur op.',
        sentenceBefore: 'Ik sta',
        sentenceAfter: 'zeven uur op.',
        acceptedAnswers: ['om'],
        explanation: 'Saatlerin önünde HER ZAMAN "om" kullanılır: om zeven uur!',
      },
      {
        kind: 'fill',
        prompt: 'Doğru edatı yaz ("op", "in" veya "aan"): "Pazartesi günleri Hollandaca dersi alıyorum."',
        audioText: 'Op maandag heb ik Nederlandse les.',
        sentenceBefore: '',
        sentenceAfter: 'maandag heb ik Nederlandse les.',
        acceptedAnswers: ['op'],
        explanation: 'Haftanın günleri HER ZAMAN "op" alır: op maandag, op vrijdag!',
      },
      {
        kind: 'order',
        prompt: 'Kelimeleri sürükle: "Ben trende bir kitap okuyorum."',
        audioText: 'Ik lees een boek in de trein.',
        tokens: ['Ik', 'lees', 'een', 'boek', 'in', 'de', 'trein'],
        explanation: 'Toplu taşıma araçlarının içinde her zaman "in" kullanılır: in de trein!',
      },
      {
        kind: 'order',
        prompt: 'Kelimeleri sürükle: "On dakika sonra oradayım."',
        audioText: 'Over tien minuten ben ik er.',
        tokens: ['Over', 'tien', 'minuten', 'ben', 'ik', 'er'],
        explanation: 'Gelecekteki bir süre sonra için "over" kullanılır: Over tien minuten!',
      },
      {
        prompt: '"Okulda" ve "işte" demek için hangi edat kullanılır?',
        audioText: 'op school en op het werk',
        options: ['op school / op het werk', 'in school / in het werk', 'aan school / aan het werk'],
        correctIndex: 0,
        explanation: 'Hollandacada sabit kalıptır: op school (okulda), op het werk (işte), op kantoor (ofiste)!',
      },
      {
        prompt: '"Yemek masasında oturuyoruz" demek için hangi edat doğrudur?',
        audioText: 'Wij zitten aan tafel.',
        options: ['Wij zitten aan tafel.', 'Wij zitten op tafel.', 'Wij zitten in tafel.'],
        correctIndex: 0,
        explanation: '"op tafel" masanın ÜSTÜNDE oturmak demektir! Masa kenarında oturmak için "aan tafel" kullanılır.',
      },
    ],
  },

  // ============================================
  // A2: IMPERFECTUM (HİKAYE GEÇMİŞ ZAMAN)
  // ============================================
  {
    id: 'nl-g14',
    stage: 'A2',
    number: 13,
    emoji: '📖',
    color: '#FFD466',
    softBg: '#FFF3CC',
    accentText: '#7A5400',
    title: 'Hikaye Geçmiş Zaman (Imperfectum: Was, Had, Ging)',
    subtitle: 'Hikaye anlatmak, kitap okumak ve geçmişteki durumları betimlemek!',
    intro:
      'Perfectum ("ik heb gewerkt") bitmiş kısa olaylar içindir. Ama geçmişte bir durumu anlatırken ("Ben mutluydum", "Vaktim vardı") veya bir hikaye anlatırken Hollandalılar Imperfectum kullanır — tek bir fiil yeter, "hebben/zijn" gerekmez!',
    keyTakeaway:
      'Düzenli fiiller: kök + te(n) (’t kofschip: t,k,f,s,ch,p) veya kök + de(n) (diğerleri). En sık düzensizler: zijn → was/waren • hebben → had/hadden • gaan → ging/gingen • komen → kwam/kwamen!',
    tableHeaders: ['Fiil', 'Tekil (ik/jij/hij)', 'Çoğul (wij/jullie/zij)'],
    tableRows: [
      { left: 'zijn (olmak)', right: 'was', example: 'waren', translation: 'idim / idik' },
      { left: 'hebben (sahip olmak)', right: 'had', example: 'hadden', translation: 'vardı' },
      { left: 'gaan (gitmek)', right: 'ging', example: 'gingen', translation: 'gittim / gittik' },
      { left: 'werken (düzenli — k)', right: 'werkte', example: 'werkten', translation: 'çalışıyordum / çalıştım' },
      { left: 'wonen (düzenli — n)', right: 'woonde', example: 'woonden', translation: 'yaşıyordum / yaşadık' },
    ],
    examples: [
      { target: 'Vroeger woonde ik in Istanbul, het was daar heel gezellig.', native: 'Eskiden İstanbul’da yaşıyordum, orası çok keyifliydi.', breakdown: 'woonde (yaşıyordum — arka plan) • was (idi — durum).' },
      { target: 'Gisteren had ik geen tijd, dus ik ging vroeg naar bed.', native: 'Dün vaktim yoktu, bu yüzden erken yattım.', breakdown: 'had (yoktu) • ging (gittim).' },
    ],
    drills: [
      {
        kind: 'fill',
        prompt: '"zijn" fiilinin Imperfectum (tekil) halini yaz: "Dün hava çok güzeldi."',
        audioText: 'Gisteren was het weer heel mooi.',
        sentenceBefore: 'Gisteren',
        sentenceAfter: 'het weer heel mooi.',
        acceptedAnswers: ['was'],
        explanation: 'zijn → tekil Imperfectum = was! Gisteren was het weer heel mooi.',
      },
      {
        kind: 'fill',
        prompt: '"wonen" (yaşamak — düzenli, kök = woon) fiilinin Imperfectum halini yaz: "Eskiden Ankara’da yaşıyordum."',
        audioText: 'Vroeger woonde ik in Ankara.',
        sentenceBefore: 'Vroeger',
        sentenceAfter: 'ik in Ankara.',
        acceptedAnswers: ['woonde'],
        explanation: '"n" harfi ’t kofschip içinde değil → kök + de = woonde!',
      },
      {
        kind: 'order',
        prompt: 'Kelimeleri sürükle: "Dün akşam çok yorgundum."',
        audioText: 'Gisteravond was ik heel moe.',
        tokens: ['Gisteravond', 'was', 'ik', 'heel', 'moe'],
        explanation: '1. Gisteravond • 2. was (V2!) • 3. ik • 4. heel moe.',
      },
      {
        kind: 'order',
        prompt: 'Kelimeleri sürükle: "Geçen yıl Türkiye’ye gittik."',
        audioText: 'Vorig jaar gingen wij naar Turkije.',
        tokens: ['Vorig', 'jaar', 'gingen', 'wij', 'naar', 'Turkije'],
        explanation: 'gaan → çoğul Imperfectum = gingen!',
      },
      {
        prompt: '"werken" (kök "werk" — k harfi ’t kofschip içinde!) Imperfectum tekil hali nedir?',
        audioText: 'Ik werkte gisteren thuis.',
        options: ['Ik werkte', 'Ik werkde', 'Ik gewerkt'],
        correctIndex: 0,
        explanation: 'Kök "k" ile bittiği için (’t kofschip!) "+te" alır: werkte!',
      },
      {
        prompt: '"Ik heb in Utrecht gewoond" ile "Ik woonde in Utrecht" arasındaki ince fark nedir?',
        audioText: 'Ik woonde in Utrecht.',
        options: ['"woonde" geçmişteki arka planı/hikayeyi anlatır; "heb gewoond" bitmiş bir olguyu', 'Hiçbir fark yoktur', '"woonde" gelecek zamandır'],
        correctIndex: 0,
        explanation: 'Imperfectum ("woonde") hikaye ve arka plan kurar; Perfectum ("heb gewoond") tamamlanmış bir gerçeği belirtir!',
      },
    ],
  },

  // ============================================
  // B1-B2: V2'NİN ÖTESİ — TMP & TANGCONSTRUCTIE
  // ============================================
  {
    id: 'nl-g15',
    stage: 'B1-B2',
    number: 14,
    emoji: '🚂',
    color: '#D4C4FF',
    softBg: '#F0EAFF',
    accentText: '#49308A',
    title: 'V2’nin Ötesi: TMP Kuralı & Kıskaç Yapısı (Tang)',
    subtitle: 'Zaman – Tarz – Yer sırası ve Hollandacanın meşhur cümle kıskacı!',
    intro:
      'V2 kuralını öğrendin — peki fiilden SONRA gelen kelimeler hangi sırada durur? Hollandaca bu konuda çok disiplinlidir: her zaman Tijd (Zaman) → Manier (Tarz/Nasıl) → Plaats (Yer)! Ayrıca yardımcı fiil (2. sıra) ile asıl fiil (en son) cümleyi bir "kıskaç" (tangconstructie) gibi sarar.',
    keyTakeaway:
      'TMP Kuralı: [Zaman] → [Tarz/Nasıl] → [Yer]! Örnek: Ik ga [morgen] [met de trein] [naar Utrecht]. Yardımcı fiil ve asıl fiil tüm bilgileri aralarına alır!',
    tableHeaders: ['Sıra', 'TMP Öğesi', 'Örnek Parça'],
    tableRows: [
      { left: '1. Tijd (T)', right: 'Ne zaman?', example: 'morgen / om acht uur', translation: 'yarın / saat sekizde' },
      { left: '2. Manier (M)', right: 'Nasıl? / Kiminle?', example: 'met de trein / graag / snel', translation: 'trenle / severek / hızlıca' },
      { left: '3. Plaats (P)', right: 'Nereye? / Nerede?', example: 'naar Utrecht / thuis', translation: 'Utrecht’e / evde' },
      { left: 'Kıskaç (Tang)', right: '[Fiil 1] ...TMP... [Fiil 2]', example: 'Ik [wil] morgen met de trein naar Utrecht [gaan].', translation: 'Yarın trenle Utrecht’e gitmek istiyorum.' },
    ],
    examples: [
      { target: 'Ik ga morgen met de fiets naar het werk.', native: 'Yarın bisikletle işe gidiyorum.', breakdown: 'T: morgen • M: met de fiets • P: naar het werk.' },
      { target: 'Wij hebben gisteren gezellig in het park gewandeld.', native: 'Dün parkta keyifle yürüdük.', breakdown: 'Kıskaç: [hebben] + T(gisteren) + M(gezellig) + P(in het park) + [gewandeld]!' },
    ],
    drills: [
      {
        kind: 'order',
        prompt: 'TMP Kuralı (Zaman → Tarz → Yer)! Sürükle: "Yarın trenle Utrecht’e gidiyorum."',
        audioText: 'Ik ga morgen met de trein naar Utrecht.',
        tokens: ['Ik', 'ga', 'morgen', 'met de trein', 'naar Utrecht'],
        explanation: 'T (morgen) → M (met de trein) → P (naar Utrecht)!',
      },
      {
        kind: 'order',
        prompt: 'Kıskaç Yapısı (Tangconstructie)! Sürükle: "Bugün evde huzurla çalışmak istiyorum."',
        audioText: 'Ik wil vandaag rustig thuis werken.',
        tokens: ['Ik', 'wil', 'vandaag', 'rustig', 'thuis', 'werken'],
        explanation: '[wil] + T(vandaag) + M(rustig) + P(thuis) + [werken]!',
      },
      {
        kind: 'order',
        prompt: 'TMP + Kıskaç! Sürükle: "Dün arkadaşlarla kafede kahve içtik."',
        audioText: 'Wij hebben gisteren met vrienden in het café koffie gedronken.',
        tokens: ['Wij', 'hebben', 'gisteren', 'met vrienden', 'in het café', 'koffie', 'gedronken'],
        explanation: '[hebben] + T(gisteren) + M(met vrienden) + P(in het café) + koffie + [gedronken]!',
      },
      {
        prompt: 'TMP kuralına göre hangisi en doğal Hollandaca cümledir?',
        audioText: 'Zij fietst elke dag snel naar school.',
        options: ['Zij fietst elke dag snel naar school.', 'Zij fietst naar school elke dag snel.', 'Zij fietst snel naar school elke dag.'],
        correctIndex: 0,
        explanation: 'Doğru sıra her zaman Tijd (elke dag) → Manier (snel) → Plaats (naar school)!',
      },
      {
        prompt: 'Hollandacadaki "tangconstructie" (kıskaç yapısı) ne anlama gelir?',
        audioText: 'Ik heb vandaag een mooi boek gekocht.',
        options: ['Yardımcı fiilin 2. sırada, asıl fiilin en sonda durup cümleyi araya alması', 'Tüm fiillerin yan yana durması', 'Cümlenin soru işaretiyle bitmesi'],
        correctIndex: 0,
        explanation: 'Tıpkı bir kıskaç gibi: [heb] ...vandaag een mooi boek... [gekocht]!',
      },
    ],
  },

  // ============================================
  // B1-B2: "ER" KELİMESİNİN 4 SIRRI (AYRI MODÜL!)
  // ============================================
  {
    id: 'nl-g16',
    stage: 'B1-B2',
    number: 16,
    emoji: '🪄',
    color: '#A8D5FF',
    softBg: '#E3F2FF',
    accentText: '#1A4B7A',
    title: 'Meşhur "Er" Kelimesinin 4 Farklı Görevi',
    subtitle: 'Varlık, sayı, yer ve "ermee / eraan / erover" — tek başına dev bir modül!',
    intro:
      'Hollandaca öğrenenlerin en çok şaşırdığı küçük kelime "er"! Çünkü tek bir anlamı yoktur — tam 4 farklı görevi vardır. Bu 4 görevi ayrı ayrı gördüğünde "er" artık korkutucu değil, süper mantıklı bir araca dönüşür:',
    keyTakeaway:
      '1) Varlık: Er is een probleem (Bir sorun var) • 2) Sayı: Ik heb er drie (Bende ondan üç tane var) • 3) Yer ("orada"): Ik woon er (Orada yaşıyorum) • 4) Edatla birleşim: ermee (onunla), eraan (ona), erover (onun hakkında)!',
    tableHeaders: ['Görev', 'Açıklama', 'Örnek'],
    tableRows: [
      { left: '1. Varlık (Existentieel)', right: 'Bir şeyin var olması', example: 'Er is een probleem. / Er zijn veel mensen.', translation: 'Bir sorun var. / Çok insan var.' },
      { left: '2. Sayı (Kwantitatief)', right: 'İsmi tekrar etmeden adet', example: 'Hoeveel katten heb je? Ik heb er twee.', translation: 'Kaç kedin var? (Ondan) iki tane var.' },
      { left: '3. Yer (Locatief)', right: '"Orada" (daar yerine)', example: 'Ken je Utrecht? Ja, ik woon er!', translation: 'Utrecht’i biliyor musun? Evet, orada yaşıyorum!' },
      { left: '4. Edatlı (er + edat)', right: 'Nesne + edat (het yerine!)', example: 'Ik denk eraan. / Ik praat erover.', translation: 'Bunu/onu düşünüyorum. / Onun hakkında konuşuyorum.' },
    ],
    examples: [
      { target: 'Heb je appels? Ja, ik heb er nog vier.', native: 'Elman var mı? Evet, hâlâ dört tane var.', breakdown: 'Sayısal "er": "appels" kelimesini tekrar etmemek için "er + vier"!' },
      { target: 'Ik ben er heel blij mee!', native: 'Bundan dolayı çok mutluyum!', breakdown: 'blij met iets → "er ... mee" (edat en sona ayrılabilir!).' },
      { target: 'Amsterdam is mooi, ik werk er al twee jaar.', native: 'Amsterdam güzel, iki yıldır orada çalışıyorum.', breakdown: 'Yer bildiren "er" = orada (in Amsterdam).' },
    ],
    drills: [
      {
        kind: 'order',
        prompt: 'Sayısal "er"! Sürükle: "(Ondan) üç tane var."',
        audioText: 'Ik heb er drie.',
        tokens: ['Ik', 'heb', 'er', 'drie'],
        explanation: 'İsmi tekrar etmeden sayı söylerken mutlaka "er" koyulur: Ik heb er drie!',
      },
      {
        kind: 'order',
        prompt: 'Yer bildiren "er"! Sürükle: "İki yıldır orada yaşıyorum."',
        audioText: 'Ik woon er al twee jaar.',
        tokens: ['Ik', 'woon', 'er', 'al', 'twee', 'jaar'],
        explanation: '"er" burada "orada" anlamındadır: Ik woon er al twee jaar!',
      },
      {
        kind: 'fill',
        prompt: 'Edatlı "er"! "Onun hakkında konuşuyoruz" (over → er + over):',
        audioText: 'Wij praten erover.',
        sentenceBefore: 'Wij praten',
        sentenceAfter: '.',
        acceptedAnswers: ['erover'],
        explanation: 'Nesneler için "over het" DENMEZ — her zaman "erover" denir!',
      },
      {
        kind: 'fill',
        prompt: 'Sayısal "er"! "Kaç kardeşin var? (Ondan) iki tane var."',
        audioText: 'Ik heb er twee.',
        sentenceBefore: 'Ik heb',
        sentenceAfter: 'twee.',
        acceptedAnswers: ['er'],
        explanation: 'Tek başına "Ik heb twee" eksik kalır; Hollandacada "Ik heb er twee" şarttır!',
      },
      {
        prompt: 'Hollandacada "Ik denk aan het" neden yanlıştır ve doğrusu nedir?',
        audioText: 'Ik denk eraan.',
        options: ['Doğrusu "Ik denk eraan" (edat + het → er + edat olur!)', 'Doğrusu "Ik denk op het"', 'Doğrusu "Ik denk aan er"'],
        correctIndex: 0,
        explanation: 'Bir edattan sonra cansız bir "het" gelirse ikisi birleşip "er + edat" olur: aan het → eraan, met het → ermee!',
      },
      {
        prompt: '"Ik ben er blij mee" cümlesindeki "er ... mee" neyi değiştirmiştir?',
        audioText: 'Ik ben er blij mee.',
        options: ['"met het" yerine geçer ("bununla/bundan mutlu")', '"in het" yerine geçer', 'Sadece çoğul yapmak için vardır'],
        correctIndex: 0,
        explanation: '"met" kelimesi "er" ile birleşince "mee" olur: ermee / er ... mee!',
      },
    ],
  },

  // ============================================
  // B1-B2: PASSIEF (WORDEN/ZIJN) & ZOU / ZOUDEN
  // ============================================
  {
    id: 'nl-g17',
    stage: 'B1-B2',
    number: 17,
    emoji: '👑',
    color: '#A8DFB5',
    softBg: '#E3F6E8',
    accentText: '#1F5E34',
    title: 'Edilgen Çatı (Passief: Worden/Zijn) & Zou / Zouden',
    subtitle: 'Resmi/doğal pasif cümleler ve nezaketin anahtarı "Zou je...?"',
    intro:
      'B1–B2 seviyesinde iki büyük yapı seni anında üst düzeye taşır: Edilgen çatı ("Kitap okunuyor" → wordt gelezen; "Kitap okundu" → is gelezen) ve kibar/varsayımsal "zou / zouden" ("Bana yardım edebilir miydin?" → Zou je mij kunnen helpen?).',
    keyTakeaway:
      'Passief: Şimdiki zaman = worden + geçmiş ortaç (Het boek wordt gelezen). Geçmiş = zijn + geçmiş ortaç (Het boek is gelezen). Nezaket/Koşul: zou (tekil) / zouden (çoğul) + mastar!',
    tableHeaders: ['Yapı', 'Formül', 'Örnek'],
    tableRows: [
      { left: 'Passief (Şimdi)', right: 'wordt / worden + ortaç', example: 'Het eten wordt gemaakt.', translation: 'Yemek yapılıyor.' },
      { left: 'Passief (Geçmiş)', right: 'is / zijn + ortaç', example: 'Het eten is gemaakt.', translation: 'Yemek yapıldı.' },
      { left: 'Passief (Kimin tarafından)', right: 'door + kişi', example: 'De brief wordt door mij geschreven.', translation: 'Mektup benim tarafımdan yazılıyor.' },
      { left: 'Kibar Rica (zou)', right: 'Zou je ... kunnen ...?', example: 'Zou je mij kunnen helpen?', translation: 'Bana yardım edebilir miydin?' },
      { left: 'Koşul / Hayal (zou)', right: 'Als ik ... had, zou ik ...', example: 'Als ik tijd had, zou ik komen.', translation: 'Vaktim olsaydı gelirdim.' },
    ],
    examples: [
      { target: 'Zou u dat nog een keer kunnen herhalen?', native: 'Bunu bir kez daha tekrarlayabilir miydiniz?', breakdown: 'Zou u ... kunnen herhalen = Hollandacada en kibar rica!' },
      { target: 'In Nederland wordt veel kaas gegeten.', native: 'Hollanda’da çok peynir yenir.', breakdown: 'wordt + gegeten = yeniyor / yenir (edilgen).' },
      { target: 'Als ik rijk was, zou ik een huis aan zee kopen.', native: 'Zengin olsaydım deniz kenarında bir ev alırdım.', breakdown: 'was (Imperfectum) + zou ... kopen (alırdım).' },
    ],
    drills: [
      {
        kind: 'order',
        prompt: 'Çok kibar bir rica kur! Sürükle: "Bana yardım edebilir miydin?"',
        audioText: 'Zou je mij kunnen helpen?',
        tokens: ['Zou', 'je', 'mij', 'kunnen', 'helpen?'],
        explanation: 'Zou + je + mij + kunnen + helpen? (Çok kibar ve doğal!)',
      },
      {
        kind: 'order',
        prompt: 'Edilgen çatı (Passief)! Sürükle: "Kitap şimdi okunuyor."',
        audioText: 'Het boek wordt nu gelezen.',
        tokens: ['Het', 'boek', 'wordt', 'nu', 'gelezen'],
        explanation: 'Şimdiki zaman Passief: wordt + gelezen!',
      },
      {
        kind: 'fill',
        prompt: 'Eksik Passief yardımcı fiilini yaz ("wordt" veya "is"): "Yemek dün yapıldı (tamamlandı!)."',
        audioText: 'Het eten is gisteren gemaakt.',
        sentenceBefore: 'Het eten',
        sentenceAfter: 'gisteren gemaakt.',
        acceptedAnswers: ['is'],
        explanation: 'Passief geçmiş zamanda "worden" değil "zijn" (is / zijn) kullanılır: is gemaakt!',
      },
      {
        kind: 'fill',
        prompt: 'Koşul cümlesini tamamla ("zou" veya "zouden"): "Vaktim olsaydı gelirdim."',
        audioText: 'Als ik tijd had, zou ik komen.',
        sentenceBefore: 'Als ik tijd had,',
        sentenceAfter: 'ik komen.',
        acceptedAnswers: ['zou'],
        explanation: 'Tekil ("ik") için "zou", çoğul ("wij/jullie/zij") için "zouden" kullanılır!',
      },
      {
        prompt: '"De huizen worden gebouwd" ne demektir?',
        audioText: 'De huizen worden gebouwd.',
        options: ['Evler inşa ediliyor (şu an)', 'Evler inşa edildi (bitti)', 'Biz ev inşa ediyoruz'],
        correctIndex: 0,
        explanation: 'worden + geçmiş ortaç = şimdiki zaman edilgen çatı ("inşa ediliyor")!',
      },
      {
        prompt: '"Biz daha fazla pratik yapmak isterdik" (çoğul — wij!) nasıl başlar?',
        audioText: 'Wij zouden graag meer willen oefenen.',
        options: ['Wij zouden graag meer willen oefenen.', 'Wij zou graag meer willen oefenen.', 'Wij worden graag meer oefenen.'],
        correctIndex: 0,
        explanation: 'Çoğul öznelerde ("wij") her zaman "zouden" kullanılır!',
      },
    ],
  },
];
