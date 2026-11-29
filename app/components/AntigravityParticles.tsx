'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';
import { useThemeStore } from '../../lib/theme-store';
import { useSettingsStore } from '../../lib/settings-store';
import Antigravity from '../../components/ui/Antigravity';

const DARK_COLORS = ['#5227FF', '#FF9FFC', '#B497CF'];
const LIGHT_COLORS = ['#2563EB', '#7C3AED', '#DB2777'];

const ALLOWED_ROUTES = [
  '/',
  '/about',
  '/how-to-play',
  '/minijuegos',
  '/configuracion',
  '/dashboard',
  '/maestro',
  '/docente',
  '/tutor',
  '/admin',
  '/asignaciones',
  '/planeta',
];

function isRouteAllowed(pathname: string | null): boolean {
  if (!pathname) return false;
  const clean = pathname === '/' ? '/' : pathname.replace(/\/+$/, '');
  if (ALLOWED_ROUTES.includes(clean)) return true;
  return (
    clean.startsWith('/planeta/') ||
    clean.startsWith('/admin/') ||
    clean.startsWith('/maestro/') ||
    clean.startsWith('/docente/') ||
    clean.startsWith('/tutor/') ||
    clean.startsWith('/asignaciones/')
  );
}

export default function AntigravityParticles() {
  const pathname = usePathname();
  const theme = useThemeStore((s) => s.theme);
  const designMode = useSettingsStore((s) => s.designMode);
  const initSettings = useSettingsStore((s) => s.initSettings);
  const initializedSettings = useSettingsStore((s) => s.initialized);
  const allowed = isRouteAllowed(pathname) && designMode !== 'eco';

  useEffect(() => {
    if (!initializedSettings) {
      initSettings();
    }
  }, [initializedSettings, initSettings]);

  if (!allowed) return null;

  const isLight = theme === 'light';

  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 w-full h-full pointer-events-none z-0"
    >
      <Antigravity
        colors={isLight ? LIGHT_COLORS : DARK_COLORS}
        lightMode={isLight}
        count={500}
        magnetRadius={8}
        ringRadius={7}
        particleSize={0.9}
        autoAnimate
        colorMode="radial"
        waveAmplitude={0.6}
        opacity={isLight ? 0.72 : 0.88}
        maxDevicePixelRatio={1.5}
        forceAnimate
      />
    </div>
  );
}
