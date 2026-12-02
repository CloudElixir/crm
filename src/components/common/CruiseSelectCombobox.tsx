import React, { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { BedDouble, ChevronDown, MapPin, Plus, Ship, X } from 'lucide-react';
import { useQuotation } from '@/context/QuotationContext';
import { MasterCruise } from '@/types/quotation';
import {
  getCruisePhoto,
  searchMasterCruises,
  stripHtmlToPlainText,
} from '@/data/masterCruises';
import { normalizeLocationToken } from '@/data/masterHotels';
import { handleImageFallbackError, resolveCrmImageUrl } from '@/utils/crmImageRegistry';

export interface CruiseSelectComboboxProps {
  value: string;
  destination?: string;
  city?: string;
  onChange: (value: string) => void;
  onSelectCruise: (cruise: MasterCruise, resolvedPhotoUrl: string) => void;
  placeholder?: string;
  className?: string;
  inputClassName?: string;
  disabled?: boolean;
  size?: 'sm' | 'md';
}

export const CruiseSelectCombobox: React.FC<CruiseSelectComboboxProps> = ({
  value,
  destination = '',
  city = '',
  onChange,
  onSelectCruise,
  placeholder = 'Search or select master cruise...',
  className = '',
  inputClassName = '',
  disabled = false,
  size = 'sm',
}) => {
  const { masterCruises, addCruise } = useQuotation();

  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState(value || '');
  const [isDirtyTyping, setIsDirtyTyping] = useState(false);
  const [filterByDestOnly, setFilterByDestOnly] = useState(false);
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
    const availableSpace = Math.max(120, openUpward ? spaceAbove : spaceBelow);
    const maxHeight = Math.min(340, availableSpace);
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

  const effectiveQuery = isDirtyTyping ? searchTerm : '';

  const filteredCruises = useMemo(
    () =>
      searchMasterCruises(masterCruises, {
        destination,
        city,
        query: effectiveQuery,
        filterByLocation: filterByDestOnly,
      }),
    [masterCruises, destination, city, effectiveQuery, filterByDestOnly]
  );

  const cleanDraft = searchTerm.trim();
  const hasExactMatch = useMemo(() => {
    if (!cleanDraft) return true;
    const target = normalizeLocationToken(cleanDraft);
    return masterCruises.some((c) => normalizeLocationToken(c.name) === target);
  }, [cleanDraft, masterCruises]);

  const handleSelect = (cruise: MasterCruise) => {
    const resolvedPhoto = cruise.imageUrl || getCruisePhoto(cruise.name, cruise.cruiseType);
    setSearchTerm(cruise.name);
    setIsDirtyTyping(false);
    setIsOpen(false);
    onChange(cruise.name);
    onSelectCruise(cruise, resolvedPhoto);
  };

  const handleQuickCreateAndSelect = () => {
    if (!cleanDraft) return;
    const resolvedPhoto = getCruisePhoto(cleanDraft, 'Overnight Luxury Cruise');
    const created = addCruise({
      name: cleanDraft,
      description: `${cleanDraft} experience${city || destination ? ` departing ${city || destination}` : ''}.`,
      city: city || destination || undefined,
      destination: destination || undefined,
      cruiseType: 'Overnight Cruise',
      roomTypesCount: 2,
      priceRange: 'On Request',
      imageUrl: resolvedPhoto,
      roomTypes: [
        { id: `cab-${Date.now()}-1`, name: 'Ocean View Stateroom' },
        { id: `cab-${Date.now()}-2`, name: 'Balcony Suite' },
      ],
    });
    setSearchTerm(created.name);
    setIsDirtyTyping(false);
    setIsOpen(false);
    onChange(created.name);
    onSelectCruise(created, resolvedPhoto);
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
    if (filteredCruises.length === 0) {
      if (e.key === 'Enter' && cleanDraft) {
        e.preventDefault();
        handleQuickCreateAndSelect();
      }
      return;
    }
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setHighlightedIndex((prev) => Math.min(prev + 1, filteredCruises.length - 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setHighlightedIndex((prev) => Math.max(prev - 1, 0));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      const target = filteredCruises[highlightedIndex];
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
            {/* Scope Header */}
            <div className="shrink-0 px-3 py-2 bg-[#F8FAFC] dark:bg-[#111629] border-b border-[#E2E8F0] dark:border-[#232C47] flex items-center justify-between gap-2 text-[11px]">
              <span className="font-semibold text-[#475569] dark:text-[#94A3B8] truncate">
                {filteredCruises.length} master cruises
                {destination ? ` · ${destination} prioritized` : ''}
              </span>
              {Boolean(destination) && (
                <button
                  type="button"
                  onMouseDown={(e) => {
                    e.preventDefault();
                    setFilterByDestOnly((prev) => !prev);
                    setHighlightedIndex(0);
                  }}
                  className={`shrink-0 px-2 py-0.5 rounded-md font-semibold transition cursor-pointer ${
                    filterByDestOnly
                      ? 'bg-[#5B46F6] text-white'
                      : 'bg-[#EEF2FF] dark:bg-[#1E2548] text-[#4338CA] dark:text-[#A5B4FC] hover:bg-[#E0E7FF]'
                  }`}
                >
                  {filterByDestOnly ? 'Show all cruises' : `Only ${destination}`}
                </button>
              )}
            </div>

            <div
              onWheel={(e) => e.stopPropagation()}
              onTouchMove={(e) => e.stopPropagation()}
              className="flex-1 min-h-0 overflow-y-auto overscroll-contain divide-y divide-[#F1F5F9] dark:divide-[#232C47]/60 pb-3"
            >
              {filteredCruises.length === 0 ? (
                <div className="px-3.5 py-4 text-center text-[12px] text-[#64748B] dark:text-[#8E98B8]">
                  No cruises match your search
                </div>
              ) : (
                filteredCruises.map((cruise, idx) => {
                  const isHighlighted = idx === highlightedIndex;
                  const isSelected =
                    normalizeLocationToken(cruise.name) === normalizeLocationToken(value);
                  const thumb = resolveCrmImageUrl(cruise.imageUrl) || getCruisePhoto(cruise.name, cruise.cruiseType);
                  const cleanDesc = stripHtmlToPlainText(cruise.description);

                  return (
                    <button
                      key={cruise.id}
                      type="button"
                      onMouseDown={(e) => {
                        e.preventDefault();
                        handleSelect(cruise);
                      }}
                      onMouseEnter={() => setHighlightedIndex(idx)}
                      className={`w-full px-3 py-2.5 text-left flex items-start gap-2.5 transition-colors cursor-pointer ${
                        isHighlighted
                          ? 'bg-[#EEF2FF] dark:bg-[#1E2949]'
                          : isSelected
                            ? 'bg-slate-50 dark:bg-white/[0.04]'
                            : 'hover:bg-slate-50/90 dark:hover:bg-white/[0.03]'
                      }`}
                    >
                      <div className="w-10 h-10 rounded-xl overflow-hidden border border-[#E2E8F0] dark:border-[#2B3554] bg-[#F1F5F9] shrink-0 mt-0.5">
                        <img
                          src={thumb}
                          alt={cruise.name}
                          onError={(e) =>
                            handleImageFallbackError(
                              e,
                              getCruisePhoto(cruise.name, cruise.cruiseType)
                            )
                          }
                          className="w-full h-full object-cover"
                        />
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-1.5">
                          <span className="text-[12.5px] font-bold text-[#0F172A] dark:text-white truncate">
                            {cruise.name}
                          </span>
                          {cruise.cruiseType && (
                            <span className="shrink-0 px-1.5 py-0.5 rounded bg-[#E0F2FE] dark:bg-sky-950/60 text-[#0369A1] dark:text-sky-300 text-[9.5px] font-semibold">
                              {cruise.cruiseType}
                            </span>
                          )}
                        </div>
                        <div className="flex items-center flex-wrap gap-2 text-[10.5px] text-[#64748B] dark:text-[#8E98B8] mt-0.5">
                          {(cruise.city || cruise.destination) && (
                            <span className="inline-flex items-center gap-0.5 font-medium text-[#475569] dark:text-[#CBD5E1]">
                              <MapPin className="w-2.5 h-2.5 text-[#5B46F6]" />
                              {[cruise.city, cruise.destination].filter(Boolean).join(', ')}
                            </span>
                          )}
                          <span className="inline-flex items-center gap-0.5">
                            <BedDouble className="w-2.5 h-2.5" />
                            {cruise.roomTypes?.length || cruise.roomTypesCount || 0} cabins
                          </span>
                        </div>
                        {cleanDesc && (
                          <p className="text-[10.5px] text-[#64748B] dark:text-[#8E98B8] line-clamp-1 mt-0.5">
                            {cleanDesc}
                          </p>
                        )}
                      </div>
                    </button>
                  );
                })
              )}
            </div>

            {!hasExactMatch && cleanDraft && (
              <div className="shrink-0 sticky bottom-0 bg-white dark:bg-[#151B2E] border-t border-[#E2E8F0] dark:border-[#232C47]">
                <button
                  type="button"
                  onMouseDown={(e) => {
                    e.preventDefault();
                    handleQuickCreateAndSelect();
                  }}
                  className="w-full px-3 py-2 text-left flex items-center gap-2 text-[12px] font-semibold text-emerald-600 dark:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-950/30 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5 shrink-0" />
                  <span className="truncate">+ Add New Cruise &ldquo;{cleanDraft}&rdquo;</span>
                </button>
              </div>
            )}
          </div>,
          document.body
        )
      : null;

  return (
    <div ref={triggerRef} className={`relative ${className}`}>
      <Ship
        className={`pointer-events-none absolute top-1/2 -translate-y-1/2 text-[#5B46F6] dark:text-[#818CF8] ${
          size === 'sm' ? 'left-2.5 w-3.5 h-3.5' : 'left-3 w-4 h-4'
        }`}
      />
      <input
        ref={inputRef}
        type="text"
        disabled={disabled}
        value={isOpen ? searchTerm : value}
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
          onChange(val);
        }}
        onKeyDown={handleKeyDown}
        placeholder={placeholder}
        autoComplete="off"
        className={`w-full bg-white dark:bg-[#151B2E] border border-[#E2E8F0] dark:border-[#26304D] text-[#0F172A] dark:text-white placeholder:text-[#94A3B8] focus:outline-none focus:ring-2 focus:ring-[#5B46F6] ${
          size === 'sm'
            ? 'pl-8 pr-11 py-1.5 text-[12px] rounded-xl'
            : 'pl-9 pr-12 py-2 text-[13px] rounded-xl'
        } ${inputClassName}`}
      />
      <div className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center gap-1">
        {value && !disabled && (
          <button
            type="button"
            tabIndex={-1}
            onClick={(e) => {
              e.stopPropagation();
              setSearchTerm('');
              setIsDirtyTyping(true);
              onChange('');
              inputRef.current?.focus();
            }}
            className="text-[#94A3B8] hover:text-[#475569] dark:hover:text-white p-0.5 rounded cursor-pointer"
            title="Clear cruise"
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
          title="Browse cruises"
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
