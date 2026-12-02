import React, { useState, useMemo } from 'react';
import { Navigate } from 'react-router-dom';
import {
  Plus,
  Search,
  Sparkles,
  X,
  ChevronLeft,
  ChevronRight,
  Pencil,
  Trash2,
  CheckCircle2,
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
  RemoveFormatting,
} from 'lucide-react';
import { useQuotation } from '@/context/QuotationContext';
import { MasterAddonService } from '@/types/quotation';
import { MasterEditDrawer } from '@/components/masters/MasterEditDrawer';
import {
  cleanAddonServiceName,
  findDuplicateMasterAddonService,
  stripAddonFormatting,
} from '@/data/masterAddonServices';

export const AddonServicesPage: React.FC = () => {
  const { authUser, masterAddonServices, addAddonService, updateAddonService, deleteAddonService } = useQuotation();

  // Role Gate: Agency Admin Only -> redirect to /dashboard
  const isAdmin = authUser?.role === 'Agency Admin' || authUser?.role === 'Company Admin' || (authUser?.role as any) === 'admin';
  if (!isAdmin) {
    return <Navigate to="/dashboard" replace state={{ accessDenied: true }} />;
  }

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'All' | 'Active' | 'Inactive'>('All');
  const [currentPage, setCurrentPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(50);

  // Drawer State
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [drawerMode, setDrawerMode] = useState<'add' | 'edit'>('add');
  const [editingService, setEditingService] = useState<MasterAddonService | null>(null);

  // Form Fields
  const [formName, setFormName] = useState('');
  const [formDescription, setFormDescription] = useState('');
  const [formPrice, setFormPrice] = useState<number>(0);
  const [formStatus, setFormStatus] = useState<'Active' | 'Inactive'>('Active');

  // Delete State
  const [deleteTarget, setDeleteTarget] = useState<MasterAddonService | null>(null);

  // Toast
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const formatCurrency = (amt: number) => {
    return `₹${amt.toLocaleString('en-IN', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`;
  };

  // Filtered Services
  const filteredServices = useMemo(() => {
    return masterAddonServices.filter((s) => {
      if (statusFilter !== 'All' && s.status !== statusFilter) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchName = s.name.toLowerCase().includes(q);
        const matchDesc = (s.description || '').toLowerCase().includes(q);
        if (!matchName && !matchDesc) return false;
      }
      return true;
    });
  }, [masterAddonServices, statusFilter, searchQuery]);

  // Pagination
  const totalPages = Math.ceil(filteredServices.length / rowsPerPage) || 1;
  const validPage = Math.min(currentPage, totalPages);
  const paginatedServices = useMemo(() => {
    const start = (validPage - 1) * rowsPerPage;
    return filteredServices.slice(start, start + rowsPerPage);
  }, [filteredServices, validPage, rowsPerPage]);

  const rangeStart = filteredServices.length === 0 ? 0 : (validPage - 1) * rowsPerPage + 1;
  const rangeEnd = Math.min(validPage * rowsPerPage, filteredServices.length);

  const handleOpenAdd = () => {
    setDrawerMode('add');
    setEditingService(null);
    setFormName('');
    setFormDescription('');
    setFormPrice(0);
    setFormStatus('Active');
    setIsDrawerOpen(true);
  };

  const handleOpenEdit = (service: MasterAddonService) => {
    setDrawerMode('edit');
    setEditingService(service);
    setFormName(service.name);
    setFormDescription(service.description === '—' ? '' : service.description || '');
    setFormPrice(service.price || 0);
    setFormStatus(service.status || 'Active');
    setIsDrawerOpen(true);
  };

  // Description Toolbar Formatting Helper
  const handleToolbarFormat = (action: string) => {
    switch (action) {
      case 'bold':
        setFormDescription((prev) => `**${prev}**`);
        break;
      case 'italic':
        setFormDescription((prev) => `*${prev}*`);
        break;
      case 'underline':
        setFormDescription((prev) => `<u>${prev}</u>`);
        break;
      case 'strike':
        setFormDescription((prev) => `~~${prev}~~`);
        break;
      case 'highlight':
        setFormDescription((prev) => `==${prev}==`);
        break;
      case 'h2':
        setFormDescription((prev) => `## ${prev}`);
        break;
      case 'h3':
        setFormDescription((prev) => `### ${prev}`);
        break;
      case 'list': {
        const lines = formDescription.split('\n');
        setFormDescription(lines.map((l) => (l.startsWith('• ') ? l : `• ${l}`)).join('\n'));
        break;
      }
      case 'listOrdered': {
        const lines = formDescription.split('\n');
        setFormDescription(lines.map((l, i) => `${i + 1}. ${l.replace(/^•\s*/, '')}`).join('\n'));
        break;
      }
      case 'quote':
        setFormDescription((prev) => `> ${prev}`);
        break;
      case 'link':
        setFormDescription((prev) => `${prev} [Link Title](https://example.com)`);
        break;
      case 'removeFormat': {
        const cleaned = formDescription
          .replace(/[*_~`#>•]/g, '')
          .replace(/<\/?u>/g, '')
          .replace(/^\d+\.\s*/gm, '');
        setFormDescription(cleaned);
        break;
      }
      default:
        break;
    }
  };

  const handleSaveService = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formName.trim()) return;

    const cleanedName = cleanAddonServiceName(formName);
    if (drawerMode === 'add') {
      const existingDup = findDuplicateMasterAddonService(
        { name: cleanedName },
        masterAddonServices
      );
      const saved = addAddonService({
        name: cleanedName,
        description: stripAddonFormatting(formDescription) || '—',
        price: Number(formPrice) || 0,
        status: formStatus,
      });
      showToast(
        existingDup
          ? `Merged with existing add-on service "${saved.name}"`
          : `Add-on service "${saved.name}" added successfully`
      );
    } else if (editingService) {
      updateAddonService(editingService.id, {
        name: cleanedName,
        description: stripAddonFormatting(formDescription) || '—',
        price: Number(formPrice) || 0,
        status: formStatus,
      });
      showToast(`Add-on service "${cleanedName}" updated successfully`);
    }

    setIsDrawerOpen(false);
  };

  const handleDeleteConfirm = () => {
    if (!deleteTarget) return;
    deleteAddonService(deleteTarget.id);
    showToast(`Add-on service "${deleteTarget.name}" deleted`);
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
            Add-on Services
          </h1>
          <p className="text-[13px] text-[#64748B] dark:text-[#8E98B8] mt-0.5">
            Extras you can attach to quotations, with their default price.
          </p>
        </div>

        <button
          type="button"
          onClick={handleOpenAdd}
          className="bg-[#5B46F6] hover:bg-[#4F46E5] text-white rounded-full px-5 py-2 text-[13px] font-semibold inline-flex items-center gap-1.5 shadow-xs cursor-pointer transition active:scale-95"
        >
          <Plus className="w-4 h-4" />
          <span>Add service</span>
        </button>
      </div>

      {/* Filter Row */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="w-full sm:w-[270px] bg-white dark:bg-[#151B2E] border border-[#E2E8F0] dark:border-[#232C47] rounded-xl px-3.5 py-2 flex items-center gap-2 shadow-2xs">
            <Search className="w-4 h-4 text-[#94A3B8] shrink-0" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setCurrentPage(1);
              }}
              placeholder="Search services"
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

          <div className="flex items-center gap-1 bg-white dark:bg-[#151B2E] border border-[#E2E8F0] dark:border-[#232C47] rounded-xl p-1 shadow-2xs">
            {(['All', 'Active', 'Inactive'] as const).map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => {
                  setStatusFilter(tab);
                  setCurrentPage(1);
                }}
                className={`px-3 py-1 rounded-lg text-[12px] font-semibold transition cursor-pointer ${
                  statusFilter === tab
                    ? 'bg-[#5B46F6] text-white'
                    : 'text-[#64748B] dark:text-[#94A3B8] hover:bg-slate-100 dark:hover:bg-[#1E2548]'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>
        </div>

        <div className="text-[12.5px] font-medium text-[#64748B] dark:text-[#8E98B8]">
          {filteredServices.length === 0
            ? '0 services'
            : `${rangeStart}–${rangeEnd} of ${filteredServices.length} services`}
        </div>
      </div>

      {/* Table Container */}
      <div className="bg-white dark:bg-[#151B2E] rounded-2xl border border-[#E2E8F0] dark:border-[#232C47] shadow-xs overflow-hidden">
        {/* Indigo Gradient Header */}
        <div className="bg-gradient-to-r from-[#5B46F6] to-[#6366F1] px-6 py-2.5 grid grid-cols-12 gap-3 text-[11px] font-bold uppercase tracking-wider text-white items-center">
          <div className="col-span-4">SERVICE</div>
          <div className="col-span-4">DESCRIPTION</div>
          <div className="col-span-2">PRICE</div>
          <div className="col-span-1">STATUS</div>
          <div className="col-span-1 text-right">ACTIONS</div>
        </div>

        {paginatedServices.length === 0 ? (
          <div className="py-14 text-center text-[#64748B] dark:text-[#8E98B8]">
            <Sparkles className="w-10 h-10 mx-auto text-[#94A3B8] mb-2 opacity-50" />
            <p className="text-[14px] font-semibold text-[#0F172A] dark:text-white">
              No add-on services found
            </p>
            <p className="text-[12.5px] text-[#94A3B8] mt-1">
              Click "Add service" to create an add-on service.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-[#F1F5F9] dark:divide-[#232C47]">
            {paginatedServices.map((service) => (
              <div
                key={service.id}
                className="px-6 py-3.5 grid grid-cols-12 gap-3 items-center hover:bg-slate-50/70 dark:hover:bg-white/[0.02] transition"
              >
                {/* SERVICE */}
                <div className="col-span-4 flex items-center gap-3 min-w-0">
                  <div className="w-9 h-9 rounded-full bg-[#EEF2FF] dark:bg-[#1E2642] text-[#5B46F6] dark:text-[#818CF8] flex items-center justify-center shrink-0">
                    <Sparkles className="w-4 h-4" />
                  </div>
                  <span className="text-[13.5px] font-semibold text-[#0F172A] dark:text-white truncate">
                    {service.name}
                  </span>
                </div>

                {/* DESCRIPTION */}
                <div
                  className="col-span-4 text-[13px] text-[#64748B] dark:text-[#8E98B8] truncate"
                  title={stripAddonFormatting(service.description || '')}
                >
                  {stripAddonFormatting(service.description || '') || '—'}
                </div>

                {/* PRICE */}
                <div className="col-span-2 text-[13px] font-bold text-[#0F172A] dark:text-white">
                  {formatCurrency(service.price)}
                </div>

                {/* STATUS */}
                <div className="col-span-1">
                  <button
                    type="button"
                    onClick={() => {
                      const next = service.status === 'Active' ? 'Inactive' : 'Active';
                      updateAddonService(service.id, { status: next });
                      showToast(`"${service.name}" marked ${next}`);
                    }}
                    title="Toggle Active / Inactive"
                    className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold inline-flex items-center gap-1.5 cursor-pointer transition hover:opacity-85 ${
                      service.status === 'Active'
                        ? 'bg-[#ECFDF5] dark:bg-[#064E3B]/40 text-[#059669] dark:text-[#34D399]'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400'
                    }`}
                  >
                    <span
                      className={`w-1.5 h-1.5 rounded-full ${
                        service.status === 'Active' ? 'bg-[#10B981]' : 'bg-slate-400'
                      }`}
                    />
                    <span>{service.status}</span>
                  </button>
                </div>

                {/* ACTIONS */}
                <div className="col-span-1 flex items-center justify-end gap-1.5">
                  <button
                    type="button"
                    onClick={() => handleOpenEdit(service)}
                    className="w-8 h-8 rounded-lg bg-[#EEF2FF] dark:bg-[#1E2640] hover:bg-[#5B46F6] text-[#5B46F6] hover:text-white inline-flex items-center justify-center transition cursor-pointer"
                    title="Edit service"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(service)}
                    className="w-8 h-8 rounded-lg bg-rose-50 dark:bg-rose-950/40 hover:bg-rose-600 text-rose-600 dark:text-rose-400 hover:text-white inline-flex items-center justify-center transition cursor-pointer"
                    title="Delete service"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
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

      {/* Edit add-on service / Add add-on service Slide-Over Drawer */}
      <MasterEditDrawer
        isOpen={isDrawerOpen}
        onClose={() => setIsDrawerOpen(false)}
        title={drawerMode === 'add' ? 'Add add-on service' : 'Edit add-on service'}
        subtitle="Optional extras you can add to quotations (e.g. candle-light dinner, travel insurance)."
        onSubmit={handleSaveService}
        submitLabel={drawerMode === 'add' ? 'Save' : 'Update'}
        maxWidth="max-w-[600px]"
      >
        <div className="space-y-5 text-left">
          {/* Top Row: Service Name & Price */}
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-4">
            <div className="sm:col-span-9">
              <label className="block text-[12.5px] font-semibold text-[#1E293B] dark:text-[#E2E8F0] mb-1.5">
                Service name <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                required
                value={formName}
                onChange={(e) => setFormName(e.target.value)}
                placeholder="e.g. Arrival Card"
                className="w-full h-10 rounded-xl border border-[#E2E8F0] dark:border-[#26304D] bg-white dark:bg-[#111629] px-3.5 text-[13px] text-[#0F172A] dark:text-white placeholder:text-[#94A3B8] focus:border-[#5B46F6] outline-hidden"
              />
            </div>

            <div className="sm:col-span-3">
              <label className="block text-[12.5px] font-semibold text-[#1E293B] dark:text-[#E2E8F0] mb-1.5">
                Price (₹) <span className="text-red-500">*</span>
              </label>
              <input
                type="number"
                min="0"
                step="0.01"
                required
                value={formPrice}
                onChange={(e) => setFormPrice(parseFloat(e.target.value) || 0)}
                placeholder="0.00"
                className="w-full h-10 rounded-xl border border-[#E2E8F0] dark:border-[#26304D] bg-white dark:bg-[#111629] px-3.5 text-[13px] text-[#0F172A] dark:text-white focus:border-[#5B46F6] outline-hidden font-medium"
              />
            </div>
          </div>

          {/* Description Rich-Text Editor */}
          <div>
            <label className="block text-[12.5px] font-semibold text-[#1E293B] dark:text-[#E2E8F0] mb-1.5">
              Description
            </label>
            <div className="rounded-xl border border-[#E2E8F0] dark:border-[#26304D] overflow-hidden focus-within:border-[#5B46F6]">
              {/* Toolbar */}
              <div className="flex flex-wrap items-center gap-1 p-2 bg-[#F8FAFC] dark:bg-[#111629] border-b border-[#E2E8F0] dark:border-[#26304D] text-[#64748B] dark:text-[#8E98B8]">
                <button
                  type="button"
                  onClick={() => handleToolbarFormat('bold')}
                  className="p-1.5 hover:bg-white dark:hover:bg-[#1E2548] hover:text-[#0F172A] dark:hover:text-white rounded transition"
                  title="Bold"
                >
                  <Bold className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => handleToolbarFormat('italic')}
                  className="p-1.5 hover:bg-white dark:hover:bg-[#1E2548] hover:text-[#0F172A] dark:hover:text-white rounded transition"
                  title="Italic"
                >
                  <Italic className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => handleToolbarFormat('underline')}
                  className="p-1.5 hover:bg-white dark:hover:bg-[#1E2548] hover:text-[#0F172A] dark:hover:text-white rounded transition"
                  title="Underline"
                >
                  <Underline className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => handleToolbarFormat('strike')}
                  className="p-1.5 hover:bg-white dark:hover:bg-[#1E2548] hover:text-[#0F172A] dark:hover:text-white rounded transition"
                  title="Strikethrough"
                >
                  <Strikethrough className="w-3.5 h-3.5" />
                </button>
                <div className="w-[1px] h-4 bg-slate-200 dark:bg-slate-700 mx-0.5" />
                <button
                  type="button"
                  onClick={() => handleToolbarFormat('highlight')}
                  className="p-1.5 hover:bg-white dark:hover:bg-[#1E2548] hover:text-[#0F172A] dark:hover:text-white rounded transition"
                  title="Highlight"
                >
                  <Highlighter className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => handleToolbarFormat('h2')}
                  className="p-1.5 hover:bg-white dark:hover:bg-[#1E2548] hover:text-[#0F172A] dark:hover:text-white rounded transition"
                  title="Heading 2"
                >
                  <Heading2 className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => handleToolbarFormat('h3')}
                  className="p-1.5 hover:bg-white dark:hover:bg-[#1E2548] hover:text-[#0F172A] dark:hover:text-white rounded transition"
                  title="Heading 3"
                >
                  <Heading3 className="w-3.5 h-3.5" />
                </button>
                <div className="w-[1px] h-4 bg-slate-200 dark:bg-slate-700 mx-0.5" />
                <button
                  type="button"
                  onClick={() => handleToolbarFormat('list')}
                  className="p-1.5 hover:bg-white dark:hover:bg-[#1E2548] hover:text-[#0F172A] dark:hover:text-white rounded transition"
                  title="Bullet List"
                >
                  <List className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => handleToolbarFormat('listOrdered')}
                  className="p-1.5 hover:bg-white dark:hover:bg-[#1E2548] hover:text-[#0F172A] dark:hover:text-white rounded transition"
                  title="Numbered List"
                >
                  <ListOrdered className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => handleToolbarFormat('quote')}
                  className="p-1.5 hover:bg-white dark:hover:bg-[#1E2548] hover:text-[#0F172A] dark:hover:text-white rounded transition"
                  title="Quote"
                >
                  <Quote className="w-3.5 h-3.5" />
                </button>
                <div className="w-[1px] h-4 bg-slate-200 dark:bg-slate-700 mx-0.5" />
                <button
                  type="button"
                  onClick={() => handleToolbarFormat('alignLeft')}
                  className="p-1.5 hover:bg-white dark:hover:bg-[#1E2548] hover:text-[#0F172A] dark:hover:text-white rounded transition"
                  title="Align Left"
                >
                  <AlignLeft className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => handleToolbarFormat('alignCenter')}
                  className="p-1.5 hover:bg-white dark:hover:bg-[#1E2548] hover:text-[#0F172A] dark:hover:text-white rounded transition"
                  title="Align Center"
                >
                  <AlignCenter className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => handleToolbarFormat('alignRight')}
                  className="p-1.5 hover:bg-white dark:hover:bg-[#1E2548] hover:text-[#0F172A] dark:hover:text-white rounded transition"
                  title="Align Right"
                >
                  <AlignRight className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => handleToolbarFormat('alignJustify')}
                  className="p-1.5 hover:bg-white dark:hover:bg-[#1E2548] hover:text-[#0F172A] dark:hover:text-white rounded transition"
                  title="Align Justify"
                >
                  <AlignJustify className="w-3.5 h-3.5" />
                </button>
                <div className="w-[1px] h-4 bg-slate-200 dark:bg-slate-700 mx-0.5" />
                <button
                  type="button"
                  onClick={() => handleToolbarFormat('link')}
                  className="p-1.5 hover:bg-white dark:hover:bg-[#1E2548] hover:text-[#0F172A] dark:hover:text-white rounded transition"
                  title="Insert Link"
                >
                  <LinkIcon className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => handleToolbarFormat('removeFormat')}
                  className="p-1.5 hover:bg-white dark:hover:bg-[#1E2548] hover:text-[#0F172A] dark:hover:text-white rounded transition"
                  title="Clear Formatting"
                >
                  <RemoveFormatting className="w-3.5 h-3.5" />
                </button>
              </div>

              <textarea
                rows={4}
                value={formDescription}
                onChange={(e) => setFormDescription(e.target.value)}
                placeholder="Optional details or instructions for this add-on..."
                className="w-full p-3.5 text-[13px] text-[#0F172A] dark:text-white bg-white dark:bg-[#111629] placeholder:text-[#94A3B8] outline-hidden resize-y leading-relaxed"
              />
            </div>
          </div>

          {/* Active Toggle Card */}
          <div className="rounded-xl border border-[#E2E8F0] dark:border-[#232C47] px-4 py-3 flex items-center justify-between bg-[#F8FAFC]/50 dark:bg-[#111629]/40">
            <div>
              <h4 className="text-[13px] font-semibold text-[#0F172A] dark:text-white">
                Active
              </h4>
              <p className="text-[11.5px] text-[#64748B] dark:text-[#8E98B8]">
                Inactive services can't be picked in new quotations.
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
                  Delete Add-on Service
                </h3>
                <p className="text-[12px] text-[#64748B] dark:text-[#8E98B8]">
                  This action cannot be undone.
                </p>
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

export default AddonServicesPage;
