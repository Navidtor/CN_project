import React, { useEffect, useState } from 'react';
import { KeyRound, Phone, ShieldAlert, X } from 'lucide-react';
import { useApp, useModalBackNavigation } from '../context/AppContext';
import { isValidIranianMobile, normalizeDigitsToEnglish, toPersianDigits } from '../utils/format';

export const AuthModal: React.FC = () => {
  const { authModalOpen, closeAuthModal, loginWithPhone } = useApp();
  const [phone, setPhone] = useState('09123456789');
  const [otp, setOtp] = useState('');
  const [step, setStep] = useState<'phone' | 'otp'>('phone');
  const [error, setError] = useState<string | null>(null);

  useModalBackNavigation('auth-modal', authModalOpen, closeAuthModal);

  useEffect(() => {
    if (!authModalOpen) {
      setStep('phone');
      setOtp('');
      setError(null);
    }
  }, [authModalOpen]);

  if (!authModalOpen) return null;

  const handleClose = () => {
    setStep('phone');
    setOtp('');
    setError(null);
    closeAuthModal();
  };

  const handlePhoneNext = (e: React.FormEvent) => {
    e.preventDefault();
    const normalized = normalizeDigitsToEnglish(phone).trim();
    if (!isValidIranianMobile(normalized)) {
      setError('لطفاً شماره موبایل معتبر ۱۱ رقمی با شروع ۰۹ وارد کنید.');
      return;
    }
    setPhone(normalized);
    setError(null);
    setStep('otp');
    setOtp('');
  };

  const handleVerify = (e: React.FormEvent) => {
    e.preventDefault();
    const res = loginWithPhone(phone, otp);
    if (!res.ok) {
      setError(res.error ?? 'خطا در ورود');
    } else {
      setStep('phone');
      setOtp('');
      setError(null);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label="ورود سریع با شماره موبایل"
    >
      <div className="bg-white w-full sm:max-w-md rounded-t-3xl sm:rounded-3xl shadow-2xl overflow-hidden border border-slate-200 pb-[env(safe-area-inset-bottom)]">
        <div className="bg-slate-900 text-white px-5 py-4 flex items-center justify-between">
          <div>
            <h2 className="text-base font-bold">ورود سریع و فعال‌سازی واترمارک</h2>
            <p className="text-xs text-slate-300 mt-0.5">
              شماره موبایل شما روی تصاویر گزارش بازشده ثبت می‌شود
            </p>
          </div>
          <button
            type="button"
            onClick={handleClose}
            className="p-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-slate-800 cursor-pointer"
            aria-label="بستن"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          {error && (
            <div className="bg-rose-50 border border-rose-200 text-rose-800 rounded-xl p-3 text-xs flex items-center gap-2">
              <ShieldAlert className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {step === 'phone' ? (
            <form onSubmit={handlePhoneNext} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  شماره موبایل (جهت ورود و درج روی واترمارک)
                </label>
                <div className="relative">
                  <Phone className="w-4 h-4 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="tel"
                    inputMode="numeric"
                    dir="ltr"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="09123456789"
                    className="w-full pr-10 pl-4 py-3 rounded-xl border border-slate-300 text-left font-semibold tracking-wide focus:outline-none focus:ring-2 focus:ring-amber-500"
                    required
                  />
                </div>
              </div>

              <div className="bg-amber-50 border border-amber-200 rounded-xl p-3 text-xs text-amber-900">
                برای تست سریع در جلسه ارائه، شماره پیش‌فرض قرار داده شده یا شماره واقعی خودتان را وارد کنید تا روی عکس‌ها حک شود.
              </div>

              <button
                type="submit"
                className="w-full py-3.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold text-sm transition-colors shadow-sm cursor-pointer"
              >
                دریافت کد تایید آزمایشی
              </button>
            </form>
          ) : (
            <form onSubmit={handleVerify} className="space-y-4">
              <div className="flex items-center justify-between bg-slate-100 rounded-xl px-3.5 py-2.5 text-xs">
                <span className="text-slate-600">شماره موبایل:</span>
                <div className="flex items-center gap-2">
                  <span className="font-bold text-slate-900 tabular-nums" dir="ltr">
                    {toPersianDigits(phone)}
                  </span>
                  <button
                    type="button"
                    onClick={() => setStep('phone')}
                    className="text-amber-700 font-semibold hover:underline cursor-pointer"
                  >
                    ویرایش
                  </button>
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs font-semibold text-slate-700">کد تایید ۴ رقمی</label>
                  <button
                    type="button"
                    onClick={() => setOtp('1234')}
                    className="text-[11px] bg-emerald-100 hover:bg-emerald-200 text-emerald-800 px-2 py-0.5 rounded-md font-bold cursor-pointer"
                  >
                    کد تستی: ۱۲۳۴ (درج سریع)
                  </button>
                </div>
                <div className="relative">
                  <KeyRound className="w-4 h-4 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    inputMode="numeric"
                    dir="ltr"
                    maxLength={4}
                    value={otp}
                    onChange={(e) => setOtp(e.target.value)}
                    placeholder="1234"
                    className="w-full pr-10 pl-4 py-3 rounded-xl border border-slate-300 text-center text-lg font-extrabold tracking-[0.4em] focus:outline-none focus:ring-2 focus:ring-amber-500"
                    required
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-3.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-sm transition-colors cursor-pointer"
              >
                تایید و ورود به دیدبان مزایده
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
