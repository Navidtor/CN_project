import type { TabKey } from '../types/auction.ts';

export const VALID_TABS: readonly TabKey[] = ['home', 'archive', 'resale', 'admin', 'profile'];

export interface AppRouteState {
  tab: TabKey;
  vehicleId: string | null;
}

export interface AppHistoryState extends AppRouteState {
  modalOpen: boolean;
  appManaged: true;
}

export function isValidTabKey(value: string): value is TabKey {
  return (VALID_TABS as readonly string[]).includes(value);
}

export function parseHashLocation(hash: string): AppRouteState {
  const clean = hash.replace(/^#/, '').trim();
  if (!clean) {
    return { tab: 'home', vehicleId: null };
  }

  if (clean.startsWith('vehicle=')) {
    const rawId = clean.slice('vehicle='.length);
    try {
      const vehicleId = decodeURIComponent(rawId).trim();
      return { tab: 'home', vehicleId: vehicleId || null };
    } catch {
      return { tab: 'home', vehicleId: rawId.trim() || null };
    }
  }

  if (clean.startsWith('tab=')) {
    const rawTab = clean.slice('tab='.length).trim();
    if (isValidTabKey(rawTab)) {
      return { tab: rawTab, vehicleId: null };
    }
  }

  return { tab: 'home', vehicleId: null };
}

export function buildRouteUrl(
  tab: TabKey,
  vehicleId: string | null,
  baseUrl: string = '/'
): string {
  const cleanBase = baseUrl.split('#')[0] || '/';
  if (vehicleId) {
    return `${cleanBase}#vehicle=${encodeURIComponent(vehicleId)}`;
  }
  if (tab !== 'home') {
    return `${cleanBase}#tab=${tab}`;
  }
  return cleanBase;
}
