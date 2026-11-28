'use client';

import {
  type CSSProperties,
  type HTMLAttributes,
  forwardRef,
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from 'react';
import { cn } from '../../../app/utils/cn';
import { useThemeStore } from '../../../lib/theme-store';
import { useSettingsStore } from '../../../lib/settings-store';
import LiquidEtherLayer from '../LiquidEtherLayer';

type BoxGeometry = {
  width: number;
  height: number;
  radius: number;
};

function supportsSvgBackdropFilter(filterId: string) {
  if (typeof window === 'undefined' || typeof document === 'undefined') return false;
  const ua = navigator.userAgent;
  const isWebkit = /Safari/.test(ua) && !/Chrome/.test(ua);
  const isFirefox = /Firefox/.test(ua);
  if (isWebkit || isFirefox) return false;

  const div = document.createElement('div');
  div.style.backdropFilter = `url(#${filterId})`;
  return div.style.backdropFilter !== '';
}

function buildGlassSurfaceMap({
  width,
  height,
  radius,
  borderWidth,
  blur,
  brightness,
  opacity,
  mixBlendMode,
  redGradId,
  blueGradId,
  softId,
}: {
  width: number;
  height: number;
  radius: number;
  borderWidth: number;
  blur: number;
  brightness: number;
  opacity: number;
  mixBlendMode: string;
  redGradId: string;
  blueGradId: string;
  softId: string;
}) {
  const edgeSize = Math.min(width, height) * (borderWidth * 0.5);
  const innerW = Math.max(1, width - edgeSize * 2);
  const innerH = Math.max(1, height - edgeSize * 2);

  const svgContent = `
    <svg width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="${redGradId}" x1="100%" y1="0%" x2="0%" y2="0%">
          <stop offset="0%" stop-color="#0000"/>
          <stop offset="100%" stop-color="red"/>
        </linearGradient>
        <linearGradient id="${blueGradId}" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stop-color="#0000"/>
          <stop offset="100%" stop-color="blue"/>
        </linearGradient>
        <filter id="${softId}" filterUnits="userSpaceOnUse" x="0" y="0" width="${width}" height="${height}" color-interpolation-filters="sRGB">
          <feGaussianBlur stdDeviation="${blur}" />
        </filter>
      </defs>
      <rect x="0" y="0" width="${width}" height="${height}" fill="black"></rect>
      <rect x="0" y="0" width="${width}" height="${height}" rx="${radius}" fill="url(#${redGradId})" />
      <rect x="0" y="0" width="${width}" height="${height}" rx="${radius}" fill="url(#${blueGradId})" style="mix-blend-mode: ${mixBlendMode}" />
      <rect x="${edgeSize}" y="${edgeSize}" width="${innerW}" height="${innerH}" rx="${radius}" fill="hsl(0 0% ${brightness}% / ${opacity})" filter="url(#${softId})" />
    </svg>
  `;

  return `data:image/svg+xml,${encodeURIComponent(svgContent)}`;
}

export type LiquidGlassProps = HTMLAttributes<HTMLDivElement> & {
  /** Softness of the transition from bending edge to calm center (px). */
  blur?: number;
  /** Legacy refraction prop kept for API compatibility. */
  refraction?: number;
  /** Legacy bezel prop kept for API compatibility. */
  bezel?: number;
  /** Backdrop saturation. */
  saturation?: number;
  /** Preserves higher frosted opacity in light mode for reading-priority surfaces (e.g. login/forms). */
  readingPriority?: boolean;
  /** Adds a subtle interactive LiquidEther WebGL fluid layer behind the glass content (disabled in Eco mode). */
  ether?: boolean;
  /** React Bits GlassSurface distortion scale (negative pulls inward). */
  distortionScale?: number;
  /** React Bits GlassSurface bending edge width fraction. */
  borderWidth?: number;
  /** React Bits GlassSurface calm center brightness %. */
  brightness?: number;
  /** React Bits GlassSurface calm center opacity (0..1). */
  opacity?: number;
  /** React Bits GlassSurface light frost blur (stdDeviation). */
  displace?: number;
  redOffset?: number;
  greenOffset?: number;
  blueOffset?: number;
  xChannel?: 'R' | 'G' | 'B';
  yChannel?: 'R' | 'G' | 'B';
  mixBlendMode?: CSSProperties['mixBlendMode'];
};

/**
 * Superficie Liquid Glass impulsada por el motor óptico GlassSurface de React Bits:
 * - Mapa de desplazamiento vectorial SVG (O(1), sin bucles de píxeles en CPU)
 * - Dispersión cromática RGB en 3 canales (feDisplacementMap + feColorMatrix + feBlend screen)
 * - Modo Ahorro (`eco`): superficie sólida sin filtros para mínimo consumo de GPU.
 */
export const LiquidGlass = forwardRef<HTMLDivElement, LiquidGlassProps>(function LiquidGlass(
  {
    blur = 11,
    refraction: _refraction = 15,
    bezel: _bezel = 0.34,
    saturation = 1.25,
    readingPriority = false,
    ether = false,
    distortionScale = -180,
    borderWidth = 0.07,
    brightness = 50,
    opacity = 0.93,
    displace = 0.5,
    redOffset = 0,
    greenOffset = 10,
    blueOffset = 20,
    xChannel = 'R',
    yChannel = 'G',
    mixBlendMode = 'difference',
    className,
    style,
    children,
    ...props
  },
  ref,
) {
  const uniqueId = useId().replace(/:/g, '-');
  const filterId = `glass-surface-filter-${uniqueId}`;
  const redGradId = `glass-red-grad-${uniqueId}`;
  const blueGradId = `glass-blue-grad-${uniqueId}`;
  const softId = `glass-soft-${uniqueId}`;

  const theme = useThemeStore((s) => s.theme);
  const isLight = theme === 'light';
  const isEco = useSettingsStore((s) => s.designMode === 'eco');

  const localRef = useRef<HTMLDivElement | null>(null);
  const setRefs = useCallback(
    (node: HTMLDivElement | null) => {
      localRef.current = node;
      if (typeof ref === 'function') ref(node);
      else if (ref) ref.current = node;
    },
    [ref],
  );

  const [geometry, setGeometry] = useState<BoxGeometry | null>(null);
  const [svgSupported, setSvgSupported] = useState(false);

  useEffect(() => {
    setSvgSupported(supportsSvgBackdropFilter(filterId));
  }, [filterId]);

  useEffect(() => {
    if (isEco) {
      setGeometry(null);
      return;
    }
    const el = localRef.current;
    if (!el) return;

    const measure = () => {
      const rect = el.getBoundingClientRect();
      const rawW = Math.round(rect.width);
      const rawH = Math.round(rect.height);
      if (!rawW || !rawH) return;
      const width = Math.max(16, Math.round(rawW / 8) * 8);
      const height = Math.max(16, Math.round(rawH / 8) * 8);
      if (width < 60 || height < 28) {
        setGeometry((prev) => (prev === null ? prev : null));
        return;
      }
      const parsed = Number.parseFloat(getComputedStyle(el).borderTopLeftRadius);
      const radius = Math.min(
        Number.isFinite(parsed) ? Math.round(parsed) : Math.min(width, height) / 2,
        width / 2,
        height / 2,
      );
      setGeometry((prev) =>
        prev && prev.width === width && prev.height === height && prev.radius === radius
          ? prev
          : { width, height, radius },
      );
    };

    measure();
    let rafId = 0;
    const observer = new ResizeObserver(() => {
      if (rafId) cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(measure);
    });
    observer.observe(el);
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      observer.disconnect();
    };
  }, [isEco]);

  const effectiveBlur = Math.max(4, blur);
  const mapUrl = useMemo(() => {
    if (isEco || !geometry || readingPriority) return '';
    return buildGlassSurfaceMap({
      width: geometry.width,
      height: geometry.height,
      radius: geometry.radius,
      borderWidth,
      blur: effectiveBlur,
      brightness,
      opacity,
      mixBlendMode: String(mixBlendMode || 'difference'),
      redGradId,
      blueGradId,
      softId,
    });
  }, [
    isEco,
    geometry,
    readingPriority,
    borderWidth,
    effectiveBlur,
    brightness,
    opacity,
    mixBlendMode,
    redGradId,
    blueGradId,
    softId,
  ]);

  const refractionActive = !isEco && svgSupported && !readingPriority && mapUrl !== '';
  const effectiveDistortion = isLight ? Math.round(distortionScale * 0.62) : distortionScale;
  const effectiveSaturation = isLight ? Math.max(1.08, Math.min(saturation, 1.35)) : saturation;
  const effectiveDisplace = isLight ? Math.max(0.35, displace * 0.7) : displace;

  const backdropFilter = isEco
    ? undefined
    : refractionActive
      ? `url(#${filterId}) saturate(${effectiveSaturation})`
      : `blur(${readingPriority ? 16 : 12}px) saturate(${Math.min(1.8, effectiveSaturation * 1.25)}) brightness(1.04)`;

  const opticalShadow = isEco
    ? undefined
    : isLight
      ? readingPriority
        ? '0 24px 64px -22px rgba(15, 23, 42, 0.22), inset 0 1px 0 0 rgba(255, 255, 255, 0.95)'
        : '0 0 2px 1px rgba(15, 23, 42, 0.14) inset, 0 0 10px 4px rgba(15, 23, 42, 0.08) inset, 0 4px 16px rgba(17, 17, 26, 0.06), 0 8px 24px rgba(17, 17, 26, 0.06), 0 16px 56px rgba(17, 17, 26, 0.05)'
      : '0 0 2px 1px rgba(255, 255, 255, 0.34) inset, 0 0 10px 4px rgba(255, 255, 255, 0.14) inset, 0 4px 16px rgba(17, 17, 26, 0.14), 0 8px 24px rgba(17, 17, 26, 0.18), 0 16px 56px rgba(0, 0, 0, 0.38)';

  return (
    <>
      <div
        ref={setRefs}
        data-liquid-glass="true"
        data-glass-surface={refractionActive ? 'svg' : isEco ? 'eco' : 'fallback'}
        data-eco-glass={isEco ? 'true' : undefined}
        data-reading-priority={readingPriority ? 'true' : undefined}
        className={cn(
          'relative overflow-hidden rounded-full',
          isEco
            ? isLight
              ? readingPriority
                ? 'bg-white/[0.96] border border-slate-900/[0.15] shadow-md'
                : 'bg-slate-50/[0.88] border border-slate-900/[0.14] shadow-sm'
              : readingPriority
                ? 'bg-[#080F22]/[0.95] border border-white/[0.18] shadow-md'
                : 'bg-[#081024]/[0.86] border border-white/[0.16] shadow-sm'
            : isLight
              ? readingPriority
                ? 'bg-white/[0.90] border border-slate-900/[0.12]'
                : 'bg-white/[0.14] border border-white/[0.72]'
              : 'bg-black/[0.14] border border-white/[0.16]',
          className,
        )}
        style={
          {
            contain: 'layout style',
            ...(opticalShadow ? { boxShadow: opticalShadow } : {}),
            ...style,
            ...(backdropFilter
              ? {
                  backdropFilter,
                  WebkitBackdropFilter: backdropFilter,
                }
              : {}),
          } as CSSProperties
        }
        {...props}
      >
        {ether && !isEco && <LiquidEtherLayer />}
        {children}
      </div>

      {refractionActive && (
        <svg className="pointer-events-none absolute size-0 overflow-hidden opacity-0" aria-hidden="true">
          <defs>
            <filter
              id={filterId}
              colorInterpolationFilters="sRGB"
              x="0%"
              y="0%"
              width="100%"
              height="100%"
            >
              <feImage
                href={mapUrl}
                x="0"
                y="0"
                width="100%"
                height="100%"
                preserveAspectRatio="none"
                result="map"
              />

              <feDisplacementMap
                in="SourceGraphic"
                in2="map"
                scale={effectiveDistortion + redOffset}
                xChannelSelector={xChannel}
                yChannelSelector={yChannel}
                result="dispRed"
              />
              <feColorMatrix
                in="dispRed"
                type="matrix"
                values="1 0 0 0 0
                        0 0 0 0 0
                        0 0 0 0 0
                        0 0 0 1 0"
                result="red"
              />

              <feDisplacementMap
                in="SourceGraphic"
                in2="map"
                scale={effectiveDistortion + greenOffset}
                xChannelSelector={xChannel}
                yChannelSelector={yChannel}
                result="dispGreen"
              />
              <feColorMatrix
                in="dispGreen"
                type="matrix"
                values="0 0 0 0 0
                        0 1 0 0 0
                        0 0 0 0 0
                        0 0 0 1 0"
                result="green"
              />

              <feDisplacementMap
                in="SourceGraphic"
                in2="map"
                scale={effectiveDistortion + blueOffset}
                xChannelSelector={xChannel}
                yChannelSelector={yChannel}
                result="dispBlue"
              />
              <feColorMatrix
                in="dispBlue"
                type="matrix"
                values="0 0 0 0 0
                        0 0 0 0 0
                        0 0 1 0 0
                        0 0 0 1 0"
                result="blue"
              />

              <feBlend in="red" in2="green" mode="screen" result="rg" />
              <feBlend in="rg" in2="blue" mode="screen" result="output" />
              <feGaussianBlur in="output" stdDeviation={effectiveDisplace} />
            </filter>
          </defs>
        </svg>
      )}
    </>
  );
});
