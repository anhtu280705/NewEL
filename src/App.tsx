import React, { Suspense, lazy, useState } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { AuthProvider, useAuth } from './context/AuthContext';
import { Sidebar } from './components/Layout/Sidebar';
import { ShinCompanion } from './components/Layout/ShinCompanion';
import { DoraemonCompanion } from './components/Layout/DoraemonCompanion';
import { FocusTimerWatcher } from './components/Layout/FocusTimerWatcher';
import { QuickWordLookup } from './components/Layout/QuickWordLookup';
import {
  BrandSplash,
  shouldShowBrandSplash,
} from './components/Layout/BrandSplash';
import { DashboardView } from './components/Dashboard/DashboardView';

const VocabView = lazy(() =>
  import('./components/Vocab/VocabView').then((m) => ({ default: m.VocabView }))
);
const ReadingView = lazy(() =>
  import('./components/Reading/ReadingView').then((m) => ({ default: m.ReadingView }))
);
const FarmView = lazy(() =>
  import('./components/Farm/FarmView').then((m) => ({ default: m.FarmView }))
);
const SettingsView = lazy(() =>
  import('./components/Settings/SettingsView').then((m) => ({ default: m.SettingsView }))
);
const AuthModal = lazy(() =>
  import('./components/Auth/AuthModal').then((m) => ({ default: m.AuthModal }))
);

const TabFallback: React.FC = () => (
  <div className="flex items-center justify-center py-20 text-sm text-[var(--text-muted)]">
    Đang tải...
  </div>
);

const AppContent: React.FC = () => {
  const { activeTab, state } = useApp();
  const { authModalOpen } = useAuth();
  const [showSplash, setShowSplash] = useState<boolean>(() =>
    shouldShowBrandSplash()
  );
  const [revealKey, setRevealKey] = useState(0);

  return (
    <div className="relative min-h-screen bg-[var(--bg-page)] text-[var(--text-primary)] flex flex-col lg:flex-row">
      {showSplash && (
        <BrandSplash
          onComplete={() => {
            setShowSplash(false);
            setRevealKey((k) => k + 1);
          }}
        />
      )}
      {state.settings.showDragon &&
        (state.settings.companionCharacter === 'doraemon' ? (
          <DoraemonCompanion />
        ) : (
          <ShinCompanion />
        ))}
      <Sidebar />
      <FocusTimerWatcher />
      <QuickWordLookup />
      {authModalOpen && (
        <Suspense fallback={null}>
          <AuthModal />
        </Suspense>
      )}
      <main
        className={`relative z-10 flex-1 min-w-0 ${
          activeTab === 'farm'
            ? 'px-2.5 sm:px-4 lg:px-4 py-2 pb-20 lg:py-2 lg:pb-2'
            : 'px-4 sm:px-6 lg:px-8 py-6 pb-24 lg:pb-10'
        }`}
      >
        <div
          key={`${activeTab}-${revealKey}`}
          className={`${activeTab === 'farm' ? 'max-w-[1680px]' : 'max-w-[1440px]'} mx-auto ui-fade-in`}
        >
          {activeTab === 'dashboard' && <DashboardView />}
          {activeTab !== 'dashboard' && (
            <Suspense fallback={<TabFallback />}>
              {activeTab === 'vocab' && <VocabView />}
              {activeTab === 'reading' && <ReadingView />}
              {activeTab === 'farm' && <FarmView />}
              {activeTab === 'settings' && <SettingsView />}
            </Suspense>
          )}
        </div>
      </main>
    </div>
  );
};

export function App() {
  return (
    <AppProvider>
      <AuthProvider>
        <AppContent />
      </AuthProvider>
    </AppProvider>
  );
}

export default App;
