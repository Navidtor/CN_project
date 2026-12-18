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
  CURRENT_STATE_VERSION,
  isAuctionUnlockedForUser,
  isCheckoutAlreadyUnlocked,
  isVehicleUnlockedForUser,
  loadPersistedState,
  savePersistedState,
  STORAGE_KEY,
  verifyLoginOtp,
} from '../src/utils/stateStore.ts';
import {
  computeWaveformBarsFromWavBuffer,
  createEngineSoundAudioSource,
  createEngineSoundWavBlob,
  DEFAULT_ENGINE_SAMPLE_RATE,
  synthesizeEngineWavBuffer,
  type EngineAudioProfile,
} from '../src/utils/audio.ts';
import {
  buildRouteUrl,
  isValidTabKey,
  parseHashLocation,
} from '../src/utils/navigation.ts';

test('Pricing: P1 uses max(0.25 * C, 0.0002 * V) and handles edge inputs', () => {
  assert.equal(DEFAULT_TRAVEL_COST_C, 1_800_000);
  assert.equal(calculateSingleReportPrice(1_500_000_000, DEFAULT_TRAVEL_COST_C), 450_000);
  assert.equal(calculateSingleReportPrice(2_250_000_000, DEFAULT_TRAVEL_COST_C), 450_000);
  assert.equal(calculateSingleReportPrice(2_850_000_000, DEFAULT_TRAVEL_COST_C), 570_000);
  assert.equal(calculateSingleReportPrice(-100, DEFAULT_TRAVEL_COST_C), 450_000);
  assert.equal(calculateSingleReportPrice(Number.NaN, Number.NaN), 0);
});

test('Pricing: P_pack gives 60% discount for N>=3 and never drops below max single price', () => {
  const uniform3 = [
    { basePrice: 1_200_000_000 },
    { basePrice: 1_500_000_000 },
    { basePrice: 1_800_000_000 },
  ];
  const pack3 = calculatePackPricing(uniform3, DEFAULT_TRAVEL_COST_C);
  assert.equal(pack3.isEligible, true);
  assert.equal(pack3.totalIndividualPrice, 1_350_000);
  assert.equal(pack3.packPrice, 540_000);
  assert.equal(pack3.discountPercent, 60);

  const single = calculatePackPricing([{ basePrice: 1_500_000_000 }], DEFAULT_TRAVEL_COST_C);
  assert.equal(single.isEligible, false);

  const empty = calculatePackPricing([], DEFAULT_TRAVEL_COST_C);
  assert.equal(empty.isEligible, false);
  assert.equal(empty.packPrice, 0);

  // Skewed auction guard: 1 luxury vehicle (10B => P1=2,000,000) + 2 economy (1B => P1=450k each)
  const skewed = [
    { basePrice: 10_000_000_000 },
    { basePrice: 1_000_000_000 },
    { basePrice: 1_000_000_000 },
  ];
  const skewedRes = calculatePackPricing(skewed, DEFAULT_TRAVEL_COST_C);
  assert.equal(skewedRes.maxSinglePrice, 2_000_000);
  assert.ok(skewedRes.packPrice >= skewedRes.maxSinglePrice);
});

test('Pricing: VIP P_sub equals P1 * M * 0.15', () => {
  assert.equal(calculateVipSubscriptionPrice(DEFAULT_TRAVEL_COST_C, 50), 3_375_000);
  assert.equal(calculateVipSubscriptionPrice(DEFAULT_TRAVEL_COST_C, 0), 67_500);
});

test('Investor Unit Economics matches exact formulas and handles loss/zero cases', () => {
  const pilot = calculateInvestorEconomics({
    travelCostC: 1_800_000,
    monthlyVehiclesM: 50,
    avgBuyersPerReportK: 8,
    vipSubscribersS: 15,
    docCostPerVehicleE: 450_000,
    extraMonthlyRevenueR: 45_000_000,
  });

  assert.equal(pilot.singleReportPriceP1, 450_000);
  assert.equal(pilot.packPriceSample3Cars, 540_000);
  assert.equal(pilot.vipSubscriptionPricePsub, 3_375_000);
  assert.equal(pilot.reportsRevenue, 180_000_000);
  assert.equal(pilot.vipRevenue, 50_625_000);
  assert.equal(pilot.totalRevenue, 275_625_000);
  assert.equal(pilot.totalDocCostEtotal, 22_500_000);
  assert.equal(pilot.netMonthlyProfit, 253_125_000);
  assert.ok(pilot.grossMarginPercent > 85);
  assert.equal(pilot.breakEvenBuyersPerCarReportOnly, 1);
  assert.equal(pilot.breakEvenTotalReportsCount, 50);
  assert.equal(pilot.breakEvenRemainingBuyersAfterVipAndExtra, 0);

  // Zero revenue boundary (no division by zero / NaN)
  const zeroRev = calculateInvestorEconomics({
    travelCostC: 1_800_000,
    monthlyVehiclesM: 50,
    avgBuyersPerReportK: 0,
    vipSubscribersS: 0,
    docCostPerVehicleE: 600_000,
    extraMonthlyRevenueR: 0,
  });
  assert.equal(zeroRev.totalRevenue, 0);
  assert.equal(zeroRev.netMonthlyProfit, -30_000_000);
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
  assert.equal(vehicles.length, 12);
  assert.ok(SEED_WINNING_BIDS.length >= 5);
  assert.ok(resales.length >= 3);

  // Azar 1405 (December 2026) market calibration assertions
  assert.ok(vehicles.every((v) => v.basePrice >= 900_000_000));
  assert.ok(SEED_WINNING_BIDS.some((w) => w.auctionDateLabel.includes('۱۴۰۵')));

  // Price bucket distribution invariant: 5 (<1.3B) / 4 (1.3B..2.2B) / 3 (>2.2B)
  const under1300 = vehicles.filter((v) => v.basePrice < 1_300_000_000);
  const mid1300To2200 = vehicles.filter(
    (v) => v.basePrice >= 1_300_000_000 && v.basePrice <= 2_200_000_000
  );
  const over2200 = vehicles.filter((v) => v.basePrice > 2_200_000_000);
  assert.equal(under1300.length, 5);
  assert.equal(mid1300To2200.length, 4);
  assert.equal(over2200.length, 3);

  const types = new Set(vehicles.map((v) => v.auctionType));
  assert.deepEqual(
    Array.from(types).sort(),
    ['governmental', 'impounded', 'insurance', 'setad']
  );

  // Both engine sound states exist
  assert.ok(vehicles.some((v) => v.engineSoundStatus === 'recorded'));
  assert.ok(vehicles.some((v) => v.engineSoundStatus === 'no_permission'));

  // Bilingual metadata, lot codes, clean Persian names, and matched /cars/*.jpg assets
  const lotCodes = new Set<string>();
  const allPhotoUrls = new Set<string>();
  const recordedProfiles = new Set<string>();
  for (const v of vehicles) {
    assert.ok(v.trimBadgeEn && v.trimBadgeEn.trim().length > 0, `Missing trimBadgeEn on ${v.id}`);
    assert.ok(v.lotCode && /^[A-Z]{3}-\d{3}$/.test(v.lotCode), `Invalid lotCode on ${v.id}`);
    assert.equal(lotCodes.has(v.lotCode), false, `Duplicate lotCode ${v.lotCode}`);
    lotCodes.add(v.lotCode);
    assert.equal(v.model.includes('('), false, `Unexpected parenthetical in model: ${v.model}`);
    assert.equal(v.color.includes('سرمه‌ای'), false, `Legacy color found on ${v.id}`);
    for (const p of v.photos) {
      assert.match(p.url, /^\/cars\/[a-z0-9-]+\.jpg$/);
      assert.equal(p.caption.includes('سرمه‌ای'), false, `Legacy color in caption on ${v.id}`);
      allPhotoUrls.add(p.url);
    }
    if (v.engineSoundStatus === 'recorded') {
      assert.ok(v.engineAudioProfile, `Missing engineAudioProfile on recorded vehicle ${v.id}`);
      recordedProfiles.add(v.engineAudioProfile);
    }
  }
  assert.equal(lotCodes.size, 12);
  assert.equal(recordedProfiles.size, 6);
  assert.equal(allPhotoUrls.size, 24);

  // Specific v3 vehicle/archive/resale catalog consistency assertions
  const pars = vehicles.find((v) => v.id === 'veh-pars-tu5')!;
  assert.equal(pars.model, 'پژو پارس LX موتور TU5');
  assert.equal(pars.year, 1401);
  assert.equal(pars.governmentalChecklist?.odometerKm, 118_400);
  assert.equal(pars.teaserSummary.includes('محوطه مسقف'), false);
  assert.equal(pars.teaserSummary.includes('کم‌استفاده'), false);

  const arisan = vehicles.find((v) => v.id === 'veh-arisun-gov')!;
  const arisanBattery = arisan.missingParts.find((m) => m.id === 'mp-ari-1')!;
  assert.equal(arisanBattery.partName, 'باتری ۶۰ آمپر (تست استارت با باتری کمکی انجام شد)');
  assert.equal(arisanBattery.estimatedMinPrice, 5_200_000);
  assert.equal(arisanBattery.estimatedMaxPrice, 6_800_000);

  const peugeot206 = vehicles.find((v) => v.id === 'veh-206-ins')!;
  const wb5 = SEED_WINNING_BIDS.find((w) => w.id === 'wb-5')!;
  const res1 = resales.find((r) => r.id === 'res-1')!;
  assert.equal(peugeot206.year, 1399);
  assert.equal(wb5.year, 1399);
  assert.equal(res1.year, 1399);

  const peugeot405 = vehicles.find((v) => v.id === 'veh-405-imp')!;
  assert.equal(peugeot405.color, 'خاکستری متالیک (دلفینی)');
  assert.equal(peugeot405.photos[0].url, '/cars/peugeot-405-gray-impound.jpg');

  const pride131 = vehicles.find((v) => v.id === 'veh-pride131-setad')!;
  assert.equal(pride131.year, 1399);
  assert.equal(pride131.basePrice, 920_000_000);
  assert.equal(pride131.engineAudioProfile, 'm13_jumpstart');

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
    askingPrice: 2_150_000_000,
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

  // Stale version: 1 persisted storage migrates cleanly with full reset to CURRENT_STATE_VERSION (3)
  const staleMem = new Map<string, string>([
    [
      STORAGE_KEY,
      JSON.stringify({
        version: 1,
        travelCostC: 600_000,
        vehicles: [{ id: 'stale-v1-car', basePrice: 300_000_000 }],
      }),
    ],
  ]);
  const staleStorage = {
    getItem: (k: string) => staleMem.get(k) ?? null,
  };
  const migrated = loadPersistedState(staleStorage, fixedNow);
  assert.equal(CURRENT_STATE_VERSION, 3);
  assert.equal(migrated.version, 3);
  assert.equal(migrated.travelCostC, DEFAULT_TRAVEL_COST_C);
  assert.equal(migrated.vehicles.length, 12);
  assert.ok(migrated.vehicles.every((v) => v.basePrice >= 900_000_000));
});

test('StateStore: non-destructive version 2 -> 3 migration refreshes seed catalog while preserving user data and custom items', () => {
  const fixedNow = Date.UTC(2026, 5, 1, 10, 0, 0);
  const futureVipIso = new Date(fixedNow + 15 * 24 * 3600 * 1000).toISOString();
  const expiredVipIso = new Date(fixedNow - 24 * 3600 * 1000).toISOString();

  const v2Payload = {
    version: 2,
    user: {
      phone: '09121112233',
      isVip: true,
      vipExpiresAtIso: futureVipIso,
    },
    unlockedVehicleIds: ['veh-pars-tu5', 'veh-custom-v2'],
    unlockedAuctionIds: ['auc-gov-elec'],
    entitlementsByPhone: {
      '09121112233': {
        isVip: true,
        vipExpiresAtIso: futureVipIso,
        unlockedVehicleIds: ['veh-pars-tu5', 'veh-custom-v2'],
        unlockedAuctionIds: ['auc-gov-elec'],
      },
      '09359990000': {
        isVip: false,
        vipExpiresAtIso: null,
        unlockedVehicleIds: ['veh-206-ins'],
        unlockedAuctionIds: [],
      },
    },
    vehicles: [
      {
        id: 'veh-custom-v2',
        auctionId: 'auc-custom-v2',
        auctionTitle: 'مزایده اختصاصی ثبت‌شده در نسخه ۲',
        auctionType: 'governmental',
        model: 'تارا V4 سفارشی کاربر',
        year: 1403,
        color: 'مشکی',
        basePrice: 2_300_000_000,
        depositAmount: 180_000_000,
        visitingHours: '۹ الی ۱۳',
        parkingName: 'پارکینگ سفارشی',
        parkingAddress: 'تهران',
        parkingMapHint: 'درب اصلی',
        paymentMethod: 'نقدی',
        deadlineIso: futureVipIso,
        createdAtIso: new Date(fixedNow).toISOString(),
        teaserSummary: 'خودروی سفارشی کاربر',
        inspectorNote: 'یادداشت',
        photos: [
          {
            id: 'p-cust-1',
            url: '/cars/exterior-sedan.jpg',
            angleLabel: 'نمای جلو',
            caption: 'سفارشی',
          },
        ],
        engineSoundStatus: 'no_permission',
        engineSoundLabel: 'عدم مجوز',
        engineSoundDurationSec: 15,
        missingParts: [],
      },
      {
        id: 'veh-pars-tu5',
        model: 'پژو پارس TU5 (مزایده دولتی اداره برق)',
        year: 1402,
        basePrice: 2_350_000_000,
      },
      {
        id: 'veh-206-ins',
        model: 'پژو ۲۰۶ تیپ ۵ (خسارتی بیمه)',
        year: 1400,
        basePrice: 1_350_000_000,
      },
      {
        id: 'veh-405-imp',
        model: 'پژو ۴۰۵ GLX بنزینی (توقیفی)',
        year: 1398,
        color: 'سرمه‌ای',
        basePrice: 1_050_000_000,
      },
      {
        id: 'veh-pride131-setad',
        model: 'پراید ۱۳۱ SE (ستاد اجرایی)',
        year: 1398,
        basePrice: 950_000_000,
      },
    ],
    auctions: [
      {
        id: 'auc-custom-v2',
        title: 'مزایده اختصاصی ثبت‌شده در نسخه ۲',
        organization: 'ثبت مستقیم میدانی',
        auctionType: 'governmental',
        depositAmount: 180_000_000,
        visitingHours: '۹ الی ۱۳',
        parkingName: 'پارکینگ سفارشی',
        parkingAddress: 'تهران',
        parkingMapHint: 'درب اصلی',
        paymentMethod: 'نقدی',
        deadlineIso: futureVipIso,
      },
      { id: 'auc-gov-elec', title: 'مزایده قدیمی نسخه ۲' },
    ],
    winningBids: [{ id: 'wb-5', vehicleModel: 'پژو ۲۰۶ قدیمی', year: 1400 }],
    resaleListings: [
      {
        id: 'res-custom-v2',
        vehicleModel: 'دنا پلاس برنده سفارشی',
        year: 1402,
        auctionSourceLabel: 'شخصی',
        askingPrice: 2_500_000_000,
        statusTag: 'فروش فوری',
        description: 'آگهی ثبت‌شده توسط کاربر در نسخه ۲',
        sellerName: 'کاربر تست',
        sellerPhone: '09121112233',
        imageUrl: '/cars/exterior-sedan.jpg',
        createdAtIso: new Date(fixedNow).toISOString(),
      },
      { id: 'res-1', vehicleModel: 'پژو ۲۰۶ تیپ ۵ (برنده مزایده بیمه)', year: 1400 },
    ],
    serviceRequests: [
      {
        id: 'srv-v2-1',
        type: 'custom_video',
        typeLabel: 'درخواست ویدئوی اختصاصی از قطعه',
        customerPhone: '09121112233',
        details: 'شاسی جلو',
        createdAtIso: new Date(fixedNow).toISOString(),
        trackingCode: 'DB-654321',
        status: 'ثبت‌شده',
      },
    ],
    travelCostC: 2_100_000,
  };

  const mem = new Map<string, string>([[STORAGE_KEY, JSON.stringify(v2Payload)]]);
  const storage = { getItem: (k: string) => mem.get(k) ?? null };

  const migrated = loadPersistedState(storage, fixedNow);
  assert.equal(migrated.version, 3);

  // Preserved user session, entitlements, requests, and travelCostC
  assert.equal(migrated.user?.phone, '09121112233');
  assert.equal(migrated.user?.isVip, true);
  assert.equal(migrated.user?.vipExpiresAtIso, futureVipIso);
  assert.deepEqual(migrated.unlockedVehicleIds, ['veh-pars-tu5', 'veh-custom-v2']);
  assert.deepEqual(migrated.unlockedAuctionIds, ['auc-gov-elec']);
  assert.deepEqual(migrated.entitlementsByPhone?.['09359990000']?.unlockedVehicleIds, ['veh-206-ins']);
  assert.equal(migrated.serviceRequests.length, 1);
  assert.equal(migrated.serviceRequests[0].trackingCode, 'DB-654321');
  assert.equal(migrated.travelCostC, 2_100_000);

  // Custom vehicle, custom auction, and custom resale preserved alongside refreshed seed catalog
  assert.equal(migrated.vehicles.length, 13);
  assert.equal(migrated.vehicles[0].id, 'veh-custom-v2');
  assert.equal(migrated.auctions.length, 5);
  assert.equal(migrated.auctions[0].id, 'auc-custom-v2');
  assert.equal(migrated.resaleListings.length, 5);
  assert.equal(migrated.resaleListings[0].id, 'res-custom-v2');

  // Seed vehicles refreshed to v3 metadata, years, colors, and matched photos
  const pars = migrated.vehicles.find((v) => v.id === 'veh-pars-tu5')!;
  assert.equal(pars.model, 'پژو پارس LX موتور TU5');
  assert.equal(pars.year, 1401);
  assert.equal(pars.lotCode, 'GOV-101');
  assert.equal(pars.trimBadgeEn, 'IKCO Pars LX • TU5');
  assert.equal(pars.engineAudioProfile, 'tu5_smooth');

  const p206 = migrated.vehicles.find((v) => v.id === 'veh-206-ins')!;
  assert.equal(p206.model, 'پژو ۲۰۶ تیپ ۵ موتور TU5');
  assert.equal(p206.year, 1399);

  const p405 = migrated.vehicles.find((v) => v.id === 'veh-405-imp')!;
  assert.equal(p405.color, 'خاکستری متالیک (دلفینی)');
  assert.equal(p405.photos[0].url, '/cars/peugeot-405-gray-impound.jpg');

  const pride = migrated.vehicles.find((v) => v.id === 'veh-pride131-setad')!;
  assert.equal(pride.model, 'پراید ۱۳۱ تیپ SE');
  assert.equal(pride.year, 1399);
  assert.equal(pride.basePrice, 920_000_000);

  // Seed winningBids & res-1 refreshed to v3
  const wb5 = migrated.winningBids.find((w) => w.id === 'wb-5')!;
  assert.equal(wb5.year, 1399);
  const res1 = migrated.resaleListings.find((r) => r.id === 'res-1')!;
  assert.equal(res1.year, 1399);
  assert.equal(res1.vehicleModel, 'پژو ۲۰۶ تیپ ۵ موتور TU5');

  // Expired VIP on v2 -> v3 is sanitized to isVip: false
  const expiredMem = new Map<string, string>([
    [
      STORAGE_KEY,
      JSON.stringify({
        ...v2Payload,
        user: { phone: '09121112233', isVip: true, vipExpiresAtIso: expiredVipIso },
      }),
    ],
  ]);
  const migratedExpired = loadPersistedState({ getItem: (k) => expiredMem.get(k) ?? null }, fixedNow);
  assert.equal(migratedExpired.user?.phone, '09121112233');
  assert.equal(migratedExpired.user?.isVip, false);
  assert.equal(migratedExpired.user?.vipExpiresAtIso, null);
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

test('Audio: synthesizes 6 distinct 22050Hz PCM WAV profiles and computes dynamic 72-bar waveforms', () => {
  assert.equal(DEFAULT_ENGINE_SAMPLE_RATE, 22050);

  const profiles: EngineAudioProfile[] = [
    'tu5_smooth',
    'xu7p_utility',
    'ef7_quick',
    'tu5_hatch',
    'm13_jumpstart',
    'tu5p_modern',
  ];

  const signatures = new Set<string>();

  for (const profile of profiles) {
    const buf = synthesizeEngineWavBuffer(15, DEFAULT_ENGINE_SAMPLE_RATE, profile);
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

    // Verify strong non-zero audio energy, valid Int16 peaks, and zero NaN
    let maxAbs = 0;
    let checksum = 0;
    for (let i = 44; i < buf.byteLength; i += 200) {
      const s = view.getInt16(i, true);
      assert.ok(Number.isFinite(s));
      maxAbs = Math.max(maxAbs, Math.abs(s));
      checksum = (checksum * 31 + s) | 0;
    }
    assert.ok(maxAbs > 1000, `Expected audible peak for profile ${profile}, got ${maxAbs}`);

    // Compute dynamic 72-bar waveform envelope from synthesized PCM WAV
    const bars = computeWaveformBarsFromWavBuffer(buf, 72);
    assert.equal(bars.length, 72);
    assert.ok(bars.every((b) => Number.isFinite(b) && b >= 0 && b <= 100));
    const maxBar = Math.max(...bars);
    const minBar = Math.min(...bars);
    assert.ok(maxBar >= 82, `Expected waveform peak >= 82 for ${profile}, got ${maxBar}`);
    assert.ok(minBar <= 50, `Expected waveform floor <= 50 for ${profile}, got ${minBar}`);

    const sig = `${checksum}:${bars.slice(0, 12).join(',')}`;
    assert.equal(signatures.has(sig), false, `Profile ${profile} collided with another profile`);
    signatures.add(sig);
  }

  assert.equal(signatures.size, 6);

  // Edge durations never throw
  assert.ok(synthesizeEngineWavBuffer(0).byteLength > 44);
  assert.ok(synthesizeEngineWavBuffer(Number.NaN).byteLength > 44);

  const blob = createEngineSoundWavBlob(15, 'tu5_smooth');
  assert.equal(blob.type, 'audio/wav');
  assert.equal(blob.size, 44 + 15 * DEFAULT_ENGINE_SAMPLE_RATE * 2);

  const source = createEngineSoundAudioSource(2, 'ef7_quick');
  assert.ok(source.url.startsWith('blob:') || source.url.startsWith('data:audio/wav;base64,'));
  assert.equal(source.waveformBars.length, 72);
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
