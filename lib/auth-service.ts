import { supabase } from './powersync-connector';
import {
  esErrorDeRed,
  hashOfflineVerifier,
  hayConexionInternet,
  sincronizarAlIniciarSesion,
  verificarCredencialesLocalOffline,
} from './offline-sync';
import { isLocalDbEnabled } from './settings-store';

export interface AuthUserRecord {
  id: string;
  nombre: string;
  usuario: string;
  correo: string;
  role: string;
  status: boolean | null;
}

export type LoginResult =
  | { success: true; usuario: AuthUserRecord; offlineMode?: boolean }
  | {
      success: false;
      code?:
        | 'INACTIVE_ACCOUNT'
        | 'INVALID_CREDENTIALS'
        | 'NOT_FOUND'
        | 'RATE_LIMITED'
        | 'ERROR';
      message: string;
      usuarioNombre?: string;
      usuarioRol?: string;
    };

export const registrarUsuario = async (datos: {
  nombre: string;
  correo: string;
  usuario: string;
  contrasena: string;
  role: string;
}): Promise<{ success: boolean; message?: string }> => {
  try {
    if (!hayConexionInternet()) {
      return {
        success: false,
        message:
          'Sin conexión a internet. Necesitas internet la primera vez para registrar tu cuenta en Supabase.',
      };
    }

    const res = await fetch('/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'same-origin',
      body: JSON.stringify({
        nombre: datos.nombre.trim(),
        correo: datos.correo.trim().toLowerCase(),
        usuario: datos.usuario.trim(),
        contrasena: datos.contrasena,
      }),
    });

    const data = (await res.json().catch(() => null)) as {
      ok?: boolean;
      message?: string;
    } | null;

    if (!res.ok || !data?.ok) {
      return {
        success: false,
        message: data?.message || 'No se pudo completar el registro.',
      };
    }

    await supabase.auth.signOut().catch(() => {});
    return { success: true };
  } catch (error: unknown) {
    return {
      success: false,
      message: error instanceof Error ? error.message : 'Error de red al registrar la cuenta.',
    };
  }
};

export const verificarCredenciales = async (
  usuario: string,
  contrasena: string,
): Promise<LoginResult> => {
  const cleanUser = usuario.trim();

  if (!hayConexionInternet()) {
    if (!isLocalDbEnabled()) {
      return {
        success: false,
        code: 'ERROR',
        message:
          'Modo Solo en la Nube activo (BD local desactivada por administración). Conéctate a internet para iniciar sesión en Supabase.',
      };
    }
    const localRes = await verificarCredencialesLocalOffline(cleanUser, contrasena);
    if (localRes.success) {
      return { success: true, usuario: localRes.usuario, offlineMode: true };
    }
    return localRes;
  }

  try {
    const res = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'same-origin',
      body: JSON.stringify({
        usuario: cleanUser,
        contrasena,
      }),
    });

    const data = (await res.json().catch(() => null)) as {
      ok?: boolean;
      code?:
        | 'INACTIVE_ACCOUNT'
        | 'INVALID_CREDENTIALS'
        | 'NOT_FOUND'
        | 'RATE_LIMITED'
        | 'ERROR';
      message?: string;
      usuarioNombre?: string;
      usuarioRol?: string;
      usuario?: AuthUserRecord;
      supabaseSession?: { access_token: string; refresh_token: string } | null;
    } | null;

    if (!res.ok || !data?.ok || !data.usuario) {
      return {
        success: false,
        code: data?.code || (res.status === 429 ? 'RATE_LIMITED' : 'INVALID_CREDENTIALS'),
        message: data?.message || 'Usuario o contraseña incorrectos.',
        usuarioNombre: data?.usuarioNombre,
        usuarioRol: data?.usuarioRol,
      };
    }

    if (data.supabaseSession?.access_token && data.supabaseSession?.refresh_token) {
      await supabase.auth
        .setSession({
          access_token: data.supabaseSession.access_token,
          refresh_token: data.supabaseSession.refresh_token,
        })
        .catch(() => {});
    }

    if (isLocalDbEnabled()) {
      const verifier = await hashOfflineVerifier(data.usuario.usuario, contrasena);
      void sincronizarAlIniciarSesion({
        ...data.usuario,
        contrasena: verifier,
      });
    }

    return {
      success: true,
      usuario: data.usuario,
      offlineMode: false,
    };
  } catch (error: unknown) {
    if (esErrorDeRed(error) || error instanceof TypeError) {
      if (!isLocalDbEnabled()) {
        return {
          success: false,
          code: 'ERROR',
          message:
            'No hay conexión con Supabase y la base de datos local está desactivada (Modo Solo en la Nube).',
        };
      }
      const localRes = await verificarCredencialesLocalOffline(cleanUser, contrasena);
      if (localRes.success) {
        return { success: true, usuario: localRes.usuario, offlineMode: true };
      }
      return localRes;
    }

    return {
      success: false,
      code: 'ERROR',
      message: error instanceof Error ? error.message : 'Error al iniciar sesión.',
    };
  }
};
