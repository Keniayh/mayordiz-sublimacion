import { DoubleSide, BackSide } from 'three';
import { drawArt, type Art } from '../lib/art';
import { useCanvasTexture } from '../lib/useCanvasTexture';

type Props = { artA: Art | null; artB: Art | null; artWrap: Art | null; wrapAll: boolean; scale: number; inner: string };

const R = 1;
const H = 2.2;
const TEX_W = 2400;
const TEX_H = Math.round(TEX_W / ((2 * Math.PI * R) / H));
const MARGIN = 0.05; // borde blanco arriba y abajo, como la zona que no se imprime

/**
 * Pocillo 11 oz. La pared es un cilindro cuya costura (u = 0) queda en el asa (+x):
 * u 0.5 → 1 es el frente (lado A) y u 0 → 0.5 la parte de atrás (lado B).
 */
export function Mug({ artA, artB, artWrap, wrapAll, scale, inner }: Props) {
  const wall = useCanvasTexture(TEX_W, TEX_H, (ctx, w, h) => {
    ctx.fillStyle = '#FAFAFC';
    ctx.fillRect(0, 0, w, h);
    const y = h * MARGIN, ph = h * (1 - 2 * MARGIN);
    if (wrapAll) {
      drawArt(ctx, artWrap, 0, y, w, ph, scale, 'cover');
    } else {
      drawArt(ctx, artB, w * 0.04, y, w * 0.42, ph, scale, 'cover');
      drawArt(ctx, artA, w * 0.54, y, w * 0.42, ph, scale, 'cover');
    }
  }, [artA, artB, artWrap, wrapAll, scale]);

  return (
    <group position={[-0.2, 0, 0]}>
      {/* Pared exterior con el diseño */}
      <mesh castShadow>
        <cylinderGeometry args={[R, R, H, 128, 1, true, Math.PI / 2, Math.PI * 2]} />
        <meshPhysicalMaterial map={wall} roughness={0.28} clearcoat={0.7} clearcoatRoughness={0.15} />
      </mesh>
      {/* Pared interior */}
      <mesh>
        <cylinderGeometry args={[R * 0.93, R * 0.93, H * 0.995, 96, 1, true]} />
        <meshPhysicalMaterial color={inner} side={BackSide} roughness={0.3} clearcoat={0.6} />
      </mesh>
      {/* Borde superior */}
      <mesh position={[0, H / 2, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[R * 0.93, R, 96]} />
        <meshPhysicalMaterial color="#FAFAFC" roughness={0.25} clearcoat={0.7} side={DoubleSide} />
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
      {/* Asa: media dona pegada a la pared en +x */}
      <mesh position={[R - 0.04, 0.05, 0]} rotation={[0, 0, -Math.PI / 2]} castShadow>
        <torusGeometry args={[0.5, 0.11, 24, 64, Math.PI]} />
        <meshPhysicalMaterial color={inner} roughness={0.28} clearcoat={0.7} />
      </mesh>
    </group>
  );
}
