import React, { useState, useMemo, useRef } from 'react';
import { Navigate } from 'react-router-dom';
import {
  Plus,
  Search,
  Ship,
  X,
  ChevronLeft,
  ChevronRight,
  Pencil,
  Trash2,
  CheckCircle2,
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
  BedDouble,
} from 'lucide-react';
import { useQuotation } from '@/context/QuotationContext';
import { MasterCruise, CruiseCabinCategory } from '@/types/quotation';
import { MasterEditDrawer } from '@/components/masters/MasterEditDrawer';
import { CitySelectCombobox } from '@/components/common/CitySelectCombobox';
import { DestinationSelectCombobox } from '@/components/common/DestinationSelectCombobox';
import { prepareUltraHdImageDataUrl } from '@/lib/imageUploadHd';
import {
  formatCruisePriceRange,
  getCruisePhoto,
  stripHtmlToPlainText,
} from '@/data/masterCruises';
import { handleImageFallbackError, resolveCrmImageUrl } from '@/utils/crmImageRegistry';
import { doesCityBelongToDestination } from '@/data/masterDestinations';

export const CruisesPage: React.FC = () => {
  const { authUser, masterCruises, masterCities, masterDestinations, addCruise, updateCruise, deleteCruise } = useQuotation();

  // Role Gate: Agency Admin Only -> redirect to /dashboard
  const isAdmin = authUser?.role === 'Agency Admin' || authUser?.role === 'Company Admin' || (authUser?.role as any) === 'admin';
  if (!isAdmin) {
    return <Navigate to="/dashboard" replace state={{ accessDenied: true }} />;
  }

  const [searchQuery, setSearchQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(25);

  // Drawer State
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [drawerMode, setDrawerMode] = useState<'add' | 'edit'>('add');
  const [editingCruise, setEditingCruise] = useState<MasterCruise | null>(null);

  // Form Fields
  const [formName, setFormName] = useState('');
  const [formDest, setFormDest] = useState('');
  const [formCity, setFormCity] = useState('');
  const [formCruiseType, setFormCruiseType] = useState('Overnight Cruise');
  const [formMinPrice, setFormMinPrice] = useState<string>('');
  const [formMaxPrice, setFormMaxPrice] = useState<string>('');
  const [formDescription, setFormDescription] = useState('');
  const [formImageUrl, setFormImageUrl] = useState('');
  const [formRoomTypes, setFormRoomTypes] = useState<CruiseCabinCategory[]>([]);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const descTextareaRef = useRef<HTMLTextAreaElement>(null);

  // Delete State
  const [deleteTarget, setDeleteTarget] = useState<MasterCruise | null>(null);

  // Toast
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const filteredCruises = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    return masterCruises.filter((c) => {
      if (!q) return true;
      const hay = `${c.name} ${c.city || ''} ${c.destination || ''} ${c.cruiseType || ''} ${stripHtmlToPlainText(c.description)}`.toLowerCase();
      return hay.includes(q);
    });
  }, [masterCruises, searchQuery]);

  const totalPages = Math.ceil(filteredCruises.length / rowsPerPage) || 1;
  const validPage = Math.min(currentPage, totalPages);
  const paginatedCruises = useMemo(() => {
    const start = (validPage - 1) * rowsPerPage;
    return filteredCruises.slice(start, start + rowsPerPage);
  }, [filteredCruises, validPage, rowsPerPage]);

  const rangeStart = filteredCruises.length === 0 ? 0 : (validPage - 1) * rowsPerPage + 1;
  const rangeEnd = Math.min(validPage * rowsPerPage, filteredCruises.length);

  const handleOpenAdd = () => {
    setDrawerMode('add');
    setEditingCruise(null);
    setFormName('');
    setFormDest('');
    setFormCity('');
    setFormCruiseType('Overnight Cruise');
    setFormMinPrice('');
    setFormMaxPrice('');
    setFormDescription('');
    setFormImageUrl('');
    setFormRoomTypes([]);
    setIsDrawerOpen(true);
  };

  const handleOpenEdit = (cruise: MasterCruise) => {
    setDrawerMode('edit');
    setEditingCruise(cruise);
    setFormName(cruise.name);
    setFormDest(cruise.destination || '');
    setFormCity(cruise.city || '');
    setFormCruiseType(cruise.cruiseType || 'Overnight Cruise');
    setFormMinPrice(cruise.minPrice ? String(cruise.minPrice) : '');
    setFormMaxPrice(cruise.maxPrice ? String(cruise.maxPrice) : '');
    setFormDescription(stripHtmlToPlainText(cruise.description || ''));
    setFormImageUrl(cruise.imageUrl || '');
    setFormRoomTypes(cruise.roomTypes ? [...cruise.roomTypes] : []);
    setIsDrawerOpen(true);
  };

  const handleImageFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        alert('File size exceeds 5 MB. Please upload a smaller image.');
        return;
      }
      void prepareUltraHdImageDataUrl(file).then((dataUrl) => {
        setFormImageUrl(dataUrl);
      });
    }
  };

  // Textarea formatting helper
  const applyToolbarFormat = (prefix: string, suffix: string = '') => {
    const textarea = descTextareaRef.current;
    if (!textarea) return;

    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const currentVal = textarea.value || '';
    const selectedText = currentVal.substring(start, end);

    let replacement = '';
    if (selectedText) {
      replacement = `${prefix}${selectedText}${suffix}`;
    } else {
      replacement = `${prefix}${suffix}`;
    }

    const newVal = currentVal.substring(0, start) + replacement + currentVal.substring(end);
    setFormDescription(newVal);

    setTimeout(() => {
      textarea.focus();
      textarea.setSelectionRange(start + prefix.length, start + replacement.length - suffix.length);
    }, 0);
  };

  // Room Types / Cabin Category helpers
  const handleAddRoomType = () => {
    setFormRoomTypes((prev) => [
      ...prev,
      {
        id: `cab-${Date.now()}-${prev.length}`,
        name: 'Deluxe Ocean View Cabin',
        price: 12000,
        description: 'Cabin with ocean view window and double bed',
      },
    ]);
  };

  const handleUpdateRoomType = (id: string, updates: Partial<CruiseCabinCategory>) => {
    setFormRoomTypes((prev) => prev.map((rt) => (rt.id === id ? { ...rt, ...updates } : rt)));
  };

  const handleDeleteRoomType = (id: string) => {
    setFormRoomTypes((prev) => prev.filter((rt) => rt.id !== id));
  };

  const handleSaveCruise = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formName.trim()) return;

    const minVal = formMinPrice.trim() ? Number(formMinPrice) : null;
    const maxVal = formMaxPrice.trim() ? Number(formMaxPrice) : null;

    const payload = {
      name: formName.trim(),
      description: stripHtmlToPlainText(formDescription.trim()),
      city: formCity.trim() || undefined,
      destination: formDest.trim() || undefined,
      cruiseType: formCruiseType.trim() || undefined,
      minPrice: minVal,
      maxPrice: maxVal,
      roomTypesCount: formRoomTypes.length,
      priceRange: formatCruisePriceRange(minVal, maxVal, formRoomTypes),
      imageUrl: formImageUrl || undefined,
      roomTypes: formRoomTypes,
    };

    if (drawerMode === 'add') {
      addCruise(payload);
      showToast(`Cruise "${formName.trim()}" added successfully`);
    } else if (editingCruise) {
      updateCruise(editingCruise.id, payload);
      showToast(`Cruise "${formName.trim()}" updated successfully`);
    }

    setIsDrawerOpen(false);
  };

  const handleDeleteConfirm = () => {
    if (!deleteTarget) return;
    deleteCruise(deleteTarget.id);
    showToast(`Cruise "${deleteTarget.name}" deleted`);
    setDeleteTarget(null);
  };

  return (
    <div className="bg-[#F4F6FB] dark:bg-[#0E1324] min-h-[calc(100vh-56px)] p-6 space-y-5 text-left">
      {/* Toast */}
      {toastMessage && (
        <div className="fixed top-5 right-5 z-50 bg-[#0F172A] text-white px-4 py-2.5 rounded-xl shadow-lg text-[13px] font-medium flex items-center gap-2 animate-in slide-in-from-top-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Header Row */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-[22px] font-bold text-[#0F172A] dark:text-white">
            Cruises
          </h1>
          <p className="text-[13px] text-[#64748B] dark:text-[#8E98B8] mt-0.5">
            Cruise ships and their cabin categories.
          </p>
        </div>

        <button
          type="button"
          onClick={handleOpenAdd}
          className="bg-gradient-to-r from-[#5B46F6] to-[#4F6EF7] hover:opacity-95 text-white rounded-full px-5 py-2 text-[13px] font-semibold flex items-center gap-1.5 shadow-sm cursor-pointer transition"
        >
          <Plus className="w-4 h-4" />
          <span>Add cruise</span>
        </button>
      </div>

      {/* Filter Row */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        {/* Search Bar */}
        <div className="w-full sm:w-[270px] bg-white dark:bg-[#151B2E] border border-[#E2E8F0] dark:border-[#232C47] rounded-xl px-3.5 py-2 flex items-center gap-2 shadow-xs">
          <Search className="w-4 h-4 text-[#94A3B8] shrink-0" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setCurrentPage(1);
            }}
            placeholder="Search cruises"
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

        {/* Counter */}
        <div className="text-[13px] font-medium text-[#64748B] dark:text-[#8E98B8]">
          {filteredCruises.length === 0
            ? '0 cruises'
            : `Showing ${rangeStart}–${rangeEnd} of ${filteredCruises.length} cruises`}
        </div>
      </div>

      {/* Indigo-Header Table: CRUISE | PORT & DEST | DESCRIPTION | CABINS & PRICE | ACTIONS */}
      <div className="bg-white dark:bg-[#151B2E] rounded-2xl border border-[#E2E8F0] dark:border-[#232C47] shadow-sm overflow-x-auto">
        {/* Table Header Row */}
        <div className="min-w-[820px] bg-gradient-to-r from-[#5B46F6] to-[#6366F1] px-6 py-3.5 grid grid-cols-12 gap-3 text-[11px] font-bold uppercase tracking-wider text-white text-left items-center">
          <div className="col-span-3">CRUISE</div>
          <div className="col-span-2">PORT &amp; DEST</div>
          <div className="col-span-4">DESCRIPTION</div>
          <div className="col-span-2">CABINS &amp; PRICE</div>
          <div className="col-span-1 text-right">ACTIONS</div>
        </div>

        {/* Table Rows */}
        <div className="divide-y divide-[#F1F5F9] dark:divide-[#232C47] text-[13px]">
          {paginatedCruises.length === 0 ? (
            <div className="py-14 text-center text-[#64748B] dark:text-[#8E98B8]">
              <Ship className="w-10 h-10 mx-auto text-[#94A3B8] mb-2 opacity-50" />
              <p className="text-[14px] font-medium">No cruises found</p>
            </div>
          ) : (
            paginatedCruises.map((cruise) => {
              const thumbUrl =
                cruise.imageUrl || getCruisePhoto(cruise.name, cruise.cruiseType);
              const cleanDesc = stripHtmlToPlainText(cruise.description);
              const cabinCount = cruise.roomTypes?.length || cruise.roomTypesCount || 0;

              return (
                <div
                  key={cruise.id}
                  className="px-6 py-3.5 grid grid-cols-12 gap-3 min-w-[820px] items-center hover:bg-slate-50/70 dark:hover:bg-white/[0.02] transition-colors"
                >
                  {/* CRUISE */}
                  <div className="col-span-3 flex items-center gap-3 min-w-0">
                    <img
                      src={resolveCrmImageUrl(thumbUrl) || thumbUrl}
                      alt={cruise.name}
                      loading="lazy"
                      onError={(e) =>
                        handleImageFallbackError(
                          e,
                          getCruisePhoto(cruise.name, cruise.cruiseType)
                        )
                      }
                      className="w-10 h-10 rounded-xl object-cover shrink-0 border border-[#E2E8F0] dark:border-[#26304D] shadow-2xs"
                    />
                    <div className="min-w-0">
                      <span className="text-[13.5px] font-bold text-[#0F172A] dark:text-white truncate block">
                        {cruise.name}
                      </span>
                      {cruise.cruiseType && (
                        <span className="text-[10.5px] font-semibold text-[#5B46F6] dark:text-[#818CF8] truncate block">
                          {cruise.cruiseType}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* PORT & DEST */}
                  <div className="col-span-2 min-w-0">
                    {cruise.city || cruise.destination ? (
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-[#EEF2FF] dark:bg-[#1E2548] text-[#4338CA] dark:text-[#A5B4FC] text-[11px] font-semibold truncate max-w-full">
                        {[cruise.city, cruise.destination].filter(Boolean).join(', ')}
                      </span>
                    ) : (
                      <span className="text-[#94A3B8]">—</span>
                    )}
                  </div>

                  {/* DESCRIPTION */}
                  <div
                    className="col-span-4 text-[#64748B] dark:text-[#8E98B8] line-clamp-2 text-[12px] leading-snug"
                    title={cleanDesc}
                  >
                    {cleanDesc || '—'}
                  </div>

                  {/* CABINS & PRICE */}
                  <div className="col-span-2 text-[12px]">
                    <span className="inline-flex items-center gap-1 font-semibold text-[#0F172A] dark:text-white">
                      <BedDouble className="w-3.5 h-3.5 text-[#5B46F6]" />
                      {cabinCount} {cabinCount === 1 ? 'cabin' : 'cabins'}
                    </span>
                    <span className="block text-[11px] text-[#64748B] dark:text-[#8E98B8] mt-0.5">
                      {cruise.priceRange || 'On Request'}
                    </span>
                  </div>

                  {/* ACTIONS */}
                  <div className="col-span-1 flex items-center justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => handleOpenEdit(cruise)}
                      className="w-8 h-8 rounded-lg bg-[#EEF2FF] dark:bg-[#1E2548] text-[#5B46F6] dark:text-[#818CF8] hover:bg-[#5B46F6] hover:text-white flex items-center justify-center transition cursor-pointer"
                      title="Edit cruise"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(cruise)}
                      className="w-8 h-8 rounded-lg bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400 hover:bg-rose-600 hover:text-white flex items-center justify-center transition cursor-pointer"
                      title="Delete cruise"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Pagination & Rows Per Page */}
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

      {/* Wide Edit / Add Cruise Slide-Over Drawer */}
      <MasterEditDrawer
        isOpen={isDrawerOpen}
        onClose={() => setIsDrawerOpen(false)}
        title={drawerMode === 'edit' ? 'Edit cruise' : 'Add cruise'}
        subtitle="Cruise ships with their cabin categories and prices."
        onSubmit={handleSaveCruise}
        submitLabel={drawerMode === 'edit' ? 'Update' : 'Save'}
        maxWidth="max-w-[600px]"
      >
        <div className="space-y-5 text-left">
          {/* Cruise Name & Type */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-[12.5px] font-semibold text-[#1E293B] dark:text-[#E2E8F0] mb-1.5">
                Cruise name <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                required
                value={formName}
                onChange={(e) => setFormName(e.target.value)}
                placeholder="e.g. Chao Praya Dinner Cruise"
                className="w-full h-10 rounded-xl border border-[#E2E8F0] dark:border-[#26304D] bg-white dark:bg-[#111629] px-3.5 text-[13px] text-[#0F172A] dark:text-white placeholder:text-[#94A3B8] focus:border-[#5B46F6] outline-hidden"
              />
            </div>

            <div>
              <label className="block text-[12.5px] font-semibold text-[#1E293B] dark:text-[#E2E8F0] mb-1.5">
                Cruise type
              </label>
              <select
                value={formCruiseType}
                onChange={(e) => setFormCruiseType(e.target.value)}
                className="w-full h-10 rounded-xl border border-[#E2E8F0] dark:border-[#26304D] bg-white dark:bg-[#111629] px-3 text-[13px] text-[#0F172A] dark:text-white focus:border-[#5B46F6] outline-hidden cursor-pointer"
              >
                <option value="Evening Dinner Cruise">Evening Dinner Cruise</option>
                <option value="Overnight Luxury Bay Cruise">Overnight Luxury Bay Cruise</option>
                <option value="Multi-Night Ocean Cruise">Multi-Night Ocean Cruise</option>
                <option value="Overnight Cruise">Overnight Cruise</option>
              </select>
            </div>
          </div>

          {/* Linked Destination & Port City */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-[12.5px] font-semibold text-[#1E293B] dark:text-[#E2E8F0] mb-1.5">
                Linked destination
              </label>
              <DestinationSelectCombobox
                value={formDest}
                onChange={(newDest) => {
                  setFormDest(newDest);
                  if (
                    formCity &&
                    !doesCityBelongToDestination(
                      formCity,
                      newDest,
                      masterCities,
                      masterDestinations
                    )
                  ) {
                    setFormCity('');
                  }
                }}
                placeholder="e.g. Thailand, Vietnam, Singapore"
                inputClassName="h-10 rounded-xl"
              />
            </div>

            <div>
              <label className="block text-[12.5px] font-semibold text-[#1E293B] dark:text-[#E2E8F0] mb-1.5">
                Port / City
              </label>
              <CitySelectCombobox
                value={formCity}
                onChange={setFormCity}
                destination={formDest}
                placeholder="e.g. Bangkok, Ha Long, Singapore"
                inputClassName="h-10 rounded-xl"
              />
            </div>
          </div>

          {/* Min / Max Price */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-[12.5px] font-semibold text-[#1E293B] dark:text-[#E2E8F0] mb-1.5">
                Min price (₹)
              </label>
              <input
                type="number"
                min={0}
                value={formMinPrice}
                onChange={(e) => setFormMinPrice(e.target.value)}
                placeholder="e.g. 4500"
                className="w-full h-10 rounded-xl border border-[#E2E8F0] dark:border-[#26304D] bg-white dark:bg-[#111629] px-3.5 text-[13px] text-[#0F172A] dark:text-white placeholder:text-[#94A3B8] focus:border-[#5B46F6] outline-hidden"
              />
            </div>
            <div>
              <label className="block text-[12.5px] font-semibold text-[#1E293B] dark:text-[#E2E8F0] mb-1.5">
                Max price (₹)
              </label>
              <input
                type="number"
                min={0}
                value={formMaxPrice}
                onChange={(e) => setFormMaxPrice(e.target.value)}
                placeholder="e.g. 18000"
                className="w-full h-10 rounded-xl border border-[#E2E8F0] dark:border-[#26304D] bg-white dark:bg-[#111629] px-3.5 text-[13px] text-[#0F172A] dark:text-white placeholder:text-[#94A3B8] focus:border-[#5B46F6] outline-hidden"
              />
            </div>
          </div>

          {/* Description Rich-Text Editor */}
          <div className="space-y-1.5">
            <label className="block text-[12.5px] font-semibold text-[#1E293B] dark:text-[#E2E8F0]">
              Description
            </label>
            {/* Rich-Text Toolbar */}
            <div className="border border-[#E2E8F0] dark:border-[#26304D] rounded-t-xl bg-[#F8FAFC] dark:bg-[#111629] p-1.5 flex flex-wrap items-center gap-1 text-[#475569] dark:text-[#94A3B8]">
              <button
                type="button"
                onClick={() => applyToolbarFormat('**', '**')}
                className="w-6 h-6 rounded hover:bg-slate-200 dark:hover:bg-[#1E2642] flex items-center justify-center cursor-pointer"
                title="Bold"
              >
                <Bold className="w-3 h-3" />
              </button>
              <button
                type="button"
                onClick={() => applyToolbarFormat('*', '*')}
                className="w-6 h-6 rounded hover:bg-slate-200 dark:hover:bg-[#1E2642] flex items-center justify-center cursor-pointer"
                title="Italic"
              >
                <Italic className="w-3 h-3" />
              </button>
              <button
                type="button"
                onClick={() => applyToolbarFormat('<u>', '</u>')}
                className="w-6 h-6 rounded hover:bg-slate-200 dark:hover:bg-[#1E2642] flex items-center justify-center cursor-pointer"
                title="Underline"
              >
                <Underline className="w-3 h-3" />
              </button>
              <button
                type="button"
                onClick={() => applyToolbarFormat('~~', '~~')}
                className="w-6 h-6 rounded hover:bg-slate-200 dark:hover:bg-[#1E2642] flex items-center justify-center cursor-pointer"
                title="Strikethrough"
              >
                <Strikethrough className="w-3 h-3" />
              </button>
              <button
                type="button"
                onClick={() => applyToolbarFormat('<mark>', '</mark>')}
                className="w-6 h-6 rounded hover:bg-slate-200 dark:hover:bg-[#1E2642] flex items-center justify-center cursor-pointer"
                title="Highlight"
              >
                <Highlighter className="w-3 h-3" />
              </button>

              <span className="w-px h-3.5 bg-slate-200 dark:bg-slate-700 mx-0.5" />

              <button
                type="button"
                onClick={() => applyToolbarFormat('## ')}
                className="w-6 h-6 rounded hover:bg-slate-200 dark:hover:bg-[#1E2642] flex items-center justify-center cursor-pointer"
                title="Heading 2"
              >
                <Heading2 className="w-3 h-3" />
              </button>
              <button
                type="button"
                onClick={() => applyToolbarFormat('### ')}
                className="w-6 h-6 rounded hover:bg-slate-200 dark:hover:bg-[#1E2642] flex items-center justify-center cursor-pointer"
                title="Heading 3"
              >
                <Heading3 className="w-3 h-3" />
              </button>

              <span className="w-px h-3.5 bg-slate-200 dark:bg-slate-700 mx-0.5" />

              <button
                type="button"
                onClick={() => applyToolbarFormat('• ')}
                className="w-6 h-6 rounded hover:bg-slate-200 dark:hover:bg-[#1E2642] flex items-center justify-center cursor-pointer"
                title="Bullet List"
              >
                <List className="w-3 h-3" />
              </button>
              <button
                type="button"
                onClick={() => applyToolbarFormat('1. ')}
                className="w-6 h-6 rounded hover:bg-slate-200 dark:hover:bg-[#1E2642] flex items-center justify-center cursor-pointer"
                title="Numbered List"
              >
                <ListOrdered className="w-3 h-3" />
              </button>
              <button
                type="button"
                onClick={() => applyToolbarFormat('> ')}
                className="w-6 h-6 rounded hover:bg-slate-200 dark:hover:bg-[#1E2642] flex items-center justify-center cursor-pointer"
                title="Quote"
              >
                <Quote className="w-3 h-3" />
              </button>

              <span className="w-px h-3.5 bg-slate-200 dark:bg-slate-700 mx-0.5" />

              <button
                type="button"
                onClick={() => applyToolbarFormat('')}
                className="w-6 h-6 rounded hover:bg-slate-200 dark:hover:bg-[#1E2642] flex items-center justify-center cursor-pointer"
                title="Align Left"
              >
                <AlignLeft className="w-3 h-3" />
              </button>
              <button
                type="button"
                onClick={() => applyToolbarFormat('')}
                className="w-6 h-6 rounded hover:bg-slate-200 dark:hover:bg-[#1E2642] flex items-center justify-center cursor-pointer"
                title="Align Center"
              >
                <AlignCenter className="w-3 h-3" />
              </button>
              <button
                type="button"
                onClick={() => applyToolbarFormat('')}
                className="w-6 h-6 rounded hover:bg-slate-200 dark:hover:bg-[#1E2642] flex items-center justify-center cursor-pointer"
                title="Align Right"
              >
                <AlignRight className="w-3 h-3" />
              </button>
              <button
                type="button"
                onClick={() => applyToolbarFormat('')}
                className="w-6 h-6 rounded hover:bg-slate-200 dark:hover:bg-[#1E2642] flex items-center justify-center cursor-pointer"
                title="Justify"
              >
                <AlignJustify className="w-3 h-3" />
              </button>

              <span className="w-px h-3.5 bg-slate-200 dark:bg-slate-700 mx-0.5" />

              <button
                type="button"
                onClick={() => applyToolbarFormat('[', '](https://)')}
                className="w-6 h-6 rounded hover:bg-slate-200 dark:hover:bg-[#1E2642] flex items-center justify-center cursor-pointer"
                title="Insert Link"
              >
                <LinkIcon className="w-3 h-3" />
              </button>
              <button
                type="button"
                onClick={() => {
                  const cleaned = formDescription.replace(/[*_#~<>]/g, '');
                  setFormDescription(cleaned);
                }}
                className="w-6 h-6 rounded hover:bg-slate-200 dark:hover:bg-[#1E2642] flex items-center justify-center cursor-pointer"
                title="Remove Formatting"
              >
                <Eraser className="w-3 h-3" />
              </button>
            </div>
            <textarea
              ref={descTextareaRef}
              rows={4}
              value={formDescription}
              onChange={(e) => setFormDescription(e.target.value)}
              placeholder="Describe cruise experience, routes, on-board dining and entertainment..."
              className="w-full rounded-b-xl border-x border-b border-[#E2E8F0] dark:border-[#26304D] bg-white dark:bg-[#151B2E] p-3 text-[13px] text-[#0F172A] dark:text-white focus:outline-hidden resize-y font-mono leading-relaxed"
            />
          </div>

          {/* Image Upload Box */}
          <div>
            <label className="block text-[12.5px] font-semibold text-[#1E293B] dark:text-[#E2E8F0] mb-1.5">
              Image
            </label>
            <div className="rounded-xl border border-dashed border-[#CBD5E1] dark:border-[#334155] p-4 flex items-center gap-4 bg-[#F8FAFC]/50 dark:bg-[#111629]/30">
              {/* Square Image preview */}
              <div className="w-16 h-16 rounded-xl object-cover border border-[#E2E8F0] dark:border-[#26304D] bg-slate-100 dark:bg-[#151B2E] flex items-center justify-center overflow-hidden shrink-0 shadow-2xs font-bold text-[#5B46F6]">
                {formImageUrl ? (
                  <img
                    src={resolveCrmImageUrl(formImageUrl) || formImageUrl}
                    alt="Cruise preview"
                    onError={(e) => handleImageFallbackError(e)}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <Ship className="w-7 h-7 text-[#94A3B8]" />
                )}
              </div>

              {/* Right details */}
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
                      className="text-[12px] font-semibold text-rose-500 hover:underline cursor-pointer"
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

          {/* Dynamic Room Types Section */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <label className="block text-[12.5px] font-semibold text-[#1E293B] dark:text-[#E2E8F0]">
                Room types
              </label>
              <button
                type="button"
                onClick={handleAddRoomType}
                className="bg-[#5B46F6] text-white rounded-full px-3 py-1 text-[11.5px] font-semibold inline-flex items-center gap-1 hover:bg-[#4F46E5] transition cursor-pointer"
              >
                <Plus className="w-3 h-3" />
                <span>Add room type</span>
              </button>
            </div>

            {formRoomTypes.length === 0 ? (
              <div className="rounded-xl border border-dashed border-[#CBD5E1] dark:border-[#334155] p-5 text-center text-[#94A3B8] text-[12.5px]">
                No room types added yet.
              </div>
            ) : (
              <div className="space-y-3">
                {formRoomTypes.map((rt) => (
                  <div
                    key={rt.id}
                    className="rounded-xl border border-[#E2E8F0] dark:border-[#26304D] p-3.5 space-y-2.5 bg-slate-50/50 dark:bg-[#111629]/40"
                  >
                    <div className="flex items-center gap-2">
                      <div className="w-7 h-7 rounded-lg bg-[#EEF2FF] dark:bg-[#1E2548] text-[#5B46F6] flex items-center justify-center shrink-0">
                        <BedDouble className="w-3.5 h-3.5" />
                      </div>
                      <input
                        type="text"
                        value={rt.name}
                        onChange={(e) => handleUpdateRoomType(rt.id, { name: e.target.value })}
                        placeholder="Cabin Category (e.g. Balcony Suite)"
                        className="flex-1 h-9 rounded-lg border border-[#E2E8F0] dark:border-[#26304D] bg-white dark:bg-[#151B2E] px-2.5 text-[12.5px] text-[#0F172A] dark:text-white focus:border-[#5B46F6] outline-hidden font-medium"
                      />
                      <div className="flex items-center gap-1">
                        <span className="text-[12px] text-[#64748B] font-semibold">₹</span>
                        <input
                          type="number"
                          value={rt.price || 0}
                          onChange={(e) => handleUpdateRoomType(rt.id, { price: parseFloat(e.target.value) || 0 })}
                          placeholder="Price"
                          className="w-24 h-9 rounded-lg border border-[#E2E8F0] dark:border-[#26304D] bg-white dark:bg-[#151B2E] px-2 text-[12.5px] text-[#0F172A] dark:text-white focus:border-[#5B46F6] outline-hidden"
                        />
                      </div>
                      <button
                        type="button"
                        onClick={() => handleDeleteRoomType(rt.id)}
                        className="w-7 h-7 rounded-lg text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/40 flex items-center justify-center transition cursor-pointer"
                        title="Delete Room Type"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <input
                      type="text"
                      value={rt.description || ''}
                      onChange={(e) => handleUpdateRoomType(rt.id, { description: e.target.value })}
                      placeholder="Cabin details (e.g. Private balcony, ocean view, queen bed)..."
                      className="w-full h-8 rounded-lg border border-[#E2E8F0] dark:border-[#26304D] bg-white dark:bg-[#151B2E] px-2.5 text-[12px] text-[#0F172A] dark:text-white focus:border-[#5B46F6] outline-hidden"
                    />
                  </div>
                ))}
              </div>
            )}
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
                <h3 className="text-[15px] font-bold text-[#0F172A] dark:text-white">Delete Cruise</h3>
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

export default CruisesPage;
