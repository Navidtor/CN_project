import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Crown,
  Filter,
  Layers,
  LockOpen,
  PackageCheck,
  Search,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  X,
} from 'lucide-react';
import { useApp, useModalBackNavigation } from '../context/AppContext';
import type { AuctionBundle, AuctionType } from '../types/auction';
import {
  AUCTION_TYPE_META,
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

  // Modal state for Pack or VIP checkout with mandatory legal disclaimer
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
    <div className="space-y-6">
      {/* Hero Banner */}
      <section className="rounded-3xl bg-gradient-to-bl from-slate-900 via-slate-900 to-slate-800 text-white p-5 sm:p-7 shadow-lg border border-slate-800 relative overflow-hidden">
        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-5">
          <div className="space-y-3 max-w-2xl">
            <div className="flex flex-wrap items-center gap-2">
              <div className="inline-flex items-center gap-2 bg-amber-500/15 border border-amber-400/30 text-amber-300 text-xs font-bold px-3 py-1 rounded-full">
                <Sparkles className="w-3.5 h-3.5" />
                <span>صرفه‌جویی ۷۵٪ در هزینه و وقت بازدید پارکینگ‌ها</span>
              </div>
              <span className="inline-flex items-center bg-white/10 border border-white/15 text-slate-200 text-[11px] font-semibold px-3 py-1 rounded-full">
                بروزرسانی نرخ‌های بازار: ۲۵ آذر ۱۴۰۵
              </span>
            </div>
            <h1 className="text-xl sm:text-2xl font-extrabold leading-tight">
              قبل از سفر به پارکینگ‌های حاشیه شهر، وضعیت واقعی خودروهای مزایده‌ای را ببینید
            </h1>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              مستندسازی حضوری عکس‌های استاندارد، صدای ۱۵ ثانیه‌ای موتور و چک‌لیست کسری قطعات از
              مزایده‌های <strong className="text-white">دولتی، بیمه، توقیفی و ستاد اجرایی</strong> — بدون دخالت در معامله و بدون کارشناسی فنی/رنگ.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row lg:flex-col gap-2.5 shrink-0">
            <div className="bg-slate-800/80 border border-slate-700 rounded-2xl p-3.5 flex items-center justify-between gap-4">
              <div>
                <div className="text-[11px] text-slate-400">اشتراک ماهانه VIP دلالان و صافکاران</div>
                <div className="text-sm sm:text-base font-extrabold text-amber-400">
                  {formatToman(vipPrice)} / ماه
                </div>
              </div>
              {isVip ? (
                <span className="inline-flex items-center gap-1 bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 text-xs font-bold px-3 py-1.5 rounded-xl">
                  <Crown className="w-4 h-4" />
                  <span>VIP فعال</span>
                </span>
              ) : (
                <button
                  type="button"
                  onClick={() => setActiveTab('archive')}
                  className="bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs px-3.5 py-2 rounded-xl transition-colors cursor-pointer"
                >
                  مشاهده مزایا
                </button>
              )}
            </div>

            <button
              type="button"
              onClick={() => setActiveTab('admin')}
              className="inline-flex items-center justify-center gap-2 bg-white/10 hover:bg-white/15 border border-white/15 text-white text-xs font-bold px-4 py-2.5 rounded-xl transition-colors cursor-pointer"
            >
              <span>ارائه به سرمایه‌گذار: شبیه‌ساز درآمدی و پنل میدانی</span>
            </button>
          </div>
        </div>
      </section>

      {/* Special Auction Packs Section */}
      <section className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center">
              <Layers className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-extrabold text-slate-900">
                پکیج کامل مزایده‌ها (۶۰٪ تخفیف خرید یکجا)
              </h2>
              <p className="text-xs text-slate-500">
                باز کردن همزمان گزارش تمام خودروهای یک مزایده با تخفیف ویژه
              </p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {auctionBundlesWithVehicles.map(({ auction, cars, packPricing }) => {
            const meta = AUCTION_TYPE_META[auction.auctionType];
            const unlocked = isAuctionUnlocked(auction.id);
            return (
              <div
                key={auction.id}
                className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm hover:border-amber-300 transition-colors flex flex-col justify-between gap-3"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full border ${meta.badgeClass}`}
                    >
                      {meta.label}
                    </span>
                    <span className="text-xs font-extrabold bg-rose-100 text-rose-700 px-2.5 py-0.5 rounded-full">
                      {toPersianDigits(packPricing.discountPercent)}٪ تخفیف پکیج
                    </span>
                  </div>

                  <h3 className="text-sm font-extrabold text-slate-900 leading-snug">
                    {auction.title}
                  </h3>

                  <div className="flex flex-wrap gap-1.5">
                    {cars.map((car) => (
                      <button
                        key={car.id}
                        type="button"
                        onClick={() => openVehicleDetail(car.id)}
                        className="inline-flex items-center gap-1.5 text-[11px] bg-slate-100 hover:bg-amber-50 text-slate-700 hover:text-amber-900 border border-slate-200 px-2 py-1 rounded-lg transition-colors cursor-pointer max-w-full"
                      >
                        {car.lotCode && (
                          <span
                            dir="ltr"
                            className="font-mono text-[10px] font-bold text-slate-500 bg-white px-1.5 py-0.5 rounded border border-slate-200/80 shrink-0"
                          >
                            {car.lotCode}
                          </span>
                        )}
                        <span className="truncate">{car.model.split('(')[0].trim()}</span>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-3">
                  <div>
                    <div className="text-[11px] text-slate-400 line-through">
                      مجموع تکی ({toPersianDigits(cars.length)} خودرو):{' '}
                      {formatToman(packPricing.totalIndividualPrice)}
                    </div>
                    <div className="text-sm sm:text-base font-extrabold text-slate-900">
                      پکیج کل: {formatToman(packPricing.packPrice)}
                    </div>
                  </div>

                  {unlocked ? (
                    <span className="inline-flex items-center gap-1.5 bg-emerald-100 text-emerald-800 text-xs font-bold px-3 py-2 rounded-xl">
                      <CheckCircle2 className="w-4 h-4" />
                      <span>پکیج باز شده</span>
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={() => openPackPurchaseModal(auction)}
                      className="inline-flex items-center gap-1.5 bg-slate-900 hover:bg-slate-800 text-amber-400 text-xs font-bold px-3.5 py-2.5 rounded-xl transition-colors shrink-0 cursor-pointer"
                    >
                      <PackageCheck className="w-4 h-4" />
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
      <section className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm space-y-3.5">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute right-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="جستجوی مدل، کد لات یا نام انگلیسی (مثلاً Pars، QUIK-R، Runna)..."
              className="w-full pr-10 pl-4 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
            />
          </div>

          <div className="flex items-center gap-2">
            <SlidersHorizontal className="w-4 h-4 text-slate-500 shrink-0" />
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              aria-label="مرتب‌سازی"
              className="flex-1 sm:flex-none px-3 py-2.5 rounded-xl border border-slate-300 text-xs sm:text-sm font-semibold bg-slate-50 focus:outline-none focus:ring-2 focus:ring-amber-500"
            >
              <option value="deadline_asc">نزدیک‌ترین مهلت پایان</option>
              <option value="price_asc">کمترین قیمت پایه</option>
              <option value="price_desc">بیشترین قیمت پایه</option>
              <option value="newest">جدیدترین مستندات</option>
            </select>
          </div>
        </div>

        {/* Type Pills */}
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500 ml-1">
            <Filter className="w-3.5 h-3.5" />
            <span>نوع مزایده:</span>
          </span>
          <button
            type="button"
            onClick={() => setSelectedType('all')}
            className={`px-3 py-1.5 rounded-full text-xs font-bold border transition-colors cursor-pointer ${
              selectedType === 'all'
                ? 'bg-slate-900 text-white border-slate-900'
                : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
            }`}
          >
            همه ({toPersianDigits(state.vehicles.length)})
          </button>
          {(Object.keys(AUCTION_TYPE_META) as AuctionType[]).map((t) => {
            const meta = AUCTION_TYPE_META[t];
            const count = state.vehicles.filter((v) => v.auctionType === t).length;
            const active = selectedType === t;
            return (
              <button
                key={t}
                type="button"
                onClick={() => setSelectedType(t)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold border transition-colors cursor-pointer ${
                  active
                    ? `${meta.badgeClass} ring-2 ring-amber-400/60`
                    : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                }`}
              >
                <span className={`w-2 h-2 rounded-full ${meta.dotClass}`} />
                <span>
                  {meta.shortLabel} ({toPersianDigits(count)})
                </span>
              </button>
            );
          })}
        </div>

        {/* Base Price Range Pills */}
        <div className="flex flex-wrap items-center gap-2 pt-1 border-t border-slate-100">
          <span className="text-xs font-semibold text-slate-500 ml-1">بازه قیمت پایه:</span>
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
              className={`px-3 py-1 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
                priceRange === item.key
                  ? 'bg-amber-100 text-amber-950 border-amber-300'
                  : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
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
          <h2 className="text-base sm:text-lg font-extrabold text-slate-900">
            خودروهای مستندسازی‌شده ({toPersianDigits(filteredVehicles.length)} خودرو)
          </h2>
        </div>

        {filteredVehicles.length === 0 ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center space-y-2">
            <AlertCircle className="w-8 h-8 text-slate-400 mx-auto" />
            <div className="text-sm font-bold text-slate-800">خودرویی با این فیلتر یافت نشد</div>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setSelectedType('all');
                setPriceRange('all');
              }}
              className="text-xs font-bold text-amber-700 hover:underline cursor-pointer"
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
          className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-label="تایید خرید پکیج مزایده"
        >
          <div className="bg-white w-full sm:max-w-lg rounded-t-3xl sm:rounded-3xl shadow-2xl overflow-hidden border border-slate-200 pb-[env(safe-area-inset-bottom)]">
            <div className="bg-slate-900 text-white px-5 py-4 flex items-center justify-between">
              <div>
                <h3 className="text-sm sm:text-base font-bold">پکیج کامل مزایده (۶۰٪ تخفیف)</h3>
                <p className="text-xs text-slate-300 mt-0.5">{packModalAuction.title}</p>
              </div>
              <button
                type="button"
                onClick={() => setPackModalAuction(null)}
                className="p-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-slate-800 cursor-pointer"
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
                    <div className="flex items-center justify-between bg-slate-50 border border-slate-200 rounded-xl p-3">
                      <span className="text-xs font-semibold text-slate-600">مهلت مزایده</span>
                      <CountdownBadge deadlineIso={packModalAuction.deadlineIso} compact />
                    </div>

                    <div className="space-y-1.5">
                      <div className="text-xs font-bold text-slate-700">
                        خودروهای شامل این پکیج ({toPersianDigits(cars.length)} دستگاه):
                      </div>
                      <ul className="space-y-1.5 max-h-40 overflow-y-auto">
                        {cars.map((car) => (
                          <li
                            key={car.id}
                            className="flex items-center justify-between text-xs bg-slate-50 px-3 py-2 rounded-lg border border-slate-200"
                          >
                            <span className="font-semibold text-slate-800 inline-flex items-center gap-1.5 min-w-0">
                              {car.lotCode && (
                                <span
                                  dir="ltr"
                                  className="font-mono text-[10px] font-bold text-slate-500 bg-white px-1.5 py-0.5 rounded border border-slate-200 shrink-0"
                                >
                                  {car.lotCode}
                                </span>
                              )}
                              <span className="truncate">{car.model}</span>
                            </span>
                            <span className="text-slate-500">{formatToman(car.basePrice)}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="bg-amber-50 border border-amber-200 rounded-xl p-3.5 flex items-center justify-between">
                      <div>
                        <div className="text-xs text-slate-500 line-through">
                          ارزش تکی: {formatToman(pricing.totalIndividualPrice)}
                        </div>
                        <div className="text-base font-extrabold text-slate-900">
                          مبلغ با تخفیف پکیج: {formatToman(pricing.packPrice)}
                        </div>
                      </div>
                      <span className="bg-rose-600 text-white text-xs font-extrabold px-2.5 py-1 rounded-lg">
                        {toPersianDigits(pricing.discountPercent)}٪ صرفه‌جویی
                      </span>
                    </div>
                  </>
                );
              })()}

              {/* Mandatory Legal Disclaimer */}
              <label className="flex items-start gap-2.5 p-3.5 rounded-xl border-2 border-slate-200 hover:border-amber-300 bg-slate-50 cursor-pointer">
                <input
                  type="checkbox"
                  checked={disclaimerChecked}
                  onChange={(e) => setDisclaimerChecked(e.target.checked)}
                  className="mt-1 w-4 h-4 accent-amber-500 shrink-0"
                />
                <span className="text-xs text-slate-800 leading-relaxed font-medium">
                  {LEGAL_DISCLAIMER_TEXT}
                </span>
              </label>

              <button
                type="button"
                disabled={!disclaimerChecked}
                onClick={handleConfirmPackPay}
                className="w-full py-3.5 rounded-xl bg-amber-500 hover:bg-amber-600 disabled:bg-slate-200 disabled:text-slate-400 text-slate-950 font-extrabold text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:cursor-not-allowed"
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
