import React, { useMemo, useState } from 'react';
import {
  Crown,
  Database,
  Landmark,
  Lock,
  LockOpen,
  ParkingSquare,
  Scale,
  Search,
  ShieldAlert,
  TrendingUp,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import type { AuctionType, WinningBidRecord } from '../types/auction';
import {
  AUCTION_TYPE_META,
  type AuctionIconName,
  formatMillionToman,
  formatToman,
  normalizeDigitsToEnglish,
  toPersianDigits,
} from '../utils/format';
import {
  calculateVipSubscriptionPrice,
  DEFAULT_PILOT_MONTHLY_VEHICLES_M,
} from '../utils/pricing';
import { isVipSessionActive } from '../utils/stateStore';

const LEGAL_DISCLAIMER_TEXT =
  'تایید می‌کنم این اطلاعات صرفاً جهت مشاهده وضعیت ظاهری است و پلتفرم هیچ مسئولیتی در قبال سلامت فنی، رنگ‌شدگی یا اصالت خودرو ندارد.';

const AUCTION_ICONS: Record<AuctionIconName, React.FC<{ className?: string }>> = {
  Landmark,
  ShieldAlert,
  ParkingSquare,
  Scale,
};

interface BulletBarProps {
  basePrice: number;
  winningPrice: number;
  maxWinningPrice: number;
  locked: boolean;
}

const DispersionBulletBar: React.FC<BulletBarProps> = ({
  basePrice,
  winningPrice,
  maxWinningPrice,
  locked,
}) => {
  const W = 136;
  const H = 18;
  const padX = 6;
  const trackW = W - padX * 2;
  const scaleMax = Math.max(maxWinningPrice, basePrice, 1);
  const xBase = padX + (Math.max(0, basePrice) / scaleMax) * trackW;
  const xWin = padX + (Math.max(basePrice, winningPrice) / scaleMax) * trackW;

  return (
    <svg
      width={W}
      height={H}
      viewBox={`0 0 ${W} ${H}`}
      direction="ltr"
      className="block shrink-0"
      aria-hidden="true"
    >
      <rect
        x={padX}
        y="7"
        width={trackW}
        height="4"
        rx="2"
        fill="var(--surface-z0)"
        stroke="var(--border-z0)"
        strokeWidth="0.75"
      />
      {!locked ? (
        <>
          <rect
            x={xBase}
            y="6"
            width={Math.max(4, xWin - xBase)}
            height="6"
            rx="3"
            fill="var(--cta-ochre)"
          />
          <circle
            cx={xBase}
            cy="9"
            r="3.5"
            fill="var(--surface-z2)"
            stroke="var(--ink-primary)"
            strokeWidth="1.5"
          />
          <circle cx={xWin} cy="9" r="3.5" fill="var(--ok-ink)" />
        </>
      ) : (
        <>
          <line
            x1={xBase + 4}
            y1="9"
            x2={padX + trackW}
            y2="9"
            stroke="var(--ink-muted)"
            strokeOpacity={0.45}
            strokeWidth="1.5"
            strokeDasharray="3 3"
          />
          <circle
            cx={xBase}
            cy="9"
            r="3.5"
            fill="var(--surface-z2)"
            stroke="var(--ink-primary)"
            strokeWidth="1.5"
          />
        </>
      )}
    </svg>
  );
};

interface GrowthSparkbarProps {
  growthPercent: number;
  avgGrowth: number;
  maxGrowthScale: number;
}

const CohortGrowthSparkbar: React.FC<GrowthSparkbarProps> = ({
  growthPercent,
  avgGrowth,
  maxGrowthScale,
}) => {
  const W = 56;
  const H = 14;
  const scaleMax = Math.max(50, maxGrowthScale);
  const barW = Math.max(3, (Math.max(0, growthPercent) / scaleMax) * W);
  const meanX = Math.min(W - 1, Math.max(1, (Math.max(0, avgGrowth) / scaleMax) * W));

  return (
    <svg
      width={W}
      height={H}
      viewBox={`0 0 ${W} ${H}`}
      direction="ltr"
      className="block shrink-0"
      aria-hidden="true"
    >
      <rect x="0" y="4" width={W} height="6" rx="3" fill="var(--surface-z0)" />
      <rect x="0" y="4" width={barW} height="6" rx="3" fill="var(--cta-ochre)" />
      <line
        x1={meanX}
        y1="1"
        x2={meanX}
        y2="13"
        stroke="var(--ink-primary)"
        strokeWidth="1.5"
      />
    </svg>
  );
};

export const WinningBidsView: React.FC = () => {
  const { state, startCheckout } = useApp();
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState<AuctionType | 'all'>('all');
  const [disclaimerChecked, setDisclaimerChecked] = useState(false);

  const isVip = isVipSessionActive(state.user);
  const vipPrice = calculateVipSubscriptionPrice(
    state.travelCostC,
    DEFAULT_PILOT_MONTHLY_VEHICLES_M
  );

  const filteredRecords = useMemo(() => {
    const q = normalizeDigitsToEnglish(search.trim().toLowerCase());
    return state.winningBids.filter((rec) => {
      if (typeFilter !== 'all' && rec.auctionType !== typeFilter) return false;
      if (q) {
        const hay = normalizeDigitsToEnglish(
          `${rec.vehicleModel} ${rec.year} ${rec.city} ${rec.auctionDateLabel} ${rec.visualConditionSummary}`.toLowerCase()
        );
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [state.winningBids, typeFilter, search]);

  const { avgGrowth, minGrowth, maxGrowth, maxWinningPrice } = useMemo(() => {
    if (filteredRecords.length === 0) {
      return { avgGrowth: 0, minGrowth: 0, maxGrowth: 0, maxWinningPrice: 1 };
    }
    let sum = 0;
    let minG = Infinity;
    let maxG = -Infinity;
    let maxWin = 1;
    for (const r of filteredRecords) {
      sum += r.growthPercent;
      if (r.growthPercent < minG) minG = r.growthPercent;
      if (r.growthPercent > maxG) maxG = r.growthPercent;
      if (r.winningPrice > maxWin) maxWin = r.winningPrice;
      if (r.basePrice > maxWin) maxWin = r.basePrice;
    }
    return {
      avgGrowth: Number((sum / filteredRecords.length).toFixed(1)),
      minGrowth: minG,
      maxGrowth: maxG,
      maxWinningPrice: maxWin,
    };
  }, [filteredRecords]);

  const handleUnlockVip = () => {
    if (!disclaimerChecked) return;
    startCheckout({
      kind: 'vip',
      title: 'اشتراک ماهانه VIP (بانک قیمت‌های برنده شده + کل گزارش‌ها)',
      subtitle: 'دسترسی کامل به آرشیو انحصاری قیمت‌های برنده شده قبلی و تمامی گزارش‌های خودرو',
      amount: vipPrice,
    });
  };

  const scrollToPaywall = () => {
    const el = document.getElementById('vip-paywall');
    el?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  const primaryRows = isVip ? filteredRecords : filteredRecords.slice(0, 3);
  const veiledRows = isVip ? [] : filteredRecords.slice(3);

  const renderMobileCard = (rec: WinningBidRecord, idx: number) => {
    const lockedRow = !isVip && idx > 0;
    const meta = AUCTION_TYPE_META[rec.auctionType];
    const TypeIcon = AUCTION_ICONS[meta.iconName];

    return (
      <div
        key={rec.id}
        className={`surface-z2 rounded-2xl p-4 space-y-3 relative overflow-hidden ${meta.spineClass}`}
      >
        <div className="flex items-center justify-between gap-2">
          <span
            className={`inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-0.5 border ${meta.badgeClass}`}
          >
            <TypeIcon className="w-3 h-3 shrink-0" />
            <span>{meta.shortLabel}</span>
          </span>
          <span className="text-[11px] text-[var(--ink-muted)] num-stable">
            {rec.auctionDateLabel} • {rec.city}
          </span>
        </div>

        <div className="flex items-center justify-between gap-2">
          <h3 className="text-sm font-extrabold text-[var(--ink-primary)]">
            {rec.vehicleModel}{' '}
            <span className="text-xs font-semibold text-[var(--ink-muted)] num-stable">
              ({toPersianDigits(rec.year)})
            </span>
          </h3>
          {lockedRow && (
            <span className="inline-flex items-center gap-1 text-[11px] font-bold bg-[var(--vip-bg)] text-[var(--vip-gold)] border border-[var(--vip-gold)]/35 px-2 py-0.5 rounded-full shrink-0">
              <Lock className="w-3 h-3" />
              <span>VIP</span>
            </span>
          )}
        </div>

        {/* Clean 2-Row Comparison Layout (قیمت پایه 100% unblurred!) */}
        <div className="space-y-2.5 pt-1">
          <div className="grid grid-cols-2 gap-2">
            <div className="surface-z0 rounded-xl p-2.5">
              <div className="text-[10px] text-[var(--ink-muted)]">قیمت پایه</div>
              <div className="text-xs font-bold text-[var(--ink-primary)] mt-0.5 num-stable">
                {formatMillionToman(rec.basePrice)}
              </div>
            </div>

            <div className="surface-z0 rounded-xl p-2.5">
              <div className="text-[10px] text-[var(--ink-muted)]">قیمت برنده</div>
              {lockedRow ? (
                <div className="mt-1">
                  <span className="inline-flex items-center gap-1 text-[11px] font-bold bg-[var(--vip-bg)] text-[var(--vip-gold)] border border-[var(--vip-gold)]/35 px-2 py-0.5 rounded-lg">
                    <Lock className="w-3 h-3 shrink-0" />
                    <span>ویژه VIP</span>
                  </span>
                </div>
              ) : (
                <div className="text-xs font-extrabold text-[var(--ok-ink)] mt-0.5 num-stable">
                  {formatMillionToman(rec.winningPrice)}
                </div>
              )}
            </div>
          </div>

          <div className="flex items-center justify-between gap-2 surface-z0 rounded-xl px-2.5 py-2">
            <div className="flex items-center gap-2 min-w-0">
              <DispersionBulletBar
                basePrice={rec.basePrice}
                winningPrice={rec.winningPrice}
                maxWinningPrice={maxWinningPrice}
                locked={lockedRow}
              />
            </div>
            {lockedRow ? (
              <span className="inline-flex items-center gap-1 text-[11px] font-bold bg-[var(--vip-bg)] text-[var(--vip-gold)] border border-[var(--vip-gold)]/35 px-2 py-0.5 rounded-lg shrink-0">
                <Lock className="w-3 h-3 shrink-0" />
                <span>ویژه VIP</span>
              </span>
            ) : (
              <div className="flex items-center gap-1.5 shrink-0">
                <CohortGrowthSparkbar
                  growthPercent={rec.growthPercent}
                  avgGrowth={avgGrowth}
                  maxGrowthScale={maxGrowth}
                />
                <span className="text-xs font-extrabold text-[var(--cta-text-link)] num-stable">
                  +{toPersianDigits(rec.growthPercent)}٪
                </span>
              </div>
            )}
          </div>
        </div>

        <p
          className={`text-xs text-[var(--ink-secondary)] leading-relaxed ${
            lockedRow ? 'blur-[2px] select-none' : ''
          }`}
        >
          {rec.visualConditionSummary}
        </p>
      </div>
    );
  };

  const renderDesktopRow = (rec: WinningBidRecord, idx: number) => {
    const lockedRow = !isVip && idx > 0;
    const meta = AUCTION_TYPE_META[rec.auctionType];
    const TypeIcon = AUCTION_ICONS[meta.iconName];

    return (
      <tr key={rec.id} className="hover:bg-[var(--surface-z0)]/60 transition-colors">
        <td className="py-3.5 px-4 font-bold text-[var(--ink-primary)]">
          {rec.vehicleModel}{' '}
          <span className="text-xs text-[var(--ink-muted)] num-stable">
            ({toPersianDigits(rec.year)})
          </span>
        </td>
        <td className="py-3.5 px-4">
          <span
            className={`inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-0.5 border ${meta.badgeClass}`}
          >
            <TypeIcon className="w-3 h-3 shrink-0" />
            <span>{meta.shortLabel}</span>
          </span>
        </td>
        <td className="py-3.5 px-4 text-xs text-[var(--ink-secondary)] num-stable">
          {rec.auctionDateLabel} • {rec.city}
        </td>
        <td className="py-3.5 px-4 text-xs font-semibold text-[var(--ink-primary)] num-stable whitespace-nowrap">
          {formatToman(rec.basePrice)}
        </td>
        <td className="py-3.5 px-4 text-xs">
          <div className="space-y-1.5">
            {lockedRow ? (
              <span className="inline-flex items-center gap-1 text-[11px] font-bold bg-[var(--vip-bg)] text-[var(--vip-gold)] border border-[var(--vip-gold)]/35 px-2.5 py-1 rounded-lg">
                <Lock className="w-3.5 h-3.5" />
                <span>ویژه VIP</span>
              </span>
            ) : (
              <div className="font-extrabold text-[var(--ok-ink)] num-stable whitespace-nowrap">
                {formatToman(rec.winningPrice)}
              </div>
            )}
            <DispersionBulletBar
              basePrice={rec.basePrice}
              winningPrice={rec.winningPrice}
              maxWinningPrice={maxWinningPrice}
              locked={lockedRow}
            />
          </div>
        </td>
        <td className="py-3.5 px-4">
          {lockedRow ? (
            <span className="inline-flex items-center gap-1 text-[11px] font-bold bg-[var(--vip-bg)] text-[var(--vip-gold)] border border-[var(--vip-gold)]/35 px-2.5 py-1 rounded-lg">
              <Lock className="w-3.5 h-3.5" />
              <span>ویژه VIP</span>
            </span>
          ) : (
            <div className="flex items-center gap-2">
              <CohortGrowthSparkbar
                growthPercent={rec.growthPercent}
                avgGrowth={avgGrowth}
                maxGrowthScale={maxGrowth}
              />
              <span className="text-xs font-extrabold px-2 py-0.5 rounded-lg bg-[var(--cta-ochre)]/18 text-[var(--cta-text-link)] num-stable">
                +{toPersianDigits(rec.growthPercent)}٪
              </span>
            </div>
          )}
        </td>
        <td className="py-3.5 px-4 text-xs text-[var(--ink-secondary)] max-w-xs">
          <span className={lockedRow ? 'blur-[2px] select-none' : ''}>
            {rec.visualConditionSummary}
          </span>
        </td>
      </tr>
    );
  };

  return (
    <div className="space-y-5">
      {/* Header Banner + Hero KPI Card */}
      <section className="surface-dark hero-specular rounded-3xl bg-[var(--surface-z2)] text-[var(--ink-primary)] p-5 sm:p-6 border border-[var(--border-z2)] shadow-[var(--shadow-z2)] flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex items-center gap-1.5 bg-[var(--cta-ochre)]/16 text-[var(--vip-gold)] border border-[var(--cta-ochre)]/35 text-xs font-bold px-3 py-1 rounded-full">
              <Database className="w-3.5 h-3.5" />
              <span>لایه ۳ قیف درآمدی • انحصار دیتای مزایده</span>
            </div>
            <bdi
              dir="ltr"
              className="inline-flex items-center font-mono text-[11px] font-bold bg-white/10 text-[var(--ink-primary)] border border-white/15 px-2.5 py-1 rounded-full tracking-tight"
            >
              VIP Archive
            </bdi>
          </div>
          <h1 className="text-lg sm:text-2xl font-extrabold text-[var(--ink-primary)]">
            بانک اطلاعات «قیمت‌های برنده شده قبلی»
          </h1>
          <p className="text-xs sm:text-sm text-[var(--ink-secondary)] max-w-2xl leading-[1.75]">
            دیتایی که در دیوار و باما پیدا نمی‌شود: خودروهای مزایده قبلی دقیقاً با چه قیمتی و چند درصد
            بالاتر از قیمت پایه برنده شده‌اند تا سقف پیشنهاد هوشمندانه ثبت کنید.
          </p>
        </div>

        <div className="surface-dark hero-specular bg-[var(--surface-z3)] border border-[var(--border-z3)] rounded-2xl p-4 shrink-0 text-center min-w-[200px]">
          <div className="text-[11px] text-[var(--ink-muted)]">میانگین رشد نسبت به قیمت پایه</div>
          <div className="text-2xl font-extrabold text-[var(--vip-gold)] mt-1 flex items-center justify-center gap-1 num-stable">
            <TrendingUp className="w-5 h-5" />
            <span>+{toPersianDigits(avgGrowth)}٪</span>
          </div>
          <div className="text-[11px] font-bold text-[var(--ink-secondary)] mt-1 num-stable">
            بازه رشد: +{toPersianDigits(minGrowth)}٪ تا +{toPersianDigits(maxGrowth)}٪
          </div>
          <div className="text-[11px] text-[var(--ink-muted)] mt-0.5 num-stable">
            بر اساس {toPersianDigits(filteredRecords.length)} مزایده ثبت‌شده
          </div>
        </div>
      </section>

      {/* Filters */}
      <section className="surface-z2 rounded-2xl p-4 space-y-3">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-[var(--ink-muted)] absolute right-3 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="جستجوی مدل خودرو یا شهر..."
              className="w-full pr-10 pl-3 py-2.5 rounded-xl surface-z0 text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] text-base sm:text-sm focus:outline-none focus:ring-2 focus:ring-[var(--cta-ochre)]"
            />
          </div>

          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => setTypeFilter('all')}
              className={`px-3 py-2 min-h-[40px] rounded-xl text-xs font-bold border cursor-pointer transition-colors duration-[var(--duration-micro)] ${
                typeFilter === 'all'
                  ? 'bg-[var(--brand-primary)] text-[var(--on-brand)] border-[var(--brand-primary)]'
                  : 'bg-[var(--surface-z0)] text-[var(--ink-secondary)] border-[var(--border-z0)] hover:text-[var(--ink-primary)]'
              }`}
            >
              همه
            </button>
            {(Object.keys(AUCTION_TYPE_META) as AuctionType[]).map((t) => {
              const meta = AUCTION_TYPE_META[t];
              const TypeIcon = AUCTION_ICONS[meta.iconName];
              return (
                <button
                  key={t}
                  type="button"
                  onClick={() => setTypeFilter(t)}
                  className={`inline-flex items-center gap-1 px-3 py-2 min-h-[40px] text-xs font-bold border cursor-pointer transition-colors duration-[var(--duration-micro)] ${
                    typeFilter === t
                      ? meta.badgeClass
                      : 'rounded-xl bg-[var(--surface-z2)] text-[var(--ink-secondary)] border-[var(--border-z2)] hover:text-[var(--ink-primary)]'
                  }`}
                >
                  <TypeIcon className="w-3.5 h-3.5 shrink-0" />
                  <span>{meta.shortLabel}</span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* VIP Paywall Card if not VIP */}
      {!isVip && (
        <section
          id="vip-paywall"
          className="surface-z2 rounded-3xl border-2 border-[var(--vip-gold)]/45 p-5 space-y-4"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-start gap-3">
              <div className="w-11 h-11 rounded-2xl bg-[var(--vip-bg)] text-[var(--vip-gold)] border border-[var(--vip-gold)]/35 flex items-center justify-center shrink-0">
                <Crown className="w-6 h-6" />
              </div>
              <div>
                <h2 className="text-base font-extrabold text-[var(--ink-primary)]">
                  دسترسی کامل این بخش ویژه مشترکین VIP است
                </h2>
                <p className="text-xs text-[var(--ink-secondary)] mt-0.5 leading-[1.7] num-stable">
                  ردیف اول به عنوان نمونه باز است؛ برای مشاهده قیمت‌های برنده شده واقعی سایر رکوردها
                  اشتراک ماهانه VIP ({formatToman(vipPrice)}) را فعال کنید.
                </p>
              </div>
            </div>
          </div>

          <label
            className={`flex items-start gap-2.5 p-3.5 rounded-2xl border cursor-pointer transition-colors duration-[var(--duration-micro)] ${
              disclaimerChecked
                ? 'bg-[var(--ok-bg)] border-[var(--ok-ink)]/35 text-[var(--ok-ink)]'
                : 'bg-[var(--surface-z0)] border-[var(--border-z2)] text-[var(--ink-primary)]'
            }`}
          >
            <input
              type="checkbox"
              checked={disclaimerChecked}
              onChange={(e) => setDisclaimerChecked(e.target.checked)}
              className="mt-1 w-4 h-4 accent-[var(--brand-primary)] shrink-0"
            />
            <span className="text-xs font-medium leading-[1.75]">{LEGAL_DISCLAIMER_TEXT}</span>
          </label>

          <button
            type="button"
            disabled={!disclaimerChecked}
            onClick={handleUnlockVip}
            className="w-full sm:w-auto px-6 py-3 min-h-[44px] rounded-xl bg-[var(--cta-ochre)] hover:brightness-105 text-[var(--cta-ink)] disabled:bg-[var(--surface-z0)] disabled:text-[var(--ink-secondary)] disabled:border disabled:border-[var(--border-z2)] font-extrabold text-xs sm:text-sm inline-flex items-center justify-center gap-2 transition-transform duration-[var(--duration-press)] active:scale-[0.97] cursor-pointer disabled:cursor-not-allowed num-stable"
          >
            {disclaimerChecked ? (
              <>
                <LockOpen className="w-4 h-4" />
                <span>فعال‌سازی اشتراک VIP با {formatToman(vipPrice)}</span>
              </>
            ) : (
              <>
                <ShieldAlert className="w-4 h-4" />
                <span>ابتدا تیک سلب مسئولیت را بزنید</span>
              </>
            )}
          </button>
        </section>
      )}

      {/* Records List */}
      <section className="space-y-3">
        {filteredRecords.length === 0 ? (
          <div className="surface-z2 rounded-3xl p-8 text-center text-sm text-[var(--ink-muted)]">
            رکوردی مطابق با جستجو یا فیلتر انتخابی یافت نشد.
          </div>
        ) : (
          <>
            {/* Mobile Cards */}
            <div className="grid grid-cols-1 gap-3 md:hidden">
              {primaryRows.map((rec, idx) => renderMobileCard(rec, idx))}

              {veiledRows.length > 0 && (
                <div className="relative">
                  <div
                    className="grid grid-cols-1 gap-3 pointer-events-none select-none"
                    style={{
                      maskImage: 'linear-gradient(to bottom, black 25%, transparent 100%)',
                      WebkitMaskImage: 'linear-gradient(to bottom, black 25%, transparent 100%)',
                    }}
                  >
                    {veiledRows.map((rec, i) => renderMobileCard(rec, i + 3))}
                  </div>

                  <div className="surface-z3 rounded-2xl p-4 mt-2 flex flex-col items-center text-center gap-2.5">
                    <div className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[var(--ink-primary)]">
                      <Crown className="w-4 h-4 text-[var(--cta-text-link)]" />
                      <span>
                        {toPersianDigits(veiledRows.length)} رکورد مزایده دیگر در آرشیو VIP
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={disclaimerChecked ? handleUnlockVip : scrollToPaywall}
                      className="w-full py-2.5 px-4 min-h-[44px] rounded-xl bg-[var(--vip-bg)] text-[var(--vip-gold)] border border-[var(--vip-gold)]/40 font-extrabold text-xs inline-flex items-center justify-center gap-1.5 cursor-pointer transition-transform duration-[var(--duration-press)] active:scale-[0.97]"
                    >
                      <LockOpen className="w-3.5 h-3.5" />
                      <span>مشاهده کامل آرشیو با عضویت VIP</span>
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Desktop Table */}
            <div className="hidden md:block space-y-3">
              <div className="surface-z2 rounded-3xl overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[820px] table-fixed text-right text-sm">
                    <colgroup>
                      <col className="w-[17%]" />
                      <col className="w-[11%]" />
                      <col className="w-[13%]" />
                      <col className="w-[13%]" />
                      <col className="w-[18%]" />
                      <col className="w-[14%]" />
                      <col className="w-[14%]" />
                    </colgroup>
                    <thead className="bg-[var(--surface-chrome)] text-[var(--on-brand)] text-xs">
                      <tr>
                        <th className="py-3.5 px-4 font-bold">مدل خودرو</th>
                        <th className="py-3.5 px-4 font-bold">نوع مزایده</th>
                        <th className="py-3.5 px-4 font-bold">تاریخ / شهر</th>
                        <th className="py-3.5 px-4 font-bold">قیمت پایه</th>
                        <th className="py-3.5 px-4 font-bold">قیمت نهایی برنده (بازه پراکندگی)</th>
                        <th className="py-3.5 px-4 font-bold">رشد قیمت vs میانگین</th>
                        <th className="py-3.5 px-4 font-bold">وضعیت ظاهری ثبت‌شده</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[var(--border-z2)]">
                      {primaryRows.map((rec, idx) => renderDesktopRow(rec, idx))}
                    </tbody>
                  </table>
                </div>
              </div>

              {veiledRows.length > 0 && (
                <div className="relative">
                  <div
                    className="surface-z2 rounded-3xl overflow-hidden pointer-events-none select-none"
                    style={{
                      maskImage: 'linear-gradient(to bottom, black 25%, transparent 100%)',
                      WebkitMaskImage: 'linear-gradient(to bottom, black 25%, transparent 100%)',
                    }}
                  >
                    <div className="overflow-x-auto">
                      <table className="w-full min-w-[820px] table-fixed text-right text-sm">
                        <colgroup>
                          <col className="w-[17%]" />
                          <col className="w-[11%]" />
                          <col className="w-[13%]" />
                          <col className="w-[13%]" />
                          <col className="w-[18%]" />
                          <col className="w-[14%]" />
                          <col className="w-[14%]" />
                        </colgroup>
                        <tbody className="divide-y divide-[var(--border-z2)]">
                          {veiledRows.map((rec, i) => renderDesktopRow(rec, i + 3))}
                        </tbody>
                      </table>
                    </div>
                  </div>

                  <div className="relative -mt-10 mx-auto max-w-md surface-z3 rounded-2xl p-4 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5">
                      <div className="w-9 h-9 rounded-xl bg-[var(--vip-bg)] text-[var(--vip-gold)] flex items-center justify-center shrink-0">
                        <Crown className="w-4 h-4" />
                      </div>
                      <div>
                        <div className="text-xs font-extrabold text-[var(--ink-primary)] num-stable">
                          +{toPersianDigits(veiledRows.length)} رکورد برنده شده دیگر
                        </div>
                        <div className="text-[11px] text-[var(--ink-muted)]">
                          با بازگشایی VIP به کل آرشیو دسترسی دارید
                        </div>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={disclaimerChecked ? handleUnlockVip : scrollToPaywall}
                      className="px-4 py-2.5 min-h-[40px] rounded-xl bg-[var(--vip-bg)] text-[var(--vip-gold)] border border-[var(--vip-gold)]/40 font-extrabold text-xs inline-flex items-center gap-1.5 cursor-pointer shrink-0 transition-transform duration-[var(--duration-press)] active:scale-[0.97]"
                    >
                      <LockOpen className="w-3.5 h-3.5" />
                      <span>بازگشایی آرشیو VIP</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          </>
        )}
      </section>
    </div>
  );
};
