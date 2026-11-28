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

function buildGlassSurfaceDisplacementMap({
  width,
  height,
  radius,
  borderWidth,
  mapBlur,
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
  mapBlur: number;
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
          <feGaussianBlur stdDeviation="${mapBlur}" />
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
  /** Legacy blur prop kept for compatibility with existing callers. */
  blur?: number;
  /** Legacy refraction prop kept for compatibility with existing callers. */
  refraction?: number;
  /** Legacy bezel prop kept for compatibility with existing callers. */
  bezel?: number;
  /** Backdrop saturation. */
  saturation?: number;
  /** Preserves higher frosted opacity in light mode for reading-priority surfaces (e.g. login/forms). */
  readingPriority?: boolean;
  /** Adds a subtle interactive LiquidEther WebGL fluid layer behind the glass content (disabled in Eco mode). */
  ether?: boolean;
  /** React Bits GlassSurface distortion scale (configured to -30). */
  distortionScale?: number;
  /** React Bits GlassSurface bending edge width fraction (default 0.07). */
  borderWidth?: number;
  /** React Bits GlassSurface edge transition blur inside the displacement map (default 11). */
  surfaceBlur?: number;
  /** React Bits GlassSurface calm center brightness % (default 50). */
  brightness?: number;
  /** React Bits GlassSurface calm center opacity (default 0.93). */
  opacity?: number;
  /** React Bits GlassSurface output frost blur (default 0.5). */
  displace?: number;
  redOffset?: number;
  greenOffset?: number;
  blueOffset?: number;
  xChannel?: 'R' | 'G' | 'B';
  yChannel?: 'R' | 'G' | 'B';
  mixBlendMode?: CSSProperties['mixBlendMode'];
};

/**
 * Superficie Liquid Glass basada fielmente en <GlassSurface /> de React Bits
 * con Distortion Scale = -30 para refracción óptica nítida y cristalina.
 */
export const LiquidGlass = forwardRef<HTMLDivElement, LiquidGlassProps>(function LiquidGlass(
  {
    blur: _blur = 11,
    refraction: _refraction = 15,
    bezel: _bezel = 0.34,
    saturation = 1.15,
    readingPriority = false,
    ether = false,
    distortionScale = -30,
    borderWidth = 0.07,
    surfaceBlur = 11,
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
  void _blur;
  void _refraction;
  void _bezel;

  const uniqueId = useId().replace(/:/g, '-');
  const filterId = `glass-filter-${uniqueId}`;
  const redGradId = `red-grad-${uniqueId}`;
  const blueGradId = `blue-grad-${uniqueId}`;
  const softId = `soft-${uniqueId}`;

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
      if (width < 48 || height < 24) {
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

  const mapUrl = useMemo(() => {
    if (isEco || !geometry || readingPriority) return '';
    return buildGlassSurfaceDisplacementMap({
      width: geometry.width,
      height: geometry.height,
      radius: geometry.radius,
      borderWidth,
      mapBlur: surfaceBlur,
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
    surfaceBlur,
    brightness,
    opacity,
    mixBlendMode,
    redGradId,
    blueGradId,
    softId,
  ]);

  const refractionActive = !isEco && svgSupported && !readingPriority && mapUrl !== '';
  const effectiveSaturation = isLight ? Math.min(1.25, Math.max(1.05, saturation)) : Math.min(1.5, Math.max(1.1, saturation));

  const backdropFilter = isEco
    ? undefined
    : refractionActive
      ? `url(#${filterId}) saturate(${effectiveSaturation})`
      : `blur(${readingPriority ? 14 : 12}px) saturate(${Math.min(1.6, effectiveSaturation * 1.3)}) brightness(1.04)`;

  // Sombras ópticas fieles a GlassSurface.css (.glass-surface--svg)
  const glassSurfaceShadow = isEco
    ? undefined
    : isLight
      ? readingPriority
        ? '0 24px 64px -22px rgba(15, 23, 42, 0.22), inset 0 1px 0 0 rgba(255, 255, 255, 0.96)'
        : '0 0 2px 1px rgba(15, 23, 42, 0.14) inset, 0 0 10px 4px rgba(15, 23, 42, 0.08) inset, 0 4px 16px rgba(17, 17, 26, 0.05), 0 8px 24px rgba(17, 17, 26, 0.05), 0 16px 56px rgba(17, 17, 26, 0.05), 0 4px 16px rgba(17, 17, 26, 0.04) inset'
      : '0 0 2px 1px rgba(255, 255, 255, 0.35) inset, 0 0 10px 4px rgba(255, 255, 255, 0.15) inset, 0 4px 16px rgba(17, 17, 26, 0.12), 0 8px 24px rgba(17, 17, 26, 0.16), 0 16px 56px rgba(0, 0, 0, 0.32), 0 4px 16px rgba(17, 17, 26, 0.08) inset, 0 8px 24px rgba(17, 17, 26, 0.08) inset';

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
                : 'bg-white/[0.12] border border-white/[0.72]'
              : 'bg-black/[0.10] border border-white/[0.16]',
          className,
        )}
        style={
          {
            contain: 'layout style',
            ...(glassSurfaceShadow ? { boxShadow: glassSurfaceShadow } : {}),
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
                scale={distortionScale + redOffset}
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
                scale={distortionScale + greenOffset}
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
                scale={distortionScale + blueOffset}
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
              <feGaussianBlur in="output" stdDeviation={displace} />
            </filter>
          </defs>
        </svg>
      )}
    </>
  );
});
