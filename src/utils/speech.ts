// Bilingual Native TTS (Turkish 'tr' & Dutch 'nl') — direct MP3 on GitHub Pages/iOS, local /api/tts in dev
// Single reusable Audio element + strict request ID lock so audio NEVER overlaps!

let sharedAudio: HTMLAudioElement | null = null;
let speechRequestId = 0;

export type TtsLang = 'tr' | 'nl';

function getSharedAudio(): HTMLAudioElement {
  if (!sharedAudio) {
    sharedAudio = new Audio();
    sharedAudio.preload = 'auto';
  }
  return sharedAudio;
}

function cleanTextForSpeech(text: string): string {
  return text
    .replace(/→/g, ', ')
    .replace(/\|/g, ', ')
    .replace(/\//g, ', ')
    .replace(/\([^)]*\)/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

export function isIosDevice(): boolean {
  if (typeof navigator === 'undefined') return false;
  const ua = navigator.userAgent || '';
  return (
    /iPad|iPhone|iPod/.test(ua) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)
  );
}

// Isolated per-tap SpeechRecognition manager!
// On iOS Safari, calling .stop() leaves the page's WebKit SpeechRecognition state stuck.
// Spawning a clean hidden same-origin iframe per tap gives iOS a fresh Window/Document context
// so you can start, stop, and start again cleanly without keeping the mic permanently open!
// eslint-disable-next-line @typescript-eslint/no-explicit-any
let activeRecognition: any = null;
let activeIframe: HTMLIFrameElement | null = null;

export function destroyActiveRecognition(): void {
  if (activeRecognition) {
    try {
      activeRecognition.onstart = null;
      activeRecognition.onresult = null;
      activeRecognition.onerror = null;
      activeRecognition.onend = null;
      activeRecognition.stop();
    } catch {
      // ignore
    }
    activeRecognition = null;
  }
  if (activeIframe) {
    try {
      activeIframe.remove();
    } catch {
      // ignore
    }
    activeIframe = null;
  }
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function createFreshRecognition(lang: string): any | null {
  if (typeof window === 'undefined') return null;
  destroyActiveRecognition();

  // On iOS, spin up a clean hidden same-origin iframe so WebKit gets a brand-new SpeechRecognition context
  if (isIosDevice() && typeof document !== 'undefined' && document.body) {
    try {
      const iframe = document.createElement('iframe');
      iframe.style.cssText = 'position:fixed;width:0;height:0;border:0;opacity:0;pointer-events:none;';
      iframe.setAttribute('aria-hidden', 'true');
      document.body.appendChild(iframe);
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const win = iframe.contentWindow as any;
      const Ctor = win?.SpeechRecognition || win?.webkitSpeechRecognition;
      if (Ctor) {
        activeIframe = iframe;
        const rec = new Ctor();
        rec.lang = lang;
        rec.interimResults = true;
        rec.continuous = false;
        rec.maxAlternatives = 3;
        activeRecognition = rec;
        return rec;
      }
      iframe.remove();
    } catch {
      // fallback to main window
    }
  }

  const Ctor =
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
  if (!Ctor) return null;
  const rec = new Ctor();
  rec.lang = lang;
  rec.interimResults = true;
  rec.continuous = false;
  rec.maxAlternatives = 3;
  activeRecognition = rec;
  return rec;
}

export function stopSharedRecognition(): void {
  destroyActiveRecognition();
}

export function stopSpeaking(): void {
  speechRequestId += 1;
  if (sharedAudio) {
    sharedAudio.onended = null;
    sharedAudio.onerror = null;
    try {
      sharedAudio.pause();
      sharedAudio.currentTime = 0;
    } catch {
      // ignore
    }
  }
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    window.speechSynthesis.cancel();
  }
}

function isLocalDevHost(): boolean {
  if (typeof window === 'undefined') return false;
  const host = window.location.hostname;
  return host === 'localhost' || host === '127.0.0.1';
}

function buildDirectTtsUrl(text: string, lang: TtsLang, slow: boolean): string {
  const speed = slow ? '0.24' : '1';
  const q = encodeURIComponent(text.slice(0, 190));
  return `https://translate.google.com/translate_tts?ie=UTF-8&tl=${lang}&client=tw-ob&ttsspeed=${speed}&q=${q}`;
}

function fallbackSpeechSynthesis(
  cleanText: string,
  lang: TtsLang,
  slow: boolean,
  myRequestId: number
): Promise<void> {
  const bcp47 = lang === 'nl' ? 'nl-NL' : 'tr-TR';
  return new Promise<void>((resolve) => {
    if (myRequestId !== speechRequestId || !('speechSynthesis' in window)) {
      resolve();
      return;
    }
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(cleanText);
    utterance.lang = bcp47;
    utterance.rate = slow ? 0.68 : 0.92;
    utterance.pitch = 1.0;

    const voices = window.speechSynthesis.getVoices();
    const match =
      voices.find((v) => v.lang.toLowerCase() === bcp47.toLowerCase()) ||
      voices.find((v) => v.lang.toLowerCase().startsWith(lang));
    if (match) utterance.voice = match;

    utterance.onend = () => resolve();
    utterance.onerror = () => resolve();
    window.speechSynthesis.speak(utterance);
  });
}

export function speakText(
  text: string,
  lang: TtsLang = 'tr',
  slow = false
): Promise<void> {
  if (typeof window === 'undefined') return Promise.resolve();

  const cleanText = cleanTextForSpeech(text);
  if (!cleanText) return Promise.resolve();

  stopSpeaking();
  const myRequestId = speechRequestId;

  const audioUrl = isLocalDevHost()
    ? `./api/tts?lang=${lang}&text=${encodeURIComponent(cleanText)}&slow=${slow ? '1' : '0'}`
    : buildDirectTtsUrl(cleanText, lang, slow);

  return new Promise<void>((resolve) => {
    if (typeof navigator !== 'undefined' && navigator.onLine === false) {
      fallbackSpeechSynthesis(cleanText, lang, slow, myRequestId).then(resolve);
      return;
    }

    const audio = getSharedAudio();
    let settled = false;

    const finish = () => {
      if (settled) return;
      settled = true;
      audio.onended = null;
      audio.onerror = null;
      resolve();
    };

    const handleFallback = () => {
      if (settled) return;
      settled = true;
      audio.onended = null;
      audio.onerror = null;
      if (myRequestId !== speechRequestId) {
        resolve();
        return;
      }
      fallbackSpeechSynthesis(cleanText, lang, slow, myRequestId).then(resolve);
    };

    audio.onended = finish;
    audio.onerror = handleFallback;
    audio.src = audioUrl;
    audio.playbackRate = slow ? 0.85 : 1.0;

    const playPromise = audio.play();
    if (playPromise && typeof playPromise.catch === 'function') {
      playPromise.catch(() => handleFallback());
    }
  });
}

export function speakTurkish(text: string, slow = false): Promise<void> {
  return speakText(text, 'tr', slow);
}

export function isSpeechRecognitionSupported(): boolean {
  if (typeof window === 'undefined') return false;
  return Boolean(
    (window as unknown as Record<string, unknown>).SpeechRecognition ||
      (window as unknown as Record<string, unknown>).webkitSpeechRecognition
  );
}

export function normalizeText(str: string): string {
  return str
    .toLocaleLowerCase('tr-TR')
    .replace(/ğ/g, 'g')
    .replace(/ü/g, 'u')
    .replace(/ş/g, 's')
    .replace(/ı/g, 'i')
    .replace(/ö/g, 'o')
    .replace(/ç/g, 'c')
    .replace(/[ëéèê]/g, 'e')
    .replace(/[ïíî]/g, 'i')
    .replace(/[äáà]/g, 'a')
    .replace(/[^a-z0-9\s]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

export const normalizeTurkish = normalizeText;

function levenshtein(a: string, b: string): number {
  const matrix: number[][] = [];
  for (let i = 0; i <= b.length; i++) matrix[i] = [i];
  for (let j = 0; j <= a.length; j++) matrix[0][j] = j;

  for (let i = 1; i <= b.length; i++) {
    for (let j = 1; j <= a.length; j++) {
      if (b.charAt(i - 1) === a.charAt(j - 1)) {
        matrix[i][j] = matrix[i - 1][j - 1];
      } else {
        matrix[i][j] = Math.min(
          matrix[i - 1][j - 1] + 1,
          matrix[i][j - 1] + 1,
          matrix[i - 1][j] + 1
        );
      }
    }
  }
  return matrix[b.length][a.length];
}

export interface PronunciationResult {
  transcript: string;
  score: number;
  passed: boolean;
  feedback: string;
}

export function evaluatePronunciation(
  target: string,
  spoken: string,
  uiLang: 'nl' | 'tr' = 'nl'
): PronunciationResult {
  const normTarget = normalizeText(target);
  const normSpoken = normalizeText(spoken);

  if (!normSpoken) {
    return {
      transcript: spoken,
      score: 0,
      passed: false,
      feedback:
        uiLang === 'tr'
          ? 'Seni henüz tam duyamadım. Tekrar dene!'
          : 'Ik hoorde je nog niet helemaal. Probeer het gerust nog een keer!',
    };
  }

  if (normTarget === normSpoken || normSpoken.includes(normTarget)) {
    return {
      transcript: spoken,
      score: 100,
      passed: true,
      feedback:
        uiLang === 'tr'
          ? 'Geweldig! (Harika!) Telaffuzun gerçekten süperdi!'
          : 'Harika! (Geweldig!) Je uitspraak klonk echt super!',
    };
  }

  const distance = levenshtein(normTarget, normSpoken);
  const maxLen = Math.max(normTarget.length, normSpoken.length);
  const score = Math.max(0, Math.round((1 - distance / maxLen) * 100));

  if (score >= 72) {
    return {
      transcript: spoken,
      score,
      passed: true,
      feedback:
        uiLang === 'tr'
          ? 'Heel goed! (Çok iyi!) Neredeyse kusursuz söyledin.'
          : 'Çok güzel! (Heel goed!) Bijna helemaal perfect uitgesproken.',
    };
  }

  if (score >= 45) {
    return {
      transcript: spoken,
      score,
      passed: false,
      feedback:
        uiLang === 'tr'
          ? 'Çok yaklaştın! Yavaş dinle ve tekrar dene.'
          : 'Je bent er bijna! Luister nog een keer langzaam en probeer opnieuw.',
    };
  }

  return {
    transcript: spoken,
    score,
    passed: false,
    feedback:
      uiLang === 'tr'
        ? 'Biraz daha pratik — önce yavaş telaffuzu dinle ve sakince tekrar et.'
        : 'Nog even oefenen — luister eerst naar de langzame uitspraak en spreek rustig na.',
  };
}

export function evaluateTurkishResponse(
  userInput: string,
  acceptedAnswers: string[]
): { passed: boolean; score: number; matchedExpected: string; exactDiacritics: boolean } {
  const trimmed = userInput.trim();
  if (!trimmed) {
    return {
      passed: false,
      score: 0,
      matchedExpected: acceptedAnswers[0] || '',
      exactDiacritics: false,
    };
  }

  const normInput = normalizeText(trimmed);
  let bestScore = 0;
  let bestTarget = acceptedAnswers[0] || '';
  let exactDiacritics = false;

  for (const target of acceptedAnswers) {
    const normTarget = normalizeText(target);
    if (!normTarget) continue;

    if (normInput === normTarget || normInput.includes(normTarget)) {
      bestScore = 100;
      bestTarget = target;
      exactDiacritics =
        trimmed.toLocaleLowerCase('tr-TR').replace(/[.,!?]/g, '').trim() ===
        target.toLocaleLowerCase('tr-TR').replace(/[.,!?]/g, '').trim();
      break;
    }

    const dist = levenshtein(normInput, normTarget);
    const maxLen = Math.max(normInput.length, normTarget.length);
    const score = Math.max(0, Math.round((1 - dist / maxLen) * 100));
    if (score > bestScore) {
      bestScore = score;
      bestTarget = target;
    }
  }

  return {
    passed: bestScore >= 74,
    score: bestScore,
    matchedExpected: bestTarget,
    exactDiacritics,
  };
}

export interface DiffChar {
  char: string;
  status: 'same' | 'wrong' | 'extra' | 'missing';
}

export interface TypingDiffResult {
  hasDifference: boolean;
  typedChars: DiffChar[];
  expectedChars: DiffChar[];
}

/**
 * Character-by-character Levenshtein alignment between what the learner typed
 * and the exact target spelling (case-insensitive, preserving Turkish/Dutch accents like ı/i, ş/s, ö/o).
 */
export function computeTypingDiff(typedRaw: string, expectedRaw: string): TypingDiffResult {
  const typed = typedRaw.trim().replace(/\s+/g, ' ');
  const expected = expectedRaw.trim().replace(/\s+/g, ' ');
  const a = Array.from(typed.toLocaleLowerCase('tr-TR'));
  const b = Array.from(expected.toLocaleLowerCase('tr-TR'));
  const aOrig = Array.from(typed);
  const bOrig = Array.from(expected);

  const m = a.length;
  const n = b.length;
  const dp: number[][] = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));
  for (let i = 0; i <= m; i++) dp[i][0] = i;
  for (let j = 0; j <= n; j++) dp[0][j] = j;

  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      if (a[i - 1] === b[j - 1]) {
        dp[i][j] = dp[i - 1][j - 1];
      } else {
        dp[i][j] = 1 + Math.min(dp[i - 1][j - 1], dp[i - 1][j], dp[i][j - 1]);
      }
    }
  }

  const typedChars: DiffChar[] = [];
  const expectedChars: DiffChar[] = [];
  let i = m;
  let j = n;
  let hasDifference = false;

  while (i > 0 || j > 0) {
    if (i > 0 && j > 0 && a[i - 1] === b[j - 1]) {
      typedChars.push({ char: aOrig[i - 1], status: 'same' });
      expectedChars.push({ char: bOrig[j - 1], status: 'same' });
      i--;
      j--;
    } else if (i > 0 && j > 0 && dp[i][j] === dp[i - 1][j - 1] + 1) {
      hasDifference = true;
      typedChars.push({ char: aOrig[i - 1], status: 'wrong' });
      expectedChars.push({ char: bOrig[j - 1], status: 'wrong' });
      i--;
      j--;
    } else if (i > 0 && dp[i][j] === dp[i - 1][j] + 1) {
      hasDifference = true;
      typedChars.push({ char: aOrig[i - 1], status: 'extra' });
      i--;
    } else {
      hasDifference = true;
      expectedChars.push({ char: bOrig[j - 1], status: 'missing' });
      j--;
    }
  }

  typedChars.reverse();
  expectedChars.reverse();

  return { hasDifference, typedChars, expectedChars };
}
