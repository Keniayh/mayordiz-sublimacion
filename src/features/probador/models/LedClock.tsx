import { useEffect, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { RoundedBox } from '@react-three/drei';
import { Color, type MeshPhysicalMaterial } from 'three';
import { drawArt, type FitMode, roundRectPath, type Art } from '../lib/art';
import { useCanvasTexture } from '../lib/useCanvasTexture';

type Props = { top: Art | null; left: Art | null; right: Art | null; scale: number; fit: FitMode };

const S = 1.7;           // lado del cubo
const INSET = 0.3;       // margen de las fotos dentro de cada cara
const LED = ['#00A8E8', '#D1006F', '#FFE600'].map((c) => new Color(c));
const DAYS = ['DOM', 'LUN', 'MAR', 'MIÉ', 'JUE', 'VIE', 'SÁB'];

function usePhoto(art: Art | null, scale: number, fit: FitMode) {
  return useCanvasTexture(1024, 1024, (ctx, w, h) => {
    roundRectPath(ctx, 0, 0, w, h, 68);
    ctx.save();
    ctx.clip();
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, w, h);
    drawArt(ctx, art, 0, 0, w, h, scale, fit);
    ctx.restore();
  }, [art, scale, fit]);
}

function useNow() {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => { const t = setInterval(() => setNow(new Date()), 15000); return () => clearInterval(t); }, []);
  return now;
}

export function LedClock({ top, left, right, scale, fit }: Props) {
  const body = useRef<MeshPhysicalMaterial>(null);
  const now = useNow();
  const hh = String(now.getHours()).padStart(2, '0');
  const mm = String(now.getMinutes()).padStart(2, '0');

  const screen = useCanvasTexture(640, 520, (ctx, w, h) => {
    roundRectPath(ctx, 0, 0, w, h, 28);
    ctx.fillStyle = '#0D3B66';
    ctx.fill();
    const g = ctx.createRadialGradient(w / 2, h / 2, 40, w / 2, h / 2, w * 0.7);
    g.addColorStop(0, 'rgba(0,168,232,0.25)');
    g.addColorStop(1, 'rgba(0,168,232,0)');
    ctx.fillStyle = g;
    ctx.fill();
    ctx.textAlign = 'center';
    ctx.fillStyle = '#CFF8FF';
    ctx.font = '700 170px "JetBrains Mono", monospace';
    ctx.fillText(`${hh}:${mm}`, w / 2, h / 2 + 40);
    ctx.fillStyle = '#8FE6F5';
    ctx.font = '700 42px "JetBrains Mono", monospace';
    ctx.fillText(`${DAYS[now.getDay()]} ${now.getDate()}/${now.getMonth() + 1} · 28°C`, w / 2, h / 2 + 130);
  }, [hh, mm]);

  const topTex = usePhoto(top, scale, fit);
  const leftTex = usePhoto(left, scale, fit);
  const rightTex = usePhoto(right, scale, fit);

  // El cubo cambia de color suavemente: cian → magenta → amarillo.
  const tmp = useRef(new Color());
  useFrame(({ clock }) => {
    if (!body.current) return;
    const t = (clock.elapsedTime / 2) % LED.length;
    const i = Math.floor(t);
    tmp.current.copy(LED[i]).lerp(LED[(i + 1) % LED.length], t - i);
    body.current.emissive.copy(tmp.current);
  });

  const face = S / 2 + 0.004;
  const pw = S - INSET * 2;

  return (
    <group rotation={[0.38, 0, 0]} position={[0, -0.1, 0]}>
      <RoundedBox args={[S, S, S]} radius={0.22} smoothness={5} castShadow>
        <meshPhysicalMaterial ref={body} color="#F4F7FB" emissive="#00A8E8" emissiveIntensity={0.55} roughness={0.35} clearcoat={0.5} />
      </RoundedBox>
      {/* Pantalla al frente */}
      <mesh position={[0, 0, face]}>
        <planeGeometry args={[S - 0.36, (S - 0.36) * 520 / 640]} />
        <meshBasicMaterial map={screen} transparent toneMapped={false} />
      </mesh>
      {/* Fotos: arriba, izquierda y derecha */}
      <mesh position={[0, face, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[pw, pw]} />
        <meshStandardMaterial map={topTex} transparent roughness={0.4} toneMapped={false} />
      </mesh>
      <mesh position={[-face, 0, 0]} rotation={[0, -Math.PI / 2, 0]}>
        <planeGeometry args={[pw, pw]} />
        <meshStandardMaterial map={leftTex} transparent roughness={0.4} toneMapped={false} />
      </mesh>
      <mesh position={[face, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
        <planeGeometry args={[pw, pw]} />
        <meshStandardMaterial map={rightTex} transparent roughness={0.4} toneMapped={false} />
      </mesh>
    </group>
  );
}
