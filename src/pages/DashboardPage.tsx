import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  Users,
  CheckCircle,
  CreditCard,
  TrendingUp,
  Undo2,
  Percent,
  Flame,
  Target,
  PieChart,
  MapPin,
  Trophy,
  Calendar,
  Plane,
  CheckCircle2,
  ArrowRight,
  Filter,
  UserCheck,
  CalendarCheck,
  ShieldCheck,
  Layers,
  Crown,
  Building2,
  UserPlus,
  History,
  Plus,
} from 'lucide-react';
import { useQuotation } from '@/context/QuotationContext';
import { formatINR } from '@/lib/utils';
import { SKYRA_DEFAULT_LOGO } from '@/components/common/SkyraLogo';
import { handleImageFallbackError } from '@/utils/crmImageRegistry';

export type PeriodType = 'Yearly' | 'Monthly' | 'Quarterly' | 'Custom';

const SOURCE_COLORS = [
  '#5B46F6',
  '#EC4899',
  '#EF4444',
  '#F59E0B',
  '#10B981',
  '#06B6D4',
  '#8B5CF6',
  '#F97316',
  '#14B8A6',
];

const DEST_GRADIENTS = [
  'from-[#0284C7] to-[#38BDF8]',
  'from-[#6366F1] to-[#818CF8]',
  'from-[#059669] to-[#34D399]',
  'from-[#D97706] to-[#FBBF24]',
  'from-[#DC2626] to-[#F87171]',
  'from-[#7C3AED] to-[#A78BFA]',
  'from-[#0D9488] to-[#2DD4BF]',
  'from-[#2563EB] to-[#60A5FA]',
];

export const DashboardPage: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const {
    authUser,
    leads,
    quotations,
    bookings,
    customers,
    vendors,
    leadReminders,
    staffUsers,
    leadLogs,
    companyProfile,
  } = useQuotation();

  const [activeTab, setActiveTab] = useState<'analytics' | 'operations'>('analytics');
  const [selectedPeriod, setSelectedPeriod] = useState<PeriodType>('Yearly');
  const [customStartDate, setCustomStartDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [customEndDate, setCustomEndDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [customToast, setCustomToast] = useState<string | null>(null);
  const [hoveredDest, setHoveredDest] = useState<{ name: string; count: number } | null>(null);

  useEffect(() => {
    if (location.state?.accessDenied) {
      setCustomToast('Access Denied: Admin privileges required');
      const timer = setTimeout(() => setCustomToast(null), 4000);
      return () => clearTimeout(timer);
    }
  }, [location.state]);

  const isAdmin =
    authUser?.role === 'Agency Admin' ||
    authUser?.role === 'Company Admin' ||
    (authUser?.role as any) === 'admin';

  const matchedUser = useMemo(() => {
    if (!authUser) return null;
    return (staffUsers || []).find(
      (u) =>
        u.username.toLowerCase() === authUser.username.toLowerCase() ||
        u.name.toLowerCase() === authUser.username.toLowerCase()
    );
  }, [authUser, staffUsers]);

  const displayName = matchedUser?.name || authUser?.username || (isAdmin ? 'Harish' : 'Venkay');

  const todayFormattedDate = useMemo(() => {
    return new Date().toLocaleDateString('en-GB', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
  }, []);

  const timeOfDayGreeting = useMemo(() => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning,';
    if (hour < 17) return 'Good afternoon,';
    return 'Good evening,';
  }, []);

  const periodMeta = useMemo(() => {
    switch (selectedPeriod) {
      case 'Monthly':
        return {
          periodLabel: new Date().toLocaleDateString('en-GB', { month: 'long', year: 'numeric' }),
          subTag: 'Monthly',
        };
      case 'Quarterly':
        return {
          periodLabel: `Current Quarter (${new Date().getFullYear()})`,
          subTag: 'Quarterly',
        };
      case 'Custom':
        return {
          periodLabel: `${customStartDate} - ${customEndDate}`,
          subTag: 'Custom',
        };
      case 'Yearly':
      default:
        return {
          periodLabel: `Financial Year ${new Date().getFullYear()} - ${new Date().getFullYear() + 1}`,
          subTag: 'Yearly',
        };
    }
  }, [selectedPeriod, customStartDate, customEndDate]);

  // Live Analytics Metrics (100% derived from context, safe when 0 records)
  const totalLeadsCount = leads.length;
  const convertedLeadsCount = useMemo(
    () =>
      leads.filter(
        (l) => l.isBooked || l.stage === 'Booking Confirmed' || l.status === 'Booked'
      ).length,
    [leads]
  );
  const hotLeadsCount = useMemo(
    () => leads.filter((l) => (l.temperature || l.type) === 'Hot').length,
    [leads]
  );
  const quotedOrBookedCount = useMemo(
    () =>
      leads.filter(
        (l) =>
          l.hasQuotation ||
          l.stage === 'Quotation Sent' ||
          l.stage === 'Proposal Sent' ||
          l.isBooked
      ).length,
    [leads]
  );

  const conversionRateValue =
    totalLeadsCount > 0 ? ((convertedLeadsCount / totalLeadsCount) * 100).toFixed(2) : '0.00';
  const winRateValue =
    quotedOrBookedCount > 0
      ? ((convertedLeadsCount / quotedOrBookedCount) * 100).toFixed(2)
      : '0.00';

  const totalRevenueNum = useMemo(
    () => bookings.reduce((sum, b) => sum + (b.totalPayable || b.customerAmount || 0), 0),
    [bookings]
  );
  const totalProfitsNum = useMemo(
    () => bookings.reduce((sum, b) => sum + (b.netProfit || 0), 0),
    [bookings]
  );
  const totalRefundsNum = useMemo(
    () =>
      bookings.reduce(
        (sum, b) => sum + (b.status === 'Cancelled' ? b.paidAmount || 0 : 0),
        0
      ),
    [bookings]
  );
  const profitMarginPct =
    totalRevenueNum > 0 ? ((totalProfitsNum / totalRevenueNum) * 100).toFixed(1) : '0.0';

  // Lead Sources Donut Data
  const leadSources = useMemo(() => {
    if (leads.length === 0) return [];
    const counts = new Map<string, number>();
    for (const l of leads) {
      const source = (l.receivedVia || 'Direct').trim();
      counts.set(source, (counts.get(source) || 0) + 1);
    }
    return Array.from(counts.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 9)
      .map(([name, count], idx) => ({
        name,
        count,
        pct: Math.round((count / leads.length) * 100),
        color: SOURCE_COLORS[idx % SOURCE_COLORS.length],
      }));
  }, [leads]);

  // Top Destination Inquiries
  const topDestinations = useMemo(() => {
    if (leads.length === 0) return [];
    const counts = new Map<string, number>();
    for (const l of leads) {
      const dest = (l.destination || 'Unspecified').trim();
      counts.set(dest, (counts.get(dest) || 0) + 1);
    }
    return Array.from(counts.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 10)
      .map(([name, count], idx) => ({
        name,
        count,
        color: DEST_GRADIENTS[idx % DEST_GRADIENTS.length],
      }));
  }, [leads]);

  const maxDestCount = Math.max(4, ...topDestinations.map((d) => d.count));
  const yAxisSteps = useMemo(() => {
    const step = Math.max(1, Math.ceil(maxDestCount / 4));
    return [step * 4, step * 3, step * 2, step];
  }, [maxDestCount]);

  // Staff Leaderboards (only populated when there is lead/booking activity)
  const { conversionLeaderboard, profitLeaderboard } = useMemo(() => {
    if (leads.length === 0 && bookings.length === 0) {
      return { conversionLeaderboard: [], profitLeaderboard: [] };
    }
    const rows = (staffUsers || []).map((u) => {
      const uLower = u.name.toLowerCase();
      const userLower = u.username.toLowerCase();
      const assignedLeads = leads.filter(
        (l) =>
          (l.assignee || '').toLowerCase() === uLower ||
          (l.assignee || '').toLowerCase() === userLower
      );
      const converted = assignedLeads.filter(
        (l) => l.isBooked || l.stage === 'Booking Confirmed' || l.status === 'Booked'
      ).length;
      const rev = assignedLeads
        .filter((l) => l.isBooked)
        .reduce((s, l) => s + (l.amount || l.budget || 0), 0);
      const profit = Math.round(rev * 0.18);
      const rate =
        assignedLeads.length > 0
          ? Number(((converted / assignedLeads.length) * 100).toFixed(2))
          : 0;
      const margin = rev > 0 ? `${((profit / rev) * 100).toFixed(1)}% margin` : '0% margin';

      return {
        name: u.name,
        leads: assignedLeads.length,
        conversions: converted,
        rate,
        active: u.status === 'Active',
        revenueNum: rev,
        revenue: formatINR(rev),
        profit: formatINR(profit),
        margin,
        note: `${converted} converted`,
      };
    });

    const convSorted = [...rows]
      .sort((a, b) => b.rate - a.rate || b.conversions - a.conversions)
      .map((item, idx) => ({ ...item, rank: idx + 1 }));

    const profSorted = [...rows]
      .sort((a, b) => b.revenueNum - a.revenueNum)
      .map((item, idx) => ({ ...item, rank: idx + 1 }));

    return { conversionLeaderboard: convSorted, profitLeaderboard: profSorted };
  }, [staffUsers, leads, bookings]);

  // Action Queues
  const pendingFollowUps = useMemo(
    () =>
      (leadReminders || []).filter(
        (r) => r.status !== 'completed' && r.status !== 'Completed'
      ),
    [leadReminders]
  );

  const nearTravelDates = useMemo(() => {
    const now = Date.now();
    return leads
      .filter((l) => Boolean(l.travelDate))
      .map((l) => {
        const parsed = new Date(l.travelDate || '').getTime();
        const days = !isNaN(parsed)
          ? Math.max(0, Math.ceil((parsed - now) / (1000 * 60 * 60 * 24)))
          : 0;
        return {
          id: l.id,
          name: l.name,
          phone: l.phone || '—',
          date: l.travelDate || '—',
          stage: l.stage || l.status || 'New Lead',
          days,
        };
      })
      .slice(0, 8);
  }, [leads]);

  const upcomingTrips = useMemo(
    () =>
      bookings
        .filter((b) => b.status !== 'Cancelled' && b.status !== 'Completed')
        .slice(0, 6),
    [bookings]
  );

  const pendingCompletions = useMemo(
    () => bookings.filter((b) => b.status === 'Draft').slice(0, 5),
    [bookings]
  );

  const pendingClientPayments = useMemo(
    () =>
      bookings
        .filter((b) => b.paymentStatus !== 'Paid' && b.status !== 'Cancelled')
        .slice(0, 5),
    [bookings]
  );

  const pendingVendorPayments = useMemo(
    () => vendors.filter((v) => (v.outstandingAmount || 0) > 0).slice(0, 5),
    [vendors]
  );

  const completedBookingsList = useMemo(
    () => bookings.filter((b) => b.status === 'Completed').slice(0, 5),
    [bookings]
  );

  // Operations metrics
  const totalUsersCount = staffUsers.length;
  const activeUsersCount = staffUsers.filter((u) => u.status === 'Active').length;
  const activeUsersPct =
    totalUsersCount > 0 ? ((activeUsersCount / totalUsersCount) * 100).toFixed(1) : '0.0';

  const handleApplyCustomFilter = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setCustomToast(`Custom filter applied: ${customStartDate} to ${customEndDate}`);
    setTimeout(() => setCustomToast(null), 3000);
  };

  // Agent-specific collections when logged in as Travel Agent / Company User
  const agentLeads = useMemo(() => {
    if (isAdmin) return leads;
    const n = displayName.toLowerCase();
    const u = (authUser?.username || '').toLowerCase();
    return leads.filter(
      (l) =>
        !l.assignee ||
        l.assignee.toLowerCase() === n ||
        l.assignee.toLowerCase() === u
    );
  }, [isAdmin, leads, displayName, authUser?.username]);

  const agentQuotations = useMemo(() => {
    if (isAdmin) return quotations;
    return quotations;
  }, [isAdmin, quotations]);

  if (!isAdmin) {
    return (
      <div className="bg-[#F4F6FB] dark:bg-[#0E1324] min-h-[calc(100vh-56px)] p-6 space-y-5 transition-colors">
        {customToast && (
          <div className="fixed bottom-6 right-6 z-50 bg-[#0F172A] dark:bg-[#1E2640] text-white px-4 py-2.5 rounded-xl shadow-xl flex items-center gap-2 text-[13px] border border-white/10 animate-in fade-in slide-in-from-bottom-2">
            <CheckCircle2 className="w-4 h-4 text-amber-400 shrink-0" />
            <span>{customToast}</span>
          </div>
        )}

        <div className="rounded-2xl bg-gradient-to-r from-[#1E293B] via-[#0F172A] to-[#1E293B] dark:from-[#111629] dark:via-[#161C30] dark:to-[#111629] p-7 text-white flex flex-wrap items-center justify-between gap-4 shadow-md border border-white/10 relative overflow-hidden">
          <div>
            <p className="text-[13px] text-white/80 font-medium">{timeOfDayGreeting}</p>
            <h1 className="text-[26px] font-extrabold tracking-tight mt-0.5">{displayName}</h1>
            <p className="text-[13px] text-white/70 mt-1">
              {companyProfile?.name || 'Skyra Holidays'} · {todayFormattedDate}
            </p>
          </div>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => navigate('/leads/new')}
              className="bg-[#5B46F6] hover:bg-[#4F46E5] text-white font-semibold px-4 py-2 rounded-xl text-[13px] shadow-xs transition-colors cursor-pointer inline-flex items-center gap-1.5"
            >
              <Plus className="w-4 h-4" />
              <span>New Lead</span>
            </button>
            <button
              type="button"
              onClick={() => navigate('/quotations/new')}
              className="bg-white/15 hover:bg-white/20 text-white font-semibold px-4 py-2 rounded-xl text-[13px] transition-colors cursor-pointer border border-white/15 inline-flex items-center gap-1.5"
            >
              <Plus className="w-4 h-4" />
              <span>New Quotation</span>
            </button>
          </div>
        </div>

        {/* Agent KPI Cards (0-record safe) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          <div className="bg-white dark:bg-[#151B2E] rounded-2xl border border-[#E2E8F0] dark:border-[#232C47] p-5 shadow-2xs">
            <div className="text-[12px] font-medium text-[#64748B] dark:text-[#8E98B8]">My Assigned Leads</div>
            <div className="text-[26px] font-black text-[#0F172A] dark:text-white mt-1">{agentLeads.length}</div>
            <p className="text-[11.5px] text-emerald-600 dark:text-emerald-400 mt-1 font-medium">
              {agentLeads.filter((l) => (l.temperature || l.type) === 'Fresh').length} fresh inquiries
            </p>
          </div>
          <div className="bg-white dark:bg-[#151B2E] rounded-2xl border border-[#E2E8F0] dark:border-[#232C47] p-5 shadow-2xs">
            <div className="text-[12px] font-medium text-[#64748B] dark:text-[#8E98B8]">Quotations Created</div>
            <div className="text-[26px] font-black text-[#0F172A] dark:text-white mt-1">{agentQuotations.length}</div>
            <p className="text-[11.5px] text-[#64748B] dark:text-[#8E98B8] mt-1 font-medium">
              {agentQuotations.filter((q) => q.status === 'sent').length} awaiting customer review
            </p>
          </div>
          <div className="bg-white dark:bg-[#151B2E] rounded-2xl border border-[#E2E8F0] dark:border-[#232C47] p-5 shadow-2xs">
            <div className="text-[12px] font-medium text-[#64748B] dark:text-[#8E98B8]">Confirmed Bookings</div>
            <div className="text-[26px] font-black text-[#0F172A] dark:text-white mt-1">
              {bookings.filter((b) => b.status === 'Confirmed').length}
            </div>
            <p className="text-[11.5px] text-emerald-600 dark:text-emerald-400 mt-1 font-medium">
              {bookings.length} total bookings
            </p>
          </div>
          <div className="bg-white dark:bg-[#151B2E] rounded-2xl border border-[#E2E8F0] dark:border-[#232C47] p-5 shadow-2xs">
            <div className="text-[12px] font-medium text-[#64748B] dark:text-[#8E98B8]">Pending Reminders</div>
            <div className="text-[26px] font-black text-[#0F172A] dark:text-white mt-1">{pendingFollowUps.length}</div>
            <p className="text-[11.5px] text-amber-600 dark:text-amber-400 mt-1 font-medium">Scheduled follow-ups</p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <div className="bg-white dark:bg-[#151B2E] rounded-2xl border border-[#E2E8F0] dark:border-[#232C47] p-5 shadow-2xs">
            <div className="flex items-center justify-between pb-3 border-b border-[#F1F5F9] dark:border-[#232C47]">
              <h3 className="font-bold text-[#0F172A] dark:text-white text-[14px]">My Priority Follow-ups</h3>
              <button onClick={() => navigate('/leads')} className="text-xs text-[#5B46F6] font-semibold hover:underline cursor-pointer">
                View All Leads
              </button>
            </div>
            <div className="divide-y divide-[#F1F5F9] dark:divide-[#232C47] text-[12.5px] mt-2">
              {pendingFollowUps.length === 0 ? (
                <div className="py-8 text-center text-[#64748B] dark:text-[#8E98B8]">
                  No pending follow-ups — create a lead or reminder to track it here.
                </div>
              ) : (
                pendingFollowUps.slice(0, 5).map((rem) => (
                  <div key={rem.id} className="py-2.5 flex items-center justify-between">
                    <div>
                      <p className="font-semibold text-[#0F172A] dark:text-white">{rem.leadName || rem.title}</p>
                      <p className="text-[11px] text-[#64748B] dark:text-[#8E98B8]">{rem.description || rem.categoryType || 'Follow-up'}</p>
                    </div>
                    <span className="bg-amber-100 text-amber-800 text-[10.5px] font-bold px-2 py-0.5 rounded-full">
                      {rem.priority || 'Pending'}
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="bg-white dark:bg-[#151B2E] rounded-2xl border border-[#E2E8F0] dark:border-[#232C47] p-5 shadow-2xs">
            <div className="flex items-center justify-between pb-3 border-b border-[#F1F5F9] dark:border-[#232C47]">
              <h3 className="font-bold text-[#0F172A] dark:text-white text-[14px]">My Recent Itineraries</h3>
              <button onClick={() => navigate('/quotations/list')} className="text-xs text-[#5B46F6] font-semibold hover:underline cursor-pointer">
                View All Quotes
              </button>
            </div>
            <div className="divide-y divide-[#F1F5F9] dark:divide-[#232C47] text-[12.5px] mt-2">
              {agentQuotations.length === 0 ? (
                <div className="py-8 text-center text-[#64748B] dark:text-[#8E98B8]">
                  No itineraries created yet — click + New Quotation to build one.
                </div>
              ) : (
                agentQuotations.slice(0, 5).map((q) => (
                  <div
                    key={q.id}
                    onClick={() => navigate(`/quotations/${q.id}`)}
                    className="py-2.5 flex items-center justify-between cursor-pointer hover:bg-slate-50/60 dark:hover:bg-white/[0.02] px-1 rounded"
                  >
                    <div>
                      <p className="font-semibold text-[#0F172A] dark:text-white">
                        {q.quotationNumber} - {q.title}
                      </p>
                      <p className="text-[11px] text-[#64748B] dark:text-[#8E98B8]">
                        Client: {q.client?.name || 'Guest'} · {formatINR(q.pricing?.totalAmount || 0)}
                      </p>
                    </div>
                    <span className="bg-indigo-100 text-indigo-800 text-[10.5px] font-bold px-2 py-0.5 rounded-full capitalize">
                      {q.status}
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // SVG Donut math
  const radius = 64;
  const circumference = 2 * Math.PI * radius;
  let accumulatedPct = 0;

  return (
    <div className="bg-[#F4F6FB] dark:bg-[#0E1324] min-h-[calc(100vh-56px)] p-6 space-y-5 transition-colors">
      {customToast && (
        <div className="fixed bottom-6 right-6 z-50 bg-[#0F172A] dark:bg-[#1E2640] text-white px-4 py-2.5 rounded-xl shadow-xl flex items-center gap-2 text-[13px] border border-white/10 animate-in fade-in slide-in-from-bottom-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{customToast}</span>
        </div>
      )}

      {/* 1. HERO WELCOME BANNER */}
      <div className="rounded-2xl bg-gradient-to-r from-[#5B46F6] via-[#4F6EF7] to-[#38BDF8] p-7 text-white flex flex-wrap items-center justify-between gap-4 shadow-md relative overflow-hidden">
        <div className="pointer-events-none absolute -right-16 -top-16 w-64 h-64 rounded-full bg-white/10 blur-2xl" />
        <div className="pointer-events-none absolute right-1/3 -bottom-16 w-48 h-48 rounded-full bg-white/10 blur-xl" />

        <div className="relative z-10">
          <p className="text-[13px] text-white/85 font-medium">{timeOfDayGreeting}</p>
          <h1 className="text-[28px] font-extrabold tracking-tight mt-0.5">{displayName}</h1>
          <p className="text-[13px] text-white/85 mt-1">
            {companyProfile?.name || 'Skyra Holidays'} · {todayFormattedDate}
          </p>
        </div>

        <div className="relative z-10 bg-white/15 backdrop-blur-md rounded-xl p-1 flex items-center gap-1 shadow-inner">
          <button
            type="button"
            onClick={() => setActiveTab('analytics')}
            className={`font-semibold px-4 py-2 rounded-lg text-[13px] transition-all cursor-pointer ${
              activeTab === 'analytics'
                ? 'bg-white text-[#5B46F6] shadow-sm'
                : 'text-white/90 hover:text-white'
            }`}
          >
            Analytics
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('operations')}
            className={`font-medium px-4 py-2 rounded-lg text-[13px] transition-all cursor-pointer ${
              activeTab === 'operations'
                ? 'bg-white text-[#5B46F6] shadow-sm'
                : 'text-white/90 hover:text-white'
            }`}
          >
            Operations
          </button>
        </div>
      </div>

      {activeTab === 'analytics' ? (
        <>
          {/* 2. PERIOD FILTER BAR */}
          <div className="bg-white dark:bg-[#151B2E] rounded-2xl border border-[#E2E8F0] dark:border-[#232C47] px-4 py-2.5 flex flex-wrap items-center justify-between gap-3 shadow-2xs">
            <div className="flex flex-wrap items-center gap-2.5">
              <div className="flex items-center gap-1.5 text-[#64748B] dark:text-[#8E98B8] mr-1">
                <Calendar className="w-4 h-4 text-[#64748B] dark:text-[#8E98B8]" />
                <span className="text-[13px] font-medium">Period</span>
              </div>

              {(['Yearly', 'Monthly', 'Quarterly', 'Custom'] as const).map((period) => (
                <button
                  key={period}
                  type="button"
                  onClick={() => setSelectedPeriod(period)}
                  className={`rounded-full px-4 py-1.5 text-[12.5px] transition-all cursor-pointer ${
                    selectedPeriod === period
                      ? 'bg-[#5B46F6] text-white font-semibold shadow-2xs'
                      : 'text-[#475569] dark:text-[#94A3B8] hover:bg-slate-100 dark:hover:bg-white/5 font-medium'
                  }`}
                >
                  {period}
                </button>
              ))}

              {selectedPeriod === 'Custom' && (
                <form
                  onSubmit={handleApplyCustomFilter}
                  className="flex flex-wrap items-center gap-2 pl-2 border-l border-[#E2E8F0] dark:border-[#232C47] animate-in fade-in duration-200"
                >
                  <input
                    type="date"
                    value={customStartDate}
                    onChange={(e) => setCustomStartDate(e.target.value)}
                    className="bg-white dark:bg-[#111629] border border-[#E2E8F0] dark:border-[#26304D] rounded-xl px-3 py-1.5 text-[12.5px] text-[#0F172A] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#5B46F6]"
                  />
                  <span className="text-[12.5px] text-[#64748B] dark:text-[#8E98B8]">to</span>
                  <input
                    type="date"
                    value={customEndDate}
                    onChange={(e) => setCustomEndDate(e.target.value)}
                    className="bg-white dark:bg-[#111629] border border-[#E2E8F0] dark:border-[#26304D] rounded-xl px-3 py-1.5 text-[12.5px] text-[#0F172A] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#5B46F6]"
                  />
                  <button
                    type="submit"
                    className="bg-[#5B46F6] hover:bg-[#4F46E5] text-white rounded-xl px-4 py-1.5 text-[12.5px] font-semibold cursor-pointer transition shadow-2xs inline-flex items-center gap-1.5"
                  >
                    <Filter className="w-3.5 h-3.5" />
                    <span>Apply Filter</span>
                  </button>
                </form>
              )}
            </div>

            <div className="text-[12.5px] font-medium text-[#64748B] dark:text-[#8E98B8]">
              {periodMeta.periodLabel}
            </div>
          </div>

          {/* 3. ROW 1 — 4 PRIMARY GRADIENT KPI CARDS */}
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
            <div className="bg-gradient-to-r from-[#5B46F6] to-[#6366F1] rounded-2xl p-5 text-white shadow-sm relative overflow-hidden">
              <Users className="w-24 h-24 text-white/10 absolute -bottom-3 -right-3 pointer-events-none" />
              <div className="relative z-10">
                <h3 className="text-[13.5px] font-medium text-white/90">Total Leads</h3>
                <div className="text-[30px] font-black tracking-tight mt-1">{totalLeadsCount}</div>
                <p className="text-[12px] text-white/75 mt-1">{periodMeta.subTag} · leads created</p>
              </div>
            </div>

            <div className="bg-gradient-to-r from-[#059669] to-[#10B981] rounded-2xl p-5 text-white shadow-sm relative overflow-hidden">
              <CheckCircle className="w-24 h-24 text-white/10 absolute -bottom-3 -right-3 pointer-events-none" />
              <div className="relative z-10">
                <h3 className="text-[13.5px] font-medium text-white/90">Converted Leads</h3>
                <div className="text-[30px] font-black tracking-tight mt-1">{convertedLeadsCount}</div>
                <p className="text-[12px] text-white/75 mt-1">Conversion Rate: {conversionRateValue}%</p>
              </div>
            </div>

            <div className="bg-gradient-to-r from-[#0284C7] to-[#0EA5E9] rounded-2xl p-5 text-white shadow-sm relative overflow-hidden">
              <CreditCard className="w-24 h-24 text-white/10 absolute -bottom-3 -right-3 pointer-events-none" />
              <div className="relative z-10">
                <h3 className="text-[13.5px] font-medium text-white/90">Agency Revenue</h3>
                <div className="text-[30px] font-black tracking-tight mt-1">{formatINR(totalRevenueNum)}</div>
                <p className="text-[12px] text-white/75 mt-1">{periodMeta.subTag} · bookings made</p>
              </div>
            </div>

            <div className="bg-gradient-to-r from-[#D97706] to-[#F59E0B] rounded-2xl p-5 text-white shadow-sm relative overflow-hidden">
              <TrendingUp className="w-24 h-24 text-white/10 absolute -bottom-3 -right-3 pointer-events-none" />
              <div className="relative z-10">
                <h3 className="text-[13.5px] font-medium text-white/90">Profits</h3>
                <div className="text-[30px] font-black tracking-tight mt-1">{formatINR(totalProfitsNum)}</div>
                <p className="text-[12px] text-white/75 mt-1">{profitMarginPct}% net margin · bookings made</p>
              </div>
            </div>
          </div>

          {/* 4. ROW 2 — 4 SECONDARY METRIC CARDS */}
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
            <div className="bg-white dark:bg-[#151B2E] rounded-2xl border border-[#E2E8F0] dark:border-[#232C47] p-4 flex items-center gap-3.5 shadow-2xs">
              <div className="w-11 h-11 rounded-xl bg-pink-50 dark:bg-pink-950/40 text-pink-600 dark:text-pink-400 flex items-center justify-center shrink-0">
                <Undo2 className="w-5 h-5" />
              </div>
              <div>
                <div className="text-[12px] font-medium text-[#64748B] dark:text-[#8E98B8]">Refunds</div>
                <div className="text-[18px] font-bold text-[#0F172A] dark:text-white">{formatINR(totalRefundsNum)}</div>
              </div>
            </div>

            <div className="bg-white dark:bg-[#151B2E] rounded-2xl border border-[#E2E8F0] dark:border-[#232C47] p-4 flex items-center gap-3.5 shadow-2xs">
              <div className="w-11 h-11 rounded-xl bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 flex items-center justify-center shrink-0">
                <Percent className="w-5 h-5" />
              </div>
              <div>
                <div className="text-[12px] font-medium text-[#64748B] dark:text-[#8E98B8]">Win Rate</div>
                <div className="text-[18px] font-bold text-[#0F172A] dark:text-white">{winRateValue}%</div>
              </div>
            </div>

            <div className="bg-white dark:bg-[#151B2E] rounded-2xl border border-[#E2E8F0] dark:border-[#232C47] p-4 flex items-center gap-3.5 shadow-2xs">
              <div className="w-11 h-11 rounded-xl bg-orange-50 dark:bg-orange-950/40 text-orange-600 dark:text-orange-400 flex items-center justify-center shrink-0">
                <Flame className="w-5 h-5" />
              </div>
              <div>
                <div className="text-[12px] font-medium text-[#64748B] dark:text-[#8E98B8]">Hot Leads</div>
                <div className="flex items-baseline gap-1.5">
                  <span className="text-[18px] font-bold text-[#0F172A] dark:text-white">{hotLeadsCount}</span>
                  <span className="text-[11px] text-[#64748B] dark:text-[#8E98B8]">Potential Conversions</span>
                </div>
              </div>
            </div>

            <div className="bg-white dark:bg-[#151B2E] rounded-2xl border border-[#E2E8F0] dark:border-[#232C47] p-4 flex items-center gap-3.5 shadow-2xs">
              <div className="w-11 h-11 rounded-xl bg-teal-50 dark:bg-teal-950/40 text-teal-600 dark:text-teal-400 flex items-center justify-center shrink-0">
                <Target className="w-5 h-5" />
              </div>
              <div>
                <div className="text-[12px] font-medium text-[#64748B] dark:text-[#8E98B8]">Conversion Rate</div>
                <div className="text-[18px] font-bold text-[#0F172A] dark:text-white">{conversionRateValue}%</div>
              </div>
            </div>
          </div>

          {/* 5. ROW 3 — ANALYTICS CHARTS */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {/* Lead Sources Donut */}
            <div className="bg-white dark:bg-[#151B2E] rounded-2xl border border-[#E2E8F0] dark:border-[#232C47] overflow-hidden shadow-2xs">
              <div className="bg-gradient-to-r from-[#5B46F6] to-[#6366F1] px-5 py-3.5 text-white font-semibold flex items-center gap-2 shadow-xs">
                <PieChart className="w-4 h-4" />
                <span className="text-[14.5px]">Lead Sources</span>
              </div>

              <div className="p-6 flex flex-col items-center">
                <div className="relative w-44 h-44 my-2 flex items-center justify-center">
                  <svg className="w-full h-full -rotate-90" viewBox="0 0 160 160">
                    {leadSources.length === 0 ? (
                      <circle
                        cx="80"
                        cy="80"
                        r={radius}
                        fill="transparent"
                        stroke="#E2E8F0"
                        strokeWidth="22"
                      />
                    ) : (
                      leadSources.map((item) => {
                        const dashLength = (item.pct / 100) * circumference;
                        const dashOffset = -((accumulatedPct / 100) * circumference);
                        accumulatedPct += item.pct;
                        return (
                          <circle
                            key={item.name}
                            cx="80"
                            cy="80"
                            r={radius}
                            fill="transparent"
                            stroke={item.color}
                            strokeWidth="22"
                            strokeDasharray={`${dashLength} ${circumference}`}
                            strokeDashoffset={dashOffset}
                            className="transition-all duration-500 hover:opacity-85"
                          />
                        );
                      })
                    )}
                  </svg>

                  <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                    <span className="text-[24px] font-extrabold text-[#0F172A] dark:text-white leading-tight">
                      {totalLeadsCount}
                    </span>
                    <span className="text-[11.5px] font-medium text-[#64748B] dark:text-[#8E98B8]">
                      Total Leads
                    </span>
                  </div>
                </div>

                <div className="w-full mt-5 pt-4 border-t border-[#F1F5F9] dark:border-[#232C47] text-[12px]">
                  {leadSources.length === 0 ? (
                    <p className="text-center text-[#64748B] dark:text-[#8E98B8] py-2">
                      No records found — click + New Lead to add your first inquiry.
                    </p>
                  ) : (
                    <div className="grid grid-cols-3 gap-x-4 gap-y-2.5">
                      {leadSources.map((source) => (
                        <div key={source.name} className="flex items-center gap-2 min-w-0">
                          <span
                            className="w-2.5 h-2.5 rounded-full shrink-0"
                            style={{ backgroundColor: source.color }}
                          />
                          <span className="text-[#334155] dark:text-[#CBD5E1] truncate font-medium">
                            {source.name}
                          </span>
                          <span className="text-[#64748B] dark:text-[#8E98B8] font-semibold text-[11px] ml-auto">
                            {source.pct}%
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Top Destination Inquiries Bar Chart */}
            <div className="bg-white dark:bg-[#151B2E] rounded-2xl border border-[#E2E8F0] dark:border-[#232C47] overflow-hidden shadow-2xs flex flex-col justify-between">
              <div className="bg-gradient-to-r from-[#0284C7] to-[#0EA5E9] px-5 py-3.5 text-white font-semibold flex items-center justify-between shadow-xs">
                <div className="flex items-center gap-2">
                  <MapPin className="w-4 h-4" />
                  <span className="text-[14.5px]">Top Destination Inquiries</span>
                </div>
                {hoveredDest && (
                  <span className="text-[11.5px] bg-white/20 font-medium px-2.5 py-0.5 rounded-full animate-in fade-in">
                    {hoveredDest.name}: {hoveredDest.count}
                  </span>
                )}
              </div>

              <div className="p-6 flex-1 flex flex-col justify-center">
                {topDestinations.length === 0 ? (
                  <div className="h-56 flex flex-col items-center justify-center text-center text-[13px] text-[#64748B] dark:text-[#8E98B8]">
                    <MapPin className="w-8 h-8 text-[#CBD5E1] mb-2" />
                    <span>No destination inquiries recorded yet.</span>
                  </div>
                ) : (
                  <>
                    <div className="relative h-56 flex items-end justify-between gap-2 pt-6 pb-2 border-b border-[#E2E8F0] dark:border-[#232C47]">
                      {yAxisSteps.map((step, idx) => {
                        const topPct = (idx / Math.max(1, yAxisSteps.length - 1)) * 100;
                        return (
                          <div
                            key={`${step}-${idx}`}
                            style={{ top: `${topPct}%` }}
                            className="absolute inset-x-0 border-b border-dashed border-[#F1F5F9] dark:border-[#232C47]/80 flex justify-between pointer-events-none"
                          >
                            <span className="text-[10px] text-[#94A3B8] -mt-2">{step}</span>
                          </div>
                        );
                      })}

                      {topDestinations.map((dest) => {
                        const heightPercent = Math.max(
                          8,
                          Math.round((dest.count / maxDestCount) * 100)
                        );
                        return (
                          <div
                            key={dest.name}
                            className="flex-1 flex flex-col items-center h-full justify-end group relative cursor-pointer"
                            onMouseEnter={() => setHoveredDest({ name: dest.name, count: dest.count })}
                            onMouseLeave={() => setHoveredDest(null)}
                          >
                            <div className="opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none absolute -top-8 bg-slate-900 text-white text-[11px] font-bold px-2.5 py-1 rounded-md shadow-lg whitespace-nowrap z-20">
                              {dest.name} · Lead Count: {dest.count}
                            </div>
                            <div
                              style={{ height: `${heightPercent}%` }}
                              className={`w-full max-w-[28px] rounded-t-lg bg-gradient-to-t ${dest.color} transition-all duration-300 group-hover:opacity-90 shadow-2xs`}
                            />
                          </div>
                        );
                      })}
                    </div>

                    <div className="flex justify-between gap-2 mt-2 pt-1 text-[11px] text-[#64748B] dark:text-[#8E98B8]">
                      {topDestinations.map((dest) => (
                        <div
                          key={dest.name}
                          className="flex-1 text-center truncate font-medium"
                          title={`${dest.name}: ${dest.count} inquiries`}
                        >
                          {dest.name.split(' ')[0]}
                        </div>
                      ))}
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>

          {/* 6. ROW 4 — STAFF LEADERBOARDS */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <div className="bg-white dark:bg-[#151B2E] rounded-2xl border border-[#E2E8F0] dark:border-[#232C47] overflow-hidden shadow-2xs">
              <div className="bg-[#059669] px-5 py-3.5 text-white font-semibold flex items-center gap-2 shadow-xs">
                <Trophy className="w-4 h-4" />
                <span className="text-[14.5px]">Top Performers - Conversion Rate</span>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-[12.5px]">
                  <thead className="bg-slate-50 dark:bg-[#111629] text-[#64748B] dark:text-[#8E98B8] font-bold border-b border-[#F1F5F9] dark:border-[#232C47] uppercase text-[10.5px] tracking-wider">
                    <tr>
                      <th className="py-2.5 px-4 w-10">#</th>
                      <th className="py-2.5 px-4">Staff Name</th>
                      <th className="py-2.5 px-4 text-center">Leads</th>
                      <th className="py-2.5 px-4 text-center">Conversions</th>
                      <th className="py-2.5 px-4 text-right">Rate</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#F1F5F9] dark:divide-[#232C47]">
                    {conversionLeaderboard.length === 0 ? (
                      <tr>
                        <td colSpan={5} className="py-8 px-4 text-center text-[#64748B] dark:text-[#8E98B8]">
                          No conversion data yet — create leads to track staff conversion rates.
                        </td>
                      </tr>
                    ) : (
                      conversionLeaderboard.map((item) => (
                        <tr key={item.rank} className="hover:bg-slate-50/70 dark:hover:bg-white/[0.02] transition-colors">
                          <td className="py-3 px-4 font-bold text-[#64748B] dark:text-[#8E98B8]">{item.rank}</td>
                          <td className="py-3 px-4">
                            <div className="flex items-center gap-2 font-semibold text-[#0F172A] dark:text-white">
                              <span>{item.name}</span>
                              {!item.active && (
                                <span className="text-[10px] font-bold uppercase bg-slate-100 dark:bg-slate-800 text-slate-500 px-1.5 py-0.5 rounded">
                                  Inactive
                                </span>
                              )}
                            </div>
                          </td>
                          <td className="py-3 px-4 text-center text-[#334155] dark:text-[#CBD5E1] font-medium">{item.leads}</td>
                          <td className="py-3 px-4 text-center text-[#334155] dark:text-[#CBD5E1] font-medium">{item.conversions}</td>
                          <td className="py-3 px-4 text-right">
                            <div className="flex items-center justify-end gap-2">
                              <span className="font-bold text-emerald-600 dark:text-emerald-400">{item.rate}%</span>
                              <div className="w-16 bg-slate-100 dark:bg-[#10172A] rounded-full h-1.5 overflow-hidden">
                                <div className="bg-emerald-500 h-full rounded-full" style={{ width: `${Math.min(item.rate, 100)}%` }} />
                              </div>
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="bg-white dark:bg-[#151B2E] rounded-2xl border border-[#E2E8F0] dark:border-[#232C47] overflow-hidden shadow-2xs">
              <div className="bg-[#D97706] px-5 py-3.5 text-white font-semibold flex items-center gap-2 shadow-xs">
                <TrendingUp className="w-4 h-4" />
                <span className="text-[14.5px]">Top Performers - Profits</span>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-[12.5px]">
                  <thead className="bg-slate-50 dark:bg-[#111629] text-[#64748B] dark:text-[#8E98B8] font-bold border-b border-[#F1F5F9] dark:border-[#232C47] uppercase text-[10.5px] tracking-wider">
                    <tr>
                      <th className="py-2.5 px-4 w-10">#</th>
                      <th className="py-2.5 px-4">Staff Name</th>
                      <th className="py-2.5 px-4 text-center">Leads</th>
                      <th className="py-2.5 px-4 text-right">Revenue</th>
                      <th className="py-2.5 px-4 text-right">Profit</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#F1F5F9] dark:divide-[#232C47]">
                    {profitLeaderboard.length === 0 ? (
                      <tr>
                        <td colSpan={5} className="py-8 px-4 text-center text-[#64748B] dark:text-[#8E98B8]">
                          No profit data yet — record bookings to rank staff profitability.
                        </td>
                      </tr>
                    ) : (
                      profitLeaderboard.map((item) => (
                        <tr key={item.rank} className="hover:bg-slate-50/70 dark:hover:bg-white/[0.02] transition-colors">
                          <td className="py-3 px-4 font-bold text-[#64748B] dark:text-[#8E98B8]">{item.rank}</td>
                          <td className="py-3 px-4">
                            <div className="font-semibold text-[#0F172A] dark:text-white leading-tight">{item.name}</div>
                            <div className="text-[11px] text-[#64748B] dark:text-[#8E98B8] mt-0.5">{item.note}</div>
                          </td>
                          <td className="py-3 px-4 text-center text-[#334155] dark:text-[#CBD5E1] font-medium">{item.leads}</td>
                          <td className="py-3 px-4 text-right text-[#334155] dark:text-[#CBD5E1] font-medium">{item.revenue}</td>
                          <td className="py-3 px-4 text-right">
                            <div className="font-bold text-amber-600 dark:text-amber-400">{item.profit}</div>
                            <div className="text-[10.5px] text-[#64748B] dark:text-[#8E98B8]">{item.margin}</div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          {/* 7. ROW 5 — 3 ACTION QUEUES */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
            {/* Queue 1: Priority Follow-ups */}
            <div className="bg-white dark:bg-[#151B2E] rounded-2xl border border-[#E2E8F0] dark:border-[#232C47] overflow-hidden shadow-2xs flex flex-col justify-between">
              <div className="bg-[#E11D48] text-white px-5 py-3 font-semibold flex items-center justify-between shadow-xs">
                <div className="flex items-center gap-2">
                  <Flame className="w-4 h-4" />
                  <span className="text-[14px]">Priority Follow-ups</span>
                </div>
                <span className="bg-white/20 text-white text-[11px] font-bold px-2 py-0.5 rounded-full">
                  {pendingFollowUps.length}
                </span>
              </div>

              {pendingFollowUps.length === 0 ? (
                <div className="p-8 text-center flex flex-col items-center justify-center my-auto min-h-[180px]">
                  <CheckCircle2 className="w-10 h-10 text-emerald-500 mb-2" />
                  <h4 className="text-[14px] font-bold text-[#0F172A] dark:text-white">No pending follow-ups</h4>
                  <p className="text-[12px] text-[#64748B] dark:text-[#8E98B8] mt-1">All scheduled follow-ups are clear</p>
                </div>
              ) : (
                <div className="max-h-[220px] overflow-y-auto divide-y divide-[#F1F5F9] dark:divide-[#232C47]">
                  {pendingFollowUps.slice(0, 6).map((rem) => (
                    <div key={rem.id} className="p-3 hover:bg-slate-50 dark:hover:bg-white/[0.02] flex items-center justify-between gap-3 text-[12px]">
                      <div className="min-w-0">
                        <div className="font-semibold text-[#0F172A] dark:text-white truncate">{rem.leadName || rem.title}</div>
                        <div className="text-[#64748B] dark:text-[#8E98B8] text-[11px] truncate">{rem.description || rem.dueDateTime}</div>
                      </div>
                      <span className="bg-rose-100 text-rose-700 font-bold px-2 py-0.5 rounded-full text-[11px] shrink-0">
                        {rem.priority || 'Pending'}
                      </span>
                    </div>
                  ))}
                </div>
              )}

              <div className="p-3 text-center border-t border-[#F1F5F9] dark:border-[#232C47]">
                <button
                  type="button"
                  onClick={() => navigate('/leads')}
                  className="text-[13px] font-medium text-[#5B46F6] dark:text-[#818CF8] hover:underline cursor-pointer inline-flex items-center gap-1"
                >
                  <span>View All Leads</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Queue 2: Near Travel Dates */}
            <div className="bg-white dark:bg-[#151B2E] rounded-2xl border border-[#E2E8F0] dark:border-[#232C47] overflow-hidden shadow-2xs flex flex-col justify-between">
              <div className="bg-[#D97706] text-white px-5 py-3 font-semibold flex items-center justify-between shadow-xs">
                <div className="flex items-center gap-2">
                  <Calendar className="w-4 h-4" />
                  <span className="text-[14px]">Near Travel Dates</span>
                </div>
                <span className="bg-white/20 text-white text-[11px] font-bold px-2 py-0.5 rounded-full">
                  {nearTravelDates.length}
                </span>
              </div>

              {nearTravelDates.length === 0 ? (
                <div className="p-8 text-center flex flex-col items-center justify-center my-auto min-h-[180px] text-[12.5px] text-[#64748B] dark:text-[#8E98B8]">
                  No upcoming lead travel dates yet.
                </div>
              ) : (
                <div className="max-h-[220px] overflow-y-auto divide-y divide-[#F1F5F9] dark:divide-[#232C47]">
                  {nearTravelDates.map((item) => (
                    <div
                      key={item.id}
                      onClick={() => navigate(`/leads/${item.id}`)}
                      className="p-3 hover:bg-slate-50 dark:hover:bg-white/[0.02] flex items-center justify-between gap-3 text-[12px] transition-colors cursor-pointer"
                    >
                      <div className="min-w-0">
                        <div className="font-semibold text-[#0F172A] dark:text-white truncate">{item.name}</div>
                        <div className="text-[#64748B] dark:text-[#8E98B8] text-[11px] truncate">
                          {item.phone !== '—' && `${item.phone} · `}{item.date} · <span className="font-medium text-[#475569] dark:text-[#94A3B8]">{item.stage}</span>
                        </div>
                      </div>
                      <span className="bg-amber-100 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 font-bold px-2 py-0.5 rounded-full text-[11px] shrink-0 border border-amber-200 dark:border-amber-800">
                        {item.days} {item.days === 1 ? 'day' : 'days'}
                      </span>
                    </div>
                  ))}
                </div>
              )}

              <div className="p-3 text-center border-t border-[#F1F5F9] dark:border-[#232C47]">
                <button
                  type="button"
                  onClick={() => navigate('/leads')}
                  className="text-[13px] font-medium text-[#5B46F6] dark:text-[#818CF8] hover:underline cursor-pointer inline-flex items-center gap-1"
                >
                  <span>View All Leads</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Queue 3: Upcoming Trips */}
            <div className="bg-white dark:bg-[#151B2E] rounded-2xl border border-[#E2E8F0] dark:border-[#232C47] overflow-hidden shadow-2xs flex flex-col justify-between">
              <div className="bg-[#059669] text-white px-5 py-3 font-semibold flex items-center justify-between shadow-xs">
                <div className="flex items-center gap-2">
                  <Plane className="w-4 h-4" />
                  <span className="text-[14px]">Upcoming Trips</span>
                </div>
                <span className="bg-white/20 text-white text-[11px] font-bold px-2 py-0.5 rounded-full">
                  {upcomingTrips.length}
                </span>
              </div>

              {upcomingTrips.length === 0 ? (
                <div className="p-8 text-center flex flex-col items-center justify-center my-auto min-h-[180px] text-[12.5px] text-[#64748B] dark:text-[#8E98B8]">
                  No upcoming trips booked yet.
                </div>
              ) : (
                <div className="divide-y divide-[#F1F5F9] dark:divide-[#232C47]">
                  {upcomingTrips.map((b) => {
                    const matchedCust = customers.find(
                      (c) =>
                        (b.customerCode && c.customerCode === b.customerCode) ||
                        c.name.toLowerCase() === b.customerName.toLowerCase()
                    );
                    return (
                      <div key={b.id} className="p-3.5 hover:bg-slate-50 dark:hover:bg-white/[0.02] flex items-center justify-between gap-3 text-[12px] transition-colors">
                        <div className="min-w-0">
                          <button
                            type="button"
                            onClick={() =>
                              matchedCust ? navigate(`/customers/${matchedCust.id}`) : navigate(`/bookings/${b.bookingCode}`)
                            }
                            className="font-semibold text-[#0F172A] dark:text-white truncate hover:text-[#5B46F6] dark:hover:text-[#818CF8] hover:underline cursor-pointer text-left block"
                          >
                            {b.customerName}
                          </button>
                          <div className="text-[#64748B] dark:text-[#8E98B8] text-[11px] truncate">
                            {b.bookingCode} - {b.title} · {b.travelDate} · Status:{' '}
                            <span className="font-medium text-emerald-600 dark:text-emerald-400">{b.status}</span>
                          </div>
                        </div>
                        <span className="bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 font-bold px-2 py-0.5 rounded-full text-[11px] shrink-0 border border-emerald-200 dark:border-emerald-800">
                          {b.status}
                        </span>
                      </div>
                    );
                  })}
                </div>
              )}

              <div className="p-3 text-center border-t border-[#F1F5F9] dark:border-[#232C47]">
                <button
                  type="button"
                  onClick={() => navigate('/bookings')}
                  className="text-[13px] font-medium text-[#5B46F6] dark:text-[#818CF8] hover:underline cursor-pointer inline-flex items-center gap-1"
                >
                  <span>View All Bookings</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>

          {/* 8. ROW 6 — 4 OPERATIONAL STATUS CARDS */}
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
            <div className="bg-white dark:bg-[#151B2E] rounded-xl border border-[#E2E8F0] dark:border-[#232C47] overflow-hidden shadow-2xs">
              <div className="bg-[#7C3AED] text-white px-4 py-2.5 font-semibold flex items-center justify-between text-[13px] shadow-xs">
                <span>Pending Completions</span>
                <span className="bg-white/20 text-white text-[10.5px] font-bold px-2 py-0.5 rounded-full">
                  {pendingCompletions.length}
                </span>
              </div>
              {pendingCompletions.length === 0 ? (
                <div className="p-5 text-center min-h-[90px] flex items-center justify-center text-[13px] text-[#64748B] dark:text-[#8E98B8] font-medium">
                  No pending completions
                </div>
              ) : (
                <div className="p-3 divide-y divide-[#F1F5F9] dark:divide-[#232C47] text-[12px]">
                  {pendingCompletions.map((b) => (
                    <div key={b.id} className="py-1.5 flex items-center justify-between">
                      <span className="font-semibold text-[#0F172A] dark:text-white truncate">{b.customerName}</span>
                      <span className="text-[#64748B] dark:text-[#8E98B8]">{b.bookingCode}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="bg-white dark:bg-[#151B2E] rounded-xl border border-[#E2E8F0] dark:border-[#232C47] overflow-hidden shadow-2xs">
              <div className="bg-[#E11D48] text-white px-4 py-2.5 font-semibold flex items-center justify-between text-[13px] shadow-xs">
                <span>Pending Client Payments</span>
                <span className="bg-white/20 text-white text-[10.5px] font-bold px-2 py-0.5 rounded-full">
                  {pendingClientPayments.length}
                </span>
              </div>
              {pendingClientPayments.length === 0 ? (
                <div className="p-5 text-center min-h-[90px] flex items-center justify-center text-[13px] text-[#64748B] dark:text-[#8E98B8] font-medium">
                  No pending client payments
                </div>
              ) : (
                <div className="p-3 divide-y divide-[#F1F5F9] dark:divide-[#232C47] text-[12px]">
                  {pendingClientPayments.map((b) => (
                    <div key={b.id} className="py-1.5 flex items-center justify-between">
                      <span className="font-semibold text-[#0F172A] dark:text-white truncate">{b.customerName}</span>
                      <span className="text-[#64748B] dark:text-[#8E98B8]">{b.bookingCode} · {formatINR(b.dueAmount || b.customerAmount || 0)}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="bg-white dark:bg-[#151B2E] rounded-xl border border-[#E2E8F0] dark:border-[#232C47] overflow-hidden shadow-2xs">
              <div className="bg-[#D97706] text-white px-4 py-2.5 font-semibold flex items-center justify-between text-[13px] shadow-xs">
                <span>Pending Vendor Payments</span>
                <span className="bg-white/20 text-white text-[10.5px] font-bold px-2 py-0.5 rounded-full">
                  {pendingVendorPayments.length}
                </span>
              </div>
              {pendingVendorPayments.length === 0 ? (
                <div className="p-5 text-center min-h-[90px] flex items-center justify-center text-[13px] text-[#64748B] dark:text-[#8E98B8] font-medium">
                  No pending vendor payments
                </div>
              ) : (
                <div className="p-3 divide-y divide-[#F1F5F9] dark:divide-[#232C47] text-[12px]">
                  {pendingVendorPayments.map((v) => (
                    <div key={v.id} className="py-1.5 flex items-center justify-between">
                      <button
                        type="button"
                        onClick={() => navigate(`/vendors/${v.id}`)}
                        className="font-semibold text-[#0F172A] dark:text-white hover:underline cursor-pointer text-left truncate"
                      >
                        {v.name}
                      </button>
                      <span className="text-[#64748B] dark:text-[#8E98B8]">{formatINR(v.outstandingAmount || 0)}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="bg-white dark:bg-[#151B2E] rounded-xl border border-[#E2E8F0] dark:border-[#232C47] overflow-hidden shadow-2xs">
              <div className="bg-[#059669] text-white px-4 py-2.5 font-semibold flex items-center justify-between text-[13px] shadow-xs">
                <span>Completed Bookings</span>
                <span className="bg-white/20 text-white text-[10.5px] font-bold px-2 py-0.5 rounded-full">
                  {completedBookingsList.length}
                </span>
              </div>
              {completedBookingsList.length === 0 ? (
                <div className="p-5 text-center min-h-[90px] flex items-center justify-center text-[13px] text-[#64748B] dark:text-[#8E98B8] font-medium">
                  No recent completions
                </div>
              ) : (
                <div className="p-3 divide-y divide-[#F1F5F9] dark:divide-[#232C47] text-[12px]">
                  {completedBookingsList.map((b) => (
                    <div key={b.id} className="py-1.5 flex items-center justify-between">
                      <span className="font-semibold text-[#0F172A] dark:text-white truncate">{b.customerName}</span>
                      <span className="text-emerald-600 font-semibold">{b.bookingCode}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </>
      ) : (
        <div className="space-y-6 animate-in fade-in duration-200 text-left">
          {/* OPERATIONS VIEW KPI CARDS */}
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
            <div className="bg-gradient-to-r from-[#0284C7] to-[#0EA5E9] rounded-2xl p-5 text-white shadow-sm relative overflow-hidden">
              <Users className="w-24 h-24 text-white/10 absolute -bottom-3 -right-3 pointer-events-none" />
              <div className="relative z-10">
                <h3 className="text-[13.5px] font-medium text-white/90">Total Users</h3>
                <div className="text-[30px] font-black tracking-tight mt-1">{totalUsersCount}</div>
                <p className="text-[12px] text-white/75 mt-1">System Users</p>
              </div>
            </div>

            <div className="bg-gradient-to-r from-[#059669] to-[#10B981] rounded-2xl p-5 text-white shadow-sm relative overflow-hidden">
              <UserCheck className="w-24 h-24 text-white/10 absolute -bottom-3 -right-3 pointer-events-none" />
              <div className="relative z-10">
                <h3 className="text-[13.5px] font-medium text-white/90">Active Users</h3>
                <div className="text-[30px] font-black tracking-tight mt-1">{activeUsersCount}</div>
                <p className="text-[12px] text-white/75 mt-1">{activeUsersPct}% of total users</p>
              </div>
            </div>

            <div className="bg-gradient-to-r from-[#D97706] to-[#F59E0B] rounded-2xl p-5 text-white shadow-sm relative overflow-hidden">
              <CalendarCheck className="w-24 h-24 text-white/10 absolute -bottom-3 -right-3 pointer-events-none" />
              <div className="relative z-10">
                <h3 className="text-[13.5px] font-medium text-white/90 uppercase tracking-wider text-[11.5px]">
                  Skyra Holidays Enterprise
                </h3>
                <div className="text-[30px] font-black tracking-tight mt-1">
                  {companyProfile?.subscription?.status || 'Active'}
                </div>
                <p className="text-[12px] text-white/75 mt-1">
                  Valid until {companyProfile?.subscription?.endDate || '11 Jan 2027'}
                </p>
              </div>
            </div>

            <div className="bg-gradient-to-r from-[#E11D48] to-[#F43F5E] rounded-2xl p-5 text-white shadow-sm relative overflow-hidden">
              <ShieldCheck className="w-24 h-24 text-white/10 absolute -bottom-3 -right-3 pointer-events-none" />
              <div className="relative z-10">
                <h3 className="text-[13.5px] font-medium text-white/90">CRM Records</h3>
                <div className="text-[30px] font-black tracking-tight mt-1">
                  {totalLeadsCount + quotations.length + bookings.length}
                </div>
                <p className="text-[12px] text-white/75 mt-1">
                  {totalLeadsCount} leads · {quotations.length} quotes · {bookings.length} bookings
                </p>
              </div>
            </div>
          </div>

          {/* OPERATIONS VIEW WORKSPACE & COMPANY INFORMATION */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <div className="bg-white dark:bg-[#151B2E] rounded-2xl border border-[#E2E8F0] dark:border-[#232C47] overflow-hidden shadow-2xs">
              <div className="bg-gradient-to-r from-[#5B46F6] to-[#6366F1] px-5 py-3.5 flex items-center justify-between text-white shadow-xs">
                <div className="flex items-center gap-2">
                  <Layers className="w-4 h-4" />
                  <span className="text-[14px] font-bold">Skyra Holidays Workspace</span>
                </div>
                <span className="bg-white/20 text-white px-2.5 py-0.5 rounded-full text-[11px] font-semibold">
                  Active
                </span>
              </div>

              <div className="p-5 space-y-4">
                <div className="flex items-center gap-3.5">
                  <div className="w-11 h-11 rounded-xl bg-[#EEF2FF] dark:bg-[#1E2640] text-[#5B46F6] dark:text-[#818CF8] flex items-center justify-center shrink-0">
                    <Crown className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="text-[16px] font-bold text-[#0F172A] dark:text-white leading-tight">
                      {companyProfile?.subscription?.plan || 'Skyra Holidays Enterprise Plan'}
                    </h4>
                    <p className="text-[12.5px] text-[#64748B] dark:text-[#8E98B8] mt-0.5">
                      Status: Active
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3 pt-1">
                  <div className="bg-[#F8FAFC] dark:bg-[#111629] rounded-xl p-3.5 border border-[#E2E8F0] dark:border-[#232C47]">
                    <span className="text-[11px] font-medium text-[#64748B] dark:text-[#8E98B8] block">
                      Start Date
                    </span>
                    <span className="text-[14px] font-bold text-[#0F172A] dark:text-white mt-0.5 block">
                      {companyProfile?.subscription?.startDate || '11 Oct 2025'}
                    </span>
                  </div>

                  <div className="bg-[#F8FAFC] dark:bg-[#111629] rounded-xl p-3.5 border border-[#E2E8F0] dark:border-[#232C47]">
                    <span className="text-[11px] font-medium text-[#64748B] dark:text-[#8E98B8] block">
                      End Date
                    </span>
                    <span className="text-[14px] font-bold text-[#0F172A] dark:text-white mt-0.5 block">
                      {companyProfile?.subscription?.endDate || '11 Jan 2027'}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-white dark:bg-[#151B2E] rounded-2xl border border-[#E2E8F0] dark:border-[#232C47] overflow-hidden shadow-2xs">
              <div className="bg-gradient-to-r from-[#059669] to-[#10B981] px-5 py-3.5 flex items-center gap-2 text-white font-semibold text-[14px] shadow-xs">
                <Building2 className="w-4 h-4" />
                <span>Company Information</span>
              </div>

              <div className="p-5 space-y-3.5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-lg bg-white border border-[#E2E8F0] p-1 flex items-center justify-center shrink-0 overflow-hidden">
                      <img
                        src={companyProfile?.logoUrl || SKYRA_DEFAULT_LOGO}
                        alt={companyProfile?.name || 'Skyra Holidays'}
                        onError={(e) => handleImageFallbackError(e, SKYRA_DEFAULT_LOGO)}
                        className="w-full h-full object-contain"
                      />
                    </div>
                    <span className="text-[15px] font-bold text-[#0F172A] dark:text-white">
                      {companyProfile?.name || 'Skyra Holidays'}
                    </span>
                  </div>
                  <span className="bg-[#ECFDF5] dark:bg-[#064E3B]/40 text-[#059669] dark:text-[#34D399] rounded-full px-2.5 py-0.5 text-[11px] font-semibold">
                    {companyProfile?.status || 'Active'}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-3 text-[12.5px] pt-1">
                  <div>
                    <span className="text-[#64748B] dark:text-[#8E98B8] block text-[11px]">Email</span>
                    <span className="font-semibold text-[#0F172A] dark:text-white truncate block">
                      {companyProfile?.email || 'skyraholidays.travel@gmail.com'}
                    </span>
                  </div>
                  <div>
                    <span className="text-[#64748B] dark:text-[#8E98B8] block text-[11px]">Phone</span>
                    <span className="font-semibold text-[#0F172A] dark:text-white block">
                      {companyProfile?.phone || '9148306006'}
                    </span>
                  </div>
                </div>

                <div className="pt-2 border-t border-[#F1F5F9] dark:border-[#232C47] text-[12px] text-[#64748B] dark:text-[#8E98B8] leading-relaxed">
                  {companyProfile?.address || 'No 200, 4th Block, Ramakrishna Nagar, Bengaluru, Karnataka 560096'}
                </div>
              </div>
            </div>
          </div>

          {/* OPERATIONS VIEW RECENT USERS & RECENT ACTIVITY */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <div className="bg-white dark:bg-[#151B2E] rounded-2xl border border-[#E2E8F0] dark:border-[#232C47] overflow-hidden shadow-2xs">
              <div className="bg-gradient-to-r from-[#0284C7] to-[#0EA5E9] px-5 py-3.5 flex items-center justify-between text-white font-semibold text-[14px] shadow-xs">
                <div className="flex items-center gap-2">
                  <UserPlus className="w-4 h-4" />
                  <span>Staff Users</span>
                </div>
                <button
                  type="button"
                  onClick={() => navigate('/users')}
                  className="text-[11.5px] bg-white/20 hover:bg-white/30 text-white px-2.5 py-0.5 rounded-full font-medium transition cursor-pointer"
                >
                  Manage &rarr;
                </button>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-[12px]">
                  <thead className="bg-[#F8FAFC] dark:bg-[#111629] text-[#64748B] dark:text-[#8E98B8] font-bold border-b border-[#F1F5F9] dark:border-[#232C47] uppercase text-[10px] tracking-wider">
                    <tr>
                      <th className="py-2.5 px-4">USERNAME</th>
                      <th className="py-2.5 px-4">FULL NAME</th>
                      <th className="py-2.5 px-4">ROLE</th>
                      <th className="py-2.5 px-4">STATUS</th>
                      <th className="py-2.5 px-4 text-right">CREATED</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#F1F5F9] dark:divide-[#232C47]">
                    {staffUsers.slice(0, 5).map((u) => (
                      <tr key={u.id} className="hover:bg-slate-50/70 dark:hover:bg-white/[0.02] transition-colors">
                        <td className="py-3 px-4 font-mono font-medium text-[#0F172A] dark:text-white">{u.username}</td>
                        <td className="py-3 px-4 font-semibold text-[#0F172A] dark:text-white whitespace-nowrap">{u.name}</td>
                        <td className="py-3 px-4">
                          <span className="bg-slate-100 dark:bg-slate-800 text-[#475569] dark:text-[#CBD5E1] px-2 py-0.5 rounded text-[10.5px] font-semibold">
                            {u.role}
                          </span>
                        </td>
                        <td className="py-3 px-4">
                          <span className="bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 px-2 py-0.5 rounded-full text-[10.5px] font-semibold">
                            {u.status}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-right text-[#64748B] dark:text-[#8E98B8] whitespace-nowrap">{u.createdAt}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="bg-white dark:bg-[#151B2E] rounded-2xl border border-[#E2E8F0] dark:border-[#232C47] overflow-hidden shadow-2xs flex flex-col justify-between">
              <div>
                <div className="bg-[#1E293B] px-5 py-3.5 flex items-center justify-between text-white font-semibold text-[14px] shadow-xs">
                  <div className="flex items-center gap-2">
                    <History className="w-4 h-4" />
                    <span>Recent Activity</span>
                  </div>
                  <span className="flex items-center gap-1.5 text-[11px] text-emerald-400 font-medium">
                    <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                    <span>Live Audit</span>
                  </span>
                </div>

                <div className="max-h-[340px] overflow-y-auto divide-y divide-[#F1F5F9] dark:divide-[#232C47]">
                  {leadLogs.length === 0 ? (
                    <div className="p-8 text-center text-[13px] text-[#64748B] dark:text-[#8E98B8]">
                      No recent activity logs yet.
                    </div>
                  ) : (
                    leadLogs.slice(0, 8).map((log) => (
                      <div key={log.id} className="p-3.5 hover:bg-slate-50/70 dark:hover:bg-white/[0.02] transition-colors text-[12px]">
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2 font-semibold text-[#0F172A] dark:text-white">
                            <span>{log.createdBy || 'System'}</span>
                            <span className="text-[#64748B] dark:text-[#8E98B8] font-normal">·</span>
                            <span className="text-emerald-600 dark:text-emerald-400 font-medium">{log.stage}</span>
                          </div>
                          <span className="text-[11px] text-[#94A3B8] shrink-0">{log.timestamp}</span>
                        </div>
                        <p className="text-[#475569] dark:text-[#94A3B8] text-[11.5px] mt-1 truncate">
                          {log.leadId}: {log.leadName} — {log.actionText}
                        </p>
                      </div>
                    ))
                  )}
                </div>
              </div>

              <div className="p-3 text-center border-t border-[#F1F5F9] dark:border-[#232C47]">
                <button
                  type="button"
                  onClick={() => navigate('/reports/activity')}
                  className="text-[13px] font-semibold text-[#0F172A] dark:text-white hover:text-[#5B46F6] dark:hover:text-[#818CF8] transition cursor-pointer inline-flex items-center gap-1.5"
                >
                  <span>View All Activity</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default DashboardPage;
