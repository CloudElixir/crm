import React, { useMemo, useRef, useState } from 'react';
import { Navigate } from 'react-router-dom';
import {
  ArrowDown,
  ArrowUp,
  CheckCircle2,
  Eye,
  EyeOff,
  Pencil,
  Plus,
  RotateCcw,
  Search,
  Star,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { useQuotation } from '@/context/QuotationContext';
import { useAuth } from '@/context/AuthContext';
import { MasterEditDrawer } from '@/components/masters/MasterEditDrawer';
import { prepareUltraHdImageDataUrl } from '@/lib/imageUploadHd';
import { GuestReview } from '@/types/quotation';
import { handleImageFallbackError, resolveCrmImageUrl } from '@/utils/crmImageRegistry';

function getInitials(name: string): string {
  const parts = (name || '').trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'SH';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export const GuestReviewsPage: React.FC = () => {
  const {
    guestReviews,
    addGuestReview,
    updateGuestReview,
    deleteGuestReview,
    toggleGuestReviewInPdf,
    moveGuestReview,
    resetDefaultGuestReviews,
  } = useQuotation();
  const { isAdmin, hasPermission } = useAuth();

  const canView =
    isAdmin ||
    hasPermission('master_guest_review_list') ||
    hasPermission('master_testimonial_view');
  const canCreate = isAdmin || hasPermission('master_guest_review_create');
  const canEdit = isAdmin || hasPermission('master_guest_review_edit');
  const canDelete = isAdmin || hasPermission('master_guest_review_delete');

  const [searchQuery, setSearchQuery] = useState('');
  const [pdfFilter, setPdfFilter] = useState<'ALL' | 'IN_PDF' | 'HIDDEN'>('ALL');
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<GuestReview | null>(null);

  // Add / Edit drawer state
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [drawerMode, setDrawerMode] = useState<'add' | 'edit'>('add');
  const [editingReview, setEditingReview] = useState<GuestReview | null>(null);

  const [formName, setFormName] = useState('');
  const [formTripTag, setFormTripTag] = useState('');
  const [formQuote, setFormQuote] = useState('');
  const [formRating, setFormRating] = useState<number>(5);
  const [formAvatarUrl, setFormAvatarUrl] = useState('');
  const [formShowInPdf, setFormShowInPdf] = useState<boolean>(true);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const orderedReviews = useMemo(
    () =>
      guestReviews
        .slice()
        .sort((a, b) => (a.sortOrder ?? 999) - (b.sortOrder ?? 999)),
    [guestReviews]
  );

  const pdfSelectedIds = useMemo(() => {
    return new Set(
      orderedReviews
        .filter((r) => r.showInPdf !== false)
        .slice(0, 6)
        .map((r) => r.id)
    );
  }, [orderedReviews]);

  const totalEnabledForPdf = useMemo(
    () => orderedReviews.filter((r) => r.showInPdf !== false).length,
    [orderedReviews]
  );

  const filteredReviews = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return orderedReviews.filter((r) => {
      if (pdfFilter === 'IN_PDF' && r.showInPdf === false) return false;
      if (pdfFilter === 'HIDDEN' && r.showInPdf !== false) return false;
      if (!q) return true;
      return (
        r.name.toLowerCase().includes(q) ||
        r.tripTag.toLowerCase().includes(q) ||
        r.quote.toLowerCase().includes(q)
      );
    });
  }, [orderedReviews, searchQuery, pdfFilter]);

  if (!canView) {
    return <Navigate to="/dashboard" replace state={{ accessDenied: true }} />;
  }

  const handleOpenAdd = () => {
    setDrawerMode('add');
    setEditingReview(null);
    setFormName('');
    setFormTripTag('KERALA & BACKWATERS');
    setFormQuote('');
    setFormRating(5);
    setFormAvatarUrl('');
    setFormShowInPdf(true);
    setIsDrawerOpen(true);
  };

  const handleOpenEdit = (review: GuestReview) => {
    setDrawerMode('edit');
    setEditingReview(review);
    setFormName(review.name);
    setFormTripTag(review.tripTag);
    setFormQuote(review.quote);
    setFormRating(review.rating || 5);
    setFormAvatarUrl(review.avatarUrl || '');
    setFormShowInPdf(review.showInPdf !== false);
    setIsDrawerOpen(true);
  };

  const handleAvatarUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    void prepareUltraHdImageDataUrl(file).then((dataUrl) => {
      setFormAvatarUrl(dataUrl);
    });
    e.target.value = '';
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formName.trim() || !formQuote.trim()) return;

    const payload = {
      name: formName.trim(),
      tripTag: (formTripTag.trim() || 'BESPOKE HOLIDAY').toUpperCase(),
      quote: formQuote.trim(),
      rating: Math.min(5, Math.max(1, formRating || 5)),
      avatarUrl: formAvatarUrl.trim() || undefined,
      showInPdf: formShowInPdf,
    };

    if (drawerMode === 'add') {
      addGuestReview(payload);
      showToast(`Added guest review from "${payload.name}"`);
    } else if (editingReview) {
      updateGuestReview(editingReview.id, payload);
      showToast(`Updated guest review from "${payload.name}"`);
    }
    setIsDrawerOpen(false);
  };

  return (
    <div className="bg-[#F4F6FB] dark:bg-[#0E1324] min-h-[calc(100vh-56px)] p-6 space-y-5 transition-colors">
      {/* Header Row */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-[22px] font-bold text-[#0F172A] dark:text-white tracking-tight inline-flex items-center gap-2">
            <Star className="w-5 h-5 text-amber-500 fill-amber-500" />
            <span>Guest Reviews</span>
          </h1>
          <p className="text-[13px] text-[#64748B] dark:text-[#8E98B8] mt-0.5">
            Curate verified traveller testimonials displayed on the{' '}
            <strong className="text-[#0F172A] dark:text-white">
              REAL GUEST EXPERIENCES — Guest Reviews
            </strong>{' '}
            page of every Skyra Holidays Quotation PDF.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {canEdit && (
            <button
              type="button"
              onClick={() => {
                resetDefaultGuestReviews();
                showToast('Restored default 6 verified Skyra Holidays guest reviews');
              }}
              className="px-3.5 py-2 rounded-xl border border-[#E2E8F0] dark:border-[#26304D] bg-white dark:bg-[#151B2E] hover:bg-slate-50 dark:hover:bg-[#1E2640] text-[#334155] dark:text-slate-200 text-[12.5px] font-semibold inline-flex items-center gap-1.5 cursor-pointer transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Restore 6 Defaults</span>
            </button>
          )}
          {canCreate && (
            <button
              type="button"
              onClick={handleOpenAdd}
              className="bg-[#5B46F6] hover:bg-[#4F46E5] text-white text-[13px] font-semibold px-4 py-2 rounded-xl shadow-sm inline-flex items-center gap-1.5 cursor-pointer transition-colors"
            >
              <Plus className="w-4 h-4" />
              <span>Add Guest Review</span>
            </button>
          )}
        </div>
      </div>

      {/* PDF Brochure Selection Info + Search & Filter Bar */}
      <div className="bg-white dark:bg-[#151B2E] rounded-2xl border border-[#E2E8F0] dark:border-[#232C47] p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-800/50 text-[12px] font-bold text-[#1D63B8] dark:text-blue-300">
            <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
            <span>
              {Math.min(6, totalEnabledForPdf)} of 6 PDF Brochure Slots Active
            </span>
          </span>
          {totalEnabledForPdf > 6 && (
            <span className="text-[11.5px] font-medium text-amber-700 dark:text-amber-300">
              Top 6 toggled reviews by order appear on the single PDF page.
            </span>
          )}
          {totalEnabledForPdf === 0 && (
            <span className="text-[11.5px] font-medium text-rose-600 dark:text-rose-400">
              All reviews are currently hidden — the Guest Reviews page will be omitted from the PDF.
            </span>
          )}
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
          <div className="relative">
            <Search className="w-4 h-4 text-[#94A3B8] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search guest, destination tag, or quote..."
              className="w-full sm:w-64 pl-9 pr-3 py-1.5 rounded-xl border border-[#E2E8F0] dark:border-[#26304D] bg-[#F8FAFC] dark:bg-[#111629] text-[12.5px] text-[#0F172A] dark:text-white placeholder:text-[#94A3B8] focus:outline-none focus:ring-2 focus:ring-[#5B46F6]"
            />
          </div>

          <div className="inline-flex rounded-xl border border-[#E2E8F0] dark:border-[#26304D] bg-[#F8FAFC] dark:bg-[#111629] p-0.5 text-[12px] font-semibold">
            {(
              [
                ['ALL', `All (${orderedReviews.length})`],
                ['IN_PDF', `In PDF (${totalEnabledForPdf})`],
                ['HIDDEN', `Hidden (${orderedReviews.length - totalEnabledForPdf})`],
              ] as const
            ).map(([val, label]) => (
              <button
                key={val}
                type="button"
                onClick={() => setPdfFilter(val)}
                className={`px-3 py-1 rounded-lg transition-colors cursor-pointer ${
                  pdfFilter === val
                    ? 'bg-white dark:bg-[#1C233B] text-[#5B46F6] dark:text-indigo-300 shadow-sm'
                    : 'text-[#64748B] dark:text-[#8E98B8] hover:text-[#0F172A] dark:hover:text-white'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Cards Grid */}
      {filteredReviews.length === 0 ? (
        <div className="bg-white dark:bg-[#151B2E] rounded-2xl border border-[#E2E8F0] dark:border-[#232C47] p-12 text-center">
          <Star className="w-9 h-9 text-[#CBD5E1] mx-auto mb-2" />
          <p className="text-[14px] font-semibold text-[#0F172A] dark:text-white">
            No matching guest reviews found
          </p>
          <p className="text-[12.5px] text-[#64748B] dark:text-[#8E98B8] mt-1">
            Add a new review or reset filters to manage brochure testimonials.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filteredReviews.map((review) => {
            const globalIdx = orderedReviews.findIndex((r) => r.id === review.id);
            const isRenderedOnPdf = pdfSelectedIds.has(review.id);
            return (
              <div
                key={review.id}
                className={`rounded-2xl border p-5 flex flex-col justify-between transition-all bg-white dark:bg-[#151B2E] ${
                  isRenderedOnPdf
                    ? 'border-[#BFDBFE] dark:border-[#2E3C66] shadow-sm'
                    : 'border-[#E2E8F0] dark:border-[#232C47] opacity-85'
                }`}
              >
                <div>
                  {/* Top Control Row: Order + PDF Badge */}
                  <div className="flex items-center justify-between gap-2 pb-3 mb-3 border-b border-[#F1F5F9] dark:border-[#232C47]">
                    <div className="flex items-center gap-1.5">
                      <span className="px-2 py-0.5 rounded-md bg-slate-100 dark:bg-[#1E2640] text-[#0F172A] dark:text-white text-[11px] font-bold tabular-nums">
                        #{globalIdx + 1}
                      </span>
                      {canEdit && (
                        <>
                          <button
                            type="button"
                            disabled={globalIdx <= 0}
                            onClick={() => moveGuestReview(review.id, 'up')}
                            title="Move Earlier"
                            className="p-1 rounded-md border border-[#E2E8F0] dark:border-[#26304D] text-[#64748B] hover:text-[#0F172A] dark:hover:text-white disabled:opacity-35 cursor-pointer disabled:cursor-not-allowed"
                          >
                            <ArrowUp className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            disabled={globalIdx >= orderedReviews.length - 1}
                            onClick={() => moveGuestReview(review.id, 'down')}
                            title="Move Later"
                            className="p-1 rounded-md border border-[#E2E8F0] dark:border-[#26304D] text-[#64748B] hover:text-[#0F172A] dark:hover:text-white disabled:opacity-35 cursor-pointer disabled:cursor-not-allowed"
                          >
                            <ArrowDown className="w-3.5 h-3.5" />
                          </button>
                        </>
                      )}
                    </div>

                    <button
                      type="button"
                      disabled={!canEdit}
                      onClick={() => {
                        toggleGuestReviewInPdf(review.id);
                        showToast(
                          review.showInPdf !== false
                            ? `Hidden "${review.name}" from PDF`
                            : `Enabled "${review.name}" for PDF brochure`
                        );
                      }}
                      className={`px-2.5 py-1 rounded-full text-[11px] font-bold inline-flex items-center gap-1 transition-colors cursor-pointer ${
                        review.showInPdf !== false
                          ? isRenderedOnPdf
                            ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800/50'
                            : 'bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-800/50'
                          : 'bg-slate-100 dark:bg-[#1E2640] text-[#64748B] dark:text-[#8E98B8] border border-[#E2E8F0] dark:border-[#26304D]'
                      }`}
                    >
                      {review.showInPdf !== false ? (
                        <>
                          <Eye className="w-3 h-3" />
                          <span>{isRenderedOnPdf ? 'Shown on PDF' : 'Queued (>6)'}</span>
                        </>
                      ) : (
                        <>
                          <EyeOff className="w-3 h-3" />
                          <span>Hidden</span>
                        </>
                      )}
                    </button>
                  </div>

                  {/* Rating & Trip Tag */}
                  <div className="flex items-center justify-between gap-2 mb-2.5">
                    <span className="text-[13px] tracking-wider text-[#F59E0B]">
                      {'★'.repeat(Math.min(5, Math.max(1, review.rating || 5)))}
                    </span>
                    <span className="text-[9px] font-extrabold tracking-[0.16em] text-[#1D63B8] dark:text-blue-400 uppercase text-right">
                      {review.tripTag}
                    </span>
                  </div>

                  {/* Quote */}
                  <p className="font-serif italic text-[12.5px] leading-[1.62] text-[#1E293B] dark:text-slate-200">
                    "{review.quote}"
                  </p>
                </div>

                {/* Reviewer Footer & Edit/Delete Actions */}
                <div className="mt-4 pt-3 border-t border-[#F1F5F9] dark:border-[#232C47] flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5 min-w-0">
                    {review.avatarUrl ? (
                      <img
                        src={resolveCrmImageUrl(review.avatarUrl) || review.avatarUrl}
                        alt={review.name}
                        onError={(e) => handleImageFallbackError(e)}
                        className="w-8 h-8 rounded-full object-cover ring-1 ring-[#CBD5E1] shrink-0"
                      />
                    ) : (
                      <div className="w-8 h-8 rounded-full bg-[#EFF6FF] dark:bg-[#1E2A4A] text-[#1D63B8] dark:text-blue-300 ring-1 ring-[#CBD5E1] dark:ring-[#334155] flex items-center justify-center text-[11px] font-extrabold shrink-0">
                        {getInitials(review.name)}
                      </div>
                    )}
                    <div className="min-w-0 leading-tight">
                      <p className="text-[12px] font-extrabold text-[#0B2545] dark:text-white truncate">
                        {review.name}
                      </p>
                      <p className="text-[10px] font-medium text-[#64748B] dark:text-[#8E98B8]">
                        Verified traveller
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-1 shrink-0">
                    {canEdit && (
                      <button
                        type="button"
                        onClick={() => handleOpenEdit(review)}
                        className="p-1.5 rounded-lg text-[#64748B] hover:text-[#5B46F6] hover:bg-indigo-50 dark:hover:bg-indigo-950/40 cursor-pointer"
                        title="Edit Review"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                    )}
                    {canDelete && (
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(review)}
                        className="p-1.5 rounded-lg text-[#64748B] hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 cursor-pointer"
                        title="Delete Review"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Add / Edit Guest Review Drawer */}
      <MasterEditDrawer
        isOpen={isDrawerOpen}
        onClose={() => setIsDrawerOpen(false)}
        title={drawerMode === 'add' ? 'Add Guest Review' : 'Edit Guest Review'}
        subtitle="Displayed on Page 5 / REAL GUEST EXPERIENCES in Quotation PDFs"
        onSubmit={handleSave}
        submitLabel={drawerMode === 'add' ? 'Add Review' : 'Save Changes'}
      >
        <div className="space-y-4">
          <div>
            <label className="block text-[12px] font-semibold text-[#0F172A] dark:text-white mb-1.5">
              Traveller Name *
            </label>
            <input
              type="text"
              required
              value={formName}
              onChange={(e) => setFormName(e.target.value)}
              placeholder="e.g. Saisria"
              className="w-full rounded-xl border border-[#E2E8F0] dark:border-[#26304D] bg-white dark:bg-[#111629] px-3.5 py-2 text-[13px] text-[#0F172A] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#5B46F6]"
            />
          </div>

          <div>
            <label className="block text-[12px] font-semibold text-[#0F172A] dark:text-white mb-1.5">
              Trip / Destination Tag *
            </label>
            <input
              type="text"
              required
              value={formTripTag}
              onChange={(e) => setFormTripTag(e.target.value)}
              placeholder="e.g. THAILAND & PHUKET"
              className="w-full rounded-xl border border-[#E2E8F0] dark:border-[#26304D] bg-white dark:bg-[#111629] px-3.5 py-2 text-[13px] uppercase text-[#0F172A] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#5B46F6]"
            />
          </div>

          <div>
            <label className="block text-[12px] font-semibold text-[#0F172A] dark:text-white mb-1.5">
              Star Rating
            </label>
            <div className="flex items-center gap-1.5">
              {[1, 2, 3, 4, 5].map((starVal) => (
                <button
                  key={starVal}
                  type="button"
                  onClick={() => setFormRating(starVal)}
                  className="p-1 cursor-pointer"
                  aria-label={`Set ${starVal} stars`}
                >
                  <Star
                    className={`w-5 h-5 ${
                      starVal <= formRating
                        ? 'text-amber-500 fill-amber-500'
                        : 'text-slate-300 dark:text-slate-600'
                    }`}
                  />
                </button>
              ))}
              <span className="text-[12px] font-semibold text-[#64748B] ml-2">
                {formRating} / 5
              </span>
            </div>
          </div>

          <div>
            <label className="block text-[12px] font-semibold text-[#0F172A] dark:text-white mb-1.5">
              Guest Quote *
            </label>
            <textarea
              required
              rows={4}
              value={formQuote}
              onChange={(e) => setFormQuote(e.target.value)}
              placeholder="Enter verified guest review quote..."
              className="w-full rounded-xl border border-[#E2E8F0] dark:border-[#26304D] bg-white dark:bg-[#111629] px-3.5 py-2.5 text-[13px] text-[#0F172A] dark:text-white leading-relaxed focus:outline-none focus:ring-2 focus:ring-[#5B46F6]"
            />
          </div>

          <div>
            <label className="block text-[12px] font-semibold text-[#0F172A] dark:text-white mb-1.5">
              Traveller Photo <span className="text-[#94A3B8] font-normal">(optional)</span>
            </label>
            <div className="flex items-center gap-3">
              {formAvatarUrl ? (
                <img
                  src={resolveCrmImageUrl(formAvatarUrl) || formAvatarUrl}
                  alt={formName || 'Avatar'}
                  onError={(e) => handleImageFallbackError(e)}
                  className="w-11 h-11 rounded-full object-cover ring-1 ring-[#CBD5E1] shrink-0"
                />
              ) : (
                <div className="w-11 h-11 rounded-full bg-[#EFF6FF] text-[#1D63B8] ring-1 ring-[#CBD5E1] flex items-center justify-center text-[13px] font-extrabold shrink-0">
                  {getInitials(formName || 'SH')}
                </div>
              )}

              <div className="flex flex-wrap items-center gap-2">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/jpeg,image/jpg,image/png,image/webp"
                  className="hidden"
                  onChange={handleAvatarUpload}
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="px-3 py-1.5 rounded-lg border border-[#E2E8F0] dark:border-[#26304D] bg-white dark:bg-[#111629] text-[12px] font-semibold text-[#0F172A] dark:text-white inline-flex items-center gap-1.5 cursor-pointer hover:bg-slate-50"
                >
                  <Upload className="w-3.5 h-3.5 text-[#5B46F6]" />
                  <span>Upload Photo</span>
                </button>
                {formAvatarUrl && (
                  <button
                    type="button"
                    onClick={() => setFormAvatarUrl('')}
                    className="px-2.5 py-1.5 rounded-lg text-[12px] font-medium text-rose-600 hover:bg-rose-50 cursor-pointer inline-flex items-center gap-1"
                  >
                    <X className="w-3.5 h-3.5" />
                    <span>Remove</span>
                  </button>
                )}
              </div>
            </div>
          </div>

          <label className="flex items-center gap-2.5 pt-1 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={formShowInPdf}
              onChange={(e) => setFormShowInPdf(e.target.checked)}
              className="w-4 h-4 rounded border-[#CBD5E1] text-[#5B46F6] focus:ring-[#5B46F6]"
            />
            <span className="text-[12.5px] font-semibold text-[#0F172A] dark:text-white">
              Show this review in Quotation PDF brochure
            </span>
          </label>
        </div>
      </MasterEditDrawer>

      {/* Delete Confirmation Modal */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl bg-white dark:bg-[#151B2E] border border-[#E2E8F0] dark:border-[#232C47] p-6 shadow-2xl space-y-4">
            <h3 className="text-[16px] font-bold text-[#0F172A] dark:text-white">
              Delete Guest Review
            </h3>
            <p className="text-[13px] text-[#64748B] dark:text-[#8E98B8]">
              Are you sure you want to remove the review by{' '}
              <strong className="text-[#0F172A] dark:text-white">
                {deleteTarget.name}
              </strong>
              ?
            </p>
            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="px-4 py-2 rounded-xl border border-[#E2E8F0] dark:border-[#26304D] text-[13px] font-semibold text-[#334155] dark:text-slate-200 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  const name = deleteTarget.name;
                  deleteGuestReview(deleteTarget.id);
                  setDeleteTarget(null);
                  showToast(`Deleted guest review from "${name}"`);
                }}
                className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-[13px] font-semibold cursor-pointer"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Toast Banner */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 bg-[#0B2545] text-white px-4 py-2.5 rounded-xl shadow-xl text-[13px] font-semibold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          <span>{toastMessage}</span>
        </div>
      )}
    </div>
  );
};

export default GuestReviewsPage;
