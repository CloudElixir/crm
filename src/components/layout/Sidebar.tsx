import React, { useState, useRef, useEffect, useMemo } from 'react';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutGrid,
  Users,
  ChevronDown,
  ChevronRight,
  FileText,
  CalendarCheck,
  Bell,
  MessageSquare,
  Handshake,
  Store,
  BookOpen,
  ChevronsUpDown,
  LogOut,
  Building2,
  BarChart2,
  Settings,
  Sun,
  Moon,
  Monitor,
  Check,
  AlertCircle,
  Image as ImageIcon,
  Star,
} from 'lucide-react';
import { useQuotation } from '@/context/QuotationContext';
import { useAuth } from '@/context/AuthContext';
import { CompanyStaffUser } from '@/types/quotation';
import { BuilderChooserModal, getSavedBuilderMode } from '@/components/quotations/BuilderChooserModal';
import { SkyraLogo } from '@/components/common/SkyraLogo';

interface SidebarProps {
  isCollapsed?: boolean;
  onToggleCollapse?: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ isCollapsed = false }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const { theme, setTheme, leadReminders, bookingReminders } = useQuotation();
  const {
    authUser,
    currentUser,
    users,
    isAdmin,
    displayName,
    displayRole,
    userEmail,
    hasPermission,
    canAccessRoute,
    switchUser,
    logout,
  } = useAuth();

  // Accordion open/close state: all collapsed by default (false), manual toggle only
  const isLeadsActive = location.pathname.startsWith('/leads');
  const [leadsOpen, setLeadsOpen] = useState(false);
  const isQuotationsActive = location.pathname.startsWith('/quotations');
  const [quotationsOpen, setQuotationsOpen] = useState(false);
  const [isQuotationsBuilderModalOpen, setIsQuotationsBuilderModalOpen] = useState(false);
  const isBookingsActive = location.pathname.startsWith('/bookings');
  const [bookingsOpen, setBookingsOpen] = useState(false);
  const isRemindersActive = location.pathname.startsWith('/reminders');
  const isNotificationsActive = location.pathname.startsWith('/notifications');
  const isRemindersParentActive = isRemindersActive || isNotificationsActive;
  const [remindersOpen, setRemindersOpen] = useState(false);

  // Live count of pending/active reminders (immediately decrements when marked done or deleted)
  const activeRemindersCount = useMemo(() => {
    const pendingLead = (leadReminders || []).filter(
      (r) => r.status === 'active' || r.status === 'Active' || r.status === 'Overdue' || r.status === 'snoozed'
    ).length;
    const pendingBooking = (bookingReminders || []).filter((r) => r.status === 'pending').length;
    return pendingLead + pendingBooking;
  }, [leadReminders, bookingReminders]);
  const isCustomersActive = location.pathname.startsWith('/customers');
  const [customersOpen, setCustomersOpen] = useState(false);
  const isVendorsActive = location.pathname.startsWith('/vendors');
  const [vendorsOpen, setVendorsOpen] = useState(false);
  const isMasterDataActive =
    location.pathname.startsWith('/masters') || location.pathname.startsWith('/master-data');
  const [masterDataOpen, setMasterDataOpen] = useState(false);
  const isUsersActive =
    location.pathname.startsWith('/admin/users') || location.pathname.startsWith('/users');
  const [usersOpen, setUsersOpen] = useState(false);
  const isSettingsActive = location.pathname.startsWith('/settings');
  const [settingsOpen, setSettingsOpen] = useState(false);

  // Invariant: All sidebar accordions strictly initialized to closed ({}) and reset on role change
  useEffect(() => {
    setLeadsOpen(false);
    setQuotationsOpen(false);
    setBookingsOpen(false);
    setRemindersOpen(false);
    setCustomersOpen(false);
    setVendorsOpen(false);
    setMasterDataOpen(false);
    setUsersOpen(false);
    setSettingsOpen(false);
  }, [authUser?.role]);

  // Profile floating popover state & click-outside / Escape listener
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const popoverRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        popoverRef.current &&
        !popoverRef.current.contains(e.target as Node) &&
        triggerRef.current &&
        !triggerRef.current.contains(e.target as Node)
      ) {
        setProfileMenuOpen(false);
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setProfileMenuOpen(false);
      }
    };

    if (profileMenuOpen) {
      document.addEventListener('mousedown', handleClickOutside);
      window.addEventListener('keydown', handleKeyDown);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [profileMenuOpen]);

  // Helper styles for accordion parent items
  const getParentItemClasses = (isActive: boolean, isOpen: boolean) => {
    if (isCollapsed) {
      return `w-full flex items-center justify-center p-2.5 rounded-lg transition-colors ${
        isActive
          ? 'bg-gradient-to-r from-[#5B46F6] to-[#6D5DFB] text-white shadow-sm'
          : 'text-[#CBD5E1] hover:text-white hover:bg-white/5'
      }`;
    }

    if (isOpen) {
      return `w-[calc(100%-1rem)] mx-2 px-3 py-2.5 rounded-lg flex items-center justify-between text-[13.5px] font-medium transition-colors cursor-pointer ${
        isActive
          ? 'bg-gradient-to-r from-[#5B46F6] to-[#6D5DFB] text-white shadow-sm'
          : 'text-[#CBD5E1] hover:text-white hover:bg-white/5'
      }`;
    }

    // Closed / Collapsed accordion: show subtle border if a child route is active
    if (isActive) {
      return 'w-[calc(100%-1rem)] mx-2 px-3 py-2.5 rounded-lg flex items-center justify-between text-[13.5px] font-medium transition-colors cursor-pointer border border-white/45 text-white';
    }

    return 'w-[calc(100%-1rem)] mx-2 px-3 py-2.5 rounded-lg flex items-center justify-between text-[13.5px] font-medium transition-colors cursor-pointer text-[#CBD5E1] hover:text-white hover:bg-white/5';
  };

  // Helper styles for standard standalone NavLinks
  const getNavLinkClasses = (isActive: boolean) => {
    if (isCollapsed) {
      return `w-full flex items-center justify-center p-2.5 rounded-lg transition-colors ${
        isActive
          ? 'bg-gradient-to-r from-[#5B46F6] to-[#6D5DFB] text-white shadow-sm'
          : 'text-[#CBD5E1] hover:text-white hover:bg-white/5'
      }`;
    }

    return `w-[calc(100%-1rem)] mx-2 px-3 py-2.5 rounded-lg flex items-center justify-between text-[13.5px] font-medium transition-colors ${
      isActive
        ? 'bg-gradient-to-r from-[#5B46F6] to-[#6D5DFB] text-white shadow-sm'
        : 'text-[#CBD5E1] hover:text-white hover:bg-white/5'
    }`;
  };

  const [switchError, setSwitchError] = useState<string | null>(null);

  const handleSwitchUser = (targetUser: CompanyStaffUser) => {
    const res = switchUser(targetUser.id);
    if (!res.success) {
      setSwitchError(res.error || 'Cannot switch to this user');
      setTimeout(() => setSwitchError(null), 3500);
      return;
    }
    setProfileMenuOpen(false);
    setSwitchError(null);
    setLeadsOpen(false);
    setQuotationsOpen(false);
    setBookingsOpen(false);
    setRemindersOpen(false);
    setCustomersOpen(false);
    setVendorsOpen(false);
    setMasterDataOpen(false);
    setUsersOpen(false);
    setSettingsOpen(false);

    if (!canAccessRoute(location.pathname)) {
      navigate('/dashboard');
    }
  };

  const initial = displayName.charAt(0).toUpperCase() || (isAdmin ? 'H' : 'V');

  const handleLogout = () => {
    setProfileMenuOpen(false);
    logout();
    navigate('/login');
  };

  const handleSidebarCreateQuotation = () => {
    const saved = getSavedBuilderMode();
    if (saved) {
      navigate(`/quotations/new?builder=${saved}`);
    } else {
      setIsQuotationsBuilderModalOpen(true);
    }
  };

  return (
    <aside
      className={`h-screen bg-[#0F1429] dark:bg-[#0B0F1F] text-[#9BA5C4] flex flex-col flex-shrink-0 transition-all duration-300 select-none z-30 border-r border-[#1B223C] dark:border-[#1E253D] ${
        isCollapsed ? 'w-[72px]' : 'w-[240px]'
      }`}
    >
      {/* Brand Header */}
      <div className="h-16 flex items-center px-3.5 border-b border-white/10">
        <SkyraLogo variant="header" collapsed={isCollapsed} />
      </div>

      {/* Navigation Sections */}
      <div className="flex-1 overflow-y-auto overflow-x-hidden py-2 space-y-4 text-[13px] scrollbar-thin scrollbar-thumb-slate-800">
        {/* GROUP: Overview */}
        <div>
          {!isCollapsed && (
            <div className="text-[10.5px] font-semibold uppercase tracking-wider text-[#6E7A9C] px-4 mt-2 mb-1.5">
              OVERVIEW
            </div>
          )}
          <div className="space-y-0.5">
            <NavLink
              to="/dashboard"
              title="Dashboard"
              className={({ isActive }) => getNavLinkClasses(isActive)}
            >
              <div className="flex items-center gap-3">
                <LayoutGrid className="w-4 h-4 shrink-0" />
                {!isCollapsed && <span>Dashboard</span>}
              </div>
            </NavLink>
          </div>
        </div>

        {/* GROUP: Sales */}
        <div>
          {!isCollapsed && (
            <div className="text-[10.5px] font-semibold uppercase tracking-wider text-[#6E7A9C] px-4 mt-5 mb-1.5">
              SALES
            </div>
          )}
          <div className="space-y-0.5">
            {/* Leads Accordion */}
            <div>
              <button
                type="button"
                onClick={() => {
                  if (isCollapsed) {
                    navigate('/leads');
                  } else {
                    setLeadsOpen((prev) => !prev);
                  }
                }}
                className={getParentItemClasses(isLeadsActive, leadsOpen)}
                title="Leads"
              >
                <div className="flex items-center gap-3">
                  <Users className="w-4 h-4 shrink-0" />
                  {!isCollapsed && <span>Leads</span>}
                </div>
                {!isCollapsed && (
                  leadsOpen ? (
                    <ChevronDown className="w-3.5 h-3.5 text-white/80 shrink-0" />
                  ) : (
                    <ChevronRight className={`w-3.5 h-3.5 shrink-0 ${isLeadsActive ? 'text-white/80' : 'text-[#8E98B8]'}`} />
                  )
                )}
              </button>

              {/* Nested Leads Sub-Items */}
              {!isCollapsed && leadsOpen && (
                <div className="ml-5 pl-2.5 border-l border-white/15 space-y-1 mt-1 mr-2">
                  <NavLink
                    to="/leads"
                    end
                    className={({ isActive }) =>
                      `block text-[12.5px] px-3 py-1.5 rounded-lg transition-colors ${
                        isActive
                          ? 'bg-white/10 text-white font-medium'
                          : 'text-[#9BA5C4] hover:text-white hover:bg-white/5'
                      }`
                    }
                  >
                    All Leads
                  </NavLink>
                  <NavLink
                    to="/leads/new"
                    className={({ isActive }) =>
                      `block text-[12.5px] px-3 py-1.5 rounded-lg transition-colors ${
                        isActive
                          ? 'bg-white/10 text-white font-medium'
                          : 'text-[#9BA5C4] hover:text-white hover:bg-white/5'
                      }`
                    }
                  >
                    Add New Lead
                  </NavLink>
                </div>
              )}
            </div>

            {/* Quotations Accordion */}
            <div>
              <button
                type="button"
                onClick={() => {
                  if (isCollapsed) {
                    navigate('/quotations');
                  } else {
                    setQuotationsOpen((prev) => !prev);
                  }
                }}
                className={getParentItemClasses(isQuotationsActive, quotationsOpen)}
                title="Quotations"
              >
                <div className="flex items-center gap-3">
                  <FileText className="w-4 h-4 shrink-0" />
                  {!isCollapsed && <span>Quotations</span>}
                </div>
                {!isCollapsed && (
                  quotationsOpen ? (
                    <ChevronDown className="w-3.5 h-3.5 text-white/80 shrink-0" />
                  ) : (
                    <ChevronRight className={`w-3.5 h-3.5 shrink-0 ${isQuotationsActive ? 'text-white/80' : 'text-[#8E98B8]'}`} />
                  )
                )}
              </button>

              {/* Nested Quotations Sub-Items */}
              {!isCollapsed && quotationsOpen && (
                <div className="ml-5 pl-2.5 border-l border-white/15 space-y-1 mt-1 mr-2">
                  <NavLink
                    to="/quotations"
                    end
                    className={({ isActive }) =>
                      `block text-[12.5px] px-3 py-1.5 rounded-lg transition-colors ${
                        isActive || location.pathname === '/quotations/list'
                          ? 'bg-white/10 text-white font-medium'
                          : 'text-[#9BA5C4] hover:text-white hover:bg-white/5'
                      }`
                    }
                  >
                    All Quotations
                  </NavLink>
                  {(isAdmin || hasPermission('quote_create')) && (
                    <button
                      type="button"
                      onClick={handleSidebarCreateQuotation}
                      className={`w-full text-left block text-[12.5px] px-3 py-1.5 rounded-lg transition-colors cursor-pointer ${
                        location.pathname === '/quotations/new'
                          ? 'bg-white/10 text-white font-medium'
                          : 'text-[#9BA5C4] hover:text-white hover:bg-white/5'
                      }`}
                    >
                      Create Quotation
                    </button>
                  )}
                  {(isAdmin || hasPermission('quote_templates_list')) && (
                    <NavLink
                      to="/quotations/templates"
                      className={({ isActive }) =>
                        `block text-[12.5px] px-3 py-1.5 rounded-lg transition-colors ${
                          isActive
                            ? 'bg-white/10 text-white font-medium'
                            : 'text-[#9BA5C4] hover:text-white hover:bg-white/5'
                        }`
                      }
                    >
                      Quotation Templates
                    </NavLink>
                  )}
                </div>
              )}
            </div>

            {/* Bookings Accordion */}
            <div>
              <button
                type="button"
                onClick={() => {
                  if (isCollapsed) {
                    navigate('/bookings');
                  } else {
                    setBookingsOpen((prev) => !prev);
                  }
                }}
                className={getParentItemClasses(isBookingsActive, bookingsOpen)}
                title="Bookings"
              >
                <div className="flex items-center gap-3">
                  <CalendarCheck className="w-4 h-4 shrink-0" />
                  {!isCollapsed && <span>Bookings</span>}
                </div>
                {!isCollapsed && (
                  bookingsOpen ? (
                    <ChevronDown className="w-3.5 h-3.5 text-white/80 shrink-0" />
                  ) : (
                    <ChevronRight className={`w-3.5 h-3.5 shrink-0 ${isBookingsActive ? 'text-white/80' : 'text-[#8E98B8]'}`} />
                  )
                )}
              </button>

              {/* Nested Bookings Sub-Items */}
              {!isCollapsed && bookingsOpen && (
                <div className="ml-5 pl-2.5 border-l border-white/15 space-y-1 mt-1 mr-2">
                  <NavLink
                    to="/bookings"
                    end
                    className={({ isActive }) =>
                      `block text-[12.5px] px-3 py-1.5 rounded-lg transition-colors ${
                        isActive
                          ? 'bg-white/10 text-white font-medium'
                          : 'text-[#9BA5C4] hover:text-white hover:bg-white/5'
                      }`
                    }
                  >
                    All Bookings
                  </NavLink>
                  <NavLink
                    to="/bookings/new"
                    className={({ isActive }) =>
                      `block text-[12.5px] px-3 py-1.5 rounded-lg transition-colors ${
                        isActive
                          ? 'bg-white/10 text-white font-medium'
                          : 'text-[#9BA5C4] hover:text-white hover:bg-white/5'
                      }`
                    }
                  >
                    Add New Booking
                  </NavLink>
                  <NavLink
                    to="/bookings/payment-deadlines"
                    className={({ isActive }) =>
                      `block text-[12.5px] px-3 py-1.5 rounded-lg transition-colors ${
                        isActive
                          ? 'bg-white/10 text-white font-medium'
                          : 'text-[#9BA5C4] hover:text-white hover:bg-white/5'
                      }`
                    }
                  >
                    Payment Deadlines
                  </NavLink>
                </div>
              )}
            </div>

            {/* Reminders Accordion */}
            <div>
              <button
                type="button"
                onClick={() => {
                  if (isCollapsed) {
                    navigate('/reminders/my');
                  } else {
                    setRemindersOpen((prev) => !prev);
                  }
                }}
                className={getParentItemClasses(isRemindersParentActive, remindersOpen)}
                title="Reminders"
              >
                <div className="flex items-center gap-3">
                  <Bell className="w-4 h-4 shrink-0" />
                  {!isCollapsed && <span>Reminders</span>}
                </div>
                {!isCollapsed && (
                  <div className="flex items-center gap-2">
                    {activeRemindersCount > 0 && (
                      <span className="bg-[#EF4444] text-white text-[10.5px] font-bold px-1.5 py-0.5 rounded-full shadow-2xs">
                        {activeRemindersCount}
                      </span>
                    )}
                    {remindersOpen ? (
                      <ChevronDown className="w-3.5 h-3.5 text-white/80 shrink-0" />
                    ) : (
                      <ChevronRight
                        className={`w-3.5 h-3.5 shrink-0 ${
                          isRemindersParentActive ? 'text-white/80' : 'text-[#8E98B8]'
                        }`}
                      />
                    )}
                  </div>
                )}
              </button>

              {/* Nested Reminders Sub-Items */}
              {!isCollapsed && remindersOpen && (
                <div className="ml-5 pl-2.5 border-l border-white/15 space-y-1 mt-1 mr-2">
                  <NavLink
                    to="/reminders/my"
                    className={({ isActive }) =>
                      `block text-[12.5px] px-3 py-1.5 rounded-lg transition-colors ${
                        isActive || location.pathname === '/reminders'
                          ? 'bg-white/10 text-white font-medium'
                          : 'text-[#9BA5C4] hover:text-white hover:bg-white/5'
                      }`
                    }
                  >
                    My Reminders
                  </NavLink>
                  <NavLink
                    to="/reminders/bookings"
                    className={({ isActive }) =>
                      `block text-[12.5px] px-3 py-1.5 rounded-lg transition-colors ${
                        isActive
                          ? 'bg-white/10 text-white font-medium'
                          : 'text-[#9BA5C4] hover:text-white hover:bg-white/5'
                      }`
                    }
                  >
                    Booking Reminders
                  </NavLink>
                  <NavLink
                    to="/reminders/notifications"
                    className={({ isActive }) =>
                      `block text-[12.5px] px-3 py-1.5 rounded-lg transition-colors ${
                        isActive || location.pathname === '/notifications'
                          ? 'bg-white/10 text-white font-medium'
                          : 'text-[#9BA5C4] hover:text-white hover:bg-white/5'
                      }`
                    }
                  >
                    Notifications
                  </NavLink>
                  {isAdmin && (
                    <NavLink
                      to="/reminders/settings"
                      className={({ isActive }) =>
                        `block text-[12.5px] px-3 py-1.5 rounded-lg transition-colors ${
                          isActive
                            ? 'bg-white/10 text-white font-medium'
                            : 'text-[#9BA5C4] hover:text-white hover:bg-white/5'
                        }`
                      }
                    >
                      Notification Settings
                    </NavLink>
                  )}
                </div>
              )}
            </div>

            {/* Chats */}
            {hasPermission('chats_access') && (
              <NavLink
                to="/chats"
                title="Chats"
                className={({ isActive }) => getNavLinkClasses(isActive)}
              >
                <div className="flex items-center gap-3">
                  <MessageSquare className="w-4 h-4 shrink-0" />
                  {!isCollapsed && <span>Chats</span>}
                </div>
              </NavLink>
            )}
          </div>
        </div>

        {/* GROUP: Contacts */}
        <div>
          {!isCollapsed && (
            <div className="text-[10.5px] font-semibold uppercase tracking-wider text-[#6E7A9C] px-4 mt-5 mb-1.5">
              CONTACTS
            </div>
          )}
          <div className="space-y-0.5">
            {/* Customers Accordion */}
            <div>
              <button
                type="button"
                onClick={() => {
                  if (isCollapsed) {
                    navigate('/customers');
                  } else {
                    setCustomersOpen((prev) => !prev);
                  }
                }}
                className={getParentItemClasses(isCustomersActive, customersOpen)}
                title="Customers"
              >
                <div className="flex items-center gap-3">
                  <Handshake className="w-4 h-4 shrink-0" />
                  {!isCollapsed && <span>Customers</span>}
                </div>
                {!isCollapsed && (
                  customersOpen ? (
                    <ChevronDown className="w-3.5 h-3.5 text-white/80 shrink-0" />
                  ) : (
                    <ChevronRight className={`w-3.5 h-3.5 shrink-0 ${isCustomersActive ? 'text-white/80' : 'text-[#8E98B8]'}`} />
                  )
                )}
              </button>

              {/* Nested Customers Sub-Items */}
              {!isCollapsed && customersOpen && (
                <div className="ml-5 pl-2.5 border-l border-white/15 space-y-1 mt-1 mr-2">
                  <NavLink
                    to="/customers"
                    end
                    className={() => {
                      const isAllActive = location.pathname === '/customers' && !location.search.includes('new=true');
                      return `block text-[12.5px] px-3 py-1.5 rounded-lg transition-colors ${
                        isAllActive
                          ? 'bg-white/10 text-white font-medium'
                          : 'text-[#9BA5C4] hover:text-white hover:bg-white/5'
                      }`;
                    }}
                  >
                    All Customers
                  </NavLink>
                  <NavLink
                    to="/customers?new=true"
                    className={() => {
                      const isNewActive = location.pathname === '/customers' && location.search.includes('new=true');
                      return `block text-[12.5px] px-3 py-1.5 rounded-lg transition-colors ${
                        isNewActive
                          ? 'bg-white/10 text-white font-medium'
                          : 'text-[#9BA5C4] hover:text-white hover:bg-white/5'
                      }`;
                    }}
                  >
                    Add New Customer
                  </NavLink>
                </div>
              )}
            </div>

            {/* Vendors Accordion */}
            {(isAdmin || hasPermission('vendors_list')) && (
              <div>
                <button
                  type="button"
                  onClick={() => {
                    if (isCollapsed) {
                      navigate('/vendors');
                    } else {
                      setVendorsOpen((prev) => !prev);
                    }
                  }}
                  className={getParentItemClasses(isVendorsActive, vendorsOpen)}
                  title="Vendors"
                >
                  <div className="flex items-center gap-3">
                    <Store className="w-4 h-4 shrink-0" />
                    {!isCollapsed && <span>Vendors</span>}
                  </div>
                  {!isCollapsed && (
                    vendorsOpen ? (
                      <ChevronDown className="w-3.5 h-3.5 text-white/80 shrink-0" />
                    ) : (
                      <ChevronRight className={`w-3.5 h-3.5 shrink-0 ${isVendorsActive ? 'text-white/80' : 'text-[#8E98B8]'}`} />
                    )
                  )}
                </button>

                {/* Nested Vendors Sub-Items */}
                {!isCollapsed && vendorsOpen && (
                  <div className="ml-5 pl-2.5 border-l border-white/15 space-y-1 mt-1 mr-2">
                    <NavLink
                      to="/vendors"
                      end
                      className={() => {
                        const isAllActive = location.pathname === '/vendors' && !location.search.includes('new=true');
                        return `block text-[12.5px] px-3 py-1.5 rounded-lg transition-colors ${
                          isAllActive
                            ? 'bg-white/10 text-white font-medium'
                            : 'text-[#9BA5C4] hover:text-white hover:bg-white/5'
                        }`;
                      }}
                    >
                      All Vendors
                    </NavLink>
                    <NavLink
                      to="/vendors?new=true"
                      className={() => {
                        const isNewActive = location.pathname === '/vendors' && location.search.includes('new=true');
                        return `block text-[12.5px] px-3 py-1.5 rounded-lg transition-colors ${
                          isNewActive
                            ? 'bg-white/10 text-white font-medium'
                            : 'text-[#9BA5C4] hover:text-white hover:bg-white/5'
                        }`;
                      }}
                    >
                      Add New Vendor
                    </NavLink>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* GROUP: Masters */}
        {(isAdmin || hasPermission('master_city_list') || hasPermission('master_dest_list') || hasPermission('master_pdf_cover_list') || hasPermission('master_guest_review_list')) && (
          <div>
            {!isCollapsed && (
              <div className="text-[10.5px] font-semibold uppercase tracking-wider text-[#6E7A9C] px-4 mt-5 mb-1.5">
                MASTERS
              </div>
            )}
            <div className="space-y-0.5">
              {/* Master Data Accordion */}
              <div>
                <button
                  type="button"
                  onClick={() => {
                    if (isCollapsed) {
                      navigate('/masters/cities');
                    } else {
                      setMasterDataOpen((prev) => !prev);
                    }
                  }}
                  className={getParentItemClasses(isMasterDataActive, masterDataOpen)}
                  title="Master Data"
                >
                  <div className="flex items-center gap-3">
                    <BookOpen className="w-4 h-4 shrink-0" />
                    {!isCollapsed && <span>Master Data</span>}
                  </div>
                  {!isCollapsed && (
                    masterDataOpen ? (
                      <ChevronDown className="w-3.5 h-3.5 text-white/80 shrink-0" />
                    ) : (
                      <ChevronRight className={`w-3.5 h-3.5 shrink-0 ${isMasterDataActive ? 'text-white/80' : 'text-[#8E98B8]'}`} />
                    )
                  )}
                </button>

                {/* Nested Master Data Sub-Items (10 items) */}
                {!isCollapsed && masterDataOpen && (
                  <div className="ml-5 pl-2.5 border-l border-white/15 space-y-1 mt-1 mr-2">
                    <NavLink
                      to="/masters/cities"
                      className={({ isActive }) =>
                        `block text-[12.5px] px-3 py-1.5 rounded-lg transition-colors ${
                          isActive
                            ? 'bg-white/10 text-white font-medium'
                            : 'text-[#9BA5C4] hover:text-white hover:bg-white/5'
                        }`
                      }
                    >
                      Cities
                    </NavLink>
                    <NavLink
                      to="/masters/destinations"
                      className={({ isActive }) =>
                        `block text-[12.5px] px-3 py-1.5 rounded-lg transition-colors ${
                          isActive
                            ? 'bg-white/10 text-white font-medium'
                            : 'text-[#9BA5C4] hover:text-white hover:bg-white/5'
                        }`
                      }
                    >
                      Destinations
                    </NavLink>
                    <NavLink
                      to="/masters/hotels"
                      className={({ isActive }) =>
                        `block text-[12.5px] px-3 py-1.5 rounded-lg transition-colors ${
                          isActive
                            ? 'bg-white/10 text-white font-medium'
                            : 'text-[#9BA5C4] hover:text-white hover:bg-white/5'
                        }`
                      }
                    >
                      Hotels
                    </NavLink>
                    <NavLink
                      to="/masters/airlines"
                      className={({ isActive }) =>
                        `block text-[12.5px] px-3 py-1.5 rounded-lg transition-colors ${
                          isActive
                            ? 'bg-white/10 text-white font-medium'
                            : 'text-[#9BA5C4] hover:text-white hover:bg-white/5'
                        }`
                      }
                    >
                      Airlines
                    </NavLink>
                    <NavLink
                      to="/masters/cruises"
                      className={({ isActive }) =>
                        `block text-[12.5px] px-3 py-1.5 rounded-lg transition-colors ${
                          isActive
                            ? 'bg-white/10 text-white font-medium'
                            : 'text-[#9BA5C4] hover:text-white hover:bg-white/5'
                        }`
                      }
                    >
                      Cruises
                    </NavLink>
                    <NavLink
                      to="/masters/vehicles"
                      className={({ isActive }) =>
                        `block text-[12.5px] px-3 py-1.5 rounded-lg transition-colors ${
                          isActive
                            ? 'bg-white/10 text-white font-medium'
                            : 'text-[#9BA5C4] hover:text-white hover:bg-white/5'
                        }`
                      }
                    >
                      Vehicles
                    </NavLink>
                    <NavLink
                      to="/masters/sightseeing"
                      className={({ isActive }) =>
                        `block text-[12.5px] px-3 py-1.5 rounded-lg transition-colors ${
                          isActive
                            ? 'bg-white/10 text-white font-medium'
                            : 'text-[#9BA5C4] hover:text-white hover:bg-white/5'
                        }`
                      }
                    >
                      Sightseeing
                    </NavLink>
                    <NavLink
                      to="/masters/addons"
                      className={({ isActive }) =>
                        `block text-[12.5px] px-3 py-1.5 rounded-lg transition-colors ${
                          isActive
                            ? 'bg-white/10 text-white font-medium'
                            : 'text-[#9BA5C4] hover:text-white hover:bg-white/5'
                        }`
                      }
                    >
                      Add-on Services
                    </NavLink>
                    <NavLink
                      to="/masters/visa-types"
                      className={({ isActive }) =>
                        `block text-[12.5px] px-3 py-1.5 rounded-lg transition-colors ${
                          isActive
                            ? 'bg-white/10 text-white font-medium'
                            : 'text-[#9BA5C4] hover:text-white hover:bg-white/5'
                        }`
                      }
                    >
                      Visa Types
                    </NavLink>
                    <NavLink
                      to="/masters/testimonials"
                      className={({ isActive }) =>
                        `block text-[12.5px] px-3 py-1.5 rounded-lg transition-colors ${
                          isActive
                            ? 'bg-white/10 text-white font-medium'
                            : 'text-[#9BA5C4] hover:text-white hover:bg-white/5'
                        }`
                      }
                    >
                      Testimonials
                    </NavLink>
                    {(isAdmin || hasPermission('master_guest_review_list') || hasPermission('master_testimonial_view')) && (
                      <NavLink
                        to="/masters/guest-reviews"
                        className={({ isActive }) =>
                          `flex items-center gap-2 text-[12.5px] px-3 py-1.5 rounded-lg transition-colors ${
                            isActive
                              ? 'bg-white/10 text-white font-medium'
                              : 'text-[#9BA5C4] hover:text-white hover:bg-white/5'
                          }`
                        }
                      >
                        <Star className="w-3.5 h-3.5 shrink-0" />
                        <span>Guest Reviews</span>
                      </NavLink>
                    )}
                    {(isAdmin || hasPermission('master_pdf_cover_list')) && (
                      <NavLink
                        to="/masters/pdf-cover-photos"
                        className={({ isActive }) =>
                          `flex items-center gap-2 text-[12.5px] px-3 py-1.5 rounded-lg transition-colors ${
                            isActive
                              ? 'bg-white/10 text-white font-medium'
                              : 'text-[#9BA5C4] hover:text-white hover:bg-white/5'
                          }`
                        }
                      >
                        <ImageIcon className="w-3.5 h-3.5 shrink-0" />
                        <span>PDF Cover Photos</span>
                      </NavLink>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* GROUP: Admin */}
        {(isAdmin || hasPermission('users_list') || hasPermission('reports_sales') || hasPermission('settings_email')) && (
          <div>
            {!isCollapsed && (
              <div className="text-[10.5px] font-semibold uppercase tracking-wider text-[#6E7A9C] px-4 mt-5 mb-1.5">
                ADMIN
              </div>
            )}
            <div className="space-y-0.5">
              {/* 1. Reports */}
              {(isAdmin || hasPermission('reports_sales')) && (
                <NavLink
                  to="/reports"
                  title="Reports"
                  className={({ isActive }) => getNavLinkClasses(isActive)}
                >
                  <div className="flex items-center gap-3">
                    <BarChart2 className="w-4 h-4 shrink-0" />
                    {!isCollapsed && <span>Reports</span>}
                  </div>
                </NavLink>
              )}

              {/* 2. Users Accordion */}
              {(isAdmin || hasPermission('users_list')) && (
                <div>
                  <button
                    type="button"
                    onClick={() => {
                      if (isCollapsed) {
                        navigate('/users');
                      } else {
                        setUsersOpen((prev) => !prev);
                      }
                    }}
                    className={getParentItemClasses(isUsersActive, usersOpen)}
                    title="Users"
                  >
                    <div className="flex items-center gap-3">
                      <Users className="w-4 h-4 shrink-0" />
                      {!isCollapsed && <span>Users</span>}
                    </div>
                    {!isCollapsed && (
                      usersOpen ? (
                        <ChevronDown className="w-3.5 h-3.5 text-white/80 shrink-0" />
                      ) : (
                        <ChevronRight className={`w-3.5 h-3.5 shrink-0 ${isUsersActive ? 'text-white/80' : 'text-[#8E98B8]'}`} />
                      )
                    )}
                  </button>

                  {!isCollapsed && usersOpen && (
                    <div className="ml-5 pl-2.5 border-l border-white/15 space-y-1 mt-1 mr-2">
                      <NavLink
                        to="/users"
                        end
                        className={({ isActive }) =>
                          `block text-[12.5px] px-3 py-1.5 rounded-lg transition-colors ${
                            isActive
                              ? 'bg-white/10 text-white font-medium'
                              : 'text-[#9BA5C4] hover:text-white hover:bg-white/5'
                          }`
                        }
                      >
                        All Users
                      </NavLink>
                      <NavLink
                        to="/users/new"
                        className={({ isActive }) =>
                          `block text-[12.5px] px-3 py-1.5 rounded-lg transition-colors ${
                            isActive
                              ? 'bg-white/10 text-white font-medium'
                              : 'text-[#9BA5C4] hover:text-white hover:bg-white/5'
                          }`
                        }
                      >
                        Create User
                      </NavLink>
                      <NavLink
                        to="/users/permissions"
                        className={({ isActive }) =>
                          `block text-[12.5px] px-3 py-1.5 rounded-lg transition-colors ${
                            isActive
                              ? 'bg-white/10 text-white font-medium'
                              : 'text-[#9BA5C4] hover:text-white hover:bg-white/5'
                          }`
                        }
                      >
                        User Permissions
                      </NavLink>
                      <NavLink
                        to="/users/permission-templates"
                        className={({ isActive }) =>
                          `block text-[12.5px] px-3 py-1.5 rounded-lg transition-colors ${
                            isActive
                              ? 'bg-white/10 text-white font-medium'
                              : 'text-[#9BA5C4] hover:text-white hover:bg-white/5'
                          }`
                        }
                      >
                        Permission Templates
                      </NavLink>
                    </div>
                  )}
                </div>
              )}

              {/* 3. Settings Accordion */}
              {(isAdmin || hasPermission('settings_email')) && (
                <div>
                  <button
                    type="button"
                    onClick={() => {
                      if (isCollapsed) {
                        navigate('/settings/email');
                      } else {
                        setSettingsOpen((prev) => !prev);
                      }
                    }}
                    className={getParentItemClasses(isSettingsActive, settingsOpen)}
                    title="Settings"
                  >
                    <div className="flex items-center gap-3">
                      <Settings className="w-4 h-4 shrink-0" />
                      {!isCollapsed && <span>Settings</span>}
                    </div>
                    {!isCollapsed && (
                      settingsOpen ? (
                        <ChevronDown className="w-3.5 h-3.5 text-white/80 shrink-0" />
                      ) : (
                        <ChevronRight className={`w-3.5 h-3.5 shrink-0 ${isSettingsActive ? 'text-white/80' : 'text-[#8E98B8]'}`} />
                      )
                    )}
                  </button>

                  {!isCollapsed && settingsOpen && (
                    <div className="ml-5 pl-2.5 border-l border-white/15 space-y-1 mt-1 mr-2">
                      <NavLink
                        to="/settings/email"
                        className={({ isActive }) =>
                          `block text-[12.5px] px-3 py-1.5 rounded-lg transition-colors ${
                            isActive
                              ? 'bg-white/10 text-white font-medium'
                              : 'text-[#9BA5C4] hover:text-white hover:bg-white/5'
                          }`
                        }
                      >
                        Email Configuration
                      </NavLink>
                      <NavLink
                        to="/settings/whatsapp"
                        className={({ isActive }) =>
                          `block text-[12.5px] px-3 py-1.5 rounded-lg transition-colors ${
                            isActive
                              ? 'bg-white/10 text-white font-medium'
                              : 'text-[#9BA5C4] hover:text-white hover:bg-white/5'
                          }`
                        }
                      >
                        WhatsApp Settings
                      </NavLink>
                    </div>
                  )}
                </div>
              )}

              {/* 4. Company Profile */}
              {isAdmin && (
                <NavLink
                  to="/company-profile"
                  title="Company Profile"
                  className={({ isActive }) => getNavLinkClasses(isActive)}
                >
                  <div className="flex items-center gap-3">
                    <Building2 className="w-4 h-4 shrink-0" />
                    {!isCollapsed && <span>Company Profile</span>}
                  </div>
                </NavLink>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Bottom User Profile Trigger & Floating Account Popover */}
      <div className="mt-auto p-3 border-t border-white/10 relative">
        <button
          ref={triggerRef}
          type="button"
          onClick={() => setProfileMenuOpen((prev) => !prev)}
          className={`w-full rounded-xl bg-[#161D36] hover:bg-[#1C2442] border border-white/10 p-2.5 flex items-center justify-between gap-2.5 transition-colors cursor-pointer text-left ${
            isCollapsed ? 'justify-center p-2' : ''
          }`}
          title={`${displayName} (${displayRole})`}
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-full bg-gradient-to-br from-[#6366F1] to-[#38BDF8] text-white font-semibold text-[13.5px] flex items-center justify-center shrink-0 shadow-xs">
              {initial}
            </div>
            {!isCollapsed && (
              <div className="min-w-0">
                <p className="text-white font-semibold text-[13.5px] leading-tight truncate">
                  {displayName}
                </p>
                <p className="text-[#8E98B8] text-[11.5px] mt-0.5 truncate">
                  {displayRole}
                </p>
              </div>
            )}
          </div>
          {!isCollapsed && (
            <ChevronsUpDown className="w-4 h-4 text-[#8E98B8] shrink-0" />
          )}
        </button>

        {/* Floating Account, Theme & Logout Popover */}
        {profileMenuOpen && (
          <div
            ref={popoverRef}
            className={`fixed bottom-3 z-50 w-[260px] ${
              isCollapsed ? 'left-[80px]' : 'left-[248px]'
            } bg-white dark:bg-[#161C30] rounded-2xl border border-[#E2E8F0] dark:border-[#26304D] shadow-[0_12px_32px_rgba(15,23,42,0.12)] dark:shadow-[0_16px_40px_rgba(0,0,0,0.5)] overflow-hidden animate-in fade-in zoom-in-95 duration-100 text-left`}
          >
            {/* Section 1 — User Header */}
            <div className="p-3.5 flex items-center gap-3 border-b border-[#F1F5F9] dark:border-[#232C47]">
              <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#6366F1] to-[#38BDF8] text-white font-semibold text-[15px] flex items-center justify-center shrink-0 shadow-xs">
                {initial}
              </div>
              <div className="min-w-0">
                <h4 className="text-[14px] font-bold text-[#1E293B] dark:text-white leading-tight truncate">
                  {displayName}
                </h4>
                <p className="text-[11.5px] text-[#64748B] dark:text-[#8E98B8] mt-0.5 truncate">
                  {userEmail || 'info@skyraholidays.com'}
                </p>
                <div className="mt-1 inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10.5px] font-semibold bg-[#EEF2FF] dark:bg-[#1E2642] text-[#5B46F6] dark:text-[#818CF8]">
                  <span>{displayRole}</span>
                </div>
              </div>
            </div>

            {/* Error Banner inside Popover if switch blocked */}
            {switchError && (
              <div className="mx-2.5 my-2 p-2 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 text-amber-700 dark:text-amber-300 text-[11.5px] leading-snug flex items-start gap-1.5 animate-in fade-in">
                <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-0.5 text-amber-600" />
                <span>{switchError}</span>
              </div>
            )}

            {/* Section 2 — Switch User list */}
            <div className="py-2 px-2 border-b border-[#F1F5F9] dark:border-[#232C47]">
              <div className="px-2 py-1 text-[11px] font-bold uppercase tracking-wider text-[#64748B] dark:text-[#8E98B8] flex items-center justify-between">
                <span>Switch User</span>
                <span className="text-[10px] lowercase font-normal opacity-70">1-click test</span>
              </div>
              <div className="max-h-[160px] overflow-y-auto space-y-0.5 pr-0.5 scrollbar-thin">
                {users.map((u) => {
                  const isCurrent =
                    u.username.toLowerCase() === authUser?.username.toLowerCase() ||
                    u.id === currentUser?.id;
                  const isInactive = u.status === 'Inactive';
                  const uInitial = u.name.charAt(0).toUpperCase() || 'U';

                  return (
                    <button
                      key={u.id}
                      type="button"
                      onClick={() => handleSwitchUser(u)}
                      className={`w-full px-2.5 py-1.5 rounded-xl flex items-center justify-between gap-2 text-left transition cursor-pointer ${
                        isCurrent
                          ? 'bg-[#EEF2FF] dark:bg-[#1E2642] text-[#5B46F6] dark:text-[#818CF8]'
                          : isInactive
                          ? 'opacity-50 hover:bg-slate-50 dark:hover:bg-[#1E2235]'
                          : 'hover:bg-slate-50 dark:hover:bg-[#1C233B] text-[#334155] dark:text-[#CBD5E1]'
                      }`}
                      title={isInactive ? `${u.name} (Deactivated by Admin)` : `Switch to ${u.name}`}
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <div
                          className={`w-6 h-6 rounded-full flex items-center justify-center text-[10.5px] font-bold shrink-0 ${
                            u.role === 'Agency Admin' || u.role === 'Company Admin'
                              ? 'bg-amber-500/20 text-amber-500'
                              : 'bg-sky-500/20 text-sky-500'
                          }`}
                        >
                          {uInitial}
                        </div>
                        <div className="min-w-0">
                          <p className="text-[12px] font-semibold leading-tight truncate">
                            {u.name}
                          </p>
                          <p className="text-[10px] text-[#64748B] dark:text-[#8E98B8] truncate">
                            {u.role === 'Agency Admin' ? 'Admin' : u.role}
                            {isInactive && ' · Deactivated'}
                          </p>
                        </div>
                      </div>

                      {isCurrent && (
                        <Check className="w-3.5 h-3.5 text-[#5B46F6] dark:text-[#818CF8] shrink-0" />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Section 3 — Theme Switcher */}
            <div className="py-2 px-2 border-b border-[#F1F5F9] dark:border-[#232C47]">
              <div className="px-2 py-1 text-[11px] font-bold uppercase tracking-wider text-[#64748B] dark:text-[#8E98B8]">
                Theme
              </div>
              {/* Option 1: Light */}
              <button
                type="button"
                onClick={() => setTheme('light')}
                className="w-full px-2.5 py-1.5 rounded-xl hover:bg-slate-50 dark:hover:bg-[#202945] flex items-center gap-2 text-[12.5px] text-[#334155] dark:text-[#E2E8F0] transition-colors cursor-pointer text-left"
              >
                <div className="w-2 flex items-center justify-center shrink-0">
                  {theme === 'light' && (
                    <span className="w-1.5 h-1.5 rounded-full bg-[#0F172A] dark:bg-white" />
                  )}
                </div>
                <Sun className="w-3.5 h-3.5 text-[#475569] dark:text-[#94A3B8]" />
                <span>Light</span>
              </button>

              {/* Option 2: Dark */}
              <button
                type="button"
                onClick={() => setTheme('dark')}
                className="w-full px-2.5 py-1.5 rounded-xl hover:bg-slate-50 dark:hover:bg-[#202945] flex items-center gap-2 text-[12.5px] text-[#334155] dark:text-[#E2E8F0] transition-colors cursor-pointer text-left"
              >
                <div className="w-2 flex items-center justify-center shrink-0">
                  {theme === 'dark' && (
                    <span className="w-1.5 h-1.5 rounded-full bg-[#0F172A] dark:bg-white" />
                  )}
                </div>
                <Moon className="w-3.5 h-3.5 text-[#475569] dark:text-[#94A3B8]" />
                <span>Dark</span>
              </button>

              {/* Option 3: System */}
              <button
                type="button"
                onClick={() => setTheme('system')}
                className="w-full px-2.5 py-1.5 rounded-xl hover:bg-slate-50 dark:hover:bg-[#202945] flex items-center gap-2 text-[12.5px] text-[#334155] dark:text-[#E2E8F0] transition-colors cursor-pointer text-left"
              >
                <div className="w-2 flex items-center justify-center shrink-0">
                  {theme === 'system' && (
                    <span className="w-1.5 h-1.5 rounded-full bg-[#0F172A] dark:bg-white" />
                  )}
                </div>
                <Monitor className="w-3.5 h-3.5 text-[#475569] dark:text-[#94A3B8]" />
                <span>System</span>
              </button>
            </div>

            {/* Section 4 — Logout Action */}
            <div className="p-2">
              <button
                type="button"
                onClick={handleLogout}
                className="w-full px-2.5 py-2 rounded-xl hover:bg-red-50 dark:hover:bg-[#2A1924] flex items-center gap-2 text-[#EF4444] dark:text-[#F87171] text-[13px] font-medium transition-colors cursor-pointer text-left"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Log out</span>
              </button>
            </div>
          </div>
        )}
      </div>
      <BuilderChooserModal
        isOpen={isQuotationsBuilderModalOpen}
        onClose={() => setIsQuotationsBuilderModalOpen(false)}
        onConfirm={(mode) => {
          setIsQuotationsBuilderModalOpen(false);
          navigate(`/quotations/new?builder=${mode}`);
        }}
        initialMode="smart"
      />
    </aside>
  );
};

export default Sidebar;
