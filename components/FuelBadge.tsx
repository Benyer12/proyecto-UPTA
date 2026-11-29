'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '../lib/auth-store';
import { useFuelStore } from '../lib/fuel-store';
import { useThemeStore } from '../lib/theme-store';
import { MAX_FUEL, getNextFuelResetDate } from '../lib/offline-sync';

function IconFuel({ className = 'w-4 h-4' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <line x1="3" y1="22" x2="15" y2="22" />
      <line x1="4" y1="9" x2="14" y2="9" />
      <path d="M14 22V4a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v18" />
      <path d="M14 13h2a2 2 0 0 1 2 2v2a2 2 0 0 0 2 2 2 2 0 0 0 2-2V9.83a2 2 0 0 0-.59-1.42L18 5" />
    </svg>
  );
}

function IconClock({ className = 'w-3 h-3' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <circle cx="12" cy="12" r="10" />
      <polyline points="12 6 12 12 16 14" />
    </svg>
  );
}

function IconAlertTriangle({ className = 'w-3.5 h-3.5' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <path d="M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
      <line x1="12" y1="9" x2="12" y2="13" />
      <line x1="12" y1="17" x2="12.01" y2="17" />
    </svg>
  );
}

function IconSparkles({ className = 'w-3 h-3' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <path d="m12 3-1.9 5.8a2 2 0 0 1-1.3 1.3L3 12l5.8 1.9a2 2 0 0 1 1.3 1.3L12 21l1.9-5.8a2 2 0 0 1 1.3-1.3L21 12l-5.8-1.9a2 2 0 0 1-1.3-1.3L12 3Z" />
    </svg>
  );
}

function IconClose({ className = 'w-4 h-4' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <line x1="18" y1="6" x2="6" y2="18" />
      <line x1="6" y1="6" x2="18" y2="18" />
    </svg>
  );
}

function formatCountdownTo6AM(now = new Date()): string {
  const next = getNextFuelResetDate(now);
  const diffMs = Math.max(0, next.getTime() - now.getTime());
  const totalSec = Math.floor(diffMs / 1000);
  const hours = Math.floor(totalSec / 3600);
  const mins = Math.floor((totalSec % 3600) / 60);
  const secs = totalSec % 60;
  if (hours > 0) {
    return `${hours}h ${String(mins).padStart(2, '0')}m`;
  }
  return `${mins}m ${String(secs).padStart(2, '0')}s`;
}

export function FuelBadge({
  compact = false,
  showResetHint = false,
  className = '',
}: {
  compact?: boolean;
  showResetHint?: boolean;
  className?: string;
}) {
  const user = useAuthStore((s) => s.user);
  const isLight = useThemeStore((s) => s.theme === 'light');
  const fuel = useFuelStore((s) => s.fuel);
  const maxFuel = useFuelStore((s) => s.maxFuel);
  const lastDelta = useFuelStore((s) => s.lastDelta);
  const loadedUserId = useFuelStore((s) => s.loadedUserId);
  const syncFuel = useFuelStore((s) => s.syncFuel);
  const openNoFuelModal = useFuelStore((s) => s.openNoFuelModal);

  const [showPop, setShowPop] = useState(false);
  const [countdown, setCountdown] = useState(() => formatCountdownTo6AM());

  useEffect(() => {
    if (user?.id && loadedUserId !== String(user.id)) {
      void syncFuel(user.id);
    }
  }, [user?.id, loadedUserId, syncFuel]);

  useEffect(() => {
    if (!lastDelta) return;
    setShowPop(true);
    const t = setTimeout(() => setShowPop(false), 1400);
    return () => clearTimeout(t);
  }, [lastDelta]);

  useEffect(() => {
    const id = setInterval(() => {
      setCountdown(formatCountdownTo6AM());
    }, 30000);
    return () => clearInterval(id);
  }, []);

  const pct = Math.max(0, Math.min(100, (fuel / maxFuel) * 100));
  const isEmpty = fuel <= 0;
  const isCritical = fuel > 0 && fuel <= 5;
  const isMedium = fuel > 5 && fuel <= 12;

  const tone = isEmpty
    ? {
        border: isLight ? 'border-rose-500/70' : 'border-rose-500/60',
        bg: isLight ? 'bg-rose-50/95' : 'bg-rose-500/15',
        text: isLight ? 'text-rose-700' : 'text-rose-300',
        sub: isLight ? 'text-rose-700/80' : 'text-slate-300/90',
        icon: isLight ? 'text-rose-600' : 'text-rose-400',
        bar: 'from-rose-600 to-red-400',
        barTrack: isLight ? 'bg-rose-200/80 border-rose-300/70' : 'bg-slate-950/60 border-white/10',
        glow: 'shadow-[0_0_16px_rgba(244,63,94,0.3)]',
      }
    : isCritical
      ? {
          border: isLight ? 'border-rose-400/70' : 'border-rose-400/50',
          bg: isLight ? 'bg-rose-50/90' : 'bg-rose-500/12',
          text: isLight ? 'text-rose-700' : 'text-rose-200',
          sub: isLight ? 'text-rose-700/80' : 'text-slate-300/90',
          icon: isLight ? 'text-rose-600' : 'text-rose-400',
          bar: 'from-rose-500 to-amber-400',
          barTrack: isLight ? 'bg-rose-200/70 border-rose-300/60' : 'bg-slate-950/60 border-white/10',
          glow: 'shadow-[0_0_14px_rgba(244,63,94,0.22)]',
        }
      : isMedium
        ? {
            border: isLight ? 'border-amber-500/60' : 'border-amber-400/45',
            bg: isLight ? 'bg-amber-50/90' : 'bg-amber-500/12',
            text: isLight ? 'text-amber-800' : 'text-amber-200',
            sub: isLight ? 'text-amber-800/80' : 'text-slate-300/90',
            icon: isLight ? 'text-amber-600' : 'text-amber-400',
            bar: 'from-amber-500 to-yellow-400',
            barTrack: isLight ? 'bg-amber-200/70 border-amber-300/60' : 'bg-slate-950/60 border-white/10',
            glow: 'shadow-[0_0_12px_rgba(245,158,11,0.18)]',
          }
        : {
            border: isLight ? 'border-emerald-500/55' : 'border-emerald-400/40',
            bg: isLight ? 'bg-white/85' : 'bg-emerald-500/12',
            text: isLight ? 'text-emerald-800' : 'text-emerald-200',
            sub: isLight ? 'text-slate-600' : 'text-slate-300/90',
            icon: isLight ? 'text-emerald-600' : 'text-emerald-400',
            bar: 'from-cyan-500 to-emerald-500',
            barTrack: isLight ? 'bg-slate-200/85 border-slate-300/70' : 'bg-slate-950/60 border-white/10',
            glow: 'shadow-[0_0_12px_rgba(16,185,129,0.18)]',
          };

  return (
    <button
      type="button"
      onClick={() => {
        if (isEmpty) {
          openNoFuelModal();
        }
      }}
      title={`Combustible de la nave: ${fuel}/${maxFuel}. Se recarga por completo a las 6:00 AM (faltan ${countdown}).`}
      className={`relative inline-flex items-center gap-2 rounded-xl border backdrop-blur-md transition-all select-none ${
        compact ? 'px-2.5 py-1.5 text-xs' : 'px-3.5 py-2 text-xs sm:text-sm'
      } ${tone.border} ${tone.bg} ${tone.glow} ${
        isEmpty ? 'cursor-pointer animate-pulse' : 'cursor-default'
      } ${className}`}
    >
      <IconFuel className={`${compact ? 'w-3.5 h-3.5' : 'w-4 h-4'} shrink-0 ${tone.icon}`} />
      <div className="flex flex-col items-start leading-none gap-1">
        <div className="flex items-center gap-1.5">
          {!compact && (
            <span className={`text-[10px] font-bold uppercase tracking-wider hidden sm:inline ${tone.sub}`}>
              Combustible
            </span>
          )}
          <span className={`font-black tabular-nums ${tone.text}`}>
            {fuel}
            <span className="opacity-65 font-semibold">/{maxFuel}</span>
          </span>
        </div>
        <div
          className={`${compact ? 'w-14 h-1' : 'w-20 h-1.5'} rounded-full overflow-hidden border ${tone.barTrack}`}
        >
          <div
            className={`h-full rounded-full bg-gradient-to-r ${tone.bar} transition-all duration-300`}
            style={{ width: `${pct}%` }}
          />
        </div>
        {showResetHint && (
          <span className={`text-[10px] font-medium flex items-center gap-1 ${tone.sub}`}>
            <IconClock className="w-2.5 h-2.5" />
            Recarga 6:00 AM ({countdown})
          </span>
        )}
      </div>

      {showPop && lastDelta && (
        <span
          className={`pointer-events-none absolute -top-3 right-1.5 px-1.5 py-0.5 rounded-full text-[10px] font-black shadow-lg ${
            lastDelta.amount < 0
              ? 'bg-rose-500 text-white animate-bounce'
              : 'bg-emerald-500 text-slate-950 animate-bounce'
          }`}
        >
          {lastDelta.amount < 0 ? `${lastDelta.amount}` : `+${lastDelta.amount}`}
        </span>
      )}
    </button>
  );
}

export function SinCombustibleModal() {
  const router = useRouter();
  const isOpen = useFuelStore((s) => s.noFuelModalOpen);
  const reason = useFuelStore((s) => s.noFuelReason);
  const fuel = useFuelStore((s) => s.fuel);
  const closeNoFuelModal = useFuelStore((s) => s.closeNoFuelModal);
  const [countdown, setCountdown] = useState(() => formatCountdownTo6AM());

  useEffect(() => {
    if (!isOpen) return;
    setCountdown(formatCountdownTo6AM());
    const id = setInterval(() => {
      setCountdown(formatCountdownTo6AM());
    }, 1000);
    return () => clearInterval(id);
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-label="Combustible agotado"
    >
      <div className="relative w-full max-w-md rounded-3xl border border-rose-500/40 bg-slate-900/95 p-6 sm:p-7 shadow-[0_24px_80px_rgba(0,0,0,0.65)] text-center overflow-hidden">
        <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-rose-500 via-amber-400 to-rose-500" />
        <button
          type="button"
          onClick={closeNoFuelModal}
          aria-label="Cerrar aviso"
          className="absolute top-4 right-4 p-1.5 rounded-xl bg-white/5 hover:bg-white/10 text-slate-300 transition-colors"
        >
          <IconClose className="w-4 h-4" />
        </button>

        <div className="mx-auto mb-4 w-16 h-16 rounded-2xl bg-rose-500/15 border border-rose-400/40 flex items-center justify-center shadow-[0_0_30px_rgba(244,63,94,0.3)]">
          <IconFuel className="w-8 h-8 text-rose-400" />
        </div>

        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-rose-500/15 border border-rose-400/30 text-rose-300 text-xs font-extrabold uppercase tracking-wider mb-3">
          <IconAlertTriangle className="w-3.5 h-3.5" />
          Combustible Agotado ({fuel}/{MAX_FUEL})
        </div>

        <h2 className="text-xl sm:text-2xl font-black text-white mb-2">
          ¡Tu nave necesita recargar!
        </h2>

        <p className="text-sm text-slate-300 leading-relaxed mb-5">
          {reason ||
            'Has agotado tu combustible diario. Cada respuesta incorrecta y cada intento en minijuegos consume 1 unidad de combustible.'}
        </p>

        <div className="rounded-2xl bg-slate-950/70 border border-cyan-400/25 p-4 mb-6">
          <div className="flex items-center justify-center gap-2 text-cyan-300 text-xs font-bold uppercase tracking-wider mb-1">
            <IconClock className="w-4 h-4" />
            Recarga completa automática a las 6:00 AM
          </div>
          <div className="text-2xl font-black text-white tabular-nums">{countdown}</div>
          <div className="mt-1 flex items-center justify-center gap-1 text-[11px] text-emerald-300/90 font-medium">
            <IconSparkles className="w-3 h-3" />
            Tanque completo restaurado a {MAX_FUEL}/{MAX_FUEL}
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-2.5">
          <button
            type="button"
            onClick={() => {
              closeNoFuelModal();
              router.push('/dashboard');
            }}
            className="flex-1 py-2.5 px-4 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white font-extrabold text-sm shadow-lg transition-all cursor-pointer"
          >
            Volver al Dashboard
          </button>
          <button
            type="button"
            onClick={closeNoFuelModal}
            className="sm:w-auto py-2.5 px-4 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-slate-200 font-bold text-sm transition-all cursor-pointer"
          >
            Entendido
          </button>
        </div>
      </div>
    </div>
  );
}

/**
 * Montado una sola vez en el layout raíz:
 * - Sincroniza el combustible real desde Supabase / PowerSync según el modo (NUBE o PLUS)
 * - Resetea el estado al cerrar sesión o cambiar de estudiante
 * - Verifica cada 20s si llegaron las 6:00 AM hora local del computador
 * - Revalida al volver a enfocar la pestaña (seguridad anti-trampa)
 */
export function FuelGlobalGuard() {
  const userId = useAuthStore((s) => s.user?.id ?? null);
  const syncFuel = useFuelStore((s) => s.syncFuel);
  const checkDailyReset = useFuelStore((s) => s.checkDailyReset);
  const resetFuelState = useFuelStore((s) => s.resetFuelState);

  useEffect(() => {
    if (!userId) {
      resetFuelState();
      return;
    }

    void syncFuel(userId, { force: true });

    const intervalId = setInterval(() => {
      checkDailyReset(userId);
    }, 20000);

    const handleVisibilityOrFocus = () => {
      if (document.visibilityState === 'visible') {
        const resetTriggered = checkDailyReset(userId);
        if (!resetTriggered) {
          void syncFuel(userId, { force: true });
        }
      }
    };

    window.addEventListener('focus', handleVisibilityOrFocus);
    document.addEventListener('visibilitychange', handleVisibilityOrFocus);

    return () => {
      clearInterval(intervalId);
      window.removeEventListener('focus', handleVisibilityOrFocus);
      document.removeEventListener('visibilitychange', handleVisibilityOrFocus);
    };
  }, [userId, syncFuel, checkDailyReset, resetFuelState]);

  return <SinCombustibleModal />;
}
