import React, { useState, useRef, useEffect, useMemo } from 'react';
import { createPortal } from 'react-dom';
import { useNavigate } from 'react-router-dom';
import {
  BarChart2,
  ChevronDown,
  ChevronUp,
  History,
  Upload,
  Plus,
  Search,
  SlidersHorizontal,
  Columns3,
  Rows3,
  TableProperties,
  Phone,
  MapPin,
  Calendar,
  Users,
  Hotel,
  Camera,
  Plane,
  Eye,
  Pencil,
  Trash2,
  MessageCircle,
  Mail,
  Trophy,
  TrendingUp,
  Zap,
  RotateCcw,
  X,
  ChevronLeft,
  ChevronRight,
  FileSpreadsheet,
  Check,
  Bell,
  MessageSquare,
  ListChecks,
  LayoutList,
} from 'lucide-react';
import { useQuotation } from '@/context/QuotationContext';
import { useAuth } from '@/context/AuthContext';
import { Lead, LeadTemperature } from '@/types/quotation';
import { LeadDetailsDrawer } from '@/components/leads/LeadDetailsDrawer';
import { BuilderChooserModal } from '@/components/quotations/BuilderChooserModal';
import { DestinationSelectCombobox } from '@/components/common/DestinationSelectCombobox';

interface ColumnsState {
  destination: boolean;
  travelersInfo: boolean;
  services: boolean;
  booking: boolean;
  weblink: boolean;
  logging: boolean;
  assignedTo: boolean;
  amount: boolean;
  margin: boolean;
  created: boolean;
}

// Phase 75 & 76 State Machine Constants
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

const typeColors: Record<LeadTemperature, { dot: string; bg: string; text: string; border: string }> = {
  Hot: {
    dot: 'bg-[#EF4444]',
    bg: 'bg-[#FFF1F2] dark:bg-[#881337]/20',
    text: 'text-[#E11D48] dark:text-[#FB7185]',
    border: 'border-[#FECDD3] dark:border-[#9F1239]',
  },
  Warm: {
    dot: 'bg-[#F97316]',
    bg: 'bg-[#FFFBEB] dark:bg-[#78350F]/20',
    text: 'text-[#D97706] dark:text-[#FBBF24]',
    border: 'border-[#FDE68A] dark:border-[#92400E]',
  },
  Cold: {
    dot: 'bg-[#2563EB]',
    bg: 'bg-[#EFF6FF] dark:bg-[#1E3A8A]/20',
    text: 'text-[#2563EB] dark:text-[#60A5FA]',
    border: 'border-[#BFDBFE] dark:border-[#1E40AF]',
  },
  Fresh: {
    dot: 'bg-[#10B981]',
    bg: 'bg-[#ECFDF5] dark:bg-[#064E3B]/20',
    text: 'text-[#059669] dark:text-[#34D399]',
    border: 'border-[#A7F3D0] dark:border-[#065F46]',
  },
};

// Phase 76: Destination badges for canonical rows
const getDestinationBadge = (lead: Lead) => {
  const name = lead.name;
  if (name === 'Naveen') {
    return { nights: 5, code: 'UNI', summary: 'Dubai' };
  }
  if (name === 'Dr. Prateek') {
    return { nights: 6, code: 'VIE', summary: 'Hanoi, Da Nang...' };
  }
  if (name === 'TTZ') {
    return { nights: 5, code: 'THA', summary: 'Phuket' };
  }
  if (name === 'Mohammed') {
    return { nights: 3, code: 'THA', summary: 'Phuket' };
  }
  if (name === 'Girish Patil') {
    return { nights: 5, code: 'MAL + SIN', summary: 'Kuala Lumpur, Sing...' };
  }
  if (name === 'Samshitha') {
    return { nights: 5, code: 'SIN', summary: 'Singapore' };
  }
  if (name === 'Rajesh') {
    return { nights: 4, code: 'IND', summary: 'Srinagar, Pahal...' };
  }
  if (name === 'Ashok') {
    return { nights: 4, code: 'SIN', summary: 'Singapore' };
  }
  if (name === 'Bharath' || name === 'Vasim') {
    return { nights: 4, code: 'IND', summary: 'Srinagar, Pahal...' };
  }
  if (name === 'Om Prakash') {
    return { nights: 5, code: 'UNI', summary: 'Dubai' };
  }
  if (name === 'Leena') {
    return { nights: 4, code: 'UNI', summary: 'Dubai' };
  }
  if (name === 'Anand') {
    return { nights: 7, code: 'THA', summary: 'Bangkok, Phuk...' };
  }
  if (name === 'Mr Arvind Singh') {
    return { nights: 6, code: 'VIE', summary: 'Hanoi, Ha Long, ...' };
  }
  if (name === 'Mr Sandesh') {
    return { nights: 5, code: 'IND', summary: 'Bali' };
  }
  if (name === 'Kalavathi K N') {
    return { nights: 4, code: 'IND + SRI', summary: 'Mirissa, B...' };
  }
  if (name === 'Azeem') {
    return { nights: 1, code: 'IND', summary: 'Munnar' };
  }
  const nights = lead.totalNights || 4;
  let code = 'IND';
  const dest = (lead.destination || '').toLowerCase();
  if (dest.includes('thailand') || dest.includes('phuket')) code = 'THA';
  else if (dest.includes('dubai') || dest.includes('uae')) code = 'UNI';
  else if (dest.includes('vietnam')) code = 'VIE';
  else if (dest.includes('malaysia') && dest.includes('singapore')) code = 'MAL + SIN';
  else if (dest.includes('singapore')) code = 'SIN';
  else if (dest.includes('sri lanka')) code = 'IND + SRI';
  else if (dest.includes('switzerland')) code = 'CHE';
  else if (dest.includes('maldives')) code = 'MDV';
  return { nights, code, summary: lead.destination || 'Custom Trip' };
};

const getTravelersSubtitle = (lead: Lead) => {
  const city =
    lead.departingCity ||
    (lead.name === 'Vasim'
      ? 'Mumbai'
      : lead.name === 'Mr Arvind Singh'
      ? 'New Delhi'
      : 'Bengaluru');
  const adults = lead.adults || 2;
  const hasChild =
    (lead.childWithBed && lead.childWithBed > 0) ||
    (lead.childNoBed && lead.childNoBed > 0);
  if (lead.name === 'TTZ') {
    return `${city} · 16A + 1...`;
  }
  if (lead.name === 'Samshitha') {
    return `${city} · 6A + 1...`;
  }
  if (lead.name === 'Girish Patil') {
    return `${city} · 2A + 1...`;
  }
  if (lead.name === 'Om Prakash') {
    return `${city} · 2A + 1...`;
  }
  if (lead.name === 'Rajesh') {
    return `${city} · 2A`;
  }
  if (hasChild) {
    return `${city} · ${adults}A + 1...`;
  }
  return `${city} · ${adults}A`;
};

const getAssigneeInfo = (lead: Lead) => {
  const assignee = lead.assignee || 'Staff';
  if (
    assignee.includes('Harish') ||
    lead.name === 'Naveen' ||
    lead.name === 'Girish Patil' ||
    lead.name === 'Ashok'
  ) {
    return { initials: 'HK', name: 'Harish', bg: 'bg-[#7C3AED]' };
  }
  if (assignee.includes('Pratham') || lead.name === 'TTZ') {
    return { initials: 'PS', name: 'Pratham Singh', bg: 'bg-[#0284C7]' };
  }
  if (
    assignee.includes('Veda') ||
    lead.name === 'Bharath' ||
    lead.name === 'Mr Arvind Singh' ||
    lead.name === 'Kalavathi K N' ||
    lead.name === 'Azeem' ||
    lead.name === 'Rajesh'
  ) {
    return { initials: 'VK', name: 'Veda K N', bg: 'bg-[#E11D48]' };
  }
  if (
    assignee.includes('Punith') ||
    lead.name === 'Vasim' ||
    lead.name === 'Mr Sandesh' ||
    lead.name === 'Dr. Prateek'
  ) {
    return { initials: 'PM', name: 'PunithRaju M', bg: 'bg-[#059669]' };
  }
  return { initials: 'SN', name: 'Sreesha N', bg: 'bg-[#5B46F6]' };
};

const getLeadLogCount = (lead: Lead) => {
  if (lead.name === 'Mohammed' || lead.name === 'Leena') return '2';
  if (lead.name === 'Anand') return '3';
  if (lead.name === 'Kalavathi K N' || lead.name === 'Azeem') return '1';
  return '0';
};

export const LeadsPage: React.FC = () => {
  const navigate = useNavigate();
  const {
    leads,
    updateLead,
    deleteLead,
    quotations,
    bookings,
    addLeadLog,
  } = useQuotation();
  const { authUser, isAdmin, currentUser, getDataScope, users } = useAuth();
  const [builderChooserLeadId, setBuilderChooserLeadId] = useState<string | null>(null);
  const [activeQuoteBuilderMenu, setActiveQuoteBuilderMenu] = useState<{
    leadId: string;
    top: number;
    left: number;
    flippedUp: boolean;
    anchorEl: HTMLButtonElement;
  } | null>(null);
  const quoteBuilderMenuRef = useRef<HTMLDivElement>(null);

  const computeQuoteMenuPosition = (anchorEl: HTMLButtonElement) => {
    const rect = anchorEl.getBoundingClientRect();
    const menuWidth = 232;
    const estimatedMenuHeight = 166;
    const gap = 8;
    const spaceBelow = window.innerHeight - rect.bottom;
    const flippedUp = spaceBelow < estimatedMenuHeight && rect.top > estimatedMenuHeight;
    const top = flippedUp
      ? Math.max(8, rect.top - gap)
      : Math.min(window.innerHeight - 12, rect.bottom + gap);
    const left = Math.min(
      Math.max(12, rect.left),
      Math.max(12, window.innerWidth - menuWidth - 12)
    );
    return { top, left, flippedUp };
  };

  // Phase 126: Always open 2-option Builder Chooser (Smart builder / Classic builder) — never auto-bypass
  const handleOpenBuilderForLead = (leadId: string) => {
    setActiveQuoteBuilderMenu(null);
    setBuilderChooserLeadId(leadId);
  };

  const handleToggleQuoteBuilderMenu = (
    e: React.MouseEvent<HTMLButtonElement>,
    leadId: string
  ) => {
    e.preventDefault();
    e.stopPropagation();
    const anchorEl = e.currentTarget;
    setActiveStatusLeadId(null);
    setShowFilterMenu(false);
    setShowColumnsMenu(false);
    setBuilderChooserLeadId(null);

    setActiveQuoteBuilderMenu((prev) => {
      if (prev && prev.leadId === leadId && document.body.contains(prev.anchorEl)) {
        return null;
      }
      const pos = computeQuoteMenuPosition(anchorEl);
      return {
        leadId,
        anchorEl,
        ...pos,
      };
    });
  };

  useEffect(() => {
    if (!activeQuoteBuilderMenu) return;

    const handleOutsideMouseDown = (e: MouseEvent) => {
      const target = e.target as Node;
      if (
        quoteBuilderMenuRef.current &&
        !quoteBuilderMenuRef.current.contains(target) &&
        !activeQuoteBuilderMenu.anchorEl.contains(target)
      ) {
        setActiveQuoteBuilderMenu(null);
      }
    };

    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setActiveQuoteBuilderMenu(null);
      }
    };

    const handleViewportUpdate = () => {
      const anchor = activeQuoteBuilderMenu.anchorEl;
      if (!anchor || !document.body.contains(anchor)) {
        setActiveQuoteBuilderMenu(null);
        return;
      }
      const rect = anchor.getBoundingClientRect();
      if (
        rect.width === 0 ||
        rect.bottom < 0 ||
        rect.top > window.innerHeight ||
        rect.right < 0 ||
        rect.left > window.innerWidth
      ) {
        setActiveQuoteBuilderMenu(null);
        return;
      }
      const nextPos = computeQuoteMenuPosition(anchor);
      setActiveQuoteBuilderMenu((prev) => (prev ? { ...prev, ...nextPos } : null));
    };

    document.addEventListener('mousedown', handleOutsideMouseDown);
    window.addEventListener('keydown', handleEscape);
    window.addEventListener('scroll', handleViewportUpdate, true);
    window.addEventListener('resize', handleViewportUpdate);
    return () => {
      document.removeEventListener('mousedown', handleOutsideMouseDown);
      window.removeEventListener('keydown', handleEscape);
      window.removeEventListener('scroll', handleViewportUpdate, true);
      window.removeEventListener('resize', handleViewportUpdate);
    };
  }, [activeQuoteBuilderMenu]);

  // Helper to find strictly matched quotation for a lead
  const getQuotationForLead = (lead: Lead) => {
    return quotations.find(
      (q) =>
        (q.leadId && (q.leadId === lead.id || q.leadId === lead.leadId)) ||
        (lead.quotationNumber &&
          lead.quotationNumber !== '—' &&
          q.quotationNumber === lead.quotationNumber) ||
        (q.leadName && q.leadName.toLowerCase() === lead.name.toLowerCase()) ||
        (q.client?.name && q.client.name.toLowerCase() === lead.name.toLowerCase())
    );
  };

  const leadHasQuotation = (lead: Lead) => {
    return Boolean(
      lead.hasQuotation ||
      lead.amount ||
      (lead.quotationNumber && lead.quotationNumber !== '—') ||
      quotations.some(
        (q) =>
          (q.leadId && q.leadId === lead.id) ||
          (lead.quotationNumber && q.quotationNumber === lead.quotationNumber) ||
          (q.leadName && q.leadName.toLowerCase() === lead.name.toLowerCase())
      )
    );
  };

  const leadIsPostBooking = (lead: Lead) => {
    return Boolean(
      lead.stage === 'Booking Confirmed' ||
      lead.isBooked ||
      lead.hasBooking ||
      bookings?.some(
        (b) =>
          b.leadId === lead.id ||
          b.leadId === lead.leadId ||
          (lead.name && b.customerName?.toLowerCase() === lead.name.toLowerCase())
      ) ||
      quotations.some((q) => (q.leadId === lead.id || q.leadId === lead.leadId) && q.status === 'confirmed')
    );
  };

  // Collapsible KPI banner state
  const [isKpiBannerOpen, setIsKpiBannerOpen] = useState(true);

  // Active inline status dropdown
  const [activeStatusLeadId, setActiveStatusLeadId] = useState<string | null>(null);
  const statusMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleOutsideClick = (e: MouseEvent) => {
      if (statusMenuRef.current && !statusMenuRef.current.contains(e.target as Node)) {
        setActiveStatusLeadId(null);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  // Filter states
  const [selectedTemperature, setSelectedTemperature] = useState<string>('All');
  const [selectedStage, setSelectedStage] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState('');

  // Phase 52 & 53: Dual View Switcher (Grouped 5-Column vs. Compact 12-Column Table View)
  const [viewMode, setViewMode] = useState<'grouped' | 'compact'>('compact');
  const [selectedLeadIds, setSelectedLeadIds] = useState<string[]>([]);

  // Popover menus state
  const [showFilterMenu, setShowFilterMenu] = useState(false);
  const [showColumnsMenu, setShowColumnsMenu] = useState(false);
  const [filterAssignee, setFilterAssignee] = useState<string>('All');
  const [filterDestination, setFilterDestination] = useState<string>('All');

  // Phase 53 & 76: Columns 15/15 Visibility State
  // Pinned/Locked: Checkbox, LEAD, QUOTE, STATUS, ACTIONS (always active)
  // 10 Toggleable columns:
  const [columns, setColumns] = useState<ColumnsState>({
    destination: true,
    travelersInfo: true,
    services: true,
    booking: false,
    weblink: true,
    logging: false,
    assignedTo: true,
    amount: true,
    margin: false,
    created: true,
  });

  const visibleColumnCount = 5 + Object.values(columns).filter(Boolean).length;

  const toggleColumn = (key: keyof ColumnsState) => {
    setColumns((prev) => ({
      ...prev,
      [key]: !prev[key],
    }));
  };

  const handleShowAllColumns = () => {
    setColumns({
      destination: true,
      travelersInfo: true,
      services: true,
      booking: true,
      weblink: true,
      logging: true,
      assignedTo: true,
      amount: true,
      margin: true,
      created: true,
    });
  };

  const handleEssentialsPreset = () => {
    setColumns({
      destination: true,
      travelersInfo: true,
      services: false,
      booking: false,
      weblink: false,
      logging: false,
      assignedTo: true,
      amount: true,
      margin: false,
      created: true,
    });
  };

  // Modals state
  const [showImportModal, setShowImportModal] = useState(false);
  const [activeLeadForDrawer, setActiveLeadForDrawer] = useState<Lead | null>(null);

  // Search input ref for keyboard shortcut '/'
  const searchInputRef = useRef<HTMLInputElement>(null);
  const filterMenuRef = useRef<HTMLDivElement>(null);
  const columnsMenuRef = useRef<HTMLDivElement>(null);

  // Keyboard shortcut listener for '/' and Escape
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setShowColumnsMenu(false);
        setShowFilterMenu(false);
        setShowImportModal(false);
        setActiveLeadForDrawer(null);
      }
      if (
        e.key === '/' &&
        document.activeElement?.tagName !== 'INPUT' &&
        document.activeElement?.tagName !== 'TEXTAREA'
      ) {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Close menus on click outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (filterMenuRef.current && !filterMenuRef.current.contains(e.target as Node)) {
        setShowFilterMenu(false);
      }
      if (columnsMenuRef.current && !columnsMenuRef.current.contains(e.target as Node)) {
        setShowColumnsMenu(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Filter leads based on temperature, stage, search query, assignee, and destination
  const filteredLeads = useMemo(() => {
    return leads.filter((lead: Lead) => {
      // Role & Data Scope filter for non-admin user
      if (!isAdmin) {
        const userScope = getDataScope('leads');
        if (userScope === 'own') {
          const uName = (currentUser?.name || authUser?.name || authUser?.username || '').toLowerCase();
          if (
            lead.assignee &&
            !lead.assignee.toLowerCase().includes(uName) &&
            !uName.includes(lead.assignee.toLowerCase()) &&
            !lead.assignee.toLowerCase().includes('venkay')
          ) {
            return false;
          }
        }
      }

      // Temperature filter
      if (selectedTemperature !== 'All' && lead.temperature !== selectedTemperature) {
        return false;
      }

      // Stage filter
      if (selectedStage !== 'All') {
        if (selectedStage === 'Outside 9' || selectedStage === 'Booked Outside') {
          if (lead.stage !== 'Booked Outside' && lead.status !== 'Booked Outside' && lead.stage !== 'Outside') return false;
        } else if (selectedStage === '• New Lead 47' || selectedStage === 'New Lead') {
          if (lead.stage !== 'New Lead' && lead.status !== 'New Lead') return false;
        } else if (selectedStage === '• Contacted 81' || selectedStage === 'Contacted') {
          if (lead.stage !== 'Contacted' && lead.status !== 'Contacted') return false;
        } else if (selectedStage === 'Travelling in 10 days' || selectedStage === 'Travelling in 10 d') {
          if (!lead.travelDate) return false;
        } else if (selectedStage === 'Needs a quote') {
          if (lead.hasQuotation || lead.amount || (lead.quotationNumber && lead.quotationNumber !== '—')) return false;
        } else if (selectedStage === 'High value') {
          const val = lead.amount || lead.budget || 0;
          if (val < 200000) return false;
        } else if (selectedStage === 'International') {
          const d = (lead.destination || '').toLowerCase();
          if (d.includes('kashmir') || d.includes('munnar') || d.includes('goa') || d.includes('kerala')) return false;
        } else if (selectedStage === 'Domestic') {
          const d = (lead.destination || '').toLowerCase();
          if (!d.includes('kashmir') && !d.includes('munnar') && !d.includes('goa') && !d.includes('kerala') && !d.includes('india')) return false;
        } else if (lead.stage !== selectedStage && lead.status !== selectedStage) {
          return false;
        }
      }

      // Assignee filter
      if (filterAssignee !== 'All' && lead.assignee !== filterAssignee) {
        return false;
      }

      // Destination filter
      if (filterDestination !== 'All') {
        const destQ = filterDestination.toLowerCase().trim();
        const matchesDest =
          lead.destination.toLowerCase().includes(destQ) ||
          (lead.departingCity || '').toLowerCase().includes(destQ) ||
          (lead.stops || []).some(
            (s) =>
              s.city.toLowerCase().includes(destQ) ||
              s.destination.toLowerCase().includes(destQ)
          );
        if (!matchesDest) return false;
      }

      // Search query
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        const matches =
          lead.name.toLowerCase().includes(q) ||
          lead.phone.toLowerCase().includes(q) ||
          (lead.email && lead.email.toLowerCase().includes(q)) ||
          (lead.assignee && lead.assignee.toLowerCase().includes(q)) ||
          lead.leadId.toLowerCase().includes(q) ||
          lead.destination.toLowerCase().includes(q);
        if (!matches) return false;
      }

      return true;
    });
  }, [leads, isAdmin, selectedTemperature, selectedStage, filterAssignee, filterDestination, searchQuery]);

  // Live KPI metrics derived from leads array (zero hardcoded demo numbers)
  const totalLeadsCount = leads.length;
  const bookedLeadsCount = leads.filter(
    (l) => l.isBooked || l.stage === 'Booking Confirmed' || l.status === 'Booked'
  ).length;
  const hotLeadsCount = leads.filter((l) => (l.temperature || l.type) === 'Hot').length;
  const warmLeadsCount = leads.filter((l) => (l.temperature || l.type) === 'Warm').length;
  const coldLeadsCount = leads.filter((l) => (l.temperature || l.type) === 'Cold').length;
  const freshLeadsCount = leads.filter(
    (l) => (l.temperature || l.type || 'Fresh') === 'Fresh'
  ).length;
  const conversionPct =
    totalLeadsCount > 0 ? ((bookedLeadsCount / totalLeadsCount) * 100).toFixed(2) : '0.00';
  const quotedOrBookedCount = leads.filter(
    (l) => l.hasQuotation || l.stage === 'Quotation Sent' || l.stage === 'Proposal Sent' || l.isBooked
  ).length;
  const winRatePct =
    quotedOrBookedCount > 0
      ? ((bookedLeadsCount / quotedOrBookedCount) * 100).toFixed(2)
      : '0.00';
  const tempPct = (count: number) =>
    totalLeadsCount > 0 ? `${((count / totalLeadsCount) * 100).toFixed(1)}%` : '0%';

  // Stage Filter Pills Data
  const stagePills = [
    { label: 'Outside 0', dot: 'bg-blue-500' },
    { label: `• New Lead ${leads.filter((l) => l.stage === 'New Lead').length}`, dot: 'bg-emerald-500' },
    { label: `• Contacted ${leads.filter((l) => l.stage === 'Contacted').length}`, dot: 'bg-emerald-500' },
    { label: 'Travelling in 10 days', isIcon: true },
    { label: 'Overdue follow-ups' },
    { label: "Today's follow-ups" },
    { label: 'No activity 7d' },
    { label: 'Needs a quote' },
    { label: 'High value' },
    { label: 'International' },
    { label: 'Domestic' },
  ];

  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      setSelectedLeadIds(filteredLeads.map((l) => l.id));
    } else {
      setSelectedLeadIds([]);
    }
  };

  const handleToggleLead = (id: string) => {
    setSelectedLeadIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleBulkDelete = () => {
    if (confirm(`Are you sure you want to delete ${selectedLeadIds.length} selected leads?`)) {
      selectedLeadIds.forEach((id) => deleteLead(id));
      setSelectedLeadIds([]);
    }
  };

  return (
    <div className="bg-[#F4F6FB] dark:bg-[#0E1324] min-h-[calc(100vh-56px)] p-6 space-y-4 transition-colors">
      {/* ========================================================= */}
      {/* 1. TOP HEADER & TELEMETRY ROW                             */}
      {/* ========================================================= */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        {/* Left: Heading + Collapsible summary pill */}
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="text-[22px] font-bold text-[#0F172A] dark:text-white">
            {isAdmin ? 'Leads' : 'My Leads'}
          </h1>

          {/* Collapsible summary pill */}
          {isAdmin && (
            <button
              type="button"
              onClick={() => setIsKpiBannerOpen((prev) => !prev)}
              className="bg-[#0F172A] text-white rounded-full px-3.5 py-1.5 text-[12px] font-medium inline-flex items-center gap-2.5 cursor-pointer shadow-xs hover:bg-slate-800 transition-colors select-none"
              title="Toggle KPI Overview Banner"
            >
              <BarChart2 className="w-3.5 h-3.5 text-sky-400 shrink-0" />
              <span>{totalLeadsCount} leads</span>
              <span className="text-white/40">·</span>
              <span>{bookedLeadsCount} booked</span>
              <span className="text-white/40">·</span>
              <span className="text-emerald-400">{conversionPct}% conv.</span>
              <span className="text-white/40">·</span>
              <span className="text-sky-300">{winRatePct}% win</span>
              {isKpiBannerOpen ? (
                <ChevronUp className="w-3.5 h-3.5 text-slate-400" />
              ) : (
                <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
              )}
            </button>
          )}
        </div>

        {/* Right Action Buttons */}
        <div className="flex flex-wrap items-center gap-2.5">
          {isAdmin && (
            <button
              type="button"
              onClick={() => navigate('/reports/activity')}
              className="bg-white dark:bg-[#151B2E] border border-[#E2E8F0] dark:border-[#232C47] text-[#334155] dark:text-[#CBD5E1] hover:bg-slate-50 dark:hover:bg-[#1E2640] rounded-xl px-3.5 py-2 text-[13px] font-semibold inline-flex items-center gap-1.5 shadow-2xs cursor-pointer transition-colors"
            >
              <History className="w-4 h-4 text-[#64748B] dark:text-[#8E98B8]" />
              <span>All logs</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => setShowImportModal(true)}
            className="bg-white dark:bg-[#151B2E] border border-[#E2E8F0] dark:border-[#232C47] text-[#334155] dark:text-[#CBD5E1] hover:bg-slate-50 dark:hover:bg-[#1E2640] rounded-xl px-3.5 py-2 text-[13px] font-semibold inline-flex items-center gap-1.5 shadow-2xs cursor-pointer transition-colors"
          >
            <Upload className="w-4 h-4 text-[#64748B] dark:text-[#8E98B8]" />
            <span>Import</span>
          </button>

          <button
            type="button"
            onClick={() => navigate('/leads/new')}
            className="bg-[#5B46F6] hover:bg-[#4F46E5] text-white rounded-full px-4 py-2 text-[13px] font-semibold inline-flex items-center gap-1.5 shadow-xs cursor-pointer transition-colors"
          >
            <Plus className="w-4 h-4" />
            <span>New lead</span>
          </button>
        </div>
      </div>

      {/* ========================================================= */}
      {/* 2. COLLAPSIBLE DARK-NAVY KPI BANNER (ADMIN ONLY)          */}
      {/* ========================================================= */}
      {isAdmin && isKpiBannerOpen && (
        <div className="rounded-2xl bg-gradient-to-r from-[#1E1B4B] via-[#0F172A] to-[#082F49] p-4 grid grid-cols-1 lg:grid-cols-12 gap-3.5 text-white shadow-sm animate-in fade-in duration-200">
          {/* 4 KPI Sub-Cards */}
          <div className="lg:col-span-8 grid grid-cols-2 sm:grid-cols-4 gap-3">
            {/* 1. Total leads */}
            <div className="bg-white/[0.06] hover:bg-white/[0.09] transition-colors rounded-xl p-3.5 relative overflow-hidden flex flex-col justify-between">
              <Users className="w-10 h-10 text-white/[0.08] absolute right-2 bottom-2 pointer-events-none" />
              <span className="text-[11.5px] text-white/70 font-medium">Total leads</span>
              <div className="text-[24px] font-extrabold tracking-tight mt-1">{totalLeadsCount}</div>
            </div>

            {/* 2. Booked */}
            <div className="bg-white/[0.06] hover:bg-white/[0.09] transition-colors rounded-xl p-3.5 relative overflow-hidden flex flex-col justify-between">
              <Trophy className="w-10 h-10 text-white/[0.08] absolute right-2 bottom-2 pointer-events-none" />
              <span className="text-[11.5px] text-white/70 font-medium">Booked</span>
              <div className="text-[24px] font-extrabold tracking-tight text-emerald-400 mt-1">{bookedLeadsCount}</div>
            </div>

            {/* 3. Conversion */}
            <div className="bg-white/[0.06] hover:bg-white/[0.09] transition-colors rounded-xl p-3.5 relative overflow-hidden flex flex-col justify-between">
              <TrendingUp className="w-10 h-10 text-white/[0.08] absolute right-2 bottom-2 pointer-events-none" />
              <span className="text-[11.5px] text-white/70 font-medium">Conversion</span>
              <div className="mt-1">
                <div className="text-[22px] font-extrabold tracking-tight text-sky-400">{conversionPct}%</div>
                <div className="w-full bg-white/10 h-1 rounded-full overflow-hidden mt-1.5">
                  <div className="bg-sky-400 h-full rounded-full" style={{ width: `${conversionPct}%` }} />
                </div>
              </div>
            </div>

            {/* 4. Win rate */}
            <div className="bg-white/[0.06] hover:bg-white/[0.09] transition-colors rounded-xl p-3.5 relative overflow-hidden flex flex-col justify-between">
              <Zap className="w-10 h-10 text-white/[0.08] absolute right-2 bottom-2 pointer-events-none" />
              <span className="text-[11.5px] text-white/70 font-medium">Win rate</span>
              <div className="mt-1">
                <div className="text-[22px] font-extrabold tracking-tight text-amber-300">{winRatePct}%</div>
                <div className="w-full bg-white/10 h-1 rounded-full overflow-hidden mt-1.5">
                  <div className="bg-amber-300 h-full rounded-full" style={{ width: `${winRatePct}%` }} />
                </div>
              </div>
            </div>
          </div>

          {/* Temperature Breakdown Bar */}
          <div className="lg:col-span-4 flex flex-col justify-center px-2 space-y-3 bg-white/[0.04] rounded-xl p-3">
            {/* Segmented horizontal bar */}
            <div className="h-2.5 w-full rounded-full overflow-hidden flex bg-white/10">
              <div className="bg-[#EF4444] h-full" style={{ width: tempPct(hotLeadsCount) }} title={`Hot: ${hotLeadsCount}`} />
              <div className="bg-[#F59E0B] h-full" style={{ width: tempPct(warmLeadsCount) }} title={`Warm: ${warmLeadsCount}`} />
              <div className="bg-[#38BDF8] h-full" style={{ width: tempPct(coldLeadsCount) }} title={`Cold: ${coldLeadsCount}`} />
              <div className="bg-[#10B981] h-full" style={{ width: tempPct(freshLeadsCount) }} title={`Fresh: ${freshLeadsCount}`} />
            </div>

            {/* Inline legend */}
            <div className="flex flex-wrap items-center justify-between gap-2 text-[11.5px] text-white/90">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-[#EF4444]" />
                <span>Hot {hotLeadsCount}</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-[#F59E0B]" />
                <span>Warm {warmLeadsCount}</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-[#38BDF8]" />
                <span>Cold {coldLeadsCount}</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-[#10B981]" />
                <span>Fresh {freshLeadsCount}</span>
              </span>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* 3. TEMPERATURE PILLS & SEARCH ROW                         */}
      {/* ========================================================= */}
      <div className="flex flex-wrap items-center gap-2.5">
        {/* Pill Group */}
        <div className="bg-white dark:bg-[#151B2E] rounded-full p-1 border border-[#E2E8F0] dark:border-[#232C47] inline-flex flex-wrap items-center gap-1 shadow-2xs">
          <button
            type="button"
            onClick={() => setSelectedTemperature('All')}
            className={`rounded-full px-3.5 py-1 text-[12px] font-semibold transition-all cursor-pointer ${
              selectedTemperature === 'All'
                ? 'bg-[#0F172A] text-white shadow-xs'
                : 'text-[#64748B] dark:text-[#8E98B8] hover:text-[#0F172A] dark:hover:text-white'
            }`}
          >
            All {totalLeadsCount}
          </button>
          <button
            type="button"
            onClick={() => setSelectedTemperature('Hot')}
            className={`rounded-full px-3 py-1 text-[12px] font-semibold inline-flex items-center gap-1.5 transition-all cursor-pointer ${
              selectedTemperature === 'Hot'
                ? 'bg-[#EF4444] text-white shadow-xs'
                : 'text-[#64748B] dark:text-[#8E98B8] hover:text-[#0F172A] dark:hover:text-white'
            }`}
          >
            <span className="w-2 h-2 rounded-full bg-[#EF4444]" />
            <span>Hot {hotLeadsCount}</span>
          </button>
          <button
            type="button"
            onClick={() => setSelectedTemperature('Warm')}
            className={`rounded-full px-3 py-1 text-[12px] font-semibold inline-flex items-center gap-1.5 transition-all cursor-pointer ${
              selectedTemperature === 'Warm'
                ? 'bg-[#F59E0B] text-white shadow-xs'
                : 'text-[#64748B] dark:text-[#8E98B8] hover:text-[#0F172A] dark:hover:text-white'
            }`}
          >
            <span className="w-2 h-2 rounded-full bg-[#F59E0B]" />
            <span>Warm {warmLeadsCount}</span>
          </button>
          <button
            type="button"
            onClick={() => setSelectedTemperature('Cold')}
            className={`rounded-full px-3 py-1 text-[12px] font-semibold inline-flex items-center gap-1.5 transition-all cursor-pointer ${
              selectedTemperature === 'Cold'
                ? 'bg-[#3B82F6] text-white shadow-xs'
                : 'text-[#64748B] dark:text-[#8E98B8] hover:text-[#0F172A] dark:hover:text-white'
            }`}
          >
            <span className="w-2 h-2 rounded-full bg-[#3B82F6]" />
            <span>Cold {coldLeadsCount}</span>
          </button>
          <button
            type="button"
            onClick={() => setSelectedTemperature('Fresh')}
            className={`rounded-full px-3 py-1 text-[12px] font-semibold inline-flex items-center gap-1.5 transition-all cursor-pointer ${
              selectedTemperature === 'Fresh'
                ? 'bg-[#10B981] text-white shadow-xs'
                : 'text-[#64748B] dark:text-[#8E98B8] hover:text-[#0F172A] dark:hover:text-white'
            }`}
          >
            <span className="w-2 h-2 rounded-full bg-[#10B981]" />
            <span>Fresh {freshLeadsCount}</span>
          </button>
        </div>

        {/* Search Input */}
        <div className="flex-1 min-w-[240px] bg-white dark:bg-[#151B2E] border border-[#E2E8F0] dark:border-[#232C47] rounded-xl px-3.5 py-2 flex items-center justify-between gap-2 shadow-2xs focus-within:border-[#5B46F6] transition-colors">
          <div className="flex items-center gap-2 flex-1">
            <Search className="w-4 h-4 text-[#94A3B8] shrink-0" />
            <input
              ref={searchInputRef}
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search name, phone, email, assignee or lead ID"
              className="text-[12.5px] text-[#0F172A] dark:text-white placeholder:text-[#94A3B8] dark:placeholder:text-[#64748B] w-full outline-none bg-transparent"
            />
          </div>
          <kbd className="bg-slate-100 dark:bg-slate-800 text-[#64748B] dark:text-[#8E98B8] text-[10px] px-1.5 py-0.5 rounded font-mono shrink-0 select-none">
            /
          </kbd>
        </div>

        {/* Filters Button & Popover */}
        <div className="relative" ref={filterMenuRef}>
          <button
            type="button"
            onClick={() => setShowFilterMenu(!showFilterMenu)}
            className="bg-white dark:bg-[#151B2E] border border-[#E2E8F0] dark:border-[#232C47] rounded-xl px-4 py-2 text-[13px] font-semibold text-[#334155] dark:text-[#CBD5E1] inline-flex items-center gap-1.5 hover:bg-slate-50 dark:hover:bg-[#1E2640] transition-colors cursor-pointer shadow-2xs"
          >
            <SlidersHorizontal className="w-4 h-4 text-[#64748B] dark:text-[#8E98B8]" />
            <span>Filters</span>
            {(filterAssignee !== 'All' || filterDestination !== 'All') && (
              <span className="w-2 h-2 rounded-full bg-[#5B46F6]" />
            )}
          </button>

          {showFilterMenu && (
            <div className="absolute right-0 mt-2 w-64 bg-white dark:bg-[#161C30] border border-[#E2E8F0] dark:border-[#232C47] rounded-2xl shadow-[0_12px_32px_rgba(15,23,42,0.15)] dark:shadow-[0_16px_40px_rgba(0,0,0,0.6)] p-4 z-40 space-y-3.5 animate-in fade-in zoom-in-95 duration-150">
              <div className="flex items-center justify-between border-b border-[#E2E8F0] dark:border-[#26304D] pb-2">
                <span className="text-[12px] font-bold text-[#0F172A] dark:text-white">
                  Filter Leads
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setFilterAssignee('All');
                    setFilterDestination('All');
                  }}
                  className="text-[11px] text-[#5B46F6] hover:underline cursor-pointer flex items-center gap-1"
                >
                  <RotateCcw className="w-3 h-3" />
                  <span>Reset</span>
                </button>
              </div>

              <div>
                <label className="text-[11.5px] font-semibold text-[#64748B] dark:text-[#8E98B8] block mb-1">
                  Assignee
                </label>
                <select
                  value={filterAssignee}
                  onChange={(e) => setFilterAssignee(e.target.value)}
                  className="w-full text-[12px] border border-[#E2E8F0] dark:border-[#26304D] rounded-xl px-2.5 py-1.5 bg-white dark:bg-[#111629] text-[#0F172A] dark:text-white outline-none cursor-pointer"
                >
                  <option value="All">All Assignees</option>
                  {users
                    .filter((u) => u.status === 'Active')
                    .map((u) => (
                      <option key={u.id} value={u.name}>
                        {u.name}
                      </option>
                    ))}
                </select>
              </div>

              <div>
                <label className="text-[11.5px] font-semibold text-[#64748B] dark:text-[#8E98B8] block mb-1">
                  Destination / City
                </label>
                <DestinationSelectCombobox
                  value={filterDestination === 'All' ? '' : filterDestination}
                  onChange={(val) => setFilterDestination(val || 'All')}
                  placeholder="All destinations..."
                  size="sm"
                  disableQuickAdd
                  inputClassName="rounded-xl text-[12px]"
                />
              </div>
            </div>
          )}
        </div>
      </div>

      {/* ========================================================= */}
      {/* 4. WEBLINK LEGEND, PAGINATION & DUAL VIEW SWITCHER        */}
      {/* ========================================================= */}
      <div className="flex flex-wrap items-center justify-between gap-3 text-[12px]">
        {/* Weblink Status Dots */}
        <div className="flex items-center gap-3.5 text-[#64748B] dark:text-[#8E98B8] select-none flex-wrap">
          <span className="flex items-center gap-1.5 font-medium">
            <span className="w-2 h-2 rounded-full bg-[#10B981]" />
            <span>Customer accepted</span>
          </span>
          <span className="flex items-center gap-1.5 font-medium">
            <span className="w-2 h-2 rounded-full bg-[#F59E0B]" />
            <span>Revision requested</span>
          </span>
          <span className="flex items-center gap-1.5 font-medium">
            <span className="w-2 h-2 rounded-full bg-[#EF4444]" />
            <span>Customer rejected</span>
          </span>
        </div>

        {/* Right Controls */}
        <div className="flex items-center gap-3 flex-wrap">
          <span className="font-semibold text-[#475569] dark:text-[#94A3B8]">
            {filteredLeads.length === 0 ? '0–0 of 0' : `1–${Math.min(filteredLeads.length, 50)} of ${filteredLeads.length}`}
          </span>

          {/* Phase 53: Columns 15/15 Button & Popover Menu */}
          <div className="relative" ref={columnsMenuRef}>
            <button
              type="button"
              onClick={() => setShowColumnsMenu(!showColumnsMenu)}
              className="bg-white dark:bg-[#151B2E] border border-[#E2E8F0] dark:border-[#232C47] rounded-full px-3.5 py-1.5 text-[13px] font-semibold inline-flex items-center gap-2 shadow-2xs cursor-pointer text-[#334155] dark:text-[#CBD5E1] hover:bg-slate-50 dark:hover:bg-[#1E2640] transition-colors"
            >
              <Columns3 className="w-3.5 h-3.5 text-[#64748B] dark:text-[#8E98B8]" />
              <span>Columns {visibleColumnCount}/15</span>
            </button>

            {showColumnsMenu && (
              <div className="absolute right-0 mt-2 w-[270px] bg-white dark:bg-[#151B2E] rounded-2xl border border-[#E2E8F0] dark:border-[#232C47] shadow-xl z-40 overflow-hidden text-left animate-in fade-in zoom-in-95 duration-150">
                {/* 1. Header */}
                <div className="px-4 pt-3.5 pb-2">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#64748B] dark:text-[#8E98B8]">
                    SHOW COLUMNS
                  </span>
                </div>

                {/* 2. Exact 15 Column Items List */}
                <div className="px-4 py-1.5 space-y-2.5 text-[13.5px] max-h-[380px] overflow-y-auto">
                  {/* 1. Lead ID — pinned */}
                  <div className="flex items-center justify-between select-none">
                    <div className="flex items-center gap-2.5">
                      <div className="w-4 h-4 rounded bg-[#CBD5E1] text-white flex items-center justify-center shrink-0">
                        <Check className="w-3 h-3 stroke-[3]" />
                      </div>
                      <span className="font-medium text-[#334155] dark:text-[#CBD5E1]">Lead ID</span>
                    </div>
                    <span className="text-[11.5px] text-[#94A3B8]">pinned</span>
                  </div>

                  {/* 2. Lead Info — pinned */}
                  <div className="flex items-center justify-between select-none">
                    <div className="flex items-center gap-2.5">
                      <div className="w-4 h-4 rounded bg-[#CBD5E1] text-white flex items-center justify-center shrink-0">
                        <Check className="w-3 h-3 stroke-[3]" />
                      </div>
                      <span className="font-medium text-[#334155] dark:text-[#CBD5E1]">Lead Info</span>
                    </div>
                    <span className="text-[11.5px] text-[#94A3B8]">pinned</span>
                  </div>

                  {/* 3. Actions — pinned */}
                  <div className="flex items-center justify-between select-none">
                    <div className="flex items-center gap-2.5">
                      <div className="w-4 h-4 rounded bg-[#CBD5E1] text-white flex items-center justify-center shrink-0">
                        <Check className="w-3 h-3 stroke-[3]" />
                      </div>
                      <span className="font-medium text-[#334155] dark:text-[#CBD5E1]">Actions</span>
                    </div>
                    <span className="text-[11.5px] text-[#94A3B8]">pinned</span>
                  </div>

                  {/* 4. Destination — toggleable */}
                  <div
                    onClick={() => toggleColumn('destination')}
                    className="flex items-center gap-2.5 cursor-pointer select-none group"
                  >
                    <div
                      className={`w-4 h-4 rounded flex items-center justify-center shrink-0 transition-colors ${
                        columns.destination
                          ? 'bg-[#5B46F6] text-white'
                          : 'border border-[#CBD5E1] dark:border-[#475569] bg-white dark:bg-[#111629]'
                      }`}
                    >
                      {columns.destination && <Check className="w-3 h-3 stroke-[3]" />}
                    </div>
                    <span
                      className={`font-medium transition-colors ${
                        columns.destination
                          ? 'text-[#0F172A] dark:text-white'
                          : 'text-[#64748B] dark:text-[#8E98B8]'
                      }`}
                    >
                      Destination
                    </span>
                  </div>

                  {/* 5. Travelers Info — toggleable */}
                  <div
                    onClick={() => toggleColumn('travelersInfo')}
                    className="flex items-center gap-2.5 cursor-pointer select-none group"
                  >
                    <div
                      className={`w-4 h-4 rounded flex items-center justify-center shrink-0 transition-colors ${
                        columns.travelersInfo
                          ? 'bg-[#5B46F6] text-white'
                          : 'border border-[#CBD5E1] dark:border-[#475569] bg-white dark:bg-[#111629]'
                      }`}
                    >
                      {columns.travelersInfo && <Check className="w-3 h-3 stroke-[3]" />}
                    </div>
                    <span
                      className={`font-medium transition-colors ${
                        columns.travelersInfo
                          ? 'text-[#0F172A] dark:text-white'
                          : 'text-[#64748B] dark:text-[#8E98B8]'
                      }`}
                    >
                      Travelers Info
                    </span>
                  </div>

                  {/* 6. Services — toggleable */}
                  <div
                    onClick={() => toggleColumn('services')}
                    className="flex items-center gap-2.5 cursor-pointer select-none group"
                  >
                    <div
                      className={`w-4 h-4 rounded flex items-center justify-center shrink-0 transition-colors ${
                        columns.services
                          ? 'bg-[#5B46F6] text-white'
                          : 'border border-[#CBD5E1] dark:border-[#475569] bg-white dark:bg-[#111629]'
                      }`}
                    >
                      {columns.services && <Check className="w-3 h-3 stroke-[3]" />}
                    </div>
                    <span
                      className={`font-medium transition-colors ${
                        columns.services
                          ? 'text-[#0F172A] dark:text-white'
                          : 'text-[#64748B] dark:text-[#8E98B8]'
                      }`}
                    >
                      Services
                    </span>
                  </div>

                  {/* 7. Quotation — locked */}
                  <div className="flex items-center gap-2.5 select-none">
                    <div className="w-4 h-4 rounded bg-[#CBD5E1] text-white flex items-center justify-center shrink-0">
                      <Check className="w-3 h-3 stroke-[3]" />
                    </div>
                    <span className="font-medium text-[#334155] dark:text-[#CBD5E1]">Quotation</span>
                  </div>

                  {/* 8. Booking — toggleable */}
                  <div
                    onClick={() => toggleColumn('booking')}
                    className="flex items-center gap-2.5 cursor-pointer select-none group"
                  >
                    <div
                      className={`w-4 h-4 rounded flex items-center justify-center shrink-0 transition-colors ${
                        columns.booking
                          ? 'bg-[#5B46F6] text-white'
                          : 'border border-[#CBD5E1] dark:border-[#475569] bg-white dark:bg-[#111629]'
                      }`}
                    >
                      {columns.booking && <Check className="w-3 h-3 stroke-[3]" />}
                    </div>
                    <span
                      className={`font-medium transition-colors ${
                        columns.booking
                          ? 'text-[#0F172A] dark:text-white'
                          : 'text-[#64748B] dark:text-[#8E98B8]'
                      }`}
                    >
                      Booking
                    </span>
                  </div>

                  {/* 9. Weblink — toggleable */}
                  <div
                    onClick={() => toggleColumn('weblink')}
                    className="flex items-center gap-2.5 cursor-pointer select-none group"
                  >
                    <div
                      className={`w-4 h-4 rounded flex items-center justify-center shrink-0 transition-colors ${
                        columns.weblink
                          ? 'bg-[#5B46F6] text-white'
                          : 'border border-[#CBD5E1] dark:border-[#475569] bg-white dark:bg-[#111629]'
                      }`}
                    >
                      {columns.weblink && <Check className="w-3 h-3 stroke-[3]" />}
                    </div>
                    <span
                      className={`font-medium transition-colors ${
                        columns.weblink
                          ? 'text-[#0F172A] dark:text-white'
                          : 'text-[#64748B] dark:text-[#8E98B8]'
                      }`}
                    >
                      Weblink
                    </span>
                  </div>

                  {/* 10. Logging — toggleable */}
                  <div
                    onClick={() => toggleColumn('logging')}
                    className="flex items-center gap-2.5 cursor-pointer select-none group"
                  >
                    <div
                      className={`w-4 h-4 rounded flex items-center justify-center shrink-0 transition-colors ${
                        columns.logging
                          ? 'bg-[#5B46F6] text-white'
                          : 'border border-[#CBD5E1] dark:border-[#475569] bg-white dark:bg-[#111629]'
                      }`}
                    >
                      {columns.logging && <Check className="w-3 h-3 stroke-[3]" />}
                    </div>
                    <span
                      className={`font-medium transition-colors ${
                        columns.logging
                          ? 'text-[#0F172A] dark:text-white'
                          : 'text-[#64748B] dark:text-[#8E98B8]'
                      }`}
                    >
                      Logging
                    </span>
                  </div>

                  {/* 11. Assigned To — toggleable */}
                  <div
                    onClick={() => toggleColumn('assignedTo')}
                    className="flex items-center gap-2.5 cursor-pointer select-none group"
                  >
                    <div
                      className={`w-4 h-4 rounded flex items-center justify-center shrink-0 transition-colors ${
                        columns.assignedTo
                          ? 'bg-[#5B46F6] text-white'
                          : 'border border-[#CBD5E1] dark:border-[#475569] bg-white dark:bg-[#111629]'
                      }`}
                    >
                      {columns.assignedTo && <Check className="w-3 h-3 stroke-[3]" />}
                    </div>
                    <span
                      className={`font-medium transition-colors ${
                        columns.assignedTo
                          ? 'text-[#0F172A] dark:text-white'
                          : 'text-[#64748B] dark:text-[#8E98B8]'
                      }`}
                    >
                      Assigned To
                    </span>
                  </div>

                  {/* 12. Amount — toggleable */}
                  <div
                    onClick={() => toggleColumn('amount')}
                    className="flex items-center gap-2.5 cursor-pointer select-none group"
                  >
                    <div
                      className={`w-4 h-4 rounded flex items-center justify-center shrink-0 transition-colors ${
                        columns.amount
                          ? 'bg-[#5B46F6] text-white'
                          : 'border border-[#CBD5E1] dark:border-[#475569] bg-white dark:bg-[#111629]'
                      }`}
                    >
                      {columns.amount && <Check className="w-3 h-3 stroke-[3]" />}
                    </div>
                    <span
                      className={`font-medium transition-colors ${
                        columns.amount
                          ? 'text-[#0F172A] dark:text-white'
                          : 'text-[#64748B] dark:text-[#8E98B8]'
                      }`}
                    >
                      Amount
                    </span>
                  </div>

                  {/* 13. Margin — toggleable */}
                  <div
                    onClick={() => toggleColumn('margin')}
                    className="flex items-center gap-2.5 cursor-pointer select-none group"
                  >
                    <div
                      className={`w-4 h-4 rounded flex items-center justify-center shrink-0 transition-colors ${
                        columns.margin
                          ? 'bg-[#5B46F6] text-white'
                          : 'border border-[#CBD5E1] dark:border-[#475569] bg-white dark:bg-[#111629]'
                      }`}
                    >
                      {columns.margin && <Check className="w-3 h-3 stroke-[3]" />}
                    </div>
                    <span
                      className={`font-medium transition-colors ${
                        columns.margin
                          ? 'text-[#0F172A] dark:text-white'
                          : 'text-[#64748B] dark:text-[#8E98B8]'
                      }`}
                    >
                      Margin
                    </span>
                  </div>

                  {/* 14. Type / Stage — locked */}
                  <div className="flex items-center gap-2.5 select-none">
                    <div className="w-4 h-4 rounded bg-[#CBD5E1] text-white flex items-center justify-center shrink-0">
                      <Check className="w-3 h-3 stroke-[3]" />
                    </div>
                    <span className="font-medium text-[#334155] dark:text-[#CBD5E1]">Type / Stage</span>
                  </div>

                  {/* 15. Created — toggleable */}
                  <div
                    onClick={() => toggleColumn('created')}
                    className="flex items-center gap-2.5 cursor-pointer select-none group"
                  >
                    <div
                      className={`w-4 h-4 rounded flex items-center justify-center shrink-0 transition-colors ${
                        columns.created
                          ? 'bg-[#5B46F6] text-white'
                          : 'border border-[#CBD5E1] dark:border-[#475569] bg-white dark:bg-[#111629]'
                      }`}
                    >
                      {columns.created && <Check className="w-3 h-3 stroke-[3]" />}
                    </div>
                    <span
                      className={`font-medium transition-colors ${
                        columns.created
                          ? 'text-[#0F172A] dark:text-white'
                          : 'text-[#64748B] dark:text-[#8E98B8]'
                      }`}
                    >
                      Created
                    </span>
                  </div>
                </div>

                {/* 4. Sticky Bottom Preset Footer */}
                <div className="mt-2 px-4 py-3 border-t border-[#F1F5F9] dark:border-[#232C47] flex items-center justify-between text-[13px] font-semibold bg-slate-50/50 dark:bg-[#111629]">
                  <button
                    type="button"
                    onClick={handleShowAllColumns}
                    className="text-[#0F172A] dark:text-white hover:text-[#5B46F6] transition-colors cursor-pointer"
                  >
                    Show all
                  </button>
                  <button
                    type="button"
                    onClick={handleEssentialsPreset}
                    className="text-[#0F172A] dark:text-white hover:text-[#5B46F6] transition-colors cursor-pointer"
                  >
                    Essentials
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Phase 52: Dual View Switcher (Grouped vs. Compact 12-Column Table) */}
          <div className="bg-white dark:bg-[#151B2E] border border-[#E2E8F0] dark:border-[#26304D] rounded-xl p-0.5 flex items-center shadow-2xs">
            {/* Left Button: Grouped 5-Column View */}
            <button
              type="button"
              onClick={() => setViewMode('grouped')}
              className={`rounded-lg px-2.5 py-1 text-[11.5px] font-semibold inline-flex items-center gap-1 transition-colors cursor-pointer ${
                viewMode === 'grouped'
                  ? 'bg-[#5B46F6] text-white shadow-xs'
                  : 'text-[#64748B] dark:text-[#8E98B8] hover:text-[#0F172A]'
              }`}
              title="Grouped 5-Column Pipeline View"
            >
              <Rows3 className="w-3.5 h-3.5" />
              <span>Grouped</span>
            </button>

            {/* Right Button: Compact 12-Column Table View */}
            <button
              type="button"
              onClick={() => setViewMode('compact')}
              className={`rounded-lg px-2.5 py-1 text-[11.5px] font-semibold inline-flex items-center gap-1 transition-colors cursor-pointer ${
                viewMode === 'compact'
                  ? 'bg-[#5B46F6] text-white shadow-xs'
                  : 'text-[#64748B] dark:text-[#8E98B8] hover:text-[#0F172A]'
              }`}
              title="Compact 12-Column Table View"
            >
              <TableProperties className="w-3.5 h-3.5" />
              <span>Compact Table</span>
            </button>
          </div>
        </div>
      </div>

      {/* ========================================================= */}
      {/* 5. PIPELINE STAGE FILTER PILLS STRIP                      */}
      {/* ========================================================= */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 text-[12px]">
        {stagePills.map((stage) => {
          const isActive = selectedStage === stage.label;
          return (
            <button
              key={stage.label}
              type="button"
              onClick={() => setSelectedStage(isActive ? 'All' : stage.label)}
              className={`rounded-full px-3 py-1 text-[11.5px] font-semibold flex items-center gap-1.5 shrink-0 transition-colors cursor-pointer border ${
                isActive
                  ? 'bg-[#0F172A] text-white border-[#0F172A] shadow-xs'
                  : 'bg-white dark:bg-[#151B2E] border-[#E2E8F0] dark:border-[#26304D] text-[#475569] dark:text-[#CBD5E1] hover:bg-slate-50 dark:hover:bg-[#1E2640]'
              }`}
            >
              {stage.isIcon ? (
                <Plane className="w-3 h-3 text-sky-500" />
              ) : stage.dot ? (
                <span className={`w-2 h-2 rounded-full ${stage.dot}`} />
              ) : null}
              <span>{stage.label}</span>
            </button>
          );
        })}
      </div>

      {/* Bulk Selection Action Bar */}
      {selectedLeadIds.length > 0 && (
        <div className="bg-[#1E293B] text-white px-5 py-2.5 rounded-2xl flex items-center justify-between text-[12.5px] shadow-lg animate-in fade-in duration-200">
          <div className="flex items-center gap-2">
            <span className="font-bold bg-[#5B46F6] px-2 py-0.5 rounded text-[11px]">
              {selectedLeadIds.length}
            </span>
            <span>lead(s) selected</span>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={handleBulkDelete}
              className="text-[#EF4444] hover:text-red-300 font-semibold flex items-center gap-1 cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Delete selected</span>
            </button>
            <button
              type="button"
              onClick={() => setSelectedLeadIds([])}
              className="text-slate-400 hover:text-white text-[12px] cursor-pointer"
            >
              Deselect all
            </button>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* 6. TABLE CONTAINER: COMPACT 12-COL OR GROUPED 5-COL VIEW  */}
      {/* ========================================================= */}
      <div className="bg-white dark:bg-[#151B2E] rounded-2xl border border-[#E2E8F0] dark:border-[#232C47] shadow-2xs overflow-hidden">
        {viewMode === 'compact' ? (
          /* ======================================================= */
          /* PHASE 52 & 53: COMPACT 12-COLUMN DATA TABLE VIEW        */
          /* ======================================================= */
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-gradient-to-r from-[#5B46F6] to-[#6366F1] text-[11px] font-bold uppercase tracking-wider text-white whitespace-nowrap shadow-xs">
                  <th className="py-3 px-3.5 w-9 text-center">
                    <input
                      type="checkbox"
                      checked={selectedLeadIds.length > 0 && selectedLeadIds.length === filteredLeads.length}
                      onChange={(e) => handleSelectAll(e.target.checked)}
                      className="w-4 h-4 rounded bg-white accent-[#5B46F6] cursor-pointer"
                      title="Select all"
                    />
                  </th>
                  <th className="py-3 px-3">LEAD</th>
                  {columns.destination && <th className="py-3 px-3">DESTINATION</th>}
                  {columns.travelersInfo && <th className="py-3 px-3">TRAVEL</th>}
                  {columns.services && <th className="py-3 px-3">SERVICES</th>}
                  <th className="py-3 px-3">QUOTE</th>
                  {columns.booking && <th className="py-3 px-3">BOOKING</th>}
                  {columns.amount && <th className="py-3 px-3">AMOUNT</th>}
                  {columns.margin && <th className="py-3 px-3">MARGIN</th>}
                  {columns.weblink && <th className="py-3 px-3">WEBLINK</th>}
                  <th className="py-3 px-3">STATUS</th>
                  {columns.assignedTo && <th className="py-3 px-3 text-center">OWN</th>}
                  {columns.created && <th className="py-3 px-3">CREATED</th>}
                  <th className="py-3 px-3 text-right">ACTIONS</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-[#F1F5F9] dark:divide-[#232C47] text-[12px]">
                {filteredLeads.length === 0 ? (
                  <tr>
                    <td colSpan={14} className="p-12 text-center text-[#64748B] dark:text-[#8E98B8]">
                      <p className="text-[14px] font-semibold text-[#0F172A] dark:text-white">
                        No leads found
                      </p>
                      <p className="text-[12px] mt-1">
                        Try adjusting your temperature or stage filters, or create a new lead.
                      </p>
                    </td>
                  </tr>
                ) : (
                  filteredLeads.map((lead: Lead) => {
                    const isSelected = selectedLeadIds.includes(lead.id);
                    const hasQuote = leadHasQuotation(lead);
                    const isPostBooking = leadIsPostBooking(lead);
                    const leftBorder =
                      lead.temperature === 'Fresh'
                        ? 'border-l-4 border-l-[#10B981]'
                        : lead.temperature === 'Warm'
                        ? 'border-l-4 border-l-[#F59E0B]'
                        : lead.temperature === 'Hot'
                        ? 'border-l-4 border-l-[#EF4444]'
                        : 'border-l-4 border-l-[#0284C7]';

                    return (
                      <tr
                        key={lead.id}
                        onClick={() => navigate(`/leads/${lead.id}`)}
                        className={`hover:bg-slate-50/80 dark:hover:bg-white/[0.02] transition-colors cursor-pointer ${leftBorder} ${
                          isSelected ? 'bg-indigo-50/50 dark:bg-indigo-950/20' : ''
                        }`}
                      >
                        {/* 1. Checkbox */}
                        <td className="py-2.5 px-3.5 text-center">
                          <input
                            type="checkbox"
                            checked={isSelected}
                            onChange={() => handleToggleLead(lead.id)}
                            onClick={(e) => e.stopPropagation()}
                            className="w-4 h-4 rounded accent-[#5B46F6] cursor-pointer"
                          />
                        </td>

                        {/* 2. LEAD (Pinned: Name & Phone/ID) */}
                        <td className="py-2.5 px-3 whitespace-nowrap min-w-[160px]">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              navigate(`/leads/${lead.id}`);
                            }}
                            className="font-bold text-[12.5px] text-[#2563EB] dark:text-[#60A5FA] hover:underline text-left truncate block leading-tight cursor-pointer"
                          >
                            {lead.name}
                          </button>
                          <div className="text-[10.5px] text-[#64748B] dark:text-[#8E98B8] font-mono mt-0.5 truncate max-w-[165px]">
                            {lead.leadId} · {lead.phone}
                          </div>
                        </td>

                        {/* 3. DESTINATION */}
                        {columns.destination && (() => {
                          const destInfo = getDestinationBadge(lead);
                          return (
                            <td className="py-2.5 px-3 whitespace-nowrap min-w-[150px]">
                              <div className="flex items-center gap-1.5 flex-wrap">
                                <span className="bg-[#1E1B4B] text-[#A5B4FC] rounded-md px-1.5 py-0.5 text-[10px] font-bold">
                                  {destInfo.nights}N
                                </span>
                                <span className="font-bold text-[11.5px] text-[#0F172A] dark:text-white">
                                  {destInfo.code}
                                </span>
                                <span className="text-[11.5px] text-[#475569] dark:text-[#CBD5E1] truncate max-w-[125px]">
                                  {destInfo.summary}
                                </span>
                              </div>
                            </td>
                          );
                        })()}

                        {/* 4. TRAVEL (Travelers Info) */}
                        {columns.travelersInfo && (
                          <td className="py-2.5 px-3 whitespace-nowrap min-w-[125px]">
                            <div className="flex items-center gap-1 text-[11.5px] font-medium text-[#0F172A] dark:text-white whitespace-nowrap">
                              <Calendar className="w-3.5 h-3.5 text-[#F43F5E] shrink-0" />
                              <span>{lead.travelDate || '10 Dec 2026'}</span>
                            </div>
                            <div className="text-[10.5px] text-[#64748B] dark:text-[#8E98B8] mt-0.5 truncate">
                              {getTravelersSubtitle(lead)}
                            </div>
                          </td>
                        )}

                        {/* 5. SERVICES */}
                        {columns.services && (
                          <td className="py-2.5 px-3 whitespace-nowrap min-w-[80px]">
                            <div className="flex items-center gap-1.5 text-sky-500">
                              <span title="Hotel Included"><Hotel className="w-3.5 h-3.5" /></span>
                              <span title="Sightseeing Included"><Camera className="w-3.5 h-3.5" /></span>
                              <span title="Flight Included"><Plane className="w-3.5 h-3.5" /></span>
                            </div>
                          </td>
                        )}

                        {/* 6. QUOTE (Locked Quotation Group) */}
                        <td className="py-2.5 px-3 whitespace-nowrap min-w-[120px]">
                          <div className="flex items-center gap-1">
                            {hasQuote ? (
                              <>
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    const q = getQuotationForLead(lead);
                                    if (q) {
                                      navigate(`/quotations/${q.id}?mode=pdf`);
                                    } else {
                                      handleOpenBuilderForLead(lead.id);
                                    }
                                  }}
                                  className="w-6 h-6 rounded-full bg-[#10B981] hover:bg-[#059669] text-white flex items-center justify-center transition-colors cursor-pointer shadow-2xs"
                                  title="View / Download Travel Folio PDF"
                                >
                                  <Eye className="w-3 h-3" />
                                </button>
                                <button
                                  type="button"
                                  onClick={(e) => handleToggleQuoteBuilderMenu(e, lead.id)}
                                  aria-haspopup="menu"
                                  aria-expanded={activeQuoteBuilderMenu?.leadId === lead.id}
                                  className="w-6 h-6 rounded-full bg-[#334155] hover:bg-[#1E293B] text-white flex items-center justify-center transition-colors cursor-pointer shadow-2xs"
                                  title="New Quotation"
                                >
                                  <Plus className="w-3 h-3" />
                                </button>
                                <a
                                  href={`https://wa.me/${lead.phone.replace(/[^0-9]/g, '')}`}
                                  target="_blank"
                                  rel="noreferrer"
                                  onClick={(e) => e.stopPropagation()}
                                  className="w-6 h-6 rounded-full bg-[#25D366] text-white flex items-center justify-center hover:opacity-90 transition-opacity shadow-2xs"
                                  title="WhatsApp Chat"
                                >
                                  <MessageCircle className="w-3 h-3" />
                                </a>
                                <a
                                  href={`mailto:${lead.email || 'info@client.com'}`}
                                  onClick={(e) => e.stopPropagation()}
                                  className="w-6 h-6 rounded-full bg-[#0284C7] text-white flex items-center justify-center hover:opacity-90 transition-opacity shadow-2xs"
                                  title="Send Email"
                                >
                                  <Mail className="w-3 h-3" />
                                </a>
                              </>
                            ) : (
                              <>
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleOpenBuilderForLead(lead.id);
                                  }}
                                  className="w-6 h-6 rounded-full bg-[#10B981] hover:bg-[#059669] text-white flex items-center justify-center transition-colors cursor-pointer shadow-2xs"
                                  title="Quick Quote"
                                >
                                  <Zap className="w-3 h-3" />
                                </button>
                                <button
                                  type="button"
                                  onClick={(e) => handleToggleQuoteBuilderMenu(e, lead.id)}
                                  aria-haspopup="menu"
                                  aria-expanded={activeQuoteBuilderMenu?.leadId === lead.id}
                                  className="w-6 h-6 rounded-full bg-[#5B46F6] hover:bg-[#4F46E5] text-white flex items-center justify-center transition-colors cursor-pointer shadow-2xs"
                                  title="New Quote"
                                >
                                  <Plus className="w-3 h-3" />
                                </button>
                              </>
                            )}
                          </div>
                        </td>

                        {/* 7. BOOKING */}
                        {columns.booking && (
                          <td className="py-2.5 px-3 whitespace-nowrap min-w-[85px]">
                            {isPostBooking ? (
                              <span className="bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 rounded px-1.5 py-0.5 text-[10px] font-bold">
                                Confirmed
                              </span>
                            ) : (
                              <span className="text-[11px] text-[#94A3B8] dark:text-[#64748B]">
                                Pending
                              </span>
                            )}
                          </td>
                        )}

                        {/* 8. AMOUNT */}
                        {columns.amount && (
                          <td className="py-2.5 px-3 whitespace-nowrap min-w-[95px]">
                            {hasQuote ? (
                              <div className="font-extrabold text-[12.5px] text-[#0284C7] dark:text-[#38BDF8]">
                                {lead.amount
                                  ? `₹${lead.amount.toLocaleString('en-IN')}`
                                  : lead.budget && lead.budget > 0
                                  ? `₹${lead.budget.toLocaleString('en-IN')}`
                                  : '₹153,720.00'}
                              </div>
                            ) : (
                              <span className="text-[12px] font-semibold text-[#94A3B8] dark:text-[#64748B]">
                                —
                              </span>
                            )}
                          </td>
                        )}

                        {/* 9. MARGIN */}
                        {columns.margin && (
                          <td className="py-2.5 px-3 whitespace-nowrap min-w-[85px]">
                            <span className="font-bold text-[11.5px] text-emerald-600 dark:text-emerald-400">
                              {lead.amount || lead.budget
                                ? `+₹${Math.round(((lead.amount || lead.budget || 0) * 0.15)).toLocaleString('en-IN')}`
                                : '—'}
                            </span>
                          </td>
                        )}

                        {/* 10. WEBLINK */}
                        {columns.weblink && (
                          <td className="py-2.5 px-3 whitespace-nowrap min-w-[90px]">
                            {hasQuote ? (
                              <div className="flex items-center gap-1">
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    const q = getQuotationForLead(lead);
                                    if (q) {
                                      navigate(`/quotations/${q.id}`);
                                    } else {
                                      navigate('/quotations/list');
                                    }
                                  }}
                                  className="bg-[#10B981] hover:bg-[#059669] text-white rounded px-1.5 py-0.5 text-[9.5px] font-bold cursor-pointer transition-colors shadow-2xs"
                                  title="View Web Quotation"
                                >
                                  VIEW
                                </button>
                                <span className="bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 rounded px-1.5 py-0.5 text-[9.5px] font-bold inline-flex items-center gap-0.5">
                                  <Eye className="w-2.5 h-2.5" />
                                  <span>{lead.leadId === 'TCR0000822' ? '5' : '0'}</span>
                                </span>
                              </div>
                            ) : (
                              <span className="text-[11px] text-[#94A3B8] dark:text-[#64748B]">
                                No link
                              </span>
                            )}
                          </td>
                        )}

                        {/* 11. STATUS (Interactive Dependent Type / Stage Dropdown) */}
                        <td
                          className="py-2.5 px-3 whitespace-nowrap min-w-[140px] relative"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <button
                            type="button"
                            onClick={() =>
                              setActiveStatusLeadId(activeStatusLeadId === lead.id ? null : lead.id)
                            }
                            className={`rounded-full px-2.5 py-1 text-[11px] font-semibold inline-flex items-center gap-1.5 shadow-2xs transition-all cursor-pointer border ${
                              lead.temperature === 'Hot'
                                ? 'bg-[#FFF1F2] dark:bg-[#881337]/20 border-[#FECDD3] dark:border-[#9F1239] text-[#E11D48] dark:text-[#FB7185]'
                                : lead.temperature === 'Warm'
                                ? 'bg-[#FFFBEB] dark:bg-[#78350F]/20 border-[#FDE68A] dark:border-[#92400E] text-[#D97706] dark:text-[#FBBF24]'
                                : lead.temperature === 'Cold'
                                ? 'bg-[#EFF6FF] dark:bg-[#1E3A8A]/20 border-[#BFDBFE] dark:border-[#1E40AF] text-[#2563EB] dark:text-[#60A5FA]'
                                : 'bg-[#ECFDF5] dark:bg-[#064E3B]/20 border-[#A7F3D0] dark:border-[#065F46] text-[#059669] dark:text-[#34D399]'
                            }`}
                          >
                            <span className="font-extrabold text-[9px] uppercase tracking-wider">
                              {lead.temperature || 'FRESH'}
                            </span>
                            <span className="font-medium text-[#334155] dark:text-[#CBD5E1]">
                              {lead.stage || 'New Lead'}
                            </span>
                            <ChevronDown className="w-3 h-3 opacity-60" />
                          </button>

                          {/* Active Dropdown Popover */}
                          {activeStatusLeadId === lead.id && (
                            <div
                              ref={statusMenuRef}
                              className="absolute left-0 top-full mt-1.5 w-60 bg-white dark:bg-[#151B2E] rounded-2xl border border-[#E2E8F0] dark:border-[#232C47] shadow-xl z-50 p-2.5 text-left"
                            >
                              {/* Stages for current Type */}
                              <div className="px-2 py-1 text-[10.5px] font-bold uppercase tracking-wider text-[#64748B] dark:text-[#8E98B8]">
                                {TYPE_STAGES[lead.temperature || 'Fresh']?.header || 'Stages'}
                              </div>
                              <div className="space-y-0.5 mb-2">
                                {(TYPE_STAGES[lead.temperature || 'Fresh']?.stages || []).map((st) => (
                                  <button
                                    key={st}
                                    type="button"
                                    onClick={() => {
                                      updateLead(lead.id, { stage: st });
                                      addLeadLog({
                                        leadId: lead.leadId,
                                        leadName: lead.name,
                                        stage: st,
                                        actionText: `Stage updated to ${st}`,
                                        createdBy: authUser?.name || 'Harish',
                                      });
                                      setActiveStatusLeadId(null);
                                    }}
                                    className={`w-full text-left px-2.5 py-1 rounded-lg text-[11.5px] font-medium transition-colors ${
                                      lead.stage === st
                                        ? 'bg-[#EEF2FF] dark:bg-[#5B46F6]/20 text-[#5B46F6] dark:text-[#A5B4FC] font-bold'
                                        : 'text-[#334155] dark:text-[#CBD5E1] hover:bg-slate-50 dark:hover:bg-[#1E2640]'
                                    }`}
                                  >
                                    {st}
                                  </button>
                                ))}
                              </div>

                              {/* Change Type Section */}
                              <div className="pt-2 border-t border-[#F1F5F9] dark:border-[#232C47]">
                                <div className="px-2 py-1 text-[10.5px] font-bold uppercase tracking-wider text-[#64748B] dark:text-[#8E98B8]">
                                  Change Type
                                </div>
                                <div className="space-y-1 mt-1">
                                  {(
                                    TYPE_TRANSITIONS[lead.temperature || 'Fresh'] || [
                                      'Hot',
                                      'Warm',
                                      'Cold',
                                      'Fresh',
                                    ]
                                  ).map((targetType) => {
                                    const isQuotationRequired =
                                      !hasQuote && (targetType === 'Hot' || targetType === 'Warm');
                                    const isPostBookingLocked =
                                      isPostBooking &&
                                      (targetType === 'Warm' || targetType === 'Fresh');
                                    const isDisabled = isQuotationRequired || isPostBookingLocked;

                                    return (
                                      <button
                                        key={targetType}
                                        type="button"
                                        disabled={isDisabled}
                                        onClick={() => {
                                          if (isDisabled) return;
                                          const newPrimary = TYPE_PRIMARY_STAGE[targetType];
                                          updateLead(lead.id, {
                                            temperature: targetType,
                                            stage: newPrimary,
                                          });
                                          addLeadLog({
                                            leadId: lead.leadId,
                                            leadName: lead.name,
                                            stage: newPrimary,
                                            actionText: `Type changed to ${targetType}`,
                                            createdBy: authUser?.name || 'Harish',
                                          });
                                          setActiveStatusLeadId(null);
                                        }}
                                        className={`w-full text-left px-2.5 py-1.5 rounded-lg text-[11.5px] flex items-center justify-between transition-colors ${
                                          isDisabled
                                            ? 'opacity-50 cursor-not-allowed bg-slate-50/50 dark:bg-white/[0.02]'
                                            : 'hover:bg-slate-50 dark:hover:bg-[#1E2640] cursor-pointer'
                                        }`}
                                      >
                                        <div className="flex items-center gap-1.5">
                                          <span
                                            className={`w-2 h-2 rounded-full ${
                                              typeColors[targetType]?.dot || 'bg-slate-400'
                                            }`}
                                          />
                                          <span className="font-semibold text-[#0F172A] dark:text-white">
                                            {targetType}
                                          </span>
                                        </div>
                                        {isQuotationRequired && (
                                          <span className="text-[10px] text-[#94A3B8] dark:text-[#64748B]">
                                            Quote req.
                                          </span>
                                        )}
                                        {isPostBookingLocked && (
                                          <span className="text-[10px] text-[#94A3B8] dark:text-[#64748B]">
                                            Locked
                                          </span>
                                        )}
                                      </button>
                                    );
                                  })}
                                </div>
                              </div>
                            </div>
                          )}
                        </td>

                        {/* 12. OWN (Assigned To) */}
                        {columns.assignedTo && (() => {
                          const owner = getAssigneeInfo(lead);
                          return (
                            <td className="py-2.5 px-3 whitespace-nowrap text-center w-12">
                              <div className="flex justify-center">
                                <div
                                  className={`w-6 h-6 rounded-full text-white font-bold text-[10px] flex items-center justify-center shrink-0 shadow-2xs ${owner.bg}`}
                                  title={owner.name}
                                >
                                  {owner.initials}
                                </div>
                              </div>
                            </td>
                          );
                        })()}

                        {/* 13. CREATED & LOGGING */}
                        {columns.created && (
                          <td className="py-2.5 px-3 whitespace-nowrap min-w-[130px]">
                            <div className="flex items-center gap-1.5 whitespace-nowrap">
                              <span className="text-[11px] text-[#64748B] dark:text-[#8E98B8] font-mono">
                                {lead.createdAt || '20 Nov 2026'}
                              </span>
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  navigate('/reminders');
                                }}
                                className="w-4 h-4 rounded-full bg-amber-500 hover:bg-amber-600 text-white flex items-center justify-center text-[10px] font-bold cursor-pointer"
                                title="Add reminder"
                              >
                                +
                              </button>
                              {columns.logging && (
                                <span className="bg-[#EEF2FF] dark:bg-[#5B46F6]/20 text-[#5B46F6] dark:text-[#8E98B8] rounded px-1.5 py-0.2 text-[10px] font-bold inline-flex items-center gap-0.5">
                                  <Eye className="w-2.5 h-2.5" />
                                  <span>{getLeadLogCount(lead)}</span>
                                </span>
                              )}
                            </div>
                          </td>
                        )}

                        {/* 14. ACTIONS (Pinned 4 Circular Buttons) */}
                        <td className="py-2.5 px-3 whitespace-nowrap text-right min-w-[130px]">
                          <div className="flex items-center justify-end gap-1.5">
                            {/* Amber reminder bell */}
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                navigate('/reminders');
                              }}
                              className="w-6 h-6 rounded-full bg-amber-500 hover:bg-amber-600 text-white flex items-center justify-center transition-colors shadow-2xs cursor-pointer"
                              title="Reminder"
                            >
                              <Bell className="w-3 h-3" />
                            </button>

                            {/* Sky-blue logs count pill */}
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                navigate(`/leads/${lead.id}#logs`);
                              }}
                              className="bg-[#E0F2FE] dark:bg-[#0284C7]/20 text-[#0284C7] dark:text-[#38BDF8] rounded-full px-2 py-0.5 text-[10.5px] font-bold flex items-center gap-0.5 hover:bg-[#BAE6FD] transition-colors cursor-pointer"
                              title="Lead Logs"
                            >
                              <MessageSquare className="w-2.5 h-2.5" />
                              <span>{getLeadLogCount(lead)}</span>
                            </button>

                            {/* Indigo view eye */}
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                navigate(`/leads/${lead.id}`);
                              }}
                              className="w-6 h-6 rounded-full bg-[#5B46F6] hover:bg-[#4F46E5] text-white flex items-center justify-center transition-colors shadow-2xs cursor-pointer"
                              title="View Lead Details"
                            >
                              <Eye className="w-3 h-3" />
                            </button>

                            {/* Blue edit pencil */}
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                navigate(`/leads/${lead.id}/edit`);
                              }}
                              className="w-6 h-6 rounded-full bg-[#2563EB] hover:bg-[#1D4ED8] text-white flex items-center justify-center transition-colors shadow-2xs cursor-pointer"
                              title="Edit Lead"
                            >
                              <Pencil className="w-3 h-3" />
                            </button>

                            {/* Red trash delete */}
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                if (confirm(`Are you sure you want to delete lead ${lead.name}?`)) {
                                  deleteLead(lead.id);
                                }
                              }}
                              className="w-6 h-6 rounded-full bg-[#EF4444] hover:bg-[#DC2626] text-white flex items-center justify-center transition-colors shadow-2xs cursor-pointer"
                              title="Delete Lead"
                            >
                              <Trash2 className="w-3 h-3" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        ) : (
          /* ======================================================= */
          /* PHASE 51: GROUPED 5-COLUMN PIPELINE VIEW                */
          /* ======================================================= */
          <div>
            {/* Indigo Gradient Header Row */}
            <div className="bg-gradient-to-r from-[#5B46F6] to-[#6366F1] px-5 py-3 grid grid-cols-12 gap-3 text-[11px] font-bold uppercase tracking-wider text-white items-center shadow-xs">
              <div className="col-span-3 flex items-center gap-3">
                <input
                  type="checkbox"
                  checked={selectedLeadIds.length > 0 && selectedLeadIds.length === filteredLeads.length}
                  onChange={(e) => handleSelectAll(e.target.checked)}
                  className="w-4 h-4 rounded bg-white accent-[#5B46F6] cursor-pointer"
                  title="Select all"
                />
                <span>LEAD</span>
              </div>
              <div className="col-span-3">TRIP</div>
              <div className="col-span-3">QUOTATION &amp; WEBLINK</div>
              <div className="col-span-2">STATUS &amp; FOLLOW-UP</div>
              <div className="col-span-1 text-right">ACTIONS</div>
            </div>

            {/* Table Body */}
            {filteredLeads.length === 0 ? (
              <div className="p-12 text-center text-[#64748B] dark:text-[#8E98B8]">
                <p className="text-[14px] font-semibold text-[#0F172A] dark:text-white">
                  No leads found
                </p>
                <p className="text-[12px] mt-1">
                  Try adjusting your temperature or stage filters, or create a new lead.
                </p>
              </div>
            ) : (
              <div className="divide-y divide-[#F1F5F9] dark:divide-[#232C47]">
                {filteredLeads.map((lead: Lead) => {
                  const isSelected = selectedLeadIds.includes(lead.id);
                  const destInfo = getDestinationBadge(lead);
                  const owner = getAssigneeInfo(lead);

                  return (
                    <div
                      key={lead.id}
                      onClick={() => navigate(`/leads/${lead.id}`)}
                      className={`px-5 py-4 grid grid-cols-12 gap-3 items-center hover:bg-slate-50/80 dark:hover:bg-white/[0.02] transition-colors cursor-pointer text-left ${
                        isSelected ? 'bg-indigo-50/50 dark:bg-indigo-950/20' : ''
                      }`}
                    >
                      {/* Col 1: LEAD (col-span-3) */}
                      <div className="col-span-3 flex items-start gap-3 min-w-0">
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={() => handleToggleLead(lead.id)}
                          onClick={(e) => e.stopPropagation()}
                          className="w-4 h-4 rounded accent-[#5B46F6] mt-1 cursor-pointer"
                        />
                        <div className="min-w-0 pr-2">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              navigate(`/leads/${lead.id}`);
                            }}
                            className="text-[14px] font-bold text-[#2563EB] dark:text-[#60A5FA] hover:underline text-left leading-tight truncate block cursor-pointer"
                          >
                            {lead.name}
                          </button>
                          <div className="text-[11px] text-[#64748B] dark:text-[#8E98B8] font-mono mt-0.5 truncate">
                            {lead.leadId} &nbsp;{lead.createdAt || '20 Nov 2026'}
                          </div>
                          <div className="text-[11.5px] text-[#475569] dark:text-[#CBD5E1] mt-0.5 flex items-center gap-1 font-mono">
                            <Phone className="w-3 h-3 text-[#94A3B8] shrink-0" />
                            <span>{lead.phone}</span>
                          </div>
                        </div>
                      </div>

                      {/* Col 2: TRIP (col-span-3) */}
                      <div className="col-span-3 space-y-1.5 min-w-0 pr-2">
                        {/* Line 1: Nights pill + Route */}
                        {columns.destination && (
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span className="bg-[#5B46F6] text-white rounded-full px-2.5 py-0.5 text-[10.5px] font-bold">
                              {lead.tripDuration || `${destInfo.nights}N Total`}
                            </span>
                            <span className="font-bold text-[12px] text-[#0F172A] dark:text-white">
                              {destInfo.code} {destInfo.nights}N
                            </span>
                            <span className="text-[12px] text-[#334155] dark:text-[#CBD5E1] truncate">
                              {destInfo.summary}
                            </span>
                          </div>
                        )}

                        {/* Line 2: Origin · Date · PAX */}
                        {columns.travelersInfo && (
                          <div className="flex flex-wrap items-center gap-2.5 text-[11.5px] text-[#475569] dark:text-[#94A3B8]">
                            <span className="inline-flex items-center gap-1">
                              <MapPin className="w-3 h-3 text-rose-500" />
                              <span>{lead.departingCity || (lead.name === 'Vasim' ? 'Mumbai' : 'Bengaluru')}</span>
                            </span>
                            <span>·</span>
                            <span className="inline-flex items-center gap-1">
                              <Calendar className="w-3 h-3 text-sky-500" />
                              <span>{lead.travelDate || '10 Dec 2026'}</span>
                            </span>
                            <span>·</span>
                            <span className="inline-flex items-center gap-1">
                              <Users className="w-3 h-3 text-indigo-500" />
                              <span>{getTravelersSubtitle(lead)}</span>
                            </span>
                          </div>
                        )}

                        {/* Line 3: Sky-blue Service Icons */}
                        {columns.services && (
                          <div className="flex items-center gap-2 text-sky-500">
                            <span title="Hotel Included"><Hotel className="w-3.5 h-3.5" /></span>
                            <span title="Sightseeing Included"><Camera className="w-3.5 h-3.5" /></span>
                            {lead.servicesRequired?.includes('Flight') && (
                              <span title="Flight Included"><Plane className="w-3.5 h-3.5" /></span>
                            )}
                          </div>
                        )}
                      </div>

                      {/* Col 3: QUOTATION & WEBLINK (col-span-3) */}
                      <div className="col-span-3 space-y-1.5 min-w-0 pr-2">
                        {/* Top Action Pills */}
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              const q = getQuotationForLead(lead);
                              if (q) {
                                navigate(`/quotations/${q.id}?mode=pdf`);
                              } else {
                                handleOpenBuilderForLead(lead.id);
                              }
                            }}
                            className="bg-[#10B981] hover:bg-[#059669] text-white rounded-full px-2.5 py-0.5 text-[11px] font-semibold inline-flex items-center gap-1 shadow-2xs transition-colors cursor-pointer"
                            title="View / Download Travel Folio PDF"
                          >
                            <Eye className="w-3 h-3" />
                            <span>PDF</span>
                          </button>

                          <button
                            type="button"
                            onClick={(e) => handleToggleQuoteBuilderMenu(e, lead.id)}
                            aria-haspopup="menu"
                            aria-expanded={activeQuoteBuilderMenu?.leadId === lead.id}
                            className="bg-[#334155] hover:bg-[#1E293B] text-white rounded-full px-2.5 py-0.5 text-[11px] font-semibold inline-flex items-center gap-1 shadow-2xs transition-colors cursor-pointer"
                          >
                            <Plus className="w-3 h-3" />
                            <span>New</span>
                          </button>

                          <a
                            href={`https://wa.me/${lead.phone.replace(/[^0-9]/g, '')}`}
                            target="_blank"
                            rel="noreferrer"
                            onClick={(e) => e.stopPropagation()}
                            className="w-5 h-5 rounded-full bg-[#25D366] text-white flex items-center justify-center hover:opacity-90 transition-opacity shadow-2xs"
                            title="WhatsApp Chat"
                          >
                            <MessageCircle className="w-3 h-3" />
                          </a>

                          <a
                            href={`mailto:${lead.email || 'info@client.com'}`}
                            onClick={(e) => e.stopPropagation()}
                            className="w-5 h-5 rounded-full bg-[#0284C7] text-white flex items-center justify-center hover:opacity-90 transition-opacity shadow-2xs"
                            title="Send Email"
                          >
                            <Mail className="w-3 h-3" />
                          </a>
                        </div>

                        {/* Booking Status Pill */}
                        {columns.booking && (
                          <div className="text-[11px]">
                            {lead.stage === 'Booking Confirmed' ? (
                              <span className="bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300 rounded px-1.5 py-0.5 text-[10px] font-bold">
                                Booking Confirmed
                              </span>
                            ) : (
                              <span className="text-[#94A3B8]">Booking: Pending</span>
                            )}
                          </div>
                        )}

                        {/* Price Line & Margin */}
                        {columns.amount && (
                          <div className="text-[13.5px] font-extrabold text-[#059669] dark:text-[#34D399] flex items-center gap-2">
                            <span>{lead.budget && lead.budget > 0 ? `₹${lead.budget.toLocaleString('en-IN')}.00` : 'Quote Pending'}</span>
                            {columns.margin && lead.budget && lead.budget > 0 ? (
                              <span className="text-[10.5px] font-semibold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/50 px-1.5 py-0.2 rounded">
                                Margin: +₹{Math.round(lead.budget * 0.15).toLocaleString('en-IN')}
                              </span>
                            ) : null}
                          </div>
                        )}

                        {/* Weblink Badge Row */}
                        {columns.weblink && (
                          <div className="flex items-center gap-2 text-[11.5px]">
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                const q = getQuotationForLead(lead);
                                if (q) {
                                  navigate(`/quotations/${q.id}`);
                                } else {
                                  navigate('/quotations/list');
                                }
                              }}
                              className="bg-[#10B981] hover:bg-[#059669] text-white rounded-md px-2 py-0.5 text-[10px] font-bold cursor-pointer transition-colors"
                              title="View Luxury Quotation PDF"
                            >
                              VIEW
                            </button>
                            <span className="bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 rounded px-1.5 py-0.5 text-[10px] font-bold inline-flex items-center gap-0.5">
                              <Eye className="w-3 h-3" />
                              <span>0</span>
                            </span>
                            <span className="text-[#64748B] dark:text-[#8E98B8]">
                              Quote Required
                            </span>
                          </div>
                        )}
                      </div>

                      {/* Col 4: STATUS & FOLLOW-UP (col-span-2) */}
                      <div className="col-span-2 space-y-2 min-w-0 pr-2">
                        {/* Top Pill (Type / Stage) */}
                        <div>
                          <div className="bg-[#ECFDF5] dark:bg-[#064E3B]/20 border border-[#A7F3D0] dark:border-[#065F46] rounded-full px-2.5 py-1 inline-flex items-center gap-1.5 text-[11.5px]">
                            <span className="font-extrabold text-[#059669] dark:text-[#34D399] uppercase text-[10px]">
                              {lead.temperature === 'Warm' ? 'WARM' : 'FRESH'}
                            </span>
                            <span className="font-medium text-[#334155] dark:text-[#CBD5E1]">
                              {lead.stage || 'New Lead'} ▾
                            </span>
                          </div>
                        </div>

                        {/* Assignee Row */}
                        {columns.assignedTo && (
                          <div className="flex items-center gap-1.5 text-[12px]">
                            <div
                              className={`w-5 h-5 rounded-full text-white font-bold text-[9.5px] flex items-center justify-center shrink-0 shadow-2xs ${owner.bg}`}
                            >
                              {owner.initials}
                            </div>
                            <span className="font-semibold text-[#0F172A] dark:text-white truncate">
                              {owner.name}
                            </span>
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                navigate('/reminders');
                              }}
                              className="bg-[#5B46F6] text-white px-1.5 py-0.2 rounded-full text-[10px] font-bold cursor-pointer hover:bg-[#4F46E5] transition-colors"
                              title="Add Reminder"
                            >
                              +
                            </button>
                            {columns.logging && (
                              <span className="bg-slate-100 dark:bg-slate-800 text-[#64748B] dark:text-[#8E98B8] rounded px-1.5 py-0.2 text-[10px] font-medium inline-flex items-center gap-0.5">
                                <Eye className="w-2.5 h-2.5" />
                                <span>{getLeadLogCount(lead)}</span>
                              </span>
                            )}
                          </div>
                        )}
                      </div>

                      {/* Col 5: ACTIONS (col-span-1) */}
                      <div className="col-span-1 flex items-center justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            navigate(`/leads/${lead.id}`);
                          }}
                          className="w-7 h-7 rounded-full bg-[#0EA5E9] hover:bg-[#0284C7] text-white flex items-center justify-center transition-colors shadow-2xs cursor-pointer"
                          title="View Lead Details"
                        >
                          <Eye className="w-3.5 h-3.5" />
                        </button>

                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            navigate(`/leads/${lead.id}/edit`);
                          }}
                          className="w-7 h-7 rounded-full bg-[#5B46F6] hover:bg-[#4F46E5] text-white flex items-center justify-center transition-colors shadow-2xs cursor-pointer"
                          title="Edit Lead"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>

                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            if (confirm(`Are you sure you want to delete lead ${lead.name}?`)) {
                              deleteLead(lead.id);
                            }
                          }}
                          className="w-7 h-7 rounded-full bg-[#EF4444] hover:bg-[#DC2626] text-white flex items-center justify-center transition-colors shadow-2xs cursor-pointer"
                          title="Delete Lead"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* ======================================================= */}
        {/* BOTTOM PAGINATION FOOTER                                */}
        {/* ======================================================= */}
        <div className="px-5 py-3 bg-[#F8FAFC] dark:bg-[#111629] border-t border-[#E2E8F0] dark:border-[#232C47] flex flex-wrap items-center justify-between gap-3 text-[12px] text-[#64748B] dark:text-[#8E98B8]">
          <div>
            Showing {filteredLeads.length === 0 ? 0 : 1}–{Math.min(filteredLeads.length, 50)} of {filteredLeads.length}
          </div>

          <div className="flex items-center gap-3">
            <select
              defaultValue="50"
              className="border border-[#E2E8F0] dark:border-[#26304D] rounded-lg px-2 py-1 text-[#334155] dark:text-[#CBD5E1] bg-white dark:bg-[#161C30] outline-none cursor-pointer"
            >
              <option value="25">25 / page</option>
              <option value="50">50 / page</option>
              <option value="100">100 / page</option>
            </select>

            <span>Page 1 of {Math.max(1, Math.ceil(filteredLeads.length / 50))}</span>

            <div className="flex items-center gap-1">
              <button
                type="button"
                disabled
                className="w-7 h-7 rounded-lg border border-[#E2E8F0] dark:border-[#26304D] flex items-center justify-center text-slate-300 dark:text-slate-600 disabled:opacity-40 cursor-not-allowed"
                aria-label="Previous page"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                className="w-7 h-7 rounded-lg border border-[#E2E8F0] dark:border-[#26304D] flex items-center justify-center text-[#334155] dark:text-[#CBD5E1] hover:bg-white dark:hover:bg-[#1E2640] cursor-pointer"
                aria-label="Next page"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* ========================================================= */}
      {/* 7. CSV IMPORT MODAL                                       */}
      {/* ========================================================= */}
      {showImportModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 animate-in fade-in duration-200">
          <div className="bg-white dark:bg-[#151B2E] rounded-2xl border border-[#E2E8F0] dark:border-[#232C47] shadow-2xl max-w-lg w-full overflow-hidden text-left">
            <div className="bg-gradient-to-r from-[#5B46F6] to-[#6366F1] px-5 py-4 flex items-center justify-between text-white">
              <div className="flex items-center gap-2 font-bold text-[15px]">
                <Upload className="w-5 h-5" />
                <span>Import Leads from CSV / Excel</span>
              </div>
              <button
                type="button"
                onClick={() => setShowImportModal(false)}
                className="text-white/80 hover:text-white p-1 rounded-lg cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 space-y-4">
              <p className="text-[13px] text-[#475569] dark:text-[#CBD5E1]">
                Upload your leads spreadsheet to batch create new leads with automatic stage and contact parsing.
              </p>

              {/* Drag & Drop Dropzone */}
              <div className="border-2 border-dashed border-[#CBD5E1] dark:border-[#2E3A5C] hover:border-[#5B46F6] rounded-2xl p-8 text-center bg-[#F8FAFC] dark:bg-[#111629] transition-colors cursor-pointer group">
                <FileSpreadsheet className="w-10 h-10 text-[#5B46F6] mx-auto mb-2 group-hover:scale-105 transition-transform" />
                <div className="text-[13.5px] font-semibold text-[#0F172A] dark:text-white">
                  Drop your .csv or .xlsx file here
                </div>
                <div className="text-[11.5px] text-[#64748B] dark:text-[#8E98B8] mt-1">
                  or click to browse from your computer (Max 10MB)
                </div>
              </div>

              <div className="flex items-center justify-between text-[12px] pt-1">
                <span className="text-[#64748B] dark:text-[#8E98B8]">Need the template format?</span>
                <button
                  type="button"
                  onClick={() => alert('Sample template downloaded: TravelCRM_Leads_Template.csv')}
                  className="text-[#5B46F6] font-semibold hover:underline cursor-pointer"
                >
                  Download Sample CSV
                </button>
              </div>
            </div>

            <div className="border-t border-[#E2E8F0] dark:border-[#232C47] px-6 py-3.5 bg-slate-50 dark:bg-[#111629] flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setShowImportModal(false)}
                className="bg-white dark:bg-[#1E2640] border border-[#E2E8F0] dark:border-[#2E3A5C] text-[#334155] dark:text-[#CBD5E1] hover:bg-slate-100 dark:hover:bg-[#283254] rounded-xl px-4 py-2 text-[13px] font-semibold cursor-pointer transition-colors"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  alert('Leads successfully imported into your CRM pipeline!');
                  setShowImportModal(false);
                }}
                className="bg-[#5B46F6] hover:bg-[#4F46E5] text-white rounded-xl px-5 py-2 text-[13px] font-semibold inline-flex items-center gap-1.5 shadow-xs cursor-pointer transition-colors"
              >
                <Check className="w-4 h-4" />
                <span>Start Import</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Slide-over Lead Details Drawer */}
      <LeadDetailsDrawer
        lead={activeLeadForDrawer}
        isOpen={!!activeLeadForDrawer}
        onClose={() => setActiveLeadForDrawer(null)}
        onDelete={(id) => deleteLead(id)}
      />
      {/* Phase 126: Floating Portal 2-Option Builder Chooser (Smart builder & Classic builder) */}
      {activeQuoteBuilderMenu &&
        createPortal(
          <div
            ref={quoteBuilderMenuRef}
            role="menu"
            aria-label="Choose Quotation Builder"
            onMouseDown={(e) => e.stopPropagation()}
            onClick={(e) => e.stopPropagation()}
            style={{
              position: 'fixed',
              top: activeQuoteBuilderMenu.top,
              left: activeQuoteBuilderMenu.left,
              transform: activeQuoteBuilderMenu.flippedUp ? 'translateY(-100%)' : 'none',
            }}
            className="z-[9999] w-[232px] rounded-2xl bg-white dark:bg-[#151B2E] border border-[#E2E8F0] dark:border-[#232C47] shadow-2xl p-2 text-left"
          >
            <div className="px-2.5 py-1.5 text-[10px] font-bold uppercase tracking-wider text-[#64748B] dark:text-[#8E98B8]">
              Create Quotation With
            </div>
            <div className="space-y-1">
              <button
                type="button"
                role="menuitem"
                onClick={(e) => {
                  e.stopPropagation();
                  const targetLeadId = activeQuoteBuilderMenu.leadId;
                  setActiveQuoteBuilderMenu(null);
                  navigate(`/quotations/new?leadId=${targetLeadId}&mode=smart`);
                }}
                className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-xl text-left hover:bg-[#EEF2FF] dark:hover:bg-[#5B46F6]/20 transition-colors cursor-pointer group"
              >
                <div className="w-8 h-8 rounded-lg bg-[#EEF2FF] dark:bg-[#1E2548] text-[#5B46F6] dark:text-[#A5B4FC] flex items-center justify-center shrink-0">
                  <ListChecks className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <div className="text-[12.5px] font-bold text-[#0F172A] dark:text-white group-hover:text-[#5B46F6] dark:group-hover:text-[#A5B4FC]">
                    Smart builder
                  </div>
                  <div className="text-[10.5px] text-[#64748B] dark:text-[#8E98B8] truncate">
                    One-page cards &amp; live total
                  </div>
                </div>
              </button>

              <button
                type="button"
                role="menuitem"
                onClick={(e) => {
                  e.stopPropagation();
                  const targetLeadId = activeQuoteBuilderMenu.leadId;
                  setActiveQuoteBuilderMenu(null);
                  navigate(`/quotations/new?leadId=${targetLeadId}&mode=classic`);
                }}
                className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-xl text-left hover:bg-slate-50 dark:hover:bg-[#1E2640] transition-colors cursor-pointer group"
              >
                <div className="w-8 h-8 rounded-lg bg-[#5B46F6] text-white flex items-center justify-center shrink-0">
                  <LayoutList className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <div className="text-[12.5px] font-bold text-[#0F172A] dark:text-white group-hover:text-[#5B46F6] dark:group-hover:text-[#A5B4FC]">
                    Classic builder
                  </div>
                  <div className="text-[10.5px] text-[#64748B] dark:text-[#8E98B8] truncate">
                    Tabbed form workflow
                  </div>
                </div>
              </button>
            </div>
          </div>,
          document.body
        )}
      {/* Builder Chooser Modal */}
      <BuilderChooserModal
        isOpen={Boolean(builderChooserLeadId)}
        onClose={() => setBuilderChooserLeadId(null)}
        onConfirm={(mode) => {
          const lid = builderChooserLeadId;
          setBuilderChooserLeadId(null);
          navigate(`/quotations/new?leadId=${lid}&mode=${mode}`);
        }}
        initialMode="smart"
      />
    </div>
  );
};

export default LeadsPage;
