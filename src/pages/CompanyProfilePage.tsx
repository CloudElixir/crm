import React, { useState, useEffect } from 'react';
import { useNavigate, Navigate } from 'react-router-dom';
import {
  Building2,
  X,
  CheckCircle2,
  Sparkles,
  Users,
  KeyRound,
  Eye,
  EyeOff,
  QrCode,
  Upload,
  Plus,
  Edit2,
  Power,
  Layers,
  Percent,
  AlertCircle,
  Save,
  Trash2,
  ShieldCheck,
} from 'lucide-react';
import { useQuotation } from '@/context/QuotationContext';
import { TaxRateItem } from '@/types/quotation';
import {
  SkyraLogo,
  SKYRA_DEFAULT_LOGO,
} from '@/components/common/SkyraLogo';
import { handleImageFallbackError } from '@/utils/crmImageRegistry';

const STORAGE_KEY_TAX_RATES = 'travelcrm_quotation_tax_rates';

const DEFAULT_TAX_RATES: TaxRateItem[] = [
  {
    id: 'tax-1',
    type: 'TCS',
    rate: 2,
    calculation: 'Additive',
    effectiveFrom: '01 Feb 2026',
    effectiveTo: 'Current',
    description: 'International tour packages',
    status: 'active',
  },
  {
    id: 'tax-2',
    type: 'GST',
    rate: 18,
    calculation: 'Inclusive',
    effectiveFrom: '01 Jan 2024',
    effectiveTo: 'Current',
    description: 'Standard travel packages',
    status: 'active',
  },
];

export const CompanyProfilePage: React.FC = () => {
  const { authUser, companyProfile, updateCompanyProfile, wipeAllCrmData } = useQuotation();
  const navigate = useNavigate();

  // Role Gate: Agency Admin Harish Only
  const isAdmin = authUser?.role === 'Agency Admin' || authUser?.role === 'Company Admin' || (authUser?.role as any) === 'admin';

  // Modals state
  const [isWorkspaceModalOpen, setIsWorkspaceModalOpen] = useState(false);
  const [isPasswordModalOpen, setIsPasswordModalOpen] = useState(false);
  const [editingRate, setEditingRate] = useState<TaxRateItem | null>(null);

  // Masking state for Bank & UPI
  const [showMaskedDetails, setShowMaskedDetails] = useState(false);

  // Success Notification
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 3500);
  };

  // Form State
  const [formData, setFormData] = useState({
    name: companyProfile.name || 'Skyra Holidays',
    tagline: companyProfile.tagline || 'Fly Beyond Limits',
    prefix: companyProfile.prefix || 'TCR',
    email: companyProfile.email || 'skyraholidays.travel@gmail.com',
    phone: companyProfile.phone || '9148306006',
    website: companyProfile.website || 'https://skyraholidays.com/',
    operatingSince: companyProfile.operatingSince || '2018',
    reviews: companyProfile.reviews || '586',
    tripsSold: companyProfile.tripsSold || '1,50,000',
    state: companyProfile.state || 'Karnataka',
    gstin: companyProfile.gstin || '29AAECH6735Q1ZS',
    weblinkValidityDays: companyProfile.weblinkValidityDays || 14,
    hidePricingInWeblinkPdf: companyProfile.hidePricingInWeblinkPdf || false,
    tan: companyProfile.tan || 'ABCD12345E',
    address:
      companyProfile.address ||
      'No 200, 4th Block, Ramakrishna Nagar, Bengaluru, Karnataka 560096',
    logoUrl: companyProfile.logoUrl || SKYRA_DEFAULT_LOGO,
    faviconUrl: companyProfile.faviconUrl || SKYRA_DEFAULT_LOGO,
    // Bank Details
    accountName: companyProfile.bankDetails?.accountName || 'Skyra Holidays',
    bankName: companyProfile.bankDetails?.bankName || 'HDFC',
    accountType: companyProfile.bankDetails?.accountType || 'Current',
    accountNumber: companyProfile.bankDetails?.accountNumber || '50200012345678',
    ifsc: companyProfile.bankDetails?.ifsc || 'HDFC0001234',
    branch: companyProfile.bankDetails?.branch || 'RACECOURSE ROAD, BANGALORE',
    // UPI & QR
    upiId: companyProfile.upiDetails?.upiId || 'tr•••@ybl',
    qrImage: companyProfile.upiDetails?.qrImage || '',
    removeQr: false,
    // Social Media
    facebook: companyProfile.socialMedia?.facebook || 'https://facebook.com/travelcrm',
    instagram: companyProfile.socialMedia?.instagram || 'https://instagram.com/travelcrm',
    twitter: companyProfile.socialMedia?.twitter || 'https://x.com/travelcrm',
    linkedin: companyProfile.socialMedia?.linkedin || 'https://linkedin.com/company/travelcrm',
    tiktok: companyProfile.socialMedia?.tiktok || 'https://tiktok.com/@travelcrm',
    // White-label Mode
    b2bMode: companyProfile.b2bMode || false,
  });

  // Password Modal State
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [passwordError, setPasswordError] = useState<string | null>(null);

  // Tax Rates State
  const [taxRates, setTaxRates] = useState<TaxRateItem[]>(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY_TAX_RATES);
      if (stored) {
        return JSON.parse(stored);
      }
    } catch (e) {
      console.error('Failed to parse stored tax rates:', e);
    }
    return DEFAULT_TAX_RATES;
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_TAX_RATES, JSON.stringify(taxRates));
    } catch (e) {
      console.error('Failed to save tax rates:', e);
    }
  }, [taxRates]);

  // Inline Add Tax Rate State
  const [newTaxForm, setNewTaxForm] = useState({
    type: 'GST' as 'GST' | 'TCS',
    rate: '',
    calculation: 'Inclusive' as 'Additive' | 'Inclusive',
    effectiveFrom: new Date().toISOString().split('T')[0],
    description: '',
  });

  if (!isAdmin) {
    return <Navigate to="/dashboard" replace state={{ accessDenied: true }} />;
  }

  // Handle Form Change
  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    if (type === 'checkbox') {
      const checked = (e.target as HTMLInputElement).checked;
      setFormData((prev) => ({ ...prev, [name]: checked }));
    } else {
      setFormData((prev) => ({ ...prev, [name]: value }));
    }
  };

  const handleBrandImageUpload = (
    field: 'logoUrl' | 'faviconUrl',
    file?: File | null
  ) => {
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      showToast('Please select an image smaller than 2MB');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        const nextUrl = reader.result;
        setFormData((prev) => ({ ...prev, [field]: nextUrl }));
        updateCompanyProfile({ [field]: nextUrl });
        showToast(
          field === 'logoUrl'
            ? 'Company logo updated successfully!'
            : 'Browser favicon updated successfully!'
        );
      }
    };
    reader.readAsDataURL(file);
  };

  // Handle Form Submit
  const handleProfileSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateCompanyProfile({
      name: formData.name,
      tagline: formData.tagline,
      prefix: formData.prefix,
      email: formData.email,
      phone: formData.phone,
      website: formData.website,
      operatingSince: formData.operatingSince,
      reviews: formData.reviews,
      tripsSold: formData.tripsSold,
      state: formData.state,
      gstin: formData.gstin,
      tan: formData.tan,
      weblinkValidityDays: Number(formData.weblinkValidityDays) || 14,
      hidePricingInWeblinkPdf: formData.hidePricingInWeblinkPdf,
      address: formData.address,
      logoUrl: formData.logoUrl,
      faviconUrl: formData.faviconUrl,
      bankDetails: {
        accountName: formData.accountName,
        bankName: formData.bankName,
        accountType: formData.accountType,
        accountNumber: formData.accountNumber,
        ifsc: formData.ifsc,
        branch: formData.branch,
      },
      upiDetails: {
        upiId: formData.upiId,
        qrImage: formData.removeQr ? '' : formData.qrImage,
      },
      socialMedia: {
        facebook: formData.facebook,
        instagram: formData.instagram,
        twitter: formData.twitter,
        linkedin: formData.linkedin,
        tiktok: formData.tiktok,
      },
      b2bMode: formData.b2bMode,
    });
    showToast('Company profile and payment settings updated successfully!');
  };

  // Add New Tax Rate
  const handleAddTaxRate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTaxForm.rate || isNaN(Number(newTaxForm.rate))) {
      showToast('Please enter a valid rate percentage');
      return;
    }
    const rateNum = Number(newTaxForm.rate);
    const dateFormatted = newTaxForm.effectiveFrom
      ? new Date(newTaxForm.effectiveFrom).toLocaleDateString('en-GB', {
          day: '2-digit',
          month: 'short',
          year: 'numeric',
        })
      : 'Current';

    const newRateItem: TaxRateItem = {
      id: `tax-${Date.now()}`,
      type: newTaxForm.type,
      rate: rateNum,
      calculation: newTaxForm.calculation,
      effectiveFrom: dateFormatted,
      effectiveTo: 'Current',
      description: newTaxForm.description || `${newTaxForm.type} standard rate`,
      status: 'active',
    };

    setTaxRates((prev) => [newRateItem, ...prev]);
    setNewTaxForm({
      type: 'GST',
      rate: '',
      calculation: 'Inclusive',
      effectiveFrom: new Date().toISOString().split('T')[0],
      description: '',
    });
    showToast(`Added ${newRateItem.type} rate (${newRateItem.rate}%) successfully`);
  };

  // Toggle Tax Rate Status
  const handleToggleTaxStatus = (id: string) => {
    setTaxRates((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, status: item.status === 'active' ? 'inactive' : 'active' } : item
      )
    );
    showToast('Tax rate status updated');
  };

  // Delete Tax Rate
  const handleDeleteTaxRate = (id: string) => {
    if (confirm('Are you sure you want to remove this tax rate rule?')) {
      setTaxRates((prev) => prev.filter((item) => item.id !== id));
      showToast('Tax rate deleted');
    }
  };

  // Save Edited Tax Rate
  const handleSaveEditedRate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingRate) return;
    setTaxRates((prev) => prev.map((item) => (item.id === editingRate.id ? editingRate : item)));
    setEditingRate(null);
    showToast('Tax rate updated successfully');
  };

  // Password Submit
  const handlePasswordSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!passwordForm.currentPassword) {
      setPasswordError('Please enter your current password');
      return;
    }
    if (passwordForm.newPassword.length < 6) {
      setPasswordError('New password must be at least 6 characters');
      return;
    }
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      setPasswordError('New passwords do not match');
      return;
    }
    setPasswordError(null);
    setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
    setIsPasswordModalOpen(false);
    showToast('Password changed successfully!');
  };

  // Active Rate Lookups for Callouts
  const activeGst = taxRates.find((t) => t.type === 'GST' && t.status === 'active') || {
    rate: 18,
    calculation: 'Inclusive',
    effectiveFrom: '01 Jan 2024',
  };
  const activeTcs = taxRates.find((t) => t.type === 'TCS' && t.status === 'active') || {
    rate: 2,
    calculation: 'Additive',
    effectiveFrom: '01 Feb 2026',
  };

  // Mask helpers
  const displayAccount = showMaskedDetails
    ? formData.accountNumber
    : `•••• •••• ${formData.accountNumber.slice(-4) || '0123'}`;

  const displayUpi = showMaskedDetails
    ? formData.upiId
    : formData.upiId.length > 5
    ? `${formData.upiId.slice(0, 2)}••••@${formData.upiId.split('@')[1] || 'ybl'}`
    : 'ho••••@ybl';

  return (
    <div className="bg-[#F4F6FB] dark:bg-[#0E1324] min-h-[calc(100vh-56px)] p-6">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 bg-[#0F172A] dark:bg-[#1E2640] text-white px-4 py-3 rounded-xl shadow-xl flex items-center gap-2.5 text-[13.5px] border border-white/10 animate-in fade-in slide-in-from-bottom-3 duration-200">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{toastMessage}</span>
          <button
            type="button"
            onClick={() => setToastMessage(null)}
            className="ml-2 text-white/60 hover:text-white"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 text-left mb-6">
        <div>
          <h1 className="text-[24px] font-bold text-[#0F172A] dark:text-white tracking-tight">
            Company profile
          </h1>
          <p className="text-[13.5px] text-[#64748B] dark:text-[#8E98B8] mt-1">
            Your company details, branding and tax rates. Used on quotations, invoices, vouchers and weblinks.
          </p>
        </div>

        {isAdmin && (
          <button
            type="button"
            onClick={() => {
              if (
                window.confirm(
                  'Are you sure you want to permanently delete all leads, quotations, bookings, customers, vendors, reminders, and master data?'
                )
              ) {
                wipeAllCrmData();
                showToast('All CRM data has been permanently deleted.');
              }
            }}
            className="border-2 border-rose-400 dark:border-rose-700 text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 rounded-full px-4 py-2 text-[13px] font-semibold inline-flex items-center gap-1.5 shadow-2xs cursor-pointer transition-colors"
            title="Permanently delete all CRM records across every module"
          >
            <Trash2 className="w-4 h-4" />
            <span>Delete All CRM Data</span>
          </button>
        )}
      </div>

      {/* Main 2-Column Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* ==================================================================== */}
        {/* LEFT COLUMN: 4 Cards (lg:col-span-4)                                  */}
        {/* ==================================================================== */}
        <div className="lg:col-span-4 space-y-6 text-left">
          {/* Card 1: Company Identity Card */}
          <div className="bg-white dark:bg-[#151B2E] rounded-2xl border border-[#E2E8F0] dark:border-[#232C47] shadow-sm overflow-hidden">
            {/* Header Banner */}
            <div className="bg-gradient-to-r from-[#4F46E5] to-[#6366F1] px-5 py-3.5 flex items-center gap-3 text-white">
              <div className="w-8 h-8 rounded-lg bg-white/15 flex items-center justify-center shrink-0">
                <Building2 className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <h3 className="text-[14px] font-bold leading-tight truncate">
                  {companyProfile.name}
                </h3>
                <span className="text-[11.5px] text-white/80">Prefix {companyProfile.prefix}</span>
              </div>
            </div>

            {/* Centered Brand Logo Block */}
            <div className="py-6 px-5 flex flex-col items-center justify-center border-b border-[#F1F5F9] dark:border-[#232C47]">
              <SkyraLogo
                variant="full"
                size="md"
                logoUrl={formData.logoUrl}
                companyName={formData.name}
                tagline={formData.tagline}
              />
              <span className="font-bold text-[#0F172A] dark:text-white text-[14.5px] mt-3">
                {formData.name || 'Skyra Holidays'}
              </span>
              <span className="text-[11.5px] text-[#64748B] dark:text-[#8E98B8] mt-0.5">
                {formData.tagline || 'Fly Beyond Limits'}
              </span>
            </div>

            {/* 8 Metadata Rows */}
            <div className="divide-y divide-[#F1F5F9] dark:divide-[#232C47] px-5 text-[12.5px]">
              {/* 1. Status */}
              <div className="py-3 flex items-center justify-between gap-3">
                <span className="text-[#64748B] dark:text-[#8E98B8]">Status</span>
                <span className="bg-[#ECFDF5] dark:bg-[#064E3B]/40 text-[#059669] dark:text-[#34D399] rounded-full px-2.5 py-0.5 text-[11px] font-semibold">
                  {companyProfile.status || 'active'}
                </span>
              </div>

              {/* 2. Email */}
              <div className="py-3 flex items-center justify-between gap-3">
                <span className="text-[#64748B] dark:text-[#8E98B8]">Email</span>
                <span className="font-semibold text-[#1E293B] dark:text-white truncate">
                  {companyProfile.email}
                </span>
              </div>

              {/* 3. Phone */}
              <div className="py-3 flex items-center justify-between gap-3">
                <span className="text-[#64748B] dark:text-[#8E98B8]">Phone</span>
                <span className="font-semibold text-[#1E293B] dark:text-white">
                  {companyProfile.phone}
                </span>
              </div>

              {/* 4. Operating since */}
              <div className="py-3 flex items-center justify-between gap-3">
                <span className="text-[#64748B] dark:text-[#8E98B8]">Operating since</span>
                <span className="font-semibold text-[#1E293B] dark:text-white">
                  {companyProfile.operatingSince}
                </span>
              </div>

              {/* 5. Reviews */}
              <div className="py-3 flex items-center justify-between gap-3">
                <span className="text-[#64748B] dark:text-[#8E98B8]">Reviews</span>
                <span className="font-semibold text-[#1E293B] dark:text-white">
                  {companyProfile.reviews}
                </span>
              </div>

              {/* 6. Trips sold */}
              <div className="py-3 flex items-center justify-between gap-3">
                <span className="text-[#64748B] dark:text-[#8E98B8]">Trips sold</span>
                <span className="font-semibold text-[#1E293B] dark:text-white">
                  {companyProfile.tripsSold}
                </span>
              </div>

              {/* 7. GSTIN */}
              <div className="py-3 flex items-center justify-between gap-3">
                <span className="text-[#64748B] dark:text-[#8E98B8]">GSTIN</span>
                <span className="font-mono text-[12px] font-semibold text-[#1E293B] dark:text-white">
                  {companyProfile.gstin}
                </span>
              </div>

              {/* 8. Created */}
              <div className="py-3 flex items-center justify-between gap-3">
                <span className="text-[#64748B] dark:text-[#8E98B8]">Created</span>
                <span className="font-semibold text-[#1E293B] dark:text-white">
                  {companyProfile.created}
                </span>
              </div>
            </div>
          </div>

          {/* Card 2: Skyra Holidays Workspace Card */}
          <div className="bg-white dark:bg-[#151B2E] rounded-2xl border border-[#E2E8F0] dark:border-[#232C47] shadow-sm overflow-hidden">
            {/* Header Banner */}
            <div className="bg-[#0284C7] px-5 py-3.5 flex items-center gap-2.5 text-white font-semibold text-[14px]">
              <div className="w-7 h-7 rounded-lg bg-white/15 flex items-center justify-center shrink-0">
                <Layers className="w-4 h-4" />
              </div>
              <span>Skyra Holidays Workspace</span>
            </div>

            {/* Body */}
            <div className="p-5">
              <h4 className="text-[15.5px] font-bold text-[#0F172A] dark:text-white mb-4">
                {companyProfile.subscription?.plan || 'Skyra Holidays Enterprise Plan'}
              </h4>

              <div className="space-y-3 text-[12.5px]">
                <div className="flex items-center justify-between">
                  <span className="text-[#64748B] dark:text-[#8E98B8]">Brand</span>
                  <span className="font-semibold text-[#0284C7] dark:text-[#38BDF8]">
                    {companyProfile.name || 'Skyra Holidays'}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[#64748B] dark:text-[#8E98B8]">Start</span>
                  <span className="font-semibold text-[#1E293B] dark:text-white">
                    {companyProfile.subscription?.startDate || '11 Oct 2025'}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[#64748B] dark:text-[#8E98B8]">End</span>
                  <span className="font-semibold text-[#1E293B] dark:text-white">
                    {companyProfile.subscription?.endDate || '11 Jan 2027'}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[#64748B] dark:text-[#8E98B8]">Status</span>
                  <span className="bg-[#ECFDF5] dark:bg-[#064E3B]/40 text-[#059669] dark:text-[#34D399] rounded-full px-2.5 py-0.5 text-[11px] font-semibold capitalize">
                    {companyProfile.subscription?.status || 'active'}
                  </span>
                </div>
              </div>

              {/* Action Button */}
              <div className="mt-4 pt-1">
                <button
                  type="button"
                  onClick={() => setIsWorkspaceModalOpen(true)}
                  className="bg-[#F1F5F9] dark:bg-[#1E2640] hover:bg-[#E2E8F0] dark:hover:bg-[#283252] text-[#334155] dark:text-[#CBD5E1] rounded-xl px-4 py-2 text-[12.5px] font-medium transition-colors cursor-pointer w-full text-center"
                >
                  Workspace details
                </button>
              </div>
            </div>
          </div>

          {/* Card 3: AI Features Credits Card */}
          <div className="bg-white dark:bg-[#151B2E] rounded-2xl border border-[#E2E8F0] dark:border-[#232C47] shadow-sm overflow-hidden">
            {/* Header Banner */}
            <div className="bg-gradient-to-r from-[#7C3AED] to-[#9333EA] px-5 py-3.5 flex items-center gap-2.5 text-white font-semibold text-[14px]">
              <div className="w-7 h-7 rounded-lg bg-white/15 flex items-center justify-center shrink-0">
                <Sparkles className="w-4 h-4" />
              </div>
              <span>AI features credits</span>
            </div>

            {/* Body */}
            <div className="p-5">
              <div className="flex items-center justify-between mb-2">
                <span className="text-[13px] font-bold text-[#0F172A] dark:text-white">
                  0 / 10 remaining (lifetime)
                </span>
                <span className="text-[11px] font-semibold text-rose-500 bg-rose-50 dark:bg-rose-950/40 px-2 py-0.5 rounded-md">
                  Exhausted
                </span>
              </div>

              {/* Progress Bar (Exhausted = full red bar) */}
              <div className="w-full bg-[#E2E8F0] dark:bg-[#232C47] h-2 rounded-full overflow-hidden mb-3">
                <div className="bg-[#EF4444] h-full rounded-full w-full" />
              </div>

              <div className="space-y-2 text-[12px] text-[#64748B] dark:text-[#8E98B8]">
                <div className="flex items-center justify-between">
                  <span>Used</span>
                  <span className="font-semibold text-[#1E293B] dark:text-white">10</span>
                </div>
                <div className="flex items-center justify-between">
                  <span>Tokens used</span>
                  <span className="font-semibold text-[#1E293B] dark:text-white">5,267</span>
                </div>
              </div>

              <p className="mt-3 text-[11px] text-[#94A3B8] dark:text-[#64748B] italic">
                AI quota replenishes automatically on subscription renewal.
              </p>
            </div>
          </div>

          {/* Card 4: Admin Settings Shortcuts Card */}
          <div className="bg-white dark:bg-[#151B2E] rounded-2xl border border-[#E2E8F0] dark:border-[#232C47] shadow-sm overflow-hidden">
            {/* Header Banner */}
            <div className="bg-[#1E293B] dark:bg-[#0F172A] px-5 py-3.5 flex items-center gap-2.5 text-white font-semibold text-[14px]">
              <div className="w-7 h-7 rounded-lg bg-white/15 flex items-center justify-center shrink-0">
                <ShieldCheck className="w-4 h-4" />
              </div>
              <span>Admin settings</span>
            </div>

            {/* Actions */}
            <div className="p-5 space-y-2.5">
              <button
                type="button"
                onClick={() => navigate('/users')}
                className="w-full bg-[#F8FAFC] dark:bg-[#111629] hover:bg-[#F1F5F9] dark:hover:bg-[#1E2640] border border-[#E2E8F0] dark:border-[#26304D] text-[#334155] dark:text-[#CBD5E1] rounded-xl px-4 py-2.5 text-[13px] font-medium flex items-center justify-between transition-colors cursor-pointer"
              >
                <div className="flex items-center gap-2.5">
                  <Users className="w-4 h-4 text-[#6366F1]" />
                  <span>Manage users</span>
                </div>
                <span className="text-[11px] text-[#94A3B8]">RBAC & Staff &rarr;</span>
              </button>

              <button
                type="button"
                onClick={() => setIsPasswordModalOpen(true)}
                className="w-full bg-[#F8FAFC] dark:bg-[#111629] hover:bg-[#F1F5F9] dark:hover:bg-[#1E2640] border border-[#E2E8F0] dark:border-[#26304D] text-[#334155] dark:text-[#CBD5E1] rounded-xl px-4 py-2.5 text-[13px] font-medium flex items-center justify-between transition-colors cursor-pointer"
              >
                <div className="flex items-center gap-2.5">
                  <KeyRound className="w-4 h-4 text-[#0284C7]" />
                  <span>Change password</span>
                </div>
                <span className="text-[11px] text-[#94A3B8]">Security &rarr;</span>
              </button>
            </div>
          </div>
        </div>

        {/* ==================================================================== */}
        {/* RIGHT COLUMN: 2 Cards (lg:col-span-8)                                 */}
        {/* ==================================================================== */}
        <div className="lg:col-span-8 space-y-6 text-left">
          {/* Card 1: Company Details, Payment Details & Social Media */}
          <div className="bg-white dark:bg-[#151B2E] rounded-2xl border border-[#E2E8F0] dark:border-[#232C47] shadow-sm overflow-hidden">
            {/* Header Banner */}
            <div className="bg-gradient-to-r from-[#4F46E5] to-[#3B82F6] px-6 py-4 flex items-center justify-between text-white">
              <div className="flex items-center gap-2.5">
                <div className="w-7 h-7 rounded-lg bg-white/15 flex items-center justify-center shrink-0">
                  <Building2 className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-[15px] font-bold">Company details & settings</h3>
                  <p className="text-[11.5px] text-white/80">
                    Used across quotations, invoices, vouchers and customer weblinks
                  </p>
                </div>
              </div>
            </div>

            <form onSubmit={handleProfileSubmit} className="p-6 space-y-6">
              {/* Section 1: General Company Information */}
              <div>
                <h4 className="text-[13px] font-bold text-[#0F172A] dark:text-white uppercase tracking-wider mb-3">
                  General Information
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-[12px] font-medium text-[#64748B] dark:text-[#8E98B8] mb-1">
                      Company name
                    </label>
                    <input
                      type="text"
                      name="name"
                      value={formData.name}
                      onChange={handleChange}
                      className="w-full bg-white dark:bg-[#111629] border border-[#E2E8F0] dark:border-[#26304D] rounded-xl px-3 py-2 text-[13px] text-[#0F172A] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#6366F1]"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-[12px] font-medium text-[#64748B] dark:text-[#8E98B8] mb-1">
                      Tagline
                    </label>
                    <input
                      type="text"
                      name="tagline"
                      value={formData.tagline}
                      onChange={handleChange}
                      placeholder="Fly Beyond Limits"
                      className="w-full bg-white dark:bg-[#111629] border border-[#E2E8F0] dark:border-[#26304D] rounded-xl px-3 py-2 text-[13px] text-[#0F172A] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#6366F1]"
                    />
                  </div>

                  <div>
                    <label className="block text-[12px] font-medium text-[#64748B] dark:text-[#8E98B8] mb-1">
                      Company prefix
                    </label>
                    <input
                      type="text"
                      name="prefix"
                      value={formData.prefix}
                      onChange={handleChange}
                      className="w-full bg-white dark:bg-[#111629] border border-[#E2E8F0] dark:border-[#26304D] rounded-xl px-3 py-2 text-[13px] text-[#0F172A] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#6366F1]"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-[12px] font-medium text-[#64748B] dark:text-[#8E98B8] mb-1">
                      Email
                    </label>
                    <input
                      type="email"
                      name="email"
                      value={formData.email}
                      onChange={handleChange}
                      className="w-full bg-white dark:bg-[#111629] border border-[#E2E8F0] dark:border-[#26304D] rounded-xl px-3 py-2 text-[13px] text-[#0F172A] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#6366F1]"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-[12px] font-medium text-[#64748B] dark:text-[#8E98B8] mb-1">
                      Phone
                    </label>
                    <input
                      type="text"
                      name="phone"
                      value={formData.phone}
                      onChange={handleChange}
                      className="w-full bg-white dark:bg-[#111629] border border-[#E2E8F0] dark:border-[#26304D] rounded-xl px-3 py-2 text-[13px] text-[#0F172A] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#6366F1]"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-[12px] font-medium text-[#64748B] dark:text-[#8E98B8] mb-1">
                      Website
                    </label>
                    <input
                      type="url"
                      name="website"
                      value={formData.website}
                      onChange={handleChange}
                      className="w-full bg-white dark:bg-[#111629] border border-[#E2E8F0] dark:border-[#26304D] rounded-xl px-3 py-2 text-[13px] text-[#0F172A] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#6366F1]"
                    />
                  </div>

                  <div>
                    <label className="block text-[12px] font-medium text-[#64748B] dark:text-[#8E98B8] mb-1">
                      Operating since
                    </label>
                    <input
                      type="text"
                      name="operatingSince"
                      value={formData.operatingSince}
                      onChange={handleChange}
                      className="w-full bg-white dark:bg-[#111629] border border-[#E2E8F0] dark:border-[#26304D] rounded-xl px-3 py-2 text-[13px] text-[#0F172A] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#6366F1]"
                    />
                  </div>

                  <div>
                    <label className="block text-[12px] font-medium text-[#64748B] dark:text-[#8E98B8] mb-1">
                      Total reviews
                    </label>
                    <input
                      type="text"
                      name="reviews"
                      value={formData.reviews}
                      onChange={handleChange}
                      className="w-full bg-white dark:bg-[#111629] border border-[#E2E8F0] dark:border-[#26304D] rounded-xl px-3 py-2 text-[13px] text-[#0F172A] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#6366F1]"
                    />
                  </div>

                  <div>
                    <label className="block text-[12px] font-medium text-[#64748B] dark:text-[#8E98B8] mb-1">
                      Trips sold
                    </label>
                    <input
                      type="text"
                      name="tripsSold"
                      value={formData.tripsSold}
                      onChange={handleChange}
                      className="w-full bg-white dark:bg-[#111629] border border-[#E2E8F0] dark:border-[#26304D] rounded-xl px-3 py-2 text-[13px] text-[#0F172A] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#6366F1]"
                    />
                  </div>

                  <div>
                    <label className="block text-[12px] font-medium text-[#64748B] dark:text-[#8E98B8] mb-1">
                      State
                    </label>
                    <input
                      type="text"
                      name="state"
                      value={formData.state}
                      onChange={handleChange}
                      className="w-full bg-white dark:bg-[#111629] border border-[#E2E8F0] dark:border-[#26304D] rounded-xl px-3 py-2 text-[13px] text-[#0F172A] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#6366F1]"
                    />
                  </div>

                  <div>
                    <label className="block text-[12px] font-medium text-[#64748B] dark:text-[#8E98B8] mb-1">
                      GSTIN
                    </label>
                    <input
                      type="text"
                      name="gstin"
                      value={formData.gstin}
                      onChange={handleChange}
                      className="w-full bg-white dark:bg-[#111629] border border-[#E2E8F0] dark:border-[#26304D] rounded-xl px-3 py-2 text-[13px] font-mono text-[#0F172A] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#6366F1]"
                    />
                  </div>

                  <div>
                    <label className="block text-[12px] font-medium text-[#64748B] dark:text-[#8E98B8] mb-1">
                      Weblink valid for (days)
                    </label>
                    <input
                      type="number"
                      name="weblinkValidityDays"
                      value={formData.weblinkValidityDays}
                      onChange={handleChange}
                      min={1}
                      max={90}
                      className="w-full bg-white dark:bg-[#111629] border border-[#E2E8F0] dark:border-[#26304D] rounded-xl px-3 py-2 text-[13px] text-[#0F172A] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#6366F1]"
                    />
                  </div>

                  <div className="col-span-full pt-1 pb-1">
                    <label className="flex items-center gap-2.5 cursor-pointer text-[13px] font-medium text-[#0F172A] dark:text-white select-none">
                      <input
                        type="checkbox"
                        name="hidePricingInWeblinkPdf"
                        checked={formData.hidePricingInWeblinkPdf}
                        onChange={handleChange}
                        className="w-4 h-4 rounded text-[#5B46F6] focus:ring-[#5B46F6] cursor-pointer"
                      />
                      <span>Hide pricing breakdown in customer weblinks and PDFs</span>
                    </label>
                  </div>

                  <div>
                    <label className="block text-[12px] font-medium text-[#64748B] dark:text-[#8E98B8] mb-1">
                      TAN
                    </label>
                    <input
                      type="text"
                      name="tan"
                      value={formData.tan}
                      onChange={handleChange}
                      className="w-full bg-white dark:bg-[#111629] border border-[#E2E8F0] dark:border-[#26304D] rounded-xl px-3 py-2 text-[13px] font-mono text-[#0F172A] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#6366F1]"
                    />
                  </div>
                </div>

                {/* Address Full Width */}
                <div className="mt-4">
                  <label className="block text-[12px] font-medium text-[#64748B] dark:text-[#8E98B8] mb-1">
                    Registered office address
                  </label>
                  <textarea
                    rows={2}
                    name="address"
                    value={formData.address}
                    onChange={handleChange}
                    className="w-full bg-white dark:bg-[#111629] border border-[#E2E8F0] dark:border-[#26304D] rounded-xl px-3 py-2 text-[13px] text-[#0F172A] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#6366F1]"
                  />
                </div>

                {/* Logo & Favicon Upload Blocks */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
                  <div className="p-3.5 rounded-xl border border-dashed border-[#CBD5E1] dark:border-[#26304D] bg-[#F8FAFC] dark:bg-[#111629] flex items-center gap-4">
                    <div className="w-14 h-12 rounded-lg bg-white border border-[#E2E8F0] dark:border-[#232C47] flex items-center justify-center shrink-0 p-1 overflow-hidden">
                      <img
                        src={formData.logoUrl || SKYRA_DEFAULT_LOGO}
                        alt={formData.name || 'Skyra Holidays'}
                        onError={(e) => handleImageFallbackError(e, SKYRA_DEFAULT_LOGO)}
                        className="w-full h-full object-contain"
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <span className="text-[12px] font-bold text-[#0F172A] dark:text-white block">
                        Company Logo
                      </span>
                      <span className="text-[11px] text-[#64748B] dark:text-[#8E98B8] block truncate">
                        WEBP, PNG, JPG or SVG (Max 2MB)
                      </span>
                      {formData.logoUrl !== SKYRA_DEFAULT_LOGO && (
                        <button
                          type="button"
                          onClick={() => {
                            setFormData((prev) => ({ ...prev, logoUrl: SKYRA_DEFAULT_LOGO }));
                            updateCompanyProfile({ logoUrl: SKYRA_DEFAULT_LOGO });
                            showToast('Restored default Skyra Holidays logo');
                          }}
                          className="text-[10.5px] font-semibold text-[#5B46F6] hover:underline mt-0.5 cursor-pointer"
                        >
                          Reset default logo
                        </button>
                      )}
                    </div>
                    <label className="bg-white dark:bg-[#151B2E] border border-[#E2E8F0] dark:border-[#26304D] text-[#334155] dark:text-[#CBD5E1] hover:bg-slate-50 dark:hover:bg-[#1E2640] px-3 py-1.5 rounded-lg text-[11.5px] font-medium cursor-pointer transition-colors shrink-0">
                      Upload
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => {
                          handleBrandImageUpload('logoUrl', e.target.files?.[0]);
                          e.target.value = '';
                        }}
                        className="hidden"
                      />
                    </label>
                  </div>

                  <div className="p-3.5 rounded-xl border border-dashed border-[#CBD5E1] dark:border-[#26304D] bg-[#F8FAFC] dark:bg-[#111629] flex items-center gap-4">
                    <div className="w-12 h-12 rounded-lg bg-white border border-[#E2E8F0] dark:border-[#232C47] flex items-center justify-center shrink-0 p-1 overflow-hidden">
                      <img
                        src={formData.faviconUrl || SKYRA_DEFAULT_LOGO}
                        alt="Favicon"
                        onError={(e) => handleImageFallbackError(e, SKYRA_DEFAULT_LOGO)}
                        className="w-full h-full object-contain"
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <span className="text-[12px] font-bold text-[#0F172A] dark:text-white block">
                        Browser Favicon
                      </span>
                      <span className="text-[11px] text-[#64748B] dark:text-[#8E98B8] block truncate">
                        WEBP, PNG or ICO (Square)
                      </span>
                    </div>
                    <label className="bg-white dark:bg-[#151B2E] border border-[#E2E8F0] dark:border-[#26304D] text-[#334155] dark:text-[#CBD5E1] hover:bg-slate-50 dark:hover:bg-[#1E2640] px-3 py-1.5 rounded-lg text-[11.5px] font-medium cursor-pointer transition-colors shrink-0">
                      Upload
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => {
                          handleBrandImageUpload('faviconUrl', e.target.files?.[0]);
                          e.target.value = '';
                        }}
                        className="hidden"
                      />
                    </label>
                  </div>
                </div>
              </div>

              {/* Section 2: Payment Details & UPI */}
              <div className="pt-6 border-t border-[#F1F5F9] dark:border-[#232C47]">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h4 className="text-[13px] font-bold text-[#0F172A] dark:text-white uppercase tracking-wider">
                      Bank & Payment Details
                    </h4>
                    <p className="text-[11.5px] text-[#64748B] dark:text-[#8E98B8]">
                      These details appear on client invoices and payment links
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowMaskedDetails((prev) => !prev)}
                    className="inline-flex items-center gap-1.5 text-[12px] font-medium text-[#6366F1] hover:text-[#4F46E5] dark:text-[#818CF8] cursor-pointer"
                  >
                    {showMaskedDetails ? (
                      <>
                        <EyeOff className="w-3.5 h-3.5" />
                        <span>Hide bank & UPI details</span>
                      </>
                    ) : (
                      <>
                        <Eye className="w-3.5 h-3.5" />
                        <span>Show bank & UPI details</span>
                      </>
                    )}
                  </button>
                </div>

                {/* Bank Account Fields */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-[12px] font-medium text-[#64748B] dark:text-[#8E98B8] mb-1">
                      Account name
                    </label>
                    <input
                      type="text"
                      name="accountName"
                      value={formData.accountName}
                      onChange={handleChange}
                      className="w-full bg-white dark:bg-[#111629] border border-[#E2E8F0] dark:border-[#26304D] rounded-xl px-3 py-2 text-[13px] text-[#0F172A] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#6366F1]"
                    />
                  </div>

                  <div>
                    <label className="block text-[12px] font-medium text-[#64748B] dark:text-[#8E98B8] mb-1">
                      Bank name
                    </label>
                    <input
                      type="text"
                      name="bankName"
                      value={formData.bankName}
                      onChange={handleChange}
                      className="w-full bg-white dark:bg-[#111629] border border-[#E2E8F0] dark:border-[#26304D] rounded-xl px-3 py-2 text-[13px] text-[#0F172A] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#6366F1]"
                    />
                  </div>

                  <div>
                    <label className="block text-[12px] font-medium text-[#64748B] dark:text-[#8E98B8] mb-1">
                      Account type
                    </label>
                    <input
                      type="text"
                      name="accountType"
                      value={formData.accountType}
                      onChange={handleChange}
                      className="w-full bg-white dark:bg-[#111629] border border-[#E2E8F0] dark:border-[#26304D] rounded-xl px-3 py-2 text-[13px] text-[#0F172A] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#6366F1]"
                    />
                  </div>

                  <div>
                    <label className="block text-[12px] font-medium text-[#64748B] dark:text-[#8E98B8] mb-1">
                      Account number
                    </label>
                    <input
                      type="text"
                      name="accountNumber"
                      value={displayAccount}
                      onChange={handleChange}
                      readOnly={!showMaskedDetails}
                      className="w-full bg-white dark:bg-[#111629] border border-[#E2E8F0] dark:border-[#26304D] rounded-xl px-3 py-2 text-[13px] font-mono text-[#0F172A] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#6366F1]"
                    />
                  </div>

                  <div>
                    <label className="block text-[12px] font-medium text-[#64748B] dark:text-[#8E98B8] mb-1">
                      IFSC code
                    </label>
                    <input
                      type="text"
                      name="ifsc"
                      value={formData.ifsc}
                      onChange={handleChange}
                      className="w-full bg-white dark:bg-[#111629] border border-[#E2E8F0] dark:border-[#26304D] rounded-xl px-3 py-2 text-[13px] font-mono text-[#0F172A] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#6366F1]"
                    />
                  </div>

                  <div>
                    <label className="block text-[12px] font-medium text-[#64748B] dark:text-[#8E98B8] mb-1">
                      Branch
                    </label>
                    <input
                      type="text"
                      name="branch"
                      value={formData.branch}
                      onChange={handleChange}
                      className="w-full bg-white dark:bg-[#111629] border border-[#E2E8F0] dark:border-[#26304D] rounded-xl px-3 py-2 text-[13px] text-[#0F172A] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#6366F1]"
                    />
                  </div>
                </div>

                {/* UPI & QR Code Sub-Box */}
                <div className="mt-4 p-4 rounded-xl bg-[#F8FAFC] dark:bg-[#111629] border border-[#E2E8F0] dark:border-[#232C47] flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-xl bg-white dark:bg-[#151B2E] border border-[#CBD5E1] dark:border-[#26304D] flex items-center justify-center shrink-0">
                      <QrCode className="w-6 h-6 text-[#6366F1]" />
                    </div>
                    <div>
                      <span className="text-[12.5px] font-bold text-[#0F172A] dark:text-white block">
                        UPI ID / VPA
                      </span>
                      <span className="text-[12px] font-mono text-[#64748B] dark:text-[#8E98B8]">
                        {displayUpi}
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-3">
                    <label className="inline-flex items-center gap-1.5 text-[12px] text-[#64748B] dark:text-[#8E98B8] cursor-pointer">
                      <input
                        type="checkbox"
                        name="removeQr"
                        checked={formData.removeQr}
                        onChange={handleChange}
                        className="rounded border-[#CBD5E1] dark:border-[#26304D] text-[#6366F1] focus:ring-[#6366F1]"
                      />
                      <span>Remove the uploaded QR image</span>
                    </label>

                    <label className="bg-white dark:bg-[#151B2E] border border-[#E2E8F0] dark:border-[#26304D] text-[#334155] dark:text-[#CBD5E1] hover:bg-slate-50 dark:hover:bg-[#1E2640] px-3 py-1.5 rounded-lg text-[11.5px] font-medium cursor-pointer transition-colors inline-flex items-center gap-1.5">
                      <Upload className="w-3.5 h-3.5" />
                      <span>Upload QR image</span>
                      <input type="file" accept="image/*" className="hidden" />
                    </label>
                  </div>
                </div>
              </div>

              {/* Section 3: Social Media Links */}
              <div className="pt-6 border-t border-[#F1F5F9] dark:border-[#232C47]">
                <h4 className="text-[13px] font-bold text-[#0F172A] dark:text-white uppercase tracking-wider mb-3">
                  Social Media Profiles
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[12px] font-medium text-[#64748B] dark:text-[#8E98B8] mb-1">
                      Facebook
                    </label>
                    <input
                      type="url"
                      name="facebook"
                      value={formData.facebook}
                      onChange={handleChange}
                      placeholder="https://facebook.com/..."
                      className="w-full bg-white dark:bg-[#111629] border border-[#E2E8F0] dark:border-[#26304D] rounded-xl px-3 py-2 text-[13px] text-[#0F172A] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#6366F1]"
                    />
                  </div>

                  <div>
                    <label className="block text-[12px] font-medium text-[#64748B] dark:text-[#8E98B8] mb-1">
                      Instagram
                    </label>
                    <input
                      type="url"
                      name="instagram"
                      value={formData.instagram}
                      onChange={handleChange}
                      placeholder="https://instagram.com/..."
                      className="w-full bg-white dark:bg-[#111629] border border-[#E2E8F0] dark:border-[#26304D] rounded-xl px-3 py-2 text-[13px] text-[#0F172A] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#6366F1]"
                    />
                  </div>

                  <div>
                    <label className="block text-[12px] font-medium text-[#64748B] dark:text-[#8E98B8] mb-1">
                      X (Twitter)
                    </label>
                    <input
                      type="url"
                      name="twitter"
                      value={formData.twitter}
                      onChange={handleChange}
                      placeholder="https://x.com/..."
                      className="w-full bg-white dark:bg-[#111629] border border-[#E2E8F0] dark:border-[#26304D] rounded-xl px-3 py-2 text-[13px] text-[#0F172A] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#6366F1]"
                    />
                  </div>

                  <div>
                    <label className="block text-[12px] font-medium text-[#64748B] dark:text-[#8E98B8] mb-1">
                      LinkedIn
                    </label>
                    <input
                      type="url"
                      name="linkedin"
                      value={formData.linkedin}
                      onChange={handleChange}
                      placeholder="https://linkedin.com/..."
                      className="w-full bg-white dark:bg-[#111629] border border-[#E2E8F0] dark:border-[#26304D] rounded-xl px-3 py-2 text-[13px] text-[#0F172A] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#6366F1]"
                    />
                  </div>

                  <div className="md:col-span-2">
                    <label className="block text-[12px] font-medium text-[#64748B] dark:text-[#8E98B8] mb-1">
                      TikTok
                    </label>
                    <input
                      type="url"
                      name="tiktok"
                      value={formData.tiktok}
                      onChange={handleChange}
                      placeholder="https://tiktok.com/@..."
                      className="w-full bg-white dark:bg-[#111629] border border-[#E2E8F0] dark:border-[#26304D] rounded-xl px-3 py-2 text-[13px] text-[#0F172A] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#6366F1]"
                    />
                  </div>
                </div>
              </div>

              {/* Section 4: White-label (B2B) Mode Toggle */}
              <div className="pt-6 border-t border-[#F1F5F9] dark:border-[#232C47]">
                <div className="flex items-center justify-between p-4 rounded-xl bg-[#F8FAFC] dark:bg-[#111629] border border-[#E2E8F0] dark:border-[#232C47]">
                  <div>
                    <span className="text-[13px] font-bold text-[#0F172A] dark:text-white block">
                      White-label (B2B) Mode
                    </span>
                    <span className="text-[12px] text-[#64748B] dark:text-[#8E98B8] mt-0.5 block">
                      When enabled, partner distribution quotations hide Skyra Holidays branding for B2B resellers.
                    </span>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer shrink-0">
                    <input
                      type="checkbox"
                      name="b2bMode"
                      checked={formData.b2bMode}
                      onChange={handleChange}
                      className="sr-only peer"
                    />
                    <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer dark:bg-slate-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-slate-600 peer-checked:bg-[#4F46E5]"></div>
                  </label>
                </div>
              </div>

              {/* Save Button */}
              <div className="pt-4 flex items-center justify-end">
                <button
                  type="submit"
                  className="bg-[#4F46E5] hover:bg-[#4338CA] text-white px-6 py-2.5 rounded-xl text-[13.5px] font-semibold transition shadow-sm cursor-pointer inline-flex items-center gap-2"
                >
                  <Save className="w-4 h-4" />
                  <span>Update profile</span>
                </button>
              </div>
            </form>
          </div>

          {/* Card 2: GST / TCS Rates Manager */}
          <div className="bg-white dark:bg-[#151B2E] rounded-2xl border border-[#E2E8F0] dark:border-[#232C47] shadow-sm overflow-hidden">
            {/* Header Banner */}
            <div className="bg-gradient-to-r from-[#059669] to-[#10B981] px-6 py-4 flex items-center justify-between text-white">
              <div className="flex items-center gap-2.5">
                <div className="w-7 h-7 rounded-lg bg-white/15 flex items-center justify-center shrink-0">
                  <Percent className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-[15px] font-bold">GST / TCS rates</h3>
                  <p className="text-[11.5px] text-white/80">
                    The rate in force on a booking's date is used on its invoice
                  </p>
                </div>
              </div>
            </div>

            <div className="p-6 space-y-6">
              {/* 2 Active Callout Cards */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-4 rounded-xl border border-emerald-200 dark:border-emerald-900/40 bg-emerald-50/50 dark:bg-emerald-950/20">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-[11px] font-bold tracking-wider uppercase text-emerald-800 dark:text-emerald-300">
                      Standard Package GST
                    </span>
                    <span className="bg-emerald-100 dark:bg-emerald-900/60 text-emerald-800 dark:text-emerald-300 text-[10px] font-bold px-2 py-0.5 rounded-full">
                      ACTIVE
                    </span>
                  </div>
                  <div className="text-[16px] font-bold text-emerald-950 dark:text-emerald-100">
                    GST: {activeGst.rate}% {activeGst.calculation.toLowerCase()}
                  </div>
                  <div className="text-[11.5px] text-emerald-700 dark:text-emerald-400 mt-1">
                    Since {activeGst.effectiveFrom} · Domestic & Bundled Tours
                  </div>
                </div>

                <div className="p-4 rounded-xl border border-blue-200 dark:border-blue-900/40 bg-blue-50/50 dark:bg-blue-950/20">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-[11px] font-bold tracking-wider uppercase text-blue-800 dark:text-blue-300">
                      International Tours TCS
                    </span>
                    <span className="bg-blue-100 dark:bg-blue-900/60 text-blue-800 dark:text-blue-300 text-[10px] font-bold px-2 py-0.5 rounded-full">
                      ACTIVE
                    </span>
                  </div>
                  <div className="text-[16px] font-bold text-blue-950 dark:text-blue-100">
                    TCS: {activeTcs.rate}% {activeTcs.calculation.toLowerCase()}
                  </div>
                  <div className="text-[11.5px] text-blue-700 dark:text-blue-400 mt-1">
                    Since {activeTcs.effectiveFrom} · International Departures
                  </div>
                </div>
              </div>

              {/* Inline Add Tax Rate Form */}
              <div className="p-4 rounded-xl bg-[#F8FAFC] dark:bg-[#111629] border border-[#E2E8F0] dark:border-[#232C47]">
                <h4 className="text-[12.5px] font-bold text-[#0F172A] dark:text-white uppercase tracking-wider mb-3 flex items-center gap-1.5">
                  <Plus className="w-4 h-4 text-emerald-600" />
                  <span>Add tax rate rule</span>
                </h4>
                <form onSubmit={handleAddTaxRate} className="grid grid-cols-1 md:grid-cols-6 gap-3 items-end">
                  <div>
                    <label className="block text-[11px] font-medium text-[#64748B] dark:text-[#8E98B8] mb-1">
                      Tax type
                    </label>
                    <select
                      value={newTaxForm.type}
                      onChange={(e) =>
                        setNewTaxForm((prev) => ({ ...prev, type: e.target.value as 'GST' | 'TCS' }))
                      }
                      className="w-full bg-white dark:bg-[#151B2E] border border-[#E2E8F0] dark:border-[#26304D] rounded-xl px-2.5 py-1.5 text-[12.5px] text-[#0F172A] dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    >
                      <option value="GST">GST</option>
                      <option value="TCS">TCS</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-[11px] font-medium text-[#64748B] dark:text-[#8E98B8] mb-1">
                      Rate (%)
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      placeholder="e.g. 5"
                      value={newTaxForm.rate}
                      onChange={(e) => setNewTaxForm((prev) => ({ ...prev, rate: e.target.value }))}
                      className="w-full bg-white dark:bg-[#151B2E] border border-[#E2E8F0] dark:border-[#26304D] rounded-xl px-2.5 py-1.5 text-[12.5px] text-[#0F172A] dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-medium text-[#64748B] dark:text-[#8E98B8] mb-1">
                      Calculation
                    </label>
                    <select
                      value={newTaxForm.calculation}
                      onChange={(e) =>
                        setNewTaxForm((prev) => ({
                          ...prev,
                          calculation: e.target.value as 'Additive' | 'Inclusive',
                        }))
                      }
                      className="w-full bg-white dark:bg-[#151B2E] border border-[#E2E8F0] dark:border-[#26304D] rounded-xl px-2.5 py-1.5 text-[12.5px] text-[#0F172A] dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    >
                      <option value="Inclusive">Inclusive</option>
                      <option value="Additive">Additive</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-[11px] font-medium text-[#64748B] dark:text-[#8E98B8] mb-1">
                      Effective from
                    </label>
                    <input
                      type="date"
                      value={newTaxForm.effectiveFrom}
                      onChange={(e) =>
                        setNewTaxForm((prev) => ({ ...prev, effectiveFrom: e.target.value }))
                      }
                      className="w-full bg-white dark:bg-[#151B2E] border border-[#E2E8F0] dark:border-[#26304D] rounded-xl px-2.5 py-1.5 text-[12.5px] text-[#0F172A] dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-medium text-[#64748B] dark:text-[#8E98B8] mb-1">
                      Description
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. Flight only"
                      value={newTaxForm.description}
                      onChange={(e) =>
                        setNewTaxForm((prev) => ({ ...prev, description: e.target.value }))
                      }
                      className="w-full bg-white dark:bg-[#151B2E] border border-[#E2E8F0] dark:border-[#26304D] rounded-xl px-2.5 py-1.5 text-[12.5px] text-[#0F172A] dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    />
                  </div>

                  <div>
                    <button
                      type="submit"
                      className="w-full bg-emerald-600 hover:bg-emerald-700 text-white px-3 py-1.5 rounded-xl text-[12.5px] font-semibold transition shadow-xs cursor-pointer inline-flex items-center justify-center gap-1.5"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Add rate</span>
                    </button>
                  </div>
                </form>
              </div>

              {/* Rates History Table */}
              <div className="overflow-x-auto rounded-xl border border-[#E2E8F0] dark:border-[#232C47]">
                <table className="w-full text-left border-collapse text-[12.5px]">
                  <thead>
                    <tr className="bg-[#F8FAFC] dark:bg-[#111629] border-b border-[#E2E8F0] dark:border-[#232C47] text-[#64748B] dark:text-[#8E98B8]">
                      <th className="py-3 px-4 font-semibold">Type</th>
                      <th className="py-3 px-4 font-semibold">Rate</th>
                      <th className="py-3 px-4 font-semibold">Calculation</th>
                      <th className="py-3 px-4 font-semibold">From</th>
                      <th className="py-3 px-4 font-semibold">To</th>
                      <th className="py-3 px-4 font-semibold">Description</th>
                      <th className="py-3 px-4 font-semibold text-center">Status</th>
                      <th className="py-3 px-4 font-semibold text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#F1F5F9] dark:divide-[#232C47]">
                    {taxRates.map((item) => (
                      <tr
                        key={item.id}
                        className="hover:bg-slate-50/60 dark:hover:bg-[#1E2640]/40 transition-colors"
                      >
                        <td className="py-3 px-4 font-bold text-[#0F172A] dark:text-white">
                          <span
                            className={`px-2 py-0.5 rounded text-[11px] font-bold ${
                              item.type === 'GST'
                                ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300'
                                : 'bg-blue-100 text-blue-800 dark:bg-blue-950/60 dark:text-blue-300'
                            }`}
                          >
                            {item.type}
                          </span>
                        </td>
                        <td className="py-3 px-4 font-bold text-[#0F172A] dark:text-white">
                          {item.rate}%
                        </td>
                        <td className="py-3 px-4 text-[#64748B] dark:text-[#8E98B8]">
                          {item.calculation}
                        </td>
                        <td className="py-3 px-4 text-[#0F172A] dark:text-white">
                          {item.effectiveFrom}
                        </td>
                        <td className="py-3 px-4 text-[#64748B] dark:text-[#8E98B8]">
                          {item.effectiveTo || 'Current'}
                        </td>
                        <td className="py-3 px-4 text-[#0F172A] dark:text-white max-w-[200px] truncate">
                          {item.description}
                        </td>
                        <td className="py-3 px-4 text-center">
                          <span
                            className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${
                              item.status === 'active'
                                ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400'
                                : 'bg-slate-100 dark:bg-slate-800 text-slate-500'
                            }`}
                          >
                            {item.status === 'active' ? 'Active' : 'Inactive'}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-right">
                          <div className="flex items-center justify-end gap-1.5">
                            <button
                              type="button"
                              onClick={() => setEditingRate(item)}
                              title="Edit rate"
                              className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-[#202945] text-[#64748B] dark:text-[#8E98B8] hover:text-[#0F172A] dark:hover:text-white cursor-pointer"
                            >
                              <Edit2 className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleToggleTaxStatus(item.id)}
                              title={item.status === 'active' ? 'Deactivate' : 'Activate'}
                              className={`p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-[#202945] cursor-pointer ${
                                item.status === 'active'
                                  ? 'text-emerald-600 hover:text-emerald-700'
                                  : 'text-slate-400 hover:text-slate-600'
                              }`}
                            >
                              <Power className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteTaxRate(item.id)}
                              title="Delete rate"
                              className="p-1.5 rounded-lg hover:bg-rose-50 dark:hover:bg-rose-950/40 text-slate-400 hover:text-rose-600 cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ==================================================================== */}
      {/* MODAL 1: Workspace Details (Skyra Holidays)                          */}
      {/* ==================================================================== */}
      {isWorkspaceModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-[2px] flex items-center justify-center p-4">
          <div className="bg-white dark:bg-[#151B2E] rounded-2xl border border-[#E2E8F0] dark:border-[#232C47] shadow-2xl w-full max-w-lg overflow-hidden animate-in fade-in zoom-in-95 duration-150 text-left">
            <div className="bg-[#0284C7] px-6 py-4 text-white flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <Layers className="w-5 h-5" />
                <h3 className="text-[16px] font-bold">Skyra Holidays Workspace</h3>
              </div>
              <button
                type="button"
                onClick={() => setIsWorkspaceModalOpen(false)}
                className="text-white/80 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 space-y-4 text-[13px]">
              <div>
                <span className="text-[#64748B] dark:text-[#8E98B8] text-[12px] block">
                  Current Tier &amp; Subscription
                </span>
                <span className="text-[17px] font-bold text-[#0F172A] dark:text-white block mt-0.5">
                  {companyProfile.subscription?.plan || 'Skyra Holidays Enterprise Plan'}
                </span>
                <div className="mt-1 flex items-center gap-1.5 text-[12px] text-[#64748B] dark:text-[#8E98B8]">
                  <span>Agency Workspace:</span>
                  <span className="font-semibold text-[#0284C7] dark:text-[#38BDF8]">
                    {companyProfile.name || 'Skyra Holidays'} · {companyProfile.tagline || 'Fly Beyond Limits'}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 pt-3 border-t border-[#F1F5F9] dark:border-[#232C47]">
                <div>
                  <span className="text-[#64748B] dark:text-[#8E98B8] text-[11.5px] block">
                    Provisioned On
                  </span>
                  <span className="font-semibold text-[#0F172A] dark:text-white mt-0.5 block">
                    11 Oct 2025
                  </span>
                </div>
                <div>
                  <span className="text-[#64748B] dark:text-[#8E98B8] text-[11.5px] block">
                    Valid Through
                  </span>
                  <span className="font-semibold text-[#0F172A] dark:text-white mt-0.5 block">
                    11 Jan 2027
                  </span>
                </div>
              </div>

              <div className="pt-3 border-t border-[#F1F5F9] dark:border-[#232C47]">
                <span className="text-[#64748B] dark:text-[#8E98B8] text-[12px] font-semibold block mb-2">
                  Active Enterprise Modules
                </span>
                <div className="grid grid-cols-2 gap-2 text-[12px] text-[#334155] dark:text-[#CBD5E1]">
                  <div className="flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                    <span>Quotations Portal</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                    <span>Leads CRM</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                    <span>Reminders & Deadlines</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                    <span>Bookings Manager</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                    <span>Customer Directory</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                    <span>Vendor Suppliers</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                    <span>Master Data Suite</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                    <span>Client Chats</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                    <span>BI Reports Hub</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                    <span>Users & RBAC Suite</span>
                  </div>
                </div>
              </div>

              <div className="pt-4 flex items-center justify-end border-t border-[#F1F5F9] dark:border-[#232C47]">
                <button
                  type="button"
                  onClick={() => setIsWorkspaceModalOpen(false)}
                  className="bg-[#0284C7] hover:bg-[#0369A1] text-white px-5 py-2 rounded-xl text-[13px] font-semibold transition cursor-pointer"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ==================================================================== */}
      {/* MODAL 2: Change Password Dialog                                       */}
      {/* ==================================================================== */}
      {isPasswordModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-[2px] flex items-center justify-center p-4">
          <div className="bg-white dark:bg-[#151B2E] rounded-2xl border border-[#E2E8F0] dark:border-[#232C47] shadow-2xl w-full max-w-md overflow-hidden animate-in fade-in zoom-in-95 duration-150 text-left">
            <div className="bg-[#1E293B] dark:bg-[#0F172A] px-6 py-4 text-white flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <KeyRound className="w-5 h-5 text-[#38BDF8]" />
                <h3 className="text-[16px] font-bold">Change password</h3>
              </div>
              <button
                type="button"
                onClick={() => {
                  setIsPasswordModalOpen(false);
                  setPasswordError(null);
                }}
                className="text-white/80 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handlePasswordSubmit} className="p-6 space-y-4 text-[13px]">
              {passwordError && (
                <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900/40 text-rose-700 dark:text-rose-300 text-[12px] flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{passwordError}</span>
                </div>
              )}

              <div>
                <label className="block text-[12px] font-medium text-[#64748B] dark:text-[#8E98B8] mb-1">
                  Current password
                </label>
                <input
                  type="password"
                  value={passwordForm.currentPassword}
                  onChange={(e) =>
                    setPasswordForm((prev) => ({ ...prev, currentPassword: e.target.value }))
                  }
                  placeholder="Enter current password"
                  className="w-full bg-white dark:bg-[#111629] border border-[#E2E8F0] dark:border-[#26304D] rounded-xl px-3 py-2 text-[13px] text-[#0F172A] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#6366F1]"
                  required
                />
              </div>

              <div>
                <label className="block text-[12px] font-medium text-[#64748B] dark:text-[#8E98B8] mb-1">
                  New password
                </label>
                <input
                  type="password"
                  value={passwordForm.newPassword}
                  onChange={(e) =>
                    setPasswordForm((prev) => ({ ...prev, newPassword: e.target.value }))
                  }
                  placeholder="Minimum 6 characters"
                  className="w-full bg-white dark:bg-[#111629] border border-[#E2E8F0] dark:border-[#26304D] rounded-xl px-3 py-2 text-[13px] text-[#0F172A] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#6366F1]"
                  required
                />
              </div>

              <div>
                <label className="block text-[12px] font-medium text-[#64748B] dark:text-[#8E98B8] mb-1">
                  Confirm new password
                </label>
                <input
                  type="password"
                  value={passwordForm.confirmPassword}
                  onChange={(e) =>
                    setPasswordForm((prev) => ({ ...prev, confirmPassword: e.target.value }))
                  }
                  placeholder="Re-enter new password"
                  className="w-full bg-white dark:bg-[#111629] border border-[#E2E8F0] dark:border-[#26304D] rounded-xl px-3 py-2 text-[13px] text-[#0F172A] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#6366F1]"
                  required
                />
              </div>

              <div className="pt-3 flex items-center justify-end gap-2 border-t border-[#F1F5F9] dark:border-[#232C47]">
                <button
                  type="button"
                  onClick={() => {
                    setIsPasswordModalOpen(false);
                    setPasswordError(null);
                  }}
                  className="px-4 py-2 rounded-xl text-[12.5px] font-medium text-[#64748B] hover:text-[#0F172A] dark:hover:text-white cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="bg-[#4F46E5] hover:bg-[#4338CA] text-white px-5 py-2 rounded-xl text-[12.5px] font-semibold transition cursor-pointer"
                >
                  Update password
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ==================================================================== */}
      {/* MODAL 3: Edit Tax Rate Dialog                                         */}
      {/* ==================================================================== */}
      {editingRate && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-[2px] flex items-center justify-center p-4">
          <div className="bg-white dark:bg-[#151B2E] rounded-2xl border border-[#E2E8F0] dark:border-[#232C47] shadow-2xl w-full max-w-md overflow-hidden animate-in fade-in zoom-in-95 duration-150 text-left">
            <div className="bg-gradient-to-r from-[#059669] to-[#10B981] px-6 py-4 text-white flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Edit2 className="w-5 h-5" />
                <h3 className="text-[16px] font-bold">Edit tax rate</h3>
              </div>
              <button
                type="button"
                onClick={() => setEditingRate(null)}
                className="text-white/80 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveEditedRate} className="p-6 space-y-4 text-[13px]">
              <div>
                <label className="block text-[12px] font-medium text-[#64748B] dark:text-[#8E98B8] mb-1">
                  Tax type
                </label>
                <select
                  value={editingRate.type}
                  onChange={(e) =>
                    setEditingRate({ ...editingRate, type: e.target.value as 'GST' | 'TCS' })
                  }
                  className="w-full bg-white dark:bg-[#111629] border border-[#E2E8F0] dark:border-[#26304D] rounded-xl px-3 py-2 text-[13px] text-[#0F172A] dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                >
                  <option value="GST">GST</option>
                  <option value="TCS">TCS</option>
                </select>
              </div>

              <div>
                <label className="block text-[12px] font-medium text-[#64748B] dark:text-[#8E98B8] mb-1">
                  Rate (%)
                </label>
                <input
                  type="number"
                  step="0.01"
                  value={editingRate.rate}
                  onChange={(e) =>
                    setEditingRate({ ...editingRate, rate: Number(e.target.value) || 0 })
                  }
                  className="w-full bg-white dark:bg-[#111629] border border-[#E2E8F0] dark:border-[#26304D] rounded-xl px-3 py-2 text-[13px] text-[#0F172A] dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  required
                />
              </div>

              <div>
                <label className="block text-[12px] font-medium text-[#64748B] dark:text-[#8E98B8] mb-1">
                  Calculation
                </label>
                <select
                  value={editingRate.calculation}
                  onChange={(e) =>
                    setEditingRate({
                      ...editingRate,
                      calculation: e.target.value as 'Additive' | 'Inclusive',
                    })
                  }
                  className="w-full bg-white dark:bg-[#111629] border border-[#E2E8F0] dark:border-[#26304D] rounded-xl px-3 py-2 text-[13px] text-[#0F172A] dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                >
                  <option value="Inclusive">Inclusive</option>
                  <option value="Additive">Additive</option>
                </select>
              </div>

              <div>
                <label className="block text-[12px] font-medium text-[#64748B] dark:text-[#8E98B8] mb-1">
                  Description
                </label>
                <input
                  type="text"
                  value={editingRate.description}
                  onChange={(e) =>
                    setEditingRate({ ...editingRate, description: e.target.value })
                  }
                  className="w-full bg-white dark:bg-[#111629] border border-[#E2E8F0] dark:border-[#26304D] rounded-xl px-3 py-2 text-[13px] text-[#0F172A] dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div className="pt-3 flex items-center justify-end gap-2 border-t border-[#F1F5F9] dark:border-[#232C47]">
                <button
                  type="button"
                  onClick={() => setEditingRate(null)}
                  className="px-4 py-2 rounded-xl text-[12.5px] font-medium text-[#64748B] hover:text-[#0F172A] dark:hover:text-white cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="bg-emerald-600 hover:bg-emerald-700 text-white px-5 py-2 rounded-xl text-[12.5px] font-semibold transition cursor-pointer"
                >
                  Save changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
