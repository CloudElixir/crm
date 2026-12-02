import React, { useState, useMemo } from 'react';
import { useNavigate, Navigate } from 'react-router-dom';
import {
  ArrowLeft,
  User,
  KeyRound,
  ShieldCheck,
  Save,
  Eye,
  EyeOff,
  AlertCircle,
  X,
  Check,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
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

export const CreateUserPage: React.FC = () => {
  const navigate = useNavigate();
  const { isAdmin, addUser } = useAuth();
  const { permissionTemplates } = useQuotation();

  // Role Gate: Agency Admin Only -> redirect to /dashboard
  if (!isAdmin) {
    return <Navigate to="/dashboard" replace state={{ accessDenied: true }} />;
  }

  // Form states
  const [fullName, setFullName] = useState('');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [role, setRole] = useState<StaffRole>('Staff');
  const [isActive, setIsActive] = useState(true);

  // Password states
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [passwordError, setPasswordError] = useState<string | null>(null);

  // Permissions state
  const [permissionTemplate, setPermissionTemplate] = useState('Sales Executive');
  const [pagesGranted, setPagesGranted] = useState(74);
  const [ownCount, setOwnCount] = useState(74);
  const [teamCount, setTeamCount] = useState(0);
  const [allDataCount, setAllDataCount] = useState(0);

  // Permissions Modal state
  const [isPermissionsModalOpen, setIsPermissionsModalOpen] = useState(false);
  const [modalPermissions, setModalPermissions] = useState<Record<string, 'own' | 'team' | 'all'>>({});

  // Toast / General Error
  const [error, setError] = useState<string | null>(null);

  // Handle template selection change
  const handleTemplateChange = (tplName: string) => {
    setPermissionTemplate(tplName);
    if (tplName === 'Administrator' || tplName === 'Agency Admin' || tplName === 'Company Admin') {
      setPagesGranted(102);
      setOwnCount(0);
      setTeamCount(0);
      setAllDataCount(102);
    } else if (tplName === 'Operations Manager' || tplName === 'Manager') {
      setPagesGranted(88);
      setOwnCount(0);
      setTeamCount(68);
      setAllDataCount(20);
    } else if (tplName === 'Data Entry Operator') {
      setPagesGranted(25);
      setOwnCount(0);
      setTeamCount(0);
      setAllDataCount(25);
    } else if (tplName === 'View Only User') {
      setPagesGranted(11);
      setOwnCount(11);
      setTeamCount(0);
      setAllDataCount(0);
    } else {
      // Sales Executive
      setPagesGranted(74);
      setOwnCount(74);
      setTeamCount(0);
      setAllDataCount(0);
    }
  };

  // Open Permissions Modal
  const handleOpenPermissionsModal = () => {
    const initialMap: Record<string, 'own' | 'team' | 'all'> = {};
    defaultPermissionModules.forEach((mod) => {
      mod.features.forEach((feat) => {
        const key = `${mod.category}__${feat}`;
        if (role === 'Agency Admin' || role === 'Company Admin' || permissionTemplate === 'Administrator') {
          initialMap[key] = 'all';
        } else if (role === 'Operations Manager' || permissionTemplate === 'Manager') {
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
    const scope =
      presetName === 'Agency Admin' || presetName === 'Company Admin'
        ? 'all'
        : presetName === 'Operations Manager' || presetName === 'Manager'
        ? 'team'
        : 'own';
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
      all: all > 0 ? 102 : 0,
    };
  }, [modalPermissions]);

  // Apply permissions from Modal
  const handleSaveModalPermissions = () => {
    const totalPages = modalStats.all > 0 ? 102 : modalStats.team > 0 ? 88 : 74;
    const templateName =
      modalStats.all > 0 ? 'Administrator' : modalStats.team > 0 ? 'Manager' : 'Sales Executive';

    setPagesGranted(totalPages);
    setOwnCount(modalStats.own);
    setTeamCount(modalStats.team);
    setAllDataCount(modalStats.all);
    setPermissionTemplate(templateName);
    setIsPermissionsModalOpen(false);
  };

  // Form Submit
  const handleCreateUser = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setPasswordError(null);

    if (!fullName.trim()) {
      setError('Please enter full name.');
      return;
    }
    if (!username.trim()) {
      setError('Please enter a username.');
      return;
    }
    if (!email.trim()) {
      setError('Please enter an email address.');
      return;
    }

    if (!password) {
      setPasswordError('Please enter a password.');
      return;
    }
    if (password.length < 8) {
      setPasswordError('Password must be at least 8 characters long.');
      return;
    }
    if (password !== confirmPassword) {
      setPasswordError('Passwords do not match.');
      return;
    }

    const dataScopeVal: 'own' | 'team' | 'all' =
      role === 'Agency Admin' || role === 'Company Admin'
        ? 'all'
        : role === 'Operations Manager'
        ? 'team'
        : 'own';

    // Add user via AuthContext (persists to travel_crm_users)
    addUser({
      name: fullName.trim(),
      username: username.trim(),
      email: email.trim(),
      phone: phone.trim() || undefined,
      role,
      status: isActive ? 'Active' : 'Inactive',
      password,
      pagesGranted,
      permissionTemplate,
      ownCount,
      teamCount,
      allDataCount,
      dataScope: dataScopeVal,
    });

    navigate('/users');
  };

  return (
    <div className="bg-[#F4F6FB] dark:bg-[#0E1324] min-h-[calc(100vh-56px)] p-6 space-y-5 transition-colors text-left">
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
          Create user
        </h1>
        <p className="text-[13px] text-[#64748B] dark:text-[#8E98B8] mt-0.5">
          A new staff login for your company.
        </p>
      </div>

      {error && (
        <div className="rounded-xl bg-[#FDF2F2] dark:bg-[#7F1D1D]/20 border border-[#F8D7DA] dark:border-[#991B1B] px-4 py-3 flex items-center gap-2.5 text-[#DC2626] dark:text-[#F87171] text-xs font-medium shadow-2xs">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Form Container */}
      <form onSubmit={handleCreateUser}>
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
                {/* Row 1: Full name & Username */}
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
                      placeholder="e.g. Rahul Sharma"
                      className="w-full h-10 rounded-xl border border-[#E2E8F0] dark:border-[#232C47] bg-white dark:bg-[#111629] px-4 text-[13.5px] text-[#0F172A] dark:text-white focus:border-[#5B46F6] outline-hidden transition"
                    />
                  </div>

                  <div>
                    <label className="block text-[12.5px] font-semibold text-[#1E293B] dark:text-[#E2E8F0] mb-1.5">
                      Username <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      placeholder="e.g. rahul_sales"
                      className="w-full h-10 rounded-xl border border-[#E2E8F0] dark:border-[#232C47] bg-white dark:bg-[#111629] px-4 text-[13.5px] text-[#0F172A] dark:text-white focus:border-[#5B46F6] outline-hidden transition"
                    />
                    <p className="text-[11.5px] text-[#64748B] dark:text-[#8E98B8] mt-1">
                      Letters, numbers and underscores. Must be unique across staff.
                    </p>
                  </div>
                </div>

                {/* Row 2: Email & Phone */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[12.5px] font-semibold text-[#1E293B] dark:text-[#E2E8F0] mb-1.5">
                      Email <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="name@travelcrm.in"
                      className="w-full h-10 rounded-xl border border-[#E2E8F0] dark:border-[#232C47] bg-white dark:bg-[#111629] px-4 text-[13.5px] text-[#0F172A] dark:text-white focus:border-[#5B46F6] outline-hidden transition"
                    />
                    <p className="text-[11.5px] text-[#64748B] dark:text-[#8E98B8] mt-1">
                      Several users can share the same email.
                    </p>
                  </div>

                  <div>
                    <label className="block text-[12.5px] font-semibold text-[#1E293B] dark:text-[#E2E8F0] mb-1.5">
                      Phone
                    </label>
                    <input
                      type="text"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="7-15 digits, optional"
                      className="w-full h-10 rounded-xl border border-[#E2E8F0] dark:border-[#232C47] bg-white dark:bg-[#111629] px-4 text-[13.5px] text-[#0F172A] dark:text-white focus:border-[#5B46F6] outline-hidden transition"
                    />
                  </div>
                </div>

                {/* Row 3: Role & Template Selector */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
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
                    </select>
                    <p className="text-[11.5px] text-[#64748B] dark:text-[#8E98B8] mt-1">
                      Defines default interface level and functional access.
                    </p>
                  </div>

                  <div>
                    <label className="block text-[12.5px] font-semibold text-[#1E293B] dark:text-[#E2E8F0] mb-1.5">
                      Permission template
                    </label>
                    <select
                      value={permissionTemplate}
                      onChange={(e) => handleTemplateChange(e.target.value)}
                      className="w-full h-10 rounded-xl border border-[#E2E8F0] dark:border-[#232C47] bg-white dark:bg-[#111629] px-3.5 text-[13.5px] text-[#0F172A] dark:text-white focus:border-[#5B46F6] outline-hidden cursor-pointer transition"
                    >
                      <option value="Sales Executive">Sales Executive</option>
                      <option value="Data Entry Operator">Data Entry Operator</option>
                      <option value="Manager">Manager</option>
                      <option value="View Only User">View Only User</option>
                      <option value="Administrator">Administrator (102 pages)</option>
                      {permissionTemplates
                        .filter(
                          (t) =>
                            ![
                              'Sales Executive',
                              'Data Entry Operator',
                              'Manager',
                              'View Only User',
                              'Administrator',
                            ].includes(t.name)
                        )
                        .map((t) => (
                          <option key={t.id} value={t.name}>
                            {t.name}
                          </option>
                        ))}
                    </select>
                    <p className="text-[11.5px] text-[#64748B] dark:text-[#8E98B8] mt-1">
                      Sets permissions preset across 102 portal modules.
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

          {/* Right Column (4 cols): Password Card + Permissions Card + Submit Button */}
          <div className="lg:col-span-4 space-y-5">
            {/* Card 1: Password */}
            <div className="bg-white dark:bg-[#151B2E] rounded-2xl border border-[#E2E8F0] dark:border-[#232C47] overflow-hidden shadow-2xs">
              <div className="bg-gradient-to-r from-[#7C3AED] to-[#A855F7] px-5 py-3 flex items-center gap-2 text-white font-semibold text-[14px]">
                <KeyRound className="w-4 h-4" />
                <span>Password</span>
              </div>

              <div className="p-5 space-y-4">
                {passwordError && (
                  <div className="text-[12px] font-medium text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/40 p-2.5 rounded-xl border border-rose-200 dark:border-rose-900">
                    {passwordError}
                  </div>
                )}

                {/* Password field */}
                <div>
                  <label className="block text-[12.5px] font-semibold text-[#1E293B] dark:text-[#E2E8F0] mb-1.5">
                    Password <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <input
                      type={showPassword ? 'text' : 'password'}
                      required
                      value={password}
                      onChange={(e) => {
                        setPassword(e.target.value);
                        if (passwordError) setPasswordError(null);
                      }}
                      placeholder="••••••••"
                      className="w-full h-10 rounded-xl border border-[#E2E8F0] dark:border-[#232C47] bg-white dark:bg-[#111629] pl-3.5 pr-10 text-[13.5px] text-[#0F172A] dark:text-white focus:border-[#7C3AED] outline-hidden transition"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-white cursor-pointer"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                {/* Confirm password field */}
                <div>
                  <label className="block text-[12.5px] font-semibold text-[#1E293B] dark:text-[#E2E8F0] mb-1.5">
                    Confirm password <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <input
                      type={showConfirmPassword ? 'text' : 'password'}
                      required
                      value={confirmPassword}
                      onChange={(e) => {
                        setConfirmPassword(e.target.value);
                        if (passwordError) setPasswordError(null);
                      }}
                      placeholder="••••••••"
                      className="w-full h-10 rounded-xl border border-[#E2E8F0] dark:border-[#232C47] bg-white dark:bg-[#111629] pl-3.5 pr-10 text-[13.5px] text-[#0F172A] dark:text-white focus:border-[#7C3AED] outline-hidden transition"
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-white cursor-pointer"
                    >
                      {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <p className="text-[11.5px] leading-relaxed text-[#64748B] dark:text-[#8E98B8]">
                  At least 8 characters with letters, numbers, and symbols.
                </p>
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
              <span>Create user</span>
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
                <h3 className="text-[17px] font-bold">Permissions Matrix — {fullName || 'New User'}</h3>
                <p className="text-[12px] text-white/85 mt-0.5">
                  Configure granular access scopes (Own / Team / All Data) across portal modules.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsPermissionsModalOpen(false)}
                className="w-8 h-8 rounded-full hover:bg-white/10 flex items-center justify-center transition cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Presets & Stats Bar */}
            <div className="px-6 py-3 border-b border-[#F1F5F9] dark:border-[#232C47] bg-[#F8FAFC] dark:bg-[#101628] flex flex-wrap items-center justify-between gap-3 shrink-0">
              <div className="flex items-center gap-2">
                <span className="text-[12px] font-semibold text-[#475569] dark:text-[#94A3B8]">
                  Quick Presets:
                </span>
                <button
                  type="button"
                  onClick={() => handleApplyPreset('Sales Executive')}
                  className="px-2.5 py-1 rounded-lg text-[12px] font-medium bg-white dark:bg-[#151B2E] border border-[#CBD5E1] dark:border-[#26304D] text-[#334155] dark:text-[#CBD5E1] hover:bg-slate-50 cursor-pointer shadow-2xs"
                >
                  Sales Executive (Own)
                </button>
                <button
                  type="button"
                  onClick={() => handleApplyPreset('Operations Manager')}
                  className="px-2.5 py-1 rounded-lg text-[12px] font-medium bg-white dark:bg-[#151B2E] border border-[#CBD5E1] dark:border-[#26304D] text-[#334155] dark:text-[#CBD5E1] hover:bg-slate-50 cursor-pointer shadow-2xs"
                >
                  Manager (Team)
                </button>
                <button
                  type="button"
                  onClick={() => handleApplyPreset('Agency Admin')}
                  className="px-2.5 py-1 rounded-lg text-[12px] font-medium bg-white dark:bg-[#151B2E] border border-[#CBD5E1] dark:border-[#26304D] text-[#334155] dark:text-[#CBD5E1] hover:bg-slate-50 cursor-pointer shadow-2xs"
                >
                  Admin (All Data)
                </button>
              </div>

              <div className="text-[12px] font-bold text-[#059669] dark:text-[#10B981]">
                {modalStats.total} pages granted ({modalStats.own} own, {modalStats.team} team, {modalStats.all} all)
              </div>
            </div>

            {/* Modal Matrix Scrollable Body */}
            <div className="p-6 overflow-y-auto space-y-6">
              {defaultPermissionModules.map((module) => (
                <div
                  key={module.category}
                  className="border border-[#E2E8F0] dark:border-[#232C47] rounded-xl overflow-hidden bg-white dark:bg-[#111629]"
                >
                  <div className="bg-[#F8FAFC] dark:bg-[#161D33] px-4 py-2.5 border-b border-[#E2E8F0] dark:border-[#232C47] flex items-center justify-between">
                    <span className="font-bold text-[13px] text-[#0F172A] dark:text-white">
                      {module.category}
                    </span>
                    <span className="text-[11px] text-[#64748B] dark:text-[#8E98B8]">
                      {module.features.length} features
                    </span>
                  </div>

                  <div className="divide-y divide-[#F1F5F9] dark:divide-[#232C47]">
                    {module.features.map((feature) => {
                      const key = `${module.category}__${feature}`;
                      const currentVal = modalPermissions[key] || 'own';

                      return (
                        <div
                          key={feature}
                          className="px-4 py-2.5 flex items-center justify-between hover:bg-slate-50/50 dark:hover:bg-[#151B2E]/50 transition-colors"
                        >
                          <span className="text-[13px] text-[#334155] dark:text-[#CBD5E1]">
                            {feature}
                          </span>

                          {/* Scope Radio Pill Options */}
                          <div className="flex items-center gap-1.5 bg-[#F1F5F9] dark:bg-[#19223D] p-1 rounded-xl">
                            {(['own', 'team', 'all'] as const).map((scope) => (
                              <button
                                key={scope}
                                type="button"
                                onClick={() =>
                                  setModalPermissions((prev) => ({ ...prev, [key]: scope }))
                                }
                                className={`px-2.5 py-0.5 rounded-lg text-[11.5px] font-semibold transition cursor-pointer ${
                                  currentVal === scope
                                    ? scope === 'all'
                                      ? 'bg-[#5B46F6] text-white shadow-xs'
                                      : scope === 'team'
                                      ? 'bg-[#0284C7] text-white shadow-xs'
                                      : 'bg-[#059669] text-white shadow-xs'
                                    : 'text-[#64748B] dark:text-[#8E98B8] hover:text-[#0F172A] dark:hover:text-white'
                                }`}
                              >
                                {scope === 'own' ? 'Own' : scope === 'team' ? 'Team' : 'All Data'}
                              </button>
                            ))}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>

            {/* Modal Footer */}
            <div className="p-4 border-t border-[#E2E8F0] dark:border-[#232C47] bg-[#F8FAFC] dark:bg-[#111629] flex items-center justify-between shrink-0">
              <button
                type="button"
                onClick={() => {
                  setIsPermissionsModalOpen(false);
                  navigate('/users/permission-templates');
                }}
                className="text-[12px] font-semibold text-[#5B46F6] hover:underline cursor-pointer"
              >
                Open template builder →
              </button>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setIsPermissionsModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-[#CBD5E1] dark:border-[#26304D] text-[#334155] dark:text-[#CBD5E1] text-[13px] font-semibold hover:bg-slate-100 dark:hover:bg-[#1E2640] cursor-pointer transition"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleSaveModalPermissions}
                  className="px-5 py-2 rounded-xl bg-[#059669] hover:bg-[#047857] text-white text-[13px] font-semibold inline-flex items-center gap-1.5 cursor-pointer shadow-sm transition"
                >
                  <Check className="w-4 h-4" />
                  <span>Apply to user</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CreateUserPage;
