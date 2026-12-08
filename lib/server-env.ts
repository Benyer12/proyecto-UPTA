if (typeof window !== 'undefined') {
  throw new Error('Seguridad: lib/server-env.ts es exclusivo del servidor.');
}

const DEV_FALLBACK_SESSION_SECRET = 'universo-dev-only-local-secret-change-in-prod';
let warnedMissingSecret = false;

export function getSupabasePublicConfig(): { url: string; anonKey: string } {
  const url = (process.env.NEXT_PUBLIC_SUPABASE_URL || '').trim();
  const anonKey = (process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '').trim();
  return { url, anonKey };
}

export function getSupabaseServerKey(): string {
  const serviceRole = (process.env.SUPABASE_SERVICE_ROLE_KEY || '').trim();
  if (serviceRole) return serviceRole;
  return (process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '').trim();
}

export function getSessionSigningSecret(): string {
  const secret = (
    process.env.SESSION_SECRET ||
    process.env.SUPABASE_JWT_SECRET ||
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    process.env.GEMINI_API_KEY ||
    process.env.POSTGRES_PASSWORD ||
    ''
  ).trim();

  if (secret) {
    return secret;
  }

  if (process.env.NODE_ENV === 'production' && !warnedMissingSecret) {
    warnedMissingSecret = true;
    console.warn(
      '[security] Advertencia: ninguna variable secreta (SESSION_SECRET / SUPABASE_JWT_SECRET) está definida en producción.',
    );
  }

  return DEV_FALLBACK_SESSION_SECRET;
}
