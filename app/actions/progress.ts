'use server';

import { createClient } from '@supabase/supabase-js';
import { revalidatePath } from 'next/cache';

export async function actualizarProgresoUsuario(
  userId: string,
  nivelId: number,
  completado: boolean,
  estrellas: number,
  combustible?: number
) {
  try {
    if (!userId) {
      return { success: false, error: 'Usuario no proporcionado' };
    }

    // Usamos únicamente la ANON_KEY válida de tu .env
    const supabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
    );

    const fechaActual = new Date().toISOString();

    // 1. Verificar si ya existe el registro para este usuario y nivel
    const { data: existente, error: errorBusqueda } = await supabase
      .from('progreso_usuario')
      .select('id, estrellas, completado, combustible')
      .eq('usuario_id', userId)
      .eq('nivel_id', nivelId)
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
      clampStars(estrellas)
    );
    const completadoFinal = Boolean(completado || existente?.completado);

    // Preservar el combustible único actual del usuario (nunca inflarlo de vuelta a 25)
    let combustibleFinal: number;
    if (combustible !== undefined) {
      combustibleFinal = clampFuel(combustible);
    } else if (existente?.combustible !== undefined && existente?.combustible !== null) {
      combustibleFinal = clampFuel(existente.combustible);
    } else {
      const { data: otrasFilas } = await supabase
        .from('progreso_usuario')
        .select('combustible, ultima_sesion')
        .eq('usuario_id', userId)
        .order('ultima_sesion', { ascending: false })
        .limit(1);
      combustibleFinal =
        otrasFilas && otrasFilas[0]?.combustible !== undefined && otrasFilas[0]?.combustible !== null
          ? clampFuel(otrasFilas[0].combustible)
          : MAX_FUEL;
    }

    if (existente?.id) {
      // 2A. Actualizar fila existente conservando la mejor puntuación del nivel y el combustible único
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
      // 2B. Insertar nueva fila
      await supabase.from('progreso_usuario').insert({
        usuario_id: userId,
        nivel_id: nivelId,
        completado: completadoFinal,
        estrellas: estrellasFinales,
        combustible: combustibleFinal,
        ultima_sesion: fechaActual,
      });
    }

    revalidatePath('/dashboard');
    return { success: true };
  } catch (err: any) {
    console.warn('Revalidando dashboard tras guardado en cliente:', err?.message);
    revalidatePath('/dashboard');
    return { success: true };
  }
}