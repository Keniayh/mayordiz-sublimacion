import { SITE, instagramUrl } from '@/shared/config/site';
import { whatsappLink } from '@/shared/lib/whatsapp';
import { InstagramIcon, WhatsAppIcon } from '@/shared/ui/icons';
import { Brand } from '@/shared/ui/Brand';

export function Footer() {
  return (
    <footer>
      <div className="wrap foot">
        <div className="foot__brand">
          <Brand size="sm" />
          <span>Girón, Santander · Envíos a todo Colombia</span>
        </div>
        <div className="foot__links">
          <a href={whatsappLink()} target="_blank" rel="noopener" aria-label="WhatsApp" className="foot__round" style={{ color: '#128C4A' }}><WhatsAppIcon /></a>
          <a href={instagramUrl} target="_blank" rel="noopener" aria-label="Instagram" className="foot__round" style={{ color: 'var(--primary)' }}><InstagramIcon /></a>
          <a href={SITE.pijamasUrl} target="_blank" rel="noopener" aria-label="Ver la tienda de pijamas Confecciones Mayordiz" className="foot__pill">
            <img src={`${import.meta.env.BASE_URL}img/logo-pijamas.webp`} alt="" width={72} height={49} />
            <span>Ver pijamas</span>
          </a>
        </div>
        <a href={`${import.meta.env.BASE_URL}panel/index.html`} className="foot__access">Acceso</a>
      </div>
      <div className="foot__credit">
        <p>Página web hecha por <a href={SITE.nuvikaUrl} target="_blank" rel="noopener">Nuvika</a> · páginas web para tu negocio</p>
      </div>
    </footer>
  );
}
