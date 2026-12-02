import { useEffect, useMemo, useState } from 'react';
import { Color } from 'three';
import type { Art } from '../lib/art';
import { buildPlush } from '../lib/plush';

type Props = { front: Art | null; back: Art | null };

const FLOOR = -1.35;
const SAMPLE = { front: 'img/muneco-frente.png', back: 'img/muneco-espalda.png' };

function useSample(path: string): Art | null {
  const [art, setArt] = useState<Art | null>(null);
  useEffect(() => {
    let live = true;
    const img = new Image();
    img.onload = () => { if (live) setArt({ src: img, w: img.naturalWidth, h: img.naturalHeight, mine: false }); };
    img.src = `${import.meta.env.BASE_URL}${path}`;
    return () => { live = false; };
  }, [path]);
  return art;
}

const FABRIC = { roughness: 0.95, metalness: 0, sheen: 0.25, sheenRoughness: 0.9, sheenColor: new Color('#FFFFFF') };

/**
 * Muñeco de tela de 10 o 15 cm: silueta de la imagen con borde blanco cosido, inflada con relleno.
 * Si la persona aún no sube nada se ve el muñeco de muestra. Si solo sube el frente, la espalda
 * muestra la misma imagen al revés (como se vería la figura desde atrás).
 */
export function Plush({ front, back }: Props) {
  const sampleF = useSample(SAMPLE.front);
  const sampleB = useSample(SAMPLE.back);
  const useOwn = Boolean(front?.mine);
  const f = useOwn ? front : sampleF;
  const b = useOwn ? (back && back.mine && back !== front ? back : null) : sampleB;

  const plush = useMemo(() => (f ? buildPlush(f, b) : null), [f, b]);
  useEffect(() => () => { plush?.geometry.dispose(); plush?.front.dispose(); plush?.back.dispose(); }, [plush]);
  if (!plush) return null;

  // se apoya en el piso: se usa el borde real de la silueta (la cuadrícula trae margen)
  plush.geometry.computeBoundingBox();
  const bb = plush.geometry.boundingBox!;
  const tall = bb.max.y - bb.min.y;
  const s = Math.min(2.9 / tall, 2.6);
  return (
    <group position={[0, FLOOR - bb.min.y * s + 0.005, 0]} scale={s}>
      <mesh geometry={plush.geometry} castShadow receiveShadow>
        <meshPhysicalMaterial attach="material-0" map={plush.front} {...FABRIC} toneMapped={false} />
        <meshPhysicalMaterial attach="material-1" map={plush.back} {...FABRIC} toneMapped={false} />
      </mesh>
    </group>
  );
}
