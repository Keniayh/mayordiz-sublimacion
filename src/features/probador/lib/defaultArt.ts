import { useEffect, useState } from 'react';
import type { Art } from './art';

let cached: Promise<Art> | null = null;

/** Diseño de muestra mientras llega el logo: «MAYORDIZ» + recuadro «SUB» + «TU DISEÑO AQUÍ». */
function drawDefault(): Art {
  const c = document.createElement('canvas');
  c.width = 800; c.height = 800;
  const x = c.getContext('2d')!;
  x.textAlign = 'center';
  x.font = '400 140px Anton, Impact, sans-serif';
  x.fillStyle = '#00A8E8';
  x.fillText('MAYORDIZ', 394, 410);
  x.fillStyle = '#D1006F';
  x.fillText('MAYORDIZ', 400, 410);
  x.font = '700 40px "JetBrains Mono", monospace';
  const w = x.measureText('SUB').width + 40;
  x.fillStyle = '#007DBF';
  x.fillRect(400 - w / 2, 436, w, 58);
  x.fillStyle = '#FFFFFF';
  x.fillText('SUB', 400, 479);
  x.font = '700 26px "JetBrains Mono", monospace';
  x.fillStyle = '#5A5670';
  x.fillText('TU DISEÑO AQUÍ', 400, 548);
  return { src: c, w: 800, h: 800, mine: false };
}

export function loadDefaultArt(): Promise<Art> {
  if (!cached) {
    const fonts = document.fonts;
    cached = Promise.all([fonts.load('400 140px Anton'), fonts.load('700 40px "JetBrains Mono"')])
      .catch(() => undefined)
      .then(drawDefault);
  }
  return cached;
}

export function useDefaultArt(): Art | null {
  const [art, setArt] = useState<Art | null>(null);
  useEffect(() => { let on = true; loadDefaultArt().then((a) => on && setArt(a)); return () => { on = false; }; }, []);
  return art;
}
