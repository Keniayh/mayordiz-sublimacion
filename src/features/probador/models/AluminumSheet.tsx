import { RoundedBox } from '@react-three/drei';
import { drawArt, roundRectPath, type Art } from '../lib/art';
import { useCanvasTexture } from '../lib/useCanvasTexture';
import type { Orientation } from '../products';

type Props = { art: Art | null; scale: number; orientation: Orientation };

const T = 0.04;

export function AluminumSheet({ art, scale, orientation }: Props) {
  const vertical = orientation === 'vertical';
  const w = vertical ? 1.8 : 2.7, h = vertical ? 2.7 : 1.8;
  const px = 300;

  const tex = useCanvasTexture(w * px, h * px, (ctx, cw, ch) => {
    roundRectPath(ctx, 0, 0, cw, ch, 0.08 * px);
    ctx.save();
    ctx.clip();
    ctx.fillStyle = '#1F1C2B';
    ctx.fillRect(0, 0, cw, ch);
    drawArt(ctx, art, 0, 0, cw, ch, scale, 'cover');
    ctx.restore();
  }, [art, scale, orientation]);

  const screw = (x: number, y: number) => (
    <mesh key={`${x}${y}`} position={[x, y, T / 2 + 0.012]} rotation={[Math.PI / 2, 0, 0]}>
      <cylinderGeometry args={[0.045, 0.045, 0.02, 24]} />
      <meshStandardMaterial color="#C9CDD4" metalness={1} roughness={0.25} />
    </mesh>
  );
  const sx = w / 2 - 0.13, sy = h / 2 - 0.13;

  return (
    <group>
      <RoundedBox args={[w, h, T]} radius={0.02} smoothness={4} castShadow>
        <meshStandardMaterial color="#C9CDD4" metalness={1} roughness={0.3} />
      </RoundedBox>
      <mesh position={[0, 0, T / 2 + 0.002]}>
        <planeGeometry args={[w, h]} />
        <meshPhysicalMaterial map={tex} transparent metalness={0.35} roughness={0.18} clearcoat={1} clearcoatRoughness={0.05} />
      </mesh>
      {screw(-sx, sy)}{screw(sx, sy)}{screw(-sx, -sy)}{screw(sx, -sy)}
    </group>
  );
}
