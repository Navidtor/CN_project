import {
  createSeedAuctions,
  createSeedResaleListings,
  createSeedVehicles,
  SEED_WINNING_BIDS,
} from '../data/mockData.ts';
import type {
  PendingCheckout,
  PersistedAppState,
  ResaleListing,
  ServiceRequest,
  UserEntitlements,
  UserSession,
  VehicleReport,
} from '../types/auction.ts';
import { DEFAULT_TRAVEL_COST_C, TEST_OTP_CODE } from './pricing.ts';

export const STORAGE_KEY = 'didban_mozayedeh_state_v1';
export const CURRENT_STATE_VERSION = 3;

export function createInitialAppState(baseMs: number = Date.now()): PersistedAppState {
  return {
    version: CURRENT_STATE_VERSION,
    user: null,
    unlockedVehicleIds: [],
    unlockedAuctionIds: [],
    entitlementsByPhone: {},
    vehicles: createSeedVehicles(baseMs),
    auctions: createSeedAuctions(baseMs),
    winningBids: SEED_WINNING_BIDS,
    resaleListings: createSeedResaleListings(baseMs),
    serviceRequests: [],
    travelCostC: DEFAULT_TRAVEL_COST_C,
  };
}

export function loadPersistedState(
  storage?: Pick<Storage, 'getItem'>,
  nowMs: number = Date.now()
): PersistedAppState {
  const store = storage ?? (typeof window !== 'undefined' ? window.localStorage : undefined);
  if (!store) {
    return createInitialAppState(nowMs);
  }

  try {
    const raw = store.getItem(STORAGE_KEY);
    if (!raw) {
      return createInitialAppState(nowMs);
    }
    const parsed = JSON.parse(raw) as Partial<PersistedAppState>;
    if (
      !parsed ||
      typeof parsed.version !== 'number' ||
      !Number.isInteger(parsed.version) ||
      parsed.version < 2 ||
      parsed.version > CURRENT_STATE_VERSION
    ) {
      return createInitialAppState(nowMs);
    }

    const fallback = createInitialAppState(nowMs);
    const entitlementsByPhone =
      parsed.entitlementsByPhone && typeof parsed.entitlementsByPhone === 'object'
        ? parsed.entitlementsByPhone
        : {};

    const rawUser = parsed.user ?? null;
    const sanitizedUser: UserSession | null =
      rawUser && typeof rawUser.phone === 'string'
        ? {
            phone: rawUser.phone,
            isVip: isVipSessionActive(rawUser, nowMs),
            vipExpiresAtIso: isVipSessionActive(rawUser, nowMs)
              ? (rawUser.vipExpiresAtIso ?? null)
              : null,
          }
        : null;

    const isMigratingFromV2 = parsed.version === 2;

    let resolvedVehicles = fallback.vehicles;
    let resolvedAuctions = fallback.auctions;
    let resolvedWinningBids = fallback.winningBids;
    let resolvedResaleListings = fallback.resaleListings;

    if (isMigratingFromV2) {
      const seedVehicleIds = new Set(fallback.vehicles.map((v) => v.id));
      const customVehicles = Array.isArray(parsed.vehicles)
        ? parsed.vehicles.filter((v) => v && typeof v.id === 'string' && !seedVehicleIds.has(v.id))
        : [];
      resolvedVehicles = [...customVehicles, ...fallback.vehicles];

      const seedAuctionIds = new Set(fallback.auctions.map((a) => a.id));
      const customAuctions = Array.isArray(parsed.auctions)
        ? parsed.auctions.filter((a) => a && typeof a.id === 'string' && !seedAuctionIds.has(a.id))
        : [];
      resolvedAuctions = [...customAuctions, ...fallback.auctions];

      resolvedWinningBids = fallback.winningBids;

      const seedResaleIds = new Set(fallback.resaleListings.map((r) => r.id));
      const customResales = Array.isArray(parsed.resaleListings)
        ? parsed.resaleListings.filter(
            (r) => r && typeof r.id === 'string' && !seedResaleIds.has(r.id)
          )
        : [];
      resolvedResaleListings = [...customResales, ...fallback.resaleListings];
    } else {
      resolvedVehicles =
        Array.isArray(parsed.vehicles) && parsed.vehicles.length > 0
          ? parsed.vehicles
          : fallback.vehicles;
      resolvedAuctions =
        Array.isArray(parsed.auctions) && parsed.auctions.length > 0
          ? parsed.auctions
          : fallback.auctions;
      resolvedWinningBids =
        Array.isArray(parsed.winningBids) && parsed.winningBids.length > 0
          ? parsed.winningBids
          : fallback.winningBids;
      resolvedResaleListings =
        Array.isArray(parsed.resaleListings) && parsed.resaleListings.length > 0
          ? parsed.resaleListings
          : fallback.resaleListings;
    }

    return {
      version: CURRENT_STATE_VERSION,
      user: sanitizedUser,
      unlockedVehicleIds: Array.isArray(parsed.unlockedVehicleIds)
        ? parsed.unlockedVehicleIds
        : [],
      unlockedAuctionIds: Array.isArray(parsed.unlockedAuctionIds)
        ? parsed.unlockedAuctionIds
        : [],
      entitlementsByPhone,
      vehicles: resolvedVehicles,
      auctions: resolvedAuctions,
      winningBids: resolvedWinningBids,
      resaleListings: resolvedResaleListings,
      serviceRequests: Array.isArray(parsed.serviceRequests) ? parsed.serviceRequests : [],
      travelCostC:
        typeof parsed.travelCostC === 'number' && parsed.travelCostC > 0
          ? parsed.travelCostC
          : DEFAULT_TRAVEL_COST_C,
    };
  } catch {
    return createInitialAppState(nowMs);
  }
}

export function savePersistedState(
  state: PersistedAppState,
  storage?: Pick<Storage, 'setItem'>
): boolean {
  const store = storage ?? (typeof window !== 'undefined' ? window.localStorage : undefined);
  if (!store) return true;
  try {
    store.setItem(STORAGE_KEY, JSON.stringify(state));
    return true;
  } catch {
    return false;
  }
}

export function isVipSessionActive(
  user: UserSession | null | undefined,
  nowMs: number = Date.now()
): boolean {
  if (!user?.isVip) return false;
  if (!user.vipExpiresAtIso) return true;
  const expiryMs = new Date(user.vipExpiresAtIso).getTime();
  return Number.isFinite(expiryMs) && expiryMs > nowMs;
}

export function isVehicleUnlockedForUser(
  state: Pick<PersistedAppState, 'user' | 'unlockedVehicleIds' | 'unlockedAuctionIds'>,
  vehicle: Pick<VehicleReport, 'id' | 'auctionId'>,
  nowMs: number = Date.now()
): boolean {
  if (!state.user) return false;
  if (isVipSessionActive(state.user, nowMs)) return true;
  if (state.unlockedVehicleIds.includes(vehicle.id)) return true;
  if (state.unlockedAuctionIds.includes(vehicle.auctionId)) return true;
  return false;
}

export function isAuctionUnlockedForUser(
  state: Pick<PersistedAppState, 'user' | 'unlockedAuctionIds'>,
  auctionId: string,
  nowMs: number = Date.now()
): boolean {
  if (!state.user) return false;
  if (isVipSessionActive(state.user, nowMs)) return true;
  return state.unlockedAuctionIds.includes(auctionId);
}

export function isCheckoutAlreadyUnlocked(
  state: Pick<
    PersistedAppState,
    'user' | 'unlockedVehicleIds' | 'unlockedAuctionIds' | 'vehicles'
  >,
  checkout: Pick<PendingCheckout, 'kind' | 'vehicleId' | 'auctionId'>,
  nowMs: number = Date.now()
): boolean {
  if (!state.user) return false;
  if (isVipSessionActive(state.user, nowMs)) return true;

  if (checkout.kind === 'vip') {
    return false;
  }

  if (checkout.kind === 'single' && checkout.vehicleId) {
    const vehicle = state.vehicles.find((v) => v.id === checkout.vehicleId);
    if (vehicle) {
      return isVehicleUnlockedForUser(state, vehicle, nowMs);
    }
    return state.unlockedVehicleIds.includes(checkout.vehicleId);
  }

  if (checkout.kind === 'pack' && checkout.auctionId) {
    if (isAuctionUnlockedForUser(state, checkout.auctionId, nowMs)) {
      return true;
    }
    const auctionCars = state.vehicles.filter((v) => v.auctionId === checkout.auctionId);
    return (
      auctionCars.length > 0 &&
      auctionCars.every((v) => isVehicleUnlockedForUser(state, v, nowMs))
    );
  }

  return false;
}

export function verifyLoginOtp(otp: string): boolean {
  return otp.trim() === TEST_OTP_CODE;
}

function withSyncedCurrentUserEntitlements(
  state: PersistedAppState
): Record<string, UserEntitlements> {
  const map: Record<string, UserEntitlements> = { ...(state.entitlementsByPhone ?? {}) };
  if (state.user?.phone) {
    map[state.user.phone] = {
      isVip: state.user.isVip,
      vipExpiresAtIso: state.user.vipExpiresAtIso,
      unlockedVehicleIds: [...state.unlockedVehicleIds],
      unlockedAuctionIds: [...state.unlockedAuctionIds],
    };
  }
  return map;
}

export function applyLoginToState(
  state: PersistedAppState,
  normalizedPhone: string,
  nowMs: number = Date.now()
): PersistedAppState {
  const entitlementsMap = withSyncedCurrentUserEntitlements(state);
  const saved = entitlementsMap[normalizedPhone];
  const vipStillValid = saved?.isVip
    ? !saved.vipExpiresAtIso || new Date(saved.vipExpiresAtIso).getTime() > nowMs
    : false;

  return {
    ...state,
    user: {
      phone: normalizedPhone,
      isVip: vipStillValid,
      vipExpiresAtIso: vipStillValid ? (saved?.vipExpiresAtIso ?? null) : null,
    },
    unlockedVehicleIds: saved ? [...saved.unlockedVehicleIds] : [],
    unlockedAuctionIds: saved ? [...saved.unlockedAuctionIds] : [],
    entitlementsByPhone: entitlementsMap,
  };
}

export function applyLogoutToState(state: PersistedAppState): PersistedAppState {
  const entitlementsMap = withSyncedCurrentUserEntitlements(state);
  return {
    ...state,
    user: null,
    unlockedVehicleIds: [],
    unlockedAuctionIds: [],
    entitlementsByPhone: entitlementsMap,
  };
}

export function applyUnlockPurchaseToState(
  state: PersistedAppState,
  purchase: { kind: 'single' | 'pack' | 'vip'; vehicleId?: string; auctionId?: string },
  nowMs: number = Date.now()
): PersistedAppState {
  let nextState = state;

  if (purchase.kind === 'single' && purchase.vehicleId) {
    const nextIds = state.unlockedVehicleIds.includes(purchase.vehicleId)
      ? state.unlockedVehicleIds
      : [...state.unlockedVehicleIds, purchase.vehicleId];
    nextState = {
      ...state,
      unlockedVehicleIds: nextIds,
    };
  } else if (purchase.kind === 'pack' && purchase.auctionId) {
    const nextAuctionIds = state.unlockedAuctionIds.includes(purchase.auctionId)
      ? state.unlockedAuctionIds
      : [...state.unlockedAuctionIds, purchase.auctionId];
    const auctionVehicleIds = state.vehicles
      .filter((v) => v.auctionId === purchase.auctionId)
      .map((v) => v.id);
    const mergedVehicles = Array.from(
      new Set([...state.unlockedVehicleIds, ...auctionVehicleIds])
    );
    nextState = {
      ...state,
      unlockedAuctionIds: nextAuctionIds,
      unlockedVehicleIds: mergedVehicles,
    };
  } else if (purchase.kind === 'vip') {
    const thirtyDaysLater = new Date(nowMs + 30 * 24 * 3600 * 1000).toISOString();
    const currentUser = state.user ?? {
      phone: '09120000000',
      isVip: true,
      vipExpiresAtIso: thirtyDaysLater,
    };
    nextState = {
      ...state,
      user: {
        ...currentUser,
        isVip: true,
        vipExpiresAtIso: thirtyDaysLater,
      },
    };
  }

  return {
    ...nextState,
    entitlementsByPhone: withSyncedCurrentUserEntitlements(nextState),
  };
}

export function addVehicleToState(
  state: PersistedAppState,
  newVehicle: VehicleReport
): PersistedAppState {
  const existingAuction = state.auctions.find((a) => a.id === newVehicle.auctionId);
  const nextAuctions = existingAuction
    ? state.auctions
    : [
        {
          id: newVehicle.auctionId,
          title: newVehicle.auctionTitle,
          organization: 'ثبت مستقیم میدانی',
          auctionType: newVehicle.auctionType,
          depositAmount: newVehicle.depositAmount,
          visitingHours: newVehicle.visitingHours,
          parkingName: newVehicle.parkingName,
          parkingAddress: newVehicle.parkingAddress,
          parkingMapHint: newVehicle.parkingMapHint,
          paymentMethod: newVehicle.paymentMethod,
          deadlineIso: newVehicle.deadlineIso,
        },
        ...state.auctions,
      ];

  return {
    ...state,
    auctions: nextAuctions,
    vehicles: [newVehicle, ...state.vehicles],
  };
}

export function addServiceRequestToState(
  state: PersistedAppState,
  req: ServiceRequest
): PersistedAppState {
  return {
    ...state,
    serviceRequests: [req, ...state.serviceRequests],
  };
}

export function addResaleListingToState(
  state: PersistedAppState,
  listing: ResaleListing
): PersistedAppState {
  return {
    ...state,
    resaleListings: [listing, ...state.resaleListings],
  };
}
