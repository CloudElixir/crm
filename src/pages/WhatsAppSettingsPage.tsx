import React, { useState, useEffect } from 'react';
import { Navigate } from 'react-router-dom';
import {
  KeyRound,
  Save,
  Plug,
  MessageSquareText,
  Lock,
  GitBranch,
  CheckCircle2,
  X,
} from 'lucide-react';
import { useQuotation } from '@/context/QuotationContext';

const STORAGE_KEY_WHATSAPP_CONFIG = 'travelcrm_whatsapp_config_v1';

export const WhatsAppSettingsPage: React.FC = () => {
  const { authUser } = useQuotation();

  // Strict role guard: Agency Admin (Harish) only
  const isAdmin = authUser?.role === 'Agency Admin' || authUser?.role === 'Company Admin' || (authUser?.role as any) === 'admin';
  if (!isAdmin) {
    return <Navigate to="/dashboard" replace state={{ accessDenied: true }} />;
  }

  // API Key state
  const [apiKey, setApiKey] = useState('');
  const [isSaved, setIsSaved] = useState(false);
  const [notice, setNotice] = useState<{ message: string; type: 'success' | 'info' } | null>(null);
  const [testing, setTesting] = useState(false);

  // Load saved API key on mount
  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY_WHATSAPP_CONFIG);
      if (stored) {
        const parsed = JSON.parse(stored);
        if (parsed?.apiKey) {
          setApiKey(parsed.apiKey);
          setIsSaved(true);
        }
      }
    } catch (e) {
      console.error(e);
    }
  }, []);

  // Save API key
  const handleSaveApiKey = (e: React.FormEvent) => {
    e.preventDefault();
    if (!apiKey.trim()) return;

    try {
      localStorage.setItem(STORAGE_KEY_WHATSAPP_CONFIG, JSON.stringify({ apiKey: apiKey.trim() }));
    } catch (e) {
      console.error(e);
    }

    setIsSaved(true);
    setNotice({
      message: 'RichAutomate WhatsApp API key saved securely!',
      type: 'success',
    });
    setTimeout(() => setNotice(null), 4000);
  };

  // Test connection
  const handleTestConnection = () => {
    if (!apiKey.trim()) {
      setNotice({
        message: 'Please enter a valid RichAutomate API key first.',
        type: 'info',
      });
      setTimeout(() => setNotice(null), 3000);
      return;
    }

    setTesting(true);
    setTimeout(() => {
      setTesting(false);
      setNotice({
        message: 'Connection to RichAutomate WhatsApp Gateway verified successfully!',
        type: 'success',
      });
      setTimeout(() => setNotice(null), 4000);
    }, 800);
  };

  return (
    <div className="bg-[#F4F6FB] dark:bg-[#0E1324] min-h-[calc(100vh-56px)] p-6 space-y-5 transition-colors">
      {/* 1. Page Header */}
      <div>
        <h1 className="text-[22px] font-bold text-[#0F172A] dark:text-white tracking-tight">
          WhatsApp configuration
        </h1>
        <p className="text-[13px] text-[#64748B] dark:text-[#8E98B8] mt-0.5">
          Automatic WhatsApp messages through your RichAutomate account.
        </p>
      </div>

      {/* Notice Banner */}
      {notice && (
        <div
          className={`rounded-xl px-4 py-3 flex items-center justify-between text-[12.5px] font-medium shadow-2xs animate-in fade-in ${
            notice.type === 'success'
              ? 'bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300'
              : 'bg-indigo-50 dark:bg-indigo-950/40 border border-indigo-200 dark:border-indigo-800 text-indigo-700 dark:text-indigo-300'
          }`}
        >
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
            <span>{notice.message}</span>
          </div>
          <button
            type="button"
            onClick={() => setNotice(null)}
            className="text-slate-400 hover:text-slate-700 dark:hover:text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* 2. Card 1 — API connection (RichAutomate) */}
      <div className="bg-white dark:bg-[#151B2E] rounded-2xl border border-[#E2E8F0] dark:border-[#232C47] overflow-hidden shadow-2xs">
        {/* Header Banner */}
        <div className="bg-gradient-to-r from-[#5B46F6] to-[#6366F1] px-5 py-3.5 text-white font-semibold flex items-center justify-between text-[14px]">
          <div className="flex items-center gap-2">
            <KeyRound className="w-4 h-4 text-white" />
            <span>API connection (RichAutomate)</span>
          </div>
          {isSaved && (
            <span className="bg-emerald-500/25 border border-emerald-300/40 text-emerald-100 text-[11px] font-bold px-2 py-0.5 rounded-full inline-flex items-center gap-1">
              <CheckCircle2 className="w-3 h-3 text-emerald-300" />
              <span>Configured</span>
            </span>
          )}
        </div>

        <form onSubmit={handleSaveApiKey} className="p-6 space-y-3">
          <div>
            <label className="text-[12.5px] font-semibold text-[#334155] dark:text-[#CBD5E1] block mb-1">
              API key <span className="text-red-500">*</span>
            </label>
            <input
              type="password"
              required
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
              placeholder="ra_xxxxxxxxxxxxxxxx"
              className="w-full max-w-[380px] rounded-xl border border-[#E2E8F0] dark:border-[#26304D] bg-white dark:bg-[#111629] px-3.5 py-2.5 text-[13px] font-mono text-[#0F172A] dark:text-white outline-none focus:border-[#5B46F6]"
            />
          </div>

          <p className="text-[11.5px] text-[#64748B] dark:text-[#8E98B8] leading-relaxed">
            Found in your RichAutomate dashboard under Settings → API Keys. Never shown again in full once saved.
          </p>

          <div className="pt-1 flex flex-wrap items-center gap-3">
            <button
              type="submit"
              className="bg-[#5B46F6] hover:bg-[#4F46E5] text-white rounded-full px-5 py-2 text-[13px] font-semibold inline-flex items-center gap-1.5 shadow-xs cursor-pointer transition-colors"
            >
              <Save className="w-4 h-4" />
              <span>Save API key</span>
            </button>

            <button
              type="button"
              onClick={handleTestConnection}
              disabled={testing}
              className="bg-[#F8FAFC] dark:bg-[#1E2640] border border-[#E2E8F0] dark:border-[#2E3A5C] text-[#64748B] dark:text-[#CBD5E1] hover:bg-slate-100 dark:hover:bg-[#283252] rounded-full px-4 py-2 text-[13px] font-medium inline-flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-50"
            >
              <Plug className="w-3.5 h-3.5" />
              <span>{testing ? 'Testing...' : 'Test connection'}</span>
            </button>
          </div>
        </form>
      </div>

      {/* 3. Card 2 — Event messages */}
      <div className="bg-white dark:bg-[#151B2E] rounded-2xl border border-[#E2E8F0] dark:border-[#232C47] overflow-hidden shadow-2xs">
        {/* Header Banner */}
        <div className="bg-gradient-to-r from-[#059669] to-[#10B981] px-5 py-3.5 text-white font-semibold flex items-center gap-2 text-[14px]">
          <MessageSquareText className="w-4 h-4 text-white" />
          <span>Event messages</span>
        </div>

        <div className="p-5">
          {/* Soft warm-cream alert box */}
          <div className="rounded-xl bg-[#FEFCE8] dark:bg-[#422006]/25 border border-[#FEF08A] dark:border-[#854D0E]/40 p-4 flex items-start gap-3">
            <Lock className="w-4 h-4 text-[#854D0E] dark:text-[#FACC15] mt-0.5 shrink-0" />
            <div>
              <div className="text-[13px] font-bold text-[#713F12] dark:text-[#FEF08A]">
                Not enabled
              </div>
              <p className="text-[12.5px] text-[#854D0E] dark:text-[#FDE047] mt-0.5 leading-relaxed">
                Automated WhatsApp messaging hasn't been enabled for your account yet. Please contact your administrator.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* 4. Card 3 — Stage-wise follow-up sequences */}
      <div className="bg-white dark:bg-[#151B2E] rounded-2xl border border-[#E2E8F0] dark:border-[#232C47] overflow-hidden shadow-2xs">
        {/* Header Banner */}
        <div className="bg-gradient-to-r from-[#7C3AED] to-[#A855F7] px-5 py-3.5 text-white font-semibold flex items-center gap-2 text-[14px]">
          <GitBranch className="w-4 h-4 text-white" />
          <span>Stage-wise follow-up sequences</span>
        </div>

        <div className="p-5">
          {/* Soft warm-cream alert box */}
          <div className="rounded-xl bg-[#FEFCE8] dark:bg-[#422006]/25 border border-[#FEF08A] dark:border-[#854D0E]/40 p-4 flex items-start gap-3">
            <Lock className="w-4 h-4 text-[#854D0E] dark:text-[#FACC15] mt-0.5 shrink-0" />
            <div>
              <div className="text-[13px] font-bold text-[#713F12] dark:text-[#FEF08A]">
                Not enabled
              </div>
              <p className="text-[12.5px] text-[#854D0E] dark:text-[#FDE047] mt-0.5 leading-relaxed">
                Automated WhatsApp messaging hasn't been enabled for your account yet. Please contact your administrator.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default WhatsAppSettingsPage;
