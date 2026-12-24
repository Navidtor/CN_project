import React from 'react';
import { CheckCircle2, Info, ShieldAlert } from 'lucide-react';
import { AdminView } from './components/AdminView';
import { AuthModal } from './components/AuthModal';
import { BottomNav } from './components/BottomNav';
import { Header } from './components/Header';
import { HomeView } from './components/HomeView';
import { PaymentGatewayModal } from './components/PaymentGatewayModal';
import { ProfileView } from './components/ProfileView';
import { ResaleShowcaseView } from './components/ResaleShowcaseView';
import { VehicleDetailView } from './components/VehicleDetailView';
import { WinningBidsView } from './components/WinningBidsView';
import { AppProvider, useApp } from './context/AppContext';

const MainShell: React.FC = () => {
  const { state, activeTab, selectedVehicleId, toast } = useApp();

  const selectedVehicle = selectedVehicleId
    ? state.vehicles.find((v) => v.id === selectedVehicleId) ?? null
    : null;

  const renderMainContent = () => {
    if (selectedVehicle) {
      return <VehicleDetailView vehicle={selectedVehicle} />;
    }

    switch (activeTab) {
      case 'home':
        return <HomeView />;
      case 'archive':
        return <WinningBidsView />;
      case 'resale':
        return <ResaleShowcaseView />;
      case 'admin':
        return <AdminView />;
      case 'profile':
        return <ProfileView />;
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[var(--surface-z1)] text-[var(--ink-primary)]">
      <Header />

      <main className="flex-1 max-w-7xl w-full mx-auto px-3 sm:px-6 pt-4 sm:pt-6 pb-[calc(6rem+env(safe-area-inset-bottom))] md:pb-12">
        {renderMainContent()}
      </main>

      <footer className="hidden md:block border-t border-[var(--border-z2)] bg-[var(--surface-z2)] py-5 text-center text-xs text-[var(--ink-muted)]">
        <div className="max-w-7xl mx-auto px-6 flex items-center justify-between">
          <span>
            <strong className="text-[var(--ink-primary)]">دیدبان مزایده</strong> — پلتفرم مستندسازی بصری و
            اطلاعاتی خودروهای مزایده‌ای
          </span>
          <span>
            بدون کارشناسی فنی/رنگ • بدون دخالت در معامله خریدوفروش • ویژه ارائه سرمایه‌گذار
          </span>
        </div>
      </footer>

      <BottomNav />
      <AuthModal />
      <PaymentGatewayModal />

      {/* Toast Notification */}
      {toast && (
        <div
          key={toast.id}
          role="status"
          aria-live="polite"
          className={`fixed bottom-[calc(5rem+env(safe-area-inset-bottom))] md:bottom-6 left-1/2 -translate-x-1/2 z-50 w-[calc(100%-1.5rem)] max-w-md rounded-2xl px-4 py-3 shadow-[var(--shadow-z3)] border flex items-center gap-2.5 text-xs sm:text-sm font-bold ${
            toast.tone === 'success'
              ? 'bg-[var(--ok-bg)] text-[var(--ok-ink)] border-[var(--ok-ink)]/25'
              : toast.tone === 'warning'
                ? 'bg-[var(--warn-bg)] text-[var(--warn-ink)] border-[var(--warn-ink)]/25'
                : 'bg-[var(--surface-chrome)] text-[var(--on-brand)] border-white/15'
          }`}
        >
          {toast.tone === 'success' ? (
            <CheckCircle2 className="w-4 h-4 text-[var(--ok-ink)] shrink-0" />
          ) : toast.tone === 'warning' ? (
            <ShieldAlert className="w-4 h-4 text-[var(--warn-ink)] shrink-0" />
          ) : (
            <Info className="w-4 h-4 text-[var(--vip-gold)] shrink-0" />
          )}
          <span>{toast.text}</span>
        </div>
      )}
    </div>
  );
};

export const App: React.FC = () => {
  return (
    <AppProvider>
      <MainShell />
    </AppProvider>
  );
};

export default App;
