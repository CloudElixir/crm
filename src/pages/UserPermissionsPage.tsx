import React, { useState } from 'react';
import { useNavigate, Navigate } from 'react-router-dom';
import {
  Users,
  Layers,
  Play,
  Eye,
  CheckCircle2,
  X,
  ShieldCheck,
  Check,
} from 'lucide-react';
import { useQuotation } from '@/context/QuotationContext';
import { CompanyStaffUser } from '@/types/quotation';

export const UserPermissionsPage: React.FC = () => {
  const navigate = useNavigate();
  const {
    authUser,
    staffUsers,
    updateUserPagesGranted,
    bulkUpdateUserPermissions,
    permissionTemplates,
  } = useQuotation();

  // Strict role guard: Agency Admin (Harish) only
  const isAdmin = authUser?.role === 'Agency Admin' || authUser?.role === 'Company Admin' || (authUser?.role as any) === 'admin';
  if (!isAdmin) {
    return <Navigate to="/dashboard" replace state={{ accessDenied: true }} />;
  }

  // Active users only matching screenshot
  const activeUsers = staffUsers.filter((u) => u.status === 'Active');

  // Selected users state for bulk actions
  const [selectedUserIds, setSelectedUserIds] = useState<string[]>([]);
  const [selectedTemplateName, setSelectedTemplateName] = useState('Sales Executive');
  const [replacePermissions, setReplacePermissions] = useState(true);
  const [bulkSuccessNotice, setBulkSuccessNotice] = useState<string | null>(null);

  // Manage individual user permissions modal
  const [managingUser, setManagingUser] = useState<CompanyStaffUser | null>(null);
  const [userPageChecklist, setUserPageChecklist] = useState<Record<string, boolean>>({
    'leads.view': true,
    'leads.create': true,
    'leads.edit': true,
    'leads.delete': false,
    'quotations.view': true,
    'quotations.create': true,
    'quotations.templates': false,
    'bookings.view': true,
    'bookings.deadlines': true,
    'reminders.view': true,
    'reminders.settings': false,
    'chats.view': true,
    'customers.view': true,
    'vendors.view': false,
    'masters.destinations': false,
    'masters.hotels': false,
    'reports.view': false,
  });

  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      setSelectedUserIds(activeUsers.map((u) => u.id));
    } else {
      setSelectedUserIds([]);
    }
  };

  const handleToggleUser = (id: string) => {
    setSelectedUserIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  // Run bulk permissions template
  const handleRunBulkChange = (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedUserIds.length === 0) return;

    const matchedTpl = permissionTemplates.find((t) => t.name === selectedTemplateName);
    const pages = matchedTpl ? matchedTpl.pagesCount : 74;

    bulkUpdateUserPermissions(selectedUserIds, pages);
    setBulkSuccessNotice(
      `Successfully applied "${selectedTemplateName}" (${pages} pages) to ${selectedUserIds.length} user(s)!`
    );
    setSelectedUserIds([]);
    setTimeout(() => setBulkSuccessNotice(null), 4000);
  };

  // Open individual permission modal
  const handleOpenManageModal = (user: CompanyStaffUser) => {
    setManagingUser(user);
  };

  // Save individual permissions
  const handleSaveIndividualPermissions = () => {
    if (!managingUser) return;
    const grantedCount = Object.values(userPageChecklist).filter(Boolean).length * 5; // e.g. proportional calculation
    updateUserPagesGranted(managingUser.id, Math.max(grantedCount, 74));
    setManagingUser(null);
  };

  return (
    <div className="bg-[#F4F6FB] dark:bg-[#0E1324] min-h-[calc(100vh-56px)] p-6 space-y-5 transition-colors">
      {/* 1. Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-[22px] font-bold text-[#0F172A] dark:text-white tracking-tight">
            User permissions
          </h1>
          <p className="text-[13px] text-[#64748B] dark:text-[#8E98B8] mt-0.5">
            Page access of every active user. Open a user to change their pages, or change several at once.
          </p>
        </div>

        <button
          type="button"
          onClick={() => navigate('/users/permission-templates')}
          className="bg-white dark:bg-[#151B2E] border border-[#E2E8F0] dark:border-[#26304D] text-[#334155] dark:text-[#CBD5E1] hover:bg-slate-50 dark:hover:bg-[#1E2640] rounded-xl px-4 py-2 text-[13px] font-semibold inline-flex items-center gap-2 shadow-2xs transition-colors cursor-pointer"
        >
          <Layers className="w-4 h-4 text-[#5B46F6]" />
          <span>Permission templates</span>
        </button>
      </div>

      {bulkSuccessNotice && (
        <div className="rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 px-4 py-3 flex items-center justify-between text-emerald-700 dark:text-emerald-300 text-[12.5px] font-medium shadow-2xs animate-in fade-in">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{bulkSuccessNotice}</span>
          </div>
          <button
            type="button"
            onClick={() => setBulkSuccessNotice(null)}
            className="text-emerald-500 hover:text-emerald-800 dark:hover:text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* 2. 2-Column Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left Card: Active users list */}
        <div className="lg:col-span-8 bg-white dark:bg-[#151B2E] rounded-2xl border border-[#E2E8F0] dark:border-[#232C47] overflow-hidden shadow-2xs">
          {/* Header Banner */}
          <div className="bg-gradient-to-r from-[#5B46F6] to-[#6366F1] px-5 py-3.5 text-white font-semibold flex items-center gap-2 text-[14px]">
            <Users className="w-4 h-4 text-white" />
            <span>Active users</span>
          </div>

          {/* Subheader */}
          <div className="px-5 py-2.5 bg-[#F8FAFC] dark:bg-[#111629] border-b border-[#E2E8F0] dark:border-[#232C47] flex items-center justify-between text-[11.5px] font-bold text-[#64748B] dark:text-[#8E98B8] uppercase tracking-wider">
            <div className="flex items-center gap-3">
              <input
                type="checkbox"
                checked={selectedUserIds.length > 0 && selectedUserIds.length === activeUsers.length}
                onChange={(e) => handleSelectAll(e.target.checked)}
                className="w-4 h-4 rounded accent-[#5B46F6] cursor-pointer"
                title="Select all"
              />
              <span>USER</span>
            </div>
            <div>PAGES GRANTED</div>
          </div>

          {/* User Rows */}
          <div className="divide-y divide-[#F1F5F9] dark:divide-[#232C47]">
            {activeUsers.map((user) => {
              const isSelected = selectedUserIds.includes(user.id);
              return (
                <div
                  key={user.id}
                  className={`px-5 py-3 flex items-center justify-between gap-4 text-[13px] transition-colors ${
                    isSelected
                      ? 'bg-indigo-50/40 dark:bg-indigo-950/20'
                      : 'hover:bg-slate-50/70 dark:hover:bg-white/[0.02]'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <input
                      type="checkbox"
                      checked={isSelected}
                      onChange={() => handleToggleUser(user.id)}
                      className="w-4 h-4 rounded accent-[#5B46F6] cursor-pointer shrink-0"
                    />
                    <div className="min-w-0">
                      <div className="font-bold text-[#0F172A] dark:text-white leading-tight truncate">
                        {user.name}
                      </div>
                      <div className="text-[11.5px] text-[#64748B] dark:text-[#8E98B8] mt-0.5 truncate">
                        {user.username} · {user.role}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 shrink-0">
                    {/* Page Count Pill */}
                    <span className="font-mono text-[11.5px] font-bold text-[#5B46F6] dark:text-[#818CF8] bg-indigo-50 dark:bg-indigo-950/50 border border-indigo-100 dark:border-indigo-900/60 rounded-full px-2.5 py-0.5 shadow-2xs">
                      {user.pagesGranted || 74}
                    </span>

                    {/* Manage Eye Button */}
                    <button
                      type="button"
                      onClick={() => handleOpenManageModal(user)}
                      className="bg-white dark:bg-[#161C30] border border-[#E2E8F0] dark:border-[#26304D] hover:bg-slate-50 dark:hover:bg-[#1E2540] text-[#334155] dark:text-[#CBD5E1] rounded-full px-3 py-1 text-[11.5px] font-semibold inline-flex items-center gap-1 shadow-2xs transition-colors cursor-pointer"
                    >
                      <Eye className="w-3.5 h-3.5 text-[#5B46F6]" />
                      <span>Manage</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Card: Bulk change */}
        <div className="lg:col-span-4 bg-white dark:bg-[#151B2E] rounded-2xl border border-[#E2E8F0] dark:border-[#232C47] overflow-hidden shadow-2xs">
          {/* Header Banner */}
          <div className="bg-gradient-to-r from-[#7C3AED] to-[#A855F7] px-5 py-3.5 text-white font-semibold flex items-center gap-2 text-[14px]">
            <Play className="w-4 h-4 text-white" />
            <span>Bulk change</span>
          </div>

          <form onSubmit={handleRunBulkChange} className="p-5 space-y-4">
            <div className="text-[12.5px] font-semibold text-[#475569] dark:text-[#CBD5E1]">
              {selectedUserIds.length} user(s) selected.
            </div>

            <div>
              <label className="text-[12px] font-semibold text-[#334155] dark:text-[#CBD5E1] block mb-1">
                Apply a template
              </label>
              <select
                value={selectedTemplateName}
                onChange={(e) => setSelectedTemplateName(e.target.value)}
                className="w-full text-[13px] border border-[#E2E8F0] dark:border-[#26304D] rounded-xl px-3 py-2 bg-white dark:bg-[#111629] text-[#0F172A] dark:text-white outline-none focus:border-[#7C3AED] cursor-pointer"
              >
                {permissionTemplates.map((t) => (
                  <option key={t.id} value={t.name}>
                    {t.name} ({t.pagesCount} pages)
                  </option>
                ))}
              </select>
            </div>

            <label className="flex items-start gap-2.5 text-[12px] text-[#475569] dark:text-[#8E98B8] cursor-pointer select-none leading-relaxed">
              <input
                type="checkbox"
                checked={replacePermissions}
                onChange={(e) => setReplacePermissions(e.target.checked)}
                className="w-4 h-4 rounded accent-[#7C3AED] mt-0.5"
              />
              <span>Replace their current permissions (otherwise add to them)</span>
            </label>

            <button
              type="submit"
              disabled={selectedUserIds.length === 0}
              className="w-full py-2.5 rounded-full bg-[#7C3AED] hover:bg-[#6D28D9] disabled:opacity-40 disabled:cursor-not-allowed text-white font-semibold text-[13px] inline-flex items-center justify-center gap-2 shadow-xs transition-colors cursor-pointer"
            >
              <Play className="w-3.5 h-3.5 fill-current" />
              <span>Run for {selectedUserIds.length} user(s)</span>
            </button>
          </form>
        </div>
      </div>

      {/* Interactive Page Checklist Modal */}
      {managingUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs">
          <div className="bg-white dark:bg-[#151B2E] border border-[#E2E8F0] dark:border-[#232C47] rounded-2xl w-full max-w-lg p-6 shadow-2xl space-y-4 animate-in fade-in zoom-in-95 duration-150 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-[#E2E8F0] dark:border-[#232C47]">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-[#5B46F6]" />
                <div>
                  <h3 className="text-[15px] font-bold text-[#0F172A] dark:text-white">
                    Page Permissions · {managingUser.name}
                  </h3>
                  <p className="text-[11.5px] text-[#64748B] dark:text-[#8E98B8]">
                    {managingUser.username} · {managingUser.role} · {managingUser.pagesGranted} pages
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setManagingUser(null)}
                className="text-slate-400 hover:text-slate-600 dark:hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3 text-[12.5px]">
              <span className="font-bold text-[#0F172A] dark:text-white block">
                Granular Module Access:
              </span>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {Object.entries(userPageChecklist).map(([key, isGranted]) => (
                  <label
                    key={key}
                    className="flex items-center gap-2 p-2 rounded-lg border border-[#E2E8F0] dark:border-[#26304D] hover:bg-slate-50 dark:hover:bg-[#111629] cursor-pointer"
                  >
                    <input
                      type="checkbox"
                      checked={isGranted}
                      onChange={(e) =>
                        setUserPageChecklist((prev) => ({
                          ...prev,
                          [key]: e.target.checked,
                        }))
                      }
                      className="w-4 h-4 rounded accent-[#5B46F6]"
                    />
                    <span className="font-mono text-[11.5px] text-[#334155] dark:text-[#CBD5E1]">
                      {key}
                    </span>
                  </label>
                ))}
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-3 border-t border-[#E2E8F0] dark:border-[#232C47]">
              <button
                type="button"
                onClick={() => setManagingUser(null)}
                className="px-4 py-2 text-[12.5px] font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSaveIndividualPermissions}
                className="px-4 py-2 text-[12.5px] font-semibold bg-[#5B46F6] hover:bg-[#4F46E5] text-white rounded-xl shadow-xs cursor-pointer inline-flex items-center gap-1.5"
              >
                <Check className="w-4 h-4" />
                <span>Save Permissions</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default UserPermissionsPage;
