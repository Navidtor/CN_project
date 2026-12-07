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
      className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-200 shadow-[0_-4px_20px_rgba(15,23,42,0.08)] pb-[env(safe-area-inset-bottom)]"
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
              className={`flex flex-col items-center justify-center gap-1 text-[11px] transition-colors cursor-pointer ${
                isActive
                  ? 'text-amber-600 font-bold'
                  : 'text-slate-500 hover:text-slate-800 font-medium'
              }`}
            >
              <div
                className={`p-1 rounded-lg transition-colors ${
                  isActive ? 'bg-amber-50' : ''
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
