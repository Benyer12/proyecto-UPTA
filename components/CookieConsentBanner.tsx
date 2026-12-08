'use client';

import { useEffect, useState, type CSSProperties } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { LiquidGlass } from './ui/glasscn/liquid-glass';
import {
  getCookieConsent,
  OPEN_COOKIE_PREFS_EVENT,
  openLegalPdf,
  saveCookieConsent,
  type CookieConsentChoice,
} from '../lib/legal-consent';

function CookieIcon({ className = 'w-5 h-5' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <path
        d="M12 2.75A9.25 9.25 0 1 0 21.25 12c0-.52-.04-1.03-.13-1.52a2.6 2.6 0 0 1-2.83-1.45 2.6 2.6 0 0 1-.82-3.04A2.6 2.6 0 0 1 14.5 3.1a9.2 9.2 0 0 0-2.5-.35Z"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="8.5" cy="9.5" r="1.15" fill="currentColor" />
      <circle cx="10.2" cy="15.2" r="1.25" fill="currentColor" />
      <circle cx="15.2" cy="13.8" r="1.1" fill="currentColor" />
    </svg>
  );
}

function PdfIcon({ className = 'w-3.5 h-3.5' }: { className?: string }) {
  return (
    <svg viewBox="0 0 20 20" fill="none" className={className} aria-hidden="true">
      <path
        d="M5.5 2.8H11.8L15.5 6.5V16.2C15.5 16.9 14.9 17.5 14.2 17.5H5.5C4.8 17.5 4.2 16.9 4.2 16.2V4.1C4.2 3.4 4.8 2.8 5.5 2.8Z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <path
        d="M11.5 2.8V6.8H15.5"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <path d="M7 11.2H12.8M7 14H10.8" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
    </svg>
  );
}

export default function CookieConsentBanner() {
  const prefersReducedMotion = useReducedMotion();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const existing = getCookieConsent();
    if (!existing) {
      setVisible(true);
    }

    const handleReopen = () => {
      setVisible(true);
    };
    window.addEventListener(OPEN_COOKIE_PREFS_EVENT, handleReopen);
    return () => {
      window.removeEventListener(OPEN_COOKIE_PREFS_EVENT, handleReopen);
    };
  }, []);

  const handleChoice = (choice: CookieConsentChoice) => {
    saveCookieConsent(choice);
    setVisible(false);
  };

  return (
    <AnimatePresence>
      {visible && (
        <motion.aside
          data-legal-modal="true"
          role="dialog"
          aria-modal="false"
          aria-labelledby="cookie-consent-title"
          aria-describedby="cookie-consent-desc"
          initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 18, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 14, scale: 0.98 }}
          transition={{ duration: 0.22 }}
          className="fixed bottom-4 left-4 right-4 sm:left-auto sm:right-5 sm:max-w-lg z-[95]"
        >
          <LiquidGlass
            data-reading-priority="true"
            blur={3}
            refraction={18}
            bezel={0.32}
            saturation={1.45}
            className="rounded-3xl bg-[#070b18]/92 border-[#67E8F9]/30 p-5 shadow-[0_24px_70px_-18px_rgba(0,0,0,0.85)]"
            style={
              {
                '--liquid-glass-rim-uniform': 'rgba(103, 232, 249, 0.28)',
              } as CSSProperties
            }
          >
            <div className="space-y-3.5">
              <div className="flex items-start gap-3">
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-2xl border border-[#67E8F9]/35 bg-[#67E8F9]/12 text-[#67E8F9] shrink-0">
                  <CookieIcon className="w-5 h-5" />
                </span>
                <div className="min-w-0 flex-1 space-y-1">
                  <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-[#67E8F9] block">
                    Cookies y Almacenamiento · UPTA
                  </span>
                  <h2
                    id="cookie-consent-title"
                    className="text-base font-bold text-white leading-snug"
                  >
                    Aviso de Cookies y Almacenamiento Local
                  </h2>
                </div>
              </div>

              <p
                id="cookie-consent-desc"
                className="text-xs sm:text-[13px] text-white/80 leading-relaxed"
              >
                Utilizamos cookies técnicas y almacenamiento local para recordar tu sesión, tema,
                <strong className="text-white font-semibold"> Lectura Fácil </strong>
                y progreso en Modo PLUS sin internet. No usamos cookies publicitarias ni vendemos
                datos de menores.
              </p>

              <div className="flex flex-wrap items-center gap-2 pt-0.5">
                <button
                  type="button"
                  onClick={() => openLegalPdf('cookies')}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#67E8F9]/40 bg-[#67E8F9]/12 hover:bg-[#67E8F9]/22 px-3 py-1.5 text-[11px] font-semibold text-[#67E8F9] transition-colors cursor-pointer"
                >
                  <PdfIcon className="w-3.5 h-3.5" />
                  <span>Ver Política de Cookies (PDF)</span>
                </button>
                <button
                  type="button"
                  onClick={() => openLegalPdf('privacidad')}
                  className="text-[11px] font-medium text-white/70 hover:text-white underline underline-offset-2 px-1.5 py-1 transition-colors cursor-pointer"
                >
                  Privacidad (PDF)
                </button>
                <button
                  type="button"
                  onClick={() => openLegalPdf('terminos')}
                  className="text-[11px] font-medium text-white/70 hover:text-white underline underline-offset-2 px-1.5 py-1 transition-colors cursor-pointer"
                >
                  Términos (PDF)
                </button>
                <button
                  type="button"
                  onClick={() => openLegalPdf('uso')}
                  className="text-[11px] font-medium text-white/70 hover:text-white underline underline-offset-2 px-1.5 py-1 transition-colors cursor-pointer"
                >
                  Uso (PDF)
                </button>
              </div>

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-end gap-2 pt-1 border-t border-white/10">
                <button
                  type="button"
                  onClick={() => handleChoice('essential')}
                  className="min-h-[40px] px-4 rounded-full border border-white/18 bg-white/[0.06] hover:bg-white/[0.14] text-xs font-semibold text-white transition-colors cursor-pointer"
                >
                  Solo esenciales
                </button>
                <button
                  type="button"
                  onClick={() => handleChoice('all')}
                  className="min-h-[40px] px-5 rounded-full bg-white hover:bg-white/90 text-xs font-bold text-black transition-colors cursor-pointer shadow-[0_6px_24px_-6px_rgba(255,255,255,0.45)]"
                >
                  Aceptar cookies
                </button>
              </div>
            </div>
          </LiquidGlass>
        </motion.aside>
      )}
    </AnimatePresence>
  );
}
