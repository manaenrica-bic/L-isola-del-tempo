/**
 * Gestione dell'audio sintetizzato (Web Audio API) e della voce naturale italiana.
 * Usa /api/tts quando disponibile e attiva automaticamente la miglior voce naturale
 * italiana del browser (Google / Neural / Enhanced) senza distorsioni metalliche.
 */

import { setMusicDucked, setMusicGlobalAudio } from './backgroundMusic';
import {
  MoroccanTranslation,
  translateToMoroccan,
} from './moroccanTranslator';

let audioCtx: AudioContext | null = null;
let audioEnabled = true;

let currentAudioElement: HTMLAudioElement | null = null;
let currentAbortController: AbortController | null = null;
let fallbackTimer: ReturnType<typeof setTimeout> | null = null;
let speechStatus: 'idle' | 'loading' | 'speaking' = 'idle';
let cachedItalianVoice: SpeechSynthesisVoice | undefined;

const VOICE_STORAGE_KEY = 'avventura_tempo_voice_uri';
const statusListeners = new Set<(status: 'idle' | 'loading' | 'speaking') => void>();
const voiceListListeners = new Set<() => void>();
const clientAudioCache = new Map<string, string>();
const MAX_CLIENT_CACHE = 60;

function notifySpeechStatus(next: 'idle' | 'loading' | 'speaking'): void {
  speechStatus = next;
  setMusicDucked(next !== 'idle');
  statusListeners.forEach((cb) => cb(next));
}

export function subscribeSpeechStatus(
  cb: (status: 'idle' | 'loading' | 'speaking') => void
): () => void {
  statusListeners.add(cb);
  cb(speechStatus);
  return () => {
    statusListeners.delete(cb);
  };
}

export function subscribeVoicesChanged(cb: () => void): () => void {
  voiceListListeners.add(cb);
  return () => {
    voiceListListeners.delete(cb);
  };
}

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const AudioCtxClass =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (AudioCtxClass) {
      audioCtx = new AudioCtxClass();
    }
  }
  if (audioCtx && audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {
      // Ignora se l'audio non è ancora stato sbloccato dall'interazione
    });
  }
  return audioCtx;
}

export function setAudioEnabled(enabled: boolean): void {
  audioEnabled = enabled;
  setMusicGlobalAudio(enabled);
  if (!enabled) {
    stopSpeaking();
  }
}

export function isAudioEnabled(): boolean {
  return audioEnabled;
}

/** Suona una nota morbida con attacco e rilascio vellutati */
function playTone(
  freq: number,
  duration: number,
  type: OscillatorType = 'sine',
  startTimeOffset = 0,
  volume = 0.11
): void {
  if (!audioEnabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime + startTimeOffset;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);

  gain.gain.setValueAtTime(0.001, now);
  gain.gain.linearRampToValueAtTime(volume, now + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

  osc.connect(gain);
  gain.connect(ctx.destination);

  osc.start(now);
  osc.stop(now + duration + 0.02);
}

/** Suono delicato al click dei pulsanti */
export function playClick(): void {
  playTone(490, 0.06, 'sine', 0, 0.07);
}

/** Ticchettio leggero quando si spostano le lancette dell'orologio */
export function playTick(): void {
  playTone(720, 0.035, 'sine', 0, 0.05);
}

/** Melodia allegra per risposta esatta */
export function playSuccess(): void {
  playTone(523.25, 0.15, 'sine', 0, 0.12);
  playTone(659.25, 0.15, 'sine', 0.1, 0.12);
  playTone(783.99, 0.25, 'sine', 0.2, 0.13);
  playTone(1046.5, 0.34, 'sine', 0.32, 0.11);
}

/** Suono gentile e non punitivo per invitare a riprovare */
export function playGentleError(): void {
  playTone(330, 0.14, 'sine', 0, 0.09);
  playTone(293.66, 0.2, 'sine', 0.12, 0.08);
}

/** Fanfara festosa di fine livello / vittoria */
export function playVictory(): void {
  const notes = [
    { f: 523.25, t: 0, d: 0.14 },
    { f: 659.25, t: 0.11, d: 0.14 },
    { f: 783.99, t: 0.22, d: 0.14 },
    { f: 1046.5, t: 0.34, d: 0.22 },
    { f: 783.99, t: 0.52, d: 0.12 },
    { f: 1046.5, t: 0.65, d: 0.42 },
  ];
  notes.forEach((n) => playTone(n.f, n.d, 'sine', n.t, 0.12));
}

function base64ToAudioBlobUrl(base64: string, mimeType: string): string {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  const blob = new Blob([bytes], { type: mimeType || 'audio/mpeg' });
  return URL.createObjectURL(blob);
}

function storeClientCache(key: string, blobUrl: string): void {
  if (clientAudioCache.size >= MAX_CLIENT_CACHE) {
    const oldestKey = clientAudioCache.keys().next().value;
    if (oldestKey !== undefined) {
      const oldUrl = clientAudioCache.get(oldestKey);
      if (oldUrl) URL.revokeObjectURL(oldUrl);
      clientAudioCache.delete(oldestKey);
    }
  }
  clientAudioCache.set(key, blobUrl);
}

function playAudioUrl(url: string, signal: AbortSignal): Promise<void> {
  return new Promise((resolve, reject) => {
    if (signal.aborted) {
      reject(new Error('Aborted'));
      return;
    }

    const audio = new Audio(url);
    currentAudioElement = audio;

    const cleanup = () => {
      if (currentAudioElement === audio) {
        currentAudioElement = null;
      }
      signal.removeEventListener('abort', onAbort);
    };

    const onAbort = () => {
      audio.pause();
      audio.currentTime = 0;
      cleanup();
      notifySpeechStatus('idle');
      resolve();
    };

    signal.addEventListener('abort', onAbort);

    audio.onplay = () => notifySpeechStatus('speaking');
    audio.onended = () => {
      cleanup();
      notifySpeechStatus('idle');
      resolve();
    };
    audio.onerror = () => {
      cleanup();
      notifySpeechStatus('idle');
      reject(new Error('Audio playback failed'));
    };

    audio.play().catch((err) => {
      cleanup();
      notifySpeechStatus('idle');
      reject(err);
    });
  });
}

function scoreItalianVoice(v: SpeechSynthesisVoice): number {
  const name = v.name.toLowerCase();
  let score = 0;
  if (v.lang.toLowerCase() === 'it-it') score += 12;
  if (name.includes('natural') || name.includes('neural') || name.includes('wavenet')) {
    score += 60;
  }
  if (name.includes('google')) score += 50;
  if (name.includes('online') || name.includes('enhanced') || name.includes('premium')) {
    score += 40;
  }
  if (
    name.includes('isabella') ||
    name.includes('elsa') ||
    name.includes('alice') ||
    name.includes('federica') ||
    name.includes('paola') ||
    name.includes('diego') ||
    name.includes('siri')
  ) {
    score += 20;
  }
  if (!v.localService) score += 15;
  if (
    name.includes('espeak') ||
    name.includes('compact') ||
    name.includes('festival') ||
    name.includes('mbrola') ||
    name.includes('speechd')
  ) {
    score -= 60;
  }
  return score;
}

export function getAvailableItalianVoices(): SpeechSynthesisVoice[] {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return [];
  return window.speechSynthesis
    .getVoices()
    .filter((v) => v.lang.toLowerCase().startsWith('it'))
    .sort((a, b) => scoreItalianVoice(b) - scoreItalianVoice(a));
}

function scoreArabicVoice(v: SpeechSynthesisVoice): number {
  const name = v.name.toLowerCase();
  const lang = v.lang.toLowerCase();
  let score = 0;
  if (lang === 'ar-ma') score += 80;
  if (name.includes('morocc') || name.includes('maroc')) score += 60;
  if (name.includes('natural') || name.includes('neural') || name.includes('wavenet')) {
    score += 50;
  }
  if (name.includes('google')) score += 45;
  if (name.includes('online') || name.includes('enhanced') || name.includes('premium')) {
    score += 35;
  }
  if (name.includes('mouna') || name.includes('jamal') || name.includes('laila') || name.includes('salma')) {
    score += 20;
  }
  if (!v.localService) score += 15;
  if (name.includes('espeak') || name.includes('compact') || name.includes('festival')) {
    score -= 60;
  }
  return score;
}

export function getAvailableArabicVoices(): SpeechSynthesisVoice[] {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return [];
  return window.speechSynthesis
    .getVoices()
    .filter((v) => v.lang.toLowerCase().startsWith('ar'))
    .sort((a, b) => scoreArabicVoice(b) - scoreArabicVoice(a));
}

export function getSelectedVoiceURI(): string {
  try {
    return localStorage.getItem(VOICE_STORAGE_KEY) || '';
  } catch {
    return '';
  }
}

export function setSelectedVoiceURI(uri: string): void {
  try {
    if (!uri) {
      localStorage.removeItem(VOICE_STORAGE_KEY);
    } else {
      localStorage.setItem(VOICE_STORAGE_KEY, uri);
    }
  } catch {
    // Ignora
  }
  pickBestItalianVoice();
}

function pickBestItalianVoice(): SpeechSynthesisVoice | undefined {
  const italianVoices = getAvailableItalianVoices();
  if (italianVoices.length === 0) return undefined;

  const preferredUri = getSelectedVoiceURI();
  if (preferredUri) {
    const match = italianVoices.find((v) => v.voiceURI === preferredUri);
    if (match) {
      cachedItalianVoice = match;
      return match;
    }
  }

  cachedItalianVoice = italianVoices[0];
  return cachedItalianVoice;
}

// Pre-carica le voci appena il browser le rende disponibili
if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
  pickBestItalianVoice();
  window.speechSynthesis.addEventListener?.('voiceschanged', () => {
    pickBestItalianVoice();
    voiceListListeners.forEach((cb) => cb());
  });
}

/** Rende più fluida e naturale la lettura delle frasi (pause ed espressioni) */
function formatNaturalItalianSpeech(raw: string): string {
  return raw
    .replace(/[\p{Emoji_Presentation}\p{Extended_Pictographic}]/gu, '')
    .replace(/\(\s*([^)]+)\s*\)/g, ', $1, ')
    .replace(/\s*\/\s*/g, ' oppure ')
    .replace(/\s*·\s*/g, ', ')
    .replace(/\+1\s*stella!?/gi, 'Hai guadagnato una stella!')
    .replace(/\s+/g, ' ')
    .trim();
}

function speakWithBrowserFallback(cleanText: string): void {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    notifySpeechStatus('idle');
    return;
  }

  try {
    const wasSpeaking = window.speechSynthesis.speaking;
    window.speechSynthesis.cancel();

    const startSpeech = () => {
      if (!audioEnabled) {
        notifySpeechStatus('idle');
        return;
      }
      const utterance = new SpeechSynthesisUtterance(cleanText);
      utterance.lang = 'it-IT';
      // 1.0 e 1.0 preservano il timbro reale della voce senza distorsioni metalliche del vocoder
      utterance.rate = 1.0;
      utterance.pitch = 1.0;

      const bestVoice = pickBestItalianVoice();
      if (bestVoice) {
        utterance.voice = bestVoice;
      }

      utterance.onstart = () => notifySpeechStatus('speaking');
      utterance.onend = () => notifySpeechStatus('idle');
      utterance.onerror = () => notifySpeechStatus('idle');

      window.speechSynthesis.speak(utterance);
    };

    if (wasSpeaking) {
      fallbackTimer = setTimeout(startSpeech, 45);
    } else {
      startSpeech();
    }
  } catch {
    notifySpeechStatus('idle');
  }
}

/**
 * Legge ad alta voce un testo in italiano con voce naturale.
 */
export async function speakItalian(text: string): Promise<void> {
  if (!audioEnabled) return;

  const cleanText = formatNaturalItalianSpeech(text);
  if (!cleanText) return;

  stopSpeaking();

  // Se l'insegnante ha scelto manualmente una voce locale specifica, usa quella
  if (getSelectedVoiceURI()) {
    speakWithBrowserFallback(cleanText);
    return;
  }

  const controller = new AbortController();
  currentAbortController = controller;
  const cacheKey = `it-IT:${cleanText}`;

  const cachedUrl = clientAudioCache.get(cacheKey);
  if (cachedUrl) {
    try {
      await playAudioUrl(cachedUrl, controller.signal);
      return;
    } catch {
      clientAudioCache.delete(cacheKey);
    }
  }

  notifySpeechStatus('loading');

  try {
    const res = await fetch('/api/tts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text: cleanText, language: 'it-IT' }),
      signal: controller.signal,
    });

    if (!res.ok) {
      throw new Error(`TTS HTTP ${res.status}`);
    }

    const data = (await res.json()) as {
      available?: boolean;
      audioBase64?: string;
      mimeType?: string;
    };

    if (data.available === false || !data.audioBase64) {
      if (!controller.signal.aborted) {
        speakWithBrowserFallback(cleanText);
      }
      return;
    }

    if (controller.signal.aborted) {
      notifySpeechStatus('idle');
      return;
    }

    const blobUrl = base64ToAudioBlobUrl(data.audioBase64, data.mimeType ?? 'audio/mpeg');
    storeClientCache(cacheKey, blobUrl);

    if (!audioEnabled || controller.signal.aborted) {
      notifySpeechStatus('idle');
      return;
    }

    await playAudioUrl(blobUrl, controller.signal);
  } catch (err) {
    if ((err as Error).name === 'AbortError' || controller.signal.aborted) {
      notifySpeechStatus('idle');
      return;
    }
    speakWithBrowserFallback(cleanText);
  }
}

function speakArabicWithBrowser(arabicText: string): boolean {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    notifySpeechStatus('idle');
    return false;
  }

  const arabicVoices = getAvailableArabicVoices();
  if (arabicVoices.length === 0) {
    notifySpeechStatus('idle');
    return false;
  }

  try {
    const wasSpeaking = window.speechSynthesis.speaking;
    window.speechSynthesis.cancel();

    const startSpeech = () => {
      if (!audioEnabled) {
        notifySpeechStatus('idle');
        return;
      }
      const bestArabic = arabicVoices[0];
      const utterance = new SpeechSynthesisUtterance(arabicText);
      utterance.lang = bestArabic.lang || 'ar-MA';
      utterance.voice = bestArabic;
      utterance.rate = 1.0;
      utterance.pitch = 1.0;

      utterance.onstart = () => notifySpeechStatus('speaking');
      utterance.onend = () => notifySpeechStatus('idle');
      utterance.onerror = () => notifySpeechStatus('idle');

      window.speechSynthesis.speak(utterance);
    };

    if (wasSpeaking) {
      fallbackTimer = setTimeout(startSpeech, 45);
    } else {
      startSpeech();
    }
    return true;
  } catch {
    notifySpeechStatus('idle');
    return false;
  }
}

/**
 * Traduce in Marocchino (الدارجة المغربية) e legge ad alta voce se una voce araba/TTS è disponibile.
 */
export async function speakMoroccan(
  italianText: string
): Promise<{ translation: MoroccanTranslation; hasVoice: boolean }> {
  const translation = translateToMoroccan(italianText);

  if (!audioEnabled) {
    return { translation, hasVoice: false };
  }

  stopSpeaking();

  const controller = new AbortController();
  currentAbortController = controller;
  const cacheKey = `ar-MA:${translation.arabic}`;

  const cachedUrl = clientAudioCache.get(cacheKey);
  if (cachedUrl) {
    void playAudioUrl(cachedUrl, controller.signal).catch(() => {
      clientAudioCache.delete(cacheKey);
      speakArabicWithBrowser(translation.arabic);
    });
    return { translation, hasVoice: true };
  }

  notifySpeechStatus('loading');

  try {
    const res = await fetch('/api/tts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text: translation.arabic, language: 'ar-MA' }),
      signal: controller.signal,
    });

    if (!res.ok) {
      throw new Error(`TTS HTTP ${res.status}`);
    }

    const data = (await res.json()) as {
      available?: boolean;
      audioBase64?: string;
      mimeType?: string;
    };

    if (data.available !== false && data.audioBase64 && !controller.signal.aborted) {
      const blobUrl = base64ToAudioBlobUrl(data.audioBase64, data.mimeType ?? 'audio/mpeg');
      storeClientCache(cacheKey, blobUrl);
      void playAudioUrl(blobUrl, controller.signal).catch(() => {
        speakArabicWithBrowser(translation.arabic);
      });
      return { translation, hasVoice: true };
    }
  } catch (err) {
    if ((err as Error).name === 'AbortError' || controller.signal.aborted) {
      notifySpeechStatus('idle');
      return { translation, hasVoice: true };
    }
  }

  const spoken = speakArabicWithBrowser(translation.arabic);
  return { translation, hasVoice: spoken };
}

export function stopSpeaking(): void {
  if (fallbackTimer) {
    clearTimeout(fallbackTimer);
    fallbackTimer = null;
  }
  if (currentAbortController) {
    currentAbortController.abort();
    currentAbortController = null;
  }
  if (currentAudioElement) {
    currentAudioElement.pause();
    currentAudioElement.currentTime = 0;
    currentAudioElement = null;
  }
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    try {
      window.speechSynthesis.cancel();
    } catch {
      // Ignora
    }
  }
  notifySpeechStatus('idle');
}
