import React from 'react';
import { Car, Database, Tag, TrendingUp, User } from 'lucide-react';
import { useApp } from '../context/AppContext';
import type { TabKey } from '../types/auction';

const MOBILE_TABS: Array<{ key: TabKey; label: string; icon: React.FC<{ className?: string }> }> = [
  { key: 'home', label: 'مزایده‌ها', icon: Car },
  { key: 'archive', label: 'بانک قیمت', icon: Database },
  { key: 'resale', label: 'فروش فوری', icon: Tag },
  { key: 'admin', label: 'میدانی/مالی', icon: TrendingUp },
  { key: 'profile', label: 'حساب من', icon: User },
];

export const BottomNav: React.FC = () => {
  const { activeTab, setActiveTab } = useApp();

  return (
    <nav
      className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-z2/98 border-t border-[var(--border-z2)] shadow-[0_-6px_20px_-6px_hsl(var(--shadow-tint)/0.14)] pb-[env(safe-area-inset-bottom)]"
      aria-label="ناوبری موبایل"
    >
      <div className="grid grid-cols-5 h-16 max-w-md mx-auto">
        {MOBILE_TABS.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => setActiveTab(tab.key)}
              aria-current={isActive ? 'page' : undefined}
              className={`min-h-[44px] flex flex-col items-center justify-center gap-0.5 text-[11px] transition-colors duration-[var(--duration-micro)] ease-[var(--ease-snappy)] active:scale-[0.97] cursor-pointer ${
                isActive
                  ? 'text-[var(--cta-text-link)] font-bold'
                  : 'text-[var(--ink-muted)] hover:text-[var(--ink-primary)] font-medium'
              }`}
            >
              <div
                className={`p-1.5 rounded-xl transition-transform duration-[var(--duration-micro)] ease-[var(--ease-snappy)] ${
                  isActive ? 'bg-[var(--cta-ochre)]/16 scale-[1.06]' : ''
                }`}
              >
                <Icon className="w-5 h-5" />
              </div>
              <span className="truncate max-w-full px-0.5">{tab.label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};
