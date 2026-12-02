import { useEffect, useLayoutEffect, useMemo, type DependencyList } from 'react';
import { CanvasTexture, SRGBColorSpace } from 'three';

/** Textura de Three.js pintada con un canvas 2D. Se vuelve a pintar cuando cambian `deps`. */
export function useCanvasTexture(
  width: number,
  height: number,
  draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void,
  deps: DependencyList
) {
  const { canvas, texture } = useMemo(() => {
    const c = document.createElement('canvas');
    c.width = Math.round(width);
    c.height = Math.round(height);
    const t = new CanvasTexture(c);
    t.colorSpace = SRGBColorSpace;
    t.anisotropy = 16;
    return { canvas: c, texture: t };
  }, [width, height]);

  useLayoutEffect(() => {
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    draw(ctx, canvas.width, canvas.height);
    texture.needsUpdate = true;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [canvas, texture, ...deps]);

  useEffect(() => () => texture.dispose(), [texture]);
  return texture;
}
