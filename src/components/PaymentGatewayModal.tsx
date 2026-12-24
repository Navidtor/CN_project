import React, { useCallback, useEffect, useRef, useState } from 'react';
import { CheckCircle2, CreditCard, Lock, ShieldCheck, XCircle } from 'lucide-react';
import { useApp, useModalBackNavigation } from '../context/AppContext';
import { formatMobileForDisplay, formatToman, toPersianDigits } from '../utils/format';

export const PaymentGatewayModal: React.FC = () => {
  const { pendingCheckout, completeCheckoutSuccess, cancelCheckout, state } = useApp();
  const [processing, setProcessing] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const timerRef = useRef<number | null>(null);

  const handleCancel = useCallback(() => {
    if (timerRef.current) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    setProcessing(false);
    cancelCheckout();
  }, [cancelCheckout]);

  useModalBackNavigation('payment-gateway-modal', Boolean(pendingCheckout), handleCancel);

  useEffect(() => {
    if (!pendingCheckout) {
      if (timerRef.current) {
        window.clearTimeout(timerRef.current);
        timerRef.current = null;
      }
      setProcessing(false);
      setModalVisible(false);
      return;
    }
    const raf = window.requestAnimationFrame(() => setModalVisible(true));
    return () => window.cancelAnimationFrame(raf);
  }, [pendingCheckout]);

  useEffect(() => {
    return () => {
      if (timerRef.current) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  if (!pendingCheckout) return null;

  const amountRial = pendingCheckout.amount * 10;

  const handleSuccess = () => {
    if (processing) return;
    setProcessing(true);
    timerRef.current = window.setTimeout(() => {
      timerRef.current = null;
      setProcessing(false);
      completeCheckoutSuccess();
    }, 350);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/72 flex items-center justify-center p-3 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label="شبیه‌ساز درگاه پرداخت"
    >
      <div
        className={`surface-z3 w-full max-w-md rounded-3xl overflow-hidden transition-transform duration-[220ms] ease-[var(--ease-snappy)] ${
          modalVisible ? 'scale-100 translate-y-0' : 'scale-[0.97] translate-y-2'
        }`}
      >
        {/* Burnished Ochre Gateway Header */}
        <div className="bg-[var(--cta-ochre)] text-[var(--cta-ink)] px-5 py-4 flex items-center justify-between border-b border-black/10">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-[var(--surface-chrome)] text-[var(--vip-gold)] flex items-center justify-center shadow-sm border border-white/15 shrink-0">
              <CreditCard className="w-5 h-5" />
            </div>
            <div>
              <div className="font-extrabold text-sm">
                شبیه‌ساز درگاه پرداخت امن (سبک زرین‌پال)
              </div>
              <div className="text-[11px] font-semibold opacity-80 flex items-center gap-1 mt-0.5">
                <Lock className="w-3 h-3" />
                <span>اتصال آزمایشی شاپرک • پذیرنده: دیدبان مزایده</span>
              </div>
            </div>
          </div>
        </div>

        <div className="p-5 space-y-4">
          {/* Order summary */}
          <div className="surface-z0 rounded-2xl p-4 space-y-2.5">
            <div className="flex items-center justify-between gap-2 text-xs text-[var(--ink-secondary)]">
              <span>عنوان سفارش</span>
              <span className="font-bold text-[var(--ink-primary)] text-left">
                {pendingCheckout.title}
              </span>
            </div>
            <div className="text-xs text-[var(--ink-secondary)] leading-relaxed">
              {pendingCheckout.subtitle}
            </div>
            {state.user && (
              <div className="flex items-center justify-between text-xs text-[var(--ink-secondary)] pt-2 border-t border-[var(--border-z2)]">
                <span>شماره ثبت‌شده در واترمارک</span>
                <span className="font-bold text-[var(--ink-primary)] num-stable" dir="ltr">
                  {formatMobileForDisplay(state.user.phone)}
                </span>
              </div>
            )}
            <div className="pt-2.5 border-t border-[var(--border-z2)] flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-[var(--ink-secondary)]">
                مبلغ قابل پرداخت
              </span>
              <div className="text-left">
                <div className="text-base font-extrabold text-[var(--ink-primary)] num-stable">
                  {formatToman(pendingCheckout.amount)}
                </div>
                <div className="text-[11px] text-[var(--ink-muted)] num-stable">
                  معادل {toPersianDigits(new Intl.NumberFormat('fa-IR').format(amountRial))} ریال
                </div>
              </div>
            </div>
          </div>

          {/* Overhead-lit Shaparak Demo Bank Card */}
          <div className="surface-dark hero-specular rounded-2xl border border-[var(--border-z2)] p-4 bg-[var(--surface-z2)] text-[var(--ink-primary)] shadow-[var(--shadow-z2)] space-y-2.5">
            <div className="flex items-center justify-between text-xs text-[var(--ink-secondary)]">
              <span>کارت بانکی پیش‌فرض تست</span>
              <span className="text-[var(--vip-gold)] font-bold">بانک آزمایشی شتاب</span>
            </div>
            <div
              className="font-mono text-sm sm:text-base font-bold tracking-widest text-left text-[var(--ink-primary)] num-stable"
              dir="ltr"
            >
              6037 - 9975 - **** - 4812
            </div>
          </div>

          <div className="flex items-start gap-2 text-[11px] bg-[var(--ok-bg)] border border-[var(--ok-ink)]/25 text-[var(--ok-ink)] p-3 rounded-xl font-medium leading-relaxed">
            <ShieldCheck className="w-4 h-4 shrink-0 mt-0.5" />
            <span>
              با کلیک روی «پرداخت موفق»، قفل گزارش/پکیج/اشتراک VIP بلافاصله باز شده و در مرورگر شما ذخیره می‌شود.
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
            <button
              type="button"
              disabled={processing}
              onClick={handleSuccess}
              className="w-full min-h-[46px] py-3.5 px-4 rounded-xl bg-[var(--ok-ink)] hover:brightness-110 disabled:opacity-60 text-[var(--on-brand)] font-bold text-sm flex items-center justify-center gap-2 transition-all shadow-sm cursor-pointer active:scale-[0.98]"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>{processing ? 'در حال تایید...' : 'پرداخت موفق'}</span>
            </button>

            <button
              type="button"
              disabled={processing}
              onClick={handleCancel}
              className="w-full min-h-[46px] py-3.5 px-4 rounded-xl bg-[var(--surface-z0)] hover:brightness-95 border border-[var(--border-z2)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] font-semibold text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <XCircle className="w-4 h-4" />
              <span>انصراف از پرداخت</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
