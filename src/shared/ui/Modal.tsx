import { useEffect, type ReactNode } from 'react';
import './modal.css';

type ModalProps = {
  onClose: () => void;
  labelledBy: string;
  closeLabel?: string;
  maxWidth?: number;
  children: ReactNode;
};

/** Ventana emergente accesible: Esc y clic en el fondo la cierran, y bloquea el scroll de la página. */
export function Modal({ onClose, labelledBy, closeLabel = 'Cerrar', maxWidth = 1080, children }: ModalProps) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = prev;
    };
  }, [onClose]);

  return (
    <div className="modal" role="dialog" aria-modal="true" aria-labelledby={labelledBy}>
      <button type="button" className="modal__backdrop anim-fade" aria-label={closeLabel} onClick={onClose} />
      <div className="modal__body anim-pop" style={{ maxWidth }}>{children}</div>
    </div>
  );
}
