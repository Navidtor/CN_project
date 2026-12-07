import React, { useCallback, useEffect, useRef, useState } from 'react';
import { CheckCircle2, CreditCard, Lock, ShieldCheck, XCircle } from 'lucide-react';
import { useApp, useModalBackNavigation } from '../context/AppContext';
import { formatMobileForDisplay, formatToman, toPersianDigits } from '../utils/format';

export const PaymentGatewayModal: React.FC = () => {
  const { pendingCheckout, completeCheckoutSuccess, cancelCheckout, state } = useApp();
  const [processing, setProcessing] = useState(false);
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
    }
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
      className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label="شبیه‌ساز درگاه پرداخت"
    >
      <div className="bg-white w-full max-w-md rounded-3xl shadow-2xl overflow-hidden border border-slate-200">
        {/* Zarinpal-inspired Header */}
        <div className="bg-gradient-to-l from-amber-500 to-amber-400 text-slate-950 px-5 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-slate-950 text-amber-400 flex items-center justify-center shadow">
              <CreditCard className="w-5 h-5" />
            </div>
            <div>
              <div className="font-extrabold text-sm">شبیه‌ساز درگاه پرداخت امن (سبک زرین‌پال)</div>
              <div className="text-[11px] font-medium text-slate-900/80 flex items-center gap-1">
                <Lock className="w-3 h-3" />
                <span>اتصال آزمایشی شاپرک • پذیرنده: دیدبان مزایده</span>
              </div>
            </div>
          </div>
        </div>

        <div className="p-5 space-y-4">
          {/* Order summary */}
          <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 space-y-2.5">
            <div className="flex items-center justify-between text-xs text-slate-500">
              <span>عنوان سفارش</span>
              <span className="font-bold text-slate-900">{pendingCheckout.title}</span>
            </div>
            <div className="text-xs text-slate-600 leading-relaxed">
              {pendingCheckout.subtitle}
            </div>
            {state.user && (
              <div className="flex items-center justify-between text-xs text-slate-500 pt-1 border-t border-slate-200">
                <span>شماره ثبت‌شده در واترمارک</span>
                <span className="font-bold text-slate-800 tabular-nums" dir="ltr">
                  {formatMobileForDisplay(state.user.phone)}
                </span>
              </div>
            )}
            <div className="pt-2 border-t border-slate-200 flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-600">مبلغ قابل پرداخت</span>
              <div className="text-left">
                <div className="text-base font-extrabold text-slate-900">
                  {formatToman(pendingCheckout.amount)}
                </div>
                <div className="text-[11px] text-slate-500">
                  معادل {toPersianDigits(new Intl.NumberFormat('fa-IR').format(amountRial))} ریال
                </div>
              </div>
            </div>
          </div>

          {/* Demo bank card */}
          <div className="rounded-2xl border border-slate-200 p-3.5 bg-slate-900 text-white space-y-2">
            <div className="flex items-center justify-between text-xs text-slate-300">
              <span>کارت بانکی پیش‌فرض تست</span>
              <span className="text-amber-400 font-semibold">بانک آزمایشی شتاب</span>
            </div>
            <div className="font-mono text-sm tracking-widest text-left" dir="ltr">
              6037 - 9975 - **** - 4812
            </div>
          </div>

          <div className="flex items-start gap-2 text-[11px] bg-emerald-50 border border-emerald-200 text-emerald-900 p-3 rounded-xl">
            <ShieldCheck className="w-4 h-4 shrink-0 mt-0.5 text-emerald-700" />
            <span>
              با کلیک روی «پرداخت موفق»، قفل گزارش/پکیج/اشتراک VIP بلافاصله باز شده و در مرورگر شما ذخیره می‌شود.
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
            <button
              type="button"
              disabled={processing}
              onClick={handleSuccess}
              className="w-full py-3.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white font-bold text-sm flex items-center justify-center gap-2 transition-colors shadow-sm cursor-pointer"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>{processing ? 'در حال تایید...' : 'پرداخت موفق'}</span>
            </button>

            <button
              type="button"
              disabled={processing}
              onClick={handleCancel}
              className="w-full py-3.5 px-4 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer"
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
