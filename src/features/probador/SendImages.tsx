import { useEffect, useState } from 'react';

type Props = { files: File[]; productName: string; onDone: () => void };

/** Toma la vista previa 3D que se ve en pantalla como imagen PNG. */
async function previewFile(productName: string): Promise<File | null> {
  const canvas = document.querySelector<HTMLCanvasElement>('.tryon__canvas canvas');
  if (!canvas) return null;
  const blob = await new Promise<Blob | null>((res) => canvas.toBlob(res, 'image/png'));
  return blob ? new File([blob], `vista-previa-${productName.toLowerCase().replace(/\s+/g, '-')}.png`, { type: 'image/png' }) : null;
}

/**
 * Paso 2 del pedido: WhatsApp no deja adjuntar imágenes desde un enlace, así que primero
 * se abre el chat con el texto y luego se comparten las imágenes (originales, sin perder calidad)
 * y la vista previa. En celular se usa el menú de compartir; en computador, se descargan.
 */
export function SendImages({ files, productName, onDone }: Props) {
  const [all, setAll] = useState<File[]>(files);
  const [status, setStatus] = useState('');
  const canShare = typeof navigator !== 'undefined' && typeof navigator.canShare === 'function' && navigator.canShare({ files });

  useEffect(() => {
    let on = true;
    previewFile(productName).then((p) => { if (on) setAll(p ? [...files, p] : files); });
    return () => { on = false; };
  }, [files, productName]);

  const share = async () => {
    try {
      const list = navigator.canShare?.({ files: all }) ? all : files;
      await navigator.share({ files: list, title: 'Mi diseño para Mayordiz' });
      setStatus('Listo. Si no lo enviaste al chat de Mayordiz, vuelve a intentarlo.');
    } catch (e) {
      if ((e as DOMException)?.name !== 'AbortError') setStatus('No se pudo abrir el menú de compartir. Descarga las imágenes y adjúntalas en el chat.');
    }
  };

  const download = () => {
    all.forEach((f, i) => {
      const url = URL.createObjectURL(f);
      const a = document.createElement('a');
      a.href = url;
      a.download = f.name || `imagen-${i + 1}`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 4000);
    });
    setStatus('Descargadas. Ahora adjúntalas en el chat de WhatsApp de Mayordiz con el botón del clip.');
  };

  const count = all.length;
  return (
    <div className="send" role="region" aria-label="Enviar tus imágenes">
      <strong>Paso 2 · Envía tus imágenes al chat</strong>
      <p>WhatsApp no deja adjuntar imágenes desde la página. Ya se abrió el chat con tu mensaje; ahora {canShare ? 'comparte' : 'descarga'} {files.length === 1 ? 'tu imagen' : `tus ${files.length} imágenes`} en su calidad original{count > files.length ? ' y la vista previa' : ''}{canShare ? ', y elige el chat de Mayordiz' : ''}.</p>
      <div className="send__actions">
        {canShare && <button type="button" className="btn btn--primary" onClick={share}>Compartir imágenes</button>}
        <button type="button" className={canShare ? 'btn btn--outline' : 'btn btn--primary'} onClick={download}>Descargar imágenes</button>
        <button type="button" className="btn btn--outline" onClick={onDone}>Ya las envié</button>
      </div>
      {status && <p role="status" className="send__status">{status}</p>}
    </div>
  );
}
