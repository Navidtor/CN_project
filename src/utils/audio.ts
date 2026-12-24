/**
 * Synthesizes realistic, speaker-audible 15-second 4-cylinder cold-start + idle +
 * gentle throttle rev PCM WAV audio (22050 Hz, 16-bit mono) with zero white noise.
 * Uses deterministic physical acoustics across 6 distinct Iranian-market engine profiles
 * so HTML5 <audio> plays reliably on mobile (including iOS silent mode) and 100% offline.
 */

export type EngineAudioProfile =
  | 'tu5_smooth'
  | 'xu7p_utility'
  | 'ef7_quick'
  | 'tu5_hatch'
  | 'm13_jumpstart'
  | 'tu5p_modern';

export const DEFAULT_ENGINE_SOUND_DURATION_SEC = 15;
export const DEFAULT_ENGINE_SAMPLE_RATE = 22050;

export interface EngineAudioSource {
  url: string;
  isBlobUrl: boolean;
  waveformBars: number[];
  revoke: () => void;
}

interface EngineProfileConfig {
  primeHz: number;
  primeGain: number;
  crankDurationSec: number;
  crankRateStart: number;
  crankRateEnd: number;
  crankSagDepth: number;
  starterBaseHz: number;
  starterGain: number;
  compThumpHz: number;
  compThumpGain: number;
  preCatchCough: boolean;
  flarePeakRpm: number;
  idleRpm: number;
  idleWanderRpm: number;
  rev1StartSec: number;
  rev1PeakOffsetSec: number;
  rev1DurSec: number;
  rev1PeakRpm: number;
  rev2StartSec: number;
  rev2PeakOffsetSec: number;
  rev2DurSec: number;
  rev2PeakRpm: number;
  exhaustHz: number;
  exhaustWeight: number;
  manifoldHz: number;
  manifoldWeight: number;
  midrangeHz: number;
  midrangeWeight: number;
  intakeHz: number;
  intakeWeight: number;
  injectorTickHz: number;
  valveTickHz: number;
  tickWeight: number;
  cylCadence: readonly [number, number, number, number];
  seedPhase: number;
}

const ENGINE_PROFILES: Record<EngineAudioProfile, EngineProfileConfig> = {
  tu5_smooth: {
    primeHz: 425,
    primeGain: 0.09,
    crankDurationSec: 1.12,
    crankRateStart: 3.35,
    crankRateEnd: 3.55,
    crankSagDepth: 0.21,
    starterBaseHz: 325,
    starterGain: 0.56,
    compThumpHz: 145,
    compThumpGain: 0.52,
    preCatchCough: false,
    flarePeakRpm: 2050,
    idleRpm: 850,
    idleWanderRpm: 9,
    rev1StartSec: 5.8,
    rev1PeakOffsetSec: 0.46,
    rev1DurSec: 1.6,
    rev1PeakRpm: 2680,
    rev2StartSec: 10.45,
    rev2PeakOffsetSec: 0.44,
    rev2DurSec: 1.55,
    rev2PeakRpm: 2420,
    exhaustHz: 132,
    exhaustWeight: 1.0,
    manifoldHz: 285,
    manifoldWeight: 1.0,
    midrangeHz: 605,
    midrangeWeight: 1.0,
    intakeHz: 1280,
    intakeWeight: 1.0,
    injectorTickHz: 2680,
    valveTickHz: 3880,
    tickWeight: 0.9,
    cylCadence: [1.06, 0.95, 1.04, 0.95],
    seedPhase: 0.4,
  },
  xu7p_utility: {
    primeHz: 395,
    primeGain: 0.1,
    crankDurationSec: 1.48,
    crankRateStart: 3.05,
    crankRateEnd: 3.28,
    crankSagDepth: 0.25,
    starterBaseHz: 295,
    starterGain: 0.58,
    compThumpHz: 118,
    compThumpGain: 0.64,
    preCatchCough: true,
    flarePeakRpm: 1880,
    idleRpm: 910,
    idleWanderRpm: 16,
    rev1StartSec: 5.95,
    rev1PeakOffsetSec: 0.52,
    rev1DurSec: 1.65,
    rev1PeakRpm: 2520,
    rev2StartSec: 10.55,
    rev2PeakOffsetSec: 0.48,
    rev2DurSec: 1.6,
    rev2PeakRpm: 2320,
    exhaustHz: 115,
    exhaustWeight: 1.24,
    manifoldHz: 248,
    manifoldWeight: 1.18,
    midrangeHz: 535,
    midrangeWeight: 0.96,
    intakeHz: 1150,
    intakeWeight: 0.9,
    injectorTickHz: 2540,
    valveTickHz: 3700,
    tickWeight: 1.15,
    cylCadence: [1.09, 0.92, 1.06, 0.93],
    seedPhase: 1.25,
  },
  ef7_quick: {
    primeHz: 440,
    primeGain: 0.085,
    crankDurationSec: 0.95,
    crankRateStart: 3.68,
    crankRateEnd: 3.88,
    crankSagDepth: 0.19,
    starterBaseHz: 345,
    starterGain: 0.54,
    compThumpHz: 158,
    compThumpGain: 0.5,
    preCatchCough: false,
    flarePeakRpm: 2180,
    idleRpm: 840,
    idleWanderRpm: 10,
    rev1StartSec: 5.7,
    rev1PeakOffsetSec: 0.42,
    rev1DurSec: 1.55,
    rev1PeakRpm: 2820,
    rev2StartSec: 10.35,
    rev2PeakOffsetSec: 0.42,
    rev2DurSec: 1.5,
    rev2PeakRpm: 2560,
    exhaustHz: 138,
    exhaustWeight: 0.98,
    manifoldHz: 305,
    manifoldWeight: 1.05,
    midrangeHz: 650,
    midrangeWeight: 1.1,
    intakeHz: 1360,
    intakeWeight: 1.12,
    injectorTickHz: 2760,
    valveTickHz: 3960,
    tickWeight: 0.95,
    cylCadence: [1.07, 0.94, 1.04, 0.95],
    seedPhase: 2.1,
  },
  tu5_hatch: {
    primeHz: 432,
    primeGain: 0.09,
    crankDurationSec: 1.18,
    crankRateStart: 3.42,
    crankRateEnd: 3.62,
    crankSagDepth: 0.21,
    starterBaseHz: 332,
    starterGain: 0.55,
    compThumpHz: 152,
    compThumpGain: 0.54,
    preCatchCough: false,
    flarePeakRpm: 2240,
    idleRpm: 880,
    idleWanderRpm: 12,
    rev1StartSec: 5.75,
    rev1PeakOffsetSec: 0.43,
    rev1DurSec: 1.6,
    rev1PeakRpm: 2900,
    rev2StartSec: 10.35,
    rev2PeakOffsetSec: 0.42,
    rev2DurSec: 1.55,
    rev2PeakRpm: 2640,
    exhaustHz: 146,
    exhaustWeight: 1.04,
    manifoldHz: 322,
    manifoldWeight: 1.08,
    midrangeHz: 695,
    midrangeWeight: 1.16,
    intakeHz: 1460,
    intakeWeight: 1.32,
    injectorTickHz: 2720,
    valveTickHz: 3920,
    tickWeight: 1.0,
    cylCadence: [1.08, 0.93, 1.05, 0.94],
    seedPhase: 3.05,
  },
  m13_jumpstart: {
    primeHz: 388,
    primeGain: 0.08,
    crankDurationSec: 2.3,
    crankRateStart: 2.68,
    crankRateEnd: 3.12,
    crankSagDepth: 0.3,
    starterBaseHz: 282,
    starterGain: 0.62,
    compThumpHz: 136,
    compThumpGain: 0.6,
    preCatchCough: true,
    flarePeakRpm: 1960,
    idleRpm: 970,
    idleWanderRpm: 20,
    rev1StartSec: 6.05,
    rev1PeakOffsetSec: 0.5,
    rev1DurSec: 1.6,
    rev1PeakRpm: 2580,
    rev2StartSec: 10.65,
    rev2PeakOffsetSec: 0.48,
    rev2DurSec: 1.55,
    rev2PeakRpm: 2360,
    exhaustHz: 152,
    exhaustWeight: 0.95,
    manifoldHz: 336,
    manifoldWeight: 1.06,
    midrangeHz: 715,
    midrangeWeight: 1.08,
    intakeHz: 1410,
    intakeWeight: 1.04,
    injectorTickHz: 2610,
    valveTickHz: 3810,
    tickWeight: 1.32,
    cylCadence: [1.1, 0.9, 1.07, 0.93],
    seedPhase: 4.15,
  },
  tu5p_modern: {
    primeHz: 452,
    primeGain: 0.08,
    crankDurationSec: 0.96,
    crankRateStart: 3.72,
    crankRateEnd: 3.92,
    crankSagDepth: 0.17,
    starterBaseHz: 352,
    starterGain: 0.52,
    compThumpHz: 148,
    compThumpGain: 0.48,
    preCatchCough: false,
    flarePeakRpm: 2100,
    idleRpm: 820,
    idleWanderRpm: 6,
    rev1StartSec: 5.85,
    rev1PeakOffsetSec: 0.44,
    rev1DurSec: 1.55,
    rev1PeakRpm: 2740,
    rev2StartSec: 10.45,
    rev2PeakOffsetSec: 0.43,
    rev2DurSec: 1.5,
    rev2PeakRpm: 2480,
    exhaustHz: 128,
    exhaustWeight: 1.02,
    manifoldHz: 274,
    manifoldWeight: 0.98,
    midrangeHz: 585,
    midrangeWeight: 0.98,
    intakeHz: 1240,
    intakeWeight: 1.04,
    injectorTickHz: 2740,
    valveTickHz: 3940,
    tickWeight: 0.78,
    cylCadence: [1.05, 0.96, 1.03, 0.96],
    seedPhase: 5.2,
  },
};

const CYLINDER_DETUNE = [1.016, 0.986, 1.009, 0.99] as const;

interface DampedMode {
  re: number;
  im: number;
  stepCos: number;
  stepSin: number;
  decay: number;
}

function createMode(): DampedMode {
  return { re: 0, im: 0, stepCos: 1, stepSin: 0, decay: 0 };
}

function triggerMode(
  mode: DampedMode,
  freqHz: number,
  tauSec: number,
  amplitude: number,
  sampleRate: number,
  subSampleFrac = 0
): void {
  const clampedFreq = Math.min(freqHz, sampleRate * 0.44);
  const omega = (2 * Math.PI * clampedFreq) / sampleRate;
  const decay = Math.exp(-1 / Math.max(1e-4, tauSec * sampleRate));
  const fracDecay = Math.pow(decay, subSampleFrac);
  const fracAngle = omega * subSampleFrac;
  mode.stepCos = Math.cos(omega);
  mode.stepSin = Math.sin(omega);
  mode.decay = decay;
  // Starts at sin(fracAngle) so zero-crossing onset is click-free
  mode.re = amplitude * fracDecay * Math.cos(fracAngle);
  mode.im = amplitude * fracDecay * Math.sin(fracAngle);
}

function addModeImpulse(
  mode: DampedMode,
  freqHz: number,
  tauSec: number,
  amplitude: number,
  sampleRate: number
): void {
  const clampedFreq = Math.min(freqHz, sampleRate * 0.44);
  const omega = (2 * Math.PI * clampedFreq) / sampleRate;
  mode.stepCos = Math.cos(omega);
  mode.stepSin = Math.sin(omega);
  mode.decay = Math.exp(-1 / Math.max(1e-4, tauSec * sampleRate));
  mode.re += amplitude;
}

function stepMode(mode: DampedMode): number {
  const nextRe = mode.decay * (mode.re * mode.stepCos - mode.im * mode.stepSin);
  const nextIm = mode.decay * (mode.re * mode.stepSin + mode.im * mode.stepCos);
  mode.re = nextRe;
  mode.im = nextIm;
  return nextIm;
}

interface CylinderVoice {
  exhaust: DampedMode;
  manifold: DampedMode;
  midrange: DampedMode;
  intake: DampedMode;
}

function createCylinderVoice(): CylinderVoice {
  return {
    exhaust: createMode(),
    manifold: createMode(),
    midrange: createMode(),
    intake: createMode(),
  };
}

function writeAsciiString(view: DataView, offset: number, text: string): void {
  for (let i = 0; i < text.length; i++) {
    view.setUint8(offset + i, text.charCodeAt(i));
  }
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  if (edge1 <= edge0) return x >= edge1 ? 1 : 0;
  const u = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return u * u * (3 - 2 * u);
}

interface RevState {
  rpmRatio: number;
  throttleLoad: number;
}

function computeRevBlip(
  t: number,
  startSec: number,
  peakOffsetSec: number,
  totalDurSec: number
): RevState {
  const dt = t - startSec;
  if (dt <= 0 || dt >= totalDurSec) {
    return { rpmRatio: 0, throttleLoad: 0 };
  }

  let rpmRatio: number;
  if (dt < peakOffsetSec) {
    const u = dt / peakOffsetSec;
    rpmRatio = Math.pow(Math.sin(u * Math.PI * 0.5), 1.3);
  } else {
    const v = (dt - peakOffsetSec) / Math.max(0.05, totalDurSec - peakOffsetSec);
    rpmRatio = Math.pow(Math.max(0, 1 - v), 1.85);
  }

  // Throttle butterfly snaps open ahead of peak RPM and closes quickly on lift-off
  const openEnd = peakOffsetSec * 0.85;
  const closeDur = Math.min(0.24, totalDurSec - openEnd);
  let throttleLoad = 0;
  if (dt < openEnd) {
    throttleLoad = smoothstep(0, Math.min(0.14, openEnd * 0.45), dt);
  } else if (dt < openEnd + closeDur) {
    throttleLoad = 1 - smoothstep(openEnd, openEnd + closeDur, dt);
  }

  return { rpmRatio, throttleLoad };
}

function resolveProfileConfig(profile?: EngineAudioProfile): EngineProfileConfig {
  if (profile && Object.prototype.hasOwnProperty.call(ENGINE_PROFILES, profile)) {
    return ENGINE_PROFILES[profile];
  }
  return ENGINE_PROFILES.tu5_smooth;
}

export type EngineAudioPhaseId = 'prime' | 'crank' | 'idle' | 'rev';

export interface EngineAudioPhase {
  id: EngineAudioPhaseId;
  labelFa: string;
  startSec: number;
  endSec: number;
  peakMarkersSec: number[];
}

export function getEngineAudioPhases(
  durationSec: number = DEFAULT_ENGINE_SOUND_DURATION_SEC,
  profile: EngineAudioProfile = 'tu5_smooth'
): EngineAudioPhase[] {
  const safeDuration = Math.max(
    1,
    Number.isFinite(durationSec) ? durationSec : DEFAULT_ENGINE_SOUND_DURATION_SEC
  );
  const cfg = resolveProfileConfig(profile);

  const timeScale = safeDuration < 5 ? safeDuration / 5 : 1;
  const primeEnd = 0.22 * timeScale;
  const crankStart = primeEnd;
  const crankDur = Math.min(cfg.crankDurationSec * timeScale, safeDuration * 0.42);
  const crankEnd = crankStart + crankDur;

  const revScale = safeDuration >= 12 ? 1 : safeDuration / 15;
  const rawRev1Start =
    safeDuration >= 12 ? cfg.rev1StartSec : Math.max(crankEnd + 1.0, cfg.rev1StartSec * revScale);
  const rev1Start = Math.min(safeDuration, rawRev1Start);
  const rev1PeakOffset = cfg.rev1PeakOffsetSec * (safeDuration >= 12 ? 1 : revScale);
  const rev1Dur = cfg.rev1DurSec * (safeDuration >= 12 ? 1 : revScale);
  const rev2Start =
    safeDuration >= 12
      ? cfg.rev2StartSec
      : Math.max(rev1Start + rev1Dur + 0.6, cfg.rev2StartSec * revScale);
  const rev2PeakOffset = cfg.rev2PeakOffsetSec * (safeDuration >= 12 ? 1 : revScale);

  const peakMarkersSec = [rev1Start + rev1PeakOffset, rev2Start + rev2PeakOffset].filter(
    (t) => t >= rev1Start && t <= safeDuration
  );

  return [
    {
      id: 'prime',
      labelFa: 'پرایم / رله',
      startSec: 0,
      endSec: primeEnd,
      peakMarkersSec: [],
    },
    {
      id: 'crank',
      labelFa: 'استارت سرد',
      startSec: crankStart,
      endSec: crankEnd,
      peakMarkersSec: [],
    },
    {
      id: 'idle',
      labelFa: 'دور آرام',
      startSec: crankEnd,
      endSec: rev1Start,
      peakMarkersSec: [],
    },
    {
      id: 'rev',
      labelFa: 'گازدهی (×۲)',
      startSec: rev1Start,
      endSec: safeDuration,
      peakMarkersSec,
    },
  ];
}

export function synthesizeEngineWavBuffer(
  durationSec: number = DEFAULT_ENGINE_SOUND_DURATION_SEC,
  sampleRate: number = DEFAULT_ENGINE_SAMPLE_RATE,
  profile: EngineAudioProfile = 'tu5_smooth'
): ArrayBuffer {
  const safeDuration = Math.max(
    1,
    Number.isFinite(durationSec) ? durationSec : DEFAULT_ENGINE_SOUND_DURATION_SEC
  );
  const safeSampleRate = Math.max(
    8000,
    Math.round(Number.isFinite(sampleRate) ? sampleRate : DEFAULT_ENGINE_SAMPLE_RATE)
  );
  const cfg = resolveProfileConfig(profile);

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

  // Timeline scaling if a short non-default duration (e.g. 2s in unit tests) is requested
  const timeScale = safeDuration < 5 ? safeDuration / 5 : 1;
  const primeEnd = 0.22 * timeScale;
  const crankStart = primeEnd;
  const crankDur = Math.min(cfg.crankDurationSec * timeScale, safeDuration * 0.42);
  const crankEnd = crankStart + crankDur;

  const revScale = safeDuration >= 12 ? 1 : safeDuration / 15;
  const rev1Start = safeDuration >= 12 ? cfg.rev1StartSec : Math.max(crankEnd + 1.0, cfg.rev1StartSec * revScale);
  const rev1PeakOffset = cfg.rev1PeakOffsetSec * (safeDuration >= 12 ? 1 : revScale);
  const rev1Dur = cfg.rev1DurSec * (safeDuration >= 12 ? 1 : revScale);
  const rev2Start = safeDuration >= 12 ? cfg.rev2StartSec : Math.max(rev1Start + rev1Dur + 0.6, cfg.rev2StartSec * revScale);
  const rev2PeakOffset = cfg.rev2PeakOffsetSec * (safeDuration >= 12 ? 1 : revScale);
  const rev2Dur = cfg.rev2DurSec * (safeDuration >= 12 ? 1 : revScale);

  const fadeOutDur = safeDuration >= 5 ? 0.5 : Math.min(0.35, safeDuration * 0.15);
  const fadeOutStart = Math.max(0, safeDuration - fadeOutDur);

  // Key relay + solenoid transient resonators
  const relayLow = createMode();
  const relayMid = createMode();
  const relayHigh = createMode();
  const relayAir = createMode();

  // Cranking compression thump & pinion engage resonators
  const compLow = createMode();
  const compBody = createMode();
  const compClack = createMode();

  // 4-cylinder combustion voice bank (1-3-4-2 order)
  const voices: CylinderVoice[] = [
    createCylinderVoice(),
    createCylinderVoice(),
    createCylinderVoice(),
    createCylinderVoice(),
  ];

  // Mechanical injector & valvetrain fast-decay tick resonators
  const injectorTick = createMode();
  const valveTick = createMode();

  const raw = new Float32Array(numSamples);

  const keyClickSample = Math.floor(0.024 * timeScale * safeSampleRate);
  const solenoidClickSample = Math.floor(0.185 * timeScale * safeSampleRate);
  const pinionEngageSample = Math.floor(crankStart * safeSampleRate);
  const preCatchSample = cfg.preCatchCough
    ? Math.floor((crankEnd - 0.17 * timeScale) * safeSampleRate)
    : -1;

  let primePhase = 0;
  let crankCyclePhase = 0;
  let lastCrankStroke = -1;
  let starterPhase = 0;
  let firingPhase = 0.92; // Ensures first combustion catch fires immediately at crankEnd
  let cylSlot = 0;
  let injectorFiredInCycle = false;
  let valveFiredInCycle = false;

  const fireCylinder = (
    slot: number,
    rpm: number,
    rpmNorm: number,
    load: number,
    flareBoost: number,
    breathing: number,
    strengthScale: number,
    subSampleFrac: number
  ) => {
    const voice = voices[slot];
    const cadence = cfg.cylCadence[slot];
    const detune = CYLINDER_DETUNE[slot];
    const firingHz = Math.max(10, rpm / 30);
    const tauScale = Math.max(0.52, Math.min(1.06, 29 / firingHz));
    // Compensate voice overlap density at higher firing rates so revs stay crisp & un-squashed
    const densityComp = 1 / (1 + 0.34 * rpmNorm);

    // Dynamic combustion strength: distinct idle valleys vs punchy catch flare and rev blips
    const baseAmp =
      (0.32 + 0.46 * load + 0.24 * flareBoost + 0.28 * rpmNorm) *
      densityComp *
      cadence *
      breathing *
      strengthScale;

    const fExhaust = cfg.exhaustHz * (1 + 0.25 * rpmNorm) * detune;
    const fManifold = cfg.manifoldHz * (1 + 0.27 * rpmNorm) * detune;
    const fMidrange = cfg.midrangeHz * (1 + 0.22 * rpmNorm) * detune;
    const fIntake = cfg.intakeHz * (1 + 0.19 * rpmNorm) * detune;

    triggerMode(
      voice.exhaust,
      fExhaust,
      0.024 * tauScale,
      baseAmp * (0.48 + 0.2 * load + 0.18 * rpmNorm) * cfg.exhaustWeight,
      safeSampleRate,
      subSampleFrac
    );
    triggerMode(
      voice.manifold,
      fManifold,
      0.0155 * tauScale,
      baseAmp * (0.44 + 0.28 * load + 0.16 * rpmNorm) * cfg.manifoldWeight,
      safeSampleRate,
      subSampleFrac
    );
    triggerMode(
      voice.midrange,
      fMidrange,
      0.0088 * tauScale,
      baseAmp * (0.3 + 0.52 * load + 0.22 * flareBoost + 0.18 * rpmNorm) * cfg.midrangeWeight,
      safeSampleRate,
      subSampleFrac
    );
    triggerMode(
      voice.intake,
      fIntake,
      0.005 * tauScale,
      baseAmp * (0.07 + 0.64 * load + 0.24 * flareBoost + 0.14 * rpmNorm) * cfg.intakeWeight,
      safeSampleRate,
      subSampleFrac
    );
  };

  for (let i = 0; i < numSamples; i++) {
    const t = i / safeSampleRate;
    let sample = 0;

    // -------------------------------------------------------------------------
    // Phase A (0.00 - 0.22s): Key/solenoid relay clicks + soft fuel-pump prime
    // -------------------------------------------------------------------------
    if (i === keyClickSample) {
      addModeImpulse(relayLow, 290, 0.01, 0.14, safeSampleRate);
      addModeImpulse(relayMid, 1480, 0.0045, 0.24, safeSampleRate);
      addModeImpulse(relayHigh, 2920, 0.0032, 0.2, safeSampleRate);
      addModeImpulse(relayAir, 4380, 0.0022, 0.11, safeSampleRate);
    } else if (i === solenoidClickSample) {
      addModeImpulse(relayLow, 240, 0.013, 0.22, safeSampleRate);
      addModeImpulse(relayMid, 1220, 0.0055, 0.28, safeSampleRate);
      addModeImpulse(relayHigh, 2650, 0.0036, 0.18, safeSampleRate);
      addModeImpulse(relayAir, 4120, 0.0024, 0.1, safeSampleRate);
    }

    if (t < primeEnd + 0.04) {
      const primeAttack = smoothstep(0.03 * timeScale, 0.075 * timeScale, t);
      const primeRelease = 1 - smoothstep(0.185 * timeScale, primeEnd + 0.015, t);
      const primeEnv = primeAttack * primeRelease;
      if (primeEnv > 0.0001) {
        const primeFreq = cfg.primeHz * (1 + 0.018 * Math.sin(2 * Math.PI * 6 * t));
        primePhase += (2 * Math.PI * primeFreq) / safeSampleRate;
        const primeTone =
          0.74 * Math.sin(primePhase) +
          0.2 * Math.sin(2 * primePhase + 0.3) +
          0.06 * Math.sin(3 * primePhase + 0.9);
        sample += primeTone * primeEnv * cfg.primeGain;
      }
      sample +=
        stepMode(relayLow) + stepMode(relayMid) + stepMode(relayHigh) + stepMode(relayAir);
    }

    // -------------------------------------------------------------------------
    // Phase B (0.22s .. crankEnd): Starter gear whine + compression chug thumps
    // -------------------------------------------------------------------------
    if (i === pinionEngageSample) {
      addModeImpulse(compLow, 195, 0.018, 0.26, safeSampleRate);
      addModeImpulse(compClack, 960, 0.0085, 0.22, safeSampleRate);
    }

    if (t >= crankStart && t <= crankEnd + 0.14) {
      const crankU = Math.max(0, Math.min(1, (t - crankStart) / Math.max(0.05, crankDur)));
      const strokesPerSec =
        cfg.crankRateStart + (cfg.crankRateEnd - cfg.crankRateStart) * crankU;
      crankCyclePhase += strokesPerSec / safeSampleRate;

      const strokeIdx = Math.floor(crankCyclePhase);
      if (strokeIdx > lastCrankStroke && t < crankEnd - 0.02) {
        lastCrankStroke = strokeIdx;
        const strokeCadence = cfg.cylCadence[strokeIdx & 3];
        const strokeStrength = (0.86 + 0.14 * crankU) * strokeCadence;
        triggerMode(
          compLow,
          cfg.compThumpHz * (0.97 + 0.06 * (strokeIdx & 1)),
          0.042,
          cfg.compThumpGain * strokeStrength,
          safeSampleRate
        );
        triggerMode(
          compBody,
          cfg.compThumpHz * 2.18,
          0.022,
          cfg.compThumpGain * 0.44 * strokeStrength,
          safeSampleRate
        );
        triggerMode(
          compClack,
          890 + (strokeIdx & 3) * 35,
          0.009,
          0.16 * strokeStrength,
          safeSampleRate
        );
      }

      const theta = 2 * Math.PI * crankCyclePhase;
      // Asymmetric compression loading curve (slower rise into TDC, quicker expansion release)
      const compWave = 0.5 + 0.5 * Math.cos(theta - 0.36 * Math.sin(theta));

      let speedFactor = 1 - cfg.crankSagDepth * (compWave - 0.42);
      let crankEnv = smoothstep(crankStart, crankStart + 0.045, t);
      if (t > crankEnd) {
        const spinDown = Math.max(0, 1 - (t - crankEnd) / 0.11);
        crankEnv *= spinDown * spinDown;
        speedFactor *= 0.84 + 0.16 * spinDown;
      }

      starterPhase += (2 * Math.PI * cfg.starterBaseHz * speedFactor) / safeSampleRate;
      const gearWhine =
        0.38 * Math.sin(starterPhase) +
        0.31 * Math.sin(2 * starterPhase + 0.45) +
        0.14 * Math.sin(3 * starterPhase + 1.05) +
        0.24 * Math.sin(4 * starterPhase + 0.72) +
        0.18 * Math.sin(5.156 * starterPhase + 1.85);

      const loadMod = 0.38 + 0.84 * compWave;
      sample += gearWhine * loadMod * crankEnv * cfg.starterGain;
      sample += stepMode(compLow) + stepMode(compBody) + stepMode(compClack);
    }

    // Optional pre-catch partial combustion cough on older/jumpstart engines
    if (i === preCatchSample && preCatchSample > 0) {
      fireCylinder(cylSlot, 520, 0.04, 0.32, 0.2, 1, 0.55, 0);
      cylSlot = (cylSlot + 1) & 3;
    }

    // -------------------------------------------------------------------------
    // Phase C & D (crankEnd .. end): Ignition catch flare + steady idle + 2 revs
    // -------------------------------------------------------------------------
    if (t >= crankEnd - 0.02 || preCatchSample > 0) {
      if (t >= crankEnd - 0.02) {
        const dtPost = Math.max(0, t - crankEnd);
        const onsetEnv = smoothstep(crankEnd - 0.02, crankEnd + 0.04, t);

        // Cold-start ignition flare (~0.75s high-energy surge) settling smoothly to idle
        const catchRise = 1 - Math.exp(-dtPost / 0.07);
        const flareRise = smoothstep(0, 0.2, dtPost);
        const flareDecay = Math.exp(-Math.max(0, dtPost - 0.24) / 0.55);
        const flareEnv = flareRise * flareDecay;

        const coldFastIdle = 95 * Math.exp(-dtPost / 3.6);
        const idleWander =
          cfg.idleWanderRpm *
          (0.62 * Math.sin(2 * Math.PI * 0.43 * dtPost + cfg.seedPhase) +
            0.38 * Math.sin(2 * Math.PI * 0.79 * dtPost + cfg.seedPhase * 1.7));

        const rev1 = computeRevBlip(t, rev1Start, rev1PeakOffset, rev1Dur);
        const rev2 = computeRevBlip(t, rev2Start, rev2PeakOffset, rev2Dur);

        const baseIdleRpm = cfg.idleRpm + coldFastIdle + idleWander;
        const flareRpmAdd = (cfg.flarePeakRpm - cfg.idleRpm) * flareEnv;
        const rev1RpmAdd = (cfg.rev1PeakRpm - cfg.idleRpm) * rev1.rpmRatio;
        const rev2RpmAdd = (cfg.rev2PeakRpm - cfg.idleRpm) * rev2.rpmRatio;

        const rpm = Math.max(
          260,
          baseIdleRpm * catchRise + 260 * (1 - catchRise) + flareRpmAdd + rev1RpmAdd + rev2RpmAdd
        );
        const rpmNorm = Math.max(0, Math.min(1, (rpm - 760) / 2200));

        const flareLoad =
          smoothstep(0, 0.09, dtPost) * Math.exp(-Math.max(0, dtPost - 0.2) / 0.44);
        const load = Math.max(
          0,
          Math.min(1, Math.max(flareLoad, rev1.throttleLoad, rev2.throttleLoad * 0.9))
        );
        const breathing =
          1 +
          0.055 * Math.sin(2 * Math.PI * 1.13 * dtPost + cfg.seedPhase) +
          0.03 * Math.sin(2 * Math.PI * 1.91 * dtPost + cfg.seedPhase * 2.1);

        const firingHz = Math.max(9, rpm / 30);
        const phaseInc = firingHz / safeSampleRate;
        firingPhase += phaseInc;

        if (firingPhase >= 1) {
          firingPhase -= 1;
          const subFrac = Math.min(0.999, firingPhase / Math.max(1e-6, phaseInc));
          fireCylinder(cylSlot, rpm, rpmNorm, load, flareLoad, breathing, onsetEnv, subFrac);
          cylSlot = (cylSlot + 1) & 3;
          injectorFiredInCycle = false;
          valveFiredInCycle = false;
        }

        // Deterministic fast-decay injector & valvetrain mechanical ticks (never continuous hiss)
        if (!injectorFiredInCycle && firingPhase >= 0.18) {
          injectorFiredInCycle = true;
          const tickCadence = cfg.cylCadence[cylSlot];
          triggerMode(
            injectorTick,
            cfg.injectorTickHz * CYLINDER_DETUNE[cylSlot],
            0.00125,
            (0.085 + 0.035 * rpmNorm) * cfg.tickWeight * tickCadence * onsetEnv,
            safeSampleRate
          );
        }
        if (!valveFiredInCycle && firingPhase >= 0.56) {
          valveFiredInCycle = true;
          const tickCadence = cfg.cylCadence[(cylSlot + 2) & 3];
          triggerMode(
            valveTick,
            cfg.valveTickHz * CYLINDER_DETUNE[(cylSlot + 1) & 3],
            0.00085,
            (0.055 + 0.028 * rpmNorm) * cfg.tickWeight * tickCadence * onsetEnv,
            safeSampleRate
          );
        }

        // Subtle firing-locked exhaust body harmonics (4th & 6th firing order: ~115-550 Hz)
        const fAngle = 2 * Math.PI * firingPhase;
        const harmonicBody =
          (0.072 * Math.sin(4 * fAngle) + 0.046 * Math.sin(6 * fAngle + 0.6)) *
          (0.62 + 0.85 * load + 0.72 * rpmNorm) *
          onsetEnv *
          cfg.exhaustWeight;
        sample += harmonicBody;
      }

      // Advance all 4 cylinder combustion voices + mechanical tick resonators
      let engineSum = 0;
      for (let v = 0; v < 4; v++) {
        const voice = voices[v];
        engineSum +=
          stepMode(voice.exhaust) +
          stepMode(voice.manifold) +
          stepMode(voice.midrange) +
          stepMode(voice.intake);
      }
      sample += engineSum + stepMode(injectorTick) + stepMode(valveTick);
    }

    // Smooth raised-cosine edge fade-in and tail fade-out (14.5-15.0s on 15s clip)
    const fadeIn =
      t < 0.015 ? 0.5 - 0.5 * Math.cos((Math.PI * t) / 0.015) : 1;
    const fadeOut =
      t > fadeOutStart
        ? 0.5 + 0.5 * Math.cos((Math.PI * Math.min(1, (t - fadeOutStart) / Math.max(0.02, fadeOutDur))))
        : 1;

    raw[i] = Number.isFinite(sample) ? sample * fadeIn * fadeOut : 0;
  }

  // 1st-order DC blocker (~14 Hz HPF) + pre-saturation peak scaling
  const dcPole = 0.996;
  let prevIn = 0;
  let prevOut = 0;
  let sum = 0;
  let prePeak = 0;
  for (let i = 0; i < numSamples; i++) {
    const x = raw[i];
    const y = x - prevIn + dcPole * prevOut;
    prevIn = x;
    prevOut = y;
    raw[i] = y;
    sum += y;
    const absY = Math.abs(y);
    if (absY > prePeak) prePeak = absY;
  }

  const preMean = numSamples > 0 ? sum / numSamples : 0;
  const preNorm = prePeak > 1e-6 ? 1 / prePeak : 0;

  // Warm analog-style tanh soft-limiter (gently tames rare constructive spikes while
  // keeping idle crisp and clearly audible on phone and laptop speakers)
  const drive = 2.05;
  const invTanhDrive = 1 / Math.tanh(drive);
  let postSum = 0;
  for (let i = 0; i < numSamples; i++) {
    const normalized = (raw[i] - preMean) * preNorm;
    const saturated = Math.tanh(normalized * drive) * invTanhDrive;
    raw[i] = saturated;
    postSum += saturated;
  }

  // Final post-saturation DC removal & peak discovery
  const postMean = numSamples > 0 ? postSum / numSamples : 0;
  let peak = 0;
  for (let i = 0; i < numSamples; i++) {
    const centered = raw[i] - postMean;
    raw[i] = centered;
    const absVal = Math.abs(centered);
    if (absVal > peak) {
      peak = absVal;
    }
  }

  // Normalize peak cleanly to ~0.88 full-scale (±28800) and write 16-bit PCM
  const TARGET_PEAK_INT16 = 28800;
  const normScale = peak > 1e-6 ? TARGET_PEAK_INT16 / peak : 0;

  for (let i = 0; i < numSamples; i++) {
    const scaled = raw[i] * normScale;
    const clamped = Math.max(-32767, Math.min(32767, Math.round(Number.isFinite(scaled) ? scaled : 0)));
    view.setInt16(44 + i * 2, clamped, true);
  }

  return buffer;
}

export function computeWaveformBarsFromWavBuffer(
  buffer: ArrayBuffer,
  barCount: number = 72
): number[] {
  const safeBarCount = Math.max(1, Math.round(Number.isFinite(barCount) ? barCount : 72));
  const MIN_BAR = 14;
  const MAX_BAR = 96;

  if (!buffer || buffer.byteLength <= 44) {
    return Array.from({ length: safeBarCount }, () => MIN_BAR);
  }

  const view = new DataView(buffer);
  const sampleCount = Math.floor((buffer.byteLength - 44) / 2);
  if (sampleCount <= 0) {
    return Array.from({ length: safeBarCount }, () => MIN_BAR);
  }

  const rmsValues = new Float64Array(safeBarCount);
  let maxRms = 0;

  for (let b = 0; b < safeBarCount; b++) {
    const startSample = Math.floor((b * sampleCount) / safeBarCount);
    const endSample = Math.max(
      startSample + 1,
      Math.min(sampleCount, Math.floor(((b + 1) * sampleCount) / safeBarCount))
    );
    let sumSq = 0;
    const count = endSample - startSample;

    for (let s = startSample; s < endSample; s++) {
      const normalized = view.getInt16(44 + s * 2, true) / 32768;
      sumSq += normalized * normalized;
    }

    const rms = count > 0 ? Math.sqrt(sumSq / count) : 0;
    rmsValues[b] = rms;
    if (rms > maxRms) {
      maxRms = rms;
    }
  }

  if (maxRms <= 1e-9) {
    return Array.from({ length: safeBarCount }, () => MIN_BAR);
  }

  const bars: number[] = new Array(safeBarCount);
  const span = MAX_BAR - MIN_BAR;
  for (let b = 0; b < safeBarCount; b++) {
    const ratio = rmsValues[b] / maxRms;
    const height = Math.round(MIN_BAR + ratio * span);
    bars[b] = Math.max(MIN_BAR, Math.min(MAX_BAR, height));
  }
  return bars;
}

export function createEngineSoundWavBlob(
  durationSec: number = DEFAULT_ENGINE_SOUND_DURATION_SEC,
  profile: EngineAudioProfile = 'tu5_smooth'
): Blob {
  const buffer = synthesizeEngineWavBuffer(durationSec, DEFAULT_ENGINE_SAMPLE_RATE, profile);
  return new Blob([buffer], { type: 'audio/wav' });
}

const BASE64_ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';

function arrayBufferToBase64(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer);
  if (typeof btoa === 'function') {
    let binary = '';
    const chunkSize = 0x8000;
    for (let i = 0; i < bytes.length; i += chunkSize) {
      const chunk = bytes.subarray(i, Math.min(i + chunkSize, bytes.length));
      binary += String.fromCharCode(...chunk);
    }
    return btoa(binary);
  }

  let output = '';
  for (let i = 0; i < bytes.length; i += 3) {
    const b0 = bytes[i];
    const hasB1 = i + 1 < bytes.length;
    const hasB2 = i + 2 < bytes.length;
    const b1 = hasB1 ? bytes[i + 1] : 0;
    const b2 = hasB2 ? bytes[i + 2] : 0;
    const triple = (b0 << 16) | (b1 << 8) | b2;

    output +=
      BASE64_ALPHABET[(triple >>> 18) & 0x3f] +
      BASE64_ALPHABET[(triple >>> 12) & 0x3f] +
      (hasB1 ? BASE64_ALPHABET[(triple >>> 6) & 0x3f] : '=') +
      (hasB2 ? BASE64_ALPHABET[triple & 0x3f] : '=');
  }
  return output;
}

export function createEngineSoundAudioSource(
  durationSec: number = DEFAULT_ENGINE_SOUND_DURATION_SEC,
  profile: EngineAudioProfile = 'tu5_smooth',
  customAudioUrl?: string
): EngineAudioSource {
  const buffer = synthesizeEngineWavBuffer(durationSec, DEFAULT_ENGINE_SAMPLE_RATE, profile);
  const waveformBars = computeWaveformBarsFromWavBuffer(buffer);

  if (customAudioUrl) {
    return {
      url: customAudioUrl,
      isBlobUrl: false,
      waveformBars,
      revoke: () => {},
    };
  }

  if (typeof URL !== 'undefined' && typeof URL.createObjectURL === 'function') {
    const blob = new Blob([buffer], { type: 'audio/wav' });
    const url = URL.createObjectURL(blob);
    return {
      url,
      isBlobUrl: true,
      waveformBars,
      revoke: () => {
        try {
          URL.revokeObjectURL(url);
        } catch {
          // ignore cleanup failure
        }
      },
    };
  }

  const base64 = arrayBufferToBase64(buffer);
  return {
    url: `data:audio/wav;base64,${base64}`,
    isBlobUrl: false,
    waveformBars,
    revoke: () => {},
  };
}
