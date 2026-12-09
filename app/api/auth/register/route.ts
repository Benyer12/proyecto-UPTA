import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import bcrypt from 'bcrypt';
import crypto from 'crypto';
import { getSupabasePublicConfig, getSupabaseServerKey } from '../../../../lib/server-env';
import { consumeRegisterRateLimit, getClientIp } from '../../../../lib/rate-limit';
import { safeParseJson, validateRegisterInput } from '../../../../lib/server-validation';
import { escapeSqlLikePattern } from '../../../../lib/sql-guard';

export async function POST(req: Request) {
  try {
    const ip = getClientIp(req);
    const limit = consumeRegisterRateLimit(ip);
    if (!limit.allowed) {
      const minutos = Math.max(1, Math.ceil(limit.retryAfterSeconds / 60));
      return NextResponse.json(
        {
          ok: false,
          code: 'RATE_LIMITED',
          retryAfterSeconds: limit.retryAfterSeconds,
          message: `Demasiadas solicitudes de registro. Intenta de nuevo en ${minutos} ${minutos === 1 ? 'minuto' : 'minutos'}.`,
        },
        {
          status: 429,
          headers: { 'Retry-After': String(limit.retryAfterSeconds) },
        },
      );
    }

    const parsedBody = await safeParseJson<Record<string, unknown>>(req, 8192);
    if (!parsedBody.ok) {
      return NextResponse.json(
        { ok: false, message: parsedBody.error },
        { status: parsedBody.status },
      );
    }

    const validated = validateRegisterInput(parsedBody.data);
    if (!validated.ok) {
      return NextResponse.json({ ok: false, message: validated.error }, { status: 400 });
    }

    const { nombre: cleanNombre, correo: cleanCorreo, usuario: cleanUsuario, contrasena } =
      validated.data;

    const { url, anonKey } = getSupabasePublicConfig();
    const serverKey = getSupabaseServerKey();
    if (!url || !serverKey || !anonKey) {
      return NextResponse.json(
        { ok: false, message: 'Servicio de registro no configurado en el servidor.' },
        { status: 500 },
      );
    }

    const supabaseDb = createClient(url, serverKey, {
      auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
    });

    const [{ data: dupUser }, { data: dupEmail }] = await Promise.all([
      supabaseDb
        .from('usuarios')
        .select('id')
        .ilike('usuario', escapeSqlLikePattern(cleanUsuario))
        .limit(1),
      supabaseDb
        .from('usuarios')
        .select('id')
        .ilike('correo', escapeSqlLikePattern(cleanCorreo))
        .limit(1),
    ]);

    if (dupUser && dupUser.length > 0) {
      return NextResponse.json(
        { ok: false, message: 'Ese nombre de usuario ya está en uso.' },
        { status: 409 },
      );
    }

    if (dupEmail && dupEmail.length > 0) {
      return NextResponse.json(
        { ok: false, message: 'Ese correo electrónico ya está registrado.' },
        { status: 409 },
      );
    }

    const supabaseAuth = createClient(url, anonKey, {
      auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
    });

    const { data: authData, error: authError } = await supabaseAuth.auth.signUp({
      email: cleanCorreo,
      password: contrasena,
    });

    if (authError) {
      return NextResponse.json(
        { ok: false, message: 'Error en la nube: ' + authError.message },
        { status: 400 },
      );
    }

    const newUserId = authData.user?.id || crypto.randomUUID();
    const hashedPassword = await bcrypt.hash(contrasena, 10);

    // El servidor siempre fuerza rol 'student' y estado inactivo pendiente de aprobación
    const { error: insertError } = await supabaseDb.from('usuarios').insert({
      id: newUserId,
      nombre: cleanNombre,
      correo: cleanCorreo,
      usuario: cleanUsuario,
      contrasena: hashedPassword,
      role: 'student',
      status: false,
    });

    if (insertError) {
      return NextResponse.json(
        { ok: false, message: 'No se pudo guardar el registro en la base de datos.' },
        { status: 500 },
      );
    }

    return NextResponse.json({ ok: true }, { status: 201 });
  } catch {
    return NextResponse.json(
      { ok: false, message: 'Error interno al crear la cuenta.' },
      { status: 500 },
    );
  }
}
