import React, { useState, useMemo, useRef } from 'react';
import { Navigate } from 'react-router-dom';
import {
  Plus,
  Search,
  Plane,
  X,
  ChevronLeft,
  ChevronRight,
  Pencil,
  Trash2,
  CheckCircle2,
  RotateCw,
} from 'lucide-react';
import { useQuotation } from '@/context/QuotationContext';
import { MasterAirline } from '@/types/quotation';
import { MasterEditDrawer } from '@/components/masters/MasterEditDrawer';
import {
  cleanAirlineName,
  findDuplicateMasterAirline,
  resolveAirlineBrandMeta,
  resolveAirlineDefaultLogoUrl,
} from '@/data/masterAirlines';
import { prepareUltraHdImageDataUrl } from '@/lib/imageUploadHd';
import { resolveCrmImageUrl } from '@/utils/crmImageRegistry';

export const AirlinesPage: React.FC = () => {
  const { authUser, masterAirlines, addAirline, updateAirline, deleteAirline } = useQuotation();

  // Role Gate: Agency Admin Only -> redirect to /dashboard
  const isAdmin = authUser?.role === 'Agency Admin' || authUser?.role === 'Company Admin' || (authUser?.role as any) === 'admin';
  if (!isAdmin) {
    return <Navigate to="/dashboard" replace state={{ accessDenied: true }} />;
  }

  const [searchQuery, setSearchQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(50);

  // Drawer & Edit State
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [drawerMode, setDrawerMode] = useState<'add' | 'edit'>('add');
  const [editingAirline, setEditingAirline] = useState<MasterAirline | null>(null);

  // Form Fields
  const [formName, setFormName] = useState('');
  const [formIataCode, setFormIataCode] = useState('');
  const [formBrandColor, setFormBrandColor] = useState('#1D4ED8');
  const [formLogoUrl, setFormLogoUrl] = useState('');

  const fileInputRef = useRef<HTMLInputElement>(null);

  // Delete State
  const [deleteTarget, setDeleteTarget] = useState<MasterAirline | null>(null);
  const [brokenLogoIds, setBrokenLogoIds] = useState<Record<string, boolean>>({});
  const [previewLogoFailed, setPreviewLogoFailed] = useState(false);

  // Toast
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const filteredAirlines = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    const list = masterAirlines.filter((a) => {
      if (!q) return true;
      const matchName = a.name.toLowerCase().includes(q);
      const matchCode = a.iataCode?.toLowerCase().includes(q);
      return matchName || matchCode;
    });
    return [...list].sort((a, b) => a.name.localeCompare(b.name));
  }, [masterAirlines, searchQuery]);

  const totalPages = Math.ceil(filteredAirlines.length / rowsPerPage) || 1;
  const validPage = Math.min(currentPage, totalPages);
  const paginatedAirlines = useMemo(() => {
    const start = (validPage - 1) * rowsPerPage;
    return filteredAirlines.slice(start, start + rowsPerPage);
  }, [filteredAirlines, validPage, rowsPerPage]);

  const rangeStart = filteredAirlines.length === 0 ? 0 : (validPage - 1) * rowsPerPage + 1;
  const rangeEnd = Math.min(validPage * rowsPerPage, filteredAirlines.length);

  const handleOpenAdd = () => {
    setDrawerMode('add');
    setEditingAirline(null);
    setFormName('');
    setFormIataCode('');
    setFormBrandColor('#1D4ED8');
    setFormLogoUrl('');
    setPreviewLogoFailed(false);
    setIsDrawerOpen(true);
  };

  const handleOpenEdit = (airline: MasterAirline) => {
    const meta = resolveAirlineBrandMeta(airline.name, masterAirlines);
    setDrawerMode('edit');
    setEditingAirline(airline);
    setFormName(airline.name);
    setFormIataCode(airline.iataCode || meta.iataCode);
    setFormBrandColor(airline.brandColor || meta.brandColor);
    setFormLogoUrl(airline.logoUrl || airline.imageUrl || meta.logoUrl || '');
    setPreviewLogoFailed(false);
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
        setPreviewLogoFailed(false);
        setFormLogoUrl(dataUrl);
      });
    }
  };

  const handleSaveAirline = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formName.trim()) return;

    const cleanCode =
      formIataCode.trim().toUpperCase().slice(0, 3) ||
      formName.trim().replace(/[^A-Za-z0-9]/g, '').slice(0, 2).toUpperCase();

    const canonicalName = cleanAirlineName(formName.trim());
    const payload = {
      name: canonicalName,
      iataCode: cleanCode,
      brandColor: formBrandColor || '#1D4ED8',
      logoUrl: formLogoUrl || undefined,
      imageUrl: formLogoUrl || undefined,
    };

    if (drawerMode === 'add') {
      const existingDup = findDuplicateMasterAirline(payload, masterAirlines);
      const saved = addAirline(payload);
      showToast(
        existingDup
          ? `Merged with existing airline "${saved.name}" (${saved.iataCode || cleanCode})`
          : `Airline "${saved.name}" added successfully`
      );
    } else if (editingAirline) {
      updateAirline(editingAirline.id, payload);
      showToast(`Airline "${canonicalName}" updated successfully`);
    }

    setIsDrawerOpen(false);
  };

  const handleDeleteConfirm = () => {
    if (!deleteTarget) return;
    deleteAirline(deleteTarget.id);
    showToast(`Airline "${deleteTarget.name}" deleted`);
    setDeleteTarget(null);
  };

  // Helper to extract initials for monogram
  const getInitials = (name: string, code?: string) => {
    if (code) return code;
    const parts = name.split(' ').filter(Boolean);
    if (parts.length >= 2) return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
    return name.slice(0, 2).toUpperCase();
  };

  return (
    <div className="bg-[#F4F6FB] dark:bg-[#0E1324] min-h-[calc(100vh-56px)] p-6 space-y-5 text-left">
      {/* Toast Notification */}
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
            Airlines
          </h1>
          <p className="text-[13px] text-[#64748B] dark:text-[#8E98B8] mt-0.5">
            Carriers used in the flight sections of your quotations.
          </p>
        </div>

        <button
          type="button"
          onClick={handleOpenAdd}
          className="bg-gradient-to-r from-[#5B46F6] to-[#4F6EF7] hover:opacity-95 text-white rounded-full px-5 py-2 text-[13px] font-semibold flex items-center gap-1.5 shadow-sm cursor-pointer transition"
        >
          <Plus className="w-4 h-4" />
          <span>Add airline</span>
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
            placeholder="Search airlines"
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
          {filteredAirlines.length === 0
            ? '0 airlines'
            : `Showing ${rangeStart}–${rangeEnd} of ${filteredAirlines.length} airlines`}
        </div>
      </div>

      {/* Indigo-Header Table: AIRLINE | IATA CODE | CREATED | ACTIONS */}
      <div className="bg-white dark:bg-[#151B2E] rounded-2xl border border-[#E2E8F0] dark:border-[#232C47] shadow-sm overflow-x-auto">
        {/* Table Header Row */}
        <div className="min-w-[640px] bg-gradient-to-r from-[#5B46F6] to-[#6366F1] px-6 py-3.5 grid grid-cols-12 gap-3 text-[11px] font-bold uppercase tracking-wider text-white text-left items-center">
          <div className="col-span-6">AIRLINE</div>
          <div className="col-span-2">IATA CODE</div>
          <div className="col-span-2">CREATED</div>
          <div className="col-span-2 text-right">ACTIONS</div>
        </div>

        {/* Table Rows */}
        <div className="divide-y divide-[#F1F5F9] dark:divide-[#232C47] text-[13px]">
          {paginatedAirlines.length === 0 ? (
            <div className="py-14 text-center text-[#64748B] dark:text-[#8E98B8]">
              <Plane className="w-10 h-10 mx-auto text-[#94A3B8] mb-2 opacity-50" />
              <p className="text-[14px] font-medium">No airlines found</p>
            </div>
          ) : (
            paginatedAirlines.map((airline) => {
              const meta = resolveAirlineBrandMeta(airline.name, masterAirlines);
              const rawImg = airline.logoUrl || airline.imageUrl;
              const imageSrc = rawImg ? resolveCrmImageUrl(rawImg) || rawImg : undefined;
              const showImage = Boolean(imageSrc && !brokenLogoIds[airline.id]);
              const code = airline.iataCode || meta.iataCode || getInitials(airline.name);
              const accentColor = airline.brandColor || meta.brandColor;

              return (
                <div
                  key={airline.id}
                  className="px-6 py-3.5 grid grid-cols-12 gap-3 min-w-[640px] items-center hover:bg-slate-50/70 dark:hover:bg-white/[0.02] transition-colors"
                >
                  {/* AIRLINE */}
                  <div className="col-span-6 flex items-center gap-3 min-w-0">
                    <div
                      style={!showImage ? { backgroundColor: accentColor } : undefined}
                      className={`w-11 h-11 rounded-xl border border-slate-200/90 dark:border-slate-700/80 flex items-center justify-center overflow-hidden font-mono font-bold text-[11px] shrink-0 shadow-2xs ${
                        showImage ? 'bg-white p-1.5' : 'text-white'
                      }`}
                    >
                      {showImage ? (
                        <img
                          src={imageSrc}
                          alt={airline.name}
                          onError={() =>
                            setBrokenLogoIds((prev) =>
                              prev[airline.id] ? prev : { ...prev, [airline.id]: true }
                            )
                          }
                          className="w-full h-full object-contain"
                        />
                      ) : (
                        <span>{code}</span>
                      )}
                    </div>
                    <span className="text-[13.5px] font-bold text-[#0F172A] dark:text-white truncate">
                      {airline.name}
                    </span>
                  </div>

                  {/* IATA CODE */}
                  <div className="col-span-2">
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-[#EEF2FF] dark:bg-[#1E2548] text-[#4338CA] dark:text-[#A5B4FC] font-mono text-[11.5px] font-bold tracking-wide">
                      {code}
                    </span>
                  </div>

                  {/* CREATED */}
                  <div className="col-span-2 text-[#64748B] dark:text-[#8E98B8] text-[12.5px]">
                    {airline.createdAt}
                  </div>

                  {/* ACTIONS */}
                  <div className="col-span-2 flex items-center justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => handleOpenEdit(airline)}
                      className="w-8 h-8 rounded-lg bg-[#EEF2FF] dark:bg-[#1E2548] text-[#5B46F6] dark:text-[#818CF8] hover:bg-[#5B46F6] hover:text-white flex items-center justify-center transition cursor-pointer"
                      title="Edit airline"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(airline)}
                      className="w-8 h-8 rounded-lg bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400 hover:bg-rose-600 hover:text-white flex items-center justify-center transition cursor-pointer"
                      title="Delete airline"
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

      {/* Slide-over Drawer for Add / Edit */}
      <MasterEditDrawer
        isOpen={isDrawerOpen}
        onClose={() => setIsDrawerOpen(false)}
        title={drawerMode === 'edit' ? 'Edit airline' : 'Add airline'}
        subtitle="Airlines appear in flight sections of quotations."
        onSubmit={handleSaveAirline}
        submitLabel={drawerMode === 'edit' ? 'Update' : 'Save'}
        maxWidth="max-w-[440px]"
      >
        <div className="space-y-4">
          {/* Airline Name & IATA Code */}
          <div className="grid grid-cols-3 gap-3">
            <div className="col-span-2">
              <label className="block text-[12.5px] font-semibold text-[#1E293B] dark:text-[#E2E8F0] mb-1.5">
                Airline name <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                required
                value={formName}
                onChange={(e) => setFormName(e.target.value)}
                placeholder="e.g. IndiGo"
                className="w-full h-10 rounded-xl border border-[#E2E8F0] dark:border-[#26304D] bg-white dark:bg-[#111629] px-3.5 text-[13px] text-[#0F172A] dark:text-white placeholder:text-[#94A3B8] focus:border-[#5B46F6] outline-hidden"
              />
            </div>

            <div>
              <label className="block text-[12.5px] font-semibold text-[#1E293B] dark:text-[#E2E8F0] mb-1.5">
                IATA Code
              </label>
              <input
                type="text"
                maxLength={3}
                value={formIataCode}
                onChange={(e) => setFormIataCode(e.target.value.toUpperCase())}
                placeholder="e.g. 6E"
                className="w-full h-10 rounded-xl border border-[#E2E8F0] dark:border-[#26304D] bg-white dark:bg-[#111629] px-3 text-[13px] font-mono uppercase text-[#0F172A] dark:text-white placeholder:text-[#94A3B8] focus:border-[#5B46F6] outline-hidden"
              />
            </div>
          </div>

          {/* Brand Emblem Accent */}
          <div>
            <label className="block text-[12.5px] font-semibold text-[#1E293B] dark:text-[#E2E8F0] mb-1.5">
              Brand Accent Color
            </label>
            <div className="flex items-center gap-2">
              {['#1E3A8A', '#1D4ED8', '#DC2626', '#B91C1C', '#EA580C', '#0F766E', '#6D28D9', '#B45309'].map(
                (colorHex) => (
                  <button
                    key={colorHex}
                    type="button"
                    onClick={() => setFormBrandColor(colorHex)}
                    style={{ backgroundColor: colorHex }}
                    className={`w-6 h-6 rounded-full cursor-pointer transition-transform ${
                      formBrandColor === colorHex
                        ? 'ring-2 ring-offset-2 ring-[#5B46F6] scale-110'
                        : 'opacity-80 hover:opacity-100'
                    }`}
                    title={colorHex}
                  />
                )
              )}
              <input
                type="color"
                value={formBrandColor}
                onChange={(e) => setFormBrandColor(e.target.value)}
                className="ml-1 w-8 h-7 rounded cursor-pointer border-0 bg-transparent"
              />
            </div>
          </div>

          {/* Logo Upload Box */}
          <div>
            <label className="block text-[12.5px] font-semibold text-[#1E293B] dark:text-[#E2E8F0] mb-1.5">
              Logo
            </label>
            <div className="rounded-xl border border-dashed border-[#CBD5E1] dark:border-[#334155] p-4 flex items-center gap-4 bg-[#F8FAFC]/50 dark:bg-[#111629]/30">
              {/* Rounded emblem tile preview */}
              <div
                style={!formLogoUrl || previewLogoFailed ? { backgroundColor: formBrandColor || '#1D4ED8' } : undefined}
                className={`w-16 h-16 rounded-2xl border border-slate-200/90 dark:border-slate-700/80 flex items-center justify-center overflow-hidden shrink-0 shadow-2xs font-mono font-bold ${
                  formLogoUrl && !previewLogoFailed ? 'bg-white p-1.5 text-[#5B46F6]' : 'text-white text-[16px]'
                }`}
              >
                {formLogoUrl && !previewLogoFailed ? (
                  <img
                    src={resolveCrmImageUrl(formLogoUrl) || formLogoUrl}
                    alt="Logo preview"
                    onError={() => setPreviewLogoFailed(true)}
                    className="w-full h-full object-contain"
                  />
                ) : formIataCode || formName ? (
                  <span>
                    {(formIataCode || formName.slice(0, 2)).toUpperCase()}
                  </span>
                ) : (
                  <Plane className="w-7 h-7 text-white/80" />
                )}
              </div>

              {/* Right details */}
              <div className="flex-1 min-w-0">
                <span className="text-[13px] font-semibold text-[#0F172A] dark:text-white block">
                  Current image
                </span>
                <div className="flex flex-wrap items-center gap-2 mt-1">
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
                  {(() => {
                    const defaultUrl = resolveAirlineDefaultLogoUrl(formName, formIataCode);
                    if (defaultUrl && formLogoUrl !== defaultUrl) {
                      return (
                        <button
                          type="button"
                          onClick={() => {
                            setPreviewLogoFailed(false);
                            setFormLogoUrl(defaultUrl);
                          }}
                          className="text-[12px] font-semibold text-[#5B46F6] dark:text-[#818CF8] hover:underline cursor-pointer"
                        >
                          Reset default
                        </button>
                      );
                    }
                    return null;
                  })()}
                  {formLogoUrl && (
                    <button
                      type="button"
                      onClick={() => setFormLogoUrl('')}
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
                <h3 className="text-[15px] font-bold text-[#0F172A] dark:text-white">Delete Airline</h3>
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

export default AirlinesPage;
