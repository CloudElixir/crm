import React, { useState, useMemo } from 'react';
import { useNavigate, Navigate } from 'react-router-dom';
import {
  Plus,
  Search,
  Pencil,
  KeyRound,
  UserX,
  UserCheck,
  CheckCircle2,
  X,
} from 'lucide-react';
import { useQuotation } from '@/context/QuotationContext';
import { CompanyStaffUser } from '@/types/quotation';

export const UsersPage: React.FC = () => {
  const navigate = useNavigate();
  const {
    authUser,
    staffUsers,
    toggleStaffStatus,
    resetStaffPassword,
  } = useQuotation();

  // Strict role guard: Agency Admin (Harish) only
  const isAdmin = authUser?.role === 'Agency Admin' || authUser?.role === 'Agency Admin' || authUser?.role === 'Company Admin' || (authUser?.role as any) === 'admin';
  if (!isAdmin) {
    return <Navigate to="/dashboard" replace state={{ accessDenied: true }} />;
  }

  // Filter & Search states
  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState('All');

  // Password reset toast state
  const [resetSuccessNotice, setResetSuccessNotice] = useState<string | null>(null);

  // Filter staff users
  const filteredUsers = useMemo(() => {
    return staffUsers.filter((user) => {
      // Role / Status filter
      if (filterType === 'Active' && user.status !== 'Active') return false;
      if (filterType === 'Inactive' && user.status !== 'Inactive') return false;
      if (filterType === 'Staff' && user.role !== 'Staff') return false;
      if (filterType === 'Manager' && user.role !== 'Manager') return false;
      if (filterType === 'Customer Support' && user.role !== 'Customer Support') return false;

      // Search query
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        const matches =
          user.name.toLowerCase().includes(q) ||
          user.username.toLowerCase().includes(q) ||
          user.email.toLowerCase().includes(q);
        if (!matches) return false;
      }
      return true;
    });
  }, [staffUsers, filterType, searchQuery]);

  // Trigger password reset
  const handleResetPassword = (user: CompanyStaffUser) => {
    resetStaffPassword(user.id);
    setResetSuccessNotice(`Password reset instructions sent for ${user.name} (${user.email})`);
    setTimeout(() => setResetSuccessNotice(null), 4000);
  };

  // Helper for initials
  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map((part) => part[0])
      .join('')
      .slice(0, 2)
      .toUpperCase();
  };

  return (
    <div className="bg-[#F4F6FB] dark:bg-[#0E1324] min-h-[calc(100vh-56px)] p-6 space-y-5 transition-colors">
      {/* 1. Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-[22px] font-bold text-[#0F172A] dark:text-white tracking-tight">
            Users
          </h1>
          <p className="text-[13px] text-[#64748B] dark:text-[#8E98B8] mt-0.5">
            Staff logins for your company. 9 of 11 active logins used (admins included).
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => navigate('/users/permission-templates')}
            className="border border-[#CBD5E1] dark:border-[#26304D] bg-white dark:bg-[#151B2E] text-[#334155] dark:text-[#CBD5E1] hover:bg-slate-50 dark:hover:bg-[#1E2640] rounded-full px-4 py-2 text-[13px] font-semibold inline-flex items-center gap-1.5 shadow-2xs cursor-pointer transition-colors"
          >
            <span>Permission templates</span>
          </button>
          <button
            type="button"
            onClick={() => navigate('/users/new')}
            className="bg-[#5B46F6] hover:bg-[#4F46E5] text-white rounded-full px-4 py-2 text-[13px] font-semibold inline-flex items-center gap-1.5 shadow-xs cursor-pointer transition-colors"
          >
            <Plus className="w-4 h-4" />
            <span>Add new user</span>
          </button>
        </div>
      </div>

      {/* Reset Notice Banner */}
      {resetSuccessNotice && (
        <div className="rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 px-4 py-3 flex items-center justify-between text-emerald-700 dark:text-emerald-300 text-[12.5px] font-medium shadow-2xs animate-in fade-in">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{resetSuccessNotice}</span>
          </div>
          <button
            type="button"
            onClick={() => setResetSuccessNotice(null)}
            className="text-emerald-500 hover:text-emerald-800 dark:hover:text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* 2. Filter Row */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3">
          {/* Search input */}
          <div className="bg-white dark:bg-[#151B2E] border border-[#E2E8F0] dark:border-[#26304D] rounded-xl px-3.5 py-1.5 flex items-center gap-2 w-full sm:w-[270px] shadow-2xs focus-within:border-[#5B46F6]">
            <Search className="w-4 h-4 text-[#94A3B8] shrink-0" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search username, name or email"
              className="text-[12px] text-[#0F172A] dark:text-white placeholder:text-[#94A3B8] dark:placeholder:text-[#64748B] w-full outline-none bg-transparent"
            />
          </div>

          {/* Role / Status dropdown */}
          <select
            value={filterType}
            onChange={(e) => setFilterType(e.target.value)}
            className="text-[12.5px] border border-[#E2E8F0] dark:border-[#26304D] rounded-xl px-3 py-1.5 bg-white dark:bg-[#151B2E] text-[#0F172A] dark:text-white outline-none cursor-pointer shadow-2xs"
          >
            <option value="All">All Users</option>
            <option value="Active">Active Only</option>
            <option value="Inactive">Inactive Only</option>
            <option value="Staff">Staff</option>
            <option value="Manager">Manager</option>
            <option value="Customer Support">Customer Support</option>
          </select>
        </div>

        <div className="text-[12px] text-[#64748B] dark:text-[#8E98B8] font-medium">
          1–{filteredUsers.length} of {staffUsers.length}
        </div>
      </div>

      {/* 3. Indigo Table */}
      <div className="bg-white dark:bg-[#151B2E] rounded-2xl border border-[#E2E8F0] dark:border-[#232C47] shadow-2xs overflow-hidden">
        {/* Table Header */}
        <div className="bg-gradient-to-r from-[#4338CA] via-[#4F46E5] to-[#3B82F6] text-white px-5 py-3 text-[11px] font-bold uppercase tracking-wider grid grid-cols-[1.8fr_1.5fr_130px_100px_160px_110px_110px] items-center gap-3">
          <div>USER</div>
          <div>EMAIL</div>
          <div>ROLE</div>
          <div>STATUS</div>
          <div>LAST LOGIN</div>
          <div>CREATED</div>
          <div className="text-right">ACTIONS</div>
        </div>

        {/* Table Rows */}
        <div className="divide-y divide-[#F1F5F9] dark:divide-[#232C47]">
          {filteredUsers.map((user) => (
            <div
              key={user.id}
              onClick={() => navigate(`/users/${user.id}/edit`)}
              className="px-5 py-3.5 grid grid-cols-[1.8fr_1.5fr_130px_100px_160px_110px_110px] items-center gap-3 text-[12.5px] hover:bg-slate-50/70 dark:hover:bg-white/[0.02] transition-colors cursor-pointer"
            >
              {/* User: Avatar + Name + #ID · username */}
              <div className="flex items-center gap-3 min-w-0 pr-2">
                <div className="w-8 h-8 rounded-full bg-[#5B46F6] text-white font-bold text-[12px] flex items-center justify-center shrink-0 shadow-2xs">
                  {getInitials(user.name)}
                </div>
                <div className="min-w-0">
                  <div className="font-bold text-[#0F172A] dark:text-white leading-tight truncate hover:text-[#5B46F6] dark:hover:text-[#818CF8]">
                    {user.name}
                  </div>
                  <div className="text-[11px] text-[#64748B] dark:text-[#8E98B8] mt-0.5 truncate">
                    #{user.idNumber} · {user.username}
                  </div>
                </div>
              </div>

              {/* Email */}
              <div className="text-[#334155] dark:text-[#CBD5E1] truncate font-mono text-[12px] pr-2">
                {user.email}
              </div>

              {/* Role */}
              <div>
                <span className="text-[11.5px] font-medium px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                  {user.role}
                </span>
              </div>

              {/* Status */}
              <div>
                <span
                  className={`text-[11px] font-bold px-2 py-0.5 rounded-full inline-flex items-center gap-1 ${
                    user.status === 'Active'
                      ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300'
                      : 'bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400'
                  }`}
                >
                  <span
                    className={`w-1.5 h-1.5 rounded-full ${
                      user.status === 'Active' ? 'bg-emerald-500' : 'bg-slate-400'
                    }`}
                  />
                  <span>{user.status}</span>
                </span>
              </div>

              {/* Last Login */}
              <div className="text-[#64748B] dark:text-[#8E98B8] text-[12px]">
                {user.lastLogin}
              </div>

              {/* Created */}
              <div className="text-[#64748B] dark:text-[#8E98B8] text-[12px]">
                {user.createdAt}
              </div>

              {/* Actions */}
              <div className="flex items-center justify-end gap-1.5" onClick={(e) => e.stopPropagation()}>
                {/* Edit Pencil */}
                <button
                  type="button"
                  onClick={() => navigate(`/users/${user.id}/edit`)}
                  className="w-7 h-7 rounded-lg border border-[#E2E8F0] dark:border-[#26304D] hover:bg-slate-100 dark:hover:bg-[#1E2540] flex items-center justify-center text-[#64748B] dark:text-[#CBD5E1] transition-colors cursor-pointer"
                  title="Edit user"
                >
                  <Pencil className="w-3.5 h-3.5" />
                </button>

                {/* Reset Password */}
                <button
                  type="button"
                  onClick={() => handleResetPassword(user)}
                  className="w-7 h-7 rounded-lg border border-[#E2E8F0] dark:border-[#26304D] hover:bg-amber-50 dark:hover:bg-amber-950/30 flex items-center justify-center text-amber-600 dark:text-amber-400 transition-colors cursor-pointer"
                  title="Reset password"
                >
                  <KeyRound className="w-3.5 h-3.5" />
                </button>

                {/* Toggle Status */}
                <button
                  type="button"
                  onClick={() => toggleStaffStatus(user.id)}
                  className={`w-7 h-7 rounded-lg border border-[#E2E8F0] dark:border-[#26304D] flex items-center justify-center transition-colors cursor-pointer ${
                    user.status === 'Active'
                      ? 'hover:bg-red-50 dark:hover:bg-red-950/30 text-red-500'
                      : 'hover:bg-emerald-50 dark:hover:bg-emerald-950/30 text-emerald-500'
                  }`}
                  title={user.status === 'Active' ? 'Deactivate user' : 'Activate user'}
                >
                  {user.status === 'Active' ? (
                    <UserX className="w-3.5 h-3.5" />
                  ) : (
                    <UserCheck className="w-3.5 h-3.5" />
                  )}
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default UsersPage;
