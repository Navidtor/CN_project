import React from 'react';
import {
  Car,
  Crown,
  Database,
  LogIn,
  Moon,
  ShieldCheck,
  Sun,
  Tag,
  TrendingUp,
  User,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import type { TabKey } from '../types/auction';
import { formatMobileForDisplay } from '../utils/format';
import { isVipSessionActive } from '../utils/stateStore';
import { useTheme } from '../utils/theme';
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
  const { isDark, toggleTheme } = useTheme();
  const isVip = isVipSessionActive(state.user);

  return (
    <header className="sticky top-0 z-40 bg-[var(--surface-chrome)] supports-[backdrop-filter]:md:bg-[var(--surface-chrome)]/92 supports-[backdrop-filter]:md:backdrop-blur-[8px] text-[var(--on-brand)] border-b border-white/10 shadow-[0_1px_0_rgba(255,255,255,0.06),0_6px_18px_-6px_rgba(5,11,13,0.42)]">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 h-16 flex items-center justify-between gap-2 sm:gap-3">
        <button
          type="button"
          onClick={() => setActiveTab('home')}
          className="text-right focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--cta-ochre)] rounded-xl cursor-pointer shrink-0"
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
                className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-sm transition-colors duration-[var(--duration-micro)] ease-[var(--ease-snappy)] active:scale-[0.97] cursor-pointer ${
                  isActive
                    ? 'bg-[var(--cta-ochre)] text-[var(--cta-ink)] font-bold shadow-sm'
                    : 'text-white/85 hover:bg-white/10 hover:text-[var(--on-brand)] font-medium'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Theme Toggle + User status / Quick Login */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label="تغییر تم روشن و تاریک"
            aria-pressed={isDark}
            title={isDark ? 'نمای روز (Daylight)' : 'نمای نمایشگاه شب (Dark Showroom)'}
            className="inline-flex items-center justify-center min-w-[40px] min-h-[40px] w-10 h-10 rounded-xl bg-white/8 hover:bg-white/15 border border-white/14 text-[var(--on-brand)] transition-[background-color,transform] duration-[var(--duration-micro)] ease-[var(--ease-snappy)] active:scale-[0.97] cursor-pointer"
          >
            {isDark ? (
              <Sun className="w-4 h-4 text-[var(--vip-gold)]" />
            ) : (
              <Moon className="w-4 h-4 text-white/90" />
            )}
          </button>

          {state.user ? (
            <button
              type="button"
              onClick={() => setActiveTab('profile')}
              className="inline-flex items-center gap-1.5 sm:gap-2 bg-white/8 hover:bg-white/14 border border-white/15 px-2.5 sm:px-3 min-h-[40px] py-1.5 rounded-xl text-xs sm:text-sm transition-colors cursor-pointer"
            >
              {isVip ? (
                <Crown className="w-4 h-4 text-[var(--vip-gold)] shrink-0" />
              ) : (
                <ShieldCheck className="w-4 h-4 text-[#5de0b0] shrink-0" />
              )}
              <bdi className="font-semibold num-stable" dir="ltr">
                {formatMobileForDisplay(state.user.phone)}
              </bdi>
              {isVip && (
                <span className="hidden sm:inline-block bg-[var(--vip-gold)]/18 text-[var(--vip-gold)] border border-[var(--vip-gold)]/40 text-[10px] font-bold px-1.5 py-0.5 rounded-md">
                  VIP
                </span>
              )}
            </button>
          ) : (
            <button
              type="button"
              onClick={() => openAuthModal()}
              className="inline-flex items-center gap-1.5 bg-[var(--cta-ochre)] hover:brightness-105 text-[var(--cta-ink)] font-bold px-3 min-h-[40px] py-2 rounded-xl text-xs sm:text-sm transition-transform duration-[var(--duration-press)] active:scale-[0.97] shadow-sm cursor-pointer"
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
