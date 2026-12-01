import { joinY, lowerFirst } from '@/shared/lib/whatsapp';
import type { Orientation, ProbadorProduct } from '../products';

type Input = {
  product: ProbadorProduct;
  filledSlots: string[];
  multi: boolean;
  same: boolean;
  wrapAll: boolean;
  mugInner: string;
  orientation?: Orientation;
};

const INNER_NAMES: Record<string, string> = { '#FFFFFF': 'blanco' };

export function innerColorName(hex: string) {
  return INNER_NAMES[hex] ?? `el color ${hex.toUpperCase()}`;
}

export function isNamedInner(hex: string) {
  return hex in INNER_NAMES;
}

export function buildTryOnMessage({ product, filledSlots, multi, same, wrapAll, mugInner, orientation }: Input): string {
  const article = product.name.startsWith('este ') ? 'un ' : 'una ';
  const what = article + product.name.replace(/^est[ae] /, '');
  const filled = filledSlots.map(lowerFirst);
  let detail: string;
  if (wrapAll) detail = filled.length ? ' con una imagen alrededor de todo el pocillo' : ' con mi diseño alrededor de todo el pocillo';
  else if (multi) detail = same ? ' con la misma imagen en todas las caras' : filled.length ? ` con diseño (${joinY(filled)})` : ' con mi diseño';
  else detail = ' con mi diseño';
  const inner = product.id === 'pocillo' ? ` (interior y asa en ${innerColorName(mugInner)})` : '';
  const orient = orientation ? `, en ${orientation}` : '';
  const files = multi && !same ? 'las imágenes' : 'la imagen';
  return `Hola, Mayordiz. Quiero sublimar ${what}${detail}${inner}${orient}. Ya les envío ${files} por aquí.`;
}
