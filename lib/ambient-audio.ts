'use client';

import { useSoundStore } from './sound-store';

/**
 * Motor de sonido ambiental para el Planeta Naturae (Bosque Cósmico).
 *
 * Estrategia híbrida 100% offline (RNF-01):
 *  1. Intenta reproducir el archivo local `/audio/ambient/bosque-naturae.mp3` en bucle suave.
 *  2. Si el archivo aún no ha sido colocado en `public/audio/ambient/`, activa automáticamente
 *     un paisaje sonoro procedural suave con Web Audio API (brisa entre hojas y agua lejana)
 *     para que el nivel tenga ambientación real desde el primer momento sin errores en consola.
 *  3. Soporta auto-ducking (reduce el volumen automáticamente cuando suena un reto de escucha
 *     animal) y respeta el silencio global de `useSoundStore`.
 */

const AMBIENT_SRC = '/audio/ambient/bosque-naturae.mp3';
const AMBIENT_PREF_KEY = 'universo-naturae-ambient-enabled';
const BASE_FILE_VOLUME = 0.22;
const DUCKED_FILE_VOLUME = 0.04;
const BASE_PROC_GAIN = 0.045;
const DUCKED_PROC_GAIN = 0.008;

let activeSession = false;
let ambientEnabled = true;
let isDucked = false;
let mode: 'idle' | 'file' | 'procedural' = 'idle';

let htmlAudio: HTMLAudioElement | null = null;
let volumeRampTimer: number | null = null;

// Nodos del modo procedural de respaldo
let procCtx: AudioContext | null = null;
let procMasterGain: GainNode | null = null;
let procSource: AudioBufferSourceNode | null = null;
let procLfo: OscillatorNode | null = null;
let chirpInterval: number | null = null;

let storeUnsubscribe: (() => void) | null = null;
let unlockHandler: (() => void) | null = null;
const ambientListeners = new Set<() => void>();

function notifyAmbientListeners() {
  ambientListeners.forEach((listener) => listener());
}

export function subscribeNaturaeAmbient(listener: () => void): () => void {
  ambientListeners.add(listener);
  return () => {
    ambientListeners.delete(listener);
  };
}

function readInitialAmbientPref(): boolean {
  if (typeof window === 'undefined') return true;
  try {
    const saved = window.localStorage.getItem(AMBIENT_PREF_KEY);
    if (saved === '0') return false;
  } catch {}
  return true;
}

function shouldBeAudible(): boolean {
  return activeSession && ambientEnabled && !useSoundStore.getState().muted;
}

function rampHtmlAudioVolume(target: number, durationMs = 380) {
  if (!htmlAudio) return;
  if (volumeRampTimer !== null) {
    window.clearInterval(volumeRampTimer);
    volumeRampTimer = null;
  }
  const start = htmlAudio.volume;
  const delta = target - start;
  if (Math.abs(delta) < 0.005) {
    htmlAudio.volume = target;
    return;
  }
  const steps = 12;
  const stepMs = Math.max(16, Math.round(durationMs / steps));
  let currentStep = 0;
  volumeRampTimer = window.setInterval(() => {
    currentStep += 1;
    if (!htmlAudio) {
      if (volumeRampTimer !== null) window.clearInterval(volumeRampTimer);
      volumeRampTimer = null;
      return;
    }
    const progress = Math.min(1, currentStep / steps);
    htmlAudio.volume = Math.max(0, Math.min(1, start + delta * progress));
    if (progress >= 1 && volumeRampTimer !== null) {
      window.clearInterval(volumeRampTimer);
      volumeRampTimer = null;
    }
  }, stepMs);
}

function applyCurrentGain() {
  const audible = shouldBeAudible();

  if (mode === 'file' && htmlAudio) {
    if (!audible) {
      rampHtmlAudioVolume(0, 220);
      window.setTimeout(() => {
        if (!shouldBeAudible() && htmlAudio && !htmlAudio.paused) {
          htmlAudio.pause();
        }
      }, 240);
    } else {
      const target = isDucked ? DUCKED_FILE_VOLUME : BASE_FILE_VOLUME;
      if (htmlAudio.paused) {
        htmlAudio.volume = 0;
        void htmlAudio
          .play()
          .then(() => {
            if (shouldBeAudible()) {
              rampHtmlAudioVolume(isDucked ? DUCKED_FILE_VOLUME : BASE_FILE_VOLUME, 550);
            }
          })
          .catch(() => {
            attachUnlockListener();
          });
      } else {
        rampHtmlAudioVolume(target, 320);
      }
    }
    return;
  }

  if (mode === 'procedural' && procCtx && procMasterGain) {
    const now = procCtx.currentTime;
    const target = !audible ? 0.0001 : isDucked ? DUCKED_PROC_GAIN : BASE_PROC_GAIN;
    if (audible && procCtx.state === 'suspended') {
      void procCtx.resume().catch(() => {});
    }
    try {
      procMasterGain.gain.cancelScheduledValues(now);
      procMasterGain.gain.setTargetAtTime(target, now, 0.18);
    } catch {}
  }
}

function stopProceduralNodes() {
  if (chirpInterval !== null) {
    window.clearInterval(chirpInterval);
    chirpInterval = null;
  }
  try {
    procSource?.stop();
  } catch {}
  try {
    procLfo?.stop();
  } catch {}
  procSource = null;
  procLfo = null;
  procMasterGain = null;
  if (procCtx) {
    void procCtx.close().catch(() => {});
    procCtx = null;
  }
}

function playGentleDistantChirp() {
  if (!procCtx || !procMasterGain || !shouldBeAudible() || isDucked) return;
  if (procCtx.state !== 'running') return;
  try {
    const now = procCtx.currentTime;
    const osc = procCtx.createOscillator();
    const amp = procCtx.createGain();
    const baseFreq = 1650 + Math.random() * 650;

    osc.type = 'sine';
    osc.frequency.setValueAtTime(baseFreq, now);
    osc.frequency.exponentialRampToValueAtTime(baseFreq * 1.24, now + 0.07);
    osc.frequency.exponentialRampToValueAtTime(baseFreq * 0.94, now + 0.16);

    amp.gain.setValueAtTime(0.0001, now);
    amp.gain.exponentialRampToValueAtTime(0.14, now + 0.025);
    amp.gain.exponentialRampToValueAtTime(0.0001, now + 0.18);

    osc.connect(amp);
    amp.connect(procMasterGain);
    osc.start(now);
    osc.stop(now + 0.2);
  } catch {}
}

function startProceduralFallback() {
  if (typeof window === 'undefined' || !activeSession) return;
  stopProceduralNodes();

  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtx) return;

  try {
    const ctx = new AudioCtx();
    // Genera 4 segundos de ruido rosa suave para simular brisa y arroyo del bosque
    const bufferSize = ctx.sampleRate * 4;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let b0 = 0;
    let b1 = 0;
    let b2 = 0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.997 * b0 + white * 0.029;
      b1 = 0.985 * b1 + white * 0.032;
      b2 = 0.95 * b2 + white * 0.048;
      data[i] = (b0 + b1 + b2 + white * 0.015) * 0.35;
    }

    const source = ctx.createBufferSource();
    source.buffer = buffer;
    source.loop = true;

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(460, ctx.currentTime);
    filter.Q.setValueAtTime(0.7, ctx.currentTime);

    // LFO lento para simular ráfagas suaves de viento entre hojas
    const lfo = ctx.createOscillator();
    const lfoGain = ctx.createGain();
    lfo.type = 'sine';
    lfo.frequency.setValueAtTime(0.11, ctx.currentTime);
    lfoGain.gain.setValueAtTime(160, ctx.currentTime);
    lfo.connect(lfoGain);
    lfoGain.connect(filter.frequency);

    const masterGain = ctx.createGain();
    masterGain.gain.setValueAtTime(0.0001, ctx.currentTime);

    source.connect(filter);
    filter.connect(masterGain);
    masterGain.connect(ctx.destination);

    source.start();
    lfo.start();

    procCtx = ctx;
    procSource = source;
    procLfo = lfo;
    procMasterGain = masterGain;
    mode = 'procedural';

    chirpInterval = window.setInterval(() => {
      if (Math.random() < 0.55) {
        playGentleDistantChirp();
      }
    }, 5200);

    applyCurrentGain();
  } catch {
    mode = 'idle';
  }
}

function removeUnlockListener() {
  if (!unlockHandler || typeof window === 'undefined') return;
  window.removeEventListener('pointerdown', unlockHandler);
  window.removeEventListener('keydown', unlockHandler);
  unlockHandler = null;
}

function attachUnlockListener() {
  if (unlockHandler || typeof window === 'undefined') return;
  unlockHandler = () => {
    removeUnlockListener();
    if (!activeSession) return;
    if (mode === 'procedural' && procCtx?.state === 'suspended') {
      void procCtx.resume().then(() => applyCurrentGain()).catch(() => {});
      return;
    }
    applyCurrentGain();
  };
  window.addEventListener('pointerdown', unlockHandler, { passive: true });
  window.addEventListener('keydown', unlockHandler, { passive: true });
}

export function isNaturaeAmbientEnabled(): boolean {
  return ambientEnabled;
}

export function setNaturaeAmbientEnabled(enabled: boolean) {
  ambientEnabled = enabled;
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(AMBIENT_PREF_KEY, enabled ? '1' : '0');
    } catch {}
  }
  notifyAmbientListeners();
  applyCurrentGain();
}

export function setNaturaeAmbientDucking(ducked: boolean) {
  isDucked = ducked;
  applyCurrentGain();
}

export function startNaturaeAmbient() {
  if (typeof window === 'undefined') return;
  if (activeSession) {
    applyCurrentGain();
    return;
  }

  activeSession = true;
  ambientEnabled = readInitialAmbientPref();
  isDucked = false;
  notifyAmbientListeners();

  if (!storeUnsubscribe) {
    storeUnsubscribe = useSoundStore.subscribe(() => {
      applyCurrentGain();
    });
  }

  const audio = new Audio(AMBIENT_SRC);
  audio.loop = true;
  audio.preload = 'auto';
  audio.volume = 0;

  const onError = () => {
    // Si aún no existe /audio/ambient/bosque-naturae.mp3, activar respaldo procedural limpio
    if (!activeSession) return;
    htmlAudio = null;
    startProceduralFallback();
  };

  audio.addEventListener('error', onError, { once: true });
  htmlAudio = audio;
  mode = 'file';

  if (shouldBeAudible()) {
    void audio
      .play()
      .then(() => {
        if (activeSession && mode === 'file') {
          rampHtmlAudioVolume(isDucked ? DUCKED_FILE_VOLUME : BASE_FILE_VOLUME, 700);
        }
      })
      .catch((err) => {
        // NotAllowedError = esperando primera interacción del usuario; otros errores = archivo ausente
        if (err && (err as { name?: string }).name === 'NotAllowedError') {
          attachUnlockListener();
        } else if (activeSession && mode === 'file') {
          htmlAudio = null;
          startProceduralFallback();
        }
      });
  } else {
    attachUnlockListener();
  }
}

export function stopNaturaeAmbient() {
  activeSession = false;
  isDucked = false;
  removeUnlockListener();

  if (volumeRampTimer !== null) {
    window.clearInterval(volumeRampTimer);
    volumeRampTimer = null;
  }

  if (htmlAudio) {
    try {
      htmlAudio.pause();
      htmlAudio.currentTime = 0;
      htmlAudio.src = '';
    } catch {}
    htmlAudio = null;
  }

  stopProceduralNodes();

  if (storeUnsubscribe) {
    storeUnsubscribe();
    storeUnsubscribe = null;
  }

  mode = 'idle';
}
