import { instagramUrl } from '@/shared/config/site';
import { whatsappLink } from '@/shared/lib/whatsapp';
import { InstagramIcon, WhatsAppIcon } from '@/shared/ui/icons';

export function OrderCta({ onOrder }: { onOrder: () => void }) {
  return (
    <section id="pedido" className="block">
      <div className="wrap cta">
        <div className="cta__copy">
          <h2 className="cta__title">¿Lo hacemos?</h2>
          <p className="cta__lead">Cuéntanos qué necesitas en un minuto y te decimos si se puede hacer, cuánto vale y para cuándo está.</p>
          <p className="cta__where">Girón y área metropolitana · Envíos a todo Colombia</p>
        </div>
        <div className="cta__actions">
          <button type="button" className="btn btn--primary cta__main" onClick={onOrder}>Armar mi pedido</button>
          <div className="cta__social">
            <a href={whatsappLink()} target="_blank" rel="noopener" className="btn btn--ghost-white"><span style={{ color: '#128C4A', display: 'flex' }}><WhatsAppIcon /></span>WhatsApp</a>
            <a href={instagramUrl} target="_blank" rel="noopener" className="btn btn--ghost-white"><span style={{ color: 'var(--primary)', display: 'flex' }}><InstagramIcon /></span>Instagram</a>
          </div>
        </div>
      </div>
    </section>
  );
}
