import { useEffect, useState } from 'react';
import type { Art } from './art';

let cached: Promise<Art> | null = null;

const SYMBOL_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200"><rect x="12" y="14" width="176" height="138" rx="32" fill="#D1006F"/><circle cx="166" cy="36" r="6" fill="#FFE600"/><rect x="36" y="140" width="128" height="10" rx="5" fill="#1F1C2B" opacity=".3"/><path d="M48 145 H152 V184 a6 6 0 0 1 -6 6 H54 a6 6 0 0 1 -6 -6 Z" fill="#FFFFFF" stroke="#D6D2E2" stroke-width="3"/><rect x="60" y="160" width="80" height="6" rx="3" fill="#00A8E8"/><rect x="60" y="172" width="56" height="6" rx="3" fill="#FFE600"/><g transform="translate(0 -18)"><path d="M62 144 C 58 124, 58 106, 64 92" fill="none" stroke="#fff" stroke-width="22" stroke-linecap="round"/><path d="M138 144 C 142 124, 142 106, 136 92" fill="none" stroke="#fff" stroke-width="22" stroke-linecap="round"/><path d="M64 84 C 62 66, 82 60, 86 76 C 90 94, 90 124, 100 124 C 112 124, 124 96, 136 84" fill="none" stroke="#FFE600" stroke-width="18" stroke-linecap="round" stroke-linejoin="round" transform="translate(4 4)"/><path d="M64 84 C 62 66, 82 60, 86 76 C 90 94, 90 124, 100 124 C 112 124, 124 96, 136 84" fill="none" stroke="#00A8E8" stroke-width="18" stroke-linecap="round" stroke-linejoin="round"/></g></svg>`;

function loadSymbol(): Promise<HTMLImageElement | null> {
  return new Promise((res) => {
    const img = new Image();
    img.onload = () => res(img);
    img.onerror = () => res(null);
    img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(SYMBOL_SVG)}`;
  });
}

/** Diseño de muestra: el símbolo de la impresora + «MAYORDIZ» + recuadro «SUB» + «TU DISEÑO AQUÍ». */
function drawDefault(symbol: HTMLImageElement | null): Art {
  const c = document.createElement('canvas');
  c.width = 800; c.height = 800;
  const x = c.getContext('2d')!;
  if (symbol) x.drawImage(symbol, 290, 70, 220, 220);
  x.textAlign = 'center';
  x.font = '400 140px Anton, Impact, sans-serif';
  x.fillStyle = '#00A8E8';
  x.fillText('MAYORDIZ', 394, 450);
  x.fillStyle = '#D1006F';
  x.fillText('MAYORDIZ', 400, 450);
  x.font = '700 40px "JetBrains Mono", monospace';
  const w = x.measureText('SUB').width + 40;
  x.fillStyle = '#007DBF';
  x.fillRect(400 - w / 2, 476, w, 58);
  x.fillStyle = '#FFFFFF';
  x.fillText('SUB', 400, 519);
  x.font = '700 26px "JetBrains Mono", monospace';
  x.fillStyle = '#5A5670';
  x.fillText('TU DISEÑO AQUÍ', 400, 590);
  return { src: c, w: 800, h: 800, mine: false };
}

export function loadDefaultArt(): Promise<Art> {
  if (!cached) {
    const fonts = document.fonts;
    cached = Promise.all([fonts.load('400 140px Anton'), fonts.load('700 40px "JetBrains Mono"')])
      .catch(() => undefined)
      .then(loadSymbol)
      .then(drawDefault);
  }
  return cached;
}

export function useDefaultArt(): Art | null {
  const [art, setArt] = useState<Art | null>(null);
  useEffect(() => { let on = true; loadDefaultArt().then((a) => on && setArt(a)); return () => { on = false; }; }, []);
  return art;
}
