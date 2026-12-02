import { useEffect } from 'react';
import { useGLTF } from '@react-three/drei';
import { RepeatWrapping, type Mesh } from 'three';
import { drawArt, type FitMode, type Art } from '../lib/art';
import { useCanvasTexture } from '../lib/useCanvasTexture';

type Props = { artA: Art | null; artB: Art | null; artWrap: Art | null; wrapAll: boolean; scale: number; inner: string; fit: FitMode };

// Modelo real de pocillo (CC0, themarkstudio/free-3d-mockup-templates): 8,2 cm de diámetro × 9,5 cm
// de alto, en metros, con las piezas Body, Inside y Handle. En la vista previa de Claude se usa glTF (JSON).
const MODEL_URL = `${import.meta.env.BASE_URL}${import.meta.env.VITE_MUG_MODEL || 'models/mug.glb'}`;

const SCALE = 1 / 0.041;          // radio del modelo (0,041 m) → 1 unidad, como antes
const HEIGHT = 0.095 * SCALE;
const TEX_W = 3072;
const TEX_H = Math.round(TEX_W / ((2 * Math.PI * 0.041) / 0.0975)); // la v del modelo cubre ≈ 9,75 cm
const MARGIN = 0.06; // borde blanco arriba y abajo, como la zona que no se imprime

/**
 * Pocillo 11 oz. En la textura u = 0 queda en el asa (+x): u 0.5 → 1 es el frente (lado A)
 * y u 0 → 0.5 la parte de atrás (lado B). El modelo trae la costura de su UV en −z, así que
 * se corre la textura 0,75 para que la costura del diseño quede escondida detrás del asa.
 */
export function Mug({ artA, artB, artWrap, wrapAll, scale, inner, fit }: Props) {
  const { nodes } = useGLTF(MODEL_URL) as unknown as { nodes: { Body: Mesh; Inside: Mesh; Handle: Mesh } };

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

  useEffect(() => {
    if (!wall) return;
    wall.wrapS = RepeatWrapping;
    wall.offset.x = -0.75;
    wall.needsUpdate = true;
  }, [wall]);

  return (
    <group position={[-0.3, -HEIGHT / 2, 0]} scale={SCALE}>
      <mesh geometry={nodes.Body.geometry} castShadow receiveShadow>
        <meshPhysicalMaterial map={wall} roughness={0.28} clearcoat={0.7} clearcoatRoughness={0.15} toneMapped={false} />
      </mesh>
      <mesh geometry={nodes.Inside.geometry} receiveShadow>
        <meshPhysicalMaterial color={inner} roughness={0.3} clearcoat={0.6} />
      </mesh>
      <mesh geometry={nodes.Handle.geometry} castShadow receiveShadow>
        <meshPhysicalMaterial color={inner} roughness={0.28} clearcoat={0.7} />
      </mesh>
    </group>
  );
}

useGLTF.preload(MODEL_URL);
