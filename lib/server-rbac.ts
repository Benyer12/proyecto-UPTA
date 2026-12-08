import { cookies } from 'next/headers';
import { getSessionSigningSecret } from './server-env';
import {
  SESSION_COOKIE_NAME,
  verifySessionToken,
  type SessionPayload,
  type SessionRole,
} from './session-token';

if (typeof window !== 'undefined') {
  throw new Error('Seguridad: lib/server-rbac.ts es exclusivo del servidor.');
}

export type RbacCheckResult =
  | { ok: true; session: SessionPayload }
  | { ok: false; status: 401 | 403; error: string };

export async function getServerSession(): Promise<SessionPayload | null> {
  try {
    const cookieStore = await cookies();
    const rawToken = cookieStore.get(SESSION_COOKIE_NAME)?.value;
    if (!rawToken) return null;
    return await verifySessionToken(rawToken, getSessionSigningSecret());
  } catch {
    return null;
  }
}

export async function requireAuth(): Promise<RbacCheckResult> {
  const session = await getServerSession();
  if (!session) {
    return {
      ok: false,
      status: 401,
      error: 'Sesión requerida o expirada. Inicia sesión nuevamente.',
    };
  }
  return { ok: true, session };
}

export async function requireRole(allowed: SessionRole[]): Promise<RbacCheckResult> {
  const auth = await requireAuth();
  if (!auth.ok) return auth;

  if (!allowed.includes(auth.session.role)) {
    return {
      ok: false,
      status: 403,
      error: 'No tienes permisos suficientes para realizar esta acción.',
    };
  }
  return auth;
}

export async function requireSelfOrRole(
  targetUserId: string,
  privilegedRoles: SessionRole[] = ['admin'],
): Promise<RbacCheckResult> {
  const auth = await requireAuth();
  if (!auth.ok) return auth;

  if (
    String(auth.session.sub) === String(targetUserId) ||
    privilegedRoles.includes(auth.session.role)
  ) {
    return auth;
  }

  return {
    ok: false,
    status: 403,
    error: 'No autorizado para acceder o modificar la información de otro usuario.',
  };
}
