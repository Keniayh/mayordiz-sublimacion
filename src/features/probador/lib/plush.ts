import { BufferGeometry, CanvasTexture, Float32BufferAttribute, SRGBColorSpace } from 'three';
import type { Art } from './art';

/**
 * Muñeco de tela «inflado» a partir de una imagen.
 * 1. La figura: los pixeles opacos (si la imagen no trae transparencia, se quita el fondo liso
 *    que toca los bordes).
 * 2. La silueta: la figura + un borde blanco de tela.
 * 3. El volumen: la franja exterior queda plana (las dos capas cosidas) y desde la costura hacia
 *    adentro se infla como un cojín; la altura se suaviza para que no queden aristas.
 * 4. Frente y espalda comparten el contorno; cada cara lleva su textura.
 */
export type PlushResult = { geometry: BufferGeometry; front: CanvasTexture; back: CanvasTexture; aspect: number };

type Src = { src: CanvasImageSource; w: number; h: number };

const MAX_SIDE = 1400;

/** Copia la imagen a un canvas; si no tiene transparencia, borra el fondo liso conectado a los bordes. */
function cutout(a: Src): HTMLCanvasElement {
  const s = Math.min(1, MAX_SIDE / Math.max(a.w, a.h));
  const w = Math.max(1, Math.round(a.w * s)), h = Math.max(1, Math.round(a.h * s));
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const x = c.getContext('2d', { willReadFrequently: true })!;
  x.imageSmoothingQuality = 'high';
  x.drawImage(a.src, 0, 0, w, h);
  const img = x.getImageData(0, 0, w, h); const d = img.data;
  let transparent = 0;
  for (let i = 3; i < d.length; i += 4 * 7) if (d[i] < 200) transparent++;
  if (transparent > (w * h) / 7 * 0.01) return c; // ya trae fondo transparente

  // Color del fondo: promedio de las 4 esquinas
  const px = (i: number) => [d[i * 4], d[i * 4 + 1], d[i * 4 + 2]];
  const corners = [0, w - 1, (h - 1) * w, h * w - 1].map(px);
  const bg = [0, 1, 2].map((k) => corners.reduce((s2, cc) => s2 + cc[k], 0) / 4);
  const spread = Math.max(...corners.map((cc) => Math.hypot(cc[0] - bg[0], cc[1] - bg[1], cc[2] - bg[2])));
  if (spread > 60) return c; // fondo con mucho detalle: se deja la imagen entera
  const tol = 46;
  const near = (i: number) => Math.hypot(d[i * 4] - bg[0], d[i * 4 + 1] - bg[1], d[i * 4 + 2] - bg[2]) < tol;
  const seen = new Uint8Array(w * h);
  const stack: number[] = [];
  for (let xx = 0; xx < w; xx++) { stack.push(xx, (h - 1) * w + xx); }
  for (let yy = 0; yy < h; yy++) { stack.push(yy * w, yy * w + w - 1); }
  while (stack.length) {
    const i = stack.pop()!;
    if (seen[i] || !near(i)) continue;
    seen[i] = 1; d[i * 4 + 3] = 0;
    const xx = i % w, yy = (i / w) | 0;
    if (xx > 0) stack.push(i - 1); if (xx < w - 1) stack.push(i + 1);
    if (yy > 0) stack.push(i - w); if (yy < h - 1) stack.push(i + w);
  }
  x.putImageData(img, 0, 0);
  return c;
}

function chamfer(m: Uint8Array, gw: number, gh: number, inside: boolean) {
  const INF = 1e9, s2 = Math.SQRT2;
  const d = new Float32Array(gw * gh);
  for (let i = 0; i < d.length; i++) d[i] = (m[i] === 1) === inside ? INF : 0;
  for (let y = 0; y < gh; y++) for (let x = 0; x < gw; x++) {
    const i = y * gw + x; if (!d[i]) continue;
    if (x > 0) d[i] = Math.min(d[i], d[i - 1] + 1);
    if (y > 0) { d[i] = Math.min(d[i], d[i - gw] + 1); if (x > 0) d[i] = Math.min(d[i], d[i - gw - 1] + s2); if (x < gw - 1) d[i] = Math.min(d[i], d[i - gw + 1] + s2); }
  }
  for (let y = gh - 1; y >= 0; y--) for (let x = gw - 1; x >= 0; x--) {
    const i = y * gw + x; if (!d[i]) continue;
    if (x < gw - 1) d[i] = Math.min(d[i], d[i + 1] + 1);
    if (y < gh - 1) { d[i] = Math.min(d[i], d[i + gw] + 1); if (x < gw - 1) d[i] = Math.min(d[i], d[i + gw + 1] + s2); if (x > 0) d[i] = Math.min(d[i], d[i + gw - 1] + s2); }
  }
  return d;
}

/** Espalda: su propia imagen, la del frente vista desde atrás («misma imagen»), o tela blanca. */
export type PlushBack = { kind: 'own'; art: Art } | { kind: 'same' } | { kind: 'blank' };

export function buildPlush(frontArt: Art, backSpec: PlushBack, opts: { grid?: number; border?: number; thickness?: number } = {}): PlushResult {
  const G = opts.grid ?? 300;
  const border = opts.border ?? 0.05;
  const T = opts.thickness ?? 0.2;
  const front = cutout(frontArt);
  const back = backSpec.kind === 'own' ? cutout(backSpec.art) : null;
  const W0 = front.width, H0 = front.height;
  const pad = Math.ceil(Math.max(W0, H0) * (border + 0.025));
  const W = W0 + 2 * pad, H = H0 + 2 * pad;
  const sc = G / Math.max(W, H);
  const gw = Math.max(8, Math.round(W * sc)), gh = Math.max(8, Math.round(H * sc));

  // figura a resolución de la malla
  const mc = document.createElement('canvas'); mc.width = gw; mc.height = gh;
  const mx = mc.getContext('2d', { willReadFrequently: true })!;
  mx.drawImage(front, pad * sc, pad * sc, W0 * sc, H0 * sc);
  const ad = mx.getImageData(0, 0, gw, gh).data;
  const fig = new Uint8Array(gw * gh);
  for (let i = 0; i < fig.length; i++) fig[i] = ad[i * 4 + 3] > 60 ? 1 : 0;

  // silueta = figura + borde (y se cierran los huecos internos pequeños)
  const out = chamfer(fig, gw, gh, false);
  const bpx = border * Math.max(gw, gh);
  const sil = new Uint8Array(gw * gh);
  for (let i = 0; i < sil.length; i++) sil[i] = fig[i] || out[i] <= bpx ? 1 : 0;
  const inD = chamfer(sil, gw, gh, true);
  let maxD = 0; for (let i = 0; i < inD.length; i++) if (sil[i]) maxD = Math.max(maxD, inD[i]);
  const D = Math.max(2, Math.min(maxD, gw * 0.24));
  const fw = bpx * 0.6;               // ancho de la pestaña cosida
  const flat = T * 0.025;
  const edge = (i: number) => inD[i] <= 1.01;
  // Perfil: la pestaña sube suave desde el borde (sin escalón), en la costura hay un pliegue leve
  // y de ahí hacia adentro el relleno se redondea como un cojín.
  const smooth = (t: number) => t * t * (3 - 2 * t);
  const height = (d: number) => {
    const lip = flat * 1.6 * smooth(Math.min(1, d / Math.max(1, fw)));
    if (d <= fw) return lip;
    const t = Math.min(1, (d - fw) / Math.max(1, D - fw));
    const puff = T * 0.5 * (1 - Math.pow(1 - t, 2.4));
    return lip + puff;
  };

  // alturas suavizadas en toda la silueta (solo el contorno queda fijo en 0)
  let hg = new Float32Array(gw * gh);
  for (let i = 0; i < hg.length; i++) hg[i] = sil[i] && !edge(i) ? height(inD[i]) : 0;
  for (let pass = 0; pass < 18; pass++) {
    const nh = new Float32Array(hg.length);
    for (let y = 1; y < gh - 1; y++) for (let x = 1; x < gw - 1; x++) {
      const i = y * gw + x;
      if (!sil[i] || edge(i)) { nh[i] = 0; continue; }
      const nbrs = [i - 1, i + 1, i - gw, i + gw];
      let sum = hg[i] * 4, wsum = 4;
      for (const k of nbrs) if (sil[k]) { sum += hg[k]; wsum += 1; }
      for (const k of [i - gw - 1, i - gw + 1, i + gw - 1, i + gw + 1]) if (sil[k]) { sum += 0.7 * hg[k]; wsum += 0.7; }
      nh[i] = sum / wsum;
    }
    hg = nh;
  }

  const sx = 1 / gw, aspect = gh / gw;
  const idxF = new Int32Array(gw * gh).fill(-1), idxB = new Int32Array(gw * gh).fill(-1);
  const pos: number[] = [], uv: number[] = [];
  let n = 0;
  for (let y = 0; y < gh; y++) for (let x = 0; x < gw; x++) {
    const i = y * gw + x; if (!sil[i]) continue;
    idxF[i] = n++;
    pos.push((x + 0.5) * sx - 0.5, aspect / 2 - (y + 0.5) * sx, hg[i]);
    uv.push((x + 0.5) / gw, 1 - (y + 0.5) / gh);
  }
  for (let y = 0; y < gh; y++) for (let x = 0; x < gw; x++) {
    const i = y * gw + x; if (!sil[i]) continue;
    // los del borde se repiten (misma posición, otra coordenada de textura) para que la espalda no se estire
    idxB[i] = n++;
    const f = idxF[i] * 3;
    pos.push(pos[f], pos[f + 1], -pos[f + 2]);
    uv.push(1 - (x + 0.5) / gw, 1 - (y + 0.5) / gh); // vista desde atrás
  }
  const fr: number[] = [], bk: number[] = [];
  for (let y = 0; y < gh - 1; y++) for (let x = 0; x < gw - 1; x++) {
    const i = y * gw + x, r = i + 1, d = i + gw, dr = d + 1;
    if (idxF[i] >= 0 && idxF[r] >= 0 && idxF[d] >= 0 && idxF[dr] >= 0) {
      fr.push(idxF[i], idxF[d], idxF[r], idxF[r], idxF[d], idxF[dr]);
      bk.push(idxB[i], idxB[r], idxB[d], idxB[r], idxB[dr], idxB[d]);
    } else {
      for (const t of [[i, d, r], [r, d, dr], [i, d, dr], [i, dr, r]]) {
        if (t.every((k) => idxF[k] >= 0)) {
          fr.push(idxF[t[0]], idxF[t[1]], idxF[t[2]]);
          bk.push(idxB[t[0]], idxB[t[2]], idxB[t[1]]);
          break;
        }
      }
    }
  }
  // contorno suave (los vértices del borde quedan en escalera por la cuadrícula)
  const isEdgeV = new Uint8Array(n);
  for (let i = 0; i < gw * gh; i++) if (sil[i] && edge(i)) isEdgeV[idxF[i]] = 1;
  const nb = new Map<number, Set<number>>();
  const link = (a: number, b: number) => {
    if (!isEdgeV[a] || !isEdgeV[b]) return;
    if (!nb.has(a)) nb.set(a, new Set()); if (!nb.has(b)) nb.set(b, new Set());
    nb.get(a)!.add(b); nb.get(b)!.add(a);
  };
  for (let k = 0; k < fr.length; k += 3) { link(fr[k], fr[k + 1]); link(fr[k + 1], fr[k + 2]); link(fr[k + 2], fr[k]); }
  for (let it = 0; it < 8; it++) {
    const nx: [number, number, number][] = [];
    nb.forEach((set, v) => {
      let ax = 0, ay = 0; set.forEach((u) => { ax += pos[u * 3]; ay += pos[u * 3 + 1]; });
      nx.push([v, (pos[v * 3] + ax / set.size) / 2, (pos[v * 3 + 1] + ay / set.size) / 2]);
    });
    nx.forEach(([v, px, py]) => { pos[v * 3] = px; pos[v * 3 + 1] = py; });
  }
  // la espalda usa el mismo contorno suavizado
  for (let i = 0; i < gw * gh; i++) if (sil[i] && edge(i)) { pos[idxB[i] * 3] = pos[idxF[i] * 3]; pos[idxB[i] * 3 + 1] = pos[idxF[i] * 3 + 1]; }

  const g = new BufferGeometry();
  g.setAttribute('position', new Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new Float32BufferAttribute(uv, 2));
  g.setIndex([...fr, ...bk]);
  g.addGroup(0, fr.length, 0);
  g.addGroup(fr.length, bk.length, 1);
  g.computeVertexNormals();

  // costura: una línea gris suave donde termina la pestaña
  const seam = document.createElement('canvas'); seam.width = gw; seam.height = gh;
  const sk = seam.getContext('2d')!; const sd = sk.createImageData(gw, gh);
  for (let i = 0; i < gw * gh; i++) {
    let v = 255;
    if (sil[i]) { const e = Math.abs(inD[i] - fw); if (e < 1.6) v = 226 + 29 * smooth(e / 1.6); else if (inD[i] < fw) v = 250; }
    sd.data[i * 4] = sd.data[i * 4 + 1] = sd.data[i * 4 + 2] = v; sd.data[i * 4 + 3] = 255;
  }
  sk.putImageData(sd, 0, 0);

  // La espalda usa la textura al revés (se ve desde atrás): la costura se dibuja al revés también.
  const tex = (img: HTMLCanvasElement | null, mirror: boolean, forBack: boolean) => {
    const t = document.createElement('canvas'); const S = 2048 / Math.max(W, H);
    t.width = Math.round(W * S); t.height = Math.round(H * S);
    const k = t.getContext('2d')!;
    k.fillStyle = '#FBFBFD'; k.fillRect(0, 0, t.width, t.height);
    k.imageSmoothingQuality = 'high';
    if (img) {
      k.save();
      if (mirror) { k.translate(t.width, 0); k.scale(-1, 1); }
      // la espalda propia se ajusta al mismo cuadro que el frente
      k.drawImage(img, pad * S, pad * S, W0 * S, H0 * S);
      k.restore();
    }
    k.globalCompositeOperation = 'multiply';
    k.save();
    if (forBack) { k.translate(t.width, 0); k.scale(-1, 1); }
    k.drawImage(seam, 0, 0, t.width, t.height);
    k.restore();
    const ct = new CanvasTexture(t); ct.colorSpace = SRGBColorSpace; ct.anisotropy = 8;
    return ct;
  };
  const backTex = backSpec.kind === 'own' ? tex(back, false, true) : backSpec.kind === 'same' ? tex(front, true, true) : tex(null, false, true);
  return { geometry: g, front: tex(front, false, false), back: backTex, aspect };
}
