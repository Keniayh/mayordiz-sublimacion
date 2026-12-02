# Mayordiz Sublimación

Tienda web de sublimación de **Confecciones Mayordiz** (Girón, Santander): camisetas, pocillos, rompecabezas, láminas de aluminio y relojes con la foto o el diseño de cada cliente.

La persona sube su imagen, la ve puesta en el producto **en 3D** (puede girarlo) y manda el pedido por WhatsApp. Incluye un panel sencillo para que la dueña administre los productos sin conocimientos técnicos.

> Estado: **versión 0.2.** Conectada a Supabase. Falta ejecutar una vez la migración de sublimación (ver [docs/CONFIGURAR-SUPABASE.md](docs/CONFIGURAR-SUPABASE.md)); mientras tanto la tienda muestra productos de ejemplo.

## Qué tiene

**Tienda (`/`)**
- Pantalla de carga con el logo «en registro» de impresión (C · M · Y).
- Catálogo con filtros por categoría y paginación: 12 por página en computador y 6 en celular.
- Ficha del producto en ventana emergente: galería, medidas, material, precio, «Probar con mi diseño» y «Pedir este producto».
- **Probador 3D**: camiseta (frente y espalda), pocillo (lado A y lado B, o una imagen alrededor; interior y asa en blanco o en cualquier color), rompecabezas y lámina de aluminio (horizontal o vertical), reloj LED de 3 fotos, reloj de pared en vidrio con la hora real y muñeco de tela de 10 o 15 cm (la silueta sale de la imagen, con borde blanco cosido y relleno; si la foto trae un fondo liso, se quita solo). Las imágenes **no salen del navegador**: la vista previa se hace en el dispositivo de la persona.
- Formulario de pedido con campos opcionales, que arma el mensaje de WhatsApp en vivo.
- Menú de hamburguesa en celular, enlaces externos en pestaña nueva y enlace a la tienda de pijamas.

**Panel (`/panel/`)**
- Entrada, lista de productos con dos tiendas (Sublimación / Pijamas), filtros, búsqueda, «Marcar agotado», «Archivar» con confirmación y «Deshacer».
- Formulario por pasos para crear o editar un producto: fotos, nombre, precio, detalles, modelo del probador y dónde se ve.
- Ventana para quitar el fondo de las fotos (por ahora solo la interfaz).

## Tecnología

| Parte | Herramienta |
|---|---|
| Interfaz | React 19 + TypeScript |
| Empaquetado | Vite 8 (dos páginas: tienda y panel) |
| 3D | three.js, @react-three/fiber y @react-three/drei |
| Rutas del panel | react-router (con `#`, funciona en cualquier hosting estático) |
| Datos | Supabase (supabase-js): el mismo proyecto de la tienda de pijamas, con tablas `sub_*` separadas y RLS |
| Hosting | GitHub Pages (se publica solo al subir a `main`): https://keniayh.github.io/mayordiz-sublimacion/ |

## Estructura: vertical slices

Cada funcionalidad vive en su propia carpeta, con sus pantallas, su lógica, sus estilos y su acceso a datos. Para cambiar el catálogo solo se toca `features/catalogo`, y lo mismo con cada funcionalidad.

```
src/
├─ app/                    # punto de entrada de la tienda
│  (shared/lib/supabase.ts) # cliente de Supabase
├─ shared/                 # lo que usan todas las funcionalidades
│  ├─ config/site.ts       # WhatsApp, Instagram, enlaces (un solo lugar)
│  ├─ lib/                 # utilidades (mensaje de WhatsApp, media queries)
│  ├─ styles/              # paleta «Imprenta suave» y estilos base
│  └─ ui/                  # logo, íconos, ventana emergente
├─ features/
│  ├─ tienda/              # página: portada, cinta, secciones, pie
│  ├─ catalogo/            # productos, filtros, paginación · api.ts ← Supabase
│  ├─ ficha-producto/      # ventana con el detalle del producto
│  ├─ pedido/              # formulario y mensaje de WhatsApp
│  └─ probador/            # probador 3D
│     ├─ models/           # un archivo por producto (Mug, Tee, Puzzle…)
│     ├─ scene/            # estudio: luces, reflejos y sombra
│     └─ lib/              # texturas desde canvas, imágenes subidas, mensaje
└─ panel/
   ├─ app/                 # punto de entrada y rutas del panel
   ├─ shared/              # encabezado del panel
   └─ features/
      ├─ acceso/           # inicio de sesión · auth.ts ← Supabase Auth
      ├─ productos/        # lista · api.ts ← Supabase
      └─ editar-producto/  # crear y editar
```

El probador 3D se carga aparte (`lazy`), así que la página abre rápido y three.js solo se descarga cuando se llega a esa sección.

## Cómo correrlo

Se necesita Node.js 20 o superior.

```bash
npm install
npm run dev        # http://localhost:5173  (panel: /panel/)
npm run build      # genera dist/
npm run preview    # sirve dist/ para revisarlo
npm run typecheck  # revisa los tipos de TypeScript
```

## Supabase

- **Tablas propias:** `sub_products`, `sub_product_images` y el bucket `sub-photos` ([migración](supabase/migrations/sub_001_sublimacion.sql)). No se toca nada de la tienda de pijamas.
- **Administradora:** la misma de pijamas (`public.admins` y `public.is_admin()`).
- **Tienda:** lee solo lo publicado. Si no responde en 6 s o aún no hay productos, muestra los de ejemplo.
- **Panel:** inicio de sesión con Supabase Auth. Crea y edita productos de sublimación, y sube las fotos reducidas a 1600 px en WebP. En pijamas solo cambia el estado: visible, agotado o archivado.
- **Configuración:** URL y clave publishable en `src/shared/lib/supabase.ts`, con la opción de cambiarlas por `.env`.
- **Pasos para dejarlo funcionando:** [docs/CONFIGURAR-SUPABASE.md](docs/CONFIGURAR-SUPABASE.md).

La tienda de pijamas no se modifica.

## Créditos

- **Cliente:** Confecciones Mayordiz, de Adriana.
- **Desarrollo:** [Nuvika](https://nuvika.netlify.app/), páginas web para tu negocio.
- **Asistencia con IA:** Claude (Anthropic), modelo Claude Opus 5.5.
  - Prototipo visual en un lienzo de diseño de Claude: paletas de color, pantallas de la tienda y del panel.
  - Código de esta versión: estructura por vertical slices y modelos 3D.
  - Claude in Chrome, la extensión que usa el navegador, para trabajar con Netlify en la tienda de pijamas.
  - Skill propia de modelado 3D con three.js, creada a partir de lo aprendido en este proyecto.
- **Logo:** idea de Kenia (la M con la S de vapor dentro de una impresora), dibujado en vector con Claude. Archivos en `public/img/simbolo-impresora.svg` e `icono.svg`; los íconos anteriores quedaron en `public/img/anterior/`.
- **Modelo 3D de la camiseta:** `public/models/shirt_baked.glb`, diseño de Anderson Mancini y Paul Henschel. Se tomó del repositorio [Starklord17/threejs-t-shirt](https://github.com/Starklord17/threejs-t-shirt), que tiene licencia MIT (© 2023 MaxSM).
- **Modelo 3D del pocillo:** `public/models/mug.glb` (8,2 × 9,5 cm, piezas Body, Inside y Handle), del repositorio [themarkstudio/free-3d-mockup-templates](https://github.com/themarkstudio/free-3d-mockup-templates), con licencia CC0 1.0 (dominio público). Copia de la licencia en `public/models/LICENSE-mug.txt`.
- **Librerías de código abierto:** [three.js](https://threejs.org/) (MIT), [pmndrs](https://github.com/pmndrs) con react-three-fiber y drei (MIT), React (MIT), Vite (MIT) y react-router (MIT).
- **Tipografías:** Anton, Archivo y JetBrains Mono, de Google Fonts (SIL Open Font License).

© 2026 Confecciones Mayordiz. Todos los derechos reservados sobre la marca y el contenido.
