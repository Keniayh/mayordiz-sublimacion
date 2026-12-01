/** Pantalla de carga: el logo se pone en registro como una impresión C·M·Y. Desaparece sola a los 1,9 s. */
export function Splash() {
  return (
    <div className="splash" aria-hidden="true">
      <div className="splash__logo">
        <div className="splash__word">
          <span className="splash__c">MAYORDIZ</span>
          <span className="splash__m">MAYORDIZ</span>
        </div>
        <span className="splash__sub">SUB</span>
      </div>
      <div className="splash__foot">
        <span>SUBLIMACIÓN</span>
        <div className="splash__track"><span /></div>
      </div>
    </div>
  );
}
