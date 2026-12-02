import React, { useState, useEffect } from 'react';
import { X } from 'lucide-react';
import { useQuotation } from '@/context/QuotationContext';
import { VendorType } from '@/types/quotation';
import { CitySelectCombobox } from '@/components/common/CitySelectCombobox';

interface AddVendorDrawerProps {
  isOpen: boolean;
  onClose: () => void;
}

export const AddVendorDrawer: React.FC<AddVendorDrawerProps> = ({
  isOpen,
  onClose,
}) => {
  const { addVendor } = useQuotation();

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

  // Form field states
  const [vendorName, setVendorName] = useState<string>('');
  const [vendorType, setVendorType] = useState<VendorType | ''>('DMC');
  const [contactPerson, setContactPerson] = useState<string>('');
  const [phone, setPhone] = useState<string>('');
  const [email, setEmail] = useState<string>('');
  const [contractType, setContractType] = useState<string>('Rate contract');
  const [paymentTerms, setPaymentTerms] = useState<string>('Net 30');
  const [city, setCity] = useState<string>('');
  const [address, setAddress] = useState<string>('');
  const [coverageAreas, setCoverageAreas] = useState<string>('');
  const [servicesOffered, setServicesOffered] = useState<string>('');
  const [errors, setErrors] = useState<{ vendorName?: string; vendorType?: string }>({});

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();

    const newErrors: { vendorName?: string; vendorType?: string } = {};
    if (!vendorName.trim()) newErrors.vendorName = 'Vendor name is required';
    if (!vendorType) newErrors.vendorType = 'Vendor type is required';

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    addVendor({
      name: vendorName.trim(),
      type: vendorType as VendorType,
      contact: {
        person: contactPerson.trim() || undefined,
        phone: phone.trim() || undefined,
        email: email.trim() || undefined,
      },
      rating: 0.0,
      businessAmount: 0,
      outstandingAmount: 0,
      paymentStatus: '—',
      status: 'Active',
      contractType: contractType.trim() || undefined,
      paymentTerms: paymentTerms.trim() || undefined,
      city: city.trim() || undefined,
      address: address.trim() || undefined,
      coverageAreas: coverageAreas.trim() || undefined,
      servicesOffered: servicesOffered.trim() || undefined,
    });

    // Reset form
    setVendorName('');
    setVendorType('DMC');
    setContactPerson('');
    setPhone('');
    setEmail('');
    setContractType('Rate contract');
    setPaymentTerms('Net 30');
    setCity('');
    setAddress('');
    setCoverageAreas('');
    setServicesOffered('');
    setErrors({});

    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-[1px] flex justify-end animate-in fade-in duration-200">
      {/* Clickable Backdrop overlay to close */}
      <div className="absolute inset-0" onClick={onClose} />

      {/* Right Drawer Panel */}
      <div className="relative w-full max-w-[480px] h-full bg-white dark:bg-[#151B2E] shadow-2xl flex flex-col justify-between overflow-hidden animate-in slide-in-from-right duration-250 z-10">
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
          <h2 className="text-[18px] font-bold tracking-tight">Add vendor</h2>
          <p className="text-[12.5px] text-white/85 leading-relaxed mt-1 pr-6">
            The vendor code is generated automatically.
          </p>
        </div>

        {/* Scrollable Form Body */}
        <form
          id="add-vendor-form"
          onSubmit={handleCreate}
          className="flex-1 overflow-y-auto p-6 space-y-4 text-left"
        >
          {/* Row 1: Vendor name & Vendor type */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-[12.5px] font-semibold text-[#1E293B] dark:text-[#E2E8F0] mb-1.5">
                Vendor name <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                required
                value={vendorName}
                onChange={(e) => {
                  setVendorName(e.target.value);
                  if (errors.vendorName) setErrors((prev) => ({ ...prev, vendorName: undefined }));
                }}
                placeholder="e.g. Asia World Dmc"
                className="w-full h-10 rounded-xl border-[1.5px] border-[#5B46F6] bg-white dark:bg-[#111629] px-3.5 text-[13px] text-[#0F172A] dark:text-white placeholder:text-[#94A3B8] dark:placeholder:text-[#64748B] focus:outline-hidden transition shadow-2xs"
              />
              {errors.vendorName && (
                <span className="text-red-500 text-[11px] mt-1 block">{errors.vendorName}</span>
              )}
            </div>

            <div>
              <label className="block text-[12.5px] font-semibold text-[#1E293B] dark:text-[#E2E8F0] mb-1.5">
                Vendor type <span className="text-red-500">*</span>
              </label>
              <select
                value={vendorType}
                onChange={(e) => {
                  setVendorType(e.target.value as VendorType);
                  if (errors.vendorType) setErrors((prev) => ({ ...prev, vendorType: undefined }));
                }}
                className="w-full h-10 rounded-xl border border-[#E2E8F0] dark:border-[#26304D] bg-white dark:bg-[#111629] px-3 text-[13px] text-[#0F172A] dark:text-white focus:border-[#5B46F6] outline-hidden transition shadow-2xs cursor-pointer"
              >
                <option value="">Select type</option>
                <option value="DMC">DMC</option>
                <option value="Hotel">Hotel</option>
                <option value="Visa service">Visa service</option>
                <option value="Activity provider">Activity provider</option>
                <option value="Transport">Transport</option>
                <option value="Airline">Airline</option>
              </select>
              {errors.vendorType && (
                <span className="text-red-500 text-[11px] mt-1 block">{errors.vendorType}</span>
              )}
            </div>
          </div>

          {/* Row 2: Contact person & Phone */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-[12.5px] font-semibold text-[#1E293B] dark:text-[#E2E8F0] mb-1.5">
                Contact person
              </label>
              <input
                type="text"
                value={contactPerson}
                onChange={(e) => setContactPerson(e.target.value)}
                placeholder="Name"
                className="w-full h-10 rounded-xl border border-[#E2E8F0] dark:border-[#26304D] bg-white dark:bg-[#111629] px-3.5 text-[13px] text-[#0F172A] dark:text-white placeholder:text-[#94A3B8] dark:placeholder:text-[#64748B] focus:border-[#5B46F6] outline-hidden transition shadow-2xs"
              />
            </div>
            <div>
              <label className="block text-[12.5px] font-semibold text-[#1E293B] dark:text-[#E2E8F0] mb-1.5">
                Phone
              </label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="Phone number"
                className="w-full h-10 rounded-xl border border-[#E2E8F0] dark:border-[#26304D] bg-white dark:bg-[#111629] px-3.5 text-[13px] text-[#0F172A] dark:text-white placeholder:text-[#94A3B8] dark:placeholder:text-[#64748B] focus:border-[#5B46F6] outline-hidden transition shadow-2xs"
              />
            </div>
          </div>

          {/* Row 3: Email & Contract type */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-[12.5px] font-semibold text-[#1E293B] dark:text-[#E2E8F0] mb-1.5">
                Email
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Email address"
                className="w-full h-10 rounded-xl border border-[#E2E8F0] dark:border-[#26304D] bg-white dark:bg-[#111629] px-3.5 text-[13px] text-[#0F172A] dark:text-white placeholder:text-[#94A3B8] dark:placeholder:text-[#64748B] focus:border-[#5B46F6] outline-hidden transition shadow-2xs"
              />
            </div>
            <div>
              <label className="block text-[12.5px] font-semibold text-[#1E293B] dark:text-[#E2E8F0] mb-1.5">
                Contract type
              </label>
              <select
                value={contractType}
                onChange={(e) => setContractType(e.target.value)}
                className="w-full h-10 rounded-xl border border-[#E2E8F0] dark:border-[#26304D] bg-white dark:bg-[#111629] px-3 text-[13px] text-[#0F172A] dark:text-white focus:border-[#5B46F6] outline-hidden transition shadow-2xs cursor-pointer"
              >
                <option value="Rate contract">Rate contract</option>
                <option value="Ad-hoc">Ad-hoc</option>
                <option value="Annual agreement">Annual agreement</option>
              </select>
            </div>
          </div>

          {/* Row 4: Payment terms */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-[12.5px] font-semibold text-[#1E293B] dark:text-[#E2E8F0] mb-1.5">
                Payment terms
              </label>
              <select
                value={paymentTerms}
                onChange={(e) => setPaymentTerms(e.target.value)}
                className="w-full h-10 rounded-xl border border-[#E2E8F0] dark:border-[#26304D] bg-white dark:bg-[#111629] px-3 text-[13px] text-[#0F172A] dark:text-white focus:border-[#5B46F6] outline-hidden transition shadow-2xs cursor-pointer"
              >
                <option value="Net 30">Net 30</option>
                <option value="Net 15">Net 15</option>
                <option value="Advance 100%">Advance 100%</option>
                <option value="On Arrival">On Arrival</option>
              </select>
            </div>
            <div>
              <label className="block text-[12.5px] font-semibold text-[#1E293B] dark:text-[#E2E8F0] mb-1.5">
                Primary City
              </label>
              <CitySelectCombobox
                value={city}
                onChange={setCity}
                placeholder="Search city..."
                inputClassName="h-10 rounded-xl"
              />
            </div>
          </div>

          {/* Address */}
          <div>
            <label className="block text-[12.5px] font-semibold text-[#1E293B] dark:text-[#E2E8F0] mb-1.5">
              Address
            </label>
            <textarea
              rows={2}
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="Vendor registered or operating address"
              className="w-full min-h-[64px] rounded-xl border border-[#E2E8F0] dark:border-[#26304D] bg-white dark:bg-[#111629] p-3 text-[13px] text-[#0F172A] dark:text-white placeholder:text-[#94A3B8] dark:placeholder:text-[#64748B] resize-y outline-hidden focus:border-[#5B46F6] transition shadow-2xs"
            />
          </div>

          {/* Coverage areas */}
          <div>
            <label className="block text-[12.5px] font-semibold text-[#1E293B] dark:text-[#E2E8F0] mb-1.5">
              Coverage areas
            </label>
            <div className="mb-2">
              <CitySelectCombobox
                value=""
                onChange={() => {}}
                onSelectCity={(selected) => {
                  setCoverageAreas((prev) => {
                    const parts = prev
                      .split(',')
                      .map((p) => p.trim())
                      .filter(Boolean);
                    if (!parts.some((p) => p.toLowerCase() === selected.name.toLowerCase())) {
                      parts.push(selected.name);
                    }
                    return parts.join(', ');
                  });
                }}
                placeholder="Quick add city to coverage areas..."
                disableQuickAdd
                size="sm"
                inputClassName="rounded-xl"
              />
            </div>
            <textarea
              rows={2}
              value={coverageAreas}
              onChange={(e) => setCoverageAreas(e.target.value)}
              placeholder="Cities, regions or countries this vendor covers"
              className="w-full min-h-[64px] rounded-xl border border-[#E2E8F0] dark:border-[#26304D] bg-white dark:bg-[#111629] p-3 text-[13px] text-[#0F172A] dark:text-white placeholder:text-[#94A3B8] dark:placeholder:text-[#64748B] resize-y outline-hidden focus:border-[#5B46F6] transition shadow-2xs"
            />
            <p className="text-[11.5px] text-[#64748B] dark:text-[#8E98B8] mt-1">
              Cities, regions or countries this vendor covers
            </p>
          </div>

          {/* Services offered */}
          <div>
            <label className="block text-[12.5px] font-semibold text-[#1E293B] dark:text-[#E2E8F0] mb-1.5">
              Services offered
            </label>
            <textarea
              rows={2}
              value={servicesOffered}
              onChange={(e) => setServicesOffered(e.target.value)}
              placeholder="Key services, packages or specialties provided"
              className="w-full min-h-[64px] rounded-xl border border-[#E2E8F0] dark:border-[#26304D] bg-white dark:bg-[#111629] p-3 text-[13px] text-[#0F172A] dark:text-white placeholder:text-[#94A3B8] dark:placeholder:text-[#64748B] resize-y outline-hidden focus:border-[#5B46F6] transition shadow-2xs"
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
            form="add-vendor-form"
            className="bg-[#5B46F6] hover:bg-[#4F46E5] text-white rounded-full px-6 py-2 text-[13px] font-semibold shadow-xs cursor-pointer transition"
          >
            Create
          </button>
        </div>
      </div>
    </div>
  );
};

export default AddVendorDrawer;