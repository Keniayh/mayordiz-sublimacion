const WORDS = ['CAMISETAS', 'POCILLOS', 'ROMPECABEZAS', 'LÁMINAS DE ALUMINIO', 'RELOJES'];

export function Ribbon() {
  const loop = [...WORDS, ...WORDS];
  return (
    <div className="ribbon" aria-hidden="true">
      <div className="ribbon__track">
        {loop.map((w, i) => <span key={i}>{w}<b>✕</b></span>)}
      </div>
    </div>
  );
}
