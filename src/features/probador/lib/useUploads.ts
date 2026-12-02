import { useCallback, useEffect, useRef, useState } from 'react';
import type { Art } from './art';
import { removeFakeTransparency } from './cleanBackground';

export type Upload = { url: string; name: string; art: Art; file: File; at: number };

const OK_TYPES = /^image\/(png|jpeg|webp)$/;

/** Imágenes que la persona sube. Nunca salen del navegador: solo se usan para la vista previa. */
export function useUploads() {
  const [imgs, setImgs] = useState<Record<string, Upload>>({});
  const [error, setError] = useState('');
  const ref = useRef(imgs);
  ref.current = imgs;

  useEffect(() => () => { Object.values(ref.current).forEach((u) => URL.revokeObjectURL(u.url)); }, []);

  const store = useCallback((key: string, file: File | undefined, after?: (art?: Art) => void) => {
    if (!file) return;
    if (/heic|heif/i.test(file.type) || /\.hei[cf]$/i.test(file.name)) { setError('Las fotos HEIC del iPhone no se pueden abrir aquí. Envíala como JPG o haz una captura de pantalla de la foto.'); return; }
    if (!OK_TYPES.test(file.type)) { setError('Usa una imagen JPG, PNG o WebP.'); return; }
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      // Si trae los cuadritos de «sin fondo» pintados, se quitan para que no salgan en el producto
      const clean = removeFakeTransparency(img);
      const art: Art = clean
        ? { src: clean, w: clean.width, h: clean.height, mine: true }
        : { src: img, w: img.naturalWidth, h: img.naturalHeight, mine: true };
      setImgs((prev) => {
        if (prev[key]) URL.revokeObjectURL(prev[key].url);
        return { ...prev, [key]: { url, name: file.name, art, file, at: Date.now() } };
      });
      // la miniatura y la plantilla de la camiseta también se ven ya sin los cuadritos
      if (clean) clean.toBlob((blob) => {
        if (!blob) return;
        const cleanUrl = URL.createObjectURL(blob);
        setImgs((prev) => {
          const u = prev[key];
          if (!u || u.art !== art) { URL.revokeObjectURL(cleanUrl); return prev; }
          URL.revokeObjectURL(u.url);
          return { ...prev, [key]: { ...u, url: cleanUrl } };
        });
      }, 'image/png');
      setError(img.naturalWidth < 300 || img.naturalHeight < 300 ? 'Tu imagen es pequeña: en la vista se ve bien, pero impresa puede salir borrosa. Si tienes una más grande, mejor.' : '');
      after?.(art);
    };
    img.onerror = () => { URL.revokeObjectURL(url); setError('No pudimos abrir esa imagen. Prueba con otra.'); };
    img.src = url;
  }, []);

  const remove = useCallback((key: string) => {
    setImgs((prev) => {
      if (!prev[key]) return prev;
      URL.revokeObjectURL(prev[key].url);
      const next = { ...prev };
      delete next[key];
      return next;
    });
  }, []);

  // La última imagen subida (en cualquier producto): se usa en los productos que aún no tienen la suya
  const latest = Object.values(imgs).sort((a, b) => b.at - a.at)[0] ?? null;

  return { imgs, latest, error, setError, store, remove };
}
