import React, { useMemo, useState } from 'react';
import {
  Calculator,
  CheckCircle2,
  Coins,
  RefreshCw,
  Scale,
  TrendingUp,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import type { InvestorInputs } from '../types/auction';
import { formatMillionToman, formatToman, toPersianDigits } from '../utils/format';
import { calculateInvestorEconomics } from '../utils/pricing';

const DEFAULT_INPUTS: InvestorInputs = {
  travelCostC: 1_800_000,
  monthlyVehiclesM: 50,
  avgBuyersPerReportK: 8,
  vipSubscribersS: 15,
  docCostPerVehicleE: 450_000,
  extraMonthlyRevenueR: 45_000_000,
};

export const InvestorSimulator: React.FC = () => {
  const { state, updateTravelCostC } = useApp();
  const [inputs, setInputs] = useState<InvestorInputs>(() => ({
    ...DEFAULT_INPUTS,
    travelCostC: state.travelCostC,
  }));

  const outputs = useMemo(() => calculateInvestorEconomics(inputs), [inputs]);

  const applyScalePreset = (
    monthlyVehiclesM: number,
    vipSubscribersS: number,
    extraMonthlyRevenueR: number
  ) => {
    setInputs((prev) => ({
      ...prev,
      monthlyVehiclesM,
      vipSubscribersS,
      extraMonthlyRevenueR,
    }));
  };

  const reportsSharePct =
    outputs.totalRevenue > 0 ? Math.round((outputs.reportsRevenue / outputs.totalRevenue) * 100) : 0;
  const vipSharePct =
    outputs.totalRevenue > 0 ? Math.round((outputs.vipRevenue / outputs.totalRevenue) * 100) : 0;
  const extraSharePct = Math.max(0, 100 - reportsSharePct - vipSharePct);

  return (
    <div className="space-y-5">
      {/* Investor Thesis Header */}
      <section className="rounded-3xl bg-slate-900 text-white p-5 sm:p-6 shadow-md border border-slate-800 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 bg-amber-500/20 text-amber-300 border border-amber-400/30 text-[11px] sm:text-xs font-bold px-3 py-1 rounded-full">
              <TrendingUp className="w-3.5 h-3.5 shrink-0" />
              <span>
                مدل «تولید یک‌بار، فروش بی‌نهایت»{' '}
                <span dir="ltr" className="inline-block whitespace-nowrap">
                  (Unit Economics)
                </span>
              </span>
            </div>
            <h2 className="text-lg sm:text-2xl font-extrabold">
              شبیه‌ساز درآمدی و مالی سرمایه‌گذار
            </h2>
          </div>

          <button
            type="button"
            onClick={() => setInputs(DEFAULT_INPUTS)}
            className="inline-flex items-center gap-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold px-3 py-2 rounded-xl border border-slate-700 cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>بازنشانی پیش‌فرض پایلوت</span>
          </button>
        </div>

        {/* Scale Presets */}
        <div className="flex flex-wrap items-center gap-2 pt-1">
          <span className="text-xs text-slate-400">سناریوی مقیاس‌پذیری:</span>
          <button
            type="button"
            onClick={() => applyScalePreset(50, 15, 45_000_000)}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold border cursor-pointer transition-colors ${
              inputs.monthlyVehiclesM === 50
                ? 'bg-amber-500 text-slate-950 border-amber-400'
                : 'bg-slate-800 text-slate-200 border-slate-700 hover:bg-slate-700'
            }`}
          >
            پایلوت یک شهر (۵۰ خودرو)
          </button>
          <button
            type="button"
            onClick={() => applyScalePreset(250, 40, 135_000_000)}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold border cursor-pointer transition-colors ${
              inputs.monthlyVehiclesM === 250
                ? 'bg-amber-500 text-slate-950 border-amber-400'
                : 'bg-slate-800 text-slate-200 border-slate-700 hover:bg-slate-700'
            }`}
          >
            فاز استانی (۲۵۰ خودرو)
          </button>
          <button
            type="button"
            onClick={() => applyScalePreset(1000, 100, 450_000_000)}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold border cursor-pointer transition-colors ${
              inputs.monthlyVehiclesM === 1000
                ? 'bg-amber-500 text-slate-950 border-amber-400'
                : 'bg-slate-800 text-slate-200 border-slate-700 hover:bg-slate-700'
            }`}
          >
            مقیاس کشوری (۱,۰۰۰ خودرو)
          </button>
        </div>
      </section>

      {/* Main Split: Sliders + Live KPI Outputs */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Sliders Panel */}
        <div className="lg:col-span-6 bg-white rounded-3xl border border-slate-200 p-5 shadow-sm space-y-5">
          <h3 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
            <Calculator className="w-4 h-4 text-amber-600" />
            <span>متغیرهای مدل اقتصادی</span>
          </h3>

          {/* C: Travel Cost */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <label className="font-bold text-slate-800">
                هزینه رفت‌وآمد و وقت مشتری (C)
              </label>
              <span className="font-extrabold text-amber-700">{formatToman(inputs.travelCostC)}</span>
            </div>
            <input
              type="range"
              min={800_000}
              max={4_000_000}
              step={100_000}
              value={inputs.travelCostC}
              onChange={(e) =>
                setInputs((p) => ({ ...p, travelCostC: Number(e.target.value) }))
              }
              className="w-full didban-range cursor-pointer"
            />
            <div className="flex items-center justify-between text-[11px] text-slate-500">
              <span>۸۰۰ هزار</span>
              {inputs.travelCostC === state.travelCostC ? (
                <span className="text-emerald-700 font-bold">فعال در ویترین فعلی ✓</span>
              ) : (
                <button
                  type="button"
                  onClick={() => updateTravelCostC(inputs.travelCostC)}
                  className="text-indigo-700 font-bold hover:underline cursor-pointer"
                >
                  اعمال روی قیمت‌گذاری زنده ویترین
                </button>
              )}
              <span>۴ میلیون</span>
            </div>
          </div>

          {/* M: Monthly Vehicles */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <label className="font-bold text-slate-800">تعداد خودروهای ماهانه (M)</label>
              <span className="font-extrabold text-amber-700">
                {toPersianDigits(inputs.monthlyVehiclesM)} خودرو
              </span>
            </div>
            <input
              type="range"
              min={50}
              max={1000}
              step={10}
              value={inputs.monthlyVehiclesM}
              onChange={(e) =>
                setInputs((p) => ({ ...p, monthlyVehiclesM: Number(e.target.value) }))
              }
              className="w-full didban-range cursor-pointer"
            />
            <div className="flex justify-between text-[11px] text-slate-500">
              <span>۵۰ (پایلوت)</span>
              <span>۵۰۰</span>
              <span>۱,۰۰۰ (کشوری)</span>
            </div>
          </div>

          {/* K: Avg Buyers Per Report */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <label className="font-bold text-slate-800">میانگین خریدار هر گزارش (K)</label>
              <span className="font-extrabold text-amber-700">
                {toPersianDigits(inputs.avgBuyersPerReportK)} خریدار
              </span>
            </div>
            <input
              type="range"
              min={1}
              max={25}
              step={0.5}
              value={inputs.avgBuyersPerReportK}
              onChange={(e) =>
                setInputs((p) => ({ ...p, avgBuyersPerReportK: Number(e.target.value) }))
              }
              className="w-full didban-range cursor-pointer"
            />
            <div className="flex justify-between text-[11px] text-slate-500">
              <span>۱ خریدار</span>
              <span>۱۲ خریدار</span>
              <span>۲۵ خریدار</span>
            </div>
          </div>

          {/* S: VIP Subscribers */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <label className="font-bold text-slate-800">تعداد مشترکین VIP ماهانه (S)</label>
              <span className="font-extrabold text-amber-700">
                {toPersianDigits(inputs.vipSubscribersS)} مشترک
              </span>
            </div>
            <input
              type="range"
              min={0}
              max={300}
              step={5}
              value={inputs.vipSubscribersS}
              onChange={(e) =>
                setInputs((p) => ({ ...p, vipSubscribersS: Number(e.target.value) }))
              }
              className="w-full didban-range cursor-pointer"
            />
            <div className="flex justify-between text-[11px] text-slate-500">
              <span>۰</span>
              <span>۱۵۰</span>
              <span>۳۰۰</span>
            </div>
          </div>

          {/* E: Documentation Cost Per Vehicle */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <label className="font-bold text-slate-800">
                هزینه مستندسازی هر خودرو (E)
              </label>
              <span className="font-extrabold text-rose-700">
                {formatToman(inputs.docCostPerVehicleE)}
              </span>
            </div>
            <input
              type="range"
              min={150_000}
              max={1_500_000}
              step={50_000}
              value={inputs.docCostPerVehicleE}
              onChange={(e) =>
                setInputs((p) => ({ ...p, docCostPerVehicleE: Number(e.target.value) }))
              }
              className="w-full didban-range cursor-pointer"
            />
            <div className="flex justify-between text-[11px] text-slate-500">
              <span>۱۵۰ هزار</span>
              <span>۸۰۰ هزار</span>
              <span>۱.۵ میلیون</span>
            </div>
          </div>

          {/* R_extra: Ancillary Monthly Revenue */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <label className="font-bold text-slate-800">
                درآمد جانبی ماهانه — ستاد، ویدئو، خدمات ترخیص (R_extra)
              </label>
              <span className="font-extrabold text-emerald-700 shrink-0 whitespace-nowrap">
                {formatMillionToman(inputs.extraMonthlyRevenueR)}
              </span>
            </div>
            <input
              type="range"
              min={0}
              max={600_000_000}
              step={5_000_000}
              value={inputs.extraMonthlyRevenueR}
              onChange={(e) =>
                setInputs((p) => ({ ...p, extraMonthlyRevenueR: Number(e.target.value) }))
              }
              className="w-full didban-range cursor-pointer"
            />
            <div className="flex justify-between text-[11px] text-slate-500">
              <span>۰</span>
              <span>۳۰۰ میلیون</span>
              <span>۶۰۰ میلیون</span>
            </div>
          </div>
        </div>

        {/* Outputs & Formulas Panel */}
        <div className="lg:col-span-6 space-y-4">
          {/* Primary Net Profit Hero Card */}
          <div
            className={`rounded-3xl p-5 shadow-md border ${
              outputs.netMonthlyProfit >= 0
                ? 'bg-emerald-950 text-white border-emerald-800'
                : 'bg-rose-950 text-white border-rose-800'
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="text-xs text-slate-300 font-semibold">سود خالص ماهانه (Profit)</span>
              <span
                className={`text-xs font-extrabold px-2.5 py-1 rounded-full ${
                  outputs.grossMarginPercent >= 85
                    ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/30'
                    : 'bg-amber-500/20 text-amber-300'
                }`}
              >
                حاشیه سود:{' '}
                <span dir="ltr" className="inline-block">
                  {outputs.grossMarginPercent < 0
                    ? `\u200e−${toPersianDigits(Math.abs(outputs.grossMarginPercent))}`
                    : toPersianDigits(outputs.grossMarginPercent)}
                  ٪
                </span>
              </span>
            </div>
            {(() => {
              const formattedMillion = formatMillionToman(outputs.netMonthlyProfit);
              const millionParts = formattedMillion.match(/^(\u200e−)?(\S+)\s+(.+)$/);
              const formattedExact = formatToman(outputs.netMonthlyProfit);
              const exactParts = formattedExact.match(/^(\u200e−)?(\S+)\s+(.+)$/);
              return (
                <>
                  <div
                    className={`text-2xl sm:text-3xl font-extrabold mt-2 ${
                      outputs.netMonthlyProfit >= 0 ? 'text-amber-400' : 'text-rose-200'
                    }`}
                  >
                    {millionParts ? (
                      <>
                        <span dir="ltr" className="inline-block">
                          {millionParts[1] ?? ''}
                          {millionParts[2]}
                        </span>{' '}
                        {millionParts[3]}
                      </>
                    ) : (
                      formattedMillion
                    )}
                  </div>
                  <div className="text-xs text-slate-300 mt-1">
                    دقیق:{' '}
                    {exactParts ? (
                      <>
                        <span dir="ltr" className="inline-block">
                          {exactParts[1] ?? ''}
                          {exactParts[2]}
                        </span>{' '}
                        {exactParts[3]}
                      </>
                    ) : (
                      formattedExact
                    )}
                  </div>
                </>
              );
            })()}

            <div className="grid grid-cols-2 gap-3 mt-4 pt-3 border-t border-white/10 text-xs">
              <div>
                <div className="text-slate-400">درآمد ناخالص کل ماهانه</div>
                <div className="font-extrabold text-white mt-0.5">
                  {formatMillionToman(outputs.totalRevenue)}
                </div>
              </div>
              <div>
                <div className="text-slate-400">
                  کل هزینه مستندسازی{' '}
                  <span className="inline-block whitespace-nowrap">
                    (<span dir="ltr">E_total = M × E</span>)
                  </span>
                </div>
                <div className="font-extrabold text-rose-300 mt-0.5">
                  {formatMillionToman(outputs.totalDocCostEtotal)}
                </div>
              </div>
            </div>
          </div>

          {/* Suggested Pricing Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="bg-white rounded-2xl border border-slate-200 p-3.5 shadow-sm">
              <div className="text-[11px] text-slate-500">قیمت گزارش تکی (P₁)</div>
              <div className="text-sm sm:text-base font-extrabold text-slate-900 mt-1">
                {formatToman(outputs.singleReportPriceP1)}
              </div>
              <div className="text-[10px] text-slate-400 mt-1">
                <span dir="ltr">0.25 × C</span> (و پلکانی <span dir="ltr">0.0002 × V</span>)
              </div>
            </div>

            <div className="bg-white rounded-2xl border border-slate-200 p-3.5 shadow-sm">
              <div className="text-[11px] text-slate-500">نمونه پکیج ۳ خودرو (P_pack)</div>
              <div className="text-sm sm:text-base font-extrabold text-slate-900 mt-1">
                {formatToman(outputs.packPriceSample3Cars)}
              </div>
              <div className="text-[10px] text-slate-400 mt-1">
                <span dir="ltr">P₁ × 3 × 0.4</span> (۶۰٪ تخفیف)
              </div>
            </div>

            <div className="bg-white rounded-2xl border border-slate-200 p-3.5 shadow-sm">
              <div className="text-[11px] text-slate-500">اشتراک ماهانه VIP (P_sub)</div>
              <div className="text-sm sm:text-base font-extrabold text-amber-700 mt-1">
                {formatToman(outputs.vipSubscriptionPricePsub)}
              </div>
              <div className="text-[10px] text-slate-400 mt-1">
                <span dir="ltr">P₁ × M × 0.15</span> (
                {toPersianDigits(Number((inputs.monthlyVehiclesM * 0.15).toFixed(1)))} گزارش)
              </div>
            </div>
          </div>

          {/* Break-even Card */}
          <div className="bg-white rounded-3xl border border-slate-200 p-4 shadow-sm space-y-3">
            <h4 className="text-sm font-extrabold text-slate-900 flex items-center gap-2">
              <Scale className="w-4 h-4 text-amber-600" />
              <span>تحلیل نقطه سر به سر (Break-Even Point)</span>
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div className="bg-slate-50 rounded-2xl p-3 border border-slate-200">
                <div className="text-slate-500">نقطه سر به سر (فقط فروش تکی)</div>
                <div className="text-base font-extrabold text-slate-900 mt-1">
                  {toPersianDigits(outputs.breakEvenBuyersPerCarReportOnly)} خریدار به ازای هر خودرو
                </div>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  معادل {toPersianDigits(outputs.breakEvenTotalReportsCount)} گزارش تکی در کل ماه
                </p>
              </div>
              <div className="bg-emerald-50 rounded-2xl p-3 border border-emerald-200">
                <div className="text-emerald-800">پس از کسر VIP و درآمد جانبی</div>
                <div className="text-base font-extrabold text-emerald-950 mt-1">
                  {outputs.breakEvenRemainingBuyersAfterVipAndExtra === 0
                    ? 'سودآور حتی با ۰ فروش تکی!'
                    : `${toPersianDigits(outputs.breakEvenRemainingBuyersAfterVipAndExtra)} خریدار در هر خودرو`}
                </div>
                <p className="text-[11px] text-emerald-800 mt-0.5">
                  درآمد اشتراک اول ماه هزینه‌ها را پوشش می‌دهد
                </p>
              </div>
            </div>
          </div>

          {/* Revenue Breakdown Bar */}
          <div className="bg-white rounded-3xl border border-slate-200 p-4 shadow-sm space-y-3">
            <div className="flex items-center justify-between text-xs">
              <span className="font-extrabold text-slate-900 flex items-center gap-1.5">
                <Coins className="w-4 h-4 text-amber-600" />
                <span>ترکیب درآمدهای ماهانه</span>
              </span>
              <span className="text-slate-500">جمع: {formatMillionToman(outputs.totalRevenue)}</span>
            </div>

            <div className="w-full h-4 rounded-full overflow-hidden bg-slate-100 flex">
              <div
                style={{ width: `${reportsSharePct}%` }}
                className="bg-slate-900 h-full"
                title="فروش گزارش تکی"
              />
              <div
                style={{ width: `${vipSharePct}%` }}
                className="bg-amber-500 h-full"
                title="اشتراک VIP"
              />
              <div
                style={{ width: `${extraSharePct}%` }}
                className="bg-emerald-500 h-full"
                title="درآمدهای جانبی"
              />
            </div>

            <div className="grid grid-cols-3 gap-2 text-[11px]">
              <div className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-slate-900 shrink-0" />
                <span className="text-slate-600 truncate">
                  گزارش ({toPersianDigits(reportsSharePct)}٪)
                </span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-amber-500 shrink-0" />
                <span className="text-slate-600 truncate">
                  VIP ({toPersianDigits(vipSharePct)}٪)
                </span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 shrink-0" />
                <span className="text-slate-600 truncate">
                  جانبی ({toPersianDigits(extraSharePct)}٪)
                </span>
              </div>
            </div>

            <div className="text-[11px] text-slate-500 bg-slate-50 rounded-xl p-2.5 flex flex-wrap items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>فرمول دقیق سود:</span>
              <span dir="ltr" className="font-mono font-semibold text-slate-700">
                (M × K × P₁) + (S × P_sub) + R_extra - (M × E)
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
