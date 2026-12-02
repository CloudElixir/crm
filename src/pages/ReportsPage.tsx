import React from 'react';
import { useNavigate, Navigate } from 'react-router-dom';
import {
  History,
  MapPin,
  ClipboardList,
  BarChart2,
  CalendarRange,
  Globe,
  Users,
  FileDown,
} from 'lucide-react';
import { useQuotation } from '@/context/QuotationContext';

interface ReportCardItem {
  slug: string;
  title: string;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
  badgeBg: string;
}

export const ReportsPage: React.FC = () => {
  const navigate = useNavigate();
  const { authUser } = useQuotation();

  // Strict role guard: Agency Admin (Harish) only
  const isAdmin = authUser?.role === 'Agency Admin' || authUser?.role === 'Company Admin' || (authUser?.role as any) === 'admin';
  if (!isAdmin) {
    return <Navigate to="/dashboard" replace state={{ accessDenied: true }} />;
  }

  // 8 Business Intelligence Reports matching screenshot & specification
  const reportCards: ReportCardItem[] = [
    {
      slug: 'activity',
      title: 'Activity Reports',
      description: 'Track user activities and system events',
      icon: History,
      badgeBg: 'bg-[#5B46F6]',
    },
    {
      slug: 'geographic',
      title: 'Geographic Distribution',
      description: 'Analyze leads by cities and destinations',
      icon: MapPin,
      badgeBg: 'bg-[#059669]',
    },
    {
      slug: 'follow-ups',
      title: 'Follow-up Reports',
      description: 'Track upcoming and overdue follow-ups',
      icon: ClipboardList,
      badgeBg: 'bg-[#D97706]',
    },
    {
      slug: 'revenue',
      title: 'Booking Revenue Analysis',
      description: 'Comprehensive revenue and profit analysis',
      icon: BarChart2,
      badgeBg: 'bg-[#0D9488]',
    },
    {
      slug: 'travel-dates',
      title: 'Travel Date Analysis',
      description: 'Analyze booking trends by travel dates',
      icon: CalendarRange,
      badgeBg: 'bg-[#0284C7]',
    },
    {
      slug: 'international-domestic',
      title: 'International vs Domestic',
      description: 'Compare international and domestic performance',
      icon: Globe,
      badgeBg: 'bg-[#E11D48]',
    },
    {
      slug: 'staff-activity',
      title: 'Staff Daily Activity',
      description: 'Leads assigned and quotations sent per staff member',
      icon: Users,
      badgeBg: 'bg-[#F43F5E]',
    },
    {
      slug: 'lead-export',
      title: 'Lead Data Export',
      description: 'Filter and export lead data to CSV',
      icon: FileDown,
      badgeBg: 'bg-[#475569]',
    },
  ];

  return (
    <div className="bg-[#F4F6FB] dark:bg-[#0E1324] min-h-[calc(100vh-56px)] p-6 space-y-6 transition-colors">
      {/* 1. Page Header */}
      <div>
        <h1 className="text-[22px] font-bold text-[#0F172A] dark:text-white tracking-tight">
          Reports
        </h1>
        <p className="text-[13px] text-[#64748B] dark:text-[#8E98B8] mt-0.5">
          Business reports with filters and CSV export.
        </p>
      </div>

      {/* 2. 4×2 Reports Card Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {reportCards.map((report) => {
          const Icon = report.icon;
          return (
            <div
              key={report.slug}
              onClick={() => navigate(`/reports/${report.slug}`)}
              className="bg-white dark:bg-[#151B2E] rounded-2xl border border-[#E2E8F0] dark:border-[#232C47] p-5 flex flex-col justify-between shadow-2xs hover:shadow-md hover:border-[#5B46F6]/40 transition-all cursor-pointer group"
            >
              <div>
                {/* Top Colorful Rounded Icon Tile */}
                <div
                  className={`w-11 h-11 rounded-xl flex items-center justify-center text-white mb-4 shadow-xs ${report.badgeBg}`}
                >
                  <Icon className="w-5 h-5" />
                </div>

                {/* Title */}
                <h3 className="text-[15.5px] font-bold text-[#0F172A] dark:text-white group-hover:text-[#5B46F6] dark:group-hover:text-[#818CF8] transition-colors">
                  {report.title}
                </h3>

                {/* Description */}
                <p className="text-[12.5px] text-[#64748B] dark:text-[#8E98B8] mt-1.5 leading-relaxed">
                  {report.description}
                </p>
              </div>

              {/* Bottom Action Link */}
              <div className="mt-5 inline-flex items-center gap-1 text-[13px] font-semibold text-[#5B46F6] dark:text-[#818CF8] group-hover:translate-x-0.5 transition-transform">
                <span>Open report</span>
                <span aria-hidden="true">→</span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default ReportsPage;
