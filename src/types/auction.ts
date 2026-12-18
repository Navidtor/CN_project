export type AuctionType = 'governmental' | 'insurance' | 'impounded' | 'setad';

export type EngineSoundStatus = 'recorded' | 'no_permission';

export type EngineAudioProfile =
  | 'tu5_smooth'
  | 'xu7p_utility'
  | 'ef7_quick'
  | 'tu5_hatch'
  | 'm13_jumpstart'
  | 'tu5p_modern';

export type TabKey = 'home' | 'archive' | 'resale' | 'admin' | 'profile';

export type PartAvailability = 'present' | 'missing' | 'unverified';

export interface VehiclePhoto {
  id: string;
  url: string;
  angleLabel: string;
  caption: string;
}

export interface MissingPartEstimate {
  id: string;
  partName: string;
  status: PartAvailability;
  estimatedMinPrice: number;
  estimatedMaxPrice: number;
  stockPartnerName?: string;
  note?: string;
}

export interface InsuranceChecklist {
  chassisAndPillarsVisual: string;
  airbagDeployed: boolean;
  engineGearboxShellVisual: string;
  plateEligibility: 'قابل شماره‌گذاری' | 'اوراقی (بدون شماره‌گذاری)';
}

export interface ImpoundSetadChecklist {
  estimatedIdleMonths: number;
  hasKey: boolean;
  partsInventory: {
    ecu: PartAvailability;
    battery: PartAvailability;
    alternator: PartAvailability;
    catalyticConverter: PartAvailability;
    stereo: PartAvailability;
    spareTire: PartAvailability;
  };
}

export interface GovernmentalChecklist {
  odometerKm: number | null;
  odometerNote: string;
  rustVisualStatus: string;
  finesAndTransferTerms: string;
}

export interface AuctionBundle {
  id: string;
  title: string;
  organization: string;
  auctionType: AuctionType;
  depositAmount: number;
  visitingHours: string;
  parkingName: string;
  parkingAddress: string;
  parkingMapHint: string;
  paymentMethod: string;
  deadlineIso: string;
}

export interface VehicleReport {
  id: string;
  auctionId: string;
  auctionTitle: string;
  auctionType: AuctionType;
  model: string;
  trimBadgeEn?: string;
  lotCode?: string;
  year: number;
  color: string;
  basePrice: number;
  depositAmount: number;
  visitingHours: string;
  parkingName: string;
  parkingAddress: string;
  parkingMapHint: string;
  paymentMethod: string;
  deadlineIso: string;
  createdAtIso: string;
  teaserSummary: string;
  inspectorNote: string;
  photos: VehiclePhoto[];
  engineSoundStatus: EngineSoundStatus;
  engineSoundLabel: string;
  engineSoundDurationSec: number;
  engineAudioProfile?: EngineAudioProfile;
  engineSoundUrl?: string;
  insuranceChecklist?: InsuranceChecklist;
  impoundSetadChecklist?: ImpoundSetadChecklist;
  governmentalChecklist?: GovernmentalChecklist;
  missingParts: MissingPartEstimate[];
}

export interface WinningBidRecord {
  id: string;
  vehicleModel: string;
  year: number;
  auctionType: AuctionType;
  auctionDateLabel: string;
  basePrice: number;
  winningPrice: number;
  growthPercent: number;
  visualConditionSummary: string;
  city: string;
}

export interface ResaleListing {
  id: string;
  linkedVehicleId?: string;
  vehicleModel: string;
  year: number;
  auctionSourceLabel: string;
  auctionWinPrice?: number;
  askingPrice: number;
  statusTag: string;
  description: string;
  sellerName: string;
  sellerPhone: string;
  imageUrl: string;
  createdAtIso: string;
}

export type ServiceRequestType =
  | 'setad_brokerage'
  | 'custom_video'
  | 'tow_truck'
  | 'mobile_locksmith'
  | 'battery_tech'
  | 'stock_parts_inquiry';

export interface ServiceRequest {
  id: string;
  type: ServiceRequestType;
  typeLabel: string;
  vehicleId?: string;
  vehicleModel?: string;
  customerPhone: string;
  details: string;
  estimatedFee?: number;
  createdAtIso: string;
  trackingCode: string;
  status: 'ثبت‌شده' | 'در حال پیگیری کارشناس';
}

export interface UserSession {
  phone: string;
  isVip: boolean;
  vipExpiresAtIso: string | null;
}

export interface UserEntitlements {
  isVip: boolean;
  vipExpiresAtIso: string | null;
  unlockedVehicleIds: string[];
  unlockedAuctionIds: string[];
}

export interface InvestorInputs {
  travelCostC: number;
  monthlyVehiclesM: number;
  avgBuyersPerReportK: number;
  vipSubscribersS: number;
  docCostPerVehicleE: number;
  extraMonthlyRevenueR: number;
}

export interface InvestorOutputs {
  singleReportPriceP1: number;
  packPriceSample3Cars: number;
  vipSubscriptionPricePsub: number;
  reportsRevenue: number;
  vipRevenue: number;
  extraRevenue: number;
  totalRevenue: number;
  totalDocCostEtotal: number;
  netMonthlyProfit: number;
  grossMarginPercent: number;
  breakEvenBuyersPerCarReportOnly: number;
  breakEvenTotalReportsCount: number;
  breakEvenRemainingBuyersAfterVipAndExtra: number;
}

export type PurchaseKind = 'single' | 'pack' | 'vip';

export interface PendingCheckout {
  kind: PurchaseKind;
  title: string;
  subtitle: string;
  amount: number;
  vehicleId?: string;
  auctionId?: string;
}

export interface PersistedAppState {
  version: number;
  user: UserSession | null;
  unlockedVehicleIds: string[];
  unlockedAuctionIds: string[];
  entitlementsByPhone?: Record<string, UserEntitlements>;
  vehicles: VehicleReport[];
  auctions: AuctionBundle[];
  winningBids: WinningBidRecord[];
  resaleListings: ResaleListing[];
  serviceRequests: ServiceRequest[];
  travelCostC: number;
}
