import React, { useState } from 'react';
import { Navigate } from 'react-router-dom';
import {
  Clock,
  CalendarX,
  AlertCircle,
  ArrowDownLeft,
  ArrowUpRight,
  MessageCircle,
  Mail,
  CheckCircle2,
  X,
} from 'lucide-react';
import { useQuotation } from '@/context/QuotationContext';

interface ClientReceivable {
  id: string;
  bookingCode: string;
  customerName: string;
  customerPhone?: string;
  customerEmail?: string;
  amount: number;
  dueDate: string;
  status: 'Overdue 5+ Days' | 'Overdue' | 'Today' | 'Under 5 Days';
  lastReminder: string;
}

interface VendorPayable {
  id: string;
  bookingCode: string;
  vendorName: string;
  vendorPhone?: string;
  vendorEmail?: string;
  service: string;
  amount: number;
  dueDate: string;
  status: 'Overdue 5+ Days' | 'Overdue' | 'Today' | 'Under 5 Days';
  lastReminder: string;
}

export const PaymentDeadlinesPage: React.FC = () => {
  const { authUser } = useQuotation();

  // Role Gating: Restricted strictly to Agency Admin (Harish)
  const isAdmin = authUser?.role === 'Agency Admin' || authUser?.role === 'Company Admin' || (authUser?.role as any) === 'admin';
  if (!isAdmin) {
    return <Navigate to="/leads" replace />;
  }

  // Toast feedback state
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Client Receivables Data
  const [clientReceivables, setClientReceivables] = useState<ClientReceivable[]>([]);

  // Vendor Payables Data
  const [vendorPayables, setVendorPayables] = useState<VendorPayable[]>([]);

  const allDeadlineItems = [...clientReceivables, ...vendorPayables];
  const under5DaysCount = allDeadlineItems.filter((i) => i.status === 'Under 5 Days').length;
  const todayCount = allDeadlineItems.filter((i) => i.status === 'Today').length;
  const overdueCount = allDeadlineItems.filter((i) => i.status === 'Overdue').length;
  const overdue5PlusCount = allDeadlineItems.filter((i) => i.status === 'Overdue 5+ Days').length;

  // Helper currency formatting
  const formatCurrency = (val: number): string => {
    return (
      '₹' +
      val.toLocaleString('en-IN', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      })
    );
  };

  // Reminder handlers
  const handleClientReminder = (
    id: string,
    type: 'whatsapp' | 'email',
    name: string,
    phone?: string
  ) => {
    setClientReceivables((prev) =>
      prev.map((c) => (c.id === id ? { ...c, lastReminder: 'Just now' } : c))
    );

    if (type === 'whatsapp' && phone) {
      const cleanPhone = phone.replace(/[^0-9]/g, '');
      const waUrl = `https://wa.me/91${cleanPhone}?text=${encodeURIComponent(
        `Dear ${name}, this is a gentle payment reminder regarding your booking with Skyra Holidays.`
      )}`;
      window.open(waUrl, '_blank', 'noopener,noreferrer');
      setToastMessage(`WhatsApp reminder dispatched to ${name}`);
    } else {
      setToastMessage(`Email reminder dispatched to ${name}`);
    }

    setTimeout(() => setToastMessage(null), 3500);
  };

  const handleVendorReminder = (
    id: string,
    type: 'whatsapp' | 'email',
    vendorName: string,
    phone?: string
  ) => {
    setVendorPayables((prev) =>
      prev.map((v) => (v.id === id ? { ...v, lastReminder: 'Just now' } : v))
    );

    if (type === 'whatsapp' && phone) {
      const cleanPhone = phone.replace(/[^0-9]/g, '');
      const waUrl = `https://wa.me/91${cleanPhone}?text=${encodeURIComponent(
        `Hi ${vendorName} team, this is an update regarding pending payable settlement from Skyra Holidays.`
      )}`;
      window.open(waUrl, '_blank', 'noopener,noreferrer');
      setToastMessage(`WhatsApp notification sent to ${vendorName}`);
    } else {
      setToastMessage(`Email payment notice dispatched to ${vendorName}`);
    }

    setTimeout(() => setToastMessage(null), 3500);
  };

  return (
    <div className="bg-[#F4F6FB] dark:bg-[#0E1324] min-h-[calc(100vh-56px)] p-6 space-y-5 transition-colors">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed top-6 right-6 z-50 bg-[#0F172A] text-white px-4 py-3 rounded-xl shadow-lg border border-slate-700/80 flex items-center gap-2.5 text-[13px] font-semibold animate-in fade-in slide-in-from-top-3 duration-200">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{toastMessage}</span>
          <button
            type="button"
            onClick={() => setToastMessage(null)}
            className="text-slate-400 hover:text-white p-0.5 rounded cursor-pointer ml-1"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* ========================================================= */}
      {/* 1. PAGE HEADER                                            */}
      {/* ========================================================= */}
      <div>
        <h1 className="text-[22px] font-bold text-[#0F172A] dark:text-white tracking-tight">
          Payment Deadlines
        </h1>
        <p className="text-[13px] text-[#64748B] dark:text-[#8E98B8] mt-0.5">
          Customer payments and vendor payables due in the next 5 days or overdue. Remind by WhatsApp or email.
        </p>
      </div>

      {/* ========================================================= */}
      {/* 2. ROW 1 — 4 URGENCY KPI STAT CARDS                       */}
      {/* ========================================================= */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Card 1: Under 5 Days */}
        <div className="bg-gradient-to-br from-[#0284C7] to-[#0EA5E9] rounded-2xl p-5 text-white relative overflow-hidden shadow-xs">
          <span className="text-[12px] font-medium text-white/90 block truncate">Under 5 Days</span>
          <p className="text-[26px] font-extrabold mt-1 leading-tight">{under5DaysCount}</p>
          <Clock className="absolute -right-2 -bottom-2 w-16 h-16 text-white/10 pointer-events-none" />
        </div>

        {/* Card 2: Today */}
        <div className="bg-gradient-to-br from-[#D97706] to-[#F59E0B] rounded-2xl p-5 text-white relative overflow-hidden shadow-xs">
          <span className="text-[12px] font-medium text-white/90 block truncate">Today</span>
          <p className="text-[26px] font-extrabold mt-1 leading-tight">{todayCount}</p>
          <Clock className="absolute -right-2 -bottom-2 w-16 h-16 text-white/10 pointer-events-none" />
        </div>

        {/* Card 3: Overdue */}
        <div className="bg-gradient-to-br from-[#C2410C] to-[#EA580C] rounded-2xl p-5 text-white relative overflow-hidden shadow-xs">
          <span className="text-[12px] font-medium text-white/90 block truncate">Overdue</span>
          <p className="text-[26px] font-extrabold mt-1 leading-tight">{overdueCount}</p>
          <CalendarX className="absolute -right-2 -bottom-2 w-16 h-16 text-white/10 pointer-events-none" />
        </div>

        {/* Card 4: Overdue 5+ Days */}
        <div className="bg-gradient-to-br from-[#E11D48] to-[#F43F5E] rounded-2xl p-5 text-white relative overflow-hidden shadow-xs">
          <span className="text-[12px] font-medium text-white/90 block truncate">Overdue 5+ Days</span>
          <p className="text-[26px] font-extrabold mt-1 leading-tight">{overdue5PlusCount}</p>
          <AlertCircle className="absolute -right-2 -bottom-2 w-16 h-16 text-white/10 pointer-events-none" />
        </div>
      </div>

      {/* ========================================================= */}
      {/* 3. SECTION 1 — CLIENT RECEIVABLES CARD                    */}
      {/* ========================================================= */}
      <div className="bg-white dark:bg-[#151B2E] rounded-2xl border border-[#E2E8F0] dark:border-[#232C47] overflow-hidden shadow-2xs">
        {/* Emerald Header Banner */}
        <div className="bg-gradient-to-r from-[#059669] to-[#10B981] px-5 py-3 flex items-center gap-3 text-white">
          <div className="w-7 h-7 rounded-full bg-white/20 flex items-center justify-center shrink-0">
            <ArrowDownLeft className="w-4 h-4 text-white" />
          </div>
          <div>
            <h2 className="text-[14px] font-bold leading-tight">Client Receivables</h2>
            <p className="text-[11.5px] text-white/85">{clientReceivables.length} pending customer payment(s)</p>
          </div>
        </div>

        {/* Indigo Sub-Header */}
        <div className="bg-gradient-to-r from-[#5B46F6] to-[#6366F1] px-6 py-2.5 grid grid-cols-12 gap-4 text-[11px] font-bold uppercase tracking-wider text-white select-none">
          <div className="col-span-2">BOOKING</div>
          <div className="col-span-2">CUSTOMER</div>
          <div className="col-span-2">AMOUNT</div>
          <div className="col-span-2">DUE DATE</div>
          <div className="col-span-2">STATUS</div>
          <div className="col-span-2">LAST REMINDER</div>
        </div>

        {/* Table Rows */}
        <div className="divide-y divide-[#F1F5F9] dark:divide-[#232C47] text-[13px]">
          {clientReceivables.length === 0 ? (
            <div className="px-6 py-10 text-center text-[13px] text-[#64748B] dark:text-[#8E98B8]">
              No pending client receivables found.
            </div>
          ) : clientReceivables.map((cr) => (
            <div
              key={cr.id}
              className="px-6 py-4 grid grid-cols-12 gap-4 items-center hover:bg-slate-50/70 dark:hover:bg-white/[0.02] transition-colors"
            >
              {/* BOOKING */}
              <div className="col-span-2">
                <span className="font-mono font-semibold text-[#5B46F6] dark:text-[#818CF8] text-[13px]">
                  {cr.bookingCode}
                </span>
              </div>

              {/* CUSTOMER */}
              <div className="col-span-2 min-w-0 pr-2">
                <p className="font-bold text-[#0F172A] dark:text-white truncate">
                  {cr.customerName}
                </p>
                {cr.customerPhone && (
                  <span className="text-[11.5px] text-[#64748B] dark:text-[#8E98B8] font-mono mt-0.5 block truncate">
                    {cr.customerPhone}
                  </span>
                )}
              </div>

              {/* AMOUNT */}
              <div className="col-span-2">
                <span className="font-bold text-[#0F172A] dark:text-white text-[13.5px]">
                  {formatCurrency(cr.amount)}
                </span>
              </div>

              {/* DUE DATE */}
              <div className="col-span-2 text-[12.5px] text-[#475569] dark:text-[#CBD5E1]">
                {cr.dueDate}
              </div>

              {/* STATUS */}
              <div className="col-span-2">
                {cr.status === 'Overdue 5+ Days' ? (
                  <span className="bg-[#FFE4E6] dark:bg-[#FFE4E6]/10 text-[#E11D48] dark:text-[#FDA4AF] rounded-full px-3 py-1 text-[11.5px] font-semibold inline-block">
                    Overdue 5+ Days
                  </span>
                ) : cr.status === 'Overdue' ? (
                  <span className="bg-[#FFEDD5] dark:bg-[#FFEDD5]/10 text-[#EA580C] dark:text-[#FDBA74] rounded-full px-3 py-1 text-[11.5px] font-semibold inline-block">
                    Overdue
                  </span>
                ) : (
                  <span className="bg-[#E0F2FE] dark:bg-[#172554] text-[#0284C7] dark:text-[#38BDF8] rounded-full px-3 py-1 text-[11.5px] font-semibold inline-block">
                    {cr.status}
                  </span>
                )}
              </div>

              {/* LAST REMINDER & ACTIONS */}
              <div className="col-span-2 flex items-center justify-between gap-2">
                <span className="text-[12px] text-[#64748B] dark:text-[#8E98B8]">
                  {cr.lastReminder}
                </span>

                <div className="flex items-center gap-1.5 shrink-0">
                  {cr.customerPhone && (
                    <button
                      type="button"
                      onClick={() =>
                        handleClientReminder(cr.id, 'whatsapp', cr.customerName, cr.customerPhone)
                      }
                      className="bg-[#22C55E] hover:bg-[#16A34A] text-white rounded-lg px-2.5 py-1.5 text-[12px] font-semibold inline-flex items-center gap-1 cursor-pointer shadow-2xs transition-colors"
                      title="Send WhatsApp Reminder"
                    >
                      <MessageCircle className="w-3.5 h-3.5" />
                      <span>WhatsApp</span>
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() =>
                      handleClientReminder(cr.id, 'email', cr.customerName, cr.customerPhone)
                    }
                    className="bg-white dark:bg-[#1E2640] border border-[#E2E8F0] dark:border-[#2E3A5C] hover:bg-slate-50 dark:hover:bg-[#283352] text-[#334155] dark:text-white rounded-lg px-2.5 py-1.5 text-[12px] font-medium inline-flex items-center gap-1 cursor-pointer shadow-2xs transition-colors"
                    title="Send Email Reminder"
                  >
                    <Mail className="w-3.5 h-3.5 text-[#64748B] dark:text-[#8E98B8]" />
                    <span>Email</span>
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* ========================================================= */}
      {/* 4. SECTION 2 — VENDOR PAYABLES CARD                       */}
      {/* ========================================================= */}
      <div className="bg-white dark:bg-[#151B2E] rounded-2xl border border-[#E2E8F0] dark:border-[#232C47] overflow-hidden shadow-2xs">
        {/* Crimson-Rose Header Banner */}
        <div className="bg-gradient-to-r from-[#E11D48] to-[#F43F5E] px-5 py-3 flex items-center gap-3 text-white">
          <div className="w-7 h-7 rounded-full bg-white/20 flex items-center justify-center shrink-0">
            <ArrowUpRight className="w-4 h-4 text-white" />
          </div>
          <div>
            <h2 className="text-[14px] font-bold leading-tight">Vendor Payables</h2>
            <p className="text-[11.5px] text-white/85">{vendorPayables.length} vendor payment(s) due</p>
          </div>
        </div>

        {/* Indigo Sub-Header */}
        <div className="bg-gradient-to-r from-[#5B46F6] to-[#6366F1] px-6 py-2.5 grid grid-cols-12 gap-3 text-[11px] font-bold uppercase tracking-wider text-white select-none">
          <div className="col-span-1">BOOKING</div>
          <div className="col-span-3">VENDOR</div>
          <div className="col-span-2">SERVICE</div>
          <div className="col-span-1">AMOUNT</div>
          <div className="col-span-1">DUE DATE</div>
          <div className="col-span-2">STATUS</div>
          <div className="col-span-2">LAST REMINDER</div>
        </div>

        {/* Table Rows */}
        <div className="divide-y divide-[#F1F5F9] dark:divide-[#232C47] text-[13px]">
          {vendorPayables.length === 0 ? (
            <div className="px-6 py-10 text-center text-[13px] text-[#64748B] dark:text-[#8E98B8]">
              No pending vendor payables found.
            </div>
          ) : vendorPayables.map((vp) => (
            <div
              key={vp.id}
              className="px-6 py-4 grid grid-cols-12 gap-3 items-center hover:bg-slate-50/70 dark:hover:bg-white/[0.02] transition-colors"
            >
              {/* BOOKING */}
              <div className="col-span-1">
                <span className="font-mono font-semibold text-[#5B46F6] dark:text-[#818CF8] text-[13px]">
                  {vp.bookingCode}
                </span>
              </div>

              {/* VENDOR */}
              <div className="col-span-3 min-w-0 pr-2">
                <p className="font-bold text-[#0F172A] dark:text-white truncate">
                  {vp.vendorName}
                </p>
                {vp.vendorPhone && (
                  <span className="text-[11.5px] text-[#64748B] dark:text-[#8E98B8] font-mono mt-0.5 block truncate">
                    {vp.vendorPhone}
                  </span>
                )}
              </div>

              {/* SERVICE */}
              <div className="col-span-2 text-[12.5px] text-[#334155] dark:text-[#CBD5E1] font-medium truncate">
                {vp.service}
              </div>

              {/* AMOUNT */}
              <div className="col-span-1">
                <span className="font-bold text-[#0F172A] dark:text-white text-[13px]">
                  {formatCurrency(vp.amount)}
                </span>
              </div>

              {/* DUE DATE */}
              <div className="col-span-1 text-[12px] text-[#475569] dark:text-[#CBD5E1]">
                {vp.dueDate}
              </div>

              {/* STATUS */}
              <div className="col-span-2">
                <span className="bg-[#FFE4E6] dark:bg-[#FFE4E6]/10 text-[#E11D48] dark:text-[#FDA4AF] rounded-full px-3 py-1 text-[11.5px] font-semibold inline-block">
                  {vp.status}
                </span>
              </div>

              {/* LAST REMINDER & ACTIONS */}
              <div className="col-span-2 flex items-center justify-between gap-2">
                <span className="text-[12px] text-[#64748B] dark:text-[#8E98B8]">
                  {vp.lastReminder}
                </span>

                <div className="flex items-center gap-1.5 shrink-0">
                  {vp.vendorPhone && (
                    <button
                      type="button"
                      onClick={() =>
                        handleVendorReminder(vp.id, 'whatsapp', vp.vendorName, vp.vendorPhone)
                      }
                      className="bg-[#22C55E] hover:bg-[#16A34A] text-white rounded-lg px-2.5 py-1.5 text-[12px] font-semibold inline-flex items-center gap-1 cursor-pointer shadow-2xs transition-colors"
                      title="Send WhatsApp Payment Notice"
                    >
                      <MessageCircle className="w-3.5 h-3.5" />
                      <span>WhatsApp</span>
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() =>
                      handleVendorReminder(vp.id, 'email', vp.vendorName, vp.vendorPhone)
                    }
                    className="bg-white dark:bg-[#1E2640] border border-[#E2E8F0] dark:border-[#2E3A5C] hover:bg-slate-50 dark:hover:bg-[#283352] text-[#334155] dark:text-white rounded-lg px-2.5 py-1.5 text-[12px] font-medium inline-flex items-center gap-1 cursor-pointer shadow-2xs transition-colors"
                    title="Send Email Payment Notice"
                  >
                    <Mail className="w-3.5 h-3.5 text-[#64748B] dark:text-[#8E98B8]" />
                    <span>Email</span>
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default PaymentDeadlinesPage;
