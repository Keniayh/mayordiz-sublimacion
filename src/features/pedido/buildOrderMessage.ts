export type OrderForm = {
  kinds: string[];
  cantidad: string;
  fecha: string;
  tallas: string;
  uso: string;
  diseno: string;
  entrega: string;
  ciudad: string;
  direccion: string;
  nombre: string;
  presupuesto: string;
  detalles: string;
};

export const EMPTY_ORDER: OrderForm = {
  kinds: [], cantidad: '', fecha: '', tallas: '', uso: '', diseno: '', entrega: '',
  ciudad: '', direccion: '', nombre: '', presupuesto: '', detalles: ''
};

const clean = (v: string) => v.trim();

/** Arma el texto que llega por WhatsApp. Solo incluye lo que la persona llenó. */
export function buildOrderMessage(f: OrderForm): string {
  const lines = ['Hola, Mayordiz. Quiero cotizar un pedido de sublimación.'];
  if (f.kinds.length) lines.push(`Productos: ${f.kinds.join(', ')}`);
  if (clean(f.cantidad)) lines.push(`Cantidad: ${clean(f.cantidad)}`);
  if (f.kinds.includes('Camiseta') && clean(f.tallas)) lines.push(`Tallas: ${clean(f.tallas)}`);
  if (f.fecha) {
    const [y, m, d] = f.fecha.split('-');
    lines.push(`Lo necesito para: ${d && m && y ? `${d}/${m}/${y}` : f.fecha}`);
  }
  if (f.uso) lines.push(`Es para: ${f.uso}`);
  if (f.diseno) lines.push(`Diseño: ${f.diseno}`);
  if (f.entrega) lines.push(`Entrega: ${f.entrega}`);
  if (f.entrega === 'Envío a domicilio') {
    const dir = [clean(f.direccion), clean(f.ciudad)].filter(Boolean).join(', ');
    if (dir) lines.push(`Dirección: ${dir}`);
  }
  if (clean(f.presupuesto)) lines.push(`Presupuesto aproximado: ${clean(f.presupuesto)}`);
  if (clean(f.detalles)) lines.push(`Detalles: ${clean(f.detalles)}`);
  if (clean(f.nombre)) lines.push(`Mi nombre: ${clean(f.nombre)}`);
  return lines.join('\n');
}
