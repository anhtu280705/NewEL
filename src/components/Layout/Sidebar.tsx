import React, { useEffect, useState } from 'react';
import {
  BookOpen,
  Cloud,
  Download,
  Flame,
  Layers,
  LayoutDashboard,
  LogIn,
  Menu,
  Moon,
  PanelLeftClose,
  PanelLeftOpen,
  Settings,
  Sprout,
  Sun,
  X,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { useAuth } from '../../context/AuthContext';
import { TabId } from '../../types';
import { FocusMusicControl } from './FocusMusicControl';
import { CompanionControl } from './CompanionControl';
import { PwaInstallModal } from './PwaInstallModal';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

const NAV_ITEMS: { id: TabId; label: string; shortLabel: string; icon: React.ReactNode }[] = [
  {
    id: 'dashboard',
    label: 'Tổng quan',
    shortLabel: 'Tổng quan',
    icon: <LayoutDashboard className="w-4 h-4 shrink-0" />,
  },
  {
    id: 'vocab',
    label: 'Từ vựng theo chủ đề',
    shortLabel: 'Từ vựng',
    icon: <Layers className="w-4 h-4 shrink-0" />,
  },
  {
    id: 'reading',
    label: 'Luyện Đọc hiểu',
    shortLabel: 'Đọc hiểu',
    icon: <BookOpen className="w-4 h-4 shrink-0" />,
  },
  {
    id: 'farm',
    label: 'Nông trại từ vựng',
    shortLabel: 'Nông trại',
    icon: <Sprout className="w-4 h-4 shrink-0" />,
  },
  {
    id: 'settings',
    label: 'Cài đặt & Sao lưu',
    shortLabel: 'Cài đặt',
    icon: <Settings className="w-4 h-4 shrink-0" />,
  },
];

export const Sidebar: React.FC = () => {
  const {
    state,
    activeTab,
    setActiveTab,
    updateSettings,
    dueWordsToday,
    streak,
    todayCardsReviewed,
  } = useApp();
  const { user, syncStatus, setAuthModalOpen } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [installModalOpen, setInstallModalOpen] = useState(false);
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [isStandalone, setIsStandalone] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    const nav = navigator as Navigator & { standalone?: boolean };
    return (
      window.matchMedia('(display-mode: standalone)').matches || nav.standalone === true
    );
  });

  useEffect(() => {
    const onBeforeInstall = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };
    const onAppInstalled = () => {
      setIsStandalone(true);
      setDeferredPrompt(null);
    };
    window.addEventListener('beforeinstallprompt', onBeforeInstall);
    window.addEventListener('appinstalled', onAppInstalled);
    return () => {
      window.removeEventListener('beforeinstallprompt', onBeforeInstall);
      window.removeEventListener('appinstalled', onAppInstalled);
    };
  }, []);

  const handleInstallClick = async () => {
    setMobileOpen(false);
    if (deferredPrompt) {
      await deferredPrompt.prompt();
      const res = await deferredPrompt.userChoice;
      if (res.outcome === 'accepted') {
        setIsStandalone(true);
      }
      setDeferredPrompt(null);
      return;
    }
    setInstallModalOpen(true);
  };
  const [collapsed, setCollapsed] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    try {
      return window.localStorage.getItem('newel_sidebar_collapsed') === '1';
    } catch {
      return false;
    }
  });

  const toggleCollapsed = () => {
    setCollapsed((prev) => {
      const next = !prev;
      try {
        window.localStorage.setItem('newel_sidebar_collapsed', next ? '1' : '0');
      } catch {
        // Ignore storage errors
      }
      return next;
    });
  };

  const ripeOrPestCount = state.farm.plots.filter(
    (p) => p.unlocked && p.cropId && (p.stage >= p.maxStage || p.hasPest)
  ).length;

  const isDark = state.settings.theme === 'dark';
  const goal = Math.max(1, state.settings.dailyVocabGoal || 15);
  const goalPct = Math.min(100, Math.round((todayCardsReviewed / goal) * 100));

  const toggleTheme = () => {
    updateSettings({ theme: isDark ? 'light' : 'dark' });
  };

  const handleSelect = (id: TabId) => {
    setActiveTab(id);
    setMobileOpen(false);
  };

  const renderSidebarBody = () => (
    <div className="flex flex-col h-full justify-between p-4">
      <div className="space-y-5">
        {/* Brand */}
        <div className="flex items-center justify-between gap-2 px-2 pt-1">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-8 h-8 rounded-lg bg-[var(--accent)] text-[var(--accent-text)] flex items-center justify-center font-semibold text-sm shrink-0">
              A
            </div>
            <div className="min-w-0">
              <div className="font-semibold tracking-tight text-[var(--text-primary)] leading-tight text-base">
                ATUS
              </div>
              <div className="text-[11px] text-[var(--text-muted)] leading-tight">
                Từ vựng &amp; Đọc hiểu
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={toggleCollapsed}
            title="Thu gọn thanh bên"
            aria-label="Thu gọn thanh bên"
            className="hidden lg:inline-flex w-7 h-7 rounded-lg items-center justify-center text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-raised)] transition-colors cursor-pointer shrink-0"
          >
            <PanelLeftClose className="w-4 h-4" />
          </button>
        </div>

        {/* Daily Goal Hero Card */}
        <div className="ui-hero hue-accent rounded-xl p-3 space-y-2">
          <div className="flex items-baseline justify-between gap-1.5">
            <div className="flex items-baseline gap-1.5">
              <span className="text-2xl font-semibold font-mono tabular-nums text-[var(--accent)] leading-none">
                {todayCardsReviewed}
              </span>
              <span className="text-xs text-[var(--text-secondary)]">
                / {goal} từ hôm nay
              </span>
            </div>
            <span className="text-xs font-mono tabular-nums text-[var(--text-muted)]">
              {goalPct}%
            </span>
          </div>

          <div className="w-full h-1 rounded-full bg-[var(--bg-raised)] overflow-hidden">
            <div
              className="h-full w-full bg-[var(--accent)] transition-transform duration-300 ease-[var(--ease-out)] origin-left"
              style={{ transform: `scaleX(${goalPct / 100})` }}
            />
          </div>

          {streak > 0 && (
            <div className="flex items-center gap-1.5 hue-orange hue-text text-xs font-medium pt-0.5">
              <Flame className="w-3.5 h-3.5 shrink-0" />
              <span className="font-mono tabular-nums">{streak} ngày liên tiếp</span>
            </div>
          )}
        </div>

        {/* Navigation */}
        <nav className="space-y-1">
          {NAV_ITEMS.map((item) => {
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => handleSelect(item.id)}
                className={`relative w-full h-9 flex items-center justify-between gap-3 px-3 rounded-lg text-sm font-medium transition-colors cursor-pointer ${
                  active
                    ? 'bg-[var(--accent-soft)] text-[var(--accent)] border border-transparent'
                    : 'text-[var(--text-secondary)] hover:bg-[var(--bg-raised)] hover:text-[var(--text-primary)] border border-transparent'
                }`}
              >
                {active && (
                  <span className="absolute left-0 top-1/2 -translate-y-1/2 w-[3px] h-5 rounded-r bg-[var(--accent)]" />
                )}
                <span className="flex items-center gap-2.5 min-w-0">
                  <span className={active ? 'text-[var(--accent)]' : 'text-[var(--text-muted)]'}>
                    {item.icon}
                  </span>
                  <span className="truncate">{item.label}</span>
                </span>
                {item.id === 'vocab' && dueWordsToday.length > 0 && (
                  <span className="ui-chip hue-pink font-mono tabular-nums shrink-0">
                    {dueWordsToday.length}
                  </span>
                )}
                {item.id === 'farm' && ripeOrPestCount > 0 && (
                  <span className="ui-chip hue-green font-mono tabular-nums shrink-0">
                    {ripeOrPestCount}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Bottom utility toggles */}
      <div className="pt-3 border-t border-[var(--border-hairline)] space-y-1">
        <button
          onClick={() => {
            setAuthModalOpen(true);
            setMobileOpen(false);
          }}
          className="w-full h-9 flex items-center justify-between px-3 rounded-lg text-sm text-[var(--text-secondary)] hover:bg-[var(--bg-raised)] hover:text-[var(--text-primary)] transition-colors cursor-pointer"
        >
          <span className="flex items-center gap-2.5 min-w-0">
            {user ? (
              <Cloud className="w-4 h-4 text-[var(--text-muted)] shrink-0" />
            ) : (
              <LogIn className="w-4 h-4 text-[var(--text-muted)] shrink-0" />
            )}
            <span className="truncate">
              {user ? user.email?.split('@')[0] : 'Đăng nhập / Đồng bộ'}
            </span>
          </span>
          <span className="flex items-center gap-1.5 text-xs font-mono text-[var(--text-muted)] shrink-0">
            {user && (
              <span
                className={`w-1.5 h-1.5 rounded-full ${
                  syncStatus === 'error' ? 'bg-[var(--negative)]' : 'bg-[var(--positive)]'
                }`}
              />
            )}
            <span>{user ? (syncStatus === 'syncing' ? 'Sync' : 'Cloud') : 'Mở'}</span>
          </span>
        </button>

        <CompanionControl />

        <FocusMusicControl />

        {!isStandalone && (
          <button
            type="button"
            onClick={handleInstallClick}
            className="w-full h-9 flex items-center justify-between px-3 rounded-lg text-sm text-[var(--accent)] hover:bg-[var(--accent-soft)] transition-colors cursor-pointer font-medium"
          >
            <span className="flex items-center gap-2.5">
              <Download className="w-4 h-4 shrink-0" />
              <span>Cài lên điện thoại</span>
            </span>
            <span className="text-xs font-mono">App</span>
          </button>
        )}

        <button
          onClick={toggleTheme}
          className="w-full h-9 flex items-center justify-between px-3 rounded-lg text-sm text-[var(--text-secondary)] hover:bg-[var(--bg-raised)] hover:text-[var(--text-primary)] transition-colors cursor-pointer"
        >
          <span className="flex items-center gap-2.5">
            {isDark ? (
              <Sun className="w-4 h-4 text-[var(--text-muted)] shrink-0" />
            ) : (
              <Moon className="w-4 h-4 text-[var(--text-muted)] shrink-0" />
            )}
            <span>Giao diện</span>
          </span>
          <span className="text-xs font-mono text-[var(--text-muted)]">
            {isDark ? 'Tối' : 'Sáng'}
          </span>
        </button>
      </div>
    </div>
  );

  const renderCollapsedRail = () => (
    <div className="flex flex-col h-full justify-between items-center py-4 px-2">
      <div className="flex flex-col items-center gap-3">
        <button
          type="button"
          onClick={toggleCollapsed}
          title="Mở rộng thanh bên"
          aria-label="Mở rộng thanh bên"
          className="w-10 h-10 rounded-lg bg-[var(--bg-raised)] hover:bg-[var(--accent-soft)] text-[var(--text-secondary)] hover:text-[var(--accent)] border border-[var(--border-hairline)] flex items-center justify-center transition-colors cursor-pointer"
        >
          <PanelLeftOpen className="w-4 h-4" />
        </button>

        <div
          title={`ATUS — ${todayCardsReviewed}/${goal} từ hôm nay (${goalPct}%)`}
          className="w-10 h-10 rounded-lg bg-[var(--accent)] text-[var(--accent-text)] flex flex-col items-center justify-center leading-none shrink-0"
        >
          <span className="font-semibold text-xs">A</span>
          <span className="text-[9px] font-mono opacity-90 mt-0.5">{goalPct}%</span>
        </div>

        <div className="w-7 h-px bg-[var(--border-hairline)]" />

        <nav className="flex flex-col items-center gap-1.5">
          {NAV_ITEMS.map((item) => {
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelect(item.id)}
                title={item.label}
                aria-label={item.label}
                className={`relative w-10 h-10 rounded-lg flex items-center justify-center transition-colors cursor-pointer ${
                  active
                    ? 'bg-[var(--accent-soft)] text-[var(--accent)]'
                    : 'text-[var(--text-muted)] hover:bg-[var(--bg-raised)] hover:text-[var(--text-primary)]'
                }`}
              >
                {active && (
                  <span className="absolute -left-2 top-1/2 -translate-y-1/2 w-[3px] h-5 rounded-r bg-[var(--accent)]" />
                )}
                {item.icon}
                {item.id === 'vocab' && dueWordsToday.length > 0 && (
                  <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-[var(--hue-pink)]" />
                )}
                {item.id === 'farm' && ripeOrPestCount > 0 && (
                  <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-[var(--positive)]" />
                )}
              </button>
            );
          })}
        </nav>
      </div>

      <div className="flex flex-col items-center gap-1.5 pt-3 border-t border-[var(--border-hairline)] w-full">
        <button
          type="button"
          onClick={() => setAuthModalOpen(true)}
          title={user ? `Cloud: ${user.email}` : 'Đăng nhập / Đồng bộ'}
          aria-label="Tài khoản và đồng bộ"
          className="relative w-10 h-10 rounded-lg flex items-center justify-center text-[var(--text-secondary)] hover:bg-[var(--bg-raised)] hover:text-[var(--text-primary)] cursor-pointer"
        >
          {user ? <Cloud className="w-4 h-4" /> : <LogIn className="w-4 h-4" />}
          {user && (
            <span
              className={`absolute top-2 right-2 w-1.5 h-1.5 rounded-full ${
                syncStatus === 'error' ? 'bg-[var(--negative)]' : 'bg-[var(--positive)]'
              }`}
            />
          )}
        </button>

        <button
          type="button"
          onClick={toggleTheme}
          title={isDark ? 'Chuyển sang giao diện Sáng' : 'Chuyển sang giao diện Tối'}
          aria-label="Đổi giao diện Sáng/Tối"
          className="w-10 h-10 rounded-lg flex items-center justify-center text-[var(--text-secondary)] hover:bg-[var(--bg-raised)] hover:text-[var(--text-primary)] cursor-pointer"
        >
          {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
        </button>

        <button
          type="button"
          onClick={toggleCollapsed}
          title="Mở rộng thanh bên"
          aria-label="Mở rộng thanh bên"
          className="w-10 h-10 rounded-lg flex items-center justify-center text-[var(--text-muted)] hover:bg-[var(--bg-raised)] hover:text-[var(--text-primary)] cursor-pointer"
        >
          <PanelLeftOpen className="w-4 h-4" />
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Sidebar */}
      <aside
        className={`hidden lg:block relative z-20 shrink-0 border-r border-[var(--border-hairline)] bg-[var(--bg-sidebar)] sticky top-0 h-screen transition-[width] duration-200 overflow-hidden ${
          collapsed ? 'w-[64px]' : 'w-64'
        }`}
      >
        {collapsed ? renderCollapsedRail() : renderSidebarBody()}
      </aside>

      {/* Mobile Top Header (hidden on Farm tab for full-screen game app mode) */}
      {activeTab !== 'farm' && (
        <header
          style={{ paddingTop: 'max(12px, env(safe-area-inset-top))' }}
          className="lg:hidden sticky top-0 z-30 bg-[var(--bg-sidebar)] border-b border-[var(--border-hairline)] px-4 pb-3 flex items-center justify-between"
        >
        <div className="flex items-center gap-2.5">
          <div className="w-7 h-7 rounded-lg bg-[var(--accent)] text-[var(--accent-text)] flex items-center justify-center font-semibold text-xs">
            A
          </div>
          <div className="flex items-center gap-2">
            <span className="font-semibold tracking-tight text-[var(--text-primary)] text-sm">ATUS</span>
            <span className="ui-chip hue-blue font-mono tabular-nums">
              {todayCardsReviewed}/{goal} từ
            </span>
          </div>
        </div>
        <div className="flex items-center gap-1">
          {!isStandalone && (
            <button
              type="button"
              onClick={handleInstallClick}
              aria-label="Cài app lên điện thoại"
              title="Cài app lên điện thoại"
              className="p-2 rounded-lg text-[var(--accent)] hover:bg-[var(--accent-soft)] cursor-pointer"
            >
              <Download className="w-4 h-4" />
            </button>
          )}
          <button
            onClick={() => setAuthModalOpen(true)}
            aria-label="Tài khoản và đồng bộ"
            className="p-2 rounded-lg text-[var(--text-secondary)] hover:bg-[var(--bg-raised)] cursor-pointer"
          >
            {user ? (
              <Cloud className="w-4 h-4 text-[var(--positive)]" />
            ) : (
              <LogIn className="w-4 h-4" />
            )}
          </button>
          <button
            onClick={toggleTheme}
            aria-label="Đổi giao diện Sáng/Tối"
            className="p-2 rounded-lg text-[var(--text-secondary)] hover:bg-[var(--bg-raised)] cursor-pointer"
          >
            {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>
          <button
            onClick={() => setMobileOpen(!mobileOpen)}
            aria-label="Mở menu"
            className="p-2 rounded-lg text-[var(--text-primary)] hover:bg-[var(--bg-raised)] cursor-pointer"
          >
            {mobileOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>
      </header>
      )}

      {/* Mobile Drawer */}
      {activeTab !== 'farm' && mobileOpen && (
        <div className="lg:hidden fixed inset-0 z-40 flex">
          <div className="fixed inset-0 bg-black/50" onClick={() => setMobileOpen(false)} />
          <div
            className="relative w-64 max-w-[85vw] bg-[var(--bg-sidebar)] border-r border-[var(--border-hairline)] h-full z-50"
            style={{ boxShadow: 'var(--shadow-float)' }}
          >
            {renderSidebarBody()}
          </div>
        </div>
      )}

      {/* Mobile Bottom Nav (hidden on Farm tab for full-screen game app mode) */}
      {activeTab !== 'farm' && (
        <nav
          style={{ paddingBottom: 'max(6px, env(safe-area-inset-bottom))' }}
          className="lg:hidden fixed bottom-0 left-0 right-0 z-30 bg-[var(--bg-sidebar)] border-t border-[var(--border-hairline)] grid grid-cols-5 px-1 pt-1.5"
        >
          {NAV_ITEMS.map((item) => {
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => handleSelect(item.id)}
                className={`relative flex flex-col items-center justify-center py-1 rounded-lg text-xs font-medium cursor-pointer ${
                  active ? 'text-[var(--accent)]' : 'text-[var(--text-muted)]'
                }`}
              >
                {item.icon}
                <span className="mt-0.5 truncate max-w-full px-1">{item.shortLabel}</span>
                {item.id === 'vocab' && dueWordsToday.length > 0 && (
                  <span className="absolute top-1 right-4 w-1.5 h-1.5 rounded-full bg-[var(--hue-pink)]" />
                )}
                {item.id === 'farm' && ripeOrPestCount > 0 && (
                  <span className="absolute top-1 right-4 w-1.5 h-1.5 rounded-full bg-[var(--positive)]" />
                )}
              </button>
            );
          })}
        </nav>
      )}

      {installModalOpen && (
        <PwaInstallModal onClose={() => setInstallModalOpen(false)} />
      )}
    </>
  );
};
