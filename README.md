# Redragon K616 Fizz Pro · SignalRGB Plugin

[Español](#-español) · [English](#-english)

Plugin de usuario experimental para controlar el teclado **Redragon K616 Fizz Pro** (`258A:0049`, chip SinoWealth SH68F90A) desde **SignalRGB** en Windows.

> **Estado: 🧪 experimental.** Funciona la configuración de escena/color/brillo, el color exacto por paleta y la captura per-key. Mapa ISO verificado en hardware; ANSI soportado pero sin probar en unidad física.

## ⚡ Instalación rápida

1. Descarga `Redragon_K616_Fizz_Pro.js` desde [Releases](https://github.com/horilka/redragon-k616-signalrgb/releases).
2. Cópialo a `%USERPROFILE%\Documents\WhirlwindFX\plugins`.
3. Cierra SignalRGB del todo (icono de bandeja → Exit) y ábrelo de nuevo.

O con PowerShell:

```powershell
powershell -ExecutionPolicy Bypass -Command "irm https://raw.githubusercontent.com/horilka/redragon-k616-signalrgb/main/tools/install.ps1 | iex"
```

También funciona como **add-on repo** (actualizaciones automáticas):

1. SignalRGB → **Settings → Add-ons → Add**.
2. Pega `https://github.com/horilka/redragon-k616-signalrgb`.
3. Acepta y reinicia SignalRGB si lo pide.

---

## 🇪🇸 Español

### ⚠️ Seguridad primero

Este plugin **escribe en la memoria flash** del teclado. La flash tiene un número limitado de ciclos de escritura.

- Haz un backup de tu configuración con el software oficial de Redragon antes de escribir.
- Mantén los límites por defecto de las escrituras automáticas (20 por sesión, mínimo 3 s).
- **Auto refresh per-key** reescribe la flash cada 30 s. Puede acortar la vida del teclado o corromper su configuración. Úsalo solo si aceptas el riesgo.
- La opción **menos riesgosa** es usar las **escenas del firmware**: 1 escritura por cambio y la animación la genera el propio teclado. El per-key y el auto refresh escriben muchas más veces.
- Recuperación de fábrica: **Fn + Esc** (mantener) o **Fn2 + Bloq Mayús**.
- Úsalo bajo tu responsabilidad.

### 🧩 Compatibilidad

| Dispositivo | VID | PID | Estado |
| --- | --- | --- | --- |
| Redragon K616 Fizz Pro ISO (62 teclas) | `0x258a` | `0x0049` | 🧪 probado en Windows |
| Redragon K616 Fizz Pro ANSI (61 teclas) | `0x258a` | `0x0049` | 🧪 soportado, mapa del `Cfg.ini` oficial |

Otros teclados con chip SinoWealth pueden compartir protocolo, pero no están probados.

### 📦 Instalación

1. Descarga `Redragon_K616_Fizz_Pro.js` de este repo (carpeta `plugin/`).
2. Cópialo a `%USERPROFILE%\Documents\WhirlwindFX\plugins`
3. Cierra SignalRGB por completo (icono de bandeja → Exit) y vuelve a abrirlo.
4. Conecta el teclado **por cable USB**.
5. En **Devices → Redragon K616 Fizz Pro** verás los parámetros.

### 🎮 Parámetros

| Parámetro | Por defecto | Qué hace | Riesgo |
| --- | --- | --- | --- |
| Enable config writes | off | Interruptor maestro. Sin esto no se escribe nada. | Medio: habilita todas las escrituras a flash. |
| Keyboard layout | ISO (62) | ISO (62 teclas) o ANSI (61 teclas). | Ninguno: solo cambia el mapeo del canvas. |
| Firmware Scene | Fixed on | Escena del hardware (1-20). | Bajo: 1 escritura por cambio. |
| Scene Color | Azul | Color base de la escena (7 colores del firmware). | Bajo: 1 escritura por cambio. |
| Brightness / Speed | 4 / 2 | Brillo y velocidad del firmware (0-4). El brillo también ajusta el nivel global, que escala el modo per-key. | Bajo: 1 escritura por cambio. |
| Auto sync color from canvas | off | Sigue el color medio del canvas de SignalRGB. | Medio: escrituras repetidas (limitadas por estabilidad, intervalo y presupuesto). |
| Exact color (palette block) | off | Escribe el RGB exacto en la paleta `b8`. | Medio: 2 escrituras por cambio automático (los cambios manuales no consumen cuota). |
| Capture canvas to per-key | off | Foto estática con color por tecla (bloque `bc`) y game mode. | Medio: 2 escrituras por captura. |
| Auto refresh per-key (RISKY) | off | Repite la captura cada 30 s (máx. 4 por sesión). | **Alto: reescribe la flash en bucle. Puede desgastar o corromper el teclado.** |
| Sync stability (seconds) | 6 | Tiempo que un color debe mantenerse antes de escribir. | Ninguno directo: más alto = menos desgaste. |
| Force sync now | off | Aplica el color actual del canvas al instante. | Bajo: 1 escritura por activación. |

### 🧠 Cómo funciona

No reenvía fotogramas: SignalRGB anima a 30-60 fps y cada escritura iría a flash. En su lugar configura **escenas del firmware**, el **color base** (o el gel exacto en la paleta) y, opcionalmente, una **foto estática per-key**. Con histéresis y presupuesto de escrituras.

### 🩺 Problemas frecuentes

| Síntoma | Causa / solución |
| --- | --- |
| No aparece el dispositivo | Reinicia SignalRGB; revisa la ruta del plugin; prueba otro puerto USB. |
| "Position Error" en Devices | Abre **Layouts** y arrastra el teclado dentro del canvas. |
| Cambio de color y no hace nada | Activa **Enable config writes** y mira la consola. |
| Se queda siempre azul | Solo hay 7 colores; activa **Exact color** para el tono real. |
| No enciende tras una captura per-key | Desactiva **Capture canvas to per-key** o cambia la escena; el auto-sync estaba pausado. |
| "Write budget exhausted" | Reinicia SignalRGB para reiniciar la cuota automática. Los cambios manuales (escena/color/brillo) siguen funcionando. |
| Teclas cruzadas en per-key | Reporta tu layout (ISO/ANSI) y qué teclas fallan; el mapa está en `PER_KEY_LEDS`. |

### 🗺️ Roadmap

- **Fase 1 (hecho):** K616 en Windows + documentación.
- **Fase 2:** soporte ISO verificado, detección robusta y otros modelos SinoWealth.
- **Fase 3:** OpenRGB / CLI con hidapi para Linux y macOS.

### 🤝 Contribuir

Lee `CONTRIBUTING.md`. Para reportar un teclado, abre un issue con el template de device-report.

### 📜 Créditos

- Protocolo documentado por **FizzControl**: `github.com/Creez32/fizzcontrol-redragon-fizz-k616`
- Driver userspace del K617 Fizz: `github.com/yourpwnguy/redragon-k617`
- Mapa de teclas del `Cfg.ini` oficial: gist de `akobashikawa`
- Documentación de plugins: `docs.signalrgb.com`
- Otros plugins comunitarios de Redragon: K552 (`iTzMAS/SignalRGB-Redragon-K552`), K557 (`vinemelo/SignalRGB-Redragon-K557-Kala-V2`), K630 (`Mostakim52/redragon-k630-signalrgb-plugin`), K708 (`Hamza-ELAKLY/Redragon-K708-signalrgb-plugin`)

Proyecto independiente, **sin afiliación con Redragon ni con WhirlwindFX/SignalRGB**.

---

## 🇬🇧 English

Experimental user plugin to control the **Redragon K616 Fizz Pro** (`258A:0049`, SinoWealth SH68F90A) from **SignalRGB** on Windows.

### ⚡ Quick install

1. Download `Redragon_K616_Fizz_Pro.js` from [Releases](https://github.com/horilka/redragon-k616-signalrgb/releases).
2. Copy it to `%USERPROFILE%\Documents\WhirlwindFX\plugins`.
3. Fully quit SignalRGB (tray icon → Exit) and reopen it.

Or with PowerShell:

```powershell
powershell -ExecutionPolicy Bypass -Command "irm https://raw.githubusercontent.com/horilka/redragon-k616-signalrgb/main/tools/install.ps1 | iex"
```

It also works as an **add-on repo** (automatic updates):

1. SignalRGB → **Settings → Add-ons → Add**.
2. Paste `https://github.com/horilka/redragon-k616-signalrgb`.
3. Accept and restart SignalRGB if asked.

### ⚠️ Safety

This plugin **writes to the keyboard flash memory**, which has limited write cycles.

- Back up your configuration with Redragon's own software before writing.
- Keep the default limits for automatic writes (20 per session, 3 s minimum).
- The **least risky** option is using **firmware scenes**: 1 write per change and the keyboard animates by itself. Per-key and auto refresh write far more often.
- Factory recovery: hold **Fn + Esc** (or **Fn2 + Caps Lock**).
- Use at your own risk.

### 📦 Install

1. Grab `Redragon_K616_Fizz_Pro.js` from `plugin/`.
2. Copy it to `%USERPROFILE%\Documents\WhirlwindFX\plugins`.
3. Fully quit SignalRGB (tray icon → Exit) and reopen it.
4. Connect the keyboard **over USB cable**.
5. Open **Devices → Redragon K616 Fizz Pro**.

### 🎮 Parameters

| Parameter | Default | What it does | Risk |
| --- | --- | --- | --- |
| Enable config writes | off | Master switch. Nothing is written without it. | Medium: enables all flash writes. |
| Keyboard layout | ISO (62) | ISO (62 keys) or ANSI (61 keys). | None: canvas mapping only. |
| Firmware Scene | Fixed on | Hardware scene (1-20). | Low: 1 write per change. |
| Scene Color | Blue | Base color for the scene (7 firmware colors). | Low: 1 write per change. |
| Brightness / Speed | 4 / 2 | Firmware values (0-4). Brightness also sets the global level, which scales per-key mode. | Low: 1 write per change. |
| Auto sync color from canvas | off | Follows the average canvas color. | Medium: repeated writes (limited by stability, interval and budget). |
| Exact color (palette block) | off | Writes exact RGB into the `b8` palette. | Medium: 2 writes per automatic change (manual changes don't consume the budget). |
| Capture canvas to per-key | off | Static per-key snapshot (block `bc`) + game mode. | Medium: 2 writes per capture. |
| Auto refresh per-key (RISKY) | off | Repeats the capture every 30 s (max 4 per session). | **High: loops flash writes. Can wear out or corrupt the keyboard.** |
| Sync stability (seconds) | 6 | How long a color must stay stable before writing. | None directly: higher = less wear. |
| Force sync now | off | Applies the current canvas color immediately. | Low: 1 write per toggle. |

### 🩺 Troubleshooting

| Symptom | Fix |
| --- | --- |
| Device not listed | Restart SignalRGB, check the plugin path, try another USB port. |
| "Position Error" | Open **Layouts** and drag the keyboard inside the canvas. |
| Color does not change | Enable **Enable config writes**, check the device console. |
| Always blue | Only 7 firmware colors exist; enable **Exact color**. |
| Dark after a per-key capture | Disable **Capture canvas to per-key** or change the scene. |
| "Write budget exhausted" | Restart SignalRGB to reset the automatic budget. Manual changes (scene/color/brightness) still work. |

### 📜 Credits

Protocol research by **FizzControl**, the K617 Fizz userspace driver and the SignalRGB community. Not affiliated with Redragon or WhirlwindFX.

Related community plugins for other Redragon keyboards: K552 (`iTzMAS/SignalRGB-Redragon-K552`), K557 (`vinemelo/SignalRGB-Redragon-K557-Kala-V2`), K630 (`Mostakim52/redragon-k630-signalrgb-plugin`), K708 (`Hamza-ELAKLY/Redragon-K708-signalrgb-plugin`).

---

## 📄 License

MIT. See `LICENSE`. "Redragon" and "Fizz" are trademarks of their respective owners, mentioned only for compatibility.
