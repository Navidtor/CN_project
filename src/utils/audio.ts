/**
 * Synthesizes a 15-second 4-cylinder engine idle + gentle throttle rev as a real
 * PCM WAV Blob so HTML5 <audio> plays reliably on mobile (including iOS when the
 * hardware ringer/silent switch is enabled) and 100% offline/LAN.
 */

export const DEFAULT_ENGINE_SOUND_DURATION_SEC = 15;
export const DEFAULT_ENGINE_SAMPLE_RATE = 16000;

export interface EngineAudioSource {
  url: string;
  isBlobUrl: boolean;
  revoke: () => void;
}

function writeAsciiString(view: DataView, offset: number, text: string): void {
  for (let i = 0; i < text.length; i++) {
    view.setUint8(offset + i, text.charCodeAt(i));
  }
}

function revEnvelope(t: number, center: number): number {
  const dt = t - center;
  if (dt < 0 || dt > 1.8) return 0;
  if (dt < 0.6) return dt / 0.6;
  return Math.max(0, 1 - (dt - 0.6) / 1.2);
}

export function synthesizeEngineWavBuffer(
  durationSec: number = DEFAULT_ENGINE_SOUND_DURATION_SEC,
  sampleRate: number = DEFAULT_ENGINE_SAMPLE_RATE
): ArrayBuffer {
  const safeDuration = Math.max(1, Number.isFinite(durationSec) ? durationSec : DEFAULT_ENGINE_SOUND_DURATION_SEC);
  const safeSampleRate = Math.max(8000, Math.round(Number.isFinite(sampleRate) ? sampleRate : DEFAULT_ENGINE_SAMPLE_RATE));

  const numSamples = Math.floor(safeDuration * safeSampleRate);
  const dataLength = numSamples * 2;
  const buffer = new ArrayBuffer(44 + dataLength);
  const view = new DataView(buffer);

  // RIFF / WAVE 16-bit mono PCM header
  writeAsciiString(view, 0, 'RIFF');
  view.setUint32(4, 36 + dataLength, true);
  writeAsciiString(view, 8, 'WAVE');
  writeAsciiString(view, 12, 'fmt ');
  view.setUint32(16, 16, true); // PCM chunk size
  view.setUint16(20, 1, true); // AudioFormat = 1 (PCM)
  view.setUint16(22, 1, true); // NumChannels = 1 (Mono)
  view.setUint32(24, safeSampleRate, true);
  view.setUint32(28, safeSampleRate * 2, true); // ByteRate
  view.setUint16(32, 2, true); // BlockAlign
  view.setUint16(34, 16, true); // BitsPerSample
  writeAsciiString(view, 36, 'data');
  view.setUint32(40, dataLength, true);

  let phase = 0;
  let lfoPhase = 0;
  let noiseState = 0x12345678;
  let filteredNoise = 0;

  for (let i = 0; i < numSamples; i++) {
    const t = i / safeSampleRate;

    // Brief starter crank signature in first 0.55s followed by steady idle + 2 throttle revs
    const starterBoost = t < 0.55 ? 0.28 * Math.sin(2 * Math.PI * 6.5 * t) : 0;
    const rev1 = revEnvelope(t, 4.5);
    const rev2 = revEnvelope(t, 9.5);
    const throttle = Math.max(rev1, rev2);

    const fundamentalHz = 29 + throttle * 25 + starterBoost * 8;
    phase += (2 * Math.PI * fundamentalHz) / safeSampleRate;
    lfoPhase += (2 * Math.PI * 14) / safeSampleRate;

    // Deterministic LCG noise shaped through low-pass filter for air intake / belt sound
    noiseState = (1664525 * noiseState + 1013904223) >>> 0;
    const white = (noiseState / 0xffffffff) * 2 - 1;
    filteredNoise = filteredNoise * 0.86 + white * 0.14;

    const harmonic1 = Math.sin(phase);
    const harmonic2 = 0.65 * Math.sin(2 * phase);
    const harmonic3 = 0.35 * Math.sin(3 * phase);
    const harmonic4 = 0.18 * Math.sin(4 * phase);
    const valvePulse = 0.88 + 0.12 * Math.sin(lfoPhase);

    const rawEngine = Math.tanh((harmonic1 + harmonic2 + harmonic3 + harmonic4) * 0.9) * valvePulse;
    const combined = rawEngine * (0.48 + throttle * 0.22) + filteredNoise * (0.14 + throttle * 0.12);

    // Smooth fade-in and fade-out
    const fadeIn = Math.min(1, t / 0.2);
    const fadeOut = Math.min(1, Math.max(0, (safeDuration - t) / 0.35));
    const sample = Math.max(-1, Math.min(1, combined * fadeIn * fadeOut * 0.85));

    view.setInt16(44 + i * 2, Math.round(sample * 32767), true);
  }

  return buffer;
}

export function createEngineSoundWavBlob(
  durationSec: number = DEFAULT_ENGINE_SOUND_DURATION_SEC
): Blob {
  const buffer = synthesizeEngineWavBuffer(durationSec, DEFAULT_ENGINE_SAMPLE_RATE);
  return new Blob([buffer], { type: 'audio/wav' });
}

function arrayBufferToBase64(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer);
  let binary = '';
  const chunkSize = 0x8000;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    const chunk = bytes.subarray(i, Math.min(i + chunkSize, bytes.length));
    binary += String.fromCharCode(...chunk);
  }
  if (typeof btoa === 'function') {
    return btoa(binary);
  }
  return Buffer.from(bytes).toString('base64');
}

export function createEngineSoundAudioSource(
  durationSec: number = DEFAULT_ENGINE_SOUND_DURATION_SEC
): EngineAudioSource {
  if (typeof URL !== 'undefined' && typeof URL.createObjectURL === 'function') {
    const blob = createEngineSoundWavBlob(durationSec);
    const url = URL.createObjectURL(blob);
    return {
      url,
      isBlobUrl: true,
      revoke: () => {
        try {
          URL.revokeObjectURL(url);
        } catch {
          // ignore cleanup failure
        }
      },
    };
  }

  const buffer = synthesizeEngineWavBuffer(durationSec, DEFAULT_ENGINE_SAMPLE_RATE);
  const base64 = arrayBufferToBase64(buffer);
  return {
    url: `data:audio/wav;base64,${base64}`,
    isBlobUrl: false,
    revoke: () => {},
  };
}
