# Conectar la tienda de sublimación con Supabase

Se usa el **mismo proyecto de Supabase** de la tienda de pijamas (`kanrvbdibwfwsqzbcsui`) y la **misma cuenta administradora** (`confecciones.mayoridiz@gmail.com`).
Hay que hacerlo **una sola vez** y toma unos 2 minutos.

## Paso único: crear las tablas de sublimación

1. Entra a [supabase.com/dashboard](https://supabase.com/dashboard) con la cuenta de Mayordiz y abre el proyecto **mayordiz**.
2. Ve a **SQL Editor → New query**.
3. Copia todo el contenido de [`supabase/migrations/sub_001_sublimacion.sql`](../supabase/migrations/sub_001_sublimacion.sql), pégalo y dale **Run**.
4. Debe terminar con «Success. No rows returned».

Este archivo:
- **solo crea cosas nuevas**: las tablas `sub_products` y `sub_product_images`, y el espacio de fotos `sub-photos`;
- **no modifica nada de la tienda de pijamas**: ni sus tablas, ni sus fotos, ni sus reglas;
- se puede ejecutar otra vez sin dañar nada.

## Paso 2: categorías nuevas

Para poder crear categorías desde el panel, ejecuta también [`supabase/migrations/sub_002_categorias.sql`](../supabase/migrations/sub_002_categorias.sql) de la misma forma (SQL Editor → New query → Run). Sin este paso el panel funciona con las 5 categorías de siempre.

## Probar

1. Abre el panel: <https://keniayh.github.io/mayordiz-sublimacion/panel/index.html> (o el enlace «Acceso» al pie de la tienda).
2. Entra con el correo y la contraseña de la administradora de pijamas.
3. Agrega un producto con foto y guárdalo. Debe aparecer en el catálogo de la tienda al recargarla.

Mientras no haya productos reales (o si Supabase no responde), la tienda muestra los productos de ejemplo con el aviso «Productos de ejemplo».

## Qué se puede hacer desde este panel

| | Sublimación | Pijamas |
|---|---|---|
| Ver la lista con foto y estado | ✓ | ✓ |
| Marcar agotado / Ya hay de nuevo | ✓ | ✓ |
| Archivar / Volver a mostrar (con Deshacer) | ✓ | ✓ |
| Crear y editar (fotos, precio, detalles, probador) | ✓ | En su propio panel (`mayordiz.netlify.app/admin/`) |

## Seguridad

- En el sitio solo va la clave **publishable** (`sb_publishable_…`), que es pública por diseño.
- Las reglas RLS hacen que el público solo **lea** lo publicado y que **solo la administradora** pueda escribir o subir fotos.
- La clave **secret** nunca va en el código.
