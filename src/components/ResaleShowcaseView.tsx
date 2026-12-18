import React, { useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  PhoneCall,
  PlusCircle,
  ShieldCheck,
  Tag,
  X,
} from 'lucide-react';
import { useApp, useModalBackNavigation } from '../context/AppContext';
import {
  formatMobileForDisplay,
  formatToman,
  normalizeDigitsToEnglish,
  toPersianDigits,
} from '../utils/format';

export const ResaleShowcaseView: React.FC = () => {
  const {
    state,
    addResaleListing,
    openVehicleDetail,
    openAuthModal,
    showToast,
  } = useApp();

  const [formOpen, setFormOpen] = useState(false);
  const [model, setModel] = useState('');
  const [year, setYear] = useState('1402');
  const [sourceLabel, setSourceLabel] = useState('برنده مزایده بیمه / دولتی');
  const [winPrice, setWinPrice] = useState('1850000000');
  const [askPrice, setAskPrice] = useState('2120000000');
  const [statusTag, setStatusTag] = useState('فروش فوری آماده انتقال');
  const [description, setDescription] = useState('');
  const [sellerName, setSellerName] = useState('');
  const [contactedId, setContactedId] = useState<string | null>(null);

  useModalBackNavigation('resale-form-modal', formOpen, () => setFormOpen(false));

  const handleOpenAdd = () => {
    if (!state.user) {
      openAuthModal(() => setFormOpen(true));
      return;
    }
    setFormOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedModel = model.trim();
    if (!trimmedModel) {
      showToast('لطفاً مدل خودرو را وارد کنید.', 'warning');
      return;
    }
    const phone = state.user?.phone ?? '09123456789';
    const parsedYear = Number(normalizeDigitsToEnglish(year));
    const parsedWin = Number(normalizeDigitsToEnglish(winPrice));
    const parsedAsk = Number(normalizeDigitsToEnglish(askPrice));
    addResaleListing({
      vehicleModel: trimmedModel,
      year: Number.isFinite(parsedYear) && parsedYear > 1300 ? parsedYear : 1402,
      auctionSourceLabel: sourceLabel.trim() || 'برنده مزایده',
      auctionWinPrice: Number.isFinite(parsedWin) && parsedWin > 0 ? parsedWin : undefined,
      askingPrice: Number.isFinite(parsedAsk) && parsedAsk > 0 ? parsedAsk : 1_900_000_000,
      statusTag: statusTag.trim() || 'فروش فوری آماده انتقال',
      description: description.trim(),
      sellerName: sellerName.trim() || 'برنده مزایده',
      sellerPhone: phone,
      imageUrl: '/cars/exterior-sedan.jpg',
    });
    setFormOpen(false);
    setModel('');
    setSellerName('');
    setDescription('');
  };

  return (
    <div className="space-y-5">
      {/* Header Banner */}
      <section className="rounded-3xl bg-gradient-to-l from-slate-900 to-slate-800 text-white p-5 sm:p-6 shadow-md border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-1.5 bg-amber-500/20 text-amber-300 border border-amber-400/30 text-xs font-bold px-3 py-1 rounded-full">
            <Tag className="w-3.5 h-3.5" />
            <span>لایه ۵ قیف درآمدی • نقدشوندگی سریع برندگان</span>
          </div>
          <h1 className="text-lg sm:text-2xl font-extrabold">
            ویترین فروش فوری برندگان مزایده
          </h1>
          <p className="text-xs sm:text-sm text-slate-300 max-w-2xl leading-relaxed">
            برندگان مزایده می‌توانند بلافاصله پس از برنده شدن، خودرو را در همین بخش برای فروش فوری
            به دلالان، صافکاران یا خریداران نقدی آگهی کنند. (پلتفرم صرفاً معرف آگهی است و وارد معامله نمی‌شود.)
          </p>
        </div>

        <button
          type="button"
          onClick={handleOpenAdd}
          className="shrink-0 inline-flex items-center justify-center gap-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-extrabold text-xs sm:text-sm px-4 py-3 rounded-2xl shadow cursor-pointer"
        >
          <PlusCircle className="w-4 h-4" />
          <span>ثبت آگهی فروش فوری برنده</span>
        </button>
      </section>

      {/* Listings Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {state.resaleListings.map((item) => {
          const isRevealed = contactedId === item.id;
          return (
            <article
              key={item.id}
              className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden flex flex-col"
            >
              <div className="relative h-48 bg-slate-200 overflow-hidden">
                <img
                  src={item.imageUrl}
                  alt={item.vehicleModel}
                  className="w-full h-full object-cover"
                />
                <div className="absolute top-3 right-3 bg-slate-950/85 text-amber-300 text-[11px] font-bold px-3 py-1 rounded-full">
                  {item.auctionSourceLabel}
                </div>
                <div className="absolute bottom-3 right-3 bg-emerald-600 text-white text-[11px] font-bold px-2.5 py-1 rounded-lg shadow">
                  {item.statusTag}
                </div>
              </div>

              <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                <div className="space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <h2 className="text-base font-extrabold text-slate-900">
                      {item.vehicleModel}
                    </h2>
                    <span className="shrink-0 text-xs font-bold bg-slate-100 text-slate-700 px-2 py-0.5 rounded-md">
                      مدل {toPersianDigits(item.year)}
                    </span>
                  </div>

                  <p className="text-xs text-slate-600 leading-relaxed">{item.description}</p>
                </div>

                <div className="bg-slate-50 rounded-2xl p-3 border border-slate-200 flex items-center justify-between gap-2">
                  <div>
                    <div className="text-[11px] text-slate-500">قیمت فروش فوری پیشنهادی</div>
                    <div className="text-base font-extrabold text-slate-900">
                      {formatToman(item.askingPrice)}
                    </div>
                  </div>
                  {item.auctionWinPrice && (
                    <div className="text-left">
                      <div className="text-[10px] text-slate-500">قیمت برنده شده در مزایده</div>
                      <div className="text-xs font-bold text-slate-700">
                        {formatToman(item.auctionWinPrice)}
                      </div>
                    </div>
                  )}
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100">
                  <div className="text-xs text-slate-600">
                    فروشنده: <strong className="text-slate-900">{item.sellerName}</strong>
                  </div>

                  <div className="flex items-center gap-2">
                    {item.linkedVehicleId &&
                      state.vehicles.some((v) => v.id === item.linkedVehicleId) && (
                        <button
                          type="button"
                          onClick={() => openVehicleDetail(item.linkedVehicleId!)}
                          className="inline-flex items-center gap-1 text-xs font-bold text-slate-700 bg-slate-100 hover:bg-slate-200 px-3 py-2 rounded-xl cursor-pointer"
                        >
                          <span>گزارش اولیه</span>
                          <ArrowLeft className="w-3.5 h-3.5" />
                        </button>
                      )}

                    <button
                      type="button"
                      onClick={() => {
                        setContactedId(item.id);
                        showToast('شماره تماس برنده مزایده نمایش داده شد.', 'info');
                      }}
                      className="inline-flex items-center gap-1.5 text-xs font-bold bg-slate-900 hover:bg-slate-800 text-amber-400 px-3.5 py-2 rounded-xl cursor-pointer"
                    >
                      {isRevealed ? (
                        <>
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                          <span dir="ltr">{formatMobileForDisplay(item.sellerPhone)}</span>
                        </>
                      ) : (
                        <>
                          <PhoneCall className="w-3.5 h-3.5" />
                          <span>تماس با فروشنده</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </div>
            </article>
          );
        })}
      </div>

      {/* Add Resale Listing Modal */}
      {formOpen && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white w-full sm:max-w-lg rounded-t-3xl sm:rounded-3xl shadow-2xl overflow-hidden border border-slate-200 pb-[env(safe-area-inset-bottom)]">
            <div className="bg-slate-900 text-white px-5 py-4 flex items-center justify-between">
              <h3 className="text-sm sm:text-base font-bold">
                ثبت خودرو در ویترین فروش فوری برندگان
              </h3>
              <button
                type="button"
                onClick={() => setFormOpen(false)}
                className="p-1.5 rounded-lg text-slate-300 hover:text-white cursor-pointer"
                aria-label="بستن"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-5 space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  type="text"
                  required
                  value={model}
                  onChange={(e) => setModel(e.target.value)}
                  placeholder="مدل خودرو (مثلاً: پژو ۲۰۶ تیپ ۲)"
                  className="px-3 py-2.5 rounded-xl border border-slate-300 text-xs"
                />
                <input
                  type="number"
                  required
                  value={year}
                  onChange={(e) => setYear(e.target.value)}
                  placeholder="سال ساخت (مثلاً ۱۴۰۲)"
                  className="px-3 py-2.5 rounded-xl border border-slate-300 text-xs"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  type="text"
                  required
                  value={sourceLabel}
                  onChange={(e) => setSourceLabel(e.target.value)}
                  placeholder="منبع مزایده"
                  className="px-3 py-2.5 rounded-xl border border-slate-300 text-xs"
                />
                <input
                  type="text"
                  required
                  value={statusTag}
                  onChange={(e) => setStatusTag(e.target.value)}
                  placeholder="وضعیت (مثلاً آماده انتقال)"
                  className="px-3 py-2.5 rounded-xl border border-slate-300 text-xs"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] text-slate-500 mb-1">قیمت برنده شده (تومان)</label>
                  <input
                    type="number"
                    value={winPrice}
                    onChange={(e) => setWinPrice(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-xs font-bold"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-slate-500 mb-1">قیمت فروش فوری (تومان)</label>
                  <input
                    type="number"
                    required
                    value={askPrice}
                    onChange={(e) => setAskPrice(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-xs font-bold"
                  />
                </div>
              </div>

              <input
                type="text"
                required
                value={sellerName}
                onChange={(e) => setSellerName(e.target.value)}
                placeholder="نام یا نام نمایشگاه فروشنده"
                className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-xs"
              />

              <textarea
                rows={3}
                required
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="توضیحات وضعیت تحویل، ترخیص و شرایط معامله..."
                className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-xs"
              />

              <div className="text-[11px] text-slate-500 flex items-center gap-1.5 bg-slate-50 p-2.5 rounded-xl">
                <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>مسئولیت صحت سند و انجام معامله مستقیماً بر عهده خریدار و فروشنده است.</span>
              </div>

              <button
                type="submit"
                className="w-full py-3 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 font-extrabold text-sm cursor-pointer"
              >
                انتشار در ویترین فروش فوری
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
