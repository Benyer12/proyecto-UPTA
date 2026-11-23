'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import type { PreguntaCienciasNaturae } from '../../../lib/preguntas-naturae';
import { setNaturaeAmbientDucking } from '../../../lib/ambient-audio';
import { useSoundStore } from '../../../lib/sound-store';
import { playSoundEnabledChime } from '../../../lib/sound-engine';

interface ModalRetoNaturaeProps {
  pregunta: PreguntaCienciasNaturae;
  esJefeFinal: boolean;
  opcionElegida: number | null;
  estadoPregunta: 'esperando' | 'correcta' | 'incorrecta';
  onElegirOpcion: (idx: number) => void;
  onConfirmar: () => void;
  onContinuar: () => void;
}

export default function ModalRetoNaturae({
  pregunta,
  esJefeFinal,
  opcionElegida,
  estadoPregunta,
  onElegirOpcion,
  onConfirmar,
  onContinuar,
}: ModalRetoNaturaeProps) {
  const muted = useSoundStore((s) => s.muted);
  const setMuted = useSoundStore((s) => s.setMuted);

  const esRetoAudio = pregunta.tipo === 'audio_animal' && Boolean(pregunta.audioSrc);
  const esAragua = pregunta.categoriaFauna === 'aragua';

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [reproduciendo, setReproduciendo] = useState(false);
  const [yaEscuchado, setYaEscuchado] = useState(false);
  const [audioNoDisponible, setAudioNoDisponible] = useState(false);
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
    setNaturaeAmbientDucking(false);
  }, []);

  // Configura el reproductor local y restaura el volumen ambiental al desmontar
  useEffect(() => {
    if (!esRetoAudio || !pregunta.audioSrc) {
      setNaturaeAmbientDucking(false);
      return;
    }

    const audio = new Audio(pregunta.audioSrc);
    audio.preload = 'auto';
    audioRef.current = audio;

    const handleEnded = () => {
      setReproduciendo(false);
      setNaturaeAmbientDucking(false);
    };

    const handleError = () => {
      console.warn(`Audio de fauna pendiente de cargar en public${pregunta.audioSrc}`);
      setReproduciendo(false);
      setAudioNoDisponible(true);
      setNaturaeAmbientDucking(false);
    };

    audio.addEventListener('ended', handleEnded);
    audio.addEventListener('error', handleError);

    // Si se activa el silencio global mientras suena el animal, detenemos el clip desde la suscripción externa
    const unsubscribeMute = useSoundStore.subscribe((state) => {
      if (state.muted) {
        detenerAudio();
      }
    });

    return () => {
      unsubscribeMute();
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

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[120] bg-slate-950/75 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto"
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.96, y: 8 }}
        transition={{ duration: 0.22 }}
        className="w-full max-w-lg rounded-3xl p-5 sm:p-6 bg-[#02231B]/95 border border-emerald-400/45 text-white space-y-4 shadow-2xl my-auto"
      >
        {/* Cabecera de categoría y origen de fauna */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="px-3 py-1 rounded-full bg-emerald-500/20 border border-emerald-400/40 text-xs font-bold text-emerald-200">
            {esJefeFinal ? 'Reto Final: Árbol de la Vida' : pregunta.tema}
          </span>

          {esRetoAudio && (
            <span
              className={`px-3 py-1 rounded-full text-xs font-extrabold tracking-wide border ${
                esAragua
                  ? 'bg-amber-400/15 border-amber-300/50 text-amber-200'
                  : 'bg-cyan-400/15 border-cyan-300/45 text-cyan-200'
              }`}
            >
              {esAragua ? 'Fauna · Estado Aragua' : 'Fauna · General'}
            </span>
          )}
        </div>

        {/* Enunciado (tipografía clara ≥ 18px según RNF-03) */}
        <h3 className="text-lg sm:text-[19px] font-bold leading-snug text-white">
          {pregunta.pregunta}
        </h3>

        {/* Módulo interactivo de Bio-Escucha para preguntas auditivas */}
        {esRetoAudio && (
          <div
            className="rounded-2xl p-4 border space-y-3"
            style={{
              background:
                'linear-gradient(135deg, rgba(6, 78, 59, 0.55) 0%, rgba(2, 44, 34, 0.78) 100%)',
              borderColor: reproduciendo
                ? 'rgba(0, 255, 136, 0.72)'
                : 'rgba(110, 231, 183, 0.35)',
            }}
          >
            <div className="flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={handleToggleReproduccion}
                className="min-h-[48px] flex-1 px-4 py-2.5 rounded-xl font-extrabold text-sm tracking-wide flex items-center justify-center gap-2.5 transition-all cursor-pointer"
                style={{
                  background: reproduciendo
                    ? 'linear-gradient(135deg, #F59E0B 0%, #D97706 100%)'
                    : 'linear-gradient(135deg, #10B981 0%, #059669 100%)',
                  color: '#02231B',
                  boxShadow: reproduciendo
                    ? '0 0 22px rgba(245, 158, 11, 0.35)'
                    : '0 0 22px rgba(16, 185, 129, 0.3)',
                }}
              >
                {reproduciendo ? (
                  <>
                    <svg viewBox="0 0 20 20" fill="currentColor" className="w-5 h-5 shrink-0" aria-hidden="true">
                      <rect x="4.5" y="4.5" width="4" height="11" rx="1" />
                      <rect x="11.5" y="4.5" width="4" height="11" rx="1" />
                    </svg>
                    <span>Detener sonido</span>
                  </>
                ) : (
                  <>
                    <svg viewBox="0 0 20 20" fill="currentColor" className="w-5 h-5 shrink-0" aria-hidden="true">
                      <path d="M5 4.5a1 1 0 0 1 1.52-.85l9.2 5.5a1 1 0 0 1 0 1.7l-9.2 5.5A1 1 0 0 1 5 15.5v-11Z" />
                    </svg>
                    <span>{yaEscuchado ? 'Volver a escuchar' : 'Escuchar sonido del animal'}</span>
                  </>
                )}
              </button>

              {/* Visualizador animado de ondas acústicas */}
              <div
                aria-hidden="true"
                className="flex items-end justify-center gap-1 h-10 px-3 rounded-xl bg-[#011A14]/75 border border-emerald-400/25 shrink-0"
              >
                {[0.45, 0.9, 0.65, 1, 0.55].map((scale, idx) => (
                  <motion.span
                    key={idx}
                    className="w-1.5 rounded-full bg-[#00FF88]"
                    animate={
                      reproduciendo
                        ? { height: ['22%', `${Math.round(scale * 82)}%`, '28%'] }
                        : { height: '24%' }
                    }
                    transition={
                      reproduciendo
                        ? {
                            duration: 0.55 + idx * 0.08,
                            repeat: Infinity,
                            ease: 'easeInOut',
                            delay: idx * 0.07,
                          }
                        : { duration: 0.2 }
                    }
                  />
                ))}
              </div>
            </div>

            {muted && !audioNoDisponible && (
              <p className="text-xs text-amber-200/90">
                El sonido global está silenciado; al pulsar el botón se activará automáticamente para que puedas escuchar.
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

        {/* Pista pedagógica */}
        <p className="text-xs sm:text-sm text-emerald-200/85 bg-emerald-950/60 px-3.5 py-2.5 rounded-xl border border-emerald-500/20">
          <strong className="text-emerald-200">Pista:</strong> {pregunta.pista}
        </p>

        {/* Opciones de respuesta (mínimo 48px de altura según RNF-03) */}
        <div className="space-y-2.5">
          {pregunta.opciones.map((opt, idx) => {
            const sel = opcionElegida === idx;
            const isCorrect = mostrarFeedback && idx === pregunta.correcta;
            const isWrong = estadoPregunta === 'incorrecta' && sel && idx !== pregunta.correcta;

            return (
              <button
                key={idx}
                type="button"
                disabled={mostrarFeedback}
                onClick={() => onElegirOpcion(idx)}
                className="w-full min-h-[48px] text-left px-4 py-3 rounded-xl border text-sm sm:text-base font-semibold transition-all cursor-pointer disabled:cursor-default"
                style={{
                  borderColor: isCorrect
                    ? '#00FF88'
                    : isWrong
                      ? '#FB7185'
                      : sel
                        ? '#34D399'
                        : 'rgba(167, 243, 208, 0.22)',
                  background: isCorrect
                    ? 'rgba(16, 185, 129, 0.28)'
                    : isWrong
                      ? 'rgba(244, 63, 94, 0.24)'
                      : sel
                        ? 'rgba(52, 211, 153, 0.16)'
                        : 'rgba(255, 255, 255, 0.04)',
                }}
              >
                {opt}
              </button>
            );
          })}
        </div>

        {/* Retroalimentación formativa al responder */}
        {mostrarFeedback && (
          <div
            className={`rounded-2xl p-3.5 border space-y-2 ${
              estadoPregunta === 'correcta'
                ? 'bg-emerald-500/15 border-emerald-400/50'
                : 'bg-rose-500/15 border-rose-400/45'
            }`}
          >
            <p
              className={`text-sm font-black ${
                estadoPregunta === 'correcta' ? 'text-[#00FF88]' : 'text-rose-200'
              }`}
            >
              {estadoPregunta === 'correcta'
                ? '¡Excelente observación científica! +1 ★'
                : `¡Buen intento! La respuesta correcta es: ${pregunta.opciones[pregunta.correcta]}`}
            </p>

            {esRetoAudio && pregunta.imagenSrc && !imagenFallida && (
              <div className="overflow-hidden rounded-xl border border-emerald-300/30 max-h-40">
                <img
                  src={pregunta.imagenSrc}
                  alt={pregunta.animalNombre || 'Fauna identificada'}
                  onError={() => setImagenFallida(true)}
                  className="w-full h-40 object-cover"
                />
              </div>
            )}

            {pregunta.explicacionBreve && (
              <p className="text-xs sm:text-sm text-emerald-50/90 leading-relaxed">
                {pregunta.explicacionBreve}
              </p>
            )}

            {esRetoAudio && (pregunta.nombreCientifico || pregunta.habitat) && (
              <div className="text-xs text-emerald-200/85 pt-1 border-t border-white/10 space-y-0.5">
                {pregunta.nombreCientifico && (
                  <p>
                    <strong>Nombre científico:</strong> <em>{pregunta.nombreCientifico}</em>
                  </p>
                )}
                {pregunta.habitat && (
                  <p>
                    <strong>Hábitat:</strong> {pregunta.habitat}
                  </p>
                )}
              </div>
            )}
          </div>
        )}

        {/* Botón de acción principal */}
        {!mostrarFeedback ? (
          <button
            type="button"
            disabled={opcionElegida === null}
            onClick={() => {
              detenerAudio();
              onConfirmar();
            }}
            className="w-full min-h-[48px] py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-sm uppercase tracking-wider disabled:opacity-45 cursor-pointer transition-colors"
          >
            Confirmar respuesta
          </button>
        ) : (
          <button
            type="button"
            onClick={() => {
              detenerAudio();
              onContinuar();
            }}
            className="w-full min-h-[48px] py-3 rounded-xl bg-[#00FF88] hover:bg-emerald-300 text-slate-950 font-black text-sm uppercase tracking-wider cursor-pointer transition-colors"
          >
            {esJefeFinal && estadoPregunta === 'correcta'
              ? 'Completar Santuario Naturae'
              : 'Continuar exploración'}
          </button>
        )}
      </motion.div>
    </motion.div>
  );
}
