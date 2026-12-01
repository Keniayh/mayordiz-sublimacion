import { useEffect, useMemo } from 'react';
import { Decal, useGLTF } from '@react-three/drei';
import type { Mesh, MeshStandardMaterial } from 'three';
import { drawArt, type Art } from '../lib/art';
import { useCanvasTexture } from '../lib/useCanvasTexture';

type Props = { front: Art | null; back: Art | null; scale: number };

/**
 * Camiseta con modelo 3D real (shirt_baked.glb, MIT; diseño de Anderson Mancini y Paul Henschel,
 * tomado de github.com/Starklord17/threejs-t-shirt). Trae sus propios mapas:
 * normal (tejido y pliegues) y oclusión ambiental (sombras de los pliegues).
 * El diseño va encima como «decal», que se proyecta siguiendo la forma de la tela.
 */
// En la vista previa de Claude no se sirven .glb: ahí se usa la misma malla en formato glTF (JSON).
const MODEL_URL = `${import.meta.env.BASE_URL}${import.meta.env.VITE_SHIRT_MODEL || "models/shirt_baked.glb"}`;

// Zonas de impresión en unidades del modelo (la camiseta mide ≈ 0,55 de ancho)
const FRONT = { pos: [0, 0.03, 0.12] as const, w: 0.2, h: 0.25 };
const BACK = { pos: [0, 0.05, -0.12] as const, w: 0.22, h: 0.29 };

function usePrint(art: Art | null, scale: number, w: number, h: number) {
  return useCanvasTexture(800, Math.round(800 * h / w), (ctx, cw, ch) => drawArt(ctx, art, 0, 0, cw, ch, scale, 'contain'), [art, scale]);
}

export function Tee({ front, back, scale }: Props) {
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
    return m;
  }, [materials]);
  useEffect(() => () => fabric.dispose(), [fabric]);

  const frontTex = usePrint(front, scale, FRONT.w, FRONT.h);
  const backTex = usePrint(back, scale, BACK.w, BACK.h);

  return (
    <group scale={4.6} position={[0, 0.25, 0]}>
      <mesh geometry={nodes.T_Shirt_male.geometry} material={fabric} castShadow receiveShadow dispose={null}>
        <Decal position={FRONT.pos} rotation={[0, 0, 0]} scale={[FRONT.w, FRONT.h, 0.12]}>
          <meshStandardMaterial map={frontTex} transparent roughness={0.95} polygonOffset polygonOffsetFactor={-4} depthTest depthWrite={false} />
        </Decal>
        <Decal position={BACK.pos} rotation={[0, Math.PI, 0]} scale={[BACK.w, BACK.h, 0.12]}>
          <meshStandardMaterial map={backTex} transparent roughness={0.95} polygonOffset polygonOffsetFactor={-4} depthTest depthWrite={false} />
        </Decal>
      </mesh>
    </group>
  );
}

useGLTF.preload(MODEL_URL);
