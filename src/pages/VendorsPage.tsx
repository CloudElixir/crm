import React, { useState, useMemo, useEffect } from 'react';
import { Navigate, useNavigate, useLocation } from 'react-router-dom';
import {
  Wallet,
  Plus,
  Search,
  Store,
  Star,
  ChevronLeft,
  ChevronRight,
  X,
  Eye,
} from 'lucide-react';
import { useQuotation } from '@/context/QuotationContext';
import { AddVendorDrawer } from '@/components/vendors/AddVendorDrawer';

export const VendorsPage: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { authUser, vendors } = useQuotation();

  // Role Gate: Agency Admin Only
  const isAdmin = authUser?.role === 'Agency Admin' || authUser?.role === 'Company Admin' || (authUser?.role as any) === 'admin';
  if (!isAdmin) {
    return <Navigate to="/leads" replace />;
  }

  // Search & Filter state
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'All status' | 'Active' | 'Inactive'>('All status');
  const [typeFilter, setTypeFilter] = useState<string>('All types');

  // Pagination state
  const [rowsPerPage, setRowsPerPage] = useState<number>(25);
  const [currentPage, setCurrentPage] = useState<number>(1);

  // Drawer state
  const [isDrawerOpen, setIsDrawerOpen] = useState(
    () => location.search.includes('new=true') || location.pathname === '/vendors/new'
  );

  useEffect(() => {
    if (location.search.includes('new=true') || location.pathname === '/vendors/new') {
      setIsDrawerOpen(true);
    }
  }, [location.search, location.pathname]);

  const handleCloseDrawer = () => {
    setIsDrawerOpen(false);
    if (location.search.includes('new=true') || location.pathname === '/vendors/new') {
      navigate('/vendors', { replace: true });
    }
  };

  // KPI Calculations
  const totalVendors = vendors.length;
  const activeVendors = useMemo(
    () => vendors.filter((v) => v.status === 'Active').length,
    [vendors]
  );
  const dmcCount = useMemo(
    () => vendors.filter((v) => v.type === 'DMC').length,
    [vendors]
  );
  const hotelCount = useMemo(
    () => vendors.filter((v) => v.type === 'Hotel').length,
    [vendors]
  );
  const transportCount = useMemo(
    () => vendors.filter((v) => v.type === 'Transport').length,
    [vendors]
  );
  const airlineCount = useMemo(
    () => vendors.filter((v) => v.type === 'Airline').length,
    [vendors]
  );
  const totalVendorCosts = useMemo(
    () => vendors.reduce((acc, v) => acc + (v.businessAmount || 0), 0),
    [vendors]
  );
  const formattedVendorCosts = `₹${totalVendorCosts.toLocaleString('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;

  // Filtered List
  const filteredVendors = useMemo(() => {
    return vendors.filter((v) => {
      // Status filter
      if (statusFilter !== 'All status' && v.status !== statusFilter) return false;

      // Type filter
      if (typeFilter !== 'All types' && v.type !== typeFilter) return false;

      // Search query
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        const nameMatch = v.name.toLowerCase().includes(q);
        const codeMatch = v.vendorCode.toLowerCase().includes(q);
        const contactMatch =
          v.contact?.person?.toLowerCase().includes(q) ||
          v.contact?.phone?.toLowerCase().includes(q) ||
          v.contact?.email?.toLowerCase().includes(q);
        if (!nameMatch && !codeMatch && !contactMatch) return false;
      }
      return true;
    });
  }, [vendors, statusFilter, typeFilter, searchQuery]);

  // Pagination calculation
  const totalPages = Math.ceil(filteredVendors.length / rowsPerPage) || 1;
  const validCurrentPage = Math.min(currentPage, totalPages);
  const paginatedVendors = useMemo(() => {
    const startIndex = (validCurrentPage - 1) * rowsPerPage;
    return filteredVendors.slice(startIndex, startIndex + rowsPerPage);
  }, [filteredVendors, validCurrentPage, rowsPerPage]);

  const rangeStart = filteredVendors.length === 0 ? 0 : (validCurrentPage - 1) * rowsPerPage + 1;
  const rangeEnd = Math.min(validCurrentPage * rowsPerPage, filteredVendors.length);

  return (
    <div className="bg-[#F4F6FB] dark:bg-[#0E1324] min-h-[calc(100vh-56px)] p-6 space-y-5 transition-colors">
      {/* 1. Header Row */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-[22px] font-bold text-[#0F172A] dark:text-white tracking-tight">
            Vendors
          </h1>
          <p className="text-[13px] text-[#64748B] dark:text-[#8E98B8] mt-0.5">
            Suppliers you book services with: DMCs, hotels, transport, airlines and more.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {/* Vendor payments Button */}
          <button
            type="button"
            onClick={() => navigate('/bookings/payment-deadlines')}
            className="bg-white dark:bg-[#151B2E] border border-[#E2E8F0] dark:border-[#26304D] hover:bg-slate-50 dark:hover:bg-[#1E2640] text-[#334155] dark:text-white rounded-xl px-4 py-2 text-[13px] font-semibold inline-flex items-center gap-2 shadow-2xs transition-colors cursor-pointer"
          >
            <Wallet className="w-4 h-4 text-[#5B46F6]" />
            <span>Vendor payments</span>
          </button>

          {/* + Add vendor Button */}
          <button
            type="button"
            onClick={() => setIsDrawerOpen(true)}
            className="bg-[#5B46F6] hover:bg-[#4F46E5] text-white rounded-full px-4 py-2 text-[13px] font-semibold inline-flex items-center gap-1.5 shadow-xs transition-colors cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Add vendor</span>
          </button>
        </div>
      </div>

      {/* 2. Row 1 — 4 KPI Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total vendors */}
        <div className="bg-white dark:bg-[#151B2E] rounded-2xl border border-[#E2E8F0] dark:border-[#232C47] p-4 flex items-center gap-3.5 shadow-2xs">
          <span className="w-1 h-9 rounded-full bg-[#5B46F6] shrink-0" />
          <div>
            <span className="text-[12px] text-[#64748B] dark:text-[#8E98B8] font-medium block">
              Total vendors
            </span>
            <span className="text-[22px] font-bold text-[#0F172A] dark:text-white leading-tight block mt-0.5">
              {totalVendors}
            </span>
            <span className="text-[11px] text-[#64748B] dark:text-[#8E98B8] block mt-0.5">
              {activeVendors} active
            </span>
          </div>
        </div>

        {/* By type */}
        <div className="bg-white dark:bg-[#151B2E] rounded-2xl border border-[#E2E8F0] dark:border-[#232C47] p-4 flex items-center gap-3.5 shadow-2xs">
          <span className="w-1 h-9 rounded-full bg-[#0EA5E9] shrink-0" />
          <div>
            <span className="text-[12px] text-[#64748B] dark:text-[#8E98B8] font-medium block">
              By type
            </span>
            <span className="text-[14.5px] font-bold text-[#0F172A] dark:text-white leading-tight block mt-1">
              {dmcCount} DMC · {hotelCount} hotel
            </span>
            <span className="text-[11px] text-[#64748B] dark:text-[#8E98B8] block mt-0.5">
              {transportCount} transport · {airlineCount} airline
            </span>
          </div>
        </div>

        {/* Vendor costs */}
        <div className="bg-white dark:bg-[#151B2E] rounded-2xl border border-[#E2E8F0] dark:border-[#232C47] p-4 flex items-center gap-3.5 shadow-2xs">
          <span className="w-1 h-9 rounded-full bg-[#F97316] shrink-0" />
          <div>
            <span className="text-[12px] text-[#64748B] dark:text-[#8E98B8] font-medium block">
              Vendor costs
            </span>
            <span className="text-[20px] font-bold text-[#0F172A] dark:text-white leading-tight block mt-0.5">
              {formattedVendorCosts}
            </span>
            <span className="text-[11px] text-[#64748B] dark:text-[#8E98B8] block mt-0.5">
              {vendors.reduce((acc, v) => acc + (v.bookingServices?.length || 0), 0)} booked services
            </span>
          </div>
        </div>

        {/* Avg rating */}
        <div className="bg-white dark:bg-[#151B2E] rounded-2xl border border-[#E2E8F0] dark:border-[#232C47] p-4 flex items-center gap-3.5 shadow-2xs">
          <span className="w-1 h-9 rounded-full bg-[#10B981] shrink-0" />
          <div>
            <span className="text-[12px] text-[#64748B] dark:text-[#8E98B8] font-medium block">
              Avg rating
            </span>
            <span className="text-[22px] font-bold text-[#0F172A] dark:text-white leading-tight block mt-0.5">
              {totalVendors > 0
                ? (
                    vendors.reduce((acc, v) => acc + (v.rating || 0), 0) /
                    totalVendors
                  ).toFixed(1)
                : '0.0'}
            </span>
            <span className="text-[11px] text-[#64748B] dark:text-[#8E98B8] block mt-0.5">
              out of 5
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
              placeholder="Search name, code, contact or phone"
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
            <option value="All status">All status</option>
            <option value="Active">Active</option>
            <option value="Inactive">Inactive</option>
          </select>

          {/* Type Dropdown */}
          <select
            value={typeFilter}
            onChange={(e) => {
              setTypeFilter(e.target.value);
              setCurrentPage(1);
            }}
            className="bg-white dark:bg-[#151B2E] border border-[#E2E8F0] dark:border-[#232C47] rounded-xl px-3.5 py-2 text-[13px] text-[#334155] dark:text-[#CBD5E1] min-w-[130px] shadow-2xs focus:outline-hidden cursor-pointer"
          >
            <option value="All types">All types</option>
            <option value="DMC">DMC</option>
            <option value="Hotel">Hotel</option>
            <option value="Visa service">Visa service</option>
            <option value="Activity provider">Activity provider</option>
            <option value="Transport">Transport</option>
            <option value="Airline">Airline</option>
          </select>
        </div>

        {/* Right Label */}
        <span className="text-[13px] font-medium text-[#64748B] dark:text-[#8E98B8]">
          {rangeStart}–{rangeEnd} of {filteredVendors.length}
        </span>
      </div>

      {/* 4. Vendors Data Table Card */}
      <div className="bg-white dark:bg-[#151B2E] rounded-2xl border border-[#E2E8F0] dark:border-[#232C47] overflow-hidden shadow-2xs">
        <div className="overflow-x-auto">
          {/* Indigo Gradient Header */}
          <div className="min-w-[960px] bg-gradient-to-r from-[#5B46F6] to-[#6366F1] px-6 py-3.5 grid grid-cols-12 gap-3 text-[11px] font-bold uppercase tracking-wider text-white shadow-xs items-center">
            <div className="col-span-3">VENDOR</div>
            <div className="col-span-1">TYPE</div>
            <div className="col-span-2">CONTACT</div>
            <div className="col-span-1">RATING</div>
            <div className="col-span-1">BUSINESS</div>
            <div className="col-span-1">OUTSTANDING</div>
            <div className="col-span-1">PAYMENTS</div>
            <div className="col-span-1">STATUS</div>
            <div className="col-span-1 text-right">CREATED</div>
          </div>

          {/* Table Body */}
          {paginatedVendors.length === 0 ? (
            <div className="p-12 text-center text-[#64748B] dark:text-[#8E98B8] text-[13.5px]">
              No vendors match your search or filter.
            </div>
          ) : (
            <div className="divide-y divide-[#F1F5F9] dark:divide-[#232C47] text-[13px]">
              {paginatedVendors.map((vendor) => {
                const contactText =
                  vendor.contact?.person || vendor.contact?.phone || '—';
                const hasBusiness = (vendor.businessAmount || 0) > 0;

                return (
                  <div
                    key={vendor.id}
                    onClick={() => navigate(`/vendors/${vendor.id}`)}
                    className="min-w-[960px] px-6 py-3.5 grid grid-cols-12 gap-3 items-center hover:bg-slate-50/70 dark:hover:bg-white/[0.02] transition-colors cursor-pointer"
                  >
                    {/* Col 1: VENDOR (col-span-3) */}
                    <div className="col-span-3 flex items-center gap-3 min-w-0">
                      <div className="w-8 h-8 rounded-xl bg-[#E0F2FE] dark:bg-[#172554] text-[#0284C7] dark:text-[#38BDF8] flex items-center justify-center shrink-0 shadow-2xs">
                        <Store className="w-4 h-4" />
                      </div>
                      <div className="min-w-0 truncate">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            navigate(`/vendors/${vendor.id}`);
                          }}
                          className="font-bold text-[#0F172A] dark:text-white leading-tight truncate block hover:text-[#5B46F6] dark:hover:text-[#818CF8] hover:underline text-left cursor-pointer"
                        >
                          {vendor.name}
                        </button>
                        <span className="text-[11px] text-[#94A3B8] font-mono block mt-0.5">
                          {vendor.vendorCode}
                        </span>
                      </div>
                    </div>

                    {/* Col 2: TYPE (col-span-1) */}
                    <div className="col-span-1">
                      <span className="bg-[#F1F5F9] dark:bg-[#1E2640] text-[#475569] dark:text-[#94A3B8] rounded-full px-2.5 py-0.5 text-[11px] font-medium inline-block truncate max-w-full">
                        {vendor.type}
                      </span>
                    </div>

                    {/* Col 3: CONTACT (col-span-2) */}
                    <div className="col-span-2 text-[#475569] dark:text-[#CBD5E1] text-[12px] truncate">
                      {contactText}
                    </div>

                    {/* Col 4: RATING (col-span-1) */}
                    <div className="col-span-1 flex items-center text-[12.5px] font-semibold text-[#334155] dark:text-[#CBD5E1]">
                      <Star className="w-3.5 h-3.5 text-[#F59E0B] fill-[#F59E0B] mr-1 shrink-0" />
                      <span>{(vendor.rating || 0).toFixed(1)}</span>
                    </div>

                    {/* Col 5: BUSINESS (col-span-1) */}
                    <div className="col-span-1 font-bold text-[#0F172A] dark:text-white">
                      ₹{(vendor.businessAmount || 0).toLocaleString('en-IN', {
                        minimumFractionDigits: 2,
                        maximumFractionDigits: 2,
                      })}
                    </div>

                    {/* Col 6: OUTSTANDING (col-span-1) */}
                    <div className="col-span-1 font-semibold text-[#059669] dark:text-[#34D399]">
                      ₹{(vendor.outstandingAmount || 0).toLocaleString('en-IN', {
                        minimumFractionDigits: 2,
                        maximumFractionDigits: 2,
                      })}
                    </div>

                    {/* Col 7: PAYMENTS (col-span-1) */}
                    <div className="col-span-1">
                      {hasBusiness ? (
                        <span className="bg-[#E0F2FE] dark:bg-[#172554] text-[#0284C7] dark:text-[#38BDF8] rounded-full px-2.5 py-0.5 text-[11px] font-semibold inline-block">
                          Paid
                        </span>
                      ) : (
                        <span className="text-[#94A3B8] dark:text-[#64748B] pl-2 font-medium">
                          —
                        </span>
                      )}
                    </div>

                    {/* Col 8: STATUS (col-span-1) */}
                    <div className="col-span-1">
                      <span className="bg-[#ECFDF5] dark:bg-[#064E3B]/40 text-[#059669] dark:text-[#34D399] rounded-full px-2.5 py-0.5 text-[11px] font-semibold inline-block">
                        {vendor.status || 'Active'}
                      </span>
                    </div>

                    {/* Col 9: CREATED (col-span-1 text-right) */}
                    <div className="col-span-1 text-[12px] text-[#475569] dark:text-[#8E98B8] whitespace-nowrap text-right flex items-center justify-end gap-1.5">
                      <span>{vendor.createdAt}</span>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          navigate(`/vendors/${vendor.id}`);
                        }}
                        className="w-7 h-7 rounded-lg text-[#64748B] hover:text-[#5B46F6] dark:text-[#94A3B8] dark:hover:text-[#818CF8] hover:bg-slate-100 dark:hover:bg-white/5 flex items-center justify-center transition-colors cursor-pointer"
                        title="View Vendor Details"
                      >
                        <Eye className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Pagination Footer */}
          <div className="border-t border-[#E2E8F0] dark:border-[#232C47] px-6 py-3.5 flex items-center justify-between text-[12px] text-[#64748B] dark:text-[#8E98B8] bg-slate-50/50 dark:bg-[#111629]">
            <div>
              Showing {rangeStart}–{rangeEnd} of {filteredVendors.length}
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

      {/* 5. Slide-Over Add Vendor Drawer */}
      <AddVendorDrawer isOpen={isDrawerOpen} onClose={handleCloseDrawer} />
    </div>
  );
};

export default VendorsPage;