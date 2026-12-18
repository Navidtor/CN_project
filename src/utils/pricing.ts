import type { InvestorInputs, InvestorOutputs, VehicleReport } from '../types/auction.ts';

export const DEFAULT_TRAVEL_COST_C = 1_800_000;
export const DEFAULT_PILOT_MONTHLY_VEHICLES_M = 50;
export const PLATFORM_BRAND_NAME = 'دیدبان مزایده';
export const TEST_OTP_CODE = '1234';

/**
 * Approved default formula for P_1:
 * max(0.25 * C, 0.0002 * V)
 */
export function calculateSingleReportPrice(
  basePriceV: number,
  travelCostC: number = DEFAULT_TRAVEL_COST_C
): number {
  const safeV = Math.max(0, Number.isFinite(basePriceV) ? basePriceV : 0);
  const safeC = Math.max(0, Number.isFinite(travelCostC) ? travelCostC : 0);
  return Math.round(Math.max(0.25 * safeC, 0.0002 * safeV));
}

export interface PackPricingResult {
  vehicleCount: number;
  totalIndividualPrice: number;
  packPrice: number;
  rawFormulaPackPrice: number;
  maxSinglePrice: number;
  savingsAmount: number;
  discountPercent: number;
  isEligible: boolean;
}

/**
 * P_pack = P_1 * N * 0.4 (60% discount off total individual reports).
 * For multi-vehicle auctions with varying V, sums individual P_1 values and multiplies by 0.4.
 * Protects against anomalous pricing where a 2-car or heavily skewed pack drops below the single most expensive vehicle.
 */
export function calculatePackPricing(
  vehiclesInAuction: readonly Pick<VehicleReport, 'basePrice'>[],
  travelCostC: number = DEFAULT_TRAVEL_COST_C
): PackPricingResult {
  const vehicleCount = vehiclesInAuction.length;
  if (vehicleCount === 0) {
    return {
      vehicleCount: 0,
      totalIndividualPrice: 0,
      packPrice: 0,
      rawFormulaPackPrice: 0,
      maxSinglePrice: 0,
      savingsAmount: 0,
      discountPercent: 0,
      isEligible: false,
    };
  }

  const singlePrices = vehiclesInAuction.map((v) =>
    calculateSingleReportPrice(v.basePrice, travelCostC)
  );
  const totalIndividualPrice = singlePrices.reduce((sum, p) => sum + p, 0);
  const maxSinglePrice = Math.max(...singlePrices);
  const rawFormulaPackPrice = Math.round(totalIndividualPrice * 0.4);

  const isEligible = vehicleCount >= 2;
  const packPrice = isEligible
    ? Math.max(maxSinglePrice, rawFormulaPackPrice)
    : totalIndividualPrice;

  const savingsAmount = Math.max(0, totalIndividualPrice - packPrice);
  const discountPercent =
    totalIndividualPrice > 0
      ? Math.round((savingsAmount / totalIndividualPrice) * 100)
      : 0;

  return {
    vehicleCount,
    totalIndividualPrice,
    packPrice,
    rawFormulaPackPrice,
    maxSinglePrice,
    savingsAmount,
    discountPercent,
    isEligible,
  };
}

/**
 * P_sub = P_1 * M * 0.15
 */
export function calculateVipSubscriptionPrice(
  travelCostC: number = DEFAULT_TRAVEL_COST_C,
  monthlyVehiclesM: number = DEFAULT_PILOT_MONTHLY_VEHICLES_M
): number {
  const safeC = Math.max(0, Number.isFinite(travelCostC) ? travelCostC : 0);
  const safeM = Math.max(1, Number.isFinite(monthlyVehiclesM) ? monthlyVehiclesM : 1);
  const baseP1 = Math.round(0.25 * safeC);
  return Math.round(baseP1 * safeM * 0.15);
}

/**
 * Investor Unit Economics Calculator:
 * Profit = (M * K * P_1) + (S * P_sub) + R_extra - (M * E)
 */
export function calculateInvestorEconomics(inputs: InvestorInputs): InvestorOutputs {
  const C = Math.max(0, Number.isFinite(inputs.travelCostC) ? inputs.travelCostC : 0);
  const M = Math.max(1, Number.isFinite(inputs.monthlyVehiclesM) ? inputs.monthlyVehiclesM : 1);
  const K = Math.max(0, Number.isFinite(inputs.avgBuyersPerReportK) ? inputs.avgBuyersPerReportK : 0);
  const S = Math.max(0, Number.isFinite(inputs.vipSubscribersS) ? inputs.vipSubscribersS : 0);
  const E = Math.max(0, Number.isFinite(inputs.docCostPerVehicleE) ? inputs.docCostPerVehicleE : 0);
  const R = Math.max(0, Number.isFinite(inputs.extraMonthlyRevenueR) ? inputs.extraMonthlyRevenueR : 0);

  const singleReportPriceP1 = Math.round(0.25 * C);
  const packPriceSample3Cars = Math.round(singleReportPriceP1 * 3 * 0.4);
  const vipSubscriptionPricePsub = Math.round(singleReportPriceP1 * M * 0.15);

  const reportsRevenue = Math.round(M * K * singleReportPriceP1);
  const vipRevenue = Math.round(S * vipSubscriptionPricePsub);
  const extraRevenue = Math.round(R);
  const totalRevenue = reportsRevenue + vipRevenue + extraRevenue;

  const totalDocCostEtotal = Math.round(M * E);
  const netMonthlyProfit = totalRevenue - totalDocCostEtotal;

  const grossMarginPercent =
    totalRevenue > 0
      ? Number((((totalRevenue - totalDocCostEtotal) / totalRevenue) * 100).toFixed(1))
      : 0;

  const breakEvenBuyersPerCarReportOnly =
    singleReportPriceP1 > 0 ? Number((E / singleReportPriceP1).toFixed(2)) : 0;

  const breakEvenTotalReportsCount =
    singleReportPriceP1 > 0 ? Math.ceil(totalDocCostEtotal / singleReportPriceP1) : 0;

  const remainingCostAfterVipAndExtra = Math.max(0, totalDocCostEtotal - vipRevenue - extraRevenue);
  const breakEvenRemainingBuyersAfterVipAndExtra =
    singleReportPriceP1 > 0
      ? Number((remainingCostAfterVipAndExtra / (M * singleReportPriceP1)).toFixed(2))
      : 0;

  return {
    singleReportPriceP1,
    packPriceSample3Cars,
    vipSubscriptionPricePsub,
    reportsRevenue,
    vipRevenue,
    extraRevenue,
    totalRevenue,
    totalDocCostEtotal,
    netMonthlyProfit,
    grossMarginPercent,
    breakEvenBuyersPerCarReportOnly,
    breakEvenTotalReportsCount,
    breakEvenRemainingBuyersAfterVipAndExtra,
  };
}
