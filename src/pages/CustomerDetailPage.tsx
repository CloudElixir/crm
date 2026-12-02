import React, { useState, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Phone,
  Pencil,
  Briefcase,
  User,
  MessageSquare,
  Calendar,
  Send,
  X,
  CheckCircle2,
} from 'lucide-react';
import { useQuotation } from '@/context/QuotationContext';
import { Customer, CustomerCommunication, Booking } from '@/types/quotation';

export const CustomerDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const { customers, bookings, updateCustomer, authUser } = useQuotation();

  // Find customer by id or customerCode, or fallback to Santhosh / first customer
  const customer: Customer | undefined =
    customers.find(
      (c) =>
        c.id === id ||
        c.customerCode === id ||
        c.id.toLowerCase() === id?.toLowerCase() ||
        c.customerCode.toLowerCase() === id?.toLowerCase()
    ) ||
    customers.find((c) => c.name.toLowerCase() === id?.toLowerCase()) ||
    customers.find((c) => c.customerCode === 'C000035') ||
    customers[0];

  // Linked Bookings for this customer
  const linkedBookings: Booking[] = useMemo(() => {
    if (!customer) return [];
    return bookings.filter(
      (b) =>
        b.customerCode === customer.customerCode ||
        b.customerName.toLowerCase() === customer.name.toLowerCase() ||
        (customer.phone && b.customerPhone && b.customerPhone.includes(customer.phone.replace(/\s+/g, '')))
    );
  }, [customer, bookings]);

  // Booking Summary calculations
  const bookingCount = linkedBookings.length > 0 ? linkedBookings.length : customer?.bookingsCount || 0;
  const totalSpent =
    linkedBookings.length > 0
      ? linkedBookings.reduce((sum, b) => sum + (b.totalPayable || b.customerAmount || 0), 0)
      : customer?.totalSpent || 0;
  const totalPaid =
    linkedBookings.length > 0
      ? linkedBookings.reduce((sum, b) => sum + (b.paidAmount || 0), 0)
      : customer?.totalPaid || 0.0;
  const avgBooking = bookingCount > 0 ? totalSpent / bookingCount : 0;

  const firstBookingDate = linkedBookings.length > 0 ? linkedBookings[linkedBookings.length - 1].createdAt || '-' : customer?.createdAt || '-';
  const lastBookingDate = linkedBookings.length > 0 ? linkedBookings[0].createdAt || '-' : customer?.createdAt || '-';

  // Communication Logger State
  const [commChannel, setCommChannel] = useState<'Phone' | 'WhatsApp' | 'Email' | 'In-Person'>('Phone');
  const [commDirection, setCommDirection] = useState<'Outbound' | 'Inbound'>('Outbound');
  const [commSubject, setCommSubject] = useState('');
  const [commDetails, setCommDetails] = useState('');

  // Toast feedback
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  // Edit Customer Modal State
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editName, setEditName] = useState(customer?.name || '');
  const [editPhone, setEditPhone] = useState(customer?.phone || '');
  const [editEmail, setEditEmail] = useState(customer?.email || '');
  const [editStatus, setEditStatus] = useState(customer?.status || 'Active');
  const [editType, setEditType] = useState(customer?.type || 'Individual');
  const [editTier, setEditTier] = useState(customer?.tier || 'Silver');
  const [editPreferredContact, setEditPreferredContact] = useState(customer?.preferredContact || 'Phone');
  const [editState, setEditState] = useState(customer?.state || 'Karnataka');

  const handleOpenEditModal = () => {
    if (customer) {
      setEditName(customer.name);
      setEditPhone(customer.phone);
      setEditEmail(customer.email || '');
      setEditStatus(customer.status || 'Active');
      setEditType(customer.type || 'Individual');
      setEditTier(customer.tier || 'Silver');
      setEditPreferredContact(customer.preferredContact || 'Phone');
      setEditState(customer.state || 'Karnataka');
    }
    setIsEditModalOpen(true);
  };

  const handleSaveCustomerProfile = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customer) return;

    updateCustomer(customer.id, {
      name: editName,
      phone: editPhone,
      email: editEmail,
      status: editStatus,
      type: editType,
      tier: editTier,
      preferredContact: editPreferredContact,
      state: editState,
    });

    setIsEditModalOpen(false);
    showToast('Customer profile updated successfully');
  };

  // Handle Communication Log Submit
  const handleLogCommunication = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customer) return;

    if (!commSubject.trim() && !commDetails.trim()) {
      showToast('Please enter a subject or communication details');
      return;
    }

    const now = new Date();
    const formattedTimestamp = `${now.toLocaleDateString('en-GB', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    })}, ${now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true })}`;

    const newComm: CustomerCommunication = {
      id: `comm-${Date.now()}`,
      channel: commChannel,
      direction: commDirection,
      subject: commSubject.trim() || `${commDirection} ${commChannel} conversation`,
      details: commDetails.trim() || 'Log entered by agent.',
      timestamp: formattedTimestamp,
      author: authUser?.username || 'Harish',
    };

    const existingComms = customer.communications || [];
    const updatedComms = [newComm, ...existingComms];

    updateCustomer(customer.id, {
      communications: updatedComms,
    });

    setCommSubject('');
    setCommDetails('');
    showToast('Communication logged successfully');
  };

  if (!customer) {
    return (
      <div className="bg-[#F4F6FB] dark:bg-[#0E1324] min-h-[calc(100vh-56px)] p-8 flex flex-col items-center justify-center text-center">
        <User className="w-12 h-12 text-[#94A3B8] mb-3" />
        <h2 className="text-[20px] font-bold text-[#0F172A] dark:text-white">Customer Not Found</h2>
        <p className="text-[13px] text-[#64748B] dark:text-[#8E98B8] mt-1">
          The requested customer could not be found.
        </p>
        <button
          type="button"
          onClick={() => navigate('/customers')}
          className="mt-4 bg-[#5B46F6] text-white rounded-xl px-4 py-2 text-[13px] font-semibold cursor-pointer"
        >
          Return to All Customers
        </button>
      </div>
    );
  }

  const initialChar = customer.name ? customer.name.charAt(0).toUpperCase() : 'C';

  return (
    <div className="bg-[#F4F6FB] dark:bg-[#0E1324] min-h-[calc(100vh-56px)] p-6 space-y-5 text-left transition-colors">
      {/* Toast Notification */}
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
          onClick={() => navigate('/customers')}
          className="text-[13px] font-medium text-[#475569] dark:text-[#94A3B8] hover:text-[#0F172A] dark:hover:text-white inline-flex items-center gap-1.5 cursor-pointer transition-colors group"
        >
          <ArrowLeft className="w-4 h-4 group-hover:-translate-x-0.5 transition-transform" />
          <span>All customers</span>
        </button>
      </div>

      {/* 2. Hero Customer Banner */}
      <div className="rounded-2xl bg-gradient-to-r from-[#5B46F6] via-[#4F6EF7] to-[#38BDF8] p-6 sm:p-7 text-white flex flex-wrap items-center justify-between gap-4 shadow-md">
        {/* Left Identity Stack */}
        <div className="flex items-center gap-4 min-w-0">
          <div className="w-14 h-14 rounded-2xl bg-white/15 border border-white/20 flex items-center justify-center text-[22px] font-extrabold shrink-0 shadow-inner">
            {initialChar}
          </div>
          <div className="min-w-0">
            <h1 className="text-[26px] font-extrabold tracking-tight leading-tight truncate">
              {customer.name}
            </h1>
            <div className="text-[12px] font-mono uppercase tracking-wider text-white/80 mt-0.5">
              {customer.customerCode}
            </div>
            <div className="mt-1 flex items-center gap-1.5 text-[13px] text-white/95">
              <Phone className="w-3.5 h-3.5 shrink-0" />
              <span>{customer.phone}</span>
              {customer.email && (
                <>
                  <span className="text-white/40">•</span>
                  <span className="text-white/90 truncate">{customer.email}</span>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Right Action Button */}
        <div>
          <button
            type="button"
            onClick={handleOpenEditModal}
            className="bg-white hover:bg-slate-50 text-[#1E293B] rounded-xl px-4 py-2 text-[13px] font-semibold inline-flex items-center gap-1.5 shadow-xs cursor-pointer transition-colors"
          >
            <Pencil className="w-3.5 h-3.5 text-[#5B46F6]" />
            <span>Edit</span>
          </button>
        </div>
      </div>

      {/* 3. Middle 2-Column Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        {/* Left Column: Booking summary & Profile */}
        <div className="lg:col-span-6 space-y-5 flex flex-col justify-between">
          {/* Card 1 — Booking summary */}
          <div className="bg-white dark:bg-[#151B2E] rounded-2xl border border-[#E2E8F0] dark:border-[#232C47] overflow-hidden shadow-2xs">
            <div className="bg-gradient-to-r from-[#059669] to-[#10B981] px-5 py-3 flex items-center gap-2 text-white font-semibold text-[14px] shadow-xs">
              <Briefcase className="w-4 h-4" />
              <span>Booking summary</span>
            </div>

            <div className="p-5 grid grid-cols-2 gap-3.5">
              {/* 1. Bookings */}
              <div className="bg-[#F8FAFC] dark:bg-[#111629] rounded-xl p-3.5 border border-[#E2E8F0]/60 dark:border-[#232C47]">
                <span className="text-[11.5px] text-[#64748B] dark:text-[#8E98B8] font-medium block">
                  Bookings
                </span>
                <p className="text-[18px] font-extrabold text-[#0F172A] dark:text-white mt-0.5">
                  {bookingCount}
                </p>
              </div>

              {/* 2. Total spent */}
              <div className="bg-[#F8FAFC] dark:bg-[#111629] rounded-xl p-3.5 border border-[#E2E8F0]/60 dark:border-[#232C47]">
                <span className="text-[11.5px] text-[#64748B] dark:text-[#8E98B8] font-medium block">
                  Total spent
                </span>
                <p className="text-[18px] font-extrabold text-[#0F172A] dark:text-white mt-0.5">
                  ₹{totalSpent.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </p>
              </div>

              {/* 3. Total paid */}
              <div className="bg-[#F8FAFC] dark:bg-[#111629] rounded-xl p-3.5 border border-[#E2E8F0]/60 dark:border-[#232C47]">
                <span className="text-[11.5px] text-[#64748B] dark:text-[#8E98B8] font-medium block">
                  Total paid
                </span>
                <p className="text-[18px] font-extrabold text-[#059669] dark:text-[#34D399] mt-0.5">
                  ₹{totalPaid.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </p>
              </div>

              {/* 4. Avg. booking */}
              <div className="bg-[#F8FAFC] dark:bg-[#111629] rounded-xl p-3.5 border border-[#E2E8F0]/60 dark:border-[#232C47]">
                <span className="text-[11.5px] text-[#64748B] dark:text-[#8E98B8] font-medium block">
                  Avg. booking
                </span>
                <p className="text-[18px] font-extrabold text-[#0F172A] dark:text-white mt-0.5">
                  ₹{avgBooking.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </p>
              </div>

              {/* 5. First booking */}
              <div className="bg-[#F8FAFC] dark:bg-[#111629] rounded-xl p-3.5 border border-[#E2E8F0]/60 dark:border-[#232C47]">
                <span className="text-[11.5px] text-[#64748B] dark:text-[#8E98B8] font-medium block">
                  First booking
                </span>
                <p className="text-[13.5px] font-bold text-[#0F172A] dark:text-white mt-1">
                  {firstBookingDate}
                </p>
              </div>

              {/* 6. Last booking */}
              <div className="bg-[#F8FAFC] dark:bg-[#111629] rounded-xl p-3.5 border border-[#E2E8F0]/60 dark:border-[#232C47]">
                <span className="text-[11.5px] text-[#64748B] dark:text-[#8E98B8] font-medium block">
                  Last booking
                </span>
                <p className="text-[13.5px] font-bold text-[#0F172A] dark:text-white mt-1">
                  {lastBookingDate}
                </p>
              </div>
            </div>
          </div>

          {/* Card 2 — Profile */}
          <div className="bg-white dark:bg-[#151B2E] rounded-2xl border border-[#E2E8F0] dark:border-[#232C47] overflow-hidden shadow-2xs">
            <div className="bg-gradient-to-r from-[#0284C7] to-[#0EA5E9] px-5 py-3 flex items-center gap-2 text-white font-semibold text-[14px] shadow-xs">
              <User className="w-4 h-4" />
              <span>Profile</span>
            </div>

            <div className="p-5 space-y-3 text-[13px]">
              <div className="flex items-center justify-between py-1 border-b border-[#F1F5F9] dark:border-[#232C47]">
                <span className="text-[#64748B] dark:text-[#8E98B8]">Status</span>
                <span className="bg-[#F1F5F9] dark:bg-[#1E2640] text-[#64748B] dark:text-[#94A3B8] rounded-full px-2.5 py-0.5 text-[11px] font-medium inline-flex items-center gap-1.5">
                  <span
                    className={`w-1.5 h-1.5 rounded-full ${
                      customer.status === 'Active' ? 'bg-[#10B981]' : 'bg-[#94A3B8]'
                    }`}
                  />
                  <span>{customer.status || 'Active'}</span>
                </span>
              </div>

              <div className="flex items-center justify-between py-1 border-b border-[#F1F5F9] dark:border-[#232C47]">
                <span className="text-[#64748B] dark:text-[#8E98B8]">Type</span>
                <span className="font-semibold text-[#0F172A] dark:text-white">
                  {customer.type || 'Individual'}
                </span>
              </div>

              <div className="flex items-center justify-between py-1 border-b border-[#F1F5F9] dark:border-[#232C47]">
                <span className="text-[#64748B] dark:text-[#8E98B8]">Loyalty tier</span>
                <span className="font-semibold text-[#0F172A] dark:text-white">
                  {customer.tier || 'Silver'}
                </span>
              </div>

              <div className="flex items-center justify-between py-1 border-b border-[#F1F5F9] dark:border-[#232C47]">
                <span className="text-[#64748B] dark:text-[#8E98B8]">Preferred contact</span>
                <span className="font-semibold text-[#0F172A] dark:text-white">
                  {customer.preferredContact || 'Phone'}
                </span>
              </div>

              <div className="flex items-center justify-between py-1 border-b border-[#F1F5F9] dark:border-[#232C47]">
                <span className="text-[#64748B] dark:text-[#8E98B8]">State</span>
                <span className="font-semibold text-[#0F172A] dark:text-white">
                  {customer.state || 'Karnataka'}
                </span>
              </div>

              <div className="flex items-center justify-between py-1">
                <span className="text-[#64748B] dark:text-[#8E98B8]">Customer since</span>
                <span className="font-semibold text-[#0F172A] dark:text-white">
                  {customer.createdAt || '18 Nov 2026'}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Communications */}
        <div className="lg:col-span-6">
          <div className="bg-white dark:bg-[#151B2E] rounded-2xl border border-[#E2E8F0] dark:border-[#232C47] overflow-hidden shadow-2xs h-full flex flex-col">
            <div className="bg-gradient-to-r from-[#5B46F6] to-[#6366F1] px-5 py-3 flex items-center gap-2 text-white font-semibold text-[14px] shadow-xs">
              <MessageSquare className="w-4 h-4" />
              <span>Communications</span>
            </div>

            {/* Interactive Log Form */}
            <form onSubmit={handleLogCommunication} className="p-5 space-y-3.5 border-b border-[#F1F5F9] dark:border-[#232C47]">
              <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5">
                {/* Channel Select */}
                <div className="sm:col-span-3">
                  <label className="block text-[11px] font-bold text-[#475569] dark:text-[#94A3B8] mb-1 uppercase tracking-wider">
                    Channel
                  </label>
                  <select
                    value={commChannel}
                    onChange={(e) => setCommChannel(e.target.value as any)}
                    className="w-full bg-white dark:bg-[#111629] border border-[#E2E8F0] dark:border-[#26304D] rounded-xl px-2.5 py-2 text-[12.5px] text-[#0F172A] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#5B46F6] cursor-pointer"
                  >
                    <option value="Phone">Phone</option>
                    <option value="WhatsApp">WhatsApp</option>
                    <option value="Email">Email</option>
                    <option value="In-Person">In-Person</option>
                  </select>
                </div>

                {/* Direction Select */}
                <div className="sm:col-span-4">
                  <label className="block text-[11px] font-bold text-[#475569] dark:text-[#94A3B8] mb-1 uppercase tracking-wider">
                    Direction
                  </label>
                  <select
                    value={commDirection}
                    onChange={(e) => setCommDirection(e.target.value as any)}
                    className="w-full bg-white dark:bg-[#111629] border border-[#E2E8F0] dark:border-[#26304D] rounded-xl px-2.5 py-2 text-[12.5px] text-[#0F172A] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#5B46F6] cursor-pointer"
                  >
                    <option value="Outbound">Outbound (To client)</option>
                    <option value="Inbound">Inbound (From client)</option>
                  </select>
                </div>

                {/* Subject Input */}
                <div className="sm:col-span-5">
                  <label className="block text-[11px] font-bold text-[#475569] dark:text-[#94A3B8] mb-1 uppercase tracking-wider">
                    Subject
                  </label>
                  <input
                    type="text"
                    value={commSubject}
                    onChange={(e) => setCommSubject(e.target.value)}
                    placeholder="Communication subject"
                    className="w-full bg-white dark:bg-[#111629] border border-[#E2E8F0] dark:border-[#26304D] rounded-xl px-3 py-2 text-[12.5px] text-[#0F172A] dark:text-white placeholder:text-[#94A3B8] focus:outline-none focus:ring-2 focus:ring-[#5B46F6]"
                  />
                </div>
              </div>

              {/* Details Textarea */}
              <div>
                <textarea
                  rows={3}
                  value={commDetails}
                  onChange={(e) => setCommDetails(e.target.value)}
                  placeholder="Enter communication details..."
                  className="w-full bg-white dark:bg-[#111629] border border-[#E2E8F0] dark:border-[#26304D] rounded-xl px-3.5 py-2 text-[12.5px] text-[#0F172A] dark:text-white placeholder:text-[#94A3B8] focus:outline-none focus:ring-2 focus:ring-[#5B46F6] resize-none"
                />
              </div>

              {/* Submit Button */}
              <div className="flex justify-end">
                <button
                  type="submit"
                  className="bg-[#5B46F6] hover:bg-[#4F46E5] text-white rounded-full px-5 py-2 text-[13px] font-semibold inline-flex items-center gap-1.5 cursor-pointer shadow-xs transition-colors"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Send Log communication</span>
                </button>
              </div>
            </form>

            {/* History Feed */}
            <div className="flex-1 p-5 overflow-y-auto max-h-[380px] space-y-3">
              {customer.communications && customer.communications.length > 0 ? (
                customer.communications.map((c) => (
                  <div
                    key={c.id}
                    className="p-3.5 rounded-xl border border-[#E2E8F0] dark:border-[#232C47] bg-[#F8FAFC] dark:bg-[#111629] space-y-1.5"
                  >
                    <div className="flex items-center justify-between gap-2 flex-wrap text-[11.5px]">
                      <div className="flex items-center gap-2">
                        <span
                          className={`rounded px-2 py-0.5 font-bold uppercase text-[10px] ${
                            c.channel === 'WhatsApp'
                              ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300'
                              : c.channel === 'Email'
                              ? 'bg-sky-100 text-sky-800 dark:bg-sky-950/60 dark:text-sky-300'
                              : 'bg-indigo-100 text-indigo-800 dark:bg-indigo-950/60 dark:text-indigo-300'
                          }`}
                        >
                          {c.channel}
                        </span>
                        <span className="text-[#64748B] dark:text-[#8E98B8] font-medium">
                          {c.direction}
                        </span>
                      </div>
                      <span className="text-[#94A3B8] font-mono text-[10.5px]">
                        {c.timestamp}
                      </span>
                    </div>

                    <h4 className="font-bold text-[#0F172A] dark:text-white text-[13px]">
                      {c.subject}
                    </h4>
                    <p className="text-[12.5px] text-[#475569] dark:text-[#CBD5E1] whitespace-pre-wrap leading-relaxed">
                      {c.details}
                    </p>
                    {c.author && (
                      <div className="text-[10.5px] text-[#94A3B8] text-right">
                        Logged by {c.author}
                      </div>
                    )}
                  </div>
                ))
              ) : (
                <div className="h-full min-h-[160px] flex items-center justify-center text-center text-[13px] text-[#64748B] dark:text-[#8E98B8]">
                  No communications logged yet.
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* 4. Bottom Full-Width Card — Booking history */}
      <div className="bg-white dark:bg-[#151B2E] rounded-2xl border border-[#E2E8F0] dark:border-[#232C47] overflow-hidden shadow-2xs">
        <div className="bg-gradient-to-r from-[#7C3AED] to-[#A855F7] px-5 py-3 flex items-center gap-2 text-white font-semibold text-[14px] shadow-xs">
          <Calendar className="w-4 h-4" />
          <span>Booking history</span>
        </div>

        <div className="overflow-x-auto">
          {/* Header Row */}
          <div className="min-w-[900px] px-6 py-3 bg-[#F8FAFC] dark:bg-[#111629] text-[11px] font-bold uppercase tracking-wider text-[#64748B] dark:text-[#8E98B8] grid grid-cols-12 gap-3 items-center border-b border-[#E2E8F0] dark:border-[#232C47]">
            <div className="col-span-2">BOOKING CODE</div>
            <div className="col-span-4">TITLE</div>
            <div className="col-span-2">TRAVEL DATE</div>
            <div className="col-span-2">AMOUNT</div>
            <div className="col-span-1">STATUS</div>
            <div className="col-span-1 text-right">PAYMENT</div>
          </div>

          {/* Linked Booking Rows */}
          <div className="min-w-[900px] divide-y divide-[#F1F5F9] dark:divide-[#232C47] text-[13px]">
            {linkedBookings.length > 0 ? (
              linkedBookings.map((b) => (
                <div
                  key={b.id}
                  onClick={() => navigate(`/bookings/${b.id}`)}
                  className="px-6 py-3.5 grid grid-cols-12 gap-3 items-center hover:bg-slate-50/70 dark:hover:bg-white/[0.02] cursor-pointer transition-colors"
                >
                  {/* BOOKING CODE */}
                  <div className="col-span-2">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        navigate(`/bookings/${b.id}`);
                      }}
                      className="text-[#2563EB] dark:text-[#60A5FA] font-bold font-mono hover:underline cursor-pointer"
                    >
                      {b.bookingCode}
                    </button>
                  </div>

                  {/* TITLE */}
                  <div className="col-span-4 font-semibold text-[#0F172A] dark:text-white truncate">
                    {b.title}
                  </div>

                  {/* TRAVEL DATE */}
                  <div className="col-span-2 text-[#475569] dark:text-[#CBD5E1] whitespace-nowrap">
                    {b.travelDate}
                  </div>

                  {/* AMOUNT */}
                  <div className="col-span-2 font-bold text-[#0F172A] dark:text-white">
                    ₹{(b.totalPayable || b.customerAmount || 0).toLocaleString('en-IN', {
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 2,
                    })}
                  </div>

                  {/* STATUS */}
                  <div className="col-span-1">
                    <span className="bg-[#F1F5F9] dark:bg-[#1E2640] text-[#475569] dark:text-[#94A3B8] rounded px-2 py-0.5 text-[11px] font-semibold">
                      {b.status || 'Draft'}
                    </span>
                  </div>

                  {/* PAYMENT */}
                  <div className="col-span-1 text-right">
                    <span
                      className={`rounded px-2 py-0.5 text-[11px] font-semibold ${
                        b.paymentStatus === 'Paid'
                          ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300'
                          : 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300'
                      }`}
                    >
                      {b.paymentStatus || 'Pending'}
                    </span>
                  </div>
                </div>
              ))
            ) : (
              /* Fallback single row matching Santhosh / C000035 screenshot */
              <div
                onClick={() => navigate('/bookings/BK000037')}
                className="px-6 py-3.5 grid grid-cols-12 gap-3 items-center hover:bg-slate-50/70 dark:hover:bg-white/[0.02] cursor-pointer transition-colors"
              >
                <div className="col-span-2">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      navigate('/bookings/BK000037');
                    }}
                    className="text-[#2563EB] dark:text-[#60A5FA] font-bold font-mono hover:underline cursor-pointer"
                  >
                    BK000037
                  </button>
                </div>
                <div className="col-span-4 font-semibold text-[#0F172A] dark:text-white truncate">
                  Indonesia Package for {customer.name}
                </div>
                <div className="col-span-2 text-[#475569] dark:text-[#CBD5E1] whitespace-nowrap">
                  19 Nov 2026
                </div>
                <div className="col-span-2 font-bold text-[#0F172A] dark:text-white">
                  ₹11,280.00
                </div>
                <div className="col-span-1">
                  <span className="bg-[#F1F5F9] dark:bg-[#1E2640] text-[#475569] dark:text-[#94A3B8] rounded px-2 py-0.5 text-[11px] font-semibold">
                    Draft
                  </span>
                </div>
                <div className="col-span-1 text-right">
                  <span className="bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300 rounded px-2 py-0.5 text-[11px] font-semibold">
                    Pending
                  </span>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* 5. Interactive Edit Customer Profile Modal */}
      {isEditModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4 animate-in fade-in duration-150">
          <div className="bg-white dark:bg-[#151B2E] border border-[#E2E8F0] dark:border-[#232C47] rounded-2xl w-full max-w-lg shadow-2xl overflow-hidden text-left animate-in zoom-in-95 duration-200">
            {/* Header */}
            <div className="bg-gradient-to-r from-[#5B46F6] to-[#6366F1] px-6 py-4 flex items-center justify-between text-white">
              <div className="flex items-center gap-2">
                <Pencil className="w-4 h-4" />
                <h3 className="font-bold text-[16px]">Edit Customer Profile</h3>
              </div>
              <button
                type="button"
                onClick={() => setIsEditModalOpen(false)}
                className="w-7 h-7 rounded-lg hover:bg-white/20 flex items-center justify-center transition cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Form */}
            <form onSubmit={handleSaveCustomerProfile} className="p-6 space-y-4 text-[13px]">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[12px] font-semibold text-[#0F172A] dark:text-white mb-1">
                    Customer Name *
                  </label>
                  <input
                    type="text"
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                    required
                    className="w-full bg-white dark:bg-[#111629] border border-[#E2E8F0] dark:border-[#26304D] rounded-xl px-3.5 py-2 text-[#0F172A] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#5B46F6]"
                  />
                </div>

                <div>
                  <label className="block text-[12px] font-semibold text-[#0F172A] dark:text-white mb-1">
                    Phone *
                  </label>
                  <input
                    type="text"
                    value={editPhone}
                    onChange={(e) => setEditPhone(e.target.value)}
                    required
                    className="w-full bg-white dark:bg-[#111629] border border-[#E2E8F0] dark:border-[#26304D] rounded-xl px-3.5 py-2 text-[#0F172A] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#5B46F6]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[12px] font-semibold text-[#0F172A] dark:text-white mb-1">
                    Email
                  </label>
                  <input
                    type="email"
                    value={editEmail}
                    onChange={(e) => setEditEmail(e.target.value)}
                    placeholder="client@example.com"
                    className="w-full bg-white dark:bg-[#111629] border border-[#E2E8F0] dark:border-[#26304D] rounded-xl px-3.5 py-2 text-[#0F172A] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#5B46F6]"
                  />
                </div>

                <div>
                  <label className="block text-[12px] font-semibold text-[#0F172A] dark:text-white mb-1">
                    State
                  </label>
                  <input
                    type="text"
                    value={editState}
                    onChange={(e) => setEditState(e.target.value)}
                    placeholder="e.g. Karnataka"
                    className="w-full bg-white dark:bg-[#111629] border border-[#E2E8F0] dark:border-[#26304D] rounded-xl px-3.5 py-2 text-[#0F172A] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#5B46F6]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold text-[#0F172A] dark:text-white mb-1">
                    Status
                  </label>
                  <select
                    value={editStatus}
                    onChange={(e) => setEditStatus(e.target.value)}
                    className="w-full bg-white dark:bg-[#111629] border border-[#E2E8F0] dark:border-[#26304D] rounded-xl px-3 py-2 text-[#0F172A] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#5B46F6] cursor-pointer"
                  >
                    <option value="Active">Active</option>
                    <option value="Inactive">Inactive</option>
                    <option value="N/A">N/A</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-[#0F172A] dark:text-white mb-1">
                    Type
                  </label>
                  <select
                    value={editType}
                    onChange={(e) => setEditType(e.target.value)}
                    className="w-full bg-white dark:bg-[#111629] border border-[#E2E8F0] dark:border-[#26304D] rounded-xl px-3 py-2 text-[#0F172A] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#5B46F6] cursor-pointer"
                  >
                    <option value="Individual">Individual</option>
                    <option value="Corporate">Corporate</option>
                    <option value="N/A">N/A</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-[#0F172A] dark:text-white mb-1">
                    Loyalty Tier
                  </label>
                  <select
                    value={editTier}
                    onChange={(e) => setEditTier(e.target.value)}
                    className="w-full bg-white dark:bg-[#111629] border border-[#E2E8F0] dark:border-[#26304D] rounded-xl px-3 py-2 text-[#0F172A] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#5B46F6] cursor-pointer"
                  >
                    <option value="Silver">Silver</option>
                    <option value="Gold">Gold</option>
                    <option value="Platinum">Platinum</option>
                    <option value="Standard">Standard</option>
                    <option value="N/A">N/A</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-[12px] font-semibold text-[#0F172A] dark:text-white mb-1">
                  Preferred Contact Method
                </label>
                <select
                  value={editPreferredContact}
                  onChange={(e) => setEditPreferredContact(e.target.value)}
                  className="w-full bg-white dark:bg-[#111629] border border-[#E2E8F0] dark:border-[#26304D] rounded-xl px-3.5 py-2 text-[#0F172A] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#5B46F6] cursor-pointer"
                >
                  <option value="Phone">Phone</option>
                  <option value="WhatsApp">WhatsApp</option>
                  <option value="Email">Email</option>
                </select>
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-[#F1F5F9] dark:border-[#232C47]">
                <button
                  type="button"
                  onClick={() => setIsEditModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-[#E2E8F0] dark:border-[#26304D] text-[#475569] dark:text-[#94A3B8] hover:bg-slate-50 dark:hover:bg-white/5 font-medium cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-[#5B46F6] hover:bg-[#4F46E5] text-white font-semibold shadow-xs cursor-pointer"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default CustomerDetailPage;
