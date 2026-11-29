'use client';

import { create } from 'zustand';
import {
  MAX_FUEL,
  clampFuel,
  getFuelCycleKey,
  obtenerCombustibleHibrido,
  actualizarCombustibleHibrido,
} from './offline-sync';

export interface FuelDeltaEvent {
  amount: number;
  at: number;
  motivo?: string;
}

interface FuelState {
  fuel: number;
  maxFuel: number;
  loadedUserId: string | null;
  loaded: boolean;
  loading: boolean;
  lastCycleKey: string | null;
  lastDelta: FuelDeltaEvent | null;
  noFuelModalOpen: boolean;
  noFuelReason: string | null;

  syncFuel: (userId?: string | number | null, opts?: { force?: boolean }) => Promise<number>;
  checkDailyReset: (userId?: string | number | null) => boolean;
  canSpendFuel: (userId?: string | number | null, amount?: number) => boolean;
  ensureFuelForAction: (userId?: string | number | null, reason?: string) => boolean;
  consumeFuel: (userId?: string | number | null, amount?: number, motivo?: string) => boolean;
  openNoFuelModal: (reason?: string) => void;
  closeNoFuelModal: () => void;
  resetFuelState: () => void;
}

let mutationVersion = 0;
let inFlightSync: { userId: string; promise: Promise<number> } | null = null;
let writeQueue: Promise<void> = Promise.resolve();
let fuelChannel: BroadcastChannel | null = null;

function getFuelChannel(): BroadcastChannel | null {
  if (typeof window === 'undefined' || typeof BroadcastChannel === 'undefined') return null;
  if (!fuelChannel) {
    try {
      fuelChannel = new BroadcastChannel('universo-fuel-sync');
    } catch {
      return null;
    }
  }
  return fuelChannel;
}

function broadcastFuelUpdate(userId: string, fuel: number, cycleKey: string, isReset: boolean) {
  const ch = getFuelChannel();
  if (!ch) return;
  try {
    ch.postMessage({ type: 'fuel-sync', userId, fuel, cycleKey, isReset });
  } catch {}
}

function enqueueFuelWrite(
  userId: string,
  targetFuel: number,
  motivo: string,
  onConfirmed?: (confirmedFuel: number) => void,
) {
  writeQueue = writeQueue
    .then(async () => {
      const res = await actualizarCombustibleHibrido(userId, targetFuel, motivo);
      if (res.ok && onConfirmed) {
        onConfirmed(res.combustible);
      }
    })
    .catch((err) => {
      console.warn('Error en cola de persistencia de combustible:', err);
    });
}

function normalizeUserId(userId?: string | number | null): string | null {
  if (userId === null || userId === undefined) return null;
  const s = String(userId).trim();
  return s.length > 0 ? s : null;
}

export const useFuelStore = create<FuelState>((set, get) => ({
  fuel: MAX_FUEL,
  maxFuel: MAX_FUEL,
  loadedUserId: null,
  loaded: false,
  loading: false,
  lastCycleKey: null,
  lastDelta: null,
  noFuelModalOpen: false,
  noFuelReason: null,

  resetFuelState: () => {
    mutationVersion += 1;
    inFlightSync = null;
    set({
      fuel: MAX_FUEL,
      loadedUserId: null,
      loaded: false,
      loading: false,
      lastCycleKey: null,
      lastDelta: null,
      noFuelModalOpen: false,
      noFuelReason: null,
    });
  },

  checkDailyReset: (rawUserId) => {
    const uid = normalizeUserId(rawUserId) ?? get().loadedUserId;
    const currentKey = getFuelCycleKey(new Date());
    const prevKey = get().lastCycleKey;

    if (prevKey && prevKey !== currentKey) {
      mutationVersion += 1;
      set({
        fuel: MAX_FUEL,
        lastCycleKey: currentKey,
        lastDelta: { amount: MAX_FUEL, at: Date.now(), motivo: 'daily-6am-reset' },
        noFuelModalOpen: false,
        noFuelReason: null,
      });
      if (uid) {
        broadcastFuelUpdate(uid, MAX_FUEL, currentKey, true);
        enqueueFuelWrite(uid, MAX_FUEL, 'daily-6am-reset');
      }
      return true;
    }

    if (!prevKey) {
      set({ lastCycleKey: currentKey });
    }
    return false;
  },

  syncFuel: async (rawUserId, opts) => {
    const uid = normalizeUserId(rawUserId);
    if (!uid) {
      return get().fuel;
    }

    const prevUid = get().loadedUserId;
    const switchedUser = prevUid !== null && prevUid !== uid;
    if (switchedUser) {
      mutationVersion += 1;
      inFlightSync = null;
      set({
        fuel: MAX_FUEL,
        loadedUserId: uid,
        loaded: false,
        loading: true,
        lastCycleKey: getFuelCycleKey(new Date()),
        lastDelta: null,
        noFuelModalOpen: false,
        noFuelReason: null,
      });
    }

    if (!opts?.force && inFlightSync && inFlightSync.userId === uid) {
      return inFlightSync.promise;
    }

    const startVersion = mutationVersion;
    const startCycleKey = getFuelCycleKey(new Date());
    set({ loading: true, loadedUserId: uid });

    const promise = (async () => {
      try {
        const res = await obtenerCombustibleHibrido(uid);
        // Verificar que no cambió de usuario mientras cargaba
        if (get().loadedUserId !== uid) {
          return get().fuel;
        }

        const currentCycleKey = getFuelCycleKey(new Date());
        if (res.combustible !== null) {
          const fetched = clampFuel(res.combustible);
          let finalFuel = fetched;

          // Seguridad anti-carrera: si el estudiante gastó combustible mientras el fetch estaba en curso
          // dentro del mismo ciclo (sin reinicio de 6 AM), nunca inflar el valor hacia arriba.
          if (!res.resetApplied && mutationVersion !== startVersion && currentCycleKey === startCycleKey) {
            finalFuel = Math.min(get().fuel, fetched);
          }

          set({
            fuel: finalFuel,
            loaded: true,
            loading: false,
            loadedUserId: uid,
            lastCycleKey: currentCycleKey,
            ...(finalFuel > 0 && res.resetApplied
              ? { noFuelModalOpen: false, noFuelReason: null }
              : {}),
          });
          return finalFuel;
        }

        set({
          loaded: true,
          loading: false,
          loadedUserId: uid,
          lastCycleKey: currentCycleKey,
        });
        return get().fuel;
      } catch {
        set({ loading: false });
        return get().fuel;
      } finally {
        if (inFlightSync?.userId === uid) {
          inFlightSync = null;
        }
      }
    })();

    inFlightSync = { userId: uid, promise };
    return promise;
  },

  canSpendFuel: (rawUserId, amount = 1) => {
    get().checkDailyReset(rawUserId);
    return get().fuel >= amount;
  },

  ensureFuelForAction: (rawUserId, reason) => {
    get().checkDailyReset(rawUserId);
    if (get().fuel <= 0) {
      set({
        noFuelModalOpen: true,
        noFuelReason:
          reason ||
          'Te quedaste sin combustible (0/25). Podrás volver a jugar cuando se recargue a las 6:00 AM.',
      });
      return false;
    }
    return true;
  },

  consumeFuel: (rawUserId, amount = 1, motivo = 'usage') => {
    const uid = normalizeUserId(rawUserId) ?? get().loadedUserId;
    const cost = Math.max(1, Math.floor(amount));

    // Verificar primero si ya pasaron las 6:00 AM
    get().checkDailyReset(uid);

    const currentFuel = get().fuel;
    if (currentFuel < cost) {
      set({
        noFuelModalOpen: true,
        noFuelReason:
          motivo.startsWith('minijuego')
            ? 'Necesitas al menos 1 punto de combustible para iniciar una partida en los minijuegos.'
            : 'Te quedaste sin combustible (0/25). El tanque se recargará por completo a las 6:00 AM.',
      });
      return false;
    }

    const nextFuel = clampFuel(currentFuel - cost);
    const cycleKey = getFuelCycleKey(new Date());
    mutationVersion += 1;

    set({
      fuel: nextFuel,
      lastCycleKey: cycleKey,
      lastDelta: { amount: -cost, at: Date.now(), motivo },
    });

    if (uid) {
      broadcastFuelUpdate(uid, nextFuel, cycleKey, false);
      enqueueFuelWrite(uid, nextFuel, motivo, (confirmedFuel) => {
        // Si el servidor confirmó un valor aún menor en el mismo ciclo (otra pestaña/equipo), sincronizar hacia abajo
        const st = get();
        if (st.loadedUserId === uid && st.lastCycleKey === cycleKey && confirmedFuel < st.fuel) {
          set({ fuel: confirmedFuel });
        }
      });
    }

    return true;
  },

  openNoFuelModal: (reason) => {
    set({
      noFuelModalOpen: true,
      noFuelReason:
        reason ||
        'Tu tanque de combustible llegó a 0/25. Se recargará por completo automáticamente a las 6:00 AM.',
    });
  },

  closeNoFuelModal: () => {
    set({ noFuelModalOpen: false });
  },
}));

// Escuchar sincronización entre pestañas abiertas del mismo navegador (anti-trampa multi-pestaña)
if (typeof window !== 'undefined') {
  const ch = getFuelChannel();
  if (ch) {
    ch.onmessage = (ev) => {
      const data = ev.data as {
        type?: string;
        userId?: string;
        fuel?: number;
        cycleKey?: string;
        isReset?: boolean;
      };
      if (!data || data.type !== 'fuel-sync' || !data.userId) return;
      const st = useFuelStore.getState();
      if (st.loadedUserId !== data.userId) return;
      const incoming = clampFuel(data.fuel);
      if (data.isReset && data.cycleKey) {
        useFuelStore.setState({
          fuel: MAX_FUEL,
          lastCycleKey: data.cycleKey,
          noFuelModalOpen: false,
          noFuelReason: null,
        });
      } else if (incoming < st.fuel) {
        mutationVersion += 1;
        useFuelStore.setState({
          fuel: incoming,
          lastCycleKey: data.cycleKey || st.lastCycleKey,
        });
      }
    };
  }
}
