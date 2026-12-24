import React from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  FileCheck2,
  KeyRound,
  Landmark,
  Lock,
  MapPin,
  ParkingSquare,
  Scale,
  ShieldAlert,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import type { VehicleReport } from '../types/auction';
import {
  AUCTION_TYPE_META,
  type AuctionIconName,
  formatMillionToman,
  formatPersianNumber,
  formatToman,
  toPersianDigits,
} from '../utils/format';
import { calculateSingleReportPrice } from '../utils/pricing';
import { CountdownBadge } from './CountdownBadge';
import { WatermarkedImage } from './WatermarkedImage';

interface VehicleCardProps {
  vehicle: VehicleReport;
}

const AUCTION_ICONS: Record<AuctionIconName, React.FC<{ className?: string }>> = {
  Landmark,
  ShieldAlert,
  ParkingSquare,
  Scale,
};

export const VehicleCard: React.FC<VehicleCardProps> = ({ vehicle }) => {
  const { state, isVehicleUnlocked, openVehicleDetail } = useApp();
  const unlocked = isVehicleUnlocked(vehicle);
  const typeMeta = AUCTION_TYPE_META[vehicle.auctionType];
  const CategoryIcon = AUCTION_ICONS[typeMeta.iconName];
  const singlePrice = calculateSingleReportPrice(vehicle.basePrice, state.travelCostC);
  const coverPhoto = vehicle.photos[0]?.url ?? '/cars/exterior-sedan.jpg';

  const missingCount = vehicle.missingParts.filter((p) => p.status === 'missing').length;

  const statusSignal = (() => {
    if (vehicle.impoundSetadChecklist) {
      return {
        icon: KeyRound,
        label: vehicle.impoundSetadChecklist.hasKey ? 'دارای سوییچ' : 'فاقد سوییچ',
        toneClass: vehicle.impoundSetadChecklist.hasKey
          ? 'text-[var(--ok-ink)]'
          : 'text-[var(--warn-ink)]',
      };
    }
    if (vehicle.insuranceChecklist) {
      const isSalvage = vehicle.insuranceChecklist.plateEligibility.includes('اوراقی');
      return {
        icon: FileCheck2,
        label: isSalvage ? 'اوراقی' : 'قابل شماره‌گذاری',
        toneClass: isSalvage ? 'text-[var(--auc-ins-fg)]' : 'text-[var(--ok-ink)]',
      };
    }
    if (vehicle.governmentalChecklist?.odometerKm != null) {
      return {
        icon: FileCheck2,
        label: `${formatPersianNumber(vehicle.governmentalChecklist.odometerKm)} کیلومتر`,
        toneClass: 'text-ink-secondary',
      };
    }
    return {
      icon: FileCheck2,
      label: 'مستندات بازدید',
      toneClass: 'text-ink-secondary',
    };
  })();
  const StatusSignalIcon = statusSignal.icon;

  const handleKeyDown = (e: React.KeyboardEvent<HTMLElement>) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      openVehicleDetail(vehicle.id);
    }
  };

  return (
    <article
      tabIndex={0}
      onClick={() => openVehicleDetail(vehicle.id)}
      onKeyDown={handleKeyDown}
      className={`group surface-z2 ${typeMeta.spineClass} rounded-2xl hover:border-[var(--cta-ochre)]/65 hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--cta-ochre)] transition-transform duration-[var(--duration-micro)] ease-[var(--ease-snappy)] overflow-hidden flex flex-col cursor-pointer`}
    >
      {/* Thumbnail (Blurred Teaser if Locked, Canvas-Watermarked if Unlocked) */}
      <div className="relative h-44 sm:h-48 bg-z0 overflow-hidden protected-media">
        {unlocked ? (
          <WatermarkedImage
            src={coverPhoto}
            alt={vehicle.model}
            compact
            className="w-full h-full group-hover:scale-105 transition-transform duration-300 pointer-events-none"
          />
        ) : (
          <img
            src={coverPhoto}
            alt={vehicle.model}
            draggable={false}
            className="w-full h-full object-cover transition-transform duration-300 blur-md scale-110 brightness-75"
          />
        )}

        {/* Subtle bottom scrim for photo legibility */}
        <div
          aria-hidden="true"
          className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-black/55 via-black/20 to-transparent pointer-events-none"
        />

        {/* Top row: CVD Dual-Coded Auction Category Chip + Unlocked Indicator */}
        <div className="absolute top-3 inset-x-3 flex items-center justify-between gap-2 z-10 pointer-events-none">
          <span
            className={`inline-flex items-center gap-1.5 text-[11px] font-bold px-2.5 py-1 border shadow-xs ${typeMeta.badgeClass}`}
          >
            {vehicle.auctionType === 'setad' && (
              <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${typeMeta.dotClass}`} />
            )}
            <CategoryIcon className="w-3.5 h-3.5 shrink-0" />
            <span>{typeMeta.shortLabel}</span>
          </span>

          {unlocked && (
            <span className="inline-flex items-center gap-1 bg-[var(--ok-bg)] text-[var(--ok-ink)] border border-[var(--ok-ink)]/25 text-[11px] font-bold px-2.5 py-1 rounded-full shadow-xs">
              <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
              <span>گزارش باز شده</span>
            </span>
          )}
        </div>

        {/* Bottom metadata rail: Opaque CountdownBadge + Frosted-Dark Inspection-Lens Teaser */}
        <div className="absolute bottom-2.5 inset-x-2.5 flex items-center justify-between gap-2 z-10 pointer-events-none">
          <CountdownBadge deadlineIso={vehicle.deadlineIso} compact />

          {!unlocked && (
            <span className="inline-flex items-center gap-1.5 bg-[oklch(0.14_0.015_218/0.86)] border border-white/16 text-[#fdfbf7] text-[11px] font-semibold px-2.5 py-0.5 rounded-full whitespace-nowrap">
              <Lock className="w-3 h-3 text-[var(--cta-ochre)] shrink-0" />
              <span className="num-stable">
                {toPersianDigits(vehicle.photos.length)} عکس زاویه‌ای
              </span>
            </span>
          )}
        </div>
      </div>

      {/* Content */}
      <div className="p-4 flex-1 flex flex-col justify-between gap-3">
        <div className="space-y-2">
          <div className="flex items-start justify-between gap-2">
            <h3 className="text-sm sm:text-base font-bold text-ink leading-snug min-w-0">
              {vehicle.model}
            </h3>
            <span className="shrink-0 text-[11px] font-semibold bg-z0 text-ink-secondary border border-[var(--border-z0)] px-2 py-0.5 rounded-md num-stable">
              مدل {toPersianDigits(vehicle.year)}
            </span>
          </div>

          {(vehicle.lotCode || vehicle.trimBadgeEn) && (
            <div className="flex items-center gap-1.5 min-w-0">
              {vehicle.lotCode && (
                <bdi
                  dir="ltr"
                  className="shrink-0 font-mono text-[10px] font-bold bg-[var(--surface-chrome)] text-[var(--vip-gold)] px-2 py-0.5 rounded-md tracking-tight num-stable"
                >
                  Lot #{vehicle.lotCode}
                </bdi>
              )}
              {vehicle.trimBadgeEn && (
                <bdi
                  dir="ltr"
                  title={vehicle.trimBadgeEn}
                  className="min-w-0 truncate text-[11px] font-medium text-ink-secondary bg-z0 border border-[var(--border-z0)] px-2 py-0.5 rounded-md"
                >
                  {vehicle.trimBadgeEn}
                </bdi>
              )}
            </div>
          )}

          {/* Copart-inspired 4-signal quick-scan row */}
          <div className="grid grid-cols-2 gap-x-2.5 gap-y-1.5 pt-1 text-[11px] bg-z0/60 border border-[var(--border-z0)] rounded-xl p-2">
            <span className="inline-flex items-center gap-1 min-w-0">
              {vehicle.engineSoundStatus === 'recorded' ? (
                <>
                  <Volume2 className="w-3.5 h-3.5 text-[var(--ok-ink)] shrink-0" />
                  <span className="text-[var(--ok-ink)] font-semibold truncate">
                    صدای موتور دارد
                  </span>
                </>
              ) : (
                <>
                  <VolumeX className="w-3.5 h-3.5 text-[var(--warn-ink)] shrink-0" />
                  <span className="text-[var(--warn-ink)] font-semibold truncate">
                    عدم مجوز استارت
                  </span>
                </>
              )}
            </span>

            <span className="inline-flex items-center gap-1 min-w-0">
              {missingCount > 0 ? (
                <>
                  <AlertTriangle className="w-3.5 h-3.5 text-[var(--auc-ins-fg)] shrink-0" />
                  <span className="text-[var(--auc-ins-fg)] font-semibold truncate num-stable">
                    {toPersianDigits(missingCount)} کسری ثبت‌شده
                  </span>
                </>
              ) : (
                <>
                  <CheckCircle2 className="w-3.5 h-3.5 text-[var(--ok-ink)] shrink-0" />
                  <span className="text-[var(--ok-ink)] font-semibold truncate">
                    بدون کسری مشهود
                  </span>
                </>
              )}
            </span>

            <span className="inline-flex items-center gap-1 min-w-0 text-ink-secondary">
              <MapPin className="w-3.5 h-3.5 text-ink-muted shrink-0" />
              <span className="truncate">{vehicle.parkingName}</span>
            </span>

            <span className={`inline-flex items-center gap-1 min-w-0 font-semibold ${statusSignal.toneClass}`}>
              <StatusSignalIcon className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate num-stable">{statusSignal.label}</span>
            </span>
          </div>

          <p className="text-xs text-ink-secondary line-clamp-2 leading-[1.65]">
            {vehicle.teaserSummary}
          </p>
        </div>

        {/* Footer price & CTA */}
        <div className="pt-3 border-t border-[var(--border-z2)] flex items-center justify-between gap-2">
          <div className="min-w-0">
            <div className="text-[11px] text-ink-muted">قیمت پایه مزایده</div>
            <div className="text-sm font-bold text-ink num-stable whitespace-nowrap">
              {formatMillionToman(vehicle.basePrice)}
            </div>
          </div>

          {unlocked ? (
            <span className="inline-flex items-center gap-1 text-xs font-bold text-[var(--ok-ink)] bg-[var(--ok-bg)] border border-[var(--ok-ink)]/25 px-3 py-2 rounded-xl whitespace-nowrap shrink-0">
              <span>مشاهده گزارش</span>
              <ArrowLeft className="w-3.5 h-3.5 shrink-0" />
            </span>
          ) : (
            <div className="text-left shrink-0">
              <div className="text-[10px] text-ink-muted">هزینه گزارش تکی</div>
              <div className="inline-flex items-center gap-1 text-xs font-bold bg-cta text-cta-ink group-hover:brightness-105 px-3 py-1.5 rounded-xl transition-[filter,transform] duration-[var(--duration-press)] active:scale-[0.97] num-stable whitespace-nowrap">
                <span>{formatToman(singlePrice)}</span>
                <ArrowLeft className="w-3.5 h-3.5 shrink-0" />
              </div>
            </div>
          )}
        </div>
      </div>
    </article>
  );
};
