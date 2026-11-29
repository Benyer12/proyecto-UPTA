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

// Ángulo isométrico 3D donde se aprecian 3 caras del cubo con la cara ganadora al frente
const FACE_ROTATIONS: Record<number, { rotateX: number; rotateY: number }> = {
  1: { rotateX: -22, rotateY: 26 },
  2: { rotateX: -22, rotateY: -64 },
  3: { rotateX: -112, rotateY: 26 },
  4: { rotateX: 68, rotateY: 26 },
  5: { rotateX: -22, rotateY: 116 },
  6: { rotateX: 22, rotateY: 206 },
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
  const pipSize = num === 1 ? size * 0.21 : size * 0.16;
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
          : `inset 0 2px 4px rgba(255, 255, 255, 0.38), inset 0 -4px 10px rgba(3, 6, 20, 0.85)`,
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
  const [pose, setPose] = useState<{
    x: number;
    y: number;
    z: number;
    jumpY: number;
    shadowScale: number;
  }>(() => ({
    x: initialFace.rotateX,
    y: initialFace.rotateY,
    z: 0,
    jumpY: 0,
    shadowScale: 1,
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
      currentRotRef.current = { x: target.rotateX, y: target.rotateY, z: 0 };
      setPose({
        x: target.rotateX,
        y: target.rotateY,
        z: 0,
        jumpY: 0,
        shadowScale: 1,
      });
    }
  }, [result, rolling]);

  // Animación 3D física con salto parabólico + rebote + sombra reactiva (requestAnimationFrame a 60fps)
  useEffect(() => {
    if (!rolling || isRollingRef.current) return;

    isRollingRef.current = true;
    const targetFace = FACE_ROTATIONS[result] || FACE_ROTATIONS[1];
    const start = { ...currentRotRef.current };

    const startXMod = ((start.x % 360) + 360) % 360;
    const startYMod = ((start.y % 360) + 360) % 360;
    const endX = start.x + (targetFace.rotateX - startXMod) + 1080;
    const endY = start.y + (targetFace.rotateY - startYMod) + 720;
    const endZ = start.z + 360;

    const durationMs = 1080;
    const startTime = performance.now();

    const tick = (now: number) => {
      const elapsed = now - startTime;
      const t = Math.min(1, elapsed / durationMs);

      // Ease-out cúbico para el giro 3D
      const ease = 1 - Math.pow(1 - t, 3);

      // Salto principal (0..0.78) + micro-rebote al aterrizar (0.78..1.0)
      let jumpRatio = 0;
      if (t < 0.78) {
        jumpRatio = Math.sin((t / 0.78) * Math.PI);
      } else {
        const bt = (t - 0.78) / 0.22;
        jumpRatio = Math.sin(bt * Math.PI) * 0.24;
      }

      const jumpY = -jumpRatio * size * 0.44;
      const shadowScale = 1 - jumpRatio * 0.38;

      const nextRot = {
        x: start.x + (endX - start.x) * ease,
        y: start.y + (endY - start.y) * ease,
        z: start.z + (endZ - start.z) * ease,
      };

      currentRotRef.current = nextRot;
      setPose({
        ...nextRot,
        jumpY,
        shadowScale,
      });

      if (t < 1) {
        rafRef.current = requestAnimationFrame(tick);
      } else {
        const finalClean = { x: targetFace.rotateX, y: targetFace.rotateY, z: 0 };
        currentRotRef.current = finalClean;
        setPose({
          ...finalClean,
          jumpY: 0,
          shadowScale: 1,
        });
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
  }, [rolling, result, size]);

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
      className="relative flex items-center justify-center"
      style={{
        width: size,
        height: size,
        perspective: `${size * 6.5}px`,
        overflow: 'visible',
      }}
    >
      {/* Sombra 3D reactiva en la base */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute rounded-full"
        style={{
          width: size * 0.82,
          height: size * 0.22,
          bottom: -size * 0.16,
          left: '50%',
          transform: `translateX(-50%) scale(${pose.shadowScale})`,
          background: 'radial-gradient(ellipse at center, rgba(2, 6, 23, 0.58) 0%, transparent 72%)',
          opacity: 0.45 + pose.shadowScale * 0.45,
          filter: 'blur(3px)',
        }}
      />

      {/* Cubo 3D con salto y giro en X, Y, Z */}
      <div
        style={{
          width: size,
          height: size,
          position: 'relative',
          transformStyle: 'preserve-3d',
          WebkitTransformStyle: 'preserve-3d',
          transform: `translateY(${pose.jumpY}px) rotateX(${pose.x}deg) rotateY(${pose.y}deg) rotateZ(${pose.z}deg)`,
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
