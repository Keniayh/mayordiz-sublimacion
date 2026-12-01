import { useState, type FormEvent } from 'react';
import { Modal } from '@/shared/ui/Modal';
import { CloseIcon, InstagramIcon } from '@/shared/ui/icons';
import { instagramUrl } from '@/shared/config/site';
import { whatsappLink } from '@/shared/lib/whatsapp';
import { buildOrderMessage, EMPTY_ORDER, type OrderForm } from './buildOrderMessage';
import './pedido.css';

const KINDS = ['Camiseta', 'Pocillo', 'Rompecabezas', 'Lámina de aluminio', 'Reloj LED', 'Reloj de pared', 'Otro producto'];
const USES = ['Regalo', 'Evento (cumpleaños, grado, boda)', 'Equipo o grupo', 'Mi negocio o empresa', 'Para revender'];
const DESIGN = ['Sí, ya lo tengo listo', 'Es una foto', 'Necesito que me lo diseñen'];
const DELIVERY = ['Recojo en Girón', 'Envío a domicilio'];

type Props = { onClose: () => void; initialKinds?: string[] };

export function OrderDialog({ onClose, initialKinds = [] }: Props) {
  const [f, setF] = useState<OrderForm>({ ...EMPTY_ORDER, kinds: initialKinds });
  const set = <K extends keyof OrderForm>(key: K, value: OrderForm[K]) => setF((prev) => ({ ...prev, [key]: value }));
  const text = (key: keyof Omit<OrderForm, 'kinds'>) => ({
    value: f[key],
    onChange: (e: { target: { value: string } }) => set(key, e.target.value)
  });
  const toggleKind = (k: string) => set('kinds', f.kinds.includes(k) ? f.kinds.filter((x) => x !== k) : [...f.kinds, k]);

  const message = buildOrderMessage(f);
  const href = whatsappLink(message);
  const send = (e: FormEvent) => { e.preventDefault(); window.open(href, '_blank', 'noopener'); };

  return (
    <Modal onClose={onClose} labelledBy="pedido-titulo" closeLabel="Cerrar ventana del pedido">
      <div className="order">
        <div className="order__head">
          <div>
            <h2 id="pedido-titulo" className="order__title">Arma tu pedido</h2>
            <p>Nada es obligatorio: llena lo que sepas y te decimos si se puede hacer.</p>
          </div>
          <button type="button" className="close-btn" aria-label="Cerrar" onClick={onClose}><CloseIcon /></button>
        </div>

        <div className="order__cols">
          <form className="order__form" onSubmit={send}>
            <fieldset>
              <legend className="mono-label">¿QUÉ QUIERES SUBLIMAR?</legend>
              <div className="order__opts">
                {KINDS.map((k) => (
                  <label key={k} className="opt" data-on={f.kinds.includes(k)}>
                    <input type="checkbox" checked={f.kinds.includes(k)} onChange={() => toggleKind(k)} />{k}
                  </label>
                ))}
              </div>
            </fieldset>

            <div className="order__grid">
              <Field id="f-cantidad" label="CANTIDAD"><input id="f-cantidad" type="text" placeholder="Ej.: 12 pocillos y 3 camisetas" {...text('cantidad')} /></Field>
              <Field id="f-fecha" label="¿PARA CUÁNDO LO NECESITAS?"><input id="f-fecha" type="date" {...text('fecha')} /></Field>
              {f.kinds.includes('Camiseta') && (
                <Field id="f-tallas" label="TALLAS DE CAMISETA"><input id="f-tallas" type="text" placeholder="Ej.: 2 M, 1 L, 1 talla 10" {...text('tallas')} /></Field>
              )}
              <Field id="f-uso" label="¿PARA QUÉ ES?">
                <select id="f-uso" {...text('uso')}>
                  <option value="">Elige una opción</option>
                  {USES.map((u) => <option key={u} value={u}>{u}</option>)}
                </select>
              </Field>
            </div>

            <Choice legend="¿YA TIENES EL DISEÑO?" name="diseno" options={DESIGN} value={f.diseno} onPick={(v) => set('diseno', v)} />

            <fieldset>
              <Choice legend="ENTREGA" name="entrega" options={DELIVERY} value={f.entrega} onPick={(v) => set('entrega', v)} bare />
              {f.entrega === 'Envío a domicilio' && (
                <div className="order__grid" style={{ marginTop: 12 }}>
                  <Field id="f-ciudad" label="CIUDAD"><input id="f-ciudad" type="text" autoComplete="address-level2" placeholder="Ej.: Bucaramanga" {...text('ciudad')} /></Field>
                  <Field id="f-direccion" label="DIRECCIÓN Y BARRIO"><input id="f-direccion" type="text" autoComplete="street-address" placeholder="Ej.: Cra 27 # 45-12, Cabecera" {...text('direccion')} /></Field>
                </div>
              )}
            </fieldset>

            <div className="order__grid">
              <Field id="f-nombre" label="TU NOMBRE"><input id="f-nombre" type="text" autoComplete="name" {...text('nombre')} /></Field>
              <Field id="f-presupuesto" label="PRESUPUESTO APROXIMADO"><input id="f-presupuesto" type="text" inputMode="numeric" placeholder="Ej.: $100.000" {...text('presupuesto')} /></Field>
            </div>

            <Field id="f-detalles" label="CUÉNTANOS MÁS">
              <textarea id="f-detalles" rows={4} placeholder="Colores, frase, nombres, dónde va el diseño, si es un producto que no ves en el catálogo…" {...text('detalles')} />
            </Field>
          </form>

          <aside className="order__preview">
            <span className="mono-label" style={{ color: 'var(--eyebrow)' }}>ASÍ LLEGA TU MENSAJE</span>
            <div aria-live="polite" className="order__bubble">{message}</div>
            <p className="order__note">Las imágenes no viajan en el enlace: cuando se abra el chat, adjúntalas ahí.</p>
            <a href={href} target="_blank" rel="noopener" className="btn btn--lg btn--secondary order__send">Enviar por WhatsApp</a>
            <div className="order__foot">
              <a href={instagramUrl} target="_blank" rel="noopener" className="order__ig"><span style={{ color: 'var(--primary)', display: 'flex' }}><InstagramIcon /></span>Instagram</a>
              <span className="order__where">Girón · Envíos a todo Colombia</span>
            </div>
          </aside>
        </div>
      </div>
    </Modal>
  );
}

function Field({ id, label, children }: { id: string; label: string; children: React.ReactNode }) {
  return (
    <div className="field">
      <label htmlFor={id} className="mono-label">{label}</label>
      {children}
    </div>
  );
}

function Choice({ legend, name, options, value, onPick, bare }: { legend: string; name: string; options: string[]; value: string; onPick: (v: string) => void; bare?: boolean }) {
  const body = (
    <>
      <legend className="mono-label">{legend}</legend>
      <div className="order__opts">
        {options.map((o) => (
          <label key={o} className="opt" data-on={value === o}>
            <input type="radio" name={name} checked={value === o} onChange={() => onPick(o)} />{o}
          </label>
        ))}
      </div>
    </>
  );
  return bare ? body : <fieldset>{body}</fieldset>;
}
