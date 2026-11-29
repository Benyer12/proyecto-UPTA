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
} from '../lib/voice-assistant';

interface AsistenteVozBotonProps {
  /** Texto que el Asistente de Voz leerá en voz alta (enunciado + opciones, o explicación tras responder) */
  textoParaLeer: string;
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

export default function AsistenteVozBoton({
  textoParaLeer,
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
  const avisoTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastAutoKeyRef = useRef<string | null>(null);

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
      onStart: () => setHablando(true),
      onEnd: () => setHablando(false),
      onError: () => {
        setHablando(false);
        mostrarAvisoTemporal('Tu navegador bloqueó la lectura en voz alta.');
      },
    });
  }, [textoParaLeer, escuchando, mostrarAvisoTemporal]);

  const handleToggleLeer = useCallback(() => {
    if (hablando) {
      detenerVoz();
      setHablando(false);
      return;
    }
    leerAhora();
  }, [hablando, leerAhora]);

  // Lectura automática cuando cambia la pregunta o explicación (si el niño activó Auto-leer)
  useEffect(() => {
    if (!autoRead || !soportaVoz || !autoReadKey || !textoParaLeer.trim()) return;
    if (lastAutoKeyRef.current === autoReadKey) return;
    lastAutoKeyRef.current = autoReadKey;
    const t = setTimeout(() => {
      hablarTexto(textoParaLeer, {
        onStart: () => setHablando(true),
        onEnd: () => setHablando(false),
        onError: () => setHablando(false),
      });
    }, 220);
    return () => clearTimeout(t);
  }, [autoRead, soportaVoz, autoReadKey, textoParaLeer]);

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
      mostrarAvisoTemporal('Asistente automático activado: leeré cada pregunta.');
    } else {
      detenerVoz();
      setHablando(false);
      mostrarAvisoTemporal('Lectura automática desactivada.');
    }
  };

  const handleResponderPorVoz = () => {
    if (disabledVozInput || !opcionesVoz || opcionesVoz.length === 0 || !onSeleccionarPorVoz) return;
    if (escuchando) {
      recRef.current?.stop();
      setEscuchando(false);
      return;
    }

    setEscuchando(true);
    setAvisoVoz('Escuchando tu respuesta... di la opción o el número.');
    recRef.current = iniciarReconocimientoVoz({
      opciones: opcionesVoz,
      onMatch: (idx, transcript) => {
        setEscuchando(false);
        onSeleccionarPorVoz(idx, transcript);
        mostrarAvisoTemporal(`Escuché "${transcript}" → Opción ${idx + 1} seleccionada.`);
      },
      onNoMatch: (transcript) => {
        setEscuchando(false);
        mostrarAvisoTemporal(
          transcript
            ? `Escuché "${transcript}", pero no coincide con una opción. Intenta decir "opción 1, 2, 3 o 4".`
            : 'No pude reconocer una opción. Intenta de nuevo.',
        );
      },
      onError: (msg) => {
        setEscuchando(false);
        mostrarAvisoTemporal(msg);
      },
      onEnd: () => {
        setEscuchando(false);
      },
    });
  };

  const palette =
    tema === 'letralia'
      ? {
          idleBg: 'bg-indigo-950/85 border-violet-300/55 text-violet-100 hover:bg-indigo-900/90',
          activeBg: 'bg-violet-500/80 border-violet-200 text-white shadow-[0_0_16px_rgba(167,139,250,0.6)]',
          kbd: 'bg-slate-950/60 border-violet-200/40 text-violet-100',
        }
      : tema === 'naturae'
        ? {
            idleBg: 'bg-emerald-950/80 border-emerald-400/45 text-emerald-100 hover:bg-emerald-900/85',
            activeBg: 'bg-emerald-500/80 border-emerald-200 text-slate-950 shadow-[0_0_16px_rgba(52,211,153,0.6)]',
            kbd: 'bg-slate-950/60 border-emerald-200/35 text-emerald-100',
          }
        : {
            idleBg: 'bg-sky-950/80 border-cyan-300/50 text-cyan-100 hover:bg-sky-900/85',
            activeBg: 'bg-cyan-400/85 border-cyan-100 text-slate-950 shadow-[0_0_16px_rgba(34,211,238,0.6)]',
            kbd: 'bg-slate-950/60 border-cyan-200/35 text-cyan-100',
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
            aria-label={hablando ? 'Detener lectura en voz alta' : 'Escuchar pregunta en voz alta (tecla V)'}
            title="Asistente de Voz: leer pregunta en voz alta (atajo: tecla V)"
            className={`min-h-[34px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-l-full border text-xs font-extrabold tracking-wide cursor-pointer transition-all ${
              hablando ? palette.activeBg : palette.idleBg
            }`}
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" className="w-3.5 h-3.5 shrink-0" aria-hidden="true">
              <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
              {hablando ? (
                <>
                  <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
                  <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
                </>
              ) : (
                <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
              )}
            </svg>
            <span>{hablando ? 'Detener' : 'Escuchar'}</span>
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
                ? 'bg-amber-400/90 border-amber-200 text-slate-950'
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
          title="Responder hablando (di la respuesta o 'opción 1, 2, 3, 4')"
          className={`min-h-[34px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-xs font-extrabold cursor-pointer transition-all ${
            escuchando
              ? 'bg-rose-500 border-rose-200 text-white shadow-[0_0_16px_rgba(244,63,94,0.65)] animate-pulse'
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

      {avisoVoz && (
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
