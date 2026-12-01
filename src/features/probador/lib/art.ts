/** Una imagen lista para dibujar en las texturas 3D. `mine` = la subió la persona (no es la de muestra). */
export type Art = { src: CanvasImageSource; w: number; h: number; mine: boolean };

export type FitMode = 'cover' | 'contain';

/** Dibuja `art` dentro del rectángulo, recortado, centrado y con el zoom del control «tamaño». */
export function drawArt(
  ctx: CanvasRenderingContext2D,
  art: Art | null,
  x: number, y: number, w: number, h: number,
  scale = 1,
  mode: FitMode = 'cover'
) {
  if (!art) return;
  const aspect = art.w / Math.max(1, art.h);
  const area = w / h;
  const useMode = art.mine ? mode : 'contain';
  let dw: number, dh: number;
  if ((useMode === 'cover') === (aspect > area)) { dh = h * scale; dw = dh * aspect; } else { dw = w * scale; dh = dw / aspect; }
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();
  ctx.drawImage(art.src, x + (w - dw) / 2, y + (h - dh) / 2, dw, dh);
  ctx.restore();
}

export function roundRectPath(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

/** Líneas de las fichas del rompecabezas, en una grilla de 100 × 100 por ficha. */
export function puzzlePath(ctx: CanvasRenderingContext2D, cols: number, rows: number, cell: number) {
  const s = cell / 100;
  ctx.beginPath();
  for (let i = 1; i < cols; i++) {
    for (let j = 0; j < rows; j++) {
      const x = i * 100, y = j * 100, k = (i + j) % 2 === 0 ? 1 : -1;
      ctx.moveTo(x * s, y * s);
      ctx.lineTo(x * s, (y + 36) * s);
      ctx.bezierCurveTo((x + 26 * k) * s, (y + 26) * s, (x + 26 * k) * s, (y + 74) * s, x * s, (y + 64) * s);
      ctx.lineTo(x * s, (y + 100) * s);
    }
  }
  for (let j = 1; j < rows; j++) {
    for (let i = 0; i < cols; i++) {
      const x = i * 100, y = j * 100, k = (i + j) % 2 === 0 ? -1 : 1;
      ctx.moveTo(x * s, y * s);
      ctx.lineTo((x + 36) * s, y * s);
      ctx.bezierCurveTo((x + 26) * s, (y + 26 * k) * s, (x + 74) * s, (y + 26 * k) * s, (x + 64) * s, y * s);
      ctx.lineTo((x + 100) * s, y * s);
    }
  }
}
