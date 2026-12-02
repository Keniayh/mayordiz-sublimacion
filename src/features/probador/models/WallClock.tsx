import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import type { Group } from 'three';
import { drawArt, type FitMode, type Art } from '../lib/art';
import { useCanvasTexture } from '../lib/useCanvasTexture';

type Props = { art: Art | null; scale: number; fit: FitMode };

const R = 1.45;
const T = 0.08;

function Hand({ length, width, color, z, refObj }: { length: number; width: number; color: string; z: number; refObj: React.RefObject<Group | null> }) {
  return (
    <group ref={refObj} position={[0, 0, z]}>
      <mesh position={[0, length / 2 - 0.12, 0]} castShadow>
        <boxGeometry args={[width, length, 0.02]} />
        <meshStandardMaterial color={color} roughness={0.4} />
      </mesh>
    </group>
  );
}

export function WallClock({ art, scale, fit }: Props) {
  const tex = useCanvasTexture(1400, 1400, (ctx, w, h) => {
    ctx.fillStyle = '#EEF0F3'; // fondo blanco grisáceo
    ctx.fillRect(0, 0, w, h);
    drawArt(ctx, art, 0, 0, w, h, scale, fit);
  }, [art, scale, fit]);

  const hour = useRef<Group>(null);
  const minute = useRef<Group>(null);

  // Manecillas con la hora real: horario negro y minutero fucsia (sin segundero, para que se vea limpio).
  useFrame(() => {
    const d = new Date();
    const s = d.getSeconds() + d.getMilliseconds() / 1000;
    const m = d.getMinutes() + s / 60;
    const h = (d.getHours() % 12) + m / 60;
    if (minute.current) minute.current.rotation.z = -(m / 60) * Math.PI * 2;
    if (hour.current) hour.current.rotation.z = -(h / 12) * Math.PI * 2;
  });

  const z = T / 2;
  return (
    <group>
      {/* Canto de vidrio */}
      <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
        <cylinderGeometry args={[R, R, T, 128, 1, true]} />
        <meshPhysicalMaterial color="#DDEFF0" transparent opacity={0.85} roughness={0.05} clearcoat={1} />
      </mesh>
      <mesh position={[0, 0, -z]} rotation={[0, Math.PI, 0]}>
        <circleGeometry args={[R, 128]} />
        <meshStandardMaterial color="#D9E8EA" roughness={0.5} />
      </mesh>
      {/* Foto */}
      <mesh position={[0, 0, z - 0.004]}>
        <circleGeometry args={[R, 128]} />
        <meshStandardMaterial map={tex} roughness={0.5} toneMapped={false} />
      </mesh>
      {/* Vidrio que refleja */}
      <mesh position={[0, 0, z + 0.002]}>
        <circleGeometry args={[R, 128]} />
        <meshPhysicalMaterial color="#FFFFFF" transparent opacity={0.12} roughness={0.02} clearcoat={1} clearcoatRoughness={0} metalness={0.1} />
      </mesh>
      <Hand refObj={hour} length={0.72} width={0.08} color="#16141C" z={z + 0.03} />
      <Hand refObj={minute} length={1.05} width={0.055} color="#D1006F" z={z + 0.05} />
      <mesh position={[0, 0, z + 0.08]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.07, 0.07, 0.04, 32]} />
        <meshStandardMaterial color="#16141C" roughness={0.3} />
      </mesh>
    </group>
  );
}
