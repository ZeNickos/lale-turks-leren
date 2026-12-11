import { ConversationScenario } from './conversations';
import { LearningDirection } from '../types';

export interface ScenarioMeta {
  register: 'informal' | 'formal';
  dutchNpcName: string;
  trTitle: string;
  trSetting: string;
  goalNl: string;
  goalTr: string;
}

export const SCENARIO_META: Record<string, ScenarioMeta> = {
  'mini-voorstellen': {
    register: 'informal',
    dutchNpcName: 'Sanne',
    trTitle: 'Merhaba! Adın ne?',
    trSetting: 'YENİ KOMŞU',
    goalNl: 'Begroeten & naam (-ım/-ın)',
    goalTr: 'Selamlaşma & tanışma',
  },
  'mini-hobbys': {
    register: 'informal',
    dutchNpcName: 'Lotte',
    trTitle: 'Hobilerin neler?',
    trSetting: 'KAMPÜSTE SOHBET',
    goalNl: 'Hobby’s & leuk vinden',
    goalTr: 'Hobi & ilgi alanları',
  },
  'mini-huisdier': {
    register: 'informal',
    dutchNpcName: 'Bram',
    trTitle: 'Kedi mi, köpek mi?',
    trSetting: 'PARKTA SOHBET',
    goalNl: 'Dieren & bezit (var/yok)',
    goalTr: 'Evcil hayvanlar',
  },
  'mini-weer': {
    register: 'informal',
    dutchNpcName: 'Daan',
    trTitle: 'Hava Nasıl?',
    trSetting: 'SOKAKTA KISA SOHBET',
    goalNl: 'Weer & kleding kiezen',
    goalTr: 'Hava durumu sohbeti',
  },
  'mini-eten': {
    register: 'informal',
    dutchNpcName: 'Eva',
    trTitle: 'Ne Seviyorsun?',
    trSetting: 'ÖĞLE MOLASINDA',
    goalNl: 'Eten, drinken & smaak',
    goalTr: 'Yemek & içecek tercihi',
  },
  'mini-tijd': {
    register: 'informal',
    dutchNpcName: 'Thijs',
    trTitle: 'Saat Kaç?',
    trSetting: 'GÜNLÜK PLAN',
    goalNl: 'Tijd & afspreken',
    goalTr: 'Saat sorma & planlama',
  },
  bakkerij: {
    register: 'formal',
    dutchNpcName: 'Pieter',
    trTitle: 'Fırında',
    trSetting: 'HOLLANDA FIRININDA',
    goalNl: 'Bestellen & afrekenen',
    goalTr: 'Ekmek & kruvasan siparişi',
  },
  supermarkt: {
    register: 'formal',
    dutchNpcName: 'Noor',
    trTitle: 'Süpermarkette',
    trSetting: 'SÜPERMARKETTE',
    goalNl: 'Producten vinden & kassa',
    goalTr: 'Alışveriş & kasa',
  },
  'familie-praten': {
    register: 'informal',
    dutchNpcName: 'Sophie',
    trTitle: 'Ailem Hakkında',
    trSetting: 'KAHVE SOHBETİ',
    goalNl: 'Familie beschrijven',
    goalTr: 'Aileni anlatma',
  },
  'kleding-winkel': {
    register: 'formal',
    dutchNpcName: 'Anouk',
    trTitle: 'Mağazada Alışveriş',
    trSetting: 'GİYİM MAĞAZASINDA',
    goalNl: 'Maten, passen & betalen',
    goalTr: 'Beden sorma & deneme',
  },
  cafe: {
    register: 'formal',
    dutchNpcName: 'Bas',
    trTitle: 'Terasta / Kafede',
    trSetting: 'HOLLANDA TERASINDA',
    goalNl: 'Drankjes & rekening vragen',
    goalTr: 'Kafede sipariş & hesap',
  },
  kennismaken: {
    register: 'informal',
    dutchNpcName: 'Emma',
    trTitle: 'Tanışma',
    trSetting: 'ARKADAŞ ORTAMINDA',
    goalNl: 'Herkomst, werk & wonen',
    goalTr: 'Kendini detaylı tanıtma',
  },
  apotheek: {
    register: 'formal',
    dutchNpcName: 'Lucas',
    trTitle: 'Eczanede',
    trSetting: 'HOLLANDA ECZANESİNDE',
    goalNl: 'Klachten uitleggen (Siz/U)',
    goalTr: 'Sağlık & ilaç isteme',
  },
  'weg-vragen': {
    register: 'formal',
    dutchNpcName: 'Milan',
    trTitle: 'Yol Tarifi',
    trSetting: 'ŞEHİR MERKEZİNDE',
    goalNl: 'Richting vragen & OV',
    goalTr: 'Adres & istasyon sorma',
  },
  'hotel-checkin': {
    register: 'formal',
    dutchNpcName: 'Roos',
    trTitle: 'Otele Giriş',
    trSetting: 'OTEL RESEPSİYONUNDA',
    goalNl: 'Formeel inchecken (Siz/U)',
    goalTr: 'Resmi otele giriş',
  },
  'weekend-plannen': {
    register: 'informal',
    dutchNpcName: 'Jesse',
    trTitle: 'Hafta Sonu Planı',
    trSetting: 'ARKADAŞLA PLAN',
    goalNl: 'Voorstellen & afspreken',
    goalTr: 'Hafta sonu planı yapma',
  },
};

export function getScenarioMeta(scenario: ConversationScenario): ScenarioMeta {
  return (
    SCENARIO_META[scenario.id] || {
      register: scenario.level === 'A0' ? 'informal' : 'formal',
      dutchNpcName: 'Sanne',
      trTitle: scenario.turkishTitle,
      trSetting: scenario.turkishTitle.toLocaleUpperCase('tr-TR'),
      goalNl: scenario.description,
      goalTr: scenario.turkishTitle,
    }
  );
}

/**
 * Naturalizes Dutch dialogue lines for Turkish learners (tr-nl):
 * - Replaces Turkish NPC names with authentic Dutch names (Deniz -> Sanne, Ahmet -> Pieter, etc.)
 * - Replaces literal Turkish translations with idiomatic everyday Dutch
 *   ("Eén thee alsjeblieft" -> "Een kopje thee, alsjeblieft", "lira" -> "euro", "simit" -> "croissant")
 */
export function localizeDutchDialogue(
  text: string,
  origNpcName: string,
  dutchNpcName: string
): string {
  let out = text;
  if (origNpcName && dutchNpcName && origNpcName !== dutchNpcName) {
    const escaped = origNpcName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    out = out.replace(new RegExp(`\\b${escaped}\\b`, 'g'), dutchNpcName);
  }
  // Naturalize literal Turkish-to-Dutch phrasing into authentic spoken Dutch!
  const replacements: [RegExp, string][] = [
    [/\bEén thee alsjeblieft\.?/gi, 'Een kopje thee, alsjeblieft.'],
    [/\bEén koffie alsjeblieft\.?/gi, 'Een kopje koffie, alsjeblieft.'],
    [/\bEén brood alsjeblieft\.?/gi, 'Mag ik een brood, alsjeblieft?'],
    [/\bEén kaartje alsjeblieft\.?/gi, 'Een kaartje, alsjeblieft.'],
    [/\btwee simit(s)?\b/gi, 'twee croissants'],
    [/\bwarme simits\b/gi, 'warme croissants'],
    [/\bsimit\b/gi, 'croissant'],
    [/\bvijftig lira\b/gi, 'vijf euro'],
    [/\b(\d+)\s*lira\b/gi, '$1 euro'],
    [/\bTurks café\b/gi, 'gezellig terras'],
    [/\bTurkse thee\b/gi, 'verse muntthee'],
  ];
  for (const [pattern, rep] of replacements) {
    out = out.replace(pattern, rep);
  }
  return out;
}

export function getLocalizedSpeakerLabel(
  scenario: ConversationScenario,
  direction: LearningDirection
): string {
  const meta = getScenarioMeta(scenario);
  if (direction === 'tr-nl') {
    // Turkish postposition rule: "{Name} İLE" (NEVER "İLE {Name}"!)
    return `${meta.dutchNpcName.toLocaleUpperCase('tr-TR')} İLE`;
  }
  return `MET ${scenario.npcName.toUpperCase()}`;
}

export function getLocalizedNpcName(
  scenario: ConversationScenario,
  direction: LearningDirection
): string {
  if (direction === 'tr-nl') {
    return getScenarioMeta(scenario).dutchNpcName;
  }
  return scenario.npcName;
}
