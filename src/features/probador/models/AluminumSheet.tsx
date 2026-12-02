import { RoundedBox } from '@react-three/drei';
import { drawArt, type FitMode, roundRectPath, type Art } from '../lib/art';
import { useCanvasTexture } from '../lib/useCanvasTexture';
import type { Orientation } from '../products';

type Props = { art: Art | null; scale: number; orientation: Orientation; fit: FitMode };

const T = 0.04;

export function AluminumSheet({ art, scale, orientation, fit }: Props) {
  const vertical = orientation === 'vertical';
  const w = vertical ? 1.8 : 2.7, h = vertical ? 2.7 : 1.8;
  const px = 600;

  const tex = useCanvasTexture(w * px, h * px, (ctx, cw, ch) => {
    roundRectPath(ctx, 0, 0, cw, ch, 0.08 * px);
    ctx.save();
    ctx.clip();
    // Fondo de aluminio cepillado gris (se ve donde la imagen no cubre)
    const g = ctx.createLinearGradient(0, 0, cw, ch);
    g.addColorStop(0, '#D3D6DB');
    g.addColorStop(0.5, '#BFC3C9');
    g.addColorStop(1, '#CDD0D5');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, cw, ch);
    ctx.globalAlpha = 0.06;
    for (let y = 0; y < ch; y += 2) { ctx.fillStyle = y % 4 ? '#FFFFFF' : '#8A8F97'; ctx.fillRect(0, y, cw, 1); }
    ctx.globalAlpha = 1;
    drawArt(ctx, art, 0, 0, cw, ch, scale, fit);
    ctx.restore();
  }, [art, scale, orientation, fit]);

  const screw = (x: number, y: number) => (
    <mesh key={`${x}${y}`} position={[x, y, T / 2 + 0.012]} rotation={[Math.PI / 2, 0, 0]}>
      <cylinderGeometry args={[0.045, 0.045, 0.02, 24]} />
      <meshStandardMaterial color="#E2E5EA" metalness={0.7} roughness={0.3} />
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
        <meshPhysicalMaterial map={tex} transparent metalness={0.2} roughness={0.2} clearcoat={1} clearcoatRoughness={0.05} toneMapped={false} />
      </mesh>
      {screw(-sx, sy)}{screw(sx, sy)}{screw(-sx, -sy)}{screw(sx, -sy)}
    </group>
  );
}
