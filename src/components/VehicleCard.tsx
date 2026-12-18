import React from 'react';
import { ArrowLeft, CheckCircle2, Lock, MapPin, Volume2, VolumeX } from 'lucide-react';
import { useApp } from '../context/AppContext';
import type { VehicleReport } from '../types/auction';
import { AUCTION_TYPE_META, formatToman, toPersianDigits } from '../utils/format';
import { calculateSingleReportPrice } from '../utils/pricing';
import { CountdownBadge } from './CountdownBadge';
import { WatermarkedImage } from './WatermarkedImage';

interface VehicleCardProps {
  vehicle: VehicleReport;
}

export const VehicleCard: React.FC<VehicleCardProps> = ({ vehicle }) => {
  const { state, isVehicleUnlocked, openVehicleDetail } = useApp();
  const unlocked = isVehicleUnlocked(vehicle);
  const typeMeta = AUCTION_TYPE_META[vehicle.auctionType];
  const singlePrice = calculateSingleReportPrice(vehicle.basePrice, state.travelCostC);
  const coverPhoto = vehicle.photos[0]?.url ?? '/cars/exterior-sedan.jpg';

  return (
    <article
      onClick={() => openVehicleDetail(vehicle.id)}
      className="group bg-white rounded-2xl border border-slate-200 hover:border-amber-400 shadow-sm hover:shadow-md transition-all overflow-hidden flex flex-col cursor-pointer"
    >
      {/* Thumbnail (Blurred Teaser if Locked, Canvas-Watermarked if Unlocked) */}
      <div className="relative h-44 sm:h-48 bg-slate-200 overflow-hidden protected-media">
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
            className="w-full h-full object-cover transition-all duration-300 blur-md scale-110 brightness-75"
          />
        )}

        {/* Top badges */}
        <div className="absolute top-3 inset-x-3 flex items-center justify-between gap-2 z-10">
          <span
            className={`text-[11px] font-bold px-2.5 py-1 rounded-full border shadow-sm ${typeMeta.badgeClass}`}
          >
            {typeMeta.shortLabel}
          </span>

          {unlocked ? (
            <span className="inline-flex items-center gap-1 bg-emerald-600 text-white text-[11px] font-bold px-2.5 py-1 rounded-full shadow-sm">
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>گزارش باز شده</span>
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 bg-slate-950/85 text-amber-300 text-[11px] font-bold px-2.5 py-1 rounded-full border border-amber-400/30 shadow-sm">
              <Lock className="w-3 h-3" />
              <span>پیش‌نمایش قفل‌شده</span>
            </span>
          )}
        </div>

        {/* Center teaser lock chip when locked */}
        {!unlocked && (
          <div className="absolute inset-0 flex items-center justify-center z-10 pointer-events-none">
            <div className="bg-slate-950/75 text-white px-3.5 py-2 rounded-xl border border-white/15 backdrop-blur-sm flex items-center gap-2 text-xs font-bold shadow-lg">
              <Lock className="w-4 h-4 text-amber-400" />
              <span>{toPersianDigits(vehicle.photos.length)} عکس زاویه‌ای + چک‌لیست کسری</span>
            </div>
          </div>
        )}

        {/* Bottom countdown */}
        <div className="absolute bottom-2.5 right-2.5 z-10">
          <CountdownBadge deadlineIso={vehicle.deadlineIso} compact />
        </div>
      </div>

      {/* Content */}
      <div className="p-4 flex-1 flex flex-col justify-between gap-3">
        <div className="space-y-2">
          <div className="flex items-start justify-between gap-2">
            <h3 className="text-sm sm:text-base font-extrabold text-slate-900 leading-snug min-w-0">
              {vehicle.model}
            </h3>
            <span className="shrink-0 text-xs font-bold bg-slate-100 text-slate-700 px-2 py-0.5 rounded-md">
              مدل {toPersianDigits(vehicle.year)}
            </span>
          </div>

          {(vehicle.lotCode || vehicle.trimBadgeEn) && (
            <div className="flex items-center gap-1.5 min-w-0">
              {vehicle.lotCode && (
                <span
                  dir="ltr"
                  className="shrink-0 font-mono text-[10px] font-bold bg-slate-900 text-amber-300 px-2 py-0.5 rounded-md tracking-tight"
                >
                  Lot #{vehicle.lotCode}
                </span>
              )}
              {vehicle.trimBadgeEn && (
                <span
                  dir="ltr"
                  title={vehicle.trimBadgeEn}
                  className="min-w-0 truncate text-[11px] font-medium text-slate-500 bg-slate-50 border border-slate-200/80 px-2 py-0.5 rounded-md"
                >
                  {vehicle.trimBadgeEn}
                </span>
              )}
            </div>
          )}

          <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
            {vehicle.teaserSummary}
          </p>

          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-slate-500 pt-1">
            <span className="inline-flex items-center gap-1">
              <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              <span className="truncate max-w-[190px]">{vehicle.parkingName}</span>
            </span>
            <span className="inline-flex items-center gap-1">
              {vehicle.engineSoundStatus === 'recorded' ? (
                <>
                  <Volume2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                  <span className="text-emerald-700 font-medium">صدای موتور دارد</span>
                </>
              ) : (
                <>
                  <VolumeX className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                  <span className="text-amber-700 font-medium">عدم مجوز استارت</span>
                </>
              )}
            </span>
          </div>
        </div>

        {/* Footer price & CTA */}
        <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
          <div>
            <div className="text-[11px] text-slate-500">قیمت پایه مزایده</div>
            <div className="text-sm font-extrabold text-slate-900">
              {formatToman(vehicle.basePrice)}
            </div>
          </div>

          {unlocked ? (
            <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-3 py-2 rounded-xl">
              <span>مشاهده گزارش</span>
              <ArrowLeft className="w-3.5 h-3.5" />
            </span>
          ) : (
            <div className="text-left">
              <div className="text-[10px] text-slate-500">هزینه گزارش تکی</div>
              <div className="inline-flex items-center gap-1 text-xs font-extrabold text-slate-950 bg-amber-400 group-hover:bg-amber-500 px-3 py-1.5 rounded-xl transition-colors">
                <span>{formatToman(singlePrice)}</span>
                <ArrowLeft className="w-3.5 h-3.5" />
              </div>
            </div>
          )}
        </div>
      </div>
    </article>
  );
};
