/**
 * Símbolo de Mayordiz Sublimación: una impresora magenta con una M blanca
 * cuya V es una S de vapor cian (con su sombra amarilla de impresión) y la hoja impresa saliendo.
 * `variant="icon"`: solo la M y la S en el cuadro magenta, para tamaños muy pequeños.
 */
const S = 'M64 84 C 62 66, 82 60, 86 76 C 90 94, 90 124, 100 124 C 112 124, 124 96, 136 84';

function MS({ dy }: { dy: number }) {
  return (
    <g transform={`translate(0 ${dy})`}>
      <path d="M62 144 C 58 124, 58 106, 64 92" fill="none" stroke="#FFFFFF" strokeWidth="22" strokeLinecap="round" />
      <path d="M138 144 C 142 124, 142 106, 136 92" fill="none" stroke="#FFFFFF" strokeWidth="22" strokeLinecap="round" />
      <path d={S} fill="none" stroke="#FFE600" strokeWidth="18" strokeLinecap="round" strokeLinejoin="round" transform="translate(4 4)" />
      <path d={S} fill="none" stroke="#00A8E8" strokeWidth="18" strokeLinecap="round" strokeLinejoin="round" />
    </g>
  );
}

type Props = { size?: number; variant?: 'printer' | 'icon'; className?: string };

export function LogoMark({ size = 40, variant = 'printer', className }: Props) {
  return (
    <svg viewBox="0 0 200 200" width={size} height={size} className={className} aria-hidden="true" focusable="false">
      {variant === 'printer' ? (
        <>
          <rect x="12" y="14" width="176" height="138" rx="32" fill="#D1006F" />
          <circle cx="166" cy="36" r="6" fill="#FFE600" />
          <rect x="36" y="140" width="128" height="10" rx="5" fill="#1F1C2B" opacity=".3" />
          <path d="M48 145 H152 V184 a6 6 0 0 1 -6 6 H54 a6 6 0 0 1 -6 -6 Z" fill="#FFFFFF" stroke="#D6D2E2" strokeWidth="3" />
          <rect x="60" y="160" width="80" height="6" rx="3" fill="#00A8E8" />
          <rect x="60" y="172" width="56" height="6" rx="3" fill="#FFE600" />
          <MS dy={-18} />
        </>
      ) : (
        <>
          <rect width="200" height="200" rx="46" fill="#D1006F" />
          <MS dy={-8} />
          <rect x="44" y="164" width="112" height="12" rx="6" fill="#FFFFFF" opacity=".9" />
        </>
      )}
    </svg>
  );
}
