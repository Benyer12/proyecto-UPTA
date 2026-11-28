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

type MapGeometry = {
  width: number;
  height: number;
  radius: number;
  bezel: number;
};

const MAX_TEXTURE_SIZE = 160;
const EDGE_TAPER_PX = 2.2;

const displacementMapCache = new Map<string, string>();

function supportsSvgBackdropFilter() {
  if (typeof navigator === 'undefined') return false;
  const ua = navigator.userAgent;
  const isChromium = /Chrom(e|ium)/.test(ua) || /Edg\//.test(ua);
  return isChromium && !/Firefox/.test(ua);
}

/**
 * Perfil óptico de lente convexa estilo Apple Liquid Glass:
 * - Cero distorsión en el centro (128, 128 exacto -> texto e íconos 100% nítidos)
 * - Curvatura física suave solo en el bisel perimetral
 */
function lensRimCurve(t: number) {
  if (t >= 1) return 0;
  const inv = 1 - t;
  return inv * inv * inv * (1.35 - 0.35 * inv);
}

function createDisplacementMap({ width, height, radius, bezel }: MapGeometry) {
  const cacheKey = `lens:${width}:${height}:${radius}:${bezel}`;
  const cached = displacementMapCache.get(cacheKey);
  if (cached !== undefined) return cached;

  const downscale = Math.min(1, MAX_TEXTURE_SIZE / Math.max(width, height));
  const texWidth = Math.max(2, Math.round(width * downscale));
  const texHeight = Math.max(2, Math.round(height * downscale));

  const canvas = document.createElement('canvas');
  canvas.width = texWidth;
  canvas.height = texHeight;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';

  const image = ctx.createImageData(texWidth, texHeight);
  const data = image.data;
  const halfWidth = width / 2;
  const halfHeight = height / 2;
  const r = Math.min(radius, halfWidth, halfHeight);
  const minHalf = Math.min(halfWidth, halfHeight);
  // Bisel físico elegante: proporcional en píldoras y refinado en paneles grandes
  const bezelPx = Math.max(12, Math.min(28, bezel * 58, minHalf * 0.72));

  for (let ty = 0; ty < texHeight; ty += 1) {
    for (let tx = 0; tx < texWidth; tx += 1) {
      const px = ((tx + 0.5) / texWidth) * width - halfWidth;
      const py = ((ty + 0.5) / texHeight) * height - halfHeight;

      const qx = Math.abs(px) - (halfWidth - r);
      const qy = Math.abs(py) - (halfHeight - r);
      let signedDistance: number;
      let dirX = 0;
      let dirY = 0;
      if (qx > 0 && qy > 0) {
        const len = Math.hypot(qx, qy);
        signedDistance = len - r;
        dirX = (Math.sign(px) * qx) / len;
        dirY = (Math.sign(py) * qy) / len;
      } else if (qx > qy) {
        signedDistance = qx - r;
        dirX = Math.sign(px);
      } else {
        signedDistance = qy - r;
        dirY = Math.sign(py);
      }

      const index = (ty * texWidth + tx) * 4;
      const inside = -signedDistance;

      if (inside <= 0 || inside >= bezelPx) {
        data[index] = 128;
        data[index + 1] = 128;
        data[index + 2] = 128;
        data[index + 3] = 255;
        continue;
      }

      const t = inside / bezelPx;
      let magnitude = lensRimCurve(t);
      magnitude *= Math.min(1, inside / EDGE_TAPER_PX);

      // Dirección hacia adentro para efecto lente líquida alrededor del borde
      data[index] = Math.round(128 - dirX * magnitude * 118);
      data[index + 1] = Math.round(128 - dirY * magnitude * 118);
      data[index + 2] = 128;
      data[index + 3] = 255;
    }
  }

  ctx.putImageData(image, 0, 0);
  const mapUrl = canvas.toDataURL('image/png');
  displacementMapCache.set(cacheKey, mapUrl);
  return mapUrl;
}

export type LiquidGlassProps = HTMLAttributes<HTMLDivElement> & {
  /** Subtle frosted blur mixed with optical rim refraction (px). */
  blur?: number;
  /** Edge lens refraction strength. */
  refraction?: number;
  /** Fraction of edge used as the curved optical bezel. */
  bezel?: number;
  /** Backdrop saturation. */
  saturation?: number;
  /** Preserves higher frosted opacity in light mode for reading-priority surfaces (e.g. login/forms). */
  readingPriority?: boolean;
  /** Adds a subtle interactive LiquidEther WebGL fluid layer behind the glass content (disabled in Eco mode). */
  ether?: boolean;
};

/**
 * Superficie Liquid Glass profesional (estética Apple Liquid Glass):
 * - Centro cristalino sin distorsión ni aberraciones de texto
 * - Refracción de lente SDF con dispersión prismática sutil EXCLUSIVA en el bisel curvo
 * - Reflejo especular direccional y profundidad óptica realista
 * - Modo Ahorro (`eco`): superficie sólida sin filtros para mínimo consumo de GPU
 */
export const LiquidGlass = forwardRef<HTMLDivElement, LiquidGlassProps>(function LiquidGlass(
  {
    blur = 3,
    refraction = 22,
    bezel = 0.36,
    saturation = 1.45,
    readingPriority = false,
    ether = false,
    className,
    style,
    children,
    ...props
  },
  ref,
) {
  const rawId = useId();
  const filterId = useMemo(() => `liquid-glass-${rawId.replace(/:/g, '')}`, [rawId]);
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

  const [geometry, setGeometry] = useState<MapGeometry | null>(null);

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
      const width = Math.max(16, Math.round(rawW / 16) * 16);
      const height = Math.max(16, Math.round(rawH / 16) * 16);
      if (width < 88 || height < 36) {
        setGeometry((prev) => (prev === null ? prev : null));
        return;
      }
      const parsed = Number.parseFloat(getComputedStyle(el).borderTopLeftRadius);
      const radius = Math.min(
        Number.isFinite(parsed) ? Math.round(parsed / 4) * 4 : Math.min(width, height) / 2,
        width / 2,
        height / 2,
      );
      setGeometry((prev) =>
        prev &&
        prev.width === width &&
        prev.height === height &&
        prev.radius === radius &&
        prev.bezel === bezel
          ? prev
          : { width, height, radius, bezel },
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
  }, [bezel, isEco]);

  const mapUrl = useMemo(() => (isEco || !geometry ? '' : createDisplacementMap(geometry)), [geometry, isEco]);

  const [supported, setSupported] = useState(false);

  useEffect(() => {
    setSupported(supportsSvgBackdropFilter());
  }, []);

  const refractionActive = !isEco && supported && !readingPriority && mapUrl !== '';
  const isCompactPill = Boolean(geometry && geometry.height <= 84);

  // Refracción elegante estilo lente de cristal (más acentuada en píldoras/header, sutil en paneles grandes)
  const baseScale = isCompactPill
    ? Math.max(22, Math.min(34, refraction * 1.35))
    : Math.max(14, Math.min(24, refraction * 1.1));
  const effectiveRefraction = isLight ? Math.round(baseScale * 0.6) : Math.round(baseScale);

  // Dispersión cromática prismática ultra-sutil SOLO en el bisel (cero en el centro por el mapa SDF)
  const chromaticDelta = isLight ? 1.4 : isCompactPill ? 3.2 : 2.2;

  const effectiveBlur = isLight
    ? readingPriority
      ? Math.max(blur, 14)
      : Math.min(Math.max(blur, 1.5), 3.5)
    : Math.min(Math.max(blur, 2.5), 6);

  const effectiveSaturation = isLight ? 1.16 : Math.min(1.75, Math.max(1.3, saturation));

  const backdropFilter = isEco
    ? undefined
    : refractionActive
      ? `url(#${filterId}) blur(${effectiveBlur}px) saturate(${effectiveSaturation})`
      : `blur(${readingPriority ? 16 : Math.max(6, effectiveBlur + 4)}px) saturate(${effectiveSaturation})`;

  const glassBoxShadow = isEco
    ? undefined
    : isLight
      ? readingPriority
        ? '0 24px 64px -22px rgba(15, 23, 42, 0.22), inset 0 1px 0 0 rgba(255, 255, 255, 0.96)'
        : '0 16px 42px -18px rgba(15, 23, 42, 0.16), inset 0 1px 1px 0 rgba(255, 255, 255, 0.92), inset 0 -10px 22px -14px rgba(30, 64, 175, 0.14), inset 0 0 0 1px rgba(255, 255, 255, 0.52)'
      : '0 22px 64px -24px rgba(0, 0, 0, 0.68), inset 0 1px 1px 0 rgba(255, 255, 255, 0.36), inset 0 -12px 26px -14px rgba(165, 215, 255, 0.18), inset 0 0 18px 0 rgba(255, 255, 255, 0.05)';

  return (
    <>
      <div
        ref={setRefs}
        data-liquid-glass="true"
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
                : 'bg-white/[0.16] border border-white/[0.72]'
              : 'bg-[#091022]/[0.26] border border-white/[0.18]',
          className,
        )}
        style={
          {
            contain: 'layout style',
            ...(glassBoxShadow ? { boxShadow: glassBoxShadow } : {}),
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

        {/* Bisel especular óptico direccional (brillo superior-izquierdo + cáustica inferior-derecha) */}
        {!isEco && (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 rounded-[inherit]"
            style={{
              padding: '1px',
              background: isLight
                ? readingPriority
                  ? 'linear-gradient(145deg, rgba(255,255,255,0.95) 0%, rgba(15,23,42,0.12) 48%, rgba(255,255,255,0.72) 100%)'
                  : 'linear-gradient(145deg, rgba(255,255,255,0.96) 0%, rgba(255,255,255,0.28) 42%, rgba(186,230,253,0.34) 68%, rgba(255,255,255,0.88) 100%)'
                : 'linear-gradient(145deg, rgba(255,255,255,0.52) 0%, rgba(255,255,255,0.12) 38%, rgba(125,211,252,0.16) 68%, rgba(255,255,255,0.36) 100%)',
              WebkitMask: 'linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0)',
              WebkitMaskComposite: 'xor',
              mask: 'linear-gradient(#000 0 0) content-box exclude, linear-gradient(#000 0 0)',
            }}
          />
        )}
      </div>

      {refractionActive && (
        <svg className="pointer-events-none absolute size-0 overflow-hidden opacity-0" aria-hidden="true">
          <defs>
            <filter
              id={filterId}
              x="0%"
              y="0%"
              width="100%"
              height="100%"
              colorInterpolationFilters="sRGB"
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
              {/* Dispersión prismática sutil exclusiva en el borde curvo (centro 100% libre de aberración) */}
              <feDisplacementMap
                in="SourceGraphic"
                in2="map"
                scale={effectiveRefraction + chromaticDelta}
                xChannelSelector="R"
                yChannelSelector="G"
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
                scale={effectiveRefraction}
                xChannelSelector="R"
                yChannelSelector="G"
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
                scale={Math.max(0, effectiveRefraction - chromaticDelta)}
                xChannelSelector="R"
                yChannelSelector="G"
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
            </filter>
          </defs>
        </svg>
      )}
    </>
  );
});
