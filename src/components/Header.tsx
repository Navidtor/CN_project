import React from 'react';
import {
  Car,
  Crown,
  Database,
  LogIn,
  ShieldCheck,
  Tag,
  TrendingUp,
  User,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import type { TabKey } from '../types/auction';
import { formatMobileForDisplay } from '../utils/format';
import { isVipSessionActive } from '../utils/stateStore';
import { BrandLogo } from './BrandLogo';

const NAV_ITEMS: Array<{ key: TabKey; label: string; icon: React.FC<{ className?: string }> }> = [
  { key: 'home', label: 'ویترین مزایده‌ها', icon: Car },
  { key: 'archive', label: 'بانک قیمت‌ها (VIP)', icon: Database },
  { key: 'resale', label: 'فروش فوری برندگان', icon: Tag },
  { key: 'admin', label: 'پنل میدانی و مالی', icon: TrendingUp },
  { key: 'profile', label: 'حساب من', icon: User },
];

export const Header: React.FC = () => {
  const { state, activeTab, setActiveTab, openAuthModal } = useApp();
  const isVip = isVipSessionActive(state.user);

  return (
    <header className="sticky top-0 z-40 bg-slate-900 text-white border-b border-slate-800 shadow-md">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 h-16 flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => setActiveTab('home')}
          className="text-right focus:outline-none cursor-pointer"
        >
          <BrandLogo size="md" showText lightText />
        </button>

        {/* Desktop navigation */}
        <nav className="hidden md:flex items-center gap-1" aria-label="ناوبری اصلی">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.key;
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => setActiveTab(item.key)}
                className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-sm font-medium transition-colors cursor-pointer ${
                  isActive
                    ? 'bg-amber-500 text-slate-950 font-bold shadow-sm'
                    : 'text-slate-200 hover:bg-slate-800 hover:text-white'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* User status / Quick Login */}
        <div className="flex items-center gap-2">
          {state.user ? (
            <button
              type="button"
              onClick={() => setActiveTab('profile')}
              className="inline-flex items-center gap-2 bg-slate-800 hover:bg-slate-700 border border-slate-700 px-3 py-1.5 rounded-xl text-xs sm:text-sm transition-colors cursor-pointer"
            >
              {isVip ? (
                <Crown className="w-4 h-4 text-amber-400 shrink-0" />
              ) : (
                <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
              )}
              <span className="font-semibold tabular-nums" dir="ltr">
                {formatMobileForDisplay(state.user.phone)}
              </span>
              {isVip && (
                <span className="hidden sm:inline-block bg-amber-500/20 text-amber-300 border border-amber-500/40 text-[10px] font-bold px-1.5 py-0.5 rounded-md">
                  VIP
                </span>
              )}
            </button>
          ) : (
            <button
              type="button"
              onClick={() => openAuthModal()}
              className="inline-flex items-center gap-1.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold px-3 py-2 rounded-xl text-xs sm:text-sm transition-colors shadow-sm cursor-pointer"
            >
              <LogIn className="w-4 h-4" />
              <span>ورود سریع</span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
};
