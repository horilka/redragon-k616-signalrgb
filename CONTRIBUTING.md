# Contribuir

Gracias por querer ayudar. Este plugin nace de investigación comunitaria y se mejora con reportes de hardware real.

## Reportar un teclado o un fallo

Abre un issue con el template **Device report** e incluye:

- Modelo exacto y layout (ISO/ANSI).
- Versión de SignalRGB y de Windows.
- Log de la consola del dispositivo (Devices → engranaje → Show Console).
- Qué esperabas y qué ocurrió.
- Qué teclas fallan si es un problema per-key.

## Pull requests

- Un cambio por PR, con una descripción breve del porqué.
- Prueba al menos la carga del plugin en SignalRGB antes de enviarlo.
- No incluyas binarios, instaladores ni archivos del software oficial de Redragon.
- Si añades soporte para un dispositivo, incluye VID/PID y el layout usado.

## Estilo

- JavaScript moderno, sin dependencias.
- Mantén la escritura a flash limitada y documentada: cualquier PR que añada escrituras por frame será rechazado.
- Comenta los offsets del protocolo que uses (con su fuente en `docs/PROTOCOLO.md`).
