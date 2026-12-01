import { drawArt, puzzlePath, type Art } from '../lib/art';
import { useCanvasTexture } from '../lib/useCanvasTexture';
import type { Orientation } from '../products';

type Props = { art: Art | null; scale: number; orientation: Orientation };

const T = 0.07;

export function Puzzle({ art, scale, orientation }: Props) {
  const vertical = orientation === 'vertical';
  const cols = vertical ? 3 : 4, rows = vertical ? 4 : 3;
  const w = vertical ? 1.8 : 2.4, h = vertical ? 2.4 : 1.8;
  const cell = 300;

  const tex = useCanvasTexture(cols * cell, rows * cell, (ctx, cw, ch) => {
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, cw, ch);
    drawArt(ctx, art, 0, 0, cw, ch, scale, 'cover');
    puzzlePath(ctx, cols, rows, cell);
    ctx.strokeStyle = 'rgba(10,10,13,0.55)';
    ctx.lineWidth = 6;
    ctx.stroke();
    ctx.save();
    ctx.translate(3, 3);
    puzzlePath(ctx, cols, rows, cell);
    ctx.strokeStyle = 'rgba(255,255,255,0.5)';
    ctx.lineWidth = 2.5;
    ctx.stroke();
    ctx.restore();
  }, [art, scale, orientation]);

  // Relieve de las fichas: mapa de alturas aparte (las ranuras quedan hundidas)
  const bump = useCanvasTexture(cols * 150, rows * 150, (ctx, cw, ch) => {
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, cw, ch);
    ctx.filter = 'blur(2px)';
    puzzlePath(ctx, cols, rows, 150);
    ctx.strokeStyle = '#000000';
    ctx.lineWidth = 5;
    ctx.stroke();
  }, [orientation]);

  return (
    <group rotation={[0, 0, -0.04]}>
      <mesh castShadow>
        <boxGeometry args={[w, h, T]} />
        <meshStandardMaterial attach="material-0" color="#D8D4C8" roughness={0.9} />
        <meshStandardMaterial attach="material-1" color="#D8D4C8" roughness={0.9} />
        <meshStandardMaterial attach="material-2" color="#D8D4C8" roughness={0.9} />
        <meshStandardMaterial attach="material-3" color="#D8D4C8" roughness={0.9} />
        <meshStandardMaterial attach="material-4" map={tex} bumpMap={bump} bumpScale={3} roughness={0.55} />
        <meshStandardMaterial attach="material-5" color="#BDB6A4" roughness={1} />
      </mesh>
    </group>
  );
}
