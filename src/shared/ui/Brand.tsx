import { LogoMark } from './LogoMark';
import './brand.css';

type BrandProps = { size?: 'sm' | 'md' | 'lg'; colored?: boolean; stacked?: boolean };

/** Logo: símbolo de la impresora + «MAYORDIZ» + recuadro «SUB». `stacked`: el texto pequeño debajo del símbolo. */
export function Brand({ size = 'md', colored = false, stacked = false }: BrandProps) {
  const mark = { sm: 30, md: 40, lg: 72 }[size];
  return (
    <span className={`brand brand--${size}${colored ? ' brand--colored' : ''}${stacked ? ' brand--stacked' : ''}`}>
      <LogoMark size={mark} className="brand__mark" />
      <span className="brand__text">
        <span className="brand__name">MAYORDIZ</span>
        <span className="brand__sub">SUB</span>
      </span>
    </span>
  );
}
