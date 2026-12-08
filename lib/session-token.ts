export const SESSION_COOKIE_NAME = 'universo_session';
export const SESSION_MAX_AGE_SECONDS = 60 * 60 * 24 * 7;

export type SessionRole = 'admin' | 'tutor' | 'student';

export interface SessionPayload {
  sub: string;
  usuario: string;
  nombre: string;
  role: SessionRole;
  iat: number;
  exp: number;
}

const textEncoder = new TextEncoder();
const textDecoder = new TextDecoder();

export function normalizeSessionRole(raw?: string | null): SessionRole {
  const clean = String(raw || '').trim().toLowerCase();
  if (clean === 'admin') return 'admin';
  if (clean === 'tutor' || clean === 'docente') return 'tutor';
  return 'student';
}

function bytesToBase64Url(bytes: Uint8Array): string {
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
}

function base64UrlToBytes(input: string): Uint8Array | null {
  if (!input || !/^[A-Za-z0-9_-]+$/.test(input)) return null;
  const padded = input.replace(/-/g, '+').replace(/_/g, '/') + '='.repeat((4 - (input.length % 4)) % 4);
  try {
    const binary = atob(padded);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    return bytes;
  } catch {
    return null;
  }
}

async function importHmacKey(secret: string): Promise<CryptoKey> {
  return crypto.subtle.importKey(
    'raw',
    textEncoder.encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign', 'verify'],
  );
}

function constantTimeEqual(a: Uint8Array, b: Uint8Array): boolean {
  if (a.length !== b.length || a.length !== 32) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a[i] ^ b[i];
  }
  return diff === 0;
}

export async function signSessionToken(
  input: Omit<SessionPayload, 'iat' | 'exp'>,
  secret: string,
): Promise<string> {
  const now = Date.now();
  const payload: SessionPayload = {
    sub: String(input.sub),
    usuario: String(input.usuario),
    nombre: String(input.nombre),
    role: normalizeSessionRole(input.role),
    iat: now,
    exp: now + SESSION_MAX_AGE_SECONDS * 1000,
  };

  const encodedPayload = bytesToBase64Url(textEncoder.encode(JSON.stringify(payload)));
  const signingInput = `v1.${encodedPayload}`;
  const key = await importHmacKey(secret);
  const sigBuf = await crypto.subtle.sign('HMAC', key, textEncoder.encode(signingInput));
  const encodedSig = bytesToBase64Url(new Uint8Array(sigBuf));
  return `${signingInput}.${encodedSig}`;
}

export async function verifySessionToken(
  token: string | undefined | null,
  secret: string,
): Promise<SessionPayload | null> {
  if (!token || typeof token !== 'string' || !secret) return null;

  const parts = token.split('.');
  if (parts.length !== 3 || parts[0] !== 'v1') return null;

  const [, encodedPayload, encodedSig] = parts;
  const sigBytes = base64UrlToBytes(encodedSig);
  const payloadBytes = base64UrlToBytes(encodedPayload);
  if (!sigBytes || !payloadBytes) return null;

  try {
    const key = await importHmacKey(secret);
    const signingInput = `v1.${encodedPayload}`;
    const expectedBuf = await crypto.subtle.sign('HMAC', key, textEncoder.encode(signingInput));
    const expectedBytes = new Uint8Array(expectedBuf);

    if (!constantTimeEqual(sigBytes, expectedBytes)) {
      return null;
    }

    const parsed = JSON.parse(textDecoder.decode(payloadBytes)) as Partial<SessionPayload>;
    if (
      !parsed ||
      typeof parsed.sub !== 'string' ||
      !parsed.sub ||
      typeof parsed.usuario !== 'string' ||
      typeof parsed.nombre !== 'string' ||
      typeof parsed.exp !== 'number' ||
      !Number.isFinite(parsed.exp) ||
      parsed.exp <= Date.now()
    ) {
      return null;
    }

    return {
      sub: parsed.sub,
      usuario: parsed.usuario,
      nombre: parsed.nombre,
      role: normalizeSessionRole(parsed.role),
      iat: typeof parsed.iat === 'number' ? parsed.iat : 0,
      exp: parsed.exp,
    };
  } catch {
    return null;
  }
}

export function buildSessionCookieOptions() {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax' as const,
    path: '/',
    maxAge: SESSION_MAX_AGE_SECONDS,
  };
}
