import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  X,
  Phone,
  Mail,
  MapPin,
  Calendar,
  Users,
  Hotel,
  Camera,
  Plane,
  Car,
  Ship,
  CreditCard,
  Edit2,
  Trash2,
  MessageCircle,
  Clock,
  Briefcase,
  Sparkles,
  ShieldCheck,
  FileDown,
} from 'lucide-react';
import { Lead } from '@/types/quotation';
import { getSavedBuilderMode } from '@/components/quotations/BuilderChooserModal';
import { useQuotation } from '@/context/QuotationContext';

interface LeadDetailsDrawerProps {
  lead: Lead | null;
  isOpen: boolean;
  onClose: () => void;
  onDelete?: (id: string) => void;
}

export const LeadDetailsDrawer: React.FC<LeadDetailsDrawerProps> = ({
  lead,
  isOpen,
  onClose,
  onDelete,
}) => {
  const navigate = useNavigate();
  const { quotations } = useQuotation();
  const matchingQuotation = lead
    ? quotations.find(
        (q) =>
          (q.leadId && (q.leadId === lead.id || q.leadId === lead.leadId)) ||
          (lead.quotationNumber && q.quotationNumber === lead.quotationNumber) ||
          (q.leadName && q.leadName.toLowerCase() === lead.name.toLowerCase())
      )
    : undefined;

  useEffect(() => {
    if (!isOpen || !lead) return;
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
  }, [isOpen, lead, onClose]);

  if (!isOpen || !lead) return null;

  const getTemperatureBadge = (temp: string) => {
    switch (temp) {
      case 'Hot':
        return 'bg-red-500 text-white';
      case 'Warm':
        return 'bg-amber-500 text-white';
      case 'Cold':
        return 'bg-blue-500 text-white';
      case 'Fresh':
      default:
        return 'bg-emerald-500 text-white';
    }
  };

  const cleanPhone = lead.phone.replace(/[^0-9]/g, '');

  return (
    <div className="fixed inset-0 z-50 overflow-hidden">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/40 backdrop-blur-xs transition-opacity duration-300"
        onClick={onClose}
      />

      {/* Slide-over Panel */}
      <div className="fixed inset-y-0 right-0 max-w-full flex pl-10">
        <div className="w-screen max-w-[520px] bg-white dark:bg-[#151B2E] shadow-2xl flex flex-col border-l border-[#E2E8F0] dark:border-[#232C47] transition-all transform duration-300 ease-in-out">
          {/* Header Banner */}
          <div className="bg-gradient-to-r from-[#4338CA] via-[#5B46F6] to-[#3B82F6] text-white px-6 py-5 shrink-0 flex items-start justify-between">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span className="text-[11px] font-mono font-bold bg-white/20 px-2 py-0.5 rounded text-white">
                  {lead.leadId}
                </span>
                <span
                  className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full ${getTemperatureBadge(
                    lead.temperature
                  )}`}
                >
                  {lead.temperature}
                </span>
                {lead.b2bMode && (
                  <span className="bg-amber-400 text-amber-950 text-[10px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1">
                    <ShieldCheck className="w-3 h-3" />
                    <span>B2B</span>
                  </span>
                )}
              </div>
              <h2 className="text-[20px] font-bold text-white tracking-tight">{lead.name}</h2>
              <p className="text-[12px] text-white/80 flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-white/70" />
                <span>Created on {lead.createdAt || '18 Nov 2026'}</span>
              </p>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="text-white/80 hover:text-white bg-white/10 hover:bg-white/20 p-2 rounded-xl transition-colors cursor-pointer"
              title="Close panel"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Quick Action Buttons Row */}
          <div className="bg-[#F8FAFC] dark:bg-[#111629] border-b border-[#E2E8F0] dark:border-[#232C47] px-6 py-3 flex items-center gap-2 overflow-x-auto shrink-0">
            <a
              href={`tel:${lead.phone}`}
              className="bg-white dark:bg-[#151B2E] border border-[#E2E8F0] dark:border-[#26304D] hover:bg-slate-50 dark:hover:bg-[#1E2640] text-[#334155] dark:text-[#CBD5E1] px-3 py-1.5 rounded-xl text-[12px] font-semibold flex items-center gap-1.5 shrink-0 transition-colors shadow-2xs"
            >
              <Phone className="w-3.5 h-3.5 text-[#0284C7]" />
              <span>Call</span>
            </a>

            <a
              href={`https://wa.me/${cleanPhone}`}
              target="_blank"
              rel="noreferrer"
              className="bg-[#25D366] hover:bg-[#20BD5A] text-white px-3 py-1.5 rounded-xl text-[12px] font-semibold flex items-center gap-1.5 shrink-0 transition-colors shadow-2xs"
            >
              <MessageCircle className="w-3.5 h-3.5" />
              <span>WhatsApp</span>
            </a>

            {lead.email && (
              <a
                href={`mailto:${lead.email}`}
                className="bg-white dark:bg-[#151B2E] border border-[#E2E8F0] dark:border-[#26304D] hover:bg-slate-50 dark:hover:bg-[#1E2640] text-[#334155] dark:text-[#CBD5E1] px-3 py-1.5 rounded-xl text-[12px] font-semibold flex items-center gap-1.5 shrink-0 transition-colors shadow-2xs"
              >
                <Mail className="w-3.5 h-3.5 text-[#5B46F6]" />
                <span>Email</span>
              </a>
            )}

            <button
              type="button"
              onClick={() => {
                onClose();
                navigate(`/leads/new?edit=${lead.id}`);
              }}
              className="bg-white dark:bg-[#151B2E] border border-[#E2E8F0] dark:border-[#26304D] hover:bg-slate-50 dark:hover:bg-[#1E2640] text-[#334155] dark:text-[#CBD5E1] px-3 py-1.5 rounded-xl text-[12px] font-semibold flex items-center gap-1.5 shrink-0 transition-colors shadow-2xs cursor-pointer ml-auto"
            >
              <Edit2 className="w-3.5 h-3.5 text-[#7C3AED]" />
              <span>Edit</span>
            </button>
          </div>

          {/* Drawer Body Scrollable */}
          <div className="flex-1 overflow-y-auto p-6 space-y-6">
            {/* 1. Status & Follow-up */}
            <div className="bg-[#F8FAFC] dark:bg-[#111629] border border-[#E2E8F0] dark:border-[#232C47] rounded-2xl p-4.5 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-[12px] font-semibold text-[#64748B] dark:text-[#8E98B8] uppercase tracking-wider">
                  Lead Status & Stage
                </span>
                <span className="bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 font-semibold px-2.5 py-0.5 rounded-full text-[11.5px]">
                  {lead.stage || lead.status || 'New Lead'}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3 pt-2 border-t border-[#E2E8F0] dark:border-[#232C47]">
                <div>
                  <span className="text-[11px] text-[#64748B] dark:text-[#8E98B8] block">Assigned To</span>
                  <div className="flex items-center gap-1.5 mt-1">
                    <div className="w-5 h-5 rounded-full bg-[#EF4444] text-white font-bold text-[9px] flex items-center justify-center shrink-0">
                      {lead.assignee
                        ? lead.assignee
                            .split(' ')
                            .map((n) => n[0])
                            .join('')
                            .slice(0, 2)
                        : 'SN'}
                    </div>
                    <span className="text-[12.5px] font-semibold text-[#0F172A] dark:text-white truncate">
                      {lead.assignee || 'Sreesha N'}
                    </span>
                  </div>
                </div>

                <div>
                  <span className="text-[11px] text-[#64748B] dark:text-[#8E98B8] block">Source / Channel</span>
                  <span className="text-[12.5px] font-semibold text-[#0F172A] dark:text-white mt-1 block">
                    {lead.receivedVia || 'Social Media'}
                  </span>
                </div>
              </div>
            </div>

            {/* 2. Client Information */}
            <div className="space-y-3">
              <h3 className="text-[13px] font-bold text-[#0F172A] dark:text-white flex items-center gap-2">
                <Users className="w-4 h-4 text-[#5B46F6]" />
                <span>Contact Details</span>
              </h3>

              <div className="bg-white dark:bg-[#111629] border border-[#E2E8F0] dark:border-[#232C47] rounded-xl p-4 space-y-2.5 text-[12.5px]">
                <div className="flex items-center justify-between">
                  <span className="text-[#64748B] dark:text-[#8E98B8]">Phone:</span>
                  <span className="font-semibold text-[#0F172A] dark:text-white font-mono">{lead.phone}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[#64748B] dark:text-[#8E98B8]">Email:</span>
                  <span className="font-medium text-[#0F172A] dark:text-white">{lead.email || '—'}</span>
                </div>
                {lead.birthDate && (
                  <div className="flex items-center justify-between">
                    <span className="text-[#64748B] dark:text-[#8E98B8]">Birth Date:</span>
                    <span className="font-medium text-[#0F172A] dark:text-white">{lead.birthDate}</span>
                  </div>
                )}
                <div className="flex items-center justify-between">
                  <span className="text-[#64748B] dark:text-[#8E98B8]">B2B Mode:</span>
                  <span className="font-medium text-[#0F172A] dark:text-white">
                    {lead.b2bMode ? 'Active (White-labeled)' : 'Standard'}
                  </span>
                </div>
              </div>
            </div>

            {/* 3. Travel & Travellers */}
            <div className="space-y-3">
              <h3 className="text-[13px] font-bold text-[#0F172A] dark:text-white flex items-center gap-2">
                <Plane className="w-4 h-4 text-[#0284C7]" />
                <span>Travel & Travellers</span>
              </h3>

              <div className="bg-white dark:bg-[#111629] border border-[#E2E8F0] dark:border-[#232C47] rounded-xl p-4 space-y-3 text-[12.5px]">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <span className="text-[11px] text-[#64748B] dark:text-[#8E98B8] block">Travel Date</span>
                    <span className="font-semibold text-[#0F172A] dark:text-white flex items-center gap-1.5 mt-0.5">
                      <Calendar className="w-3.5 h-3.5 text-[#0284C7]" />
                      <span>{lead.travelDate || '18 Nov 2026'}</span>
                    </span>
                  </div>

                  <div>
                    <span className="text-[11px] text-[#64748B] dark:text-[#8E98B8] block">Departing From</span>
                    <span className="font-semibold text-[#0F172A] dark:text-white flex items-center gap-1.5 mt-0.5">
                      <MapPin className="w-3.5 h-3.5 text-[#EF4444]" />
                      <span>{lead.departingCity || 'Bengaluru'}, {lead.departingCountry || 'India'}</span>
                    </span>
                  </div>
                </div>

                {/* Pax breakdown */}
                <div className="pt-2 border-t border-[#E2E8F0] dark:border-[#232C47]">
                  <span className="text-[11px] text-[#64748B] dark:text-[#8E98B8] block mb-2">Travellers Breakdown</span>
                  <div className="grid grid-cols-3 gap-2 text-center">
                    <div className="bg-[#F8FAFC] dark:bg-[#151B2E] border border-[#E2E8F0] dark:border-[#232C47] rounded-lg p-2">
                      <span className="text-[16px] font-bold text-[#0F172A] dark:text-white block">{lead.rooms || 1}</span>
                      <span className="text-[10.5px] text-[#64748B] dark:text-[#8E98B8]">Rooms</span>
                    </div>
                    <div className="bg-[#F8FAFC] dark:bg-[#151B2E] border border-[#E2E8F0] dark:border-[#232C47] rounded-lg p-2">
                      <span className="text-[16px] font-bold text-[#0F172A] dark:text-white block">{lead.adults || 2}</span>
                      <span className="text-[10.5px] text-[#64748B] dark:text-[#8E98B8]">Adults</span>
                    </div>
                    <div className="bg-[#F8FAFC] dark:bg-[#151B2E] border border-[#E2E8F0] dark:border-[#232C47] rounded-lg p-2">
                      <span className="text-[16px] font-bold text-[#0F172A] dark:text-white block">
                        {(lead.childWithBed || 0) + (lead.childNoBed || 0)}
                      </span>
                      <span className="text-[10.5px] text-[#64748B] dark:text-[#8E98B8]">Children</span>
                    </div>
                  </div>
                  {(lead.childWithBed || lead.childNoBed || lead.infants || lead.extraBeds) ? (
                    <div className="text-[11px] text-[#64748B] dark:text-[#8E98B8] mt-2 text-center">
                      CWB: {lead.childWithBed || 0} · CWOB: {lead.childNoBed || 0} · Infants: {lead.infants || 0} · Extra Beds: {lead.extraBeds || 0}
                    </div>
                  ) : null}
                </div>
              </div>
            </div>

            {/* 4. Itinerary & Route */}
            <div className="space-y-3">
              <h3 className="text-[13px] font-bold text-[#0F172A] dark:text-white flex items-center gap-2">
                <MapPin className="w-4 h-4 text-[#7C3AED]" />
                <span>Itinerary & Destination</span>
              </h3>

              <div className="bg-white dark:bg-[#111629] border border-[#E2E8F0] dark:border-[#232C47] rounded-xl p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="bg-[#3B82F6] text-white px-2.5 py-0.5 rounded text-[11px] font-bold">
                    {lead.tripDuration || `${lead.totalNights || 5}N Total`}
                  </span>
                  <span className="text-[12.5px] font-semibold text-[#0F172A] dark:text-white">
                    {lead.destination}
                  </span>
                </div>

                <p className="text-[12px] text-[#64748B] dark:text-[#8E98B8]">
                  {lead.routeCode || `UNI ${lead.totalNights || 5}N ${lead.destination}`}
                </p>

                {lead.stops && lead.stops.length > 0 && (
                  <div className="pt-2 border-t border-[#E2E8F0] dark:border-[#232C47] space-y-1.5">
                    <span className="text-[11px] font-semibold text-[#64748B] dark:text-[#8E98B8] block">
                      Stops Breakdown:
                    </span>
                    {lead.stops.map((stop, i) => (
                      <div
                        key={stop.id || i}
                        className="bg-[#F8FAFC] dark:bg-[#151B2E] px-3 py-1.5 rounded-lg flex items-center justify-between text-[11.5px]"
                      >
                        <span className="font-semibold text-[#0F172A] dark:text-white">
                          {stop.city || stop.destination || `Stop ${i + 1}`}
                        </span>
                        <span className="text-[#64748B] dark:text-[#8E98B8] font-medium">
                          {stop.nights} Nights
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* 5. Services Required */}
            <div className="space-y-3">
              <h3 className="text-[13px] font-bold text-[#0F172A] dark:text-white flex items-center gap-2">
                <Briefcase className="w-4 h-4 text-[#059669]" />
                <span>Services Required</span>
              </h3>

              <div className="flex items-center gap-2 flex-wrap">
                {lead.servicesRequired && lead.servicesRequired.length > 0 ? (
                  lead.servicesRequired.map((svc) => (
                    <span
                      key={svc}
                      className="bg-[#EEF2FF] dark:bg-[#1E2548] border border-[#818CF8]/40 text-[#4F46E5] dark:text-[#A5B4FC] px-3 py-1 rounded-xl text-[12px] font-semibold flex items-center gap-1.5"
                    >
                      {svc === 'Hotel' && <Hotel className="w-3.5 h-3.5" />}
                      {svc === 'Flight' && <Plane className="w-3.5 h-3.5" />}
                      {svc === 'Sightseeing' && <Camera className="w-3.5 h-3.5" />}
                      {svc === 'Vehicle (disposal)' && <Car className="w-3.5 h-3.5" />}
                      {svc === 'Cruise' && <Ship className="w-3.5 h-3.5" />}
                      {svc === 'Visa' && <CreditCard className="w-3.5 h-3.5" />}
                      {svc === 'Add-on Service' && <Sparkles className="w-3.5 h-3.5" />}
                      <span>{svc}</span>
                    </span>
                  ))
                ) : (
                  <>
                    <span className="bg-[#EEF2FF] dark:bg-[#1E2548] border border-[#818CF8]/40 text-[#4F46E5] dark:text-[#A5B4FC] px-3 py-1 rounded-xl text-[12px] font-semibold flex items-center gap-1.5">
                      <Hotel className="w-3.5 h-3.5" />
                      <span>Hotel</span>
                    </span>
                    <span className="bg-[#EEF2FF] dark:bg-[#1E2548] border border-[#818CF8]/40 text-[#4F46E5] dark:text-[#A5B4FC] px-3 py-1 rounded-xl text-[12px] font-semibold flex items-center gap-1.5">
                      <Camera className="w-3.5 h-3.5" />
                      <span>Sightseeing</span>
                    </span>
                  </>
                )}
              </div>
            </div>

            {/* 6. Quotation & Pricing */}
            <div className="bg-gradient-to-br from-emerald-50 to-teal-50 dark:from-emerald-950/20 dark:to-teal-950/20 border border-emerald-200 dark:border-emerald-800/40 rounded-2xl p-4.5 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[12px] font-semibold text-[#059669] dark:text-[#34D399]">
                  Quotation Status
                </span>
                <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400">
                  Quote Required
                </span>
              </div>
              <div className="text-[22px] font-extrabold text-[#059669] dark:text-[#34D399]">
                {lead.budget && lead.budget > 0
                  ? `₹${lead.budget.toLocaleString('en-IN')}.00`
                  : 'Not generated'}
              </div>
              <div className="pt-2 flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    const saved = getSavedBuilderMode();
                    if (saved) {
                      navigate(`/quotations/new?leadId=${lead.id}&builder=${saved}`);
                    } else {
                      navigate(`/quotations/new?leadId=${lead.id}`);
                    }
                  }}
                  className="bg-[#059669] hover:bg-[#047857] text-white px-3.5 py-1.5 rounded-xl text-[12px] font-semibold transition-colors cursor-pointer shadow-xs"
                >
                  Create Quotation
                </button>
                {matchingQuotation ? (
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      navigate(`/quotations/${matchingQuotation.id}?mode=pdf`);
                    }}
                    className="inline-flex items-center gap-1.5 bg-[#0B2545] hover:bg-[#1D63B8] text-white px-3.5 py-1.5 rounded-xl text-[12px] font-semibold transition-colors cursor-pointer shadow-xs"
                  >
                    <FileDown className="w-3.5 h-3.5" />
                    <span>PDF ({matchingQuotation.quotationNumber})</span>
                  </button>
                ) : (
                  lead.budget &&
                  lead.budget > 0 && (
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        navigate('/quotations/list');
                      }}
                      className="bg-white dark:bg-[#151B2E] border border-emerald-300 dark:border-emerald-800 text-[#059669] dark:text-[#34D399] px-3.5 py-1.5 rounded-xl text-[12px] font-semibold transition-colors cursor-pointer"
                    >
                      View All Quotes
                    </button>
                  )
                )}
              </div>
            </div>
          </div>

          {/* Sticky Drawer Footer */}
          <div className="border-t border-[#E2E8F0] dark:border-[#232C47] p-5 bg-[#F8FAFC] dark:bg-[#111629] shrink-0 flex items-center justify-between">
            {onDelete ? (
              <button
                type="button"
                onClick={() => {
                  if (confirm(`Are you sure you want to delete lead ${lead.name}?`)) {
                    onDelete(lead.id);
                    onClose();
                  }
                }}
                className="text-[#EF4444] hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-950/30 px-3.5 py-2 rounded-xl text-[12.5px] font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <Trash2 className="w-4 h-4" />
                <span>Delete Lead</span>
              </button>
            ) : (
              <div />
            )}

            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={onClose}
                className="bg-white dark:bg-[#151B2E] border border-[#E2E8F0] dark:border-[#26304D] hover:bg-slate-50 dark:hover:bg-[#1E2640] text-[#334155] dark:text-[#CBD5E1] px-4 py-2 rounded-xl text-[12.5px] font-semibold transition-colors cursor-pointer"
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  navigate(`/leads/new?edit=${lead.id}`);
                }}
                className="bg-[#5B46F6] hover:bg-[#4F46E5] text-white px-5 py-2 rounded-xl text-[12.5px] font-semibold transition-colors shadow-xs cursor-pointer flex items-center gap-1.5"
              >
                <Edit2 className="w-3.5 h-3.5" />
                <span>Edit Lead</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LeadDetailsDrawer;
