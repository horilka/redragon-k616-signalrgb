# Protocolo USB del Redragon K616 Fizz Pro

Investigación comunitaria, no documentación oficial. La información confirmada
proviene de capturas USB del software oficial y pruebas en hardware, publicadas
por FizzControl (Creez32) y resumidas aquí.

## Identificación

| Dato | Valor |
| --- | --- |
| VID / PID | `0x258A` (SinoWealth) / `0x0049` |
| Chip | SinoWealth SH68F90A |
| Configuración | Solo por cable USB |

Windows expone varias colecciones HID:

| Colección | Página de uso | Qué es |
| --- | --- | --- |
| `MI_00` | `0x01` / teclado | Teclado normal |
| `MI_01 COL01` | `0x01` / sistema | Control de sistema |
| `MI_01 COL02` | `0x0C` / consumer | Multimedia |
| `MI_01 COL03` | `0xFF00` | Avisos del fabricante (Fn) |
| `MI_01 COL05` | `0xFF00` | **Comandos**: feature report 5, 6 bytes |
| `MI_01 COL06` | `0xFF00` | **Datos**: feature report 6, 1032 bytes |

El plugin usa COL05 para el comando de lectura y COL06 para leer/escribir bloques de datos.

## Leer y escribir bloques

Leer:

1. `SET_FEATURE` en COL05: `05 <cmd|0x80> <bloque> 00 00 00`
2. Esperar ~30 ms.
3. `GET_FEATURE` reporte 6 en COL06.

Escribir (un solo `SET_FEATURE` en COL06):

```text
06 <cmd> <bloque> 00 40 00 00 00  <1024 bytes de datos>
```

| Bloque | cmd escritura | cmd lectura | Contenido |
| --- | --- | --- | --- |
| `b6` | `03` | `83` | Configuración (efecto, brillo, velocidad) |
| `d4` | `04` | `84` | Tabla de teclas |
| `b8` | `08` | `88` | Paletas de los efectos |
| `bc` | `09` | `89` | Colores por tecla (perfiles) |
| `c0` | `09` | `89` | Colores por tecla (continuación) |

Las escrituras se aplican en ~10 ms y **sobreviven a desenchufar el teclado**: se graban en flash.

## Configuración (`b6`)

Índices sobre el buffer completo, header incluido. Al escribir, el byte 1 debe ser `0x03`.

> Observado en una unidad real: el header leído es `06 83 b6 00 00 00 00 00`
> (byte 4 = `00`, no `40` como en la captura original). Por eso el plugin reutiliza
> el buffer leído como plantilla y solo cambia el byte 1 a `0x03`.

| Byte | Significado |
| --- | --- |
| 14-15 | Firma `5a a5` |
| 20 | Perfil de colores por tecla que muestra la escena 21 |
| 21 | **Escena / efecto**, de 1 a 21 |
| 22 | `0x20`-`0x24` (nivel global) |
| `36 + 2·m` | **Color** de la escena `m` (1 a 20) |
| `37 + 2·m` | `(velocidad << 4) \| brillo`, cada uno 0-4 |
| 78-79 | Firma `5a a5` |

Valores de color: `0` rojo, `1` azul, `2` verde, `3` amarillo, `4` magenta,
`5` cian, `6` blanco, `7` multicolor de fábrica.

## Escenas del firmware

| # | Nombre | # | Nombre | # | Nombre |
| --- | --- | --- | --- | --- | --- |
| 1 | Fixed on | 8 | Stars twinkle | 15 | Rotating windmill |
| 2 | Respire | 9 | Shadow disappear | 16 | Colorful waterfall |
| 3 | Rainbow | 10 | Retro snake | 17 | Blossoming |
| 4 | Flash away | 11 | Neon stream | 18 | Rotating storm |
| 5 | Raindrops | 12 | Reaction | 19 | Collision |
| 6 | Rainbow wheel | 13 | Sine wave | 20 | Perfect |
| 7 | Ripples shining | 14 | Retinue scanning | 21 | Game mode (per-key) |

## Por qué no usamos animaciones por frame

La escritura de luces va a flash. Un efecto de SignalRGB a 30-60 fps escribiría
miles de veces por minuto y agotaría la memoria del teclado. Por eso el plugin
configura una escena del firmware + color + velocidad/brillo, y limita las
escrituras (20 por sesión, mínimo 3 s entre escrituras).

## Reglas de seguridad

1. Backup de la configuración con el software oficial antes de escribir.
2. Probar primero con un color estático y la escena "Fixed on".
3. No usar el frame per-key del report 8: en modelos hermanos (K617) puede resetear el firmware.
4. Si el teclado deja de responder: desconectar/reconectar; recuperación de fábrica con Fn+Esc o Fn2+Bloq Mayús.

## Desgaste de flash y riesgos por operación

Todas las escrituras van a flash y consumen un ciclo finito. Las opciones difieren en frecuencia, no en naturaleza: **cualquier opción que escriba puede contribuir al desgaste**.

| Operación | Escrituras | Riesgo |
| --- | --- | --- |
| Cambiar escena / color / brillo / velocidad | 1 por cambio | Bajo |
| Force sync now | 1 por activación | Bajo |
| Auto sync desde el canvas | 1 por cambio aceptado | Medio |
| Color exacto (bloque de paleta `b8`) | 2 por cambio | Medio |
| Captura per-key (bloque `bc` + config) | 2 por captura | Medio |
| Auto refresh per-key | 2 cada 30 s, máx. 4 por sesión | Alto |

El plugin limita las **escrituras automáticas** a **20 por sesión** y **3 s mínimo** entre ellas. Los cambios manuales (botones del panel) se aplican al instante y no consumen esa cuota. La opción de auto refresh es la más agresiva porque repite escrituras en bucle.

**La opción menos riesgosa son las escenas del firmware**: cuestan 1 escritura por cambio y la animación la genera el propio teclado. El color exacto, la captura per-key y el auto refresh escriben más veces (2 por cambio o en bucle).

⚠️ **Aviso:** no hay garantía de cuántos ciclos soporta la flash de este teclado. Cualquier opción de escritura puede acortar su vida útil o corromper la configuración guardada. Si el teclado deja de responder: desconéctalo, vuelve a conectarlo y usa **Fn + Esc** o **Fn2 + Bloq Mayús** para restaurar de fábrica. Úsalo bajo tu responsabilidad.

## Créditos

- FizzControl - protocolo del K616 documentado en español: `github.com/Creez32/fizzcontrol-redragon-fizz-k616`
- Driver userspace del K617 Fizz: `github.com/yourpwnguy/redragon-k617`
- Investigación del protocolo RGB del K617: `blog.pedrobuilds.tech/posts/redragon-fizz/`

Ningún proyecto citado está afiliado a Redragon.
