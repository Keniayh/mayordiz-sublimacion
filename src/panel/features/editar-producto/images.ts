/** Reduce la foto a 1600 px como máximo y la guarda como WebP liviano antes de subirla. */
export async function prepareImage(file: File, max = 1600, quality = 0.86): Promise<Blob> {
  const bmp = await createImageBitmap(file);
  const k = Math.min(1, max / Math.max(bmp.width, bmp.height));
  const w = Math.round(bmp.width * k), h = Math.round(bmp.height * k);
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  c.getContext('2d')!.drawImage(bmp, 0, 0, w, h);
  bmp.close?.();
  const blob = await new Promise<Blob | null>((res) => c.toBlob(res, 'image/webp', quality));
  if (!blob) throw new Error('No se pudo preparar la foto.');
  return blob;
}
