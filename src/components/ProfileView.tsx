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
      <section className="rounded-3xl bg-slate-900 text-white p-5 sm:p-6 shadow-md border border-slate-800">
        {state.user ? (
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <div className="w-14 h-14 rounded-2xl bg-slate-800 border border-slate-700 flex items-center justify-center shrink-0">
                {isVip ? (
                  <Crown className="w-7 h-7 text-amber-400" />
                ) : (
                  <Phone className="w-6 h-6 text-emerald-400" />
                )}
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-base sm:text-lg font-extrabold tabular-nums" dir="ltr">
                    {formatMobileForDisplay(state.user.phone)}
                  </span>
                  {isVip && (
                    <span className="bg-amber-500 text-slate-950 text-[11px] font-extrabold px-2.5 py-0.5 rounded-full">
                      عضو VIP
                    </span>
                  )}
                </div>
                <p className="text-xs text-slate-300 mt-1">
                  شماره فوق به‌صورت خودکار روی واترمارک تمامی تصاویر بازشده درج می‌شود.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => openAuthModal()}
                className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-bold border border-slate-700 cursor-pointer"
              >
                تغییر شماره موبایل
              </button>
              <button
                type="button"
                onClick={logout}
                className="inline-flex items-center gap-1 px-3.5 py-2 rounded-xl bg-rose-500/20 hover:bg-rose-500/30 text-rose-200 text-xs font-bold border border-rose-500/30 cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>خروج</span>
              </button>
            </div>
          </div>
        ) : (
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <h1 className="text-lg font-extrabold">ورود سریع با شماره موبایل</h1>
              <p className="text-xs text-slate-300">
                با ورود سریع (کد تستی ۱۲۳۴)، گزارش‌های خریداری‌شده ذخیره می‌شوند و شماره شما روی
                واترمارک عکس‌ها قرار می‌گیرد.
              </p>
            </div>
            <button
              type="button"
              onClick={() => openAuthModal()}
              className="inline-flex items-center justify-center gap-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-extrabold text-sm px-5 py-3 rounded-2xl cursor-pointer shrink-0"
            >
              <LogIn className="w-4 h-4" />
              <span>ورود با کد ۱۲۳۴</span>
            </button>
          </div>
        )}
      </section>

      {/* VIP Status / Upgrade */}
      <section className="bg-white rounded-3xl border border-slate-200 p-5 shadow-sm space-y-3">
        {isVip ? (
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center">
                <CheckCircle2 className="w-5 h-5" />
              </div>
              <div>
                <div className="text-sm font-extrabold text-slate-900">
                  اشتراک ماهانه VIP شما فعال است
                </div>
                <div className="text-xs text-slate-500">
                  دسترسی نامحدود به گزارش همه خودروها و بانک قیمت‌های برنده شده قبلی
                </div>
              </div>
            </div>
            <span className="bg-emerald-100 text-emerald-800 text-xs font-bold px-3 py-1 rounded-full">
              ۳۰ روزه فعال
            </span>
          </div>
        ) : (
          <div className="space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h2 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
                  <Crown className="w-4 h-4 text-amber-500" />
                  <span>ارتقا به اشتراک ماهانه VIP</span>
                </h2>
                <p className="text-xs text-slate-600 mt-0.5">
                  دسترسی نامحدود به کل ۵۰ خودروی ماه + بانک قیمت‌های برنده شده با هزینه معادل ۷ تا
                  ۸ گزارش تکی ({formatToman(vipPrice)})
                </p>
              </div>
            </div>

            <label className="flex items-start gap-2.5 p-3 rounded-xl border border-slate-200 bg-slate-50 cursor-pointer">
              <input
                type="checkbox"
                checked={disclaimerChecked}
                onChange={(e) => setDisclaimerChecked(e.target.checked)}
                className="mt-1 w-4 h-4 accent-amber-500 shrink-0"
              />
              <span className="text-xs text-slate-800 font-medium leading-relaxed">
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
              className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-amber-500 hover:bg-amber-600 disabled:bg-slate-200 disabled:text-slate-400 text-slate-950 font-extrabold text-xs sm:text-sm cursor-pointer disabled:cursor-not-allowed"
            >
              {disclaimerChecked ? (
                <>
                  <LockOpen className="w-4 h-4" />
                  <span>خرید اشتراک VIP ({formatToman(vipPrice)})</span>
                </>
              ) : (
                <>
                  <ShieldAlert className="w-4 h-4" />
                  <span>برای خرید VIP تیک سلب مسئولیت را بزنید</span>
                </>
              )}
            </button>
          </div>
        )}
      </section>

      {/* Unlocked Reports */}
      <section className="bg-white rounded-3xl border border-slate-200 p-5 shadow-sm space-y-3">
        <h2 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-emerald-600" />
          <span>گزارش‌های بازشده من ({toPersianDigits(unlockedVehicles.length)})</span>
        </h2>

        {unlockedVehicles.length === 0 ? (
          <p className="text-xs text-slate-500 bg-slate-50 rounded-2xl p-4">
            هنوز گزارشی باز نکرده‌اید. از صفحه «ویترین مزایده‌ها» یکی از خودروها یا پکیج‌ها را انتخاب کنید.
          </p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {unlockedVehicles.map((v) => (
              <button
                key={v.id}
                type="button"
                onClick={() => openVehicleDetail(v.id)}
                className="flex items-center justify-between gap-2 p-3 rounded-2xl border border-slate-200 hover:border-amber-400 bg-slate-50 text-right cursor-pointer"
              >
                <div>
                  <div className="text-xs font-extrabold text-slate-900">{v.model}</div>
                  <div className="text-[11px] text-slate-500">{v.parkingName}</div>
                </div>
                <ArrowLeft className="w-4 h-4 text-amber-600 shrink-0" />
              </button>
            ))}
          </div>
        )}
      </section>

      {/* Submitted Service Requests History */}
      <section className="bg-white rounded-3xl border border-slate-200 p-5 shadow-sm space-y-3">
        <h2 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
          <ClipboardList className="w-4 h-4 text-amber-600" />
          <span>سوابق درخواست‌های خدمات، ستاد و ویدئو ({toPersianDigits(state.serviceRequests.length)})</span>
        </h2>

        {state.serviceRequests.length === 0 ? (
          <p className="text-xs text-slate-500 bg-slate-50 rounded-2xl p-4">
            هنوز درخواستی ثبت نشده است. درون صفحه هر خودرو می‌توانید کارگزاری ستاد، ویدئوی اختصاصی،
            خودروبر، کلیدساز یا باتری‌ساز رزرو کنید.
          </p>
        ) : (
          <div className="space-y-2.5">
            {state.serviceRequests.map((req) => (
              <div
                key={req.id}
                className="rounded-2xl border border-slate-200 bg-slate-50 p-3.5 space-y-1.5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-extrabold text-slate-900">{req.typeLabel}</span>
                  <div className="flex items-center gap-2">
                    <span className="text-[11px] font-mono bg-slate-200 text-slate-800 px-2 py-0.5 rounded-md">
                      {req.trackingCode}
                    </span>
                    <span className="text-[11px] font-bold bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-md">
                      {req.status}
                    </span>
                  </div>
                </div>
                {req.vehicleModel && (
                  <div className="text-[11px] font-semibold text-amber-800">{req.vehicleModel}</div>
                )}
                <p className="text-xs text-slate-600">{req.details}</p>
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
          className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-rose-700 px-3 py-2 rounded-xl border border-slate-200 bg-white cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>بازنشانی کامل داده‌ها و وضعیت تست</span>
        </button>
      </div>
    </div>
  );
};
