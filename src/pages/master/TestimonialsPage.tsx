import React, { useState, useMemo, useRef } from 'react';
import { Navigate } from 'react-router-dom';
import {
  Plus,
  Search,
  MessageSquareQuote,
  X,
  ChevronLeft,
  ChevronRight,
  Pencil,
  Trash2,
  MapPin,
  CheckCircle2,
  RotateCw,
  Image as ImageIcon,
} from 'lucide-react';
import { useQuotation } from '@/context/QuotationContext';
import { MasterTestimonial } from '@/types/quotation';
import { MasterEditDrawer } from '@/components/masters/MasterEditDrawer';
import { handleImageFallbackError, resolveCrmImageUrl } from '@/utils/crmImageRegistry';

export const TestimonialsPage: React.FC = () => {
  const {
    authUser,
    masterTestimonials,
    addTestimonial,
    updateTestimonial,
    deleteTestimonial,
    masterDestinations,
  } = useQuotation();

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
  const [editingTestimonial, setEditingTestimonial] = useState<MasterTestimonial | null>(null);

  // Drawer Form fields
  const [formClientName, setFormClientName] = useState('');
  const [formDestination, setFormDestination] = useState('');
  const [formText, setFormText] = useState('');
  const [formPhoto, setFormPhoto] = useState('');
  const [formStatus, setFormStatus] = useState<'Active' | 'Inactive'>('Active');
  const [formVisible, setFormVisible] = useState(true);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Delete State
  const [deleteTarget, setDeleteTarget] = useState<MasterTestimonial | null>(null);

  // Toast
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  // Destinations list for quick select
  const destinationOptions = useMemo(() => {
    const set = new Set<string>();
    masterDestinations.forEach((d) => set.add(d.name));
    [
      'Phuket and Krabi',
      'Kashmir',
      'Andaman Island',
      'Assam',
      'Azerbaijan',
      'Dubai',
      'Goa',
      'Himachal',
      'Hong Kong',
      'Indonesia',
      'Karnataka',
      'Thailand',
      'Vietnam',
    ].forEach((d) => set.add(d));
    return Array.from(set).sort();
  }, [masterDestinations]);

  // Filtered Testimonials
  const filteredTestimonials = useMemo(() => {
    return masterTestimonials.filter((t) => {
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchClient = t.clientName.toLowerCase().includes(q);
        const matchDest = t.destination.toLowerCase().includes(q);
        const matchText = t.testimonialText.toLowerCase().includes(q);
        if (!matchClient && !matchDest && !matchText) return false;
      }
      return true;
    });
  }, [masterTestimonials, searchQuery]);

  // Pagination
  const totalPages = Math.ceil(filteredTestimonials.length / rowsPerPage) || 1;
  const validPage = Math.min(currentPage, totalPages);
  const paginatedTestimonials = useMemo(() => {
    const start = (validPage - 1) * rowsPerPage;
    return filteredTestimonials.slice(start, start + rowsPerPage);
  }, [filteredTestimonials, validPage, rowsPerPage]);

  const rangeStart = filteredTestimonials.length === 0 ? 0 : (validPage - 1) * rowsPerPage + 1;
  const rangeEnd = Math.min(validPage * rowsPerPage, filteredTestimonials.length);

  const handleOpenAdd = () => {
    setDrawerMode('add');
    setEditingTestimonial(null);
    setFormClientName('');
    setFormDestination(destinationOptions[0] || 'Phuket and Krabi');
    setFormText('');
    setFormPhoto('');
    setFormStatus('Active');
    setFormVisible(true);
    setIsDrawerOpen(true);
  };

  const handleOpenEdit = (t: MasterTestimonial) => {
    setDrawerMode('edit');
    setEditingTestimonial(t);
    setFormClientName(t.clientName);
    setFormDestination(t.destination);
    setFormText(t.testimonialText);
    setFormPhoto(t.imageUrl || t.clientPhoto || '');
    setFormStatus(t.status);
    setFormVisible(t.visible);
    setIsDrawerOpen(true);
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      if (typeof event.target?.result === 'string') {
        setFormPhoto(event.target.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSaveTestimonial = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formClientName.trim() || !formText.trim()) return;

    if (drawerMode === 'add') {
      addTestimonial({
        clientName: formClientName.trim(),
        destination: formDestination.trim() || 'General',
        testimonialText: formText.trim(),
        imageUrl: formPhoto.trim() || undefined,
        clientPhoto: formPhoto.trim() || undefined,
        status: formStatus,
        visible: formVisible,
      });
      showToast(`Testimonial from "${formClientName.trim()}" added successfully`);
    } else if (editingTestimonial) {
      updateTestimonial(editingTestimonial.id, {
        clientName: formClientName.trim(),
        destination: formDestination.trim() || 'General',
        testimonialText: formText.trim(),
        imageUrl: formPhoto.trim() || undefined,
        clientPhoto: formPhoto.trim() || undefined,
        status: formStatus,
        visible: formVisible,
      });
      showToast(`Testimonial from "${formClientName.trim()}" updated successfully`);
    }

    setIsDrawerOpen(false);
  };

  const handleDeleteConfirm = () => {
    if (!deleteTarget) return;
    deleteTestimonial(deleteTarget.id);
    showToast(`Testimonial from "${deleteTarget.clientName}" deleted`);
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
            Testimonials
          </h1>
          <p className="text-[13px] text-[#64748B] dark:text-[#8E98B8] mt-0.5">
            What your travellers say, shown on quotations and weblinks.
          </p>
        </div>

        <button
          type="button"
          onClick={handleOpenAdd}
          className="bg-[#5B46F6] hover:bg-[#4F46E5] text-white rounded-full px-5 py-2 text-[13px] font-semibold inline-flex items-center gap-1.5 shadow-xs cursor-pointer transition active:scale-95"
        >
          <Plus className="w-4 h-4" />
          <span>Add testimonial</span>
        </button>
      </div>

      {/* Filter Row */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="w-full sm:w-[270px] bg-white dark:bg-[#151B2E] border border-[#E2E8F0] dark:border-[#232C47] rounded-xl px-3.5 py-2 flex items-center gap-2 shadow-2xs">
          <Search className="w-4 h-4 text-[#94A3B8] shrink-0" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setCurrentPage(1);
            }}
            placeholder="Search client, destination or text"
            className="bg-transparent text-[13px] text-[#0F172A] dark:text-white placeholder:text-[#94A3B8] dark:placeholder:text-[#64748B] focus:outline-hidden w-full"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              className="text-[#94A3B8] hover:text-[#0F172A] dark:hover:text-white cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        <div className="text-[12.5px] font-medium text-[#64748B] dark:text-[#8E98B8]">
          {rangeStart}–{rangeEnd} of {filteredTestimonials.length}
        </div>
      </div>

      {/* Table Container */}
      <div className="bg-white dark:bg-[#151B2E] rounded-2xl border border-[#E2E8F0] dark:border-[#232C47] shadow-xs overflow-hidden">
        {/* Indigo Gradient Header */}
        <div className="bg-gradient-to-r from-[#5B46F6] to-[#6366F1] px-6 py-2.5 grid grid-cols-12 gap-3 text-[11px] font-bold uppercase tracking-wider text-white items-center">
          <div className="col-span-3">CLIENT</div>
          <div className="col-span-2">DESTINATION</div>
          <div className="col-span-5">TESTIMONIAL</div>
          <div className="col-span-1">STATUS</div>
          <div className="col-span-1 text-right">ACTIONS</div>
        </div>

        {paginatedTestimonials.length === 0 ? (
          <div className="py-14 text-center text-[#64748B] dark:text-[#8E98B8]">
            <MessageSquareQuote className="w-10 h-10 mx-auto text-[#94A3B8] mb-2 opacity-50" />
            <p className="text-[14px] font-semibold text-[#0F172A] dark:text-white">
              No testimonials found
            </p>
            <p className="text-[12.5px] text-[#94A3B8] mt-1">
              Click "Add testimonial" to add reviews from your clients.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-[#F1F5F9] dark:divide-[#232C47]">
            {paginatedTestimonials.map((t) => {
              const photo = t.imageUrl || t.clientPhoto;
              return (
                <div
                  key={t.id}
                  className="px-6 py-3.5 grid grid-cols-12 gap-3 items-center hover:bg-slate-50/70 dark:hover:bg-white/[0.02] transition"
                >
                  {/* CLIENT */}
                  <div className="col-span-3 flex items-center gap-3 min-w-0">
                    {resolveCrmImageUrl(photo) ? (
                      <img
                        src={resolveCrmImageUrl(photo)}
                        alt={t.clientName}
                        onError={(e) => handleImageFallbackError(e)}
                        className="w-9 h-9 rounded-full object-cover border border-[#E2E8F0] dark:border-[#26304D] shrink-0"
                      />
                    ) : (
                      <div className="w-9 h-9 rounded-full bg-[#EEF2FF] dark:bg-[#1E2642] text-[#5B46F6] dark:text-[#818CF8] font-bold text-[12px] flex items-center justify-center shrink-0 border border-[#E2E8F0] dark:border-[#26304D]">
                        {t.clientName.substring(0, 2).toUpperCase()}
                      </div>
                    )}
                    <span className="text-[13.5px] font-semibold text-[#0F172A] dark:text-white truncate">
                      {t.clientName}
                    </span>
                  </div>

                  {/* DESTINATION */}
                  <div className="col-span-2 flex items-center gap-1.5 min-w-0 text-[13px] font-medium text-[#334155] dark:text-[#CBD5E1]">
                    <MapPin className="w-3.5 h-3.5 text-sky-500 shrink-0" />
                    <span className="truncate">{t.destination}</span>
                  </div>

                  {/* TESTIMONIAL (Truncated snippet) */}
                  <div className="col-span-5 text-[12.5px] text-[#64748B] dark:text-[#8E98B8] truncate" title={t.testimonialText}>
                    {t.testimonialText}
                  </div>

                  {/* STATUS */}
                  <div className="col-span-1">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold inline-flex items-center gap-1.5 ${
                        t.status === 'Active'
                          ? 'bg-[#ECFDF5] dark:bg-[#064E3B]/40 text-[#059669] dark:text-[#34D399]'
                          : 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400'
                      }`}
                    >
                      <span
                        className={`w-1.5 h-1.5 rounded-full ${
                          t.status === 'Active' ? 'bg-[#10B981]' : 'bg-slate-400'
                        }`}
                      />
                      <span>{t.status}</span>
                    </span>
                  </div>

                  {/* ACTIONS */}
                  <div className="col-span-1 flex items-center justify-end gap-1.5">
                    <button
                      type="button"
                      onClick={() => handleOpenEdit(t)}
                      className="w-8 h-8 rounded-lg bg-[#EEF2FF] dark:bg-[#1E2640] hover:bg-[#5B46F6] text-[#5B46F6] hover:text-white inline-flex items-center justify-center transition cursor-pointer"
                      title="Edit testimonial"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(t)}
                      className="w-8 h-8 rounded-lg bg-rose-50 dark:bg-rose-950/40 hover:bg-rose-600 text-rose-600 dark:text-rose-400 hover:text-white inline-flex items-center justify-center transition cursor-pointer"
                      title="Delete testimonial"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Pagination Footer */}
        <div className="px-6 py-3.5 border-t border-[#F1F5F9] dark:border-[#232C47] flex flex-wrap items-center justify-between gap-4 text-[12.5px] text-[#64748B] dark:text-[#8E98B8]">
          <div className="flex items-center gap-2">
            <span>Rows per page:</span>
            <select
              value={rowsPerPage}
              onChange={(e) => {
                setRowsPerPage(Number(e.target.value));
                setCurrentPage(1);
              }}
              className="bg-white dark:bg-[#151B2E] border border-[#CBD5E1] dark:border-[#26304D] rounded-lg px-2 py-1 text-[12px] font-medium text-[#0F172A] dark:text-white focus:outline-hidden cursor-pointer"
            >
              <option value={10}>10</option>
              <option value={25}>25</option>
              <option value={50}>50</option>
            </select>
          </div>

          <div className="flex items-center gap-2">
            <span>
              Page {validPage} of {totalPages}
            </span>
            <div className="flex items-center gap-1">
              <button
                type="button"
                disabled={validPage <= 1}
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                className="w-7 h-7 rounded-lg border border-[#CBD5E1] dark:border-[#26304D] flex items-center justify-center disabled:opacity-30 disabled:cursor-not-allowed hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                disabled={validPage >= totalPages}
                onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                className="w-7 h-7 rounded-lg border border-[#CBD5E1] dark:border-[#26304D] flex items-center justify-center disabled:opacity-30 disabled:cursor-not-allowed hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Edit testimonial / Add testimonial Slide-Over Drawer */}
      <MasterEditDrawer
        isOpen={isDrawerOpen}
        onClose={() => setIsDrawerOpen(false)}
        title={drawerMode === 'add' ? 'Add testimonial' : 'Edit testimonial'}
        subtitle="Client reviews shown on your quotations and weblinks."
        onSubmit={handleSaveTestimonial}
        submitLabel={drawerMode === 'add' ? 'Save' : 'Update'}
        maxWidth="max-w-[440px]"
      >
        <div className="space-y-4 text-left">
          {/* 2-column: Client Name & Destination */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-[12.5px] font-semibold text-[#1E293B] dark:text-[#E2E8F0] mb-1.5">
                Client name <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                required
                value={formClientName}
                onChange={(e) => setFormClientName(e.target.value)}
                placeholder="e.g. Dhavala Shree"
                className="w-full h-10 rounded-xl border border-[#E2E8F0] dark:border-[#26304D] bg-white dark:bg-[#111629] px-3.5 text-[13px] text-[#0F172A] dark:text-white placeholder:text-[#94A3B8] focus:border-[#5B46F6] outline-hidden"
              />
            </div>

            <div>
              <label className="block text-[12.5px] font-semibold text-[#1E293B] dark:text-[#E2E8F0] mb-1.5">
                Destination <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                required
                value={formDestination}
                onChange={(e) => setFormDestination(e.target.value)}
                placeholder="e.g. Phuket and Krabi"
                className="w-full h-10 rounded-xl border border-[#E2E8F0] dark:border-[#26304D] bg-white dark:bg-[#111629] px-3.5 text-[13px] text-[#0F172A] dark:text-white placeholder:text-[#94A3B8] focus:border-[#5B46F6] outline-hidden"
              />
            </div>
          </div>

          {/* Testimonial text area (rows={9}) */}
          <div>
            <label className="block text-[12.5px] font-semibold text-[#1E293B] dark:text-[#E2E8F0] mb-1.5">
              Testimonial <span className="text-red-500">*</span>
            </label>
            <textarea
              rows={9}
              required
              value={formText}
              onChange={(e) => setFormText(e.target.value)}
              placeholder="What did the client say about their holiday experience with Travel CRM?"
              className="w-full p-3.5 text-[13px] text-[#0F172A] dark:text-white bg-white dark:bg-[#111629] border border-[#E2E8F0] dark:border-[#26304D] rounded-xl placeholder:text-[#94A3B8] focus:border-[#5B46F6] outline-hidden resize-y leading-relaxed"
            />
          </div>

          {/* Client Photo dashed upload box */}
          <div>
            <label className="block text-[12.5px] font-semibold text-[#1E293B] dark:text-[#E2E8F0] mb-1.5">
              Client photo
            </label>
            <div className="border-2 border-dashed border-[#E2E8F0] dark:border-[#26304D] rounded-2xl p-3.5 bg-[#F8FAFC] dark:bg-[#111629] flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                {formPhoto ? (
                  <img
                    src={resolveCrmImageUrl(formPhoto) || formPhoto}
                    alt="Client preview"
                    onError={(e) => handleImageFallbackError(e)}
                    className="w-14 h-14 rounded-xl object-cover border border-[#E2E8F0] dark:border-[#26304D] shrink-0"
                  />
                ) : (
                  <div className="w-14 h-14 rounded-xl bg-white dark:bg-[#151B2E] border border-[#E2E8F0] dark:border-[#26304D] flex items-center justify-center text-[#94A3B8] shrink-0">
                    <ImageIcon className="w-5 h-5" />
                  </div>
                )}
                <div>
                  <h4 className="text-[12.5px] font-semibold text-[#0F172A] dark:text-white">
                    {formPhoto ? 'Current image' : 'Upload photo'}
                  </h4>
                  <p className="text-[11px] text-[#64748B] dark:text-[#8E98B8]">
                    JPG, PNG or GIF, up to 5 MB
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={handleImageUpload}
                  accept="image/*"
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="px-3 py-1.5 text-[11.5px] font-semibold text-[#5B46F6] dark:text-[#818CF8] bg-white dark:bg-[#151B2E] border border-[#CBD5E1] dark:border-[#26304D] rounded-xl hover:border-[#5B46F6] flex items-center gap-1.5 cursor-pointer shadow-2xs transition"
                >
                  <RotateCw className="w-3.5 h-3.5" />
                  <span>{formPhoto ? 'Replace' : 'Browse'}</span>
                </button>
              </div>
            </div>

            {formPhoto && (
              <div className="mt-2 flex items-center gap-2">
                <input
                  type="checkbox"
                  id="remove-photo-cb"
                  checked={false}
                  onChange={() => setFormPhoto('')}
                  className="rounded border-[#CBD5E1] text-[#5B46F6] focus:ring-[#5B46F6] cursor-pointer"
                />
                <label
                  htmlFor="remove-photo-cb"
                  onClick={() => setFormPhoto('')}
                  className="text-[11.5px] text-rose-600 dark:text-rose-400 hover:underline cursor-pointer"
                >
                  Remove current image
                </label>
              </div>
            )}
          </div>

          {/* Active Toggle Card */}
          <div className="rounded-xl border border-[#E2E8F0] dark:border-[#232C47] px-4 py-3 flex items-center justify-between bg-[#F8FAFC]/50 dark:bg-[#111629]/40">
            <div>
              <h4 className="text-[13px] font-semibold text-[#0F172A] dark:text-white">
                Active
              </h4>
              <p className="text-[11.5px] text-[#64748B] dark:text-[#8E98B8]">
                Inactive testimonials are kept but not used.
              </p>
            </div>

            <button
              type="button"
              onClick={() => setFormStatus((s) => (s === 'Active' ? 'Inactive' : 'Active'))}
              className={`w-11 h-6 rounded-full transition-colors relative cursor-pointer p-0.5 ${
                formStatus === 'Active' ? 'bg-[#5B46F6]' : 'bg-slate-300 dark:bg-slate-700'
              }`}
            >
              <div
                className={`w-5 h-5 rounded-full bg-white shadow-xs transition-transform transform ${
                  formStatus === 'Active' ? 'translate-x-5' : 'translate-x-0'
                }`}
              />
            </button>
          </div>

          {/* Visible Toggle Card */}
          <div className="rounded-xl border border-[#E2E8F0] dark:border-[#232C47] px-4 py-3 flex items-center justify-between bg-[#F8FAFC]/50 dark:bg-[#111629]/40">
            <div>
              <h4 className="text-[13px] font-semibold text-[#0F172A] dark:text-white">
                Visible
              </h4>
              <p className="text-[11.5px] text-[#64748B] dark:text-[#8E98B8]">
                Show this testimonial on quotations and weblinks.
              </p>
            </div>

            <button
              type="button"
              onClick={() => setFormVisible((v) => !v)}
              className={`w-11 h-6 rounded-full transition-colors relative cursor-pointer p-0.5 ${
                formVisible ? 'bg-[#5B46F6]' : 'bg-slate-300 dark:bg-slate-700'
              }`}
            >
              <div
                className={`w-5 h-5 rounded-full bg-white shadow-xs transition-transform transform ${
                  formVisible ? 'translate-x-5' : 'translate-x-0'
                }`}
              />
            </button>
          </div>
        </div>
      </MasterEditDrawer>

      {/* Delete Confirmation Modal */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in">
          <div className="bg-white dark:bg-[#151B2E] border border-[#E2E8F0] dark:border-[#232C47] rounded-2xl w-full max-w-sm p-5 shadow-2xl text-left space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-rose-100 dark:bg-rose-950/50 text-rose-600 flex items-center justify-center shrink-0">
                <Trash2 className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-[15px] font-bold text-[#0F172A] dark:text-white">
                  Delete Testimonial
                </h3>
                <p className="text-[12px] text-[#64748B] dark:text-[#8E98B8]">
                  This action cannot be undone.
                </p>
              </div>
            </div>

            <p className="text-[13px] text-[#334155] dark:text-[#CBD5E1]">
              Are you sure you want to delete testimonial by <span className="font-semibold text-[#0F172A] dark:text-white">"{deleteTarget.clientName}"</span>?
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

export default TestimonialsPage;
