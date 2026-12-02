import { useEffect, useMemo } from 'react';
import { useGLTF } from '@react-three/drei';
import { RepeatWrapping, type BufferGeometry, type Mesh } from 'three';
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

  const handle = useMemo(() => squareHandle(nodes.Handle.geometry), [nodes.Handle.geometry]);
  const body = useMemo(() => plainRim(nodes.Body.geometry), [nodes.Body.geometry]);
  useEffect(() => () => body.dispose(), [body]);
  useEffect(() => () => handle.dispose(), [handle]);

  useEffect(() => {
    if (!wall) return;
    wall.wrapS = RepeatWrapping;
    wall.offset.x = -0.75;
    wall.needsUpdate = true;
  }, [wall]);

  return (
    <group position={[-0.3, -HEIGHT / 2, 0]} scale={SCALE}>
      <mesh geometry={body} castShadow receiveShadow>
        <meshPhysicalMaterial map={wall} roughness={0.28} clearcoat={0.7} clearcoatRoughness={0.15} toneMapped={false} />
      </mesh>
      <mesh geometry={nodes.Inside.geometry} receiveShadow>
        <meshPhysicalMaterial color={inner} roughness={0.3} clearcoat={0.6} />
      </mesh>
      <mesh geometry={handle} castShadow receiveShadow>
        <meshPhysicalMaterial color={inner} roughness={0.28} clearcoat={0.7} />
      </mesh>
    </group>
  );
}

// Asa del modelo: un aro de centro (0,051; 0,0494) m, radio ≈ 0,0247 m y tubo de ≈ 0,005 m.
const HC = { x: 0.051, y: 0.0494, r: 0.0247 };
const SQUARE = 0.45; // qué tanto se acerca el aro a un rectángulo redondeado (0 = redondo, 1 = del todo)

/**
 * Vuelve el asa un poco más rectangular: cada punto se mueve junto con su punto del aro central,
 * así el grosor del tubo no cambia. Cerca de la pared no se toca, para no dañar la unión.
 */
function squareHandle(src: BufferGeometry) {
  const g = src.clone();
  const pos = g.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), y = pos.getY(i);
    const phi = Math.atan2(y - HC.y, x - HC.x);
    const a = Math.abs(phi) * (180 / Math.PI);
    const t = Math.min(1, Math.max(0, (112 - a) / 30)); // 0 en la unión con la pared, 1 ya en el asa
    const w = t * t * (3 - 2 * t);
    // Rectángulo de esquinas redondeadas (superelipse de grado 4): cambia suave, sin picos
    const sq = Math.pow(Math.pow(Math.abs(Math.cos(phi)), 4) + Math.pow(Math.abs(Math.sin(phi)), 4), -1 / 4);
    const f = 1 + SQUARE * w * (sq - 1);
    const d = HC.r * (f - 1);
    pos.setXY(i, x + Math.cos(phi) * d, y + Math.sin(phi) * d);
  }
  pos.needsUpdate = true;
  g.computeBoundingSphere();
  return g;
}

/**
 * En el modelo, el borde de arriba y el fondo usan toda la altura de la textura, así que la imagen
 * se asomaba en el borde. Esos vértices pasan a la franja blanca de la textura que les queda al lado
 * (arriba la de arriba, abajo la de abajo), así entre la pared y el borde no se cuela la imagen.
 */
function plainRim(src: BufferGeometry) {
  const g = src.clone();
  const pos = g.attributes.position, uv = g.attributes.uv;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
    const r = Math.hypot(x, z);
    // arriba: franja blanca de arriba (cerca de la v de la pared, para que no se interpole la imagen);
    // abajo y el fondo: franja blanca de abajo
    if (y > 0.0937 || (r < 0.0406 && y > 0.05)) uv.setY(i, 0.985);
    else if (y < 0.006 || r < 0.0406) uv.setY(i, 0.015);
  }
  uv.needsUpdate = true;
  return g;
}

useGLTF.preload(MODEL_URL);
