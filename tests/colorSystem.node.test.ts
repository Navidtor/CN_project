import test from 'node:test';
import assert from 'node:assert/strict';

import {
  AUCTION_CATEGORY_COLORS,
  OPTION_A_PALETTE,
  OPTION_B_PALETTE,
  OPTION_C_PALETTE,
  PALETTE_MANIFESTS,
  apcaContrastLc,
  bellCurveNeutralChroma,
  bezoldBruckeOchreHue,
  clampOklchToGamut,
  deltaEOK,
  ensureAccessibleInk,
  hexToOklch,
  isInGamut,
  simulateCvdOklch,
  wcagContrastRatio,
  type AuctionCategoryKey,
  type CvdType,
  type Oklch,
  type OptionPaletteManifest,
  type ThemeMode,
} from '../src/utils/colorSystem.ts';

const THEME_MODES: readonly ThemeMode[] = ['light', 'dark'];
const AUCTION_KEYS: readonly AuctionCategoryKey[] = [
  'governmental',
  'insurance',
  'impounded',
  'setad',
];
const CVD_TYPES: readonly CvdType[] = [
  'normal',
  'deuteranopia',
  'protanopia',
  'tritanopia',
];
const ALL_MANIFESTS: readonly OptionPaletteManifest[] = [
  OPTION_A_PALETTE,
  OPTION_B_PALETTE,
  OPTION_C_PALETTE,
];

function assertNear(actual: number, expected: number, tolerance: number, label: string): void {
  assert.ok(
    Math.abs(actual - expected) <= tolerance,
    `${label}: expected ${expected} ± ${tolerance}, got ${actual}`
  );
}

test('ColorSystem: APCA-W3 0.0.98G-4g reference vectors match Myndex targets', () => {
  const black = hexToOklch('#000000');
  const white = hexToOklch('#ffffff');
  const midGray = hexToOklch('#888888');

  const vectors: ReadonlyArray<{
    label: string;
    txt: Oklch;
    bg: Oklch;
    expected: number;
    tol: number;
  }> = [
    { label: '#000000 on #ffffff', txt: black, bg: white, expected: 106.0, tol: 0.2 },
    { label: '#ffffff on #000000', txt: white, bg: black, expected: -107.9, tol: 0.2 },
    { label: '#888888 on #ffffff', txt: midGray, bg: white, expected: 63.1, tol: 0.2 },
    { label: '#ffffff on #888888', txt: white, bg: midGray, expected: -68.5, tol: 0.2 },
  ];

  for (const v of vectors) {
    assertNear(apcaContrastLc(v.txt, v.bg), v.expected, v.tol, v.label);
  }

  assert.equal(apcaContrastLc(black, black), 0);
});

test('ColorSystem: 0 sRGB gamut clips across all palette manifests, auction categories, and ink solver', () => {
  assert.equal(PALETTE_MANIFESTS.optionA, OPTION_A_PALETTE);
  assert.equal(PALETTE_MANIFESTS.optionB, OPTION_B_PALETTE);
  assert.equal(PALETTE_MANIFESTS.optionC, OPTION_C_PALETTE);

  for (const manifest of ALL_MANIFESTS) {
    for (const mode of THEME_MODES) {
      const surfaces = manifest.surfaces[mode];
      for (const [surfaceKey, color] of Object.entries(surfaces)) {
        assert.equal(
          isInGamut(color, 'srgb'),
          true,
          `${manifest.id}.${mode}.surfaces.${surfaceKey} out of sRGB gamut`
        );
      }

      const pairs = manifest.pairs[mode];
      assert.ok(Object.keys(pairs).length > 0, `${manifest.id}.${mode}.pairs must not be empty`);
      for (const [pairKey, pair] of Object.entries(pairs)) {
        assert.equal(
          isInGamut(pair.bg, 'srgb'),
          true,
          `${manifest.id}.${mode}.pairs.${pairKey}.bg out of sRGB gamut`
        );
        assert.equal(
          isInGamut(pair.fg, 'srgb'),
          true,
          `${manifest.id}.${mode}.pairs.${pairKey}.fg out of sRGB gamut`
        );
      }
    }
  }

  for (const mode of THEME_MODES) {
    for (const key of AUCTION_KEYS) {
      const set = AUCTION_CATEGORY_COLORS[mode][key];
      assert.equal(isInGamut(set.bg, 'srgb'), true, `AUCTION.${mode}.${key}.bg out of sRGB gamut`);
      assert.equal(isInGamut(set.fg, 'srgb'), true, `AUCTION.${mode}.${key}.fg out of sRGB gamut`);
      assert.equal(
        isInGamut(set.dot, 'srgb'),
        true,
        `AUCTION.${mode}.${key}.dot out of sRGB gamut`
      );
    }
  }

  // ensureAccessibleInk must return in-gamut sRGB colors meeting both WCAG and APCA targets
  const solverCases: ReadonlyArray<{
    label: string;
    hue: number;
    chroma: number;
    bg: Oklch;
    minWcag: number;
    minLc: number;
  }> = [
    {
      label: 'light petrol ink on Z1',
      hue: 215,
      chroma: 0.08,
      bg: OPTION_A_PALETTE.surfaces.light.z1,
      minWcag: 7.0,
      minLc: 75,
    },
    {
      label: 'dark gold ink on Z2',
      hue: 80,
      chroma: 0.14,
      bg: OPTION_A_PALETTE.surfaces.dark.z2,
      minWcag: 7.0,
      minLc: 75,
    },
  ];

  for (const c of solverCases) {
    const solved = ensureAccessibleInk(c.hue, c.chroma, c.bg, {
      minWcag: c.minWcag,
      minLc: c.minLc,
      gamut: 'srgb',
    });
    assert.equal(isInGamut(solved, 'srgb'), true, `Solved ${c.label} not in sRGB gamut`);
    assert.ok(
      wcagContrastRatio(solved, c.bg) >= c.minWcag,
      `Solved ${c.label} WCAG below ${c.minWcag}`
    );
    assert.ok(
      Math.abs(apcaContrastLc(solved, c.bg)) >= c.minLc,
      `Solved ${c.label} |Lc| below ${c.minLc}`
    );
  }

  const clamped = clampOklchToGamut({ l: 0.72, c: 0.35, h: 145 }, 'srgb');
  assert.equal(isInGamut(clamped, 'srgb'), true);
});

test('ColorSystem: 100% dual WCAG 2.1 + APCA compliance across Options A/B/C and auction category badges', () => {
  for (const manifest of ALL_MANIFESTS) {
    for (const mode of THEME_MODES) {
      for (const [pairKey, pair] of Object.entries(manifest.pairs[mode])) {
        const wcag = wcagContrastRatio(pair.fg, pair.bg);
        const lc = Math.abs(apcaContrastLc(pair.fg, pair.bg));
        assert.ok(
          wcag >= pair.minWcag,
          `${manifest.id}.${mode}.${pairKey} WCAG ${wcag.toFixed(2)} < ${pair.minWcag}`
        );
        assert.ok(
          lc >= pair.minLc,
          `${manifest.id}.${mode}.${pairKey} |Lc| ${lc.toFixed(1)} < ${pair.minLc}`
        );
      }
    }
  }

  for (const mode of THEME_MODES) {
    for (const key of AUCTION_KEYS) {
      const badge = AUCTION_CATEGORY_COLORS[mode][key];
      const wcag = wcagContrastRatio(badge.fg, badge.bg);
      const lc = Math.abs(apcaContrastLc(badge.fg, badge.bg));
      assert.ok(
        wcag >= 7.0,
        `AUCTION_CATEGORY_COLORS.${mode}.${key} WCAG ${wcag.toFixed(2)} < 7.0`
      );
      assert.ok(
        lc >= 72,
        `AUCTION_CATEGORY_COLORS.${mode}.${key} |Lc| ${lc.toFixed(1)} < 72`
      );
    }
  }
});

test('ColorSystem: Bezold-Brücke ochre curve increases monotonically and bell-curve neutral chroma peaks near L=0.5', () => {
  let prevHue = -Infinity;
  for (let step = 30; step <= 90; step += 2) {
    const l = step / 100;
    const hue = bezoldBruckeOchreHue(l);
    assert.ok(hue > prevHue, `Expected monotonic hue increase at L=${l}: ${hue} <= ${prevHue}`);
    prevHue = hue;
  }

  assert.ok(
    bezoldBruckeOchreHue(0.34) < 50,
    `Expected H(0.34) < 50, got ${bezoldBruckeOchreHue(0.34)}`
  );
  assert.ok(
    bezoldBruckeOchreHue(0.84) > 78,
    `Expected H(0.84) > 78, got ${bezoldBruckeOchreHue(0.84)}`
  );

  const cMax = 0.024;
  const peak = bellCurveNeutralChroma(0.5, cMax);
  assertNear(peak, cMax, 1e-9, 'bellCurveNeutralChroma peak at L=0.5');
  assert.equal(bellCurveNeutralChroma(0, cMax), 0);
  assert.equal(bellCurveNeutralChroma(1, cMax), 0);

  for (const l of [0.1, 0.25, 0.75, 0.9]) {
    assert.ok(
      bellCurveNeutralChroma(l, cMax) < peak,
      `Expected chroma at L=${l} < peak at L=0.5`
    );
  }
  assert.ok(bellCurveNeutralChroma(0.05, cMax) < bellCurveNeutralChroma(0.25, cMax));
  assert.ok(bellCurveNeutralChroma(0.95, cMax) < bellCurveNeutralChroma(0.75, cMax));
});

test('ColorSystem: Machado-2009 CVD proof keeps all 4 auction dot colors separable (min ΔE_OK >= 0.12)', () => {
  const minDeltaEThreshold = 0.12; // >= 6.0 * 0.02 JND

  for (const mode of THEME_MODES) {
    for (const cvd of CVD_TYPES) {
      let minPairwiseDeltaE = Infinity;

      for (let i = 0; i < AUCTION_KEYS.length; i += 1) {
        for (let j = i + 1; j < AUCTION_KEYS.length; j += 1) {
          const keyA = AUCTION_KEYS[i];
          const keyB = AUCTION_KEYS[j];
          const simA = simulateCvdOklch(AUCTION_CATEGORY_COLORS[mode][keyA].dot, cvd);
          const simB = simulateCvdOklch(AUCTION_CATEGORY_COLORS[mode][keyB].dot, cvd);
          const dE = deltaEOK(simA, simB);
          minPairwiseDeltaE = Math.min(minPairwiseDeltaE, dE);

          assert.ok(
            dE >= minDeltaEThreshold,
            `${mode}/${cvd} ${keyA} vs ${keyB} ΔE_OK=${dE.toFixed(4)} < ${minDeltaEThreshold}`
          );
        }
      }

      assert.ok(Number.isFinite(minPairwiseDeltaE) && minPairwiseDeltaE >= minDeltaEThreshold);
    }
  }
});
