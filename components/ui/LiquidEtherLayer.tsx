'use client';

import { useThemeStore } from '../../lib/theme-store';
import { useSettingsStore } from '../../lib/settings-store';
import LiquidEther from './LiquidEther';

const DARK_COLORS = ['#a19db2', '#ede1ed', '#B497CF'];
const LIGHT_COLORS = ['#93c5fd', '#c4b5fd', '#f9a8d4'];

export default function LiquidEtherLayer({
  className = '',
}: {
  className?: string;
}) {
  const theme = useThemeStore((s) => s.theme);
  const designMode = useSettingsStore((s) => s.designMode);

  if (designMode === 'eco') return null;

  const isLight = theme === 'light';

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 z-0 overflow-hidden rounded-[inherit] ${
        isLight ? 'opacity-[0.36]' : 'opacity-[0.32]'
      } ${className}`}
    >
      <LiquidEther
        colors={isLight ? LIGHT_COLORS : DARK_COLORS}
        lightMode={isLight}
        mouseForce={7}
        cursorSize={100}
        persistence={0.42}
        resolution={0.35}
        autoDemo
        autoSpeed={0.45}
        autoIntensity={1.65}
        intensity={isLight ? 0.85 : 0.78}
        maxDevicePixelRatio={1.5}
        forceAnimate
      />
    </div>
  );
}
