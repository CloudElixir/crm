import React, { useState, useMemo, useEffect, useRef } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  Plus,
  Search,
  Phone,
  User,
  MoreHorizontal,
  ChevronLeft,
  ChevronRight,
  X,
  Trash2,
  Eye,
  FilePlus,
} from 'lucide-react';
import { useQuotation } from '@/context/QuotationContext';
import { AddCustomerDrawer } from '@/components/customers/AddCustomerDrawer';

export const CustomersPage: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { customers, deleteCustomer } = useQuotation();

  // Search & Filter state
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'Active' | 'Inactive' | 'N/A'>('all');
  const [typeFilter, setTypeFilter] = useState<'all' | 'Individual' | 'Corporate' | 'N/A'>('all');

  // Pagination state
  const [rowsPerPage, setRowsPerPage] = useState<number>(25);
  const [currentPage, setCurrentPage] = useState<number>(1);

  // Drawer state
  const [isDrawerOpen, setIsDrawerOpen] = useState(
    () => location.search.includes('new=true') || location.pathname === '/customers/new'
  );
  const [actionMenuOpenId, setActionMenuOpenId] = useState<string | null>(null);
  const actionMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (location.search.includes('new=true') || location.pathname === '/customers/new') {
      setIsDrawerOpen(true);
    }
  }, [location.search, location.pathname]);

  const handleCloseDrawer = () => {
    setIsDrawerOpen(false);
    if (location.search.includes('new=true') || location.pathname === '/customers/new') {
      navigate('/customers', { replace: true });
    }
  };

  // Close action menu on click outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (actionMenuRef.current && !actionMenuRef.current.contains(e.target as Node)) {
        setActionMenuOpenId(null);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // KPI Calculations
  const totalCustomers = customers.length;
  const activeCustomers = useMemo(
    () => customers.filter((c) => c.status === 'Active').length,
    [customers]
  );
  const corporateCustomers = useMemo(
    () => customers.filter((c) => c.type === 'Corporate').length,
    [customers]
  );
  const totalSpent = useMemo(
    () => customers.reduce((acc, c) => acc + (c.totalSpent || 0), 0),
    [customers]
  );
  const avgSpend = totalCustomers > 0 ? totalSpent / totalCustomers : 0;
  const formattedAvgSpend = `₹${avgSpend.toLocaleString('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;

  // Filtered List
  const filteredCustomers = useMemo(() => {
    return customers.filter((c) => {
      if (statusFilter !== 'all' && c.status !== statusFilter) return false;
      if (typeFilter !== 'all' && c.type !== typeFilter) return false;

      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        const nameMatch = c.name.toLowerCase().includes(q);
        const phoneMatch = c.phone.toLowerCase().includes(q);
        const codeMatch = c.customerCode.toLowerCase().includes(q);
        const emailMatch = c.email?.toLowerCase().includes(q);
        if (!nameMatch && !phoneMatch && !codeMatch && !emailMatch) return false;
      }
      return true;
    });
  }, [customers, statusFilter, typeFilter, searchQuery]);

  // Pagination calculation
  const totalPages = Math.ceil(filteredCustomers.length / rowsPerPage) || 1;
  const validCurrentPage = Math.min(currentPage, totalPages);
  const paginatedCustomers = useMemo(() => {
    const startIndex = (validCurrentPage - 1) * rowsPerPage;
    return filteredCustomers.slice(startIndex, startIndex + rowsPerPage);
  }, [filteredCustomers, validCurrentPage, rowsPerPage]);

  const rangeStart = filteredCustomers.length === 0 ? 0 : (validCurrentPage - 1) * rowsPerPage + 1;
  const rangeEnd = Math.min(validCurrentPage * rowsPerPage, filteredCustomers.length);

  // Avatar initials helper
  const getInitials = (name: string) => {
    const clean = name.replace(/^(Mr|Ms|Mrs|Dr)\.?\s+/i, '').trim();
    const parts = clean.split(/\s+/);
    if (parts.length >= 2) {
      return (parts[0][0] + parts[1][0]).toUpperCase();
    }
    return (name.replace(/^(Mr|Ms|Mrs|Dr)\.?\s+/i, '').slice(0, 2) || 'C').toUpperCase();
  };

  return (
    <div className="bg-[#F4F6FB] dark:bg-[#0E1324] min-h-[calc(100vh-56px)] p-6 space-y-5 transition-colors">
      {/* 1. Header Row */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-[22px] font-bold text-[#0F172A] dark:text-white tracking-tight">
            Customers
          </h1>
          <p className="text-[13px] text-[#64748B] dark:text-[#8E98B8] mt-0.5">
            Travellers who have booked with you, with their bookings and communications.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setIsDrawerOpen(true)}
          className="bg-[#5B46F6] hover:bg-[#4F46E5] text-white rounded-full px-4 py-2 text-[13px] font-semibold inline-flex items-center gap-1.5 shadow-xs cursor-pointer transition-colors"
        >
          <Plus className="w-4 h-4" />
          <span>Add customer</span>
        </button>
      </div>

      {/* 2. Row 1 — 4 KPI Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total customers */}
        <div className="bg-white dark:bg-[#151B2E] rounded-2xl border border-[#E2E8F0] dark:border-[#232C47] p-4 flex items-center gap-3.5 shadow-2xs">
          <span className="w-1 h-9 rounded-full bg-[#5B46F6] shrink-0" />
          <div>
            <span className="text-[12px] text-[#64748B] dark:text-[#8E98B8] font-medium block">
              Total customers
            </span>
            <span className="text-[22px] font-bold text-[#0F172A] dark:text-white leading-tight block mt-0.5">
              {totalCustomers}
            </span>
          </div>
        </div>

        {/* Active */}
        <div className="bg-white dark:bg-[#151B2E] rounded-2xl border border-[#E2E8F0] dark:border-[#232C47] p-4 flex items-center gap-3.5 shadow-2xs">
          <span className="w-1 h-9 rounded-full bg-[#10B981] shrink-0" />
          <div>
            <span className="text-[12px] text-[#64748B] dark:text-[#8E98B8] font-medium block">
              Active
            </span>
            <span className="text-[22px] font-bold text-[#0F172A] dark:text-white leading-tight block mt-0.5">
              {activeCustomers}
            </span>
          </div>
        </div>

        {/* Corporate */}
        <div className="bg-white dark:bg-[#151B2E] rounded-2xl border border-[#E2E8F0] dark:border-[#232C47] p-4 flex items-center gap-3.5 shadow-2xs">
          <span className="w-1 h-9 rounded-full bg-[#0EA5E9] shrink-0" />
          <div>
            <span className="text-[12px] text-[#64748B] dark:text-[#8E98B8] font-medium block">
              Corporate
            </span>
            <span className="text-[22px] font-bold text-[#0F172A] dark:text-white leading-tight block mt-0.5">
              {corporateCustomers}
            </span>
          </div>
        </div>

        {/* Avg. spend */}
        <div className="bg-white dark:bg-[#151B2E] rounded-2xl border border-[#E2E8F0] dark:border-[#232C47] p-4 flex items-center gap-3.5 shadow-2xs">
          <span className="w-1 h-9 rounded-full bg-[#F97316] shrink-0" />
          <div>
            <span className="text-[12px] text-[#64748B] dark:text-[#8E98B8] font-medium block">
              Avg. spend
            </span>
            <span className="text-[22px] font-bold text-[#0F172A] dark:text-white leading-tight block mt-0.5">
              {formattedAvgSpend}
            </span>
          </div>
        </div>
      </div>

      {/* 3. Filter Bar & Pagination Count */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        {/* Left Group */}
        <div className="flex flex-wrap items-center gap-3">
          {/* Search Box */}
          <div className="w-full sm:w-[270px] bg-white dark:bg-[#151B2E] border border-[#E2E8F0] dark:border-[#232C47] rounded-xl px-3.5 py-2 flex items-center gap-2 shadow-2xs">
            <Search className="w-4 h-4 text-[#94A3B8] shrink-0" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setCurrentPage(1);
              }}
              placeholder="Search name, phone, email or code"
              className="bg-transparent text-[13px] text-[#0F172A] dark:text-white placeholder:text-[#94A3B8] dark:placeholder:text-[#64748B] focus:outline-hidden w-full"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="text-[#94A3B8] hover:text-[#0F172A] dark:hover:text-white"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Status Dropdown */}
          <select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value as any);
              setCurrentPage(1);
            }}
            className="bg-white dark:bg-[#151B2E] border border-[#E2E8F0] dark:border-[#232C47] rounded-xl px-3.5 py-2 text-[13px] text-[#334155] dark:text-[#CBD5E1] min-w-[130px] shadow-2xs focus:outline-hidden cursor-pointer"
          >
            <option value="all">Any status</option>
            <option value="Active">Active</option>
            <option value="Inactive">Inactive</option>
            <option value="N/A">N/A</option>
          </select>

          {/* Type Dropdown */}
          <select
            value={typeFilter}
            onChange={(e) => {
              setTypeFilter(e.target.value as any);
              setCurrentPage(1);
            }}
            className="bg-white dark:bg-[#151B2E] border border-[#E2E8F0] dark:border-[#232C47] rounded-xl px-3.5 py-2 text-[13px] text-[#334155] dark:text-[#CBD5E1] min-w-[130px] shadow-2xs focus:outline-hidden cursor-pointer"
          >
            <option value="all">Any type</option>
            <option value="Individual">Individual</option>
            <option value="Corporate">Corporate</option>
            <option value="N/A">N/A</option>
          </select>
        </div>

        {/* Right Label */}
        <span className="text-[13px] font-medium text-[#64748B] dark:text-[#8E98B8]">
          {rangeStart}–{rangeEnd} of {filteredCustomers.length}
        </span>
      </div>

      {/* 4. Customers Data Table Card */}
      <div className="bg-white dark:bg-[#151B2E] rounded-2xl border border-[#E2E8F0] dark:border-[#232C47] overflow-hidden shadow-2xs">
        <div className="overflow-x-auto">
          {/* Indigo Gradient Header */}
          <div className="min-w-[960px] bg-gradient-to-r from-[#5B46F6] to-[#6366F1] px-6 py-3.5 grid grid-cols-12 gap-3 text-[11px] font-bold uppercase tracking-wider text-white shadow-xs items-center">
            <div className="col-span-3">CUSTOMER</div>
            <div className="col-span-2">CONTACT</div>
            <div className="col-span-1">TYPE</div>
            <div className="col-span-1">TIER</div>
            <div className="col-span-1">BOOKINGS</div>
            <div className="col-span-2">SPENT</div>
            <div className="col-span-1">STATUS</div>
            <div className="col-span-1 text-right">CREATED</div>
          </div>

          {/* Table Body */}
          {paginatedCustomers.length === 0 ? (
            <div className="p-12 text-center text-[#64748B] dark:text-[#8E98B8] text-[13.5px]">
              No customers match your search or filter.
            </div>
          ) : (
            <div className="divide-y divide-[#F1F5F9] dark:divide-[#232C47] text-[13px]">
              {paginatedCustomers.map((customer) => {
                const isActive = customer.status === 'Active';

                return (
                  <div
                    key={customer.id}
                    onClick={() => navigate(`/customers/${customer.id}`)}
                    className="min-w-[960px] px-6 py-3.5 grid grid-cols-12 gap-3 items-center hover:bg-slate-50/70 dark:hover:bg-white/[0.02] cursor-pointer transition-colors"
                  >
                    {/* Col 1: CUSTOMER (col-span-3) */}
                    <div className="col-span-3 flex items-center gap-3 min-w-0">
                      <div className="w-8 h-8 rounded-full bg-[#6366F1] text-white font-bold text-[11.5px] flex items-center justify-center shrink-0 shadow-2xs">
                        {getInitials(customer.name)}
                      </div>
                      <div className="min-w-0 truncate">
                        <span
                          onClick={(e) => {
                            e.stopPropagation();
                            navigate(`/customers/${customer.id}`);
                          }}
                          className="font-bold text-[#2563EB] dark:text-[#60A5FA] hover:underline leading-tight truncate block cursor-pointer"
                        >
                          {customer.name}
                        </span>
                        <span className="text-[11px] text-[#94A3B8] font-mono block mt-0.5">
                          {customer.customerCode}
                        </span>
                      </div>
                    </div>

                    {/* Col 2: CONTACT (col-span-2) */}
                    <div className="col-span-2 flex items-center text-[#334155] dark:text-[#CBD5E1] truncate">
                      <Phone className="w-3.5 h-3.5 text-[#94A3B8] inline mr-1.5 shrink-0" />
                      <span className="truncate">{customer.phone}</span>
                    </div>

                    {/* Col 3: TYPE (col-span-1) */}
                    <div className="col-span-1">
                      <span className="bg-[#F1F5F9] dark:bg-[#1E2640] text-[#475569] dark:text-[#94A3B8] rounded-full px-2.5 py-0.5 text-[11px] font-medium inline-flex items-center gap-1">
                        <User className="w-3 h-3 text-[#94A3B8]" />
                        <span>{customer.type || 'N/A'}</span>
                      </span>
                    </div>

                    {/* Col 4: TIER (col-span-1) */}
                    <div className="col-span-1">
                      <span className="bg-[#F1F5F9] dark:bg-[#1E2640] text-[#475569] dark:text-[#94A3B8] rounded-full px-2.5 py-0.5 text-[11px] font-medium">
                        {customer.tier || 'N/A'}
                      </span>
                    </div>

                    {/* Col 5: BOOKINGS (col-span-1) */}
                    <div className="col-span-1 text-[#0F172A] dark:text-white font-medium">
                      {customer.bookingsCount || 1}
                    </div>

                    {/* Col 6: SPENT (col-span-2) */}
                    <div className="col-span-2 font-bold text-[#0F172A] dark:text-white">
                      ₹{(customer.totalSpent || 0).toLocaleString('en-IN', {
                        minimumFractionDigits: 2,
                        maximumFractionDigits: 2,
                      })}
                    </div>

                    {/* Col 7: STATUS (col-span-1) */}
                    <div className="col-span-1">
                      <span className="bg-[#F1F5F9] dark:bg-[#1E2640] text-[#64748B] dark:text-[#94A3B8] rounded-full px-2.5 py-0.5 text-[11px] font-medium inline-flex items-center gap-1">
                        <span
                          className={`w-1.5 h-1.5 rounded-full ${
                            isActive ? 'bg-[#10B981]' : 'bg-[#94A3B8]'
                          }`}
                        />
                        <span>{customer.status || 'N/A'}</span>
                      </span>
                    </div>

                    {/* Col 8: CREATED + Actions (col-span-1 text-right) */}
                    <div className="col-span-1 flex items-center justify-end gap-1.5 relative">
                      <span className="text-[12px] text-[#475569] dark:text-[#8E98B8] whitespace-nowrap hidden sm:inline">
                        {customer.createdAt}
                      </span>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          navigate(`/customers/${customer.id}`);
                        }}
                        className="w-7 h-7 rounded-lg flex items-center justify-center text-[#5B46F6] hover:bg-indigo-50 dark:hover:bg-indigo-950/40 transition cursor-pointer"
                        title="View Customer Profile"
                      >
                        <Eye className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setActionMenuOpenId(actionMenuOpenId === customer.id ? null : customer.id);
                        }}
                        className="w-7 h-7 rounded-lg flex items-center justify-center text-[#64748B] hover:text-[#0F172A] dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/5 transition cursor-pointer"
                        title="More options"
                      >
                        <MoreHorizontal className="w-4 h-4" />
                      </button>

                      {/* Dropdown Menu */}
                      {actionMenuOpenId === customer.id && (
                        <div
                          ref={actionMenuRef}
                          className="absolute right-0 top-full mt-1 w-48 bg-white dark:bg-[#161C30] border border-[#E2E8F0] dark:border-[#26304D] rounded-xl shadow-lg dark:shadow-[0_16px_40px_rgba(0,0,0,0.5)] py-1.5 z-30 text-[12.5px] text-left"
                        >
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setActionMenuOpenId(null);
                              navigate(`/customers/${customer.id}`);
                            }}
                            className="w-full px-3.5 py-2 hover:bg-slate-50 dark:hover:bg-white/5 text-[#334155] dark:text-[#CBD5E1] flex items-center gap-2 cursor-pointer font-medium"
                          >
                            <User className="w-3.5 h-3.5 text-[#5B46F6]" />
                            <span>Customer Profile</span>
                          </button>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setActionMenuOpenId(null);
                              navigate(`/bookings?search=${encodeURIComponent(customer.name)}`);
                            }}
                            className="w-full px-3.5 py-2 hover:bg-slate-50 dark:hover:bg-white/5 text-[#334155] dark:text-[#CBD5E1] flex items-center gap-2 cursor-pointer"
                          >
                            <Eye className="w-3.5 h-3.5 text-[#0284C7]" />
                            <span>View Bookings</span>
                          </button>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setActionMenuOpenId(null);
                              navigate(`/quotations/new?customer=${encodeURIComponent(customer.name)}`);
                            }}
                            className="w-full px-3.5 py-2 hover:bg-slate-50 dark:hover:bg-white/5 text-[#334155] dark:text-[#CBD5E1] flex items-center gap-2 cursor-pointer"
                          >
                            <FilePlus className="w-3.5 h-3.5 text-[#059669]" />
                            <span>Create Quotation</span>
                          </button>
                          <div className="my-1 border-t border-[#F1F5F9] dark:border-[#232C47]" />
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              deleteCustomer(customer.id);
                              setActionMenuOpenId(null);
                            }}
                            className="w-full px-3.5 py-2 hover:bg-red-50 dark:hover:bg-red-950/20 text-red-600 dark:text-red-400 flex items-center gap-2 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            <span>Delete Customer</span>
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Pagination Footer */}
          <div className="border-t border-[#E2E8F0] dark:border-[#232C47] px-6 py-3.5 flex items-center justify-between text-[12px] text-[#64748B] dark:text-[#8E98B8] bg-slate-50/50 dark:bg-[#111629]">
            <div>
              Showing {rangeStart}–{rangeEnd} of {filteredCustomers.length}
            </div>

            <div className="flex items-center gap-3">
              <select
                value={rowsPerPage}
                onChange={(e) => {
                  setRowsPerPage(Number(e.target.value));
                  setCurrentPage(1);
                }}
                className="border border-[#E2E8F0] dark:border-[#26304D] rounded-lg px-2.5 py-1 text-[#334155] dark:text-[#CBD5E1] bg-white dark:bg-[#161C30] outline-none cursor-pointer"
              >
                <option value="25">25 / page</option>
                <option value="50">50 / page</option>
                <option value="100">100 / page</option>
              </select>

              <span>
                Page {validCurrentPage} of {totalPages}
              </span>

              <div className="flex items-center gap-1">
                <button
                  type="button"
                  disabled={validCurrentPage <= 1}
                  onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                  className="w-7 h-7 rounded-lg border border-[#E2E8F0] dark:border-[#26304D] flex items-center justify-center text-[#334155] dark:text-[#CBD5E1] disabled:opacity-40 disabled:cursor-not-allowed hover:bg-white dark:hover:bg-[#161C30] cursor-pointer"
                  title="Previous page"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  disabled={validCurrentPage >= totalPages}
                  onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                  className="w-7 h-7 rounded-lg border border-[#E2E8F0] dark:border-[#26304D] flex items-center justify-center text-[#334155] dark:text-[#CBD5E1] disabled:opacity-40 disabled:cursor-not-allowed hover:bg-white dark:hover:bg-[#161C30] cursor-pointer"
                  title="Next page"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 5. Slide-Over Add Customer Drawer */}
      <AddCustomerDrawer isOpen={isDrawerOpen} onClose={handleCloseDrawer} />
    </div>
  );
};

export default CustomersPage;