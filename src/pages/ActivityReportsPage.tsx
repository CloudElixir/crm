import React, { useState, useMemo } from 'react';
import { useNavigate, Navigate } from 'react-router-dom';
import {
  History,
  Download,
  Filter,
  RotateCcw,
  Eye,
  X,
  ArrowLeft,
} from 'lucide-react';
import { useQuotation } from '@/context/QuotationContext';

export interface ActivityLogItem {
  id: string;
  timestamp: string;
  userName: string;
  username: string;
  userType: 'Admin' | 'User';
  action: 'Login' | 'Update Lead' | 'Create Quotation' | 'Update Booking';
  description: string;
  ipAddress: string;
  details?: Record<string, any>;
}

export const ActivityReportsPage: React.FC = () => {
  const navigate = useNavigate();
  const { authUser, leadLogs, staffUsers } = useQuotation();

  const isAdmin =
    authUser?.role === 'Agency Admin' ||
    authUser?.role === 'Company Admin' ||
    (authUser?.role as any) === 'admin';

  // Filters State
  const todayStr = new Date().toISOString().split('T')[0];
  const [startDate, setStartDate] = useState(todayStr);
  const [endDate, setEndDate] = useState(todayStr);
  const [actionFilter, setActionFilter] = useState('All Actions');
  const [userTypeFilter, setUserTypeFilter] = useState('All Types');
  const [userFilter, setUserFilter] = useState('All Users');
  const [recordsPerPage, setRecordsPerPage] = useState('50');

  const [appliedFilters, setAppliedFilters] = useState({
    action: 'All Actions',
    userType: 'All Types',
    user: 'All Users',
  });

  const [selectedLog, setSelectedLog] = useState<ActivityLogItem | null>(null);

  const liveActivityLogs: ActivityLogItem[] = useMemo(() => {
    return (leadLogs || []).map((log) => {
      const matchedStaff = (staffUsers || []).find(
        (u) =>
          u.name.toLowerCase() === (log.createdBy || '').toLowerCase() ||
          u.username.toLowerCase() === (log.createdBy || '').toLowerCase()
      );
      const isLogAdmin =
        matchedStaff?.role === 'Agency Admin' ||
        matchedStaff?.role === 'Company Admin' ||
        (log.createdBy || '').toLowerCase() === 'harish';

      let formattedTime = log.timestamp;
      try {
        const d = new Date(log.timestamp);
        if (!isNaN(d.getTime())) {
          formattedTime = d.toLocaleString('en-GB', {
            day: '2-digit',
            month: 'short',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
            hour12: true,
          });
        }
      } catch {
        formattedTime = log.timestamp;
      }

      return {
        id: log.id,
        timestamp: formattedTime,
        userName: matchedStaff?.name || log.createdBy || 'System',
        username: matchedStaff?.username || (isLogAdmin ? 'admin_tcr' : 'staff'),
        userType: isLogAdmin ? 'Admin' : 'User',
        action: 'Update Lead',
        description: `${log.leadId}: ${log.leadName} — ${log.actionText}`,
        ipAddress: '—',
        details: {
          leadId: log.leadId,
          leadName: log.leadName,
          stage: log.stage,
          actionText: log.actionText,
        },
      };
    });
  }, [leadLogs, staffUsers]);

  const filteredLogs = useMemo(() => {
    return liveActivityLogs
      .filter((item) => {
        if (appliedFilters.action !== 'All Actions' && item.action !== appliedFilters.action) {
          return false;
        }
        if (appliedFilters.userType !== 'All Types' && item.userType !== appliedFilters.userType) {
          return false;
        }
        if (appliedFilters.user !== 'All Users') {
          if (item.username !== appliedFilters.user && item.userName !== appliedFilters.user) {
            return false;
          }
        }
        return true;
      })
      .slice(0, parseInt(recordsPerPage, 10) || 50);
  }, [liveActivityLogs, appliedFilters, recordsPerPage]);

  if (!isAdmin) {
    return <Navigate to="/dashboard" replace state={{ accessDenied: true }} />;
  }

  const handleApplyFilter = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setAppliedFilters({
      action: actionFilter,
      userType: userTypeFilter,
      user: userFilter,
    });
  };

  const handleResetFilter = () => {
    setStartDate(todayStr);
    setEndDate(todayStr);
    setActionFilter('All Actions');
    setUserTypeFilter('All Types');
    setUserFilter('All Users');
    setRecordsPerPage('50');
    setAppliedFilters({
      action: 'All Actions',
      userType: 'All Types',
      user: 'All Users',
    });
  };

  const handleExportCSV = () => {
    const headers = ['Date & Time', 'User Name', 'Username', 'User Type', 'Action', 'Description', 'IP Address'];
    const rows = filteredLogs.map((item) => [
      item.timestamp,
      item.userName,
      item.username,
      item.userType,
      item.action,
      item.description,
      item.ipAddress,
    ]);

    const csvContent =
      'data:text/csv;charset=utf-8,' +
      [headers.join(','), ...rows.map((r) => r.map((c) => `"${(c || '').replace(/"/g, '""')}"`).join(','))].join(
        '\n'
      );

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `activity_reports_audit_log_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="bg-[#F4F6FB] dark:bg-[#0E1324] min-h-[calc(100vh-56px)] p-6 space-y-5 text-left transition-colors">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-[22px] font-bold text-[#0F172A] dark:text-white tracking-tight">
            Activity Reports
          </h1>
          <p className="text-[13px] text-[#64748B] dark:text-[#8E98B8] mt-0.5">
            Every action by your admins and users, with filters and export.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => navigate('/reports')}
            className="bg-white dark:bg-[#151B2E] border border-[#E2E8F0] dark:border-[#232C47] text-[#334155] dark:text-[#CBD5E1] hover:bg-slate-50 dark:hover:bg-[#1E2640] rounded-xl px-4 py-2 text-[13px] font-semibold transition cursor-pointer inline-flex items-center gap-1.5"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Reports</span>
          </button>

          <button
            type="button"
            onClick={handleExportCSV}
            className="bg-white dark:bg-[#151B2E] border border-[#E2E8F0] dark:border-[#232C47] text-[#334155] dark:text-[#CBD5E1] hover:bg-slate-50 dark:hover:bg-[#1E2640] rounded-xl px-4 py-2 text-[13px] font-semibold transition cursor-pointer inline-flex items-center gap-1.5 shadow-2xs"
          >
            <Download className="w-4 h-4 text-[#64748B] dark:text-[#8E98B8]" />
            <span>Export CSV</span>
          </button>
        </div>
      </div>

      {/* Filter Card */}
      <div className="bg-white dark:bg-[#151B2E] rounded-2xl border border-[#E2E8F0] dark:border-[#232C47] p-5 space-y-4 shadow-2xs">
        <form onSubmit={handleApplyFilter} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3.5">
            <div>
              <label className="block text-[11px] font-medium text-[#64748B] dark:text-[#8E98B8] mb-1">
                Start Date
              </label>
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full bg-white dark:bg-[#111629] border border-[#E2E8F0] dark:border-[#26304D] rounded-xl px-3 py-1.5 text-[12.5px] text-[#0F172A] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#5B46F6]"
              />
            </div>

            <div>
              <label className="block text-[11px] font-medium text-[#64748B] dark:text-[#8E98B8] mb-1">
                End Date
              </label>
              <input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="w-full bg-white dark:bg-[#111629] border border-[#E2E8F0] dark:border-[#26304D] rounded-xl px-3 py-1.5 text-[12.5px] text-[#0F172A] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#5B46F6]"
              />
            </div>

            <div>
              <label className="block text-[11px] font-medium text-[#64748B] dark:text-[#8E98B8] mb-1">
                Action
              </label>
              <select
                value={actionFilter}
                onChange={(e) => setActionFilter(e.target.value)}
                className="w-full bg-white dark:bg-[#111629] border border-[#E2E8F0] dark:border-[#26304D] rounded-xl px-3 py-1.5 text-[12.5px] text-[#0F172A] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#5B46F6]"
              >
                <option value="All Actions">All Actions</option>
                <option value="Login">Login</option>
                <option value="Update Lead">Update Lead</option>
                <option value="Create Quotation">Create Quotation</option>
                <option value="Update Booking">Update Booking</option>
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-medium text-[#64748B] dark:text-[#8E98B8] mb-1">
                User Type
              </label>
              <select
                value={userTypeFilter}
                onChange={(e) => setUserTypeFilter(e.target.value)}
                className="w-full bg-white dark:bg-[#111629] border border-[#E2E8F0] dark:border-[#26304D] rounded-xl px-3 py-1.5 text-[12.5px] text-[#0F172A] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#5B46F6]"
              >
                <option value="All Types">All Types</option>
                <option value="Admin">Admin</option>
                <option value="User">User</option>
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-medium text-[#64748B] dark:text-[#8E98B8] mb-1">
                User
              </label>
              <select
                value={userFilter}
                onChange={(e) => setUserFilter(e.target.value)}
                className="w-full bg-white dark:bg-[#111629] border border-[#E2E8F0] dark:border-[#26304D] rounded-xl px-3 py-1.5 text-[12.5px] text-[#0F172A] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#5B46F6]"
              >
                <option value="All Users">All Users</option>
                {(staffUsers || []).map((u) => (
                  <option key={u.id} value={u.username}>
                    {u.name} ({u.username})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-medium text-[#64748B] dark:text-[#8E98B8] mb-1">
                Records per page
              </label>
              <select
                value={recordsPerPage}
                onChange={(e) => setRecordsPerPage(e.target.value)}
                className="w-full bg-white dark:bg-[#111629] border border-[#E2E8F0] dark:border-[#26304D] rounded-xl px-3 py-1.5 text-[12.5px] text-[#0F172A] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#5B46F6]"
              >
                <option value="50">50</option>
                <option value="25">25</option>
                <option value="100">100</option>
              </select>
            </div>
          </div>

          <div className="flex items-center gap-3 pt-1">
            <button
              type="submit"
              className="bg-[#5B46F6] hover:bg-[#4F46E5] text-white rounded-full px-5 py-2 text-[13px] font-semibold inline-flex items-center gap-1.5 cursor-pointer transition shadow-2xs"
            >
              <Filter className="w-4 h-4" />
              <span>Apply Filter</span>
            </button>

            <button
              type="button"
              onClick={handleResetFilter}
              title="Reset Filters"
              className="w-9 h-9 rounded-full border border-[#E2E8F0] dark:border-[#232C47] bg-white dark:bg-[#151B2E] text-[#64748B] dark:text-[#8E98B8] hover:text-[#0F172A] dark:hover:text-white hover:bg-slate-50 dark:hover:bg-[#1E2640] flex items-center justify-center transition cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>
        </form>
      </div>

      {/* Activity Log Table Card */}
      <div className="bg-white dark:bg-[#151B2E] rounded-2xl border border-[#E2E8F0] dark:border-[#232C47] overflow-hidden shadow-2xs">
        <div className="bg-gradient-to-r from-[#5B46F6] to-[#6366F1] px-5 py-3.5 flex items-center justify-between text-white shadow-xs">
          <div className="flex items-center gap-2">
            <History className="w-4 h-4" />
            <h3 className="text-[14px] font-bold">
              Activity Log ({filteredLogs.length} {filteredLogs.length === 1 ? 'record' : 'records'})
            </h3>
          </div>
          <span className="text-[11.5px] text-white/80 font-medium">Audit Trail · Immutable</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-[12.5px] border-collapse">
            <thead className="bg-[#F8FAFC] dark:bg-[#111629] text-[#64748B] dark:text-[#8E98B8] font-bold border-b border-[#F1F5F9] dark:border-[#232C47] uppercase text-[10.5px] tracking-wider">
              <tr>
                <th className="py-3 px-4">DATE &amp; TIME</th>
                <th className="py-3 px-4">USER</th>
                <th className="py-3 px-4">TYPE</th>
                <th className="py-3 px-4">ACTION</th>
                <th className="py-3 px-4">DESCRIPTION</th>
                <th className="py-3 px-4">IP ADDRESS</th>
                <th className="py-3 px-4 text-center">DETAILS</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F1F5F9] dark:divide-[#232C47]">
              {filteredLogs.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-12 px-4 text-center text-[13px] text-[#64748B] dark:text-[#8E98B8]">
                    No activity logs recorded yet.
                  </td>
                </tr>
              ) : (
                filteredLogs.map((item) => (
                  <tr
                    key={item.id}
                    className="hover:bg-slate-50/70 dark:hover:bg-white/[0.02] transition-colors"
                  >
                    <td className="py-3 px-4 text-[#0F172A] dark:text-white font-medium whitespace-nowrap">
                      {item.timestamp}
                    </td>

                    <td className="py-3 px-4 whitespace-nowrap">
                      <span className="font-bold text-[#0F172A] dark:text-white block">
                        {item.userName}
                      </span>
                      <span className="text-[11px] text-[#64748B] dark:text-[#8E98B8]">
                        ({item.username})
                      </span>
                    </td>

                    <td className="py-3 px-4 whitespace-nowrap">
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${
                          item.userType === 'Admin'
                            ? 'bg-indigo-50 dark:bg-indigo-950/50 text-[#5B46F6] dark:text-[#818CF8]'
                            : 'bg-sky-50 dark:bg-sky-950/50 text-sky-600 dark:text-sky-400'
                        }`}
                      >
                        {item.userType}
                      </span>
                    </td>

                    <td className="py-3 px-4 whitespace-nowrap">
                      <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-amber-50 dark:bg-amber-950/50 text-amber-600 dark:text-amber-400">
                        {item.action}
                      </span>
                    </td>

                    <td className="py-3 px-4 text-[#334155] dark:text-[#CBD5E1] max-w-[340px] truncate">
                      {item.description}
                    </td>

                    <td className="py-3 px-4 font-mono text-[11.5px] text-[#64748B] dark:text-[#8E98B8] whitespace-nowrap">
                      {item.ipAddress}
                    </td>

                    <td className="py-3 px-4 text-center">
                      <button
                        type="button"
                        onClick={() => setSelectedLog(item)}
                        title="View Details"
                        className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-[#202945] text-[#64748B] dark:text-[#8E98B8] hover:text-[#5B46F6] dark:hover:text-white transition cursor-pointer inline-flex items-center justify-center"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Details Modal */}
      {selectedLog && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-[2px] flex items-center justify-center p-4">
          <div className="bg-white dark:bg-[#151B2E] rounded-2xl border border-[#E2E8F0] dark:border-[#232C47] shadow-2xl w-full max-w-lg overflow-hidden animate-in fade-in zoom-in-95 duration-150 text-left">
            <div className="bg-gradient-to-r from-[#5B46F6] to-[#6366F1] px-6 py-4 text-white flex items-center justify-between">
              <div className="flex items-center gap-2">
                <History className="w-5 h-5" />
                <h3 className="text-[16px] font-bold">Activity Details</h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedLog(null)}
                className="text-white/80 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 space-y-4 text-[13px]">
              <div className="grid grid-cols-2 gap-3 pb-3 border-b border-[#F1F5F9] dark:border-[#232C47]">
                <div>
                  <span className="text-[#64748B] dark:text-[#8E98B8] text-[11.5px] block">Date &amp; Time</span>
                  <span className="font-semibold text-[#0F172A] dark:text-white mt-0.5 block">
                    {selectedLog.timestamp}
                  </span>
                </div>
                <div>
                  <span className="text-[#64748B] dark:text-[#8E98B8] text-[11.5px] block">IP Address</span>
                  <span className="font-mono text-[#0F172A] dark:text-white font-semibold mt-0.5 block">
                    {selectedLog.ipAddress}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 pb-3 border-b border-[#F1F5F9] dark:border-[#232C47]">
                <div>
                  <span className="text-[#64748B] dark:text-[#8E98B8] text-[11.5px] block">User</span>
                  <span className="font-semibold text-[#0F172A] dark:text-white mt-0.5 block">
                    {selectedLog.userName} ({selectedLog.username})
                  </span>
                </div>
                <div>
                  <span className="text-[#64748B] dark:text-[#8E98B8] text-[11.5px] block">Role &amp; Action</span>
                  <span className="font-semibold text-[#5B46F6] dark:text-[#818CF8] mt-0.5 block">
                    {selectedLog.userType} · {selectedLog.action}
                  </span>
                </div>
              </div>

              <div>
                <span className="text-[#64748B] dark:text-[#8E98B8] text-[11.5px] block">Description</span>
                <p className="font-medium text-[#0F172A] dark:text-white mt-1 leading-relaxed">
                  {selectedLog.description}
                </p>
              </div>

              {selectedLog.details && (
                <div>
                  <span className="text-[#64748B] dark:text-[#8E98B8] text-[11.5px] block mb-1">
                    Payload Metadata
                  </span>
                  <div className="p-3.5 rounded-xl bg-[#F8FAFC] dark:bg-[#111629] border border-[#E2E8F0] dark:border-[#232C47] text-[12px] font-mono text-[#334155] dark:text-[#CBD5E1] space-y-1">
                    {Object.entries(selectedLog.details).map(([key, val]) => (
                      <div key={key} className="flex items-start justify-between gap-2">
                        <span className="text-[#64748B] dark:text-[#8E98B8]">{key}:</span>
                        <span className="font-semibold text-right">{String(val)}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="pt-3 flex items-center justify-end border-t border-[#F1F5F9] dark:border-[#232C47]">
                <button
                  type="button"
                  onClick={() => setSelectedLog(null)}
                  className="bg-[#5B46F6] hover:bg-[#4F46E5] text-white px-5 py-2 rounded-xl text-[13px] font-semibold transition cursor-pointer"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ActivityReportsPage;
