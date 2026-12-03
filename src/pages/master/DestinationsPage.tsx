import React, { useState, useMemo, useRef } from 'react';
import { Navigate } from 'react-router-dom';
import {
  Plus,
  Search,
  MapPin,
  Home,
  Globe,
  X,
  ChevronLeft,
  ChevronRight,
  Pencil,
  Trash2,
  CheckCircle2,
  Image as ImageIcon,
  RotateCw,
  Bold,
  Italic,
  Underline,
  Strikethrough,
  Highlighter,
  Heading2,
  Heading3,
  List,
  ListOrdered,
  Quote,
  AlignLeft,
  AlignCenter,
  AlignRight,
  AlignJustify,
  Link as LinkIcon,
  Eraser,
} from 'lucide-react';
import { useQuotation } from '@/context/QuotationContext';
import { MasterDestination, DestinationType, DestinationPolicies } from '@/types/quotation';
import { MasterEditDrawer } from '@/components/masters/MasterEditDrawer';
import { prepareUltraHdImageDataUrl } from '@/lib/imageUploadHd';
import { INITIAL_MASTER_COUNTRIES } from '@/data/masterCities';
import {
  DESTINATION_COVER_IMAGES,
  cleanDestinationName,
  findDuplicateMasterDestination,
  normalizeDestinationKey,
  resolveDestinationLinkedCities,
} from '@/data/masterDestinations';
import { handleImageFallbackError, resolveCrmImageUrl } from '@/utils/crmImageRegistry';

type PolicyTabKey = 'inclusions' | 'exclusions' | 'paymentPolicy' | 'cancellationPolicy' | 'bookingTerms';

export const DestinationsPage: React.FC = () => {
  const { authUser, masterDestinations, masterCities, addDestination, updateDestination, deleteDestination } = useQuotation();

  // Role Gate: Agency Admin Only -> redirect to /dashboard
  const isAdmin = authUser?.role === 'Agency Admin' || authUser?.role === 'Company Admin' || (authUser?.role as any) === 'admin';
  if (!isAdmin) {
    return <Navigate to="/dashboard" replace state={{ accessDenied: true }} />;
  }

  // Filters & Pagination
  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState<'All' | 'Domestic' | 'International'>('All');
  const [countryFilter, setCountryFilter] = useState('All countries');
  const [currentPage, setCurrentPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(50);

  // Drawer State
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [drawerMode, setDrawerMode] = useState<'add' | 'edit'>('add');
  const [editingDest, setEditingDest] = useState<MasterDestination | null>(null);

  // Drawer Form fields
  const [formName, setFormName] = useState('');
  const [formCountry, setFormCountry] = useState('India');
  const [formType, setFormType] = useState<DestinationType>('International');
  const [formCities, setFormCities] = useState<string[]>([]);
  const [cityInput, setCityInput] = useState('');
  const [formImageUrl, setFormImageUrl] = useState<string>('');
  const [activePolicyTab, setActivePolicyTab] = useState<PolicyTabKey>('inclusions');
  const [formPolicies, setFormPolicies] = useState<DestinationPolicies>({
    inclusions: '',
    exclusions: '',
    paymentPolicy: '',
    cancellationPolicy: '',
    bookingTerms: '',
  });

  const fileInputRef = useRef<HTMLInputElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Delete State
  const [deleteTarget, setDeleteTarget] = useState<MasterDestination | null>(null);

  // Toast
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const countries = useMemo(() => {
    const list = Array.from(new Set(masterDestinations.map((d) => d.country))).sort();
    return ['All countries', ...list];
  }, [masterDestinations]);

  const filteredDestinations = useMemo(() => {
    return masterDestinations.filter((d) => {
      if (typeFilter !== 'All' && d.type !== typeFilter) return false;
      if (countryFilter !== 'All countries' && d.country !== countryFilter) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchesName = d.name.toLowerCase().includes(q);
        const matchesCountry = d.country.toLowerCase().includes(q);
        if (!matchesName && !matchesCountry) return false;
      }
      return true;
    });
  }, [masterDestinations, typeFilter, countryFilter, searchQuery]);

  const domesticCount = useMemo(
    () => masterDestinations.filter((d) => d.type === 'Domestic').length,
    [masterDestinations]
  );
  const internationalCount = useMemo(
    () => masterDestinations.filter((d) => d.type === 'International').length,
    [masterDestinations]
  );

  const totalPages = Math.ceil(filteredDestinations.length / rowsPerPage) || 1;
  const validPage = Math.min(currentPage, totalPages);
  const paginatedDestinations = useMemo(() => {
    const start = (validPage - 1) * rowsPerPage;
    return filteredDestinations.slice(start, start + rowsPerPage);
  }, [filteredDestinations, validPage, rowsPerPage]);

  const rangeStart = filteredDestinations.length === 0 ? 0 : (validPage - 1) * rowsPerPage + 1;
  const rangeEnd = Math.min(validPage * rowsPerPage, filteredDestinations.length);

  // Filtered city suggestions for the multi-city picker
  const citySuggestions = useMemo(() => {
    if (!cityInput.trim()) return [];
    const query = cityInput.toLowerCase();
    return masterCities
      .filter((c) => {
        const fullName = `${c.name} ${c.airportCode ? `✈ ${c.airportCode}` : ''}`;
        return (
          (c.name.toLowerCase().includes(query) || (c.airportCode && c.airportCode.toLowerCase().includes(query))) &&
          !formCities.includes(fullName) &&
          !formCities.includes(c.name)
        );
      })
      .slice(0, 6);
  }, [cityInput, masterCities, formCities]);

  const handleOpenAdd = () => {
    setDrawerMode('add');
    setEditingDest(null);
    setFormName('');
    setFormCountry('India');
    setFormType('Domestic');
    setFormCities([]);
    setCityInput('');
    setFormImageUrl('');
    setActivePolicyTab('inclusions');
    setFormPolicies({
      inclusions: '1. AC private vehicle for transfers\n2. Accommodation in handpicked properties\n3. Daily Breakfast & Dinner\n4. Sightseeing tours as per itinerary\n5. Assistance at all arrival points',
      exclusions: '1. Flight / train tickets\n2. Personal expenses, tips, telephone bills\n3. Optional adventure activities\n4. Travel insurance',
      paymentPolicy: '• 30% advance on confirmation\n• 50% payment 21 days before arrival\n• 20% final balance 7 days before departure',
      cancellationPolicy: '• Cancellation 30+ days: 15% cancellation fee\n• Cancellation 15-29 days: 50% refund\n• Cancellation within 14 days: 100% non-refundable',
      bookingTerms: '• Check-in time: 14:00 hrs & check-out time: 11:00 hrs\n• Valid government photo ID mandatory for all travelers',
    });
    setIsDrawerOpen(true);
  };

  const handleOpenEdit = (dest: MasterDestination) => {
    setDrawerMode('edit');
    setEditingDest(dest);
    setFormName(dest.name);
    setFormCountry(dest.country);
    setFormType(dest.type);
    setFormCities(dest.cities && dest.cities.length > 0 ? [...dest.cities] : [dest.name]);
    setCityInput('');
    setFormImageUrl(
      dest.coverImageUrl ||
        dest.imageUrl ||
        DESTINATION_COVER_IMAGES[normalizeDestinationKey(dest.name)] ||
        ''
    );
    setActivePolicyTab('inclusions');
    setFormPolicies(
      dest.policies || {
        inclusions:
          dest.name === 'Andaman Island'
            ? '1. AC private vehicle for pickup & drop\n2. Hotel stay as per chosen category\n3. Daily Breakfast & Dinner (as per meal plan)\n4. Sightseeing/Tours as per itinerary (not at disposal)\n5. Entry permits, tickets, parking, ferry/boat charges wherever required\n6. Private ship transfers\n7. Assistance at all arrival & departure points\n8. Applicable GST'
            : '1. AC private vehicle for transfers\n2. Accommodation in handpicked properties\n3. Daily Breakfast & Dinner\n4. Sightseeing tours as per itinerary',
        exclusions: '1. Airfare / Train fare\n2. Personal expenses like laundry, telephone calls, tips\n3. Water sports & optional tour charges\n4. Travel Insurance',
        paymentPolicy: '• 25% advance token at the time of quotation confirmation\n• 50% payment 21 days before travel date\n• 25% final balance payment 7 days before departure',
        cancellationPolicy: '• Cancellation 30+ days before travel: 10% administrative fee\n• Cancellation 15-29 days before travel: 50% refund\n• Cancellation within 14 days: Non-refundable',
        bookingTerms: '• Standard hotel check-in time is 14:00 hrs & check-out is 10:00 hrs\n• Valid government photo ID card required during check-in',
      }
    );
    setIsDrawerOpen(true);
  };

  const handleAddCity = (cityName: string) => {
    const trimmed = cityName.trim();
    if (!trimmed) return;
    if (!formCities.includes(trimmed)) {
      setFormCities([...formCities, trimmed]);
    }
    setCityInput('');
  };

  const handleRemoveCity = (cityName: string) => {
    setFormCities(formCities.filter((c) => c !== cityName));
  };

  const handleClearCities = () => {
    setFormCities([]);
  };

  const handleImageFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 10 * 1024 * 1024) {
        alert('File size exceeds 10 MB. Please upload a smaller image.');
        return;
      }
      void prepareUltraHdImageDataUrl(file).then((dataUrl) => {
        setFormImageUrl(dataUrl);
      });
    }
  };

  // Textarea formatting helper
  const applyFormatting = (prefix: string, suffix: string = '') => {
    const textarea = textareaRef.current;
    if (!textarea) return;

    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const currentVal = formPolicies[activePolicyTab] || '';
    const selectedText = currentVal.substring(start, end);

    let replacement = '';
    if (selectedText) {
      replacement = `${prefix}${selectedText}${suffix}`;
    } else {
      replacement = `${prefix}${suffix}`;
    }

    const newVal = currentVal.substring(0, start) + replacement + currentVal.substring(end);
    setFormPolicies((prev) => ({
      ...prev,
      [activePolicyTab]: newVal,
    }));

    setTimeout(() => {
      textarea.focus();
      textarea.setSelectionRange(start + prefix.length, start + replacement.length - suffix.length);
    }, 0);
  };

  const handleSaveDestination = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formName.trim() || !formCountry.trim()) return;

    const cleanName = cleanDestinationName(formName);
    const resolvedImage =
      formImageUrl ||
      DESTINATION_COVER_IMAGES[normalizeDestinationKey(cleanName)] ||
      undefined;
    const payload = {
      name: cleanName,
      country: cleanDestinationName(formCountry),
      type: formType,
      citiesCount: formCities.length > 0 ? formCities.length : 1,
      cities: formCities,
      imageUrl: resolvedImage,
      coverImageUrl: resolvedImage,
      policies: formPolicies,
    };

    if (drawerMode === 'add') {
      const existingDup = findDuplicateMasterDestination(
        { name: cleanName },
        masterDestinations
      );
      const saved = addDestination(payload);
      showToast(
        existingDup
          ? `Merged with existing destination "${saved.name}"`
          : `Destination "${saved.name}" added successfully`
      );
    } else if (editingDest) {
      updateDestination(editingDest.id, payload);
      showToast(`Destination "${cleanName}" updated successfully`);
    }

    setIsDrawerOpen(false);
  };

  const handleDeleteConfirm = () => {
    if (!deleteTarget) return;
    deleteDestination(deleteTarget.id);
    showToast(`Destination "${deleteTarget.name}" deleted`);
    setDeleteTarget(null);
  };

  return (
    <div className="bg-[#F4F6FB] dark:bg-[#0E1324] min-h-[calc(100vh-56px)] p-6 space-y-5">
      {/* Toast */}
      {toastMessage && (
        <div className="fixed top-5 right-5 z-50 bg-[#0F172A] text-white px-4 py-2.5 rounded-xl shadow-lg text-[13px] font-medium flex items-center gap-2 animate-in slide-in-from-top-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Header Row */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="text-left">
          <h1 className="text-[22px] font-bold text-[#0F172A] dark:text-white">
            Destinations
          </h1>
          <p className="text-[13px] text-[#64748B] dark:text-[#8E98B8] mt-0.5">
            Places you sell, with their cities and default policies.
          </p>
        </div>

        <button
          type="button"
          onClick={handleOpenAdd}
          className="bg-gradient-to-r from-[#5B46F6] to-[#4F6EF7] hover:opacity-95 text-white rounded-full px-4 py-2 text-[13px] font-semibold flex items-center gap-1.5 shadow-sm cursor-pointer transition"
        >
          <Plus className="w-4 h-4" />
          <span>Add Destination</span>
        </button>
      </div>

      {/* Filter Row */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5">
          {/* Search Input */}
          <div className="w-full sm:w-[270px] bg-white dark:bg-[#151B2E] border border-[#E2E8F0] dark:border-[#232C47] rounded-xl px-3.5 py-2 flex items-center gap-2 shadow-xs">
            <Search className="w-4 h-4 text-[#94A3B8] shrink-0" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setCurrentPage(1);
              }}
              placeholder="Search destination or country"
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

          {/* Country Filter Select */}
          <select
            value={countryFilter}
            onChange={(e) => {
              setCountryFilter(e.target.value);
              setCurrentPage(1);
            }}
            className="bg-white dark:bg-[#151B2E] border border-[#E2E8F0] dark:border-[#232C47] rounded-xl px-3.5 py-2 text-[13px] text-[#334155] dark:text-[#CBD5E1] min-w-[150px] shadow-xs focus:outline-hidden cursor-pointer"
          >
            {countries.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>

          {/* Domestic / International Toggle Pills */}
          <div className="inline-flex items-center bg-white dark:bg-[#151B2E] border border-[#E2E8F0] dark:border-[#232C47] rounded-xl p-1 shadow-xs">
            {(
              [
                { key: 'All', label: `All (${masterDestinations.length})` },
                { key: 'Domestic', label: `Domestic (${domesticCount})` },
                { key: 'International', label: `International (${internationalCount})` },
              ] as const
            ).map((pill) => {
              const active = typeFilter === pill.key;
              return (
                <button
                  key={pill.key}
                  type="button"
                  onClick={() => {
                    setTypeFilter(pill.key);
                    setCurrentPage(1);
                  }}
                  className={`px-3 py-1 rounded-lg text-[12px] font-semibold transition cursor-pointer ${
                    active
                      ? 'bg-[#5B46F6] text-white shadow-2xs'
                      : 'text-[#475569] dark:text-[#94A3B8] hover:text-[#0F172A] dark:hover:text-white'
                  }`}
                >
                  {pill.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Counter */}
        <div className="text-[13px] font-medium text-[#64748B] dark:text-[#8E98B8]">
          {filteredDestinations.length === 0
            ? '0 destinations'
            : `${rangeStart}–${rangeEnd} of ${filteredDestinations.length}`}
        </div>
      </div>

      {/* Indigo-Header Destinations Table */}
      <div className="bg-white dark:bg-[#151B2E] rounded-2xl border border-[#E2E8F0] dark:border-[#232C47] shadow-sm overflow-x-auto">
        {/* Table Header Row */}
        <div className="min-w-[820px] bg-gradient-to-r from-[#5B46F6] to-[#6366F1] px-6 py-3.5 grid grid-cols-12 gap-3 text-[11px] font-bold uppercase tracking-wider text-white text-left items-center">
          <div className="col-span-4">DESTINATION</div>
          <div className="col-span-3">COUNTRY</div>
          <div className="col-span-2">TYPE</div>
          <div className="col-span-1">CITIES</div>
          <div className="col-span-2 text-right">ACTIONS</div>
        </div>

        {/* Table Rows */}
        <div className="divide-y divide-[#F1F5F9] dark:divide-[#232C47] text-[13px]">
          {paginatedDestinations.length === 0 ? (
            <div className="py-14 text-center text-[#64748B] dark:text-[#8E98B8]">
              <MapPin className="w-10 h-10 mx-auto text-[#94A3B8] mb-2 opacity-50" />
              <p className="text-[14px] font-medium">No destinations found matching your filters</p>
            </div>
          ) : (
            paginatedDestinations.map((dest) => {
              const isDomestic = dest.type === 'Domestic';
              const resolvedCityCount =
                dest.citiesCount ||
                resolveDestinationLinkedCities(dest.name, dest.country, masterCities).length ||
                (dest.cities?.length ?? 0);

              return (
                <div
                  key={dest.id}
                  className="px-6 py-3.5 grid grid-cols-12 gap-3 min-w-[820px] items-center hover:bg-slate-50/70 dark:hover:bg-white/[0.02] transition-colors text-left"
                >
                  {/* DESTINATION */}
                  <div className="col-span-4 flex items-center gap-3 min-w-0">
                    {(() => {
                      const rowFallback =
                        DESTINATION_COVER_IMAGES[normalizeDestinationKey(dest.name)];
                      const rowImg = resolveCrmImageUrl(
                        dest.coverImageUrl || dest.imageUrl || rowFallback
                      );
                      return rowImg ? (
                        <img
                          src={rowImg}
                          alt={dest.name}
                          loading="lazy"
                          onError={(e) => handleImageFallbackError(e, rowFallback)}
                          className="w-9 h-9 rounded-full object-cover shrink-0 border border-[#E2E8F0] dark:border-[#26304D] shadow-2xs"
                        />
                      ) : (
                        <div className="w-9 h-9 rounded-full bg-[#EEF2FF] dark:bg-[#1E2548] text-[#5B46F6] dark:text-[#818CF8] flex items-center justify-center shrink-0 font-bold">
                          <MapPin className="w-4 h-4" />
                        </div>
                      );
                    })()}
                    <span className="text-[13.5px] font-bold text-[#0F172A] dark:text-white truncate">
                      {dest.name}
                    </span>
                  </div>

                  {/* COUNTRY */}
                  <div className="col-span-3 text-[#475569] dark:text-[#94A3B8] truncate">
                    {dest.country}
                  </div>

                  {/* TYPE */}
                  <div className="col-span-2">
                    {isDomestic ? (
                      <span className="bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400 border border-rose-200/60 dark:border-rose-900/40 rounded-full px-2.5 py-0.5 text-[11px] font-semibold inline-flex items-center gap-1">
                        <Home className="w-3 h-3" />
                        <span>Domestic</span>
                      </span>
                    ) : (
                      <span className="bg-sky-50 dark:bg-sky-950/40 text-sky-600 dark:text-sky-400 border border-sky-200/60 dark:border-sky-900/40 rounded-full px-2.5 py-0.5 text-[11px] font-semibold inline-flex items-center gap-1">
                        <Globe className="w-3 h-3" />
                        <span>International</span>
                      </span>
                    )}
                  </div>

                  {/* CITIES */}
                  <div className="col-span-1">
                    <span className="px-2 py-0.5 rounded-full bg-slate-100 dark:bg-[#1E2640] text-[#334155] dark:text-[#CBD5E1] text-[11px] font-semibold">
                      {resolvedCityCount}
                    </span>
                  </div>

                  {/* ACTIONS */}
                  <div className="col-span-2 flex items-center justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => handleOpenEdit(dest)}
                      className="w-8 h-8 rounded-lg bg-[#EEF2FF] dark:bg-[#1E2548] text-[#5B46F6] dark:text-[#818CF8] hover:bg-[#5B46F6] hover:text-white flex items-center justify-center transition cursor-pointer"
                      title="Edit destination"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(dest)}
                      className="w-8 h-8 rounded-lg bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400 hover:bg-rose-600 hover:text-white flex items-center justify-center transition cursor-pointer"
                      title="Delete destination"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Table Footer / Pagination */}
        <div className="px-6 py-3.5 border-t border-[#F1F5F9] dark:border-[#232C47] flex flex-wrap items-center justify-between gap-3 text-[12.5px] text-[#64748B] dark:text-[#8E98B8]">
          <div className="flex items-center gap-2">
            <span>Rows per page:</span>
            <select
              value={rowsPerPage}
              onChange={(e) => {
                setRowsPerPage(Number(e.target.value));
                setCurrentPage(1);
              }}
              className="bg-transparent border border-[#CBD5E1] dark:border-[#334155] rounded-md px-2 py-0.5 text-[#0F172A] dark:text-white focus:outline-hidden cursor-pointer"
            >
              <option value={10}>10</option>
              <option value={25}>25</option>
              <option value={50}>50</option>
            </select>
          </div>

          <div className="flex items-center gap-3">
            <span>
              Page {validPage} of {totalPages}
            </span>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                disabled={validPage <= 1}
                className="w-7 h-7 rounded-lg border border-[#CBD5E1] dark:border-[#334155] flex items-center justify-center disabled:opacity-30 disabled:cursor-not-allowed hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                disabled={validPage >= totalPages}
                className="w-7 h-7 rounded-lg border border-[#CBD5E1] dark:border-[#334155] flex items-center justify-center disabled:opacity-30 disabled:cursor-not-allowed hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer"
              >
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Wide Edit / Add Destination Slide-Over Drawer */}
      <MasterEditDrawer
        isOpen={isDrawerOpen}
        onClose={() => setIsDrawerOpen(false)}
        title={drawerMode === 'edit' ? 'Edit destination' : 'Add destination'}
        subtitle="A destination groups cities and carries the default policies shown on quotations."
        onSubmit={handleSaveDestination}
        submitLabel={drawerMode === 'edit' ? 'Update' : 'Create Destination'}
        maxWidth="max-w-[660px]"
      >
        <div className="space-y-5 text-left">
          {/* Row 1: Country & Destination Name */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-[12.5px] font-semibold text-[#1E293B] dark:text-[#E2E8F0] mb-1.5">
                Country <span className="text-red-500">*</span>
              </label>
              <select
                value={formCountry}
                onChange={(e) => {
                  const newCountry = e.target.value;
                  setFormCountry(newCountry);
                  // Auto-switch to Domestic if India, else International
                  if (newCountry === 'India') {
                    setFormType('Domestic');
                  } else {
                    setFormType('International');
                  }
                }}
                className="w-full h-10 rounded-xl border border-[#E2E8F0] dark:border-[#26304D] bg-white dark:bg-[#111629] px-3 text-[13px] text-[#0F172A] dark:text-white focus:border-[#5B46F6] outline-hidden cursor-pointer"
              >
                {Array.from(
                  new Set([
                    formCountry,
                    ...INITIAL_MASTER_COUNTRIES.map((c) => c.name),
                    ...masterCities.map((c) => c.country).filter(Boolean),
                  ])
                )
                  .filter(Boolean)
                  .sort((a, b) => a.localeCompare(b))
                  .map((countryName) => (
                    <option key={countryName} value={countryName}>
                      {countryName}
                    </option>
                  ))}
              </select>
            </div>

            <div>
              <label className="block text-[12.5px] font-semibold text-[#1E293B] dark:text-[#E2E8F0] mb-1.5">
                Destination name <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                required
                value={formName}
                onChange={(e) => setFormName(e.target.value)}
                placeholder="e.g. Andaman Island"
                className="w-full h-10 rounded-xl border border-[#E2E8F0] dark:border-[#26304D] bg-white dark:bg-[#111629] px-3.5 text-[13px] text-[#0F172A] dark:text-white placeholder:text-[#94A3B8] focus:border-[#5B46F6] outline-hidden"
              />
            </div>
          </div>

          {/* Row 2: International Destination Toggle Box */}
          <div className="rounded-xl border border-[#E2E8F0] dark:border-[#232C47] px-4 py-3 flex items-center justify-between gap-4 bg-slate-50/50 dark:bg-[#111629]/50">
            <div>
              <div className="text-[13px] font-semibold text-[#0F172A] dark:text-white">
                International destination
              </div>
              <div className="text-[11.5px] text-[#64748B] dark:text-[#8E98B8] mt-0.5">
                Used for international vs domestic reports and pricing (TCS).
              </div>
            </div>

            <button
              type="button"
              onClick={() => setFormType(formType === 'International' ? 'Domestic' : 'International')}
              className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-hidden ${
                formType === 'International' ? 'bg-[#5B46F6]' : 'bg-[#CBD5E1] dark:bg-[#334155]'
              }`}
              role="switch"
              aria-checked={formType === 'International'}
            >
              <span
                className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-lg ring-0 transition duration-200 ease-in-out ${
                  formType === 'International' ? 'translate-x-5' : 'translate-x-0'
                }`}
              />
            </button>
          </div>

          {/* Row 3: Multi-City Tag Picker */}
          <div className="space-y-2">
            <label className="block text-[12.5px] font-semibold text-[#1E293B] dark:text-[#E2E8F0]">
              Cities <span className="text-red-500">*</span>
            </label>

            {/* City Search / Type Input */}
            <div className="relative">
              <div className="flex items-center rounded-xl border border-[#E2E8F0] dark:border-[#26304D] bg-white dark:bg-[#111629] px-3.5 h-10 shadow-2xs focus-within:border-[#5B46F6]">
                <Search className="w-4 h-4 text-[#94A3B8] shrink-0 mr-2" />
                <input
                  type="text"
                  value={cityInput}
                  onChange={(e) => setCityInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleAddCity(cityInput);
                    }
                  }}
                  placeholder="Type a city name or airport code to add..."
                  className="w-full bg-transparent text-[13px] text-[#0F172A] dark:text-white placeholder:text-[#94A3B8] focus:outline-hidden"
                />
                {cityInput.trim() && (
                  <button
                    type="button"
                    onClick={() => handleAddCity(cityInput)}
                    className="shrink-0 text-[12px] font-semibold text-[#5B46F6] hover:underline px-2 py-1"
                  >
                    + Add
                  </button>
                )}
              </div>

              {/* Suggestions Dropdown */}
              {citySuggestions.length > 0 && (
                <div className="absolute top-full left-0 right-0 mt-1 bg-white dark:bg-[#161C30] border border-[#E2E8F0] dark:border-[#26304D] rounded-xl shadow-lg z-20 py-1 max-h-48 overflow-y-auto">
                  {citySuggestions.map((c) => {
                    const tagLabel = `${c.name}${c.airportCode ? ` ✈ ${c.airportCode}` : ''}`;
                    return (
                      <div
                        key={c.id}
                        onClick={() => handleAddCity(tagLabel)}
                        className="px-3.5 py-2 text-[12.5px] text-[#0F172A] dark:text-white hover:bg-[#EEF2FF] dark:hover:bg-[#1E2548] cursor-pointer flex items-center justify-between"
                      >
                        <span>{c.name}</span>
                        {c.airportCode && (
                          <span className="text-[11px] text-[#5B46F6] bg-indigo-50 dark:bg-indigo-950/40 px-2 py-0.5 rounded-md font-semibold">
                            {c.airportCode}
                          </span>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Selected City Pills Row */}
            <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
              <div className="flex flex-wrap items-center gap-1.5">
                {formCities.map((cityName) => (
                  <span
                    key={cityName}
                    className="bg-[#EEF2FF] dark:bg-[#1E2548] text-[#4F46E5] dark:text-[#818CF8] border border-[#C7D2FE] dark:border-[#3730A3] px-3 py-1 rounded-full text-[12px] font-medium flex items-center gap-1.5 shadow-2xs"
                  >
                    <span>{cityName}</span>
                    <button
                      type="button"
                      onClick={() => handleRemoveCity(cityName)}
                      className="hover:text-red-500 font-bold ml-0.5 cursor-pointer leading-none"
                    >
                      ×
                    </button>
                  </span>
                ))}
                {formCities.length === 0 && (
                  <span className="text-[12px] text-[#94A3B8] italic">
                    No cities added yet. Type a city above to add.
                  </span>
                )}
              </div>

              <div className="flex items-center gap-3 shrink-0">
                {formCities.length > 0 && (
                  <button
                    type="button"
                    onClick={handleClearCities}
                    className="text-[11.5px] font-semibold text-rose-500 hover:text-rose-600 hover:underline cursor-pointer"
                  >
                    Clear all
                  </button>
                )}
                <span className="text-[12px] text-[#64748B] dark:text-[#8E98B8] font-medium">
                  {formCities.length} {formCities.length === 1 ? 'city' : 'cities'}
                </span>
              </div>
            </div>
          </div>

          {/* Row 4: Destination Image Card */}
          <div>
            <label className="block text-[12.5px] font-semibold text-[#1E293B] dark:text-[#E2E8F0] mb-1.5">
              Image
            </label>
            <div className="rounded-xl border border-dashed border-[#CBD5E1] dark:border-[#334155] p-4 flex items-center gap-4 bg-[#F8FAFC]/50 dark:bg-[#111629]/30">
              {/* Square Image Preview */}
              <div className="w-16 h-16 rounded-xl object-cover border border-[#E2E8F0] dark:border-[#26304D] bg-slate-100 dark:bg-[#151B2E] flex items-center justify-center overflow-hidden shrink-0 shadow-2xs">
                {formImageUrl ? (
                  <img
                    src={resolveCrmImageUrl(formImageUrl) || formImageUrl}
                    alt="Destination preview"
                    onError={(e) => handleImageFallbackError(e)}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <ImageIcon className="w-7 h-7 text-[#94A3B8]" />
                )}
              </div>

              {/* Right Details */}
              <div className="flex-1 min-w-0">
                <span className="text-[13px] font-semibold text-[#0F172A] dark:text-white block">
                  Current image
                </span>
                <div className="flex items-center gap-2 mt-1">
                  <input
                    type="file"
                    ref={fileInputRef}
                    accept="image/*"
                    onChange={handleImageFileChange}
                    className="hidden"
                  />
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="bg-[#F1F5F9] dark:bg-[#1E2642] hover:bg-[#E2E8F0] dark:hover:bg-[#2A3458] text-[#334155] dark:text-[#CBD5E1] rounded-lg px-3 py-1 text-[12px] font-semibold inline-flex items-center gap-1.5 cursor-pointer transition shadow-2xs"
                  >
                    <RotateCw className="w-3.5 h-3.5" />
                    <span>Replace</span>
                  </button>
                  {formImageUrl && (
                    <button
                      type="button"
                      onClick={() => setFormImageUrl('')}
                      className="text-[12px] font-semibold text-rose-500 hover:text-rose-600 hover:underline cursor-pointer"
                    >
                      Remove
                    </button>
                  )}
                </div>
                <span className="text-[11px] text-[#94A3B8] block mt-1">
                  JPG, PNG or GIF, up to 5 MB
                </span>
              </div>
            </div>
          </div>

          {/* Row 5: 5-Tab Default Policies Editor */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="block text-[12.5px] font-semibold text-[#1E293B] dark:text-[#E2E8F0]">
                Policies
              </label>
              <span className="text-[11.5px] text-[#64748B] dark:text-[#8E98B8]">
                Default quotation policies auto-applied for this destination
              </span>
            </div>

            {/* 5-Tab Strip */}
            <div className="bg-[#F1F5F9] dark:bg-[#111629] p-1 rounded-xl grid grid-cols-5 gap-1 text-[11.5px] font-semibold">
              {(
                [
                  { key: 'inclusions', label: 'Inclusions' },
                  { key: 'exclusions', label: 'Exclusions' },
                  { key: 'paymentPolicy', label: 'Payment policy' },
                  { key: 'cancellationPolicy', label: 'Cancellation policy' },
                  { key: 'bookingTerms', label: 'Booking terms' },
                ] as const
              ).map((tab) => {
                const isActive = activePolicyTab === tab.key;
                return (
                  <button
                    key={tab.key}
                    type="button"
                    onClick={() => setActivePolicyTab(tab.key)}
                    className={`py-1.5 px-2 rounded-lg text-center transition cursor-pointer truncate ${
                      isActive
                        ? 'bg-white dark:bg-[#1E2642] text-[#0F172A] dark:text-white shadow-xs font-bold'
                        : 'text-[#64748B] dark:text-[#8E98B8] hover:text-[#0F172A] dark:hover:text-white'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            {/* Rich Text Toolbar */}
            <div className="border border-[#E2E8F0] dark:border-[#26304D] rounded-t-xl bg-[#F8FAFC] dark:bg-[#111629] p-2 flex flex-wrap items-center gap-1 text-[#475569] dark:text-[#94A3B8]">
              <button
                type="button"
                onClick={() => applyFormatting('**', '**')}
                className="w-7 h-7 rounded hover:bg-slate-200 dark:hover:bg-[#1E2642] flex items-center justify-center transition cursor-pointer"
                title="Bold"
              >
                <Bold className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => applyFormatting('*', '*')}
                className="w-7 h-7 rounded hover:bg-slate-200 dark:hover:bg-[#1E2642] flex items-center justify-center transition cursor-pointer"
                title="Italic"
              >
                <Italic className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => applyFormatting('<u>', '</u>')}
                className="w-7 h-7 rounded hover:bg-slate-200 dark:hover:bg-[#1E2642] flex items-center justify-center transition cursor-pointer"
                title="Underline"
              >
                <Underline className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => applyFormatting('~~', '~~')}
                className="w-7 h-7 rounded hover:bg-slate-200 dark:hover:bg-[#1E2642] flex items-center justify-center transition cursor-pointer"
                title="Strikethrough"
              >
                <Strikethrough className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => applyFormatting('<mark>', '</mark>')}
                className="w-7 h-7 rounded hover:bg-slate-200 dark:hover:bg-[#1E2642] flex items-center justify-center transition cursor-pointer"
                title="Highlight"
              >
                <Highlighter className="w-3.5 h-3.5" />
              </button>

              <span className="w-px h-4 bg-[#CBD5E1] dark:bg-[#334155] mx-1" />

              <button
                type="button"
                onClick={() => applyFormatting('## ')}
                className="w-7 h-7 rounded hover:bg-slate-200 dark:hover:bg-[#1E2642] flex items-center justify-center transition cursor-pointer font-bold text-[12px]"
                title="Heading 2"
              >
                <Heading2 className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => applyFormatting('### ')}
                className="w-7 h-7 rounded hover:bg-slate-200 dark:hover:bg-[#1E2642] flex items-center justify-center transition cursor-pointer font-bold text-[12px]"
                title="Heading 3"
              >
                <Heading3 className="w-3.5 h-3.5" />
              </button>

              <span className="w-px h-4 bg-[#CBD5E1] dark:bg-[#334155] mx-1" />

              <button
                type="button"
                onClick={() => applyFormatting('• ')}
                className="w-7 h-7 rounded hover:bg-slate-200 dark:hover:bg-[#1E2642] flex items-center justify-center transition cursor-pointer"
                title="Bullet List"
              >
                <List className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => applyFormatting('1. ')}
                className="w-7 h-7 rounded hover:bg-slate-200 dark:hover:bg-[#1E2642] flex items-center justify-center transition cursor-pointer"
                title="Numbered List"
              >
                <ListOrdered className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => applyFormatting('> ')}
                className="w-7 h-7 rounded hover:bg-slate-200 dark:hover:bg-[#1E2642] flex items-center justify-center transition cursor-pointer"
                title="Quote"
              >
                <Quote className="w-3.5 h-3.5" />
              </button>

              <span className="w-px h-4 bg-[#CBD5E1] dark:bg-[#334155] mx-1" />

              <button
                type="button"
                onClick={() => applyFormatting('')}
                className="w-7 h-7 rounded hover:bg-slate-200 dark:hover:bg-[#1E2642] flex items-center justify-center transition cursor-pointer"
                title="Align Left"
              >
                <AlignLeft className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => applyFormatting('')}
                className="w-7 h-7 rounded hover:bg-slate-200 dark:hover:bg-[#1E2642] flex items-center justify-center transition cursor-pointer"
                title="Align Center"
              >
                <AlignCenter className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => applyFormatting('')}
                className="w-7 h-7 rounded hover:bg-slate-200 dark:hover:bg-[#1E2642] flex items-center justify-center transition cursor-pointer"
                title="Align Right"
              >
                <AlignRight className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => applyFormatting('')}
                className="w-7 h-7 rounded hover:bg-slate-200 dark:hover:bg-[#1E2642] flex items-center justify-center transition cursor-pointer"
                title="Justify"
              >
                <AlignJustify className="w-3.5 h-3.5" />
              </button>

              <span className="w-px h-4 bg-[#CBD5E1] dark:bg-[#334155] mx-1" />

              <button
                type="button"
                onClick={() => applyFormatting('[', '](https://)')}
                className="w-7 h-7 rounded hover:bg-slate-200 dark:hover:bg-[#1E2642] flex items-center justify-center transition cursor-pointer"
                title="Insert Link"
              >
                <LinkIcon className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => {
                  const currentVal = formPolicies[activePolicyTab] || '';
                  const cleaned = currentVal.replace(/[*_#~<>]/g, '');
                  setFormPolicies((prev) => ({ ...prev, [activePolicyTab]: cleaned }));
                }}
                className="w-7 h-7 rounded hover:bg-slate-200 dark:hover:bg-[#1E2642] flex items-center justify-center transition cursor-pointer"
                title="Remove Formatting"
              >
                <Eraser className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Editable Content Area */}
            <textarea
              ref={textareaRef}
              rows={7}
              value={formPolicies[activePolicyTab] || ''}
              onChange={(e) =>
                setFormPolicies((prev) => ({
                  ...prev,
                  [activePolicyTab]: e.target.value,
                }))
              }
              placeholder={`Write default ${activePolicyTab} for this destination...`}
              className="w-full rounded-b-xl border-x border-b border-[#E2E8F0] dark:border-[#26304D] bg-white dark:bg-[#151B2E] p-3 text-[13px] text-[#0F172A] dark:text-white min-h-[160px] focus:outline-hidden resize-y font-mono leading-relaxed"
            />
          </div>
        </div>
      </MasterEditDrawer>

      {/* Delete Confirmation Modal */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-[2px] flex items-center justify-center p-4 animate-in fade-in duration-150">
          <div className="bg-white dark:bg-[#151B2E] border border-[#E2E8F0] dark:border-[#232C47] rounded-2xl w-full max-w-sm p-5 shadow-2xl text-left space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-rose-100 dark:bg-rose-950/50 text-rose-600 flex items-center justify-center shrink-0">
                <Trash2 className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-[15px] font-bold text-[#0F172A] dark:text-white">Delete Destination</h3>
                <p className="text-[12px] text-[#64748B] dark:text-[#8E98B8]">This action cannot be undone.</p>
              </div>
            </div>

            <p className="text-[13px] text-[#334155] dark:text-[#CBD5E1]">
              Are you sure you want to delete <span className="font-semibold text-[#0F172A] dark:text-white">"{deleteTarget.name}"</span>?
            </p>

            <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-[#F1F5F9] dark:border-[#232C47]">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="px-4 py-2 text-[12.5px] font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleDeleteConfirm}
                className="px-4 py-2 text-[12.5px] font-semibold bg-rose-600 hover:bg-rose-700 text-white rounded-xl shadow-xs transition cursor-pointer"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default DestinationsPage;
