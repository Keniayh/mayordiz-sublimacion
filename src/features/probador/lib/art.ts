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
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high'; // al reducir fotos grandes, sin perder nitidez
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

/** Líneas de las fichas del rompecabezas. Cada ficha mide cellW × cellH píxeles (grilla base de 100). */
export function puzzlePath(ctx: CanvasRenderingContext2D, cols: number, rows: number, cellW: number, cellH = cellW) {
  const sx = cellW / 100, sy = cellH / 100;
  const X = (v: number) => v * sx, Y = (v: number) => v * sy;
  ctx.beginPath();
  for (let i = 1; i < cols; i++) {
    for (let j = 0; j < rows; j++) {
      const x = i * 100, y = j * 100, k = (i + j) % 2 === 0 ? 1 : -1;
      ctx.moveTo(X(x), Y(y));
      ctx.lineTo(X(x), Y(y + 36));
      ctx.bezierCurveTo(X(x + 26 * k), Y(y + 26), X(x + 26 * k), Y(y + 74), X(x), Y(y + 64));
      ctx.lineTo(X(x), Y(y + 100));
    }
  }
  for (let j = 1; j < rows; j++) {
    for (let i = 0; i < cols; i++) {
      const x = i * 100, y = j * 100, k = (i + j) % 2 === 0 ? -1 : 1;
      ctx.moveTo(X(x), Y(y));
      ctx.lineTo(X(x + 36), Y(y));
      ctx.bezierCurveTo(X(x + 26), Y(y + 26 * k), X(x + 74), Y(y + 26 * k), X(x + 64), Y(y));
      ctx.lineTo(X(x + 100), Y(y));
    }
  }
}
