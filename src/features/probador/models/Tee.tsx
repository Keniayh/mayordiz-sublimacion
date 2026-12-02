import { useEffect, useMemo } from 'react';
import { Decal, useGLTF } from '@react-three/drei';
import type { Mesh, MeshStandardMaterial } from 'three';
import { drawArt, type Art } from '../lib/art';
import { useCanvasTexture } from '../lib/useCanvasTexture';
import { BODY_LENGTH, heightOf, type Placement, type Placements } from '../placement/teePlacement';

type Props = { front: Art | null; back: Art | null; placements: Placements };

/**
 * Camiseta con modelo 3D real (shirt_baked.glb, MIT; diseño de Anderson Mancini y Paul Henschel,
 * tomado de github.com/Starklord17/threejs-t-shirt). Trae sus propios mapas:
 * normal (tejido y pliegues) y oclusión ambiental (sombras de los pliegues).
 * El diseño va encima como «decal», que se proyecta siguiendo la forma de la tela,
 * en el lugar y del tamaño que la persona eligió en la plantilla (en cm).
 */
// En la vista previa de Claude no se sirven .glb: ahí se usa la misma malla en formato glTF (JSON).
const MODEL_URL = `${import.meta.env.BASE_URL}${import.meta.env.VITE_SHIRT_MODEL || "models/shirt_baked.glb"}`;

// Medidas del modelo (unidades del archivo): torso ≈ 0,29 de ancho (50 cm),
// cuello del frente en y = 0,216, cuello de la espalda en y = 0,255, ruedo en y = −0,352.
const S = 0.0059;                                   // unidades por cm (ancho)
const SV = (0.216 + 0.352) / BODY_LENGTH;           // unidades por cm (largo)
const NECK = { frente: 0.216, espalda: 0.255 };

function decalOf(p: Placement, face: 'frente' | 'espalda') {
  const h = heightOf(p);
  const y = NECK[face] - (p.top + h / 2) * SV;
  return {
    position: [p.cx * S, y, face === 'frente' ? 0.12 : -0.12] as [number, number, number],
    // El giro elegido en la plantilla (en la espalda se ve desde atrás, por eso el signo cambia)
    rotation: [0, face === 'frente' ? 0 : Math.PI, (face === 'frente' ? -1 : 1) * ((p.rot ?? 0) * Math.PI) / 180] as [number, number, number],
    scale: [p.w * S, h * S, 0.14] as [number, number, number]
  };
}

function usePrint(art: Art | null, p: Placement) {
  const W = 1600, H = Math.max(80, Math.min(2400, Math.round(1600 / p.aspect)));
  return useCanvasTexture(W, H, (ctx, cw, ch) => drawArt(ctx, art, 0, 0, cw, ch, 1, 'contain'), [art, p.aspect]);
}

export function Tee({ front, back, placements }: Props) {
  const { nodes, materials } = useGLTF(MODEL_URL) as unknown as {
    nodes: { T_Shirt_male: Mesh };
    materials: { lambert1: MeshStandardMaterial };
  };

  // Copia del material para no alterar el que guarda la caché del cargador
  const fabric = useMemo(() => {
    const m = materials.lambert1.clone();
    m.color.set('#F4F4F7');
    m.roughness = 0.9;
    m.aoMapIntensity = 0.45; // sombras de pliegues más suaves (sobre todo en la espalda)
    m.normalScale.multiplyScalar(0.3); // tela más lisa: se nota menos la rugosidad del tejido
    return m;
  }, [materials]);
  useEffect(() => () => fabric.dispose(), [fabric]);

  const frontTex = usePrint(front, placements.frente);
  const backTex = usePrint(back, placements.espalda);
  const f = decalOf(placements.frente, 'frente');
  const b = decalOf(placements.espalda, 'espalda');

  return (
    <group scale={4.6} position={[0, 0.25, 0]}>
      <mesh geometry={nodes.T_Shirt_male.geometry} material={fabric} castShadow receiveShadow dispose={null}>
        <Decal key={`f-${f.scale.join()}-${f.position.join()}-${f.rotation[2]}`} position={f.position} rotation={f.rotation} scale={f.scale}>
          <meshStandardMaterial map={frontTex} transparent roughness={0.95} polygonOffset polygonOffsetFactor={-4} depthTest depthWrite={false} toneMapped={false} />
        </Decal>
        <Decal key={`b-${b.scale.join()}-${b.position.join()}-${b.rotation[2]}`} position={b.position} rotation={b.rotation} scale={b.scale}>
          <meshStandardMaterial map={backTex} transparent roughness={0.95} polygonOffset polygonOffsetFactor={-4} depthTest depthWrite={false} toneMapped={false} />
        </Decal>
      </mesh>
    </group>
  );
}

useGLTF.preload(MODEL_URL);
