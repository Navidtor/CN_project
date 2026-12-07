import test from 'node:test';
import assert from 'node:assert/strict';

import {
  calculateInvestorEconomics,
  calculatePackPricing,
  calculateSingleReportPrice,
  calculateVipSubscriptionPrice,
  DEFAULT_TRAVEL_COST_C,
} from '../src/utils/pricing.ts';
import {
  formatMillionToman,
  formatToman,
  getCountdownParts,
  isValidIranianMobile,
  normalizeDigitsToEnglish,
  toPersianDigits,
} from '../src/utils/format.ts';
import { drawWatermarkedCanvas } from '../src/utils/watermark.ts';
import {
  createSeedAuctions,
  createSeedResaleListings,
  createSeedVehicles,
  SEED_WINNING_BIDS,
} from '../src/data/mockData.ts';
import {
  addResaleListingToState,
  addServiceRequestToState,
  addVehicleToState,
  applyLoginToState,
  applyLogoutToState,
  applyUnlockPurchaseToState,
  createInitialAppState,
  isAuctionUnlockedForUser,
  isCheckoutAlreadyUnlocked,
  isVehicleUnlockedForUser,
  loadPersistedState,
  savePersistedState,
  verifyLoginOtp,
} from '../src/utils/stateStore.ts';
import {
  createEngineSoundAudioSource,
  createEngineSoundWavBlob,
  DEFAULT_ENGINE_SAMPLE_RATE,
  synthesizeEngineWavBuffer,
} from '../src/utils/audio.ts';
import {
  buildRouteUrl,
  isValidTabKey,
  parseHashLocation,
} from '../src/utils/navigation.ts';

test('Pricing: P1 uses max(0.25 * C, 0.0002 * V) and handles edge inputs', () => {
  assert.equal(calculateSingleReportPrice(500_000_000, 600_000), 150_000);
  assert.equal(calculateSingleReportPrice(750_000_000, 600_000), 150_000);
  assert.equal(calculateSingleReportPrice(950_000_000, 600_000), 190_000);
  assert.equal(calculateSingleReportPrice(-100, 600_000), 150_000);
  assert.equal(calculateSingleReportPrice(Number.NaN, Number.NaN), 0);
});

test('Pricing: P_pack gives 60% discount for N>=3 and never drops below max single price', () => {
  const uniform3 = [{ basePrice: 400_000_000 }, { basePrice: 500_000_000 }, { basePrice: 600_000_000 }];
  const pack3 = calculatePackPricing(uniform3, DEFAULT_TRAVEL_COST_C);
  assert.equal(pack3.isEligible, true);
  assert.equal(pack3.totalIndividualPrice, 450_000);
  assert.equal(pack3.packPrice, 180_000);
  assert.equal(pack3.discountPercent, 60);

  const single = calculatePackPricing([{ basePrice: 500_000_000 }], DEFAULT_TRAVEL_COST_C);
  assert.equal(single.isEligible, false);

  const empty = calculatePackPricing([], DEFAULT_TRAVEL_COST_C);
  assert.equal(empty.isEligible, false);
  assert.equal(empty.packPrice, 0);

  // Skewed auction guard: 1 luxury vehicle (5B => P1=1,000,000) + 2 cheap (200M => P1=150k each)
  const skewed = [
    { basePrice: 5_000_000_000 },
    { basePrice: 200_000_000 },
    { basePrice: 200_000_000 },
  ];
  const skewedRes = calculatePackPricing(skewed, DEFAULT_TRAVEL_COST_C);
  assert.equal(skewedRes.maxSinglePrice, 1_000_000);
  assert.ok(skewedRes.packPrice >= skewedRes.maxSinglePrice);
});

test('Pricing: VIP P_sub equals P1 * M * 0.15', () => {
  assert.equal(calculateVipSubscriptionPrice(600_000, 50), 1_125_000);
  assert.equal(calculateVipSubscriptionPrice(600_000, 0), 22_500);
});

test('Investor Unit Economics matches exact formulas and handles loss/zero cases', () => {
  const pilot = calculateInvestorEconomics({
    travelCostC: 600_000,
    monthlyVehiclesM: 50,
    avgBuyersPerReportK: 8,
    vipSubscribersS: 15,
    docCostPerVehicleE: 150_000,
    extraMonthlyRevenueR: 15_000_000,
  });

  assert.equal(pilot.singleReportPriceP1, 150_000);
  assert.equal(pilot.packPriceSample3Cars, 180_000);
  assert.equal(pilot.vipSubscriptionPricePsub, 1_125_000);
  assert.equal(pilot.reportsRevenue, 60_000_000);
  assert.equal(pilot.vipRevenue, 16_875_000);
  assert.equal(pilot.totalRevenue, 91_875_000);
  assert.equal(pilot.totalDocCostEtotal, 7_500_000);
  assert.equal(pilot.netMonthlyProfit, 84_375_000);
  assert.ok(pilot.grossMarginPercent > 85);
  assert.equal(pilot.breakEvenBuyersPerCarReportOnly, 1);
  assert.equal(pilot.breakEvenTotalReportsCount, 50);
  assert.equal(pilot.breakEvenRemainingBuyersAfterVipAndExtra, 0);

  // Zero revenue boundary (no division by zero / NaN)
  const zeroRev = calculateInvestorEconomics({
    travelCostC: 600_000,
    monthlyVehiclesM: 50,
    avgBuyersPerReportK: 0,
    vipSubscribersS: 0,
    docCostPerVehicleE: 200_000,
    extraMonthlyRevenueR: 0,
  });
  assert.equal(zeroRev.totalRevenue, 0);
  assert.equal(zeroRev.netMonthlyProfit, -10_000_000);
  assert.equal(zeroRev.grossMarginPercent, 0);
  assert.equal(zeroRev.breakEvenBuyersPerCarReportOnly, 1.33);
});

test('Formatting and validation helpers handle Persian/English digits and countdowns', () => {
  assert.equal(toPersianDigits('09123456789'), '۰۹۱۲۳۴۵۶۷۸۹');
  assert.equal(normalizeDigitsToEnglish('۰۹۱۲۳۴۵۶۷۸۹'), '09123456789');
  assert.equal(isValidIranianMobile('09123456789'), true);
  assert.equal(isValidIranianMobile('۰۹۱۲۳۴۵۶۷۸۹'), true);
  assert.equal(isValidIranianMobile('08123456789'), false);
  assert.equal(isValidIranianMobile('09123'), false);

  const baseNow = Date.UTC(2026, 0, 1, 12, 0, 0);
  const expired = getCountdownParts(new Date(baseNow - 1000).toISOString(), baseNow);
  assert.equal(expired.isExpired, true);
  assert.equal(expired.label, 'پایان مهلت');

  const urgent = getCountdownParts(new Date(baseNow + 3600_000 * 5).toISOString(), baseNow);
  assert.equal(urgent.isExpired, false);
  assert.equal(urgent.isUrgent, true);
  assert.equal(urgent.days, 0);
  assert.equal(urgent.hours, 5);

  const multiDay = getCountdownParts(new Date(baseNow + 3600_000 * 50).toISOString(), baseNow);
  assert.equal(multiDay.isUrgent, false);
  assert.equal(multiDay.days, 2);
});

test('Mock data satisfies all business invariants and pricing consistency', () => {
  const fixedNow = Date.UTC(2026, 5, 1, 10, 0, 0);
  const auctions = createSeedAuctions(fixedNow);
  const vehicles = createSeedVehicles(fixedNow);
  const resales = createSeedResaleListings(fixedNow);

  assert.equal(auctions.length, 4);
  assert.ok(vehicles.length >= 8);
  assert.ok(SEED_WINNING_BIDS.length >= 5);
  assert.ok(resales.length >= 3);

  const types = new Set(vehicles.map((v) => v.auctionType));
  assert.deepEqual(
    Array.from(types).sort(),
    ['governmental', 'impounded', 'insurance', 'setad']
  );

  // Both engine sound states exist
  assert.ok(vehicles.some((v) => v.engineSoundStatus === 'recorded'));
  assert.ok(vehicles.some((v) => v.engineSoundStatus === 'no_permission'));

  // Every auction has >=3 vehicles and true 60% pack discount > maxSinglePrice
  for (const auc of auctions) {
    const cars = vehicles.filter((v) => v.auctionId === auc.id);
    assert.ok(cars.length >= 3, `Expected >= 3 cars in ${auc.id}`);
    const pricing = calculatePackPricing(cars, DEFAULT_TRAVEL_COST_C);
    assert.equal(pricing.discountPercent, 60);
    assert.ok(pricing.packPrice > pricing.maxSinglePrice);
  }

  // Type-specific checklists exist on every vehicle
  for (const v of vehicles) {
    assert.ok(v.photos.length >= 3);
    assert.equal(v.engineSoundDurationSec, 15);
    if (v.auctionType === 'insurance') assert.ok(v.insuranceChecklist);
    if (v.auctionType === 'governmental') assert.ok(v.governmentalChecklist);
    if (v.auctionType === 'impounded' || v.auctionType === 'setad') {
      assert.ok(v.impoundSetadChecklist);
    }
  }
});

test('StateStore: auth, single/pack/VIP unlocks, admin additions, and storage round-trip', () => {
  const fixedNow = Date.UTC(2026, 5, 1, 10, 0, 0);
  let state = createInitialAppState(fixedNow);

  assert.equal(verifyLoginOtp('0000'), false);
  assert.equal(verifyLoginOtp('1234'), true);

  state = applyLoginToState(state, '09121112233', fixedNow);
  assert.equal(state.user?.phone, '09121112233');
  assert.equal(state.user?.isVip, false);

  const firstVeh = state.vehicles[0];
  const otherAuctionVeh = state.vehicles.find((v) => v.auctionId !== firstVeh.auctionId)!;

  assert.equal(isVehicleUnlockedForUser(state, firstVeh, fixedNow), false);

  // Unlock single vehicle
  state = applyUnlockPurchaseToState(state, { kind: 'single', vehicleId: firstVeh.id }, fixedNow);
  assert.equal(isVehicleUnlockedForUser(state, firstVeh, fixedNow), true);
  assert.equal(isVehicleUnlockedForUser(state, otherAuctionVeh, fixedNow), false);

  // Unlock pack unlocks all cars of that auction only
  state = applyUnlockPurchaseToState(
    state,
    {
      kind: 'pack',
      auctionId: otherAuctionVeh.auctionId,
    },
    fixedNow
  );
  assert.equal(isAuctionUnlockedForUser(state, otherAuctionVeh.auctionId, fixedNow), true);
  assert.equal(isVehicleUnlockedForUser(state, otherAuctionVeh, fixedNow), true);

  // Unlock VIP unlocks everything
  state = applyUnlockPurchaseToState(state, { kind: 'vip' }, fixedNow);
  assert.equal(state.user?.isVip, true);
  for (const v of state.vehicles) {
    assert.equal(isVehicleUnlockedForUser(state, v, fixedNow), true);
  }

  // Add field vehicle in a new auction
  const customVehicle = {
    ...firstVeh,
    id: 'veh-custom-test',
    auctionId: 'auc-custom-test',
    auctionTitle: 'مزایده تست میدانی',
    model: 'تارا اتوماتیک V4',
  };
  state = addVehicleToState(state, customVehicle);
  assert.equal(state.vehicles[0].id, 'veh-custom-test');
  assert.ok(state.auctions.some((a) => a.id === 'auc-custom-test'));

  // Add service request and resale listing
  state = addServiceRequestToState(state, {
    id: 'srv-1',
    type: 'tow_truck',
    typeLabel: 'رزرو خودروبر',
    customerPhone: '09121112233',
    details: 'حمل از پارکینگ',
    createdAtIso: new Date(fixedNow).toISOString(),
    trackingCode: 'DB-100200',
    status: 'ثبت‌شده',
  });
  state = addResaleListingToState(state, {
    id: 'res-new',
    vehicleModel: 'تارا V4',
    year: 1402,
    auctionSourceLabel: 'دولتی',
    askingPrice: 890_000_000,
    statusTag: 'آماده انتقال',
    description: 'تست',
    sellerName: 'تست',
    sellerPhone: '09121112233',
    imageUrl: '/cars/exterior-sedan.jpg',
    createdAtIso: new Date(fixedNow).toISOString(),
  });

  // In-memory Storage round-trip
  const mem = new Map<string, string>();
  const mockStorage = {
    getItem: (k: string) => mem.get(k) ?? null,
    setItem: (k: string, v: string) => {
      mem.set(k, v);
    },
  };
  assert.equal(savePersistedState(state, mockStorage), true);
  const restored = loadPersistedState(mockStorage, fixedNow);
  assert.equal(restored.user?.phone, '09121112233');
  assert.equal(restored.user?.isVip, true);
  assert.equal(restored.serviceRequests.length, 1);
  assert.equal(restored.vehicles[0].id, 'veh-custom-test');
  assert.equal(restored.resaleListings[0].id, 'res-new');

  const restoredExpired = loadPersistedState(mockStorage, fixedNow + 31 * 24 * 3600 * 1000);
  assert.equal(restoredExpired.user?.isVip, false);

  // Quota error returns false gracefully without throwing
  const quotaStorage = {
    setItem: () => {
      throw new Error('QuotaExceededError');
    },
  };
  assert.equal(savePersistedState(state, quotaStorage), false);
});

test('StateStore: logout revokes guest access, switches users cleanly, restores entitlements on relogin, and enforces VIP expiry', () => {
  const fixedNow = Date.UTC(2026, 5, 1, 10, 0, 0);
  let state = createInitialAppState(fixedNow);
  const firstVeh = state.vehicles[0];

  // User A logs in and buys single report + VIP
  state = applyLoginToState(state, '09121112233', fixedNow);
  state = applyUnlockPurchaseToState(state, { kind: 'single', vehicleId: firstVeh.id }, fixedNow);
  state = applyUnlockPurchaseToState(state, { kind: 'vip' }, fixedNow);
  assert.equal(isVehicleUnlockedForUser(state, firstVeh, fixedNow), true);

  // Logout locks all paid reports (prevents guest watermark bypass)
  state = applyLogoutToState(state);
  assert.equal(state.user, null);
  assert.equal(isVehicleUnlockedForUser(state, firstVeh, fixedNow), false);
  assert.equal(isAuctionUnlockedForUser(state, firstVeh.auctionId, fixedNow), false);

  // User B logs in and does NOT inherit User A's purchases or VIP
  state = applyLoginToState(state, '09359998877', fixedNow);
  assert.equal(state.user?.isVip, false);
  assert.equal(isVehicleUnlockedForUser(state, firstVeh, fixedNow), false);

  // User A logs back in -> entitlements restored while VIP is still valid
  state = applyLoginToState(state, '09121112233', fixedNow + 5 * 24 * 3600 * 1000);
  assert.equal(state.user?.isVip, true);
  assert.equal(isVehicleUnlockedForUser(state, firstVeh, fixedNow + 5 * 24 * 3600 * 1000), true);

  // After 31 days -> VIP expired, only individually purchased vehicle remains unlocked
  const afterExpiry = fixedNow + 31 * 24 * 3600 * 1000;
  const secondVeh = state.vehicles.find((v) => v.auctionId !== firstVeh.auctionId)!;
  assert.equal(isVehicleUnlockedForUser(state, firstVeh, afterExpiry), true);
  assert.equal(isVehicleUnlockedForUser(state, secondVeh, afterExpiry), false);
});

test('Formatting: negative Toman, negative million/billion Toman, negative-zero guard, and search digit normalization', () => {
  assert.equal(formatToman(0), '۰ تومان');
  assert.equal(formatToman(-0), '۰ تومان');
  assert.equal(formatToman(-0.4), '۰ تومان');
  assert.equal(formatToman(Number.NaN), '۰ تومان');
  assert.equal(formatToman(Number.POSITIVE_INFINITY), '۰ تومان');
  assert.equal(formatToman(Number.NEGATIVE_INFINITY), '۰ تومان');
  assert.equal(formatToman(-1), '\u200e−۱ تومان');
  assert.equal(formatToman(-150_000), '\u200e−۱۵۰٬۰۰۰ تومان');
  assert.equal(formatToman(-500_000), '\u200e−۵۰۰٬۰۰۰ تومان');
  assert.equal(formatToman(-10_000_000), '\u200e−۱۰٬۰۰۰٬۰۰۰ تومان');

  assert.equal(formatMillionToman(-0.4), '۰ تومان');
  assert.equal(formatMillionToman(-500_000), '\u200e−۵۰۰٬۰۰۰ تومان');
  assert.equal(formatMillionToman(-10_000_000), '\u200e−۱۰ میلیون تومان');
  assert.equal(formatMillionToman(-1_500_000_000), '\u200e−۱.۵ میلیارد تومان');
  assert.equal(normalizeDigitsToEnglish('پژو ۲۰۶ تیپ ۵').includes('206'), true);
  assert.equal(normalizeDigitsToEnglish('پراید ۱۳۱').includes('131'), true);
});

test('Watermark: all 3x3 and 2x2 rotated stamps stay strictly inside canvas bounds without crowding across aspect ratios', () => {
  for (const [imgW, imgH, compact] of [
    [1200, 896, false],
    [1200, 896, true],
    [1920, 1080, false],
    [600, 900, false],
    [450, 900, false],
    [450, 900, true],
    [1200, 360, false],
    [1200, 360, true],
  ] as const) {
    const translates: Array<{ x: number; y: number; scale: number; minTop: number; maxBottom: number; maxX: number }> = [];
    let currentScale = 1;
    let depth = 0;
    let angle = 0;

    const fakeCtx = {
      font: '',
      fillStyle: '',
      strokeStyle: '',
      lineWidth: 1,
      textBaseline: 'alphabetic',
      textAlign: 'start',
      direction: 'inherit',
      clearRect: () => {},
      drawImage: () => {},
      measureText: (txt: string) => ({ width: txt.length * 12 }),
      save: () => {
        depth += 1;
        if (depth === 1) currentScale = 1;
      },
      restore: () => {
        depth = Math.max(0, depth - 1);
      },
      translate: (x: number, y: number) => {
        if (depth === 1) translates.push({ x, y, scale: currentScale, minTop: 0, maxBottom: 0, maxX: 0 });
      },
      rotate: (rad: number) => {
        angle = rad;
      },
      scale: (sx: number) => {
        if (depth === 1 && translates.length > 0) {
          translates[translates.length - 1].scale = sx;
        }
      },
      beginPath: () => {},
      moveTo: (_x: number, y: number) => {
        if (depth === 1 && translates.length > 0 && y < 0) {
          translates[translates.length - 1].minTop = y;
        }
      },
      lineTo: (x: number, y: number) => {
        if (depth === 1 && translates.length > 0) {
          const t = translates[translates.length - 1];
          t.maxX = Math.max(t.maxX, Math.abs(x));
          if (y > 0) t.maxBottom = Math.max(t.maxBottom, y);
        }
      },
      quadraticCurveTo: () => {},
      closePath: () => {},
      fill: () => {},
      stroke: () => {},
      arc: () => {},
      fillText: () => {},
    } as unknown as CanvasRenderingContext2D;

    const fakeCanvas = {
      width: 0,
      height: 0,
      getContext: () => fakeCtx,
    } as unknown as HTMLCanvasElement;

    const fakeImg = {
      naturalWidth: imgW,
      naturalHeight: imgH,
      width: imgW,
      height: imgH,
    } as unknown as HTMLImageElement;

    const ok = drawWatermarkedCanvas(fakeCanvas, fakeImg, 'دیدبان مزایده', '۰۹۱۲۳۴۵۶۷۸۹', compact);
    assert.equal(ok, true);
    assert.equal(translates.length, compact ? 4 : 9);

    const cosA = Math.abs(Math.cos(angle));
    const sinA = Math.abs(Math.sin(angle));

    for (const pt of translates) {
      assert.ok(pt.x >= fakeCanvas.width * 0.18 && pt.x <= fakeCanvas.width * 0.82);
      assert.ok(pt.y >= fakeCanvas.height * 0.18 && pt.y <= fakeCanvas.height * 0.82);
      if (compact) {
        assert.ok(pt.y >= fakeCanvas.height * 0.31 && pt.y <= fakeCanvas.height * 0.69);
      }

      const halfW = pt.maxX * pt.scale;
      const halfH = Math.max(Math.abs(pt.minTop), pt.maxBottom) * pt.scale;
      const rotHalfW = halfW * cosA + halfH * sinA;
      const rotHalfH = halfW * sinA + halfH * cosA;
      assert.ok(pt.x - rotHalfW >= 0, `Left edge clipped for ${imgW}x${imgH}`);
      assert.ok(pt.x + rotHalfW <= fakeCanvas.width, `Right edge clipped for ${imgW}x${imgH}`);
      assert.ok(pt.y - rotHalfH >= 0, `Top edge clipped for ${imgW}x${imgH}`);
      assert.ok(pt.y + rotHalfH <= fakeCanvas.height, `Bottom edge clipped for ${imgW}x${imgH}`);
    }

    // Check first row stamps do not collide horizontally
    const cols = compact ? 2 : 3;
    const row0 = translates.slice(0, cols);
    for (let i = 1; i < row0.length; i++) {
      const prev = row0[i - 1];
      const curr = row0[i];
      const prevHalf = (prev.maxX * cosA + Math.abs(prev.minTop) * sinA) * prev.scale;
      const currHalf = (curr.maxX * cosA + Math.abs(curr.minTop) * sinA) * curr.scale;
      assert.ok(
        curr.x - currHalf > prev.x + prevHalf,
        `Adjacent stamps overlap horizontally on ${imgW}x${imgH} compact=${compact}`
      );
    }
  }
});

test('StateStore: isCheckoutAlreadyUnlocked detects single, pack, all-cars, and active/expired VIP entitlements', () => {
  const fixedNow = Date.UTC(2026, 5, 1, 10, 0, 0);
  let state = createInitialAppState(fixedNow);
  const govCars = state.vehicles.filter((v) => v.auctionId === 'auc-gov-elec');
  const insCars = state.vehicles.filter((v) => v.auctionId === 'auc-ins-iran');

  // Logged out user never skips checkout
  assert.equal(
    isCheckoutAlreadyUnlocked(state, { kind: 'single', vehicleId: govCars[0].id }, fixedNow),
    false
  );

  // User buys pack for auc-gov-elec -> skips both pack checkout and single checkout for any car in that pack
  state = applyLoginToState(state, '09121112233', fixedNow);
  state = applyUnlockPurchaseToState(
    state,
    { kind: 'pack', auctionId: 'auc-gov-elec' },
    fixedNow
  );
  assert.equal(
    isCheckoutAlreadyUnlocked(state, { kind: 'pack', auctionId: 'auc-gov-elec' }, fixedNow),
    true
  );
  assert.equal(
    isCheckoutAlreadyUnlocked(state, { kind: 'single', vehicleId: govCars[1].id }, fixedNow),
    true
  );
  assert.equal(
    isCheckoutAlreadyUnlocked(state, { kind: 'single', vehicleId: insCars[0].id }, fixedNow),
    false
  );
  assert.equal(isCheckoutAlreadyUnlocked(state, { kind: 'vip' }, fixedNow), false);

  // Buying all individual cars of auc-ins-iran also satisfies pack checkout
  for (const car of insCars) {
    state = applyUnlockPurchaseToState(state, { kind: 'single', vehicleId: car.id }, fixedNow);
  }
  assert.equal(
    isCheckoutAlreadyUnlocked(state, { kind: 'pack', auctionId: 'auc-ins-iran' }, fixedNow),
    true
  );

  // Logout clears active entitlements, relogin restores them
  state = applyLogoutToState(state);
  assert.equal(
    isCheckoutAlreadyUnlocked(state, { kind: 'single', vehicleId: govCars[0].id }, fixedNow),
    false
  );
  state = applyLoginToState(state, '09121112233', fixedNow);
  assert.equal(
    isCheckoutAlreadyUnlocked(state, { kind: 'pack', auctionId: 'auc-gov-elec' }, fixedNow),
    true
  );

  // User B buys VIP -> skips single, pack, and VIP while active; after 31 days VIP expires
  state = applyLoginToState(state, '09358887766', fixedNow);
  state = applyUnlockPurchaseToState(state, { kind: 'vip' }, fixedNow);
  assert.equal(isCheckoutAlreadyUnlocked(state, { kind: 'vip' }, fixedNow), true);
  assert.equal(
    isCheckoutAlreadyUnlocked(state, { kind: 'pack', auctionId: 'auc-setad-prov' }, fixedNow),
    true
  );
  const expiredNow = fixedNow + 31 * 24 * 3600 * 1000;
  assert.equal(isCheckoutAlreadyUnlocked(state, { kind: 'vip' }, expiredNow), false);
  assert.equal(
    isCheckoutAlreadyUnlocked(state, { kind: 'pack', auctionId: 'auc-setad-prov' }, expiredNow),
    false
  );
});

test('Audio: synthesizes valid 15s PCM WAV buffer and Blob for iOS-safe <audio> playback', () => {
  const buf = synthesizeEngineWavBuffer(15, DEFAULT_ENGINE_SAMPLE_RATE);
  assert.equal(buf.byteLength, 44 + 15 * DEFAULT_ENGINE_SAMPLE_RATE * 2);

  const view = new DataView(buf);
  const riff = String.fromCharCode(
    view.getUint8(0),
    view.getUint8(1),
    view.getUint8(2),
    view.getUint8(3)
  );
  const wave = String.fromCharCode(
    view.getUint8(8),
    view.getUint8(9),
    view.getUint8(10),
    view.getUint8(11)
  );
  assert.equal(riff, 'RIFF');
  assert.equal(wave, 'WAVE');
  assert.equal(view.getUint16(20, true), 1); // PCM
  assert.equal(view.getUint16(22, true), 1); // Mono
  assert.equal(view.getUint32(24, true), DEFAULT_ENGINE_SAMPLE_RATE);

  // Verify non-zero audio energy inside idle/rev section
  let maxAbs = 0;
  for (let i = 44; i < buf.byteLength; i += 200) {
    maxAbs = Math.max(maxAbs, Math.abs(view.getInt16(i, true)));
  }
  assert.ok(maxAbs > 1000);

  // Edge durations never throw
  assert.ok(synthesizeEngineWavBuffer(0).byteLength > 44);
  assert.ok(synthesizeEngineWavBuffer(Number.NaN).byteLength > 44);

  const blob = createEngineSoundWavBlob(15);
  assert.equal(blob.type, 'audio/wav');
  assert.equal(blob.size, buf.byteLength);

  const source = createEngineSoundAudioSource(2);
  assert.ok(source.url.startsWith('blob:') || source.url.startsWith('data:audio/wav;base64,'));
  source.revoke();
});

test('Navigation: hash route parsing and URL building handle valid, encoded, and invalid hashes', () => {
  assert.deepEqual(parseHashLocation(''), { tab: 'home', vehicleId: null });
  assert.deepEqual(parseHashLocation('#'), { tab: 'home', vehicleId: null });
  assert.deepEqual(parseHashLocation('#vehicle=veh-pars-tu5'), {
    tab: 'home',
    vehicleId: 'veh-pars-tu5',
  });
  assert.deepEqual(parseHashLocation('#vehicle=%E0%A4%A'), {
    tab: 'home',
    vehicleId: '%E0%A4%A',
  });
  assert.deepEqual(parseHashLocation('#tab=archive'), { tab: 'archive', vehicleId: null });
  assert.deepEqual(parseHashLocation('#tab=unknown'), { tab: 'home', vehicleId: null });

  assert.equal(isValidTabKey('admin'), true);
  assert.equal(isValidTabKey('nope'), false);

  assert.equal(buildRouteUrl('home', null, '/app'), '/app');
  assert.equal(buildRouteUrl('archive', null, '/app#old'), '/app#tab=archive');
  assert.equal(buildRouteUrl('home', 'veh-206-ins', '/'), '/#vehicle=veh-206-ins');
});
