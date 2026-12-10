// Authentic Native Turkish TTS (local /api/tts proxy in dev, native iOS/browser tr-TR on static GitHub Pages)
// Strict single-channel concurrency lock so audio NEVER overlaps!

let activeAudio: HTMLAudioElement | null = null;
let speechRequestId = 0;
let proxyAvailable: boolean | null = null;
const clientBlobCache = new Map<string, string>();

function cleanTextForSpeech(text: string): string {
  return text
    .replace(/→/g, ', ')
    .replace(/\|/g, ', ')
    .replace(/\//g, ', ')
    .replace(/\([^)]*\)/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Immediately stops any currently playing audio or queued browser speech.
 */
export function stopSpeaking(): void {
  speechRequestId += 1;
  if (activeAudio) {
    activeAudio.onended = null;
    activeAudio.onerror = null;
    activeAudio.pause();
    activeAudio.currentTime = 0;
    activeAudio = null;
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

export async function speakTurkish(text: string, slow = false): Promise<void> {
  if (typeof window === 'undefined') return;

  const cleanText = cleanTextForSpeech(text);
  if (!cleanText) return;

  // Cancel any previous playback immediately and claim the active speech token
  stopSpeaking();
  const myRequestId = speechRequestId;

  const cacheKey = `${slow ? 'slow:' : 'norm:'}${cleanText}`;

  // Use local /api/tts proxy when running on localhost dev server
  if (isLocalDevHost() && proxyAvailable !== false) {
    try {
      let blobUrl = clientBlobCache.get(cacheKey);
      if (!blobUrl) {
        const res = await fetch(
          `./api/tts?text=${encodeURIComponent(cleanText)}&slow=${slow ? '1' : '0'}`
        );
        if (!res.ok) throw new Error('TTS proxy unavailable');
        const blob = await res.blob();
        if (myRequestId !== speechRequestId) return; // superseded while fetching
        blobUrl = URL.createObjectURL(blob);
        clientBlobCache.set(cacheKey, blobUrl);
        proxyAvailable = true;
      }

      if (myRequestId !== speechRequestId) return;

      await new Promise<void>((resolve) => {
        const audio = new Audio(blobUrl);
        audio.playbackRate = slow ? 0.85 : 1.0;
        activeAudio = audio;
        const finish = () => {
          if (activeAudio === audio) activeAudio = null;
          resolve();
        };
        audio.onended = finish;
        audio.onerror = finish;
        audio.play().catch(finish);
      });
      return;
    } catch {
      proxyAvailable = false;
      if (myRequestId !== speechRequestId) return;
    }
  }

  // Static hosting / iOS PWA / Offline fallback: native tr-TR speechSynthesis
  // (On iOS Safari / macOS / Android this uses the built-in native Turkish voice!)
  await new Promise<void>((resolve) => {
    if (myRequestId !== speechRequestId || !('speechSynthesis' in window)) {
      resolve();
      return;
    }
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(cleanText);
    utterance.lang = 'tr-TR';
    utterance.rate = slow ? 0.68 : 0.92;
    utterance.pitch = 1.0;

    const voices = window.speechSynthesis.getVoices();
    const turkishVoice =
      voices.find((v) => v.lang.toLowerCase() === 'tr-tr') ||
      voices.find((v) => v.lang.toLowerCase().startsWith('tr')) ||
      voices.find((v) => v.name.toLowerCase().includes('turkish'));

    if (turkishVoice) {
      utterance.voice = turkishVoice;
    }

    utterance.onend = () => resolve();
    utterance.onerror = () => resolve();
    window.speechSynthesis.speak(utterance);
  });
}

export function isSpeechRecognitionSupported(): boolean {
  if (typeof window === 'undefined') return false;
  return Boolean(
    (window as unknown as Record<string, unknown>).SpeechRecognition ||
      (window as unknown as Record<string, unknown>).webkitSpeechRecognition
  );
}

// Normalize Turkish text for fair beginner comparison
export function normalizeTurkish(str: string): string {
  return str
    .toLocaleLowerCase('tr-TR')
    .replace(/ğ/g, 'g')
    .replace(/ü/g, 'u')
    .replace(/ş/g, 's')
    .replace(/ı/g, 'i')
    .replace(/ö/g, 'o')
    .replace(/ç/g, 'c')
    .replace(/[^a-z0-9\s]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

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
  spoken: string
): PronunciationResult {
  const normTarget = normalizeTurkish(target);
  const normSpoken = normalizeTurkish(spoken);

  if (!normSpoken) {
    return {
      transcript: spoken,
      score: 0,
      passed: false,
      feedback: 'Ik hoorde je nog niet helemaal. Probeer het gerust nog een keer!',
    };
  }

  if (normTarget === normSpoken || normSpoken.includes(normTarget)) {
    return {
      transcript: spoken,
      score: 100,
      passed: true,
      feedback: 'Harika! (Geweldig!) Je uitspraak klonk echt super!',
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
      feedback: 'Çok güzel! (Heel goed!) Bijna helemaal perfect uitgesproken.',
    };
  }

  if (score >= 45) {
    return {
      transcript: spoken,
      score,
      passed: false,
      feedback: 'Je bent er bijna! Luister nog een keer langzaam en probeer opnieuw.',
    };
  }

  return {
    transcript: spoken,
    score,
    passed: false,
    feedback: 'Nog even oefenen — luister eerst naar de langzame uitspraak en spreek rustig na.',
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

  const normInput = normalizeTurkish(trimmed);
  let bestScore = 0;
  let bestTarget = acceptedAnswers[0] || '';
  let exactDiacritics = false;

  for (const target of acceptedAnswers) {
    const normTarget = normalizeTurkish(target);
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
