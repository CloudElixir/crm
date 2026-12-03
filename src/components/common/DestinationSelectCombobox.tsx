import React, { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { ChevronDown, Globe, Home, MapPin, Plus, X } from 'lucide-react';
import { useQuotation } from '@/context/QuotationContext';
import { MasterDestination } from '@/types/quotation';
import {
  DESTINATION_COVER_IMAGES,
  resolveDestinationLinkedCities,
} from '@/data/masterDestinations';
import { getDestinationDefaultCoverUrl } from '@/data/masterCoverPhotos';
import { handleImageFallbackError, resolveCrmImageUrl } from '@/utils/crmImageRegistry';

export interface DestinationSelectComboboxProps {
  value: string;
  onChange: (value: string) => void;
  onSelectDestination?: (destination: MasterDestination) => void;
  typeFilter?: 'All' | 'Domestic' | 'International';
  placeholder?: string;
  className?: string;
  inputClassName?: string;
  disabled?: boolean;
  allowCustomText?: boolean;
  disableQuickAdd?: boolean;
  id?: string;
  name?: string;
  size?: 'sm' | 'md';
  showIcon?: boolean;
}

function normalizeText(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/\s+/g, ' ')
    .toLowerCase()
    .trim();
}

export const DestinationSelectCombobox: React.FC<DestinationSelectComboboxProps> = ({
  value,
  onChange,
  onSelectDestination,
  typeFilter = 'All',
  placeholder = 'Search destination or country...',
  className = '',
  inputClassName = '',
  disabled = false,
  allowCustomText = true,
  disableQuickAdd = false,
  id,
  name,
  size = 'md',
  showIcon = true,
}) => {
  const { masterDestinations, masterCities, addDestination } = useQuotation();

  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState(value || '');
  const [isDirtyTyping, setIsDirtyTyping] = useState(false);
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
      setSearchTerm(value || '');
      setIsDirtyTyping(false);
    }
  }, [value, isOpen]);

  const updatePosition = () => {
    if (!triggerRef.current) return;
    const rect = triggerRef.current.getBoundingClientRect();
    const spaceBelow = Math.max(0, window.innerHeight - rect.bottom - 16);
    const spaceAbove = Math.max(0, rect.top - 16);
    const openUpward = spaceBelow < 260 && spaceAbove > spaceBelow;
    const availableSpace = Math.max(80, openUpward ? spaceAbove : spaceBelow);
    const maxHeight = Math.min(290, availableSpace);
    const width = Math.max(rect.width, 260);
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
      if (
        triggerRef.current?.contains(target) ||
        portalRef.current?.contains(target)
      ) {
        return;
      }
      setIsOpen(false);
      setIsDirtyTyping(false);
      if (!allowCustomText) {
        setSearchTerm(value || '');
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, [isOpen, allowCustomText, value]);

  const effectiveQuery = isDirtyTyping ? searchTerm : searchTerm;

  const filteredDestinations = useMemo(() => {
    const pool =
      typeFilter === 'All'
        ? masterDestinations
        : masterDestinations.filter((d) => d.type === typeFilter);

    const q = normalizeText(effectiveQuery);
    if (!q) {
      return pool;
    }

    const prefixMatches: MasterDestination[] = [];
    const substringMatches: MasterDestination[] = [];

    for (const d of pool) {
      const nameNorm = normalizeText(d.name);
      const countryNorm = normalizeText(d.country || '');
      if (nameNorm.startsWith(q) || countryNorm.startsWith(q)) {
        prefixMatches.push(d);
      } else if (nameNorm.includes(q) || countryNorm.includes(q)) {
        substringMatches.push(d);
      }
    }

    return [...prefixMatches, ...substringMatches];
  }, [masterDestinations, typeFilter, effectiveQuery]);

  const cleanDraft = searchTerm.trim();
  const hasExactMatch = useMemo(() => {
    if (!cleanDraft) return true;
    const target = normalizeText(cleanDraft);
    return masterDestinations.some((d) => normalizeText(d.name) === target);
  }, [cleanDraft, masterDestinations]);

  const showQuickAdd =
    !disableQuickAdd && isDirtyTyping && cleanDraft.length >= 2 && !hasExactMatch;

  useEffect(() => {
    setHighlightedIndex(0);
  }, [filteredDestinations.length, searchTerm]);

  useEffect(() => {
    if (!isOpen || !listRef.current) return;
    const activeEl = listRef.current.querySelector(
      `[data-dest-option-idx="${highlightedIndex}"]`
    ) as HTMLElement | null;
    if (activeEl) {
      activeEl.scrollIntoView({ block: 'nearest' });
    }
  }, [highlightedIndex, isOpen]);

  const handleSelect = (dest: MasterDestination) => {
    setSearchTerm(dest.name);
    setIsDirtyTyping(false);
    setIsOpen(false);
    onChange(dest.name);
    onSelectDestination?.(dest);
  };

  const handleQuickAdd = () => {
    if (!cleanDraft) return;
    const isIntl =
      typeFilter === 'International' ||
      (typeFilter === 'All' &&
        !cleanDraft.toLowerCase().includes('india') &&
        ['europe', 'france', 'italy', 'swiss', 'switzerland', 'dubai', 'thailand', 'vietnam', 'singapore', 'bali'].some((k) =>
          cleanDraft.toLowerCase().includes(k)
        ));
    const resolvedCover =
      DESTINATION_COVER_IMAGES[cleanDraft.toLowerCase()] ||
      getDestinationDefaultCoverUrl(cleanDraft, masterDestinations);
    const created = addDestination({
      name: cleanDraft,
      country: isIntl ? cleanDraft : 'India',
      type: isIntl ? 'International' : 'Domestic',
      citiesCount: 1,
      cities: [],
      imageUrl: resolvedCover,
      coverImageUrl: resolvedCover,
    });
    handleSelect(created);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const nextVal = e.target.value;
    setSearchTerm(nextVal);
    setIsDirtyTyping(true);
    if (!isOpen) setIsOpen(true);
    if (allowCustomText) {
      onChange(nextVal);
    }
  };

  const handleClear = (e: React.MouseEvent) => {
    e.stopPropagation();
    setSearchTerm('');
    setIsDirtyTyping(false);
    onChange('');
    inputRef.current?.focus();
    setIsOpen(true);
  };

  const totalOptions = filteredDestinations.length + (showQuickAdd ? 1 : 0);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (!isOpen) {
      if (e.key === 'ArrowDown' || e.key === 'Enter') {
        setIsOpen(true);
        e.preventDefault();
      }
      return;
    }

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setHighlightedIndex((prev) => (totalOptions > 0 ? (prev + 1) % totalOptions : 0));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setHighlightedIndex((prev) =>
        totalOptions > 0 ? (prev - 1 + totalOptions) % totalOptions : 0
      );
    } else if (e.key === 'Enter') {
      if (filteredDestinations[highlightedIndex]) {
        e.preventDefault();
        handleSelect(filteredDestinations[highlightedIndex]);
      } else if (showQuickAdd && highlightedIndex === filteredDestinations.length) {
        e.preventDefault();
        handleQuickAdd();
      }
    } else if (e.key === 'Escape') {
      e.preventDefault();
      setIsOpen(false);
      setIsDirtyTyping(false);
    } else if (e.key === 'Tab') {
      setIsOpen(false);
      setIsDirtyTyping(false);
    }
  };

  const paddingClasses =
    size === 'sm'
      ? showIcon
        ? 'pl-7 pr-7 py-1.5 text-[12px]'
        : 'pl-2.5 pr-7 py-1.5 text-[12px]'
      : showIcon
        ? 'pl-8 pr-8 py-2 text-[13px]'
        : 'pl-3 pr-8 py-2 text-[13px]';

  const dropdownContent =
    isOpen && coords && typeof document !== 'undefined'
      ? createPortal(
          <div
            ref={portalRef}
            onWheel={(e) => e.stopPropagation()}
            onTouchMove={(e) => e.stopPropagation()}
            style={{
              position: 'fixed',
              top: coords.openUpward ? undefined : `${coords.top}px`,
              bottom: coords.openUpward ? `${window.innerHeight - coords.top}px` : undefined,
              left: `${coords.left}px`,
              width: `${coords.width}px`,
              maxHeight: `${coords.maxHeight}px`,
              zIndex: 9999,
            }}
            className="bg-white dark:bg-[#151B2E] border border-[#CBD5E1] dark:border-[#2B3554] rounded-xl shadow-2xl overflow-hidden flex flex-col"
          >
            <div
              ref={listRef}
              onWheel={(e) => e.stopPropagation()}
              onTouchMove={(e) => e.stopPropagation()}
              className="flex-1 min-h-0 max-h-[245px] overflow-y-auto overscroll-contain py-1 pb-3"
            >
              {filteredDestinations.length === 0 && !showQuickAdd ? (
                <div className="px-3 py-3 text-[12px] text-[#64748B] dark:text-[#8E98B8] text-center">
                  No matching destinations found
                </div>
              ) : (
                filteredDestinations.map((dest, idx) => {
                  const isHighlighted = highlightedIndex === idx;
                  const isSelected = normalizeText(value || '') === normalizeText(dest.name);
                  const linkedCount =
                    resolveDestinationLinkedCities(dest.name, dest.country, masterCities).length ||
                    dest.citiesCount ||
                    0;
                  const destThumbFallback = getDestinationDefaultCoverUrl(
                    dest.name,
                    masterDestinations
                  );
                  const destThumbUrl =
                    resolveCrmImageUrl(dest.coverImageUrl || dest.imageUrl) || destThumbFallback;

                  return (
                    <button
                      key={dest.id}
                      type="button"
                      data-dest-option-idx={idx}
                      onMouseDown={(e) => {
                        e.preventDefault();
                        handleSelect(dest);
                      }}
                      onMouseEnter={() => setHighlightedIndex(idx)}
                      className={`w-full px-3 py-2 text-left flex items-center justify-between gap-2 text-[12.5px] transition-colors cursor-pointer ${
                        isHighlighted
                          ? 'bg-[#EEF2FF] dark:bg-[#1E2949] text-[#3730A3] dark:text-white'
                          : isSelected
                            ? 'bg-slate-50 dark:bg-white/[0.04] text-[#0F172A] dark:text-white'
                            : 'text-[#0F172A] dark:text-[#E2E8F0] hover:bg-slate-50 dark:hover:bg-white/[0.04]'
                      }`}
                    >
                      <div className="min-w-0 flex items-center gap-2">
                        <div className="w-6 h-6 rounded-full overflow-hidden border border-[#E2E8F0] dark:border-[#2B3554] bg-slate-100 dark:bg-[#1E2640] shrink-0">
                          <img
                            src={destThumbUrl}
                            alt={dest.name}
                            onError={(e) => handleImageFallbackError(e, destThumbFallback)}
                            className="w-full h-full rounded-full object-cover"
                          />
                        </div>
                        {dest.type === 'Domestic' ? (
                          <Home className="w-3 h-3 text-rose-500 shrink-0" />
                        ) : (
                          <Globe className="w-3 h-3 text-sky-500 shrink-0" />
                        )}
                        <span className="font-medium truncate">{dest.name}</span>
                        {dest.country && normalizeText(dest.country) !== normalizeText(dest.name) && (
                          <span className="text-[11px] text-[#64748B] dark:text-[#8E98B8] truncate">
                            · {dest.country}
                          </span>
                        )}
                      </div>
                      <div className="shrink-0 flex items-center gap-1.5">
                        {linkedCount > 0 && (
                          <span className="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-[#1E2640] text-[#475569] dark:text-[#94A3B8] text-[10px] font-semibold">
                            {linkedCount} {linkedCount === 1 ? 'city' : 'cities'}
                          </span>
                        )}
                        <span
                          className={`px-1.5 py-0.5 rounded text-[10px] font-semibold ${
                            dest.type === 'Domestic'
                              ? 'bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400'
                              : 'bg-sky-50 dark:bg-sky-950/40 text-sky-600 dark:text-sky-400'
                          }`}
                        >
                          {dest.type === 'Domestic' ? 'DOM' : 'INTL'}
                        </span>
                      </div>
                    </button>
                  );
                })
              )}
            </div>

            {showQuickAdd && (
              <div className="shrink-0 sticky bottom-0 bg-white dark:bg-[#151B2E] border-t border-[#E2E8F0] dark:border-[#232C47]">
                <button
                  type="button"
                  data-dest-option-idx={filteredDestinations.length}
                  onMouseDown={(e) => {
                    e.preventDefault();
                    handleQuickAdd();
                  }}
                  onMouseEnter={() => setHighlightedIndex(filteredDestinations.length)}
                  className={`w-full px-3 py-2 text-left flex items-center gap-2 text-[12.5px] font-medium cursor-pointer ${
                    highlightedIndex === filteredDestinations.length
                      ? 'bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300'
                      : 'text-emerald-600 dark:text-emerald-400 hover:bg-emerald-50/70 dark:hover:bg-emerald-950/30'
                  }`}
                >
                  <Plus className="w-3.5 h-3.5 shrink-0" />
                  <span className="truncate">Add &ldquo;{cleanDraft}&rdquo; destination</span>
                </button>
              </div>
            )}
          </div>,
          document.body
        )
      : null;

  return (
    <div ref={triggerRef} className={`relative ${className}`}>
      {showIcon && (
        <MapPin
          className={`pointer-events-none absolute top-1/2 -translate-y-1/2 text-[#94A3B8] ${
            size === 'sm' ? 'left-2 w-3.5 h-3.5' : 'left-2.5 w-3.5 h-3.5'
          }`}
        />
      )}
      <input
        ref={inputRef}
        id={id}
        name={name}
        type="text"
        disabled={disabled}
        value={isOpen ? searchTerm : value}
        onClick={() => {
          if (!isOpen) setIsOpen(true);
        }}
        onFocus={() => {
          setSearchTerm(value || '');
          setIsDirtyTyping(false);
          setIsOpen(true);
        }}
        onChange={handleInputChange}
        onKeyDown={handleKeyDown}
        placeholder={placeholder}
        autoComplete="off"
        className={`w-full rounded-lg border border-[#E2E8F0] dark:border-[#26304D] bg-white dark:bg-[#111629] text-[#0F172A] dark:text-white placeholder:text-[#94A3B8] dark:placeholder:text-[#64748B] focus:border-[#5B46F6] focus:outline-none focus:ring-2 focus:ring-[#5B46F6]/15 disabled:opacity-60 ${paddingClasses} ${inputClassName}`}
      />
      {value && !disabled ? (
        <button
          type="button"
          tabIndex={-1}
          onMouseDown={handleClear}
          className="absolute right-2 top-1/2 -translate-y-1/2 text-[#94A3B8] hover:text-[#0F172A] dark:hover:text-white cursor-pointer"
          title="Clear destination"
        >
          <X className="w-3 h-3" />
        </button>
      ) : (
        <ChevronDown
          className={`pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 text-[#94A3B8] transition-transform ${
            isOpen ? 'rotate-180' : ''
          } ${size === 'sm' ? 'w-3 h-3' : 'w-3.5 h-3.5'}`}
        />
      )}
      {dropdownContent}
    </div>
  );
};
