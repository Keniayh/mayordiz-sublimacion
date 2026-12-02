import { RoundedBox } from '@react-three/drei';
import { drawArt, type FitMode, puzzlePath, type Art } from '../lib/art';
import { useCanvasTexture } from '../lib/useCanvasTexture';
import type { Orientation } from '../products';

type Props = { art: Art | null; scale: number; orientation: Orientation; fit: FitMode };

/**
 * Rompecabezas de sublimación tamaño carta/A4: 120 fichas (12 × 10), tablero de cartón
 * con esquinas redondeadas, como los que vende Mayordiz.
 */
const T = 0.06;
const LONG = 2.5, SHORT = 1.77;          // proporción A4
const COLS_LONG = 12, ROWS_SHORT = 10;

export function Puzzle({ art, scale, orientation, fit }: Props) {
  const vertical = orientation === 'vertical';
  const cols = vertical ? ROWS_SHORT : COLS_LONG, rows = vertical ? COLS_LONG : ROWS_SHORT;
  const w = vertical ? SHORT : LONG, h = vertical ? LONG : SHORT;
  const px = 1000;                          // píxeles por unidad de la textura
  const cw = Math.round(w * px), ch = Math.round(h * px);

  const tex = useCanvasTexture(cw, ch, (ctx, W, H) => {
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, W, H);
    drawArt(ctx, art, 0, 0, W, H, scale, fit);
    puzzlePath(ctx, cols, rows, W / cols, H / rows);
    ctx.strokeStyle = 'rgba(40,38,50,0.16)'; // líneas suaves, como el corte real
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.save();
    ctx.translate(2, 2);
    puzzlePath(ctx, cols, rows, W / cols, H / rows);
    ctx.strokeStyle = 'rgba(255,255,255,0.45)';
    ctx.lineWidth = 1.2;
    ctx.stroke();
    ctx.restore();
  }, [art, scale, orientation, fit]);

  // Relieve de las fichas: mapa de alturas aparte (las ranuras quedan hundidas)
  const bump = useCanvasTexture(Math.round(cw / 2), Math.round(ch / 2), (ctx, W, H) => {
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, W, H);
    ctx.filter = 'blur(1.5px)';
    puzzlePath(ctx, cols, rows, W / cols, H / rows);
    ctx.strokeStyle = '#000000';
    ctx.lineWidth = 3;
    ctx.stroke();
  }, [orientation]);

  return (
    <group rotation={[0, 0, -0.04]}>
      <RoundedBox args={[w, h, T]} radius={0.025} smoothness={4} castShadow>
        <meshStandardMaterial color="#E4E1D8" roughness={0.9} />
      </RoundedBox>
      <mesh position={[0, 0, T / 2 + 0.002]}>
        <planeGeometry args={[w - 0.01, h - 0.01]} />
        <meshStandardMaterial map={tex} bumpMap={bump} bumpScale={0.8} roughness={0.5} toneMapped={false} />
      </mesh>
    </group>
  );
}
