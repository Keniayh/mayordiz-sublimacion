import { useCallback, useEffect, useRef, useState } from 'react';
import type { Art } from './art';

export type Upload = { url: string; name: string; art: Art };

const OK_TYPES = /^image\/(png|jpeg|webp)$/;

/** Imágenes que la persona sube. Nunca salen del navegador: solo se usan para la vista previa. */
export function useUploads() {
  const [imgs, setImgs] = useState<Record<string, Upload>>({});
  const [error, setError] = useState('');
  const ref = useRef(imgs);
  ref.current = imgs;

  useEffect(() => () => { Object.values(ref.current).forEach((u) => URL.revokeObjectURL(u.url)); }, []);

  const store = useCallback((key: string, file: File | undefined, after?: () => void) => {
    if (!file) return;
    if (!OK_TYPES.test(file.type)) { setError('Usa una imagen JPG, PNG o WebP.'); return; }
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      setImgs((prev) => {
        if (prev[key]) URL.revokeObjectURL(prev[key].url);
        return { ...prev, [key]: { url, name: file.name, art: { src: img, w: img.naturalWidth, h: img.naturalHeight, mine: true } } };
      });
      setError('');
      after?.();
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

  return { imgs, error, setError, store, remove };
}
