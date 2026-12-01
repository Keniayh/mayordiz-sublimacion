/**
 * Ubicación y tamaño del estampado en la camiseta, en centímetros reales.
 * Referencia: camiseta talla M de adulto, 50 cm de ancho y ≈ 82 cm desde el cuello hasta el ruedo.
 * cx = centro horizontal (0 = centro; positivo = lado izquierdo de quien la lleva puesta).
 * top = distancia desde el cuello hasta el borde de arriba del diseño.
 */
export type Face = 'frente' | 'espalda';
export type Placement = { cx: number; top: number; w: number; aspect: number; preset: string | null };
export type Placements = Record<Face, Placement>;

/** Tamaño máximo que cabe en la plancha (por confirmar con Adriana). */
export const MAX_W = 30;
export const MAX_H = 40;
export const MIN_W = 5;
export const HALF_WIDTH = 25;
export const BODY_LENGTH = 82;

export const DEFAULT_PLACEMENTS: Placements = {
  frente: { cx: 0, top: 8, w: 21, aspect: 21 / 28, preset: 'carta' },
  espalda: { cx: 0, top: 6, w: 30, aspect: 30 / 40, preset: 'completa' }
};

export type Preset = { id: string; label: string; hint: string; value: Omit<Placement, 'preset'> };

export const PRESETS: Record<Face, Preset[]> = {
  frente: [
    { id: 'logo', label: 'Logo en el pecho', hint: '10 × 10 cm', value: { cx: 10, top: 6, w: 10, aspect: 1 } },
    { id: 'carta', label: 'Frente carta', hint: '21 × 28 cm', value: { cx: 0, top: 8, w: 21, aspect: 21 / 28 } },
    { id: 'completa', label: 'Frente completo', hint: '30 × 40 cm', value: { cx: 0, top: 5, w: 30, aspect: 30 / 40 } },
    { id: 'franja', label: 'Franja en el pecho', hint: '28 × 8 cm', value: { cx: 0, top: 8, w: 28, aspect: 28 / 8 } }
  ],
  espalda: [
    { id: 'nombre', label: 'Nombre arriba', hint: '28 × 8 cm', value: { cx: 0, top: 4, w: 28, aspect: 28 / 8 } },
    { id: 'carta', label: 'Espalda carta', hint: '21 × 28 cm', value: { cx: 0, top: 8, w: 21, aspect: 21 / 28 } },
    { id: 'completa', label: 'Espalda completa', hint: '30 × 40 cm', value: { cx: 0, top: 6, w: 30, aspect: 30 / 40 } },
    { id: 'nuca', label: 'Logo en la nuca', hint: '8 × 8 cm', value: { cx: 0, top: 2, w: 8, aspect: 1 } }
  ]
};

export const heightOf = (p: Placement) => p.w / p.aspect;

const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));

/** Ajusta la ubicación para que no se salga de la camiseta ni pase el tamaño máximo. */
export function fitPlacement(p: Placement): Placement {
  let w = clamp(p.w, MIN_W, MAX_W);
  let h = w / p.aspect;
  if (h > MAX_H) { h = MAX_H; w = h * p.aspect; }
  if (w < MIN_W) { w = MIN_W; }
  const cx = clamp(p.cx, -HALF_WIDTH + w / 2, HALF_WIDTH - w / 2);
  const top = clamp(p.top, 0, BODY_LENGTH - 12 - h);
  return { ...p, w, cx, top };
}

/** Cambia la proporción (al subir una imagen) manteniendo el ancho y el lugar. */
export function withAspect(p: Placement, aspect: number): Placement {
  return fitPlacement({ ...p, aspect: aspect > 0 && Number.isFinite(aspect) ? aspect : 1, preset: null });
}

export const sizeText = (p: Placement) => `${Math.round(p.w)} × ${Math.round(heightOf(p))} cm`;

export function placeOf(p: Placement, face: Face): string {
  const h = heightOf(p);
  if (p.w >= 26) return face === 'frente' ? 'frente completo' : 'espalda completa';
  if (p.cx >= 6) return face === 'frente' ? 'pecho izquierdo' : 'lado izquierdo de la espalda';
  if (p.cx <= -6) return face === 'frente' ? 'pecho derecho' : 'lado derecho de la espalda';
  if (p.top + h / 2 > 30) return face === 'frente' ? 'centro, más abajo' : 'centro de la espalda, más abajo';
  return face === 'frente' ? 'centro del pecho' : 'parte alta de la espalda';
}

export const placementLine = (face: Face, p: Placement) =>
  `${face === 'frente' ? 'Frente' : 'Espalda'}: ${placeOf(p, face)}, ${sizeText(p)}`;
