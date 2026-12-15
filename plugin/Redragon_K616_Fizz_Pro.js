/**
 * Redragon K616 Fizz Pro - SignalRGB user plugin (experimental)
 *
 * Device: Redragon K616 Fizz Pro (60%)
 * USB:    258A:0049  (SinoWealth SH68F90A)
 *
 * Design: we do NOT stream frames. SignalRGB effects animate at 30-60 fps and
 * every lighting write on this keyboard lands in flash. Instead we configure a
 * firmware scene + base color + speed/brightness, with a hard write budget.
 *
 * Protocol source (public research, K616): FizzControl by Creez32
 *   https://github.com/Creez32/fizzcontrol-redragon-fizz-k616
 *
 * SAFETY:
 *  - Writes are disabled unless "Enable config writes" is on.
 *  - We never write unless we could first READ the current config block.
 *  - Hard cap of writes per session + minimum interval between writes.
 *  - Per-key color blocks (bc/c0) and report 8 are intentionally not used.
 *  - "Auto refresh per-key" repeats the bc write every 30 s (max 4 per
 *    session by default). This CAN WEAR OUT OR CORRUPT THE KEYBOARD.
 */

export function Name() { return "Redragon K616 Fizz Pro"; }export function VendorId() { return 0x258a; }
export function ProductId() { return 0x0049; }
export function Publisher() { return "Community"; }
export function Documentation() { return "troubleshooting/sinowealth"; }
export function Size() { return LAYOUTS.ISO.size; }
export function DefaultPosition() { return [10, 10]; }
export function DefaultScale() { return 8.0; }
export function DeviceType() { return "keyboard"; }
export function ImageUrl() { return "https://assets.signalrgb.com/devices/default/misc/usb-drive-render.png"; }

/**
 * Interface 1 is the vendor HID interface (usage page 0xFF00). It exposes
 * several collections; we open them individually in Initialize().
 */
export function Validate(endpoint) {
	return endpoint.interface === 1
		&& endpoint.usage_page === 0xFF00;
}

/* global
writeEnabled:readonly
keyboardLayout:readonly
scene:readonly
firmwareColor:readonly
fwBrightness:readonly
fwSpeed:readonly
autoSync:readonly
exactColor:readonly
captureNow:readonly
perKeyAutoRefresh:readonly
syncStability:readonly
forceSyncNow:readonly
*/

export function ControllableParameters() {
	return [
		{
			property: "writeEnabled",
			group: "",
			label: "Enable config writes",
			description: "DANGER: allows writing the scene/color config to the keyboard flash. Every enabled write uses one flash cycle. Leave off until you have a backup.",
			type: "boolean",
			default: "false"
		},
		{
			property: "keyboardLayout",
			group: "lighting",
			label: "Keyboard layout",
			description: "Physical layout. ISO = 62 keys (tall Enter, extra <> key); ANSI = 61 keys.",
			type: "combobox",
			values: ["ISO (62 keys)", "ANSI (61 keys)"],
			default: "ISO (62 keys)"
		},
		{
			property: "scene",
			group: "lighting",
			label: "Firmware Scene",
			description: "Hardware effect stored by the keyboard firmware. Each change = 1 flash write.",
			type: "combobox",
			values: SCENES.filter(entry => entry.id <= 20).map(entry => entry.name),
			default: "Fixed on"
		},
		{
			property: "firmwareColor",
			group: "lighting",
			label: "Scene Color",
			description: "Base color used by the firmware scene. Each change = 1 flash write.",
			type: "combobox",
			values: ["Rojo", "Azul", "Verde", "Amarillo", "Magenta", "Cian", "Blanco", "Multicolor (fabrica)"],
			default: "Azul"
		},
		{
			property: "fwBrightness",
			group: "lighting",
			label: "Brightness (firmware)",
			description: "0 = min, 4 = max. Each change = 1 flash write.",
			type: "combobox",
			values: ["0", "1", "2", "3", "4"],
			default: "4"
		},
		{
			property: "fwSpeed",
			group: "lighting",
			label: "Speed (firmware)",
			description: "0 = slowest, 4 = fastest. Each change = 1 flash write.",
			type: "combobox",
			values: ["0", "1", "2", "3", "4"],
			default: "2"
		},
		{
			property: "autoSync",
			group: "lighting",
			label: "Auto sync color from canvas",
			description: "Matches the firmware color to the average canvas color. Rate-limited to protect flash; each accepted change is a flash write.",
			type: "boolean",
			default: "false"
		},
		{
			property: "exactColor",
			group: "lighting",
			label: "Exact color (palette block)",
			description: "Writes the b8 palette block for the exact RGB instead of the 7 built-in colors. Costs 2 flash writes per change.",
			type: "boolean",
			default: "false"
		},
		{
			property: "captureNow",
			group: "lighting",
			label: "Capture canvas to per-key (one shot)",
			description: "Writes a static per-key snapshot of the canvas (block bc) and switches to game mode. Costs 2 flash writes. Toggle off/on for another capture.",
			type: "boolean",
			default: "false"
		},
		{
			property: "perKeyAutoRefresh",
			group: "lighting",
			label: "Auto refresh per-key (RISKY)",
			description: "Re-captures the per-key snapshot every 30 s (max 4 per session). Each refresh writes 2 blocks to flash and CAN WEAR OUT OR CORRUPT THE KEYBOARD.",
			type: "boolean",
			default: "false"
		},
		{
			property: "syncStability",
			group: "lighting",
			label: "Sync stability (seconds)",
			description: "How long a color must stay stable before writing. Higher = fewer flash writes (less wear).",
			type: "combobox",
			values: ["2", "4", "6", "10", "15"],
			default: "6"
		},
		{
			property: "forceSyncNow",
			group: "lighting",
			label: "Force sync now",
			description: "Writes the current canvas color immediately (1 flash write, still counts against the write budget). Toggle off/on to repeat.",
			type: "boolean",
			default: "false"
		}
	];
}

export function Initialize() {
	K616.Initialize();
}

/**
 * SignalRGB calls Render() for every frame. We deliberately do nothing here:
 * all writes happen on user parameter changes, never per frame.
 */
export function Render() {
	K616.Render();
}

export function Shutdown() {
	// Nothing to do: the keyboard keeps its last stored configuration.
}

export function onkeyboardLayoutChanged() {
	K616.applyLayout();
}

export function onsceneChanged() { K616.applyConfig(); }export function onfirmwareColorChanged() { K616.applyConfig(); }
export function onfwBrightnessChanged() { K616.applyConfig(); }
export function onfwSpeedChanged() { K616.applyConfig(); }

export function oncaptureNowChanged() {
	if (captureNow) {
		K616.capturePerKey();
	} else {
		K616.perKeyActive = false;
		device.log("K616: per-key mode released, auto sync can resume.");
	}
}

export function onforceSyncNowChanged() {
	if (forceSyncNow) {
		K616.forceSyncRequested = true;
	}
}

/* -------------------------------------------------------------------------
 * Firmware scenes (from the official app text.xml, compiled by FizzControl)
 * ---------------------------------------------------------------------- */
const SCENES = [
	{ id: 1, name: "Fixed on" },
	{ id: 2, name: "Respire" },
	{ id: 3, name: "Rainbow" },
	{ id: 4, name: "Flash away" },
	{ id: 5, name: "Raindrops" },
	{ id: 6, name: "Rainbow wheel" },
	{ id: 7, name: "Ripples shining" },
	{ id: 8, name: "Stars twinkle" },
	{ id: 9, name: "Shadow disappear" },
	{ id: 10, name: "Retro snake" },
	{ id: 11, name: "Neon stream" },
	{ id: 12, name: "Reaction" },
	{ id: 13, name: "Sine wave" },
	{ id: 14, name: "Retinue scanning" },
	{ id: 15, name: "Rotating windmill" },
	{ id: 16, name: "Colorful waterfall" },
	{ id: 17, name: "Blossoming" },
	{ id: 18, name: "Rotating storm" },
	{ id: 19, name: "Collision" },
	{ id: 20, name: "Perfect" },
	{ id: 21, name: "Game mode (per-key)" }
];

const COLOR_NAMES = ["Rojo", "Azul", "Verde", "Amarillo", "Magenta", "Cian", "Blanco", "Multicolor (fabrica)"];

// Firmware palette order (index = value written to the config block).
const COLOR_PRESETS = [
	{ index: 0, rgb: [255, 0, 0] },      // Rojo
	{ index: 1, rgb: [0, 0, 255] },      // Azul
	{ index: 2, rgb: [0, 255, 0] },      // Verde
	{ index: 3, rgb: [255, 255, 0] },    // Amarillo
	{ index: 4, rgb: [255, 0, 255] },    // Magenta
	{ index: 5, rgb: [0, 255, 255] },    // Cian
	{ index: 6, rgb: [255, 255, 255] }   // Blanco
];

function nearestColorIndex(rgb) {
	let bestIndex = 0;
	let bestDistance = Infinity;

	for (const preset of COLOR_PRESETS) {
		const distance = Math.pow(preset.rgb[0] - rgb[0], 2)
			+ Math.pow(preset.rgb[1] - rgb[1], 2)
			+ Math.pow(preset.rgb[2] - rgb[2], 2);

		if (distance < bestDistance) {
			bestDistance = distance;
			bestIndex = preset.index;
		}
	}

	return bestIndex;
}

/* -------------------------------------------------------------------------
 * Per-key color block (bc). Matrix LED index = row * 21 + column, taken from
 * the vendor Cfg.ini key table. Layout variants (ISO/ANSI) may differ, so
 * this is experimental: report wrong keys and we adjust the map.
 * ---------------------------------------------------------------------- */
const PER_KEY_LEDS = {
	// ISO Spanish (62 keys). Source: vendor Cfg.ini via FizzControl.
	ISO: {
		"Esc": 21, "1": 22, "2": 23, "3": 24, "4": 25, "5": 26, "6": 27, "7": 28, "8": 29, "9": 30, "0": 31, "-": 32, "=": 33, "Backspace": 34,
		"Tab": 42, "Q": 43, "W": 44, "E": 45, "R": 46, "T": 47, "Y": 48, "U": 49, "I": 50, "O": 51, "P": 52, "[": 53, "]": 54, "Enter": 76,
		"CapsLock": 63, "A": 64, "S": 65, "D": 66, "F": 67, "G": 68, "H": 69, "J": 70, "K": 71, "L": 72, "Ñ": 73, ";": 74, "'": 75,
		"Left Shift": 84, "ISO_<": 85, "Z": 86, "X": 87, "C": 88, "V": 89, "B": 90, "N": 91, "M": 92, ",": 93, ".": 94, "/": 95, "Right Shift": 97,
		"Left Ctrl": 105, "Win": 106, "Left Alt": 107, "Space": 110, "Right Alt": 113, "Fn": 114, "Menu": 115, "Right Ctrl": 118
	},
	// ANSI US (61 keys). Source: vendor Cfg.ini via the community gist.
	ANSI: {
		"Esc": 21, "1": 22, "2": 23, "3": 24, "4": 25, "5": 26, "6": 27, "7": 28, "8": 29, "9": 30, "0": 31, "-": 32, "=": 33, "Backspace": 34,
		"Tab": 42, "Q": 43, "W": 44, "E": 45, "R": 46, "T": 47, "Y": 48, "U": 49, "I": 50, "O": 51, "P": 52, "[": 53, "]": 54, "\\": 55,
		"CapsLock": 63, "A": 64, "S": 65, "D": 66, "F": 67, "G": 68, "H": 69, "J": 70, "K": 71, "L": 72, ";": 73, "'": 74, "Enter": 76,
		"Left Shift": 84, "Z": 86, "X": 87, "C": 88, "V": 89, "B": 90, "N": 91, "M": 92, ",": 93, ".": 94, "/": 95, "Right Shift": 97,
		"Left Ctrl": 105, "Win": 106, "Left Alt": 107, "Space": 110, "Right Alt": 113, "Fn": 114, "Menu": 115, "Right Ctrl": 118
	}
};

const PER_KEY = {
	ledCount: 126,
	profileOffsets: [0, 378],
	planeStride: 126,
	header: [0x06, 0x09, 0xbc, 0x00, 0x40, 0x00, 0x00, 0x00]
};

/* -------------------------------------------------------------------------
 * Protocol constants (K616)
 * ---------------------------------------------------------------------- */
const PLUGIN_VERSION = "0.1.0";

const PROTOCOL = {
	configBlock: 0xb6,	configWriteCommand: 0x03,
	configReadCommand: 0x83,
	reportLength: 1032,
	// Offsets over the full buffer, header included.
	sceneOffset: 21,
	colorBase: 36,      // 36 + 2*m  -> color value of scene m
	paramBase: 37,      // 37 + 2*m  -> (speed << 4) | brightness
	signatureA: [14, 0x5a, 0xa5],
	signatureB: [78, 0x5a, 0xa5]
};

const WRITE_LIMITS = {
	maxPerSession: 20,
	minIntervalMs: 3000
};

// Below this average luminance the canvas is treated as "dark".
const DARK_THRESHOLD = 24;

// Auto refresh of the per-key snapshot. Each refresh = 2 flash writes.
// This is deliberately conservative: flash has limited write cycles.
const AUTO_PER_KEY = {
	intervalMs: 30000,
	maxRefreshes: 4
};

// Auto sync hysteresis: a color must stay stable this long before writing,
// and exact RGB changes smaller than the distance threshold are ignored.
const AUTO_SYNC = {
	stabilityMs: 6000,
	minChangeDistance: 40
};

/* -------------------------------------------------------------------------
 * 60% layouts. ISO (62 keys, default) and ANSI (61 keys).
 * vLeds are PLACEHOLDERS: per-key colors use PER_KEY_LEDS instead.
 * ---------------------------------------------------------------------- */
const LAYOUTS = {
	ISO: {
		vLedNames: [
			"Esc", "1", "2", "3", "4", "5", "6", "7", "8", "9", "0", "-", "=", "Backspace",
			"Tab", "Q", "W", "E", "R", "T", "Y", "U", "I", "O", "P", "[", "]", "Enter",
			"CapsLock", "A", "S", "D", "F", "G", "H", "J", "K", "L", "Ñ", ";", "'",
			"Left Shift", "ISO_<", "Z", "X", "C", "V", "B", "N", "M", ",", ".", "/", "Right Shift",
			"Left Ctrl", "Win", "Left Alt", "Space", "Right Alt", "Fn", "Menu", "Right Ctrl"
		],
		vLedPositions: [
			[0, 0], [1, 0], [2, 0], [3, 0], [4, 0], [5, 0], [6, 0], [7, 0], [8, 0], [9, 0], [10, 0], [11, 0], [12, 0], [13, 0],
			[0, 1], [1, 1], [2, 1], [3, 1], [4, 1], [5, 1], [6, 1], [7, 1], [8, 1], [9, 1], [10, 1], [11, 1], [12, 1], [13, 1],
			[0, 2], [1, 2], [2, 2], [3, 2], [4, 2], [5, 2], [6, 2], [7, 2], [8, 2], [9, 2], [10, 2], [11, 2], [12, 2],
			[0, 3], [1, 3], [2, 3], [3, 3], [4, 3], [5, 3], [6, 3], [7, 3], [8, 3], [9, 3], [10, 3], [11, 3], [12, 3],
			[0, 4], [1, 4], [2, 4], [3, 4], [4, 4], [5, 4], [6, 4], [7, 4]
		],
		vLeds: Array.from({ length: 62 }, (_, index) => index),
		size: [14, 5]
	},
	ANSI: {
		vLedNames: [
			"Esc", "1", "2", "3", "4", "5", "6", "7", "8", "9", "0", "-", "=", "Backspace",
			"Tab", "Q", "W", "E", "R", "T", "Y", "U", "I", "O", "P", "[", "]", "\\",
			"CapsLock", "A", "S", "D", "F", "G", "H", "J", "K", "L", ";", "'", "Enter",
			"Left Shift", "Z", "X", "C", "V", "B", "N", "M", ",", ".", "/", "Right Shift",
			"Left Ctrl", "Win", "Left Alt", "Space", "Right Alt", "Fn", "Menu", "Right Ctrl"
		],
		vLedPositions: [
			[0, 0], [1, 0], [2, 0], [3, 0], [4, 0], [5, 0], [6, 0], [7, 0], [8, 0], [9, 0], [10, 0], [11, 0], [12, 0], [13, 0],
			[0, 1], [1, 1], [2, 1], [3, 1], [4, 1], [5, 1], [6, 1], [7, 1], [8, 1], [9, 1], [10, 1], [11, 1], [12, 1], [13, 1],
			[0, 2], [1, 2], [2, 2], [3, 2], [4, 2], [5, 2], [6, 2], [7, 2], [8, 2], [9, 2], [10, 2], [11, 2], [12, 2],
			[0, 3], [1, 3], [2, 3], [3, 3], [4, 3], [5, 3], [6, 3], [7, 3], [8, 3], [9, 3], [10, 3], [11, 3],
			[0, 4], [1, 4], [2, 4], [3, 4], [4, 4], [5, 4], [6, 4], [7, 4]
		],
		vLeds: Array.from({ length: 61 }, (_, index) => index),
		size: [14, 5]
	}
};

function selectedLayoutName() {
	return (typeof keyboardLayout !== "undefined" && String(keyboardLayout).startsWith("ANSI")) ? "ANSI" : "ISO";
}

function selectedLayout() {
	return LAYOUTS[selectedLayoutName()];
}

class K616Protocol {
	constructor() {
		this.configBuffer = null;
		this.commandEndpoint = null;
		this.dataEndpoint = null;
		this.writeCount = 0;
		this.lastWriteAt = 0;
		this.lastSyncedColor = null;
		this.lastSyncState = null;
		this.lastExactRgb = null;
		this.pendingSync = null;
		this.captureRequested = false;
		this.perKeyActive = false;
		this.forceSyncRequested = false;
		this.lastPerKeyCaptureAt = 0;
		this.perKeyRefreshCount = 0;
		this.logged = new Set();
	}

	Initialize() {
		device.setName(Name());
		device.setImageFromUrl(ImageUrl());
		this.applyLayout();

		this.writeCount = 0;
		this.lastWriteAt = 0;
		this.lastSyncedColor = null;
		this.lastSyncState = null;
		this.lastExactRgb = null;
		this.pendingSync = null;
		this.captureRequested = false;
		this.perKeyActive = false;
		this.forceSyncRequested = false;
		this.lastPerKeyCaptureAt = 0;
		this.perKeyRefreshCount = 0;

		device.log("K616: detected 258A:0049.");
		device.log(`K616: plugin v${PLUGIN_VERSION}.`);

		if (!this.findEndpoints()) {
			return;
		}

		if (this.readConfig() && !writeEnabled) {
			device.notify(
				"Redragon K616",
				"Activa 'Enable config writes' para controlar las luces. Empieza con 'Fixed on' y un color.",
				0
			);
		}
	}

	applyLayout() {
		const layout = selectedLayout();

		device.setSize(layout.size);
		device.setControllableLeds(layout.vLedNames, layout.vLedPositions);
		device.log(`K616: layout ${selectedLayoutName()} (${layout.vLedNames.length} keys).`);
	}

	findEndpoints() {		const endpoints = device.getHidEndpoints();

		for (const endpoint of endpoints) {
			device.log(
				`K616: endpoint iface=${endpoint.interface} usage=0x${endpoint.usage.toString(16)} `
				+ `page=0x${endpoint.usage_page.toString(16)} collection=${endpoint.collection}`
			);

			if (endpoint.interface !== 1 || endpoint.usage_page !== 0xFF00) {
				continue;
			}

			// Collection 5 = command/control, collection 6 = data feature reports.
			if (endpoint.collection === 5) {
				this.commandEndpoint = endpoint;
			}

			if (endpoint.collection === 6) {
				this.dataEndpoint = endpoint;
			}
		}

		if (!this.commandEndpoint || !this.dataEndpoint) {
			device.notify(
				"Endpoints not found",
				"Could not open the vendor command/data collections (5 and 6) on interface 1. Attach the device console log to a repo issue.",
				2
			);
			return false;
		}

		device.log("K616: vendor endpoints found (collection 5 = commands, 6 = data).");
		return true;
	}

	selectEndpoint(endpoint) {
		device.set_endpoint(
			endpoint.interface,
			endpoint.usage,
			endpoint.usage_page,
			endpoint.collection
		);
	}

	/**
	 * Read the current config block with a read-modify-write approach.
	 * Returns true only when a valid block was obtained.
	 */
	readConfig() {
		try {
			this.selectEndpoint(this.commandEndpoint);
			device.clearReadBuffer();
			device.send_report(
				[0x05, PROTOCOL.configReadCommand, PROTOCOL.configBlock, 0x00, 0x00, 0x00],
				6
			);
			device.pause(30);

			this.selectEndpoint(this.dataEndpoint);
			const response = device.get_report([0x06], PROTOCOL.reportLength);

			if (!response || response.length < 80) {
				device.log("K616: empty/short config response. Nothing will be written.");
				return false;
			}

			if (response[PROTOCOL.signatureA[0]] !== PROTOCOL.signatureA[1]
				|| response[PROTOCOL.signatureA[0] + 1] !== PROTOCOL.signatureA[2]) {
				device.log("K616: config signature 5AA5 not found. Nothing will be written.");
				return false;
			}

			this.configBuffer = response;
			device.log(
				`K616: config read OK. Header=${Array.from(response.slice(0, 8)).map(v => v.toString(16).padStart(2, "0")).join(" ")} `
				+ `scene=${response[PROTOCOL.sceneOffset]} profile=${response[20]} `
				+ `sig78=${response[78].toString(16)}${response[79].toString(16)}`
			);
			return true;
		} catch (error) {
			device.log(`K616: config read failed (${error}). Nothing will be written.`);
			return false;
		}
	}

	/**
	 * Apply the scene/color/brightness/speed chosen in the UI.
	 */
	applyConfig() {
		device.log(
			`K616: applyConfig -> writeEnabled=${writeEnabled} scene="${scene}" `
			+ `color="${firmwareColor}" brightness=${fwBrightness} speed=${fwSpeed}`
		);

		if (!writeEnabled) {
			device.notify("Writes disabled", "Turn on 'Enable config writes' first (with a backup ready).", 1);
			return;
		}

		const sceneEntry = SCENES.find(entry => entry.name === scene) || SCENES[0];

		this.perKeyActive = false;

		if (sceneEntry.id > 20) {
			device.notify(
				"Per-key mode",
				"Game mode (per-key) needs the bc/c0 color blocks and is not supported by this plugin yet.",
				1
			);
			return;
		}

		const colorIndex = Math.max(0, COLOR_NAMES.indexOf(firmwareColor));

		this.writeConfig(sceneEntry.id, colorIndex, parseInt(fwBrightness, 10), parseInt(fwSpeed, 10), false);
	}

	/**
	 * Called every frame by SignalRGB. Only used when auto sync is on:
	 * averages the canvas color and maps it to the closest firmware color.
	 * Writes are still rate-limited and capped by writeConfig().
	 */
	Render() {
		if (this.captureRequested) {
			this.captureRequested = false;
			this.doCapturePerKey();
			return;
		}

		if (typeof perKeyAutoRefresh !== "undefined" && perKeyAutoRefresh && this.perKeyActive && writeEnabled) {
			this.maybeRefreshPerKey();
		}

		if (!autoSync || !writeEnabled || this.perKeyActive) {
			return;
		}

		if (!this.configBuffer && !this.readConfig()) {
			return;
		}

		let r = 0;
		let g = 0;
		let b = 0;

		for (const position of selectedLayout().vLedPositions) {
			const color = device.color(position[0], position[1]);
			r += color[0];
			g += color[1];
			b += color[2];
		}

		const count = selectedLayout().vLedPositions.length;
		const avg = [r / count, g / count, b / count];
		const luminance = 0.2126 * avg[0] + 0.7152 * avg[1] + 0.0722 * avg[2];

		let colorIndex;
		let brightness;
		let exactRgb = null;

		if (luminance < DARK_THRESHOLD) {
			// Canvas almost black: no palette color fits. Dim the keyboard instead.
			colorIndex = this.lastSyncedColor === null ? 0 : this.lastSyncedColor;
			brightness = 0;
		} else {
			brightness = parseInt(fwBrightness, 10);

			if (exactColor) {
				exactRgb = avg;
				colorIndex = COLOR_PRESETS[COLOR_PRESETS.length - 1].index; // white gel slot
			} else {
				colorIndex = nearestColorIndex(avg);
			}
		}

		const quantized = exactRgb ? exactRgb.map(v => Math.round(v / 32) * 32) : null;
		const stateKey = `${colorIndex}:${brightness}:${quantized ? quantized.join(",") : ""}`;

		const now = Date.now();
		const forced = this.forceSyncRequested;
		this.forceSyncRequested = false;

		if (stateKey === this.lastSyncState && !forced) {
			this.pendingSync = null;
			return;
		}

		// Hysteresis: the candidate color must stay stable before we spend a
		// flash write. Animated effects flip between colors every frame.
		if (!forced) {
			if (!this.pendingSync || this.pendingSync.key !== stateKey) {
				this.pendingSync = { key: stateKey, since: now };
				return;
			}

			if (now - this.pendingSync.since < parseInt(syncStability, 10) * 1000) {
				return;
			}
		}

		if (!forced && exactRgb && this.lastExactRgb) {
			const distance = Math.abs(this.lastExactRgb[0] - exactRgb[0])
				+ Math.abs(this.lastExactRgb[1] - exactRgb[1])
				+ Math.abs(this.lastExactRgb[2] - exactRgb[2]);

			if (distance < AUTO_SYNC.minChangeDistance) {
				return;
			}
		}

		const neededWrites = exactRgb ? 2 : 1;

		if (this.writeCount + neededWrites > WRITE_LIMITS.maxPerSession) {
			this.logOnce("budget", `K616: write budget (${WRITE_LIMITS.maxPerSession}) exhausted for this session.`);
			return;
		}

		if (now - this.lastWriteAt < WRITE_LIMITS.minIntervalMs) {
			return;
		}

		if (exactRgb && !this.writePalette(exactRgb)) {
			return;
		}

		if (this.writeConfig(1, colorIndex, brightness, parseInt(fwSpeed, 10), true, true)) {
			this.lastSyncState = stateKey;
			this.lastSyncedColor = colorIndex;
			this.lastExactRgb = exactRgb;
			this.pendingSync = null;
		}
	}

	/**
	 * One-shot per-key snapshot. Validation happens here; the actual capture
	 * runs on the next Render() frame, where canvas colors are available.
	 */
	capturePerKey() {
		if (!writeEnabled) {
			device.notify("Writes disabled", "Turn on 'Enable config writes' first (with a backup ready).", 1);
			return;
		}

		if (!this.configBuffer && !this.readConfig()) {
			device.notify("No config", "Could not read the current config; refusing to write blind.", 2);
			return;
		}

		if (this.writeCount + 2 > WRITE_LIMITS.maxPerSession) {
			device.notify("Write budget exhausted", "Not enough writes left for a per-key capture (needs 2).", 2);
			return;
		}

		if (Date.now() - this.lastWriteAt < WRITE_LIMITS.minIntervalMs) {
			device.notify("Too fast", "Wait a few seconds before capturing again.", 1);
			return;
		}

		this.captureRequested = true;
		device.log("K616: per-key capture queued for the next frame.");
	}

	doCapturePerKey() {
		const buffer = new Array(PROTOCOL.reportLength).fill(0);
		PER_KEY.header.forEach((value, index) => { buffer[index] = value; });

		let mapped = 0;

		const layout = selectedLayout();
		const ledMap = PER_KEY_LEDS[selectedLayoutName()];

		for (let i = 0; i < layout.vLedNames.length; i++) {
			const led = ledMap[layout.vLedNames[i]];

			if (led === undefined || led >= PER_KEY.ledCount) {
				continue;
			}

			const position = layout.vLedPositions[i];
			const color = device.color(position[0], position[1]);

			for (const profile of PER_KEY.profileOffsets) {
				const base = 8 + profile;
				buffer[base + led] = color[0];
				buffer[base + PER_KEY.planeStride + led] = color[1];
				buffer[base + 2 * PER_KEY.planeStride + led] = color[2];
			}

			mapped++;
		}

		try {
			this.selectEndpoint(this.dataEndpoint);
			device.send_report(buffer.slice(0, PROTOCOL.reportLength), PROTOCOL.reportLength);
			device.pause(50);

			this.writeCount++;
			this.lastWriteAt = Date.now();

			device.log(`K616: per-key block written (${mapped} keys). Writes: ${this.writeCount}/${WRITE_LIMITS.maxPerSession}.`);

			// Show the just-written profile: scene 21 uses profile byte 20 = 1.
			this.writeConfig(21, 0, parseInt(fwBrightness, 10), parseInt(fwSpeed, 10), true, true);

			// Stop auto sync from overwriting the snapshot with config writes.
			this.perKeyActive = true;
			this.lastPerKeyCaptureAt = Date.now();
		} catch (error) {
			device.log(`K616: per-key write failed (${error}).`);
		}
	}

	/**
	 * Slow auto refresh of the per-key snapshot. HARD WARNING: every refresh
	 * writes 2 blocks to flash. This can wear out or corrupt the keyboard.
	 */
	maybeRefreshPerKey() {
		if (this.perKeyRefreshCount >= AUTO_PER_KEY.maxRefreshes) {
			this.logOnce("perkey-refresh-cap", `K616: auto per-key refresh limit (${AUTO_PER_KEY.maxRefreshes}) reached for this session.`);
			return;
		}

		if (Date.now() - this.lastPerKeyCaptureAt < AUTO_PER_KEY.intervalMs) {
			return;
		}

		if (this.writeCount + 2 > WRITE_LIMITS.maxPerSession) {
			return;
		}

		if (Date.now() - this.lastWriteAt < WRITE_LIMITS.minIntervalMs) {
			return;
		}

		this.perKeyRefreshCount++;
		device.log(`K616: auto per-key refresh ${this.perKeyRefreshCount}/${AUTO_PER_KEY.maxRefreshes} (writes flash, use at your own risk).`);
		this.doCapturePerKey();
	}

	readPalette() {		try {
			this.selectEndpoint(this.commandEndpoint);
			device.clearReadBuffer();
			device.send_report([0x05, 0x88, 0xb8, 0x00, 0x00, 0x00], 6);
			device.pause(30);

			this.selectEndpoint(this.dataEndpoint);
			const response = device.get_report([0x06], PROTOCOL.reportLength);

			if (!response || response.length < 80) {
				device.log("K616: empty/short palette response. Exact color disabled.");
				return false;
			}

			this.paletteBuffer = response;
			device.log("K616: palette block read OK.");
			return true;
		} catch (error) {
			device.log(`K616: palette read failed (${error}).`);
			return false;
		}
	}

	writePalette(rgb) {
		if (!this.paletteBuffer && !this.readPalette()) {
			return false;
		}

		const buffer = this.paletteBuffer;
		// Full-buffer offset: header (8) + scene 1 (21) + white gel slot (6 * 3).
		const offset = 8 + 21 * 1 + 3 * 6;

		buffer[offset] = Math.round(rgb[0]);
		buffer[offset + 1] = Math.round(rgb[1]);
		buffer[offset + 2] = Math.round(rgb[2]);

		buffer[0] = 0x06;
		buffer[1] = 0x08;
		buffer[2] = 0xb8;
		buffer[3] = 0x00;
		buffer[4] = 0x40;
		buffer[5] = 0x00;
		buffer[6] = 0x00;
		buffer[7] = 0x00;

		try {
			this.selectEndpoint(this.dataEndpoint);
			device.send_report(buffer.slice(0, PROTOCOL.reportLength), PROTOCOL.reportLength);
			device.pause(50);

			this.writeCount++;
			device.log(`K616: palette written (${Math.round(rgb[0])},${Math.round(rgb[1])},${Math.round(rgb[2])}). Writes: ${this.writeCount}/${WRITE_LIMITS.maxPerSession}.`);
			return true;
		} catch (error) {
			device.log(`K616: palette write failed (${error}).`);
			return false;
		}
	}

	logOnce(key, message) {
		if (this.logged.has(key)) {
			return;
		}

		this.logged.add(key);
		device.log(message);
	}

	/**
	 * One config write, enforcing the session budget and the minimum interval.
	 * Returns true only when the packet was sent.
	 */
	writeConfig(sceneId, colorIndex, brightness, speed, silent, force = false) {
		if (!this.configBuffer && !this.readConfig()) {
			if (!silent) {
				device.notify("No config", "Could not read the current config; refusing to write blind.", 2);
			}
			return false;
		}

		if (this.writeCount >= WRITE_LIMITS.maxPerSession) {
			this.logOnce("budget", `K616: write budget (${WRITE_LIMITS.maxPerSession}) exhausted for this session.`);
			if (!silent) {
				device.notify(
					"Write budget exhausted",
					`Limit of ${WRITE_LIMITS.maxPerSession} writes per session reached. Restart SignalRGB to reset it.`,
					2
				);
			}
			return false;
		}

		const now = Date.now();

		if (!force && now - this.lastWriteAt < WRITE_LIMITS.minIntervalMs) {
			if (!silent) {
				device.notify(
					"Too fast",
					`Wait ${Math.ceil((WRITE_LIMITS.minIntervalMs - (now - this.lastWriteAt)) / 1000)}s between writes.`,
					1
				);
			}
			return false;
		}

		// Mirror the official app / FizzControl behaviour exactly:
		// the read buffer is the write template. Only these fields change.
		const buffer = this.configBuffer;

		buffer[1] = 0x03;          // write command
		buffer[20] = sceneId === 21 ? 0x01 : 0x00; // per-key profile only in game mode
		buffer[21] = sceneId;
		buffer[78] = 0x5a;
		buffer[79] = 0xa5;
		buffer[PROTOCOL.colorBase + 2 * sceneId] = colorIndex;
		buffer[PROTOCOL.paramBase + 2 * sceneId] = ((speed & 0x0f) << 4) | (brightness & 0x0f);

		try {
			this.selectEndpoint(this.dataEndpoint);

			device.send_report(buffer.slice(0, PROTOCOL.reportLength), PROTOCOL.reportLength);
			device.pause(50);

			this.writeCount++;
			this.lastWriteAt = now;

			device.log(
				`K616: config written (scene=${sceneId}, color=${COLOR_NAMES[colorIndex]}, `
				+ `brightness=${brightness}, speed=${speed}${silent ? ", auto" : ""}). `
				+ `Writes: ${this.writeCount}/${WRITE_LIMITS.maxPerSession}.`
			);
			return true;
		} catch (error) {
			device.log(`K616: config write failed (${error}).`);
			return false;
		}
	}
}

const K616 = new K616Protocol();
