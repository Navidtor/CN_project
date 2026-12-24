import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  PhoneCall,
  PlusCircle,
  Search,
  ShieldAlert,
  ShieldCheck,
  Tag,
  TrendingUp,
  X,
} from 'lucide-react';
import { useApp, useModalBackNavigation } from '../context/AppContext';
import {
  formatMillionToman,
  formatMobileForDisplay,
  formatToman,
  normalizeDigitsToEnglish,
  toPersianDigits,
} from '../utils/format';

type ResaleFilterMode = 'all' | 'verified';

export const ResaleShowcaseView: React.FC = () => {
  const {
    state,
    addResaleListing,
    openVehicleDetail,
    openAuthModal,
    showToast,
  } = useApp();

  const [formOpen, setFormOpen] = useState(false);
  const [filterMode, setFilterMode] = useState<ResaleFilterMode>('all');
  const [searchQuery, setSearchQuery] = useState('');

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

  const verifiedCount = useMemo(
    () =>
      state.resaleListings.filter(
        (item) =>
          Boolean(item.linkedVehicleId) &&
          state.vehicles.some((v) => v.id === item.linkedVehicleId)
      ).length,
    [state.resaleListings, state.vehicles]
  );

  const filteredListings = useMemo(() => {
    const q = normalizeDigitsToEnglish(searchQuery).trim().toLowerCase();
    return state.resaleListings.filter((item) => {
      if (filterMode === 'verified') {
        const hasReport =
          Boolean(item.linkedVehicleId) &&
          state.vehicles.some((v) => v.id === item.linkedVehicleId);
        if (!hasReport) return false;
      }
      if (!q) return true;
      const hay = normalizeDigitsToEnglish(
        `${item.vehicleModel} ${item.sellerName} ${item.auctionSourceLabel} ${item.statusTag} ${item.description} ${item.year}`
      ).toLowerCase();
      return hay.includes(q);
    });
  }, [state.resaleListings, state.vehicles, filterMode, searchQuery]);

  const parsedWinPreview = Number(normalizeDigitsToEnglish(winPrice)) || 0;
  const parsedAskPreview = Number(normalizeDigitsToEnglish(askPrice)) || 0;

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
      <section className="surface-dark hero-specular rounded-3xl bg-[var(--surface-z2)] text-[var(--ink-primary)] p-5 sm:p-6 shadow-[var(--shadow-z2)] border border-[var(--border-z2)] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-1.5 bg-[var(--vip-gold)]/15 text-[var(--vip-gold)] border border-[var(--vip-gold)]/35 text-xs font-bold px-3 py-1 rounded-full">
            <Tag className="w-3.5 h-3.5" />
            <span>لایه ۵ قیف درآمدی • نقدشوندگی سریع برندگان</span>
          </div>
          <h1 className="text-lg sm:text-2xl font-extrabold text-[var(--ink-primary)]">
            ویترین فروش فوری برندگان مزایده
          </h1>
          <p className="text-xs sm:text-sm text-[var(--ink-secondary)] max-w-2xl leading-relaxed">
            برندگان مزایده می‌توانند بلافاصله پس از برنده شدن، خودرو را در همین بخش برای فروش فوری
            به دلالان، صافکاران یا خریداران نقدی آگهی کنند. (پلتفرم صرفاً معرف آگهی است و وارد معامله نمی‌شود.)
          </p>
        </div>

        <button
          type="button"
          onClick={handleOpenAdd}
          className="shrink-0 inline-flex items-center justify-center gap-2 bg-[var(--cta-ochre)] hover:brightness-105 text-[var(--cta-ink)] font-extrabold text-xs sm:text-sm px-4 min-h-[44px] py-3 rounded-2xl shadow-sm transition-transform duration-[var(--duration-press)] active:scale-[0.98] cursor-pointer"
        >
          <PlusCircle className="w-4 h-4" />
          <span>ثبت آگهی فروش فوری برنده</span>
        </button>
      </section>

      {/* Quick Filters & Search */}
      <section className="surface-z2 rounded-2xl p-3.5 sm:p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2 overflow-x-auto pb-0.5">
          <button
            type="button"
            onClick={() => setFilterMode('all')}
            className={`shrink-0 min-h-[40px] px-3.5 py-2 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
              filterMode === 'all'
                ? 'bg-[var(--brand-primary)] text-[var(--on-brand)] border-transparent'
                : 'bg-[var(--surface-z0)] text-[var(--ink-secondary)] border-[var(--border-z2)] hover:text-[var(--ink-primary)]'
            }`}
          >
            <span className="num-stable">
              {`همه آگهی‌ها (${toPersianDigits(state.resaleListings.length)})`}
            </span>
          </button>
          <button
            type="button"
            onClick={() => setFilterMode('verified')}
            className={`shrink-0 inline-flex items-center gap-1.5 min-h-[40px] px-3.5 py-2 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
              filterMode === 'verified'
                ? 'bg-[var(--ok-bg)] text-[var(--ok-ink)] border-[var(--ok-ink)]/35'
                : 'bg-[var(--surface-z0)] text-[var(--ink-secondary)] border-[var(--border-z2)] hover:text-[var(--ink-primary)]'
            }`}
          >
            <ShieldCheck className="w-3.5 h-3.5" />
            <span className="num-stable">
              {`دارای گزارش دیدبان (${toPersianDigits(verifiedCount)})`}
            </span>
          </button>
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-[var(--ink-muted)] absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="جستجوی مدل، فروشنده یا منبع..."
            aria-label="جستجو در ویترین فروش فوری"
            className="w-full min-h-[40px] pr-9 pl-3 py-2 rounded-xl bg-[var(--surface-z0)] border border-[var(--border-z2)] text-base sm:text-xs text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--cta-ochre)]"
          />
        </div>
      </section>

      {/* Listings Grid */}
      {filteredListings.length === 0 ? (
        <div className="surface-z2 rounded-2xl p-8 text-center text-sm text-[var(--ink-muted)]">
          آگهی مطابقی با فیلتر انتخاب‌شده یافت نشد.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredListings.map((item) => {
            const isRevealed = contactedId === item.id;
            const hasLinkedVehicle =
              Boolean(item.linkedVehicleId) &&
              state.vehicles.some((v) => v.id === item.linkedVehicleId);
            const hasWinPrice =
              typeof item.auctionWinPrice === 'number' && item.auctionWinPrice > 0;
            const spreadAmount = hasWinPrice ? item.askingPrice - item.auctionWinPrice! : 0;
            const spreadPct = hasWinPrice
              ? Math.round((spreadAmount / item.auctionWinPrice!) * 1000) / 10
              : 0;
            const spreadPrefix = spreadAmount > 0 ? '+' : '';
            const pctStr = toPersianDigits(
              spreadPct.toFixed(1).replace(/\.0$/, '')
            );

            return (
              <article
                key={item.id}
                className="surface-z2 rounded-2xl overflow-hidden flex flex-col transition-transform duration-[var(--duration-micro)] ease-[var(--ease-snappy)] hover:-translate-y-0.5"
              >
                <div className="relative h-48 bg-[var(--surface-z0)] overflow-hidden">
                  <img
                    src={item.imageUrl}
                    alt={item.vehicleModel}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute top-3 right-3 bg-[oklch(0.14_0.015_218/0.88)] border border-white/15 text-[var(--vip-gold)] text-[11px] font-bold px-3 py-1 rounded-full">
                    {item.auctionSourceLabel}
                  </div>
                  <div className="absolute bottom-3 right-3 bg-[var(--ok-bg)] text-[var(--ok-ink)] border border-[var(--ok-ink)]/25 text-[11px] font-bold px-2.5 py-1 rounded-lg shadow-sm">
                    {item.statusTag}
                  </div>
                </div>

                <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                  <div className="space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <h2 className="text-base font-extrabold text-[var(--ink-primary)]">
                        {item.vehicleModel}
                      </h2>
                      <span className="shrink-0 text-xs font-bold bg-[var(--surface-z0)] border border-[var(--border-z0)] text-[var(--ink-secondary)] px-2 py-0.5 rounded-md num-stable">
                        مدل {toPersianDigits(item.year)}
                      </span>
                    </div>

                    <p className="text-xs text-[var(--ink-secondary)] leading-relaxed">
                      {item.description}
                    </p>
                  </div>

                  {/* Price & Computed Resale Markup / Spread */}
                  <div className="surface-z0 rounded-2xl p-3 space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <div>
                        <div className="text-[11px] text-[var(--ink-muted)]">
                          قیمت فروش فوری پیشنهادی
                        </div>
                        <div className="text-base font-extrabold text-[var(--ink-primary)] num-stable">
                          {formatToman(item.askingPrice)}
                        </div>
                      </div>
                      {hasWinPrice && (
                        <div className="text-left">
                          <div className="text-[10px] text-[var(--ink-muted)]">
                            قیمت برنده شده در مزایده
                          </div>
                          <div className="text-xs font-bold text-[var(--ink-secondary)] num-stable">
                            {formatToman(item.auctionWinPrice!)}
                          </div>
                        </div>
                      )}
                    </div>

                    {hasWinPrice && (
                      <div className="pt-2 border-t border-[var(--border-z0)] flex flex-wrap items-center justify-between gap-2">
                        <span className="text-[11px] text-[var(--ink-muted)] inline-flex items-center gap-1">
                          <TrendingUp className="w-3.5 h-3.5 text-[var(--cta-text-link)]" />
                          <span>اختلاف با نرخ برنده مزایده</span>
                        </span>
                        <span
                          className={`inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-0.5 rounded-full border num-stable ${
                            spreadAmount >= 0
                              ? 'bg-[var(--ok-bg)] text-[var(--ok-ink)] border-[var(--ok-ink)]/25'
                              : 'bg-[var(--auc-ins-bg)] text-[var(--auc-ins-fg)] border-[var(--auc-ins-dot)]/30'
                          }`}
                        >
                          <span>
                            {spreadPrefix}
                            {formatMillionToman(spreadAmount)}
                          </span>
                          <span dir="ltr">
                            ({spreadPrefix}
                            {pctStr}٪)
                          </span>
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Contact & Divar Anti-Deposit-Scam Guardrail */}
                  <div className="space-y-2.5 pt-2 border-t border-[var(--border-z2)]">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="text-xs text-[var(--ink-secondary)]">
                        فروشنده:{' '}
                        <strong className="text-[var(--ink-primary)]">{item.sellerName}</strong>
                      </div>

                      <div className="flex items-center gap-2">
                        {hasLinkedVehicle && (
                          <button
                            type="button"
                            onClick={() => openVehicleDetail(item.linkedVehicleId!)}
                            className="inline-flex items-center gap-1 text-xs font-bold text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] bg-[var(--surface-z0)] border border-[var(--border-z2)] px-3 min-h-[40px] py-2 rounded-xl cursor-pointer transition-colors"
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
                          className="inline-flex items-center gap-1.5 text-xs font-bold bg-[var(--surface-chrome)] hover:brightness-110 text-[var(--vip-gold)] border border-white/15 px-3.5 min-h-[40px] py-2 rounded-xl cursor-pointer transition-transform duration-[var(--duration-press)] active:scale-[0.98]"
                        >
                          {isRevealed ? (
                            <>
                              <CheckCircle2 className="w-3.5 h-3.5 text-[#5de0b0] shrink-0" />
                              <span className="num-stable" dir="ltr">
                                {formatMobileForDisplay(item.sellerPhone)}
                              </span>
                            </>
                          ) : (
                            <>
                              <PhoneCall className="w-3.5 h-3.5 shrink-0" />
                              <span>تماس با فروشنده</span>
                            </>
                          )}
                        </button>
                      </div>
                    </div>

                    {isRevealed && (
                      <div
                        role="note"
                        className="rounded-xl bg-[var(--warn-bg)] text-[var(--warn-ink)] border border-[var(--warn-ink)]/25 p-3 flex items-start gap-2 text-[11px] leading-relaxed font-semibold"
                      >
                        <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
                        <span>
                          دیدبان مزایده صرفاً معرف آگهی است؛ پیش از بازدید حضوری خودرو و احراز اصالت برگ ترخیص، هیچ‌گونه بیعانه‌ای واریز نکنید.
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Add Resale Listing Modal */}
      {formOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/70 flex items-end sm:items-center justify-center p-0 sm:p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="surface-z3 w-full sm:max-w-lg rounded-t-3xl sm:rounded-3xl overflow-hidden pb-[env(safe-area-inset-bottom)] transition-transform duration-[var(--duration-sheet)] ease-[var(--ease-sheet)]">
            <div className="bg-[var(--surface-chrome)] text-[var(--on-brand)] px-5 py-4 flex items-center justify-between border-b border-white/10">
              <h3 className="text-sm sm:text-base font-bold">
                ثبت خودرو در ویترین فروش فوری برندگان
              </h3>
              <button
                type="button"
                onClick={() => setFormOpen(false)}
                className="p-1.5 rounded-lg text-white/75 hover:text-white hover:bg-white/10 cursor-pointer"
                aria-label="بستن"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-5 space-y-3 max-h-[85vh] overflow-y-auto">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  type="text"
                  required
                  value={model}
                  onChange={(e) => setModel(e.target.value)}
                  placeholder="مدل خودرو (مثلاً: پژو ۲۰۶ تیپ ۲)"
                  className="px-3 py-2.5 rounded-xl bg-[var(--surface-z0)] border border-[var(--border-z2)] text-base sm:text-xs text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--cta-ochre)]"
                />
                <input
                  type="number"
                  required
                  value={year}
                  onChange={(e) => setYear(e.target.value)}
                  placeholder="سال ساخت (مثلاً ۱۴۰۲)"
                  className="px-3 py-2.5 rounded-xl bg-[var(--surface-z0)] border border-[var(--border-z2)] text-base sm:text-xs font-bold text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] num-stable focus:outline-none focus:ring-2 focus:ring-[var(--cta-ochre)]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  type="text"
                  required
                  value={sourceLabel}
                  onChange={(e) => setSourceLabel(e.target.value)}
                  placeholder="منبع مزایده"
                  className="px-3 py-2.5 rounded-xl bg-[var(--surface-z0)] border border-[var(--border-z2)] text-base sm:text-xs text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--cta-ochre)]"
                />
                <input
                  type="text"
                  required
                  value={statusTag}
                  onChange={(e) => setStatusTag(e.target.value)}
                  placeholder="وضعیت (مثلاً آماده انتقال)"
                  className="px-3 py-2.5 rounded-xl bg-[var(--surface-z0)] border border-[var(--border-z2)] text-base sm:text-xs text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--cta-ochre)]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] text-[var(--ink-secondary)] font-semibold mb-1">
                    قیمت برنده شده (تومان)
                  </label>
                  <input
                    type="number"
                    value={winPrice}
                    onChange={(e) => setWinPrice(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl bg-[var(--surface-z0)] border border-[var(--border-z2)] text-base sm:text-xs font-bold text-[var(--ink-primary)] num-stable focus:outline-none focus:ring-2 focus:ring-[var(--cta-ochre)]"
                  />
                  <div className="text-[11px] text-[var(--ink-muted)] font-medium mt-1 num-stable">
                    معادل: {formatMillionToman(parsedWinPreview)}
                  </div>
                </div>
                <div>
                  <label className="block text-[11px] text-[var(--ink-secondary)] font-semibold mb-1">
                    قیمت فروش فوری (تومان)
                  </label>
                  <input
                    type="number"
                    required
                    value={askPrice}
                    onChange={(e) => setAskPrice(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl bg-[var(--surface-z0)] border border-[var(--border-z2)] text-base sm:text-xs font-bold text-[var(--ink-primary)] num-stable focus:outline-none focus:ring-2 focus:ring-[var(--cta-ochre)]"
                  />
                  <div className="text-[11px] text-[var(--cta-text-link)] font-semibold mt-1 num-stable">
                    معادل: {formatMillionToman(parsedAskPreview)}
                  </div>
                </div>
              </div>

              <input
                type="text"
                required
                value={sellerName}
                onChange={(e) => setSellerName(e.target.value)}
                placeholder="نام یا نام نمایشگاه فروشنده"
                className="w-full px-3 py-2.5 rounded-xl bg-[var(--surface-z0)] border border-[var(--border-z2)] text-base sm:text-xs text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--cta-ochre)]"
              />

              <textarea
                rows={3}
                required
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="توضیحات وضعیت تحویل، ترخیص و شرایط معامله..."
                className="w-full px-3 py-2.5 rounded-xl bg-[var(--surface-z0)] border border-[var(--border-z2)] text-base sm:text-xs text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--cta-ochre)]"
              />

              <div className="text-[11px] text-[var(--ink-secondary)] flex items-center gap-1.5 bg-[var(--surface-z0)] border border-[var(--border-z0)] p-2.5 rounded-xl">
                <ShieldCheck className="w-4 h-4 text-[var(--ok-ink)] shrink-0" />
                <span>مسئولیت صحت سند و انجام معامله مستقیماً بر عهده خریدار و فروشنده است.</span>
              </div>

              <button
                type="submit"
                className="w-full py-3 min-h-[44px] rounded-xl bg-[var(--cta-ochre)] hover:brightness-105 text-[var(--cta-ink)] font-extrabold text-sm cursor-pointer transition-transform duration-[var(--duration-press)] active:scale-[0.99]"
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
