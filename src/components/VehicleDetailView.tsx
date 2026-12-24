import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  ArrowUp,
  BatteryCharging,
  CalendarClock,
  Camera,
  CheckCircle2,
  ChevronDown,
  ClipboardCheck,
  Crown,
  FileWarning,
  Gavel,
  HelpCircle,
  KeyRound,
  Landmark,
  Layers,
  Lock,
  LockOpen,
  MapPin,
  PackageCheck,
  ParkingSquare,
  Scale,
  ShieldAlert,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Tag,
  Truck,
  Video,
  Wrench,
  XCircle,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import type { PurchaseKind, ServiceRequestType, VehicleReport } from '../types/auction';
import {
  AUCTION_TYPE_META,
  type AuctionIconName,
  formatMillionToman,
  formatPersianNumber,
  formatToman,
  getPartAvailabilityMeta,
  normalizeDigitsToEnglish,
  toPersianDigits,
} from '../utils/format';
import {
  calculatePackPricing,
  calculateSingleReportPrice,
  calculateVipSubscriptionPrice,
  DEFAULT_PILOT_MONTHLY_VEHICLES_M,
} from '../utils/pricing';
import { CountdownBadge } from './CountdownBadge';
import { EngineAudioPlayer } from './EngineAudioPlayer';
import { WatermarkedImage } from './WatermarkedImage';

interface VehicleDetailViewProps {
  vehicle: VehicleReport;
}

const LEGAL_DISCLAIMER_TEXT =
  'تایید می‌کنم این اطلاعات صرفاً جهت مشاهده وضعیت ظاهری است و پلتفرم هیچ مسئولیتی در قبال سلامت فنی، رنگ‌شدگی یا اصالت خودرو ندارد.';

const AUCTION_ICONS: Record<AuctionIconName, React.FC<{ className?: string }>> = {
  Landmark,
  ShieldAlert,
  ParkingSquare,
  Scale,
};

const PART_STATUS_ICONS: Record<
  'CheckCircle2' | 'XCircle' | 'HelpCircle',
  React.FC<{ className?: string }>
> = {
  CheckCircle2,
  XCircle,
  HelpCircle,
};

function parsePositiveToman(raw: string): number | null {
  const num = Number(normalizeDigitsToEnglish(raw));
  return Number.isFinite(num) && num > 0 ? num : null;
}

export const VehicleDetailView: React.FC<VehicleDetailViewProps> = ({ vehicle }) => {
  const {
    state,
    closeVehicleDetail,
    isVehicleUnlocked,
    startCheckout,
    submitServiceRequest,
    addResaleListing,
    openAuthModal,
    setActiveTab,
    showToast,
  } = useApp();

  const unlocked = isVehicleUnlocked(vehicle);
  const typeMeta = AUCTION_TYPE_META[vehicle.auctionType];
  const CategoryIcon = AUCTION_ICONS[typeMeta.iconName];

  const [selectedPhotoIdx, setSelectedPhotoIdx] = useState(0);
  const [purchaseKind, setPurchaseKind] = useState<PurchaseKind>('single');
  const [disclaimerChecked, setDisclaimerChecked] = useState(false);
  const [isPaywallOutOfView, setIsPaywallOutOfView] = useState(false);
  const [lockedResaleDisclosed, setLockedResaleDisclosed] = useState(false);

  const paywallRef = useRef<HTMLDivElement | null>(null);
  const layer4Ref = useRef<HTMLElement | null>(null);
  const prevUnlockedStateRef = useRef<{ vehicleId: string; unlocked: boolean }>({
    vehicleId: vehicle.id,
    unlocked,
  });

  useEffect(() => {
    const prev = prevUnlockedStateRef.current;
    if (prev.vehicleId === vehicle.id && !prev.unlocked && unlocked) {
      try {
        if (typeof window !== 'undefined' && typeof window.scrollTo === 'function') {
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }
      } catch {
        // ignore in test environments
      }
    }
    prevUnlockedStateRef.current = { vehicleId: vehicle.id, unlocked };
  }, [vehicle.id, unlocked]);

  useEffect(() => {
    if (unlocked || typeof IntersectionObserver === 'undefined') {
      setIsPaywallOutOfView(false);
      return;
    }
    const target = paywallRef.current;
    if (!target) {
      setIsPaywallOutOfView(false);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry) {
          setIsPaywallOutOfView(!entry.isIntersecting);
        }
      },
      { threshold: 0.1 }
    );
    observer.observe(target);
    return () => observer.disconnect();
  }, [unlocked, vehicle.id]);

  const scrollToPaywall = () => {
    const el = paywallRef.current;
    if (el && typeof el.scrollIntoView === 'function') {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  useEffect(() => {
    setSelectedPhotoIdx(0);
    setPurchaseKind('single');
    setDisclaimerChecked(false);
    setLockedResaleDisclosed(false);
    setSetadOpen(false);
    setVideoOpen(false);
    setResaleOpen(false);
    setSetadMaxBid(String(Math.round(vehicle.basePrice * 1.15)));
    setResaleWinPrice(String(Math.round(vehicle.basePrice * 1.25)));
    setResaleAskPrice(String(Math.round(vehicle.basePrice * 1.42)));
    setResaleDesc('');
  }, [vehicle.id, vehicle.basePrice]);

  // Layer 4 forms
  const [setadOpen, setSetadOpen] = useState(false);
  const [setadName, setSetadName] = useState('');
  const [setadMaxBid, setSetadMaxBid] = useState(
    String(Math.round(vehicle.basePrice * 1.15))
  );
  const [setadTokenStatus, setSetadTokenStatus] = useState<'has_token' | 'needs_registration'>(
    'needs_registration'
  );

  const [videoOpen, setVideoOpen] = useState(false);
  const [videoPart, setVideoPart] = useState('زیربندی و شاسی جلو');
  const [videoNote, setVideoNote] = useState('');

  // Layer 5b Winner Resale Modal
  const [resaleOpen, setResaleOpen] = useState(false);
  const [resaleWinPrice, setResaleWinPrice] = useState(
    String(Math.round(vehicle.basePrice * 1.25))
  );
  const [resaleAskPrice, setResaleAskPrice] = useState(
    String(Math.round(vehicle.basePrice * 1.42))
  );
  const [resaleStatusTag, setResaleStatusTag] = useState(
    'فروش فوری پس از برنده شدن در مزایده'
  );
  const [resaleDesc, setResaleDesc] = useState('');

  const auctionCars = useMemo(
    () => state.vehicles.filter((v) => v.auctionId === vehicle.auctionId),
    [state.vehicles, vehicle.auctionId]
  );

  const singlePrice = calculateSingleReportPrice(vehicle.basePrice, state.travelCostC);
  const packPricing = calculatePackPricing(auctionCars, state.travelCostC);
  const vipPrice = calculateVipSubscriptionPrice(
    state.travelCostC,
    DEFAULT_PILOT_MONTHLY_VEHICLES_M
  );

  const packUnitCost =
    packPricing.isEligible && auctionCars.length > 0
      ? Math.round(packPricing.packPrice / auctionCars.length)
      : singlePrice;
  const packIndividualUnitCost =
    packPricing.isEligible && auctionCars.length > 0
      ? Math.round(packPricing.totalIndividualPrice / auctionCars.length)
      : singlePrice;

  const missingOnly = useMemo(
    () => vehicle.missingParts.filter((p) => p.status === 'missing'),
    [vehicle.missingParts]
  );

  const missingTotals = useMemo(() => {
    return missingOnly.reduce(
      (acc, item) => ({
        min: acc.min + item.estimatedMinPrice,
        max: acc.max + item.estimatedMaxPrice,
      }),
      { min: 0, max: 0 }
    );
  }, [missingOnly]);

  const missingImpact = useMemo(() => {
    if (missingOnly.length === 0 || vehicle.basePrice <= 0) return null;
    const minPct = (missingTotals.min / vehicle.basePrice) * 100;
    const maxPct = (missingTotals.max / vehicle.basePrice) * 100;
    const fmtPct = (n: number) => toPersianDigits(n.toFixed(1).replace(/\.0$/, ''));
    return {
      minPct,
      maxPct,
      pctLabel:
        Math.abs(maxPct - minPct) < 0.05
          ? `${fmtPct(minPct)}٪ قیمت پایه`
          : `${fmtPct(minPct)} تا ${fmtPct(maxPct)}٪ قیمت پایه`,
      barWidthPct: Math.min(100, Math.max(6, maxPct * 2.5)),
      combinedMin: vehicle.basePrice + missingTotals.min,
      combinedMax: vehicle.basePrice + missingTotals.max,
    };
  }, [missingOnly.length, missingTotals.min, missingTotals.max, vehicle.basePrice]);

  const activePhoto = vehicle.photos[selectedPhotoIdx] ?? vehicle.photos[0];

  const selectedAmount =
    purchaseKind === 'single'
      ? singlePrice
      : purchaseKind === 'pack' && packPricing.isEligible
        ? packPricing.packPrice
        : vipPrice;

  const setadBidPreview = parsePositiveToman(setadMaxBid);
  const resaleWinPreview = parsePositiveToman(resaleWinPrice);
  const resaleAskPreview = parsePositiveToman(resaleAskPrice);

  const handleProceedPayment = () => {
    if (!disclaimerChecked) return;

    if (purchaseKind === 'single') {
      startCheckout({
        kind: 'single',
        vehicleId: vehicle.id,
        title: `گزارش تکی ${vehicle.model}`,
        subtitle: `باز کردن ${toPersianDigits(vehicle.photos.length)} عکس با واترمارک، صدای موتور و چک‌لیست اختصاصی`,
        amount: singlePrice,
      });
    } else if (purchaseKind === 'pack' && packPricing.isEligible) {
      startCheckout({
        kind: 'pack',
        auctionId: vehicle.auctionId,
        title: `پکیج کامل ${vehicle.auctionTitle}`,
        subtitle: `باز کردن همزمان ${toPersianDigits(auctionCars.length)} خودرو با ${toPersianDigits(packPricing.discountPercent)}٪ تخفیف`,
        amount: packPricing.packPrice,
      });
    } else {
      startCheckout({
        kind: 'vip',
        title: 'اشتراک ماهانه VIP دیدبان مزایده',
        subtitle: 'دسترسی نامحدود به تمام گزارش‌های خودرو + بانک قیمت‌های برنده شده قبلی',
        amount: vipPrice,
      });
    }
  };

  const ensurePhoneThen = (fn: (phone: string) => void) => {
    if (!state.user) {
      openAuthModal((loggedInPhone) => fn(loggedInPhone));
      showToast('ابتدا شماره موبایل خود را با کد ۱۲۳۴ تایید کنید.', 'info');
      return;
    }
    fn(state.user.phone);
  };

  const handleBookReleaseService = (
    type: ServiceRequestType,
    typeLabel: string,
    defaultDesc: string
  ) => {
    ensurePhoneThen((phone) => {
      submitServiceRequest({
        type,
        typeLabel,
        vehicleId: vehicle.id,
        vehicleModel: vehicle.model,
        customerPhone: phone,
        details: `${defaultDesc} • محل پارکینگ: ${vehicle.parkingName}`,
      });
    });
  };

  const handleRequestCustomVideoFromAudio = () => {
    setVideoOpen(true);
    setVideoPart('تست روشن کردن پشت آمپر');
    const el = layer4Ref.current;
    if (el && typeof el.scrollIntoView === 'function') {
      try {
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      } catch {
        // ignore in non-browser environments
      }
    }
  };

  const handleSetadSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    ensurePhoneThen((phone) => {
      const parsedBid = Number(normalizeDigitsToEnglish(setadMaxBid));
      const bidNum = Number.isFinite(parsedBid) && parsedBid > 0 ? parsedBid : vehicle.basePrice;
      submitServiceRequest({
        type: 'setad_brokerage',
        typeLabel: 'کارگزاری سامانه ستاد ایران',
        vehicleId: vehicle.id,
        vehicleModel: vehicle.model,
        customerPhone: phone,
        estimatedFee: 1_200_000,
        details: `متقاضی: ${setadName.trim() || 'کاربر'} • وضعیت توکن: ${
          setadTokenStatus === 'has_token' ? 'دارای توکن فعال' : 'نیازمند ثبت‌نام و دریافت توکن'
        } • سقف پیشنهاد: ${formatToman(bidNum)}`,
      });
      setSetadOpen(false);
      setSetadName('');
    });
  };

  const handleVideoSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    ensurePhoneThen((phone) => {
      submitServiceRequest({
        type: 'custom_video',
        typeLabel: 'درخواست ویدئوی اختصاصی از قطعه',
        vehicleId: vehicle.id,
        vehicleModel: vehicle.model,
        customerPhone: phone,
        estimatedFee: 650_000,
        details: `قطعه درخواستی: ${videoPart}${videoNote.trim() ? ` • توضیح: ${videoNote.trim()}` : ''}`,
      });
      setVideoOpen(false);
      setVideoNote('');
    });
  };

  const handlePublishResale = (e: React.FormEvent) => {
    e.preventDefault();
    ensurePhoneThen((phone) => {
      const parsedWin = Number(normalizeDigitsToEnglish(resaleWinPrice));
      const parsedAsk = Number(normalizeDigitsToEnglish(resaleAskPrice));
      addResaleListing({
        linkedVehicleId: vehicle.id,
        vehicleModel: vehicle.model,
        year: vehicle.year,
        auctionSourceLabel: `${typeMeta.shortLabel} — تبدیل‌شده توسط برنده`,
        auctionWinPrice:
          Number.isFinite(parsedWin) && parsedWin > 0 ? parsedWin : vehicle.basePrice,
        askingPrice:
          Number.isFinite(parsedAsk) && parsedAsk > 0
            ? parsedAsk
            : Math.round(vehicle.basePrice * 1.35),
        statusTag: resaleStatusTag.trim() || 'فروش فوری پس از برنده شدن در مزایده',
        description:
          resaleDesc.trim() ||
          `واگذاری فوری ${vehicle.model} برنده شده در ${vehicle.auctionTitle}. آماده انتقال مدارک.`,
        sellerName: 'برنده مزایده (کاربر تاییدشده)',
        sellerPhone: phone,
        imageUrl: vehicle.photos[0]?.url ?? '/cars/exterior-sedan.jpg',
      });
      setResaleOpen(false);
      setActiveTab('resale');
    });
  };

  const renderAuctionTypePill = (compact = false) => (
    <span
      className={`inline-flex items-center gap-1.5 font-bold border ${
        compact ? 'text-[11px] px-2.5 py-0.5' : 'text-xs px-3 py-1'
      } ${typeMeta.badgeClass}`}
    >
      {vehicle.auctionType === 'setad' && (
        <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${typeMeta.dotClass}`} />
      )}
      <CategoryIcon className={compact ? 'w-3 h-3 shrink-0' : 'w-3.5 h-3.5 shrink-0'} />
      <span>{typeMeta.label}</span>
    </span>
  );

  const renderProvenanceStrip = () => (
    <section
      aria-label="شناسنامه مستندسازی و اصالت مزایده"
      className="surface-z2 rounded-2xl px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2.5"
    >
      <div className="flex flex-wrap items-center gap-2 min-w-0">
        {vehicle.lotCode && (
          <bdi
            dir="ltr"
            className="inline-flex items-center font-mono text-[11px] font-bold bg-[var(--surface-chrome)] text-[var(--vip-gold)] px-2.5 py-0.5 rounded-md tracking-tight num-stable"
          >
            Lot #{vehicle.lotCode}
          </bdi>
        )}
        <span className="inline-flex items-center gap-1 text-xs font-semibold text-ink">
          <MapPin className="w-3.5 h-3.5 text-cta-link shrink-0" />
          <span className="truncate">{vehicle.parkingName}</span>
        </span>
        <span className="inline-flex items-center gap-1 text-[11px] font-semibold bg-z0 text-ink-secondary border border-[var(--border-z0)] px-2.5 py-0.5 rounded-full">
          <ShieldCheck className="w-3 h-3 text-[var(--brand-primary)] shrink-0" />
          <span>مستندسازی ظاهری • بدون کارشناسی رنگ/فنی</span>
        </span>
      </div>

      <div className="flex flex-wrap items-center gap-2 shrink-0">
        {renderAuctionTypePill(true)}
        <CountdownBadge deadlineIso={vehicle.deadlineIso} compact />
      </div>
    </section>
  );

  return (
    <div className={`space-y-5 ${!unlocked && isPaywallOutOfView ? 'pb-20 lg:pb-0' : ''}`}>
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={closeVehicleDetail}
          className="inline-flex items-center gap-1.5 text-sm font-bold text-ink hover:text-cta-link surface-z2 px-3.5 py-2 rounded-xl transition-transform duration-[var(--duration-press)] active:scale-[0.97] cursor-pointer"
        >
          <ArrowRight className="w-4 h-4" />
          <span>بازگشت به لیست مزایده‌ها</span>
        </button>

        <div className="flex flex-wrap items-center gap-2">
          {renderAuctionTypePill(false)}
          <CountdownBadge deadlineIso={vehicle.deadlineIso} />
        </div>
      </div>

      {/* Bento Header Title & Public Auction Terms Card */}
      <section className="surface-z2 rounded-3xl p-5 space-y-4">
        <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
          <div className="space-y-2 min-w-0">
            <div className="text-xs font-semibold text-ink-secondary">{vehicle.auctionTitle}</div>
            <h1 className="text-lg sm:text-2xl font-extrabold text-ink">{vehicle.model}</h1>

            <div className="flex flex-wrap items-center gap-2 text-xs text-ink-secondary">
              {vehicle.trimBadgeEn && (
                <bdi
                  dir="ltr"
                  className="inline-flex items-center text-xs font-semibold text-ink-secondary bg-z0 border border-[var(--border-z0)] px-2.5 py-1 rounded-md max-w-full truncate"
                >
                  {vehicle.trimBadgeEn}
                </bdi>
              )}
              <span className="bg-z0 border border-[var(--border-z0)] px-2.5 py-1 rounded-lg font-semibold num-stable">
                سال ساخت: {toPersianDigits(vehicle.year)}
              </span>
              <span className="bg-z0 border border-[var(--border-z0)] px-2.5 py-1 rounded-lg font-semibold">
                رنگ ظاهری: {vehicle.color}
              </span>
              {unlocked ? (
                <span className="inline-flex items-center gap-1 bg-[var(--ok-bg)] text-[var(--ok-ink)] border border-[var(--ok-ink)]/25 px-2.5 py-1 rounded-lg font-bold">
                  <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                  <span>گزارش کامل باز شده</span>
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 bg-[var(--warn-bg)] text-[var(--warn-ink)] border border-[var(--warn-ink)]/25 px-2.5 py-1 rounded-lg font-bold">
                  <Lock className="w-3.5 h-3.5 shrink-0" />
                  <span>حالت پیش‌نمایش عمومی (قفل)</span>
                </span>
              )}
            </div>
          </div>

          <div className="surface-dark hero-specular rounded-2xl bg-z2 text-ink border border-[var(--border-z2)] p-4 shrink-0 min-w-[230px] shadow-[var(--shadow-z2)]">
            <div className="text-[11px] text-ink-muted">قیمت پایه اعلامی مزایده</div>
            <div className="text-lg sm:text-xl font-extrabold text-[var(--vip-gold)] mt-0.5 num-stable">
              {formatToman(vehicle.basePrice)}
            </div>
            <div className="text-[11px] text-ink-secondary mt-1 num-stable">
              مبلغ سپرده شرکت: {formatToman(vehicle.depositAmount)}
            </div>
          </div>
        </div>

        {/* Mobile Quick-Jump Unlock Strip when locked */}
        {!unlocked && (
          <div className="lg:hidden flex items-center justify-between gap-2.5 rounded-2xl bg-[var(--warn-bg)] border border-[var(--warn-ink)]/30 px-3.5 py-2.5">
            <div>
              <div className="text-xs font-bold text-ink">گزارش کامل قفل است</div>
              <div className="text-[11px] font-semibold text-[var(--warn-ink)] num-stable">
                شروع از {formatToman(singlePrice)}
              </div>
            </div>
            <button
              type="button"
              onClick={scrollToPaywall}
              className="shrink-0 inline-flex items-center gap-1.5 rounded-xl bg-cta hover:brightness-105 text-cta-ink font-bold text-xs px-3 py-2 shadow-sm transition-transform duration-[var(--duration-press)] active:scale-[0.97] cursor-pointer"
            >
              <LockOpen className="w-3.5 h-3.5" />
              <span>انتخاب مدل و بازگشایی</span>
            </button>
          </div>
        )}

        {/* Public Auction Terms (Always Visible) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 pt-3 border-t border-[var(--border-z2)]">
          <div className="surface-z0 rounded-2xl p-3.5 space-y-1">
            <div className="flex items-center gap-1.5 text-xs font-bold text-ink">
              <MapPin className="w-4 h-4 text-cta-link shrink-0" />
              <span>لوکیشن و پارکینگ نگهداری</span>
            </div>
            <div className="text-xs font-semibold text-ink">{vehicle.parkingName}</div>
            <p className="text-[11px] text-ink-secondary leading-[1.65]">{vehicle.parkingAddress}</p>
            <p className="text-[11px] text-cta-link font-medium">{vehicle.parkingMapHint}</p>
          </div>

          <div className="surface-z0 rounded-2xl p-3.5 space-y-1">
            <div className="flex items-center gap-1.5 text-xs font-bold text-ink">
              <CalendarClock className="w-4 h-4 text-cta-link shrink-0" />
              <span>ساعت بازدید حضوری</span>
            </div>
            <div className="text-xs font-semibold text-ink num-stable">{vehicle.visitingHours}</div>
            <p className="text-[11px] text-ink-secondary leading-[1.65] num-stable">
              تعداد کل خودروهای این مزایده: {toPersianDigits(auctionCars.length)} دستگاه
            </p>
          </div>

          <div className="surface-z0 rounded-2xl p-3.5 space-y-1 sm:col-span-2 lg:col-span-1">
            <div className="flex items-center gap-1.5 text-xs font-bold text-ink">
              <Gavel className="w-4 h-4 text-cta-link shrink-0" />
              <span>نحوه پرداخت و سپرده</span>
            </div>
            <p className="text-xs text-ink-secondary leading-[1.65]">{vehicle.paymentMethod}</p>
          </div>
        </div>
      </section>

      {/* Top Provenance Strip Above the Gallery */}
      {renderProvenanceStrip()}

      {/* LOCKED STATE: Blurred Teasers + Calm Legal Clickwrap + 3-Tier Paywall */}
      {!unlocked ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Left/Top: Blurred Gallery & Checklist Teaser */}
          <div className="lg:col-span-7 space-y-4">
            <div className="surface-z2 rounded-3xl p-4 sm:p-5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-sm sm:text-base font-extrabold text-ink flex items-center gap-2">
                  <Camera className="w-4 h-4 text-cta-link shrink-0" />
                  <span className="num-stable">
                    پیش‌نمایش گالری عکس‌های مستندسازی ({toPersianDigits(vehicle.photos.length)} زاویه)
                  </span>
                </h2>
                <span className="text-[11px] font-semibold bg-z0 text-ink-secondary border border-[var(--border-z0)] px-2.5 py-1 rounded-full">
                  مات‌شده تا زمان پرداخت
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3">
                {vehicle.photos.map((photo) => (
                  <div
                    key={photo.id}
                    className="relative rounded-2xl overflow-hidden aspect-[4/3] border border-[var(--border-z0)]"
                  >
                    <WatermarkedImage
                      src={photo.url}
                      alt={photo.angleLabel}
                      angleLabel={photo.angleLabel}
                      locked
                      className="w-full h-full"
                    />
                    <div className="absolute inset-0 z-20 flex items-center justify-center pointer-events-none">
                      <div className="w-9 h-9 rounded-full bg-[oklch(0.14_0.015_218/0.86)] text-[var(--vip-gold)] flex items-center justify-center border border-white/16 shadow-sm">
                        <Lock className="w-4 h-4" />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Blurred Checklist & Missing Parts Teaser */}
            <div className="surface-z2 rounded-3xl p-4 sm:p-5 space-y-3 relative overflow-hidden">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-sm sm:text-base font-extrabold text-ink flex items-center gap-2">
                  <ClipboardCheck className="w-4 h-4 text-cta-link shrink-0" />
                  <span>چک‌لیست اختصاصی {typeMeta.shortLabel} و کسری قطعات</span>
                </h2>
                <span
                  className={`text-xs font-bold px-2.5 py-1 rounded-full border num-stable ${
                    missingOnly.length > 0
                      ? 'bg-[var(--auc-ins-bg)] text-[var(--auc-ins-fg)] border-[var(--auc-ins-dot)]/30'
                      : 'bg-[var(--ok-bg)] text-[var(--ok-ink)] border-[var(--ok-ink)]/25'
                  }`}
                >
                  {missingOnly.length > 0
                    ? `${toPersianDigits(missingOnly.length)} مورد کسری ثبت شده`
                    : 'بررسی کامل انجام شده'}
                </span>
              </div>

              <div className="space-y-2 blur-sm select-none pointer-events-none" aria-hidden="true">
                <div className="h-10 bg-z0 rounded-xl" />
                <div className="h-10 bg-z0 rounded-xl" />
                <div className="h-10 bg-z0 rounded-xl" />
              </div>

              <div className="surface-dark rounded-2xl bg-z2 text-ink border border-[var(--border-z2)] p-4 flex items-center gap-3">
                <Lock className="w-5 h-5 text-[var(--vip-gold)] shrink-0" />
                <div className="text-xs leading-[1.7] text-ink-secondary">
                  <strong className="text-ink">گزارش کامل قفل است:</strong> با باز کردن گزارش، فایل
                  صوتی ۱۵ ثانیه‌ای موتور، وضعیت دقیق کسری قطعات، برآورد هزینه بازسازی و گالری با
                  کیفیت باز می‌شود.
                </div>
              </div>
            </div>
          </div>

          {/* Right/Bottom: 3-Tier Paywall + Unit Economics + Calm Legal Clickwrap */}
          <div className="lg:col-span-5">
            <div
              ref={paywallRef}
              id="unlock-paywall"
              className="surface-z3 rounded-3xl border-2 border-[var(--cta-ochre)]/60 p-5 space-y-4 sticky top-20 scroll-mt-20"
            >
              <div>
                <h2 className="text-base sm:text-lg font-extrabold text-ink">
                  انتخاب مدل بازگشایی گزارش
                </h2>
                <p className="text-xs text-ink-secondary mt-0.5 leading-[1.65]">
                  هزینه گزارش تکی معادل یک‌چهارم هزینه رفت‌وآمد حضوری به پارکینگ است
                </p>
              </div>

              <div className="space-y-2.5">
                {/* Option 1: Single Report */}
                <label
                  className={`block rounded-2xl border-2 p-3.5 cursor-pointer transition-all duration-[var(--duration-micro)] ${
                    purchaseKind === 'single'
                      ? 'border-[var(--cta-ochre)] bg-[var(--cta-ochre)]/10 ring-1 ring-[var(--cta-ochre)]/30 shadow-xs'
                      : 'border-[var(--border-z2)] bg-z2 hover:border-[var(--border-z3)]'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-start gap-2.5 min-w-0">
                      <input
                        type="radio"
                        name="purchaseKind"
                        checked={purchaseKind === 'single'}
                        onChange={() => setPurchaseKind('single')}
                        className="mt-1 w-4 h-4 accent-[var(--cta-ochre)] shrink-0"
                      />
                      <div className="min-w-0">
                        <div className="text-sm font-bold text-ink">گزارش تکی این خودرو</div>
                        <div className="text-[11px] text-ink-secondary mt-0.5 leading-relaxed">
                          باز کردن عکس‌ها، صدای موتور و چک‌لیست همین خودرو
                        </div>
                      </div>
                    </div>
                    <div className="text-sm font-bold text-ink shrink-0 num-stable">
                      {formatToman(singlePrice)}
                    </div>
                  </div>
                </label>

                {/* Option 2: Auction Pack (if eligible) */}
                {packPricing.isEligible && (
                  <label
                    className={`relative block rounded-2xl border-2 p-3.5 cursor-pointer transition-all duration-[var(--duration-micro)] ${
                      purchaseKind === 'pack'
                        ? 'border-[var(--cta-ochre)] bg-[var(--cta-ochre)]/10 ring-1 ring-[var(--cta-ochre)]/30 shadow-xs'
                        : 'border-[var(--border-z2)] bg-z2 hover:border-[var(--border-z3)]'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-start gap-2.5 min-w-0">
                        <input
                          type="radio"
                          name="purchaseKind"
                          checked={purchaseKind === 'pack'}
                          onChange={() => setPurchaseKind('pack')}
                          className="mt-1 w-4 h-4 accent-[var(--cta-ochre)] shrink-0"
                        />
                        <div className="min-w-0 space-y-1">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="text-sm font-bold text-ink num-stable">
                              پکیج کل این مزایده ({toPersianDigits(auctionCars.length)} خودرو)
                            </span>
                            <span className="text-[10px] font-bold bg-[var(--ok-bg)] text-[var(--ok-ink)] border border-[var(--ok-ink)]/25 px-2 py-0.5 rounded-full">
                              پیشنهاد به‌صرفه
                            </span>
                            <span className="text-[10px] font-bold bg-[var(--urgent-bg)] text-[var(--urgent-ink)] px-2 py-0.5 rounded-full num-stable">
                              {toPersianDigits(packPricing.discountPercent)}٪ تخفیف
                            </span>
                          </div>
                          <div className="text-[11px] text-ink-secondary leading-relaxed">
                            باز کردن همزمان تمام خودروهای این مزایده
                          </div>
                          <div className="text-[11px] font-semibold text-cta-link num-stable">
                            هر خودرو {formatToman(packUnitCost)} به‌جای{' '}
                            {formatToman(packIndividualUnitCost)}
                          </div>
                        </div>
                      </div>
                      <div className="text-left shrink-0">
                        <div className="text-[10px] text-ink-muted line-through num-stable">
                          {formatToman(packPricing.totalIndividualPrice)}
                        </div>
                        <div className="text-sm font-bold text-ink num-stable">
                          {formatToman(packPricing.packPrice)}
                        </div>
                      </div>
                    </div>
                  </label>
                )}

                {/* Option 3: Monthly VIP (unified polarity) */}
                <label
                  className={`block rounded-2xl border-2 p-3.5 cursor-pointer transition-all duration-[var(--duration-micro)] ${
                    purchaseKind === 'vip'
                      ? 'border-[var(--cta-ochre)] bg-[var(--cta-ochre)]/10 ring-1 ring-[var(--cta-ochre)]/30 shadow-xs'
                      : 'border-[var(--border-z2)] bg-z2 hover:border-[var(--border-z3)]'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-start gap-2.5 min-w-0">
                      <input
                        type="radio"
                        name="purchaseKind"
                        checked={purchaseKind === 'vip'}
                        onChange={() => setPurchaseKind('vip')}
                        className="mt-1 w-4 h-4 accent-[var(--cta-ochre)] shrink-0"
                      />
                      <div className="min-w-0 space-y-1">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="inline-flex items-center gap-1 bg-[var(--vip-bg)] text-[var(--vip-gold)] text-[10px] font-bold px-2 py-0.5 rounded-full">
                            <Crown className="w-3 h-3 shrink-0" />
                            <span>VIP</span>
                          </span>
                          <span className="text-sm font-bold text-ink">اشتراک ماهانه VIP</span>
                        </div>
                        <div className="text-[11px] text-ink-secondary leading-relaxed">
                          دسترسی نامحدود به کل خودروها + بانک قیمت‌های برنده شده قبلی
                        </div>
                        <div className="text-[11px] font-semibold text-cta-link num-stable">
                          معادل ۷/۵ گزارش تکی برای کل ۵۰ خودرو + آرشیو VIP
                        </div>
                      </div>
                    </div>
                    <div className="text-sm font-bold text-ink shrink-0 num-stable">
                      {formatToman(vipPrice)}
                    </div>
                  </div>
                </label>
              </div>

              {/* Calm Institutional Legal Clickwrap Card */}
              <label
                className={`block rounded-2xl border p-3.5 min-h-[48px] cursor-pointer transition-colors duration-[var(--duration-micro)] ${
                  disclaimerChecked
                    ? 'bg-[var(--ok-bg)]/55 border-[var(--ok-ink)]/40'
                    : 'bg-z0 border-[var(--border-z2)] hover:border-[var(--border-z3)]'
                }`}
              >
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold text-ink">
                    <ShieldCheck
                      className={`w-4 h-4 shrink-0 ${
                        disclaimerChecked ? 'text-[var(--ok-ink)]' : 'text-[var(--brand-primary)]'
                      }`}
                    />
                    <span>تاییدیه شفافیت حقوقی</span>
                  </span>
                  <span
                    className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${
                      disclaimerChecked
                        ? 'bg-[var(--ok-bg)] text-[var(--ok-ink)]'
                        : 'bg-z2 text-ink-muted border border-[var(--border-z0)]'
                    }`}
                  >
                    {disclaimerChecked ? 'تایید شد' : 'الزامی پیش از پرداخت'}
                  </span>
                </div>
                <div className="flex items-start gap-2.5">
                  <input
                    type="checkbox"
                    checked={disclaimerChecked}
                    onChange={(e) => setDisclaimerChecked(e.target.checked)}
                    className="mt-1 w-5 h-5 accent-[var(--ok-ink)] shrink-0 cursor-pointer"
                  />
                  <span className="text-xs text-ink leading-[1.65] font-medium">
                    {LEGAL_DISCLAIMER_TEXT}
                  </span>
                </div>
              </label>

              <div className="space-y-1.5">
                {!disclaimerChecked && (
                  <div className="flex items-center justify-center gap-1 text-[11px] font-semibold text-cta-link">
                    <ArrowUp className="w-3.5 h-3.5 shrink-0" />
                    <span>لطفاً ابتدا کادر «تاییدیه شفافیت حقوقی» بالا را علامت بزنید</span>
                  </div>
                )}

                <button
                  type="button"
                  disabled={!disclaimerChecked}
                  onClick={handleProceedPayment}
                  className="w-full min-h-[48px] py-3.5 px-4 rounded-2xl bg-cta hover:brightness-105 text-cta-ink disabled:bg-[var(--surface-z0)] disabled:text-[var(--ink-secondary)] disabled:border disabled:border-dashed disabled:border-[var(--border-z3)] disabled:shadow-none disabled:hover:brightness-100 font-bold text-sm flex items-center justify-center gap-2 transition-all duration-[var(--duration-press)] active:scale-[0.98] shadow-sm cursor-pointer disabled:cursor-not-allowed disabled:active:scale-100 num-stable"
                >
                  {disclaimerChecked ? (
                    <>
                      <LockOpen className="w-4 h-4 shrink-0" />
                      <span>پرداخت {formatToman(selectedAmount)} و باز کردن گزارش</span>
                    </>
                  ) : (
                    <>
                      <ShieldAlert className="w-4 h-4 shrink-0" />
                      <span>برای فعال‌شدن پرداخت، تیک سلب مسئولیت را بزنید</span>
                    </>
                  )}
                </button>
              </div>

              <p className="text-[11px] text-center text-ink-muted leading-relaxed num-stable">
                {state.user
                  ? `گزارش با واترمارک شماره ${toPersianDigits(state.user.phone)} باز می‌شود.`
                  : 'پیش از اتصال به درگاه، شماره موبایل شما با کد ۱۲۳۴ برای درج روی واترمارک دریافت می‌شود.'}
              </p>
            </div>
          </div>
        </div>
      ) : (
        /* UNLOCKED STATE: Full Anti-Copy Gallery + Audio + Checklists + Value-Added Funnel */
        <div className="space-y-5">
          {/* Legal boundary reminder */}
          <div className="surface-dark rounded-2xl bg-z2 text-ink border border-[var(--border-z2)] px-4 py-3 flex items-start gap-2.5 text-xs shadow-[var(--shadow-z2)]">
            <ShieldCheck className="w-4 h-4 text-[var(--vip-gold)] shrink-0 mt-0.5" />
            <span className="leading-[1.65] text-ink-secondary">
              <strong className="text-ink">حدود مستندسازی:</strong> تمام تصاویر و چک‌لیست‌های زیر
              صرفاً گزارش مشاهده ظاهری مستندساز در پارکینگ هستند و جایگزین کارشناسی فنی یا تشخیص رنگ
              نمی‌باشند. حفاظت ضدکپی و واترمارک پویا فعال است.
            </span>
          </div>

          {/* Standard Gallery with Dynamic Watermark & Multi-Photo Lightbox */}
          <section className="surface-z2 rounded-3xl p-4 sm:p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-base font-extrabold text-ink flex items-center gap-2">
                <Camera className="w-4 h-4 text-cta-link shrink-0" />
                <span>گالری استاندارد با واترمارک پویا و ضدکپی</span>
              </h2>
              <span className="text-[11px] text-ink-muted">
                برای بزرگ‌نمایی روی دکمه گوشه تصویر بزنید • ذخیره مستقیم مسدود است
              </span>
            </div>

            {activePhoto && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
                <div className="lg:col-span-8">
                  <div className="aspect-[4/3] w-full rounded-2xl overflow-hidden border border-[var(--border-z2)] bg-z0">
                    <WatermarkedImage
                      src={activePhoto.url}
                      alt={`${vehicle.model} - ${activePhoto.angleLabel}`}
                      angleLabel={activePhoto.angleLabel}
                      caption={activePhoto.caption}
                      fit="contain"
                      enableZoom
                      galleryPhotos={vehicle.photos}
                      activePhotoIndex={selectedPhotoIdx}
                      onPhotoIndexChange={setSelectedPhotoIdx}
                      className="w-full h-full"
                    />
                  </div>
                </div>

                <div className="lg:col-span-4 space-y-3">
                  <p className="text-xs text-ink-secondary surface-z0 rounded-xl px-3.5 py-2.5 leading-[1.7]">
                    <strong className="text-ink">توضیح زاویه ({activePhoto.angleLabel}):</strong>{' '}
                    {activePhoto.caption}
                  </p>

                  <div
                    className={`grid ${
                      vehicle.photos.length <= 2 || vehicle.photos.length === 4
                        ? 'grid-cols-2'
                        : 'grid-cols-3'
                    } sm:grid-cols-4 lg:grid-cols-2 gap-2.5 protected-media`}
                    onContextMenu={(e) => e.preventDefault()}
                  >
                    {vehicle.photos.map((photo, idx) => (
                      <button
                        key={photo.id}
                        type="button"
                        onClick={() => setSelectedPhotoIdx(idx)}
                        className={`relative rounded-xl overflow-hidden border-2 aspect-[4/3] transition-all cursor-pointer ${
                          idx === selectedPhotoIdx
                            ? 'border-[var(--cta-ochre)] ring-2 ring-[var(--cta-ochre)]/35'
                            : 'border-[var(--border-z2)] opacity-85 hover:opacity-100'
                        }`}
                      >
                        <WatermarkedImage
                          src={photo.url}
                          alt={photo.angleLabel}
                          compact
                          fit="contain"
                          className="w-full h-full pointer-events-none"
                        />
                        <div className="absolute inset-x-0 bottom-0 z-10 bg-[oklch(0.14_0.015_218/0.86)] text-white text-[10px] font-semibold py-0.5 px-1.5 truncate">
                          {photo.angleLabel}
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </section>

          {/* Engine Sound Player */}
          <EngineAudioPlayer
            key={vehicle.id}
            status={vehicle.engineSoundStatus}
            label={vehicle.engineSoundLabel}
            durationSec={vehicle.engineSoundDurationSec}
            profile={vehicle.engineAudioProfile}
            audioUrl={vehicle.engineSoundUrl}
            onRequestCustomVideo={handleRequestCustomVideoFromAudio}
          />

          {/* Type-Specific Severity-Coded Checklist + Inspector Note */}
          <section className="surface-z2 rounded-3xl p-4 sm:p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-base font-extrabold text-ink flex items-center gap-2">
                <ClipboardCheck className="w-4 h-4 text-cta-link shrink-0" />
                <span>چک‌لیست اختصاصی مزایده {typeMeta.shortLabel}</span>
              </h2>
              {renderAuctionTypePill(false)}
            </div>

            {vehicle.auctionType === 'insurance' && vehicle.insuranceChecklist && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="surface-z0 rounded-2xl p-3.5 border-s-4 border-s-[var(--border-z3)]">
                  <div className="flex flex-wrap items-center justify-between gap-1.5 text-[11px] font-semibold text-ink-secondary">
                    <span>وضعیت ظاهری شاسی و ستون‌ها</span>
                    <bdi dir="ltr" className="text-[10px] font-mono text-ink-muted">
                      Chassis &amp; Pillars
                    </bdi>
                  </div>
                  <div className="text-xs sm:text-sm font-bold text-ink mt-1 leading-[1.65]">
                    {vehicle.insuranceChecklist.chassisAndPillarsVisual}
                  </div>
                </div>

                <div
                  className={`surface-z0 rounded-2xl p-3.5 border-s-4 ${
                    vehicle.insuranceChecklist.airbagDeployed
                      ? 'border-s-[var(--urgent-bg)]'
                      : 'border-s-[var(--ok-ink)]'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-1.5 text-[11px] font-semibold text-ink-secondary">
                    <span>وضعیت باز شدن ایربگ</span>
                    <bdi dir="ltr" className="text-[10px] font-mono text-ink-muted">
                      SRS Airbag
                    </bdi>
                  </div>
                  <div className="mt-1.5">
                    <span
                      className={`inline-flex items-center gap-1 text-xs font-bold px-2.5 py-1 rounded-lg border ${
                        vehicle.insuranceChecklist.airbagDeployed
                          ? 'bg-[var(--auc-ins-bg)] text-[var(--auc-ins-fg)] border-[var(--auc-ins-dot)]/30'
                          : 'bg-[var(--ok-bg)] text-[var(--ok-ink)] border-[var(--ok-ink)]/25'
                      }`}
                    >
                      {vehicle.insuranceChecklist.airbagDeployed ? (
                        <XCircle className="w-3.5 h-3.5 shrink-0" />
                      ) : (
                        <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                      )}
                      <span>
                        {vehicle.insuranceChecklist.airbagDeployed
                          ? 'ایربگ‌ها باز شده‌اند'
                          : 'ایربگ‌ها دست‌نخورده (بسته)'}
                      </span>
                    </span>
                  </div>
                </div>

                <div className="surface-z0 rounded-2xl p-3.5 border-s-4 border-s-[var(--border-z3)]">
                  <div className="flex flex-wrap items-center justify-between gap-1.5 text-[11px] font-semibold text-ink-secondary">
                    <span>سلامت ظاهری پوسته موتور و گیربکس</span>
                    <bdi dir="ltr" className="text-[10px] font-mono text-ink-muted">
                      Engine &amp; Gearbox
                    </bdi>
                  </div>
                  <div className="text-xs sm:text-sm font-bold text-ink mt-1 leading-[1.65]">
                    {vehicle.insuranceChecklist.engineGearboxShellVisual}
                  </div>
                </div>

                <div
                  className={`surface-z0 rounded-2xl p-3.5 border-s-4 ${
                    vehicle.insuranceChecklist.plateEligibility === 'قابل شماره‌گذاری'
                      ? 'border-s-[var(--ok-ink)]'
                      : 'border-s-[var(--urgent-bg)]'
                  }`}
                >
                  <div className="text-[11px] font-semibold text-ink-secondary">
                    وضعیت شماره‌گذاری
                  </div>
                  <div className="mt-1.5">
                    <span
                      className={`inline-flex items-center gap-1 text-xs font-bold px-2.5 py-1 rounded-lg border ${
                        vehicle.insuranceChecklist.plateEligibility === 'قابل شماره‌گذاری'
                          ? 'bg-[var(--ok-bg)] text-[var(--ok-ink)] border-[var(--ok-ink)]/25'
                          : 'bg-[var(--auc-ins-bg)] text-[var(--auc-ins-fg)] border-[var(--auc-ins-dot)]/30'
                      }`}
                    >
                      {vehicle.insuranceChecklist.plateEligibility === 'قابل شماره‌گذاری' ? (
                        <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                      ) : (
                        <XCircle className="w-3.5 h-3.5 shrink-0" />
                      )}
                      <span>{vehicle.insuranceChecklist.plateEligibility}</span>
                    </span>
                  </div>
                </div>
              </div>
            )}

            {(vehicle.auctionType === 'impounded' || vehicle.auctionType === 'setad') &&
              vehicle.impoundSetadChecklist && (
                <div className="space-y-3">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="surface-z0 rounded-2xl p-3.5 flex items-center justify-between">
                      <span className="text-xs font-semibold text-ink-secondary">
                        مدت تخمینی خواب خودرو در پارکینگ
                      </span>
                      <span className="text-sm font-bold text-ink num-stable">
                        حدود {toPersianDigits(vehicle.impoundSetadChecklist.estimatedIdleMonths)} ماه
                      </span>
                    </div>

                    <div
                      className={`surface-z0 rounded-2xl p-3.5 border-s-4 flex items-center justify-between gap-2 ${
                        vehicle.impoundSetadChecklist.hasKey
                          ? 'border-s-[var(--ok-ink)]'
                          : 'border-s-[var(--urgent-bg)]'
                      }`}
                    >
                      <div className="flex flex-col gap-0.5">
                        <span className="text-xs font-semibold text-ink-secondary">
                          وضعیت سوییچ خودرو
                        </span>
                        <bdi dir="ltr" className="text-[10px] font-mono text-ink-muted text-right">
                          Key &amp; Immobilizer
                        </bdi>
                      </div>
                      <span
                        className={`inline-flex items-center gap-1 text-xs font-bold px-2.5 py-1 rounded-lg border shrink-0 ${
                          vehicle.impoundSetadChecklist.hasKey
                            ? 'bg-[var(--ok-bg)] text-[var(--ok-ink)] border-[var(--ok-ink)]/25'
                            : 'bg-[var(--auc-ins-bg)] text-[var(--auc-ins-fg)] border-[var(--auc-ins-dot)]/30'
                        }`}
                      >
                        {vehicle.impoundSetadChecklist.hasKey ? (
                          <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                        ) : (
                          <XCircle className="w-3.5 h-3.5 shrink-0" />
                        )}
                        <span>
                          {vehicle.impoundSetadChecklist.hasKey ? 'سوییچ دارد' : 'سوییچ ندارد'}
                        </span>
                      </span>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                    {(
                      [
                        { key: 'ecu', label: 'کامپیوتر موتور', en: 'ECU' },
                        { key: 'battery', label: 'باتری', en: undefined },
                        { key: 'alternator', label: 'دینام', en: undefined },
                        { key: 'catalyticConverter', label: 'کاتالیزور', en: 'Catalyst' },
                        { key: 'stereo', label: 'ضبط و پخش', en: undefined },
                        { key: 'spareTire', label: 'زاپاس و جک', en: undefined },
                      ] as const
                    ).map((part) => {
                      const status = vehicle.impoundSetadChecklist!.partsInventory[part.key];
                      const meta = getPartAvailabilityMeta(status);
                      const PartIcon = PART_STATUS_ICONS[meta.iconName];
                      const spineColor =
                        status === 'present'
                          ? 'border-s-[var(--ok-ink)]'
                          : status === 'missing'
                            ? 'border-s-[var(--auc-ins-dot)]'
                            : 'border-s-[var(--ink-muted)]/45';
                      return (
                        <div
                          key={part.key}
                          className={`surface-z0 border-s-4 ${spineColor} rounded-xl p-3 flex flex-col gap-1.5`}
                        >
                          <div className="flex items-center justify-between gap-1">
                            <span className="text-xs font-bold text-ink">{part.label}</span>
                            {part.en && (
                              <bdi dir="ltr" className="text-[10px] font-mono text-ink-muted">
                                {part.en}
                              </bdi>
                            )}
                          </div>
                          <span
                            className={`self-start inline-flex items-center gap-1 text-[11px] font-bold px-2 py-0.5 rounded-md border ${meta.badgeClass}`}
                          >
                            <PartIcon className="w-3 h-3 shrink-0" />
                            <span>{meta.label}</span>
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

            {vehicle.auctionType === 'governmental' && vehicle.governmentalChecklist && (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="surface-z0 rounded-2xl p-3.5 border-s-4 border-s-[var(--auc-gov-dot)]">
                  <div className="flex flex-wrap items-center justify-between gap-1.5 text-[11px] font-semibold text-ink-secondary">
                    <span>کارکرد کیلومترشمار</span>
                    <bdi dir="ltr" className="text-[10px] font-mono text-ink-muted">
                      Odometer
                    </bdi>
                  </div>
                  <div className="text-sm font-bold text-ink mt-1 num-stable">
                    {vehicle.governmentalChecklist.odometerKm !== null
                      ? `${formatPersianNumber(vehicle.governmentalChecklist.odometerKm)} کیلومتر`
                      : 'غیرقابل خواندن'}
                  </div>
                  <p className="text-[11px] text-ink-muted mt-1 leading-relaxed">
                    {vehicle.governmentalChecklist.odometerNote}
                  </p>
                </div>

                <div className="surface-z0 rounded-2xl p-3.5 border-s-4 border-s-[var(--border-z3)]">
                  <div className="text-[11px] font-semibold text-ink-secondary">
                    وضعیت پوسیدگی ظاهری
                  </div>
                  <div className="text-xs sm:text-sm font-bold text-ink mt-1 leading-[1.65]">
                    {vehicle.governmentalChecklist.rustVisualStatus}
                  </div>
                </div>

                <div className="surface-z0 rounded-2xl p-3.5 border-s-4 border-s-[var(--border-z3)]">
                  <div className="text-[11px] font-semibold text-ink-secondary">
                    شرایط بدهی خلافی و عوارض نقل‌وانتقال
                  </div>
                  <div className="text-xs font-bold text-ink mt-1 leading-[1.65]">
                    {vehicle.governmentalChecklist.finesAndTransferTerms}
                  </div>
                </div>
              </div>
            )}

            <div className="bg-[var(--warn-bg)] border border-[var(--warn-ink)]/25 rounded-2xl p-3.5 text-xs text-[var(--warn-ink)] leading-[1.7] flex items-start gap-2">
              <FileWarning className="w-4 h-4 shrink-0 mt-0.5" />
              <div>
                <strong>یادداشت مستندساز:</strong> {vehicle.inspectorNote}
              </div>
            </div>
          </section>

          {/* Layer 5: Missing Parts Estimator + Missing-Parts Cost Impact Meter */}
          <section className="surface-z2 rounded-3xl p-4 sm:p-5 space-y-4">
            <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-3">
              <div>
                <h2 className="text-base font-extrabold text-ink flex items-center gap-2">
                  <Wrench className="w-4 h-4 text-cta-link shrink-0" />
                  <span>برآورد هوشمند هزینه قطعات کسری و استعلام استوک</span>
                </h2>
                <p className="text-xs text-ink-secondary mt-0.5 leading-relaxed">
                  تخمین هزینه بازگردانی قطعات مفقودشده یا آسیب‌دیده از شبکه استوک‌فروشان همکار
                </p>
              </div>

              {missingOnly.length > 0 && missingImpact && (
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 shrink-0">
                  <div className="bg-[var(--auc-ins-bg)] border border-[var(--auc-ins-dot)]/30 rounded-2xl px-3.5 py-2 space-y-1">
                    <div className="text-xs font-bold text-[var(--auc-ins-fg)] num-stable">
                      برآورد کل: {formatToman(missingTotals.min)} تا{' '}
                      {formatToman(missingTotals.max)}
                    </div>
                    <div className="flex items-center gap-2 text-[11px] font-semibold text-[var(--auc-ins-fg)] num-stable">
                      <span>اثر بر قیمت پایه:</span>
                      <span>{missingImpact.pctLabel}</span>
                    </div>
                    <div
                      className="h-1.5 w-full rounded-full bg-z0 overflow-hidden"
                      aria-hidden="true"
                    >
                      <div
                        className="h-full rounded-full bg-[var(--auc-ins-dot)]"
                        style={{ width: `${missingImpact.barWidthPct}%` }}
                      />
                    </div>
                  </div>

                  <div className="surface-z0 rounded-2xl px-3.5 py-2 border-s-4 border-s-[var(--cta-ochre)]">
                    <div className="text-[11px] font-semibold text-ink-secondary">
                      برآورد قیمت پایه + کسری قطعات مشهود
                    </div>
                    <div className="text-xs sm:text-sm font-bold text-ink mt-0.5 num-stable">
                      {formatMillionToman(missingImpact.combinedMin)} تا{' '}
                      {formatMillionToman(missingImpact.combinedMax)}
                    </div>
                  </div>
                </div>
              )}
            </div>

            {missingOnly.length === 0 ? (
              <div className="bg-[var(--ok-bg)] border border-[var(--ok-ink)]/25 rounded-2xl p-4 text-xs font-bold text-[var(--ok-ink)] flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>قطعه کسری عمده‌ای در بازدید ظاهری این خودرو مشاهده نشد.</span>
              </div>
            ) : (
              <div className="space-y-2.5">
                {missingOnly.map((item) => (
                  <div
                    key={item.id}
                    className="surface-z0 border-s-4 border-s-[var(--auc-ins-dot)] flex flex-col sm:flex-row sm:items-center justify-between gap-2 rounded-2xl p-3.5"
                  >
                    <div>
                      <div className="text-xs sm:text-sm font-bold text-ink">{item.partName}</div>
                      <div className="text-[11px] text-ink-secondary mt-0.5">
                        تامین‌کننده پیشنهادی: {item.stockPartnerName ?? 'شبکه استوک‌فروش همکار'}
                        {item.note ? ` • ${item.note}` : ''}
                      </div>
                    </div>
                    <div className="flex items-center justify-between sm:justify-end gap-2.5">
                      <span className="text-xs font-bold text-ink num-stable">
                        {formatToman(item.estimatedMinPrice)} تا{' '}
                        {formatToman(item.estimatedMaxPrice)}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          handleBookReleaseService(
                            'stock_parts_inquiry',
                            'استعلام قطعه از استوک‌فروش همکار',
                            `استعلام قطعه: ${item.partName} (${item.stockPartnerName ?? 'همکار'})`
                          )
                        }
                        className="inline-flex items-center gap-1 text-[11px] font-bold bg-[var(--brand-primary)] hover:brightness-110 text-[var(--on-brand)] px-3 py-1.5 rounded-lg transition-transform duration-[var(--duration-press)] active:scale-[0.97] cursor-pointer"
                      >
                        <ShoppingBag className="w-3.5 h-3.5" />
                        <span>استعلام فوری</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Layer 5: Release-Day Services Quick Booking */}
          <section className="surface-z2 rounded-3xl p-4 sm:p-5 space-y-3.5">
            <div>
              <h2 className="text-base font-extrabold text-ink flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-cta-link shrink-0" />
                <span>خدمات روز ترخیص و پس از برنده شدن</span>
              </h2>
              <p className="text-xs text-ink-secondary mt-0.5">
                رزرو با یک کلیک بر اساس آدرس پارکینگ این خودرو ({vehicle.parkingName})
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="surface-z0 rounded-2xl p-4 flex flex-col justify-between gap-3">
                <div className="space-y-1.5">
                  <div className="w-9 h-9 rounded-xl bg-[var(--warn-bg)] text-[var(--warn-ink)] flex items-center justify-center">
                    <Truck className="w-5 h-5" />
                  </div>
                  <div className="text-sm font-bold text-ink">خودروبر / جرثقیل کفی</div>
                  <p className="text-[11px] text-ink-secondary leading-[1.65]">
                    حمل مستقیم از درب پارکینگ مزایده به صافکاری یا محل مورد نظر با نرخ مصوب همکار
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    handleBookReleaseService(
                      'tow_truck',
                      'رزرو خودروبر / جرثقیل کفی',
                      'درخواست حمل خودرو با کفی از پارکینگ مزایده'
                    )
                  }
                  className="w-full min-h-[40px] py-2.5 rounded-xl bg-[var(--brand-primary)] hover:brightness-110 text-[var(--on-brand)] text-xs font-bold transition-transform duration-[var(--duration-press)] active:scale-[0.97] cursor-pointer"
                >
                  رزرو فوری خودروبر
                </button>
              </div>

              <div className="surface-z0 rounded-2xl p-4 flex flex-col justify-between gap-3">
                <div className="space-y-1.5">
                  <div className="w-9 h-9 rounded-xl bg-[var(--auc-gov-bg)] text-[var(--auc-gov-fg)] flex items-center justify-center">
                    <KeyRound className="w-5 h-5" />
                  </div>
                  <div className="text-sm font-bold text-ink">کلیدساز سیار در محل</div>
                  <p className="text-[11px] text-ink-secondary leading-[1.65]">
                    ساخت سوییچ یدک و کددهی ایموبلایزر برای خودروهای فاقد سوییچ در روز ترخیص
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    handleBookReleaseService(
                      'mobile_locksmith',
                      'رزرو کلیدساز سیار',
                      'درخواست تراش و کددهی سوییچ در محل پارکینگ'
                    )
                  }
                  className="w-full min-h-[40px] py-2.5 rounded-xl bg-[var(--brand-primary)] hover:brightness-110 text-[var(--on-brand)] text-xs font-bold transition-transform duration-[var(--duration-press)] active:scale-[0.97] cursor-pointer"
                >
                  اعزام کلیدساز سیار
                </button>
              </div>

              <div className="surface-z0 rounded-2xl p-4 flex flex-col justify-between gap-3">
                <div className="space-y-1.5">
                  <div className="w-9 h-9 rounded-xl bg-[var(--ok-bg)] text-[var(--ok-ink)] flex items-center justify-center">
                    <BatteryCharging className="w-5 h-5" />
                  </div>
                  <div className="text-sm font-bold text-ink">باتری‌ساز و امداد باتری</div>
                  <p className="text-[11px] text-ink-secondary leading-[1.65]">
                    تست برق، باتری‌به‌باتری و نصب باتری نو در پارکینگ جهت روشن‌کردن و خروج خودرو
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    handleBookReleaseService(
                      'battery_tech',
                      'رزرو باتری‌ساز سیار',
                      'درخواست نصب باتری و تست برق در محل پارکینگ'
                    )
                  }
                  className="w-full min-h-[40px] py-2.5 rounded-xl bg-[var(--brand-primary)] hover:brightness-110 text-[var(--on-brand)] text-xs font-bold transition-transform duration-[var(--duration-press)] active:scale-[0.97] cursor-pointer"
                >
                  درخواست باتری‌ساز
                </button>
              </div>
            </div>
          </section>
        </div>
      )}

      {/* Layer 4 & Layer 5b Action Bar (Accessible for Setad Brokerage, Custom Video & Winner Resale) */}
      <section ref={layer4Ref} className="surface-z2 rounded-3xl p-4 sm:p-5 space-y-3">
        <div className="flex items-center gap-2">
          <Layers className="w-4 h-4 text-cta-link shrink-0" />
          <h2 className="text-base font-extrabold text-ink">
            کارگزاری سامانه ستاد، ویدئوی اختصاصی و فروش فوری برنده
          </h2>
        </div>

        <div className={`grid grid-cols-1 ${unlocked ? 'sm:grid-cols-3' : 'sm:grid-cols-2'} gap-3`}>
          <button
            type="button"
            onClick={() => setSetadOpen((v) => !v)}
            className="flex items-center justify-between gap-2 p-3.5 rounded-2xl border border-[var(--ok-ink)]/25 bg-[var(--ok-bg)] hover:brightness-98 text-[var(--ok-ink)] text-right transition-all duration-[var(--duration-press)] active:scale-[0.98] cursor-pointer"
          >
            <div>
              <div className="text-xs sm:text-sm font-bold">کارگزاری سامانه ستاد ایران</div>
              <div className="text-[11px] opacity-85">ثبت‌نام توکن و ارسال قیمت آنلاین</div>
            </div>
            <Gavel className="w-5 h-5 shrink-0" />
          </button>

          <button
            type="button"
            onClick={() => setVideoOpen((v) => !v)}
            className="flex items-center justify-between gap-2 p-3.5 rounded-2xl border border-[var(--warn-ink)]/25 bg-[var(--warn-bg)] hover:brightness-98 text-[var(--warn-ink)] text-right transition-all duration-[var(--duration-press)] active:scale-[0.98] cursor-pointer"
          >
            <div>
              <div className="text-xs sm:text-sm font-bold">درخواست ویدئوی اختصاصی</div>
              <div className="text-[11px] opacity-85">فیلم‌برداری سفارشی از قطعه دلخواه</div>
            </div>
            <Video className="w-5 h-5 shrink-0" />
          </button>

          {unlocked && (
            <button
              type="button"
              onClick={() => setResaleOpen((v) => !v)}
              className="surface-dark flex items-center justify-between gap-2 p-3.5 rounded-2xl border border-[var(--border-z2)] bg-z2 hover:bg-z3 text-ink text-right transition-all duration-[var(--duration-press)] active:scale-[0.98] cursor-pointer"
            >
              <div>
                <div className="text-xs sm:text-sm font-bold text-[var(--vip-gold)]">
                  تبدیل به ویترین فروش فوری
                </div>
                <div className="text-[11px] text-ink-secondary">
                  مخصوص برنده مزایده برای فروش مجدد
                </div>
              </div>
              <Tag className="w-5 h-5 text-[var(--vip-gold)] shrink-0" />
            </button>
          )}
        </div>

        {/* Locked Funnel Hygiene: Collapse Layer 5b behind compact disclosure when locked */}
        {!unlocked && (
          <div className="pt-1">
            <button
              type="button"
              onClick={() => setLockedResaleDisclosed((v) => !v)}
              aria-expanded={lockedResaleDisclosed}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-ink-secondary hover:text-ink px-2.5 py-1.5 rounded-lg bg-z0 border border-[var(--border-z0)] cursor-pointer"
            >
              <Tag className="w-3.5 h-3.5 text-cta-link shrink-0" />
              <span>برنده این خودرو هستید؟ ثبت در ویترین فروش فوری</span>
              <ChevronDown
                className={`w-3.5 h-3.5 transition-transform duration-[var(--duration-micro)] ${
                  lockedResaleDisclosed ? 'rotate-180' : ''
                }`}
              />
            </button>

            {lockedResaleDisclosed && (
              <div className="mt-2.5">
                <button
                  type="button"
                  onClick={() => setResaleOpen((v) => !v)}
                  className="surface-dark w-full sm:w-auto flex items-center justify-between gap-3 p-3.5 rounded-2xl border border-[var(--border-z2)] bg-z2 hover:bg-z3 text-ink text-right transition-all duration-[var(--duration-press)] active:scale-[0.98] cursor-pointer"
                >
                  <div>
                    <div className="text-xs sm:text-sm font-bold text-[var(--vip-gold)]">
                      تبدیل به ویترین فروش فوری
                    </div>
                    <div className="text-[11px] text-ink-secondary">
                      مخصوص برنده مزایده برای فروش مجدد
                    </div>
                  </div>
                  <Tag className="w-5 h-5 text-[var(--vip-gold)] shrink-0" />
                </button>
              </div>
            )}
          </div>
        )}

        {/* Setad Brokerage Form */}
        {setadOpen && (
          <form
            onSubmit={handleSetadSubmit}
            className="bg-[var(--ok-bg)]/50 border border-[var(--ok-ink)]/25 rounded-2xl p-4 space-y-3"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="text-sm font-bold text-ink">
                ثبت درخواست کارگزاری ثبت‌نام و پیشنهاد در سامانه ستاد ایران
              </div>
              <span className="text-xs font-bold text-[var(--ok-ink)] num-stable">
                کارمزد خدمات: ۱,۲۰۰,۰۰۰ تومان
              </span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-start">
              <input
                type="text"
                required
                value={setadName}
                onChange={(e) => setSetadName(e.target.value)}
                placeholder="نام و نام خانوادگی متقاضی"
                className="w-full px-3 py-2.5 rounded-xl border border-[var(--border-z2)] bg-z2 text-ink text-base sm:text-xs"
              />
              <select
                value={setadTokenStatus}
                onChange={(e) =>
                  setSetadTokenStatus(e.target.value as 'has_token' | 'needs_registration')
                }
                className="w-full px-3 py-2.5 rounded-xl border border-[var(--border-z2)] bg-z2 text-ink text-base sm:text-xs font-semibold"
              >
                <option value="needs_registration">
                  توکن ستاد ندارم (ثبت‌نام + ارسال پیشنهاد)
                </option>
                <option value="has_token">توکن امضای الکترونیک دارم</option>
              </select>
              <div>
                <input
                  type="number"
                  inputMode="numeric"
                  required
                  value={setadMaxBid}
                  onChange={(e) => setSetadMaxBid(e.target.value)}
                  placeholder="سقف مبلغ پیشنهاد (تومان)"
                  className="w-full px-3 py-2.5 rounded-xl border border-[var(--border-z2)] bg-z2 text-ink text-base sm:text-xs num-stable"
                />
                {setadBidPreview !== null && (
                  <div className="text-[11px] font-semibold text-[var(--ok-ink)] mt-1 num-stable">
                    معادل: {formatMillionToman(setadBidPreview)}
                  </div>
                )}
              </div>
            </div>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <span className="text-[11px] text-ink-secondary flex items-start gap-1.5 leading-relaxed">
                <AlertTriangle className="w-3.5 h-3.5 text-[var(--warn-ink)] shrink-0 mt-0.5" />
                <span>
                  کارگزار ما فقط ثبت پیشنهاد فنی در سامانه ستاد را انجام می‌دهد و تعهدی در برنده
                  شدن ندارد.
                </span>
              </span>
              <button
                type="submit"
                className="shrink-0 bg-[var(--ok-ink)] hover:brightness-110 text-[var(--on-brand)] text-xs font-bold px-4 py-2.5 rounded-xl transition-transform duration-[var(--duration-press)] active:scale-[0.97] cursor-pointer"
              >
                ثبت درخواست کارگزاری
              </button>
            </div>
          </form>
        )}

        {/* Custom Video Request Form */}
        {videoOpen && (
          <form
            onSubmit={handleVideoSubmit}
            className="bg-[var(--warn-bg)]/55 border border-[var(--warn-ink)]/25 rounded-2xl p-4 space-y-3"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="text-sm font-bold text-ink">
                درخواست ویدئوی اختصاصی از قطعه دلخواه در روز بازدید
              </div>
              <span className="text-xs font-bold text-[var(--warn-ink)] num-stable">
                تعرفه ثابت: ۶۵۰,۰۰۰ تومان
              </span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <select
                value={videoPart}
                onChange={(e) => setVideoPart(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl border border-[var(--border-z2)] bg-z2 text-ink text-base sm:text-xs font-semibold"
              >
                <option value="زیربندی و شاسی جلو">زیربندی، کاتالیزور و شاسی جلو</option>
                <option value="شماره موتور و پلاک کوب">شماره موتور و پلاک کوب بدنه</option>
                <option value="سینی صندوق عقب و سقف">سینی صندوق عقب، سقف و ستون‌ها</option>
                <option value="تست روشن کردن پشت آمپر">روشن کردن پشت آمپر و چراغ‌های چک</option>
              </select>
              <input
                type="text"
                value={videoNote}
                onChange={(e) => setVideoNote(e.target.value)}
                placeholder="زاویه یا توضیح دلخواه برای مستندساز..."
                className="w-full px-3 py-2.5 rounded-xl border border-[var(--border-z2)] bg-z2 text-ink text-base sm:text-xs"
              />
            </div>
            <div className="flex justify-end">
              <button
                type="submit"
                className="bg-cta hover:brightness-105 text-cta-ink text-xs font-bold px-4 py-2.5 rounded-xl transition-transform duration-[var(--duration-press)] active:scale-[0.97] cursor-pointer"
              >
                ثبت سفارش ویدئوی اختصاصی
              </button>
            </div>
          </form>
        )}

        {/* Instant Resale Showcase Conversion Form */}
        {resaleOpen && (
          <form
            onSubmit={handlePublishResale}
            className="surface-dark bg-z2 text-ink border border-[var(--border-z2)] rounded-2xl p-4 space-y-3"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="text-sm font-bold text-[var(--vip-gold)]">
                تبدیل صفحه خودرو به «ویترین فروش فوری» (ویژه برنده مزایده)
              </div>
              <span className="text-[11px] text-ink-secondary">لینک به مستندات اولیه خودرو</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-start">
              <div>
                <label className="block text-[11px] text-ink-secondary mb-1">
                  قیمت برنده شده (تومان)
                </label>
                <input
                  type="number"
                  inputMode="numeric"
                  required
                  value={resaleWinPrice}
                  onChange={(e) => setResaleWinPrice(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-z0 border border-[var(--border-z0)] text-ink text-base sm:text-xs font-bold num-stable"
                />
                {resaleWinPreview !== null && (
                  <div className="text-[11px] text-[var(--vip-gold)] mt-1 num-stable">
                    معادل: {formatMillionToman(resaleWinPreview)}
                  </div>
                )}
              </div>
              <div>
                <label className="block text-[11px] text-ink-secondary mb-1">
                  قیمت فروش فوری پیشنهادی (تومان)
                </label>
                <input
                  type="number"
                  inputMode="numeric"
                  required
                  value={resaleAskPrice}
                  onChange={(e) => setResaleAskPrice(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-z0 border border-[var(--border-z0)] text-ink text-base sm:text-xs font-bold num-stable"
                />
                {resaleAskPreview !== null && (
                  <div className="text-[11px] text-[var(--vip-gold)] mt-1 num-stable">
                    معادل: {formatMillionToman(resaleAskPreview)}
                  </div>
                )}
              </div>
              <div>
                <label className="block text-[11px] text-ink-secondary mb-1">
                  وضعیت فعلی خودرو
                </label>
                <input
                  type="text"
                  required
                  value={resaleStatusTag}
                  onChange={(e) => setResaleStatusTag(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-z0 border border-[var(--border-z0)] text-ink text-base sm:text-xs"
                />
              </div>
            </div>
            <textarea
              rows={2}
              value={resaleDesc}
              onChange={(e) => setResaleDesc(e.target.value)}
              placeholder="توضیحات تکمیلی برای خریداران (مثلاً: ترخیص شده، آماده سند در محضر)..."
              className="w-full px-3 py-2 rounded-xl bg-z0 border border-[var(--border-z0)] text-ink text-base sm:text-xs leading-relaxed"
            />
            <div className="flex justify-end">
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 bg-cta hover:brightness-105 text-cta-ink text-xs font-bold px-4 py-2.5 rounded-xl transition-transform duration-[var(--duration-press)] active:scale-[0.97] cursor-pointer"
              >
                <PackageCheck className="w-4 h-4" />
                <span>انتشار در ویترین فروش فوری</span>
              </button>
            </div>
          </form>
        )}
      </section>

      {/* Sticky Mobile Paywall Jump Bar (only when locked & #unlock-paywall scrolled out of view) */}
      {!unlocked && isPaywallOutOfView && (
        <div className="lg:hidden fixed bottom-[calc(4.5rem+env(safe-area-inset-bottom))] inset-x-3 z-30 surface-z3 rounded-2xl border border-[var(--cta-ochre)]/55 px-3.5 py-2.5 flex items-center justify-between gap-2.5 shadow-[var(--shadow-z3)]">
          <div className="min-w-0">
            <div className="text-xs font-bold text-ink truncate">بازگشایی گزارش کامل</div>
            <div className="text-[11px] font-semibold text-cta-link num-stable">
              شروع از {formatToman(singlePrice)}
            </div>
          </div>
          <button
            type="button"
            onClick={scrollToPaywall}
            className="shrink-0 inline-flex items-center gap-1.5 min-h-[40px] rounded-xl bg-cta hover:brightness-105 text-cta-ink font-bold text-xs px-3.5 py-2 shadow-sm transition-transform duration-[var(--duration-press)] active:scale-[0.97] cursor-pointer"
          >
            <LockOpen className="w-3.5 h-3.5 shrink-0" />
            <span>رفتن به بخش پرداخت</span>
          </button>
        </div>
      )}
    </div>
  );
};
