import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Search,
  Inbox,
  Clock,
  User,
  Activity,
} from 'lucide-react';
import { useQuotation } from '@/context/QuotationContext';

export const LeadLogsPage: React.FC = () => {
  const navigate = useNavigate();
  const { leadLogs } = useQuotation();

  // Search & Filter State
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedStage, setSelectedStage] = useState('All stages');

  // Filter logs based on search query and stage
  const filteredLogs = useMemo(() => {
    return leadLogs.filter((log) => {
      const matchesSearch =
        !searchQuery.trim() ||
        log.leadName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        log.actionText.toLowerCase().includes(searchQuery.toLowerCase()) ||
        log.leadId.toLowerCase().includes(searchQuery.toLowerCase());

      const matchesStage =
        selectedStage === 'All stages' ||
        log.stage.toLowerCase() === selectedStage.toLowerCase();

      return matchesSearch && matchesStage;
    });
  }, [leadLogs, searchQuery, selectedStage]);

  // Stage badge color helper
  const getStageBadgeClasses = (stage: string) => {
    const s = stage.toLowerCase();
    if (s.includes('new')) {
      return 'bg-blue-50 dark:bg-blue-950/50 text-blue-700 dark:text-blue-300 border-blue-200 dark:border-blue-900/40';
    }
    if (s.includes('contacted')) {
      return 'bg-indigo-50 dark:bg-indigo-950/50 text-indigo-700 dark:text-indigo-300 border-indigo-200 dark:border-indigo-900/40';
    }
    if (s.includes('quote') || s.includes('sent')) {
      return 'bg-purple-50 dark:bg-purple-950/50 text-purple-700 dark:text-purple-300 border-purple-200 dark:border-purple-900/40';
    }
    if (s.includes('revision') || s.includes('follow')) {
      return 'bg-amber-50 dark:bg-amber-950/50 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-900/40';
    }
    if (s.includes('booked') || s.includes('won')) {
      return 'bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-900/40';
    }
    if (s.includes('lost') || s.includes('cancel')) {
      return 'bg-rose-50 dark:bg-rose-950/50 text-rose-700 dark:text-rose-300 border-rose-200 dark:border-rose-900/40';
    }
    return 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700';
  };

  // Format ISO timestamp into clean display
  const formatTimestamp = (iso: string) => {
    try {
      const d = new Date(iso);
      if (isNaN(d.getTime())) return iso;
      return d.toLocaleString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        hour12: true,
      });
    } catch {
      return iso;
    }
  };

  const countLabel =
    filteredLogs.length === 1 ? '1 log' : `${filteredLogs.length} logs`;

  return (
    <div className="bg-[#F4F6FB] dark:bg-[#0E1324] min-h-[calc(100vh-56px)] p-6">
      {/* Back Link */}
      <button
        type="button"
        onClick={() => navigate('/leads')}
        className="text-[13px] font-medium text-[#475569] dark:text-[#94A3B8] hover:text-[#0F172A] dark:hover:text-white inline-flex items-center gap-1.5 transition-colors cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Leads</span>
      </button>

      {/* Header */}
      <div className="mt-2 text-left">
        <h1 className="text-[22px] font-bold text-[#0F172A] dark:text-white">
          Lead logs
        </h1>
        <p className="text-[13.5px] text-[#64748B] dark:text-[#8E98B8] mt-0.5">
          Logs on leads assigned to or created by you.
        </p>
      </div>

      {/* Filter Bar & Dynamic Count Row */}
      <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
        {/* Left Filter Controls */}
        <div className="flex flex-wrap items-center gap-2.5 w-full sm:w-auto">
          {/* Search Input Pill */}
          <div className="w-full sm:w-[275px] bg-white dark:bg-[#151B2E] border border-[#E2E8F0] dark:border-[#232C47] rounded-full px-4 py-2 flex items-center gap-2 shadow-2xs">
            <Search className="w-4 h-4 text-[#94A3B8] shrink-0" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Lead name or log text"
              className="text-[13px] text-[#0F172A] dark:text-white placeholder:text-[#94A3B8] w-full outline-none bg-transparent"
            />
          </div>

          {/* Stage Filter Dropdown Pill */}
          <select
            value={selectedStage}
            onChange={(e) => setSelectedStage(e.target.value)}
            className="w-full sm:w-[165px] bg-white dark:bg-[#151B2E] border border-[#E2E8F0] dark:border-[#232C47] rounded-full px-4 py-2 text-[13px] text-[#334155] dark:text-[#CBD5E1] outline-none cursor-pointer shadow-2xs"
          >
            <option value="All stages">All stages</option>
            <option value="New Lead">New Lead</option>
            <option value="Contacted">Contacted</option>
            <option value="Quote Sent">Quote Sent</option>
            <option value="Revision Requested">Revision Requested</option>
            <option value="Booked">Booked</option>
            <option value="Lost">Lost</option>
          </select>
        </div>

        {/* Right Count Label */}
        <div className="text-[13px] font-medium text-[#64748B] dark:text-[#8E98B8]">
          {countLabel}
        </div>
      </div>

      {/* Main Content Area */}
      {filteredLogs.length === 0 ? (
        /* Empty State */
        <div className="py-24 flex flex-col items-center justify-center text-center">
          <Inbox className="w-7 h-7 text-[#64748B] dark:text-[#8E98B8] mb-2.5 stroke-[1.75]" />
          <p className="text-[13.5px] text-[#64748B] dark:text-[#8E98B8]">
            No logs found
          </p>
        </div>
      ) : (
        /* Populated Logs Feed */
        <div className="mt-5 bg-white dark:bg-[#151B2E] rounded-2xl border border-[#E2E8F0] dark:border-[#232C47] shadow-sm overflow-hidden text-left">
          <div className="divide-y divide-[#F1F5F9] dark:divide-[#232C47]">
            {filteredLogs.map((log) => (
              <div
                key={log.id}
                className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-slate-50/50 dark:hover:bg-[#1A2138]/50 transition-colors"
              >
                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-full bg-indigo-50 dark:bg-indigo-950/60 text-[#5B46F6] dark:text-[#818CF8] flex items-center justify-center shrink-0 mt-0.5">
                    <Activity className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-semibold text-[14px] text-[#0F172A] dark:text-white">
                        {log.leadName}
                      </span>
                      <span className="font-mono text-[11px] text-[#94A3B8] px-1.5 py-0.5 rounded bg-slate-100 dark:bg-[#1E2640]">
                        {log.leadId}
                      </span>
                      <span
                        className={`text-[11px] font-medium px-2 py-0.5 rounded-full border ${getStageBadgeClasses(
                          log.stage
                        )}`}
                      >
                        {log.stage}
                      </span>
                    </div>
                    <p className="text-[13px] text-[#334155] dark:text-[#CBD5E1] mt-1">
                      {log.actionText}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-4 text-[12px] text-[#64748B] dark:text-[#8E98B8] sm:self-center shrink-0 pl-11 sm:pl-0">
                  <span className="inline-flex items-center gap-1">
                    <User className="w-3.5 h-3.5 text-[#94A3B8]" />
                    <span>{log.createdBy}</span>
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5 text-[#94A3B8]" />
                    <span>{formatTimestamp(log.timestamp)}</span>
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default LeadLogsPage;
