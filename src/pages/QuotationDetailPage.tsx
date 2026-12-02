import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  BookmarkPlus,
  Check,
  Copy,
  Eye,
  EyeOff,
  Files,
  FileText,
  Image as ImageIcon,
  Pencil,
  Printer,
  Share2,
  Shuffle,
} from 'lucide-react';
import { useQuotation } from '@/context/QuotationContext';
import { findMasterCoverPhotosForDestination } from '@/data/destinationHeroImages';
import { QuotationPdfBrochure } from '@/components/quotations/QuotationPdfBrochure';
import { QuotationStatus } from '@/types/quotation';

const STATUS_BADGE_MAP: Record<QuotationStatus, string> = {
  draft: 'bg-slate-100 text-slate-700 border-slate-200',
  sent: 'bg-blue-50 text-blue-700 border-blue-200',
  confirmed: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  cancelled: 'bg-rose-50 text-rose-700 border-rose-200',
  expired: 'bg-slate-100 text-slate-500 border-slate-200',
};

export const QuotationDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const isPdfMode = searchParams.get('mode') === 'pdf';
  const autoPrintedForIdRef = useRef<string | null>(null);
  const {
    getQuotationById,
    updateQuotationStatus,
    duplicateQuotation,
    saveQuotationAsTemplate,
    masterHotels,
    masterSightseeing,
    masterDestinations,
    companyProfile,
    pdfCoverPhotos,
    guestReviews,
  } = useQuotation();

  const quotation = id ? getQuotationById(id) : undefined;

  const [hidePricing, setHidePricing] = useState<boolean>(false);
  const [linkCopied, setLinkCopied] = useState<boolean>(false);
  const [templateSaved, setTemplateSaved] = useState<boolean>(false);
  const [selectedCoverPhotoUrl, setSelectedCoverPhotoUrl] = useState<
    string | undefined
  >(undefined);

  useEffect(() => {
    if (!quotation) return;
    const prevTitle = document.title;
    document.title = `${quotation.quotationNumber} - ${quotation.title}`;
    return () => {
      document.title = prevTitle;
    };
  }, [quotation?.id, quotation?.quotationNumber, quotation?.title]);

  useEffect(() => {
    if (!isPdfMode || !quotation) return;
    if (autoPrintedForIdRef.current === quotation.id) return;
    autoPrintedForIdRef.current = quotation.id;
    window.scrollTo({ top: 0 });
    const timer = window.setTimeout(() => {
      window.print();
    }, 450);
    return () => window.clearTimeout(timer);
  }, [isPdfMode, quotation]);

  const handleSaveAsTemplate = () => {
    if (!quotation) return;
    const created = saveQuotationAsTemplate(quotation.id);
    if (created) {
      setTemplateSaved(true);
      window.setTimeout(() => setTemplateSaved(false), 3000);
    }
  };

  const quotationCities = useMemo(() => {
    if (!quotation) return [];
    const cities = new Set<string>();
    (quotation.hotels || []).forEach((h) => h.city && cities.add(h.city));
    (quotation.itinerary || []).forEach(
      (day) => day.destination && cities.add(day.destination)
    );
    const destLower = (quotation.destination || '').toLowerCase();
    masterDestinations.forEach((d) => {
      if (
        d.name.toLowerCase().includes(destLower) ||
        destLower.includes(d.name.toLowerCase()) ||
        d.country.toLowerCase() === destLower
      ) {
        d.cities?.forEach((c) => cities.add(c));
      }
    });
    return Array.from(cities);
  }, [quotation, masterDestinations]);

  const matchingCoverPhotos = useMemo(() => {
    if (!quotation) return [];
    return findMasterCoverPhotosForDestination(
      pdfCoverPhotos,
      quotation.destination,
      quotationCities,
      masterDestinations
    );
  }, [pdfCoverPhotos, quotation, quotationCities, masterDestinations]);

  useEffect(() => {
    if (!quotation) {
      setSelectedCoverPhotoUrl(undefined);
      return;
    }
    if (quotation.coverImageUrl && quotation.coverImageUrl.trim()) {
      setSelectedCoverPhotoUrl(undefined);
      return;
    }
    if (matchingCoverPhotos.length === 0) {
      setSelectedCoverPhotoUrl(undefined);
      return;
    }
    const primary = matchingCoverPhotos.find(
      (photo) => photo.isPrimary || photo.isDefaultCover
    );
    if (primary) {
      setSelectedCoverPhotoUrl(primary.imageDataUrl);
    } else if (matchingCoverPhotos.length > 1) {
      const randomIndex = Math.floor(Math.random() * matchingCoverPhotos.length);
      setSelectedCoverPhotoUrl(matchingCoverPhotos[randomIndex].imageDataUrl);
    } else {
      setSelectedCoverPhotoUrl(matchingCoverPhotos[0].imageDataUrl);
    }
  }, [quotation?.id, quotation?.coverImageUrl, matchingCoverPhotos]);

  const activeCoverIndex = useMemo(() => {
    if (!selectedCoverPhotoUrl || matchingCoverPhotos.length === 0) return 0;
    const foundIndex = matchingCoverPhotos.findIndex(
      (p) => p.imageDataUrl === selectedCoverPhotoUrl
    );
    return foundIndex >= 0 ? foundIndex : 0;
  }, [matchingCoverPhotos, selectedCoverPhotoUrl]);

  const handleCycleCoverPhoto = () => {
    if (matchingCoverPhotos.length === 0) return;
    const nextIndex = (activeCoverIndex + 1) % matchingCoverPhotos.length;
    setSelectedCoverPhotoUrl(matchingCoverPhotos[nextIndex].imageDataUrl);
  };

  useEffect(() => {
    if (!quotation) return;
    const defaultHidden = Boolean(
      quotation.packagePricingBreakdown?.hidePricingInPdf ??
        companyProfile?.hidePricingInWeblinkPdf
    );
    setHidePricing(defaultHidden);
  }, [quotation?.id, quotation?.packagePricingBreakdown?.hidePricingInPdf, companyProfile?.hidePricingInWeblinkPdf]);

  const handleBack = () => {
    if (window.history.length > 1) {
      navigate(-1);
    } else {
      navigate('/quotations/list');
    }
  };

  const handleDuplicate = () => {
    if (!quotation) return;
    const copy = duplicateQuotation(quotation.id);
    if (copy) {
      navigate(`/quotations/${copy.id}`);
    }
  };

  const handleCopyWeblink = async () => {
    if (!quotation) return;
    const shareUrl = `${window.location.origin}/quotations/${quotation.id}`;
    try {
      await navigator.clipboard.writeText(shareUrl);
      setLinkCopied(true);
      window.setTimeout(() => setLinkCopied(false), 2200);
    } catch {
      setLinkCopied(false);
    }
  };

  const handleWhatsAppShare = () => {
    if (!quotation) return;
    const shareUrl = `${window.location.origin}/quotations/${quotation.id}`;
    const text = `Hi ${quotation.client?.name || 'there'}, please review your bespoke itinerary quotation (${quotation.quotationNumber}) for ${quotation.destination}: ${shareUrl}`;
    window.open(
      `https://wa.me/?text=${encodeURIComponent(text)}`,
      '_blank',
      'noopener,noreferrer'
    );
  };

  if (!quotation) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center p-6">
        <div className="max-w-md w-full rounded-2xl border border-[#E2E8F0] dark:border-[#232C47] bg-white dark:bg-[#151B2E] p-8 text-center shadow-sm">
          <div className="w-12 h-12 rounded-2xl bg-[#EEF2FF] dark:bg-[#1E2540] text-[#5B46F6] flex items-center justify-center mx-auto mb-4">
            <FileText className="w-6 h-6" />
          </div>
          <h2 className="text-lg font-bold text-[#0F172A] dark:text-white">
            Quotation not found
          </h2>
          <p className="text-sm text-[#64748B] dark:text-[#94A3B8] mt-1.5">
            The quotation record you requested does not exist or may have been removed.
          </p>
          <button
            type="button"
            onClick={() => navigate('/quotations/list')}
            className="mt-5 inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#5B46F6] hover:bg-[#4F46E5] text-white text-sm font-semibold transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Quotations</span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#E2E8F0]/70 dark:bg-[#0B1020] print:bg-white print:min-h-0">
      {/* Screen-only Sticky Brochure Toolbar */}
      <header className="sticky top-0 z-30 bg-white/95 dark:bg-[#151B2E]/95 backdrop-blur border-b border-[#E2E8F0] dark:border-[#232C47] px-4 sm:px-6 py-3 print:hidden">
        <div className="max-w-[1200px] mx-auto flex flex-wrap items-center justify-between gap-3">
          {/* Left: Back & Reference */}
          <div className="flex flex-wrap items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={handleBack}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-[#E2E8F0] dark:border-[#232C47] bg-[#F8FAFC] dark:bg-[#1C233B] hover:bg-[#F1F5F9] dark:hover:bg-[#232C47] text-[#0F172A] dark:text-white text-xs font-semibold transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back</span>
            </button>

            <div className="h-5 w-px bg-[#E2E8F0] dark:bg-[#232C47] hidden sm:block" />

            <div className="flex flex-wrap items-center gap-2 min-w-0">
              <span className="text-xs font-extrabold tracking-wide text-[#0F172A] dark:text-white">
                {quotation.quotationNumber}
              </span>
              <span className="px-2 py-0.5 rounded-md bg-[#EEF2FF] dark:bg-[#1E2540] text-[#5B46F6] text-[11px] font-bold">
                v{quotation.version || 1}
              </span>
              <select
                aria-label="Quotation status"
                value={quotation.status}
                onChange={(e) =>
                  updateQuotationStatus(
                    quotation.id,
                    e.target.value as QuotationStatus
                  )
                }
                className={`text-[11px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full border cursor-pointer focus:outline-none ${
                  STATUS_BADGE_MAP[quotation.status] ||
                  'bg-slate-100 text-slate-700 border-slate-200'
                }`}
              >
                <option value="draft">Draft</option>
                <option value="sent">Sent</option>
                <option value="confirmed">Confirmed</option>
                <option value="cancelled">Cancelled</option>
                <option value="expired">Expired</option>
              </select>
            </div>
          </div>

          {/* Right: Actions + Hide Pricing + Print / Save PDF */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => navigate(`/quotations/${quotation.id}/edit`)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-[#E2E8F0] dark:border-[#232C47] bg-white dark:bg-[#1C233B] hover:bg-[#F8FAFC] dark:hover:bg-[#232C47] text-[#334155] dark:text-slate-200 text-xs font-semibold transition-colors cursor-pointer"
            >
              <Pencil className="w-3.5 h-3.5" />
              <span>Edit Quotation</span>
            </button>

            <button
              type="button"
              onClick={handleDuplicate}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-[#E2E8F0] dark:border-[#232C47] bg-white dark:bg-[#1C233B] hover:bg-[#F8FAFC] dark:hover:bg-[#232C47] text-[#334155] dark:text-slate-200 text-xs font-semibold transition-colors cursor-pointer"
            >
              <Files className="w-3.5 h-3.5" />
              <span>Duplicate</span>
            </button>

            <button
              type="button"
              onClick={handleSaveAsTemplate}
              title="Save this quotation as a reusable template"
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-semibold transition-colors cursor-pointer ${
                templateSaved
                  ? 'border-emerald-300 bg-emerald-50 text-emerald-700 dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300'
                  : 'border-[#E2E8F0] dark:border-[#232C47] bg-white dark:bg-[#1C233B] hover:bg-[#F8FAFC] dark:hover:bg-[#232C47] text-[#334155] dark:text-slate-200'
              }`}
            >
              {templateSaved ? (
                <>
                  <Check className="w-3.5 h-3.5" />
                  <span>Saved as Template</span>
                </>
              ) : (
                <>
                  <BookmarkPlus className="w-3.5 h-3.5" />
                  <span>Save as Template</span>
                </>
              )}
            </button>

            {matchingCoverPhotos.length > 0 && (
              <div className="inline-flex items-center gap-1 rounded-xl border border-indigo-200 dark:border-indigo-900/60 bg-indigo-50/70 dark:bg-indigo-950/30 px-2 py-1">
                <button
                  type="button"
                  onClick={handleCycleCoverPhoto}
                  title="Switch Page 1 PDF cover photo"
                  className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-lg hover:bg-indigo-100/80 dark:hover:bg-indigo-900/40 text-indigo-700 dark:text-indigo-300 text-xs font-semibold transition-colors cursor-pointer"
                >
                  <Shuffle className="w-3.5 h-3.5" />
                  <span>
                    {matchingCoverPhotos.length > 1
                      ? `Switch Cover Photo (${activeCoverIndex + 1}/${matchingCoverPhotos.length})`
                      : 'Switch Cover Photo'}
                  </span>
                </button>
                <select
                  aria-label="Select destination cover photo"
                  value={
                    selectedCoverPhotoUrl ||
                    (quotation.coverImageUrl?.trim() ? '__custom__' : '')
                  }
                  onChange={(e) => {
                    const nextVal = e.target.value;
                    if (nextVal === '__custom__') {
                      setSelectedCoverPhotoUrl(undefined);
                    } else if (nextVal) {
                      setSelectedCoverPhotoUrl(nextVal);
                    }
                  }}
                  className="max-w-[140px] bg-white dark:bg-[#151B2E] border border-indigo-200/80 dark:border-indigo-800/60 rounded-lg px-2 py-0.5 text-[11px] font-medium text-[#334155] dark:text-slate-200 focus:outline-none focus:ring-1 focus:ring-[#5B46F6] cursor-pointer"
                >
                  {quotation.coverImageUrl?.trim() && (
                    <option value="__custom__">Quotation Custom Override</option>
                  )}
                  {matchingCoverPhotos.map((photo, idx) => (
                    <option key={photo.id} value={photo.imageDataUrl}>
                      {photo.title || `Cover ${idx + 1}`}
                      {photo.isDefaultCover ? ' (Primary)' : ''}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <button
              type="button"
              onClick={handleCopyWeblink}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-[#E2E8F0] dark:border-[#232C47] bg-white dark:bg-[#1C233B] hover:bg-[#F8FAFC] dark:hover:bg-[#232C47] text-[#334155] dark:text-slate-200 text-xs font-semibold transition-colors cursor-pointer"
            >
              {linkCopied ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-600" />
                  <span className="text-emerald-600">Copied</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  <span>Copy Link</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handleWhatsAppShare}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-emerald-200 dark:border-emerald-900/50 bg-emerald-50 dark:bg-emerald-950/30 hover:bg-emerald-100 dark:hover:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 text-xs font-semibold transition-colors cursor-pointer"
            >
              <Share2 className="w-3.5 h-3.5" />
              <span>WhatsApp</span>
            </button>

            <button
              type="button"
              aria-pressed={hidePricing}
              onClick={() => setHidePricing((prev) => !prev)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-semibold transition-colors cursor-pointer ${
                hidePricing
                  ? 'border-amber-300 bg-amber-50 text-amber-800 dark:border-amber-700 dark:bg-amber-950/40 dark:text-amber-200'
                  : 'border-[#E2E8F0] dark:border-[#232C47] bg-white dark:bg-[#1C233B] text-[#334155] dark:text-slate-200 hover:bg-[#F8FAFC]'
              }`}
            >
              {hidePricing ? (
                <>
                  <EyeOff className="w-3.5 h-3.5" />
                  <span>Pricing Hidden</span>
                </>
              ) : (
                <>
                  <Eye className="w-3.5 h-3.5" />
                  <span>Hide Pricing</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-xl bg-[#0B2545] hover:bg-[#1D63B8] text-white text-xs font-semibold shadow-sm transition-colors cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Print / Save PDF</span>
            </button>
          </div>
        </div>
      </header>

      {matchingCoverPhotos.length === 0 && (
        <div className="print:hidden bg-amber-50/75 dark:bg-amber-950/20 border-b border-amber-200/70 dark:border-amber-900/40 px-4 sm:px-6 py-2">
          <div className="max-w-6xl mx-auto flex flex-wrap items-center justify-between gap-2 text-xs text-amber-900 dark:text-amber-200">
            <div className="flex items-center gap-2">
              <ImageIcon className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 shrink-0" />
              <span>
                No custom cover uploaded for{' '}
                <strong>{quotation.destination || 'this destination'}</strong>{' '}
                — using built-in destination hero.
              </span>
            </div>
            <button
              type="button"
              onClick={() => navigate('/masters/pdf-cover-photos')}
              className="font-semibold text-[#5B46F6] dark:text-indigo-300 hover:underline cursor-pointer"
            >
              Upload in Master Data → PDF Cover Photos
            </button>
          </div>
        </div>
      )}

      {/* Multi-Page White-Label Luxury Magazine Brochure */}
      <div className="py-8 px-4 print:p-0">
        <QuotationPdfBrochure
          quotation={quotation}
          hidePricing={hidePricing}
          masterHotels={masterHotels}
          masterSightseeing={masterSightseeing}
          masterDestinations={masterDestinations}
          pdfCoverPhotos={pdfCoverPhotos}
          guestReviews={guestReviews}
          selectedCoverPhotoUrl={selectedCoverPhotoUrl}
          companyProfile={companyProfile}
        />
      </div>
    </div>
  );
};

export default QuotationDetailPage;
