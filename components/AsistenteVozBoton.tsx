'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import {
  detenerVoz,
  getAutoReadPreference,
  hablarTexto,
  iniciarReconocimientoVoz,
  isSpeechSynthesisSupported,
  isVoiceRecognitionSupported,
  setAutoReadPreference,
  type EscucharVozHandle,
  type ModoVoz,
} from '../lib/voice-assistant';

interface AsistenteVozBotonProps {
  /** Texto que el Asistente de Voz leerá en voz alta (enunciado + opciones, o explicación tras responder) */
  textoParaLeer: string;
  /** Emoción / tono teatral del Asistente de Voz */
  modo?: ModoVoz;
  /** Identificador único del contenido actual para disparar lectura automática si está activada */
  autoReadKey?: string;
  /** Opciones disponibles para responder mediante micrófono (E-03 audio) */
  opcionesVoz?: string[];
  /** Callback cuando el estudiante responde por voz y se identifica la opción */
  onSeleccionarPorVoz?: (index: number, transcript: string) => void;
  /** Deshabilita la entrada por micrófono (ej. cuando la pregunta ya fue respondida) */
  disabledVozInput?: boolean;
  /** Paleta de color acorde al planeta */
  tema?: 'numerix' | 'letralia' | 'naturae';
}

function OndasVozAnimadas({ activo }: { activo: boolean }) {
  if (!activo) {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" className="w-3.5 h-3.5 shrink-0" aria-hidden="true">
        <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
        <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
        <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
      </svg>
    );
  }
  return (
    <span className="inline-flex items-end gap-[2px] h-3.5 w-4 justify-center" aria-hidden="true">
      <span className="w-[2.5px] h-2 rounded-full bg-current animate-bounce" style={{ animationDelay: '0ms', animationDuration: '450ms' }} />
      <span className="w-[2.5px] h-3.5 rounded-full bg-current animate-bounce" style={{ animationDelay: '120ms', animationDuration: '450ms' }} />
      <span className="w-[2.5px] h-2.5 rounded-full bg-current animate-bounce" style={{ animationDelay: '240ms', animationDuration: '450ms' }} />
      <span className="w-[2.5px] h-3 rounded-full bg-current animate-bounce" style={{ animationDelay: '90ms', animationDuration: '450ms' }} />
    </span>
  );
}

export default function AsistenteVozBoton({
  textoParaLeer,
  modo = 'pregunta',
  autoReadKey,
  opcionesVoz,
  onSeleccionarPorVoz,
  disabledVozInput = false,
  tema = 'numerix',
}: AsistenteVozBotonProps) {
  const [hablando, setHablando] = useState(false);
  const [escuchando, setEscuchando] = useState(false);
  const [autoRead, setAutoRead] = useState(false);
  const [avisoVoz, setAvisoVoz] = useState<string | null>(null);
  const [soportaVoz, setSoportaVoz] = useState(false);
  const [soportaMic, setSoportaMic] = useState(false);

  const recRef = useRef<EscucharVozHandle | null>(null);
  const micDelayTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const autoReadTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const avisoTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastAutoKeyRef = useRef<string | null>(null);
  const opcionesVozRef = useRef(opcionesVoz);
  opcionesVozRef.current = opcionesVoz;
  const onSeleccionarPorVozRef = useRef(onSeleccionarPorVoz);
  onSeleccionarPorVozRef.current = onSeleccionarPorVoz;

  useEffect(() => {
    setSoportaVoz(isSpeechSynthesisSupported());
    setSoportaMic(isVoiceRecognitionSupported());
    setAutoRead(getAutoReadPreference());

    const onSyncAuto = (e: Event) => {
      const custom = e as CustomEvent<boolean>;
      setAutoRead(Boolean(custom.detail));
    };
    window.addEventListener('universo-voice-auto-read-change', onSyncAuto);
    return () => {
      window.removeEventListener('universo-voice-auto-read-change', onSyncAuto);
      detenerVoz();
      recRef.current?.stop();
      if (micDelayTimerRef.current) clearTimeout(micDelayTimerRef.current);
      if (autoReadTimerRef.current) clearTimeout(autoReadTimerRef.current);
      if (avisoTimerRef.current) clearTimeout(avisoTimerRef.current);
    };
  }, []);

  const mostrarAvisoTemporal = useCallback((msg: string) => {
    setAvisoVoz(msg);
    if (avisoTimerRef.current) clearTimeout(avisoTimerRef.current);
    avisoTimerRef.current = setTimeout(() => setAvisoVoz(null), 3200);
  }, []);

  const leerAhora = useCallback(() => {
    if (!textoParaLeer.trim()) return;
    if (escuchando) {
      recRef.current?.stop();
      setEscuchando(false);
    }
    hablarTexto(textoParaLeer, {
      modo,
      onStart: () => setHablando(true),
      onEnd: () => setHablando(false),
      onError: () => {
        setHablando(false);
        mostrarAvisoTemporal('Tu navegador bloqueó la lectura en voz alta.');
      },
    });
  }, [textoParaLeer, modo, escuchando, mostrarAvisoTemporal]);

  const handleToggleLeer = useCallback(() => {
    if (hablando) {
      detenerVoz();
      setHablando(false);
      return;
    }
    leerAhora();
  }, [hablando, leerAhora]);

  // Lectura automática cuando cambia la pregunta o explicación (si el niño activó Auto)
  useEffect(() => {
    if (!autoRead || !soportaVoz || !autoReadKey || !textoParaLeer.trim() || escuchando) return;
    if (lastAutoKeyRef.current === autoReadKey) return;
    lastAutoKeyRef.current = autoReadKey;
    if (autoReadTimerRef.current) clearTimeout(autoReadTimerRef.current);
    autoReadTimerRef.current = setTimeout(() => {
      autoReadTimerRef.current = null;
      hablarTexto(textoParaLeer, {
        modo,
        onStart: () => setHablando(true),
        onEnd: () => setHablando(false),
        onError: () => setHablando(false),
      });
    }, 200);
    return () => {
      if (autoReadTimerRef.current) {
        clearTimeout(autoReadTimerRef.current);
        autoReadTimerRef.current = null;
      }
    };
  }, [autoRead, soportaVoz, autoReadKey, textoParaLeer, modo, escuchando]);

  // Atajo de teclado V para leer/detener la pregunta en voz alta
  useEffect(() => {
    if (!soportaVoz) return;
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const tag = target?.tagName?.toLowerCase();
      if (tag === 'input' || tag === 'textarea' || tag === 'select' || target?.isContentEditable) return;
      if (e.key.toLowerCase() === 'v' && !e.ctrlKey && !e.metaKey && !e.altKey) {
        e.preventDefault();
        handleToggleLeer();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [soportaVoz, handleToggleLeer]);

  const handleToggleAutoRead = () => {
    const next = !autoRead;
    setAutoRead(next);
    setAutoReadPreference(next);
    if (next) {
      lastAutoKeyRef.current = autoReadKey ?? null;
      leerAhora();
      mostrarAvisoTemporal('¡Asistente Cósmico en vivo activado! Te leeré cada reto.');
    } else {
      detenerVoz();
      setHablando(false);
      mostrarAvisoTemporal('Lectura automática desactivada.');
    }
  };

  const handleResponderPorVoz = () => {
    const opcionesActuales = opcionesVozRef.current;
    if (disabledVozInput || !opcionesActuales || opcionesActuales.length === 0 || !onSeleccionarPorVozRef.current) return;

    if (escuchando) {
      if (micDelayTimerRef.current) {
        clearTimeout(micDelayTimerRef.current);
        micDelayTimerRef.current = null;
      }
      recRef.current?.stop();
      recRef.current = null;
      setEscuchando(false);
      setAvisoVoz(null);
      return;
    }

    // 1. Apagar INMEDIATAMENTE al asistente de voz (IA) y cualquier temporizador pendiente
    const estabaHablando = hablando;
    if (autoReadTimerRef.current) {
      clearTimeout(autoReadTimerRef.current);
      autoReadTimerRef.current = null;
    }
    if (micDelayTimerRef.current) {
      clearTimeout(micDelayTimerRef.current);
      micDelayTimerRef.current = null;
    }
    detenerVoz();
    setHablando(false);

    // 2. Activar estado de escucha y dar un respiro breve (180ms) si la IA estaba hablando
    // para que el canal de audio del sistema quede 100% libre y el micrófono capture tu voz limpia
    setEscuchando(true);
    setAvisoVoz('¡Te escucho! Di tu respuesta o el número de opción...');

    const arrancarMicrofono = () => {
      micDelayTimerRef.current = null;
      const lista = opcionesVozRef.current;
      if (!lista || lista.length === 0) {
        setEscuchando(false);
        return;
      }
      recRef.current = iniciarReconocimientoVoz({
        opciones: lista,
        onMatch: (idx, transcript) => {
          setEscuchando(false);
          recRef.current = null;
          onSeleccionarPorVozRef.current?.(idx, transcript);
          mostrarAvisoTemporal(`¡Súper! Escuché "${transcript}" → Opción ${idx + 1} seleccionada.`);
        },
        onNoMatch: (transcript) => {
          setEscuchando(false);
          recRef.current = null;
          mostrarAvisoTemporal(
            transcript
              ? `Escuché "${transcript}". Intenta decir la palabra exacta o "opción 1, 2, 3 o 4".`
              : 'No pude reconocer una opción. ¡Habla fuerte y claro!',
          );
        },
        onError: (msg) => {
          setEscuchando(false);
          recRef.current = null;
          mostrarAvisoTemporal(msg);
        },
        onEnd: () => {
          setEscuchando(false);
          recRef.current = null;
        },
      });
    };

    if (estabaHablando) {
      micDelayTimerRef.current = setTimeout(arrancarMicrofono, 180);
    } else {
      arrancarMicrofono();
    }
  };

  const palette =
    tema === 'letralia'
      ? {
          idleBg: 'bg-indigo-950/85 border-violet-300/55 text-violet-100 hover:bg-indigo-900/90',
          activeBg: 'bg-gradient-to-r from-violet-500 to-fuchsia-500 border-violet-100 text-white shadow-[0_0_20px_rgba(192,132,252,0.75)]',
          kbd: 'bg-slate-950/60 border-violet-200/40 text-violet-100',
          bannerBorder: 'border-violet-300/60',
          orbGrad: 'from-violet-400 via-fuchsia-400 to-amber-300',
        }
      : tema === 'naturae'
        ? {
            idleBg: 'bg-emerald-950/80 border-emerald-400/45 text-emerald-100 hover:bg-emerald-900/85',
            activeBg: 'bg-gradient-to-r from-emerald-400 to-teal-300 border-emerald-100 text-slate-950 shadow-[0_0_20px_rgba(52,211,153,0.75)]',
            kbd: 'bg-slate-950/60 border-emerald-200/35 text-emerald-100',
            bannerBorder: 'border-emerald-300/60',
            orbGrad: 'from-emerald-400 via-teal-300 to-lime-300',
          }
        : {
            idleBg: 'bg-sky-950/80 border-cyan-300/50 text-cyan-100 hover:bg-sky-900/85',
            activeBg: 'bg-gradient-to-r from-cyan-400 to-sky-400 border-cyan-100 text-slate-950 shadow-[0_0_20px_rgba(34,211,238,0.75)]',
            kbd: 'bg-slate-950/60 border-cyan-200/35 text-cyan-100',
            bannerBorder: 'border-cyan-300/60',
            orbGrad: 'from-cyan-400 via-sky-400 to-violet-400',
          };

  if (!soportaVoz && !soportaMic) return null;

  return (
    <div className="relative inline-flex flex-wrap items-center gap-1.5">
      {soportaVoz && (
        <div className="inline-flex items-center rounded-full overflow-hidden">
          <button
            type="button"
            data-keep-compact="true"
            onClick={handleToggleLeer}
            aria-pressed={hablando}
            aria-label={hablando ? 'Detener Asistente de Voz' : 'Escuchar al Asistente de Voz (tecla V)'}
            title="Asistente de Voz Cósmico: leer con energía y expresión (tecla V)"
            className={`min-h-[34px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-l-full border text-xs font-extrabold tracking-wide cursor-pointer transition-all ${
              hablando ? palette.activeBg : palette.idleBg
            }`}
          >
            <OndasVozAnimadas activo={hablando} />
            <span>{hablando ? 'Hablando...' : 'Escuchar'}</span>
            <kbd className={`hidden sm:inline-flex items-center px-1.5 py-0.5 rounded-md border text-[10px] font-mono font-bold leading-none ${palette.kbd}`}>
              V
            </kbd>
          </button>

          <button
            type="button"
            data-keep-compact="true"
            onClick={handleToggleAutoRead}
            aria-pressed={autoRead}
            title={
              autoRead
                ? 'Lectura automática activada (clic para desactivar)'
                : 'Activar lectura automática en cada pregunta'
            }
            className={`min-h-[34px] inline-flex items-center px-2.5 py-1.5 rounded-r-full border-y border-r text-[10px] font-black uppercase tracking-wider cursor-pointer transition-all ${
              autoRead
                ? 'bg-amber-400/95 border-amber-200 text-slate-950 shadow-[0_0_12px_rgba(251,191,36,0.5)]'
                : `${palette.idleBg} opacity-85 hover:opacity-100`
            }`}
          >
            Auto
          </button>
        </div>
      )}

      {soportaMic && opcionesVoz && opcionesVoz.length > 0 && onSeleccionarPorVoz && !disabledVozInput && (
        <button
          type="button"
          data-keep-compact="true"
          onClick={handleResponderPorVoz}
          aria-pressed={escuchando}
          aria-label="Responder con tu voz usando el micrófono"
          title="Responder hablando (di tu respuesta o 'opción 1, 2, 3, 4')"
          className={`min-h-[34px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-xs font-extrabold cursor-pointer transition-all ${
            escuchando
              ? 'bg-rose-500 border-rose-200 text-white shadow-[0_0_18px_rgba(244,63,94,0.75)] animate-pulse'
              : palette.idleBg
          }`}
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" className="w-3.5 h-3.5 shrink-0" aria-hidden="true">
            <path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z" />
            <path d="M19 10v2a7 7 0 0 1-14 0v-2" />
            <line x1="12" y1="19" x2="12" y2="22" />
          </svg>
          <span>{escuchando ? 'Escuchando...' : 'Voz'}</span>
        </button>
      )}

      {/* Figura flotante del Asistente Cósmico hablando (sin texto, esquina inferior derecha) */}
      {hablando && (
        <button
          type="button"
          onClick={handleToggleLeer}
          aria-label="Asistente Estelar hablando (clic para detener)"
          title="Asistente Estelar hablando — clic para detener"
          className={`fixed bottom-5 right-5 z-[240] group flex items-center gap-2 rounded-full border ${palette.bannerBorder} bg-slate-950/90 p-2 pr-3 shadow-[0_12px_36px_rgba(0,0,0,0.65)] backdrop-blur-xl cursor-pointer transition-transform hover:scale-105`}
        >
          <span
            className={`relative w-11 h-11 rounded-full bg-gradient-to-br ${palette.orbGrad} flex items-center justify-center shrink-0 shadow-lg`}
          >
            <span className="absolute -inset-1 rounded-full border-2 border-cyan-300/60 animate-ping pointer-events-none" />
            <span className="text-xl select-none" aria-hidden="true">
              {modo === 'correcta' ? '🌟' : modo === 'incorrecta' ? '💫' : modo === 'boss' ? '⚡' : '🤖'}
            </span>
          </span>
          <span className="text-cyan-300">
            <OndasVozAnimadas activo />
          </span>
        </button>
      )}

      {!hablando && avisoVoz && (
        <div
          role="status"
          className="fixed bottom-5 left-1/2 -translate-x-1/2 z-[220] max-w-md px-4 py-2 rounded-2xl bg-slate-950/92 border border-cyan-300/50 text-xs font-bold text-cyan-100 shadow-2xl text-center backdrop-blur-md"
        >
          🎙️ {avisoVoz}
        </div>
      )}
    </div>
  );
}
