/**
 * Franja visual antes del probador: solo la foto de los productos, sin texto.
 * En celular la imagen queda más alta y se desliza de lado con el dedo.
 */
export function Collage() {
  return (
    <section className="collage" aria-label="Productos sublimados">
      <div className="collage__scroll" tabIndex={0} aria-label="Desliza para ver todos los productos">
        <img
          src={`${import.meta.env.BASE_URL}img/collage-productos.webp`}
          width={1586}
          height={672}
          loading="lazy"
          decoding="async"
          alt="Pocillo, camiseta, muñecos de tela, rompecabezas, reloj de pared y lámina de aluminio sublimados, con muestras de tinta cian, magenta, amarillo y negro"
        />
      </div>
    </section>
  );
}
