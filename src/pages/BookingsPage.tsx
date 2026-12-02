import React, { useState, useMemo, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  CalendarClock,
  Sparkles,
  DollarSign,
  BadgeCheck,
  CheckCircle2,
  XCircle,
  Wallet,
  Coins,
  Undo2,
  TrendingUp,
  IndianRupee,
  Search,
  X,
  ChevronLeft,
  ChevronRight,
  Check,
  MapPin,
  Users,
  Calendar,
} from 'lucide-react';
import { useQuotation } from '@/context/QuotationContext';
import { BookingStatus, BookingPaymentStatus, Booking } from '@/types/quotation';
import { AirlineSelectCombobox } from '@/components/common/AirlineSelectCombobox';
import { resolveAirlineBrandMeta } from '@/data/masterAirlines';
import { VehicleSelectCombobox } from '@/components/common/VehicleSelectCombobox';
import { resolveVehicleDisplayMeta } from '@/data/masterVehicles';

export const BookingsPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const {
    authUser: _authUser,
    bookings,
    leads,
    addBooking,
    updateLead,
    customers,
    vendors,
    masterAirlines,
    masterVehicles,
  } = useQuotation();

  // Search & Filter state
  const [searchQuery, setSearchQuery] = useState(id && id !== 'new' ? id : '');

  useEffect(() => {
    if (id && id !== 'new') {
      setSearchQuery(id);
    }
  }, [id]);

  const getVendorForBooking = (b: Booking) => {
    if (b.vendorId) {
      const v = vendors.find((vend) => vend.id === b.vendorId);
      if (v) return v;
    }
    if (b.vendorName) {
      const v = vendors.find(
        (vend) => vend.name.toLowerCase() === b.vendorName?.toLowerCase()
      );
      if (v) return v;
    }
    if (b.bookingCode === 'BK000037') {
      return vendors.find((vend) => vend.id === 'ven-16' || vend.name.toLowerCase() === 'online');
    }
    return undefined;
  };

  const getCustomerForBooking = (b: Booking) => {
    return (
      customers.find(
        (c) =>
          (b.customerCode && c.customerCode === b.customerCode) ||
          c.name.toLowerCase() === b.customerName.toLowerCase()
      ) || customers[0]
    );
  };

  // Filter state
  const [statusFilter, setStatusFilter] = useState('All status');
  const [paymentFilter, setPaymentFilter] = useState('All payments');
  const [bookingMonthFilter, setBookingMonthFilter] = useState('Booking month');
  const [travelMonthFilter, setTravelMonthFilter] = useState('Travel month');
  const [quickFilter, setQuickFilter] = useState('Quick filter');

  // Pagination state
  const [rowsPerPage, setRowsPerPage] = useState(25);
  const [currentPage, setCurrentPage] = useState(1);

  // Modal state
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [selectedLeadId, setSelectedLeadId] = useState<string>('');
  const [modalTitle, setModalTitle] = useState('');
  const [modalCustomerName, setModalCustomerName] = useState('');
  const [modalCustomerPhone, setModalCustomerPhone] = useState('');
  const [modalDestination, setModalDestination] = useState('');
  const [modalTravelDate, setModalTravelDate] = useState('');
  const [modalCustomerAmount, setModalCustomerAmount] = useState<number>(75000);
  const [modalVendorCosts, setModalVendorCosts] = useState<number>(52500);
  const [modalPaymentStatus, setModalPaymentStatus] = useState<BookingPaymentStatus>('Paid');
  const [modalBookingStatus, setModalBookingStatus] = useState<BookingStatus>('Confirmed');
  const [modalAirline, setModalAirline] = useState('');
  const [modalVehicleName, setModalVehicleName] = useState('');

  // Currency helper
  const formatCurrency = (val: number, decimals: boolean = true): string => {
    return (
      '₹' +
      val.toLocaleString('en-IN', {
        minimumFractionDigits: decimals ? 2 : 0,
        maximumFractionDigits: decimals ? 2 : 0,
      })
    );
  };

  // Open Create from Lead Modal
  const handleOpenCreateModal = () => {
    if (leads.length > 0) {
      const firstLead = leads[0];
      setSelectedLeadId(firstLead.id);
      setModalTitle(`${firstLead.destination} Tour Package`);
      setModalCustomerName(firstLead.name);
      setModalCustomerPhone(firstLead.phone);
      setModalDestination(firstLead.destination);
      setModalTravelDate(
        firstLead.travelDate || new Date(Date.now() + 14 * 86400000).toISOString().split('T')[0]
      );
      const budget = firstLead.budget || 75000;
      setModalCustomerAmount(budget);
      setModalVendorCosts(Math.round(budget * 0.7));
    } else {
      setSelectedLeadId('');
      setModalTitle('Custom Holiday Tour');
      setModalCustomerName('Mr. Guest Client');
      setModalCustomerPhone('+91 98200 12345');
      setModalDestination('Dubai, UAE');
      setModalTravelDate(new Date(Date.now() + 14 * 86400000).toISOString().split('T')[0]);
      setModalCustomerAmount(75000);
      setModalVendorCosts(52500);
    }
    setModalPaymentStatus('Paid');
    setModalBookingStatus('Confirmed');
    setModalAirline('');
    setModalVehicleName('');
    setShowCreateModal(true);
  };

  // Select Lead inside Modal
  const handleLeadSelect = (leadId: string) => {
    setSelectedLeadId(leadId);
    const ld = leads.find((l) => l.id === leadId);
    if (ld) {
      setModalTitle(`${ld.destination} Tour Package`);
      setModalCustomerName(ld.name);
      setModalCustomerPhone(ld.phone);
      setModalDestination(ld.destination);
      if (ld.travelDate) setModalTravelDate(ld.travelDate);
      const budget = ld.budget || 75000;
      setModalCustomerAmount(budget);
      setModalVendorCosts(Math.round(budget * 0.7));
    }
  };

  // Create Booking Submission
  const handleCreateBookingSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const gst = Math.round(modalCustomerAmount * 0.05);
    const tcs = Math.round(modalCustomerAmount * 0.02);
    const totalPayable = modalCustomerAmount + gst + tcs;
    const netProfit = modalCustomerAmount - modalVendorCosts;

    const vehicleMeta = modalVehicleName.trim()
      ? resolveVehicleDisplayMeta(modalVehicleName, masterVehicles)
      : undefined;

    addBooking({
      title: modalTitle.trim() || `${modalDestination} Tour`,
      destination: modalDestination.trim() || 'Dubai',
      leadId: selectedLeadId || undefined,
      customerName: modalCustomerName.trim() || 'Guest Client',
      customerPhone: modalCustomerPhone.trim() || '+91 98200 12345',
      travelDate: modalTravelDate || new Date().toISOString().split('T')[0],
      airline: modalAirline.trim() || undefined,
      vehicleName: vehicleMeta?.vehicleName || undefined,
      vehicleCapacity: vehicleMeta?.capacity,
      customerAmount: modalCustomerAmount,
      gstAmount: gst,
      tcsAmount: tcs,
      totalPayable,
      vendorCosts: modalVendorCosts,
      paymentStatus: modalPaymentStatus,
      netProfit,
      status: modalBookingStatus,
    });

    if (selectedLeadId) {
      updateLead(selectedLeadId, {
        isBooked: true,
        status: 'Booked',
      });
    }

    setShowCreateModal(false);
  };

  // Filter Bookings
  const filteredBookings = useMemo(() => {
    return bookings.filter((b) => {
      // Search
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        const matches =
          b.title.toLowerCase().includes(q) ||
          b.bookingCode.toLowerCase().includes(q) ||
          b.customerName.toLowerCase().includes(q) ||
          b.destination.toLowerCase().includes(q) ||
          b.customerPhone.toLowerCase().includes(q);
        if (!matches) return false;
      }

      // Status
      if (statusFilter !== 'All status' && b.status !== statusFilter) {
        return false;
      }

      // Payment
      if (paymentFilter !== 'All payments' && b.paymentStatus !== paymentFilter) {
        return false;
      }

      // Booking Month
      if (bookingMonthFilter !== 'Booking month' && b.bookingMonth !== bookingMonthFilter) {
        return false;
      }

      // Travel Month
      if (travelMonthFilter !== 'Travel month' && b.travelMonth !== travelMonthFilter) {
        return false;
      }

      // Quick filter
      if (quickFilter !== 'Quick filter') {
        if (quickFilter === 'Balance due' && b.paymentStatus === 'Paid') return false;
        if (quickFilter === 'Vendor payment pending' && b.status === 'Cancelled') return false;
      }

      return true;
    });
  }, [
    bookings,
    searchQuery,
    statusFilter,
    paymentFilter,
    bookingMonthFilter,
    travelMonthFilter,
    quickFilter,
  ]);

  // Pagination calculation
  const totalItems = filteredBookings.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / rowsPerPage));
  const startIndex = (currentPage - 1) * rowsPerPage;
  const paginatedBookings = filteredBookings.slice(startIndex, startIndex + rowsPerPage);
  const currentRangeLabel =
    totalItems === 0
      ? '0 of 0'
      : `${startIndex + 1}–${Math.min(startIndex + rowsPerPage, totalItems)} of ${totalItems}`;

  // Dynamic KPIs derived directly from live bookings
  const totalBookingsCount = bookings.length;
  const confirmedBookingsCount = useMemo(
    () => bookings.filter((b) => b.status === 'Confirmed').length,
    [bookings]
  );
  const completedBookingsCount = useMemo(
    () => bookings.filter((b) => b.status === 'Completed').length,
    [bookings]
  );
  const cancelledBookingsCount = useMemo(
    () => bookings.filter((b) => b.status === 'Cancelled').length,
    [bookings]
  );
  const totalRevenueSum = useMemo(
    () => bookings.reduce((s, b) => s + (b.totalPayable || b.customerAmount || 0), 0),
    [bookings]
  );
  const netRevenueSum = useMemo(
    () => bookings.reduce((s, b) => s + (b.customerAmount || 0), 0),
    [bookings]
  );
  const totalRefundsSum = useMemo(
    () =>
      bookings.reduce(
        (s, b) => s + (b.status === 'Cancelled' ? b.paidAmount || 0 : 0),
        0
      ),
    [bookings]
  );
  const netProfitSum = useMemo(
    () => bookings.reduce((s, b) => s + (b.netProfit || 0), 0),
    [bookings]
  );
  const pageChargesSum = useMemo(
    () => paginatedBookings.reduce((s, b) => s + (b.customerAmount || 0), 0),
    [paginatedBookings]
  );
  const pageGstSum = useMemo(
    () => paginatedBookings.reduce((s, b) => s + (b.gstAmount || 0), 0),
    [paginatedBookings]
  );
  const pageTcsSum = useMemo(
    () => paginatedBookings.reduce((s, b) => s + (b.tcsAmount || 0), 0),
    [paginatedBookings]
  );
  const pageNetProfitSum = useMemo(
    () => paginatedBookings.reduce((s, b) => s + (b.netProfit || 0), 0),
    [paginatedBookings]
  );

  return (
    <div className="bg-[#F4F6FB] dark:bg-[#0E1324] min-h-[calc(100vh-56px)] p-6 space-y-5 transition-colors">
      {/* ========================================================= */}
      {/* 1. PAGE HEADER & TOP ACTION BUTTONS                       */}
      {/* ========================================================= */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-[22px] font-bold text-[#0F172A] dark:text-white tracking-tight">
            Bookings
          </h1>
          <p className="text-[13px] text-[#64748B] dark:text-[#8E98B8] mt-0.5">
            Confirmed trips with payments, vendor services, invoices and vouchers.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {/* Payment Deadlines Button */}
          <button
            type="button"
            onClick={() => navigate('/bookings/payment-deadlines')}
            className="bg-white dark:bg-[#151B2E] border border-[#E2E8F0] dark:border-[#232C47] hover:bg-slate-50 dark:hover:bg-[#1E2640] text-[#334155] dark:text-white rounded-xl px-4 py-2.5 text-[13px] font-semibold inline-flex items-center gap-2 shadow-2xs cursor-pointer transition-colors"
          >
            <CalendarClock className="w-4 h-4 text-[#64748B] dark:text-[#8E98B8]" />
            <span>Payment deadlines</span>
          </button>

          {/* Create from Lead Button */}
          <button
            type="button"
            onClick={handleOpenCreateModal}
            className="bg-gradient-to-r from-[#5B46F6] to-[#6366F1] hover:opacity-95 text-white rounded-xl px-4 py-2.5 text-[13px] font-semibold inline-flex items-center gap-2 shadow-sm cursor-pointer transition-opacity active:scale-[0.98]"
          >
            <Sparkles className="w-4 h-4 text-amber-300" />
            <span>Create from Lead</span>
          </button>
        </div>
      </div>

      {/* ========================================================= */}
      {/* 2. ROW 1 — 8 GRADIENT KPI STAT CARDS                      */}
      {/* ========================================================= */}
      <div className="grid grid-cols-2 sm:grid-cols-4 xl:grid-cols-8 gap-3">
        {/* 1. Total Bookings */}
        <div className="bg-gradient-to-br from-[#0284C7] to-[#0EA5E9] rounded-2xl p-4 text-white relative overflow-hidden shadow-xs">
          <span className="text-[11px] font-medium text-white/85 block truncate">Total Bookings</span>
          <p className="text-[20px] font-extrabold mt-1 leading-tight">{totalBookingsCount}</p>
          <DollarSign className="absolute -right-2 -bottom-2 w-14 h-14 text-white/10 pointer-events-none" />
        </div>

        {/* 2. Confirmed */}
        <div className="bg-gradient-to-br from-[#059669] to-[#10B981] rounded-2xl p-4 text-white relative overflow-hidden shadow-xs">
          <span className="text-[11px] font-medium text-white/85 block truncate">Confirmed</span>
          <p className="text-[20px] font-extrabold mt-1 leading-tight">{confirmedBookingsCount}</p>
          <BadgeCheck className="absolute -right-2 -bottom-2 w-14 h-14 text-white/10 pointer-events-none" />
        </div>

        {/* 3. Completed */}
        <div className="bg-gradient-to-br from-[#7C3AED] to-[#8B5CF6] rounded-2xl p-4 text-white relative overflow-hidden shadow-xs">
          <span className="text-[11px] font-medium text-white/85 block truncate">Completed</span>
          <p className="text-[20px] font-extrabold mt-1 leading-tight">{completedBookingsCount}</p>
          <CheckCircle2 className="absolute -right-2 -bottom-2 w-14 h-14 text-white/10 pointer-events-none" />
        </div>

        {/* 4. Cancelled */}
        <div className="bg-gradient-to-br from-[#475569] to-[#64748B] rounded-2xl p-4 text-white relative overflow-hidden shadow-xs">
          <span className="text-[11px] font-medium text-white/85 block truncate">Cancelled</span>
          <p className="text-[20px] font-extrabold mt-1 leading-tight">{cancelledBookingsCount}</p>
          <XCircle className="absolute -right-2 -bottom-2 w-14 h-14 text-white/10 pointer-events-none" />
        </div>

        {/* 5. Total Revenue */}
        <div className="bg-gradient-to-br from-[#D97706] to-[#F59E0B] rounded-2xl p-4 text-white relative overflow-hidden shadow-xs">
          <span className="text-[11px] font-medium text-white/85 block truncate">Total Revenue</span>
          <p className="text-[20px] font-extrabold mt-1 leading-tight">{formatCurrency(totalRevenueSum, false)}</p>
          <Wallet className="absolute -right-2 -bottom-2 w-14 h-14 text-white/10 pointer-events-none" />
        </div>

        {/* 6. Net Revenue */}
        <div className="bg-gradient-to-br from-[#4F46E5] to-[#6366F1] rounded-2xl p-4 text-white relative overflow-hidden shadow-xs">
          <span className="text-[11px] font-medium text-white/85 block truncate">Net Revenue</span>
          <p className="text-[20px] font-extrabold mt-1 leading-tight">{formatCurrency(netRevenueSum, false)}</p>
          <Coins className="absolute -right-2 -bottom-2 w-14 h-14 text-white/10 pointer-events-none" />
        </div>

        {/* 7. Total Refunds */}
        <div className="bg-gradient-to-br from-[#E11D48] to-[#F43F5E] rounded-2xl p-4 text-white relative overflow-hidden shadow-xs">
          <span className="text-[11px] font-medium text-white/85 block truncate">Total Refunds</span>
          <p className="text-[20px] font-extrabold mt-1 leading-tight">{formatCurrency(totalRefundsSum, false)}</p>
          <Undo2 className="absolute -right-2 -bottom-2 w-14 h-14 text-white/10 pointer-events-none" />
        </div>

        {/* 8. Net Profit */}
        <div className="bg-gradient-to-br from-[#1E293B] to-[#334155] rounded-2xl p-4 text-white relative overflow-hidden shadow-xs">
          <span className="text-[11px] font-medium text-white/85 block truncate">Net Profit</span>
          <p className="text-[20px] font-extrabold mt-1 leading-tight">{formatCurrency(netProfitSum, false)}</p>
          <TrendingUp className="absolute -right-2 -bottom-2 w-14 h-14 text-white/10 pointer-events-none" />
        </div>
      </div>

      {/* ========================================================= */}
      {/* 3. ROW 2 — TAX & PROFIT SUMMARY CARD                      */}
      {/* ========================================================= */}
      <div className="bg-white dark:bg-[#151B2E] rounded-2xl border border-[#E2E8F0] dark:border-[#232C47] overflow-hidden shadow-2xs">
        {/* Teal Banner Header */}
        <div className="bg-gradient-to-r from-[#0284C7] to-[#0EA5E9] px-5 py-3 flex items-center gap-2 text-white text-[13.5px] font-semibold">
          <div className="w-4 h-4 rounded-full border border-white/60 flex items-center justify-center text-[10px] font-bold">
            <IndianRupee className="w-2.5 h-2.5" />
          </div>
          <span>Tax & Profit Summary (Current Page)</span>
        </div>

        {/* 4 Summary Sub-Cards */}
        <div className="p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* 1. Total Charges */}
          <div className="bg-[#F8FAFC] dark:bg-[#111629] rounded-xl p-3.5 border border-[#E2E8F0]/60 dark:border-[#232C47]">
            <span className="text-[11.5px] text-[#64748B] dark:text-[#8E98B8] font-medium block">
              Total Charges
            </span>
            <p className="text-[16px] font-extrabold text-[#0F172A] dark:text-white mt-0.5">
              {formatCurrency(pageChargesSum)}
            </p>
          </div>

          {/* 2. GST (18%) */}
          <div className="bg-[#F8FAFC] dark:bg-[#111629] rounded-xl p-3.5 border border-[#E2E8F0]/60 dark:border-[#232C47]">
            <span className="text-[11.5px] text-[#64748B] dark:text-[#8E98B8] font-medium block">
              GST (18%)
            </span>
            <p className="text-[16px] font-extrabold text-[#D97706] mt-0.5">
              {formatCurrency(pageGstSum)}
            </p>
          </div>

          {/* 3. TCS (2%) */}
          <div className="bg-[#F8FAFC] dark:bg-[#111629] rounded-xl p-3.5 border border-[#E2E8F0]/60 dark:border-[#232C47]">
            <span className="text-[11.5px] text-[#64748B] dark:text-[#8E98B8] font-medium block">
              TCS (2%)
            </span>
            <p className="text-[16px] font-extrabold text-[#0284C7] dark:text-[#38BDF8] mt-0.5">
              {formatCurrency(pageTcsSum)}
            </p>
          </div>

          {/* 4. Net Profit */}
          <div className="bg-[#F8FAFC] dark:bg-[#111629] rounded-xl p-3.5 border border-[#E2E8F0]/60 dark:border-[#232C47]">
            <span className="text-[11.5px] text-[#64748B] dark:text-[#8E98B8] font-medium block">
              Net Profit
            </span>
            <p className="text-[16px] font-extrabold text-[#059669] dark:text-[#34D399] mt-0.5">
              {formatCurrency(pageNetProfitSum)}
            </p>
          </div>
        </div>
      </div>

      {/* ========================================================= */}
      {/* 4. SEARCH, MULTI-DROPDOWN FILTER BAR & COUNT              */}
      {/* ========================================================= */}
      <div className="space-y-3">
        {/* Row 1: Search & Month/Payment Dropdowns */}
        <div className="flex flex-wrap items-center gap-3">
          {/* Search Input */}
          <div className="w-full sm:w-[270px] bg-white dark:bg-[#151B2E] border border-[#E2E8F0] dark:border-[#232C47] rounded-xl px-3.5 py-2.5 flex items-center gap-2 shadow-2xs focus-within:border-[#5B46F6] dark:focus-within:border-[#5B46F6] transition-colors">
            <Search className="w-4 h-4 text-[#94A3B8] shrink-0" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setCurrentPage(1);
              }}
              placeholder="Search title, code, lead or customer"
              className="text-[13px] text-[#0F172A] dark:text-white placeholder:text-[#94A3B8] dark:placeholder:text-[#64748B] outline-none bg-transparent w-full"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="text-[#94A3B8] hover:text-[#0F172A] dark:hover:text-white p-0.5"
                title="Clear search"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Status select */}
          <select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setCurrentPage(1);
            }}
            className="bg-white dark:bg-[#151B2E] border border-[#E2E8F0] dark:border-[#232C47] rounded-xl px-3.5 py-2.5 text-[13px] text-[#334155] dark:text-[#CBD5E1] outline-none cursor-pointer shadow-2xs focus:border-[#5B46F6] transition-colors"
          >
            <option value="All status">All status</option>
            <option value="Confirmed">Confirmed</option>
            <option value="Draft">Draft</option>
            <option value="Completed">Completed</option>
            <option value="Cancelled">Cancelled</option>
          </select>

          {/* Payments select */}
          <select
            value={paymentFilter}
            onChange={(e) => {
              setPaymentFilter(e.target.value);
              setCurrentPage(1);
            }}
            className="bg-white dark:bg-[#151B2E] border border-[#E2E8F0] dark:border-[#232C47] rounded-xl px-3.5 py-2.5 text-[13px] text-[#334155] dark:text-[#CBD5E1] outline-none cursor-pointer shadow-2xs focus:border-[#5B46F6] transition-colors"
          >
            <option value="All payments">All payments</option>
            <option value="Paid">Paid</option>
            <option value="Partial">Partial</option>
            <option value="Pending">Pending</option>
          </select>

          {/* Booking month select */}
          <select
            value={bookingMonthFilter}
            onChange={(e) => {
              setBookingMonthFilter(e.target.value);
              setCurrentPage(1);
            }}
            className="bg-white dark:bg-[#151B2E] border border-[#E2E8F0] dark:border-[#232C47] rounded-xl px-3.5 py-2.5 text-[13px] text-[#334155] dark:text-[#CBD5E1] outline-none cursor-pointer shadow-2xs focus:border-[#5B46F6] transition-colors"
          >
            <option value="Booking month">Booking month</option>
            <option value="Nov 2026">Nov 2026</option>
            <option value="Oct 2026">Oct 2026</option>
            <option value="Sept 2026">Sept 2026</option>
          </select>

          {/* Travel month select */}
          <select
            value={travelMonthFilter}
            onChange={(e) => {
              setTravelMonthFilter(e.target.value);
              setCurrentPage(1);
            }}
            className="bg-white dark:bg-[#151B2E] border border-[#E2E8F0] dark:border-[#232C47] rounded-xl px-3.5 py-2.5 text-[13px] text-[#334155] dark:text-[#CBD5E1] outline-none cursor-pointer shadow-2xs focus:border-[#5B46F6] transition-colors"
          >
            <option value="Travel month">Travel month</option>
            <option value="Nov 2026">Nov 2026</option>
            <option value="Oct 2026">Oct 2026</option>
            <option value="Sept 2026">Sept 2026</option>
          </select>
        </div>

        {/* Row 2: Quick Filter & Count */}
        <div className="flex items-center justify-between gap-3">
          <select
            value={quickFilter}
            onChange={(e) => {
              setQuickFilter(e.target.value);
              setCurrentPage(1);
            }}
            className="bg-white dark:bg-[#151B2E] border border-[#E2E8F0] dark:border-[#232C47] rounded-xl px-3.5 py-2 text-[13px] text-[#334155] dark:text-[#CBD5E1] outline-none cursor-pointer shadow-2xs w-[160px] focus:border-[#5B46F6] transition-colors"
          >
            <option value="Quick filter">Quick filter</option>
            <option value="Balance due">Balance due</option>
            <option value="Vendor payment pending">Vendor payment pending</option>
          </select>

          <span className="text-[13px] font-medium text-[#64748B] dark:text-[#8E98B8]">
            {currentRangeLabel}
          </span>
        </div>
      </div>

      {/* ========================================================= */}
      {/* 5. HORIZONTALLY SCROLLABLE FINANCIAL BOOKINGS TABLE        */}
      {/* ========================================================= */}
      <div className="bg-white dark:bg-[#151B2E] rounded-2xl border border-[#E2E8F0] dark:border-[#232C47] overflow-hidden shadow-2xs">
        <div className="overflow-x-auto">
          <div className="min-w-[1380px]">
            {/* Indigo Gradient Header */}
            <div className="bg-gradient-to-r from-[#5B46F6] to-[#6366F1] text-white text-[11px] font-bold uppercase tracking-wider px-6 py-3.5 grid grid-cols-[1.5fr_1.1fr_1.1fr_1fr_0.9fr_0.8fr_1fr_1fr_1.2fr_1fr_0.9fr_0.9fr] gap-3 items-center select-none">
              <div>BOOKING</div>
              <div>CUSTOMER</div>
              <div>TRAVEL</div>
              <div>CUSTOMER AMT</div>
              <div>GST</div>
              <div>TCS (2%)</div>
              <div>TOTAL PAYABLE</div>
              <div>VENDOR COSTS</div>
              <div>PAYMENT</div>
              <div>NET PROFIT</div>
              <div>STATUS</div>
              <div>CREATED</div>
            </div>

            {/* Table Rows */}
            {paginatedBookings.length === 0 ? (
              <div className="py-20 text-center text-[#64748B] dark:text-[#8E98B8]">
                <p className="text-[15px] font-semibold text-[#0F172A] dark:text-white">
                  No bookings found
                </p>
                <p className="text-[12px] mt-1">Try adjusting your filters or search query.</p>
              </div>
            ) : (
              <div className="divide-y divide-[#F1F5F9] dark:divide-[#232C47]">
                {paginatedBookings.map((b: Booking) => (
                  <div
                    key={b.id}
                    className="px-6 py-4 grid grid-cols-[1.5fr_1.1fr_1.1fr_1fr_0.9fr_0.8fr_1fr_1fr_1.2fr_1fr_0.9fr_0.9fr] gap-3 items-center text-[12.5px] hover:bg-slate-50/70 dark:hover:bg-white/[0.02] transition-colors"
                  >
                    {/* 1. BOOKING */}
                    <div className="min-w-0 pr-2">
                      <span className="text-[#5B46F6] dark:text-[#818CF8] font-mono font-bold text-[13px]">
                        {b.bookingCode}
                      </span>
                      <p className="text-[#0F172A] dark:text-white font-bold text-[13px] mt-0.5 leading-snug line-clamp-2">
                        {b.title}
                      </p>
                      <div className="flex items-center gap-1.5 mt-1 flex-wrap">
                        {b.tripType === 'Domestic' ? (
                          <span className="bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 rounded px-1.5 py-0.2 text-[10.5px] font-bold">
                            Domestic
                          </span>
                        ) : (
                          <span className="bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-800 rounded px-1.5 py-0.2 text-[10.5px] font-bold">
                            International
                          </span>
                        )}
                        {b.airline && (() => {
                          const meta = resolveAirlineBrandMeta(b.airline, masterAirlines);
                          return (
                            <span
                              className="inline-flex items-center gap-1.5 bg-[#EFF6FF] dark:bg-[#1E2548] text-[#1D4ED8] dark:text-[#93C5FD] border border-[#BFDBFE] dark:border-[#2E3A5C] rounded px-1.5 py-0.5 text-[10px] font-mono font-bold"
                              title={meta.name}
                            >
                              {meta.logoUrl ? (
                                <img
                                  src={meta.logoUrl}
                                  alt={meta.name}
                                  onError={(e) => {
                                    e.currentTarget.style.display = 'none';
                                  }}
                                  className="w-4 h-4 rounded-md bg-white border border-slate-200/90 p-[1px] object-contain shrink-0"
                                />
                              ) : (
                                <span>✈</span>
                              )}
                              <span>{meta.iataCode} · {meta.name}</span>
                            </span>
                          );
                        })()}
                        {b.vehicleName && (
                          <span
                            className="inline-flex items-center gap-1 bg-teal-50 dark:bg-teal-950/40 text-teal-700 dark:text-teal-300 border border-teal-200 dark:border-teal-800/60 rounded px-1.5 py-0.2 text-[10px] font-bold"
                            title={b.vehicleName}
                          >
                            🚗 {b.vehicleName}
                            {b.vehicleCapacity ? ` · ${b.vehicleCapacity} Pax` : ''}
                          </span>
                        )}
                        <span className="text-[11px] text-[#64748B] dark:text-[#8E98B8]">
                          {b.durationText || `${b.paxCount || 2} Travelers`}
                        </span>
                      </div>
                    </div>

                    {/* 2. CUSTOMER */}
                    <div className="min-w-0 pr-2">
                      {(() => {
                        const targetCust = getCustomerForBooking(b);
                        return (
                          <div
                            onClick={(e) => {
                              e.stopPropagation();
                              if (targetCust) navigate(`/customers/${targetCust.id}`);
                            }}
                            className="cursor-pointer group inline-block"
                            title="View Customer Profile"
                          >
                            <p className="text-[#2563EB] dark:text-[#60A5FA] group-hover:underline font-bold text-[13px] truncate">
                              {b.customerName}
                            </p>
                            <p className="text-[#64748B] dark:text-[#8E98B8] text-[11.5px] mt-0.5 font-mono">
                              {b.customerCode || targetCust?.customerCode || 'C000030'}
                            </p>
                          </div>
                        );
                      })()}
                    </div>

                    {/* 3. TRAVEL */}
                    <div className="min-w-0 pr-2">
                      <p className="text-[#0F172A] dark:text-white font-semibold text-[12.5px]">
                        {b.travelDate}
                      </p>
                      {b.travelEndDate && (
                        <p className="text-[#64748B] dark:text-[#8E98B8] text-[11.5px] mt-0.5">
                          to {b.travelEndDate}
                        </p>
                      )}
                    </div>

                    {/* 4. CUSTOMER AMT */}
                    <div className="min-w-0 pr-2">
                      <span className="text-[#059669] dark:text-[#34D399] font-bold text-[13px]">
                        {formatCurrency(b.customerAmount)}
                      </span>
                    </div>

                    {/* 5. GST */}
                    <div className="min-w-0 pr-2">
                      <p className="text-[#D97706] font-semibold text-[12.5px]">
                        {formatCurrency(b.gstAmount)}
                      </p>
                      <span className="text-[#64748B] dark:text-[#8E98B8] text-[11px] block">
                        {b.gstRateText || '(18%)'}
                      </span>
                    </div>

                    {/* 6. TCS (2%) */}
                    <div className="min-w-0 pr-2">
                      {b.tcsExempt ? (
                        <span className="bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 rounded px-1.5 py-0.5 text-[11px] font-semibold inline-block">
                          Exempt
                        </span>
                      ) : b.tcsAmount > 0 ? (
                        <span className="text-[#0284C7] dark:text-[#38BDF8] font-semibold text-[12.5px]">
                          {formatCurrency(b.tcsAmount)}
                        </span>
                      ) : (
                        <span className="text-[#64748B] text-[12px] font-medium">-</span>
                      )}
                    </div>

                    {/* 7. TOTAL PAYABLE */}
                    <div className="min-w-0 pr-2">
                      <span className="text-[#5B46F6] dark:text-[#818CF8] font-bold text-[13px]">
                        {formatCurrency(b.totalPayable)}
                      </span>
                    </div>

                    {/* 8. VENDOR COSTS */}
                    <div className="min-w-0 pr-2">
                      <span className="text-[#D97706] font-semibold text-[12.5px] block">
                        {formatCurrency(b.vendorCosts)}
                      </span>
                      {(() => {
                        const v = getVendorForBooking(b);
                        if (!v) return null;
                        return (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              navigate(`/vendors/${v.id}`);
                            }}
                            className="text-[11px] text-[#5B46F6] dark:text-[#818CF8] hover:underline cursor-pointer truncate max-w-full block text-left mt-0.5"
                            title={`View Vendor: ${v.name}`}
                          >
                            {v.name}
                          </button>
                        );
                      })()}
                    </div>

                    {/* 9. PAYMENT */}
                    <div className="min-w-0 pr-2">
                      {b.paymentStatus === 'Paid' ? (
                        <span className="bg-emerald-100 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-300 rounded-full px-2.5 py-0.5 text-[10.5px] font-bold inline-block">
                          Paid
                        </span>
                      ) : b.paymentStatus === 'Partial' ? (
                        <span className="bg-sky-100 dark:bg-sky-950/40 text-sky-800 dark:text-sky-300 rounded-full px-2.5 py-0.5 text-[10.5px] font-bold inline-block">
                          Partial
                        </span>
                      ) : (
                        <span className="bg-amber-100 dark:bg-amber-950/40 text-amber-800 dark:text-amber-300 rounded-full px-2.5 py-0.5 text-[10.5px] font-bold inline-block">
                          Pending
                        </span>
                      )}

                      <span className="text-emerald-600 dark:text-emerald-400 text-[11px] block mt-0.5">
                        Paid: {formatCurrency(b.paidAmount ?? (b.paymentStatus === 'Paid' ? b.customerAmount : 0))}
                      </span>

                      {((b.dueAmount && b.dueAmount > 0) || (b.paymentStatus !== 'Paid' && b.dueAmount !== 0)) && (
                        <span className="text-rose-600 dark:text-rose-400 text-[11px] block">
                          Due: {formatCurrency(b.dueAmount ?? b.totalPayable)}
                        </span>
                      )}
                    </div>

                    {/* 10. NET PROFIT */}
                    <div className="min-w-0 pr-2">
                      <p className="text-[#059669] dark:text-[#34D399] font-bold text-[13px]">
                        {formatCurrency(b.netProfit)}
                      </p>
                      <span className="text-[#64748B] dark:text-[#8E98B8] text-[11px] block">
                        {b.profitPercentText ||
                          `(${b.customerAmount > 0 ? Math.round((b.netProfit / b.customerAmount) * 100) : 0}%)`}
                      </span>
                    </div>

                    {/* 11. STATUS */}
                    <div className="min-w-0 pr-2">
                      {b.status === 'Confirmed' ? (
                        <span className="bg-sky-100 dark:bg-sky-950/40 text-sky-800 dark:text-sky-300 border border-sky-300 dark:border-sky-800 rounded-full px-2.5 py-0.5 text-[11px] font-medium inline-block">
                          Confirmed
                        </span>
                      ) : b.status === 'Completed' ? (
                        <span className="bg-emerald-100 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-800 rounded-full px-2.5 py-0.5 text-[11px] font-medium inline-block">
                          Completed
                        </span>
                      ) : b.status === 'Cancelled' ? (
                        <span className="bg-rose-100 dark:bg-rose-950/40 text-rose-800 dark:text-rose-300 border border-rose-300 dark:border-rose-800 rounded-full px-2.5 py-0.5 text-[11px] font-medium inline-block">
                          Cancelled
                        </span>
                      ) : (
                        <span className="bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-300 dark:border-slate-700 rounded-full px-2.5 py-0.5 text-[11px] font-medium inline-block">
                          Draft
                        </span>
                      )}
                    </div>

                    {/* 12. CREATED */}
                    <div className="min-w-0 pr-2">
                      <p className="text-[#334155] dark:text-[#CBD5E1] text-[12px] font-medium leading-tight">
                        {b.createdAt}
                      </p>
                      <p className="text-[#64748B] dark:text-[#8E98B8] text-[11px] mt-0.5 truncate">
                        {b.createdBy || 'Harish'}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Table Footer / Pagination */}
        <div className="px-6 py-3.5 border-t border-[#E2E8F0] dark:border-[#232C47] flex items-center justify-between text-[12.5px] text-[#64748B] dark:text-[#8E98B8] bg-white dark:bg-[#151B2E]">
          <div className="flex items-center gap-2">
            <span>Rows per page:</span>
            <select
              value={rowsPerPage}
              onChange={(e) => {
                setRowsPerPage(Number(e.target.value));
                setCurrentPage(1);
              }}
              className="border border-[#E2E8F0] dark:border-[#26304D] rounded-lg px-2.5 py-1 text-[#334155] dark:text-[#CBD5E1] bg-white dark:bg-[#111629] outline-none cursor-pointer"
            >
              <option value="10">10</option>
              <option value="25">25</option>
              <option value="50">50</option>
            </select>
          </div>

          <div className="flex items-center gap-3">
            <span>
              Page {currentPage} of {totalPages}
            </span>

            <div className="flex items-center gap-1">
              <button
                type="button"
                disabled={currentPage <= 1}
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                className="w-7 h-7 rounded-full border border-[#E2E8F0] dark:border-[#26304D] flex items-center justify-center text-slate-500 dark:text-[#8E98B8] disabled:opacity-40 disabled:cursor-not-allowed hover:bg-slate-50 dark:hover:bg-[#1E2640] transition cursor-pointer"
                title="Previous page"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
              </button>

              <button
                type="button"
                disabled={currentPage >= totalPages}
                onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                className="w-7 h-7 rounded-full border border-[#E2E8F0] dark:border-[#26304D] flex items-center justify-center text-slate-500 dark:text-[#8E98B8] disabled:opacity-40 disabled:cursor-not-allowed hover:bg-slate-50 dark:hover:bg-[#1E2640] transition cursor-pointer"
                title="Next page"
              >
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* ========================================================= */}
      {/* 6. CREATE FROM LEAD MODAL                                 */}
      {/* ========================================================= */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-[#161C30] rounded-2xl max-w-xl w-full overflow-hidden shadow-2xl animate-in fade-in zoom-in-95 duration-150 border border-slate-100 dark:border-[#26304D]">
            {/* Header */}
            <div className="bg-gradient-to-r from-[#5B46F6] to-[#6366F1] px-6 py-4 text-white flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-white/20 flex items-center justify-center shrink-0">
                  <Sparkles className="w-4 h-4 text-amber-300" />
                </div>
                <div>
                  <h3 className="text-[15px] font-bold leading-tight">
                    Create Confirmed Booking from Lead
                  </h3>
                  <p className="text-[12px] text-white/80 mt-0.5">
                    Generate travel booking ledger with customer rates, GST and profit
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowCreateModal(false)}
                className="text-white/70 hover:text-white p-1 rounded-lg hover:bg-white/10 transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Form */}
            <form onSubmit={handleCreateBookingSubmit} className="p-6 space-y-4 max-h-[80vh] overflow-y-auto">
              {leads.length > 0 && (
                <div>
                  <label className="text-[12.5px] font-semibold text-[#334155] dark:text-[#CBD5E1] block mb-1.5 flex items-center gap-1.5">
                    <Users className="w-3.5 h-3.5 text-[#5B46F6]" />
                    <span>Select Source Lead</span>
                  </label>
                  <select
                    value={selectedLeadId}
                    onChange={(e) => handleLeadSelect(e.target.value)}
                    className="w-full h-10 rounded-xl border border-[#E2E8F0] dark:border-[#26304D] bg-white dark:bg-[#111629] px-3 text-[13px] text-[#0F172A] dark:text-white outline-none focus:border-[#5B46F6] cursor-pointer"
                  >
                    {leads.map((ld) => (
                      <option key={ld.id} value={ld.id}>
                        {ld.name} ({ld.phone}) — {ld.destination} ({ld.stage})
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div className="grid grid-cols-2 gap-3.5">
                <div>
                  <label className="text-[12px] font-semibold text-[#334155] dark:text-[#CBD5E1] block mb-1">
                    Booking Title
                  </label>
                  <input
                    type="text"
                    required
                    value={modalTitle}
                    onChange={(e) => setModalTitle(e.target.value)}
                    placeholder="e.g. Dubai Luxury Tour"
                    className="w-full h-10 rounded-xl border border-[#E2E8F0] dark:border-[#26304D] bg-white dark:bg-[#111629] px-3 text-[13px] text-[#0F172A] dark:text-white outline-none focus:border-[#5B46F6]"
                  />
                </div>
                <div>
                  <label className="text-[12px] font-semibold text-[#334155] dark:text-[#CBD5E1] block mb-1">
                    Destination
                  </label>
                  <div className="flex items-center gap-1.5">
                    <MapPin className="w-4 h-4 text-[#64748B] shrink-0" />
                    <input
                      type="text"
                      required
                      value={modalDestination}
                      onChange={(e) => setModalDestination(e.target.value)}
                      placeholder="e.g. Dubai"
                      className="w-full h-10 rounded-xl border border-[#E2E8F0] dark:border-[#26304D] bg-white dark:bg-[#111629] px-3 text-[13px] text-[#0F172A] dark:text-white outline-none focus:border-[#5B46F6]"
                    />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3.5">
                <div>
                  <label className="text-[12px] font-semibold text-[#334155] dark:text-[#CBD5E1] block mb-1">
                    Customer Name
                  </label>
                  <input
                    type="text"
                    required
                    value={modalCustomerName}
                    onChange={(e) => setModalCustomerName(e.target.value)}
                    className="w-full h-10 rounded-xl border border-[#E2E8F0] dark:border-[#26304D] bg-white dark:bg-[#111629] px-3 text-[13px] text-[#0F172A] dark:text-white outline-none focus:border-[#5B46F6]"
                  />
                </div>
                <div>
                  <label className="text-[12px] font-semibold text-[#334155] dark:text-[#CBD5E1] block mb-1">
                    Customer Phone
                  </label>
                  <input
                    type="text"
                    required
                    value={modalCustomerPhone}
                    onChange={(e) => setModalCustomerPhone(e.target.value)}
                    className="w-full h-10 rounded-xl border border-[#E2E8F0] dark:border-[#26304D] bg-white dark:bg-[#111629] px-3 text-[13px] text-[#0F172A] dark:text-white outline-none focus:border-[#5B46F6]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3.5">
                <div>
                  <label className="text-[12px] font-semibold text-[#334155] dark:text-[#CBD5E1] block mb-1 flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5 text-[#5B46F6]" />
                    <span>Travel Date</span>
                  </label>
                  <input
                    type="date"
                    required
                    value={modalTravelDate}
                    onChange={(e) => setModalTravelDate(e.target.value)}
                    className="w-full h-10 rounded-xl border border-[#E2E8F0] dark:border-[#26304D] bg-white dark:bg-[#111629] px-3 text-[13px] text-[#0F172A] dark:text-white outline-none focus:border-[#5B46F6]"
                  />
                </div>
                <div>
                  <label className="text-[12px] font-semibold text-[#334155] dark:text-[#CBD5E1] block mb-1">
                    Booking Status
                  </label>
                  <select
                    value={modalBookingStatus}
                    onChange={(e) => setModalBookingStatus(e.target.value as BookingStatus)}
                    className="w-full h-10 rounded-xl border border-[#E2E8F0] dark:border-[#26304D] bg-white dark:bg-[#111629] px-3 text-[13px] text-[#0F172A] dark:text-white outline-none focus:border-[#5B46F6] cursor-pointer"
                  >
                    <option value="Confirmed">Confirmed</option>
                    <option value="Draft">Draft</option>
                    <option value="Completed">Completed</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="text-[12px] font-semibold text-[#334155] dark:text-[#CBD5E1] block mb-1">
                    Airline / Carrier (Optional)
                  </label>
                  <AirlineSelectCombobox
                    value={modalAirline}
                    onChange={setModalAirline}
                    onSelectAirline={(airline) => setModalAirline(airline.name)}
                    placeholder="Select carrier or IATA code (e.g. IndiGo, 6E)..."
                    size="md"
                    inputClassName="h-10 rounded-xl"
                  />
                </div>
                <div>
                  <label className="text-[12px] font-semibold text-[#334155] dark:text-[#CBD5E1] block mb-1">
                    Fleet Vehicle (Optional)
                  </label>
                  <VehicleSelectCombobox
                    value={modalVehicleName}
                    onChange={setModalVehicleName}
                    onSelectVehicle={(vehicle) => setModalVehicleName(vehicle.name)}
                    placeholder="Select vehicle (e.g. Innova Crysta)..."
                    size="md"
                    inputClassName="h-10 rounded-xl"
                  />
                </div>
              </div>

              {/* Financial Inputs */}
              <div className="p-3.5 bg-slate-50 dark:bg-[#111629] rounded-xl border border-[#E2E8F0] dark:border-[#232C47] space-y-3">
                <span className="text-[12px] font-bold text-[#0F172A] dark:text-white block">
                  Financial & Cost Ledger
                </span>
                <div className="grid grid-cols-3 gap-3">
                  <div>
                    <label className="text-[11px] text-[#64748B] dark:text-[#8E98B8] block mb-1">
                      Customer Amount
                    </label>
                    <input
                      type="number"
                      min="0"
                      step="1"
                      required
                      value={modalCustomerAmount}
                      onChange={(e) => setModalCustomerAmount(parseFloat(e.target.value) || 0)}
                      className="w-full h-9 rounded-lg border border-[#E2E8F0] dark:border-[#26304D] bg-white dark:bg-[#161C30] px-2.5 text-[12.5px] font-bold text-[#059669] dark:text-[#34D399] outline-none focus:border-[#5B46F6]"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] text-[#64748B] dark:text-[#8E98B8] block mb-1">
                      Vendor Costs
                    </label>
                    <input
                      type="number"
                      min="0"
                      step="1"
                      required
                      value={modalVendorCosts}
                      onChange={(e) => setModalVendorCosts(parseFloat(e.target.value) || 0)}
                      className="w-full h-9 rounded-lg border border-[#E2E8F0] dark:border-[#26304D] bg-white dark:bg-[#161C30] px-2.5 text-[12.5px] font-bold text-[#D97706] outline-none focus:border-[#5B46F6]"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] text-[#64748B] dark:text-[#8E98B8] block mb-1">
                      Payment Status
                    </label>
                    <select
                      value={modalPaymentStatus}
                      onChange={(e) => setModalPaymentStatus(e.target.value as BookingPaymentStatus)}
                      className="w-full h-9 rounded-lg border border-[#E2E8F0] dark:border-[#26304D] bg-white dark:bg-[#161C30] px-2 text-[12px] text-[#0F172A] dark:text-white outline-none focus:border-[#5B46F6] cursor-pointer"
                    >
                      <option value="Paid">Paid</option>
                      <option value="Partial">Partial</option>
                      <option value="Pending">Pending</option>
                    </select>
                  </div>
                </div>

                <div className="text-[11.5px] text-[#64748B] dark:text-[#8E98B8] flex items-center justify-between pt-1">
                  <span>Net Estimated Profit:</span>
                  <span className="font-bold text-[#059669] dark:text-[#34D399]">
                    {formatCurrency(Math.max(0, modalCustomerAmount - modalVendorCosts))}
                  </span>
                </div>
              </div>

              {/* Actions */}
              <div className="pt-3 border-t border-[#E2E8F0] dark:border-[#232C47] flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="px-4 py-2 rounded-xl border border-[#E2E8F0] dark:border-[#26304D] text-xs font-medium text-[#475569] dark:text-[#CBD5E1] hover:bg-slate-50 dark:hover:bg-[#1E2640] transition cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-gradient-to-r from-[#5B46F6] to-[#6366F1] text-white text-xs font-semibold shadow-md shadow-indigo-500/20 hover:opacity-95 transition cursor-pointer flex items-center gap-1.5 active:scale-[0.99]"
                >
                  <Check className="w-3.5 h-3.5" />
                  <span>Create Confirmed Booking</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default BookingsPage;
