import React, { useState, useRef, useEffect, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Phone,
  ChevronDown,
  FileText,
  Pencil,
  Trash2,
  User,
  Plane,
  MapPin,
  Users,
  Hotel,
  Car,
  Camera,
  History,
  CheckCircle2,
  MessageSquarePlus,
  Clock,
  Send,
  Eye,
  FileDown,
  Plus,
  BookmarkPlus,
} from 'lucide-react';
import { formatINR } from '@/lib/utils';
import { useQuotation } from '@/context/QuotationContext';
import { useAuth } from '@/context/AuthContext';
import { BuilderChooserModal, getSavedBuilderMode } from '@/components/quotations/BuilderChooserModal';
import { LeadTemperature, Lead } from '@/types/quotation';

const TYPE_TRANSITIONS: Record<LeadTemperature, LeadTemperature[]> = {
  Fresh: ['Hot', 'Warm', 'Cold'],
  Warm: ['Hot', 'Cold', 'Fresh'],
  Cold: ['Hot', 'Warm', 'Fresh'],
  Hot: ['Warm', 'Cold', 'Fresh'],
};

const TYPE_PRIMARY_STAGE: Record<LeadTemperature, string> = {
  Fresh: 'New Lead',
  Warm: 'Prospect',
  Hot: 'Ready to Book',
  Cold: 'Lost',
};

const TYPE_STAGES: Record<LeadTemperature, { header: string; stages: string[] }> = {
  Fresh: {
    header: 'Fresh stages',
    stages: ['New Lead', 'Contacted'],
  },
  Warm: {
    header: 'Warm stages',
    stages: ['Amendment', 'Prospect', 'Quotation Sent', 'In Negotiation'],
  },
  Hot: {
    header: 'Hot stages',
    stages: ['Booking Confirmed', 'Ready to Book', 'Payment Awaited'],
  },
  Cold: {
    header: 'Cold stages',
    stages: ['Lost', 'Cancelled', 'Invalid', 'Booked Outside'],
  },
};

const typeColors: Record<LeadTemperature, { dot: string; button: string }> = {
  Hot: {
    dot: 'bg-[#EF4444]',
    button: 'bg-[#FFF1F2] text-[#E11D48] border border-[#FECDD3] hover:bg-rose-100/60',
  },
  Warm: {
    dot: 'bg-[#F97316]',
    button: 'bg-[#FFFBEB] text-[#D97706] border border-[#FDE68A] hover:bg-amber-100/60',
  },
  Cold: {
    dot: 'bg-[#2563EB]',
    button: 'bg-[#EFF6FF] text-[#2563EB] border border-[#BFDBFE] hover:bg-blue-100/60',
  },
  Fresh: {
    dot: 'bg-[#10B981]',
    button: 'bg-[#ECFDF5] text-[#059669] border border-[#A7F3D0] hover:bg-emerald-100/60',
  },
};

export const LeadDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { currentUser, isAdmin } = useAuth();
  const {
    leads,
    updateLead,
    deleteLead,
    leadLogs,
    addLeadLog,
    addLeadReminder,
    authUser,
    quotations,
    saveQuotationAsTemplate,
    bookings,
  } = useQuotation();

  // Find lead by id or leadId, fallback to Naveen or Bharath or first lead
  const lead: Lead | undefined =
    leads.find(
      (l) =>
        l.id === id ||
        l.leadId === id ||
        l.id.toLowerCase() === id?.toLowerCase() ||
        l.leadId.toLowerCase() === id?.toLowerCase()
    ) ||
    leads.find((l) => l.name.toLowerCase() === id?.toLowerCase()) ||
    leads.find((l) => l.leadId === 'TCR0000831') ||
    leads.find((l) => l.name.toLowerCase() === 'naveen') ||
    leads[0];

  // Matching quotation lookup
  const leadQuotations = quotations.filter(
    (q) =>
      (lead && q.leadId && (q.leadId === lead.id || q.leadId === lead.leadId)) ||
      (lead && lead.quotationNumber && q.quotationNumber === lead.quotationNumber) ||
      (lead && q.leadName && q.leadName.toLowerCase() === lead.name.toLowerCase())
  );
  const matchingQuotation = leadQuotations[0];

  // Active view tab: 'overview' | 'logs'
  const [activeTab, setActiveTab] = useState<'overview' | 'logs'>('overview');

  // Dropdown states for hero pill buttons
  const [isPriorityOpen, setIsPriorityOpen] = useState(false);
  const [isStageOpen, setIsStageOpen] = useState(false);
  const pillWrapperRef = useRef<HTMLDivElement>(null);

  // Builder selector modal state
  const [isBuilderModalOpen, setIsBuilderModalOpen] = useState(false);

  // Toast feedback
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  // Close dropdowns on outside click or Escape key
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (pillWrapperRef.current && !pillWrapperRef.current.contains(event.target as Node)) {
        setIsPriorityOpen(false);
        setIsStageOpen(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsPriorityOpen(false);
        setIsStageOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  const activeType: LeadTemperature = (lead?.temperature || lead?.type || 'Fresh') as LeadTemperature;
  const currentStage: string = lead?.stage || lead?.status || 'New Lead';
  const actorName = currentUser?.name || authUser?.username || (isAdmin ? 'Harish' : 'Staff');

  // Post-booking status check
  const isPostBooking = Boolean(
    lead?.stage === 'Booking Confirmed' ||
    lead?.isBooked ||
    lead?.hasBooking ||
    bookings?.some(
      (b) =>
        b.leadId === lead?.id ||
        b.leadId === lead?.leadId ||
        (lead?.name && b.customerName?.toLowerCase() === lead.name.toLowerCase())
    ) ||
    quotations.some((q) => (q.leadId === lead?.id || q.leadId === lead?.leadId) && q.status === 'confirmed')
  );

  // Check whether lead has quotation
  const hasQuotation = Boolean(
    lead?.hasQuotation ||
    lead?.amount ||
    (lead?.quotationNumber && lead.quotationNumber !== '—') ||
    (matchingQuotation && matchingQuotation.status !== 'cancelled')
  );

  // Candidate types excluding active type in deterministic order
  const candidateTypes = useMemo(() => {
    return TYPE_TRANSITIONS[activeType] || (['Hot', 'Warm', 'Cold', 'Fresh'] as LeadTemperature[]).filter((t) => t !== activeType);
  }, [activeType]);

  // Stage configuration for current active type
  const stageGroup = TYPE_STAGES[activeType] || { header: `${activeType} stages`, stages: [] };

  // Other stages in this active type excluding currently selected stage
  const availableStages = useMemo(() => {
    return stageGroup.stages.filter((s) => s.toLowerCase() !== currentStage.toLowerCase());
  }, [stageGroup, currentStage]);

  // Add Log Form State
  const [newLogText, setNewLogText] = useState('');
  const [createReminder, setCreateReminder] = useState(false);
  const [reminderDateTime, setReminderDateTime] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 1);
    d.setHours(11, 0, 0, 0);
    return d.toISOString().slice(0, 16);
  });

  if (!lead) {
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
            The requested lead could not be located.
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

  // Handle changing temperature priority (Phase 75 & 76 State Machine)
  const handleSelectTemperature = (newType: LeadTemperature) => {
    if (!lead) return;

    // Check post-booking restrictions
    if (isPostBooking && (newType === 'Warm' || newType === 'Fresh')) {
      showToast(`Cannot change to ${newType} after booking`);
      return;
    }

    // Check quotation-gated restrictions
    if (!hasQuotation && (newType === 'Hot' || newType === 'Warm')) {
      showToast(`Quotation required for ${newType}`);
      return;
    }

    const targetStage = TYPE_PRIMARY_STAGE[newType] || 'New Lead';

    updateLead(lead.id, {
      temperature: newType,
      type: newType,
      stage: targetStage,
      status: targetStage,
    });

    addLeadLog({
      leadId: lead.id,
      leadName: lead.name,
      stage: targetStage,
      actionText: `Lead type changed from ${activeType} to ${newType} by ${actorName}`,
      createdBy: actorName,
    });

    addLeadLog({
      leadId: lead.id,
      leadName: lead.name,
      stage: targetStage,
      actionText: `Stage set to default ${targetStage} by ${actorName}`,
      createdBy: actorName,
    });

    setIsPriorityOpen(false);
    showToast(`Type changed to ${newType} (${targetStage})`);
  };

  // Handle changing pipeline stage within active type
  const handleSelectStage = (newStage: string) => {
    const oldStage = lead.stage || lead.status || 'New Lead';
    updateLead(lead.id, { stage: newStage, status: newStage });
    addLeadLog({
      leadId: lead.id,
      leadName: lead.name,
      stage: newStage,
      actionText: `Stage changed from ${oldStage} to ${newStage} by ${actorName}`,
      createdBy: actorName,
    });
    setIsStageOpen(false);
    showToast(`Stage updated to ${newStage}`);
  };

  // Handle delete lead
  const handleDeleteLead = () => {
    if (confirm(`Are you sure you want to delete lead ${lead.name} (${lead.leadId})?`)) {
      deleteLead(lead.id);
      navigate('/leads');
    }
  };

  // Handle New quotation click (checks remembered preference or opens modal)
  const handleNewQuotationClick = () => {
    const saved = getSavedBuilderMode();
    if (saved) {
      navigate(`/quotations/new?leadId=${lead.id}&builder=${saved}`);
    } else {
      setIsBuilderModalOpen(true);
    }
  };



  // Handle add log submit
  const handleAddLogSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newLogText.trim()) return;

    const trimmed = newLogText.trim();
    const currentStage = lead.stage || 'New Lead';

    // 1. Add log entry to context
    addLeadLog({
      leadId: lead.id,
      leadName: lead.name,
      stage: currentStage,
      actionText: trimmed,
      createdBy: authUser?.username || 'Harish',
    });

    // 2. If follow-up reminder is enabled, create a reminder
    if (createReminder) {
      addLeadReminder({
        title: `Follow-up with ${lead.name} (${currentStage})`,
        leadId: lead.id,
        leadName: lead.name,
        dueDateTime: reminderDateTime,
        status: 'active',
        notes: trimmed,
      });
    }

    setNewLogText('');
    setCreateReminder(false);
    showToast(
      createReminder
        ? 'Log saved & follow-up reminder created'
        : 'Log saved successfully'
    );
  };

  // Lead stops / itinerary stops
  const stops =
    lead.stops && lead.stops.length > 0
      ? lead.stops
      : [
          {
            id: 'stop-1',
            destination: lead.destination || 'Kashmir',
            city: lead.destination || 'Srinagar (SXR)',
            nights: lead.totalNights || 4,
          },
        ];

  const totalNights = lead.totalNights || stops.reduce((acc, s) => acc + s.nights, 0) || 4;

  // Filter logs for this lead (or relevant fallback)
  const currentLeadLogs = leadLogs.filter(
    (log) => log.leadId === lead.id || log.leadId === lead.leadId || log.leadName === lead.name
  );

  return (
    <div className="bg-[#F4F6FB] dark:bg-[#0E1324] min-h-[calc(100vh-56px)] p-6 space-y-5 text-left transition-colors">
      {/* Toast Feedback */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 bg-[#0F172A] dark:bg-[#1E2640] text-white px-4 py-2.5 rounded-xl shadow-xl flex items-center gap-2 text-[13px] border border-white/10 animate-in fade-in slide-in-from-bottom-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* 1. Top Back Link */}
      <div>
        <button
          type="button"
          onClick={() => navigate('/leads')}
          className="text-[13px] font-medium text-[#475569] dark:text-[#94A3B8] hover:text-[#0F172A] dark:hover:text-white inline-flex items-center gap-1.5 cursor-pointer transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>All leads</span>
        </button>
      </div>

      {/* 2. Hero Lead Banner */}
      <div className="rounded-2xl bg-gradient-to-r from-[#5B46F6] via-[#6366F1] to-[#4F6EF7] p-6 sm:p-7 text-white flex flex-wrap items-center justify-between gap-4 shadow-md relative">
        {/* Subtle mesh background circles wrapped in overflow-hidden */}
        <div className="absolute inset-0 overflow-hidden rounded-2xl pointer-events-none">
          <div className="absolute -right-16 -top-16 w-64 h-64 rounded-full bg-white/10 blur-2xl" />
          <div className="absolute right-1/3 -bottom-16 w-48 h-48 rounded-full bg-white/10 blur-xl" />
        </div>

        {/* Left Identity Stack */}
        <div className="relative z-10 min-w-0">
          <span className="text-[11.5px] font-mono uppercase tracking-wider text-white/80 block">
            {lead.leadId || 'TCR0000831'}
          </span>
          <h1 className="text-[26px] font-extrabold tracking-tight leading-tight mt-0.5 truncate">
            {lead.name}
          </h1>
          <div className="mt-1 flex items-center gap-1.5 text-[13px] text-white/90">
            <Phone className="w-3.5 h-3.5 shrink-0 opacity-80" />
            <span className="font-mono">{lead.phone || '+91 78295 91975'}</span>
          </div>

          {/* Interactive Status & Stage Pill Group - Dual-Pill Wrapper */}
          <div
            ref={pillWrapperRef}
            className="mt-3.5 inline-flex items-center gap-1.5 bg-white dark:bg-[#161C30] rounded-full p-1.5 shadow-sm relative z-30"
          >
            {/* Left Pill: Lead Type Selector */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setIsPriorityOpen((prev) => !prev);
                  setIsStageOpen(false);
                }}
                className={`rounded-full px-3 py-1 text-[12px] font-semibold inline-flex items-center gap-1.5 cursor-pointer transition-colors shadow-2xs ${
                  typeColors[activeType]?.button || typeColors.Fresh.button
                }`}
              >
                <span
                  className={`w-2 h-2 rounded-full ${
                    typeColors[activeType]?.dot || typeColors.Fresh.dot
                  }`}
                />
                <span>{activeType}</span>
                <ChevronDown className="w-3.5 h-3.5 opacity-80" />
              </button>

              {/* Floating "Change type" Popover */}
              {isPriorityOpen && (
                <div className="absolute left-0 top-full mt-2 w-64 rounded-2xl bg-white dark:bg-[#151B2E] border border-[#E2E8F0] dark:border-[#232C47] shadow-xl py-2.5 z-30 animate-in fade-in zoom-in-95">
                  <div className="px-4 py-1.5 text-[11.5px] font-semibold text-[#64748B] dark:text-[#8E98B8]">
                    Change type
                  </div>

                  <div className="mt-1 px-1.5 space-y-1">
                    {candidateTypes.map((temp) => {
                      let isLocked = false;
                      let lockCaption = '';

                      if (isPostBooking) {
                        if (temp === 'Warm') {
                          isLocked = true;
                          lockCaption = 'Cannot change to Warm after booking';
                        } else if (temp === 'Fresh') {
                          isLocked = true;
                          lockCaption = 'Cannot change to Fresh after booking';
                        }
                      } else if (!hasQuotation) {
                        if (temp === 'Hot') {
                          isLocked = true;
                          lockCaption = 'Quotation required for Hot';
                        } else if (temp === 'Warm') {
                          isLocked = true;
                          lockCaption = 'Quotation required for Warm';
                        }
                      }

                      if (isLocked) {
                        return (
                          <div
                            key={temp}
                            className="w-full px-3.5 py-2 text-left opacity-60 cursor-not-allowed select-none rounded-xl pointer-events-none"
                          >
                            <div className="flex items-center gap-2">
                              <span
                                className={`w-2 h-2 rounded-full shrink-0 ${typeColors[temp].dot}`}
                              />
                              <span className="font-medium text-[13px] text-[#0F172A] dark:text-white">
                                {temp}
                              </span>
                            </div>
                            <div className="text-[11px] text-[#94A3B8] dark:text-[#64748B] ml-4 mt-0.5 leading-snug">
                              {lockCaption}
                            </div>
                          </div>
                        );
                      }

                      return (
                        <button
                          key={temp}
                          type="button"
                          onClick={() => handleSelectTemperature(temp)}
                          className="w-full px-3.5 py-2 text-left hover:bg-slate-50 dark:hover:bg-[#1E2640] flex items-center justify-between cursor-pointer transition-colors rounded-xl"
                        >
                          <div className="flex items-center gap-2">
                            <span
                              className={`w-2 h-2 rounded-full shrink-0 ${typeColors[temp].dot}`}
                            />
                            <span className="font-medium text-[13px] text-[#0F172A] dark:text-white">
                              {temp}
                            </span>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            {/* Right Pill: Lead Stage Grouped Selector */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setIsStageOpen((prev) => !prev);
                  setIsPriorityOpen(false);
                }}
                className="bg-white dark:bg-[#151B2E] hover:bg-slate-50 dark:hover:bg-[#1E2640] text-[#334155] dark:text-[#CBD5E1] font-semibold text-[13px] px-3.5 py-1 rounded-full inline-flex items-center gap-2 border border-slate-200/80 dark:border-[#26304D] shadow-2xs cursor-pointer transition-colors"
              >
                <span>{currentStage}</span>
                <ChevronDown className="w-3.5 h-3.5 text-[#64748B] dark:text-[#8E98B8]" />
              </button>

              {/* Floating Grouped Stage Popover */}
              {isStageOpen && (
                <div className="absolute left-0 sm:left-auto sm:right-0 top-full mt-2 w-56 rounded-2xl bg-white dark:bg-[#151B2E] border border-[#E2E8F0] dark:border-[#232C47] shadow-xl py-2.5 z-30 animate-in fade-in zoom-in-95">
                  <div className="px-4 py-1.5 text-[11.5px] font-semibold text-[#64748B] dark:text-[#8E98B8]">
                    {stageGroup.header}
                  </div>

                  <div className="mt-1 px-1.5 space-y-0.5">
                    {availableStages.length === 0 ? (
                      <div className="px-3.5 py-2 text-[12px] text-[#94A3B8] italic">
                        No other stages
                      </div>
                    ) : (
                      availableStages.map((stg) => (
                        <button
                          key={stg}
                          type="button"
                          onClick={() => handleSelectStage(stg)}
                          className="w-full px-3.5 py-2 text-left rounded-xl text-[13px] font-medium text-[#0F172A] dark:text-white hover:bg-slate-50 dark:hover:bg-white/5 cursor-pointer transition-colors flex items-center justify-between"
                        >
                          <span>{stg}</span>
                        </button>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Right Action Buttons */}
        <div className="relative z-10 flex flex-wrap items-center gap-2.5">
          {matchingQuotation && (
            <button
              type="button"
              onClick={() => navigate(`/quotations/${matchingQuotation.id}?mode=pdf`)}
              className="bg-[#10B981] hover:bg-[#059669] text-white rounded-xl px-4 py-2 text-[13px] font-semibold inline-flex items-center gap-1.5 shadow-xs cursor-pointer transition-all"
              title="Open White-Label Travel Folio PDF"
            >
              <FileDown className="w-4 h-4" />
              <span>View / Download PDF</span>
            </button>
          )}

          <button
            type="button"
            onClick={handleNewQuotationClick}
            className="bg-white hover:bg-slate-50 text-[#1E293B] rounded-xl px-4 py-2 text-[13px] font-semibold inline-flex items-center gap-1.5 shadow-xs cursor-pointer transition-all"
          >
            <FileText className="w-4 h-4 text-[#5B46F6]" />
            <span>New quotation</span>
          </button>

          <button
            type="button"
            onClick={() => navigate(`/leads/${lead.id}/edit`)}
            className="bg-white/15 hover:bg-white/25 text-white rounded-xl px-4 py-2 text-[13px] font-medium inline-flex items-center gap-1.5 border border-white/15 cursor-pointer transition-all"
          >
            <Pencil className="w-4 h-4" />
            <span>Edit</span>
          </button>

          <button
            type="button"
            onClick={handleDeleteLead}
            className="bg-white/15 hover:bg-rose-500/80 text-white rounded-xl px-4 py-2 text-[13px] font-medium inline-flex items-center gap-1.5 border border-white/15 cursor-pointer transition-all"
          >
            <Trash2 className="w-4 h-4" />
            <span>Delete</span>
          </button>
        </div>
      </div>

      {/* 3. Sub-Navigation Tabs */}
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => setActiveTab('overview')}
          className={`rounded-xl px-4 py-2 text-[13px] transition-all cursor-pointer ${
            activeTab === 'overview'
              ? 'bg-white dark:bg-[#151B2E] text-[#0F172A] dark:text-white font-semibold shadow-2xs border border-[#E2E8F0] dark:border-[#232C47]'
              : 'text-[#64748B] hover:text-[#0F172A] dark:text-[#8E98B8] font-medium'
          }`}
        >
          Overview
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('logs')}
          className={`rounded-xl px-4 py-2 text-[13px] transition-all cursor-pointer ${
            activeTab === 'logs'
              ? 'bg-white dark:bg-[#151B2E] text-[#0F172A] dark:text-white font-semibold shadow-2xs border border-[#E2E8F0] dark:border-[#232C47]'
              : 'text-[#64748B] hover:text-[#0F172A] dark:text-[#8E98B8] font-medium'
          }`}
        >
          Logs
        </button>
      </div>

      {/* 4. Tab Content */}
      {activeTab === 'overview' ? (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 items-start">
          {/* Card 1 — Lead Details */}
          <div className="bg-white dark:bg-[#151B2E] rounded-2xl border border-[#E2E8F0] dark:border-[#232C47] overflow-hidden shadow-2xs">
            <div className="bg-gradient-to-r from-[#5B46F6] to-[#6366F1] px-5 py-3 flex items-center gap-2 text-white font-semibold text-[14px] shadow-xs">
              <User className="w-4 h-4" />
              <span>Lead</span>
            </div>

            <div className="p-5 space-y-3 text-[13px]">
              <div className="flex items-center justify-between py-1 border-b border-[#F1F5F9] dark:border-[#232C47]">
                <span className="text-[#64748B] dark:text-[#8E98B8]">Received via</span>
                <span className="font-semibold text-[#0F172A] dark:text-white">
                  {lead.receivedVia || 'Social Media'}
                </span>
              </div>

              <div className="flex items-center justify-between py-1 border-b border-[#F1F5F9] dark:border-[#232C47]">
                <span className="text-[#64748B] dark:text-[#8E98B8]">Assignment</span>
                <span className="font-semibold text-[#0F172A] dark:text-white">Manual</span>
              </div>

              <div className="flex items-center justify-between py-1 border-b border-[#F1F5F9] dark:border-[#232C47]">
                <span className="text-[#64748B] dark:text-[#8E98B8]">Assigned to</span>
                <span className="font-semibold text-[#0F172A] dark:text-white">
                  {lead.assignee || 'Veda K N'}
                </span>
              </div>

              <div className="flex items-center justify-between py-1 border-b border-[#F1F5F9] dark:border-[#232C47]">
                <span className="text-[#64748B] dark:text-[#8E98B8]">Created by</span>
                <span className="font-semibold text-[#0F172A] dark:text-white">Harish</span>
              </div>

              <div className="flex items-center justify-between py-1 border-b border-[#F1F5F9] dark:border-[#232C47]">
                <span className="text-[#64748B] dark:text-[#8E98B8]">Birth date</span>
                <span className="font-semibold text-[#64748B] dark:text-[#8E98B8]">
                  {lead.birthDate || '—'}
                </span>
              </div>

              <div className="flex items-center justify-between py-1 border-b border-[#F1F5F9] dark:border-[#232C47]">
                <span className="text-[#64748B] dark:text-[#8E98B8]">B2B mode</span>
                <span className="font-semibold text-[#0F172A] dark:text-white">
                  {lead.b2bMode ? 'On' : 'Off'}
                </span>
              </div>

              <div className="flex items-center justify-between py-1 border-b border-[#F1F5F9] dark:border-[#232C47]">
                <span className="text-[#64748B] dark:text-[#8E98B8]">Created</span>
                <span className="font-semibold text-[#0F172A] dark:text-white">
                  {lead.createdAt || '20 Nov 2026, 11:28 am'}
                </span>
              </div>

              <div className="flex items-center justify-between py-1">
                <span className="text-[#64748B] dark:text-[#8E98B8]">Updated</span>
                <span className="font-semibold text-[#0F172A] dark:text-white">
                  {lead.createdAt || '20 Nov 2026, 11:28 am'}
                </span>
              </div>
            </div>
          </div>

          {/* Card 2 — Travel Details */}
          <div className="bg-white dark:bg-[#151B2E] rounded-2xl border border-[#E2E8F0] dark:border-[#232C47] overflow-hidden shadow-2xs">
            <div className="bg-gradient-to-r from-[#0284C7] to-[#0EA5E9] px-5 py-3 flex items-center gap-2 text-white font-semibold text-[14px] shadow-xs">
              <Plane className="w-4 h-4" />
              <span>Travel</span>
            </div>

            <div className="p-5 space-y-3 text-[13px]">
              <div className="flex items-center justify-between py-1 border-b border-[#F1F5F9] dark:border-[#232C47]">
                <span className="text-[#64748B] dark:text-[#8E98B8]">Travel date</span>
                <span className="font-semibold text-[#0F172A] dark:text-white">
                  {lead.travelDate || '10 Dec 2026'}
                </span>
              </div>

              <div className="flex items-center justify-between py-1 border-b border-[#F1F5F9] dark:border-[#232C47]">
                <span className="text-[#64748B] dark:text-[#8E98B8]">Departing from</span>
                <span className="font-semibold text-[#0F172A] dark:text-white">
                  {lead.departingCity || 'Bengaluru (BLR)'} · {lead.departingCountry || 'India'}
                </span>
              </div>

              <div className="flex items-center justify-between py-1 border-b border-[#F1F5F9] dark:border-[#232C47]">
                <span className="text-[#64748B] dark:text-[#8E98B8]">Rooms</span>
                <span className="font-semibold text-[#0F172A] dark:text-white">
                  {lead.rooms ?? 1}
                </span>
              </div>

              <div className="flex items-center justify-between py-1 border-b border-[#F1F5F9] dark:border-[#232C47]">
                <span className="text-[#64748B] dark:text-[#8E98B8]">Adults</span>
                <span className="font-semibold text-[#0F172A] dark:text-white">
                  {lead.adults ?? 2}
                </span>
              </div>

              <div className="flex items-center justify-between py-1 border-b border-[#F1F5F9] dark:border-[#232C47]">
                <span className="text-[#64748B] dark:text-[#8E98B8]">Children</span>
                <span className="font-semibold text-[#0F172A] dark:text-white">
                  {lead.childWithBed ?? 0} with bed · {lead.childNoBed ?? 0} without bed
                </span>
              </div>

              <div className="flex items-center justify-between py-1 border-b border-[#F1F5F9] dark:border-[#232C47]">
                <span className="text-[#64748B] dark:text-[#8E98B8]">Infants</span>
                <span className="font-semibold text-[#64748B] dark:text-[#8E98B8]">
                  {lead.infants ? lead.infants : '—'}
                </span>
              </div>

              <div className="flex items-center justify-between py-1">
                <span className="text-[#64748B] dark:text-[#8E98B8]">Services</span>
                <div className="flex items-center gap-1.5 flex-wrap justify-end">
                  {lead.servicesRequired && lead.servicesRequired.length > 0 ? (
                    lead.servicesRequired.map((srv) => (
                      <span
                        key={srv}
                        className="bg-[#EFF6FF] dark:bg-[#1E293B] text-[#2563EB] dark:text-[#60A5FA] px-2.5 py-0.5 rounded-full text-[11.5px] font-semibold inline-flex items-center gap-1"
                      >
                        {srv.toLowerCase().includes('hotel') && <Hotel className="w-3 h-3" />}
                        {srv.toLowerCase().includes('flight') && <Plane className="w-3 h-3" />}
                        {srv.toLowerCase().includes('sightseeing') && <Camera className="w-3 h-3" />}
                        {(srv.toLowerCase().includes('car') || srv.toLowerCase().includes('vehicle')) && <Car className="w-3 h-3" />}
                        <span>{srv}</span>
                      </span>
                    ))
                  ) : (
                    <>
                      <span className="bg-[#EFF6FF] dark:bg-[#1E293B] text-[#2563EB] dark:text-[#60A5FA] px-2.5 py-0.5 rounded-full text-[11.5px] font-semibold inline-flex items-center gap-1">
                        <Hotel className="w-3 h-3" />
                        <span>Hotel</span>
                      </span>
                      <span className="bg-[#F0FDF4] dark:bg-[#1E293B] text-[#16A34A] dark:text-[#4ADE80] px-2.5 py-0.5 rounded-full text-[11.5px] font-semibold inline-flex items-center gap-1">
                        <Camera className="w-3 h-3" />
                        <span>Sightseeing</span>
                      </span>
                    </>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Card 3 — Itinerary Summary */}
          <div className="bg-white dark:bg-[#151B2E] rounded-2xl border border-[#E2E8F0] dark:border-[#232C47] overflow-hidden shadow-2xs">
            <div className="bg-gradient-to-r from-[#8B5CF6] to-[#A855F7] px-5 py-3 flex items-center justify-between text-white font-semibold text-[14px] shadow-xs">
              <div className="flex items-center gap-2">
                <MapPin className="w-4 h-4" />
                <span>Itinerary</span>
              </div>
              <span className="bg-white/20 rounded-full px-2.5 py-0.5 text-[11.5px] font-bold">
                {totalNights}N
              </span>
            </div>

            <div className="p-5 space-y-4 text-[13px]">
              {stops.map((stop, idx) => (
                <div
                  key={stop.id || idx}
                  className="flex items-center justify-between p-3 rounded-xl bg-[#F8FAFC] dark:bg-[#111629] border border-[#E2E8F0] dark:border-[#232C47]"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="w-7 h-7 rounded-lg bg-indigo-50 dark:bg-indigo-950/40 text-[#5B46F6] dark:text-[#818CF8] flex items-center justify-center font-bold text-[12px] shrink-0">
                      {idx + 1}
                    </div>
                    <div className="min-w-0">
                      <div className="font-bold text-[#0F172A] dark:text-white truncate">
                        {stop.city}
                      </div>
                      <div className="text-[11.5px] text-[#64748B] dark:text-[#8E98B8]">
                        {stop.destination}
                      </div>
                    </div>
                  </div>

                  <span className="bg-white dark:bg-[#1E2640] border border-[#E2E8F0] dark:border-[#2E3A5C] rounded-md px-2 py-0.5 text-[11px] font-bold text-[#5B46F6] dark:text-[#818CF8] shrink-0">
                    {stop.nights}N
                  </span>
                </div>
              ))}

              {/* Bottom Stats Footer */}
              <div className="pt-3 border-t border-[#F1F5F9] dark:border-[#232C47] flex flex-wrap items-center gap-4 text-[12px] text-[#475569] dark:text-[#94A3B8]">
                <div
                  onClick={() => {
                    if (matchingQuotation) navigate(`/quotations/${matchingQuotation.id}?mode=pdf`);
                  }}
                  className={`flex items-center gap-1.5 font-medium ${
                    matchingQuotation ? 'text-[#5B46F6] dark:text-[#818CF8] hover:underline cursor-pointer' : ''
                  }`}
                  title={matchingQuotation ? 'View / Download Travel Folio PDF' : undefined}
                >
                  <FileText className="w-3.5 h-3.5 text-[#5B46F6]" />
                  <span>
                    {leadQuotations.length > 0
                      ? `${leadQuotations.length} quotation${leadQuotations.length > 1 ? 's' : ''} (${matchingQuotation.quotationNumber})`
                      : lead.quotationNumber
                      ? `1 quotation (${lead.quotationNumber})`
                      : '0 quotations'}
                  </span>
                </div>
                <div className="flex items-center gap-1.5 font-medium">
                  <Plane className="w-3.5 h-3.5 text-emerald-600" />
                  <span>{lead.isBooked ? '1 booking' : '0 bookings'}</span>
                </div>
                <div className="flex items-center gap-1.5 font-medium">
                  <Users className="w-3.5 h-3.5 text-amber-600" />
                  <span>
                    {(lead.adults ?? 2) +
                      (lead.childWithBed ?? 0) +
                      (lead.childNoBed ?? 0) +
                      (lead.infants ?? 0)}{' '}
                    travellers
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Quotations Cards Section */}
          <div className="lg:col-span-3 bg-white dark:bg-[#151B2E] rounded-2xl border border-[#E2E8F0] dark:border-[#232C47] overflow-hidden shadow-2xs">
            <div className="px-5 py-3.5 border-b border-[#F1F5F9] dark:border-[#232C47] flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <FileText className="w-4 h-4 text-[#5B46F6]" />
                <h3 className="text-[14px] font-bold text-[#0F172A] dark:text-white">
                  Quotations ({leadQuotations.length})
                </h3>
              </div>
              <button
                type="button"
                onClick={handleNewQuotationClick}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#5B46F6] hover:bg-[#4F46E5] text-white text-[12px] font-semibold transition-colors cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>{leadQuotations.length > 0 ? 'Add Version' : 'Create Quotation'}</span>
              </button>
            </div>

            {leadQuotations.length === 0 ? (
              <div className="p-6 text-center text-[13px] text-[#64748B] dark:text-[#8E98B8]">
                No quotations created for this lead yet. Click <strong className="text-[#0F172A] dark:text-white">Create Quotation</strong> above to choose Smart or Classic builder.
              </div>
            ) : (
              <div className="p-5 grid grid-cols-1 md:grid-cols-2 gap-4">
                {leadQuotations.map((q) => (
                  <div
                    key={q.id}
                    className="rounded-xl border border-[#E2E8F0] dark:border-[#232C47] bg-[#F8FAFC]/80 dark:bg-[#111629] p-4 flex flex-col justify-between gap-3"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-mono text-[12px] font-bold text-[#5B46F6] dark:text-[#818CF8]">
                            {q.quotationNumber}
                          </span>
                          <span className="px-2 py-0.5 rounded-md bg-white dark:bg-[#151B2E] border border-[#E2E8F0] dark:border-[#26304D] text-[10.5px] font-bold text-[#475569] dark:text-[#CBD5E1]">
                            v{q.version || 1}
                          </span>
                          <span className="px-2 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 text-[10px] font-bold uppercase">
                            {q.status}
                          </span>
                        </div>
                        <p className="text-[14px] font-bold text-[#0F172A] dark:text-white mt-1.5 truncate">
                          {q.title}
                        </p>
                        <p className="text-[12px] text-[#64748B] dark:text-[#8E98B8] mt-0.5">
                          {q.destination} · {q.durationNights}N / {q.durationDays}D
                        </p>
                      </div>
                      <div className="text-right shrink-0">
                        <p className="text-[15px] font-extrabold text-[#143D2E] dark:text-emerald-400">
                          {formatINR(q.pricing?.totalAmount || 0)}
                        </p>
                        <p className="text-[11px] text-[#64748B] dark:text-[#8E98B8]">
                          {q.pricing?.totalPax || 2} Pax
                        </p>
                      </div>
                    </div>

                    <div className="pt-3 border-t border-[#E2E8F0] dark:border-[#232C47] flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => navigate(`/quotations/${q.id}?mode=pdf`)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#143D2E] hover:bg-[#0F2F23] text-white text-[12px] font-semibold transition-colors cursor-pointer"
                      >
                        <FileDown className="w-3.5 h-3.5" />
                        <span>View / Download PDF</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => navigate(`/quotations/${q.id}`)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#E2E8F0] dark:border-[#26304D] bg-white dark:bg-[#151B2E] hover:bg-slate-50 dark:hover:bg-[#1E2640] text-[#334155] dark:text-slate-200 text-[12px] font-semibold transition-colors cursor-pointer"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>Preview</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => navigate(`/quotations/${q.id}/edit`)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#E2E8F0] dark:border-[#26304D] bg-white dark:bg-[#151B2E] hover:bg-slate-50 dark:hover:bg-[#1E2640] text-[#334155] dark:text-slate-200 text-[12px] font-semibold transition-colors cursor-pointer"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                        <span>Edit</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          const tmpl = saveQuotationAsTemplate(q.id);
                          if (tmpl) {
                            showToast(`Saved "${tmpl.title}" to Quotation Templates!`);
                          }
                        }}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#E2E8F0] dark:border-[#26304D] bg-white dark:bg-[#151B2E] hover:bg-slate-50 dark:hover:bg-[#1E2640] text-[#334155] dark:text-slate-200 text-[12px] font-semibold transition-colors cursor-pointer"
                      >
                        <BookmarkPlus className="w-3.5 h-3.5 text-[#5B46F6]" />
                        <span>Save as Template</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      ) : (
        /* Logs Tab Content (Matching Phase 46 Specification) */
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Left Card — Add log */}
          <div className="lg:col-span-4 bg-white dark:bg-[#151B2E] rounded-2xl border border-[#E2E8F0] dark:border-[#232C47] overflow-hidden shadow-2xs">
            {/* Indigo banner header */}
            <div className="bg-gradient-to-r from-[#5B46F6] to-[#6366F1] px-5 py-3 flex items-center gap-2 text-white font-semibold text-[14px]">
              <MessageSquarePlus className="w-4 h-4" />
              <span>Add log</span>
            </div>

            {/* Form Body */}
            <form onSubmit={handleAddLogSubmit} className="p-5 space-y-3.5 text-left">
              {/* Stage Context Caption */}
              <p className="text-[12px] text-[#475569] dark:text-[#94A3B8]">
                Logged against the current stage:{' '}
                <strong className="text-[#0F172A] dark:text-white font-semibold">
                  {lead.stage || 'New Lead'}
                </strong>
              </p>

              {/* Textarea */}
              <div>
                <textarea
                  rows={3}
                  value={newLogText}
                  onChange={(e) => setNewLogText(e.target.value)}
                  placeholder="What happened? Call notes, client feedback, next steps..."
                  className="rounded-xl border border-[#E2E8F0] dark:border-[#232C47] p-3 text-[13px] w-full bg-white dark:bg-[#111629] text-[#0F172A] dark:text-white placeholder:text-[#94A3B8] dark:placeholder:text-[#64748B] focus:outline-none focus:ring-2 focus:ring-[#5B46F6] transition-all resize-y"
                  required
                />
              </div>

              {/* Reminder Toggle Box */}
              <div className="rounded-xl border border-[#E2E8F0] dark:border-[#232C47] p-3.5 space-y-2.5 bg-slate-50/50 dark:bg-[#111629]/50">
                <div className="flex items-center justify-between gap-3">
                  <span className="text-[13px] font-medium text-[#0F172A] dark:text-white">
                    Create a follow-up reminder
                  </span>
                  <button
                    type="button"
                    onClick={() => setCreateReminder((prev) => !prev)}
                    className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                      createReminder ? 'bg-[#5B46F6]' : 'bg-slate-300 dark:bg-[#26304D]'
                    }`}
                  >
                    <span
                      className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow-sm ring-0 transition duration-200 ease-in-out ${
                        createReminder ? 'translate-x-4' : 'translate-x-0'
                      }`}
                    />
                  </button>
                </div>

                {/* Inline Follow-up Date/Time picker when toggle is active */}
                {createReminder && (
                  <div className="pt-2 border-t border-[#E2E8F0] dark:border-[#232C47] animate-in fade-in duration-150">
                    <label className="block text-[11px] font-medium text-[#64748B] dark:text-[#8E98B8] mb-1">
                      Reminder Due Date & Time
                    </label>
                    <input
                      type="datetime-local"
                      value={reminderDateTime}
                      onChange={(e) => setReminderDateTime(e.target.value)}
                      className="w-full bg-white dark:bg-[#111629] border border-[#E2E8F0] dark:border-[#26304D] rounded-xl px-3 py-1.5 text-[12.5px] text-[#0F172A] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#5B46F6]"
                    />
                  </div>
                )}
              </div>

              {/* Submit Pill Button */}
              <button
                type="submit"
                disabled={!newLogText.trim()}
                className="w-full py-2.5 rounded-full bg-[#5B46F6] hover:bg-[#4F46E5] disabled:bg-[#5B46F6]/45 text-white text-[13px] font-semibold inline-flex items-center justify-center gap-1.5 transition-opacity cursor-pointer disabled:cursor-not-allowed shadow-xs"
              >
                <Send className="w-3.5 h-3.5" />
                <span>Save log</span>
              </button>
            </form>
          </div>

          {/* Right Card — History */}
          <div className="lg:col-span-8 bg-white dark:bg-[#151B2E] rounded-2xl border border-[#E2E8F0] dark:border-[#232C47] overflow-hidden shadow-2xs min-h-[270px] flex flex-col text-left">
            {/* Dark midnight-navy header */}
            <div className="bg-[#1E293B] px-5 py-3 flex items-center gap-2 text-white font-semibold text-[14px]">
              <History className="w-4 h-4 text-[#94A3B8]" />
              <span>History</span>
            </div>

            {/* Content Area */}
            <div className="flex-1 flex flex-col">
              {currentLeadLogs.length === 0 ? (
                <div className="flex-1 flex flex-col items-center justify-center p-8 text-[13px] text-[#64748B] dark:text-[#8E98B8]">
                  <Clock className="w-8 h-8 text-[#94A3B8] dark:text-[#64748B] mb-2 opacity-50" />
                  <p>No logs yet for this lead.</p>
                </div>
              ) : (
                <div className="p-5 space-y-3.5 divide-y divide-[#F1F5F9] dark:divide-[#232C47]">
                  {currentLeadLogs.map((log) => (
                    <div key={log.id} className="pt-3 first:pt-0">
                      <div className="flex items-center justify-between gap-2 flex-wrap">
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-[13px] text-[#0F172A] dark:text-white">
                            {log.createdBy}
                          </span>
                          <span className="bg-[#EEF2FF] dark:bg-indigo-950/60 text-[#5B46F6] dark:text-[#818CF8] text-[10.5px] font-semibold px-2 py-0.5 rounded-full border border-indigo-100 dark:border-indigo-900/50">
                            {log.stage}
                          </span>
                        </div>
                        <span className="text-[11.5px] text-[#94A3B8] font-mono">
                          {log.timestamp}
                        </span>
                      </div>
                      <p className="text-[13px] text-[#334155] dark:text-[#CBD5E1] mt-1.5 leading-relaxed">
                        {log.actionText}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* 5. "Create a quotation" Builder Selector Modal */}
      <BuilderChooserModal
        isOpen={isBuilderModalOpen}
        onClose={() => setIsBuilderModalOpen(false)}
        onConfirm={(mode) => {
          setIsBuilderModalOpen(false);
          navigate(`/quotations/new?leadId=${lead.id}&builder=${mode}`);
        }}
        initialMode="smart"
      />
    </div>
  );
};

export default LeadDetailPage;
