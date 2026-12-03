import React, { useState, useEffect, useRef, useMemo } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  PanelLeft,
  Clock,
  Plane,
  Bell,
  Sun,
  Moon,
  Monitor,
  LogOut,
  Building2,
  KeyRound,
  ArrowUpRight,
  Cloud,
  CloudOff,
  RefreshCw,
  AlertCircle,
} from 'lucide-react';
import { useQuotation } from '@/context/QuotationContext';

interface TopbarProps {
  onToggleSidebar?: () => void;
}

export const Topbar: React.FC<TopbarProps> = ({ onToggleSidebar }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const {
    authUser,
    logout,
    triggerSessionTimeout,
    theme,
    setTheme,
    userEmail,
    notifications,
    bookingReminders,
    markNotificationAsRead,
    syncStatus,
    triggerManualSync,
  } = useQuotation();

  // 2 hours countdown in seconds: 2 * 60 * 60 = 7200 seconds (starts at 01:59:56)
  const SESSION_DURATION_SECONDS = 7196;
  const [secondsRemaining, setSecondsRemaining] = useState<number>(SESSION_DURATION_SECONDS);
  const lastActivityRef = useRef<number>(Date.now());

  // Popover menus state
  const [showNotifMenu, setShowNotifMenu] = useState(false);
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [showSyncMenu, setShowSyncMenu] = useState(false);
  const [isManualSyncing, setIsManualSyncing] = useState(false);

  const notifRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);
  const syncRef = useRef<HTMLDivElement>(null);

  // Close popovers on click outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setShowNotifMenu(false);
      }
      if (profileRef.current && !profileRef.current.contains(e.target as Node)) {
        setShowProfileMenu(false);
      }
      if (syncRef.current && !syncRef.current.contains(e.target as Node)) {
        setShowSyncMenu(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Inactivity activity tracker: mousemove, keydown, click, scroll, touchstart
  useEffect(() => {
    let lastThrottled = 0;
    const onUserActivity = () => {
      const now = Date.now();
      if (now - lastThrottled > 2000) {
        lastThrottled = now;
        lastActivityRef.current = now;
      }
    };

    const activityEvents = ['mousemove', 'keydown', 'click', 'scroll', 'touchstart'];
    activityEvents.forEach((event) => {
      window.addEventListener(event, onUserActivity, { passive: true });
    });

    return () => {
      activityEvents.forEach((event) => {
        window.removeEventListener(event, onUserActivity);
      });
    };
  }, []);

  // Session countdown & timeout trigger
  useEffect(() => {
    const timer = setInterval(() => {
      const elapsedSeconds = Math.floor((Date.now() - lastActivityRef.current) / 1000);
      const remaining = Math.max(0, SESSION_DURATION_SECONDS - elapsedSeconds);
      setSecondsRemaining(remaining);

      if (remaining <= 0) {
        clearInterval(timer);
        triggerSessionTimeout();
        navigate('/login?expired=true');
      }
    }, 1000);

    return () => clearInterval(timer);
  }, [triggerSessionTimeout, navigate]);

  // Format seconds into hh:mm:ss
  const formatTime = (totalSeconds: number): string => {
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;
    return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
  };

  const isAdmin = authUser?.role === 'Company Admin';
  const displayName = authUser?.username || (isAdmin ? 'Harish' : 'Venkay');
  const initial = displayName.charAt(0).toUpperCase() || (isAdmin ? 'H' : 'V');
  const email = userEmail || (isAdmin ? 'info@travelcrm.in' : 'venky.s@travelcrm.in');
  const isRemindersActive = location.pathname.startsWith('/reminders');

  // Dynamic badge counters
  const departureAlertCount = useMemo(() => {
    return (bookingReminders || []).filter(
      (b) => b.status === 'pending' && (b.type === 'departure' || b.daysBefore?.includes('1 day'))
    ).length;
  }, [bookingReminders]);

  const unreadNotifsCount = useMemo(() => {
    return (notifications || []).filter((n) => !n.read).length;
  }, [notifications]);

  const syncVisual = useMemo(() => {
    if (isManualSyncing || syncStatus?.status === 'syncing') {
      return {
        label: 'Syncing...',
        pillClass:
          'bg-[#EEF2FF] dark:bg-[#1E2642] text-[#4F46E5] dark:text-[#818CF8] border-[#C7D2FE] dark:border-[#313B66]',
        dotClass: 'bg-[#4F46E5]',
        Icon: RefreshCw,
        spin: true,
      };
    }
    if (syncStatus?.status === 'synced') {
      return {
        label: 'Cloud Synced',
        pillClass:
          'bg-[#ECFDF5] dark:bg-[#064E3B]/40 text-[#047857] dark:text-[#34D399] border-[#A7F3D0] dark:border-[#065F46]',
        dotClass: 'bg-[#10B981]',
        Icon: Cloud,
        spin: false,
      };
    }
    if (syncStatus?.status === 'error') {
      return {
        label: 'Sync Issue',
        pillClass:
          'bg-[#FEF2F2] dark:bg-[#450A0A]/50 text-[#DC2626] dark:text-[#F87171] border-[#FECACA] dark:border-[#7F1D1D]',
        dotClass: 'bg-[#EF4444]',
        Icon: AlertCircle,
        spin: false,
      };
    }
    return {
      label: 'Local Sync',
      pillClass:
        'bg-[#FFFBEB] dark:bg-[#451A03]/40 text-[#B45309] dark:text-[#FBBF24] border-[#FDE68A] dark:border-[#78350F]',
      dotClass: 'bg-[#F59E0B]',
      Icon: CloudOff,
      spin: false,
    };
  }, [syncStatus?.status, isManualSyncing]);

  const handleTriggerSync = async () => {
    setIsManualSyncing(true);
    try {
      await triggerManualSync();
    } finally {
      setIsManualSyncing(false);
    }
  };

  const formattedLastSync = useMemo(() => {
    if (!syncStatus?.lastSyncedAt) return 'Not yet synced';
    const d = new Date(syncStatus.lastSyncedAt);
    if (Number.isNaN(d.getTime())) return 'Just now';
    return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
  }, [syncStatus?.lastSyncedAt]);

  return (
    <header className="h-14 bg-white dark:bg-[#0F1426] border-b border-[#E2E8F0] dark:border-[#1E253D] px-5 flex items-center justify-between sticky top-0 z-20 flex-shrink-0 transition-colors">
      {/* Left: Sidebar Toggle Button */}
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onToggleSidebar}
          className="w-9 h-9 rounded-lg border border-[#E2E8F0] dark:border-[#252D47] flex items-center justify-center text-[#475569] dark:text-[#94A3B8] hover:bg-slate-50 dark:hover:bg-[#1A2138] hover:text-[#0F172A] dark:hover:text-white transition-colors cursor-pointer"
          title="Toggle Navigation Sidebar"
          aria-label="Toggle Navigation Sidebar"
        >
          <PanelLeft className="w-4 h-4" />
        </button>
      </div>

      {/* Right Controls */}
      <div className="flex items-center gap-3">
        {/* 0. Real-Time Sync Status Indicator */}
        <div className="relative" ref={syncRef}>
          <button
            type="button"
            onClick={() => {
              setShowSyncMenu((prev) => !prev);
              setShowNotifMenu(false);
              setShowProfileMenu(false);
            }}
            className={`rounded-full border px-3 py-1.5 text-[12px] font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer select-none ${syncVisual.pillClass}`}
            title={
              syncStatus?.isCloudConfigured
                ? 'Real-time Firebase Firestore + non-destructive merge active'
                : 'Same-browser live tab sync active (awaiting Firebase config for cross-browser cloud sync)'
            }
          >
            <syncVisual.Icon
              className={`w-3.5 h-3.5 ${syncVisual.spin ? 'animate-spin' : ''}`}
            />
            <span className="hidden sm:inline">{syncVisual.label}</span>
          </button>

          {showSyncMenu && (
            <div className="w-[330px] bg-white dark:bg-[#151B2E] rounded-2xl border border-[#E2E8F0] dark:border-[#232C47] shadow-2xl overflow-hidden absolute right-0 top-11 z-50 text-left">
              <div className="px-4 py-3 border-b border-[#F1F5F9] dark:border-[#232C47] flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className={`w-2 h-2 rounded-full ${syncVisual.dotClass}`} />
                  <span className="text-[13.5px] font-bold text-[#0F172A] dark:text-white">
                    {syncStatus?.isCloudConfigured
                      ? 'Cloud Real-Time Sync'
                      : 'Local Tab Sync Active'}
                  </span>
                </div>
                <span className="text-[11px] font-medium text-[#64748B] dark:text-[#8E98B8]">
                  {formattedLastSync}
                </span>
              </div>

              <div className="p-4 space-y-2.5 text-[12px] text-[#475569] dark:text-[#CBD5E1]">
                <div className="flex items-center justify-between">
                  <span className="text-[#64748B] dark:text-[#8E98B8]">Workspace</span>
                  <span className="font-mono font-semibold text-[#0F172A] dark:text-white">
                    {syncStatus?.workspaceId || 'skyra_holidays_prod'}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[#64748B] dark:text-[#8E98B8]">Merge Guard</span>
                  <span className="font-semibold text-[#059669] dark:text-[#34D399]">
                    Non-Destructive (Keep Edits)
                  </span>
                </div>
                {syncStatus?.isCloudConfigured ? (
                  <div className="flex items-center justify-between">
                    <span className="text-[#64748B] dark:text-[#8E98B8]">Live Listeners</span>
                    <span className="font-semibold text-[#0F172A] dark:text-white">
                      {syncStatus.activeListeners} Firestore streams
                    </span>
                  </div>
                ) : (
                  <div className="rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200/80 dark:border-amber-900/50 p-2.5 text-[11.5px] text-amber-900 dark:text-amber-200 leading-relaxed">
                    Cross-tab sync is live in this browser. Add{' '}
                    <code className="font-mono font-semibold">VITE_FIREBASE_API_KEY</code> and{' '}
                    <code className="font-mono font-semibold">VITE_FIREBASE_PROJECT_ID</code> in
                    Vercel Environment Variables to sync edits across all devices in real time.
                  </div>
                )}

                {syncStatus?.lastError && (
                  <div className="rounded-xl bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900/50 p-2.5 text-[11.5px] text-red-700 dark:text-red-300">
                    {syncStatus.lastError}
                  </div>
                )}

                <button
                  type="button"
                  onClick={handleTriggerSync}
                  disabled={isManualSyncing}
                  className="w-full mt-1 py-2 px-3 rounded-xl bg-[#4F46E5] hover:bg-[#4338CA] disabled:opacity-60 text-white text-[12.5px] font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                >
                  <RefreshCw
                    className={`w-3.5 h-3.5 ${isManualSyncing ? 'animate-spin' : ''}`}
                  />
                  <span>{isManualSyncing ? 'Syncing...' : 'Sync Now'}</span>
                </button>
              </div>
            </div>
          )}
        </div>

        {/* 1. Live Session Countdown Pill */}
        <div className="bg-[#E0F2FE] dark:bg-[#172554] text-[#0284C7] dark:text-[#38BDF8] rounded-full px-3.5 py-1.5 text-[12.5px] font-semibold inline-flex items-center gap-1.5 shadow-2xs select-none">
          <Clock className="w-3.5 h-3.5" />
          <span className="font-mono tracking-tight">{formatTime(secondsRemaining)}</span>
        </div>

        {/* 2. Travel Alerts / Departure Icon */}
        <button
          type="button"
          onClick={() => navigate('/reminders/bookings')}
          className={`relative p-2 rounded-full hover:bg-slate-100 dark:hover:bg-white/5 transition-colors cursor-pointer text-[#334155] dark:text-[#CBD5E1] ${
            isRemindersActive
              ? 'bg-[#EEF2FF] dark:bg-[#1E2642] text-[#4F46E5] dark:text-[#818CF8]'
              : ''
          }`}
          title="Travel Alerts (Upcoming Trips)"
        >
          <Plane className="w-5 h-5" />
          {departureAlertCount > 0 && (
            <span className="absolute top-1 right-1 w-4 h-4 bg-[#EF4444] text-white text-[10px] font-bold rounded-full flex items-center justify-center ring-2 ring-white dark:ring-[#0F1426] shadow-xs">
              {departureAlertCount}
            </span>
          )}
        </button>

        {/* 3. Notifications Bell Button & Popover */}
        <div className="relative" ref={notifRef}>
          <button
            type="button"
            onClick={() => {
              setShowNotifMenu(!showNotifMenu);
              setShowProfileMenu(false);
              setShowSyncMenu(false);
            }}
            className={`relative p-2 rounded-full hover:bg-slate-100 dark:hover:bg-white/5 transition-colors cursor-pointer text-[#334155] dark:text-[#CBD5E1] ${
              showNotifMenu ? 'bg-[#EEF2FF] dark:bg-[#1E2642] text-[#4F46E5] dark:text-[#818CF8]' : ''
            }`}
            title="Notifications"
          >
            <Bell className="w-5 h-5" />
            {unreadNotifsCount > 0 && (
              <span className="absolute top-1 right-1 w-4 h-4 bg-[#EF4444] text-white text-[10px] font-bold rounded-full flex items-center justify-center ring-2 ring-white dark:ring-[#0F1426] shadow-xs">
                {unreadNotifsCount}
              </span>
            )}
          </button>

          {/* Notifications Popover */}
          {showNotifMenu && (
            <div className="w-[380px] bg-white dark:bg-[#151B2E] rounded-2xl border border-[#E2E8F0] dark:border-[#232C47] shadow-2xl overflow-hidden absolute right-0 top-12 z-50 animate-in fade-in zoom-in-95 duration-100 text-left">
              {/* Header */}
              <div className="px-5 py-4 text-[16px] font-bold text-[#0F172A] dark:text-white border-b border-[#F1F5F9] dark:border-[#232C47] flex items-center justify-between">
                <span>Notifications</span>
                {unreadNotifsCount > 0 && (
                  <span className="text-xs font-semibold text-[#4F46E5] dark:text-[#818CF8] bg-[#EEF2FF] dark:bg-[#1E2642] px-2 py-0.5 rounded-full">
                    {unreadNotifsCount} new
                  </span>
                )}
              </div>

              {/* Items List */}
              <div className="p-3.5 space-y-2.5 max-h-[380px] overflow-y-auto">
                {notifications && notifications.length > 0 ? (
                  notifications.slice(0, 5).map((notif) => (
                    <div
                      key={notif.id}
                      onClick={() => {
                        markNotificationAsRead(notif.id);
                        setShowNotifMenu(false);
                        navigate(notif.targetRoute || '/reminders/notifications');
                      }}
                      className={`rounded-xl border p-3 flex items-start gap-3 transition-colors cursor-pointer ${
                        !notif.read
                          ? 'border-[#6366F1]/30 bg-[#EEF2FF]/60 dark:bg-[#1E2642]/60 hover:bg-[#EEF2FF] dark:hover:bg-[#1E2642]'
                          : 'border-transparent hover:border-[#E2E8F0] dark:hover:border-[#232C47] hover:bg-slate-50 dark:hover:bg-white/5'
                      }`}
                    >
                      <div className="w-7 h-7 rounded-full bg-amber-500/15 border border-amber-500/30 flex items-center justify-center shrink-0 mt-0.5">
                        <ArrowUpRight className="w-4 h-4 text-[#F59E0B]" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <h5 className="text-[13px] font-bold text-[#0F172A] dark:text-white leading-tight">
                          {notif.title}
                        </h5>
                        <p className="text-[12px] text-[#64748B] dark:text-[#8E98B8] mt-1 leading-relaxed line-clamp-2">
                          {notif.description || notif.message}
                        </p>
                        <span className="text-[11px] text-[#94A3B8] dark:text-[#64748B] mt-1.5 block">
                          {notif.timestamp}
                        </span>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="p-6 text-center text-sm text-[#94A3B8]">
                    No notifications
                  </div>
                )}
              </div>

              {/* Footer Link */}
              <div className="py-3.5 text-center border-t border-[#F1F5F9] dark:border-[#232C47]">
                <button
                  type="button"
                  onClick={() => {
                    setShowNotifMenu(false);
                    navigate('/notifications');
                  }}
                  className="text-[13.5px] font-medium text-[#5B46F6] dark:text-[#818CF8] hover:underline cursor-pointer"
                >
                  See all notifications
                </button>
              </div>
            </div>
          )}
        </div>

        {/* 4. Top-Right Profile Avatar Button & Dropdown Popover */}
        <div className="relative" ref={profileRef}>
          <button
            type="button"
            onClick={() => {
              setShowProfileMenu(!showProfileMenu);
              setShowNotifMenu(false);
              setShowSyncMenu(false);
            }}
            className="w-9 h-9 rounded-full bg-gradient-to-br from-[#6366F1] to-[#38BDF8] text-white font-bold text-[13.5px] flex items-center justify-center cursor-pointer shadow-xs select-none hover:opacity-95 transition-opacity"
            title={`Account (${displayName})`}
          >
            {initial}
          </button>

          {/* Account Dropdown Popover */}
          {showProfileMenu && (
            <div className="w-[250px] bg-white dark:bg-[#151B2E] rounded-2xl border border-[#E2E8F0] dark:border-[#232C47] shadow-2xl overflow-hidden absolute right-0 top-12 z-50 animate-in fade-in zoom-in-95 duration-100 text-left">
              {/* Header */}
              <div className="p-4 flex items-center gap-3 border-b border-[#F1F5F9] dark:border-[#232C47]">
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#6366F1] to-[#38BDF8] text-white font-bold text-[15px] flex items-center justify-center shrink-0 shadow-xs">
                  {initial}
                </div>
                <div className="min-w-0">
                  <h4 className="text-[14.5px] font-bold text-[#0F172A] dark:text-white leading-tight truncate">
                    {displayName}
                  </h4>
                  <p className="text-[12px] text-[#64748B] dark:text-[#8E98B8] mt-0.5 truncate">
                    {email}
                  </p>
                </div>
              </div>

              {/* Menu Links */}
              <div className="py-2 px-2 border-b border-[#F1F5F9] dark:border-[#232C47] space-y-0.5">
                <button
                  type="button"
                  onClick={() => {
                    setShowProfileMenu(false);
                    navigate('/company-profile');
                  }}
                  className="w-full px-3 py-2 rounded-xl hover:bg-slate-50 dark:hover:bg-[#1E2640] flex items-center gap-2.5 text-[13.5px] text-[#334155] dark:text-[#CBD5E1] transition-colors cursor-pointer text-left"
                >
                  <Building2 className="w-4 h-4 text-[#64748B] dark:text-[#8E98B8]" />
                  <span>Company profile</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowProfileMenu(false);
                    navigate('/company-profile');
                  }}
                  className="w-full px-3 py-2 rounded-xl hover:bg-slate-50 dark:hover:bg-[#1E2640] flex items-center gap-2.5 text-[13.5px] text-[#334155] dark:text-[#CBD5E1] transition-colors cursor-pointer text-left"
                >
                  <KeyRound className="w-4 h-4 text-[#64748B] dark:text-[#8E98B8]" />
                  <span>Change password</span>
                </button>
              </div>

              {/* Theme Switcher */}
              <div className="py-2 px-2 border-b border-[#F1F5F9] dark:border-[#232C47]">
                <div className="px-3 py-1 text-[11px] font-semibold text-[#64748B] dark:text-[#8E98B8] uppercase tracking-wider">
                  Theme
                </div>
                {/* Option 1: Light */}
                <button
                  type="button"
                  onClick={() => setTheme('light')}
                  className="w-full px-3 py-1.5 rounded-xl hover:bg-slate-50 dark:hover:bg-[#1E2640] flex items-center justify-between text-[13px] text-[#334155] dark:text-[#CBD5E1] cursor-pointer text-left transition-colors"
                >
                  <div className="flex items-center gap-2.5">
                    <Sun className="w-4 h-4 text-[#64748B] dark:text-[#8E98B8]" />
                    <span>Light</span>
                  </div>
                  {theme === 'light' && (
                    <span className="w-2 h-2 rounded-full bg-[#5B46F6] dark:bg-[#38BDF8]" />
                  )}
                </button>

                {/* Option 2: Dark */}
                <button
                  type="button"
                  onClick={() => setTheme('dark')}
                  className="w-full px-3 py-1.5 rounded-xl hover:bg-slate-50 dark:hover:bg-[#1E2640] flex items-center justify-between text-[13px] text-[#334155] dark:text-[#CBD5E1] cursor-pointer text-left transition-colors"
                >
                  <div className="flex items-center gap-2.5">
                    <Moon className="w-4 h-4 text-[#64748B] dark:text-[#8E98B8]" />
                    <span>Dark</span>
                  </div>
                  {theme === 'dark' && (
                    <span className="w-2 h-2 rounded-full bg-[#5B46F6] dark:bg-[#38BDF8]" />
                  )}
                </button>

                {/* Option 3: System */}
                <button
                  type="button"
                  onClick={() => setTheme('system')}
                  className="w-full px-3 py-1.5 rounded-xl hover:bg-slate-50 dark:hover:bg-[#1E2640] flex items-center justify-between text-[13px] text-[#334155] dark:text-[#CBD5E1] cursor-pointer text-left transition-colors"
                >
                  <div className="flex items-center gap-2.5">
                    <Monitor className="w-4 h-4 text-[#64748B] dark:text-[#8E98B8]" />
                    <span>System</span>
                  </div>
                  {theme === 'system' && (
                    <span className="w-2 h-2 rounded-full bg-[#5B46F6] dark:bg-[#38BDF8]" />
                  )}
                </button>
              </div>

              {/* Footer Logout */}
              <div className="p-2">
                <button
                  type="button"
                  onClick={() => {
                    setShowProfileMenu(false);
                    logout();
                    navigate('/login');
                  }}
                  className="w-full px-3 py-2 rounded-xl hover:bg-red-50 dark:hover:bg-[#2A1924] flex items-center gap-2.5 text-[#EF4444] dark:text-[#F87171] text-[13.5px] font-medium transition-colors cursor-pointer text-left"
                >
                  <LogOut className="w-4 h-4" />
                  <span>Log out</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

export default Topbar;
