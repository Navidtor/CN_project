import React, { useMemo, useState } from 'react';
import {
  Crown,
  Database,
  Lock,
  LockOpen,
  Search,
  ShieldAlert,
  TrendingUp,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import type { AuctionType } from '../types/auction';
import {
  AUCTION_TYPE_META,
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

  const avgGrowth = useMemo(() => {
    if (filteredRecords.length === 0) return 0;
    const sum = filteredRecords.reduce((acc, r) => acc + r.growthPercent, 0);
    return Number((sum / filteredRecords.length).toFixed(1));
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

  return (
    <div className="space-y-5">
      {/* Header Banner */}
      <section className="rounded-3xl bg-slate-900 text-white p-5 sm:p-6 shadow-md border border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex items-center gap-1.5 bg-amber-500/20 text-amber-300 border border-amber-400/30 text-xs font-bold px-3 py-1 rounded-full">
              <Database className="w-3.5 h-3.5" />
              <span>لایه ۳ قیف درآمدی • انحصار دیتای مزایده</span>
            </div>
            <span
              dir="ltr"
              className="inline-flex items-center font-mono text-[11px] font-bold bg-white/10 text-slate-200 border border-white/15 px-2.5 py-1 rounded-full tracking-tight"
            >
              VIP Archive
            </span>
          </div>
          <h1 className="text-lg sm:text-2xl font-extrabold">
            بانک اطلاعات «قیمت‌های برنده شده قبلی»
          </h1>
          <p className="text-xs sm:text-sm text-slate-300 max-w-2xl leading-relaxed">
            دیتایی که در دیوار و باما پیدا نمی‌شود: خودروهای مزایده قبلی دقیقاً با چه قیمتی و چند درصد
            بالاتر از قیمت پایه برنده شده‌اند تا سقف پیشنهاد هوشمندانه ثبت کنید.
          </p>
        </div>

        <div className="bg-slate-800 border border-slate-700 rounded-2xl p-4 shrink-0 text-center min-w-[180px]">
          <div className="text-[11px] text-slate-400">میانگین رشد نسبت به قیمت پایه</div>
          <div className="text-2xl font-extrabold text-amber-400 mt-1 flex items-center justify-center gap-1">
            <TrendingUp className="w-5 h-5" />
            <span>+{toPersianDigits(avgGrowth)}٪</span>
          </div>
          <div className="text-[11px] text-slate-400 mt-0.5">
            بر اساس {toPersianDigits(filteredRecords.length)} مزایده ثبت‌شده
          </div>
        </div>
      </section>

      {/* Filters */}
      <section className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm space-y-3">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="جستجوی مدل خودرو یا شهر..."
              className="w-full pr-10 pl-3 py-2.5 rounded-xl border border-slate-300 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
            />
          </div>

          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => setTypeFilter('all')}
              className={`px-3 py-2 rounded-xl text-xs font-bold border cursor-pointer ${
                typeFilter === 'all'
                  ? 'bg-slate-900 text-white border-slate-900'
                  : 'bg-slate-50 text-slate-600 border-slate-200'
              }`}
            >
              همه
            </button>
            {(Object.keys(AUCTION_TYPE_META) as AuctionType[]).map((t) => {
              const meta = AUCTION_TYPE_META[t];
              return (
                <button
                  key={t}
                  type="button"
                  onClick={() => setTypeFilter(t)}
                  className={`px-3 py-2 rounded-xl text-xs font-bold border cursor-pointer ${
                    typeFilter === t
                      ? meta.badgeClass
                      : 'bg-white text-slate-600 border-slate-200'
                  }`}
                >
                  {meta.shortLabel}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* VIP Paywall Card if not VIP */}
      {!isVip && (
        <section className="bg-gradient-to-l from-amber-50 to-white rounded-3xl border-2 border-amber-300 p-5 shadow-sm space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-start gap-3">
              <div className="w-11 h-11 rounded-2xl bg-slate-900 text-amber-400 flex items-center justify-center shrink-0">
                <Crown className="w-6 h-6" />
              </div>
              <div>
                <h2 className="text-base font-extrabold text-slate-900">
                  دسترسی کامل این بخش ویژه مشترکین VIP است
                </h2>
                <p className="text-xs text-slate-600 mt-0.5 leading-relaxed">
                  ردیف اول به عنوان نمونه باز است؛ برای مشاهده قیمت‌های برنده شده واقعی سایر رکوردها
                  اشتراک ماهانه VIP ({formatToman(vipPrice)}) را فعال کنید.
                </p>
              </div>
            </div>
          </div>

          <label className="flex items-start gap-2.5 p-3 rounded-xl border border-amber-300 bg-white cursor-pointer">
            <input
              type="checkbox"
              checked={disclaimerChecked}
              onChange={(e) => setDisclaimerChecked(e.target.checked)}
              className="mt-1 w-4 h-4 accent-amber-500 shrink-0"
            />
            <span className="text-xs text-slate-800 font-medium leading-relaxed">
              {LEGAL_DISCLAIMER_TEXT}
            </span>
          </label>

          <button
            type="button"
            disabled={!disclaimerChecked}
            onClick={handleUnlockVip}
            className="w-full sm:w-auto px-6 py-3 rounded-xl bg-slate-900 hover:bg-slate-800 disabled:bg-slate-200 disabled:text-slate-400 text-amber-400 font-extrabold text-xs sm:text-sm inline-flex items-center justify-center gap-2 cursor-pointer disabled:cursor-not-allowed"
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

      {/* Records List (Table on md+, Cards on mobile) */}
      <section className="space-y-3">
        {/* Mobile Cards */}
        <div className="grid grid-cols-1 gap-3 md:hidden">
          {filteredRecords.map((rec, idx) => {
            const lockedRow = !isVip && idx > 0;
            const meta = AUCTION_TYPE_META[rec.auctionType];
            return (
              <div
                key={rec.id}
                className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm space-y-2.5 relative overflow-hidden"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full border ${meta.badgeClass}`}>
                    {meta.shortLabel}
                  </span>
                  <span className="text-[11px] text-slate-500">
                    {rec.auctionDateLabel} • {rec.city}
                  </span>
                </div>

                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-extrabold text-slate-900">
                    {rec.vehicleModel} ({toPersianDigits(rec.year)})
                  </h3>
                  {lockedRow && (
                    <span className="inline-flex items-center gap-1 text-[11px] font-bold text-amber-700 bg-amber-50 px-2 py-0.5 rounded-md">
                      <Lock className="w-3 h-3" />
                      VIP
                    </span>
                  )}
                </div>

                <div className={`grid grid-cols-3 gap-2 pt-1 ${lockedRow ? 'blur-sm select-none' : ''}`}>
                  <div className="bg-slate-50 rounded-xl p-2">
                    <div className="text-[10px] text-slate-500">قیمت پایه</div>
                    <div className="text-xs font-bold text-slate-800">{formatToman(rec.basePrice)}</div>
                  </div>
                  <div className="bg-emerald-50 rounded-xl p-2">
                    <div className="text-[10px] text-emerald-700">قیمت برنده</div>
                    {lockedRow ? (
                      <div className="inline-flex items-center gap-1 text-[11px] font-bold text-amber-800 mt-0.5">
                        <Lock className="w-3 h-3" />
                        <span>ویژه VIP</span>
                      </div>
                    ) : (
                      <div className="text-xs font-extrabold text-emerald-900">
                        {formatToman(rec.winningPrice)}
                      </div>
                    )}
                  </div>
                  <div className="bg-amber-50 rounded-xl p-2 text-center">
                    <div className="text-[10px] text-amber-800">رشد قیمت</div>
                    <div className="text-xs font-extrabold text-amber-950">
                      +{toPersianDigits(rec.growthPercent)}٪
                    </div>
                  </div>
                </div>

                <p className={`text-xs text-slate-600 ${lockedRow ? 'blur-[2px] select-none' : ''}`}>
                  {rec.visualConditionSummary}
                </p>
              </div>
            );
          })}
        </div>

        {/* Desktop Table */}
        <div className="hidden md:block bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-right text-sm">
              <thead className="bg-slate-900 text-slate-100 text-xs">
                <tr>
                  <th className="py-3.5 px-4 font-bold">مدل خودرو</th>
                  <th className="py-3.5 px-4 font-bold">نوع مزایده</th>
                  <th className="py-3.5 px-4 font-bold">تاریخ / شهر</th>
                  <th className="py-3.5 px-4 font-bold">قیمت پایه</th>
                  <th className="py-3.5 px-4 font-bold">قیمت نهایی برنده</th>
                  <th className="py-3.5 px-4 font-bold">رشد قیمت</th>
                  <th className="py-3.5 px-4 font-bold">وضعیت ظاهری ثبت‌شده</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredRecords.map((rec, idx) => {
                  const lockedRow = !isVip && idx > 0;
                  const meta = AUCTION_TYPE_META[rec.auctionType];
                  return (
                    <tr key={rec.id} className="hover:bg-slate-50">
                      <td className="py-3.5 px-4 font-bold text-slate-900">
                        {rec.vehicleModel}{' '}
                        <span className="text-xs text-slate-500">({toPersianDigits(rec.year)})</span>
                      </td>
                      <td className="py-3.5 px-4">
                        <span
                          className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full border ${meta.badgeClass}`}
                        >
                          {meta.shortLabel}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-xs text-slate-600">
                        {rec.auctionDateLabel} • {rec.city}
                      </td>
                      <td className="py-3.5 px-4 text-xs font-semibold text-slate-700">
                        <span className={lockedRow ? 'blur-sm select-none' : ''}>
                          {formatToman(rec.basePrice)}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-xs font-extrabold text-emerald-700">
                        {lockedRow ? (
                          <span className="inline-flex items-center gap-1 text-amber-700 bg-amber-50 px-2 py-1 rounded-lg">
                            <Lock className="w-3.5 h-3.5" />
                            <span>ویژه VIP</span>
                          </span>
                        ) : (
                          formatToman(rec.winningPrice)
                        )}
                      </td>
                      <td className="py-3.5 px-4">
                        <span
                          className={`text-xs font-extrabold px-2 py-1 rounded-lg bg-amber-100 text-amber-950 ${
                            lockedRow ? 'blur-sm select-none' : ''
                          }`}
                        >
                          +{toPersianDigits(rec.growthPercent)}٪
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-xs text-slate-600 max-w-xs">
                        <span className={lockedRow ? 'blur-[2px] select-none' : ''}>
                          {rec.visualConditionSummary}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </section>
    </div>
  );
};
