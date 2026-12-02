import React, { useState, useMemo, useRef, useEffect } from 'react';
import { useNavigate, Navigate } from 'react-router-dom';
import {
  Layers,
  Search,
  MapPin,
  MoreHorizontal,
  ChevronLeft,
  ChevronRight,
  X,
  Zap,
  CheckCircle2,
  Trash2,
  Power,
  Calendar,
  User,
  Users,
  Check,
  Edit2,
  Eye,
  EyeOff,
  Printer,
  Shuffle,
  FileText,
  FileDown,
  LayoutList,
} from 'lucide-react';
import { useQuotation } from '@/context/QuotationContext';
import { QuotationTemplate } from '@/types/quotation';
import { QuotationPdfBrochure } from '@/components/quotations/QuotationPdfBrochure';
import { BuilderChooserModal } from '@/components/quotations/BuilderChooserModal';
import { buildQuotationFromTemplate } from '@/lib/quotationTemplateMapper';
import { findMasterCoverPhotosForDestination } from '@/data/destinationHeroImages';
import { DestinationSelectCombobox } from '@/components/common/DestinationSelectCombobox';

export const QuotationTemplatesPage: React.FC = () => {
  const navigate = useNavigate();
  const {
    authUser,
    quotationTemplates,
    leads,
    addQuotation,
    updateLead,
    updateQuotationTemplate,
    toggleTemplateStatus,
    deleteQuotationTemplate,
    incrementTemplateUsage,
    masterHotels,
    masterSightseeing,
    masterDestinations,
    pdfCoverPhotos,
    guestReviews,
    companyProfile,
  } = useQuotation();

  // Role Gating: Restricted strictly to Agency Admin (Harish)
  const isAdmin = authUser?.role === 'Agency Admin' || authUser?.role === 'Company Admin' || (authUser?.role as any) === 'admin';
  if (!isAdmin) {
    return <Navigate to="/quotations/list" replace />;
  }

  // Search & Filter state
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDestination, setSelectedDestination] = useState('All Destinations');

  // Pagination state
  const [rowsPerPage, setRowsPerPage] = useState(20);
  const [currentPage, setCurrentPage] = useState(1);

  // Popover 3-dot menu state
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  // Template PDF Preview & Builder Chooser state (Phase 91)
  const [previewTemplate, setPreviewTemplate] = useState<QuotationTemplate | null>(null);
  const [previewHidePricing, setPreviewHidePricing] = useState<boolean>(false);
  const [previewCoverPhotoUrl, setPreviewCoverPhotoUrl] = useState<string | undefined>(undefined);
  const [builderChooserTemplate, setBuilderChooserTemplate] = useState<QuotationTemplate | null>(null);

  // Quick Quote Modal state
  const [quickQuoteTemplate, setQuickQuoteTemplate] = useState<QuotationTemplate | null>(null);
  const [selectedLeadId, setSelectedLeadId] = useState<string>('');
  const [clientName, setClientName] = useState<string>('');
  const [travelDate, setTravelDate] = useState<string>('');
  const [paxCount, setPaxCount] = useState<number>(2);
  const [quoteSuccessMsg, setQuoteSuccessMsg] = useState<string | null>(null);
  const [createdQuoteId, setCreatedQuoteId] = useState<string | null>(null);

  // Edit Template Modal state
  const [editingTemplate, setEditingTemplate] = useState<QuotationTemplate | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editDuration, setEditDuration] = useState('');
  const [editCountry, setEditCountry] = useState('');
  const [editCountryNights, setEditCountryNights] = useState('');
  const [editAdult, setEditAdult] = useState<number>(0);
  const [editCwb, setEditCwb] = useState<number>(0);
  const [editCwob, setEditCwob] = useState<number>(0);
  const [editInfant, setEditInfant] = useState<number>(0);
  const [editExtraBed, setEditExtraBed] = useState<number>(0);

  // Close popover when clicking outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setOpenMenuId(null);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Destination options: guaranteed list + dynamic additions
  const destinationOptions = useMemo(() => {
    const predefined = [
      'All Destinations',
      'Malaysia',
      'Vietnam',
      'Singapore',
      'Indonesia',
      'Thailand',
      'Maldives',
    ];
    const fromTemplates = quotationTemplates.map((t) => t.country);
    return Array.from(new Set([...predefined, ...fromTemplates]));
  }, [quotationTemplates]);

  // Filter templates
  const filteredTemplates = useMemo(() => {
    return quotationTemplates.filter((template) => {
      // Search matching title, country, stops, or createdBy
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        const matchesTitle = template.title.toLowerCase().includes(q);
        const matchesCountry = template.country.toLowerCase().includes(q);
        const matchesCreator = template.createdBy.toLowerCase().includes(q);
        const matchesStops = template.stops.some((s) => s.name.toLowerCase().includes(q));
        if (!matchesTitle && !matchesCountry && !matchesCreator && !matchesStops) {
          return false;
        }
      }

      // Destination filter
      if (selectedDestination !== 'All Destinations') {
        if (template.country.toLowerCase() !== selectedDestination.toLowerCase()) {
          return false;
        }
      }

      return true;
    });
  }, [quotationTemplates, searchQuery, selectedDestination]);

  // Pagination calculation
  const totalItems = filteredTemplates.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / rowsPerPage));
  const startIndex = (currentPage - 1) * rowsPerPage;
  const paginatedTemplates = filteredTemplates.slice(startIndex, startIndex + rowsPerPage);
  const currentRangeLabel =
    totalItems === 0
      ? '0 of 0'
      : `${startIndex + 1}–${Math.min(startIndex + rowsPerPage, totalItems)} of ${totalItems}`;

  // Currency helper with 2 decimal places and Indian grouping
  const formatPrice = (amount: number): string => {
    return (
      '₹' +
      amount.toLocaleString('en-IN', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      })
    );
  };

  const previewQuotation = useMemo(() => {
    if (!previewTemplate) return null;
    return buildQuotationFromTemplate(previewTemplate);
  }, [previewTemplate]);

  const previewMatchingCovers = useMemo(() => {
    if (!previewTemplate) return [];
    const cities = previewTemplate.stops.map((s) => s.name);
    return findMasterCoverPhotosForDestination(
      pdfCoverPhotos,
      previewTemplate.country,
      cities
    );
  }, [pdfCoverPhotos, previewTemplate]);

  const handleOpenTemplatePreview = (template: QuotationTemplate) => {
    setOpenMenuId(null);
    setPreviewHidePricing(false);
    setPreviewCoverPhotoUrl(undefined);
    setPreviewTemplate(template);
  };

  const handleOpenLoadInBuilder = (template: QuotationTemplate) => {
    setOpenMenuId(null);
    setBuilderChooserTemplate(template);
  };

  // Quick Quote trigger
  const handleOpenQuickQuote = (template: QuotationTemplate) => {
    incrementTemplateUsage(template.id);
    setOpenMenuId(null);
    setQuickQuoteTemplate(template);
    setQuoteSuccessMsg(null);
    setCreatedQuoteId(null);
    if (leads.length > 0) {
      setSelectedLeadId(leads[0].id);
      setClientName(leads[0].name);
      setTravelDate(leads[0].travelDate || new Date(Date.now() + 14 * 86400000).toISOString().split('T')[0]);
    } else {
      setSelectedLeadId('');
      setClientName('Mr. Guest Client');
      setTravelDate(new Date(Date.now() + 14 * 86400000).toISOString().split('T')[0]);
    }
  };

  // Execute Quick Quote
  const handleExecuteQuickQuote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickQuoteTemplate) return;

    const baseAdult = quickQuoteTemplate.pricing.adult;
    const totalAmount = baseAdult * paxCount;
    const targetLead = leads.find((l) => l.id === selectedLeadId);

    const clientData = targetLead
      ? {
          id: `cli-${targetLead.id}`,
          name: targetLead.name,
          email: targetLead.email || 'client@example.com',
          phone: targetLead.phone,
          city: targetLead.departingCity || 'Mumbai',
          country: targetLead.departingCountry || 'India',
          createdAt: new Date().toISOString(),
        }
      : {
          id: `cli-${Date.now()}`,
          name: clientName || 'Guest Client',
          email: 'client@example.com',
          phone: '+91 98200 12345',
          city: 'Mumbai',
          country: 'India',
          createdAt: new Date().toISOString(),
        };

    const generatedFromTmpl = buildQuotationFromTemplate(quickQuoteTemplate, {
      clientName: clientData.name,
      clientPhone: clientData.phone,
      clientEmail: clientData.email,
      leadId: targetLead?.id,
      travelDate: travelDate || new Date().toISOString().split('T')[0],
      adultCount: paxCount,
    });

    const newQuote = addQuotation({
      title: generatedFromTmpl.title,
      destination: generatedFromTmpl.destination,
      coverImageUrl: generatedFromTmpl.coverImageUrl,
      durationDays: generatedFromTmpl.durationDays,
      durationNights: generatedFromTmpl.durationNights,
      startDate: generatedFromTmpl.startDate,
      endDate: generatedFromTmpl.endDate,
      status: 'draft',
      client: clientData,
      agent: {
        id: 'agt-01',
        name: 'Harish',
        email: 'harish@skyraholidays.com',
        phone: '+91 98201 45892',
        role: 'Travel Specialist',
        agencyName: 'Skyra Holidays',
      },
      hotels: generatedFromTmpl.hotels,
      hotelOptions: generatedFromTmpl.hotelOptions,
      flights: generatedFromTmpl.flights,
      cruise: generatedFromTmpl.cruise,
      vehicles: generatedFromTmpl.vehicles,
      visas: generatedFromTmpl.visas,
      addons: generatedFromTmpl.addons,
      itinerary: generatedFromTmpl.itinerary,
      pricing: {
        ...generatedFromTmpl.pricing,
        adultCount: paxCount,
        totalPax: paxCount,
        baseCost: totalAmount,
        subtotal: totalAmount,
        gstAmount: totalAmount * 0.05,
        tcsAmount: totalAmount * 0.05,
        totalAmount: totalAmount * 1.1,
        perPersonCost: baseAdult,
      },
      packagePricingBreakdown: generatedFromTmpl.packagePricingBreakdown,
      inclusions: generatedFromTmpl.inclusions,
      exclusions: generatedFromTmpl.exclusions,
      paymentTerms: generatedFromTmpl.paymentTerms,
      cancellationPolicy: generatedFromTmpl.cancellationPolicy,
      notes: generatedFromTmpl.notes,
      leadId: targetLead?.id,
      leadName: targetLead?.name,
    });

    if (targetLead) {
      updateLead(targetLead.id, {
        quotationNumber: newQuote.quotationNumber,
        quotationStatus: 'pending',
        status: 'Quote Sent',
      });
    }

    setCreatedQuoteId(newQuote.id);
    setQuoteSuccessMsg(`Quotation ${newQuote.quotationNumber} successfully generated from template!`);
  };

  // Open Edit Template Modal
  const handleOpenEdit = (template: QuotationTemplate) => {
    setOpenMenuId(null);
    setEditingTemplate(template);
    setEditTitle(template.title);
    setEditDuration(template.duration);
    setEditCountry(template.country);
    setEditCountryNights(template.countryNights);
    setEditAdult(template.pricing.adult);
    setEditCwb(template.pricing.cwb);
    setEditCwob(template.pricing.cwob);
    setEditInfant(template.pricing.infant);
    setEditExtraBed(template.pricing.extraBed);
  };

  // Save Edit Template
  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingTemplate) return;

    updateQuotationTemplate(editingTemplate.id, {
      title: editTitle.trim() || editingTemplate.title,
      duration: editDuration.trim() || editingTemplate.duration,
      country: editCountry.trim() || editingTemplate.country,
      countryNights: editCountryNights.trim() || editingTemplate.countryNights,
      pricing: {
        adult: editAdult,
        cwb: editCwb,
        cwob: editCwob,
        infant: editInfant,
        extraBed: editExtraBed,
      },
    });

    setEditingTemplate(null);
  };

  return (
    <div className="bg-[#F4F6FB] dark:bg-[#0E1324] min-h-[calc(100vh-56px)] p-6 space-y-5 transition-colors">
      <div className={previewTemplate ? 'print:hidden space-y-5' : 'space-y-5'}>
      {/* ========================================================= */}
      {/* 1. TITLE & SUBTITLE                                       */}
      {/* ========================================================= */}
      <div>
        <h1 className="text-[22px] font-bold text-[#0F172A] dark:text-white tracking-tight">
          Quotation Templates
        </h1>
        <p className="text-[13px] text-[#64748B] dark:text-[#8E98B8] mt-1">
          Save any quotation as a reusable template, preview its multi-page white-label brochure, or load directly into Smart or Classic Builder.
        </p>
      </div>

      {/* Default Brochure Layout Banner */}
      <div className="rounded-2xl bg-gradient-to-r from-[#0B2545] to-[#1D63B8] text-white p-5 border border-[#1D63B8]/40 shadow-sm">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div className="space-y-1.5">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white/15 text-[#93C5FD] text-[10.5px] font-bold tracking-[0.18em] uppercase">
              <FileText className="w-3 h-3" />
              Skyra Holidays Official PDF Standard
            </span>
            <h2 className="text-[16px] font-bold text-white">
              Default Brochure Layout: Skyra Holidays Auto-Flowing Magazine Folio
            </h2>
            <p className="text-[12px] text-white/85">
              Deep Royal Navy &amp; Skyra Azure editorial design featuring hotels, day-by-day route photography, policies, and your official Skyra Holidays closing folio.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-semibold">
            {[
              '01 Cover & Pricing',
              '02 Hotels & Journey Map',
              'Day-by-Day Itinerary',
              'Inclusions & Policies',
              'Skyra Holidays Closing',
            ].map((sectionLabel) => (
              <span
                key={sectionLabel}
                className="px-2.5 py-1 rounded-lg bg-white/10 border border-white/20 text-white"
              >
                {sectionLabel}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* ========================================================= */}
      {/* 2. SEARCH, DESTINATION FILTER & COUNT ROW                 */}
      {/* ========================================================= */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        {/* Left Group */}
        <div className="flex flex-wrap items-center gap-3">
          {/* Search Input */}
          <div className="w-full sm:w-[290px] bg-white dark:bg-[#151B2E] border border-[#E2E8F0] dark:border-[#232C47] rounded-xl px-3.5 py-2.5 flex items-center gap-2 shadow-2xs focus-within:border-[#5B46F6] dark:focus-within:border-[#5B46F6] transition-colors">
            <Search className="w-4 h-4 text-[#94A3B8] shrink-0" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setCurrentPage(1);
              }}
              placeholder="Search templates..."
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

          {/* Destination Dropdown */}
          <select
            value={selectedDestination}
            onChange={(e) => {
              setSelectedDestination(e.target.value);
              setCurrentPage(1);
            }}
            className="w-full sm:w-[200px] bg-white dark:bg-[#151B2E] border border-[#E2E8F0] dark:border-[#232C47] rounded-xl px-3.5 py-2.5 text-[13px] text-[#334155] dark:text-[#CBD5E1] outline-none cursor-pointer shadow-2xs focus:border-[#5B46F6] transition-colors"
          >
            {destinationOptions.map((dest) => (
              <option key={dest} value={dest}>
                {dest}
              </option>
            ))}
          </select>
        </div>

        {/* Right Count Label */}
        <span className="text-[13px] font-medium text-[#64748B] dark:text-[#8E98B8]">
          {currentRangeLabel}
        </span>
      </div>

      {/* ========================================================= */}
      {/* 3. TEMPLATES DATA TABLE CARD                              */}
      {/* ========================================================= */}
      <div className="bg-white dark:bg-[#151B2E] rounded-2xl border border-[#E2E8F0] dark:border-[#232C47] shadow-2xs overflow-hidden">
        {/* Indigo Gradient Table Header */}
        <div className="bg-gradient-to-r from-[#5B46F6] to-[#6366F1] px-6 py-3.5 grid grid-cols-12 gap-4 text-[11px] font-bold uppercase tracking-wider text-white select-none">
          <div className="col-span-3">TEMPLATE</div>
          <div className="col-span-2">DESTINATION</div>
          <div className="col-span-3">BASE PRICES</div>
          <div className="col-span-1">USAGE</div>
          <div className="col-span-1">CREATED</div>
          <div className="col-span-2 text-right">FOLIO &amp; ACTIONS</div>
        </div>

        {/* Table Content */}
        {paginatedTemplates.length === 0 ? (
          <div className="py-20 flex flex-col items-center justify-center text-center px-4">
            <div className="w-12 h-12 rounded-2xl bg-[#EEF2FF] dark:bg-[#1E2248] text-[#5B46F6] dark:text-[#818CF8] flex items-center justify-center mb-3 shadow-2xs">
              <Layers className="w-6 h-6" />
            </div>
            <h3 className="text-[15px] font-semibold text-[#0F172A] dark:text-white">
              No quotation templates found
            </h3>
            <p className="text-xs text-[#64748B] dark:text-[#8E98B8] mt-1 max-w-sm">
              No packages match "{searchQuery || selectedDestination}". Clear filters to explore all available quotation templates.
            </p>
            {(searchQuery || selectedDestination !== 'All Destinations') && (
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setSelectedDestination('All Destinations');
                }}
                className="mt-4 bg-[#5B46F6] hover:bg-[#4F46E5] text-white rounded-full px-4 py-1.5 text-xs font-semibold transition cursor-pointer shadow-xs"
              >
                Clear Filters
              </button>
            )}
          </div>
        ) : (
          <div className="divide-y divide-[#F1F5F9] dark:divide-[#232C47]">
            {paginatedTemplates.map((template) => {
              const isActive = template.status === 'Active';
              const isMenuOpen = openMenuId === template.id;

              return (
                <div
                  key={template.id}
                  className="px-6 py-4 grid grid-cols-12 gap-4 items-center hover:bg-slate-50/70 dark:hover:bg-white/[0.02] transition-colors relative"
                >
                  {/* Column 1: TEMPLATE (col-span-3) */}
                  <div className="col-span-3 flex items-center gap-3.5 min-w-0 pr-2">
                    <div className="w-9 h-9 rounded-full bg-[#5B46F6] text-white flex items-center justify-center shrink-0 shadow-xs">
                      <Layers className="w-4 h-4 text-white" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-[13.5px] font-bold text-[#0F172A] dark:text-white leading-snug truncate">
                        {template.title}
                      </p>
                      <p className="text-[12px] text-[#64748B] dark:text-[#8E98B8] mt-0.5 truncate">
                        {template.duration}
                      </p>
                    </div>
                  </div>

                  {/* Column 2: DESTINATION (col-span-2) */}
                  <div className="col-span-2 min-w-0 pr-2">
                    <div className="flex items-center flex-wrap gap-1.5">
                      <span className="text-[13px] font-bold text-[#5B46F6] dark:text-[#818CF8] inline-flex items-center gap-1.5">
                        {template.country}
                      </span>
                      <span className="bg-[#F1F5F9] dark:bg-[#1E2640] text-[#475569] dark:text-[#94A3B8] rounded-md px-1.5 py-0.5 text-[10.5px] font-semibold">
                        {template.countryNights}
                      </span>
                    </div>

                    <div className="mt-1 space-y-0.5 text-[12px] text-[#64748B] dark:text-[#8E98B8]">
                      {template.stops.map((stop, sIdx) => (
                        <div key={sIdx} className="flex items-center gap-1 truncate">
                          <MapPin className="w-3 h-3 text-[#94A3B8] dark:text-[#64748B] shrink-0" />
                          <span className="truncate">
                            {stop.name} ({stop.nights})
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Column 3: BASE PRICES (col-span-3) */}
                  <div className="col-span-3 pr-2">
                    <div className="w-full max-w-[190px] text-[11.5px] space-y-0.5">
                      {/* Adult */}
                      <div className="flex items-center justify-between">
                        <span className="text-[#64748B] dark:text-[#8E98B8]">Adult</span>
                        <span
                          className={
                            template.pricing.adult > 0
                              ? 'font-bold text-[#059669] dark:text-[#34D399]'
                              : 'font-semibold text-[#334155] dark:text-[#CBD5E1]'
                          }
                        >
                          {formatPrice(template.pricing.adult)}
                        </span>
                      </div>

                      {/* CWB */}
                      <div className="flex items-center justify-between">
                        <span className="text-[#64748B] dark:text-[#8E98B8]">CWB</span>
                        <span
                          className={
                            template.pricing.cwb > 0
                              ? 'font-semibold text-[#0F172A] dark:text-white'
                              : 'text-[#94A3B8] dark:text-[#64748B]'
                          }
                        >
                          {formatPrice(template.pricing.cwb)}
                        </span>
                      </div>

                      {/* CWOB */}
                      <div className="flex items-center justify-between">
                        <span className="text-[#64748B] dark:text-[#8E98B8]">CWOB</span>
                        <span
                          className={
                            template.pricing.cwob > 0
                              ? 'font-semibold text-[#0F172A] dark:text-white'
                              : 'text-[#94A3B8] dark:text-[#64748B]'
                          }
                        >
                          {formatPrice(template.pricing.cwob)}
                        </span>
                      </div>

                      {/* Infant */}
                      <div className="flex items-center justify-between">
                        <span className="text-[#64748B] dark:text-[#8E98B8]">Infant</span>
                        <span
                          className={
                            template.pricing.infant > 0
                              ? 'font-semibold text-[#0F172A] dark:text-white'
                              : 'text-[#94A3B8] dark:text-[#64748B]'
                          }
                        >
                          {formatPrice(template.pricing.infant)}
                        </span>
                      </div>

                      {/* Extra Bed */}
                      <div className="flex items-center justify-between">
                        <span className="text-[#64748B] dark:text-[#8E98B8]">Extra Bed</span>
                        <span
                          className={
                            template.pricing.extraBed > 0
                              ? 'font-semibold text-[#0F172A] dark:text-white'
                              : 'text-[#94A3B8] dark:text-[#64748B]'
                          }
                        >
                          {formatPrice(template.pricing.extraBed)}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Column 4: USAGE (col-span-1) */}
                  <div className="col-span-1">
                    <span className="bg-[#E0F2FE] dark:bg-[#172554] text-[#0284C7] dark:text-[#38BDF8] rounded-full px-2.5 py-0.5 text-[11px] font-semibold inline-block select-none">
                      {template.usageCount} times
                    </span>
                  </div>

                  {/* Column 5: CREATED (col-span-1) */}
                  <div className="col-span-1">
                    <p className="text-[12.5px] font-semibold text-[#334155] dark:text-[#CBD5E1] leading-tight">
                      {template.createdBy}
                    </p>
                    <p className="text-[11px] text-[#94A3B8] mt-0.5">
                      {template.createdAt}
                    </p>
                  </div>

                  {/* Column 6: FOLIO PREVIEW, STATUS & ACTIONS (col-span-2) */}
                  <div className="col-span-2 flex items-center justify-end gap-1.5 relative flex-wrap">
                    <button
                      type="button"
                      onClick={() => handleOpenLoadInBuilder(template)}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#5B46F6] hover:bg-[#4F46E5] text-white text-[11px] font-semibold transition-colors cursor-pointer shadow-2xs"
                      title="Load this template into Smart or Classic Builder"
                    >
                      <LayoutList className="w-3 h-3" />
                      <span>Use Template</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleOpenTemplatePreview(template)}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#0B2545] hover:bg-[#1D63B8] text-white text-[11px] font-semibold transition-colors cursor-pointer shadow-2xs"
                      title="Preview Skyra Holidays PDF Brochure"
                    >
                      <Eye className="w-3 h-3" />
                      <span>Preview PDF</span>
                    </button>

                    {isActive ? (
                      <span className="bg-[#ECFDF5] dark:bg-[#064E3B]/40 text-[#059669] dark:text-[#34D399] rounded-full px-2 py-0.5 text-[10.5px] font-semibold inline-flex items-center gap-1 select-none">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#10B981]" />
                        <span>Active</span>
                      </span>
                    ) : (
                      <span className="bg-[#F1F5F9] dark:bg-[#1E2640] text-[#64748B] dark:text-[#94A3B8] rounded-full px-2 py-0.5 text-[10.5px] font-semibold inline-flex items-center gap-1 select-none">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#94A3B8]" />
                        <span>Inactive</span>
                      </span>
                    )}

                    {/* 3-dot More Actions button */}
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setOpenMenuId(isMenuOpen ? null : template.id);
                      }}
                      className="p-1.5 text-slate-400 hover:text-slate-700 dark:hover:text-white rounded-lg hover:bg-slate-100 dark:hover:bg-[#1E2640] transition cursor-pointer"
                      title="More options"
                    >
                      <MoreHorizontal className="w-4 h-4" />
                    </button>

                    {/* Popover Dropdown Menu */}
                    {isMenuOpen && (
                      <div
                        ref={menuRef}
                        className="absolute right-0 top-full mt-1.5 w-60 bg-white dark:bg-[#161C30] border border-[#E2E8F0] dark:border-[#26304D] rounded-xl shadow-[0_12px_32px_rgba(15,23,42,0.12)] dark:shadow-[0_16px_40px_rgba(0,0,0,0.5)] p-1.5 z-40 animate-in fade-in zoom-in-95 duration-100 text-left"
                      >
                        <button
                          type="button"
                          onClick={() => handleOpenTemplatePreview(template)}
                          className="w-full flex items-center gap-2.5 px-3 py-2 text-[12.5px] font-medium text-[#0B2545] dark:text-sky-300 hover:bg-sky-50 dark:hover:bg-sky-950/30 rounded-lg transition-colors cursor-pointer"
                        >
                          <Eye className="w-4 h-4 text-[#1D63B8]" />
                          <span>Preview PDF</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => handleOpenLoadInBuilder(template)}
                          className="w-full flex items-center gap-2.5 px-3 py-2 text-[12.5px] font-medium text-[#0F172A] dark:text-white hover:bg-[#EEF2FF] dark:hover:bg-[#1E2548] rounded-lg transition-colors cursor-pointer"
                        >
                          <LayoutList className="w-4 h-4 text-[#5B46F6]" />
                          <span>Use Template (Smart / Classic)</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => handleOpenQuickQuote(template)}
                          className="w-full flex items-center gap-2.5 px-3 py-2 text-[12.5px] font-medium text-[#0F172A] dark:text-white hover:bg-[#EEF2FF] dark:hover:bg-[#1E2548] rounded-lg transition-colors cursor-pointer group"
                        >
                          <Zap className="w-4 h-4 text-amber-500 group-hover:scale-110 transition-transform" />
                          <span>Use in Quick Quote</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => handleOpenEdit(template)}
                          className="w-full flex items-center gap-2.5 px-3 py-2 text-[12.5px] font-medium text-[#475569] dark:text-[#CBD5E1] hover:bg-slate-50 dark:hover:bg-[#1E2640] rounded-lg transition-colors cursor-pointer"
                        >
                          <Edit2 className="w-4 h-4 text-slate-400" />
                          <span>Edit Template</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            toggleTemplateStatus(template.id);
                            setOpenMenuId(null);
                          }}
                          className="w-full flex items-center gap-2.5 px-3 py-2 text-[12.5px] font-medium text-[#475569] dark:text-[#CBD5E1] hover:bg-slate-50 dark:hover:bg-[#1E2640] rounded-lg transition-colors cursor-pointer"
                        >
                          <Power className="w-4 h-4 text-slate-400" />
                          <span>{isActive ? 'Mark as Inactive' : 'Mark as Active'}</span>
                        </button>

                        <div className="h-px bg-slate-100 dark:bg-[#232C47] my-1" />

                        <button
                          type="button"
                          onClick={() => {
                            if (confirm(`Delete template "${template.title}"?`)) {
                              deleteQuotationTemplate(template.id);
                              setOpenMenuId(null);
                            }
                          }}
                          className="w-full flex items-center gap-2.5 px-3 py-2 text-[12.5px] font-medium text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30 rounded-lg transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4 text-rose-500" />
                          <span>Delete Template</span>
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Table Footer / Pagination */}
        <div className="px-6 py-3.5 border-t border-[#E2E8F0] dark:border-[#232C47] flex items-center justify-between text-[12.5px] text-[#64748B] dark:text-[#8E98B8] bg-white dark:bg-[#151B2E]">
          {/* Rows per page selector */}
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
              <option value="20">20</option>
              <option value="50">50</option>
            </select>
          </div>

          {/* Page index & buttons */}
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
      {/* 4. QUICK QUOTE MODAL                                      */}
      {/* ========================================================= */}
      {quickQuoteTemplate && (
        <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-[#161C30] rounded-2xl max-w-lg w-full overflow-hidden shadow-2xl animate-in fade-in zoom-in-95 duration-150 border border-slate-100 dark:border-[#26304D]">
            {/* Modal Header */}
            <div className="bg-gradient-to-r from-[#5B46F6] to-[#4361EE] px-6 py-4 text-white flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-white/20 flex items-center justify-center shrink-0">
                  <Zap className="w-4 h-4 text-amber-300" />
                </div>
                <div>
                  <h3 className="text-[15px] font-bold leading-tight">
                    Quick Quote with Template
                  </h3>
                  <p className="text-[12px] text-white/80 mt-0.5">
                    {quickQuoteTemplate.title} ({quickQuoteTemplate.country})
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setQuickQuoteTemplate(null)}
                className="text-white/70 hover:text-white p-1 rounded-lg hover:bg-white/10 transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body */}
            <form onSubmit={handleExecuteQuickQuote} className="p-6 space-y-4">
              {/* Template Price & Inclusions Info */}
              <div className="bg-[#F8FAFC] dark:bg-[#111629] border border-[#E2E8F0] dark:border-[#232C47] rounded-xl p-3.5 flex items-center justify-between">
                <div>
                  <span className="text-[11px] text-[#64748B] dark:text-[#8E98B8] font-medium uppercase tracking-wider block">
                    Base Adult Rate
                  </span>
                  <span className="text-[18px] font-bold text-[#059669] dark:text-[#34D399]">
                    {formatPrice(quickQuoteTemplate.pricing.adult)}
                  </span>
                </div>
                <div className="text-right">
                  <span className="text-[11px] text-[#64748B] dark:text-[#8E98B8] font-medium uppercase tracking-wider block">
                    Duration & Stops
                  </span>
                  <span className="text-[12.5px] font-semibold text-[#0F172A] dark:text-white">
                    {quickQuoteTemplate.duration}
                  </span>
                </div>
              </div>

              {quoteSuccessMsg ? (
                <div className="py-6 text-center space-y-3">
                  <div className="w-12 h-12 rounded-full bg-emerald-100 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 mx-auto flex items-center justify-center">
                    <CheckCircle2 className="w-6 h-6" />
                  </div>
                  <h4 className="text-base font-bold text-[#0F172A] dark:text-white">
                    Quotation Created!
                  </h4>
                  <p className="text-xs text-[#64748B] dark:text-[#8E98B8] max-w-sm mx-auto">
                    {quoteSuccessMsg}
                  </p>
                  <div className="flex items-center justify-center gap-3 pt-2">
                    <button
                      type="button"
                      onClick={() => setQuickQuoteTemplate(null)}
                      className="px-4 py-2 rounded-xl border border-[#E2E8F0] dark:border-[#26304D] text-xs font-medium text-[#475569] dark:text-[#CBD5E1] hover:bg-slate-50 dark:hover:bg-[#1E2640] transition cursor-pointer"
                    >
                      Close
                    </button>
                    {createdQuoteId && (
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => navigate(`/quotations/${createdQuoteId}`)}
                          className="px-4 py-2 rounded-xl border border-[#E2E8F0] dark:border-[#26304D] text-xs font-semibold text-[#0F172A] dark:text-white hover:bg-slate-50 dark:hover:bg-[#1E2640] transition cursor-pointer"
                        >
                          View Preview
                        </button>
                        <button
                          type="button"
                          onClick={() => navigate(`/quotations/${createdQuoteId}?mode=pdf`)}
                          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#143D2E] hover:bg-[#0F2F23] text-white text-xs font-semibold shadow-xs transition cursor-pointer"
                        >
                          <FileDown className="w-3.5 h-3.5" />
                          <span>Download PDF</span>
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              ) : (
                <>
                  {/* Select Target Lead */}
                  {leads.length > 0 && (
                    <div>
                      <label className="text-[12.5px] font-semibold text-[#334155] dark:text-[#CBD5E1] block mb-1.5 flex items-center gap-1.5">
                        <Users className="w-3.5 h-3.5 text-[#5B46F6]" />
                        <span>Select Existing Lead</span>
                      </label>
                      <select
                        value={selectedLeadId}
                        onChange={(e) => {
                          setSelectedLeadId(e.target.value);
                          const ld = leads.find((l) => l.id === e.target.value);
                          if (ld) {
                            setClientName(ld.name);
                            if (ld.travelDate) setTravelDate(ld.travelDate);
                          }
                        }}
                        className="w-full h-10 rounded-xl border border-[#E2E8F0] dark:border-[#26304D] bg-white dark:bg-[#111629] px-3 text-[13px] text-[#0F172A] dark:text-white outline-none focus:border-[#5B46F6] cursor-pointer"
                      >
                        {leads.map((ld) => (
                          <option key={ld.id} value={ld.id}>
                            {ld.name} ({ld.phone}) — {ld.destination}
                          </option>
                        ))}
                      </select>
                    </div>
                  )}

                  {/* Or Custom Client Name */}
                  <div>
                    <label className="text-[12.5px] font-semibold text-[#334155] dark:text-[#CBD5E1] block mb-1.5 flex items-center gap-1.5">
                      <User className="w-3.5 h-3.5 text-[#5B46F6]" />
                      <span>Traveller / Client Name</span>
                    </label>
                    <input
                      type="text"
                      required
                      value={clientName}
                      onChange={(e) => setClientName(e.target.value)}
                      placeholder="e.g. Mr. Rajesh Sharma"
                      className="w-full h-10 rounded-xl border border-[#E2E8F0] dark:border-[#26304D] bg-white dark:bg-[#111629] px-3.5 text-[13px] text-[#0F172A] dark:text-white placeholder:text-[#94A3B8] dark:placeholder:text-[#64748B] outline-none focus:border-[#5B46F6]"
                    />
                  </div>

                  {/* Travel Date & Pax Count Grid */}
                  <div className="grid grid-cols-2 gap-3.5">
                    <div>
                      <label className="text-[12.5px] font-semibold text-[#334155] dark:text-[#CBD5E1] block mb-1.5 flex items-center gap-1.5">
                        <Calendar className="w-3.5 h-3.5 text-[#5B46F6]" />
                        <span>Travel Date</span>
                      </label>
                      <input
                        type="date"
                        required
                        value={travelDate}
                        onChange={(e) => setTravelDate(e.target.value)}
                        className="w-full h-10 rounded-xl border border-[#E2E8F0] dark:border-[#26304D] bg-white dark:bg-[#111629] px-3 text-[13px] text-[#0F172A] dark:text-white outline-none focus:border-[#5B46F6]"
                      />
                    </div>

                    <div>
                      <label className="text-[12.5px] font-semibold text-[#334155] dark:text-[#CBD5E1] block mb-1.5">
                        Number of Adults
                      </label>
                      <input
                        type="number"
                        min="1"
                        max="20"
                        value={paxCount}
                        onChange={(e) => setPaxCount(Math.max(1, parseInt(e.target.value) || 1))}
                        className="w-full h-10 rounded-xl border border-[#E2E8F0] dark:border-[#26304D] bg-white dark:bg-[#111629] px-3 text-[13px] text-[#0F172A] dark:text-white outline-none focus:border-[#5B46F6]"
                      />
                    </div>
                  </div>

                  {/* Modal Footer Controls */}
                  <div className="pt-3 border-t border-[#E2E8F0] dark:border-[#232C47] flex items-center justify-end gap-2.5">
                    <button
                      type="button"
                      onClick={() => setQuickQuoteTemplate(null)}
                      className="px-4 py-2 rounded-xl border border-[#E2E8F0] dark:border-[#26304D] text-xs font-medium text-[#475569] dark:text-[#CBD5E1] hover:bg-slate-50 dark:hover:bg-[#1E2640] transition cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="px-5 py-2 rounded-xl bg-gradient-to-r from-[#5B46F6] to-[#4F6EF7] text-white text-xs font-semibold shadow-md shadow-indigo-500/20 hover:opacity-95 transition cursor-pointer flex items-center gap-1.5 active:scale-[0.99]"
                    >
                      <Check className="w-3.5 h-3.5" />
                      <span>Attach Template & Create Quote</span>
                    </button>
                  </div>
                </>
              )}
            </form>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* 5. EDIT TEMPLATE MODAL                                    */}
      {/* ========================================================= */}
      {editingTemplate && (
        <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-[#161C30] rounded-2xl max-w-lg w-full overflow-hidden shadow-2xl animate-in fade-in zoom-in-95 duration-150 border border-slate-100 dark:border-[#26304D]">
            {/* Header */}
            <div className="bg-gradient-to-r from-[#5B46F6] to-[#6366F1] px-6 py-4 text-white flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-white/20 flex items-center justify-center shrink-0">
                  <Edit2 className="w-4 h-4 text-white" />
                </div>
                <div>
                  <h3 className="text-[15px] font-bold leading-tight">
                    Edit Quotation Template
                  </h3>
                  <p className="text-[12px] text-white/80 mt-0.5">
                    Update package details & base rates
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setEditingTemplate(null)}
                className="text-white/70 hover:text-white p-1 rounded-lg hover:bg-white/10 transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Form */}
            <form onSubmit={handleSaveEdit} className="p-6 space-y-4">
              <div>
                <label className="text-[12px] font-semibold text-[#334155] dark:text-[#CBD5E1] block mb-1">
                  Template Title
                </label>
                <input
                  type="text"
                  required
                  value={editTitle}
                  onChange={(e) => setEditTitle(e.target.value)}
                  className="w-full h-10 rounded-xl border border-[#E2E8F0] dark:border-[#26304D] bg-white dark:bg-[#111629] px-3.5 text-[13px] text-[#0F172A] dark:text-white outline-none focus:border-[#5B46F6]"
                />
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="text-[12px] font-semibold text-[#334155] dark:text-[#CBD5E1] block mb-1">
                    Duration
                  </label>
                  <input
                    type="text"
                    required
                    value={editDuration}
                    onChange={(e) => setEditDuration(e.target.value)}
                    placeholder="e.g. 4 Nights / 5 Days"
                    className="w-full h-10 rounded-xl border border-[#E2E8F0] dark:border-[#26304D] bg-white dark:bg-[#111629] px-3 text-[13px] text-[#0F172A] dark:text-white outline-none focus:border-[#5B46F6]"
                  />
                </div>
                <div>
                  <label className="text-[12px] font-semibold text-[#334155] dark:text-[#CBD5E1] block mb-1">
                    Country / Destination
                  </label>
                  <DestinationSelectCombobox
                    value={editCountry}
                    onChange={setEditCountry}
                    placeholder="Select destination or country..."
                    disableQuickAdd
                    inputClassName="h-10 rounded-xl text-[13px]"
                  />
                </div>
                <div>
                  <label className="text-[12px] font-semibold text-[#334155] dark:text-[#CBD5E1] block mb-1">
                    Nights Pill
                  </label>
                  <input
                    type="text"
                    required
                    value={editCountryNights}
                    onChange={(e) => setEditCountryNights(e.target.value)}
                    placeholder="e.g. 4N"
                    className="w-full h-10 rounded-xl border border-[#E2E8F0] dark:border-[#26304D] bg-white dark:bg-[#111629] px-3 text-[13px] text-[#0F172A] dark:text-white outline-none focus:border-[#5B46F6]"
                  />
                </div>
              </div>

              {/* Base Prices Grid */}
              <div className="pt-2 border-t border-[#E2E8F0] dark:border-[#232C47]">
                <span className="text-[12px] font-semibold text-[#334155] dark:text-[#CBD5E1] block mb-2">
                  Base Rates (₹ INR)
                </span>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                  <div>
                    <label className="text-[11px] text-[#64748B] dark:text-[#8E98B8] block mb-1">
                      Adult Rate
                    </label>
                    <input
                      type="number"
                      min="0"
                      step="1"
                      value={editAdult}
                      onChange={(e) => setEditAdult(parseFloat(e.target.value) || 0)}
                      className="w-full h-9 rounded-lg border border-[#E2E8F0] dark:border-[#26304D] bg-white dark:bg-[#111629] px-2.5 text-[12.5px] font-semibold text-[#059669] dark:text-[#34D399] outline-none focus:border-[#5B46F6]"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] text-[#64748B] dark:text-[#8E98B8] block mb-1">
                      CWB
                    </label>
                    <input
                      type="number"
                      min="0"
                      step="1"
                      value={editCwb}
                      onChange={(e) => setEditCwb(parseFloat(e.target.value) || 0)}
                      className="w-full h-9 rounded-lg border border-[#E2E8F0] dark:border-[#26304D] bg-white dark:bg-[#111629] px-2.5 text-[12.5px] text-[#0F172A] dark:text-white outline-none focus:border-[#5B46F6]"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] text-[#64748B] dark:text-[#8E98B8] block mb-1">
                      CWOB
                    </label>
                    <input
                      type="number"
                      min="0"
                      step="1"
                      value={editCwob}
                      onChange={(e) => setEditCwob(parseFloat(e.target.value) || 0)}
                      className="w-full h-9 rounded-lg border border-[#E2E8F0] dark:border-[#26304D] bg-white dark:bg-[#111629] px-2.5 text-[12.5px] text-[#0F172A] dark:text-white outline-none focus:border-[#5B46F6]"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] text-[#64748B] dark:text-[#8E98B8] block mb-1">
                      Infant
                    </label>
                    <input
                      type="number"
                      min="0"
                      step="1"
                      value={editInfant}
                      onChange={(e) => setEditInfant(parseFloat(e.target.value) || 0)}
                      className="w-full h-9 rounded-lg border border-[#E2E8F0] dark:border-[#26304D] bg-white dark:bg-[#111629] px-2.5 text-[12.5px] text-[#0F172A] dark:text-white outline-none focus:border-[#5B46F6]"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] text-[#64748B] dark:text-[#8E98B8] block mb-1">
                      Extra Bed
                    </label>
                    <input
                      type="number"
                      min="0"
                      step="1"
                      value={editExtraBed}
                      onChange={(e) => setEditExtraBed(parseFloat(e.target.value) || 0)}
                      className="w-full h-9 rounded-lg border border-[#E2E8F0] dark:border-[#26304D] bg-white dark:bg-[#111629] px-2.5 text-[12.5px] text-[#0F172A] dark:text-white outline-none focus:border-[#5B46F6]"
                    />
                  </div>
                </div>
              </div>

              {/* Actions */}
              <div className="pt-3 border-t border-[#E2E8F0] dark:border-[#232C47] flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setEditingTemplate(null)}
                  className="px-4 py-2 rounded-xl border border-[#E2E8F0] dark:border-[#26304D] text-xs font-medium text-[#475569] dark:text-[#CBD5E1] hover:bg-slate-50 dark:hover:bg-[#1E2640] transition cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-[#5B46F6] hover:bg-[#4F46E5] text-white text-xs font-semibold shadow-xs transition cursor-pointer"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      </div>

      {/* ========================================================= */}
      {/* 6. LIVE WHITE-LABEL FOLIO TEMPLATE PREVIEW MODAL          */}
      {/* ========================================================= */}
      {previewTemplate && previewQuotation && (
        <div className="fixed inset-0 z-50 bg-slate-950/75 overflow-y-auto print:static print:inset-auto print:bg-white print:overflow-visible">
          <div className="sticky top-0 z-20 bg-white/95 dark:bg-[#151B2E]/95 backdrop-blur border-b border-[#E2E8F0] dark:border-[#232C47] px-4 sm:px-6 py-3 print:hidden">
            <div className="max-w-[1160px] mx-auto flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <span className="px-2.5 py-1 rounded-lg bg-[#0B2545] text-[#93C5FD] text-[11px] font-bold uppercase tracking-wider">
                  Skyra PDF Preview
                </span>
                <span className="text-sm font-bold text-[#0F172A] dark:text-white truncate">
                  {previewTemplate.title}
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {previewMatchingCovers.length > 1 && (
                  <button
                    type="button"
                    onClick={() => {
                      const currentIdx = previewCoverPhotoUrl
                        ? previewMatchingCovers.findIndex(
                            (p) => p.imageDataUrl === previewCoverPhotoUrl
                          )
                        : 0;
                      const nextIdx =
                        (Math.max(0, currentIdx) + 1) %
                        previewMatchingCovers.length;
                      setPreviewCoverPhotoUrl(
                        previewMatchingCovers[nextIdx].imageDataUrl
                      );
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-indigo-200 dark:border-indigo-900 bg-indigo-50/70 dark:bg-indigo-950/30 text-indigo-700 dark:text-indigo-300 text-xs font-semibold cursor-pointer"
                  >
                    <Shuffle className="w-3.5 h-3.5" />
                    <span>Switch Cover Photo</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => setPreviewHidePricing((prev) => !prev)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-semibold cursor-pointer ${
                    previewHidePricing
                      ? 'border-amber-300 bg-amber-50 text-amber-800 dark:border-amber-700 dark:bg-amber-950/40 dark:text-amber-200'
                      : 'border-[#E2E8F0] dark:border-[#232C47] bg-white dark:bg-[#1C233B] text-[#334155] dark:text-slate-200'
                  }`}
                >
                  {previewHidePricing ? (
                    <>
                      <EyeOff className="w-3.5 h-3.5" />
                      <span>Pricing Hidden</span>
                    </>
                  ) : (
                    <>
                      <Eye className="w-3.5 h-3.5" />
                      <span>Hide Pricing</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    const target = previewTemplate;
                    setPreviewTemplate(null);
                    handleOpenLoadInBuilder(target);
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-[#E2E8F0] dark:border-[#232C47] bg-white dark:bg-[#1C233B] hover:bg-slate-50 text-[#334155] dark:text-slate-200 text-xs font-semibold cursor-pointer"
                >
                  <LayoutList className="w-3.5 h-3.5 text-[#5B46F6]" />
                  <span>Use Template</span>
                </button>

                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-xl bg-[#0B2545] hover:bg-[#1D63B8] text-white text-xs font-semibold cursor-pointer shadow-xs"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span>Print / Save PDF</span>
                </button>

                <button
                  type="button"
                  onClick={() => setPreviewTemplate(null)}
                  className="p-2 rounded-xl border border-[#E2E8F0] dark:border-[#232C47] bg-white dark:bg-[#1C233B] text-[#64748B] hover:text-[#0F172A] dark:hover:text-white cursor-pointer"
                  aria-label="Close template preview"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

          <div className="py-8 px-4 print:p-0">
            <QuotationPdfBrochure
              quotation={previewQuotation}
              hidePricing={previewHidePricing}
              masterHotels={masterHotels}
              masterSightseeing={masterSightseeing}
              masterDestinations={masterDestinations}
              pdfCoverPhotos={pdfCoverPhotos}
              guestReviews={guestReviews}
              selectedCoverPhotoUrl={previewCoverPhotoUrl}
              companyProfile={companyProfile}
            />
          </div>
        </div>
      )}

      {/* 7. Strictly 2-Option Builder Chooser (Smart builder / Classic builder ONLY) */}
      <BuilderChooserModal
        isOpen={Boolean(builderChooserTemplate)}
        onClose={() => setBuilderChooserTemplate(null)}
        onConfirm={(mode) => {
          if (!builderChooserTemplate) return;
          incrementTemplateUsage(builderChooserTemplate.id);
          const tid = builderChooserTemplate.id;
          setBuilderChooserTemplate(null);
          navigate(`/quotations/new?templateId=${tid}&builder=${mode}`);
        }}
        initialMode="smart"
      />
    </div>
  );
};

export default QuotationTemplatesPage;
