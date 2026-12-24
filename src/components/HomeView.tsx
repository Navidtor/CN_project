import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Crown,
  Filter,
  Landmark,
  Layers,
  LockOpen,
  PackageCheck,
  ParkingSquare,
  Scale,
  Search,
  ShieldAlert,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  X,
} from 'lucide-react';
import { useApp, useModalBackNavigation } from '../context/AppContext';
import type { AuctionBundle, AuctionType } from '../types/auction';
import {
  AUCTION_TYPE_META,
  type AuctionIconName,
  formatMillionToman,
  formatToman,
  normalizeDigitsToEnglish,
  toPersianDigits,
} from '../utils/format';
import {
  calculatePackPricing,
  calculateVipSubscriptionPrice,
  DEFAULT_PILOT_MONTHLY_VEHICLES_M,
} from '../utils/pricing';
import { isVipSessionActive } from '../utils/stateStore';
import { CountdownBadge } from './CountdownBadge';
import { VehicleCard } from './VehicleCard';

type PriceRangeFilter = 'all' | 'under_1300' | '1300_to_2200' | 'over_2200';
type SortOption = 'deadline_asc' | 'price_asc' | 'price_desc' | 'newest';

const LEGAL_DISCLAIMER_TEXT =
  'تایید می‌کنم این اطلاعات صرفاً جهت مشاهده وضعیت ظاهری است و پلتفرم هیچ مسئولیتی در قبال سلامت فنی، رنگ‌شدگی یا اصالت خودرو ندارد.';

const AUCTION_ICONS: Record<AuctionIconName, React.FC<{ className?: string }>> = {
  Landmark,
  ShieldAlert,
  ParkingSquare,
  Scale,
};

export const HomeView: React.FC = () => {
  const {
    state,
    isAuctionUnlocked,
    startCheckout,
    openVehicleDetail,
    setActiveTab,
  } = useApp();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedType, setSelectedType] = useState<AuctionType | 'all'>('all');
  const [priceRange, setPriceRange] = useState<PriceRangeFilter>('all');
  const [sortBy, setSortBy] = useState<SortOption>('deadline_asc');

  // Modal state for Pack checkout with mandatory legal disclaimer
  const [packModalAuction, setPackModalAuction] = useState<AuctionBundle | null>(null);
  const [disclaimerChecked, setDisclaimerChecked] = useState(false);

  useModalBackNavigation('home-pack-modal', Boolean(packModalAuction), () => {
    setPackModalAuction(null);
  });

  const isVip = isVipSessionActive(state.user);

  const vipPrice = calculateVipSubscriptionPrice(
    state.travelCostC,
    DEFAULT_PILOT_MONTHLY_VEHICLES_M
  );

  const auctionBundlesWithVehicles = useMemo(() => {
    return state.auctions
      .map((auction) => {
        const cars = state.vehicles.filter((v) => v.auctionId === auction.id);
        const packPricing = calculatePackPricing(cars, state.travelCostC);
        return { auction, cars, packPricing };
      })
      .filter((item) => item.cars.length > 0 && item.packPricing.isEligible);
  }, [state.auctions, state.vehicles, state.travelCostC]);

  const filteredVehicles = useMemo(() => {
    const q = normalizeDigitsToEnglish(searchQuery.trim().toLowerCase());
    const list = state.vehicles.filter((v) => {
      if (selectedType !== 'all' && v.auctionType !== selectedType) return false;

      if (priceRange === 'under_1300' && v.basePrice >= 1_300_000_000) return false;
      if (
        priceRange === '1300_to_2200' &&
        (v.basePrice < 1_300_000_000 || v.basePrice > 2_200_000_000)
      )
        return false;
      if (priceRange === 'over_2200' && v.basePrice <= 2_200_000_000) return false;

      if (q) {
        const hay = normalizeDigitsToEnglish(
          `${v.model} ${v.trimBadgeEn ?? ''} ${v.lotCode ?? ''} ${v.year} ${v.auctionTitle} ${v.parkingName} ${v.color}`.toLowerCase()
        );
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    return [...list].sort((a, b) => {
      if (sortBy === 'deadline_asc') {
        return new Date(a.deadlineIso).getTime() - new Date(b.deadlineIso).getTime();
      }
      if (sortBy === 'price_asc') return a.basePrice - b.basePrice;
      if (sortBy === 'price_desc') return b.basePrice - a.basePrice;
      return new Date(b.createdAtIso).getTime() - new Date(a.createdAtIso).getTime();
    });
  }, [state.vehicles, selectedType, priceRange, searchQuery, sortBy]);

  const openPackPurchaseModal = (auction: AuctionBundle) => {
    setDisclaimerChecked(false);
    setPackModalAuction(auction);
  };

  const handleConfirmPackPay = () => {
    if (!packModalAuction || !disclaimerChecked) return;
    const cars = state.vehicles.filter((v) => v.auctionId === packModalAuction.id);
    const pricing = calculatePackPricing(cars, state.travelCostC);
    const targetAuction = packModalAuction;
    setPackModalAuction(null);

    startCheckout({
      kind: 'pack',
      auctionId: targetAuction.id,
      title: `پکیج کامل ${targetAuction.title}`,
      subtitle: `باز کردن همزمان ${toPersianDigits(cars.length)} گزارش خودرو با ${toPersianDigits(pricing.discountPercent)}٪ تخفیف`,
      amount: pricing.packPrice,
    });
  };

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Condensed Dark Telemetry Hero Banner */}
      <section className="surface-dark hero-specular rounded-2xl sm:rounded-3xl bg-z1 text-ink p-4 sm:p-6 border border-[var(--border-z2)] shadow-[var(--shadow-z2)] relative overflow-hidden">
        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3.5 sm:gap-5">
          <div className="space-y-2 sm:space-y-2.5 max-w-2xl">
            <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
              <div className="inline-flex items-center gap-1.5 bg-[var(--cta-ochre)]/15 border border-[var(--cta-ochre)]/35 text-[var(--cta-ochre)] text-[11px] font-bold px-2.5 py-0.5 sm:py-1 rounded-full">
                <Sparkles className="w-3.5 h-3.5 shrink-0" />
                <span>صرفه‌جویی ۷۵٪ در هزینه و وقت بازدید پارکینگ‌ها</span>
              </div>
              <span className="inline-flex items-center bg-white/8 border border-white/15 text-ink-secondary text-[11px] font-semibold px-2.5 py-0.5 sm:py-1 rounded-full">
                بروزرسانی نرخ‌های بازار: ۲۵ آذر ۱۴۰۵
              </span>
              <span className="hidden sm:inline-flex items-center gap-1.5 bg-[var(--ok-bg)] text-[var(--ok-ink)] border border-[var(--ok-ink)]/30 text-[11px] font-bold px-2.5 py-1 rounded-full num-stable">
                <span className="w-1.5 h-1.5 rounded-full bg-[var(--ok-ink)]" />
                <span>{toPersianDigits(state.vehicles.length)} خودروی فعال در ویترین</span>
              </span>
            </div>

            <h1 className="text-base sm:text-2xl font-extrabold leading-snug sm:leading-tight text-ink">
              قبل از سفر به پارکینگ‌های حاشیه شهر، وضعیت واقعی خودروهای مزایده‌ای را ببینید
            </h1>

            <p className="text-xs sm:text-sm text-ink-secondary leading-[1.65] line-clamp-2 sm:line-clamp-none">
              مستندسازی حضوری عکس‌های استاندارد، صدای ۱۵ ثانیه‌ای موتور و چک‌لیست کسری قطعات از
              مزایده‌های <strong className="text-ink">دولتی، بیمه، توقیفی و ستاد اجرایی</strong> —
              بدون دخالت در معامله و بدون کارشناسی فنی/رنگ.
            </p>
          </div>

          {/* Champagne Gold VIP Highlight Card */}
          <div className="shrink-0 lg:w-[320px]">
            <div className="surface-z2 rounded-2xl p-3 sm:p-3.5 border border-[var(--vip-gold)]/30 flex items-center justify-between gap-3">
              <div className="min-w-0">
                <div className="inline-flex items-center gap-1 text-[11px] text-[var(--vip-gold)] font-semibold">
                  <Crown className="w-3.5 h-3.5 shrink-0" />
                  <span>اشتراک ماهانه VIP دلالان و صافکاران</span>
                </div>
                <div className="text-sm sm:text-base font-extrabold text-[var(--vip-gold)] num-stable mt-0.5 whitespace-nowrap">
                  {formatToman(vipPrice)} / ماه
                </div>
              </div>
              {isVip ? (
                <span className="inline-flex items-center gap-1 bg-[var(--ok-bg)] text-[var(--ok-ink)] border border-[var(--ok-ink)]/35 text-xs font-bold px-3 py-1.5 rounded-xl shrink-0">
                  <Crown className="w-4 h-4" />
                  <span>VIP فعال</span>
                </span>
              ) : (
                <button
                  type="button"
                  onClick={() => setActiveTab('archive')}
                  className="bg-[var(--vip-gold)] hover:brightness-105 text-[var(--cta-ink)] font-bold text-xs px-3.5 min-h-[40px] py-2 rounded-xl transition-[filter,transform] duration-[var(--duration-press)] active:scale-[0.97] shrink-0 cursor-pointer"
                >
                  مشاهده مزایا
                </button>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Special Auction Packs Section (Snap Carousel on Mobile, 2-Col Grid on Desktop) */}
      <section className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-z0 border border-[var(--border-z2)] text-cta-link flex items-center justify-center shrink-0">
              <Layers className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-extrabold text-ink">
                پکیج کامل مزایده‌ها (۶۰٪ تخفیف خرید یکجا)
              </h2>
              <p className="text-xs text-ink-secondary">
                باز کردن همزمان گزارش تمام خودروهای یک مزایده با ۶۰٪ تخفیف نسبت به خرید تکی
              </p>
            </div>
          </div>
        </div>

        <div className="flex overflow-x-auto snap-x snap-mandatory gap-3 pb-2 md:grid md:grid-cols-2 md:gap-3.5 md:overflow-visible md:pb-0">
          {auctionBundlesWithVehicles.map(({ auction, cars, packPricing }) => {
            const meta = AUCTION_TYPE_META[auction.auctionType];
            const CategoryIcon = AUCTION_ICONS[meta.iconName];
            const unlocked = isAuctionUnlocked(auction.id);
            return (
              <div
                key={auction.id}
                className={`surface-z2 ${meta.spineClass} w-[84vw] max-w-[320px] shrink-0 snap-start md:w-auto md:max-w-none rounded-2xl p-4 hover:border-[var(--cta-ochre)]/60 transition-[border-color,transform] duration-[var(--duration-micro)] flex flex-col justify-between gap-3`}
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <span
                      className={`inline-flex items-center gap-1.5 text-[11px] font-bold px-2.5 py-0.5 border ${meta.badgeClass}`}
                    >
                      {auction.auctionType === 'setad' && (
                        <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${meta.dotClass}`} />
                      )}
                      <CategoryIcon className="w-3.5 h-3.5 shrink-0" />
                      <span>{meta.label}</span>
                    </span>
                    <CountdownBadge deadlineIso={auction.deadlineIso} compact />
                  </div>

                  <h3 className="text-sm font-bold text-ink leading-snug">{auction.title}</h3>

                  <div className="flex flex-wrap gap-1.5">
                    {cars.map((car) => (
                      <button
                        key={car.id}
                        type="button"
                        onClick={() => openVehicleDetail(car.id)}
                        className="inline-flex items-center gap-1.5 text-[11px] bg-z0 hover:bg-cta/15 text-ink-secondary hover:text-ink border border-[var(--border-z2)] px-2 py-1 rounded-lg transition-colors cursor-pointer max-w-full"
                      >
                        {car.lotCode && (
                          <bdi
                            dir="ltr"
                            className="font-mono text-[10px] font-bold text-ink-secondary bg-z2 px-1.5 py-0.5 rounded border border-[var(--border-z0)] shrink-0 num-stable"
                          >
                            {car.lotCode}
                          </bdi>
                        )}
                        <span className="truncate">{car.model.split('(')[0].trim()}</span>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="pt-3 border-t border-[var(--border-z2)] flex items-center justify-between gap-2.5">
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="text-[11px] font-bold bg-[var(--urgent-bg)] text-[var(--urgent-ink)] px-2 py-0.5 rounded-full num-stable">
                        {toPersianDigits(packPricing.discountPercent)}٪ تخفیف نسبت به خرید تکی
                      </span>
                    </div>
                    <div className="text-[11px] text-ink-muted line-through mt-1 num-stable">
                      مجموع تکی ({toPersianDigits(cars.length)} خودرو):{' '}
                      {formatToman(packPricing.totalIndividualPrice)}
                    </div>
                    <div className="text-sm sm:text-base font-extrabold text-ink num-stable whitespace-nowrap">
                      پکیج کل: {formatToman(packPricing.packPrice)}
                    </div>
                  </div>

                  {unlocked ? (
                    <span className="inline-flex items-center gap-1.5 bg-[var(--ok-bg)] text-[var(--ok-ink)] border border-[var(--ok-ink)]/25 text-xs font-bold px-3 py-2 rounded-xl shrink-0">
                      <CheckCircle2 className="w-4 h-4 shrink-0" />
                      <span>پکیج باز شده</span>
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={() => openPackPurchaseModal(auction)}
                      className="inline-flex items-center gap-1.5 bg-[var(--surface-chrome)] hover:brightness-110 text-[var(--vip-gold)] border border-white/10 text-xs font-bold px-3.5 min-h-[40px] py-2 rounded-xl transition-[filter,transform] duration-[var(--duration-press)] active:scale-[0.97] shrink-0 cursor-pointer"
                    >
                      <PackageCheck className="w-4 h-4 shrink-0" />
                      <span>خرید پکیج مزایده</span>
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Search & Filters */}
      <section className="surface-z2 rounded-2xl p-4 space-y-3.5">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-ink-muted absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="جستجوی مدل، کد لات یا نام انگلیسی (مثلاً Pars، QUIK-R، Runna)..."
              className="w-full pr-10 pl-4 py-2.5 min-h-[44px] rounded-xl bg-z0 border border-[var(--border-z2)] text-base sm:text-sm text-ink placeholder:text-ink-muted focus:outline-none focus:ring-2 focus:ring-[var(--cta-ochre)]"
            />
          </div>

          <div className="flex items-center gap-2">
            <SlidersHorizontal className="w-4 h-4 text-ink-muted shrink-0" />
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              aria-label="مرتب‌سازی"
              className="flex-1 sm:flex-none px-3 py-2.5 min-h-[44px] rounded-xl bg-z0 border border-[var(--border-z2)] text-base sm:text-sm font-semibold text-ink focus:outline-none focus:ring-2 focus:ring-[var(--cta-ochre)]"
            >
              <option value="deadline_asc">نزدیک‌ترین مهلت پایان</option>
              <option value="price_asc">کمترین قیمت پایه</option>
              <option value="price_desc">بیشترین قیمت پایه</option>
              <option value="newest">جدیدترین مستندات</option>
            </select>
          </div>
        </div>

        {/* Type Pills (Single-row horizontally scrollable on < sm) */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 sm:flex-wrap sm:overflow-visible sm:pb-0">
          <span className="inline-flex items-center gap-1 text-xs font-semibold text-ink-secondary ml-1 shrink-0">
            <Filter className="w-3.5 h-3.5" />
            <span>نوع مزایده:</span>
          </span>
          <button
            type="button"
            onClick={() => setSelectedType('all')}
            className={`shrink-0 min-h-[40px] px-3.5 py-1.5 rounded-full text-xs font-bold border transition-colors duration-[var(--duration-press)] active:scale-[0.97] cursor-pointer num-stable ${
              selectedType === 'all'
                ? 'bg-[var(--surface-chrome)] text-[var(--on-brand)] border-transparent'
                : 'bg-z0 text-ink-secondary border-[var(--border-z2)] hover:text-ink'
            }`}
          >
            همه ({toPersianDigits(state.vehicles.length)})
          </button>
          {(Object.keys(AUCTION_TYPE_META) as AuctionType[]).map((t) => {
            const meta = AUCTION_TYPE_META[t];
            const CategoryIcon = AUCTION_ICONS[meta.iconName];
            const count = state.vehicles.filter((v) => v.auctionType === t).length;
            const active = selectedType === t;
            return (
              <button
                key={t}
                type="button"
                onClick={() => setSelectedType(t)}
                className={`shrink-0 min-h-[40px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold border transition-colors duration-[var(--duration-press)] active:scale-[0.97] cursor-pointer num-stable ${
                  active
                    ? `${meta.badgeClass} ring-2 ring-[var(--cta-ochre)]/70`
                    : 'bg-z2 text-ink-secondary border-[var(--border-z2)] hover:bg-z0 hover:text-ink'
                }`}
              >
                <span className={`w-2 h-2 rounded-full shrink-0 ${meta.dotClass}`} />
                <CategoryIcon className="w-3.5 h-3.5 shrink-0" />
                <span>
                  {meta.shortLabel} ({toPersianDigits(count)})
                </span>
              </button>
            );
          })}
        </div>

        {/* Base Price Range Pills (Single-row horizontally scrollable on < sm) */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 sm:flex-wrap sm:overflow-visible sm:pb-0 pt-2 border-t border-[var(--border-z2)]">
          <span className="text-xs font-semibold text-ink-secondary ml-1 shrink-0">
            بازه قیمت پایه:
          </span>
          {(
            [
              { key: 'all', label: 'همه قیمت‌ها' },
              { key: 'under_1300', label: 'زیر ۱.۳ میلیارد' },
              { key: '1300_to_2200', label: '۱.۳ تا ۲.۲ میلیارد' },
              { key: 'over_2200', label: 'بالای ۲.۲ میلیارد' },
            ] as const
          ).map((item) => (
            <button
              key={item.key}
              type="button"
              onClick={() => setPriceRange(item.key)}
              className={`shrink-0 min-h-[40px] px-3 py-1.5 rounded-xl text-xs font-semibold border transition-colors duration-[var(--duration-press)] active:scale-[0.97] cursor-pointer ${
                priceRange === item.key
                  ? 'bg-cta text-cta-ink border-transparent font-bold'
                  : 'bg-z0 text-ink-secondary border-[var(--border-z2)] hover:text-ink'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </section>

      {/* Vehicles Grid */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-base sm:text-lg font-extrabold text-ink num-stable">
            خودروهای مستندسازی‌شده ({toPersianDigits(filteredVehicles.length)} خودرو)
          </h2>
        </div>

        {filteredVehicles.length === 0 ? (
          <div className="surface-z2 rounded-2xl p-8 text-center space-y-2">
            <AlertCircle className="w-8 h-8 text-ink-muted mx-auto" />
            <div className="text-sm font-bold text-ink">خودرویی با این فیلتر یافت نشد</div>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setSelectedType('all');
                setPriceRange('all');
              }}
              className="text-xs font-bold text-cta-link hover:underline cursor-pointer"
            >
              پاک کردن فیلترها
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredVehicles.map((vehicle) => (
              <VehicleCard key={vehicle.id} vehicle={vehicle} />
            ))}
          </div>
        )}
      </section>

      {/* Pack Checkout & Mandatory Legal Disclaimer Modal */}
      {packModalAuction && (
        <div
          className="fixed inset-0 z-50 bg-[oklch(0.12_0.015_218/0.82)] supports-[backdrop-filter]:backdrop-blur-[6px] flex items-end sm:items-center justify-center p-0 sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-label="تایید خرید پکیج مزایده"
        >
          <div className="surface-z3 w-full sm:max-w-lg rounded-t-3xl sm:rounded-3xl overflow-hidden pb-[env(safe-area-inset-bottom)]">
            <div className="bg-[var(--surface-chrome)] text-[var(--on-brand)] px-5 py-4 flex items-center justify-between border-b border-white/10">
              <div>
                <h3 className="text-sm sm:text-base font-bold">پکیج کامل مزایده (۶۰٪ تخفیف)</h3>
                <p className="text-xs text-white/75 mt-0.5">{packModalAuction.title}</p>
              </div>
              <button
                type="button"
                onClick={() => setPackModalAuction(null)}
                className="p-1.5 min-w-[40px] min-h-[40px] inline-flex items-center justify-center rounded-lg text-white/75 hover:text-white hover:bg-white/10 cursor-pointer"
                aria-label="بستن"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-5 space-y-4">
              {(() => {
                const cars = state.vehicles.filter((v) => v.auctionId === packModalAuction.id);
                const pricing = calculatePackPricing(cars, state.travelCostC);
                return (
                  <>
                    <div className="flex items-center justify-between bg-z0 border border-[var(--border-z0)] rounded-xl p-3">
                      <span className="text-xs font-semibold text-ink-secondary">مهلت مزایده</span>
                      <CountdownBadge deadlineIso={packModalAuction.deadlineIso} compact />
                    </div>

                    <div className="space-y-1.5">
                      <div className="text-xs font-bold text-ink num-stable">
                        خودروهای شامل این پکیج ({toPersianDigits(cars.length)} دستگاه):
                      </div>
                      <ul className="space-y-1.5 max-h-40 overflow-y-auto">
                        {cars.map((car) => (
                          <li
                            key={car.id}
                            className="flex items-center justify-between gap-2 text-xs bg-z0 px-3 py-2 rounded-lg border border-[var(--border-z0)]"
                          >
                            <span className="font-semibold text-ink inline-flex items-center gap-1.5 min-w-0">
                              {car.lotCode && (
                                <bdi
                                  dir="ltr"
                                  className="font-mono text-[10px] font-bold text-ink-secondary bg-z2 px-1.5 py-0.5 rounded border border-[var(--border-z0)] shrink-0 num-stable"
                                >
                                  {car.lotCode}
                                </bdi>
                              )}
                              <span className="truncate">{car.model}</span>
                            </span>
                            <span className="text-ink-secondary num-stable whitespace-nowrap shrink-0">
                              {formatMillionToman(car.basePrice)}
                            </span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="bg-z0 border border-[var(--cta-ochre)]/45 rounded-xl p-3.5 flex items-center justify-between gap-2">
                      <div>
                        <div className="text-xs text-ink-muted line-through num-stable">
                          ارزش تکی: {formatToman(pricing.totalIndividualPrice)}
                        </div>
                        <div className="text-base font-extrabold text-ink num-stable">
                          مبلغ با تخفیف پکیج: {formatToman(pricing.packPrice)}
                        </div>
                      </div>
                      <span className="bg-[var(--urgent-bg)] text-[var(--urgent-ink)] text-xs font-bold px-2.5 py-1 rounded-lg shrink-0 num-stable">
                        {toPersianDigits(pricing.discountPercent)}٪ صرفه‌جویی
                      </span>
                    </div>
                  </>
                );
              })()}

              {/* Calm Institutional Mandatory Legal Disclaimer */}
              <label
                className={`flex items-start gap-2.5 p-3.5 rounded-xl border transition-colors cursor-pointer min-h-[48px] ${
                  disclaimerChecked
                    ? 'bg-[var(--ok-bg)] border-[var(--ok-ink)]/35'
                    : 'bg-z0 border-[var(--border-z2)] hover:border-[var(--cta-ochre)]/60'
                }`}
              >
                <input
                  type="checkbox"
                  checked={disclaimerChecked}
                  onChange={(e) => setDisclaimerChecked(e.target.checked)}
                  className="mt-1 w-4 h-4 accent-[var(--brand-primary)] shrink-0"
                />
                <span className="text-xs text-ink leading-[1.65] font-medium">
                  {LEGAL_DISCLAIMER_TEXT}
                </span>
              </label>

              <button
                type="button"
                disabled={!disclaimerChecked}
                onClick={handleConfirmPackPay}
                className="w-full py-3.5 rounded-xl bg-cta hover:brightness-105 disabled:bg-z0 disabled:text-ink-secondary disabled:border disabled:border-dashed disabled:border-[var(--border-z2)] text-cta-ink font-extrabold text-sm flex items-center justify-center gap-2 transition-[filter,background-color,transform] duration-[var(--duration-press)] active:scale-[0.98] cursor-pointer disabled:cursor-not-allowed disabled:active:scale-100"
              >
                {disclaimerChecked ? (
                  <>
                    <LockOpen className="w-4 h-4" />
                    <span>ورود به درگاه پرداخت پکیج</span>
                  </>
                ) : (
                  <>
                    <ShieldCheck className="w-4 h-4" />
                    <span>ابتدا تیک تایید سلب مسئولیت را بزنید</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
