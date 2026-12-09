import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import bcrypt from 'bcrypt';
import {
  getSessionSigningSecret,
  getSupabasePublicConfig,
  getSupabaseServerKey,
} from '../../../../lib/server-env';
import {
  buildSessionCookieOptions,
  normalizeSessionRole,
  SESSION_COOKIE_NAME,
  signSessionToken,
} from '../../../../lib/session-token';
import {
  checkLoginRateLimit,
  getClientIp,
  recordLoginFailure,
  resetLoginFailures,
} from '../../../../lib/rate-limit';
import { safeParseJson, validateLoginInput } from '../../../../lib/server-validation';
import { escapeSqlLikePattern } from '../../../../lib/sql-guard';

interface UsuarioDbRow {
  id: string | number;
  nombre: string;
  correo: string;
  usuario: string;
  contrasena?: string | null;
  role: string;
  status: boolean | null;
}

export async function POST(req: Request) {
  try {
    const parsedBody = await safeParseJson<Record<string, unknown>>(req, 8192);
    if (!parsedBody.ok) {
      return NextResponse.json(
        { ok: false, code: 'ERROR', message: parsedBody.error },
        { status: parsedBody.status },
      );
    }

    const validated = validateLoginInput(parsedBody.data);
    if (!validated.ok) {
      return NextResponse.json(
        { ok: false, code: 'INVALID_CREDENTIALS', message: validated.error },
        { status: 400 },
      );
    }

    const { usuario: cleanUser, contrasena } = validated.data;
    const ip = getClientIp(req);

    const limit = checkLoginRateLimit(ip, cleanUser);
    if (!limit.allowed) {
      const minutos = Math.max(1, Math.ceil(limit.retryAfterSeconds / 60));
      return NextResponse.json(
        {
          ok: false,
          code: 'RATE_LIMITED',
          retryAfterSeconds: limit.retryAfterSeconds,
          message: `Demasiados intentos fallidos. Espera ${minutos} ${minutos === 1 ? 'minuto' : 'minutos'} antes de volver a intentarlo.`,
        },
        {
          status: 429,
          headers: { 'Retry-After': String(limit.retryAfterSeconds) },
        },
      );
    }

    const { url, anonKey } = getSupabasePublicConfig();
    const serverKey = getSupabaseServerKey();
    if (!url || !serverKey || !anonKey) {
      return NextResponse.json(
        {
          ok: false,
          code: 'ERROR',
          message: 'Servicio de autenticación no configurado en el servidor.',
        },
        { status: 500 },
      );
    }

    const supabaseDb = createClient(url, serverKey, {
      auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
    });

    const { data: usuarioNube, error: errorBusqueda } = await supabaseDb
      .from('usuarios')
      .select('id, nombre, correo, usuario, contrasena, role, status')
      .ilike('usuario', escapeSqlLikePattern(cleanUser))
      .maybeSingle<UsuarioDbRow>();

    if (errorBusqueda) {
      return NextResponse.json(
        {
          ok: false,
          code: 'ERROR',
          message: 'No se pudo validar tu cuenta en la nube en este momento. Intenta más tarde.',
        },
        { status: 502 },
      );
    }

    if (
      !usuarioNube ||
      usuarioNube.usuario.trim().toLowerCase() !== cleanUser.toLowerCase()
    ) {
      recordLoginFailure(ip, cleanUser);
      return NextResponse.json(
        {
          ok: false,
          code: 'INVALID_CREDENTIALS',
          message: 'Usuario o contraseña incorrectos.',
        },
        { status: 401 },
      );
    }

    if (usuarioNube.role !== 'admin' && usuarioNube.status === false) {
      const rolLegible =
        usuarioNube.role === 'tutor' || usuarioNube.role === 'docente' ? 'Tutor' : 'Estudiante';
      return NextResponse.json(
        {
          ok: false,
          code: 'INACTIVE_ACCOUNT',
          usuarioNombre: usuarioNube.nombre,
          usuarioRol: usuarioNube.role,
          message: `La cuenta de ${rolLegible} (${usuarioNube.nombre}) está desactivada actualmente. Un administrador restringió su acceso; comunícate con administración para reactivarla.`,
        },
        { status: 403 },
      );
    }

    const supabaseAuth = createClient(url, anonKey, {
      auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
    });

    const { data: authData, error: authError } = await supabaseAuth.auth.signInWithPassword({
      email: usuarioNube.correo,
      password: contrasena,
    });

    let authenticated = !authError;
    if (authError) {
      const msgLower = String(authError.message || '').toLowerCase();
      if (msgLower.includes('legacy api keys') || msgLower.includes('api key')) {
        return NextResponse.json(
          {
            ok: false,
            code: 'ERROR',
            message: 'No se pudo validar tu acceso en la nube en este momento.',
          },
          { status: 502 },
        );
      }

      if (
        typeof usuarioNube.contrasena === 'string' &&
        /^\$2[aby]\$/.test(usuarioNube.contrasena)
      ) {
        authenticated = await bcrypt.compare(contrasena, usuarioNube.contrasena).catch(() => false);
      }
    }

    if (!authenticated) {
      recordLoginFailure(ip, cleanUser);
      return NextResponse.json(
        {
          ok: false,
          code: 'INVALID_CREDENTIALS',
          message: 'Usuario o contraseña incorrectos.',
        },
        { status: 401 },
      );
    }

    resetLoginFailures(ip, cleanUser);

    const normalizedRole = normalizeSessionRole(usuarioNube.role);
    const sessionToken = await signSessionToken(
      {
        sub: String(usuarioNube.id),
        usuario: usuarioNube.usuario,
        nombre: usuarioNube.nombre,
        role: normalizedRole,
      },
      getSessionSigningSecret(),
    );

    const safeUser = {
      id: usuarioNube.id,
      nombre: usuarioNube.nombre,
      usuario: usuarioNube.usuario,
      correo: usuarioNube.correo,
      role: normalizedRole,
      status: usuarioNube.status !== false,
    };

    const res = NextResponse.json({
      ok: true,
      usuario: safeUser,
      supabaseSession: authData?.session
        ? {
            access_token: authData.session.access_token,
            refresh_token: authData.session.refresh_token,
          }
        : null,
    });

    res.cookies.set(SESSION_COOKIE_NAME, sessionToken, buildSessionCookieOptions());
    return res;
  } catch {
    return NextResponse.json(
      {
        ok: false,
        code: 'ERROR',
        message: 'Error interno al procesar el inicio de sesión.',
      },
      { status: 500 },
    );
  }
}
