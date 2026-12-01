const WHY = [
  ['01', '#0072AE', 'No se pela ni se cuartea', 'La tinta se funde dentro del material con calor. No queda una capa encima que se levante con el uso.'],
  ['02', '#D1006F', 'Calidad de foto', 'Degradados, retratos y colores vivos. Si se ve bien en tu pantalla, se ve bien impreso.'],
  ['03', '#7A5F00', 'Regalos, eventos y negocios', 'Cumpleaños, grados, equipos, uniformes o mercancía con tu marca. Cuéntanos la cantidad y te cotizamos.']
];

export function WhySection() {
  return (
    <section className="block">
      <div className="wrap why">
        {WHY.map(([n, color, title, text]) => (
          <div key={n} className="why__item">
            <span className="why__n" style={{ color }}>{n}</span>
            <h3>{title}</h3>
            <p>{text}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

export function WorksSection() {
  return (
    <section className="block">
      <div className="wrap works">
        <h2 className="h-section">Trabajos recientes</h2>
        <div className="works__grid">
          {[1, 2, 3, 4].map((n) => <div key={n} className="works__ph"><span>[FOTO DE TRABAJO]</span></div>)}
        </div>
      </div>
    </section>
  );
}
