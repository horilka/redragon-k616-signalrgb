# Security Policy

## Versiones soportadas

| Versión | Soporte |
| --- | --- |
| 0.1.x | ✅ |

## Reportar una vulnerabilidad

Usa la pestaña **Security → Report a vulnerability** del repositorio en GitHub (Security Advisory privado). No abras un issue público para problemas de seguridad.

Incluye, si puedes:

- Versión del plugin y de SignalRGB.
- Versión de Windows.
- Pasos para reproducirlo.
- Log de la consola del dispositivo (sin datos personales).
- Impacto que crees que tiene.

## Alcance

- **Sí**: código del plugin, manejo de paquetes HID, validación de datos leídos del teclado, límites de escritura.
- **No**: firmware del teclado o de SignalRGB, ni el desgaste de la memoria flash. El desgaste por escrituras es un riesgo conocido del hardware y está documentado en el README; no se trata como vulnerabilidad.

## Buenas prácticas para usuarios

- Instala solo desde este repositorio o desde la release oficial.
- Revisa `tools/install.ps1` antes de ejecutarlo si usas el instalador de una línea.
- Mantén los límites de escritura por defecto.
