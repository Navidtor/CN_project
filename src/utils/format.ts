import type { AuctionType, PartAvailability } from '../types/auction.ts';

const PERSIAN_DIGITS = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹'] as const;

export function toPersianDigits(input: string | number): string {
  return String(input).replace(/\d/g, (digit) => PERSIAN_DIGITS[Number(digit)] ?? digit);
}

export function normalizeDigitsToEnglish(input: string): string {
  return input
    .replace(/[۰-۹]/g, (ch) => String(ch.charCodeAt(0) - 1776))
    .replace(/[٠-٩]/g, (ch) => String(ch.charCodeAt(0) - 1632));
}

export function formatToman(amount: number): string {
  const safe = Math.round(Number.isFinite(amount) ? amount : 0);
  if (safe === 0) {
    return `${new Intl.NumberFormat('fa-IR').format(0)} تومان`;
  }
  const signPrefix = safe < 0 ? '\u200e−' : '';
  const formatted = new Intl.NumberFormat('fa-IR').format(Math.abs(safe));
  return `${signPrefix}${formatted} تومان`;
}

export function formatMillionToman(amount: number): string {
  const safe = Number.isFinite(amount) ? amount : 0;
  const abs = Math.abs(safe);
  const signPrefix = safe < 0 ? '\u200e−' : '';
  if (abs >= 1_000_000_000) {
    const billions = (abs / 1_000_000_000).toFixed(2).replace(/\.?0+$/, '');
    return `${signPrefix}${toPersianDigits(billions)} میلیارد تومان`;
  }
  if (abs >= 1_000_000) {
    const millions = (abs / 1_000_000).toFixed(1).replace(/\.0$/, '');
    return `${signPrefix}${toPersianDigits(millions)} میلیون تومان`;
  }
  return formatToman(safe);
}

export function formatPersianNumber(value: number): string {
  const safe = Number.isFinite(value) ? value : 0;
  return new Intl.NumberFormat('fa-IR').format(safe);
}

export function isValidIranianMobile(phone: string): boolean {
  const normalized = normalizeDigitsToEnglish(phone).trim();
  return /^09\d{9}$/.test(normalized);
}

export function formatMobileForDisplay(phone: string): string {
  const clean = normalizeDigitsToEnglish(phone).trim();
  return toPersianDigits(clean);
}

export interface CountdownParts {
  isExpired: boolean;
  isUrgent: boolean;
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  label: string;
}

export function getCountdownParts(deadlineIso: string, nowMs: number = Date.now()): CountdownParts {
  const targetMs = new Date(deadlineIso).getTime();
  if (!Number.isFinite(targetMs)) {
    return {
      isExpired: true,
      isUrgent: false,
      days: 0,
      hours: 0,
      minutes: 0,
      seconds: 0,
      label: 'نامشخص',
    };
  }

  const diffMs = targetMs - nowMs;
  if (diffMs <= 0) {
    return {
      isExpired: true,
      isUrgent: false,
      days: 0,
      hours: 0,
      minutes: 0,
      seconds: 0,
      label: 'پایان مهلت',
    };
  }

  const totalSeconds = Math.floor(diffMs / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  const pad = (n: number) => toPersianDigits(String(n).padStart(2, '0'));
  const timeStr = `${pad(hours)}:${pad(minutes)}:${pad(seconds)}`;
  const label = days > 0 ? `${toPersianDigits(days)} روز و ${timeStr}` : timeStr;

  return {
    isExpired: false,
    isUrgent: diffMs < 24 * 3600 * 1000,
    days,
    hours,
    minutes,
    seconds,
    label,
  };
}

export type AuctionIconName = 'Landmark' | 'ShieldAlert' | 'ParkingSquare' | 'Scale';

export interface AuctionTypeMeta {
  label: string;
  shortLabel: string;
  iconName: AuctionIconName;
  badgeClass: string;
  softBgClass: string;
  borderClass: string;
  spineClass: string;
  dotClass: string;
}

export const AUCTION_TYPE_META: Record<AuctionType, AuctionTypeMeta> = {
  governmental: {
    label: 'دولتی / سازمانی',
    shortLabel: 'دولتی',
    iconName: 'Landmark',
    badgeClass:
      'rounded-md bg-[var(--auc-gov-bg)] text-[var(--auc-gov-fg)] border-[var(--auc-gov-dot)]/35',
    softBgClass: 'bg-[var(--auc-gov-bg)] text-[var(--auc-gov-fg)]',
    borderClass: 'border-[var(--auc-gov-dot)]/40',
    spineClass: 'border-s-[3px] border-s-[var(--auc-gov-dot)]',
    dotClass: 'bg-[var(--auc-gov-dot)]',
  },
  insurance: {
    label: 'بیمه (تصادفی)',
    shortLabel: 'بیمه',
    iconName: 'ShieldAlert',
    badgeClass:
      'rounded-full bg-[var(--auc-ins-bg)] text-[var(--auc-ins-fg)] border-[var(--auc-ins-dot)]/30 border-s-[3px] border-s-[var(--auc-ins-dot)]',
    softBgClass: 'bg-[var(--auc-ins-bg)] text-[var(--auc-ins-fg)]',
    borderClass: 'border-[var(--auc-ins-dot)]/40',
    spineClass: 'border-s-[3px] border-s-[var(--auc-ins-dot)]',
    dotClass: 'bg-[var(--auc-ins-dot)]',
  },
  impounded: {
    label: 'توقیفی / پارکینگ',
    shortLabel: 'توقیفی',
    iconName: 'ParkingSquare',
    badgeClass:
      'rounded-full border-dashed bg-[var(--auc-imp-bg)] text-[var(--auc-imp-fg)] border-[var(--auc-imp-dot)]/55',
    softBgClass: 'bg-[var(--auc-imp-bg)] text-[var(--auc-imp-fg)]',
    borderClass: 'border-[var(--auc-imp-dot)]/45 border-dashed',
    spineClass: 'border-s-[3px] border-s-[var(--auc-imp-dot)]',
    dotClass: 'bg-[var(--auc-imp-dot)]',
  },
  setad: {
    label: 'ستاد اجرایی',
    shortLabel: 'ستاد اجرایی',
    iconName: 'Scale',
    badgeClass:
      'rounded-full bg-[var(--auc-set-bg)] text-[var(--auc-set-fg)] border-[var(--auc-set-dot)]/40',
    softBgClass: 'bg-[var(--auc-set-bg)] text-[var(--auc-set-fg)]',
    borderClass: 'border-[var(--auc-set-dot)]/40',
    spineClass: 'border-s-[3px] border-s-[var(--auc-set-dot)]',
    dotClass: 'bg-[var(--auc-set-dot)] ring-2 ring-[var(--auc-set-dot)]/25',
  },
};

export function getPartAvailabilityMeta(status: PartAvailability): {
  label: string;
  badgeClass: string;
  iconName: 'CheckCircle2' | 'XCircle' | 'HelpCircle';
} {
  switch (status) {
    case 'present':
      return {
        label: 'موجود در محل',
        badgeClass: 'bg-[var(--ok-bg)] text-[var(--ok-ink)] border-[var(--ok-ink)]/25',
        iconName: 'CheckCircle2',
      };
    case 'missing':
      return {
        label: 'کسری مشهود',
        badgeClass:
          'bg-[var(--auc-ins-bg)] text-[var(--auc-ins-fg)] border-[var(--auc-ins-dot)]/30',
        iconName: 'XCircle',
      };
    case 'unverified':
      return {
        label: 'غیرقابل رویت',
        badgeClass:
          'bg-[var(--surface-z0)] text-[var(--ink-secondary)] border-[var(--border-z2)]',
        iconName: 'HelpCircle',
      };
  }
}
