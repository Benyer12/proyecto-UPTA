'use client';

import { useEffect, useState, useSyncExternalStore } from 'react';
import { createPortal } from 'react-dom';
import Link from 'next/link';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { OrbitalSpinner } from './ui/PanelSkeletons';
import { useThemeStore } from '../lib/theme-store';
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
  const theme = useThemeStore((s) => s.theme);
  const isLight = theme === 'light';
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    if (loaded) return;
    const timer = setTimeout(() => {
      setLoaded(true);
    }, 4000);
    return () => clearTimeout(timer);
  }, [loaded]);

  return (
    <div
      className={
        isLight
          ? 'rounded-3xl border border-sky-600/25 bg-white/95 shadow-[0_20px_50px_-22px_rgba(15,23,42,0.18)] p-4 sm:p-6 space-y-4'
          : 'rounded-3xl border border-[#67E8F9]/35 bg-[#07111e]/95 shadow-[0_24px_70px_-24px_rgba(0,0,0,0.85)] p-4 sm:p-6 space-y-4'
      }
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="space-y-1">
          <span
            className={
              isLight
                ? 'inline-flex items-center gap-1.5 rounded-full border border-sky-600/30 bg-sky-50 px-3 py-1 font-mono text-[11px] font-bold uppercase tracking-wider text-sky-700'
                : 'inline-flex items-center gap-1.5 rounded-full border border-[#67E8F9]/35 bg-[#67E8F9]/10 px-3 py-1 font-mono text-[11px] font-bold uppercase tracking-wider text-[#67E8F9]'
            }
          >
            <PlayIcon className="w-3.5 h-3.5" />
            <span>Demo interactiva · Paso a paso</span>
          </span>
          <h3 className={`text-lg sm:text-xl font-bold ${isLight ? 'text-slate-900' : 'text-white'}`}>
            Recorrido interactivo de la plataforma
          </h3>
          <p className={`text-xs sm:text-sm ${isLight ? 'text-slate-600' : 'text-white/70'}`}>
            Haz clic en los pasos guiados para explorar cómo navegar por los planetas y jugar.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={openInteractiveTutorial}
            className={
              isLight
                ? 'min-h-[38px] inline-flex items-center gap-1.5 rounded-full border border-sky-600/35 bg-sky-50 hover:bg-sky-100 px-4 py-1.5 text-xs font-bold text-sky-700 transition-colors cursor-pointer'
                : 'min-h-[38px] inline-flex items-center gap-1.5 rounded-full border border-[#67E8F9]/40 bg-[#67E8F9]/15 hover:bg-[#67E8F9]/25 px-4 py-1.5 text-xs font-bold text-[#67E8F9] transition-colors cursor-pointer'
            }
          >
            <PlayIcon className="w-3.5 h-3.5" />
            <span>Pantalla completa</span>
          </button>
          <a
            href={SUPADEMO_DIRECT_URL}
            target="_blank"
            rel="noopener noreferrer"
            className={
              isLight
                ? 'min-h-[38px] inline-flex items-center gap-1.5 rounded-full border border-slate-900/15 bg-slate-100 hover:bg-slate-200 px-4 py-1.5 text-xs font-semibold text-slate-800 transition-colors no-underline'
                : 'min-h-[38px] inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.06] hover:bg-white/[0.12] px-4 py-1.5 text-xs font-semibold text-white/85 hover:text-white transition-colors no-underline'
            }
          >
            <span>Abrir en pestaña nueva ↗</span>
          </a>
        </div>
      </div>

      <div
        className={`relative w-full aspect-[16/10] sm:aspect-video min-h-[360px] rounded-2xl overflow-hidden border bg-[#040814] ${
          isLight ? 'border-slate-900/15' : 'border-white/15'
        }`}
      >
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
          className="absolute inset-0 h-full w-full border-0"
        />
      </div>
    </div>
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
  const theme = useThemeStore((s) => s.theme);
  const isLight = theme === 'light';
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
    if (!isOpen || loaded) return;
    const timer = setTimeout(() => {
      setLoaded(true);
    }, 4000);
    return () => clearTimeout(timer);
  }, [isOpen, loaded]);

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
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: prefersReducedMotion ? 0 : 0.18 }}
          className="fixed inset-0 z-[215] flex items-center justify-center p-3 sm:p-6"
        >
          <div
            aria-hidden="true"
            onClick={() => setIsOpen(false)}
            className="fixed inset-0 bg-black/80"
          />

          <div
            className={
              isLight
                ? 'relative z-10 flex flex-col w-full max-w-6xl h-[86vh] max-h-[820px] rounded-3xl border border-slate-900/15 bg-white overflow-hidden shadow-[0_28px_80px_-18px_rgba(15,23,42,0.28)]'
                : 'relative z-10 flex flex-col w-full max-w-6xl h-[86vh] max-h-[820px] rounded-3xl border border-white/20 bg-[#07111e] overflow-hidden shadow-[0_28px_90px_-15px_rgba(0,0,0,0.88)]'
            }
          >
            <header
              className={`flex flex-wrap items-center justify-between gap-3 px-4 sm:px-6 py-3.5 border-b shrink-0 ${
                isLight ? 'border-slate-900/10 bg-slate-50' : 'border-white/12 bg-white/[0.04]'
              }`}
            >
              <div className="flex items-center gap-3 min-w-0">
                <span
                  className={
                    isLight
                      ? 'inline-flex h-9 w-9 items-center justify-center rounded-xl border border-sky-600/30 bg-sky-50 text-sky-700 shrink-0'
                      : 'inline-flex h-9 w-9 items-center justify-center rounded-xl border border-[#67E8F9]/40 bg-[#67E8F9]/15 text-[#67E8F9] shrink-0'
                  }
                >
                  <PlayIcon className="w-5 h-5" />
                </span>
                <div className="min-w-0">
                  <h2
                    id="tutorial-modal-title"
                    className={`text-sm sm:text-base font-bold truncate ${
                      isLight ? 'text-slate-900' : 'text-white'
                    }`}
                  >
                    Tutorial interactivo
                  </h2>
                  <p className={`text-xs truncate ${isLight ? 'text-slate-600' : 'text-white/65'}`}>
                    Recorrido guiado por Universo del Conocimiento
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <Link
                  href="/how-to-play"
                  onClick={() => setIsOpen(false)}
                  className={
                    isLight
                      ? 'min-h-[34px] inline-flex items-center rounded-full border border-slate-900/15 bg-white hover:bg-slate-100 px-3.5 py-1 text-xs font-semibold text-slate-800 transition-colors no-underline'
                      : 'min-h-[34px] inline-flex items-center rounded-full border border-white/15 bg-white/[0.05] hover:bg-white/[0.12] px-3.5 py-1 text-xs font-semibold text-white/85 hover:text-white transition-colors no-underline'
                  }
                >
                  Ver guía escrita
                </Link>
                <a
                  href={SUPADEMO_DIRECT_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={
                    isLight
                      ? 'min-h-[34px] inline-flex items-center rounded-full border border-sky-600/35 bg-sky-50 hover:bg-sky-100 px-3.5 py-1 text-xs font-semibold text-sky-700 transition-colors no-underline'
                      : 'min-h-[34px] inline-flex items-center rounded-full border border-[#67E8F9]/35 bg-[#67E8F9]/12 hover:bg-[#67E8F9]/22 px-3.5 py-1 text-xs font-semibold text-[#67E8F9] transition-colors no-underline'
                  }
                >
                  Abrir aparte ↗
                </a>
                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  aria-label="Cerrar tutorial interactivo"
                  className={
                    isLight
                      ? 'w-9 h-9 rounded-full border border-slate-900/15 bg-white hover:bg-slate-100 flex items-center justify-center text-slate-700 hover:text-slate-950 transition-colors cursor-pointer text-sm font-bold'
                      : 'w-9 h-9 rounded-full border border-white/15 bg-white/[0.06] hover:bg-white/[0.15] flex items-center justify-center text-white/80 hover:text-white transition-colors cursor-pointer text-sm font-bold'
                  }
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
          </div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
