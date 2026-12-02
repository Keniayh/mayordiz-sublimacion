import type { Art, FitMode } from './lib/art';
import type { Placements } from './placement/teePlacement';
import type { MugMode, Orientation, ProbadorId } from './products';
import TryOnScene from './scene/TryOnScene';
import { Mug } from './models/Mug';
import { Tee } from './models/Tee';
import { Puzzle } from './models/Puzzle';
import { AluminumSheet } from './models/AluminumSheet';
import { LedClock } from './models/LedClock';
import { WallClock } from './models/WallClock';
import { Plush } from './models/Plush';

export type PreviewProps = {
  product: ProbadorId;
  art: (slot: string) => Art | null;
  scale: number;
  fit: FitMode;
  placements: Placements;
  rotation: number;
  dragging: boolean;
  mugMode: MugMode;
  mugInner: string;
  orientation: Orientation;
  zoom: number;
  same: boolean;
};

/** Se carga aparte (lazy) para que la página abra rápido; Three.js llega solo cuando se ve el probador. */
export default function TryOnPreview({ product, art, scale, fit, placements, rotation, dragging, mugMode, mugInner, orientation, zoom, same }: PreviewProps) {
  return (
    <TryOnScene rotation={rotation} dragging={dragging} zoom={zoom}>
      {product === 'pocillo' && (
        <group position={[0, -0.44, 0]} scale={0.78}>
          <Mug artA={art('ladoA')} artB={art('ladoB')} artWrap={art('completa')} wrapAll={mugMode === 'completa'} scale={scale} inner={mugInner} fit={fit} />
        </group>
      )}
      {product === 'camiseta' && <Tee front={art('frente')} back={art('espalda')} placements={placements} />}
      {product === 'rompecabezas' && <Puzzle art={art('unica')} scale={scale} orientation={orientation} fit={fit} />}
      {product === 'aluminio' && <AluminumSheet art={art('unica')} scale={scale} orientation={orientation} fit={fit} />}
      {product === 'led' && <LedClock top={art('arriba')} left={art('izquierda')} right={art('derecha')} scale={scale} fit={fit} />}
      {product === 'muneco' && <Plush front={art('frente')} back={art('espalda')} same={same} />}
      {product === 'pared' && <group scale={0.88}><WallClock art={art('unica')} scale={scale} fit={fit} /></group>}
    </TryOnScene>
  );
}
