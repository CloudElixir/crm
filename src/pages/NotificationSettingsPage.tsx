import React, { useState } from 'react';
import { Navigate } from 'react-router-dom';
import { Save, Check } from 'lucide-react';
import { useQuotation } from '@/context/QuotationContext';

interface StageRule {
  stage: string;
  badgeColor: string;
  badgeBg: string;
  badgeBorder: string;
  enabled: boolean;
  activityType: string;
  hours: number;
  priority: 'Low' | 'Medium' | 'High';
  subjectTemplate: string;
  notes: string;
}

const initialRules: StageRule[] = [
  {
    stage: 'New Lead',
    badgeColor: 'text-[#059669] dark:text-[#34D399]',
    badgeBg: 'bg-[#ECFDF5] dark:bg-[#064E3B]/20',
    badgeBorder: 'border-[#A7F3D0] dark:border-[#065F46]',
    enabled: true,
    activityType: 'First Contact',
    hours: 0.01,
    priority: 'High',
    subjectTemplate: 'Contact New Lead: {lead_name}',
    notes: 'New lead requires initial contact',
  },
  {
    stage: 'Contacted',
    badgeColor: 'text-[#059669] dark:text-[#34D399]',
    badgeBg: 'bg-[#ECFDF5] dark:bg-[#064E3B]/20',
    badgeBorder: 'border-[#A7F3D0] dark:border-[#065F46]',
    enabled: true,
    activityType: 'First Contact',
    hours: 24,
    priority: 'Medium',
    subjectTemplate: 'Follow-up Contact: {lead_name}',
    notes: 'Follow-up required after initial contact',
  },
  {
    stage: 'Prospect',
    badgeColor: 'text-[#D97706] dark:text-[#FBBF24]',
    badgeBg: 'bg-[#FFFBEB] dark:bg-[#78350F]/20',
    badgeBorder: 'border-[#FDE68A] dark:border-[#92400E]',
    enabled: true,
    activityType: 'First Contact',
    hours: 24,
    priority: 'Medium',
    subjectTemplate: 'Follow-up Prospect: {lead_name}',
    notes: 'Follow-up required for prospect',
  },
  {
    stage: 'Quotation Sent',
    badgeColor: 'text-[#D97706] dark:text-[#FBBF24]',
    badgeBg: 'bg-[#FFFBEB] dark:bg-[#78350F]/20',
    badgeBorder: 'border-[#FDE68A] dark:border-[#92400E]',
    enabled: true,
    activityType: 'First Contact',
    hours: 48,
    priority: 'Medium',
    subjectTemplate: 'Follow-up Quotation: {lead_name}',
    notes: 'Follow-up after quotation sent',
  },
  {
    stage: 'In Negotiation',
    badgeColor: 'text-[#D97706] dark:text-[#FBBF24]',
    badgeBg: 'bg-[#FFFBEB] dark:bg-[#78350F]/20',
    badgeBorder: 'border-[#FDE68A] dark:border-[#92400E]',
    enabled: true,
    activityType: 'First Contact',
    hours: 24,
    priority: 'Medium',
    subjectTemplate: 'Negotiation Follow-up: {lead_name}',
    notes: 'Lead in negotiation - check progress',
  },
  {
    stage: 'Payment Awaited',
    badgeColor: 'text-[#E11D48] dark:text-[#FB7185]',
    badgeBg: 'bg-[#FFF1F2] dark:bg-[#881337]/20',
    badgeBorder: 'border-[#FECDD3] dark:border-[#9F1239]',
    enabled: false,
    activityType: 'First Contact',
    hours: 12,
    priority: 'High',
    subjectTemplate: 'Payment Follow-up: {lead_name}',
    notes: 'Payment pending - follow-up required',
  },
  {
    stage: 'Ready to Book',
    badgeColor: 'text-[#E11D48] dark:text-[#FB7185]',
    badgeBg: 'bg-[#FFF1F2] dark:bg-[#881337]/20',
    badgeBorder: 'border-[#FECDD3] dark:border-[#9F1239]',
    enabled: true,
    activityType: 'First Contact',
    hours: 24,
    priority: 'Medium',
    subjectTemplate: 'Booking Follow-up: {lead_name}',
    notes: 'Lead ready to book - close the deal',
  },
  {
    stage: 'Lost',
    badgeColor: 'text-[#2563EB] dark:text-[#60A5FA]',
    badgeBg: 'bg-[#EFF6FF] dark:bg-[#1E3A8A]/20',
    badgeBorder: 'border-[#BFDBFE] dark:border-[#1E40AF]',
    enabled: true,
    activityType: 'First Contact',
    hours: 168,
    priority: 'Low',
    subjectTemplate: 'Revival Attempt: {lead_name}',
    notes: 'Attempt to revive lost lead',
  },
];

export const NotificationSettingsPage: React.FC = () => {
  const { authUser } = useQuotation();

  // Role Gate: Agency Admin Only
  const isAdmin = authUser?.role === 'Agency Admin' || authUser?.role === 'Company Admin' || (authUser?.role as any) === 'admin';
  if (!isAdmin) {
    return <Navigate to="/dashboard" replace state={{ accessDenied: true }} />;
  }

  const [rules, setRules] = useState<StageRule[]>(initialRules);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const handleToggle = (stage: string) => {
    setRules((prev) =>
      prev.map((r) => (r.stage === stage ? { ...r, enabled: !r.enabled } : r))
    );
  };

  const handleChange = (stage: string, field: keyof StageRule, value: any) => {
    setRules((prev) =>
      prev.map((r) => (r.stage === stage ? { ...r, [field]: value } : r))
    );
  };

  const handleSave = () => {
    localStorage.setItem('travelcrm_notification_settings', JSON.stringify(rules));
    showToast('Settings saved successfully!');
  };

  return (
    <div className="bg-[#F4F6FB] dark:bg-[#0E1324] min-h-[calc(100vh-56px)] p-6 pb-24 space-y-6 transition-colors relative">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 left-6 z-50 bg-[#0F172A] text-white px-4 py-2.5 rounded-xl shadow-lg text-[13px] font-medium flex items-center gap-2 border border-slate-700 animate-in fade-in slide-in-from-bottom-2">
          <Check className="w-4 h-4 text-emerald-400" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Page Header */}
      <div>
        <h1 className="text-[22px] font-bold text-[#0F172A] dark:text-white tracking-tight">
          Notification settings
        </h1>
        <p className="text-[13.5px] text-[#64748B] dark:text-[#8E98B8] mt-0.5 max-w-4xl leading-relaxed">
          When a lead moves into a stage, create a reminder for its assignee after the set number of hours. Use{' '}
          <code className="text-[#5B46F6] dark:text-[#818CF8] bg-slate-100 dark:bg-slate-800 px-1 py-0.5 rounded font-mono text-[12px]">
            {'{lead_name}'}
          </code>{' '}
          in the text.
        </p>
      </div>

      {/* 2-Column Grid of 8 Stage Automation Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {rules.map((rule) => (
          <div
            key={rule.stage}
            className="bg-white dark:bg-[#151B2E] rounded-2xl border border-[#E2E8F0] dark:border-[#232C47] p-5 shadow-2xs space-y-4"
          >
            {/* Top Bar: Stage Badge + Toggle Switch */}
            <div className="flex items-center justify-between gap-3">
              <span
                className={`text-[12px] font-bold px-3 py-1 rounded-full border ${rule.badgeBg} ${rule.badgeColor} ${rule.badgeBorder}`}
              >
                {rule.stage}
              </span>

              <div className="flex items-center gap-2">
                <span className="text-[12px] font-medium text-[#64748B] dark:text-[#8E98B8]">
                  {rule.enabled ? 'ON' : 'OFF'}
                </span>
                <button
                  type="button"
                  onClick={() => handleToggle(rule.stage)}
                  className={`w-11 h-6 rounded-full transition-colors relative cursor-pointer ${
                    rule.enabled ? 'bg-[#5B46F6]' : 'bg-[#CBD5E1] dark:bg-[#334155]'
                  }`}
                >
                  <span
                    className={`block w-5 h-5 rounded-full bg-white shadow-xs transform transition-transform duration-200 mt-0.5 ${
                      rule.enabled ? 'translate-x-5.5' : 'translate-x-0.5'
                    }`}
                  />
                </button>
              </div>
            </div>

            {/* 3-Column Settings Row: Activity Type | Hours | Priority */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="text-[11.5px] font-semibold text-[#475569] dark:text-[#CBD5E1] block mb-1">
                  Activity type
                </label>
                <select
                  disabled={!rule.enabled}
                  value={rule.activityType}
                  onChange={(e) => handleChange(rule.stage, 'activityType', e.target.value)}
                  className="w-full h-9 rounded-xl border border-[#E2E8F0] dark:border-[#26304D] px-2.5 text-[12.5px] text-[#0F172A] dark:text-white bg-white dark:bg-[#111629] outline-none disabled:opacity-50 disabled:cursor-not-allowed focus:border-[#5B46F6]"
                >
                  <option value="First Contact">First Contact</option>
                  <option value="Follow-up">Follow-up</option>
                  <option value="Call">Call</option>
                  <option value="Meeting">Meeting</option>
                </select>
              </div>

              <div>
                <label className="text-[11.5px] font-semibold text-[#475569] dark:text-[#CBD5E1] block mb-1">
                  Remind after (hours)
                </label>
                <input
                  type="number"
                  step="any"
                  min="0"
                  disabled={!rule.enabled}
                  value={rule.hours}
                  onChange={(e) =>
                    handleChange(rule.stage, 'hours', parseFloat(e.target.value) || 0)
                  }
                  className="w-full h-9 rounded-xl border border-[#E2E8F0] dark:border-[#26304D] px-3 text-[12.5px] text-[#0F172A] dark:text-white bg-white dark:bg-[#111629] outline-none disabled:opacity-50 disabled:cursor-not-allowed focus:border-[#5B46F6]"
                />
              </div>

              <div>
                <label className="text-[11.5px] font-semibold text-[#475569] dark:text-[#CBD5E1] block mb-1">
                  Priority
                </label>
                <select
                  disabled={!rule.enabled}
                  value={rule.priority}
                  onChange={(e) => handleChange(rule.stage, 'priority', e.target.value as any)}
                  className="w-full h-9 rounded-xl border border-[#E2E8F0] dark:border-[#26304D] px-2.5 text-[12.5px] text-[#0F172A] dark:text-white bg-white dark:bg-[#111629] outline-none disabled:opacity-50 disabled:cursor-not-allowed focus:border-[#5B46F6]"
                >
                  <option value="Low">Low</option>
                  <option value="Medium">Medium</option>
                  <option value="High">High</option>
                </select>
              </div>
            </div>

            {/* Template Inputs */}
            <div className="space-y-3 pt-1">
              <div>
                <label className="text-[11.5px] font-semibold text-[#475569] dark:text-[#CBD5E1] block mb-1">
                  Reminder text (use {'{lead_name}'})
                </label>
                <input
                  type="text"
                  disabled={!rule.enabled}
                  value={rule.subjectTemplate}
                  onChange={(e) => handleChange(rule.stage, 'subjectTemplate', e.target.value)}
                  className="w-full h-9 rounded-xl border border-[#E2E8F0] dark:border-[#26304D] px-3 text-[12.5px] text-[#0F172A] dark:text-white bg-white dark:bg-[#111629] outline-none disabled:opacity-50 disabled:cursor-not-allowed focus:border-[#5B46F6]"
                />
              </div>

              <div>
                <label className="text-[11.5px] font-semibold text-[#475569] dark:text-[#CBD5E1] block mb-1">
                  Notes / description
                </label>
                <input
                  type="text"
                  disabled={!rule.enabled}
                  value={rule.notes}
                  onChange={(e) => handleChange(rule.stage, 'notes', e.target.value)}
                  className="w-full h-9 rounded-xl border border-[#E2E8F0] dark:border-[#26304D] px-3 text-[12.5px] text-[#0F172A] dark:text-white bg-white dark:bg-[#111629] outline-none disabled:opacity-50 disabled:cursor-not-allowed focus:border-[#5B46F6]"
                />
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Floating Bottom-Right Save Button */}
      <div className="fixed bottom-6 right-6 z-30">
        <button
          type="button"
          onClick={handleSave}
          className="bg-[#5B46F6] hover:bg-[#4F46E5] text-white px-5 py-2.5 rounded-full text-[13px] font-semibold flex items-center gap-2 shadow-lg shadow-indigo-500/25 transition-all cursor-pointer hover:scale-102"
        >
          <Save className="w-4 h-4" />
          <span>Save settings</span>
        </button>
      </div>
    </div>
  );
};

export default NotificationSettingsPage;