'use client';

import { useEffect, useState, useSyncExternalStore } from 'react';
import { createPortal } from 'react-dom';
import Link from 'next/link';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { LiquidGlass } from './ui/glasscn/liquid-glass';
import { OrbitalSpinner } from './ui/PanelSkeletons';
import {
  OPEN_TUTORIAL_MODAL_EVENT,
  openInteractiveTutorial,
  SUPADEMO_DIRECT_URL,
  SUPADEMO_EMBED_URL,
} from '../lib/tutorial-demo';

function PlayIcon({ className = 'w-4 h-4' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <circle cx="12" cy="12" r="9.25" stroke="currentColor" strokeWidth="1.8" />
      <path d="M10 8.6L16 12L10 15.4V8.6Z" fill="currentColor" />
    </svg>
  );
}

export function InteractiveTutorialEmbed() {
  const [loaded, setLoaded] = useState(false);

  return (
    <LiquidGlass
      blur={4}
      refraction={14}
      bezel={0.26}
      className="rounded-3xl border border-[#67E8F9]/30 bg-[#050a18]/[0.48] p-4 sm:p-6 space-y-4"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="space-y-1">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#67E8F9]/35 bg-[#67E8F9]/10 px-3 py-1 font-mono text-[11px] font-bold uppercase tracking-wider text-[#67E8F9]">
            <PlayIcon className="w-3.5 h-3.5" />
            <span>Demo interactiva · Paso a paso</span>
          </span>
          <h3 className="text-lg sm:text-xl font-bold text-white">
            Recorrido interactivo de la plataforma
          </h3>
          <p className="text-xs sm:text-sm text-white/70">
            Haz clic en los pasos guiados para explorar cómo navegar por los planetas y jugar.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={openInteractiveTutorial}
            className="min-h-[38px] inline-flex items-center gap-1.5 rounded-full border border-[#67E8F9]/40 bg-[#67E8F9]/15 hover:bg-[#67E8F9]/25 px-4 py-1.5 text-xs font-bold text-[#67E8F9] transition-colors cursor-pointer"
          >
            <PlayIcon className="w-3.5 h-3.5" />
            <span>Pantalla completa</span>
          </button>
          <a
            href={SUPADEMO_DIRECT_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="min-h-[38px] inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.06] hover:bg-white/[0.12] px-4 py-1.5 text-xs font-semibold text-white/85 hover:text-white transition-colors no-underline"
          >
            <span>Abrir en pestaña nueva ↗</span>
          </a>
        </div>
      </div>

      <div className="relative w-full aspect-video rounded-2xl overflow-hidden border border-white/15 bg-[#040814]">
        {!loaded && (
          <div className="absolute inset-0 z-10 flex items-center justify-center bg-[#040814]/90">
            <OrbitalSpinner size="lg" label="Cargando tutorial interactivo..." />
          </div>
        )}
        <iframe
          src={SUPADEMO_EMBED_URL}
          title="Tutorial interactivo de Universo del Conocimiento"
          loading="lazy"
          allow="clipboard-write; fullscreen"
          allowFullScreen
          referrerPolicy="strict-origin-when-cross-origin"
          onLoad={() => setLoaded(true)}
          className="absolute inset-0 h-full w-full border-0"
        />
      </div>
    </LiquidGlass>
  );
}

export function TutorialTriggerButton({
  label = 'Ver tutorial interactivo',
  className = '',
}: {
  label?: string;
  className?: string;
}) {
  return (
    <button
      type="button"
      onClick={openInteractiveTutorial}
      className={
        className ||
        'min-h-[44px] inline-flex items-center justify-center gap-2 rounded-full border border-[#67E8F9]/40 bg-[#67E8F9]/15 hover:bg-[#67E8F9]/25 px-5 py-2.5 text-sm font-bold text-[#67E8F9] transition-colors cursor-pointer'
      }
    >
      <PlayIcon className="w-4 h-4 shrink-0" />
      <span>{label}</span>
    </button>
  );
}

const emptySubscribe = () => () => {};

export function InteractiveTutorialModalHost() {
  const prefersReducedMotion = useReducedMotion();
  const mounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  );
  const [isOpen, setIsOpen] = useState(false);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    const handleOpen = () => {
      setLoaded(false);
      setIsOpen(true);
    };

    window.addEventListener(OPEN_TUTORIAL_MODAL_EVENT, handleOpen);
    return () => {
      window.removeEventListener(OPEN_TUTORIAL_MODAL_EVENT, handleOpen);
    };
  }, []);

  useEffect(() => {
    if (!isOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen]);

  if (!mounted || typeof document === 'undefined') return null;

  return createPortal(
    <AnimatePresence>
      {isOpen && (
        <motion.div
          data-tutorial-modal="true"
          role="dialog"
          aria-modal="true"
          aria-labelledby="tutorial-modal-title"
          initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={(e) => {
            if (e.target === e.currentTarget) setIsOpen(false);
          }}
          className="fixed inset-0 z-[215] flex items-center justify-center bg-black/75 backdrop-blur-md p-3 sm:p-6"
        >
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.97, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.97, y: 8 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            className="liquid-glass-modal relative flex flex-col w-full max-w-6xl h-[86vh] max-h-[820px] rounded-3xl border border-white/20 overflow-hidden shadow-[0_28px_90px_-15px_rgba(0,0,0,0.85)]"
          >
            <header className="flex flex-wrap items-center justify-between gap-3 px-4 sm:px-6 py-3.5 border-b border-white/12 bg-white/[0.04] shrink-0">
              <div className="flex items-center gap-3 min-w-0">
                <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-[#67E8F9]/40 bg-[#67E8F9]/15 text-[#67E8F9] shrink-0">
                  <PlayIcon className="w-5 h-5" />
                </span>
                <div className="min-w-0">
                  <h2 id="tutorial-modal-title" className="text-sm sm:text-base font-bold text-white truncate">
                    Tutorial interactivo
                  </h2>
                  <p className="text-xs text-white/65 truncate">
                    Recorrido guiado por Universo del Conocimiento
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <Link
                  href="/how-to-play"
                  onClick={() => setIsOpen(false)}
                  className="min-h-[34px] inline-flex items-center rounded-full border border-white/15 bg-white/[0.05] hover:bg-white/[0.12] px-3.5 py-1 text-xs font-semibold text-white/85 hover:text-white transition-colors no-underline"
                >
                  Ver guía escrita
                </Link>
                <a
                  href={SUPADEMO_DIRECT_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="min-h-[34px] inline-flex items-center rounded-full border border-[#67E8F9]/35 bg-[#67E8F9]/12 hover:bg-[#67E8F9]/22 px-3.5 py-1 text-xs font-semibold text-[#67E8F9] transition-colors no-underline"
                >
                  Abrir aparte ↗
                </a>
                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  aria-label="Cerrar tutorial interactivo"
                  className="w-9 h-9 rounded-full border border-white/15 bg-white/[0.06] hover:bg-white/[0.15] flex items-center justify-center text-white/80 hover:text-white transition-colors cursor-pointer text-sm font-bold"
                >
                  ✕
                </button>
              </div>
            </header>

            <div className="relative flex-1 min-h-0 bg-[#040814]">
              {!loaded && (
                <div className="absolute inset-0 z-10 flex items-center justify-center bg-[#040814]/90">
                  <OrbitalSpinner size="lg" label="Cargando tutorial interactivo..." />
                </div>
              )}
              <iframe
                src={SUPADEMO_EMBED_URL}
                title="Tutorial interactivo de Universo del Conocimiento"
                allow="clipboard-write; fullscreen"
                allowFullScreen
                referrerPolicy="strict-origin-when-cross-origin"
                onLoad={() => setLoaded(true)}
                className="w-full h-full border-0"
              />
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
