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

export const AUCTION_TYPE_META: Record<
  AuctionType,
  {
    label: string;
    shortLabel: string;
    badgeClass: string;
    softBgClass: string;
    borderClass: string;
    dotClass: string;
  }
> = {
  governmental: {
    label: 'دولتی / سازمانی',
    shortLabel: 'دولتی',
    badgeClass: 'bg-indigo-100 text-indigo-800 border-indigo-200',
    softBgClass: 'bg-indigo-50 text-indigo-900',
    borderClass: 'border-indigo-300',
    dotClass: 'bg-indigo-600',
  },
  insurance: {
    label: 'بیمه (تصادفی)',
    shortLabel: 'بیمه',
    badgeClass: 'bg-rose-100 text-rose-800 border-rose-200',
    softBgClass: 'bg-rose-50 text-rose-900',
    borderClass: 'border-rose-300',
    dotClass: 'bg-rose-600',
  },
  impounded: {
    label: 'توقیفی / پارکینگ',
    shortLabel: 'توقیفی',
    badgeClass: 'bg-amber-100 text-amber-900 border-amber-300',
    softBgClass: 'bg-amber-50 text-amber-950',
    borderClass: 'border-amber-300',
    dotClass: 'bg-amber-600',
  },
  setad: {
    label: 'ستاد اجرایی',
    shortLabel: 'ستاد اجرایی',
    badgeClass: 'bg-emerald-100 text-emerald-800 border-emerald-200',
    softBgClass: 'bg-emerald-50 text-emerald-950',
    borderClass: 'border-emerald-300',
    dotClass: 'bg-emerald-600',
  },
};

export function getPartAvailabilityMeta(status: PartAvailability): {
  label: string;
  badgeClass: string;
} {
  switch (status) {
    case 'present':
      return {
        label: 'موجود در محل',
        badgeClass: 'bg-emerald-100 text-emerald-800 border-emerald-200',
      };
    case 'missing':
      return {
        label: 'کسری مشهود',
        badgeClass: 'bg-rose-100 text-rose-800 border-rose-200',
      };
    case 'unverified':
      return {
        label: 'غیرقابل رویت',
        badgeClass: 'bg-slate-200 text-slate-700 border-slate-300',
      };
  }
}
