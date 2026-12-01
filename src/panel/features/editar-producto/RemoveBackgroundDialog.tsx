import { useState } from 'react';
import { Modal } from '@/shared/ui/Modal';

type Props = { photoUrl?: string; onClose: () => void; onApply: () => void };

/**
 * Ventana para quitar el fondo. Por ahora es la interfaz (demostración):
 * falta elegir la herramienta que hace el recorte (pendiente revisar licencia y costo).
 */
export function RemoveBackgroundDialog({ photoUrl, onClose, onApply }: Props) {
  const [strength, setStrength] = useState(5);
  const edge = Math.max(0, 10 - strength) * 1.4;
  const subject = photoUrl ? <img src={photoUrl} alt="" /> : <div className="photo__mock" aria-hidden="true" />;
  return (
    <Modal onClose={onClose} labelledBy="fondo-titulo" maxWidth={760}>
      <div className="bgdlg">
        <h2 id="fondo-titulo">Quitar el fondo de la foto</h2>
        <p className="p-help">Funciona mejor si la foto se tomó sobre una pared o una tela de un solo color.</p>
        <div className="bgdlg__cmp">
          <div><strong>Antes</strong><div className="bgdlg__box bgdlg__box--before">{subject}</div></div>
          <div><strong>Después</strong><div className="bgdlg__box bgdlg__box--after" style={{ ['--edge' as string]: `${edge}px` }}>{subject}</div></div>
        </div>
        <label className="p-field">¿Cuánto fondo borrar?
          <input type="range" min={0} max={10} value={strength} onChange={(e) => setStrength(Number(e.target.value))} style={{ accentColor: 'var(--primary)', minHeight: 44, padding: 0, border: 0 }} />
          <span className="bgdlg__scale"><span>Poco</span><span>Mucho</span></span>
        </label>
        <p className="p-help">Si se borra parte del producto, mueve la barra hacia «Poco».</p>
        <div className="bgdlg__actions">
          <button type="button" className="p-btn" onClick={onClose}>Dejarla como estaba</button>
          <button type="button" className="p-btn p-btn--primary" onClick={onApply}>Usar la foto sin fondo</button>
        </div>
      </div>
    </Modal>
  );
}
