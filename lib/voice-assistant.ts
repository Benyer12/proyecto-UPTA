'use client';

/**
 * Motor del Asistente de Voz Expresivo (S-01 + E-03):
 * - Prioriza voces neuronales/naturales en español (Edge Natural, Google, Apple)
 * - Prosodia dinámica por segmentos (gancho alegre, pregunta clara, opciones con ritmo, celebración o ánimo)
 * - Efecto sonoro suave de chispa al hablar (respetando el botón de silencio)
 * - Reconocimiento de voz sensible en español con coincidencia por palabras, números y opciones
 */

const AUTO_READ_STORAGE_KEY = 'universo-voice-auto-read';

export type ModoVoz = 'pregunta' | 'correcta' | 'incorrecta' | 'boss';

let cachedSpanishVoice: SpeechSynthesisVoice | null = null;
let currentSequenceId = 0;
let pendingTimer: ReturnType<typeof setTimeout> | null = null;

const FRASES_INTRO_PREGUNTA = [
  '¡Atención, explorador!',
  '¡Nuevo reto estelar!',
  '¡Vamos allá, genio espacial!',
  '¡Prepárate para brillar!',
];

const FRASES_INTRO_BOSS = [
  '¡Alerta cósmica! ¡Llegó el Guardián final!',
  '¡Momento épico! ¡Demuestra todo tu poder!',
  '¡Duelo estelar activado! ¡Tú puedes vencerlo!',
];

const FRASES_CELEBRACION = [
  '¡Bravooo! ¡Lo lograste como una súper estrella!',
  '¡Increíble! ¡Diste justo en el blanco!',
  '¡Fantástico, explorador! ¡Qué mente tan brillante!',
  '¡Súper bien! ¡Energía estelar al máximo!',
];

const FRASES_ANIMO = [
  '¡Uy, estuviste súper cerca! No te preocupes, mira qué fácil es:',
  '¡Buen intento, explorador! Así es como se aprende, escucha:',
  '¡Casi lo tienes! Vamos a descubrir juntos la respuesta:',
  '¡Ánimo, campeón! Mira este truco para la próxima:',
];

function elegirFrase(lista: string[]): string {
  return lista[Math.floor(Math.random() * lista.length)];
}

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

/** Puntúa todas las voces disponibles para escoger la más natural, cálida y expresiva en español */
function puntuarVozEspanol(v: SpeechSynthesisVoice): number {
  const lang = (v.lang || '').toLowerCase();
  if (!lang.startsWith('es')) return -1;

  const name = (v.name || '').toLowerCase();
  let score = 10;

  // Máxima prioridad a voces Neuronales / Natural Online (Edge / Chrome modernos)
  if (/natural|neural|online/.test(name)) score += 100;
  // Voces Google expresivas en Chrome
  if (/google/.test(name)) score += 85;
  // Voces de alta calidad / juveniles y cálidas en español latinoamericano
  if (/paola|dalia|salom|andrea|camila|paloma|valentina|sofia|elena|tania|paulina|jimena|monica/.test(name)) {
    score += 45;
  }
  // Preferir acento latinoamericano cálido
  if (/es-(ve|mx|co|us|419|pe|cl|ar|ec|uy)/.test(lang)) score += 25;
  else if (/es-es/.test(lang)) score += 15;

  // Penalizar voces SAPI antiguas muy robóticas si existen mejores opciones
  if (/sabina|helena|pablo|raul|david|zira/.test(name) && !/natural|neural|online/.test(name)) {
    score -= 20;
  }

  return score;
}

function seleccionarVozEspanol(): SpeechSynthesisVoice | null {
  if (!isSpeechSynthesisSupported()) return null;
  const voices = window.speechSynthesis.getVoices();
  if (!voices || voices.length === 0) return cachedSpanishVoice;

  let best: SpeechSynthesisVoice | null = null;
  let bestScore = -1;
  for (const v of voices) {
    const s = puntuarVozEspanol(v);
    if (s > bestScore) {
      bestScore = s;
      best = v;
    }
  }
  if (best) cachedSpanishVoice = best;
  return best;
}

/** Pequeño destello musical amigable al activar el Asistente de Voz (si el sonido está activo) */
function tocarChispaVoz(modo: ModoVoz = 'pregunta') {
  if (typeof window === 'undefined') return;
  try {
    if (window.localStorage.getItem('universo-sound-enabled') === 'false') return;
    const AudioCtx =
      window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const now = ctx.currentTime;

    const notes =
      modo === 'correcta'
        ? [523.25, 659.25, 783.99, 1046.5]
        : modo === 'incorrecta'
          ? [392.0, 349.23]
          : modo === 'boss'
            ? [440.0, 554.37, 659.25]
            : [587.33, 880.0];

    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = modo === 'boss' ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(freq, now + idx * 0.065);
      gain.gain.setValueAtTime(0.0001, now + idx * 0.065);
      gain.gain.exponentialRampToValueAtTime(0.075, now + idx * 0.065 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.065 + 0.16);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + idx * 0.065);
      osc.stop(now + idx * 0.065 + 0.18);
    });

    setTimeout(() => {
      void ctx.close().catch(() => {});
    }, 600);
  } catch {}
}

export function limpiarTextoParaVoz(texto: string): string {
  return texto
    .replace(/[✦◈⚡🔒🛰️🚀⚠️💡✨🪶👇⭐★●→←↑↓⋈🎙️🔊🎤]/g, ' ')
    .replace(/\s*\+\s*/g, ' más ')
    .replace(/\s*[−–—]\s*/g, ' menos ')
    .replace(/\s*[×x]\s*(?=\d)/gi, ' por ')
    .replace(/\s*÷\s*/g, ' dividido entre ')
    .replace(/\s*=\s*/g, ' igual a ')
    .replace(/\s*·\s*/g, '. ')
    .replace(/\{\d\}/g, ' espacio mágico ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function detenerVoz(): void {
  currentSequenceId += 1;
  if (pendingTimer) {
    clearTimeout(pendingTimer);
    pendingTimer = null;
  }
  if (!isSpeechSynthesisSupported()) return;
  try {
    window.speechSynthesis.cancel();
  } catch {}
}

interface SegmentoExpresivo {
  texto: string;
  rate: number;
  pitch: number;
  pausaMs: number;
}

function construirSegmentosExpresivos(texto: string, modo: ModoVoz): SegmentoExpresivo[] {
  const limpio = limpiarTextoParaVoz(texto);
  if (!limpio) return [];

  const segmentos: SegmentoExpresivo[] = [];

  // 1. Gancho teatral y cálido según el momento
  if (modo === 'correcta') {
    segmentos.push({
      texto: elegirFrase(FRASES_CELEBRACION),
      rate: 1.09,
      pitch: 1.24,
      pausaMs: 130,
    });
  } else if (modo === 'incorrecta') {
    segmentos.push({
      texto: elegirFrase(FRASES_ANIMO),
      rate: 1.0,
      pitch: 1.06,
      pausaMs: 140,
    });
  } else if (modo === 'boss') {
    segmentos.push({
      texto: elegirFrase(FRASES_INTRO_BOSS),
      rate: 1.08,
      pitch: 1.2,
      pausaMs: 150,
    });
  } else {
    segmentos.push({
      texto: elegirFrase(FRASES_INTRO_PREGUNTA),
      rate: 1.07,
      pitch: 1.19,
      pausaMs: 110,
    });
  }

  // 2. Separar cuerpo y opciones para dar ritmo expresivo sin sonar monótono
  const partes = limpio
    .split(/(?<=[\.\!\?])\s+/)
    .map((p) => p.trim())
    .filter(Boolean);

  for (const parte of partes) {
    const esOpcion = /^(opción|las opciones|pista)/i.test(parte);
    const esExclamacion = parte.includes('!') || parte.includes('¡');
    const esPregunta = parte.includes('?') || parte.includes('¿');

    segmentos.push({
      texto: parte,
      rate:
        modo === 'incorrecta'
          ? 0.99
          : esOpcion
            ? 1.05
            : esExclamacion
              ? 1.08
              : 1.03,
      pitch:
        modo === 'correcta'
          ? 1.17
          : modo === 'incorrecta'
            ? 1.04
            : esPregunta
              ? 1.15
              : esExclamacion
                ? 1.18
                : esOpcion
                  ? 1.08
                  : 1.11,
      pausaMs: esOpcion ? 90 : 120,
    });
  }

  return segmentos;
}

export function hablarTexto(
  texto: string,
  opts?: {
    modo?: ModoVoz;
    rate?: number;
    pitch?: number;
    conChispa?: boolean;
    onStart?: () => void;
    onSegment?: (fraseActual: string) => void;
    onEnd?: () => void;
    onError?: () => void;
  },
): boolean {
  if (!isSpeechSynthesisSupported()) {
    opts?.onError?.();
    return false;
  }

  const modo = opts?.modo ?? 'pregunta';
  const segmentos = construirSegmentosExpresivos(texto, modo);
  if (segmentos.length === 0) {
    opts?.onEnd?.();
    return false;
  }

  try {
    detenerVoz();
    const seqId = ++currentSequenceId;
    const voz = seleccionarVozEspanol();

    if (opts?.conChispa !== false) {
      tocarChispaVoz(modo);
    }

    let started = false;
    let idx = 0;

    const hablarSiguiente = () => {
      if (seqId !== currentSequenceId) return;
      if (idx >= segmentos.length) {
        opts?.onEnd?.();
        return;
      }

      const seg = segmentos[idx];
      idx += 1;

      const utterance = new SpeechSynthesisUtterance(seg.texto);
      if (voz) {
        utterance.voice = voz;
        utterance.lang = voz.lang;
      } else {
        utterance.lang = 'es-MX';
      }
      utterance.rate = opts?.rate ?? seg.rate;
      utterance.pitch = opts?.pitch ?? seg.pitch;
      utterance.volume = 1;

      utterance.onstart = () => {
        if (seqId !== currentSequenceId) return;
        if (!started) {
          started = true;
          opts?.onStart?.();
        }
        opts?.onSegment?.(seg.texto);
      };

      utterance.onend = () => {
        if (seqId !== currentSequenceId) return;
        if (idx >= segmentos.length) {
          opts?.onEnd?.();
        } else {
          pendingTimer = setTimeout(hablarSiguiente, seg.pausaMs);
        }
      };

      utterance.onerror = () => {
        if (seqId !== currentSequenceId) return;
        opts?.onEnd?.();
      };

      window.speechSynthesis.speak(utterance);
    };

    hablarSiguiente();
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

const UNIDADES_ES: Record<string, number> = {
  cero: 0,
  uno: 1,
  una: 1,
  dos: 2,
  tres: 3,
  cuatro: 4,
  cinco: 5,
  seis: 6,
  siete: 7,
  ocho: 8,
  nueve: 9,
  diez: 10,
  once: 11,
  doce: 12,
  trece: 13,
  catorce: 14,
  quince: 15,
  dieciseis: 16,
  diecisiete: 17,
  dieciocho: 18,
  diecinueve: 19,
  veinte: 20,
  veintiuno: 21,
  veintiun: 21,
  veintidos: 22,
  veintitres: 23,
  veinticuatro: 24,
  veinticinco: 25,
  veintiseis: 26,
  veintisiete: 27,
  veintiocho: 28,
  veintinueve: 29,
};

const DECENAS_ES: Record<string, number> = {
  treinta: 30,
  cuarenta: 40,
  cincuenta: 50,
  sesenta: 60,
  setenta: 70,
  ochenta: 80,
  noventa: 90,
};

const CENTENAS_ES: Record<string, number> = {
  cien: 100,
  ciento: 100,
  doscientos: 200,
  trescientos: 300,
  cuatrocientos: 400,
  quinientos: 500,
  seiscientos: 600,
  setecientos: 700,
  ochocientos: 800,
  novecientos: 900,
};

/** Extrae números hablados en español (ej. "ciento noventa y dos" -> ["192"]) además de dígitos */
function extraerNumerosDesdeVoz(textoNormalizado: string): string[] {
  const encontrados = new Set<string>();
  const digitos = textoNormalizado.match(/\d+/g);
  if (digitos) digitos.forEach((d) => encontrados.add(d));

  const tokens = textoNormalizado.split(' ').filter(Boolean);
  let acum = 0;
  let enNumero = false;

  const cerrar = () => {
    if (enNumero) {
      encontrados.add(String(acum));
      acum = 0;
      enNumero = false;
    }
  };

  for (const tok of tokens) {
    if (tok === 'y' && enNumero) continue;
    if (tok === 'mil') {
      acum = enNumero ? (acum === 0 ? 1000 : acum * 1000) : 1000;
      enNumero = true;
    } else if (tok in CENTENAS_ES) {
      acum += CENTENAS_ES[tok];
      enNumero = true;
    } else if (tok in DECENAS_ES) {
      acum += DECENAS_ES[tok];
      enNumero = true;
    } else if (tok in UNIDADES_ES) {
      acum += UNIDADES_ES[tok];
      enNumero = true;
    } else {
      cerrar();
    }
  }
  cerrar();

  return Array.from(encontrados);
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

  // 2. Coincidencia por número explícito o número compuesto hablado en español (ej. "ciento noventa y dos")
  const numsSpoken = extraerNumerosDesdeVoz(limpio);
  if (numsSpoken.length > 0) {
    for (let i = 0; i < opciones.length; i++) {
      const numsOpt = extraerNumerosDesdeVoz(normalizarComparacion(opciones[i]));
      if (numsOpt.length > 0 && numsOpt.some((n) => numsSpoken.includes(n))) {
        return i;
      }
    }
  }

  // 3. Coincidencia por posición o letra ("opción 1", "primera", "a", "b", "c", "d")
  const indexMatchers: Array<[RegExp, number]> = [
    [/\b(opcion\s*1|numero\s*1|primera|primero|la\s*primera|la\s*uno|uno|letra\s*a|^a$)\b/, 0],
    [/\b(opcion\s*2|numero\s*2|segunda|segundo|la\s*segunda|la\s*dos|dos|letra\s*b|^b$)\b/, 1],
    [/\b(opcion\s*3|numero\s*3|tercera|tercero|la\s*tercera|la\s*tres|tres|letra\s*c|^c$)\b/, 2],
    [/\b(opcion\s*4|numero\s*4|cuarta|cuarto|la\s*cuarta|la\s*cuatro|cuatro|letra\s*d|^d$)\b/, 3],
  ];

  for (const [rx, idx] of indexMatchers) {
    if (idx < opciones.length && rx.test(limpio)) {
      return idx;
    }
  }

  // 4. Coincidencia por palabras clave compartidas (más sensible para respuestas de texto largo)
  const palabrasDichas = limpio.split(' ').filter((w) => w.length >= 3);
  if (palabrasDichas.length > 0) {
    let bestIdx = -1;
    let bestHits = 0;
    for (let i = 0; i < opciones.length; i++) {
      const palabrasOpt = normalizarComparacion(opciones[i]).split(' ').filter((w) => w.length >= 3);
      const hits = palabrasDichas.filter((w) => palabrasOpt.some((o) => o.startsWith(w) || w.startsWith(o))).length;
      if (hits > bestHits) {
        bestHits = hits;
        bestIdx = i;
      }
    }
    if (bestIdx !== -1 && bestHits > 0) return bestIdx;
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
    // Silenciar inmediatamente cualquier locución de la IA SIN emitir sonido por altavoces
    detenerVoz();
    const w = window as unknown as Record<string, any>;
    const SpeechRec = w.SpeechRecognition || w.webkitSpeechRecognition;
    const recognition = new SpeechRec();
    recognition.lang = 'es-ES';
    recognition.interimResults = false;
    recognition.maxAlternatives = 5;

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
        params.onError?.('No te escuché. Habla fuerte y claro cerca del micrófono.');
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
