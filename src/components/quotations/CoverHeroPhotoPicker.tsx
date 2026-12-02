import React, { useMemo, useRef } from 'react';
import { Image as ImageIcon, RotateCcw, Upload } from 'lucide-react';
import { useQuotation } from '@/context/QuotationContext';
import { prepareUltraHdImageDataUrl } from '@/lib/imageUploadHd';
import { handleImageFallbackError } from '@/utils/crmImageRegistry';
import {
  DEFAULT_TRAVEL_HERO_IMAGE,
  DESTINATION_HERO_PRESETS,
  findMasterCoverPhotosForDestination,
  resolveDestinationHeroImage,
} from '@/data/destinationHeroImages';

export interface CoverHeroPhotoPickerProps {
  destination: string;
  title: string;
  cities?: string[];
  coverImageUrl: string;
  onChange: (nextUrl: string) => void;
}

export const CoverHeroPhotoPicker: React.FC<CoverHeroPhotoPickerProps> = ({
  destination,
  title,
  cities,
  coverImageUrl,
  onChange,
}) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const { pdfCoverPhotos, masterDestinations } = useQuotation();

  const resolved = resolveDestinationHeroImage({
    destination,
    title,
    cities,
    customCoverImageUrl: coverImageUrl,
    pdfCoverPhotos,
    masterDestinations,
  });

  const sortedMasterCovers = useMemo(() => {
    const destMatches = findMasterCoverPhotosForDestination(
      pdfCoverPhotos,
      destination,
      cities,
      masterDestinations
    );
    const matchIds = new Set(destMatches.map((p) => p.id));
    const others = pdfCoverPhotos.filter(
      (p) => !matchIds.has(p.id) && p.imageDataUrl?.trim()
    );
    return [...destMatches, ...others];
  }, [pdfCoverPhotos, destination, cities, masterDestinations]);

  const matchedMasterCover = pdfCoverPhotos.find(
    (p) => p.imageDataUrl.trim() === coverImageUrl.trim()
  );

  const matchedPreset = DESTINATION_HERO_PRESETS.find(
    (p) => p.imageUrl === coverImageUrl.trim()
  );

  const selectValue = !coverImageUrl.trim()
    ? '__auto__'
    : matchedMasterCover
      ? `master:${matchedMasterCover.id}`
      : matchedPreset
        ? matchedPreset.key
        : '__custom__';

  const handlePresetChange = (value: string) => {
    if (value === '__auto__') {
      onChange('');
      return;
    }
    if (value === '__custom__') {
      if (!coverImageUrl.trim()) {
        onChange(resolved.imageUrl);
      }
      return;
    }
    if (value.startsWith('master:')) {
      const masterId = value.slice('master:'.length);
      const photo = pdfCoverPhotos.find((p) => p.id === masterId);
      if (photo) {
        onChange(photo.imageDataUrl);
      }
      return;
    }
    const preset = DESTINATION_HERO_PRESETS.find((p) => p.key === value);
    if (preset) {
      onChange(preset.imageUrl);
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    void prepareUltraHdImageDataUrl(file).then((dataUrl) => {
      onChange(dataUrl);
    });
    e.target.value = '';
  };

  return (
    <div className="rounded-xl border border-[#E2E8F0] dark:border-[#26304D] bg-[#F8FAFC]/80 dark:bg-[#111629]/80 p-3.5">
      <div className="flex flex-col sm:flex-row sm:items-center gap-3.5">
        {/* Live Brochure Page-1 Thumbnail */}
        <div className="relative w-full sm:w-36 h-20 rounded-xl overflow-hidden border border-[#E2E8F0] dark:border-[#232C47] bg-slate-900 shrink-0">
          <img
            src={resolved.imageUrl}
            alt={resolved.matchedLabel}
            className="w-full h-full object-cover"
            onError={(e) => handleImageFallbackError(e, DEFAULT_TRAVEL_HERO_IMAGE)}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-transparent" />
          <span className="absolute bottom-1.5 left-2 right-2 truncate text-[10px] font-bold text-amber-200 tracking-wide uppercase">
            {resolved.sourceKind === 'master_cover' || matchedMasterCover
              ? 'Master Cover'
              : resolved.isCustomOverride
                ? 'Custom Cover'
                : 'Auto Hero'}
          </span>
        </div>

        {/* Selector + URL Override + Upload */}
        <div className="flex-1 min-w-0 space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-[#0F172A] dark:text-white">
              <ImageIcon className="w-3.5 h-3.5 text-[#5B46F6]" />
              <span>Brochure Cover Hero Image</span>
            </label>
            <span className="text-[11px] font-medium text-[#64748B] dark:text-[#94A3B8]">
              Detected: <strong className="text-[#0F172A] dark:text-white">{resolved.matchedLabel}</strong>
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-2">
            <div className="md:col-span-5">
              <select
                aria-label="Brochure cover destination preset"
                value={selectValue}
                onChange={(e) => handlePresetChange(e.target.value)}
                className="w-full bg-white dark:bg-[#151B2E] border border-[#E2E8F0] dark:border-[#26304D] rounded-lg px-2.5 py-1.5 text-[12px] text-[#0F172A] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#5B46F6] cursor-pointer"
              >
                <option value="__auto__">
                  Auto-select (Master Cover → Destination Preset)
                </option>
                {sortedMasterCovers.length > 0 && (
                  <optgroup label="Master Data PDF Cover Photos">
                    {sortedMasterCovers.map((photo) => (
                      <option key={photo.id} value={`master:${photo.id}`}>
                        {photo.destination}: {photo.title || 'Cover Photo'}
                        {photo.isPrimary || photo.isDefaultCover ? ' (Primary)' : ''}
                      </option>
                    ))}
                  </optgroup>
                )}
                <optgroup label="Built-in Destination Presets">
                  {DESTINATION_HERO_PRESETS.map((preset) => (
                    <option key={preset.key} value={preset.key}>
                      {preset.region}: {preset.label}
                    </option>
                  ))}
                </optgroup>
                <option value="__custom__">Custom Image URL / Upload</option>
              </select>
            </div>

            <div className="md:col-span-5">
              <input
                type="text"
                value={coverImageUrl}
                onChange={(e) => onChange(e.target.value)}
                placeholder="Optional custom image URL override..."
                className="w-full bg-white dark:bg-[#151B2E] border border-[#E2E8F0] dark:border-[#26304D] rounded-lg px-2.5 py-1.5 text-[12px] text-[#0F172A] dark:text-white placeholder:text-[#94A3B8] focus:outline-none focus:ring-2 focus:ring-[#5B46F6]"
              />
            </div>

            <div className="md:col-span-2 flex items-center gap-1.5">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleFileUpload}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                title="Upload custom cover photo"
                className="flex-1 inline-flex items-center justify-center gap-1 px-2.5 py-1.5 rounded-lg border border-[#E2E8F0] dark:border-[#26304D] bg-white dark:bg-[#151B2E] hover:bg-slate-50 dark:hover:bg-[#1E2640] text-[11.5px] font-semibold text-[#334155] dark:text-slate-200 cursor-pointer transition-colors"
              >
                <Upload className="w-3.5 h-3.5" />
                <span>Upload</span>
              </button>
              {coverImageUrl.trim() && (
                <button
                  type="button"
                  onClick={() => onChange('')}
                  title="Reset to automatic destination hero"
                  className="p-1.5 rounded-lg border border-[#E2E8F0] dark:border-[#26304D] bg-white dark:bg-[#151B2E] hover:bg-rose-50 dark:hover:bg-rose-950/30 text-[#64748B] hover:text-rose-600 cursor-pointer transition-colors"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
