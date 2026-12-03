import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  User,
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
  X,
} from 'lucide-react';
import { useQuotation } from '@/context/QuotationContext';
import { LeadTemperature, LeadStop, Lead } from '@/types/quotation';
import { INITIAL_MASTER_COUNTRIES } from '@/data/masterCities';
import { CitySelectCombobox } from '@/components/common/CitySelectCombobox';
import { DestinationSelectCombobox } from '@/components/common/DestinationSelectCombobox';
import {
  doesCityBelongToCountry,
  doesCityBelongToDestination,
  findMasterDestinationMatch,
  resolveCountryFilterForDestination,
} from '@/data/masterDestinations';

export const EditLeadPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const {
    leads,
    updateLead,
    addLeadLog,
    addDestination,
    addCity,
    masterCities,
    masterDestinations,
    authUser,
    staffUsers,
  } = useQuotation();

  // Find lead by id or leadId, fallback to Bharath or first lead
  const targetLead: Lead | undefined =
    leads.find((l) => l.id === id || l.leadId === id) ||
    leads.find((l) => l.name.toLowerCase() === 'bharath') ||
    leads[0];

  // Form State
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [b2bMode, setB2bMode] = useState(false);
  const [receivedVia, setReceivedVia] = useState('Social Media');
  const [temperature, setTemperature] = useState<LeadTemperature>('Fresh');
  const [stage, setStage] = useState('New Lead');
  const [assignee, setAssignee] = useState('Veda K N');
  const [birthDate, setBirthDate] = useState('');

  // Travel Details State
  const [travelDate, setTravelDate] = useState('2026-12-10');
  const [departingCountry, setDepartingCountry] = useState('India');
  const [departingCity, setDepartingCity] = useState('Bengaluru');

  // Travellers Steppers State
  const [rooms, setRooms] = useState(1);
  const [adults, setAdults] = useState(2);
  const [childWithBed, setChildWithBed] = useState(0);
  const [childNoBed, setChildNoBed] = useState(0);
  const [infants, setInfants] = useState(0);
  const [extraBeds, setExtraBeds] = useState(0);

  // Services Required State
  const [selectedServices, setSelectedServices] = useState<string[]>([
    'Hotel',
    'Sightseeing',
  ]);

  // Itinerary Stops State
  const [stops, setStops] = useState<LeadStop[]>([
    {
      id: 'stop-1',
      destination: 'Kashmir',
      city: 'Srinagar',
      nights: 3,
    },
    {
      id: 'stop-2',
      destination: 'Kashmir',
      city: 'Pahalgam',
      nights: 1,
    },
  ]);

  // Toast / Form Feedback
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  // Inline Quick Add Modals for Destination and City
  const [showAddDestModal, setShowAddDestModal] = useState(false);
  const [targetStopIdForDest, setTargetStopIdForDest] = useState<string | null>(null);
  const [newDestName, setNewDestName] = useState('');
  const [newDestCountry, setNewDestCountry] = useState('India');

  const [showAddCityModal, setShowAddCityModal] = useState(false);
  const [targetStopIdForCity, setTargetStopIdForCity] = useState<string | null>(null);
  const [newCityName, setNewCityName] = useState('');

  // Populate state on load
  useEffect(() => {
    if (targetLead) {
      setName(targetLead.name || '');
      setPhone(targetLead.phone || '');
      setEmail(targetLead.email || '');
      setB2bMode(!!targetLead.b2bMode);
      if (targetLead.receivedVia) setReceivedVia(targetLead.receivedVia);
      if (targetLead.temperature) setTemperature(targetLead.temperature);
      if (targetLead.stage || targetLead.status) {
        setStage(targetLead.stage || targetLead.status || 'New Lead');
      }
      if (targetLead.assignee) setAssignee(targetLead.assignee);
      if (targetLead.birthDate) setBirthDate(targetLead.birthDate);
      if (targetLead.travelDate) setTravelDate(targetLead.travelDate);
      if (targetLead.departingCountry) setDepartingCountry(targetLead.departingCountry);
      if (targetLead.departingCity) setDepartingCity(targetLead.departingCity);
      if (targetLead.rooms !== undefined) setRooms(targetLead.rooms);
      if (targetLead.adults !== undefined) setAdults(targetLead.adults);
      if (targetLead.childWithBed !== undefined) setChildWithBed(targetLead.childWithBed);
      if (targetLead.childNoBed !== undefined) setChildNoBed(targetLead.childNoBed);
      if (targetLead.infants !== undefined) setInfants(targetLead.infants);
      if (targetLead.extraBeds !== undefined) setExtraBeds(targetLead.extraBeds);

      if (targetLead.servicesRequired && targetLead.servicesRequired.length > 0) {
        setSelectedServices(targetLead.servicesRequired);
      }

      if (targetLead.stops && targetLead.stops.length > 0) {
        setStops(targetLead.stops);
      } else if (targetLead.destination) {
        setStops([
          {
            id: 'stop-1',
            destination: targetLead.destination,
            city: targetLead.departingCity || 'Srinagar',
            nights: targetLead.totalNights || 4,
          },
        ]);
      }
    }
  }, [targetLead]);

  if (!targetLead) {
    return (
      <div className="bg-[#F4F6FB] dark:bg-[#0E1324] min-h-[calc(100vh-56px)] p-6 text-left">
        <button
          type="button"
          onClick={() => navigate('/leads')}
          className="text-[13px] font-medium text-[#475569] dark:text-[#94A3B8] hover:text-[#0F172A] dark:hover:text-white inline-flex items-center gap-1.5 cursor-pointer mb-4"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>All leads</span>
        </button>
        <div className="bg-white dark:bg-[#151B2E] rounded-2xl border border-[#E2E8F0] dark:border-[#232C47] p-8 text-center max-w-md mx-auto shadow-sm">
          <h2 className="text-[18px] font-bold text-[#0F172A] dark:text-white">Lead Not Found</h2>
          <p className="text-[13px] text-[#64748B] dark:text-[#8E98B8] mt-1">
            The lead you are attempting to edit could not be found.
          </p>
          <button
            type="button"
            onClick={() => navigate('/leads')}
            className="mt-4 bg-[#5B46F6] text-white px-4 py-2 rounded-xl text-[13px] font-semibold cursor-pointer"
          >
            Back to All Leads
          </button>
        </div>
      </div>
    );
  }

  // Toggle Services
  const handleToggleService = (service: string) => {
    setSelectedServices((prev) =>
      prev.includes(service) ? prev.filter((s) => s !== service) : [...prev, service]
    );
  };

  // Stops Handlers
  const handleAddStop = () => {
    const newStop: LeadStop = {
      id: `stop-${Date.now().toString(36)}`,
      destination: stops[0]?.destination || 'Kashmir',
      city: '',
      nights: 1,
    };
    setStops((prev) => [...prev, newStop]);
  };

  const handleRemoveStop = (stopId: string) => {
    if (stops.length <= 1) return;
    setStops((prev) => prev.filter((s) => s.id !== stopId));
  };

  const handleUpdateStop = (stopId: string, field: keyof LeadStop, value: string | number) => {
    setStops((prev) =>
      prev.map((s) => {
        if (s.id !== stopId) return s;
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

  // Inline Quick Add Modals Save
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

  // Calculate total nights
  const totalNights = stops.reduce((acc, s) => acc + (Number(s.nights) || 0), 0);

  // Common Save Changes Logic
  const handleSaveLead = (redirectTarget: 'detail' | 'quotation') => {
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

    const primaryDest = stops[0]?.destination || 'Kashmir';
    const routeCode = stops
      .filter((s) => s.city || s.destination)
      .map((s) => `${s.city || s.destination}(${s.nights}N)`)
      .join(', ');

    updateLead(targetLead.id, {
      name: name.trim(),
      phone: phone.trim(),
      email: email.trim(),
      destination: primaryDest,
      tripDuration: totalNights > 0 ? `${totalNights}N Total` : 'Custom Plan',
      travelDate,
      temperature,
      status: stage,
      stage,
      assignee,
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

    addLeadLog({
      leadId: targetLead.id,
      leadName: name.trim(),
      stage,
      actionText: `Lead information updated by ${authUser?.username || 'Harish'}`,
      createdBy: authUser?.username || 'Harish',
    });

    if (redirectTarget === 'quotation') {
      navigate(`/quotations/new?leadId=${targetLead.id}`);
    } else {
      showToast('Lead updated successfully');
      navigate(`/leads/${targetLead.id}`);
    }
  };

  return (
    <div className="bg-[#F4F6FB] dark:bg-[#0E1324] min-h-[calc(100vh-56px)] p-6 pb-28 space-y-5 text-left transition-colors">
      {/* Toast Feedback */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 bg-[#0F172A] dark:bg-[#1E2640] text-white px-4 py-2.5 rounded-xl shadow-xl flex items-center gap-2 text-[13px] border border-white/10 animate-in fade-in slide-in-from-bottom-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Header Back Link & Title */}
      <div>
        <button
          type="button"
          onClick={() => navigate(`/leads/${targetLead.id}`)}
          className="text-[13px] font-medium text-[#475569] dark:text-[#94A3B8] hover:text-[#0F172A] dark:hover:text-white inline-flex items-center gap-1.5 cursor-pointer transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to lead</span>
        </button>

        <div className="mt-2 flex flex-wrap items-baseline gap-2.5">
          <h1 className="text-[22px] font-bold text-[#0F172A] dark:text-white">
            Edit lead {targetLead.leadId || 'TCR0000816'}
          </h1>
          <span className="text-[14px] text-[#64748B] dark:text-[#8E98B8] font-medium">
            {targetLead.name}
          </span>
        </div>
      </div>

      {formError && (
        <div className="bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900/50 text-rose-700 dark:text-rose-300 px-4 py-3 rounded-xl text-[13px]">
          {formError}
        </div>
      )}

      {/* Top 2-Column Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left Card — Lead Information */}
        <div className="lg:col-span-6 bg-white dark:bg-[#151B2E] rounded-2xl border border-[#E2E8F0] dark:border-[#232C47] overflow-hidden shadow-2xs">
          <div className="bg-gradient-to-r from-[#5B46F6] to-[#6366F1] px-5 py-3 flex items-center gap-2 text-white font-semibold text-[14px] shadow-xs">
            <User className="w-4 h-4" />
            <span>Lead Information</span>
          </div>

          <div className="p-5 space-y-4 text-left">
            {/* Name */}
            <div>
              <label className="block text-[12px] font-semibold text-[#0F172A] dark:text-white mb-1.5">
                Name *
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Client Name"
                className="w-full bg-white dark:bg-[#111629] border border-[#E2E8F0] dark:border-[#26304D] rounded-xl px-3.5 py-2 text-[13px] text-[#0F172A] dark:text-white placeholder:text-[#94A3B8] focus:outline-none focus:ring-2 focus:ring-[#5B46F6]"
                required
              />
            </div>

            {/* Phone & Email Row */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-[12px] font-semibold text-[#0F172A] dark:text-white mb-1.5">
                  Phone *
                </label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+91 81473 09014"
                  className="w-full bg-white dark:bg-[#111629] border border-[#E2E8F0] dark:border-[#26304D] rounded-xl px-3.5 py-2 text-[13px] text-[#0F172A] dark:text-white placeholder:text-[#94A3B8] focus:outline-none focus:ring-2 focus:ring-[#5B46F6]"
                  required
                />
                <span className="block text-[11px] text-[#94A3B8] dark:text-[#64748B] mt-1">
                  7–15 digits, country code optional
                </span>
              </div>

              <div>
                <label className="block text-[12px] font-semibold text-[#0F172A] dark:text-white mb-1.5">
                  Email
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="e.g. bharath@gmail.com"
                  className="w-full bg-white dark:bg-[#111629] border border-[#E2E8F0] dark:border-[#26304D] rounded-xl px-3.5 py-2 text-[13px] text-[#0F172A] dark:text-white placeholder:text-[#94A3B8] focus:outline-none focus:ring-2 focus:ring-[#5B46F6]"
                />
              </div>
            </div>

            {/* B2B Mode Card */}
            <div className="rounded-xl border border-[#E2E8F0] dark:border-[#232C47] p-3.5 flex items-center justify-between gap-3 bg-slate-50/50 dark:bg-[#111629]/50">
              <div className="min-w-0 pr-2">
                <span className="text-[13px] font-semibold text-[#0F172A] dark:text-white block">
                  B2B mode
                </span>
                <span className="text-[11.5px] text-[#64748B] dark:text-[#8E98B8] leading-relaxed block mt-0.5">
                  Hide company branding (logo, name, address, contact, GSTIN/TAN) on this
                  lead&apos;s PDFs and weblinks. Overrides the company setting.
                </span>
              </div>
              <button
                type="button"
                onClick={() => setB2bMode((prev) => !prev)}
                className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                  b2bMode ? 'bg-[#5B46F6]' : 'bg-slate-300 dark:bg-[#26304D]'
                }`}
              >
                <span
                  className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow-sm ring-0 transition duration-200 ease-in-out ${
                    b2bMode ? 'translate-x-4' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>

            {/* 3-Column Row: Received Via, Type, Stage */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
              <div>
                <label className="block text-[12px] font-semibold text-[#0F172A] dark:text-white mb-1.5">
                  Received via *
                </label>
                <select
                  value={receivedVia}
                  onChange={(e) => setReceivedVia(e.target.value)}
                  className="w-full bg-white dark:bg-[#111629] border border-[#E2E8F0] dark:border-[#26304D] rounded-xl px-3 py-2 text-[12.5px] text-[#0F172A] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#5B46F6]"
                >
                  <option value="Social Media">Social Media</option>
                  <option value="Website">Website</option>
                  <option value="Referral">Referral</option>
                  <option value="Walk-in">Walk-in</option>
                  <option value="Phone Inquiry">Phone Inquiry</option>
                  <option value="Email">Email</option>
                  <option value="Campaign">Campaign</option>
                  <option value="Other">Other</option>
                </select>
              </div>

              <div>
                <label className="block text-[12px] font-semibold text-[#0F172A] dark:text-white mb-1.5">
                  Type *
                </label>
                <select
                  value={temperature}
                  onChange={(e) => setTemperature(e.target.value as LeadTemperature)}
                  className="w-full bg-white dark:bg-[#111629] border border-[#E2E8F0] dark:border-[#26304D] rounded-xl px-3 py-2 text-[12.5px] text-[#0F172A] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#5B46F6]"
                >
                  <option value="Fresh">● Fresh</option>
                  <option value="Hot">● Hot</option>
                  <option value="Warm">● Warm</option>
                  <option value="Cold">● Cold</option>
                </select>
              </div>

              <div>
                <label className="block text-[12px] font-semibold text-[#0F172A] dark:text-white mb-1.5">
                  Stage *
                </label>
                <select
                  value={stage}
                  onChange={(e) => setStage(e.target.value)}
                  className="w-full bg-white dark:bg-[#111629] border border-[#E2E8F0] dark:border-[#26304D] rounded-xl px-3 py-2 text-[12.5px] text-[#0F172A] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#5B46F6]"
                >
                  <option value="New Lead">New Lead</option>
                  <option value="Contacted">Contacted</option>
                  <option value="Prospect">Prospect</option>
                  <option value="Quotation Sent">Quotation Sent</option>
                  <option value="In Negotiation">In Negotiation</option>
                  <option value="Payment Awaited">Payment Awaited</option>
                  <option value="Ready to Book">Ready to Book</option>
                  <option value="Won">Won</option>
                  <option value="Lost">Lost</option>
                </select>
              </div>
            </div>

            {/* 2-Column Row: Assign To, Birth Date */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-[12px] font-semibold text-[#0F172A] dark:text-white mb-1.5">
                  Assign to *
                </label>
                <select
                  value={assignee}
                  onChange={(e) => setAssignee(e.target.value)}
                  className="w-full bg-white dark:bg-[#111629] border border-[#E2E8F0] dark:border-[#26304D] rounded-xl px-3.5 py-2 text-[12.5px] text-[#0F172A] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#5B46F6]"
                >
                  <option value="Unassigned">Unassigned</option>
                  {staffUsers
                    .filter((u) => u.status === 'Active')
                    .map((u) => (
                      <option key={u.id} value={u.name}>
                        {u.name} {u.role === 'Agency Admin' || u.role === 'Company Admin' ? '(Admin)' : `(${u.role})`}
                      </option>
                    ))}
                </select>
              </div>

              <div>
                <label className="block text-[12px] font-semibold text-[#0F172A] dark:text-white mb-1.5">
                  Birth date
                </label>
                <input
                  type="date"
                  value={birthDate}
                  onChange={(e) => setBirthDate(e.target.value)}
                  placeholder="mm/dd/yyyy"
                  className="w-full bg-white dark:bg-[#111629] border border-[#E2E8F0] dark:border-[#26304D] rounded-xl px-3.5 py-2 text-[12.5px] text-[#0F172A] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#5B46F6]"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Right Column */}
        <div className="lg:col-span-6 space-y-5">
          {/* Card 1 — Travel Details */}
          <div className="bg-white dark:bg-[#151B2E] rounded-2xl border border-[#E2E8F0] dark:border-[#232C47] overflow-hidden shadow-2xs">
            <div className="bg-gradient-to-r from-[#0284C7] to-[#0EA5E9] px-5 py-3 flex items-center gap-2 text-white font-semibold text-[14px] shadow-xs">
              <Plane className="w-4 h-4" />
              <span>Travel Details</span>
            </div>

            <div className="p-5 space-y-4 text-left">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                <div>
                  <label className="block text-[12px] font-semibold text-[#0F172A] dark:text-white mb-1.5">
                    Travel date
                  </label>
                  <input
                    type="date"
                    value={travelDate}
                    onChange={(e) => setTravelDate(e.target.value)}
                    className="w-full bg-white dark:bg-[#111629] border border-[#E2E8F0] dark:border-[#26304D] rounded-xl px-3 py-2 text-[12.5px] text-[#0F172A] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#5B46F6]"
                  />
                </div>

                <div>
                  <label className="block text-[12px] font-semibold text-[#0F172A] dark:text-white mb-1.5">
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
                    className="w-full bg-white dark:bg-[#111629] border border-[#E2E8F0] dark:border-[#26304D] rounded-xl px-3 py-2 text-[12.5px] text-[#0F172A] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#5B46F6] cursor-pointer"
                  >
                    {Array.from(
                      new Set([
                        departingCountry || 'India',
                        ...INITIAL_MASTER_COUNTRIES.map((c) => c.name),
                        ...masterCities.map((c) => c.country).filter(Boolean),
                      ])
                    )
                      .sort((a, b) => a.localeCompare(b))
                      .map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[12px] font-semibold text-[#0F172A] dark:text-white mb-1.5">
                    Departing city
                  </label>
                  <CitySelectCombobox
                    value={departingCity}
                    onChange={setDepartingCity}
                    country={departingCountry}
                    defaultAddCountry={departingCountry || 'India'}
                    placeholder="Search departing city..."
                    inputClassName="rounded-xl text-[12.5px]"
                  />
                </div>
              </div>

              {/* Travellers Steppers Box */}
              <div className="bg-[#F8FAFC] dark:bg-[#111629] rounded-xl p-4 space-y-3 border border-[#E2E8F0] dark:border-[#232C47]">
                <span className="text-[13px] font-bold text-[#0F172A] dark:text-white block">
                  Travellers
                </span>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {/* Rooms */}
                  <div className="bg-white dark:bg-[#151B2E] p-2.5 rounded-xl border border-[#E2E8F0] dark:border-[#232C47]">
                    <span className="block text-[11px] font-medium text-[#64748B] dark:text-[#8E98B8]">
                      Rooms *
                    </span>
                    <div className="mt-1.5 flex items-center justify-between">
                      <button
                        type="button"
                        onClick={() => setRooms((prev) => Math.max(1, prev - 1))}
                        className="w-6 h-6 rounded-lg bg-slate-100 dark:bg-[#1E2640] hover:bg-slate-200 dark:hover:bg-[#283254] flex items-center justify-center text-[#334155] dark:text-white cursor-pointer"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="font-bold text-[13px] text-[#0F172A] dark:text-white">
                        {rooms}
                      </span>
                      <button
                        type="button"
                        onClick={() => setRooms((prev) => prev + 1)}
                        className="w-6 h-6 rounded-lg bg-slate-100 dark:bg-[#1E2640] hover:bg-slate-200 dark:hover:bg-[#283254] flex items-center justify-center text-[#334155] dark:text-white cursor-pointer"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>
                  </div>

                  {/* Adults */}
                  <div className="bg-white dark:bg-[#151B2E] p-2.5 rounded-xl border border-[#E2E8F0] dark:border-[#232C47]">
                    <span className="block text-[11px] font-medium text-[#64748B] dark:text-[#8E98B8]">
                      Adults *
                    </span>
                    <div className="mt-1.5 flex items-center justify-between">
                      <button
                        type="button"
                        onClick={() => setAdults((prev) => Math.max(1, prev - 1))}
                        className="w-6 h-6 rounded-lg bg-slate-100 dark:bg-[#1E2640] hover:bg-slate-200 dark:hover:bg-[#283254] flex items-center justify-center text-[#334155] dark:text-white cursor-pointer"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="font-bold text-[13px] text-[#0F172A] dark:text-white">
                        {adults}
                      </span>
                      <button
                        type="button"
                        onClick={() => setAdults((prev) => prev + 1)}
                        className="w-6 h-6 rounded-lg bg-slate-100 dark:bg-[#1E2640] hover:bg-slate-200 dark:hover:bg-[#283254] flex items-center justify-center text-[#334155] dark:text-white cursor-pointer"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>
                  </div>

                  {/* Child with bed */}
                  <div className="bg-white dark:bg-[#151B2E] p-2.5 rounded-xl border border-[#E2E8F0] dark:border-[#232C47]">
                    <span className="block text-[11px] font-medium text-[#64748B] dark:text-[#8E98B8]">
                      Child with bed
                    </span>
                    <div className="mt-1.5 flex items-center justify-between">
                      <button
                        type="button"
                        onClick={() => setChildWithBed((prev) => Math.max(0, prev - 1))}
                        className="w-6 h-6 rounded-lg bg-slate-100 dark:bg-[#1E2640] hover:bg-slate-200 dark:hover:bg-[#283254] flex items-center justify-center text-[#334155] dark:text-white cursor-pointer"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="font-bold text-[13px] text-[#0F172A] dark:text-white">
                        {childWithBed}
                      </span>
                      <button
                        type="button"
                        onClick={() => setChildWithBed((prev) => prev + 1)}
                        className="w-6 h-6 rounded-lg bg-slate-100 dark:bg-[#1E2640] hover:bg-slate-200 dark:hover:bg-[#283254] flex items-center justify-center text-[#334155] dark:text-white cursor-pointer"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>
                  </div>

                  {/* Child no bed */}
                  <div className="bg-white dark:bg-[#151B2E] p-2.5 rounded-xl border border-[#E2E8F0] dark:border-[#232C47]">
                    <span className="block text-[11px] font-medium text-[#64748B] dark:text-[#8E98B8]">
                      Child no bed
                    </span>
                    <div className="mt-1.5 flex items-center justify-between">
                      <button
                        type="button"
                        onClick={() => setChildNoBed((prev) => Math.max(0, prev - 1))}
                        className="w-6 h-6 rounded-lg bg-slate-100 dark:bg-[#1E2640] hover:bg-slate-200 dark:hover:bg-[#283254] flex items-center justify-center text-[#334155] dark:text-white cursor-pointer"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="font-bold text-[13px] text-[#0F172A] dark:text-white">
                        {childNoBed}
                      </span>
                      <button
                        type="button"
                        onClick={() => setChildNoBed((prev) => prev + 1)}
                        className="w-6 h-6 rounded-lg bg-slate-100 dark:bg-[#1E2640] hover:bg-slate-200 dark:hover:bg-[#283254] flex items-center justify-center text-[#334155] dark:text-white cursor-pointer"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>
                  </div>

                  {/* Infants */}
                  <div className="bg-white dark:bg-[#151B2E] p-2.5 rounded-xl border border-[#E2E8F0] dark:border-[#232C47]">
                    <span className="block text-[11px] font-medium text-[#64748B] dark:text-[#8E98B8]">
                      Infants
                    </span>
                    <div className="mt-1.5 flex items-center justify-between">
                      <button
                        type="button"
                        onClick={() => setInfants((prev) => Math.max(0, prev - 1))}
                        className="w-6 h-6 rounded-lg bg-slate-100 dark:bg-[#1E2640] hover:bg-slate-200 dark:hover:bg-[#283254] flex items-center justify-center text-[#334155] dark:text-white cursor-pointer"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="font-bold text-[13px] text-[#0F172A] dark:text-white">
                        {infants}
                      </span>
                      <button
                        type="button"
                        onClick={() => setInfants((prev) => prev + 1)}
                        className="w-6 h-6 rounded-lg bg-slate-100 dark:bg-[#1E2640] hover:bg-slate-200 dark:hover:bg-[#283254] flex items-center justify-center text-[#334155] dark:text-white cursor-pointer"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>
                  </div>

                  {/* Extra beds */}
                  <div className="bg-white dark:bg-[#151B2E] p-2.5 rounded-xl border border-[#E2E8F0] dark:border-[#232C47]">
                    <span className="block text-[11px] font-medium text-[#64748B] dark:text-[#8E98B8]">
                      Extra beds
                    </span>
                    <div className="mt-1.5 flex items-center justify-between">
                      <button
                        type="button"
                        onClick={() => setExtraBeds((prev) => Math.max(0, prev - 1))}
                        className="w-6 h-6 rounded-lg bg-slate-100 dark:bg-[#1E2640] hover:bg-slate-200 dark:hover:bg-[#283254] flex items-center justify-center text-[#334155] dark:text-white cursor-pointer"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="font-bold text-[13px] text-[#0F172A] dark:text-white">
                        {extraBeds}
                      </span>
                      <button
                        type="button"
                        onClick={() => setExtraBeds((prev) => prev + 1)}
                        className="w-6 h-6 rounded-lg bg-slate-100 dark:bg-[#1E2640] hover:bg-slate-200 dark:hover:bg-[#283254] flex items-center justify-center text-[#334155] dark:text-white cursor-pointer"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                </div>

                <span className="block text-[11px] text-[#94A3B8] italic">
                  CWB = Child with Bed · CWOB = Child with No Bed
                </span>
              </div>
            </div>
          </div>

          {/* Card 2 — Services Required */}
          <div className="bg-white dark:bg-[#151B2E] rounded-2xl border border-[#E2E8F0] dark:border-[#232C47] overflow-hidden shadow-2xs">
            <div className="bg-gradient-to-r from-[#059669] to-[#10B981] px-5 py-3 flex items-center justify-between text-white font-semibold text-[14px] shadow-xs">
              <div className="flex items-center gap-2">
                <Briefcase className="w-4 h-4" />
                <span>Services Required</span>
              </div>
              <span className="text-[11.5px] font-normal opacity-90 hidden sm:inline">
                At least one service, or tick Add-on Service.
              </span>
            </div>

            <div className="p-5 grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {[
                { name: 'Cruise', icon: Ship },
                { name: 'Flight', icon: Plane },
                { name: 'Hotel', icon: Hotel },
                { name: 'Vehicle (disposal)', icon: Car },
                { name: 'Sightseeing', icon: Camera },
                { name: 'Visa', icon: CreditCard },
                { name: 'Add-on Service', icon: Package },
              ].map(({ name: sName, icon: Icon }) => {
                const isActive = selectedServices.includes(sName);
                return (
                  <button
                    key={sName}
                    type="button"
                    onClick={() => handleToggleService(sName)}
                    className={`p-3 rounded-xl border text-center flex flex-col items-center justify-center gap-1.5 transition-all cursor-pointer ${
                      isActive
                        ? 'border-[#5B46F6] bg-indigo-50/50 dark:bg-indigo-950/40 text-[#5B46F6] dark:text-[#818CF8] font-bold shadow-2xs'
                        : 'border-[#E2E8F0] dark:border-[#232C47] text-[#475569] dark:text-[#94A3B8] hover:bg-slate-50 dark:hover:bg-[#1E2640]'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    <span className="text-[12px] truncate w-full">{sName}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Full-Width Bottom Card — Itinerary */}
      <div className="bg-white dark:bg-[#151B2E] rounded-2xl border border-[#E2E8F0] dark:border-[#232C47] overflow-hidden shadow-2xs">
        <div className="bg-gradient-to-r from-[#8B5CF6] to-[#A855F7] px-5 py-3 flex items-center justify-between text-white font-semibold text-[14px] shadow-xs">
          <div className="flex items-center gap-2">
            <MapPin className="w-4 h-4" />
            <span>Itinerary</span>
          </div>
          <span className="text-[12px] font-normal opacity-95">
            {totalNights} nights in total
          </span>
        </div>

        <div className="p-5 space-y-3.5">
          {stops.map((stop, idx) => (
            <div
              key={stop.id || idx}
              className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center p-3 rounded-xl bg-[#F8FAFC] dark:bg-[#111629] border border-[#E2E8F0] dark:border-[#232C47]"
            >
              {/* Destination Column */}
              <div className="md:col-span-5">
                <label className="block text-[11px] font-medium text-[#64748B] dark:text-[#8E98B8] mb-1">
                  Destination {idx + 1}
                </label>
                <div className="flex items-center gap-1.5">
                  <DestinationSelectCombobox
                    value={stop.destination}
                    onChange={(val) => handleUpdateStop(stop.id, 'destination', val)}
                    placeholder="Search destination (e.g. Thailand, Rajasthan)..."
                    size="sm"
                    className="flex-1"
                    inputClassName="rounded-xl text-[12.5px]"
                  />
                  <button
                    type="button"
                    title="Quick add destination"
                    onClick={() => {
                      setTargetStopIdForDest(stop.id);
                      setShowAddDestModal(true);
                    }}
                    className="w-8 h-8 rounded-xl bg-white dark:bg-[#151B2E] border border-[#E2E8F0] dark:border-[#26304D] text-[#5B46F6] hover:bg-slate-50 dark:hover:bg-[#1E2640] flex items-center justify-center shrink-0 cursor-pointer shadow-2xs"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* City Column */}
              <div className="md:col-span-4">
                <label className="block text-[11px] font-medium text-[#64748B] dark:text-[#8E98B8] mb-1">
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
                    defaultAddCountry={
                      resolveCountryFilterForDestination(stop.destination, masterDestinations) ||
                      departingCountry ||
                      'India'
                    }
                    placeholder="Search city or IATA..."
                    size="sm"
                    className="flex-1"
                    inputClassName="rounded-xl text-[12.5px]"
                  />
                  <button
                    type="button"
                    title="Quick add city"
                    onClick={() => {
                      setTargetStopIdForCity(stop.id);
                      setShowAddCityModal(true);
                    }}
                    className="w-8 h-8 rounded-xl bg-white dark:bg-[#151B2E] border border-[#E2E8F0] dark:border-[#26304D] text-[#5B46F6] hover:bg-slate-50 dark:hover:bg-[#1E2640] flex items-center justify-center shrink-0 cursor-pointer shadow-2xs"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Nights Column */}
              <div className="md:col-span-2">
                <label className="block text-[11px] font-medium text-[#64748B] dark:text-[#8E98B8] mb-1">
                  Nights
                </label>
                <input
                  type="number"
                  min="0"
                  value={stop.nights}
                  onChange={(e) =>
                    handleUpdateStop(stop.id, 'nights', Math.max(0, parseInt(e.target.value) || 0))
                  }
                  className="w-full bg-white dark:bg-[#151B2E] border border-[#E2E8F0] dark:border-[#26304D] rounded-xl px-3 py-1.5 text-[12.5px] font-semibold text-[#0F172A] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#5B46F6]"
                />
              </div>

              {/* Delete Stop Button */}
              <div className="md:col-span-1 flex items-end justify-center pt-5 md:pt-0">
                <button
                  type="button"
                  title="Remove Stop"
                  disabled={stops.length <= 1}
                  onClick={() => handleRemoveStop(stop.id)}
                  className="w-8 h-8 rounded-xl bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400 hover:bg-rose-100 dark:hover:bg-rose-900/60 disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center cursor-pointer transition-colors shadow-2xs"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}

          {/* Add Stop Button */}
          <div>
            <button
              type="button"
              onClick={handleAddStop}
              className="rounded-xl border border-[#E2E8F0] dark:border-[#232C47] bg-white dark:bg-[#151B2E] hover:bg-slate-50 dark:hover:bg-[#1E2640] text-[#0F172A] dark:text-white px-3.5 py-2 text-[12.5px] font-semibold inline-flex items-center gap-1.5 cursor-pointer transition-colors shadow-2xs"
            >
              <Plus className="w-3.5 h-3.5 text-[#5B46F6]" />
              <span>Add stop</span>
            </button>
          </div>
        </div>
      </div>

      {/* Sticky Bottom Action Footer */}
      <div className="fixed bottom-0 left-0 lg:left-[230px] right-0 z-30 bg-white/95 dark:bg-[#151B2E]/95 backdrop-blur-xs border-t border-[#E2E8F0] dark:border-[#232C47] px-6 py-3.5 flex items-center justify-end gap-3 shadow-lg">
        <button
          type="button"
          onClick={() => navigate(`/leads/${targetLead.id}`)}
          className="bg-white dark:bg-[#151B2E] border border-[#E2E8F0] dark:border-[#26304D] text-[#334155] dark:text-[#CBD5E1] hover:bg-slate-50 dark:hover:bg-[#1E2640] rounded-full px-5 py-2 text-[13px] font-medium cursor-pointer transition-colors"
        >
          Cancel
        </button>

        <button
          type="button"
          onClick={() => handleSaveLead('quotation')}
          className="bg-[#F1F5F9] dark:bg-[#1E2640] hover:bg-[#E2E8F0] dark:hover:bg-[#283254] text-[#0F172A] dark:text-white rounded-full px-5 py-2 text-[13px] font-semibold cursor-pointer transition-colors shadow-2xs"
        >
          Update & create quotation
        </button>

        <button
          type="button"
          onClick={() => handleSaveLead('detail')}
          className="bg-[#5B46F6] hover:bg-[#4F46E5] text-white rounded-full px-6 py-2 text-[13px] font-semibold shadow-xs cursor-pointer transition-colors"
        >
          Update lead
        </button>
      </div>

      {/* Quick Add Destination Modal */}
      {showAddDestModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 backdrop-blur-[1px] p-4 animate-in fade-in">
          <div className="bg-white dark:bg-[#151B2E] rounded-2xl border border-[#E2E8F0] dark:border-[#232C47] p-6 max-w-sm w-full shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-[15px] font-bold text-[#0F172A] dark:text-white">
                Add Destination
              </h3>
              <button
                type="button"
                onClick={() => setShowAddDestModal(false)}
                className="text-[#94A3B8] hover:text-[#0F172A] dark:hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveNewDestination} className="space-y-3">
              <div>
                <label className="block text-[11.5px] font-medium text-[#64748B] dark:text-[#8E98B8] mb-1">
                  Destination Name *
                </label>
                <input
                  type="text"
                  value={newDestName}
                  onChange={(e) => setNewDestName(e.target.value)}
                  placeholder="e.g. Kashmir"
                  className="w-full bg-white dark:bg-[#111629] border border-[#E2E8F0] dark:border-[#26304D] rounded-xl px-3 py-1.5 text-[12.5px] text-[#0F172A] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#5B46F6]"
                  required
                />
              </div>

              <div>
                <label className="block text-[11.5px] font-medium text-[#64748B] dark:text-[#8E98B8] mb-1">
                  Country
                </label>
                <input
                  type="text"
                  value={newDestCountry}
                  onChange={(e) => setNewDestCountry(e.target.value)}
                  placeholder="India"
                  className="w-full bg-white dark:bg-[#111629] border border-[#E2E8F0] dark:border-[#26304D] rounded-xl px-3 py-1.5 text-[12.5px] text-[#0F172A] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#5B46F6]"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddDestModal(false)}
                  className="px-3.5 py-1.5 rounded-xl border border-[#E2E8F0] dark:border-[#26304D] text-[12px] font-medium text-[#475569] dark:text-[#CBD5E1]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 rounded-xl bg-[#5B46F6] text-white text-[12px] font-semibold"
                >
                  Save
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Quick Add City Modal */}
      {showAddCityModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 backdrop-blur-[1px] p-4 animate-in fade-in">
          <div className="bg-white dark:bg-[#151B2E] rounded-2xl border border-[#E2E8F0] dark:border-[#232C47] p-6 max-w-sm w-full shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-[15px] font-bold text-[#0F172A] dark:text-white">
                Add City
              </h3>
              <button
                type="button"
                onClick={() => setShowAddCityModal(false)}
                className="text-[#94A3B8] hover:text-[#0F172A] dark:hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveNewCity} className="space-y-3">
              <div>
                <label className="block text-[11.5px] font-medium text-[#64748B] dark:text-[#8E98B8] mb-1">
                  City Name *
                </label>
                <input
                  type="text"
                  value={newCityName}
                  onChange={(e) => setNewCityName(e.target.value)}
                  placeholder="e.g. Pahalgam"
                  className="w-full bg-white dark:bg-[#111629] border border-[#E2E8F0] dark:border-[#26304D] rounded-xl px-3 py-1.5 text-[12.5px] text-[#0F172A] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#5B46F6]"
                  required
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddCityModal(false)}
                  className="px-3.5 py-1.5 rounded-xl border border-[#E2E8F0] dark:border-[#26304D] text-[12px] font-medium text-[#475569] dark:text-[#CBD5E1]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 rounded-xl bg-[#5B46F6] text-white text-[12px] font-semibold"
                >
                  Save
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default EditLeadPage;
