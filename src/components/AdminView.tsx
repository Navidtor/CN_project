import React, { useState } from 'react';
import {
  Camera,
  CheckCircle2,
  ClipboardPlus,
  Plus,
  RotateCcw,
  Trash2,
  TrendingUp,
  Upload,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import type {
  AuctionType,
  EngineSoundStatus,
  PartAvailability,
  VehiclePhoto,
  VehicleReport,
} from '../types/auction';
import {
  AUCTION_TYPE_META,
  formatMillionToman,
  formatToman,
  normalizeDigitsToEnglish,
  toPersianDigits,
} from '../utils/format';
import { compressImageFileToDataUrl } from '../utils/image';
import { InvestorSimulator } from './InvestorSimulator';

const PRESET_PARKING_PHOTOS: Array<{ label: string; url: string }> = [
  { label: 'نمای جلو خودرو', url: '/cars/exterior-sedan.jpg' },
  { label: 'محفظه موتور', url: '/cars/engine-bay.jpg' },
  { label: 'کابین و داشبورد', url: '/cars/cabin-interior.jpg' },
  { label: 'لاستیک و رینگ', url: '/cars/tire-wheel.jpg' },
];

export const AdminView: React.FC = () => {
  const { state, addFieldVehicle, deleteVehicle, openVehicleDetail, resetDemoData, showToast } =
    useApp();
  const [subTab, setSubTab] = useState<'field' | 'investor'>('field');

  // Field Mode one-handed form state
  const [auctionType, setAuctionType] = useState<AuctionType>('impounded');
  const [selectedAuctionId, setSelectedAuctionId] = useState<string>('custom');
  const [customAuctionTitle, setCustomAuctionTitle] = useState(
    'مزایده جدید پارکینگ — ثبت میدانی'
  );
  const [model, setModel] = useState('');
  const [year, setYear] = useState('1402');
  const [color, setColor] = useState('سفید');
  const [basePrice, setBasePrice] = useState('1650000000');
  const [depositAmount, setDepositAmount] = useState('150000000');
  const [parkingName, setParkingName] = useState('پارکینگ مرکزی شماره ۲');
  const [parkingAddress, setParkingAddress] = useState('کیلومتر ۱۵ جاده قدیم، بلوار صنعت');
  const [visitingHours, setVisitingHours] = useState('شنبه تا سه‌شنبه • ۹ تا ۱۴');
  const [deadlineHours, setDeadlineHours] = useState('48');
  const [engineSoundStatus, setEngineSoundStatus] = useState<EngineSoundStatus>('no_permission');
  const [inspectorNote, setInspectorNote] = useState('');

  // Quick checklists
  const [hasKey, setHasKey] = useState(false);
  const [idleMonths, setIdleMonths] = useState('12');
  const [missingToggles, setMissingToggles] = useState<Record<string, boolean>>({
    ecu: false,
    battery: true,
    alternator: false,
    catalyticConverter: false,
    stereo: true,
    spareTire: true,
  });

  // Insurance specific
  const [airbagDeployed, setAirbagDeployed] = useState(false);
  const [chassisVisual, setChassisVisual] = useState('ظاهراً سالم بدون موج در ستون‌ها');
  const [plateEligibility, setPlateEligibility] = useState<
    'قابل شماره‌گذاری' | 'اوراقی (بدون شماره‌گذاری)'
  >('قابل شماره‌گذاری');

  // Governmental specific
  const [odometerKm, setOdometerKm] = useState('135000');
  const [rustVisual, setRustVisual] = useState('بدون پوسیدگی مشهود در رکاب و کف');

  // Photos
  const [photos, setPhotos] = useState<VehiclePhoto[]>([
    {
      id: 'fld-init-1',
      url: '/cars/exterior-sedan.jpg',
      angleLabel: 'نمای جلو و بدنه',
      caption: 'عکس اولیه ثبت‌شده در پارکینگ',
    },
  ]);
  const [uploading, setUploading] = useState(false);
  const [lastPublishedId, setLastPublishedId] = useState<string | null>(null);

  const togglePart = (key: string) => {
    setMissingToggles((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const handleAuctionTypeClick = (t: AuctionType) => {
    setAuctionType(t);
    const currentAuction = state.auctions.find((a) => a.id === selectedAuctionId);
    if (currentAuction && currentAuction.auctionType !== t) {
      setSelectedAuctionId('custom');
    }
  };

  const handleAuctionSelectionChange = (nextId: string) => {
    setSelectedAuctionId(nextId);
    const chosen = state.auctions.find((a) => a.id === nextId);
    if (chosen) {
      setAuctionType(chosen.auctionType);
      setParkingName(chosen.parkingName);
      setParkingAddress(chosen.parkingAddress);
      setVisitingHours(chosen.visitingHours);
      setDepositAmount(String(chosen.depositAmount));
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    setUploading(true);
    try {
      const added: VehiclePhoto[] = [];
      let failedCount = 0;
      for (const file of Array.from(files).slice(0, 4)) {
        try {
          const compressed = await compressImageFileToDataUrl(file);
          added.push({
            id: `fld-img-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
            url: compressed,
            angleLabel: 'تصویر میدانی دوربین',
            caption: `ثبت‌شده با گوشی در محل پارکینگ (${file.name})`,
          });
        } catch {
          failedCount += 1;
        }
      }
      if (added.length > 0) {
        setPhotos((prev) => [...prev, ...added]);
      }
      if (failedCount > 0) {
        showToast('برخی فایل‌های انتخابی قابل پردازش نبودند.', 'warning');
      }
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const handleAddPresetPhoto = (preset: { label: string; url: string }) => {
    setPhotos((prev) => [
      ...prev,
      {
        id: `fld-pre-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
        url: preset.url,
        angleLabel: preset.label,
        caption: `${preset.label} ثبت‌شده در پنل میدانی`,
      },
    ]);
  };

  const handlePublish = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedModel = model.trim();
    if (!trimmedModel) {
      showToast('لطفاً مدل و تیپ خودرو را وارد کنید.', 'warning');
      return;
    }

    const chosenAuction = state.auctions.find((a) => a.id === selectedAuctionId);
    const effectiveType = chosenAuction ? chosenAuction.auctionType : auctionType;
    const now = Date.now();
    const parsedHours = Number(normalizeDigitsToEnglish(deadlineHours));
    const hours = Math.max(2, Number.isFinite(parsedHours) && parsedHours > 0 ? parsedHours : 48);
    const deadlineIso = chosenAuction
      ? chosenAuction.deadlineIso
      : new Date(now + hours * 3600 * 1000).toISOString();
    const newId = `veh-field-${now}`;

    const parsedYear = Number(normalizeDigitsToEnglish(year));
    const parsedBasePrice = Number(normalizeDigitsToEnglish(basePrice));
    const parsedDeposit = Number(normalizeDigitsToEnglish(depositAmount));
    const parsedIdleMonths = Number(normalizeDigitsToEnglish(idleMonths));
    const parsedOdometer =
      odometerKm.trim() === '' ? null : Number(normalizeDigitsToEnglish(odometerKm));

    const partAvail = (key: string): PartAvailability =>
      missingToggles[key] ? 'missing' : 'present';

    const missingPartsList = (
      [
        { key: 'ecu', name: 'کامپیوتر خودرو (ECU)', min: 16_000_000, max: 25_000_000 },
        { key: 'battery', name: 'باتری خودرو', min: 5_200_000, max: 7_200_000 },
        { key: 'alternator', name: 'دینام', min: 8_500_000, max: 12_000_000 },
        { key: 'catalyticConverter', name: 'کاتالیزور اگزوز', min: 15_000_000, max: 24_000_000 },
        { key: 'stereo', name: 'ضبط و سیستم صوتی', min: 3_500_000, max: 5_800_000 },
        { key: 'spareTire', name: 'لاستیک زاپاس و جک', min: 7_500_000, max: 10_800_000 },
      ] as const
    )
      .filter((item) => missingToggles[item.key])
      .map((item) => ({
        id: `mp-${now}-${item.key}`,
        partName: item.name,
        status: 'missing' as const,
        estimatedMinPrice: item.min,
        estimatedMaxPrice: item.max,
        stockPartnerName: 'استوک‌فروش همکار پارکینگ',
      }));

    const newVehicle: VehicleReport = {
      id: newId,
      auctionId: chosenAuction ? chosenAuction.id : `auc-field-${now}`,
      auctionTitle: chosenAuction ? chosenAuction.title : customAuctionTitle.trim() || 'مزایده جدید پارکینگ',
      auctionType: effectiveType,
      model: trimmedModel,
      year: Number.isFinite(parsedYear) && parsedYear > 1300 ? parsedYear : 1402,
      color: color.trim() || 'سفید',
      basePrice: Math.max(
        200_000_000,
        Number.isFinite(parsedBasePrice) && parsedBasePrice > 0 ? parsedBasePrice : 1_500_000_000
      ),
      depositAmount: Math.max(
        20_000_000,
        Number.isFinite(parsedDeposit) && parsedDeposit > 0 ? parsedDeposit : 150_000_000
      ),
      visitingHours: visitingHours.trim() || 'طبق برنامه بازدید مزایده',
      parkingName: parkingName.trim() || 'پارکینگ مزایده',
      parkingAddress: parkingAddress.trim() || 'نشانی ثبت‌شده در پرونده مزایده',
      parkingMapHint: chosenAuction
        ? chosenAuction.parkingMapHint
        : 'ثبت مستقیم میدانی توسط مستندساز در محل',
      paymentMethod: chosenAuction ? chosenAuction.paymentMethod : 'طبق شرایط آگهی مزایده مرجع',
      deadlineIso,
      createdAtIso: new Date(now).toISOString(),
      teaserSummary: `ثبت میدانی جدید • ${toPersianDigits(photos.length)} عکس + چک‌لیست وضعیت ظاهری و کسری قطعات`,
      inspectorNote:
        inspectorNote.trim() ||
        'مستندسازی میدانی با گوشی در پارکینگ انجام شد. تصاویر صرفاً معرف وضعیت ظاهری خودرو هستند.',
      photos:
        photos.length > 0
          ? photos
          : [
              {
                id: `fld-fallback-${now}`,
                url: '/cars/exterior-sedan.jpg',
                angleLabel: 'نمای کلی',
                caption: 'ثبت میدانی',
              },
            ],
      engineSoundStatus,
      engineSoundLabel:
        engineSoundStatus === 'recorded'
          ? 'صدای استارت و موتور در محل پارکینگ ضبط شد (۱۵ ثانیه)'
          : 'عدم مجوز استارت در پارکینگ (طبق ضوابط توقفگاه)',
      engineSoundDurationSec: 15,
      missingParts: missingPartsList,
      ...(effectiveType === 'insurance'
        ? {
            insuranceChecklist: {
              chassisAndPillarsVisual: chassisVisual.trim() || 'ظاهراً سالم بدون موج در ستون‌ها',
              airbagDeployed,
              engineGearboxShellVisual: 'پوسته موتور در بازدید ظاهری رویت شد',
              plateEligibility,
            },
          }
        : effectiveType === 'governmental'
          ? {
              governmentalChecklist: {
                odometerKm:
                  parsedOdometer !== null && Number.isFinite(parsedOdometer) && parsedOdometer >= 0
                    ? parsedOdometer
                    : null,
                odometerNote: 'قرائت مستقیم از صفحه کیلومتر در بازدید میدانی',
                rustVisualStatus: rustVisual.trim() || 'بدون پوسیدگی مشهود',
                finesAndTransferTerms: 'مطابق دفترچه مزایده دولتی',
              },
            }
          : {
              impoundSetadChecklist: {
                estimatedIdleMonths:
                  Number.isFinite(parsedIdleMonths) && parsedIdleMonths >= 0
                    ? parsedIdleMonths
                    : 12,
                hasKey,
                partsInventory: {
                  ecu: partAvail('ecu'),
                  battery: partAvail('battery'),
                  alternator: partAvail('alternator'),
                  catalyticConverter: partAvail('catalyticConverter'),
                  stereo: partAvail('stereo'),
                  spareTire: partAvail('spareTire'),
                },
              },
            }),
    };

    addFieldVehicle(newVehicle);
    setLastPublishedId(newId);
    setModel('');
    setInspectorNote('');
  };

  return (
    <div className="space-y-5">
      {/* Top Sub-Navigation Switch */}
      <div className="grid grid-cols-2 gap-2.5 bg-white p-2 rounded-2xl border border-slate-200 shadow-sm">
        <button
          type="button"
          onClick={() => setSubTab('field')}
          className={`py-3 px-3 rounded-xl text-xs sm:text-sm font-extrabold flex items-center justify-center gap-2 transition-colors cursor-pointer ${
            subTab === 'field'
              ? 'bg-slate-900 text-amber-400 shadow'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <ClipboardPlus className="w-4 h-4 shrink-0" />
          <span>پنل میدانی پارکینگ (ثبت خودرو)</span>
        </button>

        <button
          type="button"
          onClick={() => setSubTab('investor')}
          className={`py-3 px-3 rounded-xl text-xs sm:text-sm font-extrabold flex items-center justify-center gap-2 transition-colors cursor-pointer ${
            subTab === 'investor'
              ? 'bg-slate-900 text-amber-400 shadow'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <TrendingUp className="w-4 h-4 shrink-0" />
          <span>شبیه‌ساز درآمدی سرمایه‌گذار</span>
        </button>
      </div>

      {subTab === 'investor' ? (
        <InvestorSimulator />
      ) : (
        <div className="space-y-5">
          {/* Field Mode Banner */}
          <section className="rounded-3xl bg-slate-900 text-white p-5 shadow-md border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <div className="text-xs font-bold text-amber-400">
                Admin Field Mode • بهینه برای کار با یک دست در پارکینگ
              </div>
              <h1 className="text-lg sm:text-xl font-extrabold mt-1">
                ثبت سریع خودرو و انتشار فوری در ویترین
              </h1>
            </div>

            <button
              type="button"
              onClick={resetDemoData}
              className="self-start sm:self-auto inline-flex items-center gap-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold px-3 py-2 rounded-xl border border-slate-700 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>بازنشانی داده‌های اولیه</span>
            </button>
          </section>

          {lastPublishedId && (
            <div className="bg-emerald-50 border border-emerald-300 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-xs sm:text-sm font-bold text-emerald-900">
                <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                <span>گزارش خودروی جدید با موفقیت در ویترین اصلی منتشر و ذخیره شد!</span>
              </div>
              <button
                type="button"
                onClick={() => openVehicleDetail(lastPublishedId)}
                className="bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold px-4 py-2 rounded-xl cursor-pointer"
              >
                مشاهده صفحه خودرو
              </button>
            </div>
          )}

          {/* One-handed Field Form */}
          <form
            onSubmit={handlePublish}
            className="bg-white rounded-3xl border border-slate-200 p-4 sm:p-6 shadow-sm space-y-5"
          >
            {/* 1. Large Auction Type Selector */}
            <div className="space-y-2">
              <label className="block text-xs sm:text-sm font-extrabold text-slate-900">
                ۱. انتخاب منبع مزایده
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                {(Object.keys(AUCTION_TYPE_META) as AuctionType[]).map((t) => {
                  const meta = AUCTION_TYPE_META[t];
                  const active = auctionType === t;
                  return (
                    <button
                      key={t}
                      type="button"
                      onClick={() => handleAuctionTypeClick(t)}
                      className={`min-h-12 px-3 py-2.5 rounded-2xl border-2 text-xs sm:text-sm font-extrabold transition-all cursor-pointer ${
                        active
                          ? `${meta.badgeClass} border-slate-900 ring-2 ring-amber-400`
                          : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                      }`}
                    >
                      {meta.shortLabel}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 2. Target Auction Bundle + Basic Vehicle Info */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  مزایده مرجع (یا ثبت مزایده جدید)
                </label>
                <select
                  value={selectedAuctionId}
                  onChange={(e) => handleAuctionSelectionChange(e.target.value)}
                  className="w-full min-h-12 px-3 rounded-xl border border-slate-300 bg-slate-50 text-xs sm:text-sm font-semibold"
                >
                  <option value="custom">ایجاد مزایده جدید با عنوان دلخواه</option>
                  {state.auctions.map((auc) => (
                    <option key={auc.id} value={auc.id}>
                      {auc.title}
                    </option>
                  ))}
                </select>
              </div>

              {selectedAuctionId === 'custom' && (
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    عنوان مزایده جدید
                  </label>
                  <input
                    type="text"
                    required
                    value={customAuctionTitle}
                    onChange={(e) => setCustomAuctionTitle(e.target.value)}
                    className="w-full min-h-12 px-3 rounded-xl border border-slate-300 text-xs sm:text-sm"
                  />
                </div>
              )}

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  مدل و تیپ خودرو *
                </label>
                <input
                  type="text"
                  required
                  value={model}
                  onChange={(e) => setModel(e.target.value)}
                  placeholder="مثلاً: پژو ۲۰۷ دنده‌ای سقف شیشه‌ای"
                  className="w-full min-h-12 px-3 rounded-xl border border-slate-300 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-amber-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">سال ساخت</label>
                  <input
                    type="number"
                    required
                    value={year}
                    onChange={(e) => setYear(e.target.value)}
                    className="w-full min-h-12 px-3 rounded-xl border border-slate-300 text-sm font-bold"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">رنگ</label>
                  <input
                    type="text"
                    required
                    value={color}
                    onChange={(e) => setColor(e.target.value)}
                    className="w-full min-h-12 px-3 rounded-xl border border-slate-300 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  قیمت پایه مزایده (تومان)
                </label>
                <input
                  type="number"
                  required
                  value={basePrice}
                  onChange={(e) => setBasePrice(e.target.value)}
                  className="w-full min-h-12 px-3 rounded-xl border border-slate-300 text-sm font-extrabold"
                />
                <div className="text-[11px] text-amber-800 font-semibold mt-1">
                  معادل: {formatMillionToman(Number(normalizeDigitsToEnglish(basePrice)) || 0)}
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  مبلغ سپرده شرکت (تومان)
                </label>
                <input
                  type="number"
                  required
                  value={depositAmount}
                  onChange={(e) => setDepositAmount(e.target.value)}
                  className="w-full min-h-12 px-3 rounded-xl border border-slate-300 text-sm font-bold"
                />
                <div className="text-[11px] text-slate-500 mt-1">
                  معادل: {formatMillionToman(Number(normalizeDigitsToEnglish(depositAmount)) || 0)}
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">نام پارکینگ</label>
                <input
                  type="text"
                  required
                  value={parkingName}
                  onChange={(e) => setParkingName(e.target.value)}
                  className="w-full min-h-12 px-3 rounded-xl border border-slate-300 text-xs sm:text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">آدرس پارکینگ</label>
                <input
                  type="text"
                  required
                  value={parkingAddress}
                  onChange={(e) => setParkingAddress(e.target.value)}
                  className="w-full min-h-12 px-3 rounded-xl border border-slate-300 text-xs sm:text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">ساعت بازدید</label>
                <input
                  type="text"
                  value={visitingHours}
                  onChange={(e) => setVisitingHours(e.target.value)}
                  className="w-full min-h-12 px-3 rounded-xl border border-slate-300 text-xs sm:text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  مهلت باقی‌مانده (ساعت)
                </label>
                <input
                  type="number"
                  min={2}
                  max={720}
                  value={deadlineHours}
                  onChange={(e) => setDeadlineHours(e.target.value)}
                  className="w-full min-h-12 px-3 rounded-xl border border-slate-300 text-sm font-bold"
                />
              </div>
            </div>

            {/* 3. Engine Start Permission Toggle */}
            <div className="space-y-2 pt-2 border-t border-slate-100">
              <label className="block text-xs sm:text-sm font-extrabold text-slate-900">
                ۲. وضعیت ضبط صدای موتور در پارکینگ
              </label>
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => setEngineSoundStatus('recorded')}
                  className={`min-h-12 px-3 rounded-2xl border-2 text-xs font-bold cursor-pointer ${
                    engineSoundStatus === 'recorded'
                      ? 'bg-emerald-100 text-emerald-900 border-emerald-500'
                      : 'bg-slate-50 text-slate-600 border-slate-200'
                  }`}
                >
                  صدای ۱۵ ثانیه‌ای ضبط شد
                </button>
                <button
                  type="button"
                  onClick={() => setEngineSoundStatus('no_permission')}
                  className={`min-h-12 px-3 rounded-2xl border-2 text-xs font-bold cursor-pointer ${
                    engineSoundStatus === 'no_permission'
                      ? 'bg-amber-100 text-amber-950 border-amber-500'
                      : 'bg-slate-50 text-slate-600 border-slate-200'
                  }`}
                >
                  عدم مجوز استارت در پارکینگ
                </button>
              </div>
            </div>

            {/* 4. Quick 1-Tap Missing Parts Checklist */}
            <div className="space-y-2.5 pt-2 border-t border-slate-100">
              <label className="block text-xs sm:text-sm font-extrabold text-slate-900">
                ۳. تیک‌زدن سریع قطعات کسری (یک لمس در پارکینگ)
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {(
                  [
                    { key: 'ecu', label: 'کسری ECU' },
                    { key: 'battery', label: 'کسری باتری' },
                    { key: 'alternator', label: 'کسری دینام' },
                    { key: 'catalyticConverter', label: 'کسری کاتالیزور' },
                    { key: 'stereo', label: 'کسری ضبط' },
                    { key: 'spareTire', label: 'کسری زاپاس/جک' },
                  ] as const
                ).map((item) => {
                  const isMissing = Boolean(missingToggles[item.key]);
                  return (
                    <button
                      key={item.key}
                      type="button"
                      onClick={() => togglePart(item.key)}
                      className={`min-h-11 px-3 py-2 rounded-xl border text-xs font-bold flex items-center justify-between cursor-pointer transition-colors ${
                        isMissing
                          ? 'bg-rose-100 text-rose-900 border-rose-400'
                          : 'bg-emerald-50 text-emerald-900 border-emerald-200'
                      }`}
                    >
                      <span>{item.label}</span>
                      <span>{isMissing ? 'کسری ✕' : 'موجود ✓'}</span>
                    </button>
                  );
                })}
              </div>

              {/* Type specific quick inputs */}
              {auctionType === 'insurance' && (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-2">
                  <input
                    type="text"
                    value={chassisVisual}
                    onChange={(e) => setChassisVisual(e.target.value)}
                    placeholder="وضعیت ظاهری شاسی و ستون‌ها"
                    className="px-3 py-2.5 rounded-xl border border-slate-300 text-xs"
                  />
                  <select
                    value={plateEligibility}
                    onChange={(e) =>
                      setPlateEligibility(
                        e.target.value as 'قابل شماره‌گذاری' | 'اوراقی (بدون شماره‌گذاری)'
                      )
                    }
                    className="px-3 py-2.5 rounded-xl border border-slate-300 text-xs font-bold"
                  >
                    <option value="قابل شماره‌گذاری">قابل شماره‌گذاری</option>
                    <option value="اوراقی (بدون شماره‌گذاری)">اوراقی (بدون شماره‌گذاری)</option>
                  </select>
                  <label className="flex items-center gap-2 px-3 py-2.5 rounded-xl border border-slate-300 text-xs font-bold cursor-pointer">
                    <input
                      type="checkbox"
                      checked={airbagDeployed}
                      onChange={(e) => setAirbagDeployed(e.target.checked)}
                      className="accent-amber-500"
                    />
                    <span>ایربگ باز شده است</span>
                  </label>
                </div>
              )}

              {(auctionType === 'impounded' || auctionType === 'setad') && (
                <div className="grid grid-cols-2 gap-2.5 pt-2">
                  <div>
                    <label className="block text-[11px] text-slate-600 mb-1">
                      مدت خواب تخمینی (ماه)
                    </label>
                    <input
                      type="number"
                      value={idleMonths}
                      onChange={(e) => setIdleMonths(e.target.value)}
                      className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-xs font-bold"
                    />
                  </div>
                  <div className="flex items-end">
                    <label className="w-full flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl border border-slate-300 text-xs font-bold cursor-pointer">
                      <input
                        type="checkbox"
                        checked={hasKey}
                        onChange={(e) => setHasKey(e.target.checked)}
                        className="accent-amber-500"
                      />
                      <span>سوییچ خودرو موجود است</span>
                    </label>
                  </div>
                </div>
              )}

              {auctionType === 'governmental' && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-2">
                  <input
                    type="number"
                    value={odometerKm}
                    onChange={(e) => setOdometerKm(e.target.value)}
                    placeholder="کارکرد کیلومترشمار"
                    className="px-3 py-2.5 rounded-xl border border-slate-300 text-xs font-bold"
                  />
                  <input
                    type="text"
                    value={rustVisual}
                    onChange={(e) => setRustVisual(e.target.value)}
                    placeholder="وضعیت پوسیدگی ظاهری"
                    className="px-3 py-2.5 rounded-xl border border-slate-300 text-xs"
                  />
                </div>
              )}
            </div>

            {/* 5. Photo Capture / Upload with Live Previews */}
            <div className="space-y-3 pt-2 border-t border-slate-100">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label className="text-xs sm:text-sm font-extrabold text-slate-900 flex items-center gap-1.5">
                  <Camera className="w-4 h-4 text-amber-600" />
                  <span>۴. تصاویر خودرو از گوشی یا گالری ({toPersianDigits(photos.length)} عکس)</span>
                </label>

                <div className="flex flex-wrap items-center gap-2">
                  <label className="inline-flex items-center gap-1.5 bg-slate-900 hover:bg-slate-800 text-amber-400 text-xs font-bold px-3.5 py-2 rounded-xl cursor-pointer">
                    <Camera className="w-4 h-4" />
                    <span>{uploading ? 'در حال فشرده‌سازی...' : 'دوربین پارکینگ'}</span>
                    <input
                      type="file"
                      accept="image/*"
                      capture="environment"
                      onChange={handleFileUpload}
                      className="hidden"
                    />
                  </label>
                  <label className="inline-flex items-center gap-1.5 bg-slate-100 hover:bg-slate-200 text-slate-800 border border-slate-300 text-xs font-bold px-3.5 py-2 rounded-xl cursor-pointer">
                    <Upload className="w-4 h-4" />
                    <span>{uploading ? 'صبر کنید...' : 'انتخاب از گالری / فایل'}</span>
                    <input
                      type="file"
                      accept="image/*"
                      multiple
                      onChange={handleFileUpload}
                      className="hidden"
                    />
                  </label>
                </div>
              </div>

              {/* Quick preset sample buttons for fast demo */}
              <div className="flex flex-wrap gap-1.5">
                {PRESET_PARKING_PHOTOS.map((preset) => (
                  <button
                    key={preset.label}
                    type="button"
                    onClick={() => handleAddPresetPhoto(preset)}
                    className="inline-flex items-center gap-1 text-[11px] bg-slate-100 hover:bg-amber-50 text-slate-700 border border-slate-200 px-2.5 py-1 rounded-lg cursor-pointer"
                  >
                    <Plus className="w-3 h-3" />
                    <span>نمونه {preset.label}</span>
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-3 sm:grid-cols-5 gap-2">
                {photos.map((p) => (
                  <div
                    key={p.id}
                    className="relative rounded-xl overflow-hidden border border-slate-200 aspect-[4/3] bg-slate-100"
                  >
                    <img src={p.url} alt={p.angleLabel} className="w-full h-full object-cover" />
                    <button
                      type="button"
                      onClick={() => setPhotos((prev) => prev.filter((item) => item.id !== p.id))}
                      className="absolute top-1 left-1 w-6 h-6 rounded-full bg-rose-600 text-white flex items-center justify-center cursor-pointer"
                      aria-label="حذف عکس"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                یادداشت ظاهری مستندساز
              </label>
              <textarea
                rows={2}
                value={inspectorNote}
                onChange={(e) => setInspectorNote(e.target.value)}
                placeholder="توضیح کوتاه وضعیت ظاهری قابل مشاهده در پارکینگ (بدون ادعای کارشناسی فنی/رنگ)..."
                className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-xs sm:text-sm"
              />
            </div>

            <button
              type="submit"
              className="w-full min-h-13 py-3.5 px-4 rounded-2xl bg-amber-500 hover:bg-amber-600 text-slate-950 font-extrabold text-sm sm:text-base shadow-md transition-colors cursor-pointer"
            >
              ثبت و انتشار فوری خودرو در لیست اصلی
            </button>
          </form>

          {/* Published Vehicles Quick Management */}
          <section className="bg-white rounded-3xl border border-slate-200 p-4 sm:p-5 shadow-sm space-y-3">
            <h3 className="text-sm font-extrabold text-slate-900">
              خودروهای موجود در سیستم ({toPersianDigits(state.vehicles.length)})
            </h3>
            <div className="space-y-2 max-h-64 overflow-y-auto">
              {state.vehicles.map((v) => (
                <div
                  key={v.id}
                  className="flex items-center justify-between gap-2 bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs"
                >
                  <button
                    type="button"
                    onClick={() => openVehicleDetail(v.id)}
                    className="font-bold text-slate-800 hover:text-amber-700 text-right cursor-pointer"
                  >
                    {v.model} ({formatToman(v.basePrice)})
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      if (lastPublishedId === v.id) {
                        setLastPublishedId(null);
                      }
                      deleteVehicle(v.id);
                    }}
                    className="text-rose-600 hover:bg-rose-50 p-1.5 rounded-lg cursor-pointer"
                    aria-label="حذف گزارش"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}
    </div>
  );
};
