export interface GrammarDeepDive {
  why: string;
  nlVsTr: string;
  commonTrap: string;
}

export const GRAMMAR_DEEP_DIVE: Record<string, GrammarDeepDive> = {
  // ============================================
  // TURKSE GRAMMATICA (NL-interface) — 18 lessen
  // ============================================
  'tr-g1': {
    why: 'In 1928 schakelde Turkije onder Atatürk in één keer over van het Arabische naar een fonetisch Latijns alfabet. Daardoor is het Turks extreem consequent: elke letter staat voor precies één klank, zonder stille letters of historische spellingsgrillen zoals in het Engels of Frans.',
    nlVsTr: 'Het Nederlands combineert letters tot nieuwe klanken (oe, ui, sj, tsj), terwijl het Turks daar losse tekens voor heeft (ş = sj, ç = tsj, c = dzj). De ğ (yumuşak g) spreek je niet uit als onze harde g, maar rekt de voorafgaande klinker zachtjes op.',
    commonTrap: 'Verwar de i (met punt) en de ı (zonder punt) niet: "sık" (vaak) en "sik" zijn totaal verschillende woorden! Ook in hoofdletters blijft dat verschil bestaan: İ ↔ i en I ↔ ı.',
  },
  'tr-g2': {
    why: 'Klinkerharmonie bestaat puur uit spreekcomfort. Je tong wil tijdens het uitspreken van een lang woord niet steeds van voor in je mond naar achter in je mond springen. Daarom passen Turkse achtervoegsels hun klinker automatisch aan de laatste klinker van het grondwoord aan.',
    nlVsTr: 'Het Nederlands kent dit niet — wij zeggen zowel "huizen" als "bomen" met dezelfde -en. Het Turks buigt achtervoegsels mee in 2 smaken (-ler/-lar) of 4 smaken (-i/-ı/-u/-ü) zodat woorden vloeiend over de tong rollen.',
    commonTrap: 'Kijk altijd alleen naar de ALLERLAATSTE klinker van het woord, niet naar de eerste! Bij "otobüs" is de laatste klinker ü (voorin, rond), dus wordt het "otobüsler" en "otobüsü".',
  },
  'tr-g11': {
    why: 'Net zoals klinkers harmoniseren, passen ook medeklinkers zich aan elkaar aan om uitspraak soepel te houden. Harde, stemloze klanken (Fıstıkçı Şahap) trekken de volgende d/g/c mee naar t/k/ç. En wanneer een zachte klinker achter p/ç/t/k komt (KeTÇaP), verzacht die plofklank naar b/c/d/ğ.',
    nlVsTr: 'In het Nederlands doen we dit onbewust in onze uitspraak (je zegt "zakdoek" als "zagdoek"), maar we schrijven het niet op. Het Turks schrijft de klankverandering wél op: "kitap + ım" wordt letterlijk "kitabım", en "mutfak + da" wordt "mutfakta".',
    commonTrap: 'Vergeet de tussenletters (y, s, n, ş) niet wanneer twee klinkers botsen! Het Turks houdt niet van twee losse klinkers naast elkaar: araba + a → arabaya, kapı + ı → kapısı.',
  },
  'tr-g3': {
    why: 'Het Turks is een SOV-taal (Onderwerp – Lijdend Voorwerp – Werkwoord). Het werkwoord staat als anker helemaal aan het einde van de zin, en het woord vlak vóór het werkwoord krijgt automatisch de meeste nadruk.',
    nlVsTr: 'In het Nederlands staat het werkwoord in een hoofdzin op plek 2 ("Ik drink koffie"). In een Nederlandse bijzin ("...dat ik koffie drink") gebruiken we stiekem óók Turkse SOV-volgorde! Gebruik dat als ezelsbruggetje.',
    commonTrap: 'Zet bijvoeglijke naamwoorden en tijdsbepalingen vóór het woord waar ze bij horen, en houd het werkwoord steevast achteraan — hoe lang de zin ook wordt.',
  },
  'tr-g4': {
    why: 'In de tegenwoordige tijd heeft het Turks geen los werkwoord voor "zijn" (ben/bent/is). In plaats daarvan plak je een persoonlijk achtervoegsel direct aan het zelfstandig of bijvoeglijk naamwoord. De vraagpartikel mi/mı/mu/mü werkt als een lichtschakelaar: hij zet precies het woord ervoor in de vragende vorm.',
    nlVsTr: 'Waar het Nederlands "Ben ik moe?" zegt met inversie, plakt het Turks simpelweg de vraagpartikel achter het woord: "Yorgun muyum?" (Moe vraag-ik?).',
    commonTrap: 'De vraagpartikel (mi/mı/mu/mü) schrijf je altijd LOS met een spatie, maar hij volgt wél de 4-voudige klinkerharmonie van het woord ervoor!',
  },
  'tr-g5': {
    why: 'Het Turks is een agglutinerende (plakkende) taal: in plaats van losse voorzetsels (in, naar, uit, van) plakt het Turks korte naamvalsuitgangen aan het eind van het woord. Dat maakt zinnen compact en heel logisch.',
    nlVsTr: 'Nederlands zet richting vóór het woord ("in het huis", "naar het huis", "uit het huis"). Turks plakt het erachteraan: evde (in), eve (naar), evden (uit). De accusatief (-i/-ı/-u/-ü) gebruik je alleen als het voorwerp specifiek/bepaald is ("het boek" vs. "een boek").',
    commonTrap: 'Gebruik de accusatief (-i) niet bij onbepaalde dingen: "Bir kitap okuyorum" (Ik lees een boek — zonder -ı), maar "Bu kitabı okuyorum" (Ik lees dít boek — mét -ı!).',
  },
  'tr-g8': {
    why: 'Bezit werkt in het Turks als een tweezijdige koppeling: eerst geef je aan wie de eigenaar is (genitief: benim, Ahmet’in), en daarna markeer je het bezit zelf ook met een bezitsuitgang (evim, arabası). Daardoor kun je "benim" in spreektaal zelfs weglaten!',
    nlVsTr: 'In het Nederlands volstaat "mijn boek" (alleen het voornaamwoord verandert). In het Turks verandert het zelfstandig naamwoord zelf: "(benim) kitabım". Zo hoort een Turkse luisteraar meteen bij het woord zelf van wie het is.',
    commonTrap: 'Bij samenstellingen (zoals "de deur van het huis") vergeet je snel de -s- tussenletter of de dubbele uitgang: "ev-in kapı-s-ı" (het huis-van deur-zijn).',
  },
  'tr-g6': {
    why: 'Het achtervoegsel -iyor (oorspronkelijk van het oude werkwoord "yorımak" = lopen/bewegen) drukt een handeling uit die nú aan de gang is of in deze periode speelt. Daarom verandert de "o" in -iyor nooit mee met de klinkerharmonie.',
    nlVsTr: 'Het Nederlands maakt weinig verschil tussen "ik lees nu" en "ik lees elke dag". Het Turks gebruikt -iyor voor wat nu of tijdelijk bezig is, en bewaart de Aorist (-r) voor vaste gewoontes.',
    commonTrap: 'Eindigt de stam op een klinker (zoals bekle-, anla-, oyna-)? Dan valt die laatste klinker weg en vernauwt hij naar i/ı/u/ü: bekle → bekliyor, anla → anlıyor, oyna → oynuyor!',
  },
  'tr-g7': {
    why: 'De Turkse verleden tijd (-di) gebruik je voor gebeurtenissen die je zelf hebt gezien of zeker weet. De toekomende tijd (-ecek/-acak) werkt als een belofte of vast plan. Beide vormen kleven direct op de stam, zonder hulpwerkwoorden.',
    nlVsTr: 'Nederlands gebruikt hulpwerkwoorden ("ik heb gewerkt", "ik zal gaan") en heeft veel onregelmatige werkwoorden (liep, ging, at). In het Turks is er bijna geen enkel onregelmatig werkwoord — elke stam volgt precies dezelfde formule!',
    commonTrap: 'Vergeet Fıstıkçı Şahap niet bij -di! Na f, s, t, k, ç, ş, h, p wordt -di hard: git + di → gitti, yap + dı → yaptı. En bij -ecek verzacht de k voor een klinker: gideceğim (niet gidecekim)!',
  },
  'tr-g9': {
    why: 'Modale nuances zoals "kunnen" (-ebil/-abil) en "moeten" (-meli/-malı) zijn in het Turks geen losse werkwoorden zoals in het Nederlands, maar bouwstenen die je midden in het werkwoord schuift — vlak vóór de tijdsuitgang.',
    nlVsTr: 'Waar wij twee losse werkwoorden spreiden over de zin ("Ik kan vandaag goed Turks spreken"), bouwt het Turks één krachtig woord: "konuş-abil-iyor-um" (spreek-kunnen-nu-ik).',
    commonTrap: 'De ontkenning van "kunnen" is niet -ebilme, maar kortweg -eme/-ama! Dus "gelebiliyorum" (ik kan komen) wordt "gelemiyorum" (ik kan niet komen).',
  },
  'tr-g12': {
    why: 'De Geniş Zaman (Aorist: -r/-ar/-er/-ır) is de "brede tijd" van het Turks: hij geldt voor gisteren, vandaag én morgen. Hij wordt gebruikt voor algemene waarheden, karaktertrekken, gewoontes én beleefde verzoeken.',
    nlVsTr: 'In het Nederlands vragen we beleefd met "Zou u... kunnen?". In het Turks klinkt de Geniş Zaman ("Bakar mısınız?", "Yardım eder misiniz?") direct warm en respectvol — terwijl -iyor in een verzoek vaak te ongeduldig klinkt.',
    commonTrap: 'De ontkenning van Geniş Zaman is bijzonder: -mez/-maz (en bij "ik": -mem/-mam, bij "wij": -meyiz/-mayız). Dus "içerim" (ik drink) → "içmem" (ik drink niet).',
  },
  'tr-g13': {
    why: 'Met Emir (gebiedend), İstek (wensvorm: laten we...) en Koşul (voorwaarde: als...) stap je over van feiten naar intenties, voorstellen en hypothetische situaties. Vooral "-elim/-alım" hoor je de hele dag door in Turkije.',
    nlVsTr: 'Het Nederlands gebruikt "Laten we gaan" of "Als je komt, ...". Het Turks vat dat samen in één werkwoordsvorm: "Gidelim!" (Laten we gaan) en "Gelirsen..." (Als je komt...).',
    commonTrap: 'Zet bij de voorwaardelijke wijs (-se/-sa) de persoonsuitgang helemaal aan het eind: gel-ir-se-n (als jij komt), gel-ir-se-k (als wij komen).',
  },
  'tr-g14': {
    why: 'De -miş tijd is een uniek cognitief kenmerk van het Turks (evidentialiteit): de taal dwingt je om bij elk verhaal over het verleden aan te geven hoe je het weet. Zag je het met eigen ogen (-di), of hoorde je het van iemand, concludeerde je het achteraf of gebeurde het verrassend (-miş)?',
    nlVsTr: 'Het Nederlands drukt dit uit met losse woorden ("blijkbaar", "naar het schijnt", "schijnt te hebben"). Het Turks verpakt die broncheck direct in de werkwoordstijd zelf — daarom beginnen sprookjes altijd met "Bir varmış, bir yokmuş"!',
    commonTrap: 'Gebruik -miş niet als je iets bewust zelf hebt gedaan! "Dün sinemaya gitmişim" klinkt alsof je slaapwandelde of het zelf pas achteraf hoorde.',
  },
  'tr-g16': {
    why: 'Omdat het Turks alles achteraan het woord plaatst (head-final structuur), heeft het geen voorzetsels maar achterzetsels (postposities) zoals için, gibi, kadar, önce, sonra en rağmen. Sommige achterzetsels eisen daarbij een vaste naamval op het woord ervoor.',
    nlVsTr: 'Nederlands: "voor jou", "na het eten", "ondanks de regen". Turks spiegelt de volgorde precies om: "senin için", "yemekten sonra", "yağmura rağmen".',
    commonTrap: 'Let op de verplichte naamval! "önce" en "sonra" eisen -den/-dan (senden önce = vóór jou), terwijl "göre" en "rağmen" -e/-a eisen (bana göre = volgens mij).',
  },
  'tr-g15': {
    why: 'Werkwoordslagen (Çatı) zijn de Lego-blokjes van het Turks: je stapelt betekenislagen op één enkele stam. Zo maak je van één basiswoord direct een passieve ("worden"), causatieve ("laten doen") of wederkerige ("elkaar") variant.',
    nlVsTr: 'Nederlands heeft aparte hulpwerkwoorden nodig ("begrijpen" → "elkaar begrijpen" → "begrepen worden"). Turks plakt gewoon blokjes aan de stam: anla → anlaş → anlaşıl!',
    commonTrap: 'Let op de volgorde als je lagen stapelt: eerst wederkerig/causatief, en pas daarna passief, ontkenning, tijd en persoon (bijv. yaptır-ıl-dı = het werd laten doen).',
  },
  'tr-g17': {
    why: 'Met samengestelde tijden (Birleşik Zamanlar) combineer je een hoofdtijd (-iyor, -ecek, -miş, -r) met een tweede laag (-di = verhaal in het verleden, -miş = van horen zeggen, -se = als). Zo schilder je subtiele tijdslijnen zoals "ik was net aan het..." of "ik was van plan om...".',
    nlVsTr: 'Net zoals het Nederlands "ik was aan het gaan" (gidiyordum) of "ik zou eigenlijk gaan" (gidecektim) gebruikt om achtergrond in een verhaal te geven, doet het Turks dat door simpelweg -du/-dı achter de eerste tijd te plakken.',
    commonTrap: 'Houd de twee lagen in gedachten: de eerste laag geeft het aspect (bezig / plan / gewoonte), de tweede laag (-di) zet het hele plaatje in het verleden.',
  },
  'tr-g10': {
    why: 'Het Turks gebruikt nauwelijks bijzin-voegwoorden zoals "die/dat/terwijl/omdat". In plaats daarvan verandert het een werkwoord in een bijvoeglijk naamwoord (deelwoord: -en, -dik) of bijwoord (gerundium: -ken, -ince, -erek, -meden) en zet het hele blok vóór het hoofdwoord.',
    nlVsTr: 'Nederlands bouwt naar rechts ("De man die daar loopt"). Turks bouwt naar links ("Orada yürüyen adam" = de daar-lopende man). Zie het deelwoord als één groot bijvoeglijk naamwoord!',
    commonTrap: 'Gebruik -en/-an wanneer het zelfstandig naamwoord zelf de doener is ("gelen adam" = de man die komt), en -dik + bezit wanneer iemand anders de doener is ("okuduğum kitap" = het boek dat ik lees).',
  },
  'tr-g18': {
    why: 'Om complexe redeneringen en indirecte rede ("Hij zei dat...") vloeiend te formuleren, koppelt het Turks voegwoorden (hem... hem..., oysa, mademki) aan de -dik/-ecek nominale bijzinnen. Zo wordt een hele zin een zelfstandig naamwoord dat als voorwerp bij "söyledi" (hij zei) kan staan.',
    nlVsTr: 'In het Nederlands zeg je "Hij zei dat hij morgen komt". In het Turks verpak je "hij komt morgen" in een bezitsvorm: "Yarın geleceğini söyledi" (Letterlijk: Zijn-morgen-komen zei hij).',
    commonTrap: 'Kies -diğini voor heden/verleden ("geldiğini" = dat hij kwam/komt) en -eceğini voor de toekomst ("geleceğini" = dat hij zal komen)!',
  },

  // ============================================
  // NEDERLANDSE GRAMMATICA (TR-interface) — 21 lessen
  // ============================================
  'nl-g1': {
    why: 'Hollandaca bir Cermen dilidir ve Türkçeden farklı olarak birçok ünlü kombinasyonu (ikili ünlüler) içerir. Özellikle ui, eu, ij ve oe sesleri Türkçede birebir yoktur; bu yüzden kulak eğitimi baştan çok önemlidir.',
    nlVsTr: 'Türkçede her harf tek bir ses verir. Hollandacada ise iki harf yan yana gelip yepyeni bir ses oluşturur: oe = "u", ie = "i", ij/ei = "ey", g/ch = boğazdan yumuşak hırıltılı "h".',
    commonTrap: '"g" harfini Türkçedeki gibi sert "g" okuma ve "w" harfini hafifçe üst dişini alt dudağına değdirerek yumuşak "v" gibi söyle!',
  },
  'nl-g2': {
    why: 'Hollandacada bir ünlünün UZUN mu yoksa KISA mı olduğu kelimenin anlamını tamamen değiştirir (örneğin "maan" = ay, "man" = adam). Yazım kuralları da bu uzun/kısa ayrımını korumak için tasarlanmıştır.',
    nlVsTr: 'Türkçede hece yapısı çok düzenlidir ve ünlü uzunluğu anlamı nadiren değiştirir. Hollandacada açık hecede tek ünlü uzun okunur (ma-nen), kapalı hecede kısa kalması için ünsüz çift yazılır (man-nen)!',
    commonTrap: '"man" (adam) çoğul olunca "manen" değil "mannen" olur — çünkü tek "n" koyarsan "a" sesi uzar ve "aylar" (manen) anlamına gelir!',
  },
  'nl-g3': {
    why: 'Hollandacada isimlerin dilbilgisel cinsiyeti vardır: çoğu isim "de" alır (yaklaşık %75), nötr isimler ise "het" alır (%25). Bu sadece artikel değil; sıfatları (grote vs groot) ve işaret zamirlerini (deze vs dit) de doğrudan etkiler.',
    nlVsTr: 'Türkçede artikeller ve cinsiyet yoktur ("ev" sadece "ev"dir). Bu yüzden Hollandaca yeni bir isim öğrenirken kelimeyi tek başına değil, mutlaka "de tafel", "het huis" şeklinde blok halinde ezberlemek gerekir.',
    commonTrap: 'Harika bir ipucu: Küçültme eki (-je, -tje, -pje) alan TÜM kelimeler istisnasız "het" olur (het huisje, het kopje), tüm ÇOĞULLAR ise istisnasız "de" olur (de huizen)!',
  },
  'nl-g18': {
    why: 'Hollandacada çoğul yapmak için temel olarak -en veya -s kullanılır. Hangi ekin seçileceği kelimenin son hecesinin vurgusuna ve ses yapısına bağlıdır; ayrıca 2. dersteki uzun/kısa ünlü kuralı burada devreye girer.',
    nlVsTr: 'Türkçede çoğul tek ve çok kolay bir kuraldır (-ler/-lar). Hollandacada ise hem -en/-s seçimi hem de yazım uyumu vardır: boom → bomen (tek o), tas → tassen (çift s), auto → auto’s (kesme işaretli s).',
    commonTrap: 'Sesli harfle biten kelimelerde (auto, foto, café, taxi) okunuşun bozulmaması için kesme işaretiyle "-’s" yazılır: auto’s, foto’s!',
  },
  'nl-g4': {
    why: 'Hollandaca bir V2 (Verb-Second) dilidir: düz bir ana cümlede çekimli fiil her zaman 2. pozisyonda durur. Cümlenin başına zaman veya yer koyarsan (örneğin "Morgen..."), fiil 2. sıradaki koltuğunu bırakmaz ve özne fiilin arkasına geçer!',
    nlVsTr: 'Türkçede fiil her zaman cümlenin EN SONUNDADIR ("Ben yarın işe gidiyorum"). Hollandacada ise ana cümlede fiil 2. sıradadır: "Ik ga morgen naar werk" veya "Morgen ga ik naar werk".',
    commonTrap: 'Cümleye "Morgen" veya "Vandaag" ile başladığında "Morgen ik ga..." demek Türklerin en sık yaptığı hatadır! Doğrusu her zaman: "Morgen ga ik..." (fiil 2. sırada).',
  },
  'nl-g5': {
    why: 'Hollandacada şimdiki zaman (Presens) çok sadedir: fiil kökünü (stam) bulursun (infinitif eksi -en), "jij/hij/zij" için sadece "+t" eklersin, çoğullarda ise fiilin yalın halini (-en) kullanırsın.',
    nlVsTr: 'Türkçede her kişi için farklı ek ve ünlü uyumu vardır (-iyorum, -iyorsun, -iyor...). Hollandacada sadece 3 şekil vardır: stam (ik), stam+t (jij/hij), infinitif (wij/jullie/zij).',
    commonTrap: '"jij" fiilden SONRA gelirse (soru veya inversiyon: "Werk je?", "Morgen kom je") "+t" eki DÜŞER! "Komt je?" yanlış, "Kom je?" doğrudur.',
  },
  'nl-g11': {
    why: 'Hollandaca zamirler hem dilbilgisel cinsiyeti (hij/zij/het) hem de cümledeki görevi (özne: ik/hij, nesne: mij/hem, iyelik: mijn/zijn) ayırır. İşaret zamirleri de doğrudan de/het ayrımına bağlıdır.',
    nlVsTr: 'Türkçede "o" hem erkek, hem kadın hem de cansız varlıklar için kullanılır ve iyelik ek olarak kelimeye yapışır (kitabım). Hollandacada ise ayrı kelimelerle cinsiyet ve görev belirtilir: hij/hem/zijn vs zij/haar/haar.',
    commonTrap: '"deze/die" her zaman de-kelimeleri ve çoğullar içindir ("deze tafel"), "dit/dat" ise sadece tekil het-kelimeleri içindir ("dit huis")!',
  },
  'nl-g6': {
    why: 'Hollandacada olumsuzluk ikiye ayrılır: belirli şeyleri, fiilleri ve sıfatları olumsuz yapmak için "niet", belirsiz veya sayılamayan isimleri ("een ..." / "su, zaman, para") olumsuz yapmak için ise "geen" kullanılır.',
    nlVsTr: 'Türkçede fiile "-me/-ma" veya isme "değil / yok" ekleriz. Hollandacada "een + isim" yapısının olumsuzu asla "niet een" değildir; doğrudan "geen" olur ("Ik heb geen auto" = Arabam yok).',
    commonTrap: 'Belirli bir nesneden bahsediyorsan ("mijn auto", "de film") "geen" değil "niet" kullanılır: "Ik zie mijn sleutel niet."',
  },
  'nl-g7': {
    why: 'Hollandacada soru sormak için ek eklenmez; cümledeki V2 yapısı tersine çevrilir (inversiyon). Çekimli fiil 1. sıraya geçer, özne hemen arkasına gelir.',
    nlVsTr: 'Türkçede "mi/mı/mu/mü" soru eki cümleyi soruya çevirir ("Geliyor musun?"). Hollandacada soru eki yoktur; sadece fiil ile öznenin yerini değiştirirsin: "Kom je?"',
    commonTrap: 'Soru kelimesi (Waar, Wanneer, Hoe, Waarom) varsa, fiil yine hemen onun ardından 2. sırada gelir: "Waar woon je?" (Waar je woont DEĞİL!).',
  },
  'nl-g12': {
    why: 'Bir sıfat ismin önüne geldiğinde (de grote hond) Hollandacada neredeyse her zaman "-e" eki alır. Bunun tek bir istisnası vardır: "een" (belirsiz) + tekil "het"-kelimesi! İşte o zaman "-e" düşer.',
    nlVsTr: 'Türkçede sıfatlar hiç değişmez ("büyük köpek", "büyük ev"). Hollandacada "het huis" belirsiz olduğunda "een groot huis" olur ama belirli olunca yine "het grote huis" olur!',
    commonTrap: 'Ezber formülü: "een + het-kelimesi = -e YOK" (een groot huis, een mooi boek). Diğer neredeyse tüm durumlarda sıfat "-e" alır!',
  },
  'nl-g13': {
    why: 'Hollandaca yer, yön ve zaman ilişkilerini isimlerin sonuna ek koyarak değil, bağımsız edatlarla (in, op, aan, bij, naar, voor, over) kurar. Her edatın mekansal bir mantığı vardır ama bazı kalıplar kültüreldir.',
    nlVsTr: 'Türkçede tek bir "-de/-da" eki (evde, okulda, trende, masada) hepsini karşılar. Hollandacada ise mekanın şekline göre değişir: in de trein, op school, aan tafel, bij de dokter!',
    commonTrap: 'Türkçeden birebir çeviri yapıp her şeye "in" deme! "Op school" (okulda), "op werk" (işte), "op straat" (sokakta) ve "aan tafel" (masada) kalıplarını blok halinde öğren.',
  },
  'nl-g9': {
    why: 'Modal fiiller (kunnen, willen, moeten, mogen) ve ayrılabilen fiiller (opbellen, meenemen, thuiskomen) Hollandacanın "kıskaç" (tang) yapısını kullanır: çekimli kısım 2. sırada, ana fiil veya ön ek en sonda durur!',
    nlVsTr: 'Türkçede "arayabilirim" veya "geri dönüyorum" tek blok halindedir. Hollandacada cümle ikiye açılır: "Ik bel je morgen op" (op en sona gider) ve "Ik kan morgen komen" (komen en sona gider).',
    commonTrap: 'Ayrılabilen fiillerde ön eki (op, aan, uit, mee, terug) cümlenin en sonuna atmayı unutma! "Ik opbel je" yanlış, "Ik bel je op" doğrudur.',
  },
  'nl-g19': {
    why: '"Om... te + infinitif" yapısı bir amaç bildirir ("ekmek almak için"). Ayrıca proberen, vergeten, beginnen gibi birçok fiil kendisinden sonra gelen ikinci fiili "te" ile bağlar — ama modal fiiller asla "te" almaz!',
    nlVsTr: 'Türkçedeki "-mek için" kalıbı Hollandacada "om ... te + fiil" olur ve cümlenin sonuna yerleşir: "Ik ga naar de winkel om brood te kopen."',
    commonTrap: 'Modal fiillerden (kan, wil, moet, mag, ga) sonra ASLA "te" kullanma! "Ik kan te komen" yanlış, "Ik kan komen" doğru; ama "Ik probeer te komen" doğrudur!',
  },
  'nl-g20': {
    why: 'Karşılaştırmalarda Hollandaca eşitlik ("even ... als") ile farklılık ("groter dan") arasında net bir çizgi çeker. Dönüşlü fiillerde (zich voelen, zich haasten) ise eylemin özneye döndüğünü göstermek için "me/je/zich/ons" zamiri gerekir.',
    nlVsTr: 'Türkçede "-den daha büyük" ve dönüşlü ek ("hazırlanmak, hissetmek") kelimeye eklenir. Hollandacada ise "dan" (farklıysa) vs "als" (eşitse) ve ayrı bir "zich" zamiri kullanılır.',
    commonTrap: 'Günlük konuşmada bazı Hollandalılar bile karıştırsa da doğru kural şudur: "-er" varsa "dan" (groter dan), "even" varsa "als" (even groot als)!',
  },
  'nl-g8': {
    why: 'Perfectum (ik heb gewerkt / ik ben gegaan) Hollandacada günlük konuşmanın en temel geçmiş zamanıdır. Tamamlanmış bir olayı veya sonucu vurgular. Yardımcı fiil olarak çoğu zaman "hebben", hareket veya durum değişiminde "zijn" kullanılır.',
    nlVsTr: 'Türkçedeki "-di’li geçmiş" gibi çalışır ama iki parçadan oluşur: yardımcı fiil 2. sırada, "ge-" ile başlayan geçmiş zaman ortacı en sonda durur ("Ik heb gisteren gewerkt").',
    commonTrap: '"’t kofschip / ’t fokschaap" kuralını hatırla: kök t, k, f, s, ch, p harflerinden biriyle bitiyorsa sonu "-t" (gewerkt), diğerlerinde "-d" (gewoond) olur!',
  },
  'nl-g14': {
    why: 'Imperfectum (ik werkte, ik was, ik ging) hikaye anlatmak, geçmişteki bir durumu veya alışkanlığı betimlemek için kullanılır. Perfectum "ne oldu?" sorusuna, Imperfectum ise "o sırada ortam nasıldı / ne yapardım?" sorusuna cevap verir.',
    nlVsTr: 'Türkçedeki "-iyordum / -erdim" (hikaye zamanı) hissine çok yakındır. Özellikle "was" (idim), "had" (sahiptim) ve "wilde/kon" gibi fiiller günlük hayatta neredeyse hep Imperfectum ile kullanılır.',
    commonTrap: 'Düzenli fiillerde yine ’t kofschip geçerlidir: kök sert ünsüzle bitiyorsa -te/-ten (werkte), değilse -de/-den (woonde). "Ik heb geweest" demek yerine doğal olarak "Ik was" de!',
  },
  'nl-g15': {
    why: 'Hollandacada fiilden sonra gelen ögelerin sırası rastgele değildir: standart akış T-M-P (Tijd = Zaman, Manier = Nasıl, Plaats = Yer) şeklindedir. Ayrıca yardımcı fiil ile ana fiil arasına tüm bu bilgiler kıskaç gibi girer (tangconstructie).',
    nlVsTr: 'Türkçede vurguya göre ögelerin yerini oldukça özgürce kaydırabiliriz. Hollandacada ise "Ik ga morgen (T) met de trein (M) naar Utrecht (P)" sırası kulağa en doğal gelen iskelettir.',
    commonTrap: 'Yeri (naar Utrecht) zamanın (morgen) önüne koyma! Zaman neredeyse her zaman ilk sırada gelir: önce NE ZAMAN, sonra NASIL, en son NEREYE.',
  },
  'nl-g10': {
    why: 'Yan cümle bağlaçları (omdat, dat, als, terwijl, hoewel) Hollandacada V2 kuralını anında durdurur ve cümledeki tüm fiilleri en sona iter!',
    nlVsTr: 'Türkçe konuşanlar için muhteşem bir sürpriz: Hollandaca yan cümleler tam olarak Türkçe gibi FİİL EN SONDA (SOV) kurulur! "...omdat ik vandaag thuis blijf" = "...çünkü bugün evde kalıyorum".',
    commonTrap: 'Bağlaçlar ikiye ayrılır: "en, maar, want, of" kelime sırasını BOZMAZ ("want ik ben moe"), ama "omdat, dat, als, terwijl, hoewel" fiili mutlaka en sona atar ("omdat ik moe ben")!',
  },
  'nl-g21': {
    why: 'İlgi cümleleri (die, dat, waar) bir ismi arkadan tanımlar ("orada yürüyen adam" → "de man die daar loopt"). İlgi zamiri doğrudan ismin de/het cinsiyetine göre seçilir ve bir yan cümle olduğu için fiili en sona gönderir.',
    nlVsTr: 'Türkçede niteleme her zaman ismin ÖNÜNDE gelir ("okuduğum kitap"). Hollandacada ise isim önce söylenir, açıklama arkasına eklenir: "het boek dat ik lees".',
    commonTrap: 'de-kelimeleri ve tüm çoğullar için "die", sadece tekil het-kelimeleri için "dat", yerler için "waar" kullanılır: "de stad waar ik woon".',
  },
  'nl-g16': {
    why: '"Er" Hollandacanın en ünlü ve en çok yönlü küçük kelimesidir. Dört farklı görevi tek başına üstlenir: varlık bildirir (Er is een probleem), yer tutar (Ik woon er), sayı belirtir (Ik heb er drie) ve edatlarla birleşir (ermee, eraan, erover).',
    nlVsTr: 'Türkçede bu 4 işlev ayrı yapılardır ("var", "orada", "üç tane", "onunla"). Hollandaca cansız bir şeye edatla gönderme yaparken "met het" demez, onu "ermee"ye dönüştürür!',
    commonTrap: 'Asla "Ik praat over het" veya "Ik werk met het" deme — "het" cansız bir edatla birleşince otomatik olarak "erover" / "ermee" olur!',
  },
  'nl-g17': {
    why: 'Edilgen çatı (Passief: worden/zijn) eylemi yapan kişiden çok sonucun önemli olduğu durumlarda (haberler, iş hayatı, resmi yazılar) kullanılır. "Zou / zouden" ise Hollandacada nezaketin ve varsayımların anahtarıdır.',
    nlVsTr: 'Türkçedeki "-il/-in" edilgen eki Hollandacada "worden + geçmiş ortaç" (şu an yapılıyor: wordt gelezen) ve "zijn + geçmiş ortaç" (tamamlandı: is gelezen) ile kurulur. "Zou je...?" Türkçedeki "Rica etsem... yapar mısınız?" nezaketini verir.',
    commonTrap: 'Hollandacada doğrudan "Help mij!" demek kaba kaçabilir; "Zou je mij kunnen helpen?" (Bana yardım edebilir misin acaba?) cümlesi seni anında çok kibar ve akıcı gösterir!',
  },
};
