import React, { useState, useMemo, useRef, useEffect } from 'react';
import { X, ChevronsUpDown, Check } from 'lucide-react';
import { useQuotation } from '@/context/QuotationContext';
import { CitySelectCombobox } from '@/components/common/CitySelectCombobox';

interface AddCustomerDrawerProps {
  isOpen: boolean;
  onClose: () => void;
}

export const AddCustomerDrawer: React.FC<AddCustomerDrawerProps> = ({
  isOpen,
  onClose,
}) => {
  const { leads, addCustomer } = useQuotation();

  // Selected lead and search state
  const [selectedLeadId, setSelectedLeadId] = useState<string>('');
  const [leadSearchQuery, setLeadSearchQuery] = useState<string>('');
  const [isLeadDropdownOpen, setIsLeadDropdownOpen] = useState<boolean>(false);
  const comboboxRef = useRef<HTMLDivElement>(null);

  // Form field states
  const [fullName, setFullName] = useState<string>('');
  const [phone, setPhone] = useState<string>('');
  const [email, setEmail] = useState<string>('');
  const [customerType, setCustomerType] = useState<string>('Individual');
  const [preferredContact, setPreferredContact] = useState<string>('Email');
  const [city, setCity] = useState<string>('');
  const [preferences, setPreferences] = useState<string>('');
  const [documents, setDocuments] = useState<string>('');
  const [errors, setErrors] = useState<{ fullName?: string; phone?: string }>({});

  // Close combobox when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (comboboxRef.current && !comboboxRef.current.contains(event.target as Node)) {
        setIsLeadDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = 'unset';
    };
  }, [isOpen, onClose]);

  // Filtered leads for combobox
  const filteredLeads = useMemo(() => {
    if (!leadSearchQuery.trim()) return leads;
    const q = leadSearchQuery.toLowerCase();
    return leads.filter(
      (l) =>
        l.name.toLowerCase().includes(q) ||
        l.phone.toLowerCase().includes(q) ||
        l.destination?.toLowerCase().includes(q) ||
        l.leadId?.toLowerCase().includes(q)
    );
  }, [leads, leadSearchQuery]);

  const selectedLead = useMemo(
    () => leads.find((l) => l.id === selectedLeadId),
    [leads, selectedLeadId]
  );

  const handleSelectLead = (leadId: string) => {
    const found = leads.find((l) => l.id === leadId);
    if (found) {
      setSelectedLeadId(found.id);
      setLeadSearchQuery(found.name);
      setFullName(found.name);
      setPhone(found.phone);
      if (found.email) setEmail(found.email);
      if (found.departingCity) setCity(found.departingCity);
    } else {
      setSelectedLeadId('');
    }
    setIsLeadDropdownOpen(false);
  };

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();

    const newErrors: { fullName?: string; phone?: string } = {};
    if (!fullName.trim()) newErrors.fullName = 'Full name is required';
    if (!phone.trim()) newErrors.phone = 'Phone is required';

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    addCustomer({
      name: fullName.trim(),
      phone: phone.trim(),
      email: email.trim() || undefined,
      type: customerType,
      tier: 'N/A',
      bookingsCount: 0,
      totalSpent: 0,
      status: 'Active',
      leadId: selectedLeadId || undefined,
      preferredContact,
      city: city.trim() || undefined,
      preferences: preferences.trim() || undefined,
      documents: documents.trim() || undefined,
    });

    // Reset form
    setSelectedLeadId('');
    setLeadSearchQuery('');
    setFullName('');
    setPhone('');
    setEmail('');
    setCustomerType('Individual');
    setPreferredContact('Email');
    setCity('');
    setPreferences('');
    setDocuments('');
    setErrors({});

    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-[1px] flex justify-end animate-in fade-in duration-200">
      {/* Clickable Backdrop overlay to close */}
      <div className="absolute inset-0" onClick={onClose} />

      {/* Right Drawer Panel */}
      <div className="relative w-full max-w-[460px] h-full bg-white dark:bg-[#151B2E] shadow-2xl flex flex-col justify-between overflow-hidden animate-in slide-in-from-right duration-250 z-10">
        {/* Top Indigo Header Banner */}
        <div className="bg-gradient-to-r from-[#5B46F6] to-[#6366F1] px-6 py-5 text-white relative shrink-0 shadow-sm">
          <button
            type="button"
            onClick={onClose}
            className="w-7 h-7 rounded-full flex items-center justify-center text-white/80 hover:text-white hover:bg-white/10 absolute right-5 top-5 transition cursor-pointer"
            title="Close drawer"
          >
            <X className="w-4 h-4" />
          </button>
          <h2 className="text-[18px] font-bold tracking-tight">Add customer</h2>
          <p className="text-[12.5px] text-white/85 leading-relaxed mt-1 pr-6">
            Customers are created from a lead; their name and contact details are filled in from it.
          </p>
        </div>

        {/* Scrollable Form Body */}
        <form
          id="add-customer-form"
          onSubmit={handleCreate}
          className="flex-1 overflow-y-auto p-6 space-y-4 text-left"
        >
          {/* 1. Lead Combobox */}
          <div>
            <label className="block text-[12.5px] font-semibold text-[#1E293B] dark:text-[#E2E8F0] mb-1.5">
              Lead <span className="text-red-500">*</span>
            </label>
            <div ref={comboboxRef} className="relative">
              <div
                onClick={() => setIsLeadDropdownOpen(!isLeadDropdownOpen)}
                className="w-full h-10 rounded-xl border-[1.5px] border-[#5B46F6] bg-white dark:bg-[#111629] px-3.5 text-[13px] flex items-center justify-between cursor-pointer shadow-2xs"
              >
                <input
                  type="text"
                  value={leadSearchQuery}
                  onChange={(e) => {
                    setLeadSearchQuery(e.target.value);
                    if (!isLeadDropdownOpen) setIsLeadDropdownOpen(true);
                  }}
                  onFocus={() => setIsLeadDropdownOpen(true)}
                  placeholder="Search leads by name or phone"
                  className="bg-transparent text-[13px] text-[#0F172A] dark:text-white placeholder:text-[#94A3B8] dark:placeholder:text-[#64748B] focus:outline-hidden w-full cursor-text"
                />
                <ChevronsUpDown className="w-4 h-4 text-[#64748B] shrink-0 ml-2" />
              </div>

              {/* Combobox Dropdown */}
              {isLeadDropdownOpen && (
                <div className="absolute left-0 right-0 top-full mt-1.5 bg-white dark:bg-[#161C30] border border-[#E2E8F0] dark:border-[#26304D] rounded-2xl shadow-xl dark:shadow-[0_16px_40px_rgba(0,0,0,0.5)] max-h-56 overflow-y-auto z-30 py-1.5 text-[12.5px]">
                  {filteredLeads.length === 0 ? (
                    <div className="px-4 py-3 text-center text-[#94A3B8]">
                      No leads match your search.
                    </div>
                  ) : (
                    filteredLeads.map((l) => {
                      const isSelected = selectedLead?.id === l.id;
                      return (
                        <button
                          key={l.id}
                          type="button"
                          onClick={() => handleSelectLead(l.id)}
                          className={`w-full px-4 py-2.5 text-left flex items-center justify-between transition cursor-pointer ${
                            isSelected
                              ? 'bg-[#EEF2FF] dark:bg-[#1E2642] text-[#5B46F6] dark:text-[#818CF8] font-medium'
                              : 'hover:bg-slate-50 dark:hover:bg-white/5 text-[#0F172A] dark:text-white'
                          }`}
                        >
                          <div className="truncate">
                            <span className="font-semibold block truncate">{l.name}</span>
                            <span className="text-[11px] text-[#64748B] dark:text-[#8E98B8]">
                              {l.phone} {l.destination ? `• ${l.destination}` : ''}
                            </span>
                          </div>
                          {isSelected && <Check className="w-4 h-4 text-[#5B46F6] shrink-0 ml-2" />}
                        </button>
                      );
                    })
                  )}
                </div>
              )}
            </div>
          </div>

          {/* 2. Full Name */}
          <div>
            <label className="block text-[12.5px] font-semibold text-[#1E293B] dark:text-[#E2E8F0] mb-1.5">
              Full name <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              required
              value={fullName}
              onChange={(e) => {
                setFullName(e.target.value);
                if (errors.fullName) setErrors((prev) => ({ ...prev, fullName: undefined }));
              }}
              placeholder="e.g. Ramesh Kumar"
              className="w-full h-10 rounded-xl border border-[#E2E8F0] dark:border-[#232C47] bg-white dark:bg-[#111629] px-3.5 text-[13px] text-[#0F172A] dark:text-white placeholder:text-[#94A3B8] dark:placeholder:text-[#64748B] focus:border-[#5B46F6] outline-hidden transition shadow-2xs"
            />
            {errors.fullName && (
              <span className="text-red-500 text-[11px] mt-1 block">{errors.fullName}</span>
            )}
          </div>

          {/* 3. Phone & Email */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-[12.5px] font-semibold text-[#1E293B] dark:text-[#E2E8F0] mb-1.5">
                Phone <span className="text-red-500">*</span>
              </label>
              <input
                type="tel"
                required
                value={phone}
                onChange={(e) => {
                  setPhone(e.target.value);
                  if (errors.phone) setErrors((prev) => ({ ...prev, phone: undefined }));
                }}
                placeholder="Phone number"
                className="w-full h-10 rounded-xl border border-[#E2E8F0] dark:border-[#232C47] bg-white dark:bg-[#111629] px-3.5 text-[13px] text-[#0F172A] dark:text-white placeholder:text-[#94A3B8] dark:placeholder:text-[#64748B] focus:border-[#5B46F6] outline-hidden transition shadow-2xs"
              />
              {errors.phone && (
                <span className="text-red-500 text-[11px] mt-1 block">{errors.phone}</span>
              )}
            </div>
            <div>
              <label className="block text-[12.5px] font-semibold text-[#1E293B] dark:text-[#E2E8F0] mb-1.5">
                Email
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Email address"
                className="w-full h-10 rounded-xl border border-[#E2E8F0] dark:border-[#232C47] bg-white dark:bg-[#111629] px-3.5 text-[13px] text-[#0F172A] dark:text-white placeholder:text-[#94A3B8] dark:placeholder:text-[#64748B] focus:border-[#5B46F6] outline-hidden transition shadow-2xs"
              />
            </div>
          </div>

          {/* 4. Customer type & Preferred contact */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-[12.5px] font-semibold text-[#1E293B] dark:text-[#E2E8F0] mb-1.5">
                Customer type
              </label>
              <select
                value={customerType}
                onChange={(e) => setCustomerType(e.target.value)}
                className="w-full h-10 rounded-xl border border-[#E2E8F0] dark:border-[#232C47] bg-white dark:bg-[#111629] px-3 text-[13px] text-[#0F172A] dark:text-white focus:border-[#5B46F6] outline-hidden transition shadow-2xs cursor-pointer"
              >
                <option value="Individual">Individual</option>
                <option value="Corporate">Corporate</option>
              </select>
            </div>
            <div>
              <label className="block text-[12.5px] font-semibold text-[#1E293B] dark:text-[#E2E8F0] mb-1.5">
                Preferred contact
              </label>
              <select
                value={preferredContact}
                onChange={(e) => setPreferredContact(e.target.value)}
                className="w-full h-10 rounded-xl border border-[#E2E8F0] dark:border-[#232C47] bg-white dark:bg-[#111629] px-3 text-[13px] text-[#0F172A] dark:text-white focus:border-[#5B46F6] outline-hidden transition shadow-2xs cursor-pointer"
              >
                <option value="Email">Email</option>
                <option value="Phone">Phone</option>
                <option value="WhatsApp">WhatsApp</option>
              </select>
            </div>
          </div>

          {/* 4b. Customer City */}
          <div>
            <label className="block text-[12.5px] font-semibold text-[#1E293B] dark:text-[#E2E8F0] mb-1.5">
              City
            </label>
            <CitySelectCombobox
              value={city}
              onChange={setCity}
              placeholder="Search customer city..."
              inputClassName="h-10 rounded-xl"
            />
          </div>

          {/* 5. Preferences */}
          <div>
            <label className="block text-[12.5px] font-semibold text-[#1E293B] dark:text-[#E2E8F0] mb-1.5">
              Preferences
            </label>
            <textarea
              rows={3}
              value={preferences}
              onChange={(e) => setPreferences(e.target.value)}
              placeholder="Customer preferences, special requirements, etc."
              className="w-full min-h-[76px] rounded-xl border border-[#E2E8F0] dark:border-[#232C47] bg-white dark:bg-[#111629] p-3 text-[13px] text-[#0F172A] dark:text-white placeholder:text-[#94A3B8] dark:placeholder:text-[#64748B] resize-y outline-hidden focus:border-[#5B46F6] transition shadow-2xs"
            />
          </div>

          {/* 6. Documents */}
          <div>
            <label className="block text-[12.5px] font-semibold text-[#1E293B] dark:text-[#E2E8F0] mb-1.5">
              Documents
            </label>
            <textarea
              rows={3}
              value={documents}
              onChange={(e) => setDocuments(e.target.value)}
              placeholder="Document details, passport info, etc."
              className="w-full min-h-[76px] rounded-xl border border-[#E2E8F0] dark:border-[#232C47] bg-white dark:bg-[#111629] p-3 text-[13px] text-[#0F172A] dark:text-white placeholder:text-[#94A3B8] dark:placeholder:text-[#64748B] resize-y outline-hidden focus:border-[#5B46F6] transition shadow-2xs"
            />
          </div>
        </form>

        {/* Sticky Bottom Footer */}
        <div className="px-6 py-4 border-t border-[#F1F5F9] dark:border-[#232C47] bg-white dark:bg-[#151B2E] flex items-center justify-end gap-3 shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-[13px] font-medium text-[#475569] dark:text-[#94A3B8] hover:text-[#0F172A] dark:hover:text-white cursor-pointer transition"
          >
            Cancel
          </button>
          <button
            type="submit"
            form="add-customer-form"
            className="bg-[#5B46F6] hover:bg-[#4F46E5] text-white rounded-full px-6 py-2 text-[13px] font-semibold shadow-xs cursor-pointer transition"
          >
            Create
          </button>
        </div>
      </div>
    </div>
  );
};

export default AddCustomerDrawer;