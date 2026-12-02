import React, { useState, useMemo } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import {
  Bell,
  Clock,
  AlarmClock,
  Check,
  Plus,
  X,
  CheckCircle2,
  Calendar,
  AlertTriangle,
  Plane,
  CreditCard,
  FileText,
  ShieldCheck,
  Search,
  Trash2,
  Edit2,
  ArrowUpRight,
  User,
  CheckCheck,
  ExternalLink,
} from 'lucide-react';
import { useQuotation } from '@/context/QuotationContext';
import { useAuth } from '@/context/AuthContext';
import { LeadReminder, BookingReminder } from '@/types/quotation';

export type RemindersTab = 'my' | 'bookings' | 'notifications';

interface RemindersPageProps {
  tab?: RemindersTab;
}

export const RemindersPage: React.FC<RemindersPageProps> = ({ tab: propTab }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const { authUser, currentUser, isAdmin, getDataScope } = useAuth();
  const {
    leads,
    bookings,
    leadReminders,
    addLeadReminder,
    updateLeadReminder,
    toggleLeadReminderComplete,
    snoozeLeadReminder,
    deleteLeadReminder,
    bookingReminders,
    addBookingReminder,
    updateBookingReminderStatus,
    updateBookingReminder,
    deleteBookingReminder,
    notifications,
    markNotificationAsRead,
    markAllNotificationsAsRead,
    deleteNotification,
    clearNotifications,
  } = useQuotation();

  // Active sub-route tab
  const activeTab: RemindersTab = useMemo(() => {
    if (propTab) return propTab;
    const path = location.pathname.toLowerCase();
    if (path.includes('/reminders/bookings')) return 'bookings';
    if (path.includes('/reminders/notifications') || path === '/notifications') return 'notifications';
    return 'my';
  }, [propTab, location.pathname]);

  // Toast banner state
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  // ==========================================
  // TAB 1: MY REMINDERS STATE & HANDLERS
  // ==========================================
  const [myFilter, setMyFilter] = useState<'all' | 'overdue' | 'today' | 'upcoming' | 'completed'>('all');
  const [mySearch, setMySearch] = useState('');
  const [myPriorityFilter, setMyPriorityFilter] = useState<'all' | 'High' | 'Medium' | 'Low'>('all');

  // Modal: Add / Edit Lead Reminder
  const [showLeadModal, setShowLeadModal] = useState(false);
  const [editingLeadReminderId, setEditingLeadReminderId] = useState<string | null>(null);
  const [modalTitle, setModalTitle] = useState('');
  const [modalDescription, setModalDescription] = useState('');
  const [modalLeadId, setModalLeadId] = useState('');
  const [modalBookingId, setModalBookingId] = useState('');
  const [modalDueDateTime, setModalDueDateTime] = useState('');
  const [modalPriority, setModalPriority] = useState<'High' | 'Medium' | 'Low'>('Medium');
  const [modalCategory, setModalCategory] = useState('First contact');
  const [modalAssignee, setModalAssignee] = useState(currentUser?.name || 'Harish');
  const [modalNotes, setModalNotes] = useState('');

  // Snooze custom popover state
  const [snoozeMenuReminderId, setSnoozeMenuReminderId] = useState<string | null>(null);

  // Filtered Lead Reminders with Data Scope Enforcement
  const filteredMyReminders = useMemo(() => {
    const scope = getDataScope('reminders');
    const userName = currentUser?.name || authUser?.username || '';

    return leadReminders.filter((rem) => {
      // 1. Data scope: Admin sees all; User sees assigned to self or created by self
      if (scope === 'own' && !isAdmin) {
        const assignedMatch =
          rem.assignedTo?.toLowerCase().includes(userName.toLowerCase()) ||
          rem.assignee?.toLowerCase().includes(userName.toLowerCase());
        const createdMatch = rem.createdBy?.toLowerCase().includes(userName.toLowerCase());
        // If not explicitly assigned, allow viewing if matches Venkay or fallback
        if (!assignedMatch && !createdMatch && rem.assignedTo !== 'Venkay') {
          // For demo testing, allow viewing if assignedTo is Venkay
          return false;
        }
      }

      // 2. Status / Date filter
      const isCompleted = rem.status === 'completed' || rem.status === 'Completed';
      const isOverdue = rem.status === 'Overdue' || (!isCompleted && new Date(rem.dueDateTime).getTime() < Date.now());
      const isToday =
        !isCompleted &&
        new Date(rem.dueDateTime).toDateString() === new Date().toDateString();
      const isUpcoming =
        !isCompleted &&
        !isOverdue &&
        !isToday;

      if (myFilter === 'overdue' && !isOverdue) return false;
      if (myFilter === 'today' && !isToday) return false;
      if (myFilter === 'upcoming' && !isUpcoming) return false;
      if (myFilter === 'completed' && !isCompleted) return false;

      // 3. Priority filter
      if (myPriorityFilter !== 'all' && rem.priority !== myPriorityFilter) return false;

      // 4. Search query
      if (mySearch.trim()) {
        const q = mySearch.toLowerCase();
        const matchesTitle = rem.title.toLowerCase().includes(q);
        const matchesLead = rem.leadName?.toLowerCase().includes(q) || rem.leadCode?.toLowerCase().includes(q);
        const matchesPhone = rem.leadPhone?.toLowerCase().includes(q) || rem.leadNamePhone?.toLowerCase().includes(q);
        const matchesNotes = rem.notes?.toLowerCase().includes(q);
        if (!matchesTitle && !matchesLead && !matchesPhone && !matchesNotes) return false;
      }

      return true;
    });
  }, [leadReminders, myFilter, myPriorityFilter, mySearch, isAdmin, currentUser, authUser, getDataScope]);

  // Counts for My Reminders tabs
  const myCounts = useMemo(() => {
    let overdue = 0;
    let today = 0;
    let upcoming = 0;
    let completed = 0;

    leadReminders.forEach((rem) => {
      const isDone = rem.status === 'completed' || rem.status === 'Completed';
      if (isDone) {
        completed++;
      } else if (rem.status === 'Overdue' || new Date(rem.dueDateTime).getTime() < Date.now()) {
        overdue++;
      } else if (new Date(rem.dueDateTime).toDateString() === new Date().toDateString()) {
        today++;
      } else {
        upcoming++;
      }
    });

    return { all: leadReminders.length, overdue, today, upcoming, completed };
  }, [leadReminders]);

  const openAddLeadReminder = () => {
    setEditingLeadReminderId(null);
    setModalTitle('');
    setModalDescription('');
    setModalLeadId('');
    setModalBookingId('');
    // Default due: today + 2 hours
    const d = new Date(Date.now() + 2 * 60 * 60 * 1000);
    setModalDueDateTime(d.toISOString().slice(0, 16));
    setModalPriority('Medium');
    setModalCategory('First contact');
    setModalAssignee(currentUser?.name || (isAdmin ? 'Harish' : 'Venkay'));
    setModalNotes('');
    setShowLeadModal(true);
  };

  const openEditLeadReminder = (rem: LeadReminder) => {
    setEditingLeadReminderId(rem.id);
    setModalTitle(rem.title);
    setModalDescription(rem.description || '');
    setModalLeadId(rem.leadId || '');
    setModalBookingId(rem.bookingId || '');
    try {
      const d = new Date(rem.dueDateTime);
      setModalDueDateTime(d.toISOString().slice(0, 16));
    } catch {
      setModalDueDateTime(new Date().toISOString().slice(0, 16));
    }
    setModalPriority(rem.priority || 'Medium');
    setModalCategory(rem.categoryType || 'First contact');
    setModalAssignee(rem.assignedTo || rem.assignee || (isAdmin ? 'Harish' : 'Venkay'));
    setModalNotes(rem.notes || '');
    setShowLeadModal(true);
  };

  const handleSaveLeadReminder = (e: React.FormEvent) => {
    e.preventDefault();
    if (!modalTitle.trim()) return;

    const matchedLead = leads.find((l) => l.id === modalLeadId);
    const matchedBooking = bookings.find((b) => b.id === modalBookingId);

    if (editingLeadReminderId) {
      updateLeadReminder(editingLeadReminderId, {
        title: modalTitle.trim(),
        description: modalDescription.trim(),
        leadId: modalLeadId || undefined,
        leadName: matchedLead?.name,
        leadCode: matchedLead?.leadId,
        leadPhone: matchedLead?.phone,
        leadNamePhone: matchedLead ? `${matchedLead.name} ${matchedLead.phone}` : undefined,
        bookingId: modalBookingId || undefined,
        bookingCode: matchedBooking?.bookingCode,
        dueDateTime: new Date(modalDueDateTime || Date.now()).toISOString(),
        priority: modalPriority,
        categoryType: modalCategory,
        assignedTo: modalAssignee,
        assignee: modalAssignee,
        notes: modalNotes.trim(),
      });
      showToast(`Reminder "${modalTitle.trim()}" updated successfully`);
    } else {
      addLeadReminder({
        title: modalTitle.trim(),
        description: modalDescription.trim() || 'Follow-up required',
        leadId: modalLeadId || undefined,
        leadName: matchedLead?.name,
        leadCode: matchedLead?.leadId,
        leadPhone: matchedLead?.phone,
        leadNamePhone: matchedLead ? `${matchedLead.name} ${matchedLead.phone}` : undefined,
        bookingId: modalBookingId || undefined,
        bookingCode: matchedBooking?.bookingCode,
        dueDateTime: new Date(modalDueDateTime || Date.now()).toISOString(),
        status: 'active',
        priority: modalPriority,
        categoryType: modalCategory,
        assignedTo: modalAssignee,
        assignee: modalAssignee,
        notes: modalNotes.trim(),
        createdBy: currentUser?.name || authUser?.username,
      });
      showToast('New reminder created successfully');
    }

    setShowLeadModal(false);
  };

  // ==========================================
  // TAB 2: BOOKING REMINDERS STATE & HANDLERS
  // ==========================================
  const [bookingFilter, setBookingFilter] = useState<'all' | 'departure' | 'payment' | 'voucher' | 'visa' | 'completed'>('all');
  const [showBookingModal, setShowBookingModal] = useState(false);
  const [editingBookingReminderId, setEditingBookingReminderId] = useState<string | null>(null);
  const [bModalBookingId, setBModalBookingId] = useState('');
  const [bModalTaskTitle, setBModalTaskTitle] = useState('');
  const [bModalType, setBModalType] = useState<'departure' | 'payment' | 'voucher' | 'visa' | 'general'>('departure');
  const [bModalDueTime, setBModalDueTime] = useState('');
  const [bModalAmount, setBModalAmount] = useState('');
  const [bModalAssignee, setBModalAssignee] = useState(currentUser?.name || 'Harish');
  const [bModalNotes, setBModalNotes] = useState('');

  const filteredBookingReminders = useMemo(() => {
    return bookingReminders.filter((b) => {
      if (bookingFilter === 'completed') return b.status === 'completed';
      if (b.status === 'completed') return false;
      if (bookingFilter === 'all') return true;
      return b.type === bookingFilter;
    });
  }, [bookingReminders, bookingFilter]);

  const bookingCounts = useMemo(() => {
    let departures = 0;
    let payments = 0;
    let vouchers = 0;
    let visas = 0;
    let completed = 0;

    bookingReminders.forEach((b) => {
      if (b.status === 'completed') {
        completed++;
      } else {
        if (b.type === 'departure') departures++;
        if (b.type === 'payment') payments++;
        if (b.type === 'voucher') vouchers++;
        if (b.type === 'visa') visas++;
      }
    });

    return { all: bookingReminders.filter((b) => b.status !== 'completed').length, departures, payments, vouchers, visas, completed };
  }, [bookingReminders]);

  const openAddBookingReminder = () => {
    setEditingBookingReminderId(null);
    setBModalBookingId(bookings[0]?.id || '');
    setBModalTaskTitle('');
    setBModalType('departure');
    setBModalDueTime(new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString().slice(0, 16));
    setBModalAmount('');
    setBModalAssignee(currentUser?.name || (isAdmin ? 'Harish' : 'Venkay'));
    setBModalNotes('');
    setShowBookingModal(true);
  };

  const openEditBookingReminder = (b: BookingReminder) => {
    setEditingBookingReminderId(b.id);
    setBModalBookingId(b.bookingId || '');
    setBModalTaskTitle(b.taskTitle);
    setBModalType(b.type || 'departure');
    try {
      setBModalDueTime(new Date(b.dueDateTime || Date.now()).toISOString().slice(0, 16));
    } catch {
      setBModalDueTime(new Date().toISOString().slice(0, 16));
    }
    setBModalAmount(b.amount || '');
    setBModalAssignee(b.assignedTo || (isAdmin ? 'Harish' : 'Venkay'));
    setBModalNotes(b.notes || '');
    setShowBookingModal(true);
  };

  const handleSaveBookingReminder = (e: React.FormEvent) => {
    e.preventDefault();
    if (!bModalTaskTitle.trim()) return;

    const matchedBooking = bookings.find((b) => b.id === bModalBookingId) || bookings[0];

    if (editingBookingReminderId) {
      updateBookingReminder(editingBookingReminderId, {
        taskTitle: bModalTaskTitle.trim(),
        type: bModalType,
        dueDateTime: new Date(bModalDueTime || Date.now()).toISOString(),
        dueTime: new Date(bModalDueTime || Date.now()).toLocaleDateString('en-GB', {
          day: '2-digit',
          month: 'short',
          year: 'numeric',
          hour: '2-digit',
          minute: '2-digit',
        }),
        amount: bModalAmount.trim() || undefined,
        assignedTo: bModalAssignee,
        notes: bModalNotes.trim(),
      });
      showToast('Booking reminder updated successfully');
    } else {
      addBookingReminder({
        bookingId: matchedBooking?.id,
        bookingCode: matchedBooking?.bookingCode || 'BK000037',
        code: matchedBooking?.bookingCode || 'BK000037',
        clientName: matchedBooking?.customerName || 'Customer',
        customer: matchedBooking?.customerName || 'Customer',
        destination: matchedBooking?.destination || 'International Destination',
        travelDate: matchedBooking?.travelDate || 'Upcoming',
        travelStart: matchedBooking?.travelDate || 'Upcoming',
        taskTitle: bModalTaskTitle.trim(),
        dueDaysAhead: 2,
        dueDateTime: new Date(bModalDueTime || Date.now()).toISOString(),
        dueTime: new Date(bModalDueTime || Date.now()).toLocaleDateString('en-GB', {
          day: '2-digit',
          month: 'short',
          year: 'numeric',
          hour: '2-digit',
          minute: '2-digit',
        }),
        daysBefore: 'Upcoming due date',
        assignedTo: bModalAssignee,
        status: 'pending',
        type: bModalType,
        notes: bModalNotes.trim(),
        amount: bModalAmount.trim() || undefined,
      });
      showToast('Booking reminder added successfully');
    }

    setShowBookingModal(false);
  };

  // ==========================================
  // TAB 3: NOTIFICATIONS STATE & HANDLERS
  // ==========================================
  const [notifFilter, setNotifFilter] = useState<'all' | 'unread' | 'reminders' | 'escalations'>('all');

  const filteredNotifications = useMemo(() => {
    return notifications.filter((n) => {
      if (notifFilter === 'unread') return !n.read;
      if (notifFilter === 'reminders') return n.category === 'reminder' || n.type === 'reminder';
      if (notifFilter === 'escalations') return n.category === 'escalation' || n.type === 'urgent' || n.type === 'warning';
      return true;
    });
  }, [notifications, notifFilter]);

  const unreadNotifCount = useMemo(() => {
    return notifications.filter((n) => !n.read).length;
  }, [notifications]);

  return (
    <div className="bg-[#F4F6FB] dark:bg-[#0E1324] min-h-[calc(100vh-56px)] p-6 space-y-5 transition-colors">
      {/* Toast Alert */}
      {toastMessage && (
        <div className="fixed top-6 right-6 z-50 bg-[#0F172A] text-white px-4 py-3 rounded-xl shadow-xl border border-slate-700/80 flex items-center gap-2.5 text-[13px] font-semibold animate-in fade-in slide-in-from-top-3 duration-200">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{toastMessage}</span>
          <button
            type="button"
            onClick={() => setToastMessage(null)}
            className="ml-2 text-slate-400 hover:text-white"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-bold text-[#0F172A] dark:text-white tracking-tight">
              Reminders & Notifications
            </h1>
            <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-[#EEF2FF] dark:bg-[#1E2642] text-[#4F46E5] dark:text-[#818CF8] border border-[#C7D2FE] dark:border-[#312E81]">
              {isAdmin ? 'All Team Scope' : 'My Scope'}
            </span>
          </div>
          <p className="text-sm text-[#64748B] dark:text-[#8E98B8] mt-1">
            Stay on top of customer follow-ups, trip departures, voucher cutoffs, and system alerts.
          </p>
        </div>

        {/* Action Button depends on active tab */}
        <div className="flex items-center gap-2.5">
          {activeTab === 'my' && (
            <button
              type="button"
              onClick={openAddLeadReminder}
              className="bg-gradient-to-r from-[#5B46F6] to-[#6D5DFB] hover:opacity-95 text-white text-[13.5px] font-semibold px-4 py-2.5 rounded-xl shadow-xs flex items-center gap-2 transition-all cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Add Reminder</span>
            </button>
          )}

          {activeTab === 'bookings' && (
            <button
              type="button"
              onClick={openAddBookingReminder}
              className="bg-gradient-to-r from-[#5B46F6] to-[#6D5DFB] hover:opacity-95 text-white text-[13.5px] font-semibold px-4 py-2.5 rounded-xl shadow-xs flex items-center gap-2 transition-all cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Add Booking Reminder</span>
            </button>
          )}

          {activeTab === 'notifications' && (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  markAllNotificationsAsRead();
                  showToast('All notifications marked as read');
                }}
                className="bg-white dark:bg-[#151B2E] border border-[#E2E8F0] dark:border-[#26304D] text-[#334155] dark:text-[#CBD5E1] hover:bg-slate-50 dark:hover:bg-[#1E2640] text-[13px] font-semibold px-3.5 py-2 rounded-xl flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <CheckCheck className="w-4 h-4 text-emerald-500" />
                <span>Mark all as read</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  clearNotifications();
                  showToast('Cleared all notifications');
                }}
                className="bg-white dark:bg-[#151B2E] border border-[#E2E8F0] dark:border-[#26304D] text-[#EF4444] hover:bg-red-50 dark:hover:bg-red-950/20 text-[13px] font-semibold px-3 py-2 rounded-xl flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Clear</span>
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Sub-Route Tab Navigation */}
      <div className="flex items-center gap-1 border-b border-[#E2E8F0] dark:border-[#232C47] pb-1 overflow-x-auto scrollbar-none">
        <button
          type="button"
          onClick={() => navigate('/reminders/my')}
          className={`flex items-center gap-2 px-4 py-2.5 text-sm font-semibold rounded-xl transition-all cursor-pointer whitespace-nowrap ${
            activeTab === 'my'
              ? 'bg-white dark:bg-[#151B2E] text-[#4F46E5] dark:text-[#818CF8] shadow-xs border border-[#E2E8F0] dark:border-[#232C47]'
              : 'text-[#64748B] dark:text-[#8E98B8] hover:text-[#0F172A] dark:hover:text-white'
          }`}
        >
          <AlarmClock className="w-4 h-4" />
          <span>My Reminders</span>
          <span
            className={`text-xs px-2 py-0.5 rounded-full font-bold ${
              activeTab === 'my'
                ? 'bg-[#EEF2FF] dark:bg-[#1E2642] text-[#4F46E5] dark:text-[#818CF8]'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
            }`}
          >
            {myCounts.all - myCounts.completed}
          </span>
        </button>

        <button
          type="button"
          onClick={() => navigate('/reminders/bookings')}
          className={`flex items-center gap-2 px-4 py-2.5 text-sm font-semibold rounded-xl transition-all cursor-pointer whitespace-nowrap ${
            activeTab === 'bookings'
              ? 'bg-white dark:bg-[#151B2E] text-[#4F46E5] dark:text-[#818CF8] shadow-xs border border-[#E2E8F0] dark:border-[#232C47]'
              : 'text-[#64748B] dark:text-[#8E98B8] hover:text-[#0F172A] dark:hover:text-white'
          }`}
        >
          <Plane className="w-4 h-4" />
          <span>Booking Reminders</span>
          <span
            className={`text-xs px-2 py-0.5 rounded-full font-bold ${
              activeTab === 'bookings'
                ? 'bg-[#EEF2FF] dark:bg-[#1E2642] text-[#4F46E5] dark:text-[#818CF8]'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
            }`}
          >
            {bookingCounts.all}
          </span>
        </button>

        <button
          type="button"
          onClick={() => navigate('/reminders/notifications')}
          className={`flex items-center gap-2 px-4 py-2.5 text-sm font-semibold rounded-xl transition-all cursor-pointer whitespace-nowrap ${
            activeTab === 'notifications'
              ? 'bg-white dark:bg-[#151B2E] text-[#4F46E5] dark:text-[#818CF8] shadow-xs border border-[#E2E8F0] dark:border-[#232C47]'
              : 'text-[#64748B] dark:text-[#8E98B8] hover:text-[#0F172A] dark:hover:text-white'
          }`}
        >
          <Bell className="w-4 h-4" />
          <span>Notifications</span>
          {unreadNotifCount > 0 && (
            <span className="text-xs px-2 py-0.5 rounded-full font-bold bg-[#EF4444] text-white">
              {unreadNotifCount}
            </span>
          )}
        </button>

        {isAdmin && (
          <button
            type="button"
            onClick={() => navigate('/reminders/settings')}
            className="flex items-center gap-1.5 px-3 py-2 text-sm font-medium text-[#64748B] dark:text-[#8E98B8] hover:text-[#0F172A] dark:hover:text-white rounded-xl transition-colors cursor-pointer ml-auto"
          >
            <span>Automation Settings</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      {/* ========================================================================= */}
      {/* VIEW 1: MY REMINDERS                                                      */}
      {/* ========================================================================= */}
      {activeTab === 'my' && (
        <div className="space-y-4 animate-in fade-in duration-150">
          {/* Filter Bar & Search */}
          <div className="bg-white dark:bg-[#151B2E] border border-[#E2E8F0] dark:border-[#232C47] rounded-2xl p-4 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
            {/* Filter Pills */}
            <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-none pb-1 md:pb-0">
              <button
                type="button"
                onClick={() => setMyFilter('all')}
                className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
                  myFilter === 'all'
                    ? 'bg-[#0F172A] dark:bg-white text-white dark:text-[#0F172A]'
                    : 'bg-slate-100 dark:bg-[#111629] text-[#64748B] dark:text-[#8E98B8] hover:bg-slate-200 dark:hover:bg-[#1E2640]'
                }`}
              >
                All ({myCounts.all})
              </button>
              <button
                type="button"
                onClick={() => setMyFilter('overdue')}
                className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap flex items-center gap-1.5 ${
                  myFilter === 'overdue'
                    ? 'bg-[#EF4444] text-white'
                    : 'bg-[#FEF2F2] dark:bg-[#451A1A]/30 text-[#EF4444] dark:text-[#F87171] hover:bg-red-100'
                }`}
              >
                <AlertTriangle className="w-3 h-3" />
                <span>Overdue ({myCounts.overdue})</span>
              </button>
              <button
                type="button"
                onClick={() => setMyFilter('today')}
                className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
                  myFilter === 'today'
                    ? 'bg-[#5B46F6] text-white'
                    : 'bg-slate-100 dark:bg-[#111629] text-[#64748B] dark:text-[#8E98B8] hover:bg-slate-200 dark:hover:bg-[#1E2640]'
                }`}
              >
                Today ({myCounts.today})
              </button>
              <button
                type="button"
                onClick={() => setMyFilter('upcoming')}
                className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
                  myFilter === 'upcoming'
                    ? 'bg-[#5B46F6] text-white'
                    : 'bg-slate-100 dark:bg-[#111629] text-[#64748B] dark:text-[#8E98B8] hover:bg-slate-200 dark:hover:bg-[#1E2640]'
                }`}
              >
                Upcoming ({myCounts.upcoming})
              </button>
              <button
                type="button"
                onClick={() => setMyFilter('completed')}
                className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
                  myFilter === 'completed'
                    ? 'bg-emerald-600 text-white'
                    : 'bg-slate-100 dark:bg-[#111629] text-[#64748B] dark:text-[#8E98B8] hover:bg-slate-200 dark:hover:bg-[#1E2640]'
                }`}
              >
                Completed ({myCounts.completed})
              </button>
            </div>

            {/* Search and Priority select */}
            <div className="flex items-center gap-2.5">
              <div className="relative min-w-[200px] flex-1">
                <Search className="w-4 h-4 text-[#94A3B8] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Search reminders..."
                  value={mySearch}
                  onChange={(e) => setMySearch(e.target.value)}
                  className="w-full bg-[#F8FAFC] dark:bg-[#111629] border border-[#E2E8F0] dark:border-[#26304D] rounded-xl pl-9 pr-3 py-1.5 text-xs text-[#0F172A] dark:text-white placeholder:text-[#94A3B8] focus:outline-hidden focus:border-[#5B46F6]"
                />
              </div>

              <select
                value={myPriorityFilter}
                onChange={(e) => setMyPriorityFilter(e.target.value as any)}
                className="bg-[#F8FAFC] dark:bg-[#111629] border border-[#E2E8F0] dark:border-[#26304D] rounded-xl px-2.5 py-1.5 text-xs text-[#0F172A] dark:text-white focus:outline-hidden focus:border-[#5B46F6]"
              >
                <option value="all">All Priorities</option>
                <option value="High">High</option>
                <option value="Medium">Medium</option>
                <option value="Low">Low</option>
              </select>
            </div>
          </div>

          {/* Reminders List */}
          <div className="space-y-3">
            {filteredMyReminders.length > 0 ? (
              filteredMyReminders.map((rem) => {
                const isCompleted = rem.status === 'completed' || rem.status === 'Completed';
                const isOverdue = !isCompleted && (rem.status === 'Overdue' || new Date(rem.dueDateTime).getTime() < Date.now());

                return (
                  <div
                    key={rem.id}
                    className={`bg-white dark:bg-[#151B2E] border rounded-2xl p-4 shadow-xs transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                      isCompleted
                        ? 'border-[#E2E8F0] dark:border-[#232C47] opacity-60'
                        : isOverdue
                        ? 'border-red-200 dark:border-red-900/50 hover:border-red-300 dark:hover:border-red-800'
                        : 'border-[#E2E8F0] dark:border-[#232C47] hover:border-[#CBD5E1] dark:hover:border-[#334155]'
                    }`}
                  >
                    {/* Left: Checkbox & Info */}
                    <div className="flex items-start gap-3.5 min-w-0 flex-1">
                      {/* Checkbox */}
                      <button
                        type="button"
                        onClick={() => {
                          toggleLeadReminderComplete(rem.id);
                          showToast(
                            isCompleted
                              ? `Marked "${rem.title}" as active`
                              : `Marked "${rem.title}" as completed`
                          );
                        }}
                        className={`w-5 h-5 rounded-md border flex items-center justify-center shrink-0 mt-0.5 transition-colors cursor-pointer ${
                          isCompleted
                            ? 'bg-emerald-500 border-emerald-500 text-white'
                            : 'border-[#CBD5E1] dark:border-[#475569] hover:border-[#5B46F6] text-transparent'
                        }`}
                        title={isCompleted ? 'Mark Active' : 'Mark Complete'}
                      >
                        <Check className="w-3.5 h-3.5" />
                      </button>

                      <div className="min-w-0 flex-1 space-y-1.5">
                        {/* Title & Badges */}
                        <div className="flex flex-wrap items-center gap-2">
                          <h4
                            className={`text-[14.5px] font-bold text-[#0F172A] dark:text-white leading-tight ${
                              isCompleted ? 'line-through text-[#94A3B8] dark:text-[#64748B]' : ''
                            }`}
                          >
                            {rem.title}
                          </h4>

                          {/* Priority Badge */}
                          <span
                            className={`text-[10.5px] font-bold px-2 py-0.5 rounded-md ${
                              rem.priority === 'High'
                                ? 'bg-red-50 dark:bg-red-950/40 text-red-600 dark:text-red-400 border border-red-200 dark:border-red-900/60'
                                : rem.priority === 'Low'
                                ? 'bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400 border border-blue-200 dark:border-blue-900/60'
                                : 'bg-amber-50 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400 border border-amber-200 dark:border-amber-900/60'
                            }`}
                          >
                            {rem.priority || 'Medium'}
                          </span>

                          {/* Category Tag */}
                          {rem.categoryType && (
                            <span className="text-[11px] font-medium px-2 py-0.5 rounded-md bg-slate-100 dark:bg-[#111629] text-[#64748B] dark:text-[#8E98B8] border border-slate-200 dark:border-[#26304D]">
                              {rem.categoryType}
                            </span>
                          )}

                          {/* Overdue / Due Time Badge */}
                          {isOverdue ? (
                            <span className="text-[11px] font-bold px-2 py-0.5 rounded-md bg-red-100 dark:bg-red-950/60 text-red-700 dark:text-red-300 flex items-center gap-1">
                              <Clock className="w-3 h-3" />
                              <span>{rem.overdueText || 'Overdue'}</span>
                            </span>
                          ) : (
                            <span className="text-[11px] font-medium text-[#64748B] dark:text-[#8E98B8] flex items-center gap-1">
                              <Calendar className="w-3 h-3 text-[#94A3B8]" />
                              <span>{new Date(rem.dueDateTime).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' })}</span>
                            </span>
                          )}
                        </div>

                        {/* Description / Notes */}
                        {(rem.description || rem.notes) && (
                          <p className="text-xs text-[#64748B] dark:text-[#8E98B8] leading-relaxed">
                            {rem.description || rem.notes}
                          </p>
                        )}

                        {/* Linked Entities & Assignee */}
                        <div className="flex flex-wrap items-center gap-3 pt-1 text-xs">
                          {rem.leadCode && (
                            <Link
                              to={`/leads/${rem.leadId || rem.leadCode}`}
                              className="font-semibold text-[#5B46F6] dark:text-[#818CF8] hover:underline flex items-center gap-1"
                            >
                              <span>Lead: {rem.leadCode}</span>
                              {rem.leadName && <span className="text-[#64748B] dark:text-[#8E98B8]">({rem.leadName})</span>}
                            </Link>
                          )}

                          {rem.bookingCode && (
                            <Link
                              to={`/bookings/${rem.bookingId || rem.bookingCode}`}
                              className="font-semibold text-emerald-600 dark:text-emerald-400 hover:underline flex items-center gap-1"
                            >
                              <span>Booking: {rem.bookingCode}</span>
                            </Link>
                          )}

                          {(rem.assignedTo || rem.assignee) && (
                            <span className="text-[#64748B] dark:text-[#8E98B8] flex items-center gap-1 bg-slate-50 dark:bg-[#111629] px-2 py-0.5 rounded border border-slate-200 dark:border-[#26304D]">
                              <User className="w-3 h-3 text-[#94A3B8]" />
                              <span>{rem.assignedTo || rem.assignee}</span>
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Right: Actions */}
                    <div className="flex items-center gap-1.5 shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-[#F1F5F9] dark:border-[#232C47]">
                      {/* Snooze button & popover */}
                      <div className="relative">
                        <button
                          type="button"
                          onClick={() =>
                            setSnoozeMenuReminderId(snoozeMenuReminderId === rem.id ? null : rem.id)
                          }
                          className="px-2.5 py-1.5 text-xs font-semibold rounded-lg bg-slate-100 dark:bg-[#111629] text-[#64748B] dark:text-[#CBD5E1] hover:bg-slate-200 dark:hover:bg-[#1E2640] flex items-center gap-1 transition-colors cursor-pointer"
                          title="Snooze"
                        >
                          <AlarmClock className="w-3.5 h-3.5" />
                          <span>Snooze</span>
                        </button>

                        {snoozeMenuReminderId === rem.id && (
                          <div className="absolute right-0 top-8 z-30 w-44 bg-white dark:bg-[#151B2E] border border-[#E2E8F0] dark:border-[#232C47] rounded-xl shadow-xl p-1.5 space-y-0.5 text-xs font-medium animate-in fade-in zoom-in-95 duration-100">
                            <button
                              type="button"
                              onClick={() => {
                                snoozeLeadReminder(rem.id, 1);
                                setSnoozeMenuReminderId(null);
                                showToast('Snoozed for 1 hour');
                              }}
                              className="w-full text-left px-2.5 py-1.5 rounded-lg hover:bg-slate-50 dark:hover:bg-white/5 text-[#334155] dark:text-[#CBD5E1]"
                            >
                              Snooze 1 Hour
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                snoozeLeadReminder(rem.id, 24);
                                setSnoozeMenuReminderId(null);
                                showToast('Snoozed for 24 hours');
                              }}
                              className="w-full text-left px-2.5 py-1.5 rounded-lg hover:bg-slate-50 dark:hover:bg-white/5 text-[#334155] dark:text-[#CBD5E1]"
                            >
                              Snooze 24 Hours
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                snoozeLeadReminder(rem.id, 72);
                                setSnoozeMenuReminderId(null);
                                showToast('Snoozed for 3 days');
                              }}
                              className="w-full text-left px-2.5 py-1.5 rounded-lg hover:bg-slate-50 dark:hover:bg-white/5 text-[#334155] dark:text-[#CBD5E1]"
                            >
                              Snooze 3 Days
                            </button>
                          </div>
                        )}
                      </div>

                      {/* Edit Button */}
                      <button
                        type="button"
                        onClick={() => openEditLeadReminder(rem)}
                        className="p-1.5 text-slate-500 hover:text-[#5B46F6] hover:bg-indigo-50 dark:hover:bg-indigo-950/30 rounded-lg transition-colors cursor-pointer"
                        title="Edit Reminder"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>

                      {/* Delete Button */}
                      <button
                        type="button"
                        onClick={() => {
                          deleteLeadReminder(rem.id);
                          showToast(`Reminder "${rem.title}" deleted`);
                        }}
                        className="p-1.5 text-slate-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30 rounded-lg transition-colors cursor-pointer"
                        title="Delete Reminder"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                );
              })
            ) : (
              <div className="bg-white dark:bg-[#151B2E] border border-[#E2E8F0] dark:border-[#232C47] rounded-2xl p-12 text-center space-y-3">
                <div className="w-12 h-12 rounded-full bg-slate-100 dark:bg-[#111629] flex items-center justify-center mx-auto text-[#94A3B8]">
                  <AlarmClock className="w-6 h-6" />
                </div>
                <h3 className="text-base font-bold text-[#0F172A] dark:text-white">
                  No reminders found
                </h3>
                <p className="text-xs text-[#64748B] dark:text-[#8E98B8] max-w-sm mx-auto">
                  {myFilter !== 'all'
                    ? `No reminders in the "${myFilter}" tab. Try switching tabs or clearing filters.`
                    : 'You have no scheduled reminders right now. Click "Add Reminder" to schedule your first task.'}
                </p>
                <button
                  type="button"
                  onClick={openAddLeadReminder}
                  className="bg-gradient-to-r from-[#5B46F6] to-[#6D5DFB] text-white text-xs font-semibold px-4 py-2 rounded-xl shadow-xs inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Create Reminder</span>
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* VIEW 2: BOOKING REMINDERS                                                 */}
      {/* ========================================================================= */}
      {activeTab === 'bookings' && (
        <div className="space-y-4 animate-in fade-in duration-150">
          {/* Sub Filter Pills */}
          <div className="bg-white dark:bg-[#151B2E] border border-[#E2E8F0] dark:border-[#232C47] rounded-2xl p-4 shadow-xs flex items-center gap-1.5 overflow-x-auto scrollbar-none">
            <button
              type="button"
              onClick={() => setBookingFilter('all')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
                bookingFilter === 'all'
                  ? 'bg-[#0F172A] dark:bg-white text-white dark:text-[#0F172A]'
                  : 'bg-slate-100 dark:bg-[#111629] text-[#64748B] dark:text-[#8E98B8] hover:bg-slate-200 dark:hover:bg-[#1E2640]'
              }`}
            >
              All Alerts ({bookingCounts.all})
            </button>
            <button
              type="button"
              onClick={() => setBookingFilter('departure')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap flex items-center gap-1.5 ${
                bookingFilter === 'departure'
                  ? 'bg-[#5B46F6] text-white'
                  : 'bg-slate-100 dark:bg-[#111629] text-[#64748B] dark:text-[#8E98B8] hover:bg-slate-200 dark:hover:bg-[#1E2640]'
              }`}
            >
              <Plane className="w-3.5 h-3.5" />
              <span>Departures ({bookingCounts.departures})</span>
            </button>
            <button
              type="button"
              onClick={() => setBookingFilter('payment')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap flex items-center gap-1.5 ${
                bookingFilter === 'payment'
                  ? 'bg-[#5B46F6] text-white'
                  : 'bg-slate-100 dark:bg-[#111629] text-[#64748B] dark:text-[#8E98B8] hover:bg-slate-200 dark:hover:bg-[#1E2640]'
              }`}
            >
              <CreditCard className="w-3.5 h-3.5" />
              <span>Balance Payments ({bookingCounts.payments})</span>
            </button>
            <button
              type="button"
              onClick={() => setBookingFilter('voucher')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap flex items-center gap-1.5 ${
                bookingFilter === 'voucher'
                  ? 'bg-[#5B46F6] text-white'
                  : 'bg-slate-100 dark:bg-[#111629] text-[#64748B] dark:text-[#8E98B8] hover:bg-slate-200 dark:hover:bg-[#1E2640]'
              }`}
            >
              <FileText className="w-3.5 h-3.5" />
              <span>Hotel Vouchers ({bookingCounts.vouchers})</span>
            </button>
            <button
              type="button"
              onClick={() => setBookingFilter('visa')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap flex items-center gap-1.5 ${
                bookingFilter === 'visa'
                  ? 'bg-[#5B46F6] text-white'
                  : 'bg-slate-100 dark:bg-[#111629] text-[#64748B] dark:text-[#8E98B8] hover:bg-slate-200 dark:hover:bg-[#1E2640]'
              }`}
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Visa & Passports ({bookingCounts.visas})</span>
            </button>
            <button
              type="button"
              onClick={() => setBookingFilter('completed')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
                bookingFilter === 'completed'
                  ? 'bg-emerald-600 text-white'
                  : 'bg-slate-100 dark:bg-[#111629] text-[#64748B] dark:text-[#8E98B8] hover:bg-slate-200 dark:hover:bg-[#1E2640]'
              }`}
            >
              Completed ({bookingCounts.completed})
            </button>
          </div>

          {/* Bookings List Cards */}
          <div className="space-y-3">
            {filteredBookingReminders.length > 0 ? (
              filteredBookingReminders.map((b) => {
                const isCompleted = b.status === 'completed';

                return (
                  <div
                    key={b.id}
                    className={`bg-white dark:bg-[#151B2E] border border-[#E2E8F0] dark:border-[#232C47] rounded-2xl p-5 shadow-xs transition-all flex flex-col md:flex-row md:items-center justify-between gap-4 ${
                      isCompleted ? 'opacity-60' : 'hover:border-[#CBD5E1] dark:hover:border-[#334155]'
                    }`}
                  >
                    {/* Left details */}
                    <div className="flex items-start gap-4 min-w-0 flex-1">
                      <div
                        className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 mt-0.5 ${
                          b.type === 'departure'
                            ? 'bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400 border border-blue-200 dark:border-blue-900/50'
                            : b.type === 'payment'
                            ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-900/50'
                            : b.type === 'voucher'
                            ? 'bg-amber-50 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400 border border-amber-200 dark:border-amber-900/50'
                            : 'bg-purple-50 dark:bg-purple-950/40 text-purple-600 dark:text-purple-400 border border-purple-200 dark:border-purple-900/50'
                        }`}
                      >
                        {b.type === 'departure' && <Plane className="w-5 h-5" />}
                        {b.type === 'payment' && <CreditCard className="w-5 h-5" />}
                        {b.type === 'voucher' && <FileText className="w-5 h-5" />}
                        {b.type === 'visa' && <ShieldCheck className="w-5 h-5" />}
                        {(!b.type || b.type === 'general') && <Clock className="w-5 h-5" />}
                      </div>

                      <div className="min-w-0 flex-1 space-y-1.5">
                        <div className="flex flex-wrap items-center gap-2">
                          <Link
                            to={`/bookings/${b.bookingId || b.bookingCode || b.code}`}
                            className="font-bold text-sm text-[#0F172A] dark:text-white hover:text-[#5B46F6] dark:hover:text-[#818CF8] flex items-center gap-1.5"
                          >
                            <span className="bg-[#EEF2FF] dark:bg-[#1E2642] text-[#4F46E5] dark:text-[#818CF8] text-xs font-mono px-2 py-0.5 rounded border border-[#C7D2FE] dark:border-[#312E81]">
                              {b.bookingCode || b.code || 'BK000037'}
                            </span>
                            <span>{b.clientName || b.customer}</span>
                          </Link>

                          {b.destination && (
                            <span className="text-xs text-[#64748B] dark:text-[#8E98B8]">
                              • {b.destination}
                            </span>
                          )}

                          {b.daysBefore && (
                            <span
                              className={`text-[11px] font-bold px-2 py-0.5 rounded-md ${
                                b.daysBefore.includes('1 day') || b.daysBefore.includes('2 day')
                                  ? 'bg-red-100 dark:bg-red-950/50 text-red-700 dark:text-red-300'
                                  : 'bg-amber-100 dark:bg-amber-950/50 text-amber-700 dark:text-amber-300'
                              }`}
                            >
                              {b.daysBefore}
                            </span>
                          )}

                          {b.amount && (
                            <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/30 px-2 py-0.5 rounded border border-emerald-200 dark:border-emerald-900/50">
                              {b.amount}
                            </span>
                          )}
                        </div>

                        <p className="text-[13px] font-semibold text-[#334155] dark:text-[#CBD5E1]">
                          {b.taskTitle}
                        </p>

                        {b.notes && (
                          <p className="text-xs text-[#64748B] dark:text-[#8E98B8] leading-relaxed">
                            {b.notes}
                          </p>
                        )}

                        <div className="flex flex-wrap items-center gap-4 text-xs text-[#64748B] dark:text-[#8E98B8] pt-1">
                          <span className="flex items-center gap-1">
                            <Calendar className="w-3.5 h-3.5 text-[#94A3B8]" />
                            <span>Travel Start: {b.travelDate || b.travelStart}</span>
                          </span>

                          <span className="flex items-center gap-1">
                            <Clock className="w-3.5 h-3.5 text-[#94A3B8]" />
                            <span>Due: {b.dueTime || 'Tomorrow'}</span>
                          </span>

                          {b.assignedTo && (
                            <span className="flex items-center gap-1">
                              <User className="w-3.5 h-3.5 text-[#94A3B8]" />
                              <span>{b.assignedTo}</span>
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Right actions */}
                    <div className="flex items-center gap-2 shrink-0 pt-3 md:pt-0 border-t md:border-t-0 border-[#F1F5F9] dark:border-[#232C47]">
                      {isCompleted ? (
                        <button
                          type="button"
                          onClick={() => {
                            updateBookingReminderStatus(b.id, 'pending');
                            showToast('Reopened booking reminder');
                          }}
                          className="px-3 py-1.5 rounded-xl border border-[#E2E8F0] dark:border-[#26304D] text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-white/5 cursor-pointer"
                        >
                          Reopen
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => {
                            updateBookingReminderStatus(b.id, 'completed');
                            showToast(`Task "${b.taskTitle}" marked as completed`);
                          }}
                          className="px-3.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold flex items-center gap-1.5 shadow-xs cursor-pointer"
                        >
                          <Check className="w-3.5 h-3.5" />
                          <span>Mark Done</span>
                        </button>
                      )}

                      <button
                        type="button"
                        onClick={() => openEditBookingReminder(b)}
                        className="p-2 text-slate-500 hover:text-[#5B46F6] hover:bg-indigo-50 dark:hover:bg-indigo-950/30 rounded-xl transition-colors cursor-pointer"
                        title="Edit Reminder"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          deleteBookingReminder(b.id);
                          showToast('Booking reminder deleted');
                        }}
                        className="p-2 text-slate-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30 rounded-xl transition-colors cursor-pointer"
                        title="Delete Reminder"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                );
              })
            ) : (
              <div className="bg-white dark:bg-[#151B2E] border border-[#E2E8F0] dark:border-[#232C47] rounded-2xl p-12 text-center space-y-3">
                <div className="w-12 h-12 rounded-full bg-slate-100 dark:bg-[#111629] flex items-center justify-center mx-auto text-[#94A3B8]">
                  <Plane className="w-6 h-6" />
                </div>
                <h3 className="text-base font-bold text-[#0F172A] dark:text-white">
                  No booking reminders
                </h3>
                <p className="text-xs text-[#64748B] dark:text-[#8E98B8] max-w-sm mx-auto">
                  No upcoming trip departures or payment deadlines in this category.
                </p>
                <button
                  type="button"
                  onClick={openAddBookingReminder}
                  className="bg-gradient-to-r from-[#5B46F6] to-[#6D5DFB] text-white text-xs font-semibold px-4 py-2 rounded-xl shadow-xs inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Booking Reminder</span>
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* VIEW 3: NOTIFICATIONS                                                     */}
      {/* ========================================================================= */}
      {activeTab === 'notifications' && (
        <div className="space-y-4 animate-in fade-in duration-150">
          {/* Filter Pills */}
          <div className="bg-white dark:bg-[#151B2E] border border-[#E2E8F0] dark:border-[#232C47] rounded-2xl p-4 shadow-xs flex items-center justify-between">
            <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-none">
              <button
                type="button"
                onClick={() => setNotifFilter('all')}
                className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
                  notifFilter === 'all'
                    ? 'bg-[#0F172A] dark:bg-white text-white dark:text-[#0F172A]'
                    : 'bg-slate-100 dark:bg-[#111629] text-[#64748B] dark:text-[#8E98B8] hover:bg-slate-200 dark:hover:bg-[#1E2640]'
                }`}
              >
                All ({notifications.length})
              </button>
              <button
                type="button"
                onClick={() => setNotifFilter('unread')}
                className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
                  notifFilter === 'unread'
                    ? 'bg-[#5B46F6] text-white'
                    : 'bg-slate-100 dark:bg-[#111629] text-[#64748B] dark:text-[#8E98B8] hover:bg-slate-200 dark:hover:bg-[#1E2640]'
                }`}
              >
                Unread ({unreadNotifCount})
              </button>
              <button
                type="button"
                onClick={() => setNotifFilter('reminders')}
                className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
                  notifFilter === 'reminders'
                    ? 'bg-[#5B46F6] text-white'
                    : 'bg-slate-100 dark:bg-[#111629] text-[#64748B] dark:text-[#8E98B8] hover:bg-slate-200 dark:hover:bg-[#1E2640]'
                }`}
              >
                Reminders
              </button>
              <button
                type="button"
                onClick={() => setNotifFilter('escalations')}
                className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
                  notifFilter === 'escalations'
                    ? 'bg-[#5B46F6] text-white'
                    : 'bg-slate-100 dark:bg-[#111629] text-[#64748B] dark:text-[#8E98B8] hover:bg-slate-200 dark:hover:bg-[#1E2640]'
                }`}
              >
                Escalations & Urgent
              </button>
            </div>

            <span className="text-xs text-[#94A3B8] hidden sm:inline">
              Showing {filteredNotifications.length} alerts
            </span>
          </div>

          {/* Notifications List */}
          <div className="space-y-3">
            {filteredNotifications.length > 0 ? (
              filteredNotifications.map((n) => (
                <div
                  key={n.id}
                  className={`bg-white dark:bg-[#151B2E] border rounded-2xl p-4 shadow-xs transition-all flex items-start gap-4 ${
                    !n.read
                      ? 'border-[#6366F1]/40 bg-[#EEF2FF]/40 dark:bg-[#1E2642]/40'
                      : 'border-[#E2E8F0] dark:border-[#232C47]'
                  }`}
                >
                  {/* Status dot / icon */}
                  <div className="w-9 h-9 rounded-xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center shrink-0 mt-0.5">
                    {n.type === 'quotation' ? (
                      <ArrowUpRight className="w-5 h-5 text-[#F59E0B]" />
                    ) : n.type === 'urgent' ? (
                      <AlertTriangle className="w-5 h-5 text-red-500" />
                    ) : (
                      <Bell className="w-5 h-5 text-indigo-500" />
                    )}
                  </div>

                  {/* Body */}
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex items-center gap-2">
                      <h4 className="text-sm font-bold text-[#0F172A] dark:text-white leading-tight">
                        {n.title}
                      </h4>
                      {!n.read && (
                        <span className="w-2 h-2 rounded-full bg-[#5B46F6] shrink-0" />
                      )}
                    </div>

                    <p className="text-xs text-[#64748B] dark:text-[#8E98B8] leading-relaxed">
                      {n.description || n.message}
                    </p>

                    <div className="flex items-center gap-3 pt-1 text-xs text-[#94A3B8]">
                      <span>{n.timestamp}</span>
                      {n.targetRoute && (
                        <Link
                          to={n.targetRoute}
                          onClick={() => markNotificationAsRead(n.id)}
                          className="font-semibold text-[#5B46F6] dark:text-[#818CF8] hover:underline flex items-center gap-1"
                        >
                          <span>View Details</span>
                          <ArrowUpRight className="w-3.5 h-3.5" />
                        </Link>
                      )}
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-1 shrink-0">
                    {!n.read && (
                      <button
                        type="button"
                        onClick={() => {
                          markNotificationAsRead(n.id);
                          showToast('Marked as read');
                        }}
                        className="p-1.5 text-slate-400 hover:text-emerald-600 rounded-lg transition-colors cursor-pointer"
                        title="Mark as Read"
                      >
                        <Check className="w-4 h-4" />
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        deleteNotification(n.id);
                        showToast('Notification dismissed');
                      }}
                      className="p-1.5 text-slate-400 hover:text-red-600 rounded-lg transition-colors cursor-pointer"
                      title="Dismiss"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))
            ) : (
              <div className="bg-white dark:bg-[#151B2E] border border-[#E2E8F0] dark:border-[#232C47] rounded-2xl p-12 text-center space-y-2">
                <div className="w-12 h-12 rounded-full bg-slate-100 dark:bg-[#111629] flex items-center justify-center mx-auto text-[#94A3B8]">
                  <Bell className="w-6 h-6" />
                </div>
                <h3 className="text-base font-bold text-[#0F172A] dark:text-white">
                  No notifications
                </h3>
                <p className="text-xs text-[#64748B] dark:text-[#8E98B8]">
                  You are all caught up with your CRM alerts.
                </p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL: ADD / EDIT LEAD REMINDER                                           */}
      {/* ========================================================================= */}
      {showLeadModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4 animate-in fade-in duration-200">
          <div className="bg-white dark:bg-[#151B2E] border border-[#E2E8F0] dark:border-[#232C47] rounded-2xl w-full max-w-lg shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
            <div className="px-6 py-4 border-b border-[#F1F5F9] dark:border-[#232C47] flex items-center justify-between">
              <h3 className="text-base font-bold text-[#0F172A] dark:text-white flex items-center gap-2">
                <AlarmClock className="w-4 h-4 text-[#5B46F6]" />
                <span>{editingLeadReminderId ? 'Edit Reminder' : 'Add New Reminder'}</span>
              </h3>
              <button
                type="button"
                onClick={() => setShowLeadModal(false)}
                className="text-[#94A3B8] hover:text-[#0F172A] dark:hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveLeadReminder} className="p-6 space-y-4 overflow-y-auto">
              <div>
                <label className="block text-xs font-bold text-[#0F172A] dark:text-white mb-1">
                  Title <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Call Rahul Sharma regarding Bali flight options"
                  value={modalTitle}
                  onChange={(e) => setModalTitle(e.target.value)}
                  className="w-full bg-[#F8FAFC] dark:bg-[#111629] border border-[#E2E8F0] dark:border-[#26304D] rounded-xl px-3.5 py-2 text-xs text-[#0F172A] dark:text-white focus:outline-hidden focus:border-[#5B46F6]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-[#0F172A] dark:text-white mb-1">
                    Linked Lead
                  </label>
                  <select
                    value={modalLeadId}
                    onChange={(e) => setModalLeadId(e.target.value)}
                    className="w-full bg-[#F8FAFC] dark:bg-[#111629] border border-[#E2E8F0] dark:border-[#26304D] rounded-xl px-3 py-2 text-xs text-[#0F172A] dark:text-white focus:outline-hidden focus:border-[#5B46F6]"
                  >
                    <option value="">None (General Task)</option>
                    {leads.map((l) => (
                      <option key={l.id} value={l.id}>
                        {l.leadId} - {l.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#0F172A] dark:text-white mb-1">
                    Linked Booking
                  </label>
                  <select
                    value={modalBookingId}
                    onChange={(e) => setModalBookingId(e.target.value)}
                    className="w-full bg-[#F8FAFC] dark:bg-[#111629] border border-[#E2E8F0] dark:border-[#26304D] rounded-xl px-3 py-2 text-xs text-[#0F172A] dark:text-white focus:outline-hidden focus:border-[#5B46F6]"
                  >
                    <option value="">None</option>
                    {bookings.map((b) => (
                      <option key={b.id} value={b.id}>
                        {b.bookingCode} - {b.customerName}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-[#0F172A] dark:text-white mb-1">
                    Due Date & Time <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="datetime-local"
                    required
                    value={modalDueDateTime}
                    onChange={(e) => setModalDueDateTime(e.target.value)}
                    className="w-full bg-[#F8FAFC] dark:bg-[#111629] border border-[#E2E8F0] dark:border-[#26304D] rounded-xl px-3 py-2 text-xs text-[#0F172A] dark:text-white focus:outline-hidden focus:border-[#5B46F6]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#0F172A] dark:text-white mb-1">
                    Priority
                  </label>
                  <select
                    value={modalPriority}
                    onChange={(e) => setModalPriority(e.target.value as any)}
                    className="w-full bg-[#F8FAFC] dark:bg-[#111629] border border-[#E2E8F0] dark:border-[#26304D] rounded-xl px-3 py-2 text-xs text-[#0F172A] dark:text-white focus:outline-hidden focus:border-[#5B46F6]"
                  >
                    <option value="High">High</option>
                    <option value="Medium">Medium</option>
                    <option value="Low">Low</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-[#0F172A] dark:text-white mb-1">
                    Category Type
                  </label>
                  <select
                    value={modalCategory}
                    onChange={(e) => setModalCategory(e.target.value)}
                    className="w-full bg-[#F8FAFC] dark:bg-[#111629] border border-[#E2E8F0] dark:border-[#26304D] rounded-xl px-3 py-2 text-xs text-[#0F172A] dark:text-white focus:outline-hidden focus:border-[#5B46F6]"
                  >
                    <option value="First contact">First contact</option>
                    <option value="Follow up">Follow up</option>
                    <option value="Quotation revision">Quotation revision</option>
                    <option value="Payment follow-up">Payment follow-up</option>
                    <option value="Document collection">Document collection</option>
                    <option value="General task">General task</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#0F172A] dark:text-white mb-1">
                    Assigned To
                  </label>
                  <select
                    value={modalAssignee}
                    onChange={(e) => setModalAssignee(e.target.value)}
                    className="w-full bg-[#F8FAFC] dark:bg-[#111629] border border-[#E2E8F0] dark:border-[#26304D] rounded-xl px-3 py-2 text-xs text-[#0F172A] dark:text-white focus:outline-hidden focus:border-[#5B46F6]"
                  >
                    <option value="Harish">Harish (Agency Admin)</option>
                    <option value="Venkay">Venkay (Company User)</option>
                    <option value="Mohammed Adnan Shaikh">Mohammed Adnan Shaikh</option>
                    <option value="Veda K N">Veda K N</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#0F172A] dark:text-white mb-1">
                  Notes / Instructions
                </label>
                <textarea
                  rows={3}
                  placeholder="Add any specific context or reminders for this call..."
                  value={modalNotes}
                  onChange={(e) => setModalNotes(e.target.value)}
                  className="w-full bg-[#F8FAFC] dark:bg-[#111629] border border-[#E2E8F0] dark:border-[#26304D] rounded-xl px-3.5 py-2 text-xs text-[#0F172A] dark:text-white focus:outline-hidden focus:border-[#5B46F6]"
                />
              </div>

              <div className="pt-3 border-t border-[#F1F5F9] dark:border-[#232C47] flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setShowLeadModal(false)}
                  className="px-4 py-2 rounded-xl border border-[#E2E8F0] dark:border-[#26304D] text-xs font-semibold text-[#64748B] dark:text-[#CBD5E1] hover:bg-slate-50 dark:hover:bg-white/5 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="bg-gradient-to-r from-[#5B46F6] to-[#6D5DFB] text-white text-xs font-semibold px-5 py-2 rounded-xl shadow-xs cursor-pointer"
                >
                  {editingLeadReminderId ? 'Save Changes' : 'Create Reminder'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL: ADD / EDIT BOOKING REMINDER                                        */}
      {/* ========================================================================= */}
      {showBookingModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4 animate-in fade-in duration-200">
          <div className="bg-white dark:bg-[#151B2E] border border-[#E2E8F0] dark:border-[#232C47] rounded-2xl w-full max-w-lg shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
            <div className="px-6 py-4 border-b border-[#F1F5F9] dark:border-[#232C47] flex items-center justify-between">
              <h3 className="text-base font-bold text-[#0F172A] dark:text-white flex items-center gap-2">
                <Plane className="w-4 h-4 text-[#5B46F6]" />
                <span>{editingBookingReminderId ? 'Edit Booking Reminder' : 'Add Booking Reminder'}</span>
              </h3>
              <button
                type="button"
                onClick={() => setShowBookingModal(false)}
                className="text-[#94A3B8] hover:text-[#0F172A] dark:hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveBookingReminder} className="p-6 space-y-4 overflow-y-auto">
              <div>
                <label className="block text-xs font-bold text-[#0F172A] dark:text-white mb-1">
                  Select Booking <span className="text-red-500">*</span>
                </label>
                <select
                  required
                  value={bModalBookingId}
                  onChange={(e) => setBModalBookingId(e.target.value)}
                  className="w-full bg-[#F8FAFC] dark:bg-[#111629] border border-[#E2E8F0] dark:border-[#26304D] rounded-xl px-3 py-2 text-xs text-[#0F172A] dark:text-white focus:outline-hidden focus:border-[#5B46F6]"
                >
                  {bookings.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.bookingCode} - {b.customerName} ({b.destination})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#0F172A] dark:text-white mb-1">
                  Task Title <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Collect Final Balance Payment & Issue Tickets"
                  value={bModalTaskTitle}
                  onChange={(e) => setBModalTaskTitle(e.target.value)}
                  className="w-full bg-[#F8FAFC] dark:bg-[#111629] border border-[#E2E8F0] dark:border-[#26304D] rounded-xl px-3.5 py-2 text-xs text-[#0F172A] dark:text-white focus:outline-hidden focus:border-[#5B46F6]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-[#0F172A] dark:text-white mb-1">
                    Alert Type
                  </label>
                  <select
                    value={bModalType}
                    onChange={(e) => setBModalType(e.target.value as any)}
                    className="w-full bg-[#F8FAFC] dark:bg-[#111629] border border-[#E2E8F0] dark:border-[#26304D] rounded-xl px-3 py-2 text-xs text-[#0F172A] dark:text-white focus:outline-hidden focus:border-[#5B46F6]"
                  >
                    <option value="departure">Trip Departure (Travel Start)</option>
                    <option value="payment">Balance Payment Due</option>
                    <option value="voucher">Hotel Voucher Cutoff</option>
                    <option value="visa">Visa & Passport Verification</option>
                    <option value="general">General Task</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#0F172A] dark:text-white mb-1">
                    Amount (if payment)
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. ₹1,85,000"
                    value={bModalAmount}
                    onChange={(e) => setBModalAmount(e.target.value)}
                    className="w-full bg-[#F8FAFC] dark:bg-[#111629] border border-[#E2E8F0] dark:border-[#26304D] rounded-xl px-3.5 py-2 text-xs text-[#0F172A] dark:text-white focus:outline-hidden focus:border-[#5B46F6]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-[#0F172A] dark:text-white mb-1">
                    Due Date & Time
                  </label>
                  <input
                    type="datetime-local"
                    value={bModalDueTime}
                    onChange={(e) => setBModalDueTime(e.target.value)}
                    className="w-full bg-[#F8FAFC] dark:bg-[#111629] border border-[#E2E8F0] dark:border-[#26304D] rounded-xl px-3 py-2 text-xs text-[#0F172A] dark:text-white focus:outline-hidden focus:border-[#5B46F6]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#0F172A] dark:text-white mb-1">
                    Assigned To
                  </label>
                  <select
                    value={bModalAssignee}
                    onChange={(e) => setBModalAssignee(e.target.value)}
                    className="w-full bg-[#F8FAFC] dark:bg-[#111629] border border-[#E2E8F0] dark:border-[#26304D] rounded-xl px-3 py-2 text-xs text-[#0F172A] dark:text-white focus:outline-hidden focus:border-[#5B46F6]"
                  >
                    <option value="Harish">Harish (Agency Admin)</option>
                    <option value="Venkay">Venkay (Company User)</option>
                    <option value="Mohammed Adnan Shaikh">Mohammed Adnan Shaikh</option>
                    <option value="Veda K N">Veda K N</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#0F172A] dark:text-white mb-1">
                  Notes
                </label>
                <textarea
                  rows={3}
                  placeholder="Details regarding voucher cutoff or passenger documents..."
                  value={bModalNotes}
                  onChange={(e) => setBModalNotes(e.target.value)}
                  className="w-full bg-[#F8FAFC] dark:bg-[#111629] border border-[#E2E8F0] dark:border-[#26304D] rounded-xl px-3.5 py-2 text-xs text-[#0F172A] dark:text-white focus:outline-hidden focus:border-[#5B46F6]"
                />
              </div>

              <div className="pt-3 border-t border-[#F1F5F9] dark:border-[#232C47] flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setShowBookingModal(false)}
                  className="px-4 py-2 rounded-xl border border-[#E2E8F0] dark:border-[#26304D] text-xs font-semibold text-[#64748B] dark:text-[#CBD5E1] hover:bg-slate-50 dark:hover:bg-white/5 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="bg-gradient-to-r from-[#5B46F6] to-[#6D5DFB] text-white text-xs font-semibold px-5 py-2 rounded-xl shadow-xs cursor-pointer"
                >
                  {editingBookingReminderId ? 'Save Changes' : 'Add Reminder'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
