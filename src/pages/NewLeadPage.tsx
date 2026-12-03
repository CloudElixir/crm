import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  User,
  Search,
  Plane,
  Briefcase,
  Ship,
  Hotel,
  Car,
  Camera,
  CreditCard,
  Package,
  Plus,
  Minus,
  Trash2,
  MapPin,
  CheckCircle2,
  AlertCircle,
  X,
} from 'lucide-react';
import { useQuotation } from '@/context/QuotationContext';
import { LeadTemperature, LeadStop } from '@/types/quotation';
import { INITIAL_MASTER_COUNTRIES } from '@/data/masterCities';
import { CitySelectCombobox } from '@/components/common/CitySelectCombobox';
import { DestinationSelectCombobox } from '@/components/common/DestinationSelectCombobox';
import {
  doesCityBelongToCountry,
  doesCityBelongToDestination,
  findMasterDestinationMatch,
  resolveCountryFilterForDestination,
} from '@/data/masterDestinations';

export const NewLeadPage: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const editId = searchParams.get('edit');

  const {
    leads,
    clients,
    authUser,
    addLead,
    updateLead,
    masterDestinations,
    masterCities,
    addDestination,
    addCity,
    staffUsers,
  } = useQuotation();

  const currentAgentName = authUser?.username || 'Harish Kuvappa';

  // Card 1 — Lead Information State
  const [lookupPhone, setLookupPhone] = useState('');
  const [lookupMessage, setLookupMessage] = useState<{ text: string; success: boolean } | null>(null);

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [b2bMode, setB2bMode] = useState(false);
  const [receivedVia, setReceivedVia] = useState('Social Media');
  const [type, setType] = useState<LeadTemperature>('Fresh');
  const [stage, setStage] = useState('New Lead');
  const [assignee, setAssignee] = useState('Select user');
  const [birthDate, setBirthDate] = useState('');

  // Card 2 — Travel Details State
  const [travelDate, setTravelDate] = useState('');
  const [departingCountry, setDepartingCountry] = useState('India');
  const [departingCity, setDepartingCity] = useState('Mumbai');

  // Travellers Steppers State
  const [rooms, setRooms] = useState(1);
  const [adults, setAdults] = useState(2);
  const [childWithBed, setChildWithBed] = useState(0);
  const [childNoBed, setChildNoBed] = useState(0);
  const [infants, setInfants] = useState(0);
  const [extraBeds, setExtraBeds] = useState(0);

  // Card 3 — Services Required State (Hotel and Sightseeing selected by default matching screenshot)
  const [selectedServices, setSelectedServices] = useState<string[]>([
    'Hotel',
    'Sightseeing',
  ]);

  // Card 4 — Itinerary Stops State
  const [stops, setStops] = useState<LeadStop[]>([
    {
      id: 'stop-1',
      destination: '',
      city: '',
      nights: 0,
    },
  ]);

  // Validation Error State
  const [formError, setFormError] = useState<string | null>(null);

  // Modal dialog states for adding Destination and City inline
  const [showAddDestModal, setShowAddDestModal] = useState(false);
  const [targetStopIdForDest, setTargetStopIdForDest] = useState<string | null>(null);
  const [newDestName, setNewDestName] = useState('');
  const [newDestCountry, setNewDestCountry] = useState('India');

  const [showAddCityModal, setShowAddCityModal] = useState(false);
  const [targetStopIdForCity, setTargetStopIdForCity] = useState<string | null>(null);
  const [newCityName, setNewCityName] = useState('');

  // If editId is provided, populate form with existing lead data
  useEffect(() => {
    if (editId) {
      const existing = leads.find((l) => l.id === editId);
      if (existing) {
        setName(existing.name || '');
        setPhone(existing.phone || '');
        setEmail(existing.email || '');
        setB2bMode(!!existing.b2bMode);
        if (existing.receivedVia) setReceivedVia(existing.receivedVia);
        if (existing.temperature) setType(existing.temperature);
        if (existing.stage || existing.status) setStage(existing.stage || existing.status || 'New Lead');
        if (existing.assignee) setAssignee(existing.assignee);
        if (existing.birthDate) setBirthDate(existing.birthDate);
        if (existing.travelDate) setTravelDate(existing.travelDate);
        if (existing.departingCountry) setDepartingCountry(existing.departingCountry);
        if (existing.departingCity) setDepartingCity(existing.departingCity);
        if (existing.rooms) setRooms(existing.rooms);
        if (existing.adults) setAdults(existing.adults);
        if (existing.childWithBed) setChildWithBed(existing.childWithBed);
        if (existing.childNoBed) setChildNoBed(existing.childNoBed);
        if (existing.infants) setInfants(existing.infants);
        if (existing.extraBeds) setExtraBeds(existing.extraBeds);
        if (existing.servicesRequired && existing.servicesRequired.length > 0) {
          setSelectedServices(existing.servicesRequired);
        }
        if (existing.stops && existing.stops.length > 0) {
          setStops(existing.stops);
        } else if (existing.destination) {
          setStops([
            {
              id: 'stop-1',
              destination: existing.destination,
              city: existing.departingCity || '',
              nights: existing.totalNights || 0,
            },
          ]);
        }
      }
    }
  }, [editId, leads]);

  // Returning Client Search by Phone
  const handleFindClient = () => {
    if (!lookupPhone.trim()) {
      setLookupMessage({ text: 'Please enter a phone number to search', success: false });
      return;
    }
    const cleanPhone = lookupPhone.trim();

    // Check existing leads first
    const matchedLead = leads.find(
      (l) => l.phone.includes(cleanPhone) || cleanPhone.includes(l.phone)
    );
    if (matchedLead) {
      setName(matchedLead.name);
      setPhone(matchedLead.phone);
      setEmail(matchedLead.email || '');
      if (matchedLead.birthDate) setBirthDate(matchedLead.birthDate);
      setLookupMessage({ text: `Found past lead: ${matchedLead.name}`, success: true });
      return;
    }

    // Check existing clients
    const matchedClient = clients.find(
      (c) => c.phone.includes(cleanPhone) || cleanPhone.includes(c.phone)
    );
    if (matchedClient) {
      setName(matchedClient.name);
      setPhone(matchedClient.phone);
      setEmail(matchedClient.email || '');
      setLookupMessage({ text: `Found registered client: ${matchedClient.name}`, success: true });
      return;
    }

    setLookupMessage({ text: 'No existing client found with this phone number', success: false });
  };

  const toggleService = (service: string) => {
    setSelectedServices((prev) =>
      prev.includes(service)
        ? prev.filter((s) => s !== service)
        : [...prev, service]
    );
  };

  const servicesList = [
    { label: 'Cruise', icon: Ship },
    { label: 'Flight', icon: Plane },
    { label: 'Hotel', icon: Hotel },
    { label: 'Vehicle (disposal)', icon: Car },
    { label: 'Sightseeing', icon: Camera },
    { label: 'Visa', icon: CreditCard },
    { label: 'Add-on Service', icon: Package },
  ];

  // Itinerary Stops Handlers
  const handleAddStop = () => {
    setStops((prev) => [
      ...prev,
      {
        id: `stop-${Date.now()}`,
        destination: '',
        city: '',
        nights: 0,
      },
    ]);
  };

  const handleRemoveStop = (id: string) => {
    if (stops.length <= 1) return;
    setStops((prev) => prev.filter((s) => s.id !== id));
  };

  const handleUpdateStop = (id: string, field: keyof LeadStop, value: string | number) => {
    setStops((prev) =>
      prev.map((s) => {
        if (s.id !== id) return s;
        if (field === 'destination') {
          const nextDest = String(value);
          const keepCity =
            s.city &&
            doesCityBelongToDestination(
              s.city,
              nextDest,
              masterCities,
              masterDestinations
            );
          return { ...s, destination: nextDest, city: keepCity ? s.city : '' };
        }
        return { ...s, [field]: value };
      })
    );
  };

  const handleSaveNewDestination = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newDestName.trim()) return;

    addDestination({
      name: newDestName.trim(),
      country: newDestCountry,
      type: newDestCountry.toLowerCase() === 'india' ? 'Domestic' : 'International',
      citiesCount: 1,
    });

    if (targetStopIdForDest) {
      handleUpdateStop(targetStopIdForDest, 'destination', newDestName.trim());
    }

    setNewDestName('');
    setShowAddDestModal(false);
  };

  const handleSaveNewCity = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCityName.trim()) return;

    const targetStop = targetStopIdForCity
      ? stops.find((s) => s.id === targetStopIdForCity)
      : undefined;
    const stopDestName = targetStop?.destination?.trim() || '';
    const matchedDest = stopDestName
      ? findMasterDestinationMatch(stopDestName, masterDestinations)
      : undefined;
    const cityCountry =
      matchedDest?.country ||
      (stopDestName
        ? resolveCountryFilterForDestination(stopDestName, masterDestinations)
        : undefined) ||
      departingCountry;

    addCity({
      name: newCityName.trim(),
      country: cityCountry || 'India',
      destinationId: matchedDest?.id,
      destinationName: matchedDest?.name || stopDestName || undefined,
      airportCode: newCityName.trim().slice(0, 3).toUpperCase(),
    });

    if (targetStopIdForCity) {
      handleUpdateStop(targetStopIdForCity, 'city', newCityName.trim());
    }

    setNewCityName('');
    setShowAddCityModal(false);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (!name.trim()) {
      setFormError('Please enter the client name.');
      return;
    }
    if (!phone.trim()) {
      setFormError('Please enter a valid phone number.');
      return;
    }
    if (!travelDate) {
      setFormError('Please select a travel date.');
      return;
    }

    const assignedTo = assignee === 'Select user' ? currentAgentName : assignee;
    const primaryDest = stops[0]?.destination || 'Dubai';
    const totalNights = stops.reduce((sum, s) => sum + (Number(s.nights) || 0), 0);
    const routeCode = stops
      .filter((s) => s.city || s.destination)
      .map((s) => `${s.city || s.destination}(${s.nights}N)`)
      .join(', ');

    if (editId) {
      // Update existing lead
      updateLead(editId, {
        name: name.trim(),
        phone: phone.trim(),
        email: email.trim(),
        destination: primaryDest,
        tripDuration: totalNights > 0 ? `${totalNights}N Total` : 'Custom Plan',
        travelDate,
        temperature: type,
        status: stage,
        stage,
        assignee: assignedTo,
        b2bMode,
        receivedVia,
        birthDate: birthDate || undefined,
        departingCountry,
        departingCity,
        rooms,
        adults,
        childWithBed,
        childNoBed,
        infants,
        extraBeds,
        servicesRequired: selectedServices,
        stops,
        totalNights,
        routeCode: routeCode || `${primaryDest} Tour`,
      });
    } else {
      // Add new lead to context & persist to localStorage
      addLead({
        name: name.trim(),
        phone: phone.trim(),
        email: email.trim(),
        destination: primaryDest,
        tripDuration: totalNights > 0 ? `${totalNights}N Total` : 'Custom Plan',
        travelDate,
        temperature: type,
        status: stage,
        stage,
        assignee: assignedTo,
        b2bMode,
        receivedVia,
        birthDate: birthDate || undefined,
        departingCountry,
        departingCity,
        rooms,
        adults,
        childWithBed,
        childNoBed,
        infants,
        extraBeds,
        servicesRequired: selectedServices,
        stops,
        totalNights,
        routeCode: routeCode || `${primaryDest} Tour`,
        tags: [
          departingCountry.toLowerCase() === 'india' &&
          !primaryDest.toLowerCase().includes('india')
            ? 'international'
            : 'domestic',
        ],
      });
    }

    // Navigate to All Leads page immediately
    navigate('/leads');
  };

  return (
    <div className="bg-[#F4F6FB] dark:bg-[#0E1324] min-h-[calc(100vh-56px)] p-6 pb-24 transition-colors">
      <div className="max-w-6xl mx-auto space-y-4">
        {/* Navigation & Page Header matching screenshot */}
        <div>
          <button
            type="button"
            onClick={() => navigate('/leads')}
            className="text-[13px] font-medium text-[#475569] dark:text-[#8E98B8] hover:text-[#0F172A] dark:hover:text-white flex items-center gap-1.5 transition-colors cursor-pointer group"
          >
            <ArrowLeft className="w-4 h-4 group-hover:-translate-x-0.5 transition-transform" />
            <span>All leads</span>
          </button>
          <h1 className="text-[24px] font-bold text-[#0F172A] dark:text-white tracking-tight mt-2">
            {editId ? 'Edit lead' : 'New lead'}
          </h1>
          <p className="text-[13.5px] text-[#64748B] dark:text-[#8E98B8] mt-0.5">
            Capture the enquiry — travellers, trip and services.
          </p>
        </div>

        {formError && (
          <div className="rounded-xl bg-[#FDF2F2] dark:bg-[#7F1D1D]/20 border border-[#F8D7DA] dark:border-[#991B1B] px-4 py-3 flex items-center gap-2.5 text-[#DC2626] dark:text-[#F87171] text-xs font-medium shadow-2xs">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{formError}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Top 2-Column Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 items-start">
            {/* ===================== Card 1: Lead Information ===================== */}
            <div className="bg-white dark:bg-[#151B2E] rounded-2xl border border-[#E2E8F0] dark:border-[#232C47] shadow-2xs overflow-hidden">
              {/* Header Banner */}
              <div className="bg-[#5B46F6] px-5 py-3 flex items-center gap-2 text-white font-semibold text-[14px]">
                <User className="w-4 h-4 text-white" />
                <span>Lead Information</span>
              </div>

              <div className="p-5 space-y-4">
                {/* 1. Returning client lookup box */}
                <div className="bg-[#F8FAFC] dark:bg-[#111629] border border-[#E2E8F0] dark:border-[#232C47] rounded-xl p-3.5">
                  <label className="text-[12px] font-medium text-[#475569] dark:text-[#CBD5E1] block mb-2">
                    Returning client? Search an earlier lead by phone
                  </label>
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      value={lookupPhone}
                      onChange={(e) => setLookupPhone(e.target.value)}
                      placeholder="Phone number"
                      className="bg-white dark:bg-[#151B2E] border border-[#E2E8F0] dark:border-[#26304D] rounded-xl px-3.5 py-2 text-[13px] text-[#0F172A] dark:text-white placeholder:text-[#94A3B8] dark:placeholder:text-[#64748B] w-full outline-none focus:border-[#5B46F6]"
                    />
                    <button
                      type="button"
                      onClick={handleFindClient}
                      className="bg-white dark:bg-[#1E2640] border border-[#E2E8F0] dark:border-[#26304D] hover:bg-slate-50 dark:hover:bg-[#283252] text-[#334155] dark:text-[#CBD5E1] rounded-xl px-4 py-2 text-[12.5px] font-medium flex items-center gap-1.5 shrink-0 transition-colors cursor-pointer"
                    >
                      <Search className="w-3.5 h-3.5 text-[#64748B] dark:text-[#8E98B8]" />
                      <span>Find</span>
                    </button>
                  </div>
                  {lookupMessage && (
                    <p
                      className={`text-[11.5px] mt-2 flex items-center gap-1 font-medium ${
                        lookupMessage.success
                          ? 'text-emerald-600 dark:text-emerald-400'
                          : 'text-slate-500 dark:text-slate-400'
                      }`}
                    >
                      {lookupMessage.success && (
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                      )}
                      <span>{lookupMessage.text}</span>
                    </p>
                  )}
                </div>

                {/* 2. Name * */}
                <div>
                  <label className="text-[12.5px] font-semibold text-[#334155] dark:text-[#CBD5E1] block mb-1">
                    Name <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder=""
                    className="w-full h-10 rounded-xl border border-[#E2E8F0] dark:border-[#26304D] bg-white dark:bg-[#111629] px-3.5 text-[13.5px] text-[#0F172A] dark:text-white outline-none focus:border-[#5B46F6]"
                  />
                </div>

                {/* 3. Phone * & Email */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label className="text-[12.5px] font-semibold text-[#334155] dark:text-[#CBD5E1] block mb-1">
                      Phone <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder=""
                      className="w-full h-10 rounded-xl border border-[#E2E8F0] dark:border-[#26304D] bg-white dark:bg-[#111629] px-3.5 text-[13.5px] text-[#0F172A] dark:text-white outline-none focus:border-[#5B46F6]"
                    />
                    <p className="text-[11px] text-[#94A3B8] dark:text-[#64748B] mt-1">
                      7-15 digits, country code optional
                    </p>
                  </div>

                  <div>
                    <label className="text-[12.5px] font-semibold text-[#334155] dark:text-[#CBD5E1] block mb-1">
                      Email
                    </label>
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder=""
                      className="w-full h-10 rounded-xl border border-[#E2E8F0] dark:border-[#26304D] bg-white dark:bg-[#111629] px-3.5 text-[13.5px] text-[#0F172A] dark:text-white outline-none focus:border-[#5B46F6]"
                    />
                  </div>
                </div>

                {/* 4. B2B Mode Toggle Box */}
                <div className="bg-white dark:bg-[#111629] border border-[#E2E8F0] dark:border-[#232C47] rounded-xl p-3.5 flex items-center justify-between gap-4">
                  <div className="min-w-0">
                    <span className="text-[13px] font-semibold text-[#1E293B] dark:text-white block">
                      B2B mode
                    </span>
                    <p className="text-[11.5px] text-[#64748B] dark:text-[#8E98B8] leading-relaxed mt-0.5">
                      Hide company branding (logo, name, address, contact, GSTIN/TAN) on this lead's PDFs and weblinks. Overrides the company setting.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setB2bMode(!b2bMode)}
                    className={`w-11 h-6 rounded-full transition-colors relative shrink-0 cursor-pointer ${
                      b2bMode ? 'bg-[#5B46F6]' : 'bg-[#CBD5E1] dark:bg-[#334155]'
                    }`}
                  >
                    <span
                      className={`block w-5 h-5 rounded-full bg-white shadow-xs transform transition-transform duration-200 mt-0.5 ${
                        b2bMode ? 'translate-x-5.5' : 'translate-x-0.5'
                      }`}
                    />
                  </button>
                </div>

                {/* 5. Received via * | Type * | Stage * */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="text-[12px] font-semibold text-[#334155] dark:text-[#CBD5E1] block mb-1">
                      Received via <span className="text-red-500">*</span>
                    </label>
                    <select
                      value={receivedVia}
                      onChange={(e) => setReceivedVia(e.target.value)}
                      className="w-full h-10 rounded-xl border border-[#E2E8F0] dark:border-[#26304D] px-2.5 text-[13px] text-[#0F172A] dark:text-white outline-none focus:border-[#5B46F6] bg-white dark:bg-[#111629] cursor-pointer"
                    >
                      <option value="Social Media">Social Media</option>
                      <option value="Website">Website</option>
                      <option value="Referral">Referral</option>
                      <option value="WhatsApp">WhatsApp</option>
                      <option value="Google Ads">Google Ads</option>
                      <option value="Walk-in">Walk-in</option>
                      <option value="Phone">Phone</option>
                      <option value="Repeat Client">Repeat Client</option>
                    </select>
                  </div>

                  <div>
                    <label className="text-[12px] font-semibold text-[#334155] dark:text-[#CBD5E1] block mb-1">
                      Type <span className="text-red-500">*</span>
                    </label>
                    <select
                      value={type}
                      onChange={(e) => setType(e.target.value as LeadTemperature)}
                      className="w-full h-10 rounded-xl border border-[#E2E8F0] dark:border-[#26304D] px-2.5 text-[13px] text-[#0F172A] dark:text-white outline-none focus:border-[#5B46F6] bg-white dark:bg-[#111629] cursor-pointer font-medium"
                    >
                      <option value="Fresh">• Fresh</option>
                      <option value="Hot">• Hot</option>
                      <option value="Warm">• Warm</option>
                      <option value="Cold">• Cold</option>
                    </select>
                  </div>

                  <div>
                    <label className="text-[12px] font-semibold text-[#334155] dark:text-[#CBD5E1] block mb-1">
                      Stage <span className="text-red-500">*</span>
                    </label>
                    <select
                      value={stage}
                      onChange={(e) => setStage(e.target.value)}
                      className="w-full h-10 rounded-xl border border-[#E2E8F0] dark:border-[#26304D] px-2.5 text-[13px] text-[#0F172A] dark:text-white outline-none focus:border-[#5B46F6] bg-white dark:bg-[#111629] cursor-pointer"
                    >
                      <option value="New Lead">New Lead</option>
                      <option value="Contacted">Contacted</option>
                      <option value="Quotation Sent">Quotation Sent</option>
                      <option value="Revision Requested">Revision Requested</option>
                      <option value="Booked Outside">Booked Outside</option>
                      <option value="Booking Confirmed">Booking Confirmed</option>
                      <option value="Ready to Book">Ready to Book</option>
                      <option value="Prospect">Prospect</option>
                      <option value="Lost">Lost</option>
                      <option value="Cancelled">Cancelled</option>
                      <option value="Invalid">Invalid</option>
                    </select>
                  </div>
                </div>

                {/* 6. Assign to * */}
                <div>
                  <label className="text-[12.5px] font-semibold text-[#334155] dark:text-[#CBD5E1] block mb-1">
                    Assign to <span className="text-red-500">*</span>
                  </label>
                  <select
                    value={assignee}
                    onChange={(e) => setAssignee(e.target.value)}
                    className="w-full h-10 rounded-xl border border-[#E2E8F0] dark:border-[#26304D] px-3 text-[13px] text-[#0F172A] dark:text-white outline-none focus:border-[#5B46F6] bg-white dark:bg-[#111629] cursor-pointer"
                  >
                    <option value="Select user">Select user</option>
                    {staffUsers
                      .filter((u) => u.status === 'Active')
                      .map((u) => (
                        <option key={u.id} value={u.name}>
                          {u.name} {u.role === 'Agency Admin' || u.role === 'Company Admin' ? '(Admin)' : `(${u.role})`}
                        </option>
                      ))}
                  </select>
                  <p className="text-[11px] text-[#64748B] dark:text-[#8E98B8] mt-1">
                    As an admin, you must assign this lead to a team member.
                  </p>
                </div>

                {/* 7. Birth date */}
                <div>
                  <label className="text-[12.5px] font-semibold text-[#334155] dark:text-[#CBD5E1] block mb-1">
                    Birth date
                  </label>
                  <input
                    type="date"
                    value={birthDate}
                    onChange={(e) => setBirthDate(e.target.value)}
                    className="w-full h-10 rounded-xl border border-[#E2E8F0] dark:border-[#26304D] px-3.5 text-[13.5px] text-[#0F172A] dark:text-white outline-none focus:border-[#5B46F6] bg-white dark:bg-[#111629]"
                  />
                </div>
              </div>
            </div>

            {/* ===================== Right Column: Travel Details & Services ===================== */}
            <div className="space-y-5">
              {/* Card 2: Travel Details */}
              <div className="bg-white dark:bg-[#151B2E] rounded-2xl border border-[#E2E8F0] dark:border-[#232C47] shadow-2xs overflow-hidden">
                {/* Header Banner */}
                <div className="bg-[#0284C7] px-5 py-3 flex items-center gap-2 text-white font-semibold text-[14px]">
                  <Plane className="w-4 h-4 text-white" />
                  <span>Travel Details</span>
                </div>

                <div className="p-5 space-y-4">
                  {/* Travel date * */}
                  <div>
                    <label className="text-[12.5px] font-semibold text-[#334155] dark:text-[#CBD5E1] block mb-1">
                      Travel date <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="date"
                      required
                      value={travelDate}
                      onChange={(e) => setTravelDate(e.target.value)}
                      className="w-full h-10 rounded-xl border border-[#E2E8F0] dark:border-[#26304D] px-3.5 text-[13.5px] text-[#0F172A] dark:text-white outline-none focus:border-[#0284C7] bg-white dark:bg-[#111629]"
                    />
                  </div>

                  {/* Departing country & Departing city */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    <div>
                      <label className="text-[12.5px] font-semibold text-[#334155] dark:text-[#CBD5E1] block mb-1">
                        Departing country
                      </label>
                      <select
                        value={departingCountry}
                        onChange={(e) => {
                          const nextCountry = e.target.value;
                          setDepartingCountry(nextCountry);
                          if (
                            departingCity &&
                            !doesCityBelongToCountry(departingCity, nextCountry, masterCities)
                          ) {
                            setDepartingCity('');
                          }
                        }}
                        className="w-full h-10 rounded-xl border border-[#E2E8F0] dark:border-[#26304D] px-3 text-[13px] text-[#0F172A] dark:text-white outline-none focus:border-[#0284C7] bg-white dark:bg-[#111629] cursor-pointer"
                      >
                        {Array.from(
                          new Set([
                            ...INITIAL_MASTER_COUNTRIES.map((c) => c.name),
                            ...masterCities.map((c) => c.country).filter(Boolean),
                          ])
                        )
                          .sort((a, b) => a.localeCompare(b))
                          .map((countryName) => (
                            <option key={countryName} value={countryName}>
                              {countryName}
                            </option>
                          ))}
                      </select>
                    </div>

                    <div>
                      <label className="text-[12.5px] font-semibold text-[#334155] dark:text-[#CBD5E1] block mb-1">
                        Departing city
                      </label>
                      <CitySelectCombobox
                        value={departingCity}
                        onChange={setDepartingCity}
                        country={departingCountry}
                        defaultAddCountry={departingCountry}
                        placeholder="Search departing city..."
                        inputClassName="h-10 rounded-xl"
                      />
                    </div>
                  </div>

                  {/* Travellers Stepper Box matching Screenshot 2 */}
                  <div className="bg-[#F8FAFC] dark:bg-[#111629] border border-[#E2E8F0] dark:border-[#232C47] rounded-xl p-4">
                    <h4 className="text-[13px] font-semibold text-[#1E293B] dark:text-white mb-3">
                      Travellers
                    </h4>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                      {/* Rooms * */}
                      <div>
                        <span className="text-[11px] font-medium text-[#64748B] dark:text-[#8E98B8] block mb-1">
                          Rooms *
                        </span>
                        <div className="bg-white dark:bg-[#151B2E] border border-[#E2E8F0] dark:border-[#26304D] rounded-xl h-9 px-2 flex items-center justify-between">
                          <button
                            type="button"
                            onClick={() => setRooms(Math.max(1, rooms - 1))}
                            className="w-6 h-6 rounded-lg hover:bg-slate-100 dark:hover:bg-[#1E2540] flex items-center justify-center text-slate-600 dark:text-slate-300 cursor-pointer"
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                          <span className="text-[13px] font-bold text-[#0F172A] dark:text-white">{rooms}</span>
                          <button
                            type="button"
                            onClick={() => setRooms(rooms + 1)}
                            className="w-6 h-6 rounded-lg hover:bg-slate-100 dark:hover:bg-[#1E2540] flex items-center justify-center text-slate-600 dark:text-slate-300 cursor-pointer"
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>
                      </div>

                      {/* Adults * */}
                      <div>
                        <span className="text-[11px] font-medium text-[#64748B] dark:text-[#8E98B8] block mb-1">
                          Adults *
                        </span>
                        <div className="bg-white dark:bg-[#151B2E] border border-[#E2E8F0] dark:border-[#26304D] rounded-xl h-9 px-2 flex items-center justify-between">
                          <button
                            type="button"
                            onClick={() => setAdults(Math.max(1, adults - 1))}
                            className="w-6 h-6 rounded-lg hover:bg-slate-100 dark:hover:bg-[#1E2540] flex items-center justify-center text-slate-600 dark:text-slate-300 cursor-pointer"
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                          <span className="text-[13px] font-bold text-[#0F172A] dark:text-white">{adults}</span>
                          <button
                            type="button"
                            onClick={() => setAdults(adults + 1)}
                            className="w-6 h-6 rounded-lg hover:bg-slate-100 dark:hover:bg-[#1E2540] flex items-center justify-center text-slate-600 dark:text-slate-300 cursor-pointer"
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>
                      </div>

                      {/* Child with bed */}
                      <div>
                        <span className="text-[11px] font-medium text-[#64748B] dark:text-[#8E98B8] block mb-1">
                          Child with bed
                        </span>
                        <div className="bg-white dark:bg-[#151B2E] border border-[#E2E8F0] dark:border-[#26304D] rounded-xl h-9 px-2 flex items-center justify-between">
                          <button
                            type="button"
                            onClick={() => setChildWithBed(Math.max(0, childWithBed - 1))}
                            className="w-6 h-6 rounded-lg hover:bg-slate-100 dark:hover:bg-[#1E2540] flex items-center justify-center text-slate-600 dark:text-slate-300 cursor-pointer"
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                          <span className="text-[13px] font-bold text-[#0F172A] dark:text-white">{childWithBed}</span>
                          <button
                            type="button"
                            onClick={() => setChildWithBed(childWithBed + 1)}
                            className="w-6 h-6 rounded-lg hover:bg-slate-100 dark:hover:bg-[#1E2540] flex items-center justify-center text-slate-600 dark:text-slate-300 cursor-pointer"
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>
                      </div>

                      {/* Child no bed */}
                      <div>
                        <span className="text-[11px] font-medium text-[#64748B] dark:text-[#8E98B8] block mb-1">
                          Child no bed
                        </span>
                        <div className="bg-white dark:bg-[#151B2E] border border-[#E2E8F0] dark:border-[#26304D] rounded-xl h-9 px-2 flex items-center justify-between">
                          <button
                            type="button"
                            onClick={() => setChildNoBed(Math.max(0, childNoBed - 1))}
                            className="w-6 h-6 rounded-lg hover:bg-slate-100 dark:hover:bg-[#1E2540] flex items-center justify-center text-slate-600 dark:text-slate-300 cursor-pointer"
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                          <span className="text-[13px] font-bold text-[#0F172A] dark:text-white">{childNoBed}</span>
                          <button
                            type="button"
                            onClick={() => setChildNoBed(childNoBed + 1)}
                            className="w-6 h-6 rounded-lg hover:bg-slate-100 dark:hover:bg-[#1E2540] flex items-center justify-center text-slate-600 dark:text-slate-300 cursor-pointer"
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>
                      </div>

                      {/* Infants */}
                      <div>
                        <span className="text-[11px] font-medium text-[#64748B] dark:text-[#8E98B8] block mb-1">
                          Infants
                        </span>
                        <div className="bg-white dark:bg-[#151B2E] border border-[#E2E8F0] dark:border-[#26304D] rounded-xl h-9 px-2 flex items-center justify-between">
                          <button
                            type="button"
                            onClick={() => setInfants(Math.max(0, infants - 1))}
                            className="w-6 h-6 rounded-lg hover:bg-slate-100 dark:hover:bg-[#1E2540] flex items-center justify-center text-slate-600 dark:text-slate-300 cursor-pointer"
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                          <span className="text-[13px] font-bold text-[#0F172A] dark:text-white">{infants}</span>
                          <button
                            type="button"
                            onClick={() => setInfants(infants + 1)}
                            className="w-6 h-6 rounded-lg hover:bg-slate-100 dark:hover:bg-[#1E2540] flex items-center justify-center text-slate-600 dark:text-slate-300 cursor-pointer"
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>
                      </div>

                      {/* Extra beds */}
                      <div>
                        <span className="text-[11px] font-medium text-[#64748B] dark:text-[#8E98B8] block mb-1">
                          Extra beds
                        </span>
                        <div className="bg-white dark:bg-[#151B2E] border border-[#E2E8F0] dark:border-[#26304D] rounded-xl h-9 px-2 flex items-center justify-between">
                          <button
                            type="button"
                            onClick={() => setExtraBeds(Math.max(0, extraBeds - 1))}
                            className="w-6 h-6 rounded-lg hover:bg-slate-100 dark:hover:bg-[#1E2540] flex items-center justify-center text-slate-600 dark:text-slate-300 cursor-pointer"
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                          <span className="text-[13px] font-bold text-[#0F172A] dark:text-white">{extraBeds}</span>
                          <button
                            type="button"
                            onClick={() => setExtraBeds(extraBeds + 1)}
                            className="w-6 h-6 rounded-lg hover:bg-slate-100 dark:hover:bg-[#1E2540] flex items-center justify-center text-slate-600 dark:text-slate-300 cursor-pointer"
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>
                      </div>
                    </div>

                    <p className="text-[11px] text-[#64748B] dark:text-[#8E98B8] mt-3">
                      CWB = Child with Bed · CWOB = Child with No Bed
                    </p>
                  </div>
                </div>
              </div>

              {/* Card 3: Services Required matching Screenshot 3 */}
              <div className="bg-white dark:bg-[#151B2E] rounded-2xl border border-[#E2E8F0] dark:border-[#232C47] shadow-2xs overflow-hidden">
                {/* Header Banner */}
                <div className="bg-[#059669] px-5 py-3 text-white">
                  <div className="flex items-center gap-2 font-semibold text-[14px]">
                    <Briefcase className="w-4 h-4 text-white" />
                    <span>Services Required</span>
                  </div>
                  <p className="text-[11.5px] text-white/85 mt-0.5">
                    At least one service, or tick Add-on Service.
                  </p>
                </div>

                <div className="p-5">
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                    {servicesList.map((svc) => {
                      const Icon = svc.icon;
                      const isSelected = selectedServices.includes(svc.label);
                      return (
                        <button
                          key={svc.label}
                          type="button"
                          onClick={() => toggleService(svc.label)}
                          className={`rounded-xl px-3 py-2.5 flex items-center gap-2 text-[12.5px] font-medium transition-all cursor-pointer select-none ${
                            isSelected
                              ? 'bg-[#EEF2FF] dark:bg-[#1E2548] border-[1.5px] border-[#818CF8] text-[#4F46E5] dark:text-[#A5B4FC] font-semibold shadow-2xs'
                              : 'bg-white dark:bg-[#111629] border border-[#E2E8F0] dark:border-[#26304D] text-[#64748B] dark:text-[#8E98B8] hover:border-[#5B46F6]/50 hover:text-[#0F172A] dark:hover:text-white'
                          }`}
                        >
                          <Icon
                            className={`w-4 h-4 shrink-0 ${
                              isSelected
                                ? 'text-[#4F46E5] dark:text-[#A5B4FC]'
                                : 'text-[#64748B] dark:text-[#8E98B8]'
                            }`}
                          />
                          <span className="truncate">{svc.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* ===================== Bottom Full-Width Card: Itinerary ===================== */}
          <div className="bg-white dark:bg-[#151B2E] rounded-2xl border border-[#E2E8F0] dark:border-[#232C47] shadow-2xs overflow-hidden">
            {/* Header Banner */}
            <div className="bg-[#7C3AED] px-5 py-3 text-white">
              <div className="flex items-center gap-2 font-semibold text-[14px]">
                <MapPin className="w-4 h-4 text-white" />
                <span>Itinerary</span>
              </div>
              <p className="text-[11.5px] text-white/85 mt-0.5">
                Destination, city and nights for each stop.
              </p>
            </div>

            <div className="p-5 space-y-3.5">
              {/* Dynamic Stops */}
              {stops.map((stop) => {
                const resolvedDestCountry =
                  resolveCountryFilterForDestination(stop.destination, masterDestinations) ||
                  departingCountry ||
                  'India';

                return (
                  <div
                    key={stop.id}
                    className="grid grid-cols-1 sm:grid-cols-[1fr_1fr_120px_40px] items-end gap-3.5 py-1"
                  >
                    {/* Destination Select */}
                    <div>
                      <label className="text-[12px] font-semibold text-[#334155] dark:text-[#CBD5E1] block mb-1">
                        Destination
                      </label>
                      <div className="flex items-center gap-1.5">
                        <DestinationSelectCombobox
                          value={stop.destination}
                          onChange={(val) => handleUpdateStop(stop.id, 'destination', val)}
                          placeholder="Search destination (e.g. Thailand, Rajasthan)..."
                          className="w-full"
                          inputClassName="h-10 rounded-xl"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            setTargetStopIdForDest(stop.id);
                            setShowAddDestModal(true);
                          }}
                          className="w-10 h-10 rounded-xl border border-[#E2E8F0] dark:border-[#26304D] bg-[#F8FAFC] dark:bg-[#161C30] hover:bg-slate-100 dark:hover:bg-[#1E2540] flex items-center justify-center text-[#64748B] dark:text-[#8E98B8] shrink-0 cursor-pointer"
                          title="Add new destination"
                        >
                          <Plus className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    {/* City Select */}
                    <div>
                      <label className="text-[12px] font-semibold text-[#334155] dark:text-[#CBD5E1] block mb-1">
                        City
                      </label>
                      <div className="flex items-center gap-1.5">
                        <CitySelectCombobox
                          value={stop.city}
                          onChange={(val) => handleUpdateStop(stop.id, 'city', val)}
                          onSelectCity={(city) => {
                            if (!stop.destination) {
                              handleUpdateStop(stop.id, 'destination', city.country);
                            }
                          }}
                          destination={stop.destination}
                          defaultAddCountry={resolvedDestCountry}
                          placeholder="Search city or IATA code..."
                          className="w-full"
                          inputClassName="h-10 rounded-xl"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            setTargetStopIdForCity(stop.id);
                            setShowAddCityModal(true);
                          }}
                          className="w-10 h-10 rounded-xl border border-[#E2E8F0] dark:border-[#26304D] bg-[#F8FAFC] dark:bg-[#161C30] hover:bg-slate-100 dark:hover:bg-[#1E2540] flex items-center justify-center text-[#64748B] dark:text-[#8E98B8] shrink-0 cursor-pointer"
                          title="Add new city"
                        >
                          <Plus className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    {/* Nights Input */}
                    <div>
                      <label className="text-[12px] font-semibold text-[#334155] dark:text-[#CBD5E1] block mb-1">
                        Nights
                      </label>
                      <input
                        type="number"
                        min="0"
                        value={stop.nights}
                        onChange={(e) =>
                          handleUpdateStop(
                            stop.id,
                            'nights',
                            Math.max(0, parseInt(e.target.value) || 0)
                          )
                        }
                        className="w-full h-10 rounded-xl border border-[#E2E8F0] dark:border-[#26304D] px-3 text-[13px] text-[#0F172A] dark:text-white outline-none focus:border-[#7C3AED] bg-white dark:bg-[#161C30]"
                      />
                    </div>

                    {/* Delete Action */}
                    <div className="flex items-center justify-center h-10">
                      <button
                        type="button"
                        onClick={() => handleRemoveStop(stop.id)}
                        disabled={stops.length <= 1}
                        className="w-9 h-9 rounded-xl flex items-center justify-center text-[#EF4444] hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-950/30 disabled:opacity-30 disabled:cursor-not-allowed transition-colors cursor-pointer"
                        title="Remove stop"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                );
              })}

              {/* Add Stop Button */}
              <div>
                <button
                  type="button"
                  onClick={handleAddStop}
                  className="bg-[#F8FAFC] dark:bg-[#161C30] border border-[#E2E8F0] dark:border-[#26304D] hover:bg-slate-100 dark:hover:bg-[#1E2640] text-[#334155] dark:text-[#CBD5E1] rounded-full px-3.5 py-1.5 text-[12px] font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer shadow-2xs"
                >
                  <MapPin className="w-3.5 h-3.5 text-[#7C3AED]" />
                  <span>Add stop</span>
                </button>
              </div>
            </div>
          </div>

          {/* Bottom Actions Bar */}
          <div className="flex items-center justify-end gap-3 pt-3">
            <button
              type="button"
              onClick={() => navigate('/leads')}
              className="border border-[#E2E8F0] dark:border-[#26304D] bg-white dark:bg-[#151B2E] text-[#475569] dark:text-[#CBD5E1] hover:bg-slate-50 dark:hover:bg-[#1E2640] rounded-xl px-5 py-2.5 text-[13px] font-semibold transition-colors cursor-pointer shadow-2xs"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="bg-[#5B46F6] hover:bg-[#4F46E5] text-white rounded-xl px-6 py-2.5 text-[13.5px] font-semibold shadow-sm transition-colors cursor-pointer"
            >
              {editId ? 'Save changes' : 'Create lead'}
            </button>
          </div>
        </form>
      </div>

      {/* Inline Modal: Add New Destination */}
      {showAddDestModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs">
          <div className="bg-white dark:bg-[#151B2E] border border-[#E2E8F0] dark:border-[#232C47] rounded-2xl w-full max-w-sm p-5 shadow-2xl space-y-4 animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between">
              <h3 className="text-[14px] font-bold text-[#0F172A] dark:text-white">
                Add New Destination
              </h3>
              <button
                type="button"
                onClick={() => setShowAddDestModal(false)}
                className="text-slate-400 hover:text-slate-600 dark:hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveNewDestination} className="space-y-3">
              <div>
                <label className="text-[12px] font-semibold text-[#334155] dark:text-[#CBD5E1] block mb-1">
                  Destination Name
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Switzerland, Maldives"
                  value={newDestName}
                  onChange={(e) => setNewDestName(e.target.value)}
                  className="w-full text-[13px] border border-[#E2E8F0] dark:border-[#26304D] rounded-xl px-3 py-2 bg-white dark:bg-[#111629] text-[#0F172A] dark:text-white outline-none focus:border-[#7C3AED]"
                />
              </div>

              <div>
                <label className="text-[12px] font-semibold text-[#334155] dark:text-[#CBD5E1] block mb-1">
                  Country
                </label>
                <input
                  type="text"
                  placeholder="Country name"
                  value={newDestCountry}
                  onChange={(e) => setNewDestCountry(e.target.value)}
                  className="w-full text-[13px] border border-[#E2E8F0] dark:border-[#26304D] rounded-xl px-3 py-2 bg-white dark:bg-[#111629] text-[#0F172A] dark:text-white outline-none focus:border-[#7C3AED]"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddDestModal(false)}
                  className="px-3.5 py-1.5 text-[12px] font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 text-[12px] font-semibold bg-[#7C3AED] hover:bg-[#6D28D9] text-white rounded-lg shadow-xs"
                >
                  Add Destination
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Inline Modal: Add New City */}
      {showAddCityModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs">
          <div className="bg-white dark:bg-[#151B2E] border border-[#E2E8F0] dark:border-[#232C47] rounded-2xl w-full max-w-sm p-5 shadow-2xl space-y-4 animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between">
              <h3 className="text-[14px] font-bold text-[#0F172A] dark:text-white">
                Add New City
              </h3>
              <button
                type="button"
                onClick={() => setShowAddCityModal(false)}
                className="text-slate-400 hover:text-slate-600 dark:hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveNewCity} className="space-y-3">
              <div>
                <label className="text-[12px] font-semibold text-[#334155] dark:text-[#CBD5E1] block mb-1">
                  City Name
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Zurich, Geneva, Male"
                  value={newCityName}
                  onChange={(e) => setNewCityName(e.target.value)}
                  className="w-full text-[13px] border border-[#E2E8F0] dark:border-[#26304D] rounded-xl px-3 py-2 bg-white dark:bg-[#111629] text-[#0F172A] dark:text-white outline-none focus:border-[#7C3AED]"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddCityModal(false)}
                  className="px-3.5 py-1.5 text-[12px] font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 text-[12px] font-semibold bg-[#7C3AED] hover:bg-[#6D28D9] text-white rounded-lg shadow-xs"
                >
                  Add City
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default NewLeadPage;
