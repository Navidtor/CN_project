import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  ClipboardList,
  Crown,
  LockOpen,
  LogIn,
  LogOut,
  Phone,
  RotateCcw,
  ShieldAlert,
  ShieldCheck,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { formatMobileForDisplay, formatToman, toPersianDigits } from '../utils/format';
import {
  calculateVipSubscriptionPrice,
  DEFAULT_PILOT_MONTHLY_VEHICLES_M,
} from '../utils/pricing';
import { isVipSessionActive } from '../utils/stateStore';

const LEGAL_DISCLAIMER_TEXT =
  'تایید می‌کنم این اطلاعات صرفاً جهت مشاهده وضعیت ظاهری است و پلتفرم هیچ مسئولیتی در قبال سلامت فنی، رنگ‌شدگی یا اصالت خودرو ندارد.';

export const ProfileView: React.FC = () => {
  const {
    state,
    openAuthModal,
    logout,
    isVehicleUnlocked,
    openVehicleDetail,
    startCheckout,
    resetDemoData,
  } = useApp();

  const [disclaimerChecked, setDisclaimerChecked] = useState(false);
  const isVip = isVipSessionActive(state.user);

  const unlockedVehicles = useMemo(
    () => state.vehicles.filter((v) => isVehicleUnlocked(v)),
    [state.vehicles, isVehicleUnlocked]
  );

  const vipPrice = calculateVipSubscriptionPrice(
    state.travelCostC,
    DEFAULT_PILOT_MONTHLY_VEHICLES_M
  );

  return (
    <div className="space-y-5">
      {/* Account Summary Card */}
      <section className="surface-dark hero-specular rounded-3xl bg-[var(--surface-z2)] text-[var(--ink-primary)] p-5 sm:p-6 shadow-[var(--shadow-z2)] border border-[var(--border-z2)]">
        {state.user ? (
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <div className="w-14 h-14 rounded-2xl bg-[var(--surface-z0)] border border-[var(--border-z2)] flex items-center justify-center shrink-0">
                {isVip ? (
                  <Crown className="w-7 h-7 text-[var(--vip-gold)]" />
                ) : (
                  <Phone className="w-6 h-6 text-[#5de0b0]" />
                )}
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-base sm:text-lg font-extrabold num-stable" dir="ltr">
                    {formatMobileForDisplay(state.user.phone)}
                  </span>
                  {isVip && (
                    <span className="bg-[var(--vip-gold)]/18 text-[var(--vip-gold)] border border-[var(--vip-gold)]/45 text-[11px] font-extrabold px-2.5 py-0.5 rounded-full">
                      عضو VIP
                    </span>
                  )}
                </div>
                <p className="text-xs text-[var(--ink-secondary)] mt-1">
                  شماره فوق به‌صورت خودکار روی واترمارک تمامی تصاویر بازشده درج می‌شود.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => openAuthModal()}
                className="px-3.5 min-h-[40px] py-2 rounded-xl bg-[var(--surface-z0)] hover:bg-white/10 text-[var(--ink-primary)] text-xs font-bold border border-[var(--border-z2)] cursor-pointer transition-colors"
              >
                تغییر شماره موبایل
              </button>
              <button
                type="button"
                onClick={logout}
                className="inline-flex items-center gap-1 px-3.5 min-h-[40px] py-2 rounded-xl bg-[var(--auc-ins-bg)] hover:brightness-110 text-[var(--auc-ins-fg)] text-xs font-bold border border-[var(--auc-ins-dot)]/35 cursor-pointer transition-all"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>خروج</span>
              </button>
            </div>
          </div>
        ) : (
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <h1 className="text-lg font-extrabold text-[var(--ink-primary)]">
                ورود سریع با شماره موبایل
              </h1>
              <p className="text-xs text-[var(--ink-secondary)]">
                با ورود سریع (کد تستی ۱۲۳۴)، گزارش‌های خریداری‌شده ذخیره می‌شوند و شماره شما روی
                واترمارک عکس‌ها قرار می‌گیرد.
              </p>
            </div>
            <button
              type="button"
              onClick={() => openAuthModal()}
              className="inline-flex items-center justify-center gap-2 bg-[var(--cta-ochre)] hover:brightness-105 text-[var(--cta-ink)] font-extrabold text-sm px-5 min-h-[44px] py-3 rounded-2xl cursor-pointer shrink-0 transition-transform duration-[var(--duration-press)] active:scale-[0.98]"
            >
              <LogIn className="w-4 h-4" />
              <span>ورود با کد ۱۲۳۴</span>
            </button>
          </div>
        )}
      </section>

      {/* VIP Status / Upgrade */}
      <section className="surface-z2 rounded-3xl p-5 space-y-3">
        {isVip ? (
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-[var(--ok-bg)] text-[var(--ok-ink)] border border-[var(--ok-ink)]/25 flex items-center justify-center shrink-0">
                <CheckCircle2 className="w-5 h-5" />
              </div>
              <div>
                <div className="text-sm font-extrabold text-[var(--ink-primary)]">
                  اشتراک ماهانه VIP شما فعال است
                </div>
                <div className="text-xs text-[var(--ink-secondary)]">
                  دسترسی نامحدود به گزارش همه خودروها و بانک قیمت‌های برنده شده قبلی
                </div>
              </div>
            </div>
            <span className="bg-[var(--ok-bg)] text-[var(--ok-ink)] border border-[var(--ok-ink)]/25 text-xs font-bold px-3 py-1 rounded-full shrink-0 num-stable">
              ۳۰ روزه فعال
            </span>
          </div>
        ) : (
          <div className="space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h2 className="text-base font-extrabold text-[var(--ink-primary)] flex items-center gap-2">
                  <Crown className="w-4 h-4 text-[var(--cta-text-link)]" />
                  <span>ارتقا به اشتراک ماهانه VIP</span>
                </h2>
                <p className="text-xs text-[var(--ink-secondary)] mt-0.5 num-stable">
                  دسترسی نامحدود به کل ۵۰ خودروی ماه + بانک قیمت‌های برنده شده با هزینه معادل ۷ تا
                  ۸ گزارش تکی ({formatToman(vipPrice)})
                </p>
              </div>
            </div>

            <label
              className={`flex items-start gap-2.5 p-3.5 min-h-[48px] rounded-2xl border cursor-pointer transition-colors duration-[var(--duration-micro)] ${
                disclaimerChecked
                  ? 'bg-[var(--ok-bg)] border-[var(--ok-ink)]/40 text-[var(--ok-ink)]'
                  : 'bg-[var(--surface-z0)] border-[var(--border-z2)] text-[var(--ink-primary)] hover:border-[var(--cta-ochre)]/60'
              }`}
            >
              <input
                type="checkbox"
                checked={disclaimerChecked}
                onChange={(e) => setDisclaimerChecked(e.target.checked)}
                className="mt-1 w-4 h-4 accent-[var(--cta-ochre)] shrink-0"
              />
              <span className="text-xs font-medium leading-relaxed">
                {LEGAL_DISCLAIMER_TEXT}
              </span>
            </label>

            <button
              type="button"
              disabled={!disclaimerChecked}
              onClick={() =>
                startCheckout({
                  kind: 'vip',
                  title: 'اشتراک ماهانه VIP دیدبان مزایده',
                  subtitle: 'دسترسی کامل به تمام گزارش‌های خودرو و بانک قیمت‌های برنده شده',
                  amount: vipPrice,
                })
              }
              className="inline-flex items-center justify-center gap-2 px-5 min-h-[44px] py-3 rounded-xl bg-[var(--cta-ochre)] hover:brightness-105 text-[var(--cta-ink)] disabled:bg-[var(--surface-z0)] disabled:text-[var(--ink-secondary)] disabled:border disabled:border-dashed disabled:border-[var(--border-z2)] font-extrabold text-xs sm:text-sm cursor-pointer disabled:cursor-not-allowed transition-all num-stable"
            >
              {disclaimerChecked ? (
                <>
                  <LockOpen className="w-4 h-4" />
                  <span>خرید اشتراک VIP ({formatToman(vipPrice)})</span>
                </>
              ) : (
                <>
                  <ShieldAlert className="w-4 h-4 text-[var(--cta-text-link)]" />
                  <span>برای خرید VIP تیک سلب مسئولیت را بزنید</span>
                </>
              )}
            </button>
          </div>
        )}
      </section>

      {/* Unlocked Reports */}
      <section className="surface-z2 rounded-3xl p-5 space-y-3">
        <h2 className="text-base font-extrabold text-[var(--ink-primary)] flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-[var(--ok-ink)]" />
          <span className="num-stable">
            {`گزارش‌های بازشده من (${toPersianDigits(unlockedVehicles.length)})`}
          </span>
        </h2>

        {unlockedVehicles.length === 0 ? (
          <p className="text-xs text-[var(--ink-muted)] bg-[var(--surface-z0)] border border-[var(--border-z0)] rounded-2xl p-4">
            هنوز گزارشی باز نکرده‌اید. از صفحه «ویترین مزایده‌ها» یکی از خودروها یا پکیج‌ها را انتخاب کنید.
          </p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {unlockedVehicles.map((v) => (
              <button
                key={v.id}
                type="button"
                onClick={() => openVehicleDetail(v.id)}
                className="flex items-center justify-between gap-2 p-3 min-h-[48px] rounded-2xl border border-[var(--border-z2)] hover:border-[var(--cta-ochre)] bg-[var(--surface-z0)] text-right cursor-pointer transition-colors"
              >
                <div>
                  <div className="text-xs font-extrabold text-[var(--ink-primary)]">{v.model}</div>
                  <div className="text-[11px] text-[var(--ink-muted)]">{v.parkingName}</div>
                </div>
                <ArrowLeft className="w-4 h-4 text-[var(--cta-text-link)] shrink-0" />
              </button>
            ))}
          </div>
        )}
      </section>

      {/* Submitted Service Requests History */}
      <section className="surface-z2 rounded-3xl p-5 space-y-3">
        <h2 className="text-base font-extrabold text-[var(--ink-primary)] flex items-center gap-2">
          <ClipboardList className="w-4 h-4 text-[var(--cta-text-link)]" />
          <span className="num-stable">
            {`سوابق درخواست‌های خدمات، ستاد و ویدئو (${toPersianDigits(state.serviceRequests.length)})`}
          </span>
        </h2>

        {state.serviceRequests.length === 0 ? (
          <p className="text-xs text-[var(--ink-muted)] bg-[var(--surface-z0)] border border-[var(--border-z0)] rounded-2xl p-4">
            هنوز درخواستی ثبت نشده است. درون صفحه هر خودرو می‌توانید کارگزاری ستاد، ویدئوی اختصاصی،
            خودروبر، کلیدساز یا باتری‌ساز رزرو کنید.
          </p>
        ) : (
          <div className="space-y-2.5">
            {state.serviceRequests.map((req) => (
              <div
                key={req.id}
                className="rounded-2xl border border-[var(--border-z2)] bg-[var(--surface-z0)] p-3.5 space-y-1.5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-extrabold text-[var(--ink-primary)]">
                    {req.typeLabel}
                  </span>
                  <div className="flex items-center gap-2">
                    <span className="text-[11px] font-mono bg-[var(--surface-z2)] border border-[var(--border-z2)] text-[var(--ink-secondary)] px-2 py-0.5 rounded-md num-stable">
                      {req.trackingCode}
                    </span>
                    <span className="text-[11px] font-bold bg-[var(--ok-bg)] text-[var(--ok-ink)] border border-[var(--ok-ink)]/25 px-2 py-0.5 rounded-md">
                      {req.status}
                    </span>
                  </div>
                </div>
                {req.vehicleModel && (
                  <div className="text-[11px] font-semibold text-[var(--cta-text-link)]">
                    {req.vehicleModel}
                  </div>
                )}
                <p className="text-xs text-[var(--ink-secondary)]">{req.details}</p>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Demo Reset Footer */}
      <div className="flex justify-end">
        <button
          type="button"
          onClick={resetDemoData}
          className="inline-flex items-center gap-1.5 text-xs font-bold text-[var(--ink-secondary)] hover:text-[var(--auc-ins-fg)] hover:border-[var(--auc-ins-dot)]/40 px-3.5 min-h-[40px] py-2 rounded-xl border border-[var(--border-z2)] bg-[var(--surface-z2)] cursor-pointer transition-colors"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>بازنشانی کامل داده‌ها و وضعیت تست</span>
        </button>
      </div>
    </div>
  );
};
