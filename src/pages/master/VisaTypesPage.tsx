import React, { useState, useMemo } from 'react';
import { Navigate } from 'react-router-dom';
import {
  Plus,
  Search,
  FileCheck2,
  X,
  ChevronLeft,
  ChevronRight,
  Pencil,
  Trash2,
  CheckCircle2,
  ArrowUp,
  ArrowDown,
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
import { MasterVisaType, MasterVisaSection } from '@/types/quotation';
import { MasterEditDrawer } from '@/components/masters/MasterEditDrawer';

export const VisaTypesPage: React.FC = () => {
  const {
    authUser,
    masterVisaTypes,
    addVisaType,
    updateVisaType,
    deleteVisaType,
    masterDestinations,
  } = useQuotation();

  // Role Gate: Agency Admin Only -> redirect to /dashboard
  const isAdmin = authUser?.role === 'Agency Admin' || authUser?.role === 'Company Admin' || (authUser?.role as any) === 'admin';
  if (!isAdmin) {
    return <Navigate to="/dashboard" replace state={{ accessDenied: true }} />;
  }

  const [searchQuery, setSearchQuery] = useState('');
  const [destFilter, setDestFilter] = useState('All destinations');
  const [currentPage, setCurrentPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(25);

  // Drawer State
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [drawerMode, setDrawerMode] = useState<'add' | 'edit'>('add');
  const [editingVisa, setEditingVisa] = useState<MasterVisaType | null>(null);

  // Form Fields
  const [formName, setFormName] = useState('');
  const [formDestination, setFormDestination] = useState('Thailand');
  const [formStatus, setFormStatus] = useState<'Active' | 'Inactive'>('Active');
  const [formSections, setFormSections] = useState<MasterVisaSection[]>([
    {
      id: 'sec-1',
      name: 'Documents required',
      content:
        '• Original passport valid for at least 6 months from travel date\n• 2 recent passport-size photos with white background (35mm x 45mm)\n• Confirmed return air tickets and hotel stay confirmation vouchers\n• Recent 3-month bank statement with sufficient funds',
    },
    {
      id: 'sec-2',
      name: 'Processing time & validity',
      content:
        '• Standard processing time: 3 to 5 business days\n• Tourist eVisa validity: 30 days single entry from date of approval',
    },
  ]);

  // Delete State
  const [deleteTarget, setDeleteTarget] = useState<MasterVisaType | null>(null);

  // Toast
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  // Distinct destinations for filter and drawer
  const destinations = useMemo(() => {
    const set = new Set<string>();
    masterDestinations.forEach((d) => set.add(d.name));
    [
      'Azerbaijan',
      'Dubai',
      'Hong Kong',
      'Indonesia',
      'Malaysia',
      'Singapore',
      'Sri Lanka',
      'Thailand',
      'Vietnam',
    ].forEach((d) => set.add(d));
    return ['All destinations', ...Array.from(set).sort()];
  }, [masterDestinations]);

  // Filtered Visa Types
  const filteredVisaTypes = useMemo(() => {
    return masterVisaTypes.filter((v) => {
      if (destFilter !== 'All destinations' && v.destination !== destFilter) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchName = v.name.toLowerCase().includes(q);
        const matchDest = v.destination.toLowerCase().includes(q);
        if (!matchName && !matchDest) return false;
      }
      return true;
    });
  }, [masterVisaTypes, destFilter, searchQuery]);

  // Pagination
  const totalPages = Math.ceil(filteredVisaTypes.length / rowsPerPage) || 1;
  const validPage = Math.min(currentPage, totalPages);
  const paginatedVisaTypes = useMemo(() => {
    const start = (validPage - 1) * rowsPerPage;
    return filteredVisaTypes.slice(start, start + rowsPerPage);
  }, [filteredVisaTypes, validPage, rowsPerPage]);

  const rangeStart = filteredVisaTypes.length === 0 ? 0 : (validPage - 1) * rowsPerPage + 1;
  const rangeEnd = Math.min(validPage * rowsPerPage, filteredVisaTypes.length);

  const handleOpenAdd = () => {
    setDrawerMode('add');
    setEditingVisa(null);
    setFormName('');
    setFormDestination('Thailand');
    setFormStatus('Active');
    setFormSections([
      {
        id: `sec-${Date.now()}-1`,
        name: 'Documents required',
        content:
          '• Original passport valid for at least 6 months\n• 2 passport-size photographs (white background)\n• Confirmed return flight tickets and hotel vouchers\n• 3 months bank statement',
      },
      {
        id: `sec-${Date.now()}-2`,
        name: 'Processing time & validity',
        content:
          '• Processing time: 3 to 5 working days\n• Tourist eVisa: 30 days single entry',
      },
    ]);
    setIsDrawerOpen(true);
  };

  const handleOpenEdit = (visa: MasterVisaType) => {
    setDrawerMode('edit');
    setEditingVisa(visa);
    setFormName(visa.name);
    setFormDestination(visa.destination);
    setFormStatus(visa.status);
    if (visa.sections && visa.sections.length > 0) {
      setFormSections(visa.sections);
    } else {
      setFormSections([
        {
          id: `sec-edit-1`,
          name: 'Documents required',
          content: visa.description || '• Original passport with 6 months validity',
        },
      ]);
    }
    setIsDrawerOpen(true);
  };

  // Section Builder Helpers
  const handleAddSection = () => {
    const newSec: MasterVisaSection = {
      id: `sec-${Date.now()}`,
      name: `Section ${formSections.length + 1}`,
      content: '',
    };
    setFormSections((prev) => [...prev, newSec]);
  };

  const handleUpdateSectionName = (id: string, name: string) => {
    setFormSections((prev) =>
      prev.map((s) => (s.id === id ? { ...s, name } : s))
    );
  };

  const handleUpdateSectionContent = (id: string, content: string) => {
    setFormSections((prev) =>
      prev.map((s) => (s.id === id ? { ...s, content } : s))
    );
  };

  const handleDeleteSection = (id: string) => {
    setFormSections((prev) => prev.filter((s) => s.id !== id));
  };

  const handleMoveSectionUp = (idx: number) => {
    if (idx <= 0) return;
    setFormSections((prev) => {
      const copy = [...prev];
      const temp = copy[idx - 1];
      copy[idx - 1] = copy[idx];
      copy[idx] = temp;
      return copy;
    });
  };

  const handleMoveSectionDown = (idx: number) => {
    if (idx >= formSections.length - 1) return;
    setFormSections((prev) => {
      const copy = [...prev];
      const temp = copy[idx + 1];
      copy[idx + 1] = copy[idx];
      copy[idx] = temp;
      return copy;
    });
  };

  // Section Toolbar Formatting
  const handleSectionFormat = (secId: string, action: string) => {
    setFormSections((prev) =>
      prev.map((s) => {
        if (s.id !== secId) return s;
        let content = s.content;
        switch (action) {
          case 'bold':
            content = `**${content}**`;
            break;
          case 'italic':
            content = `*${content}*`;
            break;
          case 'underline':
            content = `<u>${content}</u>`;
            break;
          case 'strike':
            content = `~~${content}~~`;
            break;
          case 'highlight':
            content = `==${content}==`;
            break;
          case 'h2':
            content = `## ${content}`;
            break;
          case 'h3':
            content = `### ${content}`;
            break;
          case 'list': {
            const lines = content.split('\n');
            content = lines.map((l) => (l.startsWith('• ') ? l : `• ${l}`)).join('\n');
            break;
          }
          case 'listOrdered': {
            const lines = content.split('\n');
            content = lines.map((l, i) => `${i + 1}. ${l.replace(/^•\s*/, '')}`).join('\n');
            break;
          }
          case 'quote':
            content = `> ${content}`;
            break;
          case 'link':
            content = `${content} [Link](https://example.com)`;
            break;
          case 'removeFormat':
            content = content
              .replace(/[*_~`#>•]/g, '')
              .replace(/<\/?u>/g, '')
              .replace(/^\d+\.\s*/gm, '');
            break;
          default:
            break;
        }
        return { ...s, content };
      })
    );
  };

  const handleSaveVisaType = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formName.trim() || !formDestination.trim()) return;

    if (drawerMode === 'add') {
      addVisaType({
        name: formName.trim(),
        destination: formDestination.trim(),
        sectionsCount: formSections.length,
        sections: formSections,
        status: formStatus,
        description: formSections.map((s) => `${s.name}:\n${s.content}`).join('\n\n'),
      });
      showToast(`Visa type "${formName.trim()}" created successfully`);
    } else if (editingVisa) {
      updateVisaType(editingVisa.id, {
        name: formName.trim(),
        destination: formDestination.trim(),
        sectionsCount: formSections.length,
        sections: formSections,
        status: formStatus,
        description: formSections.map((s) => `${s.name}:\n${s.content}`).join('\n\n'),
      });
      showToast(`Visa type "${formName.trim()}" updated successfully`);
    }

    setIsDrawerOpen(false);
  };

  const handleDeleteConfirm = () => {
    if (!deleteTarget) return;
    deleteVisaType(deleteTarget.id);
    showToast(`Visa type "${deleteTarget.name}" deleted`);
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
            Visa Types
          </h1>
          <p className="text-[13px] text-[#64748B] dark:text-[#8E98B8] mt-0.5">
            Visa options for each destination and the details shown to travellers.
          </p>
        </div>

        <button
          type="button"
          onClick={handleOpenAdd}
          className="bg-[#5B46F6] hover:bg-[#4F46E5] text-white rounded-full px-5 py-2 text-[13px] font-semibold inline-flex items-center gap-1.5 shadow-xs cursor-pointer transition active:scale-95"
        >
          <Plus className="w-4 h-4" />
          <span>Add visa type</span>
        </button>
      </div>

      {/* Filter Row */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5">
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
              placeholder="Search visa types"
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

          {/* Destination Dropdown */}
          <select
            value={destFilter}
            onChange={(e) => {
              setDestFilter(e.target.value);
              setCurrentPage(1);
            }}
            className="bg-white dark:bg-[#151B2E] border border-[#E2E8F0] dark:border-[#232C47] rounded-xl px-3.5 py-2 text-[13px] font-medium text-[#334155] dark:text-[#CBD5E1] min-w-[170px] shadow-2xs focus:outline-hidden cursor-pointer"
          >
            {destinations.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>
        </div>

        <div className="text-[12.5px] font-medium text-[#64748B] dark:text-[#8E98B8]">
          {rangeStart}–{rangeEnd} of {filteredVisaTypes.length}
        </div>
      </div>

      {/* Table Container */}
      <div className="bg-white dark:bg-[#151B2E] rounded-2xl border border-[#E2E8F0] dark:border-[#232C47] shadow-xs overflow-hidden">
        {/* Indigo Gradient Header */}
        <div className="bg-gradient-to-r from-[#5B46F6] to-[#6366F1] px-6 py-2.5 grid grid-cols-12 gap-3 text-[11px] font-bold uppercase tracking-wider text-white items-center">
          <div className="col-span-4">VISA TYPE</div>
          <div className="col-span-3">DESTINATION</div>
          <div className="col-span-2">SECTIONS</div>
          <div className="col-span-2">STATUS</div>
          <div className="col-span-1 text-right">ACTIONS</div>
        </div>

        {paginatedVisaTypes.length === 0 ? (
          <div className="py-14 text-center text-[#64748B] dark:text-[#8E98B8]">
            <FileCheck2 className="w-10 h-10 mx-auto text-[#94A3B8] mb-2 opacity-50" />
            <p className="text-[14px] font-semibold text-[#0F172A] dark:text-white">
              No visa types found
            </p>
            <p className="text-[12.5px] text-[#94A3B8] mt-1">
              Click "Add visa type" to define visa requirements for a destination.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-[#F1F5F9] dark:divide-[#232C47]">
            {paginatedVisaTypes.map((visa) => (
              <div
                key={visa.id}
                className="px-6 py-3.5 grid grid-cols-12 gap-3 items-center hover:bg-slate-50/70 dark:hover:bg-white/[0.02] transition"
              >
                {/* VISA TYPE */}
                <div className="col-span-4 flex items-center gap-3 min-w-0">
                  <div className="w-9 h-9 rounded-full bg-[#EEF2FF] dark:bg-[#1E2642] text-[#5B46F6] dark:text-[#818CF8] flex items-center justify-center shrink-0">
                    <FileCheck2 className="w-4 h-4" />
                  </div>
                  <span className="text-[13.5px] font-semibold text-[#0F172A] dark:text-white truncate">
                    {visa.name}
                  </span>
                </div>

                {/* DESTINATION */}
                <div className="col-span-3 text-[13px] font-medium text-[#334155] dark:text-[#CBD5E1]">
                  {visa.destination}
                </div>

                {/* SECTIONS COUNT */}
                <div className="col-span-2">
                  <span className="bg-[#EEF2FF] dark:bg-[#1E2642] text-[#5B46F6] dark:text-[#818CF8] px-2.5 py-0.5 rounded-full text-[11.5px] font-semibold">
                    {visa.sections?.length || visa.sectionsCount || 0} sections
                  </span>
                </div>

                {/* STATUS */}
                <div className="col-span-2">
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold inline-flex items-center gap-1.5 ${
                      visa.status === 'Active'
                        ? 'bg-[#ECFDF5] dark:bg-[#064E3B]/40 text-[#059669] dark:text-[#34D399]'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400'
                    }`}
                  >
                    <span
                      className={`w-1.5 h-1.5 rounded-full ${
                        visa.status === 'Active' ? 'bg-[#10B981]' : 'bg-slate-400'
                      }`}
                    />
                    <span>{visa.status}</span>
                  </span>
                </div>

                {/* ACTIONS */}
                <div className="col-span-1 flex items-center justify-end gap-1.5">
                  <button
                    type="button"
                    onClick={() => handleOpenEdit(visa)}
                    className="w-8 h-8 rounded-lg bg-[#EEF2FF] dark:bg-[#1E2640] hover:bg-[#5B46F6] text-[#5B46F6] hover:text-white inline-flex items-center justify-center transition cursor-pointer"
                    title="Edit visa type"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(visa)}
                    className="w-8 h-8 rounded-lg bg-rose-50 dark:bg-rose-950/40 hover:bg-rose-600 text-rose-600 dark:text-rose-400 hover:text-white inline-flex items-center justify-center transition cursor-pointer"
                    title="Delete visa type"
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

      {/* Add visa type / Edit visa type Slide-Over Drawer */}
      <MasterEditDrawer
        isOpen={isDrawerOpen}
        onClose={() => setIsDrawerOpen(false)}
        title={drawerMode === 'add' ? 'Add visa type' : 'Edit visa type'}
        subtitle="Visa options per destination, with the sections shown on quotations (documents, fees, processing time...)."
        onSubmit={handleSaveVisaType}
        submitLabel={drawerMode === 'add' ? 'Create' : 'Update'}
        maxWidth="max-w-[600px]"
      >
        <div className="space-y-5 text-left">
          {/* Top 2-Column Row: Destination & Visa Type Name */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-[12.5px] font-semibold text-[#1E293B] dark:text-[#E2E8F0] mb-1.5">
                Destination <span className="text-red-500">*</span>
              </label>
              <select
                required
                value={formDestination}
                onChange={(e) => setFormDestination(e.target.value)}
                className="w-full h-10 rounded-xl border border-[#E2E8F0] dark:border-[#26304D] bg-white dark:bg-[#111629] px-3.5 text-[13px] text-[#0F172A] dark:text-white focus:border-[#5B46F6] outline-hidden cursor-pointer"
              >
                {destinations.filter((d) => d !== 'All destinations').map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[12.5px] font-semibold text-[#1E293B] dark:text-[#E2E8F0] mb-1.5">
                Visa type name <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                required
                value={formName}
                onChange={(e) => setFormName(e.target.value)}
                placeholder="e.g. Tourist eVisa (30 days)"
                className="w-full h-10 rounded-xl border border-[#E2E8F0] dark:border-[#26304D] bg-white dark:bg-[#111629] px-3.5 text-[13px] text-[#0F172A] dark:text-white placeholder:text-[#94A3B8] focus:border-[#5B46F6] outline-hidden"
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
                Only active visa types can be added to quotations.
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

          {/* Dynamic Sections Builder */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <h4 className="text-[13px] font-bold text-[#0F172A] dark:text-white">
                  Sections ({formSections.length})
                </h4>
                <p className="text-[11.5px] text-[#64748B] dark:text-[#8E98B8]">
                  Documents, eligibility, fees, or steps shown on itineraries.
                </p>
              </div>

              <button
                type="button"
                onClick={handleAddSection}
                className="text-[12px] font-semibold text-[#5B46F6] dark:text-[#818CF8] bg-[#EEF2FF] dark:bg-[#1E2642] hover:bg-[#5B46F6] hover:text-white rounded-full px-3.5 py-1.5 inline-flex items-center gap-1 transition cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add section</span>
              </button>
            </div>

            {formSections.length === 0 ? (
              <div className="p-6 text-center border-2 border-dashed border-[#E2E8F0] dark:border-[#26304D] rounded-xl text-[#94A3B8] text-[12.5px]">
                No sections added yet. Click "Add section" to add one.
              </div>
            ) : (
              <div className="space-y-3">
                {formSections.map((sec, idx) => (
                  <div
                    key={sec.id}
                    className="rounded-xl border border-[#E2E8F0] dark:border-[#232C47] p-4 space-y-3 bg-white dark:bg-[#151B2E] shadow-2xs"
                  >
                    {/* Header Row */}
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-2.5 flex-1 min-w-0">
                        <span className="w-6 h-6 rounded-full bg-[#EEF2FF] dark:bg-[#1E2642] text-[#5B46F6] dark:text-[#818CF8] text-[11.5px] font-bold flex items-center justify-center shrink-0">
                          {idx + 1}
                        </span>
                        <input
                          type="text"
                          required
                          value={sec.name}
                          onChange={(e) => handleUpdateSectionName(sec.id, e.target.value)}
                          placeholder="Section name (e.g. Documents required)"
                          className="flex-1 h-9 rounded-lg border border-[#E2E8F0] dark:border-[#26304D] bg-[#F8FAFC] dark:bg-[#111629] px-3 text-[12.5px] font-semibold text-[#0F172A] dark:text-white focus:border-[#5B46F6] outline-hidden"
                        />
                      </div>

                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          disabled={idx === 0}
                          onClick={() => handleMoveSectionUp(idx)}
                          className="w-7 h-7 rounded-lg border border-[#CBD5E1] dark:border-[#26304D] flex items-center justify-center text-slate-500 disabled:opacity-30 disabled:cursor-not-allowed hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer"
                          title="Move section up"
                        >
                          <ArrowUp className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          disabled={idx === formSections.length - 1}
                          onClick={() => handleMoveSectionDown(idx)}
                          className="w-7 h-7 rounded-lg border border-[#CBD5E1] dark:border-[#26304D] flex items-center justify-center text-slate-500 disabled:opacity-30 disabled:cursor-not-allowed hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer"
                          title="Move section down"
                        >
                          <ArrowDown className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteSection(sec.id)}
                          className="w-7 h-7 rounded-lg bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400 hover:bg-rose-600 hover:text-white flex items-center justify-center transition cursor-pointer ml-1"
                          title="Delete section"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    {/* Rich text formatting toolbar & content textarea */}
                    <div className="rounded-xl border border-[#E2E8F0] dark:border-[#26304D] overflow-hidden">
                      <div className="flex flex-wrap items-center gap-1 p-1.5 bg-[#F8FAFC] dark:bg-[#111629] border-b border-[#E2E8F0] dark:border-[#26304D] text-[#64748B] dark:text-[#8E98B8]">
                        <button
                          type="button"
                          onClick={() => handleSectionFormat(sec.id, 'bold')}
                          className="p-1 hover:bg-white dark:hover:bg-[#1E2548] hover:text-[#0F172A] dark:hover:text-white rounded"
                          title="Bold"
                        >
                          <Bold className="w-3 h-3" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleSectionFormat(sec.id, 'italic')}
                          className="p-1 hover:bg-white dark:hover:bg-[#1E2548] hover:text-[#0F172A] dark:hover:text-white rounded"
                          title="Italic"
                        >
                          <Italic className="w-3 h-3" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleSectionFormat(sec.id, 'underline')}
                          className="p-1 hover:bg-white dark:hover:bg-[#1E2548] hover:text-[#0F172A] dark:hover:text-white rounded"
                          title="Underline"
                        >
                          <Underline className="w-3 h-3" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleSectionFormat(sec.id, 'strike')}
                          className="p-1 hover:bg-white dark:hover:bg-[#1E2548] hover:text-[#0F172A] dark:hover:text-white rounded"
                          title="Strikethrough"
                        >
                          <Strikethrough className="w-3 h-3" />
                        </button>
                        <div className="w-[1px] h-3.5 bg-slate-200 dark:bg-slate-700 mx-0.5" />
                        <button
                          type="button"
                          onClick={() => handleSectionFormat(sec.id, 'highlight')}
                          className="p-1 hover:bg-white dark:hover:bg-[#1E2548] hover:text-[#0F172A] dark:hover:text-white rounded"
                          title="Highlight"
                        >
                          <Highlighter className="w-3 h-3" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleSectionFormat(sec.id, 'h2')}
                          className="p-1 hover:bg-white dark:hover:bg-[#1E2548] hover:text-[#0F172A] dark:hover:text-white rounded"
                          title="Heading 2"
                        >
                          <Heading2 className="w-3 h-3" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleSectionFormat(sec.id, 'h3')}
                          className="p-1 hover:bg-white dark:hover:bg-[#1E2548] hover:text-[#0F172A] dark:hover:text-white rounded"
                          title="Heading 3"
                        >
                          <Heading3 className="w-3 h-3" />
                        </button>
                        <div className="w-[1px] h-3.5 bg-slate-200 dark:bg-slate-700 mx-0.5" />
                        <button
                          type="button"
                          onClick={() => handleSectionFormat(sec.id, 'list')}
                          className="p-1 hover:bg-white dark:hover:bg-[#1E2548] hover:text-[#0F172A] dark:hover:text-white rounded"
                          title="Bullet List"
                        >
                          <List className="w-3 h-3" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleSectionFormat(sec.id, 'listOrdered')}
                          className="p-1 hover:bg-white dark:hover:bg-[#1E2548] hover:text-[#0F172A] dark:hover:text-white rounded"
                          title="Numbered List"
                        >
                          <ListOrdered className="w-3 h-3" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleSectionFormat(sec.id, 'quote')}
                          className="p-1 hover:bg-white dark:hover:bg-[#1E2548] hover:text-[#0F172A] dark:hover:text-white rounded"
                          title="Quote"
                        >
                          <Quote className="w-3 h-3" />
                        </button>
                        <div className="w-[1px] h-3.5 bg-slate-200 dark:bg-slate-700 mx-0.5" />
                        <button
                          type="button"
                          onClick={() => handleSectionFormat(sec.id, 'alignLeft')}
                          className="p-1 hover:bg-white dark:hover:bg-[#1E2548] hover:text-[#0F172A] dark:hover:text-white rounded"
                          title="Align Left"
                        >
                          <AlignLeft className="w-3 h-3" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleSectionFormat(sec.id, 'alignCenter')}
                          className="p-1 hover:bg-white dark:hover:bg-[#1E2548] hover:text-[#0F172A] dark:hover:text-white rounded"
                          title="Align Center"
                        >
                          <AlignCenter className="w-3 h-3" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleSectionFormat(sec.id, 'alignRight')}
                          className="p-1 hover:bg-white dark:hover:bg-[#1E2548] hover:text-[#0F172A] dark:hover:text-white rounded"
                          title="Align Right"
                        >
                          <AlignRight className="w-3 h-3" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleSectionFormat(sec.id, 'alignJustify')}
                          className="p-1 hover:bg-white dark:hover:bg-[#1E2548] hover:text-[#0F172A] dark:hover:text-white rounded"
                          title="Align Justify"
                        >
                          <AlignJustify className="w-3 h-3" />
                        </button>
                        <div className="w-[1px] h-3.5 bg-slate-200 dark:bg-slate-700 mx-0.5" />
                        <button
                          type="button"
                          onClick={() => handleSectionFormat(sec.id, 'link')}
                          className="p-1 hover:bg-white dark:hover:bg-[#1E2548] hover:text-[#0F172A] dark:hover:text-white rounded"
                          title="Insert Link"
                        >
                          <LinkIcon className="w-3 h-3" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleSectionFormat(sec.id, 'removeFormat')}
                          className="p-1 hover:bg-white dark:hover:bg-[#1E2548] hover:text-[#0F172A] dark:hover:text-white rounded"
                          title="Clear Formatting"
                        >
                          <RemoveFormatting className="w-3 h-3" />
                        </button>
                      </div>

                      <textarea
                        rows={3}
                        value={sec.content}
                        onChange={(e) => handleUpdateSectionContent(sec.id, e.target.value)}
                        placeholder="• Add requirements, fees, processing rules..."
                        className="w-full p-3 text-[12.5px] text-[#0F172A] dark:text-white bg-white dark:bg-[#111629] placeholder:text-[#94A3B8] outline-hidden resize-y leading-relaxed"
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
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
                  Delete Visa Type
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

export default VisaTypesPage;
