'use server';

import { createClient } from '@supabase/supabase-js';
import { revalidatePath } from 'next/cache';
import { getSupabasePublicConfig, getSupabaseServerKey } from '../../lib/server-env';
import { requireSelfOrRole } from '../../lib/server-rbac';
import { validateProgressActionInput } from '../../lib/server-validation';

export async function actualizarProgresoUsuario(
  userId: string,
  nivelId: number,
  completado: boolean,
  estrellas: number,
  combustible?: number,
) {
  try {
    const validated = validateProgressActionInput({
      userId,
      nivelId,
      completado,
      estrellas,
      combustible,
    });

    if (!validated.ok) {
      return { success: false, error: validated.error };
    }

    const safeInput = validated.data;
    const auth = await requireSelfOrRole(safeInput.userId, ['admin']);
    if (!auth.ok) {
      return { success: false, error: 'No autorizado para modificar este progreso.' };
    }

    const { url } = getSupabasePublicConfig();
    const serverKey = getSupabaseServerKey();
    if (!url || !serverKey) {
      return { success: false, error: 'Configuración de Supabase no disponible en el servidor.' };
    }

    const supabase = createClient(url, serverKey, {
      auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
    });

    const fechaActual = new Date().toISOString();

    const { data: existente, error: errorBusqueda } = await supabase
      .from('progreso_usuario')
      .select('id, estrellas, completado, combustible')
      .eq('usuario_id', safeInput.userId)
      .eq('nivel_id', safeInput.nivelId)
      .maybeSingle();

    if (errorBusqueda) {
      console.warn('Aviso en servidor al buscar progreso:', errorBusqueda.message);
      revalidatePath('/dashboard');
      return { success: true };
    }

    const MAX_STARS_PER_LEVEL = 7;
    const MAX_FUEL = 25;
    const clampStars = (val: unknown) => {
      const n = Number(val);
      if (!Number.isFinite(n) || n <= 0) return 0;
      return Math.min(MAX_STARS_PER_LEVEL, Math.floor(n));
    };
    const clampFuel = (val: unknown) => {
      if (val === null || val === undefined) return MAX_FUEL;
      const n = Number(val);
      if (!Number.isFinite(n)) return MAX_FUEL;
      return Math.max(0, Math.min(MAX_FUEL, Math.floor(n)));
    };

    const estrellasFinales = Math.max(
      clampStars(existente?.estrellas),
      clampStars(safeInput.estrellas),
    );
    const completadoFinal = Boolean(safeInput.completado || existente?.completado);

    let combustibleFinal: number;
    if (safeInput.combustible !== undefined) {
      combustibleFinal = clampFuel(safeInput.combustible);
    } else if (existente?.combustible !== undefined && existente?.combustible !== null) {
      combustibleFinal = clampFuel(existente.combustible);
    } else {
      const { data: otrasFilas } = await supabase
        .from('progreso_usuario')
        .select('combustible, ultima_sesion')
        .eq('usuario_id', safeInput.userId)
        .order('ultima_sesion', { ascending: false })
        .limit(1);
      combustibleFinal =
        otrasFilas && otrasFilas[0]?.combustible !== undefined && otrasFilas[0]?.combustible !== null
          ? clampFuel(otrasFilas[0].combustible)
          : MAX_FUEL;
    }

    if (existente?.id) {
      await supabase
        .from('progreso_usuario')
        .update({
          completado: completadoFinal,
          estrellas: estrellasFinales,
          combustible: combustibleFinal,
          ultima_sesion: fechaActual,
        })
        .eq('id', existente.id);
    } else {
      await supabase.from('progreso_usuario').insert({
        usuario_id: safeInput.userId,
        nivel_id: safeInput.nivelId,
        completado: completadoFinal,
        estrellas: estrellasFinales,
        combustible: combustibleFinal,
        ultima_sesion: fechaActual,
      });
    }

    revalidatePath('/dashboard');
    return { success: true };
  } catch (err: unknown) {
    console.warn(
      'Revalidando dashboard tras guardado en cliente:',
      err instanceof Error ? err.message : 'error desconocido',
    );
    revalidatePath('/dashboard');
    return { success: true };
  }
}
