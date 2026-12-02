import React, { useState } from 'react';
import { useNavigate, Navigate } from 'react-router-dom';
import {
  Wand2,
  Layers,
  Plus,
  Pencil,
  Copy,
  Trash2,
  X,
  CheckCircle2,
  ArrowLeft,
} from 'lucide-react';
import { useQuotation } from '@/context/QuotationContext';
import { PermissionTemplate } from '@/types/quotation';
import {
  getDefaultSalesExecutivePermissions,
  getDataEntryOperatorPermissions,
  getManagerPermissions,
  getViewOnlyPermissions,
} from '@/data/permissionMatrixData';

export const PermissionTemplatesPage: React.FC = () => {
  const navigate = useNavigate();
  const {
    authUser,
    permissionTemplates,
    addPermissionTemplate,
    deletePermissionTemplate,
  } = useQuotation();

  // Strict role guard: Agency Admin (Harish) only
  const isAdmin = authUser?.role === 'Agency Admin' || authUser?.role === 'Company Admin' || (authUser?.role as any) === 'admin';
  if (!isAdmin) {
    return <Navigate to="/dashboard" replace state={{ accessDenied: true }} />;
  }

  const [feedbackNotice, setFeedbackNotice] = useState<string | null>(null);

  // Quick start preset templates
  const quickStartPresets = [
    {
      title: 'Sales Executive',
      description: 'Full lead management, quotation creation, own data only',
      pages: 14,
      displayPages: '14 pages',
      getPermissions: getDefaultSalesExecutivePermissions,
    },
    {
      title: 'Data Entry Operator',
      description: 'Master data management only, all CRUD operations',
      pages: 25,
      displayPages: '25 pages',
      getPermissions: getDataEntryOperatorPermissions,
    },
    {
      title: 'Manager',
      description: 'Access to core functions, team data visibility',
      pages: 21,
      displayPages: '21 pages',
      getPermissions: getManagerPermissions,
    },
    {
      title: 'View Only User',
      description: 'Read-only access to leads and basic data',
      pages: 11,
      displayPages: '11 pages',
      getPermissions: getViewOnlyPermissions,
    },
  ];

  // Apply Quick Start preset -> creates new template and navigates directly to edit
  const handleApplyPreset = (preset: typeof quickStartPresets[0]) => {
    const newTpl = addPermissionTemplate({
      name: `${preset.title} (Custom)`,
      description: preset.description,
      pagesCount: preset.pages,
      creator: authUser?.username || 'Harish',
      permissions: preset.getPermissions(),
    });
    navigate(`/users/permission-templates/${newTpl.id}`);
  };

  // Duplicate template
  const handleDuplicate = (tpl: PermissionTemplate) => {
    const cloned = addPermissionTemplate({
      name: `${tpl.name} (Copy)`,
      description: tpl.description,
      pagesCount: tpl.pagesCount,
      creator: authUser?.username || 'Harish',
      permissions: tpl.permissions,
    });
    setFeedbackNotice(`Duplicated template "${tpl.name}" as "${cloned.name}"`);
    setTimeout(() => setFeedbackNotice(null), 3000);
  };

  // Delete template
  const handleDelete = (tpl: PermissionTemplate) => {
    if (tpl.isDefault) {
      alert('The default template cannot be deleted.');
      return;
    }
    if (window.confirm(`Are you sure you want to delete template "${tpl.name}"?`)) {
      deletePermissionTemplate(tpl.id);
      setFeedbackNotice(`Deleted template "${tpl.name}"`);
      setTimeout(() => setFeedbackNotice(null), 3000);
    }
  };

  return (
    <div className="bg-[#F4F6FB] dark:bg-[#0E1324] min-h-[calc(100vh-56px)] p-6 space-y-5 transition-colors">
      {/* 1. Header Row */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <button
            type="button"
            onClick={() => navigate('/users')}
            className="text-[13px] font-medium text-[#475569] dark:text-[#8E98B8] hover:text-[#0F172A] dark:hover:text-white flex items-center gap-1.5 transition-colors cursor-pointer group mb-1.5"
          >
            <ArrowLeft className="w-4 h-4 group-hover:-translate-x-0.5 transition-transform" />
            <span>Users</span>
          </button>

          <h1 className="text-[22px] font-bold text-[#0F172A] dark:text-white tracking-tight">
            Permission templates
          </h1>
          <p className="text-[13px] text-[#64748B] dark:text-[#8E98B8] mt-0.5 max-w-2xl leading-normal">
            Saved sets of page permissions to give a new or existing user in one step. The default template is used when a user's permissions are reset.
          </p>
        </div>

        <button
          type="button"
          onClick={() => navigate('/users/permission-templates/new')}
          className="bg-[#5B46F6] hover:bg-[#4F46E5] text-white rounded-full px-5 py-2 text-[13px] font-semibold inline-flex items-center gap-1.5 shadow-xs cursor-pointer transition-colors"
        >
          <Plus className="w-4 h-4" />
          <span>New template</span>
        </button>
      </div>

      {feedbackNotice && (
        <div className="rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 px-4 py-3 flex items-center justify-between text-emerald-700 dark:text-emerald-300 text-[12.5px] font-medium shadow-2xs animate-in fade-in">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{feedbackNotice}</span>
          </div>
          <button
            type="button"
            onClick={() => setFeedbackNotice(null)}
            className="text-emerald-500 hover:text-emerald-800 dark:hover:text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* 2. Card 1 — Quick start */}
      <div className="bg-white dark:bg-[#151B2E] rounded-2xl border border-[#E2E8F0] dark:border-[#232C47] overflow-hidden shadow-2xs">
        <div className="bg-gradient-to-r from-[#7C3AED] to-[#A855F7] px-5 py-3.5 text-white flex items-center gap-3">
          <div className="w-7 h-7 rounded-full bg-white/20 flex items-center justify-center shrink-0">
            <Wand2 className="w-4 h-4 text-white" />
          </div>
          <div>
            <span className="text-[14px] font-bold block leading-tight">Quick start</span>
            <span className="text-[12px] text-white/85">
              Ready-made templates you can create and then adjust
            </span>
          </div>
        </div>

        <div className="p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {quickStartPresets.map((preset) => (
            <div
              key={preset.title}
              className="bg-[#F8FAFC] dark:bg-[#111629] border border-[#E2E8F0] dark:border-[#232C47] rounded-xl p-4 flex flex-col justify-between hover:border-[#5B46F6]/40 transition-colors"
            >
              <div>
                <h4 className="font-bold text-[14px] text-[#0F172A] dark:text-white">
                  {preset.title}
                </h4>
                <p className="text-[12px] text-[#64748B] dark:text-[#8E98B8] mt-1.5 leading-relaxed">
                  {preset.description}
                </p>
              </div>

              <div className="mt-4 pt-3 border-t border-[#E2E8F0] dark:border-[#232C47] flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => handleApplyPreset(preset)}
                  className="text-[12px] font-semibold text-[#5B46F6] dark:text-[#818CF8] hover:underline cursor-pointer"
                >
                  {preset.displayPages}
                </button>
                <button
                  type="button"
                  onClick={() => handleApplyPreset(preset)}
                  className="bg-white dark:bg-[#1E2640] border border-[#E2E8F0] dark:border-[#26304D] hover:bg-slate-50 dark:hover:bg-[#283252] text-[#334155] dark:text-[#CBD5E1] rounded-lg px-2.5 py-1 text-[11px] font-semibold transition-colors cursor-pointer"
                >
                  Use preset
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 3. Card 2 — Your templates */}
      <div className="bg-white dark:bg-[#151B2E] rounded-2xl border border-[#E2E8F0] dark:border-[#232C47] overflow-hidden shadow-2xs">
        <div className="bg-gradient-to-r from-[#5B46F6] to-[#6366F1] px-5 py-3.5 text-white flex items-center gap-3">
          <div className="w-7 h-7 rounded-full bg-white/20 flex items-center justify-center shrink-0">
            <Layers className="w-4 h-4 text-white" />
          </div>
          <span className="text-[14px] font-bold">Your templates</span>
        </div>

        <div className="divide-y divide-[#F1F5F9] dark:divide-[#232C47]">
          {permissionTemplates.map((template) => (
            <div
              key={template.id}
              className="px-6 py-4 flex flex-wrap items-center justify-between gap-4 text-[13px] hover:bg-slate-50/70 dark:hover:bg-white/[0.02] transition-colors"
            >
              <div
                className="cursor-pointer group flex-1 min-w-[200px]"
                onClick={() => navigate(`/users/permission-templates/${template.id}`)}
              >
                <div className="flex items-center gap-2">
                  <span className="font-bold text-[14.5px] text-[#0F172A] dark:text-white group-hover:text-[#5B46F6] transition-colors">
                    {template.name}
                  </span>
                  {template.isDefault && (
                    <span className="bg-indigo-50 dark:bg-indigo-950/40 text-[#5B46F6] dark:text-[#818CF8] text-[10px] font-bold px-2 py-0.5 rounded-full border border-indigo-200 dark:border-indigo-800">
                      Default
                    </span>
                  )}
                </div>
                <div className="text-[12px] text-[#64748B] dark:text-[#8E98B8] mt-0.5">
                  {template.pagesCount} pages · by {template.creator} · updated {template.updatedAt}
                </div>
                {template.description && (
                  <p className="text-[12px] text-[#64748B] dark:text-[#8E98B8] mt-1">
                    {template.description}
                  </p>
                )}
              </div>

              <div className="flex items-center gap-2">
                {/* 1. Pencil: Edit */}
                <button
                  type="button"
                  onClick={() => navigate(`/users/permission-templates/${template.id}`)}
                  className="w-8 h-8 rounded-lg border border-[#E2E8F0] dark:border-[#26304D] hover:bg-slate-100 dark:hover:bg-[#1E2540] flex items-center justify-center text-[#64748B] dark:text-[#CBD5E1] hover:text-[#5B46F6] transition-colors cursor-pointer"
                  title="Edit template"
                >
                  <Pencil className="w-3.5 h-3.5" />
                </button>

                {/* 2. Copy: Duplicate */}
                <button
                  type="button"
                  onClick={() => handleDuplicate(template)}
                  className="w-8 h-8 rounded-lg border border-[#E2E8F0] dark:border-[#26304D] hover:bg-slate-100 dark:hover:bg-[#1E2540] flex items-center justify-center text-[#64748B] dark:text-[#CBD5E1] hover:text-[#5B46F6] transition-colors cursor-pointer"
                  title="Duplicate template"
                >
                  <Copy className="w-3.5 h-3.5" />
                </button>

                {/* 3. Trash2: Delete */}
                <button
                  type="button"
                  onClick={() => handleDelete(template)}
                  disabled={template.isDefault}
                  className="w-8 h-8 rounded-lg border border-[#E2E8F0] dark:border-[#26304D] hover:bg-red-50 dark:hover:bg-red-950/30 text-red-500 disabled:opacity-30 disabled:cursor-not-allowed flex items-center justify-center transition-colors cursor-pointer"
                  title={template.isDefault ? 'Default template cannot be deleted' : 'Delete template'}
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default PermissionTemplatesPage;
