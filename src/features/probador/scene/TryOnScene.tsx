import { useRef, type ReactNode } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { ContactShadows, Environment, Lightformer } from '@react-three/drei';
import { MathUtils, type Group } from 'three';

type Props = {
  /** Ángulo objetivo en grados. El modelo gira suave hasta ese ángulo. */
  rotation: number;
  /** Mientras se arrastra, sigue el dedo sin retraso. */
  dragging: boolean;
  floorY?: number;
  /** Acercamiento (1 = normal). Se cambia con Ctrl + rueda del mouse. */
  zoom?: number;
  children: ReactNode;
};

function CameraZoom({ zoom }: { zoom: number }) {
  const camera = useThree((s) => s.camera);
  useFrame((_, dt) => {
    const k = 1 - Math.exp(-dt * 10);
    const next = camera.zoom + (zoom - camera.zoom) * k;
    if (Math.abs(next - camera.zoom) > 1e-4) { camera.zoom = next; camera.updateProjectionMatrix(); }
  });
  return null;
}

function Turntable({ rotation, dragging, children }: { rotation: number; dragging: boolean; children: ReactNode }) {
  const ref = useRef<Group>(null);
  useFrame((_, dt) => {
    if (!ref.current) return;
    const target = MathUtils.degToRad(rotation);
    const k = dragging ? 1 : 1 - Math.exp(-dt * 7);
    ref.current.rotation.y += (target - ref.current.rotation.y) * k;
  });
  return <group ref={ref}>{children}</group>;
}

/**
 * Estudio 3D: luces suaves, reflejos hechos con «Lightformers» (no descarga nada de internet)
 * y una sombra de contacto en el piso.
 */
export default function TryOnScene({ rotation, dragging, floorY = -1.35, zoom = 1, children }: Props) {
  return (
    <Canvas
      shadows
      dpr={[1, 2]}
      camera={{ position: [0, 1, 7.4], fov: 34 }}
      gl={{ antialias: true, alpha: true, preserveDrawingBuffer: true }}
      onCreated={({ camera }) => camera.lookAt(0, -0.05, 0)}
      style={{ background: 'transparent' }}
    >
      <ambientLight intensity={0.35} />
      <directionalLight position={[3, 5, 4]} intensity={1.6} castShadow shadow-mapSize={[1024, 1024]} shadow-bias={-0.0004} shadow-normalBias={0.03} />
      <directionalLight position={[-4, 2, -3]} intensity={1.1} />
      <directionalLight position={[2, 3, -5]} intensity={0.6} />
      <Environment resolution={256}>
        <Lightformer form="rect" intensity={2.2} position={[0, 4, 3]} scale={[8, 2, 1]} />
        <Lightformer form="rect" intensity={1.2} position={[-5, 1, 1]} rotation-y={Math.PI / 2} scale={[6, 3, 1]} />
        <Lightformer form="rect" intensity={1.2} position={[5, 1, 1]} rotation-y={-Math.PI / 2} scale={[6, 3, 1]} />
        <Lightformer form="ring" color="#00A8E8" intensity={0.6} position={[-3, 2, -4]} scale={2} />
        <Lightformer form="ring" color="#D1006F" intensity={0.6} position={[3, 2, -4]} scale={2} />
      </Environment>
      <CameraZoom zoom={zoom} />
      <Turntable rotation={rotation} dragging={dragging}>{children}</Turntable>
      <ContactShadows position={[0, floorY, 0]} opacity={0.55} scale={8} blur={2.4} far={3} />
    </Canvas>
  );
}
