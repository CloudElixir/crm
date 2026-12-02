import React, { useMemo, useRef, useState } from 'react';
import { Navigate } from 'react-router-dom';
import {
  Check,
  CheckCircle2,
  Image as ImageIcon,
  Layers,
  Pencil,
  Plus,
  RotateCcw,
  Search,
  Sparkles,
  Star,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { useQuotation } from '@/context/QuotationContext';
import { useAuth } from '@/context/AuthContext';
import { prepareUltraHdImageDataUrl } from '@/lib/imageUploadHd';
import { PdfCoverPhoto } from '@/types/quotation';
import { DestinationSelectCombobox } from '@/components/common/DestinationSelectCombobox';
import { handleImageFallbackError, resolveCrmImageUrl } from '@/utils/crmImageRegistry';
import {
  canonicalDestinationKey,
  findMasterDestinationMatch,
} from '@/data/masterDestinations';
import { INITIAL_CRM_PDF_COVER_PHOTOS } from '@/data/masterCoverPhotos';

const SUGGESTED_DESTINATIONS = [
  'Kerala',
  'Kashmir',
  'Himachal',
  'Goa',
  'Andaman',
  'Rajasthan',
  'Karnataka',
  'Northeast',
  'Vietnam',
  'Thailand',
  'Singapore',
  'Malaysia',
  'Dubai',
  'Maldives',
  'Bali',
  'Europe',
];

interface QueuedCoverItem {
  tempId: string;
  fileName: string;
  label: string;
  imageDataUrl: string;
}

async function compressCoverImage(file: File): Promise<string> {
  return prepareUltraHdImageDataUrl(file);
}

function prettifyFileLabel(fileName: string, fallbackDest: string): string {
  const base = fileName.replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' ').trim();
  if (!base) return `${fallbackDest || 'Destination'} Cover`;
  return base.replace(/\b\w/g, (ch) => ch.toUpperCase());
}

export const PdfCoverPhotosPage: React.FC = () => {
  const {
    pdfCoverPhotos,
    addPdfCoverPhoto,
    updatePdfCoverPhoto,
    deletePdfCoverPhoto,
    setDefaultPdfCoverPhoto,
    resetDestinationCoverPhoto,
    masterDestinations,
    leads,
    quotations,
  } = useQuotation();
  const { isAdmin, hasPermission } = useAuth();

  const canView = isAdmin || hasPermission('master_pdf_cover_list');
  const canCreate = isAdmin || hasPermission('master_pdf_cover_create');
  const canEdit = isAdmin || hasPermission('master_pdf_cover_edit');
  const canDelete = isAdmin || hasPermission('master_pdf_cover_delete');

  const [regionFilter, setRegionFilter] = useState<'ALL' | 'Domestic' | 'International'>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Upload Modal State
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
  const [uploadDestination, setUploadDestination] = useState('');
  const [uploadLabel, setUploadLabel] = useState('');
  const [setAsPrimary, setSetAsPrimary] = useState(true);
  const [queuedItems, setQueuedItems] = useState<QueuedCoverItem[]>([]);
  const [isProcessingFiles, setIsProcessingFiles] = useState(false);
  const [isDragOver, setIsDragOver] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Edit Label Modal / Inline State
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingTitle, setEditingTitle] = useState<string>('');

  // Delete Confirmation Modal State
  const [deleteTarget, setDeleteTarget] = useState<PdfCoverPhoto | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    window.setTimeout(() => setToastMessage(null), 3200);
  };

  // Combobox destination options from Master Data, Leads, Quotations, existing uploads & presets
  const comboboxDestinations = useMemo(() => {
    const map = new Map<string, string>();
    const addCandidate = (val?: string) => {
      const trimmed = (val || '').replace(/\s+/g, ' ').trim();
      if (!trimmed) return;
      const key = trimmed.toLowerCase();
      if (!map.has(key)) map.set(key, trimmed);
    };
    masterDestinations.forEach((d) => addCandidate(d.name));
    leads.forEach((l) => addCandidate(l.destination));
    quotations.forEach((q) => addCandidate(q.destination));
    pdfCoverPhotos.forEach((p) => addCandidate(p.destination));
    SUGGESTED_DESTINATIONS.forEach((d) => addCandidate(d));
    return Array.from(map.values()).sort((a, b) => a.localeCompare(b));
  }, [masterDestinations, leads, quotations, pdfCoverPhotos]);

  const seedDefaultDestKeys = useMemo(
    () =>
      new Set(
        INITIAL_CRM_PDF_COVER_PHOTOS.map((p) => canonicalDestinationKey(p.destination))
      ),
    []
  );

  const getRegionForDestination = (destName: string): 'Domestic' | 'International' | undefined =>
    findMasterDestinationMatch(destName, masterDestinations)?.type;

  const regionCounts = useMemo(() => {
    let domestic = 0;
    let international = 0;
    for (const photo of pdfCoverPhotos) {
      const t = findMasterDestinationMatch(photo.destination, masterDestinations)?.type;
      if (t === 'Domestic') domestic += 1;
      else if (t === 'International') international += 1;
    }
    return {
      all: pdfCoverPhotos.length,
      domestic,
      international,
    };
  }, [pdfCoverPhotos, masterDestinations]);

  // Filtered & Destination-grouped photos
  const filteredPhotos = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return pdfCoverPhotos.filter((p) => {
      if (regionFilter !== 'ALL') {
        const region = findMasterDestinationMatch(p.destination, masterDestinations)?.type;
        if (region !== regionFilter) return false;
      }
      if (q) {
        const matchesDest = p.destination.toLowerCase().includes(q);
        const matchesTitle = p.title.toLowerCase().includes(q);
        if (!matchesDest && !matchesTitle) return false;
      }
      return true;
    });
  }, [pdfCoverPhotos, masterDestinations, regionFilter, searchQuery]);

  const groupedDestinations = useMemo(() => {
    const groups = new Map<
      string,
      {
        key: string;
        displayName: string;
        region?: 'Domestic' | 'International';
        items: PdfCoverPhoto[];
      }
    >();
    for (const photo of filteredPhotos) {
      const displayName = (photo.destination || 'Unspecified').trim();
      const key = displayName.toLowerCase();
      const group = groups.get(key);
      if (group) {
        group.items.push(photo);
      } else {
        groups.set(key, {
          key,
          displayName,
          region: findMasterDestinationMatch(displayName, masterDestinations)?.type,
          items: [photo],
        });
      }
    }
    return Array.from(groups.values()).sort((a, b) =>
      a.displayName.localeCompare(b.displayName)
    );
  }, [filteredPhotos, masterDestinations]);

  if (!canView) {
    return <Navigate to="/dashboard" replace state={{ accessDenied: true }} />;
  }

  const handleOpenUploadModal = (prefillDest?: string) => {
    setUploadDestination(prefillDest || '');
    setUploadLabel('');
    setSetAsPrimary(true);
    setQueuedItems([]);
    setUploadError(null);
    setIsUploadModalOpen(true);
  };

  const handleFilesSelected = async (files: FileList | File[]) => {
    const fileArray = Array.from(files).filter((f) =>
      /image\/(jpeg|jpg|png|webp)/i.test(f.type) ||
      /\.(jpe?g|png|webp)$/i.test(f.name)
    );

    if (fileArray.length === 0) {
      setUploadError('Please select valid JPEG, JPG, PNG, or WEBP image files.');
      return;
    }

    setUploadError(null);
    setIsProcessingFiles(true);

    try {
      const compressedList: QueuedCoverItem[] = [];
      for (const file of fileArray) {
        const imageDataUrl = await compressCoverImage(file);
        compressedList.push({
          tempId: `q-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          fileName: file.name,
          label: prettifyFileLabel(file.name, uploadDestination),
          imageDataUrl,
        });
      }
      setQueuedItems((prev) => [...prev, ...compressedList]);
    } catch {
      setUploadError('One or more images could not be processed. Please try again.');
    } finally {
      setIsProcessingFiles(false);
    }
  };

  const handleSaveUpload = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanDest = uploadDestination.trim();
    if (!cleanDest) {
      setUploadError('Destination is required (select from list or type any state/country).');
      return;
    }
    if (queuedItems.length === 0) {
      setUploadError('Please add at least one cover photo image.');
      return;
    }

    const customLabel = uploadLabel.trim();
    queuedItems.forEach((item, idx) => {
      const resolvedTitle =
        customLabel && queuedItems.length > 1
          ? `${customLabel} (${idx + 1})`
          : customLabel || item.label || `${cleanDest} Cover`;

      addPdfCoverPhoto({
        destination: cleanDest,
        title: resolvedTitle,
        imageDataUrl: item.imageDataUrl,
        isDefaultCover: setAsPrimary && idx === 0,
        isPrimary: setAsPrimary && idx === 0,
      });
    });

    setIsUploadModalOpen(false);
    setQueuedItems([]);
    showToast(
      `Uploaded ${queuedItems.length} cover photo${queuedItems.length > 1 ? 's' : ''} for ${cleanDest}.`
    );
  };

  const handleStartEditTitle = (photo: PdfCoverPhoto) => {
    setEditingId(photo.id);
    setEditingTitle(photo.title);
  };

  const handleSaveEditTitle = (id: string) => {
    const trimmed = editingTitle.trim();
    if (trimmed) {
      updatePdfCoverPhoto(id, { title: trimmed });
      showToast('Cover photo label updated.');
    }
    setEditingId(null);
    setEditingTitle('');
  };

  const handleConfirmDelete = () => {
    if (!deleteTarget) return;
    deletePdfCoverPhoto(deleteTarget.id);
    showToast(`Deleted "${deleteTarget.title}" cover photo.`);
    setDeleteTarget(null);
  };

  return (
    <div className="bg-[#F4F6FB] dark:bg-[#0E1324] min-h-[calc(100vh-56px)] p-6 space-y-5 transition-colors">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 bg-[#0F172A] dark:bg-[#1E2640] text-white px-4 py-3 rounded-xl shadow-xl flex items-center gap-2.5 text-[13px] border border-white/10 animate-in fade-in slide-in-from-bottom-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* 1. Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-[22px] font-bold text-[#0F172A] dark:text-white tracking-tight">
            PDF Cover Photos
          </h1>
          <p className="text-[13px] text-[#64748B] dark:text-[#8E98B8] mt-0.5">
            Upload destination-wise cover photos for Page 1 of your Quotation PDFs.
          </p>
        </div>

        {canCreate && (
          <button
            type="button"
            onClick={() => handleOpenUploadModal()}
            className="bg-[#5B46F6] hover:bg-[#4F46E5] text-white rounded-xl px-4 py-2.5 text-[13px] font-semibold inline-flex items-center gap-2 shadow-sm cursor-pointer transition-colors"
          >
            <Plus className="w-4 h-4" />
            <span>Upload Cover Photo</span>
          </button>
        )}
      </div>

      {/* 2. Clean Filter Bar & Region Toggle */}
      <div className="bg-white dark:bg-[#151B2E] rounded-2xl border border-[#E2E8F0] dark:border-[#232C47] p-4 shadow-2xs">
        <div className="flex flex-wrap items-center justify-between gap-3">
          {/* Domestic / International Toggle */}
          <div className="inline-flex items-center rounded-xl bg-[#F1F5F9] dark:bg-[#111629] p-1 border border-[#E2E8F0] dark:border-[#26304D]">
            {(
              [
                { id: 'ALL', label: `All (${regionCounts.all})` },
                { id: 'Domestic', label: `Domestic (${regionCounts.domestic})` },
                { id: 'International', label: `International (${regionCounts.international})` },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setRegionFilter(tab.id)}
                className={`px-3.5 py-1.5 rounded-lg text-[12px] font-semibold transition-all cursor-pointer ${
                  regionFilter === tab.id
                    ? 'bg-white dark:bg-[#1C233B] text-[#5B46F6] dark:text-white shadow-xs'
                    : 'text-[#64748B] dark:text-[#94A3B8] hover:text-[#0F172A] dark:hover:text-white'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Search Box */}
          <div className="w-full sm:w-72 bg-[#F8FAFC] dark:bg-[#111629] border border-[#E2E8F0] dark:border-[#26304D] rounded-xl px-3.5 py-2 flex items-center gap-2 focus-within:border-[#5B46F6] transition-colors">
            <Search className="w-4 h-4 text-[#94A3B8] shrink-0" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search destination or label..."
              className="w-full bg-transparent text-[12.5px] text-[#0F172A] dark:text-white placeholder:text-[#94A3B8] focus:outline-none"
            />
          </div>
        </div>
      </div>

      {/* 3. Gallery Grouped by Destination or Clean Empty State */}
      {groupedDestinations.length === 0 ? (
        <div className="bg-white dark:bg-[#151B2E] rounded-2xl border border-[#E2E8F0] dark:border-[#232C47] p-12 text-center shadow-2xs">
          <div className="w-14 h-14 rounded-2xl bg-[#EEF2FF] dark:bg-[#1E2640] text-[#5B46F6] flex items-center justify-center mx-auto mb-4">
            <ImageIcon className="w-7 h-7" />
          </div>
          <h3 className="text-[16px] font-bold text-[#0F172A] dark:text-white">
            {pdfCoverPhotos.length === 0
              ? 'No PDF cover photos uploaded yet'
              : 'No matching PDF cover photos found'}
          </h3>
          <p className="text-[13px] text-[#64748B] dark:text-[#8E98B8] mt-1 max-w-md mx-auto">
            {pdfCoverPhotos.length === 0
              ? 'Upload destination-wise cover photos once and they will automatically appear on Page 1 of your Quotation PDFs.'
              : 'Try adjusting your destination filter or search term.'}
          </p>
          {canCreate && pdfCoverPhotos.length === 0 && (
            <button
              type="button"
              onClick={() => handleOpenUploadModal()}
              className="mt-5 bg-[#5B46F6] hover:bg-[#4F46E5] text-white rounded-xl px-4 py-2.5 text-[13px] font-semibold inline-flex items-center gap-2 cursor-pointer transition-colors"
            >
              <Plus className="w-4 h-4" />
              <span>Upload Cover Photo</span>
            </button>
          )}
        </div>
      ) : (
        <div className="space-y-6">
          {groupedDestinations.map((group) => (
            <section
              key={group.key}
              className="bg-white dark:bg-[#151B2E] rounded-2xl border border-[#E2E8F0] dark:border-[#232C47] p-5 space-y-4 shadow-2xs"
            >
              <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[#F1F5F9] dark:border-[#232C47]">
                <div className="flex flex-wrap items-center gap-2.5">
                  <span className="text-[13px] font-extrabold tracking-[0.18em] text-[#0F172A] dark:text-white uppercase">
                    {group.displayName.toUpperCase()}
                  </span>
                  {(group.region || getRegionForDestination(group.displayName)) && (
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10.5px] font-bold border ${
                        (group.region || getRegionForDestination(group.displayName)) ===
                        'Domestic'
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-900/50'
                          : 'bg-indigo-50 text-indigo-700 border-indigo-200 dark:bg-indigo-950/40 dark:text-indigo-300 dark:border-indigo-900/50'
                      }`}
                    >
                      {group.region || getRegionForDestination(group.displayName)}
                    </span>
                  )}
                  <span className="text-[12px] font-semibold text-[#64748B] dark:text-[#8E98B8]">
                    · {group.items.length} {group.items.length === 1 ? 'photo' : 'photos'}
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  {canEdit &&
                    seedDefaultDestKeys.has(canonicalDestinationKey(group.displayName)) && (
                      <button
                        type="button"
                        onClick={() => {
                          if (resetDestinationCoverPhoto(group.displayName)) {
                            showToast(
                              `Reset primary cover photo for ${group.displayName} to curated default.`
                            );
                          }
                        }}
                        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border border-[#E2E8F0] dark:border-[#26304D] bg-[#F8FAFC] dark:bg-[#111629] hover:border-[#5B46F6] text-[11.5px] font-semibold text-[#475569] dark:text-[#94A3B8] hover:text-[#5B46F6] transition-colors cursor-pointer"
                        title={`Reset ${group.displayName} to curated HD default cover`}
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        <span>Reset Default</span>
                      </button>
                    )}

                  {canCreate && (
                    <button
                      type="button"
                      onClick={() => handleOpenUploadModal(group.displayName)}
                      className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-[#5B46F6] dark:text-[#818CF8] hover:underline cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Add more to {group.displayName}</span>
                    </button>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {group.items.map((photo) => (
                  <article
                    key={photo.id}
                    className={`rounded-2xl border overflow-hidden bg-[#F8FAFC] dark:bg-[#111629] transition-all flex flex-col justify-between ${
                      photo.isDefaultCover
                        ? 'border-emerald-400 dark:border-emerald-600 ring-1 ring-emerald-400/40'
                        : 'border-[#E2E8F0] dark:border-[#26304D]'
                    }`}
                  >
                    {/* 16:9 High-Res Preview */}
                    <div className="relative aspect-video w-full overflow-hidden bg-slate-900">
                      <img
                        src={resolveCrmImageUrl(photo.imageDataUrl) || photo.imageDataUrl}
                        alt={photo.title}
                        loading="lazy"
                        onError={(e) => handleImageFallbackError(e)}
                        className="w-full h-full object-cover"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-slate-950/60 via-transparent to-transparent pointer-events-none" />

                      {photo.isDefaultCover && (
                        <span className="absolute top-2.5 left-2.5 inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-500 text-white text-[10.5px] font-bold shadow-sm">
                          <Star className="w-3 h-3 fill-white" />
                          <span>Primary Cover</span>
                        </span>
                      )}
                    </div>

                    {/* Metadata & Actions */}
                    <div className="p-3.5 space-y-3">
                      {editingId === photo.id ? (
                        <div className="flex items-center gap-1.5">
                          <input
                            type="text"
                            value={editingTitle}
                            onChange={(e) => setEditingTitle(e.target.value)}
                            className="flex-1 bg-white dark:bg-[#151B2E] border border-[#5B46F6] rounded-lg px-2.5 py-1 text-[12.5px] text-[#0F172A] dark:text-white focus:outline-none"
                            autoFocus
                          />
                          <button
                            type="button"
                            onClick={() => handleSaveEditTitle(photo.id)}
                            className="p-1.5 rounded-lg bg-[#5B46F6] text-white cursor-pointer"
                            title="Save Label"
                          >
                            <Check className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setEditingId(null)}
                            className="p-1.5 rounded-lg border border-[#E2E8F0] dark:border-[#26304D] text-[#64748B] cursor-pointer"
                            title="Cancel"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ) : (
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <h4 className="text-[13.5px] font-bold text-[#0F172A] dark:text-white truncate">
                              {photo.title}
                            </h4>
                            <p className="text-[11px] text-[#64748B] dark:text-[#8E98B8] mt-0.5">
                              Added {photo.createdAt}
                            </p>
                          </div>
                          {canEdit && (
                            <button
                              type="button"
                              onClick={() => handleStartEditTitle(photo)}
                              className="p-1.5 rounded-lg text-[#64748B] hover:text-[#5B46F6] hover:bg-white dark:hover:bg-[#1C233B] transition-colors cursor-pointer shrink-0"
                              title="Edit photo label"
                            >
                              <Pencil className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      )}

                      <div className="flex items-center justify-between gap-2 pt-2 border-t border-[#E2E8F0]/80 dark:border-[#232C47]">
                        {photo.isPrimary || photo.isDefaultCover ? (
                          <span className="inline-flex items-center gap-1 text-[11.5px] font-semibold text-emerald-600 dark:text-emerald-400">
                            <Check className="w-3.5 h-3.5" />
                            <span>Primary Cover</span>
                          </span>
                        ) : canEdit ? (
                          <button
                            type="button"
                            onClick={() => {
                              setDefaultPdfCoverPhoto(photo.id);
                              showToast(
                                `Set "${photo.title}" as primary cover for ${photo.destination}.`
                              );
                            }}
                            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border border-[#E2E8F0] dark:border-[#26304D] bg-white dark:bg-[#151B2E] hover:border-[#5B46F6] text-[#334155] dark:text-slate-200 text-[11.5px] font-semibold cursor-pointer transition-colors"
                          >
                            <Sparkles className="w-3 h-3 text-[#5B46F6]" />
                            <span>Set Primary</span>
                          </button>
                        ) : (
                          <span className="text-[11px] text-[#94A3B8]">Alternate Cover</span>
                        )}

                        {canDelete && (
                          <button
                            type="button"
                            onClick={() => setDeleteTarget(photo)}
                            title="Delete cover photo"
                            className="p-1.5 rounded-lg border border-rose-200 dark:border-rose-900/50 bg-rose-50 dark:bg-rose-950/30 text-rose-600 dark:text-rose-400 hover:bg-rose-100 dark:hover:bg-rose-950/50 transition-colors cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            </section>
          ))}
        </div>
      )}

      {/* 4. Upload PDF Cover Photo Modal */}
      {isUploadModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-[2px] flex items-center justify-center p-4">
          <div className="w-full max-w-[620px] rounded-2xl bg-white dark:bg-[#151B2E] border border-[#E2E8F0] dark:border-[#232C47] shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-150">
            <div className="px-6 py-4 border-b border-[#F1F5F9] dark:border-[#232C47] flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-[#EEF2FF] dark:bg-[#1E2640] text-[#5B46F6] flex items-center justify-center">
                  <Layers className="w-4 h-4" />
                </div>
                <div>
                  <h2 className="text-[17px] font-bold text-[#0F172A] dark:text-white">
                    Upload PDF Cover Photo
                  </h2>
                  <p className="text-[12px] text-[#64748B] dark:text-[#8E98B8]">
                    Images are preserved up to 2.5 MB or scaled to 2560px Ultra-HD for razor-sharp PDFs.
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setIsUploadModalOpen(false)}
                className="text-[#64748B] hover:text-[#0F172A] dark:hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveUpload} className="p-6 space-y-4">
              {uploadError && (
                <div className="rounded-xl border border-rose-200 dark:border-rose-900/40 bg-rose-50 dark:bg-rose-950/30 px-3.5 py-2.5 text-[12.5px] font-medium text-rose-700 dark:text-rose-300">
                  {uploadError}
                </div>
              )}

              {/* Destination Combobox (Dropdown + Free Text) */}
              <div>
                <label className="block text-[12.5px] font-semibold text-[#0F172A] dark:text-white mb-1.5">
                  Destination *
                </label>
                <DestinationSelectCombobox
                  value={uploadDestination}
                  onChange={setUploadDestination}
                  placeholder="Select or type any destination / state / country (e.g., Kerala, Thailand, UAE)"
                  disableQuickAdd
                  inputClassName="rounded-xl py-2.5 text-[13px]"
                />
                {comboboxDestinations.length > 0 && (
                  <datalist id="pdf-cover-destination-options">
                    {comboboxDestinations.map((dest) => (
                      <option key={dest} value={dest} />
                    ))}
                  </datalist>
                )}

                <div className="mt-2 flex flex-wrap gap-1.5">
                  {SUGGESTED_DESTINATIONS.slice(0, 8).map((dest) => (
                    <button
                      key={dest}
                      type="button"
                      onClick={() => setUploadDestination(dest)}
                      className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold transition-colors cursor-pointer ${
                        uploadDestination.trim().toLowerCase() === dest.toLowerCase()
                          ? 'bg-[#5B46F6] text-white'
                          : 'bg-[#F1F5F9] dark:bg-[#1E2640] text-[#475569] dark:text-[#94A3B8] hover:bg-slate-200 dark:hover:bg-[#283352]'
                      }`}
                    >
                      {dest}
                    </button>
                  ))}
                </div>
              </div>

              {/* Optional Photo Label */}
              <div>
                <label className="block text-[12.5px] font-semibold text-[#0F172A] dark:text-white mb-1.5">
                  Photo Label <span className="text-[#94A3B8] font-normal">(optional)</span>
                </label>
                <input
                  type="text"
                  value={uploadLabel}
                  onChange={(e) => setUploadLabel(e.target.value)}
                  placeholder="e.g., Munnar Misty Tea Hills"
                  className="w-full bg-white dark:bg-[#111629] border border-[#E2E8F0] dark:border-[#26304D] rounded-xl px-3.5 py-2 text-[13px] text-[#0F172A] dark:text-white placeholder:text-[#94A3B8] focus:outline-none focus:ring-2 focus:ring-[#5B46F6]"
                />
              </div>

              {/* Multi-Image Drag-and-Drop / File Picker */}
              <div>
                <label className="block text-[12.5px] font-semibold text-[#0F172A] dark:text-white mb-1.5">
                  Cover Photos (JPEG, PNG, WEBP · Multi-select supported)
                </label>
                <div
                  onDragOver={(e) => {
                    e.preventDefault();
                    setIsDragOver(true);
                  }}
                  onDragLeave={() => setIsDragOver(false)}
                  onDrop={(e) => {
                    e.preventDefault();
                    setIsDragOver(false);
                    if (e.dataTransfer.files?.length) {
                      void handleFilesSelected(e.dataTransfer.files);
                    }
                  }}
                  onClick={() => fileInputRef.current?.click()}
                  className={`rounded-2xl border-2 border-dashed p-6 text-center cursor-pointer transition-colors ${
                    isDragOver
                      ? 'border-[#5B46F6] bg-[#EEF2FF]/70 dark:bg-[#1E2640]'
                      : 'border-[#CBD5E1] dark:border-[#26304D] bg-[#F8FAFC] dark:bg-[#111629] hover:border-[#5B46F6]'
                  }`}
                >
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/jpeg,image/jpg,image/png,image/webp"
                    multiple
                    onChange={(e) => {
                      if (e.target.files?.length) {
                        void handleFilesSelected(e.target.files);
                      }
                      e.target.value = '';
                    }}
                    className="hidden"
                  />
                  <Upload className="w-7 h-7 text-[#5B46F6] mx-auto mb-2" />
                  <p className="text-[13px] font-semibold text-[#0F172A] dark:text-white">
                    {isProcessingFiles
                      ? 'Optimizing photos...'
                      : 'Drag and drop cover photos here, or click to browse'}
                  </p>
                  <p className="text-[11.5px] text-[#64748B] dark:text-[#8E98B8] mt-1">
                    Supports JPEG, JPG, PNG, and WEBP · Originals under 2.5 MB preserved, else 2560px width (0.95 quality)
                  </p>
                </div>

                {queuedItems.length > 0 && (
                  <div className="mt-3 grid grid-cols-2 sm:grid-cols-3 gap-2.5 max-h-48 overflow-y-auto pr-1">
                    {queuedItems.map((item) => (
                      <div
                        key={item.tempId}
                        className="relative aspect-video rounded-xl overflow-hidden border border-[#E2E8F0] dark:border-[#26304D] bg-slate-900 group"
                      >
                        <img
                          src={resolveCrmImageUrl(item.imageDataUrl) || item.imageDataUrl}
                          alt={item.label}
                          onError={(e) => handleImageFallbackError(e)}
                          className="w-full h-full object-cover"
                        />
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setQueuedItems((prev) =>
                              prev.filter((q) => q.tempId !== item.tempId)
                            );
                          }}
                          className="absolute top-1.5 right-1.5 w-6 h-6 rounded-full bg-slate-950/75 text-white flex items-center justify-center hover:bg-rose-600 transition-colors cursor-pointer"
                          title="Remove queued photo"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                        <span className="absolute bottom-1 left-1.5 right-1.5 truncate text-[10px] font-semibold text-white drop-shadow">
                          {item.label}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Set Primary Checkbox */}
              <label className="inline-flex items-center gap-2 text-[12.5px] font-medium text-[#334155] dark:text-slate-200 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={setAsPrimary}
                  onChange={(e) => setSetAsPrimary(e.target.checked)}
                  className="w-4 h-4 rounded border-[#CBD5E1] text-[#5B46F6] focus:ring-[#5B46F6] cursor-pointer"
                />
                <span>Set as primary cover for this destination</span>
              </label>

              {/* Modal Footer */}
              <div className="pt-4 border-t border-[#F1F5F9] dark:border-[#232C47] flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setIsUploadModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-[#E2E8F0] dark:border-[#26304D] bg-[#F8FAFC] dark:bg-[#111629] hover:bg-slate-100 dark:hover:bg-[#1E2640] text-[#0F172A] dark:text-white text-[13px] font-semibold cursor-pointer transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isProcessingFiles || queuedItems.length === 0}
                  className="px-5 py-2 rounded-xl bg-[#5B46F6] hover:bg-[#4F46E5] disabled:opacity-50 text-white text-[13px] font-semibold cursor-pointer transition-colors"
                >
                  Save {queuedItems.length > 0 ? `(${queuedItems.length})` : ''} Cover Photo
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 5. Delete Confirmation Modal */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-[2px] flex items-center justify-center p-4">
          <div className="w-full max-w-sm rounded-2xl bg-white dark:bg-[#151B2E] border border-[#E2E8F0] dark:border-[#232C47] p-6 shadow-2xl space-y-4">
            <h3 className="text-[16px] font-bold text-[#0F172A] dark:text-white">
              Delete Cover Photo
            </h3>
            <p className="text-[13px] text-[#64748B] dark:text-[#8E98B8]">
              Are you sure you want to remove{' '}
              <strong className="text-[#0F172A] dark:text-white">{deleteTarget.title}</strong>{' '}
              from {deleteTarget.destination}?
            </p>
            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="px-4 py-2 rounded-xl border border-[#E2E8F0] dark:border-[#26304D] text-[#334155] dark:text-slate-200 text-[12.5px] font-semibold cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-[12.5px] font-semibold cursor-pointer"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PdfCoverPhotosPage;
