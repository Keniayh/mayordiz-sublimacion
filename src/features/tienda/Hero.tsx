export function Hero() {
  return (
    <section id="inicio" className="hero">
      <div className="wrap hero__row">
        <div className="hero__copy">
          <p className="eyebrow in1">SUBLIMACIÓN · GIRÓN · ENVÍOS A TODO COLOMBIA</p>
          <h1 className="hero__title in2">Tu diseño.<br />Donde quieras.</h1>
          <p className="hero__lead in3">Camisetas, pocillos, rompecabezas, láminas de aluminio y relojes con tu foto o tu arte. Súbelo, mira cómo queda y pídelo por WhatsApp.</p>
          <div className="hero__ctas in4">
            <a href="#probador" className="btn btn--lg btn--primary">Probar mi diseño</a>
            <a href="#catalogo" className="btn btn--lg btn--outline-primary">Ver catálogo</a>
          </div>
        </div>
        <div className="hero__art in5" aria-hidden="true">
          <div className="sheet">
            <div className="sheet__print"><span>TU<br />ARTE</span></div>
            <Cross className="sheet__mark sheet__mark--l" />
            <Cross className="sheet__mark sheet__mark--r" />
            <div className="sheet__bars"><span /><span /><span /><span /></div>
            <span className="sheet__caption">C · M · Y · K — PAPEL DE SUBLIMACIÓN</span>
          </div>
        </div>
      </div>
    </section>
  );
}

function Cross({ className }: { className: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className}>
      <circle cx="12" cy="12" r="7" fill="none" stroke="#1F1C2B" strokeWidth="1.4" />
      <path d="M12 0v24M0 12h24" stroke="#1F1C2B" strokeWidth="1.4" />
    </svg>
  );
}
