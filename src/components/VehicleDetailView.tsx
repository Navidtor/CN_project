import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  BatteryCharging,
  CalendarClock,
  Camera,
  CheckCircle2,
  ClipboardCheck,
  Crown,
  FileWarning,
  Gavel,
  KeyRound,
  Layers,
  Lock,
  LockOpen,
  MapPin,
  PackageCheck,
  ShieldAlert,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Tag,
  Truck,
  Video,
  Wrench,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import type { PurchaseKind, ServiceRequestType, VehicleReport } from '../types/auction';
import {
  AUCTION_TYPE_META,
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

  const [selectedPhotoIdx, setSelectedPhotoIdx] = useState(0);
  const [purchaseKind, setPurchaseKind] = useState<PurchaseKind>('single');
  const [disclaimerChecked, setDisclaimerChecked] = useState(false);
  const paywallRef = useRef<HTMLDivElement | null>(null);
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

  const activePhoto = vehicle.photos[selectedPhotoIdx] ?? vehicle.photos[0];

  const selectedAmount =
    purchaseKind === 'single'
      ? singlePrice
      : purchaseKind === 'pack' && packPricing.isEligible
        ? packPricing.packPrice
        : vipPrice;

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

  return (
    <div className="space-y-5">
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={closeVehicleDetail}
          className="inline-flex items-center gap-1.5 text-sm font-bold text-slate-700 hover:text-slate-950 bg-white border border-slate-200 px-3.5 py-2 rounded-xl shadow-sm cursor-pointer"
        >
          <ArrowRight className="w-4 h-4" />
          <span>بازگشت به لیست مزایده‌ها</span>
        </button>

        <div className="flex items-center gap-2">
          <span
            className={`text-xs font-bold px-3 py-1 rounded-full border ${typeMeta.badgeClass}`}
          >
            {typeMeta.label}
          </span>
          <CountdownBadge deadlineIso={vehicle.deadlineIso} />
        </div>
      </div>

      {/* Header Title Card */}
      <section className="bg-white rounded-3xl border border-slate-200 p-5 shadow-sm space-y-4">
        <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
          <div className="space-y-1.5 min-w-0">
            <div className="text-xs font-semibold text-slate-500">{vehicle.auctionTitle}</div>
            <h1 className="text-lg sm:text-2xl font-extrabold text-slate-900">
              {vehicle.model}
            </h1>
            {(vehicle.lotCode || vehicle.trimBadgeEn) && (
              <div className="flex flex-wrap items-center gap-2">
                {vehicle.lotCode && (
                  <span
                    dir="ltr"
                    className="inline-flex items-center font-mono text-[11px] font-bold bg-slate-900 text-amber-300 px-2.5 py-0.5 rounded-md tracking-tight"
                  >
                    Lot #{vehicle.lotCode}
                  </span>
                )}
                {vehicle.trimBadgeEn && (
                  <span
                    dir="ltr"
                    className="inline-flex items-center text-xs font-semibold text-slate-600 bg-slate-100 border border-slate-200 px-2.5 py-0.5 rounded-md max-w-full truncate"
                  >
                    {vehicle.trimBadgeEn}
                  </span>
                )}
              </div>
            )}
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-600">
              <span className="bg-slate-100 px-2.5 py-1 rounded-lg font-semibold">
                سال ساخت: {toPersianDigits(vehicle.year)}
              </span>
              <span className="bg-slate-100 px-2.5 py-1 rounded-lg font-semibold">
                رنگ ظاهری: {vehicle.color}
              </span>
              {unlocked ? (
                <span className="inline-flex items-center gap-1 bg-emerald-100 text-emerald-800 px-2.5 py-1 rounded-lg font-bold">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>گزارش کامل باز شده</span>
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 bg-amber-100 text-amber-900 px-2.5 py-1 rounded-lg font-bold">
                  <Lock className="w-3.5 h-3.5" />
                  <span>حالت پیش‌نمایش عمومی (قفل)</span>
                </span>
              )}
            </div>
          </div>

          <div className="bg-slate-900 text-white rounded-2xl p-4 shrink-0 min-w-[220px]">
            <div className="text-[11px] text-slate-400">قیمت پایه اعلامی مزایده</div>
            <div className="text-lg sm:text-xl font-extrabold text-amber-400 mt-0.5">
              {formatToman(vehicle.basePrice)}
            </div>
            <div className="text-[11px] text-slate-300 mt-1">
              مبلغ سپرده شرکت: {formatToman(vehicle.depositAmount)}
            </div>
          </div>
        </div>

        {/* Mobile Quick-Jump Unlock Strip when locked */}
        {!unlocked && (
          <div className="lg:hidden flex items-center justify-between gap-2.5 rounded-2xl bg-amber-50 border border-amber-300 px-3.5 py-2.5">
            <div>
              <div className="text-xs font-extrabold text-slate-900">
                گزارش کامل قفل است
              </div>
              <div className="text-[11px] font-semibold text-amber-900">
                شروع از {formatToman(singlePrice)}
              </div>
            </div>
            <button
              type="button"
              onClick={scrollToPaywall}
              className="shrink-0 inline-flex items-center gap-1.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 font-extrabold text-xs px-3 py-2 shadow-sm cursor-pointer"
            >
              <LockOpen className="w-3.5 h-3.5" />
              <span>انتخاب مدل و بازگشایی</span>
            </button>
          </div>
        )}

        {/* Public Auction Terms (Always Visible) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 pt-2 border-t border-slate-100">
          <div className="bg-slate-50 rounded-2xl p-3.5 border border-slate-200/80 space-y-1">
            <div className="flex items-center gap-1.5 text-xs font-bold text-slate-700">
              <MapPin className="w-4 h-4 text-amber-600" />
              <span>لوکیشن و پارکینگ نگهداری</span>
            </div>
            <div className="text-xs font-semibold text-slate-900">{vehicle.parkingName}</div>
            <p className="text-[11px] text-slate-600 leading-relaxed">{vehicle.parkingAddress}</p>
            <p className="text-[11px] text-amber-800 font-medium">{vehicle.parkingMapHint}</p>
          </div>

          <div className="bg-slate-50 rounded-2xl p-3.5 border border-slate-200/80 space-y-1">
            <div className="flex items-center gap-1.5 text-xs font-bold text-slate-700">
              <CalendarClock className="w-4 h-4 text-amber-600" />
              <span>ساعت بازدید حضوری</span>
            </div>
            <div className="text-xs font-semibold text-slate-900">{vehicle.visitingHours}</div>
            <p className="text-[11px] text-slate-600 leading-relaxed">
              تعداد کل خودروهای این مزایده: {toPersianDigits(auctionCars.length)} دستگاه
            </p>
          </div>

          <div className="bg-slate-50 rounded-2xl p-3.5 border border-slate-200/80 space-y-1 sm:col-span-2 lg:col-span-1">
            <div className="flex items-center gap-1.5 text-xs font-bold text-slate-700">
              <Gavel className="w-4 h-4 text-amber-600" />
              <span>نحوه پرداخت و سپرده</span>
            </div>
            <p className="text-xs text-slate-700 leading-relaxed">{vehicle.paymentMethod}</p>
          </div>
        </div>
      </section>

      {/* LOCKED STATE: Blurred Teasers + Legal Disclaimer + Paywall */}
      {!unlocked ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Left/Top: Blurred Gallery & Checklist Teaser */}
          <div className="lg:col-span-7 space-y-4">
            <div className="bg-white rounded-3xl border border-slate-200 p-4 sm:p-5 shadow-sm space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-sm sm:text-base font-extrabold text-slate-900 flex items-center gap-2">
                  <Camera className="w-4 h-4 text-amber-600" />
                  <span>پیش‌نمایش گالری عکس‌های مستندسازی ({toPersianDigits(vehicle.photos.length)} زاویه)</span>
                </h2>
                <span className="text-[11px] font-bold bg-slate-100 text-slate-600 px-2.5 py-1 rounded-full">
                  مات‌شده تا زمان پرداخت
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3">
                {vehicle.photos.map((photo) => (
                  <div key={photo.id} className="relative rounded-2xl overflow-hidden aspect-[4/3]">
                    <WatermarkedImage
                      src={photo.url}
                      alt={photo.angleLabel}
                      angleLabel={photo.angleLabel}
                      locked
                      className="w-full h-full"
                    />
                    <div className="absolute inset-0 z-20 flex items-center justify-center pointer-events-none">
                      <div className="w-9 h-9 rounded-full bg-slate-950/70 text-amber-400 flex items-center justify-center border border-white/20">
                        <Lock className="w-4 h-4" />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Blurred Checklist & Missing Parts Teaser */}
            <div className="bg-white rounded-3xl border border-slate-200 p-4 sm:p-5 shadow-sm space-y-3 relative overflow-hidden">
              <div className="flex items-center justify-between">
                <h2 className="text-sm sm:text-base font-extrabold text-slate-900 flex items-center gap-2">
                  <ClipboardCheck className="w-4 h-4 text-amber-600" />
                  <span>چک‌لیست اختصاصی {typeMeta.shortLabel} و کسری قطعات</span>
                </h2>
                <span className="text-xs font-bold text-rose-700 bg-rose-50 px-2.5 py-1 rounded-full">
                  {missingOnly.length > 0
                    ? `${toPersianDigits(missingOnly.length)} مورد کسری ثبت شده`
                    : 'بررسی کامل انجام شده'}
                </span>
              </div>

              <div className="space-y-2 blur-sm select-none pointer-events-none" aria-hidden="true">
                <div className="h-10 bg-slate-100 rounded-xl" />
                <div className="h-10 bg-slate-100 rounded-xl" />
                <div className="h-10 bg-slate-100 rounded-xl" />
              </div>

              <div className="bg-slate-900/95 text-white rounded-2xl p-4 flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <Lock className="w-5 h-5 text-amber-400 shrink-0" />
                  <div className="text-xs leading-relaxed">
                    <strong>گزارش کامل قفل است:</strong> با باز کردن گزارش، فایل صوتی ۱۵ ثانیه‌ای موتور،
                    وضعیت دقیق کسری قطعات، برآورد هزینه بازسازی و گالری با کیفیت باز می‌شود.
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Right/Bottom: Purchase Selector + Mandatory Legal Disclaimer */}
          <div className="lg:col-span-5">
            <div
              ref={paywallRef}
              id="unlock-paywall"
              className="bg-white rounded-3xl border-2 border-amber-300 p-5 shadow-md space-y-4 sticky top-20 scroll-mt-20"
            >
              <div>
                <h2 className="text-base sm:text-lg font-extrabold text-slate-900">
                  انتخاب مدل بازگشایی گزارش
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  هزینه گزارش تکی معادل یک‌چهارم هزینه رفت‌وآمد حضوری به پارکینگ است
                </p>
              </div>

              <div className="space-y-2.5">
                {/* Option 1: Single Report */}
                <label
                  className={`block rounded-2xl border-2 p-3.5 cursor-pointer transition-all ${
                    purchaseKind === 'single'
                      ? 'border-amber-500 bg-amber-50/70 shadow-sm'
                      : 'border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-start gap-2.5">
                      <input
                        type="radio"
                        name="purchaseKind"
                        checked={purchaseKind === 'single'}
                        onChange={() => setPurchaseKind('single')}
                        className="mt-1 accent-amber-500"
                      />
                      <div>
                        <div className="text-sm font-extrabold text-slate-900">
                          گزارش تکی این خودرو
                        </div>
                        <div className="text-[11px] text-slate-600">
                          باز کردن عکس‌ها، صدای موتور و چک‌لیست همین خودرو
                        </div>
                      </div>
                    </div>
                    <div className="text-sm font-extrabold text-slate-900 shrink-0">
                      {formatToman(singlePrice)}
                    </div>
                  </div>
                </label>

                {/* Option 2: Auction Pack (if eligible) */}
                {packPricing.isEligible && (
                  <label
                    className={`block rounded-2xl border-2 p-3.5 cursor-pointer transition-all ${
                      purchaseKind === 'pack'
                        ? 'border-amber-500 bg-amber-50/70 shadow-sm'
                        : 'border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-start gap-2.5">
                        <input
                          type="radio"
                          name="purchaseKind"
                          checked={purchaseKind === 'pack'}
                          onChange={() => setPurchaseKind('pack')}
                          className="mt-1 accent-amber-500"
                        />
                        <div>
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="text-sm font-extrabold text-slate-900">
                              پکیج کل این مزایده ({toPersianDigits(auctionCars.length)} خودرو)
                            </span>
                            <span className="text-[10px] font-extrabold bg-rose-600 text-white px-2 py-0.5 rounded-full">
                              {toPersianDigits(packPricing.discountPercent)}٪ تخفیف
                            </span>
                          </div>
                          <div className="text-[11px] text-slate-600 mt-0.5">
                            باز کردن همزمان تمام خودروهای این مزایده
                          </div>
                        </div>
                      </div>
                      <div className="text-left shrink-0">
                        <div className="text-[10px] text-slate-400 line-through">
                          {formatToman(packPricing.totalIndividualPrice)}
                        </div>
                        <div className="text-sm font-extrabold text-slate-900">
                          {formatToman(packPricing.packPrice)}
                        </div>
                      </div>
                    </div>
                  </label>
                )}

                {/* Option 3: Monthly VIP */}
                <label
                  className={`block rounded-2xl border-2 p-3.5 cursor-pointer transition-all ${
                    purchaseKind === 'vip'
                      ? 'border-amber-500 bg-slate-900 text-white shadow-sm'
                      : 'border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-start gap-2.5">
                      <input
                        type="radio"
                        name="purchaseKind"
                        checked={purchaseKind === 'vip'}
                        onChange={() => setPurchaseKind('vip')}
                        className="mt-1 accent-amber-500"
                      />
                      <div>
                        <div className="flex items-center gap-1.5">
                          <Crown className="w-4 h-4 text-amber-400" />
                          <span className="text-sm font-extrabold">اشتراک ماهانه VIP</span>
                        </div>
                        <div
                          className={`text-[11px] mt-0.5 ${
                            purchaseKind === 'vip' ? 'text-slate-300' : 'text-slate-600'
                          }`}
                        >
                          دسترسی نامحدود به کل خودروها + بانک قیمت‌های برنده شده قبلی
                        </div>
                      </div>
                    </div>
                    <div className="text-sm font-extrabold text-amber-500 shrink-0">
                      {formatToman(vipPrice)}
                    </div>
                  </div>
                </label>
              </div>

              {/* Mandatory Legal Disclaimer Checkbox */}
              <label className="flex items-start gap-2.5 p-3.5 rounded-2xl border-2 border-rose-200 bg-rose-50/70 cursor-pointer">
                <input
                  type="checkbox"
                  checked={disclaimerChecked}
                  onChange={(e) => setDisclaimerChecked(e.target.checked)}
                  className="mt-1 w-4 h-4 accent-amber-500 shrink-0"
                />
                <span className="text-xs text-slate-900 leading-relaxed font-semibold">
                  {LEGAL_DISCLAIMER_TEXT}
                </span>
              </label>

              <button
                type="button"
                disabled={!disclaimerChecked}
                onClick={handleProceedPayment}
                className="w-full py-3.5 px-4 rounded-2xl bg-amber-500 hover:bg-amber-600 disabled:bg-slate-200 disabled:text-slate-400 text-slate-950 font-extrabold text-sm flex items-center justify-center gap-2 transition-colors shadow-sm cursor-pointer disabled:cursor-not-allowed"
              >
                {disclaimerChecked ? (
                  <>
                    <LockOpen className="w-4 h-4" />
                    <span>پرداخت {formatToman(selectedAmount)} و باز کردن گزارش</span>
                  </>
                ) : (
                  <>
                    <ShieldAlert className="w-4 h-4" />
                    <span>برای فعال‌شدن پرداخت، تیک سلب مسئولیت را بزنید</span>
                  </>
                )}
              </button>

              <p className="text-[11px] text-center text-slate-500">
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
          <div className="bg-slate-900 text-slate-100 rounded-2xl px-4 py-3 flex items-start gap-2.5 text-xs border border-slate-800">
            <ShieldCheck className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
            <span>
              <strong>حدود مستندسازی:</strong> تمام تصاویر و چک‌لیست‌های زیر صرفاً گزارش مشاهده ظاهری
              مستندساز در پارکینگ هستند و جایگزین کارشناسی فنی یا تشخیص رنگ نمی‌باشند. حفاظت ضدکپی و
              واترمارک پویا فعال است.
            </span>
          </div>

          {/* Standard Gallery with Dynamic Watermark */}
          <section className="bg-white rounded-3xl border border-slate-200 p-4 sm:p-5 shadow-sm space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
                <Camera className="w-4 h-4 text-amber-600" />
                <span>گالری استاندارد با واترمارک پویا و ضدکپی</span>
              </h2>
              <span className="text-[11px] text-slate-500">
                برای بزرگ‌نمایی روی دکمه گوشه تصویر بزنید • ذخیره مستقیم مسدود است
              </span>
            </div>

            {activePhoto && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
                <div className="lg:col-span-8">
                  <div className="aspect-[4/3] w-full rounded-2xl overflow-hidden border border-slate-200 bg-slate-900">
                    <WatermarkedImage
                      src={activePhoto.url}
                      alt={`${vehicle.model} - ${activePhoto.angleLabel}`}
                      angleLabel={activePhoto.angleLabel}
                      caption={activePhoto.caption}
                      fit="contain"
                      enableZoom
                      className="w-full h-full"
                    />
                  </div>
                </div>

                <div className="lg:col-span-4 space-y-3">
                  <p className="text-xs text-slate-700 bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 leading-relaxed">
                    <strong>توضیح زاویه ({activePhoto.angleLabel}):</strong> {activePhoto.caption}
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
                            ? 'border-amber-500 ring-2 ring-amber-300'
                            : 'border-slate-200 opacity-80 hover:opacity-100'
                        }`}
                      >
                        <WatermarkedImage
                          src={photo.url}
                          alt={photo.angleLabel}
                          compact
                          fit="contain"
                          className="w-full h-full pointer-events-none"
                        />
                        <div className="absolute inset-x-0 bottom-0 z-10 bg-slate-950/75 text-white text-[10px] font-semibold py-0.5 px-1 truncate">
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
          />

          {/* Type-Specific Checklist + Inspector Note */}
          <section className="bg-white rounded-3xl border border-slate-200 p-4 sm:p-5 shadow-sm space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
                <ClipboardCheck className="w-4 h-4 text-amber-600" />
                <span>چک‌لیست اختصاصی مزایده {typeMeta.shortLabel}</span>
              </h2>
              <span className={`text-xs font-bold px-2.5 py-1 rounded-full border ${typeMeta.badgeClass}`}>
                {typeMeta.label}
              </span>
            </div>

            {vehicle.auctionType === 'insurance' && vehicle.insuranceChecklist && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="bg-slate-50 rounded-2xl p-3.5 border border-slate-200">
                  <div className="flex flex-wrap items-center justify-between gap-1.5 text-[11px] font-semibold text-slate-500">
                    <span>وضعیت ظاهری شاسی و ستون‌ها</span>
                    <span dir="ltr" className="text-[10px] font-mono text-slate-400">
                      Chassis &amp; Pillars
                    </span>
                  </div>
                  <div className="text-xs sm:text-sm font-bold text-slate-900 mt-1 leading-relaxed">
                    {vehicle.insuranceChecklist.chassisAndPillarsVisual}
                  </div>
                </div>

                <div className="bg-slate-50 rounded-2xl p-3.5 border border-slate-200">
                  <div className="flex flex-wrap items-center justify-between gap-1.5 text-[11px] font-semibold text-slate-500">
                    <span>وضعیت باز شدن ایربگ</span>
                    <span dir="ltr" className="text-[10px] font-mono text-slate-400">
                      SRS Airbag
                    </span>
                  </div>
                  <div className="mt-1">
                    <span
                      className={`inline-flex items-center gap-1 text-xs font-bold px-2.5 py-1 rounded-lg ${
                        vehicle.insuranceChecklist.airbagDeployed
                          ? 'bg-rose-100 text-rose-800'
                          : 'bg-emerald-100 text-emerald-800'
                      }`}
                    >
                      {vehicle.insuranceChecklist.airbagDeployed
                        ? 'ایربگ‌ها باز شده‌اند'
                        : 'ایربگ‌ها دست‌نخورده (بسته)'}
                    </span>
                  </div>
                </div>

                <div className="bg-slate-50 rounded-2xl p-3.5 border border-slate-200">
                  <div className="flex flex-wrap items-center justify-between gap-1.5 text-[11px] font-semibold text-slate-500">
                    <span>سلامت ظاهری پوسته موتور و گیربکس</span>
                    <span dir="ltr" className="text-[10px] font-mono text-slate-400">
                      Engine &amp; Gearbox
                    </span>
                  </div>
                  <div className="text-xs sm:text-sm font-bold text-slate-900 mt-1 leading-relaxed">
                    {vehicle.insuranceChecklist.engineGearboxShellVisual}
                  </div>
                </div>

                <div className="bg-slate-50 rounded-2xl p-3.5 border border-slate-200">
                  <div className="text-[11px] font-semibold text-slate-500">وضعیت شماره‌گذاری</div>
                  <div className="mt-1">
                    <span
                      className={`inline-flex items-center text-xs font-bold px-2.5 py-1 rounded-lg ${
                        vehicle.insuranceChecklist.plateEligibility === 'قابل شماره‌گذاری'
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-rose-100 text-rose-800'
                      }`}
                    >
                      {vehicle.insuranceChecklist.plateEligibility}
                    </span>
                  </div>
                </div>
              </div>
            )}

            {(vehicle.auctionType === 'impounded' || vehicle.auctionType === 'setad') &&
              vehicle.impoundSetadChecklist && (
                <div className="space-y-3">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="bg-slate-50 rounded-2xl p-3.5 border border-slate-200 flex items-center justify-between">
                      <span className="text-xs font-semibold text-slate-600">
                        مدت تخمینی خواب خودرو در پارکینگ
                      </span>
                      <span className="text-sm font-extrabold text-slate-900">
                        حدود {toPersianDigits(vehicle.impoundSetadChecklist.estimatedIdleMonths)} ماه
                      </span>
                    </div>

                    <div className="bg-slate-50 rounded-2xl p-3.5 border border-slate-200 flex items-center justify-between gap-2">
                      <div className="flex flex-col gap-0.5">
                        <span className="text-xs font-semibold text-slate-600">وضعیت سوییچ خودرو</span>
                        <span dir="ltr" className="text-[10px] font-mono text-slate-400 text-right">
                          Key &amp; Immobilizer
                        </span>
                      </div>
                      <span
                        className={`text-xs font-bold px-2.5 py-1 rounded-lg shrink-0 ${
                          vehicle.impoundSetadChecklist.hasKey
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-rose-100 text-rose-800'
                        }`}
                      >
                        {vehicle.impoundSetadChecklist.hasKey ? 'سوییچ دارد' : 'سوییچ ندارد'}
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
                      return (
                        <div
                          key={part.key}
                          className="bg-slate-50 border border-slate-200 rounded-xl p-3 flex flex-col gap-1.5"
                        >
                          <div className="flex items-center justify-between gap-1">
                            <span className="text-xs font-bold text-slate-800">{part.label}</span>
                            {part.en && (
                              <span dir="ltr" className="text-[10px] font-mono text-slate-400">
                                {part.en}
                              </span>
                            )}
                          </div>
                          <span
                            className={`self-start text-[11px] font-bold px-2 py-0.5 rounded-md border ${meta.badgeClass}`}
                          >
                            {meta.label}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

            {vehicle.auctionType === 'governmental' && vehicle.governmentalChecklist && (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="bg-slate-50 rounded-2xl p-3.5 border border-slate-200">
                  <div className="flex flex-wrap items-center justify-between gap-1.5 text-[11px] font-semibold text-slate-500">
                    <span>کارکرد کیلومترشمار</span>
                    <span dir="ltr" className="text-[10px] font-mono text-slate-400">
                      Odometer
                    </span>
                  </div>
                  <div className="text-sm font-extrabold text-slate-900 mt-1">
                    {vehicle.governmentalChecklist.odometerKm !== null
                      ? `${formatPersianNumber(vehicle.governmentalChecklist.odometerKm)} کیلومتر`
                      : 'غیرقابل خواندن'}
                  </div>
                  <p className="text-[11px] text-slate-500 mt-1">
                    {vehicle.governmentalChecklist.odometerNote}
                  </p>
                </div>

                <div className="bg-slate-50 rounded-2xl p-3.5 border border-slate-200">
                  <div className="text-[11px] font-semibold text-slate-500">وضعیت پوسیدگی ظاهری</div>
                  <div className="text-xs sm:text-sm font-bold text-slate-900 mt-1 leading-relaxed">
                    {vehicle.governmentalChecklist.rustVisualStatus}
                  </div>
                </div>

                <div className="bg-slate-50 rounded-2xl p-3.5 border border-slate-200">
                  <div className="text-[11px] font-semibold text-slate-500">
                    شرایط بدهی خلافی و عوارض نقل‌وانتقال
                  </div>
                  <div className="text-xs font-bold text-slate-900 mt-1 leading-relaxed">
                    {vehicle.governmentalChecklist.finesAndTransferTerms}
                  </div>
                </div>
              </div>
            )}

            <div className="bg-amber-50 border border-amber-200 rounded-2xl p-3.5 text-xs text-amber-950 leading-relaxed flex items-start gap-2">
              <FileWarning className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
              <div>
                <strong>یادداشت مستندساز:</strong> {vehicle.inspectorNote}
              </div>
            </div>
          </section>

          {/* Layer 5: Missing Parts Estimator + Partner Stock Shops */}
          <section className="bg-white rounded-3xl border border-slate-200 p-4 sm:p-5 shadow-sm space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
                  <Wrench className="w-4 h-4 text-amber-600" />
                  <span>برآورد هوشمند هزینه قطعات کسری و استعلام استوک</span>
                </h2>
                <p className="text-xs text-slate-500">
                  تخمین هزینه بازگردانی قطعات مفقودشده یا آسیب‌دیده از شبکه استوک‌فروشان همکار
                </p>
              </div>
              {missingOnly.length > 0 && (
                <div className="bg-rose-50 border border-rose-200 rounded-xl px-3 py-1.5 text-xs font-extrabold text-rose-800">
                  برآورد کل: {formatToman(missingTotals.min)} تا {formatToman(missingTotals.max)}
                </div>
              )}
            </div>

            {missingOnly.length === 0 ? (
              <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-4 text-xs font-bold text-emerald-900 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>قطعه کسری عمده‌ای در بازدید ظاهری این خودرو مشاهده نشد.</span>
              </div>
            ) : (
              <div className="space-y-2.5">
                {missingOnly.map((item) => (
                  <div
                    key={item.id}
                    className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 bg-slate-50 border border-slate-200 rounded-2xl p-3.5"
                  >
                    <div>
                      <div className="text-xs sm:text-sm font-bold text-slate-900">
                        {item.partName}
                      </div>
                      <div className="text-[11px] text-slate-500">
                        تامین‌کننده پیشنهادی: {item.stockPartnerName ?? 'شبکه استوک‌فروش همکار'}
                        {item.note ? ` • ${item.note}` : ''}
                      </div>
                    </div>
                    <div className="flex items-center justify-between sm:justify-end gap-2.5">
                      <span className="text-xs font-extrabold text-slate-800">
                        {formatToman(item.estimatedMinPrice)} تا {formatToman(item.estimatedMaxPrice)}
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
                        className="inline-flex items-center gap-1 text-[11px] font-bold bg-slate-900 hover:bg-slate-800 text-amber-400 px-2.5 py-1.5 rounded-lg cursor-pointer"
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
          <section className="bg-white rounded-3xl border border-slate-200 p-4 sm:p-5 shadow-sm space-y-3.5">
            <div>
              <h2 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-amber-600" />
                <span>خدمات روز ترخیص و پس از برنده شدن</span>
              </h2>
              <p className="text-xs text-slate-500">
                رزرو با یک کلیک بر اساس آدرس پارکینگ این خودرو ({vehicle.parkingName})
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 flex flex-col justify-between gap-3">
                <div className="space-y-1.5">
                  <div className="w-9 h-9 rounded-xl bg-amber-100 text-amber-800 flex items-center justify-center">
                    <Truck className="w-5 h-5" />
                  </div>
                  <div className="text-sm font-extrabold text-slate-900">خودروبر / جرثقیل کفی</div>
                  <p className="text-[11px] text-slate-600 leading-relaxed">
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
                  className="w-full py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold cursor-pointer"
                >
                  رزرو فوری خودروبر
                </button>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 flex flex-col justify-between gap-3">
                <div className="space-y-1.5">
                  <div className="w-9 h-9 rounded-xl bg-indigo-100 text-indigo-800 flex items-center justify-center">
                    <KeyRound className="w-5 h-5" />
                  </div>
                  <div className="text-sm font-extrabold text-slate-900">کلیدساز سیار در محل</div>
                  <p className="text-[11px] text-slate-600 leading-relaxed">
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
                  className="w-full py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold cursor-pointer"
                >
                  اعزام کلیدساز سیار
                </button>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 flex flex-col justify-between gap-3">
                <div className="space-y-1.5">
                  <div className="w-9 h-9 rounded-xl bg-emerald-100 text-emerald-800 flex items-center justify-center">
                    <BatteryCharging className="w-5 h-5" />
                  </div>
                  <div className="text-sm font-extrabold text-slate-900">باتری‌ساز و امداد باتری</div>
                  <p className="text-[11px] text-slate-600 leading-relaxed">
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
                  className="w-full py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold cursor-pointer"
                >
                  درخواست باتری‌ساز
                </button>
              </div>
            </div>
          </section>
        </div>
      )}

      {/* Layer 4 & Layer 5b Action Bar (Accessible for Setad Brokerage, Custom Video & Winner Resale) */}
      <section className="bg-white rounded-3xl border border-slate-200 p-4 sm:p-5 shadow-sm space-y-3">
        <div className="flex items-center gap-2">
          <Layers className="w-4 h-4 text-amber-600" />
          <h2 className="text-base font-extrabold text-slate-900">
            کارگزاری سامانه ستاد، ویدئوی اختصاصی و فروش فوری برنده
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <button
            type="button"
            onClick={() => setSetadOpen((v) => !v)}
            className="flex items-center justify-between gap-2 p-3.5 rounded-2xl border border-emerald-200 bg-emerald-50 hover:bg-emerald-100/80 text-emerald-950 text-right transition-colors cursor-pointer"
          >
            <div>
              <div className="text-xs sm:text-sm font-extrabold">کارگزاری سامانه ستاد ایران</div>
              <div className="text-[11px] text-emerald-800">ثبت‌نام توکن و ارسال قیمت آنلاین</div>
            </div>
            <Gavel className="w-5 h-5 text-emerald-700 shrink-0" />
          </button>

          <button
            type="button"
            onClick={() => setVideoOpen((v) => !v)}
            className="flex items-center justify-between gap-2 p-3.5 rounded-2xl border border-amber-200 bg-amber-50 hover:bg-amber-100/80 text-amber-950 text-right transition-colors cursor-pointer"
          >
            <div>
              <div className="text-xs sm:text-sm font-extrabold">درخواست ویدئوی اختصاصی</div>
              <div className="text-[11px] text-amber-800">فیلم‌برداری سفارشی از قطعه دلخواه</div>
            </div>
            <Video className="w-5 h-5 text-amber-700 shrink-0" />
          </button>

          <button
            type="button"
            onClick={() => setResaleOpen((v) => !v)}
            className="flex items-center justify-between gap-2 p-3.5 rounded-2xl border border-slate-300 bg-slate-900 hover:bg-slate-800 text-white text-right transition-colors cursor-pointer"
          >
            <div>
              <div className="text-xs sm:text-sm font-extrabold text-amber-400">
                تبدیل به ویترین فروش فوری
              </div>
              <div className="text-[11px] text-slate-300">مخصوص برنده مزایده برای فروش مجدد</div>
            </div>
            <Tag className="w-5 h-5 text-amber-400 shrink-0" />
          </button>
        </div>

        {/* Setad Brokerage Form */}
        {setadOpen && (
          <form
            onSubmit={handleSetadSubmit}
            className="bg-emerald-50/60 border border-emerald-200 rounded-2xl p-4 space-y-3"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="text-sm font-extrabold text-emerald-950">
                ثبت درخواست کارگزاری ثبت‌نام و پیشنهاد در سامانه ستاد ایران
              </div>
              <span className="text-xs font-bold text-emerald-800">کارمزد خدمات: ۱,۲۰۰,۰۰۰ تومان</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <input
                type="text"
                required
                value={setadName}
                onChange={(e) => setSetadName(e.target.value)}
                placeholder="نام و نام خانوادگی متقاضی"
                className="px-3 py-2.5 rounded-xl border border-emerald-300 bg-white text-xs"
              />
              <select
                value={setadTokenStatus}
                onChange={(e) =>
                  setSetadTokenStatus(e.target.value as 'has_token' | 'needs_registration')
                }
                className="px-3 py-2.5 rounded-xl border border-emerald-300 bg-white text-xs font-semibold"
              >
                <option value="needs_registration">توکن ستاد ندارم (ثبت‌نام + ارسال پیشنهاد)</option>
                <option value="has_token">توکن امضای الکترونیک دارم</option>
              </select>
              <input
                type="number"
                required
                value={setadMaxBid}
                onChange={(e) => setSetadMaxBid(e.target.value)}
                placeholder="سقف مبلغ پیشنهاد (تومان)"
                className="px-3 py-2.5 rounded-xl border border-emerald-300 bg-white text-xs"
              />
            </div>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <span className="text-[11px] text-emerald-900 flex items-start gap-1.5 leading-relaxed">
                <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                <span>
                  کارگزار ما فقط ثبت پیشنهاد فنی در سامانه ستاد را انجام می‌دهد و تعهدی در برنده شدن ندارد.
                </span>
              </span>
              <button
                type="submit"
                className="shrink-0 bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold px-4 py-2.5 rounded-xl cursor-pointer"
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
            className="bg-amber-50/70 border border-amber-200 rounded-2xl p-4 space-y-3"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="text-sm font-extrabold text-amber-950">
                درخواست ویدئوی اختصاصی از قطعه دلخواه در روز بازدید
              </div>
              <span className="text-xs font-bold text-amber-900">تعرفه ثابت: ۶۵۰,۰۰۰ تومان</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <select
                value={videoPart}
                onChange={(e) => setVideoPart(e.target.value)}
                className="px-3 py-2.5 rounded-xl border border-amber-300 bg-white text-xs font-semibold"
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
                className="px-3 py-2.5 rounded-xl border border-amber-300 bg-white text-xs"
              />
            </div>
            <div className="flex justify-end">
              <button
                type="submit"
                className="bg-amber-500 hover:bg-amber-600 text-slate-950 text-xs font-extrabold px-4 py-2.5 rounded-xl cursor-pointer"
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
            className="bg-slate-900 text-white border border-slate-700 rounded-2xl p-4 space-y-3"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="text-sm font-extrabold text-amber-400">
                تبدیل صفحه خودرو به «ویترین فروش فوری» (ویژه برنده مزایده)
              </div>
              <span className="text-[11px] text-slate-300">لینک به مستندات اولیه خودرو</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-slate-900">
              <div>
                <label className="block text-[11px] text-slate-300 mb-1">قیمت برنده شده (تومان)</label>
                <input
                  type="number"
                  required
                  value={resaleWinPrice}
                  onChange={(e) => setResaleWinPrice(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-white text-xs font-bold"
                />
              </div>
              <div>
                <label className="block text-[11px] text-slate-300 mb-1">قیمت فروش فوری پیشنهادی (تومان)</label>
                <input
                  type="number"
                  required
                  value={resaleAskPrice}
                  onChange={(e) => setResaleAskPrice(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-white text-xs font-bold"
                />
              </div>
              <div>
                <label className="block text-[11px] text-slate-300 mb-1">وضعیت فعلی خودرو</label>
                <input
                  type="text"
                  required
                  value={resaleStatusTag}
                  onChange={(e) => setResaleStatusTag(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-white text-xs"
                />
              </div>
            </div>
            <input
              type="text"
              value={resaleDesc}
              onChange={(e) => setResaleDesc(e.target.value)}
              placeholder="توضیحات تکمیلی برای خریداران (مثلاً: ترخیص شده، آماده سند در محضر)..."
              className="w-full px-3 py-2 rounded-xl bg-white text-slate-900 text-xs"
            />
            <div className="flex justify-end">
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-extrabold px-4 py-2.5 rounded-xl cursor-pointer"
              >
                <PackageCheck className="w-4 h-4" />
                <span>انتشار در ویترین فروش فوری</span>
              </button>
            </div>
          </form>
        )}
      </section>
    </div>
  );
};
