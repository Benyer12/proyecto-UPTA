'use server';

import { createClient } from '@supabase/supabase-js';
import { revalidatePath } from 'next/cache';

export async function actualizarProgresoUsuario(
  userId: string,
  nivelId: number,
  completado: boolean,
  estrellas: number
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
      .select('id, estrellas, completado')
      .eq('usuario_id', userId)
      .eq('nivel_id', nivelId)
      .maybeSingle();

    if (errorBusqueda) {
      console.warn('Aviso en servidor al buscar progreso:', errorBusqueda.message);
      revalidatePath('/dashboard');
      return { success: true };
    }

    const MAX_STARS_PER_LEVEL = 7;
    const clampStars = (val: unknown) => {
      const n = Number(val);
      if (!Number.isFinite(n) || n <= 0) return 0;
      return Math.min(MAX_STARS_PER_LEVEL, Math.floor(n));
    };

    const estrellasFinales = Math.max(
      clampStars(existente?.estrellas),
      clampStars(estrellas)
    );
    const completadoFinal = Boolean(completado || existente?.completado);

    if (existente?.id) {
      // 2A. Actualizar fila existente conservando la mejor puntuación del nivel
      await supabase
        .from('progreso_usuario')
        .update({
          completado: completadoFinal,
          estrellas: estrellasFinales,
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