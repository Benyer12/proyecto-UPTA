'use client';

import { useEffect, useRef, useState } from 'react';

interface Dado3DProps {
  size?: number;
  rolling?: boolean;
  result?: number;
  onRollComplete?: () => void;
  faceColor?: string;
  borderColor?: string;
  pipColor?: string;
}

const FACE_COLORS: Record<number, string> = {
  1: '#1E2952',
  2: '#312E81',
  3: '#064E3B',
  4: '#4C1D95',
  5: '#1E3A8A',
  6: '#3B0764',
};

const FACE_ROTATIONS: Record<number, { rotateX: number; rotateY: number }> = {
  1: { rotateX: -16, rotateY: 18 },
  2: { rotateX: -16, rotateY: -72 },
  3: { rotateX: -106, rotateY: 18 },
  4: { rotateX: 74, rotateY: 18 },
  5: { rotateX: -16, rotateY: 108 },
  6: { rotateX: 16, rotateY: 198 },
};

const DICE_PIP_LAYOUTS: Record<number, number[][]> = {
  1: [[0.5, 0.5]],
  2: [[0.27, 0.27], [0.73, 0.73]],
  3: [[0.25, 0.25], [0.5, 0.5], [0.75, 0.75]],
  4: [[0.27, 0.27], [0.73, 0.27], [0.27, 0.73], [0.73, 0.73]],
  5: [[0.26, 0.26], [0.74, 0.26], [0.5, 0.5], [0.26, 0.74], [0.74, 0.74]],
  6: [[0.27, 0.22], [0.73, 0.22], [0.27, 0.5], [0.73, 0.5], [0.27, 0.78], [0.73, 0.78]],
};

function DiceFace({
  num,
  size,
  color,
  borderColor,
  pipColor,
  themed,
}: {
  num: number;
  size: number;
  color: string;
  borderColor?: string;
  pipColor?: string;
  themed: boolean;
}) {
  const pips = DICE_PIP_LAYOUTS[num] || DICE_PIP_LAYOUTS[1];
  const pipSize = num === 1 ? size * 0.2 : size * 0.155;
  const isLavender =
    themed &&
    (color.toLowerCase().startsWith('#e') ||
      color.toLowerCase().startsWith('#f') ||
      color.toLowerCase().startsWith('#d'));

  return (
    <div
      className="absolute flex items-center justify-center select-none overflow-hidden"
      style={{
        width: size,
        height: size,
        borderRadius: size * 0.12,
        background: isLavender
          ? `radial-gradient(circle at 30% 25%, #ffffff 0%, ${color} 68%, ${borderColor ?? color}88 100%)`
          : `linear-gradient(145deg, rgba(45, 62, 128, 0.96) 0%, ${color} 52%, rgba(8, 13, 32, 0.98) 100%)`,
        border: `1.8px solid ${borderColor ?? '#BFDBFE'}`,
        boxShadow: isLavender
          ? `inset 0 0 ${size * 0.14}px ${borderColor ?? color}55`
          : `inset 0 2px 3px rgba(255, 255, 255, 0.35), inset 0 -4px 10px rgba(3, 6, 20, 0.85)`,
        backfaceVisibility: 'hidden',
        WebkitBackfaceVisibility: 'hidden',
      }}
    >
      {!isLavender && (
        <div
          className="absolute pointer-events-none"
          style={{
            inset: size * 0.08,
            borderRadius: size * 0.08,
            border: '1px solid rgba(191, 219, 254, 0.22)',
            background:
              'radial-gradient(circle at 30% 22%, rgba(226, 238, 255, 0.14) 0%, transparent 60%)',
          }}
        />
      )}

      <div
        className="absolute -top-1/2 -left-1/2 w-full h-full rotate-45 pointer-events-none"
        style={{
          background: 'linear-gradient(180deg, transparent 40%, rgba(255,255,255,0.16) 100%)',
        }}
      />

      <div className="relative" style={{ width: size * 0.78, height: size * 0.78 }}>
        {pips.map((pos, i) => {
          const isCenterOne = num === 1 && i === 0;
          return (
            <div
              key={i}
              className="absolute rounded-full"
              style={{
                width: pipSize,
                height: pipSize,
                left: `${pos[0] * 100}%`,
                top: `${pos[1] * 100}%`,
                transform: 'translate(-50%, -50%)',
                background: isLavender
                  ? `radial-gradient(circle at 35% 35%, ${pipColor ?? '#312E81'}cc 0%, ${pipColor ?? '#312E81'} 70%)`
                  : isCenterOne
                    ? 'radial-gradient(circle at 35% 35%, #FFFFFF 0%, #6EE7B7 55%, #10B981 100%)'
                    : `radial-gradient(circle at 35% 35%, #FFFFFF 0%, ${pipColor ?? '#E2EEFF'} 60%, #93C5FD 100%)`,
                boxShadow: isLavender
                  ? 'inset 0 1px 2px rgba(0,0,0,0.35)'
                  : isCenterOne
                    ? '0 0 10px rgba(110, 231, 183, 0.85), 0 0 4px #FFFFFF'
                    : '0 0 8px rgba(191, 219, 254, 0.75), inset 0 1px 1px #FFFFFF',
              }}
            />
          );
        })}
      </div>
    </div>
  );
}

export default function Dado3D({
  size = 80,
  rolling = false,
  result = 1,
  onRollComplete,
  faceColor,
  borderColor,
  pipColor,
}: Dado3DProps) {
  const initialFace = FACE_ROTATIONS[result] || FACE_ROTATIONS[1];
  const [rot, setRot] = useState<{ x: number; y: number; z: number }>(() => ({
    x: initialFace.rotateX,
    y: initialFace.rotateY,
    z: 0,
  }));

  const currentRotRef = useRef({ x: initialFace.rotateX, y: initialFace.rotateY, z: 0 });
  const isRollingRef = useRef(false);
  const rafRef = useRef<number | null>(null);
  const onRollCompleteRef = useRef(onRollComplete);
  onRollCompleteRef.current = onRollComplete;

  const half = size / 2 - 0.5;
  const themed = Boolean(faceColor);

  // Sincronizar cara visible cuando no está rodando
  useEffect(() => {
    if (!rolling && !isRollingRef.current) {
      const target = FACE_ROTATIONS[result] || FACE_ROTATIONS[1];
      const next = { x: target.rotateX, y: target.rotateY, z: 0 };
      currentRotRef.current = next;
      setRot(next);
    }
  }, [result, rolling]);

  // Animación 3D frame-a-frame con requestAnimationFrame (inmune a prefers-reduced-motion / Modo Ahorro)
  useEffect(() => {
    if (!rolling || isRollingRef.current) return;

    isRollingRef.current = true;
    const targetFace = FACE_ROTATIONS[result] || FACE_ROTATIONS[1];
    const start = { ...currentRotRef.current };

    // Normalizar origen y sumar 3 giros 3D completos en X, 2-3 en Y y 1 giro en Z que aterriza en 0°
    const startXMod = ((start.x % 360) + 360) % 360;
    const startYMod = ((start.y % 360) + 360) % 360;
    const endX = start.x + (targetFace.rotateX - startXMod) + 1080;
    const endY = start.y + (targetFace.rotateY - startYMod) + 720;
    const endZ = start.z + 360;

    const durationMs = 1050;
    const startTime = performance.now();

    const tick = (now: number) => {
      const elapsed = now - startTime;
      const t = Math.min(1, elapsed / durationMs);
      // Ease-out cúbico suave para desaceleración natural del dado 3D
      const ease = 1 - Math.pow(1 - t, 3);

      const next = {
        x: start.x + (endX - start.x) * ease,
        y: start.y + (endY - start.y) * ease,
        z: start.z + (endZ - start.z) * ease,
      };

      currentRotRef.current = next;
      setRot(next);

      if (t < 1) {
        rafRef.current = requestAnimationFrame(tick);
      } else {
        const finalClean = { x: targetFace.rotateX, y: targetFace.rotateY, z: 0 };
        currentRotRef.current = finalClean;
        setRot(finalClean);
        isRollingRef.current = false;
        rafRef.current = null;
        onRollCompleteRef.current?.();
      }
    };

    rafRef.current = requestAnimationFrame(tick);

    return () => {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
      isRollingRef.current = false;
    };
  }, [rolling, result]);

  const faceTransforms: Record<number, string> = {
    1: `translateZ(${half}px)`,
    2: `rotateY(90deg) translateZ(${half}px)`,
    3: `rotateX(90deg) translateZ(${half}px)`,
    4: `rotateX(-90deg) translateZ(${half}px)`,
    5: `rotateY(-90deg) translateZ(${half}px)`,
    6: `rotateY(180deg) translateZ(${half}px)`,
  };

  return (
    <div
      className="flex items-center justify-center"
      style={{
        width: size,
        height: size,
        perspective: `${size * 7}px`,
        overflow: 'visible',
      }}
    >
      <div
        style={{
          width: size,
          height: size,
          position: 'relative',
          transformStyle: 'preserve-3d',
          WebkitTransformStyle: 'preserve-3d',
          transform: `rotateX(${rot.x}deg) rotateY(${rot.y}deg) rotateZ(${rot.z}deg)`,
          willChange: 'transform',
        }}
      >
        {[1, 2, 3, 4, 5, 6].map((num) => (
          <div
            key={num}
            style={{
              width: size,
              height: size,
              transform: faceTransforms[num],
              position: 'absolute',
              backfaceVisibility: 'hidden',
              WebkitBackfaceVisibility: 'hidden',
            }}
          >
            <DiceFace
              num={num}
              size={size}
              color={faceColor ?? FACE_COLORS[num]}
              borderColor={borderColor}
              pipColor={pipColor}
              themed={themed}
            />
          </div>
        ))}
      </div>
    </div>
  );
}
