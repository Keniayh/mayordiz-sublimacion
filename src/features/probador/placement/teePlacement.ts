/**
 * Ubicación y tamaño del estampado en la camiseta, en centímetros reales.
 * Referencia: camiseta talla M de adulto, 50 cm de ancho y ≈ 82 cm desde el cuello hasta el ruedo.
 * cx = centro horizontal (0 = centro; positivo = lado izquierdo de quien la lleva puesta).
 * top = distancia desde el cuello hasta el borde de arriba del diseño.
 */
export type Face = 'frente' | 'espalda';
export type Placement = { cx: number; top: number; w: number; aspect: number; preset: string | null; rot?: number };
export type Placements = Record<Face, Placement>;

/** El estampado puede crecer mientras quede dentro del cuerpo de la camiseta (sin pasar a las mangas ni salirse por abajo). */
export const MAX_W = 50;
export const MAX_H = 78;
export const MIN_W = 5;
export const HALF_WIDTH = 25;
export const BODY_LENGTH = 82;

export const DEFAULT_PLACEMENTS: Placements = {
  frente: { cx: 0, top: 7, w: 24, aspect: 24 / 30, preset: 'mediano' },
  espalda: { cx: 0, top: 5, w: 32, aspect: 32 / 42, preset: 'completa' }
};

export type Preset = { id: string; label: string; hint: string; value: Omit<Placement, 'preset'> };

export const PRESETS: Record<Face, Preset[]> = {
  frente: [
    { id: 'logo', label: 'Logo en el pecho', hint: '10 × 10 cm', value: { cx: 10, top: 6, w: 10, aspect: 1 } },
    { id: 'carta', label: 'Frente carta', hint: '21 × 28 cm', value: { cx: 0, top: 8, w: 21, aspect: 21 / 28 } },
    { id: 'mediano', label: 'Frente grande', hint: '24 × 30 cm', value: { cx: 0, top: 7, w: 24, aspect: 24 / 30 } },
    { id: 'completa', label: 'Frente completo', hint: '32 × 42 cm', value: { cx: 0, top: 5, w: 32, aspect: 32 / 42 } },
    { id: 'franja', label: 'Franja en el pecho', hint: '28 × 8 cm', value: { cx: 0, top: 8, w: 28, aspect: 28 / 8 } }
  ],
  espalda: [
    { id: 'nombre', label: 'Nombre arriba', hint: '28 × 8 cm', value: { cx: 0, top: 4, w: 28, aspect: 28 / 8 } },
    { id: 'carta', label: 'Espalda carta', hint: '21 × 28 cm', value: { cx: 0, top: 8, w: 21, aspect: 21 / 28 } },
    { id: 'mediano', label: 'Espalda grande', hint: '26 × 34 cm', value: { cx: 0, top: 6, w: 26, aspect: 26 / 34 } },
    { id: 'completa', label: 'Espalda completa', hint: '32 × 42 cm', value: { cx: 0, top: 5, w: 32, aspect: 32 / 42 } },
    { id: 'nuca', label: 'Logo en la nuca', hint: '8 × 8 cm', value: { cx: 0, top: 2, w: 8, aspect: 1 } }
  ]
};

export const heightOf = (p: Placement) => p.w / p.aspect;

const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));

/**
 * Ajusta la ubicación para que el diseño no se salga del cuerpo de la camiseta:
 * ni hacia las mangas (±25 cm del centro), ni por encima del cuello, ni por debajo del ruedo.
 * Si está girado, se usa el espacio que ocupa ya girado.
 */
export function fitPlacement(p: Placement): Placement {
  const a = ((p.rot ?? 0) * Math.PI) / 180;
  const c = Math.abs(Math.cos(a)), s = Math.abs(Math.sin(a));
  const bottom = BODY_LENGTH - 2;
  let w = Math.max(MIN_W, p.w);
  let h = w / p.aspect;
  // Tamaño que ocupa ya girado
  const span = () => ({ bw: w * c + h * s, bh: w * s + h * c });
  let { bw, bh } = span();
  const k = Math.min(1, (HALF_WIDTH * 2) / bw, bottom / bh);
  if (k < 1) { w *= k; h *= k; ({ bw, bh } = span()); }
  if (w < MIN_W) { w = MIN_W; h = w / p.aspect; }
  const cx = clamp(p.cx, -HALF_WIDTH + bw / 2, HALF_WIDTH - bw / 2);
  // top es el borde de arriba del diseño sin girar: se ajusta según el espacio girado
  const extra = (bh - h) / 2;
  const top = clamp(p.top, extra, Math.max(extra, bottom - h - extra));
  return { ...p, w, cx, top };
}

/** Cambia la proporción (al subir una imagen) manteniendo el ancho y el lugar. */
export function withAspect(p: Placement, aspect: number): Placement {
  return fitPlacement({ ...p, aspect: aspect > 0 && Number.isFinite(aspect) ? aspect : 1, preset: null });
}

export const sizeText = (p: Placement) => `${Math.round(p.w)} × ${Math.round(heightOf(p))} cm`;

export function placeOf(p: Placement, face: Face): string {
  const h = heightOf(p);
  if (p.w >= 28) return face === 'frente' ? 'frente completo' : 'espalda completa';
  if (p.cx >= 6) return face === 'frente' ? 'pecho izquierdo' : 'lado izquierdo de la espalda';
  if (p.cx <= -6) return face === 'frente' ? 'pecho derecho' : 'lado derecho de la espalda';
  if (p.top + h / 2 > 30) return face === 'frente' ? 'centro, más abajo' : 'centro de la espalda, más abajo';
  return face === 'frente' ? 'centro del pecho' : 'parte alta de la espalda';
}

const rotText = (p: Placement) => {
  const r = Math.round(((p.rot ?? 0) % 360 + 360) % 360);
  return r === 0 ? '' : `, girado ${r > 180 ? r - 360 : r}°`;
};

export const placementLine = (face: Face, p: Placement) =>
  `${face === 'frente' ? 'Frente' : 'Espalda'}: ${placeOf(p, face)}, ${sizeText(p)}${rotText(p)}`;
