import './brand.css';

type BrandProps = { size?: 'sm' | 'md' | 'lg'; colored?: boolean };

/** Logotipo provisional: «MAYORDIZ» + recuadro «SUB». Se reemplaza cuando llegue el logo de Adriana. */
export function Brand({ size = 'md', colored = false }: BrandProps) {
  return (
    <span className={`brand brand--${size}${colored ? ' brand--colored' : ''}`}>
      <span className="brand__name">MAYORDIZ</span>
      <span className="brand__sub">SUB</span>
    </span>
  );
}
