export type ProbadorId = 'camiseta' | 'pocillo' | 'rompecabezas' | 'aluminio' | 'led' | 'pared' | 'muneco';

export type Slot = { id: string; label: string; rot?: number; short?: string };

export type ProbadorProduct = {
  id: ProbadorId;
  label: string;
  /** «esta camiseta», «este pocillo»: se usa en los textos y el mensaje. */
  name: string;
  slots: Slot[];
  tip: string;
  initialRot: number;
};

export const PRODUCTS: ProbadorProduct[] = [
  {
    id: 'camiseta', label: 'Camiseta', name: 'esta camiseta', initialRot: -20,
    slots: [{ id: 'frente', label: 'Frente', rot: 0 }, { id: 'espalda', label: 'Espalda', rot: 180 }],
    tip: 'La sublimación funciona en tela de poliéster blanca o de color claro. En telas oscuras el diseño no se ve.'
  },
  {
    id: 'pocillo', label: 'Pocillo', name: 'este pocillo', initialRot: -30,
    slots: [{ id: 'ladoA', label: 'Lado A', rot: 0 }, { id: 'ladoB', label: 'Lado B', rot: 180 }],
    tip: 'El diseño rodea el pocillo: lado A a un lado del asa y lado B al otro. Elige el color del interior y del asa.'
  },
  {
    id: 'rompecabezas', label: 'Rompecabezas', name: 'este rompecabezas', initialRot: -14,
    slots: [{ id: 'unica', label: 'Diseño' }],
    tip: 'Las fotos con mucho detalle y color son más divertidas de armar.'
  },
  {
    id: 'aluminio', label: 'Lámina de aluminio', name: 'esta lámina de aluminio', initialRot: -18,
    slots: [{ id: 'unica', label: 'Diseño' }],
    tip: 'Ideal para cuadros y placas: los colores quedan brillantes sobre el metal.'
  },
  {
    id: 'led', label: 'Reloj LED', name: 'este reloj LED', initialRot: -36,
    slots: [{ id: 'arriba', label: 'Arriba', rot: -36 }, { id: 'izquierda', label: 'Lado izquierdo', short: 'Izquierda', rot: 60 }, { id: 'derecha', label: 'Lado derecho', short: 'Derecha', rot: -60 }],
    tip: 'El cubo cambia de color y lleva 3 fotos: arriba y en los dos lados. La pantalla va al frente.'
  },
  {
    id: 'pared', label: 'Reloj de pared', name: 'este reloj de pared', initialRot: -16,
    slots: [{ id: 'unica', label: 'Diseño' }],
    tip: 'Reloj redondo de vidrio con tu foto de fondo.'
  },
  {
    id: 'muneco', label: 'Muñeco', name: 'este muñeco', initialRot: -25,
    slots: [{ id: 'frente', label: 'Frente', rot: 0 }, { id: 'espalda', label: 'Espalda', rot: 180 }],
    tip: 'Muñeco de tela de 10 o 15 cm con borde blanco cosido. Queda mejor con una imagen de cuerpo entero sin fondo (PNG); si el fondo es de un solo color, se quita solo.'
  }
];

export type PlushSize = '10' | '15';

export const MUG_WRAP_SLOT: Slot = { id: 'completa', label: 'Imagen alrededor' };
export const MUG_WRAP_TIP = 'La imagen rodea todo el pocillo, de un lado del asa al otro. Funciona mejor con imágenes anchas, como un paisaje o una foto panorámica.';

export type Orientation = 'horizontal' | 'vertical';
export type MugMode = 'lados' | 'completa';
