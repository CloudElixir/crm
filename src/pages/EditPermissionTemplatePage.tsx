import React, { useState, useMemo } from 'react';
import { useParams, useNavigate, Navigate } from 'react-router-dom';
import {
  ArrowLeft,
  Save,
  Send,
  CheckCircle2,
  X,
  Check,
  CheckSquare,
  Square,
  SlidersHorizontal,
  Users,
} from 'lucide-react';
import { useQuotation } from '@/context/QuotationContext';
import {
  PERMISSION_MODULES,
  TOTAL_PERMISSIONS_COUNT,
  PermissionScope,
  getDefaultSalesExecutivePermissions,
  PermissionModule,
} from '@/data/permissionMatrixData';

export const EditPermissionTemplatePage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const {
    authUser,
    permissionTemplates,
    addPermissionTemplate,
    updatePermissionTemplate,
    staffUsers,
    updateStaffUser,
  } = useQuotation();

  // Strict role guard: Agency Admin (Harish) only
  const isAdmin = authUser?.role === 'Agency Admin' || authUser?.role === 'Company Admin' || (authUser?.role as any) === 'admin';
  if (!isAdmin) {
    return <Navigate to="/dashboard" replace state={{ accessDenied: true }} />;
  }

  const isNew = id === 'new';

  // Find existing template or fallback to default
  const existingTemplate = useMemo(() => {
    if (isNew) return null;
    return (
      permissionTemplates.find((t) => t.id === id || t.name.toLowerCase() === id?.toLowerCase()) ||
      permissionTemplates[0]
    );
  }, [permissionTemplates, id, isNew]);

  // Form states
  const [templateName, setTemplateName] = useState(
    isNew ? 'New Template' : existingTemplate?.name || 'Sales Executive'
  );
  const [isDefault, setIsDefault] = useState(existingTemplate?.isDefault || false);
  const [description, setDescription] = useState(existingTemplate?.description || '');

  // 102 Permissions state
  const [permissions, setPermissions] = useState<Record<string, { granted: boolean; scope: PermissionScope }>>(() => {
    if (existingTemplate?.permissions) {
      return { ...existingTemplate.permissions };
    }
    // Default to Sales Executive matrix (74/102)
    return getDefaultSalesExecutivePermissions();
  });

  // Bulk scope dropdown state
  const [bulkScope, setBulkScope] = useState<string>('');

  // Toast / Feedback
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  // "Apply to users" Modal State
  const [showApplyModal, setShowApplyModal] = useState(false);
  const [selectedUserIds, setSelectedUserIds] = useState<string[]>([]);

  // Live Granted Count
  const grantedCount = useMemo(() => {
    return Object.values(permissions).filter((p) => p.granted).length;
  }, [permissions]);

  // Scope breakdown counts for live summary
  const scopeCounts = useMemo(() => {
    let own = 0;
    let team = 0;
    let all = 0;
    Object.values(permissions).forEach((p) => {
      if (p.granted) {
        if (p.scope === 'own') own++;
        else if (p.scope === 'team') team++;
        else if (p.scope === 'all') all++;
      }
    });
    return { own, team, all };
  }, [permissions]);

  // Toggle single permission
  const handleTogglePermission = (itemId: string) => {
    setPermissions((prev) => {
      const current = prev[itemId] || { granted: false, scope: 'own' };
      return {
        ...prev,
        [itemId]: {
          ...current,
          granted: !current.granted,
        },
      };
    });
  };

  // Change single permission scope
  const handleChangeScope = (itemId: string, scope: PermissionScope) => {
    setPermissions((prev) => {
      const current = prev[itemId] || { granted: true, scope: 'own' };
      return {
        ...prev,
        [itemId]: {
          ...current,
          scope,
        },
      };
    });
  };

  // Module toggle: Remove all vs Grant all
  const handleToggleModule = (module: PermissionModule) => {
    const allModuleGranted = module.items.every((it) => permissions[it.id]?.granted);
    setPermissions((prev) => {
      const updated = { ...prev };
      module.items.forEach((it) => {
        const current = updated[it.id] || { granted: false, scope: 'own' };
        updated[it.id] = {
          ...current,
          granted: !allModuleGranted,
        };
      });
      return updated;
    });
  };

  // Bulk Action: Select all 102
  const handleSelectAll = () => {
    setPermissions((prev) => {
      const updated: Record<string, { granted: boolean; scope: PermissionScope }> = {};
      Object.keys(prev).forEach((key) => {
        updated[key] = { granted: true, scope: prev[key]?.scope || 'own' };
      });
      return updated;
    });
    showToast('Granted all 102 page access permissions');
  };

  // Bulk Action: Clear all 102
  const handleClearAll = () => {
    setPermissions((prev) => {
      const updated: Record<string, { granted: boolean; scope: PermissionScope }> = {};
      Object.keys(prev).forEach((key) => {
        updated[key] = { granted: false, scope: prev[key]?.scope || 'own' };
      });
      return updated;
    });
    showToast('Cleared all page permissions');
  };

  // Bulk Action: Set scope on every granted page
  const handleApplyBulkScope = (scopeVal: string) => {
    if (!scopeVal || (scopeVal !== 'own' && scopeVal !== 'team' && scopeVal !== 'all')) return;
    const targetScope = scopeVal as PermissionScope;
    setPermissions((prev) => {
      const updated = { ...prev };
      Object.keys(updated).forEach((key) => {
        if (updated[key]?.granted) {
          updated[key] = {
            ...updated[key],
            scope: targetScope,
          };
        }
      });
      return updated;
    });
    showToast(`Updated all granted pages to ${targetScope === 'own' ? 'Own data' : targetScope === 'team' ? 'Team data' : 'All data'}`);
    setBulkScope('');
  };

  // Save Template
  const handleSaveTemplate = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!templateName.trim()) {
      showToast('Please enter a template name');
      return;
    }

    if (isNew) {
      const created = addPermissionTemplate({
        name: templateName.trim(),
        description: description.trim() || `Custom permission template with ${grantedCount} pages`,
        pagesCount: grantedCount,
        creator: authUser?.username || 'Harish',
        isDefault,
        permissions,
      });
      showToast(`Created template "${created.name}" with ${grantedCount} pages!`);
      setTimeout(() => navigate('/users/permission-templates'), 600);
    } else if (existingTemplate) {
      updatePermissionTemplate(existingTemplate.id, {
        name: templateName.trim(),
        description: description.trim() || existingTemplate.description,
        pagesCount: grantedCount,
        isDefault,
        permissions,
      });
      showToast(`Saved template "${templateName.trim()}" (${grantedCount} pages)`);
    }
  };

  // Apply to Users
  const handleApplyToUsers = () => {
    if (selectedUserIds.length === 0) {
      showToast('Please select at least one staff user');
      return;
    }

    selectedUserIds.forEach((userId) => {
      updateStaffUser(userId, {
        pagesGranted: grantedCount,
        permissionTemplate: templateName.trim(),
        ownCount: scopeCounts.own,
        teamCount: scopeCounts.team,
        allDataCount: scopeCounts.all,
      });
    });

    showToast(`Applied "${templateName.trim()}" (${grantedCount} pages) to ${selectedUserIds.length} user(s)`);
    setShowApplyModal(false);
    setSelectedUserIds([]);
  };

  const coreModules = useMemo(
    () => PERMISSION_MODULES.filter((m) => m.section === 'CORE FUNCTIONS'),
    []
  );

  const adminModules = useMemo(
    () => PERMISSION_MODULES.filter((m) => m.section === 'ADMIN FUNCTIONS'),
    []
  );

  // Render a permission card
  const renderModuleCard = (mod: PermissionModule) => {
    const grantedInMod = mod.items.filter((it) => permissions[it.id]?.granted).length;
    const allGranted = grantedInMod === mod.items.length;

    // Check if this module is Master Data to group by submodule
    const isMasterData = mod.id === 'master_data';

    // Submodule groupings for Master Data
    const submodules = isMasterData
      ? Array.from(new Set(mod.items.map((it) => it.submodule || 'Other')))
      : [];

    return (
      <div
        key={mod.id}
        className="bg-white dark:bg-[#151B2E] rounded-2xl border border-[#E2E8F0] dark:border-[#232C47] overflow-hidden shadow-2xs flex flex-col"
      >
        {/* Module Header */}
        <div
          className={`bg-gradient-to-r ${mod.headerGradient} px-4 py-3 text-white flex items-center justify-between gap-2`}
        >
          <div className="flex items-center gap-2">
            <span className="font-bold text-[14px]">{mod.title}</span>
            <span className="bg-white/20 text-white font-mono text-[11px] font-semibold px-2 py-0.5 rounded-full">
              {grantedInMod}/{mod.items.length}
            </span>
          </div>

          <button
            type="button"
            onClick={() => handleToggleModule(mod)}
            className="bg-white/20 hover:bg-white/30 text-white text-[11px] font-semibold px-2.5 py-1 rounded-full transition-colors cursor-pointer"
          >
            {allGranted ? 'Remove all' : 'Grant all'}
          </button>
        </div>

        {/* Module Rows */}
        <div className="p-3.5 space-y-2 text-[12.5px] divide-y divide-[#F1F5F9] dark:divide-[#232C47]">
          {isMasterData ? (
            submodules.map((subName) => {
              const subItems = mod.items.filter((it) => it.submodule === subName);
              const subGranted = subItems.filter((it) => permissions[it.id]?.granted).length;

              return (
                <div key={subName} className="pt-2 first:pt-0 space-y-1.5">
                  <div className="flex items-center justify-between text-[11.5px] font-bold text-[#475569] dark:text-[#94A3B8] pb-1 uppercase tracking-wider">
                    <span>{subName}</span>
                    <span className="font-mono text-[10.5px]">
                      {subGranted}/{subItems.length}
                    </span>
                  </div>

                  {subItems.map((item) => {
                    const isGranted = !!permissions[item.id]?.granted;
                    const scope = permissions[item.id]?.scope || 'own';

                    return (
                      <div
                        key={item.id}
                        className="flex items-center justify-between gap-2 py-1 hover:bg-slate-50/60 dark:hover:bg-white/[0.02] rounded px-1 transition-colors"
                      >
                        <div className="flex items-center gap-2.5 min-w-0 flex-1">
                          <input
                            type="checkbox"
                            checked={isGranted}
                            onChange={() => handleTogglePermission(item.id)}
                            className="w-4 h-4 rounded text-[#5B46F6] focus:ring-[#5B46F6] cursor-pointer shrink-0"
                          />
                          <div className="min-w-0 flex-1">
                            <span
                              onClick={() => handleTogglePermission(item.id)}
                              className={`block truncate font-medium cursor-pointer ${
                                isGranted
                                  ? 'text-[#0F172A] dark:text-white'
                                  : 'text-[#64748B] dark:text-[#8E98B8]'
                              }`}
                            >
                              {item.name}
                            </span>
                            <span className="block font-mono text-[10px] text-[#94A3B8] dark:text-[#64748B] truncate">
                              {item.path}
                            </span>
                          </div>
                        </div>

                        {/* Data Scope Select */}
                        <select
                          value={scope}
                          disabled={!isGranted}
                          onChange={(e) =>
                            handleChangeScope(item.id, e.target.value as PermissionScope)
                          }
                          className={`text-[11px] font-semibold rounded-lg px-2 py-1 border transition-all ${
                            isGranted
                              ? 'bg-white dark:bg-[#111629] border-[#CBD5E1] dark:border-[#26304D] text-[#0F172A] dark:text-white cursor-pointer focus:border-[#5B46F6]'
                              : 'bg-slate-100 dark:bg-[#161C30] border-transparent text-[#94A3B8] dark:text-[#475569] opacity-40 cursor-not-allowed'
                          }`}
                        >
                          <option value="own">Own data</option>
                          <option value="team">Team data</option>
                          <option value="all">All data</option>
                        </select>
                      </div>
                    );
                  })}
                </div>
              );
            })
          ) : (
            mod.items.map((item) => {
              const isGranted = !!permissions[item.id]?.granted;
              const scope = permissions[item.id]?.scope || 'own';

              return (
                <div
                  key={item.id}
                  className="flex items-center justify-between gap-2 pt-2 first:pt-0 py-1 hover:bg-slate-50/60 dark:hover:bg-white/[0.02] rounded px-1 transition-colors"
                >
                  <div className="flex items-center gap-2.5 min-w-0 flex-1">
                    <input
                      type="checkbox"
                      checked={isGranted}
                      onChange={() => handleTogglePermission(item.id)}
                      className="w-4 h-4 rounded text-[#5B46F6] focus:ring-[#5B46F6] cursor-pointer shrink-0"
                    />
                    <div className="min-w-0 flex-1">
                      <span
                        onClick={() => handleTogglePermission(item.id)}
                        className={`block truncate font-medium cursor-pointer ${
                          isGranted
                            ? 'text-[#0F172A] dark:text-white'
                            : 'text-[#64748B] dark:text-[#8E98B8]'
                        }`}
                      >
                        {item.name}
                      </span>
                      <span className="block font-mono text-[10px] text-[#94A3B8] dark:text-[#64748B] truncate">
                        {item.path}
                      </span>
                    </div>
                  </div>

                  {/* Data Scope Select */}
                  <select
                    value={scope}
                    disabled={!isGranted}
                    onChange={(e) =>
                      handleChangeScope(item.id, e.target.value as PermissionScope)
                    }
                    className={`text-[11px] font-semibold rounded-lg px-2 py-1 border transition-all ${
                      isGranted
                        ? 'bg-white dark:bg-[#111629] border-[#CBD5E1] dark:border-[#26304D] text-[#0F172A] dark:text-white cursor-pointer focus:border-[#5B46F6]'
                        : 'bg-slate-100 dark:bg-[#161C30] border-transparent text-[#94A3B8] dark:text-[#475569] opacity-40 cursor-not-allowed'
                    }`}
                  >
                    <option value="own">Own data</option>
                    <option value="team">Team data</option>
                    <option value="all">All data</option>
                  </select>
                </div>
              );
            })
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="bg-[#F4F6FB] dark:bg-[#0E1324] min-h-[calc(100vh-56px)] p-6 space-y-6 transition-colors">
      {/* 1. Header Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <button
            type="button"
            onClick={() => navigate('/users/permission-templates')}
            className="text-[13px] font-medium text-[#475569] dark:text-[#8E98B8] hover:text-[#0F172A] dark:hover:text-white flex items-center gap-1.5 transition-colors cursor-pointer group mb-1.5"
          >
            <ArrowLeft className="w-4 h-4 group-hover:-translate-x-0.5 transition-transform" />
            <span>Permission templates</span>
          </button>

          <h1 className="text-[22px] font-bold text-[#0F172A] dark:text-white tracking-tight">
            Template: {templateName || 'New Template'}
          </h1>
          <p className="text-[13px] text-[#64748B] dark:text-[#8E98B8] mt-0.5 max-w-2xl leading-normal">
            Created by {existingTemplate?.creator || 'Harish'}. Changes here don't alter users who already got it; apply it again to update them.
          </p>
        </div>

        {/* Top-Right "Apply to users" Button */}
        <button
          type="button"
          onClick={() => {
            setSelectedUserIds(staffUsers.filter((u) => u.status === 'Active').map((u) => u.id));
            setShowApplyModal(true);
          }}
          className="border border-[#CBD5E1] dark:border-[#334155] bg-white dark:bg-[#151B2E] hover:border-[#5B46F6] rounded-full px-4 py-2 text-[13px] font-semibold cursor-pointer text-[#0F172A] dark:text-white inline-flex items-center gap-1.5 shadow-xs transition-colors"
        >
          <Send className="w-3.5 h-3.5 text-[#5B46F6]" />
          <span>Apply to users</span>
        </button>
      </div>

      {toastMessage && (
        <div className="rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 px-4 py-3 flex items-center justify-between text-emerald-700 dark:text-emerald-300 text-[12.5px] font-medium shadow-2xs animate-in fade-in">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{toastMessage}</span>
          </div>
          <button
            type="button"
            onClick={() => setToastMessage(null)}
            className="text-emerald-500 hover:text-emerald-800 dark:hover:text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* 2. Control Bar */}
      <div className="bg-white dark:bg-[#151B2E] rounded-2xl border border-[#E2E8F0] dark:border-[#232C47] p-4 flex flex-wrap items-end justify-between gap-4 shadow-2xs">
        {/* Template Name Input */}
        <div className="flex-1 min-w-[260px]">
          <label className="text-[12px] font-semibold text-[#334155] dark:text-[#CBD5E1] block mb-1">
            Template name <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            required
            value={templateName}
            onChange={(e) => setTemplateName(e.target.value)}
            placeholder="e.g. Sales Executive"
            className="w-full rounded-full border border-[#E2E8F0] dark:border-[#26304D] bg-white dark:bg-[#111629] px-4 py-2 text-[13px] text-[#0F172A] dark:text-white focus:border-[#5B46F6] outline-hidden transition shadow-2xs"
          />
        </div>

        {/* Description Input */}
        <div className="flex-1 min-w-[240px]">
          <label className="text-[12px] font-semibold text-[#334155] dark:text-[#CBD5E1] block mb-1">
            Description
          </label>
          <input
            type="text"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Brief purpose of this template..."
            className="w-full rounded-full border border-[#E2E8F0] dark:border-[#26304D] bg-white dark:bg-[#111629] px-4 py-2 text-[13px] text-[#0F172A] dark:text-white focus:border-[#5B46F6] outline-hidden transition shadow-2xs"
          />
        </div>

        {/* Default Template Checkbox */}
        <label className="flex items-center gap-2 cursor-pointer pb-2.5 text-[13px] font-medium text-[#0F172A] dark:text-white select-none">
          <input
            type="checkbox"
            checked={isDefault}
            onChange={(e) => setIsDefault(e.target.checked)}
            className="w-4 h-4 rounded text-[#5B46F6] focus:ring-[#5B46F6] cursor-pointer"
          />
          <span>Default template</span>
        </label>

        {/* Save Template Button */}
        <button
          type="button"
          onClick={() => handleSaveTemplate()}
          className="bg-[#5B46F6] hover:bg-[#4F46E5] text-white rounded-full px-5 py-2.5 text-[13px] font-semibold cursor-pointer inline-flex items-center gap-1.5 shadow-xs transition-colors"
        >
          <Save className="w-4 h-4" />
          <span>Save template</span>
        </button>
      </div>

      {/* 3. Bulk Counter & Scope Toolbar */}
      <div className="bg-white/80 dark:bg-[#151B2E]/80 backdrop-blur-xs rounded-xl border border-[#E2E8F0] dark:border-[#232C47] px-4 py-3 flex flex-wrap items-center justify-between gap-3 text-[13px] shadow-2xs">
        {/* Live Counter */}
        <div className="flex items-center gap-2">
          <SlidersHorizontal className="w-4 h-4 text-[#5B46F6]" />
          <span className="text-[#64748B] dark:text-[#8E98B8]">
            <strong className="text-[#0F172A] dark:text-white font-bold">{grantedCount}</strong> of{' '}
            <strong className="text-[#0F172A] dark:text-white font-bold">{TOTAL_PERMISSIONS_COUNT}</strong> pages granted
            ({scopeCounts.own} own, {scopeCounts.team} team, {scopeCounts.all} all data)
          </span>
        </div>

        {/* Quick Toggles & Bulk Scope */}
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={handleSelectAll}
            className="border border-[#CBD5E1] dark:border-[#334155] hover:bg-slate-50 dark:hover:bg-slate-800 text-[#0F172A] dark:text-white rounded-lg px-3 py-1.5 text-[12px] font-medium inline-flex items-center gap-1 cursor-pointer transition-colors"
          >
            <CheckSquare className="w-3.5 h-3.5 text-[#5B46F6]" />
            <span>Select all access</span>
          </button>

          <button
            type="button"
            onClick={handleClearAll}
            className="border border-[#CBD5E1] dark:border-[#334155] hover:bg-slate-50 dark:hover:bg-slate-800 text-[#0F172A] dark:text-white rounded-lg px-3 py-1.5 text-[12px] font-medium inline-flex items-center gap-1 cursor-pointer transition-colors"
          >
            <Square className="w-3.5 h-3.5 text-slate-400" />
            <span>Clear all</span>
          </button>

          <div className="flex items-center gap-1.5 pl-2 border-l border-[#E2E8F0] dark:border-[#232C47]">
            <span className="text-[12px] text-[#64748B] dark:text-[#8E98B8]">
              Set every granted page to:
            </span>
            <select
              value={bulkScope}
              onChange={(e) => handleApplyBulkScope(e.target.value)}
              className="border border-[#CBD5E1] dark:border-[#334155] bg-white dark:bg-[#111629] text-[#0F172A] dark:text-white rounded-lg px-2 py-1 text-[12px] font-semibold cursor-pointer outline-hidden focus:border-[#5B46F6]"
            >
              <option value="">...</option>
              <option value="own">Own data</option>
              <option value="team">Team data</option>
              <option value="all">All data</option>
            </select>
          </div>
        </div>
      </div>

      {/* 4. Section 1 — CORE FUNCTIONS */}
      <div className="space-y-3.5">
        <div className="flex items-center gap-2">
          <span className="text-[12px] font-bold tracking-wider uppercase text-[#5B46F6] bg-indigo-50 dark:bg-indigo-950/50 px-2.5 py-1 rounded-md border border-indigo-200 dark:border-indigo-900">
            CORE FUNCTIONS
          </span>
          <span className="text-[12px] text-[#64748B] dark:text-[#8E98B8]">
            Essential day-to-day operations and workflows
          </span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 items-start">
          {coreModules.map(renderModuleCard)}
        </div>
      </div>

      {/* 5. Section 2 — ADMIN FUNCTIONS */}
      <div className="space-y-3.5 pt-4">
        <div className="flex items-center gap-2">
          <span className="text-[12px] font-bold tracking-wider uppercase text-[#059669] bg-emerald-50 dark:bg-emerald-950/50 px-2.5 py-1 rounded-md border border-emerald-200 dark:border-emerald-900">
            ADMIN FUNCTIONS
          </span>
          <span className="text-[12px] text-[#64748B] dark:text-[#8E98B8]">
            Configuration, billing, suppliers, user accounts, and system settings
          </span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 items-start">
          {adminModules.map(renderModuleCard)}
        </div>
      </div>

      {/* 6. "Apply to users" Modal */}
      {showApplyModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs">
          <div className="bg-white dark:bg-[#151B2E] border border-[#E2E8F0] dark:border-[#232C47] rounded-2xl w-full max-w-lg p-6 shadow-2xl space-y-4 animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between pb-3 border-b border-[#E2E8F0] dark:border-[#232C47]">
              <div className="flex items-center gap-2">
                <Users className="w-5 h-5 text-[#5B46F6]" />
                <h3 className="text-[16px] font-bold text-[#0F172A] dark:text-white">
                  Apply Template to Staff Users
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowApplyModal(false)}
                className="text-slate-400 hover:text-slate-600 dark:hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-[13px] text-[#64748B] dark:text-[#8E98B8]">
              Select which staff members should receive the <strong>{templateName}</strong> template (
              <strong>{grantedCount} pages granted</strong>). This will immediately update their page access.
            </p>

            {/* Quick Select All Users */}
            <div className="flex items-center justify-between pt-1">
              <span className="text-[12px] font-semibold text-[#334155] dark:text-[#CBD5E1]">
                Active Staff ({staffUsers.filter((u) => u.status === 'Active').length})
              </span>
              <button
                type="button"
                onClick={() => {
                  const activeIds = staffUsers.filter((u) => u.status === 'Active').map((u) => u.id);
                  if (selectedUserIds.length === activeIds.length) {
                    setSelectedUserIds([]);
                  } else {
                    setSelectedUserIds(activeIds);
                  }
                }}
                className="text-[12px] font-semibold text-[#5B46F6] hover:underline cursor-pointer"
              >
                {selectedUserIds.length === staffUsers.filter((u) => u.status === 'Active').length
                  ? 'Deselect all'
                  : 'Select all'}
              </button>
            </div>

            {/* Staff User List */}
            <div className="max-h-60 overflow-y-auto space-y-2 border border-[#E2E8F0] dark:border-[#232C47] rounded-xl p-3 divide-y divide-[#F1F5F9] dark:divide-[#232C47]">
              {staffUsers
                .filter((u) => u.status === 'Active')
                .map((u) => {
                  const isChecked = selectedUserIds.includes(u.id);

                  return (
                    <label
                      key={u.id}
                      className="flex items-center justify-between py-2 first:pt-0 cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800/40 rounded px-2"
                    >
                      <div className="flex items-center gap-2.5">
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={() => {
                            if (isChecked) {
                              setSelectedUserIds(selectedUserIds.filter((id) => id !== u.id));
                            } else {
                              setSelectedUserIds([...selectedUserIds, u.id]);
                            }
                          }}
                          className="w-4 h-4 rounded text-[#5B46F6] focus:ring-[#5B46F6] cursor-pointer"
                        />
                        <div>
                          <span className="font-semibold text-[13px] text-[#0F172A] dark:text-white block">
                            {u.name}
                          </span>
                          <span className="text-[11.5px] text-[#64748B] dark:text-[#8E98B8]">
                            {u.email} · {u.role}
                          </span>
                        </div>
                      </div>

                      <span className="text-[11px] font-mono font-semibold text-[#64748B] dark:text-[#8E98B8] bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded">
                        {u.pagesGranted} pages
                      </span>
                    </label>
                  );
                })}
            </div>

            {/* Modal Actions */}
            <div className="flex items-center justify-end gap-2 pt-3 border-t border-[#E2E8F0] dark:border-[#232C47]">
              <button
                type="button"
                onClick={() => setShowApplyModal(false)}
                className="px-4 py-2 text-[12.5px] font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleApplyToUsers}
                disabled={selectedUserIds.length === 0}
                className="px-5 py-2 text-[12.5px] font-semibold bg-[#5B46F6] hover:bg-[#4F46E5] text-white rounded-xl shadow-xs cursor-pointer inline-flex items-center gap-1.5 disabled:opacity-40 disabled:cursor-not-allowed"
              >
                <Check className="w-4 h-4" />
                <span>Apply to {selectedUserIds.length} user(s)</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default EditPermissionTemplatePage;
