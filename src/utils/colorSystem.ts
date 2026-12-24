export interface Oklch {
  l: number;
  c: number;
  h: number;
}

export interface Oklab {
  l: number;
  a: number;
  b: number;
}

export interface Rgb {
  r: number;
  g: number;
  b: number;
}

export type Gamut = 'srgb' | 'p3';
export type CvdType = 'normal' | 'deuteranopia' | 'protanopia' | 'tritanopia';
export type ThemeMode = 'light' | 'dark';
export type AuctionCategoryKey = 'governmental' | 'insurance' | 'impounded' | 'setad';

export interface PaletteTokenPair {
  bg: Oklch;
  fg: Oklch;
  minWcag: number;
  minLc: number;
  p3ChromaBg?: number;
  p3ChromaFg?: number;
}

export interface OptionPaletteManifest {
  id: 'A' | 'B' | 'C';
  name: string;
  surfaces: {
    light: { z0: Oklch; z1: Oklch; z2: Oklch; z3: Oklch; chrome: Oklch };
    dark: { z0: Oklch; z1: Oklch; z2: Oklch; z3: Oklch; chrome: Oklch };
  };
  pairs: {
    light: Record<string, PaletteTokenPair>;
    dark: Record<string, PaletteTokenPair>;
  };
}

export interface AuctionCategoryColorSet {
  bg: Oklch;
  fg: Oklch;
  dot: Oklch;
}

// APCA-W3 0.0.98G-4g exact normative constants (Andrew Somers / Myndex)
const APCA = {
  mainTRC: 2.4,
  sRco: 0.2126729,
  sGco: 0.7151522,
  sBco: 0.0721750,
  blkThrs: 0.022,
  blkClmp: 1.414,
  deltaYmin: 0.0005,
  normBG: 0.56,
  normTXT: 0.57,
  revBG: 0.65,
  revTXT: 0.62,
  scaleBoW: 1.14,
  scaleWoB: 1.14,
  loClip: 0.1,
  loBoWoffset: 0.027,
  loWoBoffset: 0.027,
} as const;

// Machado, Oliveira & Fernandes (2009) severity = 1.0 linear sRGB CVD simulation matrices
const CVD_MATRICES: Record<Exclude<CvdType, 'normal'>, readonly [readonly [number, number, number], readonly [number, number, number], readonly [number, number, number]]> = {
  protanopia: [
    [0.152286, 1.052583, -0.204868],
    [0.114503, 0.786281, 0.099216],
    [-0.003882, -0.048116, 1.051998],
  ],
  deuteranopia: [
    [0.367322, 0.860646, -0.227968],
    [0.280085, 0.672501, 0.047413],
    [-0.011820, 0.042940, 0.968881],
  ],
  tritanopia: [
    [1.255528, -0.076749, -0.178779],
    [-0.078411, 0.930809, 0.147602],
    [0.004733, 0.691367, 0.303900],
  ],
};

export function oklchToOklab(color: Oklch): Oklab {
  const rad = (color.h * Math.PI) / 180;
  return {
    l: color.l,
    a: color.c * Math.cos(rad),
    b: color.c * Math.sin(rad),
  };
}

export function oklabToOklch(lab: Oklab): Oklch {
  const c = Math.hypot(lab.a, lab.b);
  if (c < 1e-8) {
    return { l: lab.l, c: 0, h: 0 };
  }
  const h = ((Math.atan2(lab.b, lab.a) * 180) / Math.PI + 360) % 360;
  return { l: lab.l, c, h };
}

export function oklchToLinearSrgb(color: Oklch): Rgb {
  const { l, a, b } = oklchToOklab(color);

  const l_ = l + 0.3963377774 * a + 0.2158037573 * b;
  const m_ = l - 0.1055613458 * a - 0.0638541728 * b;
  const s_ = l - 0.0894841775 * a - 1.2914855480 * b;

  const L = l_ * l_ * l_;
  const M = m_ * m_ * m_;
  const S = s_ * s_ * s_;

  return {
    r: +4.0767416621 * L - 3.3077115913 * M + 0.2309699292 * S,
    g: -1.2684380046 * L + 2.6097574011 * M - 0.3413193965 * S,
    b: -0.0041960863 * L - 0.7034186147 * M + 1.7076147010 * S,
  };
}

export function linearSrgbToOklab(rgb: Rgb): Oklab {
  const l = 0.4122214708 * rgb.r + 0.5363325363 * rgb.g + 0.0514459929 * rgb.b;
  const m = 0.2119034982 * rgb.r + 0.6806995451 * rgb.g + 0.1073969566 * rgb.b;
  const s = 0.0883024619 * rgb.r + 0.2817188376 * rgb.g + 0.6299787005 * rgb.b;

  const l_ = Math.cbrt(l);
  const m_ = Math.cbrt(m);
  const s_ = Math.cbrt(s);

  return {
    l: 0.2104542553 * l_ + 0.7936177850 * m_ - 0.0040720468 * s_,
    a: 1.9779984951 * l_ - 2.4285922050 * m_ + 0.4505937099 * s_,
    b: 0.0259040371 * l_ + 0.7827717662 * m_ - 0.8086757660 * s_,
  };
}

export function linearSrgbToOklch(rgb: Rgb): Oklch {
  return oklabToOklch(linearSrgbToOklab(rgb));
}

export function linearSrgbToDisplayP3(rgb: Rgb): Rgb {
  return {
    r: 0.8224621 * rgb.r + 0.1775380 * rgb.g,
    g: 0.0331941 * rgb.r + 0.9668058 * rgb.g,
    b: 0.0170827 * rgb.r + 0.0723974 * rgb.g + 0.9105199 * rgb.b,
  };
}

function inUnitGamut(rgb: Rgb, eps = 1e-6): boolean {
  return (
    rgb.r >= -eps &&
    rgb.r <= 1 + eps &&
    rgb.g >= -eps &&
    rgb.g <= 1 + eps &&
    rgb.b >= -eps &&
    rgb.b <= 1 + eps
  );
}

export function isInGamut(color: Oklch, gamut: Gamut = 'srgb', eps = 1e-6): boolean {
  if (color.l < -eps || color.l > 1 + eps) return false;
  const lin = oklchToLinearSrgb(color);
  return inUnitGamut(gamut === 'p3' ? linearSrgbToDisplayP3(lin) : lin, eps);
}

export function clampOklchToGamut(color: Oklch, gamut: Gamut = 'srgb'): Oklch {
  const safeL = Math.max(0, Math.min(1, color.l));
  const safeC = Math.max(0, color.c);
  const base: Oklch = { l: safeL, c: safeC, h: color.h };
  if (isInGamut(base, gamut)) return base;

  let lo = 0;
  let hi = safeC;
  for (let i = 0; i < 24; i++) {
    const mid = (lo + hi) * 0.5;
    if (isInGamut({ l: safeL, c: mid, h: color.h }, gamut)) {
      lo = mid;
    } else {
      hi = mid;
    }
  }
  return { l: safeL, c: lo, h: color.h };
}

export function srgbEncode(v: number): number {
  const c = Math.max(0, Math.min(1, v));
  return c <= 0.0031308 ? 12.92 * c : 1.055 * Math.pow(c, 1 / 2.4) - 0.055;
}

export function srgbDecode(v: number): number {
  const c = Math.max(0, Math.min(1, v));
  return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
}

export function oklchToHex(color: Oklch): string {
  const clamped = clampOklchToGamut(color, 'srgb');
  const lin = oklchToLinearSrgb(clamped);
  const toHexByte = (v: number) =>
    Math.round(srgbEncode(v) * 255)
      .toString(16)
      .padStart(2, '0');
  return `#${toHexByte(lin.r)}${toHexByte(lin.g)}${toHexByte(lin.b)}`;
}

export function hexToOklch(hex: string): Oklch {
  const cleaned = hex.trim().replace(/^#/, '');
  const full =
    cleaned.length === 3
      ? cleaned
          .split('')
          .map((ch) => ch + ch)
          .join('')
      : cleaned;
  if (!/^[0-9a-fA-F]{6}$/.test(full)) {
    throw new Error(`Invalid hex color: ${hex}`);
  }
  const r = srgbDecode(parseInt(full.slice(0, 2), 16) / 255);
  const g = srgbDecode(parseInt(full.slice(2, 4), 16) / 255);
  const b = srgbDecode(parseInt(full.slice(4, 6), 16) / 255);
  return linearSrgbToOklch({ r, g, b });
}

export function formatOklchCss(color: Oklch): string {
  const l = Number(color.l.toFixed(3));
  const c = Number(color.c.toFixed(3));
  const h = Number((((color.h % 360) + 360) % 360).toFixed(1));
  return `oklch(${l} ${c} ${h})`;
}

export function deltaEOK(a: Oklch, b: Oklch): number {
  const la = oklchToOklab(a);
  const lb = oklchToOklab(b);
  return Math.hypot(la.l - lb.l, la.a - lb.a, la.b - lb.b);
}

export function bellCurveNeutralChroma(l: number, cMax: number, power = 0.50): number {
  const clampedL = Math.max(0, Math.min(1, l));
  return cMax * Math.pow(4 * clampedL * (1 - clampedL), power);
}

export function bezoldBruckeOchreHue(l: number): number {
  const hDark = 46;
  const hLight = 92;
  const l0 = 0.72;
  const k = 9.5;
  return hDark + (hLight - hDark) / (1 + Math.exp(-k * (l - l0)));
}

export function wcagContrastRatio(fg: Oklch, bg: Oklch): number {
  const lum = (o: Oklch) => {
    const lin = oklchToLinearSrgb(clampOklchToGamut(o, 'srgb'));
    const r = Math.max(0, Math.min(1, lin.r));
    const g = Math.max(0, Math.min(1, lin.g));
    const b = Math.max(0, Math.min(1, lin.b));
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };
  const l1 = lum(fg);
  const l2 = lum(bg);
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
}

export function apcaContrastLc(txt: Oklch, bg: Oklch): number {
  const yOf = (o: Oklch) => {
    const lin = oklchToLinearSrgb(clampOklchToGamut(o, 'srgb'));
    const r = srgbEncode(lin.r);
    const g = srgbEncode(lin.g);
    const b = srgbEncode(lin.b);
    let y =
      APCA.sRco * Math.pow(r, APCA.mainTRC) +
      APCA.sGco * Math.pow(g, APCA.mainTRC) +
      APCA.sBco * Math.pow(b, APCA.mainTRC);
    if (y < APCA.blkThrs) {
      y += Math.pow(APCA.blkThrs - y, APCA.blkClmp);
    }
    return y;
  };

  const txtY = yOf(txt);
  const bgY = yOf(bg);
  if (Math.abs(bgY - txtY) < APCA.deltaYmin) return 0;

  if (bgY > txtY) {
    const sapc = (Math.pow(bgY, APCA.normBG) - Math.pow(txtY, APCA.normTXT)) * APCA.scaleBoW;
    return sapc < APCA.loClip ? 0 : (sapc - APCA.loBoWoffset) * 100;
  } else {
    const sapc = (Math.pow(bgY, APCA.revBG) - Math.pow(txtY, APCA.revTXT)) * APCA.scaleWoB;
    return sapc > -APCA.loClip ? 0 : (sapc + APCA.loWoBoffset) * 100;
  }
}

export function ensureAccessibleInk(
  hue: number,
  targetChroma: number,
  bg: Oklch,
  opts: { minWcag: number; minLc: number; gamut?: Gamut }
): Oklch {
  const gamut = opts.gamut ?? 'srgb';
  const preferDarkText = bg.l > 0.55;
  let lo = preferDarkText ? 0.12 : bg.l;
  let hi = preferDarkText ? bg.l : 0.985;
  let best = clampOklchToGamut({ l: preferDarkText ? 0.12 : 0.985, c: targetChroma, h: hue }, gamut);

  for (let i = 0; i < 22; i++) {
    const mid = (lo + hi) * 0.5;
    const candidate = clampOklchToGamut({ l: mid, c: targetChroma, h: hue }, gamut);
    const passes =
      wcagContrastRatio(candidate, bg) >= opts.minWcag &&
      Math.abs(apcaContrastLc(candidate, bg)) >= opts.minLc;

    if (passes) {
      best = candidate;
      if (preferDarkText) lo = mid;
      else hi = mid;
    } else {
      if (preferDarkText) hi = mid;
      else lo = mid;
    }
  }
  return best;
}

export function simulateCvdLinearSrgb(rgb: Rgb, type: CvdType): Rgb {
  if (type === 'normal') return { ...rgb };
  const m = CVD_MATRICES[type];
  return {
    r: Math.max(0, Math.min(1, m[0][0] * rgb.r + m[0][1] * rgb.g + m[0][2] * rgb.b)),
    g: Math.max(0, Math.min(1, m[1][0] * rgb.r + m[1][1] * rgb.g + m[1][2] * rgb.b)),
    b: Math.max(0, Math.min(1, m[2][0] * rgb.r + m[2][1] * rgb.g + m[2][2] * rgb.b)),
  };
}

export function simulateCvdOklch(color: Oklch, type: CvdType): Oklch {
  if (type === 'normal') return color;
  const clamped = clampOklchToGamut(color, 'srgb');
  const lin = oklchToLinearSrgb(clamped);
  const sim = simulateCvdLinearSrgb(lin, type);
  return linearSrgbToOklch(sim);
}

export const AUCTION_CATEGORY_COLORS: Record<ThemeMode, Record<AuctionCategoryKey, AuctionCategoryColorSet>> = {
  light: {
    governmental: {
      bg: { l: 0.935, c: 0.030, h: 255 },
      fg: { l: 0.365, c: 0.118, h: 255 },
      dot: { l: 0.430, c: 0.140, h: 255 },
    },
    insurance: {
      bg: { l: 0.940, c: 0.028, h: 28 },
      fg: { l: 0.430, c: 0.162, h: 28 },
      dot: { l: 0.560, c: 0.205, h: 28 },
    },
    impounded: {
      bg: { l: 0.915, c: 0.036, h: 332 },
      fg: { l: 0.340, c: 0.118, h: 332 },
      dot: { l: 0.340, c: 0.118, h: 332 },
    },
    setad: {
      bg: { l: 0.955, c: 0.032, h: 182 },
      fg: { l: 0.385, c: 0.068, h: 182 },
      dot: { l: 0.630, c: 0.112, h: 182 },
    },
  },
  dark: {
    governmental: {
      bg: { l: 0.270, c: 0.052, h: 255 },
      fg: { l: 0.870, c: 0.064, h: 252 },
      dot: { l: 0.640, c: 0.155, h: 254 },
    },
    insurance: {
      bg: { l: 0.280, c: 0.068, h: 28 },
      fg: { l: 0.875, c: 0.066, h: 30 },
      dot: { l: 0.680, c: 0.195, h: 29 },
    },
    impounded: {
      bg: { l: 0.250, c: 0.058, h: 332 },
      fg: { l: 0.865, c: 0.088, h: 332 },
      dot: { l: 0.520, c: 0.160, h: 332 },
    },
    setad: {
      bg: { l: 0.275, c: 0.045, h: 182 },
      fg: { l: 0.875, c: 0.088, h: 182 },
      dot: { l: 0.780, c: 0.122, h: 182 },
    },
  },
};

export const OPTION_A_PALETTE: OptionPaletteManifest = {
  id: 'A',
  name: 'Deep Petrol & Burnished Ochre',
  surfaces: {
    light: {
      z0: { l: 0.946, c: 0.009, h: 82 },
      z1: { l: 0.974, c: 0.006, h: 82 },
      z2: { l: 0.996, c: 0.002, h: 82 },
      z3: { l: 1, c: 0, h: 0 },
      chrome: { l: 0.215, c: 0.024, h: 218 },
    },
    dark: {
      z0: { l: 0.145, c: 0.012, h: 218 },
      z1: { l: 0.185, c: 0.015, h: 218 },
      z2: { l: 0.228, c: 0.018, h: 218 },
      z3: { l: 0.276, c: 0.020, h: 218 },
      chrome: { l: 0.276, c: 0.020, h: 218 },
    },
  },
  pairs: {
    light: {
      inkPrimary: {
        bg: { l: 0.996, c: 0.002, h: 82 },
        fg: { l: 0.210, c: 0.020, h: 218 },
        minWcag: 7.0,
        minLc: 90,
      },
      inkSecondary: {
        bg: { l: 0.996, c: 0.002, h: 82 },
        fg: { l: 0.435, c: 0.014, h: 218 },
        minWcag: 4.5,
        minLc: 75,
      },
      inkMuted: {
        bg: { l: 0.996, c: 0.002, h: 82 },
        fg: { l: 0.525, c: 0.011, h: 215 },
        minWcag: 4.5,
        minLc: 60,
      },
      brandPrimary: {
        bg: { l: 0.370, c: 0.062, h: 215 },
        fg: { l: 0.985, c: 0.004, h: 82 },
        minWcag: 7.0,
        minLc: 75,
        p3ChromaBg: 0.082,
      },
      ctaOchre: {
        bg: { l: 0.790, c: 0.158, h: 76 },
        fg: { l: 0.165, c: 0.022, h: 50 },
        minWcag: 7.0,
        minLc: 62,
        p3ChromaBg: 0.191,
      },
      ctaTextLink: {
        bg: { l: 0.996, c: 0.002, h: 82 },
        fg: { l: 0.515, c: 0.128, h: 52 },
        minWcag: 4.5,
        minLc: 72,
      },
      vipGold: {
        bg: { l: 0.220, c: 0.028, h: 224 },
        fg: { l: 0.865, c: 0.132, h: 86 },
        minWcag: 7.0,
        minLc: 72,
      },
      warnNoStart: {
        bg: { l: 0.955, c: 0.036, h: 78 },
        fg: { l: 0.445, c: 0.102, h: 50 },
        minWcag: 4.5,
        minLc: 72,
      },
      urgentCountdown: {
        bg: { l: 0.490, c: 0.185, h: 25 },
        fg: { l: 0.988, c: 0.005, h: 80 },
        minWcag: 4.5,
        minLc: 75,
      },
      okVerified: {
        bg: { l: 0.945, c: 0.032, h: 166 },
        fg: { l: 0.410, c: 0.082, h: 166 },
        minWcag: 7.0,
        minLc: 72,
      },
    },
    dark: {
      inkPrimary: {
        bg: { l: 0.228, c: 0.018, h: 218 },
        fg: { l: 0.948, c: 0.007, h: 82 },
        minWcag: 7.0,
        minLc: 90,
      },
      inkSecondary: {
        bg: { l: 0.228, c: 0.018, h: 218 },
        fg: { l: 0.855, c: 0.011, h: 210 },
        minWcag: 7.0,
        minLc: 75,
      },
      inkMuted: {
        bg: { l: 0.228, c: 0.018, h: 218 },
        fg: { l: 0.770, c: 0.012, h: 215 },
        minWcag: 7.0,
        minLc: 60,
      },
      brandPrimary: {
        bg: { l: 0.228, c: 0.018, h: 218 },
        fg: { l: 0.855, c: 0.132, h: 83 },
        minWcag: 7.0,
        minLc: 72,
      },
      ctaOchre: {
        bg: { l: 0.805, c: 0.156, h: 78 },
        fg: { l: 0.160, c: 0.022, h: 50 },
        minWcag: 7.0,
        minLc: 62,
        p3ChromaBg: 0.186,
      },
      ctaTextLink: {
        bg: { l: 0.228, c: 0.018, h: 218 },
        fg: { l: 0.855, c: 0.132, h: 83 },
        minWcag: 7.0,
        minLc: 72,
      },
      vipGold: {
        bg: { l: 0.228, c: 0.018, h: 218 },
        fg: { l: 0.885, c: 0.122, h: 89 },
        minWcag: 7.0,
        minLc: 75,
      },
      warnNoStart: {
        bg: { l: 0.275, c: 0.048, h: 55 },
        fg: { l: 0.855, c: 0.132, h: 83 },
        minWcag: 7.0,
        minLc: 72,
      },
      urgentCountdown: {
        bg: { l: 0.525, c: 0.195, h: 26 },
        fg: { l: 0.990, c: 0.004, h: 80 },
        minWcag: 4.5,
        minLc: 75,
      },
      okVerified: {
        bg: { l: 0.255, c: 0.045, h: 166 },
        fg: { l: 0.830, c: 0.135, h: 166 },
        minWcag: 7.0,
        minLc: 72,
      },
    },
  },
};

export const OPTION_B_PALETTE: OptionPaletteManifest = {
  id: 'B',
  name: 'Persian Cobalt-Teal & Brushed Copper',
  surfaces: {
    light: {
      z0: { l: 0.944, c: 0.007, h: 74 },
      z1: { l: 0.972, c: 0.005, h: 74 },
      z2: { l: 0.996, c: 0.002, h: 74 },
      z3: { l: 1, c: 0, h: 0 },
      chrome: { l: 0.240, c: 0.052, h: 255 },
    },
    dark: {
      z0: { l: 0.148, c: 0.016, h: 255 },
      z1: { l: 0.188, c: 0.020, h: 255 },
      z2: { l: 0.230, c: 0.024, h: 255 },
      z3: { l: 0.278, c: 0.026, h: 255 },
      chrome: { l: 0.278, c: 0.026, h: 255 },
    },
  },
  pairs: {
    light: {
      inkPrimary: {
        bg: { l: 0.996, c: 0.002, h: 74 },
        fg: { l: 0.215, c: 0.022, h: 252 },
        minWcag: 7.0,
        minLc: 90,
      },
      inkSecondary: {
        bg: { l: 0.996, c: 0.002, h: 74 },
        fg: { l: 0.440, c: 0.018, h: 252 },
        minWcag: 4.5,
        minLc: 75,
      },
      inkMuted: {
        bg: { l: 0.996, c: 0.002, h: 74 },
        fg: { l: 0.530, c: 0.014, h: 250 },
        minWcag: 4.5,
        minLc: 60,
      },
      brandCobalt: {
        bg: { l: 0.440, c: 0.138, h: 254 },
        fg: { l: 0.988, c: 0.004, h: 78 },
        minWcag: 7.0,
        minLc: 75,
        p3ChromaBg: 0.180,
      },
      ctaCopper: {
        bg: { l: 0.525, c: 0.148, h: 43 },
        fg: { l: 0.992, c: 0.003, h: 78 },
        minWcag: 4.5,
        minLc: 75,
      },
      accentTeal: {
        bg: { l: 0.996, c: 0.002, h: 74 },
        fg: { l: 0.495, c: 0.084, h: 192 },
        minWcag: 4.5,
        minLc: 75,
        p3ChromaFg: 0.114,
      },
      vipGold: {
        bg: { l: 0.220, c: 0.038, h: 260 },
        fg: { l: 0.865, c: 0.132, h: 86 },
        minWcag: 7.0,
        minLc: 72,
      },
      urgentCountdown: {
        bg: { l: 0.495, c: 0.190, h: 24 },
        fg: { l: 0.990, c: 0.004, h: 80 },
        minWcag: 4.5,
        minLc: 75,
      },
    },
    dark: {
      inkPrimary: {
        bg: { l: 0.230, c: 0.024, h: 255 },
        fg: { l: 0.950, c: 0.006, h: 75 },
        minWcag: 7.0,
        minLc: 90,
      },
      inkSecondary: {
        bg: { l: 0.230, c: 0.024, h: 255 },
        fg: { l: 0.855, c: 0.013, h: 248 },
        minWcag: 7.0,
        minLc: 75,
      },
      inkMuted: {
        bg: { l: 0.230, c: 0.024, h: 255 },
        fg: { l: 0.772, c: 0.014, h: 248 },
        minWcag: 7.0,
        minLc: 60,
      },
      brandCobalt: {
        bg: { l: 0.230, c: 0.024, h: 255 },
        fg: { l: 0.815, c: 0.095, h: 250 },
        minWcag: 7.0,
        minLc: 65,
      },
      ctaCopper: {
        bg: { l: 0.780, c: 0.144, h: 60 },
        fg: { l: 0.160, c: 0.022, h: 46 },
        minWcag: 7.0,
        minLc: 62,
      },
      accentTeal: {
        bg: { l: 0.230, c: 0.024, h: 255 },
        fg: { l: 0.840, c: 0.106, h: 192 },
        minWcag: 7.0,
        minLc: 72,
      },
      vipGold: {
        bg: { l: 0.230, c: 0.024, h: 255 },
        fg: { l: 0.885, c: 0.125, h: 88 },
        minWcag: 7.0,
        minLc: 75,
      },
      urgentCountdown: {
        bg: { l: 0.525, c: 0.195, h: 26 },
        fg: { l: 0.990, c: 0.004, h: 80 },
        minWcag: 4.5,
        minLc: 75,
      },
    },
  },
};

export const OPTION_C_PALETTE: OptionPaletteManifest = {
  id: 'C',
  name: 'Obsidian Showroom Dark-First',
  surfaces: {
    light: {
      z0: { l: 0.942, c: 0.005, h: 85 },
      z1: { l: 0.970, c: 0.003, h: 85 },
      z2: { l: 0.996, c: 0.001, h: 85 },
      z3: { l: 1, c: 0, h: 0 },
      chrome: { l: 0.185, c: 0.009, h: 255 },
    },
    dark: {
      z0: { l: 0.132, c: 0.007, h: 255 },
      z1: { l: 0.168, c: 0.008, h: 255 },
      z2: { l: 0.214, c: 0.010, h: 255 },
      z3: { l: 0.262, c: 0.011, h: 255 },
      chrome: { l: 0.262, c: 0.011, h: 255 },
    },
  },
  pairs: {
    light: {
      inkPrimary: {
        bg: { l: 0.996, c: 0.001, h: 85 },
        fg: { l: 0.195, c: 0.009, h: 255 },
        minWcag: 7.0,
        minLc: 90,
      },
      inkSecondary: {
        bg: { l: 0.996, c: 0.001, h: 85 },
        fg: { l: 0.435, c: 0.009, h: 255 },
        minWcag: 4.5,
        minLc: 75,
      },
      inkMuted: {
        bg: { l: 0.996, c: 0.001, h: 85 },
        fg: { l: 0.525, c: 0.008, h: 255 },
        minWcag: 4.5,
        minLc: 60,
      },
      ctaGold: {
        bg: { l: 0.805, c: 0.155, h: 78 },
        fg: { l: 0.155, c: 0.018, h: 50 },
        minWcag: 7.0,
        minLc: 62,
      },
      telemetryCyan: {
        bg: { l: 0.996, c: 0.001, h: 85 },
        fg: { l: 0.475, c: 0.080, h: 210 },
        minWcag: 4.5,
        minLc: 75,
      },
      vipPlatinum: {
        bg: { l: 0.185, c: 0.009, h: 255 },
        fg: { l: 0.865, c: 0.132, h: 86 },
        minWcag: 7.0,
        minLc: 72,
      },
      urgentCountdown: {
        bg: { l: 0.495, c: 0.195, h: 25 },
        fg: { l: 0.990, c: 0.004, h: 80 },
        minWcag: 4.5,
        minLc: 75,
      },
      okVerified: {
        bg: { l: 0.945, c: 0.032, h: 166 },
        fg: { l: 0.410, c: 0.082, h: 166 },
        minWcag: 7.0,
        minLc: 72,
      },
    },
    dark: {
      inkPrimary: {
        bg: { l: 0.214, c: 0.010, h: 255 },
        fg: { l: 0.955, c: 0.004, h: 85 },
        minWcag: 7.0,
        minLc: 90,
      },
      inkSecondary: {
        bg: { l: 0.214, c: 0.010, h: 255 },
        fg: { l: 0.852, c: 0.008, h: 250 },
        minWcag: 7.0,
        minLc: 75,
      },
      inkMuted: {
        bg: { l: 0.214, c: 0.010, h: 255 },
        fg: { l: 0.768, c: 0.009, h: 250 },
        minWcag: 7.0,
        minLc: 60,
      },
      ctaGold: {
        bg: { l: 0.822, c: 0.154, h: 80 },
        fg: { l: 0.155, c: 0.018, h: 50 },
        minWcag: 7.0,
        minLc: 68,
        p3ChromaBg: 0.196,
      },
      telemetryCyan: {
        bg: { l: 0.214, c: 0.010, h: 255 },
        fg: { l: 0.840, c: 0.106, h: 205 },
        minWcag: 7.0,
        minLc: 72,
      },
      vipPlatinum: {
        bg: { l: 0.214, c: 0.010, h: 255 },
        fg: { l: 0.892, c: 0.112, h: 90 },
        minWcag: 7.0,
        minLc: 75,
      },
      urgentCountdown: {
        bg: { l: 0.530, c: 0.200, h: 26 },
        fg: { l: 0.990, c: 0.004, h: 80 },
        minWcag: 4.5,
        minLc: 75,
      },
      okVerified: {
        bg: { l: 0.214, c: 0.010, h: 255 },
        fg: { l: 0.825, c: 0.140, h: 162 },
        minWcag: 7.0,
        minLc: 72,
      },
    },
  },
};

export const PALETTE_MANIFESTS = {
  optionA: OPTION_A_PALETTE,
  optionB: OPTION_B_PALETTE,
  optionC: OPTION_C_PALETTE,
} as const;
