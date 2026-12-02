import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  FileText,
  Search,
  Plus,
  Eye,
  Copy,
  Trash2,
  Calendar,
  MapPin,
  TrendingUp,
  CheckCircle2,
  Send,
  Layers,
  FileDown,
  BookmarkPlus,
} from 'lucide-react';
import { useQuotation } from '@/context/QuotationContext';
import { QuotationStatus } from '@/types/quotation';
import { formatINR, formatDate } from '@/lib/utils';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { BuilderChooserModal, getSavedBuilderMode } from '@/components/quotations/BuilderChooserModal';

export const QuotationsListPage: React.FC = () => {
  const navigate = useNavigate();
  const {
    authUser,
    quotations,
    deleteQuotation,
    duplicateQuotation,
    saveQuotationAsTemplate,
  } = useQuotation();
  const isAdmin = authUser?.role === 'Agency Admin' || authUser?.role === 'Company Admin' || (authUser?.role as any) === 'admin';
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [isBuilderModalOpen, setIsBuilderModalOpen] = useState(false);
  const [templateToast, setTemplateToast] = useState<string | null>(null);

  const handleSaveTemplate = (quotationId: string, title: string) => {
    const saved = saveQuotationAsTemplate(quotationId);
    if (saved) {
      setTemplateToast(`Saved "${title}" to Quotation Templates`);
      window.setTimeout(() => setTemplateToast(null), 3000);
    }
  };

  const handleCreateQuotationClick = () => {
    const saved = getSavedBuilderMode();
    if (saved) {
      navigate(`/quotations/new?builder=${saved}`);
    } else {
      setIsBuilderModalOpen(true);
    }
  };

  // Metrics calculations
  const totalQuotations = quotations.length;
  const confirmedQuotations = quotations.filter((q) => q.status === 'confirmed');
  const sentQuotations = quotations.filter((q) => q.status === 'sent');
  const totalConfirmedValue = confirmedQuotations.reduce(
    (sum, q) => sum + q.pricing.totalAmount,
    0
  );
  const totalPipelineValue = quotations.reduce(
    (sum, q) => sum + q.pricing.totalAmount,
    0
  );

  const filteredQuotations = useMemo(() => {
    return quotations.filter((q) => {
      const matchesSearch =
        q.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        q.destination.toLowerCase().includes(searchTerm.toLowerCase()) ||
        q.quotationNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
        q.client.name.toLowerCase().includes(searchTerm.toLowerCase());

      const matchesStatus =
        statusFilter === 'all' || q.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [quotations, searchTerm, statusFilter]);

  const getStatusBadge = (status: QuotationStatus) => {
    switch (status) {
      case 'confirmed':
        return <Badge variant="confirmed" className="capitalize">Confirmed</Badge>;
      case 'sent':
        return <Badge variant="sent" className="capitalize">Sent</Badge>;
      case 'draft':
        return <Badge variant="draft" className="capitalize">Draft</Badge>;
      case 'expired':
        return <Badge variant="expired" className="capitalize">Expired</Badge>;
      case 'cancelled':
        return <Badge variant="cancelled" className="capitalize">Cancelled</Badge>;
      default:
        return <Badge variant="outline" className="capitalize">{status}</Badge>;
    }
  };

  return (
    <div className="space-y-6">
      {templateToast && (
        <div className="fixed bottom-6 right-6 z-50 rounded-xl bg-[#143D2E] text-white px-4 py-2.5 text-xs font-semibold shadow-xl flex items-center gap-2 border border-white/15">
          <CheckCircle2 className="w-4 h-4 text-[#E8B87D] shrink-0" />
          <span>{templateToast}</span>
        </div>
      )}
      {/* Header with Title & Action */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Quotation Management
          </h2>
          <p className="text-sm text-slate-500 dark:text-[#8E98B8] mt-1">
            Create, manage and track customized holiday proposals for Skyra Holidays clients.
          </p>
        </div>
        <div className="flex items-center gap-2.5 flex-wrap">
          {isAdmin && (
            <Button
              variant="outline"
              onClick={() => navigate('/quotations/templates')}
              className="border-indigo-200 dark:border-indigo-900/50 bg-white dark:bg-[#151B2E] text-[#5B46F6] dark:text-[#818CF8] hover:bg-indigo-50 dark:hover:bg-indigo-950/30 font-semibold gap-2 shadow-2xs"
            >
              <Layers className="h-4 w-4" />
              Templates
            </Button>
          )}
          <Button
            onClick={handleCreateQuotationClick}
            className="bg-amber-500 hover:bg-amber-400 text-slate-950 font-semibold gap-2 self-start sm:self-auto shadow-sm"
          >
            <Plus className="h-4 w-4" />
            Create New Quotation
          </Button>
        </div>
      </div>

      {/* Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="border-slate-200 dark:border-[#232C47] bg-white dark:bg-[#151B2E]">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-slate-500 dark:text-[#8E98B8] uppercase tracking-wider">
                Total Quotations
              </p>
              <p className="text-2xl font-bold text-slate-900 dark:text-white mt-1">
                {totalQuotations}
              </p>
              <p className="text-xs text-slate-500 dark:text-[#8E98B8] mt-0.5">
                Across all destinations
              </p>
            </div>
            <div className="h-10 w-10 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 flex items-center justify-center">
              <FileText className="h-5 w-5" />
            </div>
          </CardContent>
        </Card>

        <Card className="border-slate-200 dark:border-[#232C47] bg-white dark:bg-[#151B2E]">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-slate-500 dark:text-[#8E98B8] uppercase tracking-wider">
                Active In-Pipeline
              </p>
              <p className="text-2xl font-bold text-blue-600 dark:text-blue-400 mt-1">
                {sentQuotations.length}
              </p>
              <p className="text-xs text-slate-500 dark:text-[#8E98B8] mt-0.5">
                Awaiting client approval
              </p>
            </div>
            <div className="h-10 w-10 rounded-lg bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400 flex items-center justify-center">
              <Send className="h-5 w-5" />
            </div>
          </CardContent>
        </Card>

        <Card className="border-slate-200 dark:border-[#232C47] bg-white dark:bg-[#151B2E]">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-slate-500 dark:text-[#8E98B8] uppercase tracking-wider">
                Confirmed Revenue
              </p>
              <p className="text-2xl font-bold text-emerald-600 dark:text-emerald-400 mt-1">
                {formatINR(totalConfirmedValue)}
              </p>
              <p className="text-xs text-slate-500 dark:text-[#8E98B8] mt-0.5">
                {confirmedQuotations.length} booked packages
              </p>
            </div>
            <div className="h-10 w-10 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
              <CheckCircle2 className="h-5 w-5" />
            </div>
          </CardContent>
        </Card>

        <Card className="border-slate-200 dark:border-[#232C47] bg-white dark:bg-[#151B2E]">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-slate-500 dark:text-[#8E98B8] uppercase tracking-wider">
                Pipeline Value
              </p>
              <p className="text-2xl font-bold text-amber-600 dark:text-amber-400 mt-1">
                {formatINR(totalPipelineValue)}
              </p>
              <p className="text-xs text-slate-500 dark:text-[#8E98B8] mt-0.5">
                Cumulative quotes generated
              </p>
            </div>
            <div className="h-10 w-10 rounded-lg bg-amber-50 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400 flex items-center justify-center">
              <TrendingUp className="h-5 w-5" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters and Search Bar */}
      <Card className="border-slate-200 dark:border-[#232C47] bg-white dark:bg-[#151B2E]">
        <CardContent className="p-4">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            {/* Search */}
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search by quote #, client, title, destination..."
                className="w-full pl-9 pr-4 py-2 text-sm bg-white dark:bg-[#111629] border border-slate-200 dark:border-[#26304D] text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-[#64748B] rounded-md focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-amber-500 transition"
              />
            </div>

            {/* Status Pills */}
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 md:pb-0">
              {['all', 'draft', 'sent', 'confirmed', 'expired'].map((status) => (
                <button
                  key={status}
                  onClick={() => setStatusFilter(status)}
                  className={`px-3 py-1.5 rounded-md text-xs font-medium capitalize transition-colors cursor-pointer ${
                    statusFilter === status
                      ? 'bg-slate-900 dark:bg-[#5B46F6] text-white'
                      : 'bg-slate-100 dark:bg-[#111629] text-slate-600 dark:text-[#8E98B8] hover:bg-slate-200 dark:hover:bg-[#1E2640]'
                  }`}
                >
                  {status}
                  {status === 'all' && ` (${quotations.length})`}
                </button>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Quotations Table */}
      <Card className="border-slate-200 dark:border-[#232C47] bg-white dark:bg-[#151B2E] overflow-hidden shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-slate-600 dark:text-slate-300">
            <thead className="bg-slate-50 dark:bg-[#111629] border-b border-slate-200 dark:border-[#232C47] text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
              <tr>
                <th className="py-3.5 px-4">Quote Number</th>
                <th className="py-3.5 px-4">Quotation Title & Destination</th>
                <th className="py-3.5 px-4">Client</th>
                <th className="py-3.5 px-4">Travel Dates</th>
                <th className="py-3.5 px-4 text-center">Pax</th>
                <th className="py-3.5 px-4 text-right">Total Price (INR)</th>
                <th className="py-3.5 px-4 text-center">Status</th>
                <th className="py-3.5 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-[#232C47] bg-white dark:bg-[#151B2E]">
              {filteredQuotations.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-slate-400">
                    <FileText className="h-10 w-10 mx-auto text-slate-300 dark:text-slate-600 mb-2" />
                    <p className="font-medium text-slate-600 dark:text-slate-300">No quotations found</p>
                    <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">
                      Try adjusting your search or filter criteria.
                    </p>
                  </td>
                </tr>
              ) : (
                filteredQuotations.map((q) => (
                  <tr
                    key={q.id}
                    onClick={() => navigate(`/quotations/${q.id}`)}
                    className="hover:bg-amber-50/40 dark:hover:bg-[#1E2540]/40 cursor-pointer transition-colors group"
                  >
                    {/* Quotation Number */}
                    <td className="py-3.5 px-4 font-mono font-medium text-slate-900 dark:text-white whitespace-nowrap">
                      <span className="text-amber-700 dark:text-amber-400 font-semibold">{q.quotationNumber}</span>
                      <span className="text-[11px] text-slate-400 dark:text-slate-500 block font-sans">
                        v{q.version} • {formatDate(q.createdAt)}
                      </span>
                    </td>

                    {/* Title & Destination */}
                    <td className="py-3.5 px-4">
                      <p className="font-semibold text-slate-900 dark:text-white group-hover:text-amber-600 dark:group-hover:text-amber-400 transition-colors">
                        {q.title}
                      </p>
                      <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-[#8E98B8] mt-0.5">
                        <MapPin className="h-3 w-3 text-slate-400 shrink-0" />
                        <span>{q.destination}</span>
                        <span>•</span>
                        <span>{q.durationNights}N / {q.durationDays}D</span>
                      </div>
                    </td>

                    {/* Client */}
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <p className="font-medium text-slate-900 dark:text-white">{q.client.name}</p>
                      <p className="text-xs text-slate-400 dark:text-slate-500">{q.client.phone}</p>
                    </td>

                    {/* Travel Dates */}
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <div className="flex items-center gap-1.5 text-xs text-slate-700 dark:text-slate-300">
                        <Calendar className="h-3 w-3 text-slate-400 shrink-0" />
                        <span>{formatDate(q.startDate)}</span>
                      </div>
                      <p className="text-[11px] text-slate-400 dark:text-slate-500">
                        to {formatDate(q.endDate)}
                      </p>
                    </td>

                    {/* Pax */}
                    <td className="py-3.5 px-4 text-center whitespace-nowrap">
                      <span className="inline-flex items-center justify-center px-2 py-0.5 text-xs font-medium rounded bg-slate-100 dark:bg-[#1E253D] text-slate-700 dark:text-slate-200">
                        {q.pricing.totalPax} Pax
                      </span>
                    </td>

                    {/* Price */}
                    <td className="py-3.5 px-4 text-right whitespace-nowrap">
                      <p className="font-bold text-slate-900 dark:text-white text-sm">
                        {formatINR(q.pricing.totalAmount)}
                      </p>
                      <p className="text-[11px] text-slate-400 dark:text-slate-500">
                        {formatINR(q.pricing.perPersonCost)} / person
                      </p>
                    </td>

                    {/* Status */}
                    <td className="py-3.5 px-4 text-center whitespace-nowrap">
                      {getStatusBadge(q.status)}
                    </td>

                    {/* Actions */}
                    <td
                      className="py-3.5 px-4 text-right whitespace-nowrap"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => navigate(`/quotations/${q.id}?mode=pdf`)}
                          title="Open / Download White-Label PDF"
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#143D2E] hover:bg-[#0F2F23] text-white text-[11px] font-bold transition cursor-pointer shadow-2xs"
                        >
                          <FileDown className="h-3.5 w-3.5" />
                          <span>PDF</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => navigate(`/quotations/${q.id}`)}
                          title="View Preview"
                          className="p-1.5 text-slate-500 dark:text-[#8E98B8] hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-[#1E2640] rounded transition cursor-pointer"
                        >
                          <Eye className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleSaveTemplate(q.id, q.title)}
                          title="Save as Template"
                          className="p-1.5 text-slate-500 dark:text-[#8E98B8] hover:text-[#5B46F6] dark:hover:text-[#818CF8] hover:bg-indigo-50 dark:hover:bg-indigo-950/40 rounded transition cursor-pointer"
                        >
                          <BookmarkPlus className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => duplicateQuotation(q.id)}
                          title="Duplicate Quotation"
                          className="p-1.5 text-slate-500 dark:text-[#8E98B8] hover:text-amber-600 dark:hover:text-amber-400 hover:bg-amber-50 dark:hover:bg-amber-950/40 rounded transition cursor-pointer"
                        >
                          <Copy className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            if (confirm(`Delete quote ${q.quotationNumber}?`)) {
                              deleteQuotation(q.id);
                            }
                          }}
                          title="Delete Quotation"
                          className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 rounded transition cursor-pointer"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Builder Chooser Modal */}
      <BuilderChooserModal
        isOpen={isBuilderModalOpen}
        onClose={() => setIsBuilderModalOpen(false)}
        onConfirm={(mode) => {
          setIsBuilderModalOpen(false);
          navigate(`/quotations/new?builder=${mode}`);
        }}
        initialMode="smart"
      />
    </div>
  );
};
