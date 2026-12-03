import { useCallback, useState } from 'react';
import { CatalogSection, getCategory, type Product } from '@/features/catalogo';
import { ProductDetail } from '@/features/ficha-producto';
import { OrderDialog } from '@/features/pedido';
import { ProbadorSection, type ProbadorId } from '@/features/probador';
import { Splash } from './Splash';
import { Header } from './Header';
import { Hero } from './Hero';
import { Collage } from './Collage';
import { Ribbon } from './Ribbon';
import { WhySection, WorksSection } from './InfoSections';
import { OrderCta } from './OrderCta';
import { Footer } from './Footer';
import './tienda.css';

const KIND_BY_MODEL: Record<string, string> = {
  camiseta: 'Camiseta', pocillo: 'Pocillo', rompecabezas: 'Rompecabezas', aluminio: 'Lámina de aluminio', led: 'Reloj LED', pared: 'Reloj de pared', muneco: 'Muñeco'
};

/** Página de la tienda: une las secciones y las dos ventanas emergentes (ficha y pedido). */
export function StorePage() {
  const [detail, setDetail] = useState<Product | null>(null);
  const [order, setOrder] = useState<{ kinds: string[] } | null>(null);
  const [tryReq, setTryReq] = useState<{ id: ProbadorId; nonce: number } | null>(null);

  const openOrder = useCallback(() => setOrder({ kinds: [] }), []);
  const closeOrder = useCallback(() => setOrder(null), []);
  const closeDetail = useCallback(() => setDetail(null), []);

  return (
    <div className="store">
      <Splash />
      <Header onOrder={openOrder} />
      <main>
        <Hero />
        <Ribbon />
        <CatalogSection onOpen={setDetail} />
        <Collage />
        <section id="probador" className="block probador-block">
          <div className="wrap probador-block__inner">
            <div className="probador-block__head">
              <p className="eyebrow">PROBADOR EN VIVO · 3D</p>
              <h2 className="h-section">Sube tu imagen y míralo puesto</h2>
              <p>La foto no sale de tu celular: la vista previa se hace aquí mismo. Cuando te guste, la envías por WhatsApp.</p>
            </div>
            <ProbadorSection request={tryReq} />
          </div>
        </section>
        <WhySection />
        <WorksSection />
        <OrderCta onOrder={openOrder} />
      </main>
      <Footer />

      {detail && (
        <ProductDetail
          product={detail}
          onClose={closeDetail}
          onOrder={(p) => { setDetail(null); setOrder({ kinds: KIND_BY_MODEL[p.model] ? [KIND_BY_MODEL[p.model]] : [getCategory(p.category).label] }); }}
          onTry={(p) => {
            setDetail(null);
            if (p.model !== 'ninguno') setTryReq({ id: p.model, nonce: Date.now() });
            requestAnimationFrame(() => document.getElementById('probador')?.scrollIntoView({ behavior: 'smooth', block: 'start' }));
          }}
        />
      )}
      {order && <OrderDialog onClose={closeOrder} initialKinds={order.kinds} />}
    </div>
  );
}
