'use client';

import { useCallback, useEffect, useId, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import type { PreguntaCienciasNaturae } from '../../../lib/preguntas-naturae';
import { setNaturaeAmbientDucking } from '../../../lib/ambient-audio';
import { useSoundStore } from '../../../lib/sound-store';
import { useSettingsStore } from '../../../lib/settings-store';
import { playSoundEnabledChime, playStep } from '../../../lib/sound-engine';
import { HINT_SHORTCUT_LABELS } from '../../../lib/config/modal-safety-config';
import { useModalEscape } from '../../../lib/hooks/useModalEscape';
import { useHintShortcut } from '../../../lib/hooks/useHintShortcut';
import BotonSalidaMinijuego from '../shared-game/BotonSalidaMinijuego';
import { FuelBadge } from '../../../components/FuelBadge';
import AsistenteVozBoton from '../../../components/AsistenteVozBoton';
import { ArbustoFondoNaturae, HojasPrimerPlanoNaturae } from './MarcoArbustoNaturae';

interface ModalRetoNaturaeProps {
  pregunta: PreguntaCienciasNaturae;
  esJefeFinal: boolean;
  opcionElegida: number | null;
  estadoPregunta: 'esperando' | 'correcta' | 'incorrecta';
  onElegirOpcion: (idx: number) => void;
  onConfirmar: () => void;
  onContinuar: () => void;
  onSafeExit: () => void;
}

const LETRAS_OPCION = ['A', 'B', 'C', 'D'] as const;

const LUCIERNAGAS = [
  { left: '7%', top: '16%', size: 5, color: '#6EE7B7', delay: 0 },
  { left: '91%', top: '20%', size: 4.5, color: '#FDE68A', delay: 1.2 },
  { left: '10%', top: '82%', size: 4, color: '#5EEAD4', delay: 0.7 },
  { left: '88%', top: '78%', size: 5, color: '#A7F3D0', delay: 1.8 },
];

function formatearTiempo(seg: number): string {
  if (!Number.isFinite(seg) || seg < 0) return '0:00';
  const total = Math.floor(seg);
  const mins = Math.floor(total / 60);
  const secs = total % 60;
  return `${mins}:${String(secs).padStart(2, '0')}`;
}

/** Emblema botánico cristalino de Naturae (análogo a la Esfera Armilar de Numérix). */
function EmblemaHojaCristal({ esAudio, esJefe }: { esAudio: boolean; esJefe: boolean }) {
  const uid = useId().replace(/:/g, '');
  return (
    <svg
      width="46"
      height="46"
      viewBox="0 0 56 56"
      className="overflow-visible select-none pointer-events-none shrink-0"
      aria-hidden="true"
    >
      <defs>
        <radialGradient id={`natGlow-${uid}`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor={esJefe ? '#FDE047' : '#00FF88'} stopOpacity="0.65" />
          <stop offset="55%" stopColor="#10B981" stopOpacity="0.28" />
          <stop offset="100%" stopColor="#022C22" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`natLeaf-${uid}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={esJefe ? '#FEF08A' : '#ECFDF5'} />
          <stop offset="48%" stopColor={esJefe ? '#34D399' : '#6EE7B7'} />
          <stop offset="100%" stopColor="#059669" />
        </linearGradient>
      </defs>
      <circle cx="28" cy="28" r="27" fill={`url(#natGlow-${uid})`} />
      <circle
        cx="28"
        cy="28"
        r="20"
        fill="rgba(2, 44, 34, 0.72)"
        stroke={esJefe ? '#FDE047' : '#6EE7B7'}
        strokeWidth="1.5"
        strokeOpacity="0.7"
      />
      {esAudio ? (
        <g transform="translate(28 28)">
          <path
            d="M-8 -5 H-3 L3 -10 V10 L-3 5 H-8 C-9.2 5 -10 4.2 -10 3 V-3 C-10 -4.2 -9.2 -5 -8 -5 Z"
            fill={`url(#natLeaf-${uid})`}
            stroke="#ECFDF5"
            strokeWidth="1.2"
            strokeLinejoin="round"
          />
          <path
            d="M7 -5 C9.5 -2.5 9.5 2.5 7 5"
            fill="none"
            stroke="#A7F3D0"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
          <path
            d="M10.5 -8.5 C14.5 -4 14.5 4 10.5 8.5"
            fill="none"
            stroke="#00FF88"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeOpacity="0.85"
          />
        </g>
      ) : (
        <g transform="translate(28 28)">
          <path
            d="M-9 10 C-11 -4 -1 -13 11 -11 C12 2 4 12 -9 10 Z"
            fill={`url(#natLeaf-${uid})`}
            stroke="#FFFFFF"
            strokeWidth="1.3"
          />
          <path
            d="M-9 10 C-3 3 3 -3 9 -9"
            fill="none"
            stroke="#064E3B"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
          <circle cx="-1" cy="-2" r="2" fill="#ECFDF5" opacity="0.85" />
        </g>
      )}
    </svg>
  );
}

/** Filigrana botánica sutil en esquinas del marco (orgánica y serena). */
function EnredaderaEsquina({ posicion }: { posicion: 'top-left' | 'bottom-right' }) {
  const rot = posicion === 'bottom-right' ? 'rotate(180)' : undefined;
  return (
    <svg
      width="84"
      height="84"
      viewBox="0 0 84 84"
      fill="none"
      aria-hidden="true"
      className={`pointer-events-none select-none absolute opacity-45 ${
        posicion === 'top-left' ? 'top-2 left-2' : 'bottom-2 right-2'
      }`}
    >
      <g transform={rot ? `translate(84 84) ${rot}` : undefined}>
        <path
          d="M8 52 C8 22 22 8 52 8"
          stroke="#6EE7B7"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeOpacity="0.65"
        />
        <path
          d="M22 22 C16 14 17 7 25 8 C29 14 27 20 22 22 Z"
          fill="#34D399"
          fillOpacity="0.45"
          stroke="#A7F3D0"
          strokeWidth="1"
        />
        <path
          d="M12 36 C5 33 5 26 12 25 C16 29 15 34 12 36 Z"
          fill="#6EE7B7"
          fillOpacity="0.38"
        />
        <circle cx="44" cy="11" r="2.2" fill="#FDE68A" fillOpacity="0.85" />
      </g>
    </svg>
  );
}

export default function ModalRetoNaturae({
  pregunta,
  esJefeFinal,
  opcionElegida,
  estadoPregunta,
  onElegirOpcion,
  onConfirmar,
  onContinuar,
  onSafeExit,
}: ModalRetoNaturaeProps) {
  const muted = useSoundStore((s) => s.muted);
  const setMuted = useSoundStore((s) => s.setMuted);
  const isEco = useSettingsStore((s) => s.designMode === 'eco');

  const esRetoAudio = pregunta.tipo === 'audio_animal' && Boolean(pregunta.audioSrc);
  const esAragua = pregunta.categoriaFauna === 'aragua';

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [reproduciendo, setReproduciendo] = useState(false);
  const [yaEscuchado, setYaEscuchado] = useState(false);
  const [audioNoDisponible, setAudioNoDisponible] = useState(false);
  const [tiempoActual, setTiempoActual] = useState(0);
  const [duracionTotal, setDuracionTotal] = useState(0);
  const [mostrarPista, setMostrarPista] = useState(false);
  const [imagenFallida, setImagenFallida] = useState(false);

  const detenerAudio = useCallback(() => {
    const audio = audioRef.current;
    if (audio) {
      try {
        audio.pause();
        audio.currentTime = 0;
      } catch {}
    }
    setReproduciendo(false);
    setTiempoActual(0);
    setNaturaeAmbientDucking(false);
  }, []);

  const handleSalidaSegura = useCallback(() => {
    if (esJefeFinal) return;
    detenerAudio();
    onSafeExit();
  }, [esJefeFinal, detenerAudio, onSafeExit]);

  // Atajos globales: ESC para salir seguro (bloqueado en Jefe Final) y H para pista
  useModalEscape({
    isOpen: !esJefeFinal,
    onEscape: handleSalidaSegura,
    priority: 'modal',
  });

  useHintShortcut({
    isOpen: true,
    onToggle: () => setMostrarPista((prev) => !prev),
  });

  // Configura el reproductor local y restaura el volumen ambiental al desmontar
  useEffect(() => {
    if (!esRetoAudio || !pregunta.audioSrc) {
      setNaturaeAmbientDucking(false);
      return;
    }

    const audio = new Audio(pregunta.audioSrc);
    audio.preload = 'metadata';
    audioRef.current = audio;

    const handleLoadedMetadata = () => {
      if (Number.isFinite(audio.duration)) {
        setDuracionTotal(audio.duration);
      }
    };

    const handleTimeUpdate = () => {
      setTiempoActual(audio.currentTime || 0);
    };

    const handleEnded = () => {
      setReproduciendo(false);
      setTiempoActual(0);
      setNaturaeAmbientDucking(false);
    };

    const handleError = () => {
      console.warn(`Audio de fauna pendiente de cargar en public${pregunta.audioSrc}`);
      setReproduciendo(false);
      setAudioNoDisponible(true);
      setNaturaeAmbientDucking(false);
    };

    audio.addEventListener('loadedmetadata', handleLoadedMetadata);
    audio.addEventListener('timeupdate', handleTimeUpdate);
    audio.addEventListener('ended', handleEnded);
    audio.addEventListener('error', handleError);

    const unsubscribeMute = useSoundStore.subscribe((state) => {
      if (state.muted) {
        detenerAudio();
      }
    });

    return () => {
      unsubscribeMute();
      audio.removeEventListener('loadedmetadata', handleLoadedMetadata);
      audio.removeEventListener('timeupdate', handleTimeUpdate);
      audio.removeEventListener('ended', handleEnded);
      audio.removeEventListener('error', handleError);
      try {
        audio.pause();
        audio.src = '';
      } catch {}
      audioRef.current = null;
      setNaturaeAmbientDucking(false);
    };
  }, [esRetoAudio, pregunta.audioSrc, detenerAudio]);

  const handleToggleReproduccion = useCallback(() => {
    if (!esRetoAudio || !audioRef.current) return;

    if (muted) {
      setMuted(false);
      playSoundEnabledChime();
    }

    if (reproduciendo) {
      detenerAudio();
      return;
    }

    const audio = audioRef.current;
    setAudioNoDisponible(false);
    setNaturaeAmbientDucking(true);
    try {
      audio.currentTime = 0;
    } catch {}

    void audio
      .play()
      .then(() => {
        setReproduciendo(true);
        setYaEscuchado(true);
      })
      .catch(() => {
        setReproduciendo(false);
        setAudioNoDisponible(true);
        setNaturaeAmbientDucking(false);
      });
  }, [esRetoAudio, muted, setMuted, reproduciendo, detenerAudio]);

  const mostrarFeedback = estadoPregunta !== 'esperando';
  const opcionesCortas = pregunta.opciones.every((opt) => opt.length <= 36);
  const progresoAudioPct =
    duracionTotal > 0 ? Math.min(100, Math.round((tiempoActual / duracionTotal) * 100)) : 0;

  return (
    <motion.div
      role="dialog"
      aria-modal="true"
      aria-label={esJefeFinal ? 'Reto Final del Árbol de la Vida' : `Reto de Ciencias: ${pregunta.tema}`}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className={`fixed inset-0 z-[120] bg-[#010C09]/80 ${isEco ? '' : 'backdrop-blur-md'} flex items-center justify-center px-4 py-10 sm:px-10 sm:py-12 overflow-y-auto overflow-x-hidden`}
    >
      {/* Envoltorio con arbusto orgánico alrededor del HUD */}
      <motion.div
        initial={{ opacity: 0, scale: 0.94, y: 16 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 10 }}
        transition={{ type: 'spring', stiffness: 300, damping: 26 }}
        className="relative w-full max-w-2xl my-auto"
      >
        <ArbustoFondoNaturae isEco={isEco} />
        <HojasPrimerPlanoNaturae isEco={isEco} />

        <div
          className="relative z-10 w-full rounded-[30px] p-5 sm:p-7 text-white overflow-hidden liquid-glass"
          style={{
            background: isEco
              ? 'linear-gradient(165deg, #043227 0%, #022019 55%, #011510 100%)'
              : 'radial-gradient(circle at 18% 0%, rgba(16, 185, 129, 0.24) 0%, rgba(2, 40, 31, 0.92) 44%, rgba(1, 22, 17, 0.97) 100%)',
            borderTopWidth: '1.5px',
            borderRightWidth: '1.5px',
            borderLeftWidth: '1.5px',
            borderBottomWidth: '4px',
            borderStyle: 'solid',
            borderTopColor: 'rgba(167, 243, 208, 0.55)',
            borderRightColor: 'rgba(110, 231, 183, 0.35)',
            borderLeftColor: 'rgba(110, 231, 183, 0.35)',
            borderBottomColor: 'rgba(5, 150, 105, 0.72)',
            boxShadow:
              '0 28px 75px -18px rgba(0, 0, 0, 0.85), 0 0 42px rgba(16, 185, 129, 0.18), inset 0 1px 0 rgba(255, 255, 255, 0.24)',
          }}
        >
        {/* Detalles botánicos serenos en esquinas y 4 luciérnagas suaves */}
        <EnredaderaEsquina posicion="top-left" />
        <EnredaderaEsquina posicion="bottom-right" />
        {!isEco && LUCIERNAGAS.map((l, idx) => (
          <motion.span
            key={idx}
            aria-hidden="true"
            className="pointer-events-none absolute rounded-full"
            style={{
              left: l.left,
              top: l.top,
              width: l.size,
              height: l.size,
              backgroundColor: l.color,
              boxShadow: `0 0 12px ${l.color}`,
            }}
            animate={{ opacity: [0.18, 0.65, 0.18], y: [0, -4, 0] }}
            transition={{ duration: 4.2, repeat: Infinity, ease: 'easeInOut', delay: l.delay }}
          />
        ))}

        <div className="relative z-10 space-y-4">
          {/* ── CABECERA DEL SANTUARIO NATURAE ── */}
          <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-emerald-300/20">
            <div className="flex items-center gap-3 min-w-0">
              <EmblemaHojaCristal esAudio={esRetoAudio} esJefe={esJefeFinal} />
              <div className="min-w-0">
                <p className="text-[10px] font-black tracking-[0.22em] uppercase text-emerald-300/90">
                  {esJefeFinal ? 'CÚPULA DEL ÁRBOL DE LA VIDA' : 'SANTUARIO NATURAE · NIVEL 1'}
                </p>
                <div className="mt-1 flex flex-wrap items-center gap-2">
                  <span className="px-3 py-0.5 rounded-full bg-emerald-400/18 border border-emerald-300/45 text-xs font-extrabold text-emerald-100">
                    {esJefeFinal ? 'Desafío Final' : pregunta.tema}
                  </span>
                  {esRetoAudio && (
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[11px] font-extrabold tracking-wide border ${
                        esAragua
                          ? 'bg-amber-400/18 border-amber-300/55 text-amber-100'
                          : 'bg-cyan-400/18 border-cyan-300/50 text-cyan-100'
                      }`}
                    >
                      {esAragua ? 'Fauna · Estado Aragua' : 'Fauna · General'}
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* Controles accesibles: Combustible, Asistente de Voz, Pista (H) y Salida Segura (ESC) */}
            <div className="flex flex-wrap items-center justify-end gap-2 shrink-0">
              <FuelBadge compact />
              <AsistenteVozBoton
                tema="naturae"
                modo={
                  estadoPregunta === 'correcta'
                    ? 'correcta'
                    : estadoPregunta === 'incorrecta'
                      ? 'incorrecta'
                      : esJefeFinal
                        ? 'boss'
                        : 'pregunta'
                }
                autoReadKey={`${pregunta.pregunta}-${estadoPregunta}`}
                textoParaLeer={
                  estadoPregunta !== 'esperando'
                    ? `${estadoPregunta === 'correcta' ? 'Respuesta correcta.' : 'Respuesta incorrecta.'} ${
                        pregunta.explicacionBreve ||
                        `La respuesta correcta es ${pregunta.opciones[pregunta.correcta]}. ${pregunta.pista}`
                      }`
                    : `${esJefeFinal ? 'Reto final del Árbol de la Vida.' : `Desafío de ciencias, ${pregunta.tema}.`} ${pregunta.pregunta}. Las opciones son: ${pregunta.opciones.map((o, i) => `Opción ${i + 1}: ${o}`).join('. ')}.${mostrarPista ? ` Pista: ${pregunta.pista}` : ''}`
                }
                opcionesVoz={pregunta.opciones}
                onSeleccionarPorVoz={(idx) => onElegirOpcion(idx)}
                disabledVozInput={estadoPregunta !== 'esperando'}
              />
              <button
                type="button"
                onClick={() => setMostrarPista((prev) => !prev)}
                aria-pressed={mostrarPista}
                aria-label={HINT_SHORTCUT_LABELS.ariaLabel}
                title={HINT_SHORTCUT_LABELS.ariaLabel}
                data-keep-compact="true"
                className="min-h-[36px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-xs font-extrabold tracking-wide cursor-pointer transition-all"
                style={{
                  background: mostrarPista
                    ? 'linear-gradient(135deg, rgba(16, 185, 129, 0.52) 0%, rgba(52, 211, 153, 0.34) 100%)'
                    : 'rgba(2, 44, 34, 0.72)',
                  borderColor: mostrarPista
                    ? 'rgba(110, 231, 183, 0.88)'
                    : 'rgba(110, 231, 183, 0.42)',
                  color: '#ECFDF5',
                }}
              >
                <svg viewBox="0 0 20 20" fill="none" className="w-3.5 h-3.5 shrink-0 text-[#FDE047]" aria-hidden="true">
                  <path
                    d="M10 2.5C6.96 2.5 4.5 4.96 4.5 8C4.5 9.95 5.51 11.66 7.04 12.64C7.42 12.88 7.65 13.3 7.65 13.75V14.25C7.65 14.94 8.21 15.5 8.9 15.5H11.1C11.79 15.5 12.35 14.94 12.35 14.25V13.75C12.35 13.3 12.58 12.88 12.96 12.64C14.49 11.66 15.5 9.95 15.5 8C15.5 4.96 13.04 2.5 10 2.5Z"
                    stroke="currentColor"
                    strokeWidth="1.6"
                  />
                  <path d="M8.2 17.5H11.8" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
                </svg>
                <span>
                  {mostrarPista ? HINT_SHORTCUT_LABELS.hideText : HINT_SHORTCUT_LABELS.buttonText}
                </span>
                <kbd className="hidden sm:inline-flex items-center px-1.5 py-0.5 rounded-md bg-slate-950/60 border border-emerald-200/35 text-[10px] font-mono font-bold text-emerald-100 leading-none">
                  {HINT_SHORTCUT_LABELS.shortcutHint}
                </kbd>
              </button>
              {!esJefeFinal ? (
                <BotonSalidaMinijuego onSafeExit={handleSalidaSegura} />
              ) : (
                <span className="inline-flex items-center gap-1 rounded-full px-3 py-1 text-[11px] font-extrabold uppercase tracking-wider text-amber-100 border border-amber-300/40 bg-amber-950/50">
                  <span>🔒</span>
                  <span>Combate Final</span>
                </span>
              )}
            </div>
          </div>

          {/* ── TARJETA DEL ENUNCIADO (Alta legibilidad ≥ 18px, RNF-03) ── */}
          <div
            className="rounded-2xl px-4 py-4 sm:px-5 sm:py-4.5 border"
            style={{
              background:
                'linear-gradient(155deg, rgba(6, 78, 59, 0.42) 0%, rgba(2, 44, 34, 0.62) 100%)',
              borderColor: 'rgba(167, 243, 208, 0.28)',
              boxShadow: 'inset 0 1px 0 rgba(255, 255, 255, 0.12)',
            }}
          >
            <h3 className="text-lg sm:text-[20px] font-extrabold leading-snug text-[#F8FAFC] tracking-tight">
              {pregunta.pregunta}
            </h3>
          </div>

          {/* ── PISTA BOTÁNICA DESPLEGABLE (Botón Pista o tecla H) ── */}
          <AnimatePresence initial={false}>
            {mostrarPista && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.2 }}
                className="overflow-hidden"
              >
                <div className="rounded-2xl px-4 py-3 bg-[#04392C]/85 border border-[#FDE68A]/40 text-xs sm:text-sm text-emerald-50 flex items-start gap-2.5">
                  <span className="mt-0.5 inline-flex h-5 w-5 items-center justify-center rounded-full bg-amber-300/20 text-[#FDE047] font-black text-xs shrink-0">
                    ✦
                  </span>
                  <p className="leading-relaxed">
                    <strong className="text-[#FDE68A]">Pista del bosque:</strong> {pregunta.pista}
                  </p>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* ── CONSOLA BIO-ESCUCHA PARA RETOS DE FAUNA ── */}
          {esRetoAudio && (
            <div
              className="rounded-2xl p-4 border space-y-3 transition-colors"
              style={{
                background: reproduciendo
                  ? 'linear-gradient(135deg, rgba(16, 185, 129, 0.24) 0%, rgba(4, 47, 36, 0.85) 100%)'
                  : 'linear-gradient(135deg, rgba(6, 78, 59, 0.48) 0%, rgba(2, 34, 26, 0.82) 100%)',
                borderColor: reproduciendo
                  ? 'rgba(0, 255, 136, 0.72)'
                  : 'rgba(110, 231, 183, 0.34)',
                boxShadow: reproduciendo
                  ? '0 0 26px rgba(0, 255, 136, 0.16), inset 0 1px 0 rgba(255,255,255,0.16)'
                  : 'inset 0 1px 0 rgba(255,255,255,0.1)',
              }}
            >
              <div className="flex items-center gap-3.5">
                {/* Botón circular táctil Play/Stop */}
                <motion.button
                  type="button"
                  whileHover={{ scale: 1.06 }}
                  whileTap={{ scale: 0.94 }}
                  onClick={handleToggleReproduccion}
                  aria-label={reproduciendo ? 'Detener sonido del animal' : 'Escuchar sonido del animal'}
                  className="h-14 w-14 rounded-full flex items-center justify-center shrink-0 cursor-pointer transition-shadow"
                  style={{
                    background: reproduciendo
                      ? 'linear-gradient(145deg, #FDE047 0%, #F59E0B 100%)'
                      : 'linear-gradient(145deg, #34D399 0%, #059669 100%)',
                    color: '#02231B',
                    boxShadow: reproduciendo
                      ? '0 0 24px rgba(245, 158, 11, 0.5), inset 0 1px 0 rgba(255,255,255,0.65)'
                      : '0 0 22px rgba(16, 185, 129, 0.45), inset 0 1px 0 rgba(255,255,255,0.6)',
                  }}
                >
                  {reproduciendo ? (
                    <svg viewBox="0 0 20 20" fill="currentColor" className="w-6 h-6" aria-hidden="true">
                      <rect x="4.5" y="4" width="4" height="12" rx="1.2" />
                      <rect x="11.5" y="4" width="4" height="12" rx="1.2" />
                    </svg>
                  ) : (
                    <svg viewBox="0 0 20 20" fill="currentColor" className="w-6 h-6 ml-0.5" aria-hidden="true">
                      <path d="M5 4.2a1 1 0 0 1 1.52-.85l9.4 5.8a1 1 0 0 1 0 1.7l-9.4 5.8A1 1 0 0 1 5 15.8V4.2Z" />
                    </svg>
                  )}
                </motion.button>

                {/* Estado, barra de progreso y tiempo */}
                <div className="flex-1 min-w-0 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-extrabold text-emerald-50 truncate">
                      {reproduciendo
                        ? 'Escuchando sonido de la naturaleza...'
                        : yaEscuchado
                          ? 'Pulsa para volver a escuchar'
                          : 'Pulsa el botón para escuchar al animal'}
                    </span>
                    <span className="font-mono text-[11px] font-bold text-emerald-200/85 tabular-nums shrink-0">
                      {formatearTiempo(tiempoActual)}
                      {duracionTotal > 0 ? ` / ${formatearTiempo(duracionTotal)}` : ''}
                    </span>
                  </div>

                  <div className="h-2 rounded-full bg-[#011A14]/90 border border-emerald-400/20 overflow-hidden">
                    <div
                      className="h-full rounded-full transition-[width] duration-150"
                      style={{
                        width: `${reproduciendo ? Math.max(4, progresoAudioPct) : progresoAudioPct}%`,
                        background: 'linear-gradient(90deg, #10B981 0%, #6EE7B7 65%, #FDE047 100%)',
                      }}
                    />
                  </div>
                </div>

                {/* Ondas acústicas orgánicas */}
                <div
                  aria-hidden="true"
                  className="hidden sm:flex items-end justify-center gap-1 h-11 px-3 rounded-xl bg-[#011A14]/75 border border-emerald-400/25 shrink-0"
                >
                  {[0.4, 0.85, 0.6, 1, 0.72, 0.9, 0.45].map((scale, idx) => (
                    <motion.span
                      key={idx}
                      className="w-1.5 rounded-full bg-gradient-to-t from-emerald-400 to-[#A7F3D0]"
                      animate={
                        reproduciendo
                          ? { height: ['20%', `${Math.round(scale * 84)}%`, '24%'] }
                          : { height: '24%' }
                      }
                      transition={
                        reproduciendo
                          ? {
                              duration: 0.5 + idx * 0.06,
                              repeat: Infinity,
                              ease: 'easeInOut',
                              delay: idx * 0.05,
                            }
                          : { duration: 0.2 }
                      }
                    />
                  ))}
                </div>
              </div>

              {muted && !audioNoDisponible && (
                <p className="text-xs text-amber-200/90">
                  El sonido está silenciado; al pulsar reproducir se activará automáticamente.
                </p>
              )}

              {audioNoDisponible && (
                <div className="rounded-xl bg-amber-950/50 border border-amber-400/35 px-3 py-2 text-xs text-amber-100 space-y-1">
                  <p className="font-bold">
                    El sonido de este animal está en preparación. Usa la pista sonora para descubrirlo:
                  </p>
                  {pregunta.descripcionSonido && (
                    <p className="text-emerald-100/90">
                      <strong>Pista sonora:</strong> {pregunta.descripcionSonido}
                    </p>
                  )}
                </div>
              )}
            </div>
          )}

          {/* ── OPCIONES EN BIO-CÁPSULAS TÁCTILES CON BISEL 3D SUAVE ── */}
          <div className={`grid gap-3 ${opcionesCortas ? 'grid-cols-1 sm:grid-cols-2' : 'grid-cols-1'}`}>
            {pregunta.opciones.map((opt, idx) => {
              const sel = opcionElegida === idx;
              const isCorrect = mostrarFeedback && idx === pregunta.correcta;
              const isWrong = estadoPregunta === 'incorrecta' && sel && idx !== pregunta.correcta;
              const dimmed = mostrarFeedback && !isCorrect && !isWrong;

              const palette = isCorrect
                ? {
                    bg: 'linear-gradient(180deg, rgba(16, 185, 129, 0.36) 0%, rgba(6, 95, 70, 0.65) 100%)',
                    border: '#6EE7B7',
                    bevel: '#059669',
                    badgeBg: '#00FF88',
                    badgeText: '#02231B',
                    glow: '0 0 24px rgba(0, 255, 136, 0.32)',
                  }
                : isWrong
                  ? {
                      bg: 'linear-gradient(180deg, rgba(244, 63, 94, 0.3) 0%, rgba(136, 19, 55, 0.55) 100%)',
                      border: '#FDA4AF',
                      bevel: '#BE123C',
                      badgeBg: '#FB7185',
                      badgeText: '#FFFFFF',
                      glow: '0 0 20px rgba(244, 63, 94, 0.28)',
                    }
                  : sel
                    ? {
                        bg: 'linear-gradient(180deg, rgba(52, 211, 153, 0.28) 0%, rgba(6, 78, 59, 0.72) 100%)',
                        border: '#6EE7B7',
                        bevel: '#10B981',
                        badgeBg: '#34D399',
                        badgeText: '#02231B',
                        glow: '0 0 22px rgba(52, 211, 153, 0.28)',
                      }
                    : {
                        bg: 'linear-gradient(180deg, rgba(255, 255, 255, 0.08) 0%, rgba(2, 44, 34, 0.62) 100%)',
                        border: 'rgba(167, 243, 208, 0.28)',
                        bevel: 'rgba(6, 78, 59, 0.95)',
                        badgeBg: 'rgba(16, 185, 129, 0.24)',
                        badgeText: '#A7F3D0',
                        glow: '0 6px 16px rgba(0, 0, 0, 0.26)',
                      };

              return (
                <motion.button
                  key={idx}
                  type="button"
                  disabled={mostrarFeedback}
                  whileHover={mostrarFeedback ? undefined : { y: -2, scale: 1.012 }}
                  whileTap={mostrarFeedback ? undefined : { scale: 0.985 }}
                  onClick={() => {
                    onElegirOpcion(idx);
                    playStep();
                  }}
                  className={`w-full min-h-[54px] text-left px-3.5 py-3 rounded-2xl text-sm sm:text-base font-bold transition-opacity flex items-center gap-3 ${
                    mostrarFeedback ? 'cursor-default' : 'cursor-pointer'
                  } ${dimmed ? 'opacity-55' : 'opacity-100'}`}
                  style={{
                    background: palette.bg,
                    borderTopWidth: '1.5px',
                    borderRightWidth: '1.5px',
                    borderLeftWidth: '1.5px',
                    borderBottomWidth: '4px',
                    borderStyle: 'solid',
                    borderTopColor: palette.border,
                    borderRightColor: palette.border,
                    borderLeftColor: palette.border,
                    borderBottomColor: palette.bevel,
                    boxShadow: palette.glow,
                  }}
                >
                  <span
                    className="h-8 w-8 rounded-xl flex items-center justify-center text-xs font-black shrink-0 border border-white/15"
                    style={{
                      background: palette.badgeBg,
                      color: palette.badgeText,
                    }}
                  >
                    {isCorrect ? '✓' : isWrong ? '✕' : LETRAS_OPCION[idx] ?? idx + 1}
                  </span>
                  <span className="leading-snug text-emerald-50">{opt}</span>
                </motion.button>
              );
            })}
          </div>

          {/* ── TARJETA DE RETROALIMENTACIÓN FORMATIVA ── */}
          <AnimatePresence initial={false}>
            {mostrarFeedback && (
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className={`rounded-2xl p-4 border space-y-2.5 ${
                  estadoPregunta === 'correcta'
                    ? 'bg-emerald-500/18 border-emerald-300/55'
                    : 'bg-rose-500/16 border-rose-300/45'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p
                    className={`text-sm sm:text-base font-black ${
                      estadoPregunta === 'correcta' ? 'text-[#00FF88]' : 'text-rose-200'
                    }`}
                  >
                    {estadoPregunta === 'correcta'
                      ? '¡Descubrimiento completado! +1 ★'
                      : `¡Buen intento! (-1 combustible) Respuesta correcta: ${pregunta.opciones[pregunta.correcta]}`}
                  </p>
                </div>

                {esRetoAudio && pregunta.imagenSrc && !imagenFallida && (
                  <div className="overflow-hidden rounded-xl border border-emerald-300/35 max-h-40">
                    <img
                      src={pregunta.imagenSrc}
                      alt={pregunta.animalNombre || 'Fauna identificada'}
                      onError={() => setImagenFallida(true)}
                      className="w-full h-40 object-cover"
                    />
                  </div>
                )}

                {pregunta.explicacionBreve && (
                  <p className="text-xs sm:text-sm text-emerald-50/95 leading-relaxed">
                    {pregunta.explicacionBreve}
                  </p>
                )}

                {esRetoAudio && (pregunta.nombreCientifico || pregunta.habitat) && (
                  <div className="flex flex-wrap gap-2 pt-1.5 border-t border-white/10 text-xs text-emerald-100/90">
                    {pregunta.nombreCientifico && (
                      <span className="px-2.5 py-1 rounded-lg bg-[#011A14]/65 border border-emerald-400/25">
                        <strong>Especie:</strong> <em>{pregunta.nombreCientifico}</em>
                      </span>
                    )}
                    {pregunta.habitat && (
                      <span className="px-2.5 py-1 rounded-lg bg-[#011A14]/65 border border-emerald-400/25">
                        <strong>Hábitat:</strong> {pregunta.habitat}
                      </span>
                    )}
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>

          {/* ── BOTÓN DE ACCIÓN PRINCIPAL ── */}
          {!mostrarFeedback ? (
            <motion.button
              type="button"
              disabled={opcionElegida === null}
              whileHover={opcionElegida === null ? undefined : { scale: 1.015 }}
              whileTap={opcionElegida === null ? undefined : { scale: 0.985 }}
              onClick={() => {
                detenerAudio();
                onConfirmar();
              }}
              className="w-full min-h-[50px] py-3 rounded-2xl font-black text-sm tracking-[0.16em] uppercase disabled:opacity-45 cursor-pointer transition-all"
              style={{
                background: 'linear-gradient(135deg, #34D399 0%, #10B981 55%, #059669 100%)',
                color: '#02231B',
                borderBottomWidth: '4px',
                borderBottomStyle: 'solid',
                borderBottomColor: '#047857',
                boxShadow:
                  opcionElegida === null
                    ? 'none'
                    : '0 10px 26px -8px rgba(16, 185, 129, 0.65), inset 0 1px 0 rgba(255,255,255,0.45)',
              }}
            >
              Confirmar respuesta
            </motion.button>
          ) : (
            <motion.button
              type="button"
              whileHover={{ scale: 1.015 }}
              whileTap={{ scale: 0.985 }}
              onClick={() => {
                detenerAudio();
                onContinuar();
              }}
              className="w-full min-h-[50px] py-3 rounded-2xl font-black text-sm tracking-[0.16em] uppercase cursor-pointer transition-all"
              style={{
                background: 'linear-gradient(135deg, #6EE7B7 0%, #00FF88 60%, #10B981 100%)',
                color: '#02231B',
                borderBottomWidth: '4px',
                borderBottomStyle: 'solid',
                borderBottomColor: '#047857',
                boxShadow:
                  '0 10px 28px -8px rgba(0, 255, 136, 0.55), inset 0 1px 0 rgba(255,255,255,0.6)',
              }}
            >
              {esJefeFinal && estadoPregunta === 'correcta'
                ? 'Completar Santuario Naturae'
                : 'Continuar expedición →'}
            </motion.button>
          )}
        </div>
        </div>
      </motion.div>
    </motion.div>
  );
}
