import { useMemo } from 'react';
import { BackSide, CatmullRomCurve3, Vector3 } from 'three';
import { drawArt, type FitMode, type Art } from '../lib/art';
import { useCanvasTexture } from '../lib/useCanvasTexture';

type Props = { artA: Art | null; artB: Art | null; artWrap: Art | null; wrapAll: boolean; scale: number; inner: string; fit: FitMode };

// Pocillo blanco típico de sublimación (11 oz): 9,5 cm de alto × 8,2 cm de diámetro.
const R = 1;
const H = 2 * R * (9.5 / 8.2);
const TEX_W = 3072;
const TEX_H = Math.round(TEX_W / ((2 * Math.PI * R) / H));
const MARGIN = 0.05; // borde blanco arriba y abajo, como la zona que no se imprime

/**
 * Pocillo 11 oz. La pared es un cilindro cuya costura (u = 0) queda en el asa (+x):
 * u 0.5 → 1 es el frente (lado A) y u 0 → 0.5 la parte de atrás (lado B).
 */
export function Mug({ artA, artB, artWrap, wrapAll, scale, inner, fit }: Props) {
  const wall = useCanvasTexture(TEX_W, TEX_H, (ctx, w, h) => {
    ctx.fillStyle = '#FAFAFC';
    ctx.fillRect(0, 0, w, h);
    const y = h * MARGIN, ph = h * (1 - 2 * MARGIN);
    if (wrapAll) {
      drawArt(ctx, artWrap, 0, y, w, ph, scale, fit);
    } else {
      drawArt(ctx, artB, w * 0.04, y, w * 0.42, ph, scale, fit);
      drawArt(ctx, artA, w * 0.54, y, w * 0.42, ph, scale, fit);
    }
  }, [artA, artB, artWrap, wrapAll, scale, fit]);

  const handle = useMemo(() => new CatmullRomCurve3([
    [R - 0.08, H * 0.3], [R + 0.3, H * 0.315], [R + 0.6, H * 0.26], [R + 0.7, H * 0.08],
    [R + 0.7, -H * 0.1], [R + 0.6, -H * 0.27], [R + 0.3, -H * 0.33], [R - 0.08, -H * 0.32]
  ].map(([x, y]) => new Vector3(x, y, 0)), false, 'catmullrom', 0.5), []);

  return (
    <group position={[-0.3, 0, 0]}>
      {/* Pared exterior con el diseño */}
      <mesh castShadow>
        <cylinderGeometry args={[R, R, H, 128, 1, true, Math.PI / 2, Math.PI * 2]} />
        <meshPhysicalMaterial map={wall} roughness={0.28} clearcoat={0.7} clearcoatRoughness={0.15} toneMapped={false} />
      </mesh>
      {/* Pared interior */}
      <mesh>
        <cylinderGeometry args={[R * 0.93, R * 0.93, H, 96, 1, true]} />
        <meshPhysicalMaterial color={inner} side={BackSide} roughness={0.3} clearcoat={0.6} />
      </mesh>
      {/* Borde superior redondeado (grosor de la cerámica) */}
      <mesh position={[0, H / 2, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[R * 0.965, R * 0.036, 16, 128]} />
        <meshPhysicalMaterial color="#FAFAFC" roughness={0.25} clearcoat={0.7} />
      </mesh>
      {/* Fondo por dentro */}
      <mesh position={[0, -H / 2 + 0.16, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[R * 0.93, 96]} />
        <meshPhysicalMaterial color={inner} roughness={0.35} />
      </mesh>
      {/* Base */}
      <mesh position={[0, -H / 2, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <circleGeometry args={[R, 96]} />
        <meshStandardMaterial color="#E4E4EA" roughness={0.6} />
      </mesh>
      {/* Asa en «D», como la del pocillo de sublimación: alta, casi recta por fuera y algo plana */}
      <mesh scale={[1, 1, 0.72]} castShadow>
        <tubeGeometry args={[handle, 80, R * 0.13, 20, false]} />
        <meshPhysicalMaterial color={inner} roughness={0.28} clearcoat={0.7} />
      </mesh>
    </group>
  );
}
