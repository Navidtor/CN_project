import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import type {
  PendingCheckout,
  PersistedAppState,
  ResaleListing,
  ServiceRequest,
  TabKey,
  VehicleReport,
} from '../types/auction';
import { isValidIranianMobile, normalizeDigitsToEnglish } from '../utils/format';
import {
  type AppHistoryState,
  buildRouteUrl,
  isValidTabKey,
  parseHashLocation,
} from '../utils/navigation';
import {
  addResaleListingToState,
  addServiceRequestToState,
  addVehicleToState,
  applyLoginToState,
  applyLogoutToState,
  applyUnlockPurchaseToState,
  createInitialAppState,
  isAuctionUnlockedForUser,
  isCheckoutAlreadyUnlocked,
  isVehicleUnlockedForUser,
  loadPersistedState,
  savePersistedState,
  verifyLoginOtp,
} from '../utils/stateStore';

interface ToastState {
  id: number;
  text: string;
  tone: 'success' | 'info' | 'warning';
}

type AfterLoginCallback = (phone: string, nextState: PersistedAppState) => void;

interface ModalBackEntry {
  id: string;
  onClose: () => void;
}

interface AppContextValue {
  state: PersistedAppState;
  activeTab: TabKey;
  setActiveTab: (tab: TabKey) => void;
  selectedVehicleId: string | null;
  openVehicleDetail: (vehicleId: string) => void;
  closeVehicleDetail: () => void;
  authModalOpen: boolean;
  openAuthModal: (afterLogin?: AfterLoginCallback) => void;
  closeAuthModal: () => void;
  loginWithPhone: (phone: string, otp: string) => { ok: boolean; error?: string };
  logout: () => void;
  pendingCheckout: PendingCheckout | null;
  startCheckout: (checkout: PendingCheckout) => void;
  completeCheckoutSuccess: () => void;
  cancelCheckout: () => void;
  registerModalBack: (id: string, onClose: () => void) => void;
  unregisterModalBack: (id: string) => void;
  isVehicleUnlocked: (vehicle: VehicleReport) => boolean;
  isAuctionUnlocked: (auctionId: string) => boolean;
  addFieldVehicle: (vehicle: VehicleReport) => void;
  deleteVehicle: (vehicleId: string) => void;
  submitServiceRequest: (
    req: Omit<ServiceRequest, 'id' | 'createdAtIso' | 'trackingCode' | 'status'>
  ) => ServiceRequest;
  addResaleListing: (listing: Omit<ResaleListing, 'id' | 'createdAtIso'>) => ResaleListing;
  updateTravelCostC: (newCost: number) => void;
  resetDemoData: () => void;
  toast: ToastState | null;
  showToast: (text: string, tone?: 'success' | 'info' | 'warning') => void;
}

const AppContext = createContext<AppContextValue | null>(null);

function getBasePathAndSearch(): string {
  if (typeof window === 'undefined') return '/';
  return `${window.location.pathname}${window.location.search}` || '/';
}

function getAlreadyUnlockedMessage(kind: PendingCheckout['kind']): string {
  switch (kind) {
    case 'vip':
      return 'اشتراک VIP حساب شما از قبل فعال است؛ نیازی به پرداخت مجدد نیست.';
    case 'pack':
      return 'گزارش‌های این پکیج با حساب شما از قبل باز هستند؛ نیازی به پرداخت مجدد نیست.';
    case 'single':
      return 'گزارش این خودرو با حساب شما از قبل باز است؛ نیازی به پرداخت مجدد نیست.';
  }
}

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<PersistedAppState>(() => loadPersistedState());
  const stateRef = useRef<PersistedAppState>(state);
  stateRef.current = state;

  const [initialRoute] = useState(() => {
    if (typeof window === 'undefined') {
      return { tab: 'home' as TabKey, vehicleId: null as string | null };
    }
    const parsed = parseHashLocation(window.location.hash);
    if (parsed.vehicleId && !state.vehicles.some((v) => v.id === parsed.vehicleId)) {
      return { tab: 'home' as TabKey, vehicleId: null as string | null };
    }
    return parsed;
  });

  const [activeTab, setActiveTabRaw] = useState<TabKey>(initialRoute.tab);
  const [selectedVehicleId, setSelectedVehicleId] = useState<string | null>(initialRoute.vehicleId);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [pendingCheckout, setPendingCheckout] = useState<PendingCheckout | null>(null);
  const [toast, setToast] = useState<ToastState | null>(null);

  const navRef = useRef<{ tab: TabKey; vehicleId: string | null }>({
    tab: initialRoute.tab,
    vehicleId: initialRoute.vehicleId,
  });
  navRef.current = { tab: activeTab, vehicleId: selectedVehicleId };

  const historyDepthRef = useRef(0);
  const previousTabBeforeDetailRef = useRef<TabKey>(initialRoute.tab);
  const ignoreNextNavPopRef = useRef(false);
  const modalStackRef = useRef<ModalBackEntry[]>([]);
  const modalCleanupTimerRef = useRef<number | null>(null);

  const afterLoginCallbackRef = useRef<AfterLoginCallback | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const quotaWarnedRef = useRef(false);

  const showToast = useCallback(
    (text: string, tone: 'success' | 'info' | 'warning' = 'success') => {
      if (toastTimerRef.current) {
        window.clearTimeout(toastTimerRef.current);
      }
      setToast({ id: Date.now(), text, tone });
      toastTimerRef.current = window.setTimeout(() => {
        setToast(null);
      }, 3800);
    },
    []
  );

  useEffect(() => {
    const saved = savePersistedState(state);
    if (!saved && !quotaWarnedRef.current) {
      quotaWarnedRef.current = true;
      showToast(
        'حافظه مرورگر (localStorage) پر شده است؛ لطفاً چند خودروی آزمایشی را حذف یا بازنشانی کنید.',
        'warning'
      );
    } else if (saved) {
      quotaWarnedRef.current = false;
    }
  }, [state, showToast]);

  // Initialize normalized history entry & listen for browser/mobile Back (popstate + hashchange)
  useEffect(() => {
    if (typeof window === 'undefined') return;

    const initialState: AppHistoryState = {
      tab: initialRoute.tab,
      vehicleId: initialRoute.vehicleId,
      modalOpen: false,
      appManaged: true,
    };
    window.history.replaceState(
      initialState,
      '',
      buildRouteUrl(initialRoute.tab, initialRoute.vehicleId, getBasePathAndSearch())
    );

    const handlePopState = (event: PopStateEvent) => {
      if (modalStackRef.current.length > 0) {
        const top = modalStackRef.current.pop()!;
        if (modalStackRef.current.length > 0) {
          const keepModalState: AppHistoryState = {
            tab: navRef.current.tab,
            vehicleId: navRef.current.vehicleId,
            modalOpen: true,
            appManaged: true,
          };
          window.history.pushState(
            keepModalState,
            '',
            buildRouteUrl(navRef.current.tab, navRef.current.vehicleId, getBasePathAndSearch())
          );
        }
        top.onClose();
        return;
      }

      if (ignoreNextNavPopRef.current) {
        ignoreNextNavPopRef.current = false;
        return;
      }

      const rawState = event.state as Partial<AppHistoryState> | null;
      const parsedHash = parseHashLocation(window.location.hash);

      let nextTab: TabKey = 'home';
      let nextVehicleId: string | null = null;

      if (rawState && rawState.appManaged) {
        nextTab = rawState.tab && isValidTabKey(rawState.tab) ? rawState.tab : 'home';
        nextVehicleId = rawState.vehicleId ?? null;
      } else {
        nextTab = parsedHash.tab;
        nextVehicleId = parsedHash.vehicleId;
      }

      if (
        nextVehicleId &&
        !stateRef.current.vehicles.some((v) => v.id === nextVehicleId)
      ) {
        nextVehicleId = null;
      }

      if (nextTab === navRef.current.tab && nextVehicleId === navRef.current.vehicleId) {
        return;
      }

      historyDepthRef.current = Math.max(0, historyDepthRef.current - 1);
      navRef.current = { tab: nextTab, vehicleId: nextVehicleId };
      setSelectedVehicleId(nextVehicleId);
      setActiveTabRaw(nextTab);
    };

    const handleHashChange = () => {
      if (modalStackRef.current.length > 0) return;
      const parsed = parseHashLocation(window.location.hash);
      const validVehId =
        parsed.vehicleId && stateRef.current.vehicles.some((v) => v.id === parsed.vehicleId)
          ? parsed.vehicleId
          : null;
      if (parsed.tab !== navRef.current.tab || validVehId !== navRef.current.vehicleId) {
        navRef.current = { tab: parsed.tab, vehicleId: validVehId };
        setSelectedVehicleId(validVehId);
        setActiveTabRaw(parsed.tab);
      }
    };

    window.addEventListener('popstate', handlePopState);
    window.addEventListener('hashchange', handleHashChange);
    return () => {
      window.removeEventListener('popstate', handlePopState);
      window.removeEventListener('hashchange', handleHashChange);
      if (modalCleanupTimerRef.current) {
        window.clearTimeout(modalCleanupTimerRef.current);
      }
    };
  }, [initialRoute]);

  const registerModalBack = useCallback((id: string, onClose: () => void) => {
    if (modalCleanupTimerRef.current) {
      window.clearTimeout(modalCleanupTimerRef.current);
      modalCleanupTimerRef.current = null;
    }

    const wasEmpty = modalStackRef.current.length === 0;
    const filtered = modalStackRef.current.filter((item) => item.id !== id);
    filtered.push({ id, onClose });
    modalStackRef.current = filtered;

    if (wasEmpty && typeof window !== 'undefined' && !window.history.state?.modalOpen) {
      const modalState: AppHistoryState = {
        tab: navRef.current.tab,
        vehicleId: navRef.current.vehicleId,
        modalOpen: true,
        appManaged: true,
      };
      window.history.pushState(
        modalState,
        '',
        buildRouteUrl(navRef.current.tab, navRef.current.vehicleId, getBasePathAndSearch())
      );
    }
  }, []);

  const unregisterModalBack = useCallback((id: string) => {
    const hadEntry = modalStackRef.current.some((item) => item.id === id);
    if (!hadEntry) return;

    modalStackRef.current = modalStackRef.current.filter((item) => item.id !== id);
    if (modalStackRef.current.length === 0 && typeof window !== 'undefined') {
      modalCleanupTimerRef.current = window.setTimeout(() => {
        modalCleanupTimerRef.current = null;
        if (modalStackRef.current.length === 0 && window.history.state?.modalOpen === true) {
          window.history.back();
        }
      }, 0);
    }
  }, []);

  const safeScrollTop = () => {
    try {
      if (typeof window !== 'undefined' && typeof window.scrollTo === 'function') {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    } catch {
      // Ignore in non-browser/jsdom test environments
    }
  };

  const pushAppHistory = (tab: TabKey, vehicleId: string | null) => {
    if (typeof window === 'undefined') return;
    const nextHistoryState: AppHistoryState = {
      tab,
      vehicleId,
      modalOpen: false,
      appManaged: true,
    };
    window.history.pushState(
      nextHistoryState,
      '',
      buildRouteUrl(tab, vehicleId, getBasePathAndSearch())
    );
    historyDepthRef.current += 1;
  };

  const setActiveTab = useCallback((tab: TabKey) => {
    if (navRef.current.tab === tab && navRef.current.vehicleId === null) {
      safeScrollTop();
      return;
    }
    navRef.current = { tab, vehicleId: null };
    setSelectedVehicleId(null);
    setActiveTabRaw(tab);
    pushAppHistory(tab, null);
    safeScrollTop();
  }, []);

  const openVehicleDetail = useCallback((vehicleId: string) => {
    if (navRef.current.vehicleId === vehicleId) {
      safeScrollTop();
      return;
    }
    previousTabBeforeDetailRef.current = navRef.current.tab;
    navRef.current = { tab: 'home', vehicleId };
    setSelectedVehicleId(vehicleId);
    setActiveTabRaw('home');
    pushAppHistory('home', vehicleId);
    safeScrollTop();
  }, []);

  const closeVehicleDetail = useCallback(() => {
    if (navRef.current.vehicleId === null) return;

    const canPopHome =
      typeof window !== 'undefined' &&
      historyDepthRef.current > 0 &&
      previousTabBeforeDetailRef.current === 'home' &&
      Boolean(window.history.state?.vehicleId);

    navRef.current = { tab: 'home', vehicleId: null };
    setSelectedVehicleId(null);
    setActiveTabRaw('home');

    if (canPopHome) {
      historyDepthRef.current = Math.max(0, historyDepthRef.current - 1);
      ignoreNextNavPopRef.current = true;
      window.history.back();
    } else if (typeof window !== 'undefined') {
      const nextHistoryState: AppHistoryState = {
        tab: 'home',
        vehicleId: null,
        modalOpen: false,
        appManaged: true,
      };
      window.history.replaceState(
        nextHistoryState,
        '',
        buildRouteUrl('home', null, getBasePathAndSearch())
      );
    }
  }, []);

  const openAuthModal = useCallback((afterLogin?: AfterLoginCallback) => {
    afterLoginCallbackRef.current = afterLogin ?? null;
    setAuthModalOpen(true);
  }, []);

  const closeAuthModal = useCallback(() => {
    afterLoginCallbackRef.current = null;
    setAuthModalOpen(false);
  }, []);

  const loginWithPhone = useCallback(
    (phoneInput: string, otpInput: string) => {
      const normalizedPhone = normalizeDigitsToEnglish(phoneInput).trim();
      const normalizedOtp = normalizeDigitsToEnglish(otpInput).trim();

      if (!isValidIranianMobile(normalizedPhone)) {
        return {
          ok: false,
          error: 'لطفاً شماره موبایل معتبر ۱۱ رقمی با شروع ۰۹ وارد کنید.',
        };
      }
      if (!verifyLoginOtp(normalizedOtp)) {
        return {
          ok: false,
          error: 'کد تایید نادرست است. برای نسخه آزمایشی کد ۱۲۳۴ را وارد کنید.',
        };
      }

      const nextState = applyLoginToState(stateRef.current, normalizedPhone);
      stateRef.current = nextState;
      setState(nextState);
      setAuthModalOpen(false);
      showToast('ورود با موفقیت انجام شد. شماره شما روی واترمارک گزارش‌ها فعال است.', 'success');

      const pendingAction = afterLoginCallbackRef.current;
      afterLoginCallbackRef.current = null;
      if (pendingAction) {
        pendingAction(normalizedPhone, nextState);
      }
      return { ok: true };
    },
    [showToast]
  );

  const logout = useCallback(() => {
    setState((prev) => {
      const next = applyLogoutToState(prev);
      stateRef.current = next;
      return next;
    });
    showToast('از حساب کاربری خارج شدید.', 'info');
  }, [showToast]);

  const startCheckout = useCallback(
    (checkout: PendingCheckout) => {
      if (!stateRef.current.user) {
        openAuthModal((_phone, restoredState) => {
          if (isCheckoutAlreadyUnlocked(restoredState, checkout)) {
            showToast(getAlreadyUnlockedMessage(checkout.kind), 'success');
            return;
          }
          setPendingCheckout(checkout);
        });
        return;
      }

      if (isCheckoutAlreadyUnlocked(stateRef.current, checkout)) {
        showToast(getAlreadyUnlockedMessage(checkout.kind), 'success');
        return;
      }
      setPendingCheckout(checkout);
    },
    [openAuthModal, showToast]
  );

  const completeCheckoutSuccess = useCallback(() => {
    if (!pendingCheckout) return;
    const current = pendingCheckout;
    setState((prev) => {
      const next = applyUnlockPurchaseToState(prev, {
        kind: current.kind,
        vehicleId: current.vehicleId,
        auctionId: current.auctionId,
      });
      stateRef.current = next;
      return next;
    });
    setPendingCheckout(null);

    if (current.kind === 'vip') {
      showToast('اشتراک ماهانه VIP فعال شد! تمام گزارش‌ها و بانک قیمت‌ها باز شدند.', 'success');
    } else if (current.kind === 'pack') {
      showToast('پکیج کامل مزایده با ۶۰٪ تخفیف با موفقیت باز شد.', 'success');
    } else {
      showToast('پرداخت موفق! گزارش کامل خودرو باز شد.', 'success');
    }
  }, [pendingCheckout, showToast]);

  const cancelCheckout = useCallback(() => {
    setPendingCheckout(null);
    showToast('تراکنش در شبیه‌ساز درگاه لغو شد.', 'warning');
  }, [showToast]);

  const isVehicleUnlocked = useCallback(
    (vehicle: VehicleReport) => isVehicleUnlockedForUser(state, vehicle),
    [state]
  );

  const isAuctionUnlocked = useCallback(
    (auctionId: string) => isAuctionUnlockedForUser(state, auctionId),
    [state]
  );

  const addFieldVehicle = useCallback(
    (vehicle: VehicleReport) => {
      setState((prev) => {
        const next = addVehicleToState(prev, vehicle);
        stateRef.current = next;
        return next;
      });
      showToast(`خودرو «${vehicle.model}» در ویترین اصلی منتشر شد.`, 'success');
    },
    [showToast]
  );

  const deleteVehicle = useCallback(
    (vehicleId: string) => {
      setState((prev) => {
        const next: PersistedAppState = {
          ...prev,
          vehicles: prev.vehicles.filter((v) => v.id !== vehicleId),
          unlockedVehicleIds: prev.unlockedVehicleIds.filter((id) => id !== vehicleId),
        };
        stateRef.current = next;
        return next;
      });
      setSelectedVehicleId((prevId) => {
        const nextId = prevId === vehicleId ? null : prevId;
        if (prevId === vehicleId) {
          navRef.current = { tab: navRef.current.tab, vehicleId: null };
        }
        return nextId;
      });
      showToast('گزارش خودرو از لیست حذف شد.', 'info');
    },
    [showToast]
  );

  const submitServiceRequest = useCallback(
    (req: Omit<ServiceRequest, 'id' | 'createdAtIso' | 'trackingCode' | 'status'>) => {
      const created: ServiceRequest = {
        ...req,
        id: `srv-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
        createdAtIso: new Date().toISOString(),
        trackingCode: `DB-${Math.floor(100000 + Math.random() * 900000)}`,
        status: 'ثبت‌شده',
      };
      setState((prev) => {
        const next = addServiceRequestToState(prev, created);
        stateRef.current = next;
        return next;
      });
      showToast(`درخواست شما با کد رهگیری ${created.trackingCode} ثبت شد.`, 'success');
      return created;
    },
    [showToast]
  );

  const addResaleListing = useCallback(
    (listing: Omit<ResaleListing, 'id' | 'createdAtIso'>) => {
      const created: ResaleListing = {
        ...listing,
        id: `res-${Date.now()}`,
        createdAtIso: new Date().toISOString(),
      };
      setState((prev) => {
        const next = addResaleListingToState(prev, created);
        stateRef.current = next;
        return next;
      });
      showToast('آگهی در ویترین فروش فوری برندگان مزایده منتشر شد.', 'success');
      return created;
    },
    [showToast]
  );

  const updateTravelCostC = useCallback(
    (newCost: number) => {
      const clamped = Math.max(100_000, Math.round(newCost));
      setState((prev) => {
        const next = {
          ...prev,
          travelCostC: clamped,
        };
        stateRef.current = next;
        return next;
      });
      showToast('هزینه مرجع رفت‌وآمد در قیمت‌گذاری زنده پلتفرم به‌روزرسانی شد.', 'info');
    },
    [showToast]
  );

  const resetDemoData = useCallback(() => {
    const fresh = createInitialAppState();
    stateRef.current = fresh;
    setState(fresh);
    navRef.current = { tab: 'home', vehicleId: null };
    setSelectedVehicleId(null);
    setActiveTabRaw('home');
    historyDepthRef.current = 0;
    if (typeof window !== 'undefined') {
      const cleanState: AppHistoryState = {
        tab: 'home',
        vehicleId: null,
        modalOpen: false,
        appManaged: true,
      };
      window.history.replaceState(cleanState, '', buildRouteUrl('home', null, getBasePathAndSearch()));
    }
    showToast('داده‌ها و وضعیت پروتوتایپ به حالت اولیه بازنشانی شد.', 'info');
  }, [showToast]);

  return (
    <AppContext.Provider
      value={{
        state,
        activeTab,
        setActiveTab,
        selectedVehicleId,
        openVehicleDetail,
        closeVehicleDetail,
        authModalOpen,
        openAuthModal,
        closeAuthModal,
        loginWithPhone,
        logout,
        pendingCheckout,
        startCheckout,
        completeCheckoutSuccess,
        cancelCheckout,
        registerModalBack,
        unregisterModalBack,
        isVehicleUnlocked,
        isAuctionUnlocked,
        addFieldVehicle,
        deleteVehicle,
        submitServiceRequest,
        addResaleListing,
        updateTravelCostC,
        resetDemoData,
        toast,
        showToast,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error('useApp must be used inside AppProvider');
  }
  return ctx;
}

export function useModalBackNavigation(
  modalId: string,
  isOpen: boolean,
  onClose: () => void
): void {
  const { registerModalBack, unregisterModalBack } = useApp();
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    if (!isOpen) return;
    registerModalBack(modalId, () => onCloseRef.current());
    return () => {
      unregisterModalBack(modalId);
    };
  }, [isOpen, modalId, registerModalBack, unregisterModalBack]);
}
