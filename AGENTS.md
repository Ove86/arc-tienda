# Guía del proyecto

## Propósito

Aplicación Next.js para registrar ventas y gastos de una tienda en Supabase, y consultar resúmenes por periodo, productos y métodos de pago.

## Estructura

- `src/pages/`: páginas de Next.js Pages Router y vistas de ventas, gastos y resúmenes.
- `src/components/`: formularios, paneles y componentes reutilizables de la interfaz.
- `src/lib/supabaseClient.js`: cliente compartido de Supabase.
- `src/styles/globals.css`: estilos globales; la interfaz utiliza Tailwind CSS.

## Datos y persistencia

- Ventas se guardan en `VENTAS_REALIZADAS`; gastos, en `GASTOS_REALIZADOS`. Los catálogos incluyen `PRODUCTOS`, `GASTOS` y `FORMAS_PAGO`.
- Respeta los nombres existentes de tablas y columnas y comprueba todos los usos de una columna antes de cambiarlos.
- Supabase es la fuente de verdad. Comprueba los errores devueltos por sus operaciones y no muestres éxito si no se modificó el registro esperado.
- No supongas ni cambies el esquema o las políticas RLS sin verificar la configuración correspondiente en Supabase.
- La app necesita `NEXT_PUBLIC_SUPABASE_URL` y una clave pública (`NEXT_PUBLIC_SUPABASE_ANON_KEY`, o la alternativa existente `NEXT_PUBLIC_SUPABASE_KEY`). No incluyas claves en el código ni en los cambios.

## Desarrollo y comprobaciones

- `npm run dev`: iniciar el servidor de desarrollo.
- `npm run build`: comprobar la compilación de producción.
- `npm run lint`: ejecutar el script de lint definido en `package.json`.
- No hay una suite de pruebas configurada actualmente; añade o ejecuta comprobaciones enfocadas al comportamiento que se cambie.

## Criterios para cambios

- Mantén coherentes el registro, la edición, el borrado y la visualización de ventas y gastos.
- Valida entradas antes de convertirlas a números o fechas y conserva los formatos que esperan las columnas existentes.
- Conserva el patrón del proyecto: JavaScript/React en componentes y páginas, módulos compartidos en `src/lib/` y clases Tailwind para estilos.
