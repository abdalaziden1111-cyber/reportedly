import { useCallback, useRef, useState } from "react";

const VOLUME_STORAGE_KEY = "recordly-click-volume";
const DEFAULT_VOLUME = 0.5;

function loadClickVolume(): number {
	try {
		const saved = localStorage.getItem(VOLUME_STORAGE_KEY);
		if (saved !== null) {
			const v = parseFloat(saved);
			if (Number.isFinite(v) && v >= 0 && v <= 1) {
				return v;
			}
		}
	} catch {
		// localStorage unavailable
	}
	return DEFAULT_VOLUME;
}

function saveClickVolume(volume: number): void {
	try {
		localStorage.setItem(VOLUME_STORAGE_KEY, String(volume));
	} catch {
		// localStorage unavailable
	}
}

/**
 * Synthesize a short camera-shutter-like click sound using the Web Audio API.
 * No external audio file is needed.
 */
function playSynthesizedClick(volume: number): void {
	if (volume <= 0) return;

	try {
		const ctx = new AudioContext();
		const gain = ctx.createGain();
		gain.connect(ctx.destination);

		// Short noise burst for "click" texture
		const bufferSize = Math.floor(ctx.sampleRate * 0.08); // 80ms
		const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
		const data = buffer.getChannelData(0);

		// Generate filtered noise that sounds like a shutter click
		for (let i = 0; i < bufferSize; i++) {
			const t = i / ctx.sampleRate;
			// Combine a tone with noise for a mechanical click feel
			const tone = Math.sin(2 * Math.PI * 800 * t) * 0.6;
			const noise = (Math.random() * 2 - 1) * 0.4;
			data[i] = (tone + noise);
		}

		const source = ctx.createBufferSource();
		source.buffer = buffer;
		source.connect(gain);

		// Fast attack, quick decay envelope
		const now = ctx.currentTime;
		gain.gain.setValueAtTime(0, now);
		gain.gain.linearRampToValueAtTime(volume * 0.8, now + 0.005); // 5ms attack
		gain.gain.exponentialRampToValueAtTime(0.001, now + 0.08); // 80ms decay

		source.start(now);
		source.stop(now + 0.1);

		// Clean up context after playback
		source.onended = () => {
			void ctx.close();
		};
	} catch {
		// AudioContext unavailable
	}
}

export function useSoundEffects() {
	const [clickVolume, setClickVolumeState] = useState(loadClickVolume);
	const clickVolumeRef = useRef(clickVolume);

	const setClickVolume = useCallback((v: number) => {
		const clamped = Math.max(0, Math.min(1, v));
		clickVolumeRef.current = clamped;
		setClickVolumeState(clamped);
		saveClickVolume(clamped);
	}, []);

	const playClickSound = useCallback(() => {
		playSynthesizedClick(clickVolumeRef.current);
	}, []);

	return { clickVolume, setClickVolume, playClickSound };
}
