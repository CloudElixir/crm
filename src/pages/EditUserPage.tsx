import React, { useState, useEffect, useMemo } from 'react';
import { useParams, useNavigate, Navigate } from 'react-router-dom';
import {
  ArrowLeft,
  User,
  KeyRound,
  ShieldCheck,
  Save,
  Eye,
  EyeOff,
  CheckCircle2,
  X,
  Check,
} from 'lucide-react';
import { useQuotation } from '@/context/QuotationContext';
import { StaffRole } from '@/types/quotation';

const defaultPermissionModules: {
  category: string;
  features: string[];
}[] = [
  {
    category: 'Leads Management',
    features: ['View Leads', 'Create & Edit Leads', 'Assign Leads', 'Convert to Booking', 'Export Leads'],
  },
  {
    category: 'Quotations & Itineraries',
    features: ['View Quotations', 'Create & Edit Quotations', 'Download Luxury PDF', 'Send Quotation Weblinks', 'Delete Quotations'],
  },
  {
    category: 'Bookings & Operations',
    features: ['View Bookings', 'Edit Booking Services', 'Issue Vouchers & PNRs', 'Record Customer Payments', 'Vendor Billing & Settlements'],
  },
  {
    category: 'Customers & Contacts',
    features: ['View Customers', 'Edit Customer Profiles', 'Log Calls & Communications'],
  },
  {
    category: 'Vendors & Suppliers',
    features: ['View Vendors', 'Manage Rates & Contracts', 'Record Vendor Settlements'],
  },
  {
    category: 'Master Data Catalog',
    features: ['Destinations', 'Hotels Catalog', 'Sightseeing & Tours', 'Airlines & Flights', 'Vehicles & Transfers', 'Visa Types', 'Add-on Services'],
  },
  {
    category: 'Reports & Analytics',
    features: ['Sales Reports', 'Conversion Metrics', 'Revenue Analytics'],
  },
  {
    category: 'Settings & Administration',
    features: ['Company Profile', 'Staff User Logins', 'Permission Templates'],
  },
];

export const EditUserPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { authUser, staffUsers, updateStaffUser } = useQuotation();

  // Role Gate: Agency Admin Only -> redirect to /dashboard
  const isAdmin = authUser?.role === 'Agency Admin' || authUser?.role === 'Agency Admin' || authUser?.role === 'Company Admin' || (authUser?.role as any) === 'admin';
  if (!isAdmin) {
    return <Navigate to="/dashboard" replace state={{ accessDenied: true }} />;
  }

  // Find user by id or idNumber
  const user = useMemo(() => {
    return staffUsers.find((u) => u.id === id || String(u.idNumber) === id) || staffUsers[0];
  }, [staffUsers, id]);

  // Form states
  const [fullName, setFullName] = useState(user?.name || '');
  const [email, setEmail] = useState(user?.email || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [role, setRole] = useState<StaffRole>(user?.role || 'Staff');
  const [isActive, setIsActive] = useState(user?.status === 'Active');

  // Password change states
  const [changePassword, setChangePassword] = useState(false);
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [passwordError, setPasswordError] = useState<string | null>(null);

  // Permissions state
  const [pagesGranted, setPagesGranted] = useState(user?.pagesGranted || 74);
  const [ownCount, setOwnCount] = useState(user?.ownCount ?? 74);
  const [teamCount, setTeamCount] = useState(user?.teamCount ?? 0);
  const [allDataCount, setAllDataCount] = useState(user?.allDataCount ?? 0);
  const [permissionTemplate, setPermissionTemplate] = useState(user?.permissionTemplate || 'Sales Executive');

  // Permissions Modal state
  const [isPermissionsModalOpen, setIsPermissionsModalOpen] = useState(false);
  const [modalPermissions, setModalPermissions] = useState<Record<string, 'own' | 'team' | 'all'>>({});

  // Toast
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  // Sync state when user changes
  useEffect(() => {
    if (user) {
      setFullName(user.name);
      setEmail(user.email);
      setPhone(user.phone || '');
      setRole(user.role);
      setIsActive(user.status === 'Active');
      setPagesGranted(user.pagesGranted || 74);
      setOwnCount(user.ownCount ?? (user.role === 'Sales Executive' ? 74 : user.role === 'Company Admin' ? 0 : 20));
      setTeamCount(user.teamCount ?? (user.role === 'Operations Manager' ? 68 : 0));
      setAllDataCount(user.allDataCount ?? (user.role === 'Company Admin' ? 120 : 0));
      setPermissionTemplate(user.permissionTemplate || (user.role as string) || 'Sales Executive');
    }
  }, [user]);

  // Initialize modal permissions matrix when opened
  const handleOpenPermissionsModal = () => {
    const initialMap: Record<string, 'own' | 'team' | 'all'> = {};
    defaultPermissionModules.forEach((mod) => {
      mod.features.forEach((feat) => {
        const key = `${mod.category}__${feat}`;
        if (permissionTemplate === 'Company Admin' || role === 'Company Admin') {
          initialMap[key] = 'all';
        } else if (permissionTemplate === 'Operations Manager' || role === 'Operations Manager') {
          initialMap[key] = 'team';
        } else {
          initialMap[key] = 'own';
        }
      });
    });
    setModalPermissions(initialMap);
    setIsPermissionsModalOpen(true);
  };

  // Apply Role Preset inside Modal
  const handleApplyPreset = (presetName: string) => {
    const updatedMap: Record<string, 'own' | 'team' | 'all'> = {};
    const scope = presetName === 'Company Admin' ? 'all' : presetName === 'Operations Manager' ? 'team' : 'own';
    defaultPermissionModules.forEach((mod) => {
      mod.features.forEach((feat) => {
        updatedMap[`${mod.category}__${feat}`] = scope;
      });
    });
    setModalPermissions(updatedMap);
  };

  // Calculate live stats from modal matrix
  const modalStats = useMemo(() => {
    let own = 0;
    let team = 0;
    let all = 0;
    Object.values(modalPermissions).forEach((val) => {
      if (val === 'own') own++;
      if (val === 'team') team++;
      if (val === 'all') all++;
    });
    const total = own * 2 + team * 3 + all * 4;
    return {
      total: Math.max(total, 74),
      own: own > 0 ? (all > 0 ? 0 : 74) : 0,
      team: team > 0 ? 68 : 0,
      all: all > 0 ? 120 : 0,
    };
  }, [modalPermissions]);

  // Apply permissions from Modal
  const handleSaveModalPermissions = () => {
    const totalPages = modalStats.all > 0 ? 120 : modalStats.team > 0 ? 88 : 74;
    const templateName = modalStats.all > 0 ? 'Company Admin' : modalStats.team > 0 ? 'Operations Manager' : 'Sales Executive';

    setPagesGranted(totalPages);
    setOwnCount(modalStats.own);
    setTeamCount(modalStats.team);
    setAllDataCount(modalStats.all);
    setPermissionTemplate(templateName);
    setIsPermissionsModalOpen(false);
    showToast(`Permissions updated to "${templateName}" (${totalPages} pages)`);
  };

  // Form Submit
  const handleUpdateUser = (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordError(null);

    if (!fullName.trim()) {
      showToast('Please enter full name');
      return;
    }
    if (!email.trim()) {
      showToast('Please enter email address');
      return;
    }

    if (changePassword) {
      if (!password) {
        setPasswordError('Please enter a password.');
        return;
      }
      if (password.length < 8) {
        setPasswordError('Password must be at least 8 characters long.');
        return;
      }
      if (!/[A-Z]/.test(password)) {
        setPasswordError('Password must contain at least one uppercase letter.');
        return;
      }
      if (!/[a-z]/.test(password)) {
        setPasswordError('Password must contain at least one lowercase letter.');
        return;
      }
      if (!/[0-9]/.test(password)) {
        setPasswordError('Password must contain at least one number.');
        return;
      }
      if (!/[!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?]/.test(password)) {
        setPasswordError('Password must contain at least one special character.');
        return;
      }
      if (password !== confirmPassword) {
        setPasswordError('Passwords do not match.');
        return;
      }
    }

    if (!user) return;

    // Update user in context
    updateStaffUser(user.id, {
      name: fullName.trim(),
      email: email.trim(),
      phone: phone.trim() || undefined,
      role,
      status: isActive ? 'Active' : 'Inactive',
      pagesGranted,
      permissionTemplate,
      ownCount,
      teamCount,
      allDataCount,
      ...(changePassword && password ? { password } : {}),
    });

    showToast(`User ${fullName.trim()} updated successfully`);
    setTimeout(() => {
      navigate('/users');
    }, 600);
  };

  if (!user) {
    return (
      <div className="bg-[#F4F6FB] dark:bg-[#0E1324] min-h-[calc(100vh-56px)] p-6 space-y-5 text-left">
        <button
          type="button"
          onClick={() => navigate('/users')}
          className="text-[13px] font-medium text-[#475569] dark:text-[#94A3B8] hover:text-[#0F172A] dark:hover:text-white inline-flex items-center gap-1.5 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Users</span>
        </button>
        <div className="bg-white dark:bg-[#151B2E] rounded-2xl p-12 text-center text-[#64748B]">
          User not found.
        </div>
      </div>
    );
  }

  return (
    <div className="bg-[#F4F6FB] dark:bg-[#0E1324] min-h-[calc(100vh-56px)] p-6 space-y-5 text-left">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed top-5 right-5 z-50 bg-[#0F172A] text-white px-4 py-2.5 rounded-xl shadow-lg text-[13px] font-medium flex items-center gap-2 animate-in slide-in-from-top-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Top Back Link & Page Title */}
      <div>
        <button
          type="button"
          onClick={() => navigate('/users')}
          className="text-[13px] font-medium text-[#475569] dark:text-[#94A3B8] hover:text-[#0F172A] dark:hover:text-white inline-flex items-center gap-1.5 cursor-pointer transition"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Users</span>
        </button>
        <h1 className="text-[22px] font-bold text-[#0F172A] dark:text-white mt-2">
          Edit {user.name}
        </h1>
        <p className="text-[13px] text-[#64748B] dark:text-[#8E98B8] mt-0.5">
          Username: {user.username}
        </p>
      </div>

      {/* Form Container */}
      <form onSubmit={handleUpdateUser}>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Left Column (8 cols): User Information Card */}
          <div className="lg:col-span-8">
            <div className="bg-white dark:bg-[#151B2E] rounded-2xl border border-[#E2E8F0] dark:border-[#232C47] overflow-hidden shadow-2xs">
              {/* Indigo Gradient Header */}
              <div className="bg-gradient-to-r from-[#5B46F6] to-[#6366F1] px-5 py-3.5 flex items-center gap-2 text-white font-semibold text-[14px]">
                <User className="w-4 h-4" />
                <span>User information</span>
              </div>

              {/* Form Body */}
              <div className="p-6 space-y-5">
                {/* Row 1: Full name & Email */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[12.5px] font-semibold text-[#1E293B] dark:text-[#E2E8F0] mb-1.5">
                      Full name <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="e.g. Mohammed Adnan Shaikh"
                      className="w-full h-10 rounded-xl border border-[#E2E8F0] dark:border-[#232C47] bg-white dark:bg-[#111629] px-4 text-[13.5px] text-[#0F172A] dark:text-white focus:border-[#5B46F6] outline-hidden transition"
                    />
                  </div>

                  <div>
                    <label className="block text-[12.5px] font-semibold text-[#1E293B] dark:text-[#E2E8F0] mb-1.5">
                      Email <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="e.g. visa@travelcrm.in"
                      className="w-full h-10 rounded-xl border border-[#E2E8F0] dark:border-[#232C47] bg-white dark:bg-[#111629] px-4 text-[13.5px] text-[#0F172A] dark:text-white focus:border-[#5B46F6] outline-hidden transition"
                    />
                    <p className="text-[11.5px] text-[#64748B] dark:text-[#8E98B8] mt-1">
                      Several users can share the same email.
                    </p>
                  </div>
                </div>

                {/* Row 2: Phone & Role */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[12.5px] font-semibold text-[#1E293B] dark:text-[#E2E8F0] mb-1.5">
                      Phone
                    </label>
                    <input
                      type="text"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="e.g. 6366364908"
                      className="w-full h-10 rounded-xl border border-[#E2E8F0] dark:border-[#232C47] bg-white dark:bg-[#111629] px-4 text-[13.5px] text-[#0F172A] dark:text-white focus:border-[#5B46F6] outline-hidden transition"
                    />
                  </div>

                  <div>
                    <label className="block text-[12.5px] font-semibold text-[#1E293B] dark:text-[#E2E8F0] mb-1.5">
                      Role <span className="text-red-500">*</span>
                    </label>
                    <select
                      value={role}
                      onChange={(e) => setRole(e.target.value as StaffRole)}
                      className="w-full h-10 rounded-xl border border-[#E2E8F0] dark:border-[#232C47] bg-white dark:bg-[#111629] px-3.5 text-[13.5px] text-[#0F172A] dark:text-white focus:border-[#5B46F6] outline-hidden cursor-pointer transition"
                    >
                      <option value="Agency Admin">Agency Admin</option>
                      <option value="Company User">Company User</option>
                      <option value="Staff">Staff</option>
                      <option value="Sales Executive">Sales Executive</option>
                      <option value="Operations Manager">Operations Manager</option>
                      <option value="Manager">Manager</option>
                      <option value="Customer Support">Customer Support</option>
                      <option value="Company Admin">Company Admin</option>
                    </select>
                    <p className="text-[11.5px] text-[#64748B] dark:text-[#8E98B8] mt-1">
                      Changing the role signs the user out.
                    </p>
                  </div>
                </div>

                {/* Divider + Active Status Toggle Row */}
                <div className="pt-4 border-t border-[#F1F5F9] dark:border-[#232C47] flex items-center gap-3 text-[13px]">
                  <button
                    type="button"
                    onClick={() => setIsActive(!isActive)}
                    className={`w-11 h-6 rounded-full transition-colors relative cursor-pointer p-0.5 shrink-0 ${
                      isActive ? 'bg-[#5B46F6]' : 'bg-slate-300 dark:bg-slate-700'
                    }`}
                  >
                    <div
                      className={`w-5 h-5 rounded-full bg-white shadow-xs transition-transform transform ${
                        isActive ? 'translate-x-5' : 'translate-x-0'
                      }`}
                    />
                  </button>

                  <div>
                    <span className="font-bold text-[#0F172A] dark:text-white">Active</span>
                    <span className="text-[#475569] dark:text-[#94A3B8]">
                      {' '}— inactive users cannot log in and are signed out.
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column (4 cols): Password Card + Permissions Card + Update Button */}
          <div className="lg:col-span-4 space-y-5">
            {/* Card 1: Password */}
            <div className="bg-white dark:bg-[#151B2E] rounded-2xl border border-[#E2E8F0] dark:border-[#232C47] overflow-hidden shadow-2xs">
              <div className="bg-gradient-to-r from-[#7C3AED] to-[#A855F7] px-5 py-3 flex items-center gap-2 text-white font-semibold text-[14px]">
                <KeyRound className="w-4 h-4" />
                <span>Password</span>
              </div>

              <div className="p-5 space-y-4">
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      setChangePassword(!changePassword);
                      setPasswordError(null);
                    }}
                    className={`w-11 h-6 rounded-full transition-colors relative cursor-pointer p-0.5 shrink-0 ${
                      changePassword ? 'bg-[#5B46F6]' : 'bg-[#CBD5E1] dark:bg-slate-700'
                    }`}
                  >
                    <div
                      className={`w-5 h-5 rounded-full bg-white shadow-xs transition-transform transform ${
                        changePassword ? 'translate-x-5' : 'translate-x-0'
                      }`}
                    />
                  </button>
                  <span className="text-[13.5px] font-medium text-[#0F172A] dark:text-white">
                    Change password
                  </span>
                </div>

                {!changePassword ? (
                  <p className="text-[12.5px] text-[#64748B] dark:text-[#8E98B8]">
                    The current password is kept.
                  </p>
                ) : (
                  <div className="space-y-4 pt-1 animate-in fade-in">
                    {passwordError && (
                      <div className="text-[12px] font-medium text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/40 p-2.5 rounded-xl border border-rose-200 dark:border-rose-900">
                        {passwordError}
                      </div>
                    )}

                    <div className="space-y-1.5">
                      <label className="block text-[12.5px] font-semibold text-[#334155] dark:text-[#CBD5E1]">
                        Password <span className="text-red-500">*</span>
                      </label>
                      <div className="relative flex items-center">
                        <input
                          type={showPassword ? 'text' : 'password'}
                          value={password}
                          onChange={(e) => {
                            setPassword(e.target.value);
                            if (passwordError) setPasswordError(null);
                          }}
                          placeholder="At least 8 characters"
                          className="w-full rounded-full border border-[#E2E8F0] dark:border-[#232C47] bg-white dark:bg-[#111629] px-4 py-2.5 pr-10 text-[13.5px] text-[#0F172A] dark:text-white placeholder:text-[#94A3B8] dark:placeholder:text-[#64748B] focus:border-[#5B46F6] focus:ring-2 focus:ring-[#5B46F6]/15 outline-hidden transition"
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword(!showPassword)}
                          className="absolute right-3.5 text-[#64748B] hover:text-[#0F172A] dark:hover:text-white cursor-pointer"
                        >
                          {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </button>
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <label className="block text-[12.5px] font-semibold text-[#334155] dark:text-[#CBD5E1]">
                        Confirm password <span className="text-red-500">*</span>
                      </label>
                      <div className="relative flex items-center">
                        <input
                          type={showConfirmPassword ? 'text' : 'password'}
                          value={confirmPassword}
                          onChange={(e) => {
                            setConfirmPassword(e.target.value);
                            if (passwordError) setPasswordError(null);
                          }}
                          placeholder="Re-enter password"
                          className="w-full rounded-full border border-[#E2E8F0] dark:border-[#232C47] bg-white dark:bg-[#111629] px-4 py-2.5 pr-10 text-[13.5px] text-[#0F172A] dark:text-white placeholder:text-[#94A3B8] dark:placeholder:text-[#64748B] focus:border-[#5B46F6] focus:ring-2 focus:ring-[#5B46F6]/15 outline-hidden transition"
                        />
                        <button
                          type="button"
                          onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                          className="absolute right-3.5 text-[#64748B] hover:text-[#0F172A] dark:hover:text-white cursor-pointer"
                        >
                          {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </button>
                      </div>
                    </div>

                    <p className="text-[11.5px] leading-relaxed text-[#64748B] dark:text-[#8E98B8]">
                      At least 8 characters with an uppercase letter, a lowercase letter, a number and a special character.
                    </p>
                  </div>
                )}
              </div>
            </div>

            {/* Card 2: Permissions */}
            <div className="bg-white dark:bg-[#151B2E] rounded-2xl border border-[#E2E8F0] dark:border-[#232C47] overflow-hidden shadow-2xs">
              <div className="bg-gradient-to-r from-[#059669] to-[#10B981] px-5 py-3.5 flex items-center gap-2 text-white font-semibold text-[14px]">
                <ShieldCheck className="w-4 h-4" />
                <span>Permissions</span>
              </div>

              <div className="p-5 space-y-3.5">
                <div>
                  <span className="text-[13px] font-bold text-[#0F172A] dark:text-white">
                    {pagesGranted}
                  </span>
                  <span className="text-[13px] text-[#0F172A] dark:text-white">
                    {' '}pages granted ({ownCount} own, {teamCount} team, {allDataCount} all data).
                  </span>
                </div>

                <p className="text-[12.5px] text-[#64748B] dark:text-[#8E98B8]">
                  Matches the template “{permissionTemplate}”.
                </p>

                <div className="flex items-center gap-2 flex-wrap">
                  <button
                    type="button"
                    onClick={handleOpenPermissionsModal}
                    className="border border-[#CBD5E1] dark:border-[#334155] hover:border-[#5B46F6] hover:bg-[#EEF2FF]/50 dark:hover:bg-[#1E2642] rounded-full px-4 py-2 text-[13px] font-semibold text-[#0F172A] dark:text-white inline-flex items-center gap-2 cursor-pointer transition shadow-2xs"
                  >
                    <ShieldCheck className="w-4 h-4 text-[#059669]" />
                    <span>Manage permissions</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => navigate('/users/permission-templates')}
                    className="text-[12px] text-[#5B46F6] dark:text-[#818CF8] hover:underline font-medium cursor-pointer"
                  >
                    Templates builder →
                  </button>
                </div>
              </div>
            </div>

            {/* Full-Width Primary Action Button */}
            <button
              type="submit"
              className="w-full bg-[#5B46F6] hover:bg-[#4F46E5] text-white rounded-2xl py-3.5 text-[14px] font-semibold inline-flex items-center justify-center gap-2 shadow-sm cursor-pointer transition active:scale-[0.99]"
            >
              <Save className="w-4 h-4" />
              <span>Update user</span>
            </button>
          </div>
        </div>
      </form>

      {/* Permissions Matrix Modal */}
      {isPermissionsModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in">
          <div className="bg-white dark:bg-[#151B2E] border border-[#E2E8F0] dark:border-[#232C47] rounded-2xl w-full max-w-3xl max-h-[90vh] flex flex-col shadow-2xl text-left overflow-hidden">
            {/* Modal Header */}
            <div className="bg-gradient-to-r from-[#059669] to-[#10B981] px-6 py-4 text-white flex items-center justify-between shrink-0">
              <div>
                <h3 className="text-[17px] font-bold">Permissions Matrix — {fullName}</h3>
                <p className="text-[12px] text-white/85 mt-0.5">
                  Configure granular access scopes (Own / Team / All Data) across portal modules.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsPermissionsModalOpen(false)}
                className="w-8 h-8 rounded-full hover:bg-white/10 flex items-center justify-center transition cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Presets Bar */}
            <div className="px-6 py-3 bg-[#F8FAFC] dark:bg-[#111629] border-b border-[#E2E8F0] dark:border-[#232C47] flex flex-wrap items-center justify-between gap-2.5">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-[12px] font-bold text-[#475569] dark:text-[#94A3B8]">
                  Presets:
                </span>
                <button
                  type="button"
                  onClick={() => handleApplyPreset('Sales Executive')}
                  className="px-3 py-1 text-[12px] font-semibold rounded-full border border-[#CBD5E1] dark:border-[#334155] hover:border-[#5B46F6] bg-white dark:bg-[#151B2E] text-[#0F172A] dark:text-white cursor-pointer shadow-2xs transition"
                >
                  Sales Executive (74 own)
                </button>
                <button
                  type="button"
                  onClick={() => handleApplyPreset('Operations Manager')}
                  className="px-3 py-1 text-[12px] font-semibold rounded-full border border-[#CBD5E1] dark:border-[#334155] hover:border-[#059669] bg-white dark:bg-[#151B2E] text-[#0F172A] dark:text-white cursor-pointer shadow-2xs transition"
                >
                  Operations Manager (88 team)
                </button>
                <button
                  type="button"
                  onClick={() => handleApplyPreset('Company Admin')}
                  className="px-3 py-1 text-[12px] font-semibold rounded-full border border-[#CBD5E1] dark:border-[#334155] hover:border-[#7C3AED] bg-white dark:bg-[#151B2E] text-[#0F172A] dark:text-white cursor-pointer shadow-2xs transition"
                >
                  Company Admin (120 all data)
                </button>
              </div>

              <button
                type="button"
                onClick={() => {
                  setIsPermissionsModalOpen(false);
                  navigate('/users/permission-templates');
                }}
                className="text-[12px] font-semibold text-[#5B46F6] hover:underline cursor-pointer"
              >
                Open 102-Page Builder →
              </button>
            </div>

            {/* Matrix Table (Scrollable) */}
            <div className="flex-1 overflow-y-auto p-6 space-y-5">
              {defaultPermissionModules.map((mod) => (
                <div
                  key={mod.category}
                  className="rounded-xl border border-[#E2E8F0] dark:border-[#232C47] overflow-hidden"
                >
                  <div className="bg-[#F1F5F9] dark:bg-[#1E2642] px-4 py-2 font-bold text-[12.5px] text-[#0F172A] dark:text-white border-b border-[#E2E8F0] dark:border-[#232C47]">
                    {mod.category}
                  </div>
                  <div className="divide-y divide-[#F1F5F9] dark:divide-[#232C47]">
                    {mod.features.map((feat) => {
                      const key = `${mod.category}__${feat}`;
                      const currentScope = modalPermissions[key] || 'own';

                      return (
                        <div
                          key={feat}
                          className="px-4 py-2.5 flex items-center justify-between text-[12.5px] hover:bg-slate-50 dark:hover:bg-white/[0.02]"
                        >
                          <span className="font-medium text-[#334155] dark:text-[#CBD5E1]">
                            {feat}
                          </span>

                          <div className="flex items-center gap-3">
                            <label className="inline-flex items-center gap-1.5 cursor-pointer">
                              <input
                                type="radio"
                                name={key}
                                checked={currentScope === 'own'}
                                onChange={() =>
                                  setModalPermissions((prev) => ({ ...prev, [key]: 'own' }))
                                }
                                className="text-[#5B46F6] focus:ring-[#5B46F6]"
                              />
                              <span className="text-[11.5px] text-[#64748B] dark:text-[#8E98B8]">
                                Own
                              </span>
                            </label>

                            <label className="inline-flex items-center gap-1.5 cursor-pointer">
                              <input
                                type="radio"
                                name={key}
                                checked={currentScope === 'team'}
                                onChange={() =>
                                  setModalPermissions((prev) => ({ ...prev, [key]: 'team' }))
                                }
                                className="text-[#059669] focus:ring-[#059669]"
                              />
                              <span className="text-[11.5px] text-[#64748B] dark:text-[#8E98B8]">
                                Team
                              </span>
                            </label>

                            <label className="inline-flex items-center gap-1.5 cursor-pointer">
                              <input
                                type="radio"
                                name={key}
                                checked={currentScope === 'all'}
                                onChange={() =>
                                  setModalPermissions((prev) => ({ ...prev, [key]: 'all' }))
                                }
                                className="text-[#7C3AED] focus:ring-[#7C3AED]"
                              />
                              <span className="text-[11.5px] text-[#64748B] dark:text-[#8E98B8]">
                                All Data
                              </span>
                            </label>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>

            {/* Modal Footer */}
            <div className="px-6 py-4 border-t border-[#F1F5F9] dark:border-[#232C47] bg-white dark:bg-[#151B2E] flex items-center justify-between shrink-0">
              <div className="text-[12.5px] text-[#64748B] dark:text-[#8E98B8]">
                Calculated:{' '}
                <span className="font-bold text-[#0F172A] dark:text-white">
                  {modalStats.all > 0 ? 120 : modalStats.team > 0 ? 88 : 74} pages
                </span>
              </div>

              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setIsPermissionsModalOpen(false)}
                  className="px-4 py-2 text-[12.5px] font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleSaveModalPermissions}
                  className="px-5 py-2 text-[12.5px] font-semibold bg-[#059669] hover:bg-[#047857] text-white rounded-xl shadow-xs transition cursor-pointer inline-flex items-center gap-1.5"
                >
                  <Check className="w-4 h-4" />
                  <span>Apply Permissions</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default EditUserPage;
