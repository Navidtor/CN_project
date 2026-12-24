import React, { useMemo, useRef, useState } from 'react';
import {
  BarChart3,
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

const MAX_CURVE_K = 25;

function calcPct(value: number, min: number, max: number): string {
  if (max <= min) return '0%';
  const ratio = Math.max(0, Math.min(1, (value - min) / (max - min)));
  return `${(ratio * 100).toFixed(2)}%`;
}

function formatCompactChartToman(amount: number): string {
  const safe = Number.isFinite(amount) ? amount : 0;
  const abs = Math.abs(safe);
  const sign = safe < 0 ? '\u200e−' : '';
  if (abs >= 1_000_000_000) {
    const b = (abs / 1_000_000_000).toFixed(1).replace(/\.0$/, '');
    return `${sign}${toPersianDigits(b)} م.د`;
  }
  if (abs >= 1_000_000) {
    const m = Math.round(abs / 1_000_000);
    return `${sign}${toPersianDigits(m)} م`;
  }
  if (abs === 0) return '۰';
  return `${sign}${toPersianDigits(Math.round(abs / 1_000))} ه`;
}

export const InvestorSimulator: React.FC = () => {
  const { state, updateTravelCostC } = useApp();
  const [inputs, setInputs] = useState<InvestorInputs>(() => ({
    ...DEFAULT_INPUTS,
    travelCostC: state.travelCostC,
  }));
  const [hoverK, setHoverK] = useState<number | null>(null);
  const curveHitRef = useRef<SVGRectElement | null>(null);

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

  // Break-Even & Profit Scaling Curve Geometry (viewBox="0 0 560 220", dir="ltr")
  const curveGeo = useMemo(() => {
    const W = 560;
    const H = 220;
    const padLeft = 58;
    const padRight = 18;
    const padTop = 20;
    const padBottom = 34;
    const plotW = W - padLeft - padRight;
    const plotH = H - padTop - padBottom;

    const slope = inputs.monthlyVehiclesM * outputs.singleReportPriceP1;
    const fixedRev = outputs.vipRevenue + outputs.extraRevenue;
    const cost = outputs.totalDocCostEtotal;

    const totalRevAt = (k: number) => slope * k + fixedRev;
    const reportOnlyAt = (k: number) => slope * k;

    const rawMax = Math.max(totalRevAt(MAX_CURVE_K), cost * 1.15, 1_000_000);
    const yMax = rawMax * 1.08;

    const kToX = (k: number) => padLeft + (Math.max(0, Math.min(MAX_CURVE_K, k)) / MAX_CURVE_K) * plotW;
    const valToY = (v: number) =>
      padTop + plotH - (Math.max(0, Math.min(yMax, v)) / yMax) * plotH;

    const yCost = valToY(cost);
    const yRev0 = valToY(totalRevAt(0));
    const yRevMax = valToY(totalRevAt(MAX_CURVE_K));
    const yRep0 = valToY(0);
    const yRepMax = valToY(reportOnlyAt(MAX_CURVE_K));

    let kCross: number;
    if (fixedRev >= cost) {
      kCross = 0;
    } else if (slope > 0) {
      kCross = (cost - fixedRev) / slope;
    } else {
      kCross = MAX_CURVE_K + 1;
    }

    let lossPoints = '';
    let profitPoints = '';
    if (kCross <= 0) {
      profitPoints = `${kToX(0)},${yCost} ${kToX(0)},${yRev0} ${kToX(MAX_CURVE_K)},${yRevMax} ${kToX(MAX_CURVE_K)},${yCost}`;
    } else if (kCross >= MAX_CURVE_K) {
      lossPoints = `${kToX(0)},${yCost} ${kToX(0)},${yRev0} ${kToX(MAX_CURVE_K)},${yRevMax} ${kToX(MAX_CURVE_K)},${yCost}`;
    } else {
      const xCross = kToX(kCross);
      lossPoints = `${kToX(0)},${yCost} ${kToX(0)},${yRev0} ${xCross},${yCost}`;
      profitPoints = `${xCross},${yCost} ${kToX(MAX_CURVE_K)},${yRevMax} ${kToX(MAX_CURVE_K)},${yCost}`;
    }

    const yTicks = [0, 0.33, 0.66, 1].map((t) => ({
      y: padTop + plotH - t * plotH,
      label: formatCompactChartToman(yMax * t),
    }));

    const xTicks = [0, 5, 10, 15, 20, 25].map((k) => ({
      k,
      x: kToX(k),
      label: toPersianDigits(k),
    }));

    return {
      W,
      H,
      padLeft,
      padTop,
      plotW,
      plotH,
      yMax,
      cost,
      slope,
      fixedRev,
      kCross,
      yCost,
      yRev0,
      yRevMax,
      yRep0,
      yRepMax,
      lossPoints,
      profitPoints,
      kToX,
      valToY,
      totalRevAt,
      yTicks,
      xTicks,
    };
  }, [inputs.monthlyVehiclesM, outputs.singleReportPriceP1, outputs.vipRevenue, outputs.extraRevenue, outputs.totalDocCostEtotal]);

  // 5-Column Revenue-to-Profit Waterfall Bridge Geometry (viewBox="0 0 520 180", dir="ltr")
  const waterfallGeo = useMemo(() => {
    const W = 520;
    const H = 180;
    const padLeft = 18;
    const padRight = 18;
    const padTop = 24;
    const padBottom = 38;
    const plotW = W - padLeft - padRight;
    const plotH = H - padTop - padBottom;

    const r1 = outputs.reportsRevenue;
    const r2 = r1 + outputs.vipRevenue;
    const r3 = outputs.totalRevenue;
    const net = outputs.netMonthlyProfit;

    const vMax = Math.max(r3, outputs.totalDocCostEtotal, 1_000_000) * 1.18;
    const vMin = Math.min(0, net) * 1.2;
    const range = Math.max(1, vMax - vMin);
    const valToY = (v: number) => padTop + ((vMax - v) / range) * plotH;
    const yZero = valToY(0);

    const colCount = 5;
    const slotW = plotW / colCount;
    const barW = Math.min(54, slotW * 0.56);

    const rawCols = [
      {
        id: 'reports',
        label: '+ فروش گزارش',
        start: 0,
        end: r1,
        delta: r1,
        fill: 'var(--brand-primary)',
        textColor: 'var(--ink-primary)',
      },
      {
        id: 'vip',
        label: '+ اشتراک VIP',
        start: r1,
        end: r2,
        delta: outputs.vipRevenue,
        fill: 'var(--cta-ochre)',
        textColor: 'var(--cta-text-link)',
      },
      {
        id: 'extra',
        label: '+ درآمد جانبی',
        start: r2,
        end: r3,
        delta: outputs.extraRevenue,
        fill: 'var(--ok-ink)',
        textColor: 'var(--ok-ink)',
      },
      {
        id: 'cost',
        label: '− هزینه مستندسازی',
        start: r3,
        end: net,
        delta: -outputs.totalDocCostEtotal,
        fill: 'var(--urgent-bg)',
        textColor: 'var(--urgent-bg)',
      },
      {
        id: 'profit',
        label: '= سود خالص',
        start: 0,
        end: net,
        delta: net,
        fill: net >= 0 ? 'var(--ok-ink)' : 'var(--urgent-bg)',
        textColor: net >= 0 ? 'var(--ok-ink)' : 'var(--urgent-bg)',
      },
    ];

    const cols = rawCols.map((c, idx) => {
      const centerX = padLeft + slotW * idx + slotW / 2;
      const x = centerX - barW / 2;
      const yTop = valToY(Math.max(c.start, c.end));
      const yBot = valToY(Math.min(c.start, c.end));
      const h = Math.max(3, yBot - yTop);
      const isNegativeBar = c.id === 'profit' && net < 0;
      return {
        ...c,
        centerX,
        x,
        yTop,
        yBot,
        h,
        isNegativeBar,
        yEnd: valToY(c.end),
        valueLabel: formatCompactChartToman(c.delta),
      };
    });

    const connectors = [0, 1, 2, 3].map((i) => ({
      x1: cols[i].x + barW,
      x2: cols[i + 1].x,
      y: cols[i].yEnd,
    }));

    return { W, H, padLeft, padRight, yZero, barW, cols, connectors };
  }, [outputs]);

  const handleCurvePointer = (clientX: number) => {
    const rect = curveHitRef.current?.getBoundingClientRect();
    if (!rect || rect.width <= 0) return;
    const ratio = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
    const snapped = Math.round(ratio * MAX_CURVE_K * 2) / 2;
    setHoverK(Math.max(0, Math.min(MAX_CURVE_K, snapped)));
  };

  const activeTooltipK = hoverK;
  const tooltipData = useMemo(() => {
    if (activeTooltipK === null) return null;
    const rev = Math.round(curveGeo.totalRevAt(activeTooltipK));
    const profit = rev - curveGeo.cost;
    const leftPctRaw = (curveGeo.kToX(activeTooltipK) / curveGeo.W) * 100;
    const leftPct = Math.min(92, Math.max(8, leftPctRaw));
    return {
      k: activeTooltipK,
      rev,
      cost: curveGeo.cost,
      profit,
      leftPct,
    };
  }, [activeTooltipK, curveGeo]);

  return (
    <div className="space-y-5">
      {/* Investor Thesis Header */}
      <section className="surface-dark hero-specular rounded-3xl bg-[var(--surface-z2)] text-[var(--ink-primary)] p-5 sm:p-6 border border-[var(--border-z2)] shadow-[var(--shadow-z2)] space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 bg-[var(--cta-ochre)]/16 text-[var(--vip-gold)] border border-[var(--cta-ochre)]/35 text-[11px] sm:text-xs font-bold px-3 py-1 rounded-full">
              <TrendingUp className="w-3.5 h-3.5 shrink-0" />
              <span>
                مدل «تولید یک‌بار، فروش بی‌نهایت»{' '}
                <bdi dir="ltr" className="inline-block whitespace-nowrap">
                  (Unit Economics)
                </bdi>
              </span>
            </div>
            <h2 className="text-lg sm:text-2xl font-extrabold text-[var(--ink-primary)]">
              شبیه‌ساز درآمدی و مالی سرمایه‌گذار
            </h2>
          </div>

          <button
            type="button"
            onClick={() => setInputs(DEFAULT_INPUTS)}
            className="inline-flex items-center gap-1.5 bg-[var(--surface-z3)] hover:brightness-110 text-[var(--ink-primary)] text-xs font-bold px-3 py-2 rounded-xl border border-[var(--border-z3)] transition-transform duration-[var(--duration-press)] active:scale-[0.97] cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>بازنشانی پیش‌فرض پایلوت</span>
          </button>
        </div>

        {/* Scale Presets */}
        <div className="flex flex-wrap items-center gap-2 pt-1">
          <span className="text-xs text-[var(--ink-muted)]">سناریوی مقیاس‌پذیری:</span>
          <button
            type="button"
            onClick={() => applyScalePreset(50, 15, 45_000_000)}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold border cursor-pointer transition-colors duration-[var(--duration-micro)] active:scale-[0.97] num-stable ${
              inputs.monthlyVehiclesM === 50
                ? 'bg-[var(--cta-ochre)] text-[var(--cta-ink)] border-[var(--cta-ochre)]'
                : 'bg-[var(--surface-z3)] text-[var(--ink-secondary)] border-[var(--border-z2)] hover:text-[var(--ink-primary)]'
            }`}
          >
            پایلوت یک شهر (۵۰ خودرو)
          </button>
          <button
            type="button"
            onClick={() => applyScalePreset(250, 40, 135_000_000)}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold border cursor-pointer transition-colors duration-[var(--duration-micro)] active:scale-[0.97] num-stable ${
              inputs.monthlyVehiclesM === 250
                ? 'bg-[var(--cta-ochre)] text-[var(--cta-ink)] border-[var(--cta-ochre)]'
                : 'bg-[var(--surface-z3)] text-[var(--ink-secondary)] border-[var(--border-z2)] hover:text-[var(--ink-primary)]'
            }`}
          >
            فاز استانی (۲۵۰ خودرو)
          </button>
          <button
            type="button"
            onClick={() => applyScalePreset(1000, 100, 450_000_000)}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold border cursor-pointer transition-colors duration-[var(--duration-micro)] active:scale-[0.97] num-stable ${
              inputs.monthlyVehiclesM === 1000
                ? 'bg-[var(--cta-ochre)] text-[var(--cta-ink)] border-[var(--cta-ochre)]'
                : 'bg-[var(--surface-z3)] text-[var(--ink-secondary)] border-[var(--border-z2)] hover:text-[var(--ink-primary)]'
            }`}
          >
            مقیاس کشوری (۱,۰۰۰ خودرو)
          </button>
        </div>
      </section>

      {/* Main Split: Sliders + Live KPI Outputs */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Sliders Panel (Exactly 6 role="slider" inputs in order [C, M, K, S, E, R_extra]) */}
        <div className="lg:col-span-6 surface-z2 rounded-3xl p-5 space-y-4">
          <h3 className="text-base font-extrabold text-[var(--ink-primary)] flex items-center gap-2">
            <Calculator className="w-4 h-4 text-[var(--cta-text-link)]" />
            <span>متغیرهای مدل اقتصادی</span>
          </h3>

          {/* 1. C: Travel Cost */}
          <div className="space-y-1">
            <div className="flex items-center justify-between gap-2 text-xs">
              <label htmlFor="slider-travel-c" className="font-bold text-[var(--ink-primary)]">
                هزینه رفت‌وآمد و وقت مشتری (C)
              </label>
              <span className="font-extrabold text-[var(--cta-text-link)] num-stable shrink-0">
                {formatToman(inputs.travelCostC)}
              </span>
            </div>
            <input
              id="slider-travel-c"
              type="range"
              min={800_000}
              max={4_000_000}
              step={100_000}
              value={inputs.travelCostC}
              onChange={(e) =>
                setInputs((p) => ({ ...p, travelCostC: Number(e.target.value) }))
              }
              style={
                {
                  '--slider-pct': calcPct(inputs.travelCostC, 800_000, 4_000_000),
                  '--range-pct': calcPct(inputs.travelCostC, 800_000, 4_000_000),
                  '--slider-fill': 'var(--cta-ochre)',
                } as React.CSSProperties
              }
              className="didban-range"
            />
            <div className="flex items-center justify-between text-[11px] text-[var(--ink-muted)] num-stable">
              <span>۸۰۰ هزار</span>
              {inputs.travelCostC === state.travelCostC ? (
                <span className="text-[var(--ok-ink)] font-bold">فعال در ویترین فعلی ✓</span>
              ) : (
                <button
                  type="button"
                  onClick={() => updateTravelCostC(inputs.travelCostC)}
                  className="text-[var(--brand-primary)] font-bold hover:underline cursor-pointer"
                >
                  اعمال روی قیمت‌گذاری زنده ویترین
                </button>
              )}
              <span>۴ میلیون</span>
            </div>
          </div>

          {/* 2. M: Monthly Vehicles */}
          <div className="space-y-1">
            <div className="flex items-center justify-between gap-2 text-xs">
              <label htmlFor="slider-monthly-m" className="font-bold text-[var(--ink-primary)]">
                تعداد خودروهای ماهانه (M)
              </label>
              <span className="font-extrabold text-[var(--brand-primary)] num-stable shrink-0">
                {toPersianDigits(inputs.monthlyVehiclesM)} خودرو
              </span>
            </div>
            <input
              id="slider-monthly-m"
              type="range"
              min={50}
              max={1000}
              step={10}
              value={inputs.monthlyVehiclesM}
              onChange={(e) =>
                setInputs((p) => ({ ...p, monthlyVehiclesM: Number(e.target.value) }))
              }
              style={
                {
                  '--slider-pct': calcPct(inputs.monthlyVehiclesM, 50, 1000),
                  '--range-pct': calcPct(inputs.monthlyVehiclesM, 50, 1000),
                  '--slider-fill': 'var(--brand-primary)',
                } as React.CSSProperties
              }
              className="didban-range"
            />
            <div className="flex justify-between text-[11px] text-[var(--ink-muted)] num-stable">
              <span>۵۰ (پایلوت)</span>
              <span>۵۰۰</span>
              <span>۱,۰۰۰ (کشوری)</span>
            </div>
          </div>

          {/* 3. K: Avg Buyers Per Report */}
          <div className="space-y-1">
            <div className="flex items-center justify-between gap-2 text-xs">
              <label htmlFor="slider-buyers-k" className="font-bold text-[var(--ink-primary)]">
                میانگین خریدار هر گزارش (K)
              </label>
              <span className="font-extrabold text-[var(--cta-text-link)] num-stable shrink-0">
                {toPersianDigits(inputs.avgBuyersPerReportK)} خریدار
              </span>
            </div>
            <input
              id="slider-buyers-k"
              type="range"
              min={1}
              max={25}
              step={0.5}
              value={inputs.avgBuyersPerReportK}
              onChange={(e) =>
                setInputs((p) => ({ ...p, avgBuyersPerReportK: Number(e.target.value) }))
              }
              style={
                {
                  '--slider-pct': calcPct(inputs.avgBuyersPerReportK, 1, 25),
                  '--range-pct': calcPct(inputs.avgBuyersPerReportK, 1, 25),
                  '--slider-fill': 'var(--cta-ochre)',
                } as React.CSSProperties
              }
              className="didban-range"
            />
            <div className="flex justify-between text-[11px] text-[var(--ink-muted)] num-stable">
              <span>۱ خریدار</span>
              <span>۱۲ خریدار</span>
              <span>۲۵ خریدار</span>
            </div>
          </div>

          {/* 4. S: VIP Subscribers */}
          <div className="space-y-1">
            <div className="flex items-center justify-between gap-2 text-xs">
              <label htmlFor="slider-vip-s" className="font-bold text-[var(--ink-primary)]">
                تعداد مشترکین VIP ماهانه (S)
              </label>
              <span className="font-extrabold text-[var(--cta-text-link)] num-stable shrink-0">
                {toPersianDigits(inputs.vipSubscribersS)} مشترک
              </span>
            </div>
            <input
              id="slider-vip-s"
              type="range"
              min={0}
              max={300}
              step={5}
              value={inputs.vipSubscribersS}
              onChange={(e) =>
                setInputs((p) => ({ ...p, vipSubscribersS: Number(e.target.value) }))
              }
              style={
                {
                  '--slider-pct': calcPct(inputs.vipSubscribersS, 0, 300),
                  '--range-pct': calcPct(inputs.vipSubscribersS, 0, 300),
                  '--slider-fill': 'var(--cta-ochre)',
                } as React.CSSProperties
              }
              className="didban-range"
            />
            <div className="flex justify-between text-[11px] text-[var(--ink-muted)] num-stable">
              <span>۰</span>
              <span>۱۵۰</span>
              <span>۳۰۰</span>
            </div>
          </div>

          {/* 5. E: Documentation Cost Per Vehicle */}
          <div className="space-y-1">
            <div className="flex items-center justify-between gap-2 text-xs">
              <label htmlFor="slider-doc-e" className="font-bold text-[var(--ink-primary)]">
                هزینه مستندسازی هر خودرو (E)
              </label>
              <span className="font-extrabold text-[var(--urgent-bg)] num-stable shrink-0">
                {formatToman(inputs.docCostPerVehicleE)}
              </span>
            </div>
            <input
              id="slider-doc-e"
              type="range"
              min={150_000}
              max={1_500_000}
              step={50_000}
              value={inputs.docCostPerVehicleE}
              onChange={(e) =>
                setInputs((p) => ({ ...p, docCostPerVehicleE: Number(e.target.value) }))
              }
              style={
                {
                  '--slider-pct': calcPct(inputs.docCostPerVehicleE, 150_000, 1_500_000),
                  '--range-pct': calcPct(inputs.docCostPerVehicleE, 150_000, 1_500_000),
                  '--slider-fill': 'var(--urgent-bg)',
                } as React.CSSProperties
              }
              className="didban-range"
            />
            <div className="flex justify-between text-[11px] text-[var(--ink-muted)] num-stable">
              <span>۱۵۰ هزار</span>
              <span>۸۰۰ هزار</span>
              <span>۱.۵ میلیون</span>
            </div>
          </div>

          {/* 6. R_extra: Ancillary Monthly Revenue */}
          <div className="space-y-1">
            <div className="flex items-center justify-between gap-2 text-xs">
              <label htmlFor="slider-extra-r" className="font-bold text-[var(--ink-primary)]">
                درآمد جانبی ماهانه — ستاد، ویدئو، خدمات ترخیص (R_extra)
              </label>
              <span className="font-extrabold text-[var(--ok-ink)] num-stable shrink-0 whitespace-nowrap">
                {formatMillionToman(inputs.extraMonthlyRevenueR)}
              </span>
            </div>
            <input
              id="slider-extra-r"
              type="range"
              min={0}
              max={600_000_000}
              step={5_000_000}
              value={inputs.extraMonthlyRevenueR}
              onChange={(e) =>
                setInputs((p) => ({ ...p, extraMonthlyRevenueR: Number(e.target.value) }))
              }
              style={
                {
                  '--slider-pct': calcPct(inputs.extraMonthlyRevenueR, 0, 600_000_000),
                  '--range-pct': calcPct(inputs.extraMonthlyRevenueR, 0, 600_000_000),
                  '--slider-fill': 'var(--ok-ink)',
                } as React.CSSProperties
              }
              className="didban-range"
            />
            <div className="flex justify-between text-[11px] text-[var(--ink-muted)] num-stable">
              <span>۰</span>
              <span>۳۰۰ میلیون</span>
              <span>۶۰۰ میلیون</span>
            </div>
          </div>
        </div>

        {/* Outputs & Formulas Panel */}
        <div className="lg:col-span-6 space-y-4">
          {/* Primary Net Profit Hero Card (.surface-dark.hero-specular) */}
          <div
            className={`surface-dark hero-specular rounded-3xl p-5 border shadow-[var(--shadow-z2)] ${
              outputs.netMonthlyProfit >= 0
                ? 'bg-[var(--surface-z2)] text-[var(--ink-primary)] border-[var(--border-z2)]'
                : 'bg-[oklch(0.205_0.048_25)] text-[var(--ink-primary)] border-[var(--urgent-bg)]/55'
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs text-[var(--ink-secondary)] font-semibold">
                سود خالص ماهانه (Profit)
              </span>
              <span
                className={`text-xs font-bold px-2.5 py-1 rounded-full num-stable border ${
                  outputs.netMonthlyProfit < 0
                    ? 'bg-[var(--urgent-bg)] text-[var(--urgent-ink)] border-white/15'
                    : outputs.grossMarginPercent >= 85
                      ? 'bg-[var(--ok-bg)] text-[var(--ok-ink)] border-[var(--ok-ink)]/30'
                      : 'bg-[var(--cta-ochre)]/20 text-[var(--vip-gold)] border-[var(--cta-ochre)]/35'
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
                    className={`text-2xl sm:text-3xl font-extrabold mt-2 num-stable ${
                      outputs.netMonthlyProfit >= 0
                        ? 'text-[var(--cta-ochre)]'
                        : 'text-[#ffd0d4]'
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
                  <div className="text-xs text-[var(--ink-secondary)] mt-1 num-stable">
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
                <div className="text-[var(--ink-muted)]">درآمد ناخالص کل ماهانه</div>
                <div className="font-extrabold text-[var(--ink-primary)] mt-0.5 num-stable">
                  {formatMillionToman(outputs.totalRevenue)}
                </div>
              </div>
              <div>
                <div className="text-[var(--ink-muted)]">
                  کل هزینه مستندسازی{' '}
                  <span className="inline-block whitespace-nowrap">
                    (<bdi dir="ltr">E_total = M × E</bdi>)
                  </span>
                </div>
                <div className="font-extrabold text-[#ff9ea4] mt-0.5 num-stable">
                  {formatMillionToman(outputs.totalDocCostEtotal)}
                </div>
              </div>
            </div>
          </div>

          {/* Suggested Pricing Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="surface-z2 rounded-2xl p-3.5">
              <div className="text-[11px] text-[var(--ink-muted)]">قیمت گزارش تکی (P₁)</div>
              <div className="text-sm sm:text-base font-extrabold text-[var(--ink-primary)] mt-1 num-stable">
                {formatToman(outputs.singleReportPriceP1)}
              </div>
              <div className="text-[10px] text-[var(--ink-muted)] mt-1 num-stable">
                <bdi dir="ltr">0.25 × C</bdi> (و پلکانی <bdi dir="ltr">0.0002 × V</bdi>)
              </div>
            </div>

            <div className="surface-z2 rounded-2xl p-3.5">
              <div className="text-[11px] text-[var(--ink-muted)]">نمونه پکیج ۳ خودرو (P_pack)</div>
              <div className="text-sm sm:text-base font-extrabold text-[var(--ink-primary)] mt-1 num-stable">
                {formatToman(outputs.packPriceSample3Cars)}
              </div>
              <div className="text-[10px] text-[var(--ink-muted)] mt-1 num-stable">
                <bdi dir="ltr">P₁ × 3 × 0.4</bdi> (۶۰٪ تخفیف)
              </div>
            </div>

            <div className="surface-z2 rounded-2xl p-3.5">
              <div className="text-[11px] text-[var(--ink-muted)]">اشتراک ماهانه VIP (P_sub)</div>
              <div className="text-sm sm:text-base font-extrabold text-[var(--cta-text-link)] mt-1 num-stable">
                {formatToman(outputs.vipSubscriptionPricePsub)}
              </div>
              <div className="text-[10px] text-[var(--ink-muted)] mt-1 num-stable">
                <bdi dir="ltr">P₁ × M × 0.15</bdi> (
                {toPersianDigits(Number((inputs.monthlyVehiclesM * 0.15).toFixed(1)))} گزارش)
              </div>
            </div>
          </div>

          {/* Break-even Card */}
          <div className="surface-z2 rounded-3xl p-4 space-y-3">
            <h4 className="text-sm font-extrabold text-[var(--ink-primary)] flex items-center gap-2">
              <Scale className="w-4 h-4 text-[var(--cta-text-link)]" />
              <span>تحلیل نقطه سر به سر (Break-Even Point)</span>
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div className="surface-z0 rounded-2xl p-3">
                <div className="text-[var(--ink-muted)]">نقطه سر به سر (فقط فروش تکی)</div>
                <div className="text-base font-extrabold text-[var(--ink-primary)] mt-1 num-stable">
                  {toPersianDigits(outputs.breakEvenBuyersPerCarReportOnly)} خریدار به ازای هر خودرو
                </div>
                <p className="text-[11px] text-[var(--ink-muted)] mt-0.5 num-stable">
                  معادل {toPersianDigits(outputs.breakEvenTotalReportsCount)} گزارش تکی در کل ماه
                </p>
              </div>
              <div className="rounded-2xl p-3 bg-[var(--ok-bg)] border border-[var(--ok-ink)]/25">
                <div className="text-[var(--ok-ink)] font-semibold">پس از کسر VIP و درآمد جانبی</div>
                <div className="text-base font-extrabold text-[var(--ok-ink)] mt-1 num-stable">
                  {outputs.breakEvenRemainingBuyersAfterVipAndExtra === 0
                    ? 'سودآور حتی با ۰ فروش تکی!'
                    : `${toPersianDigits(outputs.breakEvenRemainingBuyersAfterVipAndExtra)} خریدار در هر خودرو`}
                </div>
                <p className="text-[11px] text-[var(--ok-ink)]/85 mt-0.5">
                  درآمد اشتراک اول ماه هزینه‌ها را پوشش می‌دهد
                </p>
              </div>
            </div>
          </div>

          {/* Revenue Breakdown Summary */}
          <div className="surface-z2 rounded-3xl p-4 space-y-3">
            <div className="flex items-center justify-between text-xs">
              <span className="font-extrabold text-[var(--ink-primary)] flex items-center gap-1.5">
                <Coins className="w-4 h-4 text-[var(--cta-text-link)]" />
                <span>ترکیب درآمدهای ماهانه</span>
              </span>
              <span className="text-[var(--ink-muted)] num-stable">
                جمع: {formatMillionToman(outputs.totalRevenue)}
              </span>
            </div>

            <div className="w-full h-3.5 rounded-full overflow-hidden surface-z0 flex">
              <div
                style={{ width: `${reportsSharePct}%` }}
                className="bg-[var(--brand-primary)] h-full transition-[width] duration-[var(--duration-micro)]"
                title="فروش گزارش تکی"
              />
              <div
                style={{ width: `${vipSharePct}%` }}
                className="bg-[var(--cta-ochre)] h-full transition-[width] duration-[var(--duration-micro)]"
                title="اشتراک VIP"
              />
              <div
                style={{ width: `${extraSharePct}%` }}
                className="bg-[var(--ok-ink)] h-full transition-[width] duration-[var(--duration-micro)]"
                title="درآمدهای جانبی"
              />
            </div>

            <div className="grid grid-cols-3 gap-2 text-[11px] num-stable">
              <div className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-[var(--brand-primary)] shrink-0" />
                <span className="text-[var(--ink-secondary)] truncate">
                  گزارش ({toPersianDigits(reportsSharePct)}٪)
                </span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-[var(--cta-ochre)] shrink-0" />
                <span className="text-[var(--ink-secondary)] truncate">
                  VIP ({toPersianDigits(vipSharePct)}٪)
                </span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-[var(--ok-ink)] shrink-0" />
                <span className="text-[var(--ink-secondary)] truncate">
                  جانبی ({toPersianDigits(extraSharePct)}٪)
                </span>
              </div>
            </div>

            <div className="text-[11px] text-[var(--ink-secondary)] surface-z0 rounded-xl p-2.5 flex flex-wrap items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-[var(--ok-ink)] shrink-0" />
              <span>فرمول دقیق سود:</span>
              <bdi dir="ltr" className="font-mono font-semibold text-[var(--ink-primary)]">
                (M × K × P₁) + (S × P_sub) + R_extra - (M × E)
              </bdi>
            </div>
          </div>
        </div>
      </div>

      {/* Visual Storytelling Row: Break-Even Scaling Curve + Revenue-to-Profit Waterfall */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* 1. Break-Even & Profit Scaling Curve (K in [0, 25]) */}
        <section className="lg:col-span-7 surface-z2 rounded-3xl p-4 sm:p-5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-sm sm:text-base font-extrabold text-[var(--ink-primary)] flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-[var(--cta-text-link)]" />
                <span>منحنی نقطه سر به سر و مقیاس‌پذیری سود (K ∈ [۰, ۲۵])</span>
              </h3>
              <p className="text-[11px] text-[var(--ink-muted)] mt-0.5">
                مقایسه درآمد کل با سقف هزینه مستندسازی؛ برای بررسی دقیق روی نمودار اشاره یا لمس کنید.
              </p>
            </div>

            {outputs.breakEvenRemainingBuyersAfterVipAndExtra === 0 && (
              <span className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-bold bg-[var(--vip-bg)] text-[var(--vip-gold)] border border-[var(--vip-gold)]/35 num-stable">
                سودآور از K=۰
              </span>
            )}
          </div>

          <div className="relative surface-z0 rounded-2xl p-2 sm:p-3" dir="ltr">
            <svg
              viewBox={`0 0 ${curveGeo.W} ${curveGeo.H}`}
              direction="ltr"
              className="w-full h-auto block select-none overflow-visible"
              aria-label="نمودار نقطه سر به سر و مقیاس‌پذیری سود"
            >
              <defs>
                <linearGradient id="didban-profit-fill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="var(--ok-ink)" stopOpacity="0.28" />
                  <stop offset="100%" stopColor="var(--ok-ink)" stopOpacity="0.04" />
                </linearGradient>
              </defs>

              {/* Horizontal gridlines */}
              {curveGeo.yTicks.map((tick, idx) => (
                <g key={idx}>
                  <line
                    x1={curveGeo.padLeft}
                    y1={tick.y}
                    x2={curveGeo.padLeft + curveGeo.plotW}
                    y2={tick.y}
                    stroke="var(--ink-muted)"
                    strokeOpacity={0.18}
                    strokeDasharray="3 3"
                  />
                  <text
                    x={curveGeo.padLeft - 6}
                    y={tick.y + 3}
                    textAnchor="end"
                    fill="var(--ink-muted)"
                    fontSize="10"
                    className="num-stable"
                  >
                    {tick.label}
                  </text>
                </g>
              ))}

              {/* X-axis ticks */}
              {curveGeo.xTicks.map((xt) => (
                <g key={xt.k}>
                  <line
                    x1={xt.x}
                    y1={curveGeo.padTop + curveGeo.plotH}
                    x2={xt.x}
                    y2={curveGeo.padTop + curveGeo.plotH + 4}
                    stroke="var(--ink-muted)"
                    strokeOpacity={0.45}
                  />
                  <text
                    x={xt.x}
                    y={curveGeo.padTop + curveGeo.plotH + 17}
                    textAnchor="middle"
                    fill="var(--ink-muted)"
                    fontSize="10"
                    className="num-stable"
                  >
                    {xt.label}
                  </text>
                </g>
              ))}
              <text
                x={curveGeo.padLeft + curveGeo.plotW / 2}
                y={curveGeo.H - 4}
                textAnchor="middle"
                fill="var(--ink-secondary)"
                fontSize="10"
                fontWeight="700"
              >
                K (میانگین خریدار هر گزارش)
              </text>

              {/* Semantic shaded zones */}
              {curveGeo.lossPoints && (
                <polygon
                  points={curveGeo.lossPoints}
                  fill="var(--urgent-bg)"
                  fillOpacity={0.18}
                />
              )}
              {curveGeo.profitPoints && (
                <polygon points={curveGeo.profitPoints} fill="url(#didban-profit-fill)" />
              )}

              {/* Report-Only dashed secondary line (M * K * P1) */}
              <line
                x1={curveGeo.kToX(0)}
                y1={curveGeo.yRep0}
                x2={curveGeo.kToX(MAX_CURVE_K)}
                y2={curveGeo.yRepMax}
                stroke="var(--ink-muted)"
                strokeWidth="1.5"
                strokeDasharray="4 4"
                strokeOpacity={0.75}
              />

              {/* Cost floor dashed line (M * E) */}
              <line
                x1={curveGeo.kToX(0)}
                y1={curveGeo.yCost}
                x2={curveGeo.kToX(MAX_CURVE_K)}
                y2={curveGeo.yCost}
                stroke="var(--urgent-bg)"
                strokeWidth="1.8"
                strokeDasharray="5 4"
              />

              {/* Total Revenue solid curve */}
              <line
                x1={curveGeo.kToX(0)}
                y1={curveGeo.yRev0}
                x2={curveGeo.kToX(MAX_CURVE_K)}
                y2={curveGeo.yRevMax}
                stroke="var(--ok-ink)"
                strokeWidth="2.75"
                strokeLinecap="round"
              />

              {/* Break-Even vertical pin */}
              {curveGeo.kCross <= MAX_CURVE_K && (
                <g>
                  <line
                    x1={curveGeo.kToX(Math.max(0, curveGeo.kCross))}
                    y1={curveGeo.yCost}
                    x2={curveGeo.kToX(Math.max(0, curveGeo.kCross))}
                    y2={curveGeo.padTop + curveGeo.plotH}
                    stroke="var(--cta-ochre)"
                    strokeWidth="1.5"
                    strokeDasharray="3 3"
                  />
                  <circle
                    cx={curveGeo.kToX(Math.max(0, curveGeo.kCross))}
                    cy={curveGeo.yCost}
                    r="4.5"
                    fill="var(--cta-ochre)"
                    stroke="var(--surface-z2)"
                    strokeWidth="1.5"
                  />
                </g>
              )}

              {/* Active K glowing focal marker */}
              {(() => {
                const cx = curveGeo.kToX(inputs.avgBuyersPerReportK);
                const cy = curveGeo.valToY(outputs.totalRevenue);
                return (
                  <g>
                    <line
                      x1={cx}
                      y1={curveGeo.padTop}
                      x2={cx}
                      y2={curveGeo.padTop + curveGeo.plotH}
                      stroke="var(--cta-ochre)"
                      strokeOpacity={0.35}
                      strokeWidth="1"
                    />
                    <circle cx={cx} cy={cy} r="9" fill="var(--cta-ochre)" fillOpacity={0.24} />
                    <circle
                      cx={cx}
                      cy={cy}
                      r="5"
                      fill="var(--cta-ochre)"
                      stroke="var(--surface-z2)"
                      strokeWidth="2"
                    />
                  </g>
                );
              })()}

              {/* Hover vertical crosshair */}
              {tooltipData && (
                <g pointerEvents="none">
                  <line
                    x1={curveGeo.kToX(tooltipData.k)}
                    y1={curveGeo.padTop}
                    x2={curveGeo.kToX(tooltipData.k)}
                    y2={curveGeo.padTop + curveGeo.plotH}
                    stroke="var(--ink-primary)"
                    strokeOpacity={0.45}
                    strokeWidth="1"
                  />
                  <circle
                    cx={curveGeo.kToX(tooltipData.k)}
                    cy={curveGeo.valToY(tooltipData.rev)}
                    r="4.5"
                    fill="var(--ok-ink)"
                    stroke="var(--surface-z3)"
                    strokeWidth="1.5"
                  />
                </g>
              )}

              {/* Transparent pointer/touch hit target (zero role="slider") */}
              <rect
                ref={curveHitRef}
                x={curveGeo.padLeft}
                y={curveGeo.padTop}
                width={curveGeo.plotW}
                height={curveGeo.plotH}
                fill="transparent"
                className="cursor-crosshair"
                onPointerDown={(e) => handleCurvePointer(e.clientX)}
                onPointerMove={(e) => handleCurvePointer(e.clientX)}
                onPointerLeave={() => setHoverK(null)}
              />
            </svg>

            {/* Clamped HTML Persian Overlay Tooltip */}
            {tooltipData && (
              <div
                dir="rtl"
                style={{ left: `${tooltipData.leftPct}%`, transform: 'translateX(-50%)' }}
                className="surface-z3 pointer-events-none absolute top-2 z-20 rounded-xl px-3 py-2 text-[11px] min-w-[168px] space-y-1 transition-[left] duration-75"
              >
                <div className="font-extrabold text-[var(--ink-primary)] border-b border-[var(--border-z2)] pb-1 num-stable">
                  K = {toPersianDigits(tooltipData.k)} خریدار / خودرو
                </div>
                <div className="flex items-center justify-between gap-3 num-stable">
                  <span className="text-[var(--ink-muted)]">درآمد کل:</span>
                  <span className="font-bold text-[var(--ok-ink)]">
                    {formatMillionToman(tooltipData.rev)}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-3 num-stable">
                  <span className="text-[var(--ink-muted)]">هزینه کل:</span>
                  <span className="font-bold text-[var(--urgent-bg)]">
                    {formatMillionToman(tooltipData.cost)}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-3 num-stable">
                  <span className="text-[var(--ink-muted)]">نتیجه:</span>
                  <span
                    className={`font-extrabold ${
                      tooltipData.profit >= 0 ? 'text-[var(--ok-ink)]' : 'text-[var(--urgent-bg)]'
                    }`}
                  >
                    {formatMillionToman(tooltipData.profit)}
                  </span>
                </div>
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-4 text-[11px] text-[var(--ink-secondary)]">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-4 h-0.5 bg-[var(--ok-ink)] inline-block" />
              <span>درآمد کل (گزارش + VIP + جانبی)</span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-4 h-0 border-t-2 border-dashed border-[var(--urgent-bg)] inline-block" />
              <span>کف هزینه مستندسازی (M × E)</span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-4 h-0 border-t-2 border-dashed border-[var(--ink-muted)] inline-block" />
              <span>فقط فروش تکی (M × K × P₁)</span>
            </span>
          </div>
        </section>

        {/* 2. 5-Column Revenue-to-Profit Waterfall Bridge */}
        <section className="lg:col-span-5 surface-z2 rounded-3xl p-4 sm:p-5 space-y-3">
          <div>
            <h3 className="text-sm sm:text-base font-extrabold text-[var(--ink-primary)] flex items-center gap-2">
              <BarChart3 className="w-4 h-4 text-[var(--brand-primary)]" />
              <span>پل آبشاری تبدیل درآمد به سود خالص</span>
            </h3>
            <p className="text-[11px] text-[var(--ink-muted)] mt-0.5">
              سهم هر جریان درآمدی و اثر کسر هزینه مستندسازی بر نتیجه نهایی ماهانه
            </p>
          </div>

          <div className="surface-z0 rounded-2xl p-2 sm:p-3" dir="ltr">
            <svg
              viewBox={`0 0 ${waterfallGeo.W} ${waterfallGeo.H}`}
              direction="ltr"
              className="w-full h-auto block select-none overflow-visible"
              aria-label="نمودار آبشاری درآمد به سود خالص"
            >
              {/* Zero baseline */}
              <line
                x1={waterfallGeo.padLeft}
                y1={waterfallGeo.yZero}
                x2={waterfallGeo.W - waterfallGeo.padRight}
                y2={waterfallGeo.yZero}
                stroke="var(--ink-muted)"
                strokeOpacity={0.35}
                strokeWidth="1"
              />

              {/* 1px dashed step connectors */}
              {waterfallGeo.connectors.map((c, idx) => (
                <line
                  key={idx}
                  x1={c.x1}
                  y1={c.y}
                  x2={c.x2}
                  y2={c.y}
                  stroke="var(--ink-muted)"
                  strokeOpacity={0.55}
                  strokeWidth="1"
                  strokeDasharray="3 3"
                />
              ))}

              {/* 5 Waterfall columns */}
              {waterfallGeo.cols.map((col) => (
                <g key={col.id}>
                  <rect
                    x={col.x}
                    y={col.yTop}
                    width={waterfallGeo.barW}
                    height={col.h}
                    rx="6"
                    fill={col.fill}
                    fillOpacity={col.id === 'profit' ? 0.95 : 0.88}
                  />
                  <text
                    x={col.centerX}
                    y={col.isNegativeBar ? col.yBot + 12 : col.yTop - 6}
                    textAnchor="middle"
                    fill={col.textColor}
                    fontSize="10"
                    fontWeight="700"
                    className="num-stable"
                  >
                    {col.valueLabel}
                  </text>
                  <text
                    x={col.centerX}
                    y={waterfallGeo.H - 12}
                    textAnchor="middle"
                    fill="var(--ink-secondary)"
                    fontSize="9.5"
                    fontWeight="600"
                  >
                    {col.label}
                  </text>
                </g>
              ))}
            </svg>
          </div>
        </section>
      </div>
    </div>
  );
};
