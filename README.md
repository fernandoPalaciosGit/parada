# Parada

Botón que se mantiene pulsado mientras una cuenta baja del 10 al 1 y la pantalla se calma. Al terminar propone llamar, escribir o apagar el móvil.

- `pnpm dev`, `pnpm test`, `pnpm lint`, `pnpm build`
- Dos modalidades con la misma cuenta y los mismos textos: el ojo (`src/ojo/`) y la flor (`src/flor/`). La cinta de la esquina cambia de una a otra y el navegador lo recuerda (`parada:modo`); la primera vez sale la flor.
- Los iconos se generan con `scripts/iconos.html`, que usa la misma flor que la app.
- Compartir (`src/compartir/`): la pantalla es una pegatina con la esquina gastada; al tirar de ella sale el QR. Al acabar la cuenta con la flor, un pétalo se lanza a otra persona: abre `/petalo`, la misma página con otra vista previa, que se genera al compilar. La imagen sale de `scripts/petalo.html`.
- Los datos se guardan solo en el navegador (`parada:seguimiento`). No cambiar la clave.

## Buscadores y asistentes de IA

`src/Entrada.tsx` se escribe en el HTML al compilar, porque muchos robots no ejecutan JavaScript; la app lo sustituye al arrancar. Título, descripción y datos estructurados están en `index.html`; los permisos, en `public/robots.txt`; el resumen para asistentes, en `public/llms.txt`.
