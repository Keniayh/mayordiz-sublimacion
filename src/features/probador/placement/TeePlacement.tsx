import { useRef, type PointerEvent } from 'react';
import {
  BODY_LENGTH, HALF_WIDTH, MAX_H, MAX_W, PRESETS, fitPlacement, heightOf, placeOf, sizeText,
  type Face, type Placement
} from './teePlacement';
import './placement.css';

type Props = {
  face: Face;
  onFace: (f: Face) => void;
  value: Placement;
  onChange: (p: Placement) => void;
  /** Imagen para mostrar dentro del recuadro (la subida o la de muestra). */
  previewUrl: string | null;
};

// Dibujo plano (viewBox 300 × 320): 160 unidades = 50 cm de ancho.
const K = 3.2;
const TEE = {
  frente: 'M98 18 L58 32 L8 80 L42 122 L70 104 L70 304 L230 304 L230 104 L258 122 L292 80 L242 32 L202 18 Q150 62 98 18 Z',
  espalda: 'M98 18 L58 32 L8 80 L42 122 L70 104 L70 304 L230 304 L230 104 L258 122 L292 80 L242 32 L202 18 Q150 34 98 18 Z'
};
const NECK = { frente: 'M98 18 Q150 62 202 18', espalda: 'M98 18 Q150 34 202 18' };
export const NECK_Y = { frente: 40, espalda: 26 };

/** Paso «Ubica y mide» de la camiseta: arrastrar para mover, la esquina para cambiar el tamaño. */
export function TeePlacement({ face, onFace, value: p, onChange, previewUrl }: Props) {
  const drag = useRef<{ role: string; x: number; y: number; start: Placement; id: number } | null>(null);
  const y0 = NECK_Y[face];
  // En la espalda se ve desde atrás: el lado izquierdo de quien la lleva queda a la izquierda del dibujo.
  const sign = face === 'frente' ? 1 : -1;
  const h = heightOf(p);
  const angle = p.rot ?? 0;
  const setAngle = (a: number) => onChange({ ...p, rot: Math.max(-180, Math.min(180, Math.round(a))), preset: p.preset });
  const r = { x: 150 + (sign * p.cx - p.w / 2) * K, y: y0 + p.top * K, w: p.w * K, h: h * K };

  const toSvg = (e: PointerEvent<SVGSVGElement>) => {
    const b = e.currentTarget.getBoundingClientRect();
    return { x: ((e.clientX - b.left) / b.width) * 300, y: ((e.clientY - b.top) / b.height) * 320 };
  };
  const down = (e: PointerEvent<SVGSVGElement>) => {
    const role = (e.target as Element).getAttribute?.('data-role');
    if (!role) return;
    const pt = toSvg(e);
    drag.current = { role, x: pt.x, y: pt.y, start: p, id: e.pointerId };
    e.currentTarget.setPointerCapture?.(e.pointerId);
  };
  const move = (e: PointerEvent<SVGSVGElement>) => {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    const pt = toSvg(e);
    const dx = (pt.x - d.x) / K, dy = (pt.y - d.y) / K;
    const sdx = sign * dx;
    if (d.role === 'move') onChange(fitPlacement({ ...d.start, cx: d.start.cx + sdx, top: d.start.top + dy, preset: null }));
    else {
      const w = d.start.w + dx;
      onChange(fitPlacement({ ...d.start, w, cx: d.start.cx + sign * (w - d.start.w) / 2, preset: null }));
    }
  };
  const up = () => { drag.current = null; };

  const place = (kind: 'centro' | 'izq' | 'der' | 'arriba' | 'abajo') => {
    const q = { ...p, preset: null };
    if (kind === 'centro') q.cx = 0;
    if (kind === 'izq') { q.cx = HALF_WIDTH - p.w / 2 - 5; q.top = Math.min(p.top, 8); }
    if (kind === 'der') { q.cx = -(HALF_WIDTH - p.w / 2 - 5); q.top = Math.min(p.top, 8); }
    if (kind === 'arriba') q.top = p.top - 5;
    if (kind === 'abajo') q.top = p.top + 5;
    onChange(fitPlacement(q));
  };
  const placeButtons: [Parameters<typeof place>[0], string][] = face === 'frente'
    ? [['centro', 'Centro'], ['izq', 'Pecho izquierdo'], ['der', 'Pecho derecho'], ['arriba', 'Subir'], ['abajo', 'Bajar']]
    : [['centro', 'Centro'], ['arriba', 'Subir'], ['abajo', 'Bajar']];

  return (
    <div className="place">
      <div role="group" aria-label="Cara de la camiseta" className="place__tabs">
        {(['frente', 'espalda'] as Face[]).map((f) => (
          <button key={f} type="button" className="chip chip--dark" aria-pressed={face === f} onClick={() => onFace(f)}>{f === 'frente' ? 'Frente' : 'Espalda'}</button>
        ))}
      </div>

      <div className="place__readout">
        <strong>{sizeText(p)}</strong>
        <span>{placeOf(p, face)}</span>
      </div>

      <div className="place__board">
        <svg viewBox="0 0 300 320" role="img" aria-label={`Plantilla de la ${face} con el diseño de ${sizeText(p)}. Arrastra para moverlo.`}
          onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}>
          <path d={TEE[face]} fill="#FAFAFC" stroke="#CFCADB" strokeWidth="1.6" strokeLinejoin="round" />
          <path d={NECK[face]} fill="none" stroke="#CFCADB" strokeWidth="4" />
          <rect x={150 - (MAX_W / 2) * K} y={y0} width={MAX_W * K} height={MAX_H * K} fill="none" stroke="#B9B4C8" strokeWidth="0.8" strokeDasharray="3 3" />
          <text x={150} y={y0 + MAX_H * K + 9} textAnchor="middle" className="place__zone">MÁXIMO {MAX_W} × {MAX_H} CM</text>
          <g transform={`rotate(${angle} ${r.x + r.w / 2} ${r.y + r.h / 2})`}>
            {previewUrl
              ? <image href={previewUrl} x={r.x} y={r.y} width={r.w} height={r.h} preserveAspectRatio="xMidYMid meet" />
              : <rect x={r.x} y={r.y} width={r.w} height={r.h} fill="#ECEAF3" />}
            <rect data-role="move" x={r.x} y={r.y} width={r.w} height={r.h} fill="rgba(209,0,111,0.05)" stroke="#D1006F" strokeWidth="1.2" className="place__move" />
            <circle data-role="resize" cx={r.x + r.w} cy={r.y + r.h} r="6" fill="#D1006F" stroke="#FFFFFF" strokeWidth="1.6" className="place__resize" />
          </g>
        </svg>
      </div>

      <div className="place__presets">
        {PRESETS[face].map((pr) => (
          <button key={pr.id} type="button" className="chip tryon__mode" aria-pressed={p.preset === pr.id}
            onClick={() => {
              // La imagen cabe dentro del tamaño elegido sin deformarse
              const boxH = pr.value.w / pr.value.aspect;
              const w = Math.min(pr.value.w, boxH * p.aspect);
              onChange(fitPlacement({ ...pr.value, aspect: p.aspect, w, preset: pr.id }));
            }}>
            <span>{pr.label}</span><small>{pr.hint}</small>
          </button>
        ))}
      </div>

      <label className="mono-label place__label" htmlFor="ancho-camiseta">{`ANCHO · ${Math.round(p.w)} CM`}</label>
      <input id="ancho-camiseta" type="range" min={5} max={MAX_W} step={1} value={Math.round(p.w)} className="tryon__range"
        onChange={(e) => onChange(fitPlacement({ ...p, w: Number(e.target.value), preset: null }))} />

      <label className="mono-label place__label place__rotlabel" htmlFor="giro-camiseta">{`GIRAR LA IMAGEN · ${angle}°`}</label>
      <div className="place__rot">
        <button type="button" className="btn btn--outline place__btn" aria-label="Girar 90 grados a la izquierda" onClick={() => setAngle(angle - 90 < -180 ? angle + 270 : angle - 90)}>↺ 90°</button>
        <input id="giro-camiseta" type="range" min={-180} max={180} step={1} value={angle} className="tryon__range" onChange={(e) => setAngle(Number(e.target.value))} />
        <button type="button" className="btn btn--outline place__btn" aria-label="Girar 90 grados a la derecha" onClick={() => setAngle(angle + 90 > 180 ? angle - 270 : angle + 90)}>↻ 90°</button>
        <button type="button" className="btn btn--outline place__btn" disabled={angle === 0} onClick={() => setAngle(0)}>Sin giro</button>
      </div>

      <div className="place__where">
        {placeButtons.map(([k, label]) => <button key={k} type="button" className="btn btn--outline place__btn" onClick={() => place(k)}>{label}</button>)}
      </div>
      <p className="tryon__tip">Medidas sobre una camiseta talla M de adulto. El largo del diseño sigue la forma de tu imagen, así no se deforma. Largo de la camiseta: unos {BODY_LENGTH} cm.</p>
    </div>
  );
}
