import { NextResponse, type NextRequest } from 'next/server';
import { getSessionSigningSecret } from './lib/server-env';
import { SESSION_COOKIE_NAME, verifySessionToken } from './lib/session-token';

function matchesPrefix(pathname: string, prefix: string): boolean {
  return pathname === prefix || pathname.startsWith(`${prefix}/`);
}

function isLocalhostHost(host: string): boolean {
  const clean = host.split(':')[0]?.toLowerCase() || '';
  return clean === 'localhost' || clean === '127.0.0.1' || clean === '::1';
}

export async function proxy(request: NextRequest) {
  const { nextUrl } = request;
  const pathname = nextUrl.pathname;

  // 1. Forzar HTTPS en producción fuera de localhost
  if (process.env.NODE_ENV === 'production') {
    const proto = request.headers.get('x-forwarded-proto');
    const host = request.headers.get('host') || nextUrl.host || '';
    if (proto === 'http' && host && !isLocalhostHost(host)) {
      const httpsUrl = nextUrl.clone();
      httpsUrl.protocol = 'https:';
      return NextResponse.redirect(httpsUrl, 308);
    }
  }

  const isAdminRoute = matchesPrefix(pathname, '/admin') || matchesPrefix(pathname, '/asignaciones');
  const isMaestroRoute = matchesPrefix(pathname, '/maestro');
  const isJuegoRoute = matchesPrefix(pathname, '/juego');

  if (!isAdminRoute && !isMaestroRoute && !isJuegoRoute) {
    return NextResponse.next();
  }

  const rawCookie = request.cookies.get(SESSION_COOKIE_NAME)?.value;
  const session = await verifySessionToken(rawCookie, getSessionSigningSecret());

  if (isAdminRoute) {
    if (!session) {
      const loginUrl = new URL('/?auth=required', request.url);
      return NextResponse.redirect(loginUrl);
    }
    if (session.role !== 'admin') {
      const fallbackPath = session.role === 'tutor' ? '/maestro' : '/dashboard';
      return NextResponse.redirect(new URL(fallbackPath, request.url));
    }
    return NextResponse.next();
  }

  if (isMaestroRoute) {
    if (!session) {
      const loginUrl = new URL('/?auth=required', request.url);
      return NextResponse.redirect(loginUrl);
    }
    if (session.role !== 'tutor' && session.role !== 'admin') {
      return NextResponse.redirect(new URL('/dashboard', request.url));
    }
    return NextResponse.next();
  }

  if (isJuegoRoute && !session) {
    return NextResponse.redirect(new URL('/dashboard', request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico|mp3|wav|mjs|webmanifest)$).*)',
  ],
};
