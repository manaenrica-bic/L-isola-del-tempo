/**
 * Generatore di musica di sottofondo leggera e rilassante tramite Web Audio API.
 * Produce una melodia dolce stile carillon / marimba con filtro passa-basso caldo,
 * volume molto discreto e attenuazione automatica (ducking) quando parla la voce.
 */

let musicCtx: AudioContext | null = null;
let masterGain: GainNode | null = null;
let warmthFilter: BiquadFilterNode | null = null;
let schedulerTimer: ReturnType<typeof setInterval> | null = null;

let isMusicEnabled = true;
let isGlobalAudioEnabled = true;
let isDucked = false;
let isPlaying = false;
let stepIndex = 0;

// Volume molto leggero per non affaticare in classe o su tablet
const NORMAL_VOLUME = 0.045;
const DUCKED_VOLUME = 0.01;

// Frequenze in Hz (scala pentatonica maggiore di Do, dolce e allegra)
const NOTE: Record<string, number> = {
  C3: 130.81,
  F3: 174.61,
  G3: 196.0,
  A3: 220.0,
  C4: 261.63,
  D4: 293.66,
  E4: 329.63,
  G4: 392.0,
  A4: 440.0,
  C5: 523.25,
  D5: 587.33,
  E5: 659.25,
};

// Giro melodico di 32 passi (circa 22 secondi prima di ripetersi, con pause morbide)
const MELODY_PATTERN: (string | null)[] = [
  'E4', null, 'G4', 'A4', 'C5', null, 'A4', null,
  'G4', null, 'E4', 'D4', 'C4', null, null, null,
  'D4', null, 'E4', 'G4', 'A4', null, 'G4', null,
  'E4', null, 'D4', 'E4', 'C4', null, null, null,
  'G4', null, 'A4', 'C5', 'D5', null, 'C5', null,
  'A4', null, 'G4', 'E4', 'D4', null, null, null,
  'E4', null, 'G4', 'E4', 'D4', null, 'C4', null,
  'D4', null, 'E4', null, 'C4', null, null, null,
];

// Accompagnamento di basso caldissimo ogni 8 passi
const BASS_PATTERN: Record<number, string> = {
  0: 'C3',
  8: 'G3',
  16: 'F3',
  24: 'C3',
  32: 'A3',
  40: 'F3',
  48: 'G3',
  56: 'C3',
};

const STEP_DURATION_SEC = 0.36; // Ritmo calmo (~83 BPM)

function ensureAudioNodes(): AudioContext | null {
  if (typeof window === 'undefined') return null;

  if (!musicCtx) {
    const AudioCtxClass =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtxClass) return null;

    musicCtx = new AudioCtxClass();

    // Filtro passa-basso per rendere il suono vellutato, senza frequenze acute/metalliche
    warmthFilter = musicCtx.createBiquadFilter();
    warmthFilter.type = 'lowpass';
    warmthFilter.frequency.setValueAtTime(980, musicCtx.currentTime);
    warmthFilter.Q.setValueAtTime(0.6, musicCtx.currentTime);

    masterGain = musicCtx.createGain();
    masterGain.gain.setValueAtTime(0.0001, musicCtx.currentTime);

    warmthFilter.connect(masterGain);
    masterGain.connect(musicCtx.destination);
  }

  if (musicCtx.state === 'suspended') {
    musicCtx.resume().catch(() => {
      // Attende la prima interazione dell'utente
    });
  }

  return musicCtx;
}

function updateTargetGain(): void {
  if (!musicCtx || !masterGain) return;
  const active = isMusicEnabled && isGlobalAudioEnabled && isPlaying;
  const target = active ? (isDucked ? DUCKED_VOLUME : NORMAL_VOLUME) : 0.0001;
  const now = musicCtx.currentTime;
  masterGain.gain.cancelScheduledValues(now);
  masterGain.gain.setTargetAtTime(target, now, 0.18);
}

function playSoftNote(freq: number, duration: number, volume: number): void {
  if (!musicCtx || !warmthFilter || musicCtx.state !== 'running') return;

  const now = musicCtx.currentTime;
  const osc = musicCtx.createOscillator();
  const noteGain = musicCtx.createGain();

  osc.type = 'sine';
  osc.frequency.setValueAtTime(freq, now);

  // Attacco morbido e rilascio lungo stile marimba / carillon
  noteGain.gain.setValueAtTime(0.0001, now);
  noteGain.gain.linearRampToValueAtTime(volume, now + 0.04);
  noteGain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

  osc.connect(noteGain);
  noteGain.connect(warmthFilter);

  osc.start(now);
  osc.stop(now + duration + 0.05);
}

function tickStep(): void {
  if (!isMusicEnabled || !isGlobalAudioEnabled || !isPlaying) return;
  const ctx = ensureAudioNodes();
  if (!ctx || ctx.state !== 'running') return;

  const idx = stepIndex % MELODY_PATTERN.length;
  const melodyNote = MELODY_PATTERN[idx];
  const bassNote = BASS_PATTERN[idx];

  if (melodyNote && NOTE[melodyNote]) {
    playSoftNote(NOTE[melodyNote], 0.85, 0.55);
  }
  if (bassNote && NOTE[bassNote]) {
    playSoftNote(NOTE[bassNote], 1.6, 0.42);
  }

  stepIndex = (stepIndex + 1) % MELODY_PATTERN.length;
}

/** Avvia la musichina di sottofondo dopo la prima interazione dell'utente */
export function startBackgroundMusic(): void {
  if (typeof window === 'undefined') return;
  const ctx = ensureAudioNodes();
  if (!ctx) return;

  if (!isPlaying) {
    isPlaying = true;
    updateTargetGain();
    if (!schedulerTimer) {
      schedulerTimer = setInterval(tickStep, STEP_DURATION_SEC * 1000);
    }
  } else if (ctx.state === 'suspended') {
    ctx.resume().then(updateTargetGain).catch(() => {});
  } else {
    updateTargetGain();
  }
}

export function setBackgroundMusicEnabled(enabled: boolean): void {
  isMusicEnabled = enabled;
  if (enabled) {
    startBackgroundMusic();
  }
  updateTargetGain();
}

export function getBackgroundMusicEnabled(): boolean {
  return isMusicEnabled;
}

export function setMusicGlobalAudio(enabled: boolean): void {
  isGlobalAudioEnabled = enabled;
  updateTargetGain();
}

/** Abbassa dolcemente la musica mentre la voce parla */
export function setMusicDucked(ducked: boolean): void {
  isDucked = ducked;
  updateTargetGain();
}
