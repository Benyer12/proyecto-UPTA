'use client';

import { useId } from 'react';
import { motion } from 'framer-motion';

interface MarcoArbustoNaturaeProps {
  isEco?: boolean;
}

/**
 * Capa trasera del arbusto (z-0): follaje frondoso que abraza todo el perímetro
 * del HUD de preguntas de Naturae, dando profundidad real sin invadir el texto.
 */
export function ArbustoFondoNaturae({ isEco = false }: MarcoArbustoNaturaeProps) {
  const uid = useId().replace(/:/g, '');

  const sway = (deg: number, dur: number, delay = 0) =>
    isEco
      ? undefined
      : {
          rotate: [-deg, deg, -deg],
          transition: { duration: dur, repeat: Infinity, ease: 'easeInOut' as const, delay },
        };

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none select-none absolute inset-0 z-0"
    >
      {/* ── CORONA SUPERIOR DE ARBUSTO (Detrás del borde superior) ── */}
      <motion.svg
        viewBox="0 0 640 96"
        fill="none"
        className="absolute -top-9 sm:-top-11 inset-x-2 w-[calc(100%-16px)] h-16 sm:h-20 overflow-visible"
        animate={sway(0.6, 6.2)}
      >
        <defs>
          <radialGradient id={`bushDeep-${uid}`} cx="50%" cy="35%" r="65%">
            <stop offset="0%" stopColor="#059669" />
            <stop offset="60%" stopColor="#065F46" />
            <stop offset="100%" stopColor="#022C22" />
          </radialGradient>
          <radialGradient id={`bushMid-${uid}`} cx="45%" cy="25%" r="65%">
            <stop offset="0%" stopColor="#34D399" />
            <stop offset="55%" stopColor="#059669" />
            <stop offset="100%" stopColor="#064E3B" />
          </radialGradient>
        </defs>

        {/* Montículos frondosos traseros */}
        <g opacity="0.95">
          <circle cx="52" cy="58" r="38" fill={`url(#bushDeep-${uid})`} />
          <circle cx="105" cy="46" r="34" fill={`url(#bushMid-${uid})`} />
          <circle cx="164" cy="54" r="30" fill={`url(#bushDeep-${uid})`} />
          <circle cx="222" cy="60" r="26" fill={`url(#bushMid-${uid})`} />

          <circle cx="418" cy="60" r="26" fill={`url(#bushMid-${uid})`} />
          <circle cx="476" cy="54" r="30" fill={`url(#bushDeep-${uid})`} />
          <circle cx="535" cy="46" r="34" fill={`url(#bushMid-${uid})`} />
          <circle cx="588" cy="58" r="38" fill={`url(#bushDeep-${uid})`} />
        </g>

        {/* Hojas superiores iluminadas */}
        <path
          d="M84 26 C92 8 114 8 120 26 C108 32 94 32 84 26 Z"
          fill="#6EE7B7"
          fillOpacity="0.65"
        />
        <path
          d="M520 26 C526 8 548 8 556 26 C546 32 532 32 520 26 Z"
          fill="#6EE7B7"
          fillOpacity="0.65"
        />

        {/* Pequeños brotes dorados del bosque */}
        <circle cx="136" cy="34" r="4" fill="#FDE68A" />
        <circle cx="136" cy="34" r="7.5" fill="#FDE047" fillOpacity="0.22" />
        <circle cx="504" cy="34" r="4" fill="#FDE68A" />
        <circle cx="504" cy="34" r="7.5" fill="#FDE047" fillOpacity="0.22" />
      </motion.svg>

      {/* ── RAMAS LATERALES IZQUIERDA Y DERECHA ── */}
      <motion.svg
        viewBox="0 0 80 340"
        fill="none"
        className="hidden sm:block absolute -left-8 top-1/2 -translate-y-1/2 w-14 h-[78%] overflow-visible"
        animate={sway(1.2, 5.4, 0.4)}
      >
        <circle cx="52" cy="64" r="32" fill={`url(#bushDeep-${uid})`} />
        <circle cx="38" cy="116" r="28" fill={`url(#bushMid-${uid})`} />
        <circle cx="48" cy="176" r="32" fill={`url(#bushDeep-${uid})`} />
        <circle cx="36" cy="236" r="28" fill={`url(#bushMid-${uid})`} />
        <circle cx="50" cy="288" r="30" fill={`url(#bushDeep-${uid})`} />
        {/* Hojas exteriores con brillo */}
        <path d="M26 98 C8 88 6 70 26 68 C34 80 34 90 26 98 Z" fill="#34D399" fillOpacity="0.72" />
        <path d="M24 222 C4 214 6 196 26 196 C34 206 32 216 24 222 Z" fill="#6EE7B7" fillOpacity="0.58" />
        <circle cx="24" cy="148" r="3.5" fill="#FDE68A" />
      </motion.svg>

      <motion.svg
        viewBox="0 0 80 340"
        fill="none"
        className="hidden sm:block absolute -right-8 top-1/2 -translate-y-1/2 w-14 h-[78%] overflow-visible"
        animate={sway(1.2, 5.8, 0.9)}
      >
        <g transform="translate(80 0) scale(-1 1)">
          <circle cx="52" cy="64" r="32" fill={`url(#bushDeep-${uid})`} />
          <circle cx="38" cy="116" r="28" fill={`url(#bushMid-${uid})`} />
          <circle cx="48" cy="176" r="32" fill={`url(#bushDeep-${uid})`} />
          <circle cx="36" cy="236" r="28" fill={`url(#bushMid-${uid})`} />
          <circle cx="50" cy="288" r="30" fill={`url(#bushDeep-${uid})`} />
          <path d="M26 98 C8 88 6 70 26 68 C34 80 34 90 26 98 Z" fill="#34D399" fillOpacity="0.72" />
          <path d="M24 222 C4 214 6 196 26 196 C34 206 32 216 24 222 Z" fill="#6EE7B7" fillOpacity="0.58" />
          <circle cx="24" cy="148" r="3.5" fill="#FDE68A" />
        </g>
      </motion.svg>

      {/* ── BASE DE ARBUSTO INFERIOR (Ancla el modal como un claro del bosque) ── */}
      <motion.svg
        viewBox="0 0 640 90"
        fill="none"
        className="absolute -bottom-8 sm:-bottom-10 inset-x-0 w-full h-14 sm:h-18 overflow-visible"
        animate={sway(0.5, 6.8, 0.6)}
      >
        <circle cx="44" cy="36" r="40" fill={`url(#bushDeep-${uid})`} />
        <circle cx="104" cy="46" r="34" fill={`url(#bushMid-${uid})`} />
        <circle cx="168" cy="40" r="28" fill={`url(#bushDeep-${uid})`} />
        <circle cx="238" cy="44" r="26" fill={`url(#bushMid-${uid})`} />
        <circle cx="320" cy="48" r="28" fill={`url(#bushDeep-${uid})`} />
        <circle cx="402" cy="44" r="26" fill={`url(#bushMid-${uid})`} />
        <circle cx="472" cy="40" r="28" fill={`url(#bushDeep-${uid})`} />
        <circle cx="536" cy="46" r="34" fill={`url(#bushMid-${uid})`} />
        <circle cx="596" cy="36" r="40" fill={`url(#bushDeep-${uid})`} />
      </motion.svg>
    </div>
  );
}

function RamilleteEsquina({
  uid,
  isEco,
  className,
  flipX = false,
  flipY = false,
  delay = 0,
}: {
  uid: string;
  isEco: boolean;
  className: string;
  flipX?: boolean;
  flipY?: boolean;
  delay?: number;
}) {
  const sx = flipX ? -1 : 1;
  const sy = flipY ? -1 : 1;
  const tx = flipX ? 110 : 0;
  const ty = flipY ? 110 : 0;

  return (
    <motion.svg
      viewBox="0 0 110 110"
      fill="none"
      aria-hidden="true"
      className={`pointer-events-none select-none absolute z-20 w-16 h-16 sm:w-22 sm:h-22 overflow-visible ${className}`}
      animate={
        isEco
          ? undefined
          : {
              rotate: [-1.8, 1.8, -1.8],
              transition: { duration: 5.2, repeat: Infinity, ease: 'easeInOut', delay },
            }
      }
    >
      <defs>
        <linearGradient id={`leafFrontA-${uid}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#A7F3D0" />
          <stop offset="45%" stopColor="#10B981" />
          <stop offset="100%" stopColor="#065F46" />
        </linearGradient>
        <linearGradient id={`leafFrontB-${uid}`} x1="0" y1="1" x2="1" y2="0">
          <stop offset="0%" stopColor="#6EE7B7" />
          <stop offset="55%" stopColor="#059669" />
          <stop offset="100%" stopColor="#022C22" />
        </linearGradient>
      </defs>
      <g transform={`translate(${tx} ${ty}) scale(${sx} ${sy})`}>
        {/* Hoja principal izquierda */}
        <path
          d="M22 66 C4 50 4 24 24 14 C36 28 36 52 22 66 Z"
          fill={`url(#leafFrontB-${uid})`}
          stroke="#6EE7B7"
          strokeOpacity="0.65"
          strokeWidth="1.2"
        />
        <path
          d="M22 62 C18 46 19 30 24 18"
          stroke="#A7F3D0"
          strokeOpacity="0.65"
          strokeWidth="1.2"
          strokeLinecap="round"
        />
        {/* Hoja superior diagonal */}
        <path
          d="M26 24 C36 4 62 2 76 18 C62 32 40 34 26 24 Z"
          fill={`url(#leafFrontA-${uid})`}
          stroke="#A7F3D0"
          strokeOpacity="0.7"
          strokeWidth="1.2"
        />
        <path
          d="M30 23 C44 17 58 16 70 18"
          stroke="#ECFDF5"
          strokeOpacity="0.6"
          strokeWidth="1.1"
          strokeLinecap="round"
        />
        {/* Hoja central pequeña luminosa */}
        <path
          d="M16 34 C14 18 28 10 42 18 C36 30 24 36 16 34 Z"
          fill="#34D399"
          stroke="#ECFDF5"
          strokeOpacity="0.75"
          strokeWidth="1"
        />
        {/* Flor silvestre luminosa de 4 pétalos suaves */}
        <g transform="translate(26 24)">
          <circle cx="-4" cy="0" r="3.4" fill="#FEF08A" />
          <circle cx="4" cy="0" r="3.4" fill="#FEF08A" />
          <circle cx="0" cy="-4" r="3.4" fill="#FEF08A" />
          <circle cx="0" cy="4" r="3.4" fill="#FEF08A" />
          <circle cx="0" cy="0" r="2.6" fill="#F59E0B" />
        </g>
      </g>
    </motion.svg>
  );
}

/**
 * Capa delantera sutil (z-20): pequeños ramilletes de hojas y florecillas en las
 * 4 esquinas exteriores que abrazan el borde del cristal sin cubrir ningún botón.
 */
export function HojasPrimerPlanoNaturae({ isEco = false }: MarcoArbustoNaturaeProps) {
  const uid = useId().replace(/:/g, '');

  return (
    <>
      <RamilleteEsquina uid={`${uid}-tl`} isEco={isEco} className="-top-4 -left-4 sm:-top-5 sm:-left-5" delay={0} />
      <RamilleteEsquina uid={`${uid}-tr`} isEco={isEco} className="-top-4 -right-4 sm:-top-5 sm:-right-5" flipX delay={0.7} />
      <RamilleteEsquina uid={`${uid}-bl`} isEco={isEco} className="-bottom-4 -left-4 sm:-bottom-5 sm:-left-5" flipY delay={1.1} />
      <RamilleteEsquina
        uid={`${uid}-br`}
        isEco={isEco}
        className="-bottom-4 -right-4 sm:-bottom-5 sm:-right-5"
        flipX
        flipY
        delay={1.6}
      />
    </>
  );
}
