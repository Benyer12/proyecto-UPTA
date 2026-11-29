'use client';

/**
 * Motor del Asistente de Voz (S-01 + E-03):
 * - Lectura en voz alta de preguntas, opciones, pistas y explicaciones (Web Speech Synthesis API, 100% offline-ready)
 * - Entrada por voz para responder reactivos en español (Web Speech Recognition API cuando el navegador lo soporta)
 */

const AUTO_READ_STORAGE_KEY = 'universo-voice-auto-read';

let cachedSpanishVoice: SpeechSynthesisVoice | null = null;

export function isSpeechSynthesisSupported(): boolean {
  return typeof window !== 'undefined' && 'speechSynthesis' in window;
}

export function isVoiceRecognitionSupported(): boolean {
  if (typeof window === 'undefined') return false;
  const w = window as unknown as Record<string, unknown>;
  return Boolean(w.SpeechRecognition || w.webkitSpeechRecognition);
}

export function getAutoReadPreference(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    return window.localStorage.getItem(AUTO_READ_STORAGE_KEY) === 'true';
  } catch {
    return false;
  }
}

export function setAutoReadPreference(enabled: boolean): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(AUTO_READ_STORAGE_KEY, enabled ? 'true' : 'false');
    window.dispatchEvent(new CustomEvent('universo-voice-auto-read-change', { detail: enabled }));
  } catch {}
}

function seleccionarVozEspanol(): SpeechSynthesisVoice | null {
  if (!isSpeechSynthesisSupported()) return null;
  const voices = window.speechSynthesis.getVoices();
  if (!voices || voices.length === 0) return cachedSpanishVoice;

  const esVoices = voices.filter((v) => v.lang?.toLowerCase().startsWith('es'));
  if (esVoices.length === 0) return null;

  // Priorizar voces naturales en español latinoamericano o español de alta calidad
  const preferredOrder = [
    (v: SpeechSynthesisVoice) => /natural|neural|google|sabina|dalia|paola|paloma|helena|laura/i.test(v.name) && /es-(ve|mx|co|us|419|es)/i.test(v.lang),
    (v: SpeechSynthesisVoice) => /es-(ve|mx|co|419|us)/i.test(v.lang),
    (v: SpeechSynthesisVoice) => /es-es/i.test(v.lang),
    () => true,
  ];

  for (const predicate of preferredOrder) {
    const found = esVoices.find(predicate);
    if (found) {
      cachedSpanishVoice = found;
      return found;
    }
  }
  return esVoices[0] || null;
}

export function limpiarTextoParaVoz(texto: string): string {
  return texto
    .replace(/[✦◈⚡🔒🛰️🚀⚠️💡✨🪶👇⭐★●→←↑↓⋈]/g, ' ')
    .replace(/\s*\+\s*/g, ' más ')
    .replace(/\s*[−–—]\s*/g, ' menos ')
    .replace(/\s*[×x]\s*(?=\d)/gi, ' por ')
    .replace(/\s*÷\s*/g, ' dividido entre ')
    .replace(/\s*=\s*/g, ' igual a ')
    .replace(/\s*·\s*/g, '. ')
    .replace(/\{\d\}/g, ' espacio en blanco ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function detenerVoz(): void {
  if (!isSpeechSynthesisSupported()) return;
  try {
    window.speechSynthesis.cancel();
  } catch {}
}

export function hablarTexto(
  texto: string,
  opts?: {
    rate?: number;
    pitch?: number;
    onStart?: () => void;
    onEnd?: () => void;
    onError?: () => void;
  },
): boolean {
  if (!isSpeechSynthesisSupported()) {
    opts?.onError?.();
    return false;
  }

  const limpio = limpiarTextoParaVoz(texto);
  if (!limpio) {
    opts?.onEnd?.();
    return false;
  }

  try {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(limpio);
    const voz = seleccionarVozEspanol();
    if (voz) {
      utterance.voice = voz;
      utterance.lang = voz.lang;
    } else {
      utterance.lang = 'es-ES';
    }
    utterance.rate = opts?.rate ?? 0.96;
    utterance.pitch = opts?.pitch ?? 1.03;
    utterance.volume = 1;

    utterance.onstart = () => opts?.onStart?.();
    utterance.onend = () => opts?.onEnd?.();
    utterance.onerror = () => opts?.onEnd?.();

    window.speechSynthesis.speak(utterance);
    return true;
  } catch {
    opts?.onError?.();
    return false;
  }
}

function normalizarComparacion(s: string): string {
  return s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function emparejarOpcionPorVoz(transcripcion: string, opciones: string[]): number | null {
  const limpio = normalizarComparacion(transcripcion);
  if (!limpio || opciones.length === 0) return null;

  // 1. Coincidencia exacta o contenida con el texto de alguna opción
  for (let i = 0; i < opciones.length; i++) {
    const optNorm = normalizarComparacion(opciones[i]);
    if (!optNorm) continue;
    if (limpio === optNorm || limpio.includes(optNorm) || (limpio.length >= 3 && optNorm.includes(limpio))) {
      return i;
    }
  }

  // 2. Coincidencia por número explícito dentro de la transcripción
  const numsSpoken = limpio.match(/\d+/g);
  if (numsSpoken && numsSpoken.length > 0) {
    for (let i = 0; i < opciones.length; i++) {
      const numsOpt = normalizarComparacion(opciones[i]).match(/\d+/g);
      if (numsOpt && numsOpt.some((n) => numsSpoken.includes(n))) {
        return i;
      }
    }
  }

  // 3. Coincidencia por posición o letra ("opción 1", "primera", "a", "b", "c", "d")
  const indexMatchers: Array<[RegExp, number]> = [
    [/\b(opcion\s*1|numero\s*1|primera|primero|uno|letra\s*a|^a$)\b/, 0],
    [/\b(opcion\s*2|numero\s*2|segunda|segundo|dos|letra\s*b|^b$)\b/, 1],
    [/\b(opcion\s*3|numero\s*3|tercera|tercero|tres|letra\s*c|^c$)\b/, 2],
    [/\b(opcion\s*4|numero\s*4|cuarta|cuarto|cuatro|letra\s*d|^d$)\b/, 3],
  ];

  for (const [rx, idx] of indexMatchers) {
    if (idx < opciones.length && rx.test(limpio)) {
      return idx;
    }
  }

  return null;
}

export interface EscucharVozHandle {
  stop: () => void;
}

export function iniciarReconocimientoVoz(params: {
  opciones: string[];
  onMatch: (index: number, transcript: string) => void;
  onNoMatch?: (transcript: string) => void;
  onError?: (message: string) => void;
  onEnd?: () => void;
}): EscucharVozHandle | null {
  if (!isVoiceRecognitionSupported()) {
    params.onError?.('Tu navegador no soporta micrófono por voz. Prueba en Chrome o Edge.');
    return null;
  }

  try {
    detenerVoz();
    const w = window as unknown as Record<string, any>;
    const SpeechRec = w.SpeechRecognition || w.webkitSpeechRecognition;
    const recognition = new SpeechRec();
    recognition.lang = 'es-ES';
    recognition.interimResults = false;
    recognition.maxAlternatives = 3;

    let handled = false;

    recognition.onresult = (event: any) => {
      const results = event?.results?.[0];
      if (!results) return;

      let bestTranscript = '';
      for (let i = 0; i < results.length; i++) {
        const transcript = String(results[i]?.transcript || '').trim();
        if (!bestTranscript) bestTranscript = transcript;
        const matchedIdx = emparejarOpcionPorVoz(transcript, params.opciones);
        if (matchedIdx !== null) {
          handled = true;
          params.onMatch(matchedIdx, transcript);
          return;
        }
      }

      if (!handled) {
        handled = true;
        params.onNoMatch?.(bestTranscript);
      }
    };

    recognition.onerror = (event: any) => {
      if (handled) return;
      handled = true;
      const errCode = event?.error;
      if (errCode === 'not-allowed' || errCode === 'service-not-allowed') {
        params.onError?.('Permite el acceso al micrófono para responder con tu voz.');
      } else if (errCode === 'no-speech') {
        params.onError?.('No te escuché. Habla cerca del micrófono e inténtalo de nuevo.');
      } else {
        params.onError?.('No se pudo escuchar la respuesta. Inténtalo de nuevo.');
      }
    };

    recognition.onend = () => {
      params.onEnd?.();
    };

    recognition.start();
    return {
      stop: () => {
        try {
          recognition.stop();
        } catch {}
      },
    };
  } catch {
    params.onError?.('No se pudo iniciar el micrófono.');
    return null;
  }
}

// Precargar catálogo de voces cuando el navegador lo tenga listo
if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
  seleccionarVozEspanol();
  window.speechSynthesis.addEventListener?.('voiceschanged', () => {
    seleccionarVozEspanol();
  });
}
