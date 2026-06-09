export type WebcamShape = "circle" | "square" | "rounded" | "rectangle";

export type WebcamShapeConfig = {
	id: WebcamShape;
	label: string;
	emoji: string;
	borderRadius: string;
	width: number;
	height: number;
};

export const WEBCAM_SHAPE_CONFIGS: WebcamShapeConfig[] = [
	{ id: "circle", label: "Circle", emoji: "⭕", borderRadius: "50%", width: 288, height: 288 },
	{ id: "square", label: "Square", emoji: "⬜", borderRadius: "0px", width: 288, height: 288 },
	{ id: "rounded", label: "Rounded", emoji: "🔲", borderRadius: "24px", width: 288, height: 288 },
	{ id: "rectangle", label: "Rectangle", emoji: "▬", borderRadius: "12px", width: 384, height: 216 },
];

export const DEFAULT_WEBCAM_SHAPE: WebcamShape = "rounded";
const SHAPE_STORAGE_KEY = "recordly-webcam-shape";

export function loadWebcamShape(): WebcamShape {
	try {
		const saved = localStorage.getItem(SHAPE_STORAGE_KEY);
		if (saved && WEBCAM_SHAPE_CONFIGS.some((s) => s.id === saved)) {
			return saved as WebcamShape;
		}
	} catch {
		// localStorage unavailable
	}
	return DEFAULT_WEBCAM_SHAPE;
}

export function saveWebcamShape(shape: WebcamShape): void {
	try {
		localStorage.setItem(SHAPE_STORAGE_KEY, shape);
	} catch {
		// localStorage unavailable
	}
}

export function getShapeConfig(shape: WebcamShape): WebcamShapeConfig {
	return (
		WEBCAM_SHAPE_CONFIGS.find((s) => s.id === shape) ??
		WEBCAM_SHAPE_CONFIGS.find((s) => s.id === DEFAULT_WEBCAM_SHAPE)!
	);
}
