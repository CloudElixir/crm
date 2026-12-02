import React, { useState, useMemo } from 'react';
import { useParams, useNavigate, Navigate } from 'react-router-dom';
import {
  ArrowLeft,
  Download,
  Search,
  Filter,
  History,
  MapPin,
  ClipboardList,
  BarChart2,
  CalendarRange,
  Globe,
  Users,
  FileDown,
  CheckCircle2,
  Clock,
  AlertCircle,
  FileText,
} from 'lucide-react';
import { useQuotation } from '@/context/QuotationContext';

interface ReportMeta {
  title: string;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
  badgeBg: string;
}

const EmptyReportRow: React.FC<{ message?: string }> = ({
  message = 'No records found for this report.',
}) => (
  <div className="px-5 py-12 text-center text-[13px] text-[#64748B] dark:text-[#8E98B8]">
    {message}
  </div>
);

export const ReportDetailPage: React.FC = () => {
  const { reportSlug } = useParams<{ reportSlug: string }>();
  const navigate = useNavigate();
  const {
    authUser,
    leads,
    quotations,
    bookings,
    leadReminders,
    staffUsers,
    leadLogs,
    masterDestinations,
  } = useQuotation();

  const isAdmin =
    authUser?.role === 'Agency Admin' ||
    authUser?.role === 'Company Admin' ||
    (authUser?.role as any) === 'admin';

  const [searchQuery, setSearchQuery] = useState('');
  const [periodFilter, setPeriodFilter] = useState('All Time');
  const [staffFilter, setStaffFilter] = useState('All Staff');
  const [copiedNotice, setCopiedNotice] = useState(false);

  const metaMap: Record<string, ReportMeta> = {
    activity: {
      title: 'Activity Reports',
      description: 'Track user activities and system events across the portal',
      icon: History,
      badgeBg: 'bg-[#5B46F6]',
    },
    geographic: {
      title: 'Geographic Distribution',
      description: 'Analyze lead volume, conversions and revenue by cities and destinations',
      icon: MapPin,
      badgeBg: 'bg-[#059669]',
    },
    'follow-ups': {
      title: 'Follow-up Reports',
      description: 'Track upcoming, scheduled and overdue client follow-ups',
      icon: ClipboardList,
      badgeBg: 'bg-[#D97706]',
    },
    revenue: {
      title: 'Booking Revenue Analysis',
      description: 'Comprehensive financial revenue, vendor costs, and profit margin ledger',
      icon: BarChart2,
      badgeBg: 'bg-[#0D9488]',
    },
    'travel-dates': {
      title: 'Travel Date Analysis',
      description: 'Analyze seasonal booking trends and departure schedules',
      icon: CalendarRange,
      badgeBg: 'bg-[#0284C7]',
    },
    'international-domestic': {
      title: 'International vs Domestic',
      description: 'Comparative performance analysis between international and domestic travel',
      icon: Globe,
      badgeBg: 'bg-[#E11D48]',
    },
    'staff-activity': {
      title: 'Staff Daily Activity',
      description: 'Leads assigned, quotations created, and sales metrics per staff member',
      icon: Users,
      badgeBg: 'bg-[#F43F5E]',
    },
    'lead-export': {
      title: 'Lead Data Export',
      description: 'Filter, view and export comprehensive CRM lead records to CSV',
      icon: FileDown,
      badgeBg: 'bg-[#475569]',
    },
  };

  const currentMeta = metaMap[reportSlug || ''] || metaMap.activity;
  const Icon = currentMeta.icon;

  // 1. Live Activity Logs
  const activityData = useMemo(() => {
    return (leadLogs || []).map((log) => ({
      id: log.id,
      timestamp: log.timestamp || '—',
      user: log.createdBy || 'System',
      role: log.createdBy === 'Harish' ? 'Agency Admin' : 'Staff',
      module: 'Leads',
      action: `${log.leadId} (${log.leadName}): ${log.actionText}`,
      ip: 'Local Session',
      status: 'Success',
    }));
  }, [leadLogs]);

  // 2. Live Geographic Distribution
  const geographicData = useMemo(() => {
    const destMap = new Map<
      string,
      { destination: string; country: string; type: string; enquiries: number; bookings: number; revenue: number }
    >();

    for (const lead of leads) {
      const dest = (lead.destination || 'Unspecified').trim();
      const matchedMaster = masterDestinations.find(
        (md) => md.name.toLowerCase() === dest.toLowerCase()
      );
      const existing = destMap.get(dest) || {
        destination: dest,
        country: matchedMaster?.country || (lead.departingCountry ? 'Domestic / Intl' : '—'),
        type: matchedMaster?.type || (/india|kerala|kashmir|goa|himachal|andaman|rajasthan/i.test(dest) ? 'Domestic' : 'International'),
        enquiries: 0,
        bookings: 0,
        revenue: 0,
      };
      existing.enquiries += 1;
      if (lead.isBooked || lead.stage === 'Booking Confirmed' || lead.status === 'Booked') {
        existing.bookings += 1;
      }
      destMap.set(dest, existing);
    }

    for (const b of bookings) {
      const dest = (b.destination || 'Unspecified').trim();
      const existing = destMap.get(dest) || {
        destination: dest,
        country: '—',
        type: b.tripType || 'International',
        enquiries: 0,
        bookings: 0,
        revenue: 0,
      };
      existing.bookings += 1;
      existing.revenue += b.totalPayable || b.customerAmount || 0;
      destMap.set(dest, existing);
    }

    return Array.from(destMap.entries()).map(([key, row], idx) => ({
      id: `geo-${idx}-${key}`,
      ...row,
      convRate:
        row.enquiries > 0
          ? `${((row.bookings / row.enquiries) * 100).toFixed(1)}%`
          : '0.0%',
    }));
  }, [leads, bookings, masterDestinations]);

  // 3. Live Follow-up Reports
  const followUpData = useMemo(() => {
    return (leadReminders || []).map((rem) => {
      const isCompleted = rem.status === 'completed' || rem.status === 'Completed';
      const isOverdue =
        !isCompleted &&
        (rem.status === 'Overdue' ||
          (rem.dueDateTime ? new Date(rem.dueDateTime).getTime() < Date.now() : false));
      const statusLabel = isCompleted ? 'Completed' : isOverdue ? 'Overdue' : 'Scheduled';
      return {
        id: rem.id,
        leadId: rem.leadCode || rem.leadId || '—',
        client: rem.leadName || rem.title || '—',
        phone: rem.leadPhone || '—',
        staff: rem.assignedTo || rem.assignee || 'Unassigned',
        type: rem.categoryType || rem.title || 'Follow-up',
        dueDate: rem.dueDateTime ? rem.dueDateTime.split('T')[0] : '—',
        priority: rem.priority || 'Medium',
        status: statusLabel,
      };
    });
  }, [leadReminders]);

  // 4. Live Booking Revenue Analysis
  const revenueData = useMemo(() => {
    return (bookings || []).map((b) => {
      const gross = b.totalPayable || b.customerAmount || 0;
      const vendorCost = b.vendorCosts || 0;
      const gst = b.gstAmount || 0;
      const tcs = b.tcsAmount || 0;
      const profit = b.netProfit ?? gross - vendorCost - gst - tcs;
      const margin = gross > 0 ? `${((profit / gross) * 100).toFixed(1)}%` : '0.0%';
      return {
        id: b.id,
        bookingId: b.bookingCode,
        client: b.customerName,
        destination: b.destination || b.title,
        gross,
        vendorCost,
        gst,
        tcs,
        profit,
        margin,
      };
    });
  }, [bookings]);

  // 5. Live Travel Date Analysis
  const travelDateData = useMemo(() => {
    const monthMap = new Map<
      string,
      { trips: number; pax: number; destinations: Set<string>; pipelineRevenue: number; confirmed: number }
    >();
    for (const b of bookings) {
      const period = b.travelMonth || b.travelDate || 'Unscheduled';
      const entry = monthMap.get(period) || {
        trips: 0,
        pax: 0,
        destinations: new Set<string>(),
        pipelineRevenue: 0,
        confirmed: 0,
      };
      entry.trips += 1;
      entry.pax += b.travelersCount || 2;
      if (b.destination) entry.destinations.add(b.destination);
      entry.pipelineRevenue += b.totalPayable || b.customerAmount || 0;
      if (b.status === 'Confirmed' || b.status === 'Completed') entry.confirmed += 1;
      monthMap.set(period, entry);
    }

    return Array.from(monthMap.entries()).map(([period, data], idx) => ({
      id: `td-${idx}`,
      period,
      trips: data.trips,
      pax: data.pax,
      destinations: Array.from(data.destinations).join(', ') || '—',
      pipelineRevenue: data.pipelineRevenue,
      status:
        data.trips > 0
          ? `${Math.round((data.confirmed / data.trips) * 100)}% Confirmed`
          : '0% Confirmed',
      trend: 'Live',
    }));
  }, [bookings]);

  // 6. Live International vs Domestic
  const intlDomData = useMemo(() => {
    if (leads.length === 0 && bookings.length === 0) return [];
    const buckets: Record<'International' | 'Domestic', { leads: number; bookings: number; gross: number; profit: number; nights: number; dests: Set<string> }> = {
      International: { leads: 0, bookings: 0, gross: 0, profit: 0, nights: 0, dests: new Set() },
      Domestic: { leads: 0, bookings: 0, gross: 0, profit: 0, nights: 0, dests: new Set() },
    };

    const isDomesticDest = (dest: string) =>
      /india|kerala|kashmir|goa|himachal|andaman|rajasthan|karnataka|ladakh|sikkim|assam/i.test(dest);

    for (const l of leads) {
      const cat = isDomesticDest(l.destination || '') ? 'Domestic' : 'International';
      buckets[cat].leads += 1;
      buckets[cat].nights += l.totalNights || 0;
      if (l.destination) buckets[cat].dests.add(l.destination);
    }

    for (const b of bookings) {
      const cat =
        b.tripType === 'Domestic' || isDomesticDest(b.destination || '')
          ? 'Domestic'
          : 'International';
      buckets[cat].bookings += 1;
      buckets[cat].gross += b.totalPayable || b.customerAmount || 0;
      buckets[cat].profit += b.netProfit || 0;
      if (b.destination) buckets[cat].dests.add(b.destination);
    }

    return (['International', 'Domestic'] as const)
      .filter((k) => buckets[k].leads > 0 || buckets[k].bookings > 0)
      .map((k, idx) => {
        const d = buckets[k];
        return {
          id: `id-${idx}`,
          category: k,
          destinations: Array.from(d.dests).slice(0, 5).join(', ') || '—',
          leads: d.leads,
          bookings: d.bookings,
          avgNights: d.leads > 0 ? `${(d.nights / d.leads).toFixed(1)}N` : '0.0N',
          avgValue: d.bookings > 0 ? Math.round(d.gross / d.bookings) : 0,
          gross: d.gross,
          winRate: d.leads > 0 ? `${((d.bookings / d.leads) * 100).toFixed(1)}%` : '0.0%',
          margin: d.gross > 0 ? `${((d.profit / d.gross) * 100).toFixed(1)}%` : '0.0%',
        };
      });
  }, [leads, bookings]);

  // 7. Live Staff Daily Activity
  const staffActivityData = useMemo(() => {
    return (staffUsers || []).map((u) => {
      const uName = u.name.toLowerCase();
      const userLeads = leads.filter(
        (l) => (l.assignee || '').toLowerCase() === uName || (l.assignee || '').toLowerCase() === u.username.toLowerCase()
      );
      const userQuotes = quotations.filter(
        (q) => (q.agent?.name || '').toLowerCase() === uName
      );
      const userFollowUps = leadReminders.filter(
        (r) => (r.assignedTo || r.assignee || '').toLowerCase() === uName
      );
      const bookedLeads = userLeads.filter(
        (l) => l.isBooked || l.stage === 'Booking Confirmed' || l.status === 'Booked'
      );
      const revenue = bookedLeads.reduce((s, l) => s + (l.amount || l.budget || 0), 0);
      return {
        id: u.id,
        name: u.name,
        role: u.role,
        leads: userLeads.length,
        quotations: userQuotes.length,
        followUps: userFollowUps.length,
        bookings: bookedLeads.length,
        revenue,
        convRate:
          userLeads.length > 0
            ? `${((bookedLeads.length / userLeads.length) * 100).toFixed(1)}%`
            : '0.0%',
      };
    });
  }, [staffUsers, leads, quotations, leadReminders]);

  if (!isAdmin) {
    return <Navigate to="/dashboard" replace state={{ accessDenied: true }} />;
  }

  const handleExportCSV = (filename: string, headers: string[], rows: (string | number)[][]) => {
    const escapeCell = (cell: string | number) => {
      const str = String(cell ?? '');
      if (str.includes(',') || str.includes('"') || str.includes('\n')) {
        return `"${str.replace(/"/g, '""')}"`;
      }
      return str;
    };

    const csvContent = [
      headers.map(escapeCell).join(','),
      ...rows.map((row) => row.map(escapeCell).join(',')),
    ].join('\r\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', filename);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    setCopiedNotice(true);
    setTimeout(() => setCopiedNotice(false), 3000);
  };

  const handleExportCurrentReport = () => {
    const dateStr = new Date().toISOString().slice(0, 10);
    switch (reportSlug) {
      case 'activity': {
        const headers = ['Timestamp', 'User', 'Role', 'Module', 'Action & Details', 'IP / Device', 'Status'];
        const rows = activityData.map((d) => [d.timestamp, d.user, d.role, d.module, d.action, d.ip, d.status]);
        handleExportCSV(`activity_report_${dateStr}.csv`, headers, rows);
        break;
      }
      case 'geographic': {
        const headers = ['Destination / City', 'Country', 'Type', 'Enquiries', 'Bookings', 'Conversion Rate', 'Gross Revenue (INR)'];
        const rows = geographicData.map((d) => [d.destination, d.country, d.type, d.enquiries, d.bookings, d.convRate, d.revenue]);
        handleExportCSV(`geographic_distribution_${dateStr}.csv`, headers, rows);
        break;
      }
      case 'follow-ups': {
        const headers = ['Lead ID', 'Client Name', 'Phone', 'Staff Member', 'Follow-up Type', 'Due Date', 'Priority', 'Status'];
        const rows = followUpData.map((d) => [d.leadId, d.client, d.phone, d.staff, d.type, d.dueDate, d.priority, d.status]);
        handleExportCSV(`follow_up_report_${dateStr}.csv`, headers, rows);
        break;
      }
      case 'revenue': {
        const headers = ['Booking ID', 'Client Name', 'Destination', 'Gross Value (INR)', 'Vendor Cost (INR)', 'GST (INR)', 'TCS (INR)', 'Net Profit (INR)', 'Margin'];
        const rows = revenueData.map((d) => [d.bookingId, d.client, d.destination, d.gross, d.vendorCost, d.gst, d.tcs, d.profit, d.margin]);
        handleExportCSV(`booking_revenue_report_${dateStr}.csv`, headers, rows);
        break;
      }
      case 'travel-dates': {
        const headers = ['Period', 'Confirmed Trips', 'PAX', 'Destinations', 'Pipeline Revenue (INR)', 'Status', 'Trend'];
        const rows = travelDateData.map((d) => [d.period, d.trips, d.pax, d.destinations, d.pipelineRevenue, d.status, d.trend]);
        handleExportCSV(`travel_date_analysis_${dateStr}.csv`, headers, rows);
        break;
      }
      case 'international-domestic': {
        const headers = ['Category', 'Destinations', 'Leads', 'Bookings', 'Avg Duration', 'Avg Value (INR)', 'Gross Turnover (INR)', 'Win Rate', 'Margin'];
        const rows = intlDomData.map((d) => [d.category, d.destinations, d.leads, d.bookings, d.avgNights, d.avgValue, d.gross, d.winRate, d.margin]);
        handleExportCSV(`intl_vs_domestic_report_${dateStr}.csv`, headers, rows);
        break;
      }
      case 'staff-activity': {
        const headers = ['Staff Member', 'Role', 'Leads Assigned', 'Quotations Sent', 'Follow-ups Done', 'Bookings Closed', 'Total Sales (INR)', 'Conversion Rate'];
        const rows = staffActivityData.map((d) => [d.name, d.role, d.leads, d.quotations, d.followUps, d.bookings, d.revenue, d.convRate]);
        handleExportCSV(`staff_daily_activity_${dateStr}.csv`, headers, rows);
        break;
      }
      case 'lead-export':
      default: {
        const headers = ['Lead ID', 'Client Name', 'Phone', 'Email', 'Destination', 'Trip Duration', 'Travel Date', 'Budget (INR)', 'Stage', 'Assignee', 'Created At'];
        const rows = leads.map((l) => [
          l.leadId,
          l.name,
          l.phone,
          l.email || '',
          l.destination,
          l.tripDuration || `${l.totalNights || 0}N Total`,
          l.travelDate || '',
          l.budget || 0,
          l.stage || l.status,
          l.assignee || 'Unassigned',
          l.createdAt || '',
        ]);
        handleExportCSV(`lead_crm_export_${dateStr}.csv`, headers, rows);
        break;
      }
    }
  };

  // Live Summary KPI metrics for the top strip
  const totalGrossRev = revenueData.reduce((s, r) => s + r.gross, 0);
  const totalVendorCost = revenueData.reduce((s, r) => s + r.vendorCost, 0);
  const totalNetProfit = revenueData.reduce((s, r) => s + r.profit, 0);
  const avgProfitMarginPct =
    totalGrossRev > 0 ? ((totalNetProfit / totalGrossRev) * 100).toFixed(2) : '0.00';

  const topGeoDest = geographicData.length > 0 ? geographicData[0].destination : '—';
  const totalGeoEnq = geographicData.reduce((s, g) => s + g.enquiries, 0);
  const intlGeoEnq = geographicData
    .filter((g) => g.type === 'International')
    .reduce((s, g) => s + g.enquiries, 0);
  const domGeoEnq = totalGeoEnq - intlGeoEnq;
  const intlSharePct = totalGeoEnq > 0 ? ((intlGeoEnq / totalGeoEnq) * 100).toFixed(1) : '0.0';
  const domSharePct = totalGeoEnq > 0 ? ((domGeoEnq / totalGeoEnq) * 100).toFixed(1) : '0.0';

  const scheduledFollowUps = followUpData.filter((f) => f.status === 'Scheduled').length;
  const overdueFollowUps = followUpData.filter((f) => f.status === 'Overdue').length;
  const completedFollowUps = followUpData.filter((f) => f.status === 'Completed').length;

  const totalStaffQuotes = staffActivityData.reduce((s, st) => s + st.quotations, 0);
  const totalStaffBookings = staffActivityData.reduce((s, st) => s + st.bookings, 0);
  const topStaff =
    staffActivityData.find((st) => st.bookings > 0 || st.leads > 0)?.name || '—';

  const filteredActivity = activityData.filter(
    (d) =>
      (!searchQuery ||
        d.action.toLowerCase().includes(searchQuery.toLowerCase()) ||
        d.user.toLowerCase().includes(searchQuery.toLowerCase())) &&
      (staffFilter === 'All Staff' || d.user.toLowerCase().includes(staffFilter.toLowerCase()))
  );

  const filteredGeo = geographicData.filter(
    (d) =>
      !searchQuery ||
      d.destination.toLowerCase().includes(searchQuery.toLowerCase()) ||
      d.country.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const filteredFollowUps = followUpData.filter(
    (d) =>
      (!searchQuery ||
        d.client.toLowerCase().includes(searchQuery.toLowerCase()) ||
        d.staff.toLowerCase().includes(searchQuery.toLowerCase())) &&
      (staffFilter === 'All Staff' || d.staff.toLowerCase().includes(staffFilter.toLowerCase()))
  );

  const filteredRevenue = revenueData.filter(
    (d) =>
      !searchQuery ||
      d.client.toLowerCase().includes(searchQuery.toLowerCase()) ||
      d.destination.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const filteredStaff = staffActivityData.filter(
    (d) =>
      (!searchQuery || d.name.toLowerCase().includes(searchQuery.toLowerCase())) &&
      (staffFilter === 'All Staff' || d.name.toLowerCase().includes(staffFilter.toLowerCase()))
  );

  const filteredLeads = leads.filter(
    (l) =>
      (!searchQuery ||
        l.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        l.phone.includes(searchQuery) ||
        l.destination.toLowerCase().includes(searchQuery.toLowerCase())) &&
      (staffFilter === 'All Staff' || (l.assignee || '').toLowerCase().includes(staffFilter.toLowerCase()))
  );

  return (
    <div className="bg-[#F4F6FB] dark:bg-[#0E1324] min-h-[calc(100vh-56px)] p-6 space-y-5 transition-colors">
      {/* 1. Top Navigation & Action Row */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <button
            type="button"
            onClick={() => navigate('/reports')}
            className="text-[13px] font-medium text-[#475569] dark:text-[#8E98B8] hover:text-[#0F172A] dark:hover:text-white flex items-center gap-1.5 transition-colors cursor-pointer group mb-2"
          >
            <ArrowLeft className="w-4 h-4 group-hover:-translate-x-0.5 transition-transform" />
            <span>Back to Reports</span>
          </button>

          <div className="flex items-center gap-3">
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-white shadow-xs ${currentMeta.badgeBg}`}>
              <Icon className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-[22px] font-bold text-[#0F172A] dark:text-white tracking-tight">
                {currentMeta.title}
              </h1>
              <p className="text-[12.5px] text-[#64748B] dark:text-[#8E98B8]">
                {currentMeta.description}
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {copiedNotice && (
            <span className="text-[12px] font-semibold text-emerald-600 dark:text-emerald-400 flex items-center gap-1 bg-emerald-50 dark:bg-emerald-950/40 px-3 py-1.5 rounded-xl border border-emerald-200 dark:border-emerald-800 animate-in fade-in">
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>CSV Downloaded!</span>
            </span>
          )}
          <button
            type="button"
            onClick={handleExportCurrentReport}
            className="bg-[#5B46F6] hover:bg-[#4F46E5] text-white rounded-xl px-4 py-2 text-[13px] font-semibold flex items-center gap-2 transition-colors shadow-xs cursor-pointer"
          >
            <Download className="w-4 h-4" />
            <span>Export CSV</span>
          </button>
        </div>
      </div>

      {/* 2. Filter Bar */}
      <div className="bg-white dark:bg-[#151B2E] border border-[#E2E8F0] dark:border-[#232C47] rounded-2xl p-4 shadow-2xs flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3">
          <div className="bg-white dark:bg-[#111629] border border-[#E2E8F0] dark:border-[#26304D] rounded-xl px-3.5 py-1.5 flex items-center gap-2 w-full sm:w-[260px] shadow-2xs focus-within:border-[#5B46F6]">
            <Search className="w-4 h-4 text-[#94A3B8] shrink-0" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search in report..."
              className="text-[12px] text-[#0F172A] dark:text-white placeholder:text-[#94A3B8] dark:placeholder:text-[#64748B] w-full outline-none bg-transparent"
            />
          </div>

          <div className="flex items-center gap-1.5">
            <span className="text-[12px] text-[#64748B] dark:text-[#8E98B8] font-medium">Period:</span>
            <select
              value={periodFilter}
              onChange={(e) => setPeriodFilter(e.target.value)}
              className="text-[12px] border border-[#E2E8F0] dark:border-[#26304D] rounded-xl px-2.5 py-1.5 bg-white dark:bg-[#111629] text-[#0F172A] dark:text-white outline-none cursor-pointer"
            >
              <option value="All Time">All Time</option>
              <option value="This Month">This Month</option>
              <option value="Last Month">Last Month</option>
              <option value="This Quarter">This Quarter</option>
              <option value="FY 2026-27">FY 2026-27</option>
            </select>
          </div>

          <div className="flex items-center gap-1.5">
            <span className="text-[12px] text-[#64748B] dark:text-[#8E98B8] font-medium">Staff:</span>
            <select
              value={staffFilter}
              onChange={(e) => setStaffFilter(e.target.value)}
              className="text-[12px] border border-[#E2E8F0] dark:border-[#26304D] rounded-xl px-2.5 py-1.5 bg-white dark:bg-[#111629] text-[#0F172A] dark:text-white outline-none cursor-pointer"
            >
              <option value="All Staff">All Staff</option>
              {(staffUsers || []).map((u) => (
                <option key={u.id} value={u.name}>
                  {u.name} ({u.role})
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="text-[12px] font-semibold text-[#64748B] dark:text-[#8E98B8] flex items-center gap-1.5">
          <Filter className="w-3.5 h-3.5 text-[#5B46F6]" />
          <span>Real-time Skyra Holidays telemetry</span>
        </div>
      </div>

      {/* 3. Summary KPI Cards Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {reportSlug === 'revenue' ? (
          <>
            <div className="bg-white dark:bg-[#151B2E] rounded-2xl border border-[#E2E8F0] dark:border-[#232C47] p-4 shadow-2xs">
              <span className="text-[11.5px] font-semibold text-[#64748B] dark:text-[#8E98B8] block">Total Gross Revenue</span>
              <span className="text-[20px] font-bold text-[#0F172A] dark:text-white mt-1 block">₹{totalGrossRev.toLocaleString('en-IN')}</span>
            </div>
            <div className="bg-white dark:bg-[#151B2E] rounded-2xl border border-[#E2E8F0] dark:border-[#232C47] p-4 shadow-2xs">
              <span className="text-[11.5px] font-semibold text-[#64748B] dark:text-[#8E98B8] block">Total Vendor Cost</span>
              <span className="text-[20px] font-bold text-[#EF4444] mt-1 block">₹{totalVendorCost.toLocaleString('en-IN')}</span>
            </div>
            <div className="bg-white dark:bg-[#151B2E] rounded-2xl border border-[#E2E8F0] dark:border-[#232C47] p-4 shadow-2xs">
              <span className="text-[11.5px] font-semibold text-[#64748B] dark:text-[#8E98B8] block">Net Gross Profit</span>
              <span className="text-[20px] font-bold text-[#059669] mt-1 block">₹{totalNetProfit.toLocaleString('en-IN')}</span>
            </div>
            <div className="bg-white dark:bg-[#151B2E] rounded-2xl border border-[#E2E8F0] dark:border-[#232C47] p-4 shadow-2xs">
              <span className="text-[11.5px] font-semibold text-[#64748B] dark:text-[#8E98B8] block">Avg Profit Margin</span>
              <span className="text-[20px] font-bold text-[#5B46F6] mt-1 block">{avgProfitMarginPct}%</span>
            </div>
          </>
        ) : reportSlug === 'geographic' ? (
          <>
            <div className="bg-white dark:bg-[#151B2E] rounded-2xl border border-[#E2E8F0] dark:border-[#232C47] p-4 shadow-2xs">
              <span className="text-[11.5px] font-semibold text-[#64748B] dark:text-[#8E98B8] block">Top Destination</span>
              <span className="text-[20px] font-bold text-[#0F172A] dark:text-white mt-1 block">{topGeoDest}</span>
            </div>
            <div className="bg-white dark:bg-[#151B2E] rounded-2xl border border-[#E2E8F0] dark:border-[#232C47] p-4 shadow-2xs">
              <span className="text-[11.5px] font-semibold text-[#64748B] dark:text-[#8E98B8] block">International Share</span>
              <span className="text-[20px] font-bold text-[#059669] mt-1 block">{intlSharePct}%</span>
            </div>
            <div className="bg-white dark:bg-[#151B2E] rounded-2xl border border-[#E2E8F0] dark:border-[#232C47] p-4 shadow-2xs">
              <span className="text-[11.5px] font-semibold text-[#64748B] dark:text-[#8E98B8] block">Domestic Share</span>
              <span className="text-[20px] font-bold text-[#0284C7] mt-1 block">{domSharePct}%</span>
            </div>
            <div className="bg-white dark:bg-[#151B2E] rounded-2xl border border-[#E2E8F0] dark:border-[#232C47] p-4 shadow-2xs">
              <span className="text-[11.5px] font-semibold text-[#64748B] dark:text-[#8E98B8] block">Active Hubs</span>
              <span className="text-[20px] font-bold text-[#5B46F6] mt-1 block">{geographicData.length} Destinations</span>
            </div>
          </>
        ) : reportSlug === 'follow-ups' ? (
          <>
            <div className="bg-white dark:bg-[#151B2E] rounded-2xl border border-[#E2E8F0] dark:border-[#232C47] p-4 shadow-2xs">
              <span className="text-[11.5px] font-semibold text-[#64748B] dark:text-[#8E98B8] block">Pending Follow-ups</span>
              <span className="text-[20px] font-bold text-[#D97706] mt-1 block">{scheduledFollowUps} Scheduled</span>
            </div>
            <div className="bg-white dark:bg-[#151B2E] rounded-2xl border border-[#E2E8F0] dark:border-[#232C47] p-4 shadow-2xs">
              <span className="text-[11.5px] font-semibold text-[#64748B] dark:text-[#8E98B8] block">Overdue Action Calls</span>
              <span className="text-[20px] font-bold text-[#EF4444] mt-1 block">{overdueFollowUps} Overdue</span>
            </div>
            <div className="bg-white dark:bg-[#151B2E] rounded-2xl border border-[#E2E8F0] dark:border-[#232C47] p-4 shadow-2xs">
              <span className="text-[11.5px] font-semibold text-[#64748B] dark:text-[#8E98B8] block">Total Tracked</span>
              <span className="text-[20px] font-bold text-[#0284C7] mt-1 block">{followUpData.length} Items</span>
            </div>
            <div className="bg-white dark:bg-[#151B2E] rounded-2xl border border-[#E2E8F0] dark:border-[#232C47] p-4 shadow-2xs">
              <span className="text-[11.5px] font-semibold text-[#64748B] dark:text-[#8E98B8] block">Completed</span>
              <span className="text-[20px] font-bold text-[#059669] mt-1 block">{completedFollowUps} Closed</span>
            </div>
          </>
        ) : reportSlug === 'staff-activity' ? (
          <>
            <div className="bg-white dark:bg-[#151B2E] rounded-2xl border border-[#E2E8F0] dark:border-[#232C47] p-4 shadow-2xs">
              <span className="text-[11.5px] font-semibold text-[#64748B] dark:text-[#8E98B8] block">Active Specialists</span>
              <span className="text-[20px] font-bold text-[#0F172A] dark:text-white mt-1 block">{staffActivityData.length} Staff</span>
            </div>
            <div className="bg-white dark:bg-[#151B2E] rounded-2xl border border-[#E2E8F0] dark:border-[#232C47] p-4 shadow-2xs">
              <span className="text-[11.5px] font-semibold text-[#64748B] dark:text-[#8E98B8] block">Total Quotations Sent</span>
              <span className="text-[20px] font-bold text-[#5B46F6] mt-1 block">{totalStaffQuotes} Quotes</span>
            </div>
            <div className="bg-white dark:bg-[#151B2E] rounded-2xl border border-[#E2E8F0] dark:border-[#232C47] p-4 shadow-2xs">
              <span className="text-[11.5px] font-semibold text-[#64748B] dark:text-[#8E98B8] block">Bookings Closed</span>
              <span className="text-[20px] font-bold text-[#059669] mt-1 block">{totalStaffBookings} Closed</span>
            </div>
            <div className="bg-white dark:bg-[#151B2E] rounded-2xl border border-[#E2E8F0] dark:border-[#232C47] p-4 shadow-2xs">
              <span className="text-[11.5px] font-semibold text-[#64748B] dark:text-[#8E98B8] block">Top Performer</span>
              <span className="text-[20px] font-bold text-[#F43F5E] mt-1 block">{topStaff}</span>
            </div>
          </>
        ) : (
          <>
            <div className="bg-white dark:bg-[#151B2E] rounded-2xl border border-[#E2E8F0] dark:border-[#232C47] p-4 shadow-2xs">
              <span className="text-[11.5px] font-semibold text-[#64748B] dark:text-[#8E98B8] block">Total Data Records</span>
              <span className="text-[20px] font-bold text-[#0F172A] dark:text-white mt-1 block">
                {reportSlug === 'activity'
                  ? filteredActivity.length
                  : reportSlug === 'travel-dates'
                    ? travelDateData.length
                    : reportSlug === 'international-domestic'
                      ? intlDomData.length
                      : filteredLeads.length}{' '}
                Records
              </span>
            </div>
            <div className="bg-white dark:bg-[#151B2E] rounded-2xl border border-[#E2E8F0] dark:border-[#232C47] p-4 shadow-2xs">
              <span className="text-[11.5px] font-semibold text-[#64748B] dark:text-[#8E98B8] block">Export Format</span>
              <span className="text-[20px] font-bold text-[#059669] mt-1 block">Standard CSV</span>
            </div>
            <div className="bg-white dark:bg-[#151B2E] rounded-2xl border border-[#E2E8F0] dark:border-[#232C47] p-4 shadow-2xs">
              <span className="text-[11.5px] font-semibold text-[#64748B] dark:text-[#8E98B8] block">System Health</span>
              <span className="text-[20px] font-bold text-[#0284C7] mt-1 block">100% Operational</span>
            </div>
            <div className="bg-white dark:bg-[#151B2E] rounded-2xl border border-[#E2E8F0] dark:border-[#232C47] p-4 shadow-2xs">
              <span className="text-[11.5px] font-semibold text-[#64748B] dark:text-[#8E98B8] block">Last Synced</span>
              <span className="text-[20px] font-bold text-[#5B46F6] mt-1 block">Just Now</span>
            </div>
          </>
        )}
      </div>

      {/* 4. Report Data Table */}
      <div className="bg-white dark:bg-[#151B2E] rounded-2xl border border-[#E2E8F0] dark:border-[#232C47] shadow-2xs overflow-hidden">
        {reportSlug === 'activity' && (
          <div>
            <div className="bg-gradient-to-r from-[#4338CA] via-[#4F46E5] to-[#3B82F6] text-white px-5 py-3 text-[11px] font-bold uppercase tracking-wider grid grid-cols-[160px_160px_110px_1fr_180px_90px] items-center gap-3">
              <div>TIMESTAMP</div>
              <div>USER</div>
              <div>MODULE</div>
              <div>ACTION &amp; EVENT DETAILS</div>
              <div>IP / DEVICE</div>
              <div className="text-right">STATUS</div>
            </div>
            <div className="divide-y divide-[#F1F5F9] dark:divide-[#232C47]">
              {filteredActivity.length === 0 ? (
                <EmptyReportRow message="No activity logs recorded yet." />
              ) : (
                filteredActivity.map((row) => (
                  <div key={row.id} className="px-5 py-3.5 grid grid-cols-[160px_160px_110px_1fr_180px_90px] items-center gap-3 text-[12.5px] hover:bg-slate-50/70 dark:hover:bg-white/[0.02] transition-colors">
                    <div className="text-[#64748B] dark:text-[#8E98B8] font-mono text-[11.5px]">{row.timestamp}</div>
                    <div>
                      <div className="font-bold text-[#0F172A] dark:text-white leading-tight">{row.user}</div>
                      <div className="text-[11px] text-[#64748B] dark:text-[#8E98B8]">{row.role}</div>
                    </div>
                    <div>
                      <span className="bg-indigo-50 dark:bg-indigo-950/40 text-[#5B46F6] dark:text-[#818CF8] font-semibold text-[11px] px-2 py-0.5 rounded-md">
                        {row.module}
                      </span>
                    </div>
                    <div className="text-[#334155] dark:text-[#CBD5E1] font-medium leading-relaxed">{row.action}</div>
                    <div className="text-[#64748B] dark:text-[#8E98B8] text-[11px] font-mono truncate">{row.ip}</div>
                    <div className="text-right">
                      <span className="bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 font-bold text-[11px] px-2 py-0.5 rounded-full inline-flex items-center gap-1">
                        <CheckCircle2 className="w-3 h-3" />
                        <span>{row.status}</span>
                      </span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {reportSlug === 'geographic' && (
          <div>
            <div className="bg-gradient-to-r from-[#4338CA] via-[#4F46E5] to-[#3B82F6] text-white px-5 py-3 text-[11px] font-bold uppercase tracking-wider grid grid-cols-[1.5fr_1.2fr_120px_110px_110px_120px_140px] items-center gap-3">
              <div>DESTINATION / HUB</div>
              <div>COUNTRY</div>
              <div>TYPE</div>
              <div>ENQUIRIES</div>
              <div>BOOKINGS</div>
              <div>CONV. RATE</div>
              <div className="text-right">GROSS REVENUE</div>
            </div>
            <div className="divide-y divide-[#F1F5F9] dark:divide-[#232C47]">
              {filteredGeo.length === 0 ? (
                <EmptyReportRow message="No geographic inquiry or booking records yet." />
              ) : (
                filteredGeo.map((row) => (
                  <div key={row.id} className="px-5 py-3.5 grid grid-cols-[1.5fr_1.2fr_120px_110px_110px_120px_140px] items-center gap-3 text-[12.5px] hover:bg-slate-50/70 dark:hover:bg-white/[0.02] transition-colors">
                    <div className="font-bold text-[#0F172A] dark:text-white flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-[#059669]" />
                      <span>{row.destination}</span>
                    </div>
                    <div className="text-[#64748B] dark:text-[#8E98B8]">{row.country}</div>
                    <div>
                      <span className={`text-[11px] font-bold px-2 py-0.5 rounded-full ${row.type === 'International' ? 'bg-indigo-50 text-indigo-700 dark:bg-indigo-950/40 dark:text-indigo-300' : 'bg-amber-50 text-amber-700 dark:bg-amber-950/40 dark:text-amber-300'}`}>
                        {row.type}
                      </span>
                    </div>
                    <div className="font-semibold text-[#0F172A] dark:text-white">{row.enquiries}</div>
                    <div className="font-semibold text-emerald-600 dark:text-emerald-400">{row.bookings}</div>
                    <div className="font-bold text-[#5B46F6]">{row.convRate}</div>
                    <div className="text-right font-bold text-[#0F172A] dark:text-white">₹{row.revenue.toLocaleString('en-IN')}</div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {reportSlug === 'follow-ups' && (
          <div>
            <div className="bg-gradient-to-r from-[#4338CA] via-[#4F46E5] to-[#3B82F6] text-white px-5 py-3 text-[11px] font-bold uppercase tracking-wider grid grid-cols-[120px_1.4fr_130px_1.2fr_1.5fr_120px_100px_110px] items-center gap-3">
              <div>LEAD ID</div>
              <div>CLIENT NAME</div>
              <div>CONTACT</div>
              <div>ASSIGNED STAFF</div>
              <div>FOLLOW-UP TYPE</div>
              <div>DUE DATE</div>
              <div>PRIORITY</div>
              <div className="text-right">STATUS</div>
            </div>
            <div className="divide-y divide-[#F1F5F9] dark:divide-[#232C47]">
              {filteredFollowUps.length === 0 ? (
                <EmptyReportRow message="No follow-up reminders scheduled yet." />
              ) : (
                filteredFollowUps.map((row) => (
                  <div key={row.id} className="px-5 py-3.5 grid grid-cols-[120px_1.4fr_130px_1.2fr_1.5fr_120px_100px_110px] items-center gap-3 text-[12.5px] hover:bg-slate-50/70 dark:hover:bg-white/[0.02] transition-colors">
                    <div className="font-mono text-[11.5px] font-semibold text-[#5B46F6] dark:text-[#818CF8]">{row.leadId}</div>
                    <div className="font-bold text-[#0F172A] dark:text-white">{row.client}</div>
                    <div className="font-mono text-[#64748B] dark:text-[#8E98B8]">{row.phone}</div>
                    <div className="font-medium text-[#334155] dark:text-[#CBD5E1]">{row.staff}</div>
                    <div className="text-[#0F172A] dark:text-white">{row.type}</div>
                    <div className="text-[#64748B] dark:text-[#8E98B8]">{row.dueDate}</div>
                    <div>
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${row.priority === 'High' ? 'bg-red-50 text-red-700 dark:bg-red-950/40 dark:text-red-300' : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300'}`}>
                        {row.priority}
                      </span>
                    </div>
                    <div className="text-right">
                      <span className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full inline-flex items-center gap-1 ${row.status === 'Overdue' ? 'bg-red-100 text-red-800 dark:bg-red-950/60 dark:text-red-300' : row.status === 'Scheduled' ? 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300' : 'bg-blue-100 text-blue-800 dark:bg-blue-950/60 dark:text-blue-300'}`}>
                        {row.status === 'Overdue' ? <AlertCircle className="w-3 h-3" /> : <Clock className="w-3 h-3" />}
                        <span>{row.status}</span>
                      </span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {reportSlug === 'revenue' && (
          <div>
            <div className="bg-gradient-to-r from-[#4338CA] via-[#4F46E5] to-[#3B82F6] text-white px-5 py-3 text-[11px] font-bold uppercase tracking-wider grid grid-cols-[140px_1.4fr_1.3fr_110px_110px_90px_90px_110px_80px] items-center gap-3">
              <div>BOOKING ID</div>
              <div>CLIENT</div>
              <div>DESTINATION</div>
              <div className="text-right">GROSS</div>
              <div className="text-right">VENDOR</div>
              <div className="text-right">GST</div>
              <div className="text-right">TCS</div>
              <div className="text-right">PROFIT</div>
              <div className="text-right">MARGIN</div>
            </div>
            <div className="divide-y divide-[#F1F5F9] dark:divide-[#232C47]">
              {filteredRevenue.length === 0 ? (
                <EmptyReportRow message="No bookings recorded yet for revenue analysis." />
              ) : (
                filteredRevenue.map((row) => (
                  <div key={row.id} className="px-5 py-3.5 grid grid-cols-[140px_1.4fr_1.3fr_110px_110px_90px_90px_110px_80px] items-center gap-3 text-[12.5px] hover:bg-slate-50/70 dark:hover:bg-white/[0.02] transition-colors">
                    <div className="font-mono font-semibold text-[#5B46F6] dark:text-[#818CF8] text-[11.5px]">{row.bookingId}</div>
                    <div className="font-bold text-[#0F172A] dark:text-white">{row.client}</div>
                    <div className="text-[#64748B] dark:text-[#8E98B8] truncate">{row.destination}</div>
                    <div className="text-right font-bold text-[#0F172A] dark:text-white">₹{row.gross.toLocaleString('en-IN')}</div>
                    <div className="text-right text-[#EF4444] font-medium">₹{row.vendorCost.toLocaleString('en-IN')}</div>
                    <div className="text-right text-[#64748B] dark:text-[#8E98B8] text-[11.5px]">₹{row.gst.toLocaleString('en-IN')}</div>
                    <div className="text-right text-[#64748B] dark:text-[#8E98B8] text-[11.5px]">₹{row.tcs.toLocaleString('en-IN')}</div>
                    <div className="text-right font-bold text-[#059669] dark:text-[#34D399]">₹{row.profit.toLocaleString('en-IN')}</div>
                    <div className="text-right font-bold text-[#5B46F6]">{row.margin}</div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {reportSlug === 'travel-dates' && (
          <div>
            <div className="bg-gradient-to-r from-[#4338CA] via-[#4F46E5] to-[#3B82F6] text-white px-5 py-3 text-[11px] font-bold uppercase tracking-wider grid grid-cols-[140px_100px_90px_1.8fr_140px_130px_130px] items-center gap-3">
              <div>DEPARTURE PERIOD</div>
              <div>TRIPS</div>
              <div>PAX</div>
              <div>KEY DESTINATIONS</div>
              <div className="text-right">PIPELINE REVENUE</div>
              <div>STATUS</div>
              <div className="text-right">TREND</div>
            </div>
            <div className="divide-y divide-[#F1F5F9] dark:divide-[#232C47]">
              {travelDateData.length === 0 ? (
                <EmptyReportRow message="No scheduled bookings found for travel date analysis." />
              ) : (
                travelDateData.map((row) => (
                  <div key={row.id} className="px-5 py-3.5 grid grid-cols-[140px_100px_90px_1.8fr_140px_130px_130px] items-center gap-3 text-[12.5px] hover:bg-slate-50/70 dark:hover:bg-white/[0.02] transition-colors">
                    <div className="font-bold text-[#0F172A] dark:text-white flex items-center gap-1.5">
                      <CalendarRange className="w-3.5 h-3.5 text-[#0284C7]" />
                      <span>{row.period}</span>
                    </div>
                    <div className="font-semibold text-[#0F172A] dark:text-white">{row.trips} bookings</div>
                    <div className="font-semibold text-sky-600 dark:text-sky-400">{row.pax} PAX</div>
                    <div className="text-[#64748B] dark:text-[#8E98B8] truncate">{row.destinations}</div>
                    <div className="text-right font-bold text-[#059669] dark:text-[#34D399]">₹{row.pipelineRevenue.toLocaleString('en-IN')}</div>
                    <div>
                      <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300">
                        {row.status}
                      </span>
                    </div>
                    <div className="text-right font-semibold text-[#5B46F6] dark:text-[#818CF8] text-[11.5px]">{row.trend}</div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {reportSlug === 'international-domestic' && (
          <div>
            <div className="bg-gradient-to-r from-[#4338CA] via-[#4F46E5] to-[#3B82F6] text-white px-5 py-3 text-[11px] font-bold uppercase tracking-wider grid grid-cols-[1.6fr_1.8fr_90px_90px_90px_120px_130px_90px_80px] items-center gap-3">
              <div>CATEGORY</div>
              <div>DESTINATIONS</div>
              <div>LEADS</div>
              <div>BOOKINGS</div>
              <div>DURATION</div>
              <div className="text-right">AVG VALUE</div>
              <div className="text-right">TURNOVER</div>
              <div className="text-right">WIN RATE</div>
              <div className="text-right">MARGIN</div>
            </div>
            <div className="divide-y divide-[#F1F5F9] dark:divide-[#232C47]">
              {intlDomData.length === 0 ? (
                <EmptyReportRow message="No international or domestic inquiries recorded yet." />
              ) : (
                intlDomData.map((row) => (
                  <div key={row.id} className="px-5 py-3.5 grid grid-cols-[1.6fr_1.8fr_90px_90px_90px_120px_130px_90px_80px] items-center gap-3 text-[12.5px] hover:bg-slate-50/70 dark:hover:bg-white/[0.02] transition-colors">
                    <div className="font-bold text-[#0F172A] dark:text-white flex items-center gap-1.5">
                      <Globe className="w-3.5 h-3.5 text-[#E11D48]" />
                      <span>{row.category}</span>
                    </div>
                    <div className="text-[#64748B] dark:text-[#8E98B8] truncate">{row.destinations}</div>
                    <div className="font-semibold text-[#0F172A] dark:text-white">{row.leads}</div>
                    <div className="font-semibold text-emerald-600 dark:text-emerald-400">{row.bookings}</div>
                    <div className="text-[#64748B] dark:text-[#8E98B8] font-mono text-[11.5px]">{row.avgNights}</div>
                    <div className="text-right font-medium text-[#334155] dark:text-[#CBD5E1]">₹{row.avgValue.toLocaleString('en-IN')}</div>
                    <div className="text-right font-bold text-[#0F172A] dark:text-white">₹{row.gross.toLocaleString('en-IN')}</div>
                    <div className="text-right font-bold text-sky-600 dark:text-sky-400">{row.winRate}</div>
                    <div className="text-right font-bold text-[#059669] dark:text-[#34D399]">{row.margin}</div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {reportSlug === 'staff-activity' && (
          <div>
            <div className="bg-gradient-to-r from-[#4338CA] via-[#4F46E5] to-[#3B82F6] text-white px-5 py-3 text-[11px] font-bold uppercase tracking-wider grid grid-cols-[1.5fr_1.2fr_100px_100px_110px_110px_130px_100px] items-center gap-3">
              <div>STAFF MEMBER</div>
              <div>ROLE</div>
              <div>LEADS</div>
              <div>QUOTES</div>
              <div>FOLLOW-UPS</div>
              <div>BOOKINGS</div>
              <div className="text-right">SALES VALUE</div>
              <div className="text-right">WIN CONV.</div>
            </div>
            <div className="divide-y divide-[#F1F5F9] dark:divide-[#232C47]">
              {filteredStaff.length === 0 ? (
                <EmptyReportRow message="No staff activity found." />
              ) : (
                filteredStaff.map((row) => (
                  <div key={row.id} className="px-5 py-3.5 grid grid-cols-[1.5fr_1.2fr_100px_100px_110px_110px_130px_100px] items-center gap-3 text-[12.5px] hover:bg-slate-50/70 dark:hover:bg-white/[0.02] transition-colors">
                    <div className="font-bold text-[#0F172A] dark:text-white flex items-center gap-2">
                      <div className="w-6 h-6 rounded-full bg-[#5B46F6] text-white font-bold text-[10px] flex items-center justify-center shrink-0">
                        {row.name.split(' ').map((n) => n[0]).join('').slice(0, 2)}
                      </div>
                      <span>{row.name}</span>
                    </div>
                    <div className="text-[#64748B] dark:text-[#8E98B8]">{row.role}</div>
                    <div className="font-semibold text-[#0F172A] dark:text-white">{row.leads}</div>
                    <div className="font-semibold text-indigo-600 dark:text-indigo-400">{row.quotations}</div>
                    <div className="font-semibold text-amber-600 dark:text-amber-400">{row.followUps}</div>
                    <div className="font-bold text-emerald-600 dark:text-emerald-400">{row.bookings}</div>
                    <div className="text-right font-bold text-[#0F172A] dark:text-white">₹{row.revenue.toLocaleString('en-IN')}</div>
                    <div className="text-right font-bold text-[#5B46F6]">{row.convRate}</div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {(reportSlug === 'lead-export' || !['activity', 'geographic', 'follow-ups', 'revenue', 'travel-dates', 'international-domestic', 'staff-activity'].includes(reportSlug || '')) && (
          <div>
            <div className="bg-gradient-to-r from-[#4338CA] via-[#4F46E5] to-[#3B82F6] text-white px-5 py-3 text-[11px] font-bold uppercase tracking-wider grid grid-cols-[110px_1.4fr_120px_1.3fr_1.3fr_110px_100px_110px_1.2fr] items-center gap-3">
              <div>LEAD ID</div>
              <div>CLIENT NAME</div>
              <div>PHONE</div>
              <div>DESTINATION</div>
              <div>TRAVEL DATE</div>
              <div className="text-right">BUDGET</div>
              <div>STAGE</div>
              <div>TEMP</div>
              <div>ASSIGNEE</div>
            </div>
            <div className="divide-y divide-[#F1F5F9] dark:divide-[#232C47]">
              {filteredLeads.length === 0 ? (
                <EmptyReportRow message="No lead records found — create your first lead to export data." />
              ) : (
                filteredLeads.map((lead) => (
                  <div key={lead.id} className="px-5 py-3.5 grid grid-cols-[110px_1.4fr_120px_1.3fr_1.3fr_110px_100px_110px_1.2fr] items-center gap-3 text-[12.5px] hover:bg-slate-50/70 dark:hover:bg-white/[0.02] transition-colors">
                    <div className="font-mono font-semibold text-[#5B46F6] dark:text-[#818CF8] text-[11.5px]">{lead.leadId}</div>
                    <div className="font-bold text-[#0F172A] dark:text-white truncate">{lead.name}</div>
                    <div className="font-mono text-[#64748B] dark:text-[#8E98B8] text-[12px]">{lead.phone}</div>
                    <div className="text-[#334155] dark:text-[#CBD5E1] truncate font-medium">{lead.destination}</div>
                    <div className="text-[#64748B] dark:text-[#8E98B8] text-[11.5px]">{lead.travelDate || '—'}</div>
                    <div className="text-right font-bold text-[#059669] dark:text-[#34D399]">
                      {lead.budget && lead.budget > 0 ? `₹${lead.budget.toLocaleString('en-IN')}` : 'Not quoted'}
                    </div>
                    <div>
                      <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-200">
                        {lead.stage || lead.status}
                      </span>
                    </div>
                    <div>
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${lead.temperature === 'Warm' ? 'bg-amber-100 text-amber-800' : lead.temperature === 'Hot' ? 'bg-red-100 text-red-800' : 'bg-emerald-100 text-emerald-800'}`}>
                        {lead.temperature}
                      </span>
                    </div>
                    <div className="text-[#334155] dark:text-[#CBD5E1] truncate font-medium">{lead.assignee || 'Unassigned'}</div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* Footer */}
        <div className="border-t border-[#E2E8F0] dark:border-[#232C47] px-5 py-3 flex items-center justify-between text-[12px] text-[#64748B] dark:text-[#8E98B8] bg-slate-50/50 dark:bg-[#111629]">
          <div className="flex items-center gap-1.5">
            <FileText className="w-3.5 h-3.5 text-[#5B46F6]" />
            <span>Skyra Holidays Business Intelligence Ledger · Generated for Agency Admin</span>
          </div>
          <div className="font-semibold text-[#0F172A] dark:text-white">
            Ready for instant CSV export
          </div>
        </div>
      </div>
    </div>
  );
};

export default ReportDetailPage;
