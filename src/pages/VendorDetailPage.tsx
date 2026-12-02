import React, { useState, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Store,
  Star,
  Pencil,
  Trash2,
  TrendingUp,
  User,
  Phone,
  Mail,
  Layers,
  Briefcase,
  CreditCard,
  FileText,
  Inbox,
  Plus,
  X,
  CheckCircle2,
} from 'lucide-react';
import { useQuotation } from '@/context/QuotationContext';
import {
  VendorCatalogService,
  VendorBookingService,
  VendorPayment,
} from '@/types/quotation';

export const VendorDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { vendors, updateVendor, deleteVendor, bookings } = useQuotation();

  // Find vendor by ID or Code, with safe fallback
  const vendor = useMemo(() => {
    return (
      vendors.find(
        (v) =>
          v.id === id ||
          v.vendorCode.toLowerCase() === id?.toLowerCase() ||
          v.name.toLowerCase() === id?.toLowerCase()
      ) ||
      vendors.find((v) => v.vendorCode === 'V000016') ||
      vendors[0]
    );
  }, [vendors, id]);

  // Modals state
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [isAddServiceOpen, setIsAddServiceOpen] = useState(false);

  // Edit form state
  const [editName, setEditName] = useState('');
  const [editType, setEditType] = useState('Hotel');
  const [editPerson, setEditPerson] = useState('');
  const [editPhone, setEditPhone] = useState('');
  const [editEmail, setEditEmail] = useState('');
  const [editContract, setEditContract] = useState('Rate contract');
  const [editTerms, setEditTerms] = useState('Net 30');
  const [editStatus, setEditStatus] = useState<'Active' | 'Inactive'>('Active');
  const [editRating, setEditRating] = useState('0.0');

  // Add catalog service state
  const [serviceName, setServiceName] = useState('');
  const [serviceCategory, setServiceCategory] = useState('Hotel');
  const [servicePrice, setServicePrice] = useState('');
  const [serviceDesc, setServiceDesc] = useState('');

  // Booking services filters
  const [bsConfirmationFilter, setBsConfirmationFilter] = useState('All');
  const [bsTypeFilter, setBsTypeFilter] = useState('All Services');
  const [bsFromDate, setBsFromDate] = useState('');
  const [bsToDate, setBsToDate] = useState('');

  // Payments filters
  const [payStatusFilter, setPayStatusFilter] = useState('All');
  const [payFromDate, setPayFromDate] = useState('');
  const [payToDate, setPayToDate] = useState('');

  // Open Edit Modal with current values
  const handleOpenEdit = () => {
    if (!vendor) return;
    setEditName(vendor.name || '');
    setEditType(vendor.type || 'Hotel');
    setEditPerson(vendor.contact?.person || '');
    setEditPhone(vendor.contact?.phone || '');
    setEditEmail(vendor.contact?.email || '');
    setEditContract(vendor.contractType || 'Rate contract');
    setEditTerms(vendor.paymentTerms || 'Net 30');
    setEditStatus((vendor.status as any) === 'Inactive' ? 'Inactive' : 'Active');
    setEditRating(String(vendor.rating ?? '0.0'));
    setIsEditOpen(true);
  };

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!vendor) return;

    updateVendor(vendor.id, {
      name: editName.trim() || vendor.name,
      type: editType,
      contact: {
        person: editPerson.trim() || undefined,
        phone: editPhone.trim() || undefined,
        email: editEmail.trim() || undefined,
      },
      contractType: editContract.trim() || 'Rate contract',
      paymentTerms: editTerms.trim() || 'Net 30',
      status: editStatus,
      rating: parseFloat(editRating) || 0.0,
    });

    setIsEditOpen(false);
  };

  const handleDeleteConfirm = () => {
    if (!vendor) return;
    deleteVendor(vendor.id);
    navigate('/vendors');
  };

  const handleAddCatalogService = (e: React.FormEvent) => {
    e.preventDefault();
    if (!vendor || !serviceName.trim()) return;

    const newService: VendorCatalogService = {
      id: `vcat-${Date.now().toString(36)}`,
      name: serviceName.trim(),
      category: serviceCategory,
      price: servicePrice ? parseFloat(servicePrice) : undefined,
      description: serviceDesc.trim() || undefined,
      createdAt: new Date().toLocaleDateString('en-GB', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      }),
    };

    const currentCatalog = vendor.catalog || [];
    updateVendor(vendor.id, {
      catalog: [newService, ...currentCatalog],
    });

    setServiceName('');
    setServiceCategory('Hotel');
    setServicePrice('');
    setServiceDesc('');
    setIsAddServiceOpen(false);
  };

  const handleDeleteCatalogService = (serviceId: string) => {
    if (!vendor) return;
    const currentCatalog = vendor.catalog || [];
    updateVendor(vendor.id, {
      catalog: currentCatalog.filter((s) => s.id !== serviceId),
    });
  };

  // Vendor not found fallback
  if (!vendor) {
    return (
      <div className="bg-[#F4F6FB] dark:bg-[#0E1324] min-h-[calc(100vh-56px)] p-6 flex flex-col items-center justify-center">
        <div className="bg-white dark:bg-[#151B2E] border border-[#E2E8F0] dark:border-[#232C47] rounded-2xl p-8 max-w-md w-full text-center shadow-lg">
          <div className="w-12 h-12 rounded-full bg-rose-100 dark:bg-rose-950/60 text-rose-600 dark:text-rose-400 flex items-center justify-center mx-auto mb-4">
            <Store className="w-6 h-6" />
          </div>
          <h2 className="text-[18px] font-bold text-[#0F172A] dark:text-white mb-2">
            Vendor Not Found
          </h2>
          <p className="text-[13px] text-[#64748B] dark:text-[#8E98B8] mb-6">
            The vendor you are looking for does not exist or may have been removed.
          </p>
          <button
            type="button"
            onClick={() => navigate('/vendors')}
            className="w-full bg-[#5B46F6] hover:bg-[#4F3DF5] text-white font-medium py-2.5 rounded-xl text-[13px] transition cursor-pointer"
          >
            ← Return to All Vendors
          </button>
        </div>
      </div>
    );
  }

  // Linked Booking Services calculation
  // Either from vendor.bookingServices or dynamically matched from bookings
  const rawBookingServices: VendorBookingService[] = useMemo(() => {
    if (vendor.bookingServices && vendor.bookingServices.length > 0) {
      return vendor.bookingServices;
    }
    // Check if any booking references this vendor
    const matchingBookings = bookings.filter(
      (b) =>
        b.vendorId === vendor.id ||
        (b.vendorName && b.vendorName.toLowerCase() === vendor.name.toLowerCase())
    );

    return matchingBookings.map((b, idx) => ({
      id: `vbs-auto-${idx}`,
      bookingId: b.id,
      bookingCode: b.bookingCode,
      serviceName: `${b.title} Service`,
      serviceType: vendor.type || 'Hotel',
      date: b.travelDate,
      confirmationStatus:
        b.status === 'Confirmed' || b.status === 'Completed'
          ? 'Confirmed'
          : 'Pending',
      cost: b.vendorCosts || 0,
    }));
  }, [vendor, bookings]);

  // Filtered Booking Services
  const filteredBookingServices = useMemo(() => {
    return rawBookingServices.filter((s) => {
      if (bsConfirmationFilter !== 'All' && s.confirmationStatus !== bsConfirmationFilter) {
        return false;
      }
      if (
        bsTypeFilter !== 'All Services' &&
        s.serviceType.toLowerCase() !== bsTypeFilter.toLowerCase()
      ) {
        return false;
      }
      if (bsFromDate && s.date && new Date(s.date) < new Date(bsFromDate)) {
        return false;
      }
      if (bsToDate && s.date && new Date(s.date) > new Date(bsToDate)) {
        return false;
      }
      return true;
    });
  }, [rawBookingServices, bsConfirmationFilter, bsTypeFilter, bsFromDate, bsToDate]);

  // Linked Payments calculation
  const rawPayments: VendorPayment[] = useMemo(() => {
    if (vendor.payments && vendor.payments.length > 0) {
      return vendor.payments;
    }
    return [];
  }, [vendor]);

  // Filtered Payments
  const filteredPayments = useMemo(() => {
    return rawPayments.filter((p) => {
      if (payStatusFilter !== 'All' && p.status !== payStatusFilter) {
        return false;
      }
      if (payFromDate && new Date(p.date) < new Date(payFromDate)) {
        return false;
      }
      if (payToDate && new Date(p.date) > new Date(payToDate)) {
        return false;
      }
      return true;
    });
  }, [rawPayments, payStatusFilter, payFromDate, payToDate]);

  // Performance KPI Metrics
  const bookedServicesCount = rawBookingServices.length;
  const totalBusiness = vendor.businessAmount || 0;
  const outstandingAmount = vendor.outstandingAmount || 0;
  const paidAmount = Math.max(0, totalBusiness - outstandingAmount);

  const confirmedCount = rawBookingServices.filter(
    (s) => s.confirmationStatus === 'Confirmed'
  ).length;
  const rejectedCount = rawBookingServices.filter(
    (s) => s.confirmationStatus === 'Rejected'
  ).length;

  const confirmationRate =
    bookedServicesCount > 0
      ? `${Math.round((confirmedCount / bookedServicesCount) * 100)}%`
      : '0%';
  const rejectionRate =
    bookedServicesCount > 0
      ? `${Math.round((rejectedCount / bookedServicesCount) * 100)}%`
      : '0%';

  const formatCurrency = (val: number) => {
    return `₹${val.toLocaleString('en-IN', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`;
  };

  const catalogList = vendor.catalog || [];

  return (
    <div className="bg-[#F4F6FB] dark:bg-[#0E1324] min-h-[calc(100vh-56px)] p-6 space-y-5">
      {/* 1. TOP BACK LINK */}
      <div>
        <button
          type="button"
          onClick={() => navigate('/vendors')}
          className="text-[13px] font-medium text-[#475569] dark:text-[#94A3B8] hover:text-[#0F172A] dark:hover:text-white inline-flex items-center gap-1.5 cursor-pointer transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>All vendors</span>
        </button>
      </div>

      {/* 2. HERO VENDOR BANNER */}
      <div className="rounded-2xl bg-gradient-to-r from-[#5B46F6] via-[#4F6EF7] to-[#38BDF8] p-6 sm:p-7 text-white flex flex-wrap items-center justify-between gap-4 shadow-md">
        {/* Left Identity Stack */}
        <div className="flex items-center gap-4 min-w-0">
          <div className="w-14 h-14 rounded-2xl bg-white/15 border border-white/20 flex items-center justify-center shrink-0 shadow-inner">
            <Store className="w-7 h-7 text-white" />
          </div>
          <div className="min-w-0">
            <h1 className="text-[26px] font-extrabold tracking-tight leading-tight truncate">
              {vendor.name}
            </h1>
            <div className="mt-1.5 flex flex-wrap items-center gap-2 text-[12.5px] text-white/90">
              <span className="font-mono bg-white/10 px-2 py-0.5 rounded-md font-semibold">
                {vendor.vendorCode}
              </span>
              <span>·</span>
              <span className="font-medium">{vendor.type || 'Hotel'}</span>
              <span>·</span>
              <span className="inline-flex items-center gap-1 font-semibold text-amber-200">
                <Star className="w-3.5 h-3.5 fill-amber-300 text-amber-300" />
                <span>{(vendor.rating || 0.0).toFixed(1)}/5</span>
              </span>
              <span>·</span>
              <span className="bg-white/20 px-2.5 py-0.5 rounded-full text-[11px] font-semibold tracking-wide backdrop-blur-xs">
                {vendor.status || 'Active'}
              </span>
            </div>
          </div>
        </div>

        {/* Right Action Buttons */}
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={handleOpenEdit}
            className="bg-white hover:bg-slate-50 text-[#1E293B] rounded-xl px-4 py-2 text-[13px] font-semibold inline-flex items-center gap-1.5 shadow-xs cursor-pointer transition-colors"
          >
            <Pencil className="w-3.5 h-3.5 text-[#5B46F6]" />
            <span>Edit</span>
          </button>
          <button
            type="button"
            onClick={() => setIsDeleteOpen(true)}
            className="bg-white/15 hover:bg-rose-500/80 text-white rounded-xl px-4 py-2 text-[13px] font-medium inline-flex items-center gap-1.5 border border-white/15 cursor-pointer transition-colors backdrop-blur-xs"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Delete</span>
          </button>
        </div>
      </div>

      {/* 3. MAIN 2-COLUMN LAYOUT */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* ========================================================= */}
        {/* LEFT COLUMN (5 COLS)                                      */}
        {/* ========================================================= */}
        <div className="lg:col-span-5 space-y-5">
          {/* Card 1: Performance */}
          <div className="bg-white dark:bg-[#151B2E] rounded-2xl border border-[#E2E8F0] dark:border-[#232C47] overflow-hidden shadow-2xs">
            {/* Emerald Header Banner */}
            <div className="bg-gradient-to-r from-[#059669] to-[#10B981] px-5 py-3 flex items-center justify-between text-white font-semibold text-[14px] shadow-xs">
              <div className="flex items-center gap-2">
                <TrendingUp className="w-4 h-4" />
                <span>Performance</span>
              </div>
              <span className="bg-white/20 text-white text-[11px] font-bold px-2 py-0.5 rounded-full">
                6 metrics
              </span>
            </div>

            {/* 6 Metric Sub-Cards */}
            <div className="p-5 grid grid-cols-2 gap-3.5">
              <div className="bg-[#F8FAFC] dark:bg-[#111629] rounded-xl p-3.5 border border-[#E2E8F0]/60 dark:border-[#232C47]/60">
                <div className="text-[11.5px] font-medium text-[#64748B] dark:text-[#8E98B8]">
                  Booked services
                </div>
                <div className="text-[20px] font-bold text-[#0F172A] dark:text-white mt-1">
                  {bookedServicesCount}
                </div>
              </div>

              <div className="bg-[#F8FAFC] dark:bg-[#111629] rounded-xl p-3.5 border border-[#E2E8F0]/60 dark:border-[#232C47]/60">
                <div className="text-[11.5px] font-medium text-[#64748B] dark:text-[#8E98B8]">
                  Total business
                </div>
                <div className="text-[20px] font-bold text-[#0F172A] dark:text-white mt-1">
                  {formatCurrency(totalBusiness)}
                </div>
              </div>

              <div className="bg-[#F8FAFC] dark:bg-[#111629] rounded-xl p-3.5 border border-[#E2E8F0]/60 dark:border-[#232C47]/60">
                <div className="text-[11.5px] font-medium text-[#64748B] dark:text-[#8E98B8]">
                  Paid
                </div>
                <div className="text-[20px] font-bold text-[#059669] dark:text-[#34D399] mt-1">
                  {formatCurrency(paidAmount)}
                </div>
              </div>

              <div className="bg-[#F8FAFC] dark:bg-[#111629] rounded-xl p-3.5 border border-[#E2E8F0]/60 dark:border-[#232C47]/60">
                <div className="text-[11.5px] font-medium text-[#64748B] dark:text-[#8E98B8]">
                  Outstanding
                </div>
                <div className="text-[20px] font-bold text-[#D97706] dark:text-[#FBBF24] mt-1">
                  {formatCurrency(outstandingAmount)}
                </div>
              </div>

              <div className="bg-[#F8FAFC] dark:bg-[#111629] rounded-xl p-3.5 border border-[#E2E8F0]/60 dark:border-[#232C47]/60">
                <div className="text-[11.5px] font-medium text-[#64748B] dark:text-[#8E98B8]">
                  Confirmation rate
                </div>
                <div className="text-[20px] font-bold text-[#0F172A] dark:text-white mt-1">
                  {confirmationRate}
                </div>
              </div>

              <div className="bg-[#F8FAFC] dark:bg-[#111629] rounded-xl p-3.5 border border-[#E2E8F0]/60 dark:border-[#232C47]/60">
                <div className="text-[11.5px] font-medium text-[#64748B] dark:text-[#8E98B8]">
                  Rejection rate
                </div>
                <div className="text-[20px] font-bold text-[#0F172A] dark:text-white mt-1">
                  {rejectionRate}
                </div>
              </div>
            </div>
          </div>

          {/* Card 2: Contact */}
          <div className="bg-white dark:bg-[#151B2E] rounded-2xl border border-[#E2E8F0] dark:border-[#232C47] overflow-hidden shadow-2xs">
            {/* Ocean-Blue Header Banner */}
            <div className="bg-gradient-to-r from-[#0284C7] to-[#0EA5E9] px-5 py-3 flex items-center justify-between text-white font-semibold text-[14px] shadow-xs">
              <div className="flex items-center gap-2">
                <User className="w-4 h-4" />
                <span>Contact</span>
              </div>
              <span className="text-[11px] font-bold bg-white/20 px-2 py-0.5 rounded-full text-white">
                Details
              </span>
            </div>

            {/* Key-Value Rows */}
            <div className="p-5 space-y-3.5 text-[13px] divide-y divide-[#F1F5F9] dark:divide-[#232C47]">
              <div className="flex items-center justify-between pt-0">
                <span className="text-[#64748B] dark:text-[#8E98B8]">Contact person</span>
                <span className="font-semibold text-[#0F172A] dark:text-white inline-flex items-center gap-1.5">
                  <User className="w-3.5 h-3.5 text-[#94A3B8]" />
                  <span>{vendor.contact?.person || '—'}</span>
                </span>
              </div>

              <div className="flex items-center justify-between pt-3">
                <span className="text-[#64748B] dark:text-[#8E98B8]">Phone</span>
                {vendor.contact?.phone ? (
                  <a
                    href={`tel:${vendor.contact.phone.replace(/\s+/g, '')}`}
                    className="font-semibold text-[#5B46F6] dark:text-[#818CF8] hover:underline inline-flex items-center gap-1"
                  >
                    <Phone className="w-3 h-3" />
                    <span>{vendor.contact.phone}</span>
                  </a>
                ) : (
                  <span className="text-[#94A3B8] font-medium">—</span>
                )}
              </div>

              <div className="flex items-center justify-between pt-3">
                <span className="text-[#64748B] dark:text-[#8E98B8]">Email</span>
                {vendor.contact?.email ? (
                  <a
                    href={`mailto:${vendor.contact.email}`}
                    className="font-semibold text-[#5B46F6] dark:text-[#818CF8] hover:underline inline-flex items-center gap-1"
                  >
                    <Mail className="w-3 h-3" />
                    <span>{vendor.contact.email}</span>
                  </a>
                ) : (
                  <span className="text-[#94A3B8] font-medium">—</span>
                )}
              </div>

              <div className="flex items-center justify-between pt-3">
                <span className="text-[#64748B] dark:text-[#8E98B8]">Contract</span>
                <span className="font-semibold text-[#0F172A] dark:text-white">
                  {vendor.contractType || 'Rate contract'}
                </span>
              </div>

              <div className="flex items-center justify-between pt-3">
                <span className="text-[#64748B] dark:text-[#8E98B8]">Payment terms</span>
                <span className="font-semibold text-[#0F172A] dark:text-white">
                  {vendor.paymentTerms || 'Net 30'}
                </span>
              </div>

              <div className="flex items-center justify-between pt-3">
                <span className="text-[#64748B] dark:text-[#8E98B8]">Status</span>
                <span className="bg-[#ECFDF5] dark:bg-emerald-950/60 text-[#059669] dark:text-emerald-300 rounded-full px-2.5 py-0.5 text-[11.5px] font-semibold border border-emerald-200 dark:border-emerald-800">
                  {vendor.status || 'Active'}
                </span>
              </div>

              <div className="flex items-center justify-between pt-3">
                <span className="text-[#64748B] dark:text-[#8E98B8]">Vendor since</span>
                <span className="font-semibold text-[#0F172A] dark:text-white">
                  {vendor.createdAt || '17 Nov 2026'}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* ========================================================= */}
        {/* RIGHT COLUMN (7 COLS)                                     */}
        {/* ========================================================= */}
        <div className="lg:col-span-7 space-y-5">
          {/* Card 1: Service Catalog */}
          <div className="bg-white dark:bg-[#151B2E] rounded-2xl border border-[#E2E8F0] dark:border-[#232C47] overflow-hidden shadow-2xs">
            {/* Indigo Header Banner */}
            <div className="bg-gradient-to-r from-[#5B46F6] to-[#6366F1] px-5 py-3 flex items-center justify-between text-white font-semibold text-[14px] shadow-xs">
              <div className="flex items-center gap-2">
                <Layers className="w-4 h-4" />
                <span>Service catalog ({catalogList.length})</span>
              </div>
              <button
                type="button"
                onClick={() => setIsAddServiceOpen(true)}
                className="bg-white/15 hover:bg-white/25 px-2.5 py-1 rounded-lg text-[11.5px] font-medium text-white transition-colors cursor-pointer inline-flex items-center gap-1 border border-white/20"
              >
                <Plus className="w-3 h-3" />
                <span>Add Service</span>
              </button>
            </div>

            {/* Catalog Body */}
            {catalogList.length === 0 ? (
              <div className="py-12 px-6 flex flex-col items-center justify-center text-center text-[#64748B] dark:text-[#8E98B8]">
                <Inbox className="w-7 h-7 text-[#94A3B8] dark:text-[#64748B] mb-2" />
                <p className="text-[13px]">No services in this vendor's catalog.</p>
              </div>
            ) : (
              <div className="divide-y divide-[#F1F5F9] dark:divide-[#232C47]">
                {catalogList.map((service) => (
                  <div
                    key={service.id}
                    className="p-4 flex items-center justify-between gap-3 text-[13px] hover:bg-slate-50/70 dark:hover:bg-white/[0.02] transition-colors"
                  >
                    <div>
                      <div className="font-semibold text-[#0F172A] dark:text-white">
                        {service.name}
                      </div>
                      <div className="text-[11.5px] text-[#64748B] dark:text-[#8E98B8] mt-0.5 flex items-center gap-2">
                        <span className="bg-[#F1F5F9] dark:bg-[#1E2640] px-2 py-0.5 rounded text-[10.5px] font-medium">
                          {service.category}
                        </span>
                        {service.description && <span>{service.description}</span>}
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      {service.price !== undefined && (
                        <span className="font-bold text-[#0F172A] dark:text-white">
                          {formatCurrency(service.price)}
                        </span>
                      )}
                      <button
                        type="button"
                        onClick={() => handleDeleteCatalogService(service.id)}
                        className="text-[#94A3B8] hover:text-rose-600 dark:hover:text-rose-400 p-1 rounded transition-colors cursor-pointer"
                        title="Delete service"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Card 2: Booking services */}
          <div className="bg-white dark:bg-[#151B2E] rounded-2xl border border-[#E2E8F0] dark:border-[#232C47] overflow-hidden shadow-2xs">
            {/* Violet-Purple Header Banner */}
            <div className="bg-gradient-to-r from-[#7C3AED] to-[#A855F7] px-5 py-3 flex items-center justify-between text-white font-semibold text-[14px] shadow-xs">
              <div className="flex items-center gap-2">
                <Briefcase className="w-4 h-4" />
                <span>Booking services</span>
              </div>
              <span className="bg-white/20 text-white text-[11px] font-bold px-2 py-0.5 rounded-full">
                {filteredBookingServices.length}
              </span>
            </div>

            {/* Filter Strip */}
            <div className="p-4 sm:p-5 border-b border-[#F1F5F9] dark:border-[#232C47] space-y-3 bg-slate-50/40 dark:bg-[#111629]/50">
              {/* Row 1: Select Dropdowns */}
              <div className="flex flex-wrap items-center gap-2.5">
                <select
                  value={bsConfirmationFilter}
                  onChange={(e) => setBsConfirmationFilter(e.target.value)}
                  className="bg-white dark:bg-[#111629] border border-[#E2E8F0] dark:border-[#26304D] rounded-xl px-3 py-1.5 text-[12.5px] text-[#0F172A] dark:text-white shadow-2xs outline-none cursor-pointer"
                >
                  <option value="All">Any confirmation</option>
                  <option value="Confirmed">Confirmed</option>
                  <option value="Pending">Pending</option>
                  <option value="Rejected">Rejected</option>
                </select>

                <select
                  value={bsTypeFilter}
                  onChange={(e) => setBsTypeFilter(e.target.value)}
                  className="bg-white dark:bg-[#111629] border border-[#E2E8F0] dark:border-[#26304D] rounded-xl px-3 py-1.5 text-[12.5px] text-[#0F172A] dark:text-white shadow-2xs outline-none cursor-pointer"
                >
                  <option value="All Services">Any service</option>
                  <option value="Hotel">Hotel</option>
                  <option value="Flight">Flight</option>
                  <option value="Transfer">Transfer</option>
                  <option value="Sightseeing">Sightseeing</option>
                  <option value="Visa">Visa</option>
                </select>
              </div>

              {/* Row 2: Date Inputs */}
              <div className="flex flex-wrap items-center gap-2.5 text-[12.5px] text-[#64748B] dark:text-[#8E98B8]">
                <span>From</span>
                <input
                  type="date"
                  value={bsFromDate}
                  onChange={(e) => setBsFromDate(e.target.value)}
                  className="bg-white dark:bg-[#111629] border border-[#E2E8F0] dark:border-[#26304D] rounded-xl px-2.5 py-1 text-[12px] text-[#0F172A] dark:text-white shadow-2xs outline-none"
                />
                <span>To</span>
                <input
                  type="date"
                  value={bsToDate}
                  onChange={(e) => setBsToDate(e.target.value)}
                  className="bg-white dark:bg-[#111629] border border-[#E2E8F0] dark:border-[#26304D] rounded-xl px-2.5 py-1 text-[12px] text-[#0F172A] dark:text-white shadow-2xs outline-none"
                />
                {(bsConfirmationFilter !== 'All' ||
                  bsTypeFilter !== 'All Services' ||
                  bsFromDate ||
                  bsToDate) && (
                  <button
                    type="button"
                    onClick={() => {
                      setBsConfirmationFilter('All');
                      setBsTypeFilter('All Services');
                      setBsFromDate('');
                      setBsToDate('');
                    }}
                    className="text-[12px] text-[#5B46F6] dark:text-[#818CF8] hover:underline cursor-pointer ml-auto"
                  >
                    Reset
                  </button>
                )}
              </div>
            </div>

            {/* Booking Services Content */}
            {filteredBookingServices.length === 0 ? (
              <div className="py-10 px-6 flex flex-col items-center justify-center text-center text-[#64748B] dark:text-[#8E98B8]">
                <Inbox className="w-7 h-7 text-[#94A3B8] dark:text-[#64748B] mb-2" />
                <p className="text-[13px]">No booking services for this vendor.</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-[12.5px]">
                  <thead>
                    <tr className="bg-slate-50/70 dark:bg-[#111629] border-b border-[#F1F5F9] dark:border-[#232C47] text-[11px] font-bold uppercase tracking-wider text-[#64748B] dark:text-[#8E98B8]">
                      <th className="px-4 py-2.5">BOOKING</th>
                      <th className="px-4 py-2.5">SERVICE</th>
                      <th className="px-4 py-2.5">TYPE</th>
                      <th className="px-4 py-2.5">DATE</th>
                      <th className="px-4 py-2.5">COST</th>
                      <th className="px-4 py-2.5">STATUS</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#F1F5F9] dark:divide-[#232C47]">
                    {filteredBookingServices.map((bs) => (
                      <tr
                        key={bs.id}
                        onClick={() => navigate(`/bookings/${bs.bookingCode || bs.bookingId}`)}
                        className="hover:bg-slate-50/70 dark:hover:bg-white/[0.02] cursor-pointer transition-colors"
                      >
                        <td className="px-4 py-3 font-bold text-[#5B46F6] dark:text-[#818CF8] hover:underline">
                          {bs.bookingCode}
                        </td>
                        <td className="px-4 py-3 font-medium text-[#0F172A] dark:text-white">
                          {bs.serviceName}
                        </td>
                        <td className="px-4 py-3">
                          <span className="bg-[#F1F5F9] dark:bg-[#1E2640] text-[#475569] dark:text-[#94A3B8] rounded-full px-2 py-0.5 text-[11px] font-medium">
                            {bs.serviceType}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-[#64748B] dark:text-[#8E98B8]">
                          {bs.date || '—'}
                        </td>
                        <td className="px-4 py-3 font-semibold text-[#0F172A] dark:text-white">
                          {formatCurrency(bs.cost)}
                        </td>
                        <td className="px-4 py-3">
                          <span
                            className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                              bs.confirmationStatus === 'Confirmed'
                                ? 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300'
                                : bs.confirmationStatus === 'Rejected'
                                ? 'bg-rose-100 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300'
                                : 'bg-amber-100 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300'
                            }`}
                          >
                            {bs.confirmationStatus}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Card 3: Payments */}
          <div className="bg-white dark:bg-[#151B2E] rounded-2xl border border-[#E2E8F0] dark:border-[#232C47] overflow-hidden shadow-2xs">
            {/* Indigo Header Banner */}
            <div className="bg-gradient-to-r from-[#5B46F6] to-[#6366F1] px-5 py-3 flex items-center justify-between text-white font-semibold text-[14px] shadow-xs">
              <div className="flex items-center gap-2">
                <CreditCard className="w-4 h-4" />
                <span>Payments</span>
              </div>
              <button
                type="button"
                onClick={() => navigate('/bookings')}
                className="bg-white text-[#1E293B] hover:bg-slate-50 rounded-xl px-3.5 py-1 text-[12px] font-semibold inline-flex items-center gap-1.5 shadow-2xs cursor-pointer transition-colors"
              >
                <FileText className="w-3.5 h-3.5 text-[#5B46F6]" />
                <span>All payments</span>
              </button>
            </div>

            {/* Filter Row */}
            <div className="p-4 sm:p-5 border-b border-[#F1F5F9] dark:border-[#232C47] flex flex-wrap items-center gap-2.5 text-[12.5px] text-[#64748B] dark:text-[#8E98B8] bg-slate-50/40 dark:bg-[#111629]/50">
              <select
                value={payStatusFilter}
                onChange={(e) => setPayStatusFilter(e.target.value)}
                className="bg-white dark:bg-[#111629] border border-[#E2E8F0] dark:border-[#26304D] rounded-xl px-3 py-1.5 text-[12.5px] text-[#0F172A] dark:text-white shadow-2xs outline-none cursor-pointer"
              >
                <option value="All">Any status</option>
                <option value="Paid">Paid</option>
                <option value="Pending">Pending</option>
                <option value="Partial">Partial</option>
              </select>

              <span>From</span>
              <input
                type="date"
                value={payFromDate}
                onChange={(e) => setPayFromDate(e.target.value)}
                className="bg-white dark:bg-[#111629] border border-[#E2E8F0] dark:border-[#26304D] rounded-xl px-2.5 py-1 text-[12px] text-[#0F172A] dark:text-white shadow-2xs outline-none"
              />
              <span>To</span>
              <input
                type="date"
                value={payToDate}
                onChange={(e) => setPayToDate(e.target.value)}
                className="bg-white dark:bg-[#111629] border border-[#E2E8F0] dark:border-[#26304D] rounded-xl px-2.5 py-1 text-[12px] text-[#0F172A] dark:text-white shadow-2xs outline-none"
              />

              {(payStatusFilter !== 'All' || payFromDate || payToDate) && (
                <button
                  type="button"
                  onClick={() => {
                    setPayStatusFilter('All');
                    setPayFromDate('');
                    setPayToDate('');
                  }}
                  className="text-[12px] text-[#5B46F6] dark:text-[#818CF8] hover:underline cursor-pointer ml-auto"
                >
                  Reset
                </button>
              )}
            </div>

            {/* Payments Content */}
            {filteredPayments.length === 0 ? (
              <div className="py-10 px-6 flex flex-col items-center justify-center text-center text-[#64748B] dark:text-[#8E98B8]">
                <Inbox className="w-7 h-7 text-[#94A3B8] dark:text-[#64748B] mb-2" />
                <p className="text-[13px]">No payments recorded for this vendor.</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-[12.5px]">
                  <thead>
                    <tr className="bg-slate-50/70 dark:bg-[#111629] border-b border-[#F1F5F9] dark:border-[#232C47] text-[11px] font-bold uppercase tracking-wider text-[#64748B] dark:text-[#8E98B8]">
                      <th className="px-4 py-2.5">PAYMENT CODE</th>
                      <th className="px-4 py-2.5">BOOKING</th>
                      <th className="px-4 py-2.5">DATE</th>
                      <th className="px-4 py-2.5">METHOD</th>
                      <th className="px-4 py-2.5">AMOUNT</th>
                      <th className="px-4 py-2.5">STATUS</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#F1F5F9] dark:divide-[#232C47]">
                    {filteredPayments.map((p) => (
                      <tr
                        key={p.id}
                        className="hover:bg-slate-50/70 dark:hover:bg-white/[0.02] transition-colors"
                      >
                        <td className="px-4 py-3 font-mono font-semibold text-[#0F172A] dark:text-white">
                          {p.paymentCode}
                        </td>
                        <td className="px-4 py-3 font-bold text-[#5B46F6] dark:text-[#818CF8]">
                          {p.bookingCode ? (
                            <button
                              type="button"
                              onClick={() => navigate(`/bookings/${p.bookingCode}`)}
                              className="hover:underline cursor-pointer"
                            >
                              {p.bookingCode}
                            </button>
                          ) : (
                            '—'
                          )}
                        </td>
                        <td className="px-4 py-3 text-[#64748B] dark:text-[#8E98B8]">
                          {p.date}
                        </td>
                        <td className="px-4 py-3 text-[#475569] dark:text-[#94A3B8]">
                          {p.method || 'Bank Transfer'}
                        </td>
                        <td className="px-4 py-3 font-semibold text-[#0F172A] dark:text-white">
                          {formatCurrency(p.amount)}
                        </td>
                        <td className="px-4 py-3">
                          <span
                            className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                              p.status === 'Paid'
                                ? 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300'
                                : p.status === 'Partial'
                                ? 'bg-amber-100 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300'
                                : 'bg-rose-100 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300'
                            }`}
                          >
                            {p.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* ========================================================= */}
      {/* 4. INTERACTIVE EDIT VENDOR MODAL                           */}
      {/* ========================================================= */}
      {isEditOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-[2px] flex items-center justify-center p-4 animate-in fade-in duration-150">
          <div
            className="bg-white dark:bg-[#151B2E] border border-[#E2E8F0] dark:border-[#232C47] rounded-2xl w-full max-w-lg shadow-2xl overflow-hidden animate-in zoom-in-95 duration-150"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="bg-gradient-to-r from-[#5B46F6] to-[#6366F1] px-6 py-4 text-white flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Pencil className="w-4 h-4" />
                <h3 className="font-bold text-[16px]">Edit Vendor Details</h3>
              </div>
              <button
                type="button"
                onClick={() => setIsEditOpen(false)}
                className="text-white/80 hover:text-white p-1 rounded-lg hover:bg-white/10 transition cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveEdit} className="p-6 space-y-4">
              <div>
                <label className="text-[12px] font-semibold text-[#0F172A] dark:text-white block mb-1">
                  Vendor Name *
                </label>
                <input
                  type="text"
                  required
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  className="w-full h-9 rounded-xl border border-[#E2E8F0] dark:border-[#26304D] bg-white dark:bg-[#111629] px-3 text-[13px] text-[#0F172A] dark:text-white outline-none focus:border-[#5B46F6]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[12px] font-semibold text-[#0F172A] dark:text-white block mb-1">
                    Category / Type
                  </label>
                  <select
                    value={editType}
                    onChange={(e) => setEditType(e.target.value)}
                    className="w-full h-9 rounded-xl border border-[#E2E8F0] dark:border-[#26304D] bg-white dark:bg-[#111629] px-3 text-[13px] text-[#0F172A] dark:text-white outline-none focus:border-[#5B46F6] cursor-pointer"
                  >
                    <option value="Hotel">Hotel</option>
                    <option value="DMC">DMC</option>
                    <option value="Airline">Airline</option>
                    <option value="Visa service">Visa service</option>
                    <option value="Transport">Transport</option>
                    <option value="Activity provider">Activity provider</option>
                  </select>
                </div>

                <div>
                  <label className="text-[12px] font-semibold text-[#0F172A] dark:text-white block mb-1">
                    Status
                  </label>
                  <select
                    value={editStatus}
                    onChange={(e) => setEditStatus(e.target.value as any)}
                    className="w-full h-9 rounded-xl border border-[#E2E8F0] dark:border-[#26304D] bg-white dark:bg-[#111629] px-3 text-[13px] text-[#0F172A] dark:text-white outline-none focus:border-[#5B46F6] cursor-pointer"
                  >
                    <option value="Active">Active</option>
                    <option value="Inactive">Inactive</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="text-[12px] font-semibold text-[#0F172A] dark:text-white block mb-1">
                  Contact Person
                </label>
                <input
                  type="text"
                  value={editPerson}
                  onChange={(e) => setEditPerson(e.target.value)}
                  placeholder="e.g. Ramesh Kumar"
                  className="w-full h-9 rounded-xl border border-[#E2E8F0] dark:border-[#26304D] bg-white dark:bg-[#111629] px-3 text-[13px] text-[#0F172A] dark:text-white outline-none focus:border-[#5B46F6]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[12px] font-semibold text-[#0F172A] dark:text-white block mb-1">
                    Phone
                  </label>
                  <input
                    type="text"
                    value={editPhone}
                    onChange={(e) => setEditPhone(e.target.value)}
                    placeholder="e.g. 98451 23456"
                    className="w-full h-9 rounded-xl border border-[#E2E8F0] dark:border-[#26304D] bg-white dark:bg-[#111629] px-3 text-[13px] text-[#0F172A] dark:text-white outline-none focus:border-[#5B46F6]"
                  />
                </div>

                <div>
                  <label className="text-[12px] font-semibold text-[#0F172A] dark:text-white block mb-1">
                    Email
                  </label>
                  <input
                    type="email"
                    value={editEmail}
                    onChange={(e) => setEditEmail(e.target.value)}
                    placeholder="e.g. support@tripjack.com"
                    className="w-full h-9 rounded-xl border border-[#E2E8F0] dark:border-[#26304D] bg-white dark:bg-[#111629] px-3 text-[13px] text-[#0F172A] dark:text-white outline-none focus:border-[#5B46F6]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[12px] font-semibold text-[#0F172A] dark:text-white block mb-1">
                    Contract Type
                  </label>
                  <input
                    type="text"
                    value={editContract}
                    onChange={(e) => setEditContract(e.target.value)}
                    placeholder="Rate contract"
                    className="w-full h-9 rounded-xl border border-[#E2E8F0] dark:border-[#26304D] bg-white dark:bg-[#111629] px-3 text-[13px] text-[#0F172A] dark:text-white outline-none focus:border-[#5B46F6]"
                  />
                </div>

                <div>
                  <label className="text-[12px] font-semibold text-[#0F172A] dark:text-white block mb-1">
                    Payment Terms
                  </label>
                  <input
                    type="text"
                    value={editTerms}
                    onChange={(e) => setEditTerms(e.target.value)}
                    placeholder="Net 30"
                    className="w-full h-9 rounded-xl border border-[#E2E8F0] dark:border-[#26304D] bg-white dark:bg-[#111629] px-3 text-[13px] text-[#0F172A] dark:text-white outline-none focus:border-[#5B46F6]"
                  />
                </div>
              </div>

              <div className="pt-2 flex items-center justify-end gap-2.5 border-t border-[#F1F5F9] dark:border-[#232C47]">
                <button
                  type="button"
                  onClick={() => setIsEditOpen(false)}
                  className="px-4 py-2 rounded-xl border border-[#E2E8F0] dark:border-[#26304D] text-[#475569] dark:text-[#CBD5E1] text-[13px] font-medium hover:bg-slate-50 dark:hover:bg-[#1E2640] transition cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-[#5B46F6] hover:bg-[#4F3DF5] text-white text-[13px] font-semibold shadow-xs transition cursor-pointer inline-flex items-center gap-1.5"
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>Save Changes</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* 5. INTERACTIVE DELETE CONFIRMATION MODAL                   */}
      {/* ========================================================= */}
      {isDeleteOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-[2px] flex items-center justify-center p-4 animate-in fade-in duration-150">
          <div
            className="bg-white dark:bg-[#151B2E] border border-[#E2E8F0] dark:border-[#232C47] rounded-2xl w-full max-w-md shadow-2xl p-6 text-center animate-in zoom-in-95 duration-150"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="w-12 h-12 rounded-full bg-rose-100 dark:bg-rose-950/60 text-rose-600 dark:text-rose-400 flex items-center justify-center mx-auto mb-3">
              <Trash2 className="w-6 h-6" />
            </div>
            <h3 className="text-[17px] font-bold text-[#0F172A] dark:text-white mb-1.5">
              Delete Vendor "{vendor.name}"?
            </h3>
            <p className="text-[13px] text-[#64748B] dark:text-[#8E98B8] leading-relaxed mb-6">
              Are you sure you want to delete this vendor record? This action cannot be undone.
            </p>
            <div className="flex items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => setIsDeleteOpen(false)}
                className="px-4 py-2 rounded-xl border border-[#E2E8F0] dark:border-[#26304D] text-[#475569] dark:text-[#CBD5E1] text-[13px] font-medium hover:bg-slate-50 dark:hover:bg-[#1E2640] transition cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleDeleteConfirm}
                className="px-5 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-[13px] font-semibold shadow-xs transition cursor-pointer inline-flex items-center gap-1.5"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Yes, Delete</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* 6. INTERACTIVE ADD SERVICE MODAL                           */}
      {/* ========================================================= */}
      {isAddServiceOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-[2px] flex items-center justify-center p-4 animate-in fade-in duration-150">
          <div
            className="bg-white dark:bg-[#151B2E] border border-[#E2E8F0] dark:border-[#232C47] rounded-2xl w-full max-w-md shadow-2xl overflow-hidden animate-in zoom-in-95 duration-150"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="bg-gradient-to-r from-[#5B46F6] to-[#6366F1] px-6 py-4 text-white flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Layers className="w-4 h-4" />
                <h3 className="font-bold text-[16px]">Add Service to Catalog</h3>
              </div>
              <button
                type="button"
                onClick={() => setIsAddServiceOpen(false)}
                className="text-white/80 hover:text-white p-1 rounded-lg hover:bg-white/10 transition cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleAddCatalogService} className="p-6 space-y-4">
              <div>
                <label className="text-[12px] font-semibold text-[#0F172A] dark:text-white block mb-1">
                  Service Name *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Deluxe Room with Breakfast"
                  value={serviceName}
                  onChange={(e) => setServiceName(e.target.value)}
                  className="w-full h-9 rounded-xl border border-[#E2E8F0] dark:border-[#26304D] bg-white dark:bg-[#111629] px-3 text-[13px] text-[#0F172A] dark:text-white outline-none focus:border-[#5B46F6]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[12px] font-semibold text-[#0F172A] dark:text-white block mb-1">
                    Category
                  </label>
                  <select
                    value={serviceCategory}
                    onChange={(e) => setServiceCategory(e.target.value)}
                    className="w-full h-9 rounded-xl border border-[#E2E8F0] dark:border-[#26304D] bg-white dark:bg-[#111629] px-3 text-[13px] text-[#0F172A] dark:text-white outline-none focus:border-[#5B46F6] cursor-pointer"
                  >
                    <option value="Hotel">Hotel</option>
                    <option value="Flight">Flight</option>
                    <option value="Transfer">Transfer</option>
                    <option value="Sightseeing">Sightseeing</option>
                    <option value="Visa">Visa</option>
                    <option value="Package">Package</option>
                  </select>
                </div>

                <div>
                  <label className="text-[12px] font-semibold text-[#0F172A] dark:text-white block mb-1">
                    Base Cost / Price (₹)
                  </label>
                  <input
                    type="number"
                    placeholder="e.g. 4500"
                    value={servicePrice}
                    onChange={(e) => setServicePrice(e.target.value)}
                    className="w-full h-9 rounded-xl border border-[#E2E8F0] dark:border-[#26304D] bg-white dark:bg-[#111629] px-3 text-[13px] text-[#0F172A] dark:text-white outline-none focus:border-[#5B46F6]"
                  />
                </div>
              </div>

              <div>
                <label className="text-[12px] font-semibold text-[#0F172A] dark:text-white block mb-1">
                  Description / Notes
                </label>
                <textarea
                  rows={2}
                  placeholder="Optional details, inclusions or conditions..."
                  value={serviceDesc}
                  onChange={(e) => setServiceDesc(e.target.value)}
                  className="w-full rounded-xl border border-[#E2E8F0] dark:border-[#26304D] bg-white dark:bg-[#111629] p-3 text-[13px] text-[#0F172A] dark:text-white outline-none focus:border-[#5B46F6] resize-none"
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-2.5 border-t border-[#F1F5F9] dark:border-[#232C47]">
                <button
                  type="button"
                  onClick={() => setIsAddServiceOpen(false)}
                  className="px-4 py-2 rounded-xl border border-[#E2E8F0] dark:border-[#26304D] text-[#475569] dark:text-[#CBD5E1] text-[13px] font-medium hover:bg-slate-50 dark:hover:bg-[#1E2640] transition cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-[#5B46F6] hover:bg-[#4F3DF5] text-white text-[13px] font-semibold shadow-xs transition cursor-pointer inline-flex items-center gap-1.5"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add to Catalog</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
