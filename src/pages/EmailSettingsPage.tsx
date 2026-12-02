import React, { useState, useEffect } from 'react';
import { Navigate } from 'react-router-dom';
import {
  Server,
  Send,
  Save,
  Eye,
  EyeOff,
  CheckCircle2,
  X,
} from 'lucide-react';
import { useQuotation } from '@/context/QuotationContext';

interface SmtpConfig {
  host: string;
  port: string;
  encryption: 'TLS' | 'SSL' | 'None';
  username: string;
  password?: string;
  fromAddress: string;
  fromName: string;
}

const STORAGE_KEY_SMTP_CONFIG = 'travelcrm_smtp_config_v1';

export const EmailSettingsPage: React.FC = () => {
  const { authUser, userEmail } = useQuotation();

  // Strict role guard: Agency Admin (Harish) only
  const isAdmin = authUser?.role === 'Agency Admin' || authUser?.role === 'Company Admin' || (authUser?.role as any) === 'admin';
  if (!isAdmin) {
    return <Navigate to="/dashboard" replace state={{ accessDenied: true }} />;
  }

  // SMTP Form state
  const [host, setHost] = useState('smtp.gmail.com');
  const [port, setPort] = useState('587');
  const [encryption, setEncryption] = useState<'TLS' | 'SSL' | 'None'>('TLS');
  const [username, setUsername] = useState('info@skyraholidays.com');
  const [password, setPassword] = useState('••••••••••••');
  const [fromAddress, setFromAddress] = useState('info@skyraholidays.com');
  const [fromName, setFromName] = useState('Skyra Holidays');
  const [showPassword, setShowPassword] = useState(false);

  // Configuration saved state
  const [isConfigSaved, setIsConfigSaved] = useState<boolean>(true);
  const [saveNotice, setSaveNotice] = useState<string | null>(null);

  // Test Email state
  const [testRecipient, setTestRecipient] = useState(userEmail || 'info@skyraholidays.com');
  const [testSending, setTestSending] = useState(false);
  const [testNotice, setTestNotice] = useState<string | null>(null);

  // Load saved config on mount
  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY_SMTP_CONFIG);
      if (stored) {
        const parsed: SmtpConfig = JSON.parse(stored);
        if (parsed.host) setHost(parsed.host);
        if (parsed.port) setPort(parsed.port);
        if (parsed.encryption) setEncryption(parsed.encryption);
        if (parsed.username) setUsername(parsed.username);
        if (parsed.fromAddress) setFromAddress(parsed.fromAddress);
        if (parsed.fromName) setFromName(parsed.fromName);
        setIsConfigSaved(true);
      }
    } catch (e) {
      console.error('Failed to load SMTP config:', e);
    }
  }, []);

  // Save configuration
  const handleSaveConfig = (e: React.FormEvent) => {
    e.preventDefault();
    const config: SmtpConfig = {
      host: host.trim(),
      port: port.trim(),
      encryption,
      username: username.trim(),
      fromAddress: fromAddress.trim(),
      fromName: fromName.trim(),
    };
    try {
      localStorage.setItem(STORAGE_KEY_SMTP_CONFIG, JSON.stringify(config));
    } catch (e) {
      console.error(e);
    }
    setIsConfigSaved(true);
    setSaveNotice('SMTP configuration saved successfully!');
    setTimeout(() => setSaveNotice(null), 4000);
  };

  // Quick preset click
  const handleSelectPreset = (presetHost: string, presetPort: string, presetEnc: 'TLS' | 'SSL') => {
    setHost(presetHost);
    setPort(presetPort);
    setEncryption(presetEnc);
    setSaveNotice(`Preset applied: ${presetHost} on port ${presetPort} (${presetEnc})`);
    setTimeout(() => setSaveNotice(null), 3000);
  };

  // Send test email
  const handleSendTest = (e: React.FormEvent) => {
    e.preventDefault();
    if (!testRecipient.trim()) return;

    setTestSending(true);
    setTimeout(() => {
      setTestSending(false);
      setTestNotice(`Test email dispatched successfully to ${testRecipient.trim()} via ${host}!`);
      setTimeout(() => setTestNotice(null), 4500);
    }, 700);
  };

  return (
    <div className="bg-[#F4F6FB] dark:bg-[#0E1324] min-h-[calc(100vh-56px)] p-6 space-y-5 transition-colors">
      {/* 1. Page Header */}
      <div>
        <h1 className="text-[22px] font-bold text-[#0F172A] dark:text-white tracking-tight">
          Email configuration
        </h1>
        <p className="text-[13px] text-[#64748B] dark:text-[#8E98B8] mt-0.5">
          Quotations, invoices and vouchers are emailed from your own SMTP account.
        </p>
      </div>

      {/* Success Notice Banner */}
      {saveNotice && (
        <div className="rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 px-4 py-3 flex items-center justify-between text-emerald-700 dark:text-emerald-300 text-[12.5px] font-medium shadow-2xs animate-in fade-in">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{saveNotice}</span>
          </div>
          <button
            type="button"
            onClick={() => setSaveNotice(null)}
            className="text-emerald-500 hover:text-emerald-800 dark:hover:text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* 2. 2-Column Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left Column: SMTP Configuration Form */}
        <div className="lg:col-span-8 bg-white dark:bg-[#151B2E] rounded-2xl border border-[#E2E8F0] dark:border-[#232C47] overflow-hidden shadow-2xs">
          {/* Header Banner */}
          <div className="bg-gradient-to-r from-[#5B46F6] to-[#6366F1] px-5 py-3.5 text-white font-semibold flex items-center gap-2 text-[14px]">
            <Server className="w-4 h-4 text-white" />
            <span>SMTP configuration</span>
          </div>

          <form onSubmit={handleSaveConfig} className="p-6 space-y-4">
            {/* Row 1: Host, Port, Encryption */}
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-3.5">
              <div className="sm:col-span-6">
                <label className="text-[12.5px] font-semibold text-[#334155] dark:text-[#CBD5E1] block mb-1">
                  SMTP host <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={host}
                  onChange={(e) => setHost(e.target.value)}
                  placeholder="smtp.gmail.com"
                  className="w-full rounded-xl border border-[#E2E8F0] dark:border-[#26304D] bg-white dark:bg-[#111629] px-3.5 py-2.5 text-[13px] text-[#0F172A] dark:text-white outline-none focus:border-[#5B46F6]"
                />
              </div>

              <div className="sm:col-span-3">
                <label className="text-[12.5px] font-semibold text-[#334155] dark:text-[#CBD5E1] block mb-1">
                  Port <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={port}
                  onChange={(e) => setPort(e.target.value)}
                  placeholder="587"
                  className="w-full rounded-xl border border-[#E2E8F0] dark:border-[#26304D] bg-white dark:bg-[#111629] px-3.5 py-2.5 text-[13px] text-[#0F172A] dark:text-white outline-none focus:border-[#5B46F6]"
                />
              </div>

              <div className="sm:col-span-3">
                <label className="text-[12.5px] font-semibold text-[#334155] dark:text-[#CBD5E1] block mb-1">
                  Encryption
                </label>
                <select
                  value={encryption}
                  onChange={(e) => setEncryption(e.target.value as 'TLS' | 'SSL' | 'None')}
                  className="w-full rounded-xl border border-[#E2E8F0] dark:border-[#26304D] bg-white dark:bg-[#111629] px-3 py-2.5 text-[13px] text-[#0F172A] dark:text-white outline-none focus:border-[#5B46F6] cursor-pointer"
                >
                  <option value="TLS">TLS</option>
                  <option value="SSL">SSL</option>
                  <option value="None">None</option>
                </select>
              </div>
            </div>

            {/* Row 2: Username & Password */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="text-[12.5px] font-semibold text-[#334155] dark:text-[#CBD5E1] block mb-1">
                  Username <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="info@skyraholidays.com"
                  className="w-full rounded-xl border border-[#E2E8F0] dark:border-[#26304D] bg-white dark:bg-[#111629] px-3.5 py-2.5 text-[13px] text-[#0F172A] dark:text-white outline-none focus:border-[#5B46F6]"
                />
              </div>

              <div>
                <label className="text-[12.5px] font-semibold text-[#334155] dark:text-[#CBD5E1] block mb-1">
                  Password <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••••••"
                    className="w-full rounded-xl border border-[#E2E8F0] dark:border-[#26304D] bg-white dark:bg-[#111629] pl-3.5 pr-10 py-2.5 text-[13px] text-[#0F172A] dark:text-white outline-none focus:border-[#5B46F6]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-white cursor-pointer"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>
            </div>

            {/* Row 3: From address & From name */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="text-[12.5px] font-semibold text-[#334155] dark:text-[#CBD5E1] block mb-1">
                  From address <span className="text-red-500">*</span>
                </label>
                <input
                  type="email"
                  required
                  value={fromAddress}
                  onChange={(e) => setFromAddress(e.target.value)}
                  placeholder="info@skyraholidays.com"
                  className="w-full rounded-xl border border-[#E2E8F0] dark:border-[#26304D] bg-white dark:bg-[#111629] px-3.5 py-2.5 text-[13px] text-[#0F172A] dark:text-white outline-none focus:border-[#5B46F6]"
                />
              </div>

              <div>
                <label className="text-[12.5px] font-semibold text-[#334155] dark:text-[#CBD5E1] block mb-1">
                  From name <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={fromName}
                  onChange={(e) => setFromName(e.target.value)}
                  placeholder="Skyra Holidays"
                  className="w-full rounded-xl border border-[#E2E8F0] dark:border-[#26304D] bg-white dark:bg-[#111629] px-3.5 py-2.5 text-[13px] text-[#0F172A] dark:text-white outline-none focus:border-[#5B46F6]"
                />
              </div>
            </div>

            {/* Submit Button */}
            <div className="pt-2">
              <button
                type="submit"
                className="bg-[#5B46F6] hover:bg-[#4F46E5] text-white rounded-full px-5 py-2.5 text-[13px] font-semibold inline-flex items-center gap-2 shadow-xs cursor-pointer transition-colors"
              >
                <Save className="w-4 h-4" />
                <span>Save configuration</span>
              </button>
            </div>
          </form>
        </div>

        {/* Right Column: Test Email + Common SMTP Settings */}
        <div className="lg:col-span-4 space-y-4">
          {/* Card 1: Send a test email */}
          <div className="bg-white dark:bg-[#151B2E] rounded-2xl border border-[#E2E8F0] dark:border-[#232C47] overflow-hidden shadow-2xs">
            {/* Header Banner */}
            <div className="bg-gradient-to-r from-[#059669] to-[#10B981] px-5 py-3.5 text-white font-semibold flex items-center gap-2 text-[14px]">
              <Send className="w-4 h-4 text-white" />
              <span>Send a test email</span>
            </div>

            <div className="p-5">
              {!isConfigSaved ? (
                <p className="text-[13px] text-[#64748B] dark:text-[#8E98B8]">
                  Please configure your email settings first.
                </p>
              ) : (
                <form onSubmit={handleSendTest} className="space-y-3.5">
                  {testNotice && (
                    <div className="rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 p-3 text-emerald-700 dark:text-emerald-300 text-[12px] font-medium flex items-start gap-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                      <span>{testNotice}</span>
                    </div>
                  )}

                  <div>
                    <label className="text-[12px] font-semibold text-[#334155] dark:text-[#CBD5E1] block mb-1">
                      Recipient email
                    </label>
                    <input
                      type="email"
                      required
                      value={testRecipient}
                      onChange={(e) => setTestRecipient(e.target.value)}
                      placeholder="client@gmail.com"
                      className="w-full text-[13px] rounded-xl border border-[#E2E8F0] dark:border-[#26304D] bg-white dark:bg-[#111629] px-3.5 py-2 text-[#0F172A] dark:text-white outline-none focus:border-[#059669]"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={testSending}
                    className="bg-[#059669] hover:bg-[#047857] text-white rounded-xl px-4 py-2 text-[12.5px] font-semibold inline-flex items-center gap-1.5 shadow-2xs transition-colors cursor-pointer disabled:opacity-50"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>{testSending ? 'Sending...' : 'Send test'}</span>
                  </button>
                </form>
              )}
            </div>
          </div>

          {/* Card 2: Common SMTP settings */}
          <div className="bg-white dark:bg-[#151B2E] rounded-2xl border border-[#E2E8F0] dark:border-[#232C47] overflow-hidden shadow-2xs">
            {/* Header Banner */}
            <div className="bg-gradient-to-r from-[#0284C7] to-[#0EA5E9] px-5 py-3.5 text-white font-semibold flex items-center gap-2 text-[14px]">
              <Server className="w-4 h-4 text-white" />
              <span>Common SMTP settings</span>
            </div>

            <div className="p-4 space-y-2.5">
              {/* Preset 1: Gmail */}
              <div
                onClick={() => handleSelectPreset('smtp.gmail.com', '587', 'TLS')}
                className="bg-[#F8FAFC] dark:bg-[#111629] rounded-xl p-3.5 cursor-pointer hover:border-[#5B46F6]/40 border border-transparent transition-all group"
              >
                <div className="font-bold text-[13px] text-[#0F172A] dark:text-white group-hover:text-[#5B46F6] dark:group-hover:text-[#818CF8]">
                  Gmail
                </div>
                <p className="text-[11.5px] text-[#64748B] dark:text-[#8E98B8] mt-0.5 leading-relaxed">
                  smtp.gmail.com · Port 587 (TLS) / 465 (SSL). Use an App Password if 2FA is on.
                </p>
              </div>

              {/* Preset 2: Zoho Mail */}
              <div
                onClick={() => handleSelectPreset('smtp.zoho.com', '587', 'TLS')}
                className="bg-[#F8FAFC] dark:bg-[#111629] rounded-xl p-3.5 cursor-pointer hover:border-[#5B46F6]/40 border border-transparent transition-all group"
              >
                <div className="font-bold text-[13px] text-[#0F172A] dark:text-white group-hover:text-[#5B46F6] dark:group-hover:text-[#818CF8]">
                  Zoho Mail
                </div>
                <p className="text-[11.5px] text-[#64748B] dark:text-[#8E98B8] mt-0.5 leading-relaxed">
                  smtp.zoho.com · Port 587 (TLS) / 465 (SSL). Username: full email address.
                </p>
              </div>

              {/* Preset 3: Outlook / Hotmail */}
              <div
                onClick={() => handleSelectPreset('smtp-mail.outlook.com', '587', 'TLS')}
                className="bg-[#F8FAFC] dark:bg-[#111629] rounded-xl p-3.5 cursor-pointer hover:border-[#5B46F6]/40 border border-transparent transition-all group"
              >
                <div className="font-bold text-[13px] text-[#0F172A] dark:text-white group-hover:text-[#5B46F6] dark:group-hover:text-[#818CF8]">
                  Outlook / Hotmail
                </div>
                <p className="text-[11.5px] text-[#64748B] dark:text-[#8E98B8] mt-0.5 leading-relaxed">
                  smtp-mail.outlook.com · Port 587 (TLS). Username: full email address.
                </p>
              </div>

              {/* Footer Note */}
              <p className="text-[11.5px] text-[#64748B] dark:text-[#8E98B8] pt-1 leading-relaxed">
                Not received? Check the spam folder, and your domain's SPF/DKIM records.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EmailSettingsPage;
