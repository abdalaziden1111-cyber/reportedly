export type RecordingQualityPreset = "good" | "better" | "best" | "ultra";

export type RecordingQualityConfig = {
	id: RecordingQualityPreset;
	label: string;
	emoji: string;
	width: number;
	height: number;
	fps: number;
	fileSizePerMin: string;
};

export const RECORDING_QUALITY_PRESETS: RecordingQualityConfig[] = [
	{
		id: "good",
		label: "Good",
		emoji: "🟢",
		width: 1920,
		height: 1080,
		fps: 30,
		fileSizePerMin: "~150 MB/min",
	},
	{
		id: "better",
		label: "Better",
		emoji: "🔵",
		width: 1920,
		height: 1080,
		fps: 60,
		fileSizePerMin: "~300 MB/min",
	},
	{
		id: "best",
		label: "Best",
		emoji: "🟣",
		width: 3840,
		height: 2160,
		fps: 60,
		fileSizePerMin: "~600 MB/min",
	},
	{
		id: "ultra",
		label: "Ultra",
		emoji: "⭐",
		width: 3840,
		height: 2160,
		fps: 120,
		fileSizePerMin: "~1.2 GB/min",
	},
];

export const DEFAULT_QUALITY_PRESET: RecordingQualityPreset = "best";
const QUALITY_STORAGE_KEY = "recordly-recording-quality";

export function loadQualityPreset(): RecordingQualityPreset {
	try {
		const saved = localStorage.getItem(QUALITY_STORAGE_KEY);
		if (saved && RECORDING_QUALITY_PRESETS.some((p) => p.id === saved)) {
			return saved as RecordingQualityPreset;
		}
	} catch {
		// localStorage unavailable
	}
	return DEFAULT_QUALITY_PRESET;
}

export function saveQualityPreset(preset: RecordingQualityPreset): void {
	try {
		localStorage.setItem(QUALITY_STORAGE_KEY, preset);
	} catch {
		// localStorage unavailable
	}
}

export function getQualityConfig(preset: RecordingQualityPreset): RecordingQualityConfig {
	return (
		RECORDING_QUALITY_PRESETS.find((p) => p.id === preset) ??
		RECORDING_QUALITY_PRESETS.find((p) => p.id === DEFAULT_QUALITY_PRESET)!
	);
}
