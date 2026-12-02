/**
 * Muchas imágenes «sin fondo» que se bajan de internet traen los cuadritos grises y blancos
 * pintados en la imagen (no son transparencia de verdad). Aquí se detectan esos cuadritos en el
 * borde y se borran desde afuera hacia adentro, para que la figura quede sobre el producto.
 * Si la imagen ya trae transparencia de verdad, o el fondo no es de cuadritos, no se toca.
 */
const MAX_SIDE = 4096;

export function removeFakeTransparency(img: HTMLImageElement): HTMLCanvasElement | null {
  const s = Math.min(1, MAX_SIDE / Math.max(img.naturalWidth, img.naturalHeight));
  const w = Math.max(1, Math.round(img.naturalWidth * s)), h = Math.max(1, Math.round(img.naturalHeight * s));
  if (w < 16 || h < 16) return null;
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const x = c.getContext('2d', { willReadFrequently: true });
  if (!x) return null;
  x.drawImage(img, 0, 0, w, h);
  const data = x.getImageData(0, 0, w, h);
  const d = data.data;

  // ¿Ya tiene transparencia de verdad? Entonces no hay nada que hacer.
  let clear = 0, samples = 0;
  for (let i = 3; i < d.length; i += 4 * 97) { samples++; if (d[i] < 250) clear++; }
  if (clear / samples > 0.01) return null;

  // Pixeles del borde: ¿casi todos grises claros, en dos tonos (los cuadritos)?
  const border: number[] = [];
  for (let xx = 0; xx < w; xx++) border.push(xx, (h - 1) * w + xx, w + xx, (h - 2) * w + xx);
  for (let yy = 0; yy < h; yy++) border.push(yy * w, yy * w + w - 1, yy * w + 1, yy * w + w - 2);
  const lum = (i: number) => (d[i * 4] + d[i * 4 + 1] + d[i * 4 + 2]) / 3;
  const grayLight = (i: number) => {
    const r = d[i * 4], g = d[i * 4 + 1], b = d[i * 4 + 2];
    return Math.min(r, g, b) > 140 && Math.max(r, g, b) - Math.min(r, g, b) < 16;
  };
  const hist = new Uint32Array(256);
  let gl = 0;
  for (const i of border) if (grayLight(i)) { gl++; hist[Math.round(lum(i))]++; }
  if (gl / border.length < 0.8) return null;
  // los dos tonos más comunes, separados al menos 8 niveles
  let a = 0; for (let v = 0; v < 256; v++) if (hist[v] > hist[a]) a = v;
  let b = -1; for (let v = 0; v < 256; v++) if (Math.abs(v - a) >= 8 && (b < 0 || hist[v] > hist[b])) b = v;
  const near = (v: number, t: number) => { let n = 0; for (let k = Math.max(0, t - 3); k <= Math.min(255, t + 3); k++) n += hist[k]; return n; };
  if (b < 0 || near(a, a) / gl < 0.2 || near(b, b) / gl < 0.2) return null; // un solo tono: es un fondo liso, no cuadritos

  const isBg = (i: number) => grayLight(i) && (Math.abs(lum(i) - a) <= 12 || Math.abs(lum(i) - b) <= 12);
  const seen = new Uint8Array(w * h);
  const stack: number[] = border.slice();
  while (stack.length) {
    const i = stack.pop()!;
    if (seen[i] || !isBg(i)) continue;
    seen[i] = 1;
    const xx = i % w, yy = (i / w) | 0;
    if (xx > 0) stack.push(i - 1);
    if (xx < w - 1) stack.push(i + 1);
    if (yy > 0) stack.push(i - w);
    if (yy < h - 1) stack.push(i + w);
  }
  // borra el fondo y suaviza un pixel el contorno para que no quede aserrado
  for (let i = 0; i < w * h; i++) if (seen[i]) d[i * 4 + 3] = 0;
  for (let yy = 1; yy < h - 1; yy++) for (let xx = 1; xx < w - 1; xx++) {
    const i = yy * w + xx;
    if (seen[i]) continue;
    const n = seen[i - 1] + seen[i + 1] + seen[i - w] + seen[i + w];
    if (n) d[i * 4 + 3] = Math.round(255 * (1 - n / 6));
  }
  x.putImageData(data, 0, 0);
  return c;
}
