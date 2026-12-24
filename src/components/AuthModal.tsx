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
  const [sheetVisible, setSheetVisible] = useState(false);

  useModalBackNavigation('auth-modal', authModalOpen, closeAuthModal);

  useEffect(() => {
    if (!authModalOpen) {
      setStep('phone');
      setOtp('');
      setError(null);
      setSheetVisible(false);
      return;
    }
    const raf = window.requestAnimationFrame(() => setSheetVisible(true));
    return () => window.cancelAnimationFrame(raf);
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
      className="fixed inset-0 z-50 bg-black/70 flex items-end sm:items-center justify-center p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label="ورود سریع با شماره موبایل"
    >
      <div
        className={`surface-z3 w-full sm:max-w-md rounded-t-3xl sm:rounded-3xl overflow-hidden pb-[env(safe-area-inset-bottom)] transition-transform duration-[var(--duration-sheet)] ease-[var(--ease-sheet)] ${
          sheetVisible ? 'translate-y-0 sm:scale-100' : 'translate-y-6 sm:translate-y-0 sm:scale-[0.98]'
        }`}
      >
        <div className="bg-[var(--surface-chrome)] text-[var(--on-brand)] px-5 py-4 flex items-center justify-between border-b border-white/10">
          <div>
            <h2 className="text-base font-bold">ورود سریع و فعال‌سازی واترمارک</h2>
            <p className="text-xs text-white/75 mt-0.5">
              شماره موبایل شما روی تصاویر گزارش بازشده ثبت می‌شود
            </p>
          </div>
          <button
            type="button"
            onClick={handleClose}
            className="p-2 min-w-[40px] min-h-[40px] rounded-xl text-white/75 hover:text-white hover:bg-white/10 flex items-center justify-center cursor-pointer transition-colors"
            aria-label="بستن"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 space-y-4 overflow-hidden">
          {error && (
            <div className="bg-[var(--auc-ins-bg)] border border-[var(--auc-ins-dot)]/35 text-[var(--auc-ins-fg)] rounded-xl p-3 text-xs font-semibold flex items-center gap-2">
              <ShieldAlert className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {step === 'phone' ? (
            <form
              key="auth-step-phone"
              onSubmit={handlePhoneNext}
              className="space-y-4 transition-transform duration-[var(--duration-surface)] ease-[var(--ease-snappy)] translate-x-0"
            >
              <div>
                <label className="block text-xs font-semibold text-[var(--ink-secondary)] mb-1.5">
                  شماره موبایل (جهت ورود و درج روی واترمارک)
                </label>
                <div className="relative">
                  <Phone className="w-4 h-4 text-[var(--ink-muted)] absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="tel"
                    inputMode="numeric"
                    dir="ltr"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="09123456789"
                    className="w-full min-h-[46px] pr-10 pl-4 py-3 rounded-xl bg-[var(--surface-z0)] border border-[var(--border-z2)] text-base text-left font-semibold tracking-wide text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] num-stable focus:outline-none focus:ring-2 focus:ring-[var(--cta-ochre)]"
                    required
                  />
                </div>
              </div>

              <div className="bg-[var(--warn-bg)] border border-[var(--warn-ink)]/25 rounded-xl p-3 text-xs text-[var(--warn-ink)] leading-relaxed">
                برای تست سریع در جلسه ارائه، شماره پیش‌فرض قرار داده شده یا شماره واقعی خودتان را وارد کنید تا روی عکس‌ها حک شود.
              </div>

              <button
                type="submit"
                className="w-full min-h-[46px] py-3.5 rounded-xl bg-[var(--cta-ochre)] hover:brightness-105 text-[var(--cta-ink)] font-bold text-sm transition-transform duration-[var(--duration-press)] active:scale-[0.98] shadow-sm cursor-pointer"
              >
                دریافت کد تایید آزمایشی
              </button>
            </form>
          ) : (
            <form
              key="auth-step-otp"
              onSubmit={handleVerify}
              className="space-y-4 transition-transform duration-[var(--duration-surface)] ease-[var(--ease-snappy)] translate-x-0"
            >
              <div className="flex items-center justify-between bg-[var(--surface-z0)] border border-[var(--border-z0)] rounded-xl px-3.5 py-2.5 text-xs">
                <span className="text-[var(--ink-secondary)]">شماره موبایل:</span>
                <div className="flex items-center gap-2">
                  <span className="font-bold text-[var(--ink-primary)] num-stable" dir="ltr">
                    {toPersianDigits(phone)}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setError(null);
                      setStep('phone');
                    }}
                    className="text-[var(--cta-text-link)] font-bold hover:underline cursor-pointer"
                  >
                    ویرایش
                  </button>
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs font-semibold text-[var(--ink-secondary)]">
                    کد تایید ۴ رقمی
                  </label>
                  <button
                    type="button"
                    onClick={() => setOtp('1234')}
                    className="text-[11px] bg-[var(--ok-bg)] hover:brightness-95 text-[var(--ok-ink)] border border-[var(--ok-ink)]/25 px-2.5 py-1 rounded-md font-bold cursor-pointer"
                  >
                    کد تستی: ۱۲۳۴ (درج سریع)
                  </button>
                </div>
                <div className="relative">
                  <KeyRound className="w-4 h-4 text-[var(--ink-muted)] absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    inputMode="numeric"
                    dir="ltr"
                    maxLength={4}
                    value={otp}
                    onChange={(e) => setOtp(e.target.value)}
                    placeholder="1234"
                    className="w-full min-h-[48px] pr-10 pl-4 py-3 rounded-xl bg-[var(--surface-z0)] border border-[var(--border-z2)] text-center text-base sm:text-lg font-extrabold tracking-[0.4em] text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] num-stable focus:outline-none focus:ring-2 focus:ring-[var(--cta-ochre)]"
                    required
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full min-h-[46px] py-3.5 rounded-xl bg-[var(--surface-chrome)] hover:brightness-110 text-[var(--on-brand)] border border-white/15 font-bold text-sm transition-transform duration-[var(--duration-press)] active:scale-[0.98] cursor-pointer"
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
