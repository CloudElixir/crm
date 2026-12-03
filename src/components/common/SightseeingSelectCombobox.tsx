import React, { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Camera, ChevronDown, Clock, Plus, Timer, X } from 'lucide-react';
import { useQuotation } from '@/context/QuotationContext';
import { MasterSightseeingItem } from '@/types/quotation';
import {
  cleanSightseeingCity,
  cleanSightseeingTitle,
  getSightseeingPhoto,
  isJunkSightseeingTitle,
  isLegacyOrLowResSightseeingImage,
  normalizeSightseeingDedupKey,
  resolveSightseeingDestinationImageUrl,
  searchMasterSightseeing,
} from '@/data/masterSightseeing';
import { normalizeLocationToken } from '@/data/masterHotels';
import { handleImageFallbackError, resolveCrmImageUrl } from '@/utils/crmImageRegistry';

export interface SightseeingSelectComboboxProps {
  value?: string;
  city?: string;
  destination?: string;
  onChange?: (value: string) => void;
  onSelectActivity: (item: MasterSightseeingItem, resolvedPhotoUrl: string) => void;
  onOpenFullAddModal?: (draftTitle: string) => void;
  placeholder?: string;
  className?: string;
  inputClassName?: string;
  disabled?: boolean;
  size?: 'sm' | 'md';
  clearOnSelect?: boolean;
}

export const SightseeingSelectCombobox: React.FC<SightseeingSelectComboboxProps> = ({
  value = '',
  city = '',
  destination = '',
  onChange,
  onSelectActivity,
  onOpenFullAddModal,
  placeholder = 'Add from Master Sightseeing...',
  className = '',
  inputClassName = '',
  disabled = false,
  size = 'sm',
  clearOnSelect = false,
}) => {
  const { masterSightseeing, masterDestinations, pdfCoverPhotos, addSightseeing } = useQuotation();

  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState(clearOnSelect ? '' : value);
  const [isDirtyTyping, setIsDirtyTyping] = useState(false);
  const [includeAllDestination, setIncludeAllDestination] = useState(false);
  const [highlightedIndex, setHighlightedIndex] = useState(0);
  const [coords, setCoords] = useState<{
    top: number;
    left: number;
    width: number;
    maxHeight: number;
    openUpward: boolean;
  } | null>(null);

  const triggerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const portalRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isOpen) {
      setSearchTerm(clearOnSelect ? '' : value || '');
      setIsDirtyTyping(false);
    }
  }, [value, isOpen, clearOnSelect]);

  useEffect(() => {
    setIncludeAllDestination(false);
  }, [city]);

  const updatePosition = () => {
    if (!triggerRef.current) return;
    const rect = triggerRef.current.getBoundingClientRect();
    const spaceBelow = Math.max(0, window.innerHeight - rect.bottom - 16);
    const spaceAbove = Math.max(0, rect.top - 16);
    const openUpward = spaceBelow < 280 && spaceAbove > spaceBelow;
    const availableSpace = Math.max(120, openUpward ? spaceAbove : spaceBelow);
    const maxHeight = Math.min(350, availableSpace);
    const width = Math.max(rect.width, 340);
    const left = Math.max(8, Math.min(rect.left, window.innerWidth - width - 8));

    setCoords({
      top: openUpward ? rect.top - 6 : rect.bottom + 6,
      left,
      width,
      maxHeight,
      openUpward,
    });
  };

  useEffect(() => {
    if (!isOpen) return;
    updatePosition();
    const handleResize = () => updatePosition();
    const handleScroll = (e: Event) => {
      if (e.target instanceof Node && portalRef.current?.contains(e.target)) {
        return;
      }
      updatePosition();
    };
    window.addEventListener('resize', handleResize);
    window.addEventListener('scroll', handleScroll, true);
    return () => {
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('scroll', handleScroll, true);
    };
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const handleOutsideClick = (e: MouseEvent) => {
      const target = e.target as Node;
      if (triggerRef.current?.contains(target) || portalRef.current?.contains(target)) {
        return;
      }
      setIsOpen(false);
      setIsDirtyTyping(false);
    };
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, [isOpen]);

  const cleanCity = city.replace(/\s*\([A-Za-z]{3,4}\)\s*$/, '').trim();
  const effectiveQuery = isDirtyTyping ? searchTerm : '';

  const cityMatches = useMemo(
    () =>
      searchMasterSightseeing(masterSightseeing, {
        city: cleanCity,
        destination,
        query: effectiveQuery,
        includeAllDestination: false,
      }),
    [masterSightseeing, cleanCity, destination, effectiveQuery]
  );

  const shouldShowAllDestination =
    includeAllDestination || (Boolean(cleanCity) && cityMatches.length === 0);

  const filteredItems = useMemo(
    () =>
      searchMasterSightseeing(masterSightseeing, {
        city: cleanCity,
        destination,
        query: effectiveQuery,
        includeAllDestination: shouldShowAllDestination,
      }),
    [masterSightseeing, cleanCity, destination, effectiveQuery, shouldShowAllDestination]
  );

  const cleanDraftTitle = cleanSightseeingTitle(searchTerm);
  const hasExactMatch = useMemo(() => {
    if (!cleanDraftTitle || isJunkSightseeingTitle(cleanDraftTitle)) return true;
    const targetKey = normalizeSightseeingDedupKey(cleanCity, cleanDraftTitle);
    const targetToken = normalizeLocationToken(cleanDraftTitle);
    return masterSightseeing.some((s) => {
      if (cleanCity) {
        return normalizeSightseeingDedupKey(s.city, s.title) === targetKey;
      }
      return normalizeLocationToken(cleanSightseeingTitle(s.title)) === targetToken;
    });
  }, [cleanDraftTitle, masterSightseeing, cleanCity]);

  const resolveThumb = (item: MasterSightseeingItem): string => {
    const destFallback =
      resolveCrmImageUrl(item.destinationImageUrl) ||
      resolveSightseeingDestinationImageUrl(
        item.destination || destination,
        masterDestinations,
        pdfCoverPhotos
      );
    const own = resolveCrmImageUrl(item.imageUrl);
    if (own && !isLegacyOrLowResSightseeingImage(own)) return own;
    return getSightseeingPhoto(item.title, item.city, item.destination, destFallback) || destFallback;
  };

  const handleSelect = (item: MasterSightseeingItem) => {
    const resolvedPhoto = resolveThumb(item);
    setSearchTerm(clearOnSelect ? '' : item.title);
    setIsDirtyTyping(false);
    setIsOpen(false);
    onSelectActivity(item, resolvedPhoto);
  };

  const handleQuickCreateAndSelect = () => {
    const targetTitle = cleanSightseeingTitle(cleanDraftTitle);
    if (!targetTitle || isJunkSightseeingTitle(targetTitle)) {
      setIsOpen(false);
      onOpenFullAddModal?.('');
      return;
    }
    const targetCity = cleanSightseeingCity(cleanCity || destination || 'City');
    const targetDest = (destination || cleanCity || 'Destination').trim();
    const destCover = resolveSightseeingDestinationImageUrl(
      targetDest,
      masterDestinations,
      pdfCoverPhotos
    );
    const resolvedPhoto = getSightseeingPhoto(targetTitle, targetCity, targetDest, destCover);
    const nextSeq =
      masterSightseeing.filter(
        (s) => normalizeLocationToken(s.city) === normalizeLocationToken(targetCity)
      ).length + 1;

    const created = addSightseeing({
      title: targetTitle,
      destination: targetDest,
      city: targetCity,
      order: nextSeq,
      duration: '4h',
      estimatedHours: 4,
      startTime: '09:00 AM',
      imageUrl: resolvedPhoto,
      destinationImageUrl: destCover,
    });
    setSearchTerm(clearOnSelect ? '' : created.title);
    setIsDirtyTyping(false);
    setIsOpen(false);
    onSelectActivity(created, resolvedPhoto);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (!isOpen) {
      if (e.key === 'ArrowDown' || e.key === 'Enter') {
        setIsOpen(true);
      }
      return;
    }
    if (e.key === 'Escape') {
      setIsOpen(false);
      setIsDirtyTyping(false);
      return;
    }
    if (filteredItems.length === 0) {
      if (e.key === 'Enter' && cleanDraftTitle) {
        e.preventDefault();
        handleQuickCreateAndSelect();
      }
      return;
    }
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setHighlightedIndex((prev) => Math.min(prev + 1, filteredItems.length - 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setHighlightedIndex((prev) => Math.max(prev - 1, 0));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      const target = filteredItems[highlightedIndex];
      if (target) handleSelect(target);
    }
  };

  const dropdownPortal =
    isOpen && coords
      ? createPortal(
          <div
            ref={portalRef}
            onWheel={(e) => e.stopPropagation()}
            onTouchMove={(e) => e.stopPropagation()}
            style={{
              position: 'fixed',
              top: coords.openUpward ? undefined : coords.top,
              bottom: coords.openUpward ? window.innerHeight - coords.top : undefined,
              left: coords.left,
              width: coords.width,
              maxHeight: coords.maxHeight,
              zIndex: 9999,
            }}
            className="bg-white dark:bg-[#151B2E] border border-[#CBD5E1] dark:border-[#2B3554] rounded-xl shadow-2xl overflow-hidden flex flex-col animate-in fade-in zoom-in-95 duration-100"
          >
            {/* Scope Header + Destination Expansion Toggle */}
            <div className="shrink-0 px-3 py-2 bg-[#F8FAFC] dark:bg-[#111629] border-b border-[#E2E8F0] dark:border-[#232C47] flex items-center justify-between gap-2 text-[11px]">
              <span className="font-semibold text-[#475569] dark:text-[#94A3B8] truncate">
                {shouldShowAllDestination
                  ? `Showing ${filteredItems.length} ${destination || 'all'} activities`
                  : `Showing ${filteredItems.length} ${cleanCity || 'matching'} activities`}
              </span>
              {Boolean(cleanCity) && Boolean(destination) && (
                <button
                  type="button"
                  onMouseDown={(e) => {
                    e.preventDefault();
                    setIncludeAllDestination((prev) => !prev);
                    setHighlightedIndex(0);
                  }}
                  className={`shrink-0 px-2 py-0.5 rounded-md font-semibold transition cursor-pointer ${
                    includeAllDestination
                      ? 'bg-[#5B46F6] text-white'
                      : 'bg-[#EEF2FF] dark:bg-[#1E2548] text-[#4338CA] dark:text-[#A5B4FC] hover:bg-[#E0E7FF]'
                  }`}
                >
                  {includeAllDestination
                    ? `Only ${cleanCity}`
                    : `Show all ${destination} activities`}
                </button>
              )}
            </div>

            {/* Scrollable Activities List */}
            <div
              ref={listRef}
              onWheel={(e) => e.stopPropagation()}
              onTouchMove={(e) => e.stopPropagation()}
              className="flex-1 min-h-0 overflow-y-auto overscroll-contain divide-y divide-[#F1F5F9] dark:divide-[#232C47]/60 pb-3"
            >
              {filteredItems.length === 0 ? (
                <div className="px-3.5 py-5 text-center text-[12px] text-[#64748B] dark:text-[#8E98B8]">
                  No sightseeing activities found
                  {cleanCity ? ` for ${cleanCity}` : ''}
                  {destination ? ` in ${destination}` : ''}.
                </div>
              ) : (
                filteredItems.map((item, idx) => {
                  const isHighlighted = idx === highlightedIndex;
                  const isSelected =
                    !clearOnSelect &&
                    normalizeLocationToken(item.title) === normalizeLocationToken(value);
                  const thumbUrl = resolveThumb(item);

                  return (
                    <button
                      key={item.id}
                      type="button"
                      onMouseDown={(e) => {
                        e.preventDefault();
                        handleSelect(item);
                      }}
                      onMouseEnter={() => setHighlightedIndex(idx)}
                      className={`w-full px-3 py-2 text-left flex items-center gap-2.5 transition-colors cursor-pointer ${
                        isHighlighted
                          ? 'bg-[#EEF2FF] dark:bg-[#1E2949]'
                          : isSelected
                            ? 'bg-slate-50 dark:bg-white/[0.04]'
                            : 'hover:bg-slate-50/90 dark:hover:bg-white/[0.03]'
                      }`}
                    >
                      <div className="w-9 h-9 rounded-full overflow-hidden border border-[#E2E8F0] dark:border-[#2B3554] bg-[#F1F5F9] dark:bg-[#111629] shrink-0">
                        <img
                          src={thumbUrl}
                          alt={item.title}
                          loading="lazy"
                          onError={(e) =>
                            handleImageFallbackError(
                              e,
                              resolveCrmImageUrl(item.destinationImageUrl) ||
                                resolveSightseeingDestinationImageUrl(
                                  item.destination || destination,
                                  masterDestinations,
                                  pdfCoverPhotos
                                )
                            )
                          }
                          className="w-full h-full object-cover"
                        />
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1.5 min-w-0">
                          <span className="shrink-0 px-1.5 py-0.2 rounded-full bg-[#EEF2FF] dark:bg-[#1E2548] text-[#4338CA] dark:text-[#A5B4FC] text-[10px] font-bold">
                            Seq {item.order ?? idx + 1}
                          </span>
                          <span className="text-[12.5px] font-semibold text-[#0F172A] dark:text-white truncate">
                            {item.title}
                          </span>
                        </div>
                        <div className="flex items-center flex-wrap gap-2 text-[10.5px] text-[#64748B] dark:text-[#8E98B8] mt-0.5">
                          <span className="truncate">{item.city}</span>
                          {item.startTime && item.startTime !== '—' && (
                            <span className="inline-flex items-center gap-0.5 text-[#4338CA] dark:text-[#A5B4FC] font-medium">
                              <Clock className="w-2.5 h-2.5" />
                              {item.startTime}
                            </span>
                          )}
                          {item.duration && item.duration !== '—' && (
                            <span className="inline-flex items-center gap-0.5">
                              <Timer className="w-2.5 h-2.5" />
                              {item.duration}
                            </span>
                          )}
                        </div>
                      </div>
                    </button>
                  );
                })
              )}
            </div>

            {/* Inline Quick-Add Footer */}
            <div className="shrink-0 sticky bottom-0 bg-white dark:bg-[#151B2E] border-t border-[#E2E8F0] dark:border-[#232C47]">
              {!hasExactMatch && cleanDraftTitle ? (
                <button
                  type="button"
                  onMouseDown={(e) => {
                    e.preventDefault();
                    handleQuickCreateAndSelect();
                  }}
                  className="w-full px-3 py-2 text-left flex items-center gap-2 text-[12px] font-semibold text-emerald-600 dark:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-950/30 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5 shrink-0" />
                  <span className="truncate">
                    Add &ldquo;{cleanDraftTitle}&rdquo; to {cleanCity || destination || 'Master Sightseeing'}
                  </span>
                </button>
              ) : (
                <button
                  type="button"
                  onMouseDown={(e) => {
                    e.preventDefault();
                    if (onOpenFullAddModal) {
                      setIsOpen(false);
                      onOpenFullAddModal(cleanDraftTitle);
                    } else if (cleanDraftTitle) {
                      handleQuickCreateAndSelect();
                    }
                  }}
                  className="w-full px-3 py-2 text-left flex items-center gap-2 text-[12px] font-semibold text-[#5B46F6] dark:text-[#818CF8] hover:bg-[#EEF2FF] dark:hover:bg-[#1E2949] cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5 shrink-0" />
                  <span>+ Add New Activity{cleanCity ? ` in ${cleanCity}` : ''}</span>
                </button>
              )}
            </div>
          </div>,
          document.body
        )
      : null;

  return (
    <div ref={triggerRef} className={`relative ${className}`}>
      <Camera
        className={`pointer-events-none absolute top-1/2 -translate-y-1/2 text-[#5B46F6] dark:text-[#818CF8] ${
          size === 'sm' ? 'left-2.5 w-3.5 h-3.5' : 'left-3 w-4 h-4'
        }`}
      />
      <input
        ref={inputRef}
        type="text"
        disabled={disabled}
        value={isOpen ? searchTerm : clearOnSelect ? '' : value}
        onClick={() => {
          if (!isOpen) setIsOpen(true);
        }}
        onFocus={() => {
          setIsOpen(true);
          setHighlightedIndex(0);
        }}
        onChange={(e) => {
          const val = e.target.value;
          setSearchTerm(val);
          setIsDirtyTyping(true);
          setIsOpen(true);
          setHighlightedIndex(0);
          onChange?.(val);
        }}
        onKeyDown={handleKeyDown}
        placeholder={placeholder}
        autoComplete="off"
        className={`w-full bg-white dark:bg-[#151B2E] border border-[#E2E8F0] dark:border-[#26304D] text-[#0F172A] dark:text-white placeholder:text-[#64748B] focus:outline-none focus:ring-2 focus:ring-[#5B46F6] ${
          size === 'sm'
            ? 'pl-8 pr-11 py-1.5 text-[12px] rounded-xl'
            : 'pl-9 pr-12 py-2 text-[13px] rounded-xl'
        } ${inputClassName}`}
      />
      <div className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center gap-1">
        {(searchTerm || (!clearOnSelect && value)) && !disabled && (
          <button
            type="button"
            tabIndex={-1}
            onClick={(e) => {
              e.stopPropagation();
              setSearchTerm('');
              setIsDirtyTyping(true);
              onChange?.('');
              inputRef.current?.focus();
            }}
            className="text-[#94A3B8] hover:text-[#475569] dark:hover:text-white p-0.5 rounded cursor-pointer"
            title="Clear"
          >
            <X className="w-3 h-3" />
          </button>
        )}
        <button
          type="button"
          tabIndex={-1}
          disabled={disabled}
          onClick={() => {
            if (isOpen) {
              setIsOpen(false);
            } else {
              setIsOpen(true);
              inputRef.current?.focus();
            }
          }}
          className="text-[#94A3B8] hover:text-[#475569] dark:hover:text-white p-0.5 rounded cursor-pointer"
          title="Browse sightseeing activities"
        >
          <ChevronDown
            className={`w-3.5 h-3.5 transition-transform ${isOpen ? 'rotate-180' : ''}`}
          />
        </button>
      </div>
      {dropdownPortal}
    </div>
  );
};
