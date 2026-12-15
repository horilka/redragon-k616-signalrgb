# Changelog

Todas las versiones notables de este proyecto.

## [Unreleased]

### Cambiado
- Los cambios manuales del panel se aplican al instante y no consumen la cuota automática. La cuota (20 escrituras, 3 s) aplica solo al `Auto sync` y al refresco per-key.
- El brillo ajusta también el nivel global, que escala el modo per-key.

## [0.1.0] - 2026-12-15

### Añadido
- Plugin de usuario de SignalRGB para el Redragon K616 Fizz Pro (`258A:0049`).
- Layouts ISO (62 teclas, por defecto) y ANSI (61 teclas), con su mapa de LEDs.
- Control de escena, color, brillo y velocidad del firmware con presupuesto de escrituras a flash.
- Color exacto por RGB a través del bloque de paleta `b8`.
- Captura per-key del canvas (bloque `bc`) y refresco automático opcional (riesgo alto).
- Sincronización automática del color del canvas con histéresis.
- Documentación bilingüe, notas de protocolo y template de reporte de dispositivos.

### Seguridad
- Límite de 20 escrituras por sesión y mínimo 3 s entre escrituras.
- El refresco automático per-key está desactivado por defecto y limitado a 4 por sesión.
- Las escenas del firmware son la opción menos riesgosa (1 escritura por cambio).
