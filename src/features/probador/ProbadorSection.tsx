import { lazy, Suspense, useEffect, useMemo, useRef, useState, type PointerEvent } from 'react';
import { MUG_WRAP_SLOT, MUG_WRAP_TIP, PRODUCTS, type MugMode, type Orientation, type PlushSize, type ProbadorId } from './products';
import { useUploads } from './lib/useUploads';
import { useDefaultArt } from './lib/defaultArt';
import { buildTryOnMessage, isNamedInner } from './lib/buildTryOnMessage';
import { hasWebGL } from './lib/webgl';
import type { Art, FitMode } from './lib/art';
import { TeePlacement } from './placement/TeePlacement';
import { Modal } from '@/shared/ui/Modal';
import { CloseIcon } from '@/shared/ui/icons';
import { DEFAULT_PLACEMENTS, MAX_W, fitPlacement, placeOf, placementLine, sizeText, withAspect, type Face, type Placements } from './placement/teePlacement';
import { whatsappLink } from '@/shared/lib/whatsapp';
import { UploadIcon } from '@/shared/ui/icons';
import { useMediaQuery, MOBILE_QUERY } from '@/shared/lib/useMediaQuery';
import './probador.css';

const TryOnPreview = lazy(() => import('./TryOnPreview'));

type Props = {
  /** Cuando la ficha pide «Probar con mi diseño», llega aquí el producto (con un nonce para repetir). */
  request?: { id: ProbadorId; nonce: number } | null;
};

export function ProbadorSection({ request }: Props) {
  const [pid, setPid] = useState<ProbadorId>('pocillo');
  const [same, setSame] = useState<Record<string, boolean>>({});
  const [scale, setScale] = useState(100);
  const [mugInner, setMugInner] = useState('#FFFFFF');
  const [mugMode, setMugMode] = useState<MugMode>('lados');
  const [rots, setRots] = useState<Record<string, number>>(() => Object.fromEntries(PRODUCTS.map((p) => [p.id, p.initialRot])));
  const [orient, setOrient] = useState<Record<string, Orientation>>({ rompecabezas: 'horizontal', aluminio: 'horizontal' });
  const [dragging, setDragging] = useState(false);
  const [placements, setPlacements] = useState<Placements>(DEFAULT_PLACEMENTS);
  const [teeFace, setTeeFace] = useState<Face>('frente');
  const [sizesOpen, setSizesOpen] = useState(false);
  const [fits, setFits] = useState<Record<string, FitMode>>({});
  const [plushSize, setPlushSize] = useState<PlushSize>('15');
  const [zoom, setZoom] = useState(1);
  const isMobile = useMediaQuery(MOBILE_QUERY);
  const canvasBox = useRef<HTMLDivElement>(null);
  // Ctrl + rueda del mouse (o pellizco en el touchpad) acerca y aleja la vista 3D
  useEffect(() => {
    const el = canvasBox.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => {
      if (!e.ctrlKey && !e.metaKey) return;
      e.preventDefault();
      setZoom((z) => Math.min(2.6, Math.max(1, z * Math.exp(-e.deltaY * 0.0025))));
    };
    el.addEventListener('wheel', onWheel, { passive: false });
    return () => el.removeEventListener('wheel', onWheel);
  }, []);
  const drag = useRef<{ x: number; rot: number; id: number; moved: boolean } | null>(null);
  const [webgl] = useState(hasWebGL);
  const { imgs, latest, error, setError, store, remove } = useUploads();
  const defaultArt = useDefaultArt();

  useEffect(() => {
    if (request) { setPid(request.id); setError(''); }
  }, [request, setError]);

  const base = PRODUCTS.find((p) => p.id === pid) ?? PRODUCTS[0];
  const wrapAll = pid === 'pocillo' && mugMode === 'completa';
  const cur = wrapAll ? { ...base, slots: [MUG_WRAP_SLOT], tip: MUG_WRAP_TIP } : base;
  const firstSlot = cur.slots[0].id;
  const multi = cur.slots.length > 1;
  const isSame = multi && Boolean(same[pid]);
  const keyFor = (slotId: string) => `${pid}:${isSame ? 'todas' : slotId}`;
  const rot = rots[pid] ?? 0;
  const setRot = (id: string, value: number) => setRots((r) => ({ ...r, [id]: value }));
  const canOrient = pid === 'rompecabezas' || pid === 'aluminio';
  const orientation = orient[pid] ?? 'horizontal';

  // Imagen de cada cara: la propia de este producto; si no tiene, la última que se subió
  // (así al pasar de la camiseta al pocillo se ve la misma imagen); si no hay ninguna, la de muestra.
  // Solo se toma prestada la imagen cuando este producto todavía no tiene ninguna propia
  // (si ya subiste el frente de la camiseta, la espalda vacía no copia el frente).
  // Con «misma imagen en todas las caras» y sin imagen propia para eso, se usa la de la primera cara
  const ownUpload = (slotId: string) => imgs[`${pid}:${isSame ? 'todas' : slotId}`] ?? imgs[`${pid}:todas`]
    ?? (isSame ? imgs[`${pid}:${cur.slots[0].id}`] : undefined);
  // Caras que se están mostrando ahora (en el pocillo, «lado A y B» o «alrededor» son modos distintos)
  const modeKeys = [...cur.slots.map((sl) => `${pid}:${sl.id}`), `${pid}:todas`];
  const modeHasOwn = modeKeys.some((k) => imgs[k]);
  // Última imagen subida en este mismo producto (por ejemplo, el lado A al pasar a «alrededor»)
  const productLatest = Object.entries(imgs)
    .filter(([k]) => k.startsWith(`${pid}:`))
    .map(([, u]) => u)
    .sort((a, b) => b.at - a.at)[0] ?? null;
  const shared = modeHasOwn ? null : (productLatest ?? latest);
  const artFor = useMemo(() => (slotId: string): Art | null => {
    const u = imgs[`${pid}:${isSame ? 'todas' : slotId}`] ?? imgs[`${pid}:todas`]
      ?? (isSame ? imgs[`${pid}:${firstSlot}`] : undefined) ?? shared;
    return u ? u.art : defaultArt;
  }, [imgs, pid, isSame, defaultArt, shared, firstSlot]);

  const fit: FitMode = fits[pid] ?? 'contain';
  const teeSlot = (f: Face) => (f === 'frente' ? 'frente' : 'espalda');
  const defaultUrl = useMemo(() => {
    const c = defaultArt?.src as HTMLCanvasElement | undefined;
    return c && 'toDataURL' in c ? c.toDataURL('image/png') : null;
  }, [defaultArt]);
  const teePreviewUrl = (f: Face) => (ownUpload(teeSlot(f)) ?? shared)?.url ?? defaultUrl;
  const pickTeeFace = (f: Face) => { setTeeFace(f); setRot('camiseta', f === 'frente' ? 0 : 180); };
  // Cara de la camiseta que se está viendo en 3D (para que la barra de tamaño sepa cuál cambiar)
  const visibleFace: Face = Math.cos(((rots.camiseta ?? 0) * Math.PI) / 180) >= 0 ? 'frente' : 'espalda';
  const setFaceWidth = (f: Face, w: number) => setPlacements((pl) => {
    const p = pl[f];
    return { ...pl, [f]: fitPlacement({ ...p, w, preset: null }) };
  });

  // Si la camiseta usa la imagen de otro producto, el recuadro toma la forma de esa imagen
  useEffect(() => {
    if (!latest) return;
    setPlacements((pl) => {
      let changed = false;
      const next = { ...pl };
      (['frente', 'espalda'] as Face[]).forEach((f) => {
        const hasOwn = Object.keys(imgs).some((k) => k.startsWith('camiseta:'));
        const own = imgs[`camiseta:${f}`] ?? imgs['camiseta:todas'];
        const src = own ?? (hasOwn ? null : latest);
        if (!src) return;
        const art = src.art;
        const a = art.w / Math.max(1, art.h);
        if (Math.abs(pl[f].aspect - a) > 0.001) { next[f] = withAspect(pl[f], a); changed = true; }
      });
      return changed ? next : pl;
    });
  }, [latest, imgs]);

  const filled = cur.slots.filter((s) => ownUpload(s.id) || shared).map((s) => s.label);
  // Imágenes que se mandarían con el pedido (sin repetir)
  const hasArt = filled.length > 0;
  const baseMessage = buildTryOnMessage({ product: cur, filledSlots: filled, multi, same: isSame, wrapAll, mugInner, orientation: canOrient ? orientation : undefined });
  const message = pid === 'camiseta'
    ? `${baseMessage}\n${placementLine('frente', placements.frente)}\n${placementLine('espalda', placements.espalda)}`
    : pid === 'muneco' ? `${baseMessage}\nTamaño: ${plushSize} cm de alto.` : baseMessage;

  const rows = (isSame ? [{ id: 'todas', label: 'Todas las caras', rot: undefined as number | undefined }] : cur.slots).map((s) => {
    const key = `${pid}:${s.id}`;
    return { ...s, key, upload: imgs[key] };
  });

  const onDown = (e: PointerEvent<HTMLDivElement>) => {
    drag.current = { x: e.clientX, rot, id: e.pointerId, moved: false };
    e.currentTarget.setPointerCapture?.(e.pointerId);
  };
  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    const dx = e.clientX - d.x;
    if (!d.moved && Math.abs(dx) < 3) return;
    if (!d.moved) { d.moved = true; setDragging(true); }
    setRot(pid, d.rot + dx * 0.6);
  };
  const onUp = () => { drag.current = null; setDragging(false); };

  const views = multi && !wrapAll ? cur.slots.filter((s) => typeof s.rot === 'number') : [];

  return (
    <div className="tryon">
      {/* Controles */}
      <div className="tryon__controls">
        <div className="tryon__group">
          <span className="mono-label" style={{ color: 'var(--eyebrow)' }}>1 · ELIGE EL PRODUCTO</span>
          <div className="tryon__grid2">
            {PRODUCTS.map((p) => (
              <button key={p.id} type="button" className="chip" aria-pressed={p.id === pid} onClick={() => { setPid(p.id); setError(''); }}>{p.label}</button>
            ))}
          </div>
        </div>

        <div className="tryon__group">
          <span className="mono-label" style={{ color: 'var(--primary)' }}>2 · SUBE TUS IMÁGENES</span>
          {pid === 'pocillo' && (
            <div role="group" aria-label="Cómo va el diseño en el pocillo" className="tryon__grid2">
              {([['lados', 'Lado A y lado B', 'Un diseño a cada lado del asa'], ['completa', 'Una imagen alrededor', 'Cubre todo el pocillo']] as const).map(([id, label, hint]) => (
                <button key={id} type="button" className="chip tryon__mode" aria-pressed={mugMode === id} onClick={() => setMugMode(id)}>
                  <span>{label}</span><small>{hint}</small>
                </button>
              ))}
            </div>
          )}
          {multi && (
            <label className="tryon__check">
              <input type="checkbox" checked={isSame} onChange={() => setSame((s) => ({ ...s, [pid]: !s[pid] }))} />
              Usar la misma imagen en todas las caras
            </label>
          )}
          <div className="tryon__slots">
            {rows.map((s) => (
              <div key={s.key} className="slot" data-has={Boolean(s.upload)}>
                <div className="slot__thumb" aria-hidden="true" data-shared={!s.upload && Boolean(shared)}>{s.upload ? <img src={s.upload.url} alt="" /> : shared ? <img src={shared.url} alt="" /> : <UploadIcon />}</div>
                <div className="slot__text">
                  <strong>{s.label}</strong>
                  <span>{s.upload ? s.upload.name : shared ? 'Usando tu última imagen' : 'Sin imagen'}</span>
                </div>
                <label className="slot__btn">
                  {s.upload ? 'Cambiar' : shared ? 'Otra' : 'Subir'}
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    aria-label={`Subir imagen para ${s.label}`}
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      e.target.value = '';
                      store(s.key, f, (art) => {
                        if (typeof s.rot === 'number') setRot(pid, s.rot!);
                        if (pid === 'camiseta' && art) {
                          const faces: Face[] = s.id === 'todas' ? ['frente', 'espalda'] : [s.id as Face];
                          setPlacements((pl) => {
                            const next = { ...pl };
                            faces.forEach((fc) => { next[fc] = withAspect(pl[fc], art.w / Math.max(1, art.h)); });
                            return next;
                          });
                          if (s.id !== 'todas') setTeeFace(s.id as Face);
                        }
                      });
                    }}
                  />
                </label>
                {s.upload && <button type="button" className="slot__clear" aria-label={`Quitar imagen de ${s.label}`} onClick={() => remove(s.key)}>×</button>}
              </div>
            ))}
          </div>
          {error && <p role="alert" className="tryon__error">{error}</p>}
        </div>

        {pid === 'camiseta' ? (
          <div className="tryon__group">
            <span className="mono-label" style={{ color: 'var(--eyebrow)' }}>3 · MEDIDAS DEL ESTAMPADO</span>
            <label htmlFor="tamano-camiseta" className="mono-label" style={{ color: 'var(--ink-2)' }}>{`TAMAÑO · ${visibleFace === 'frente' ? 'FRENTE' : 'ESPALDA'} · ${sizeText(placements[visibleFace]).toUpperCase()}`}</label>
            <input id="tamano-camiseta" type="range" min={5} max={MAX_W} step={1} value={Math.round(placements[visibleFace].w)}
              onChange={(e) => setFaceWidth(visibleFace, Number(e.target.value))} className="tryon__range"
              aria-describedby="tamano-camiseta-ayuda" />
            <p id="tamano-camiseta-ayuda" className="tryon__tip">Cambia la cara que se ve en 3D.</p>
            <div className="sizes">
              {(['frente', 'espalda'] as Face[]).map((f) => (
                <button key={f} type="button" className="sizes__row" data-visible={visibleFace === f} onClick={() => { pickTeeFace(f); setSizesOpen(true); }}>
                  <span className="sizes__face">{f === 'frente' ? 'Frente' : 'Espalda'}</span>
                  <strong>{sizeText(placements[f])}</strong>
                  <span className="sizes__place">{placeOf(placements[f], f)}</span>
                </button>
              ))}
            </div>
            <button type="button" className="btn btn--lg btn--outline-primary" onClick={() => setSizesOpen(true)}>Elegir medidas y ubicación</button>
          </div>
        ) : pid === 'muneco' ? (
          <div className="tryon__group">
            <span className="mono-label" style={{ color: 'var(--eyebrow)' }}>3 · TAMAÑO (ALTO)</span>
            <div role="group" aria-label="Tamaño del muñeco" className="tryon__grid2">
              {(['10', '15'] as const).map((z) => (
                <button key={z} type="button" className="chip tryon__mode" aria-pressed={plushSize === z} onClick={() => setPlushSize(z)}>
                  <span>{z} cm</span><small>{z === '10' ? 'Pequeño' : 'Mediano'}</small>
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="tryon__group">
            <span className="mono-label" style={{ color: 'var(--eyebrow)' }}>3 · AJUSTA LA IMAGEN</span>
            <div role="group" aria-label="Cómo se acomoda la imagen" className="tryon__grid2">
              {([['contain', 'Ver toda la imagen', 'No se recorta nada'], ['cover', 'Llenar todo', 'Cubre todo, puede recortar bordes']] as const).map(([id, label, hint]) => (
                <button key={id} type="button" className="chip tryon__mode" aria-pressed={fit === id} onClick={() => setFits((m) => ({ ...m, [pid]: id }))}>
                  <span>{label}</span><small>{hint}</small>
                </button>
              ))}
            </div>
            <label htmlFor="tamano" className="mono-label" style={{ color: 'var(--eyebrow)' }}>{`TAMAÑO · ${scale}%`}</label>
            <input id="tamano" type="range" min={40} max={160} step={5} value={scale} onChange={(e) => setScale(Number(e.target.value))} className="tryon__range" />
          </div>
        )}

        {canOrient && (
          <div className="tryon__group">
            <span className="mono-label" style={{ color: 'var(--ink-2)' }}>ORIENTACIÓN</span>
            <div role="group" aria-label="Orientación" className="tryon__grid2">
              {([['horizontal', 'Horizontal', 22, 15], ['vertical', 'Vertical', 15, 22]] as const).map(([id, label, w, h]) => (
                <button key={id} type="button" className="chip tryon__orient" aria-pressed={orientation === id} onClick={() => setOrient((o) => ({ ...o, [pid]: id }))}>
                  <span aria-hidden="true" style={{ width: w, height: h }} />{label}
                </button>
              ))}
            </div>
          </div>
        )}

        {pid === 'pocillo' && (
          <div className="tryon__group">
            <span className="mono-label" style={{ color: 'var(--ink-2)' }}>INTERIOR Y ASA</span>
            <div className="tryon__colors">
              <button type="button" className="swatch" aria-label="Interior y asa blanco" aria-pressed={mugInner === '#FFFFFF'} style={{ background: '#FFFFFF' }} onClick={() => setMugInner('#FFFFFF')} />
              <label className="swatch-custom" data-on={!isNamedInner(mugInner)}>
                <span aria-hidden="true" className="swatch-custom__wheel" style={!isNamedInner(mugInner) ? { background: mugInner } : undefined} />
                Otro color
                <input type="color" value={mugInner.toLowerCase()} onChange={(e) => setMugInner(e.target.value.toUpperCase())} aria-label="Elegir cualquier color para el interior y el asa" />
              </label>
            </div>
          </div>
        )}

        {sizesOpen && pid === 'camiseta' && (
          <Modal onClose={() => setSizesOpen(false)} labelledBy="medidas-titulo" closeLabel="Cerrar medidas" maxWidth={900}>
            <div className="sizes-dlg">
              <div className="sizes-dlg__head">
                <div>
                  <h2 id="medidas-titulo">Medidas y ubicación</h2>
                  <p>Arrastra el diseño para moverlo y el punto de la esquina para agrandarlo.</p>
                </div>
                <button type="button" className="close-btn" aria-label="Cerrar" onClick={() => setSizesOpen(false)}><CloseIcon /></button>
              </div>
              <TeePlacement
                face={teeFace}
                onFace={pickTeeFace}
                value={placements[teeFace]}
                onChange={(np) => setPlacements((pl) => ({ ...pl, [teeFace]: np }))}
                previewUrl={teePreviewUrl(teeFace)}
              />
              <div className="sizes-dlg__foot">
                <span className="sizes-dlg__sum">{placementLine('frente', placements.frente)} · {placementLine('espalda', placements.espalda)}</span>
                <button type="button" className="btn btn--lg btn--primary" onClick={() => setSizesOpen(false)}>Listo, ver en 3D</button>
              </div>
            </div>
          </Modal>
        )}

        <p className="tryon__tip">{cur.tip}</p>
        <a href={whatsappLink(message)} target="_blank" rel="noopener" className="btn btn--lg btn--secondary">{`Pedir ${cur.name} por WhatsApp`}</a>
        {hasArt && <p className="tryon__tip">Cuando se abra el chat, adjunta ahí tu imagen.</p>}
      </div>

      {/* Vista previa 3D */}
      <div className="tryon__stage">
        <div className="studio" aria-hidden="true"><span /><span /><span /><span /><span /></div>
        <div className="tryon__bar">
          <span className="mono-label" style={{ color: '#D6D6DE' }}>{`VISTA PREVIA 3D · ${cur.label.toUpperCase()}`}</span>
        </div>
        <div
          ref={canvasBox}
          onDoubleClick={() => setZoom(1)}
          className="tryon__canvas"
          data-dragging={dragging}
          onPointerDown={onDown}
          onPointerMove={onMove}
          onPointerUp={onUp}
          onPointerCancel={onUp}
          role="img"
          aria-label={`Vista previa en 3D de ${cur.name} con tu diseño. Arrastra para girarlo.`}
        >
          {webgl ? (
            <Suspense fallback={<p className="tryon__loading">Cargando vista 3D…</p>}>
              <TryOnPreview product={pid} art={artFor} scale={scale / 100} fit={fit} placements={placements} rotation={rot} dragging={dragging} mugMode={mugMode} mugInner={mugInner} orientation={orientation} zoom={zoom} same={isSame} />
            </Suspense>
          ) : (
            <p className="tryon__loading">Tu navegador no puede mostrar la vista 3D. Igual puedes subir tu imagen y pedirlo por WhatsApp.</p>
          )}
        </div>
        <div className="tryon__dock">
          <p className="tryon__hint">{isMobile ? 'ARRASTRA PARA GIRAR' : 'ARRASTRA PARA GIRAR · CTRL + RUEDA PARA ACERCAR'}</p>
          <div role="group" aria-label="Girar la vista" className="viewbar">
            <button type="button" className="viewbar__btn viewbar__btn--icon" aria-label="Girar a la izquierda" onClick={() => setRot(pid, rot - 45)}>↺</button>
            {views.map((v) => (
              <button key={v.id} type="button" className="viewbar__btn" onClick={() => (pid === 'camiseta' ? pickTeeFace(v.id as Face) : setRot(pid, v.rot!))}>{v.short ?? v.label}</button>
            ))}
            <button type="button" className="viewbar__btn viewbar__btn--icon" aria-label="Girar a la derecha" onClick={() => setRot(pid, rot + 45)}>↻</button>
          </div>
        </div>
      </div>
    </div>
  );
}
