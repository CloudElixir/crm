import React, { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Building2, ChevronDown, Crown, Plus, Star, X } from 'lucide-react';
import { useQuotation } from '@/context/QuotationContext';
import { MasterHotel } from '@/types/quotation';
import {
  cleanHotelName,
  isExcludedHotelEntry,
  normalizeHotelDedupKey,
  normalizeLocationToken,
  resolveHospitalityFallbackImage,
  sanitizeHotelImageUrl,
  searchMasterHotels,
} from '@/data/masterHotels';
import { handleImageFallbackError } from '@/utils/crmImageRegistry';

export interface HotelSelectComboboxProps {
  value: string;
  city?: string;
  destination?: string;
  onChange: (value: string) => void;
  onSelectHotel: (hotel: MasterHotel, resolvedImageUrl: string) => void;
  onOpenFullAddModal?: (draftName: string) => void;
  placeholder?: string;
  className?: string;
  inputClassName?: string;
  disabled?: boolean;
  size?: 'sm' | 'md';
  id?: string;
  name?: string;
}

export const HotelSelectCombobox: React.FC<HotelSelectComboboxProps> = ({
  value,
  city = '',
  destination = '',
  onChange,
  onSelectHotel,
  onOpenFullAddModal,
  placeholder = 'Search or select master hotel...',
  className = '',
  inputClassName = '',
  disabled = false,
  size = 'sm',
  id,
  name,
}) => {
  const { masterHotels, addHotel } = useQuotation();

  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState(value || '');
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
      setSearchTerm(value || '');
      setIsDirtyTyping(false);
    }
  }, [value, isOpen]);

  // Reset destination-wide toggle when city changes so the combobox starts scoped to the selected city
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
    const maxHeight = Math.min(340, availableSpace);
    const width = Math.max(rect.width, 320);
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
      searchMasterHotels(masterHotels, {
        city: cleanCity,
        destination,
        query: effectiveQuery,
        includeAllDestination: false,
      }),
    [masterHotels, cleanCity, destination, effectiveQuery]
  );

  // If city has zero matches and we have a destination, auto-fallback cleanly to destination hotels
  const shouldShowAllDestination =
    includeAllDestination || (Boolean(cleanCity) && cityMatches.length === 0);

  const filteredHotels = useMemo(
    () =>
      searchMasterHotels(masterHotels, {
        city: cleanCity,
        destination,
        query: effectiveQuery,
        includeAllDestination: shouldShowAllDestination,
      }),
    [masterHotels, cleanCity, destination, effectiveQuery, shouldShowAllDestination]
  );

  const cleanDraftName = cleanHotelName(searchTerm.replace(/\s*\(\d+\s*Star\)/i, ''));
  const hasExactMatch = useMemo(() => {
    if (!cleanDraftName || isExcludedHotelEntry({ name: cleanDraftName })) return true;
    const targetKey = normalizeHotelDedupKey(cleanDraftName, cleanCity);
    const targetToken = normalizeLocationToken(cleanDraftName);
    return masterHotels.some((h) => {
      if (cleanCity) {
        return normalizeHotelDedupKey(h.name, h.city) === targetKey;
      }
      return normalizeLocationToken(cleanHotelName(h.name)) === targetToken;
    });
  }, [cleanDraftName, masterHotels, cleanCity]);

  const resolveThumb = (hotel: MasterHotel): string =>
    sanitizeHotelImageUrl(hotel.imageUrl ?? hotel.imagePath, {
      hotelName: hotel.name,
      city: hotel.city,
      destination: hotel.destination,
      starCategory: hotel.starCategory,
    });

  const handleSelect = (hotel: MasterHotel) => {
    const resolvedImage = resolveThumb(hotel);
    setSearchTerm(hotel.name);
    setIsDirtyTyping(false);
    setIsOpen(false);
    onSelectHotel(hotel, resolvedImage);
  };

  const handleQuickCreateAndSelect = () => {
    const targetName = cleanHotelName(cleanDraftName);
    if (!targetName || isExcludedHotelEntry({ name: targetName })) {
      setIsOpen(false);
      onOpenFullAddModal?.('');
      return;
    }
    const targetCity = cleanCity || destination || 'City';
    const targetDest = destination || cleanCity || 'Destination';
    const resolvedImage = resolveHospitalityFallbackImage({
      hotelName: targetName,
      city: targetCity,
      destination: targetDest,
      starCategory: 4,
    });
    const created = addHotel({
      name: targetName,
      destination: targetDest,
      city: targetCity,
      rating: 4.3,
      starCategory: 4,
      category: '4 Star',
      imageUrl: resolvedImage,
      imagePath: resolvedImage,
      roomTypes: ['Deluxe Room', 'Super Deluxe Room', 'Executive Suite'],
      mealPlans: ['Breakfast Only (CP)', 'Room Only (EP)', 'Breakfast & Dinner (MAP)'],
      isDefault: false,
    });
    setSearchTerm(created.name);
    setIsDirtyTyping(false);
    setIsOpen(false);
    onSelectHotel(created, resolvedImage);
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

    if (filteredHotels.length === 0) {
      if (e.key === 'Enter' && cleanDraftName) {
        e.preventDefault();
        handleQuickCreateAndSelect();
      }
      return;
    }

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setHighlightedIndex((prev) => Math.min(prev + 1, filteredHotels.length - 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setHighlightedIndex((prev) => Math.max(prev - 1, 0));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      const targetHotel = filteredHotels[highlightedIndex];
      if (targetHotel) {
        handleSelect(targetHotel);
      }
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
            {/* Scope Header & Show All Destination Hotels Toggle */}
            <div className="shrink-0 px-3 py-2 bg-[#F8FAFC] dark:bg-[#111629] border-b border-[#E2E8F0] dark:border-[#232C47] flex items-center justify-between gap-2 text-[11px]">
              <span className="font-semibold text-[#475569] dark:text-[#94A3B8] truncate">
                {shouldShowAllDestination
                  ? `Showing ${filteredHotels.length} ${destination || 'all'} stays`
                  : `Showing ${filteredHotels.length} ${cleanCity || 'matching'} stays`}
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
                    : `Show all ${destination} hotels`}
                </button>
              )}
            </div>

            {/* Scrollable Options List */}
            <div
              ref={listRef}
              onWheel={(e) => e.stopPropagation()}
              onTouchMove={(e) => e.stopPropagation()}
              className="flex-1 min-h-0 overflow-y-auto overscroll-contain divide-y divide-[#F1F5F9] dark:divide-[#232C47]/60 pb-3"
            >
              {filteredHotels.length === 0 ? (
                <div className="px-3.5 py-5 text-center text-[12px] text-[#64748B] dark:text-[#8E98B8]">
                  No master hotels found
                  {cleanCity ? ` for ${cleanCity}` : ''}
                  {destination ? ` in ${destination}` : ''}.
                </div>
              ) : (
                filteredHotels.map((hotel, idx) => {
                  const isHighlighted = idx === highlightedIndex;
                  const isSelected =
                    normalizeLocationToken(hotel.name) === normalizeLocationToken(value);
                  const starCount = hotel.starCategory || 3;
                  const thumbUrl = resolveThumb(hotel);

                  return (
                    <button
                      key={hotel.id}
                      type="button"
                      onMouseDown={(e) => {
                        e.preventDefault();
                        handleSelect(hotel);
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
                      <div className="w-9 h-9 rounded-lg overflow-hidden border border-[#E2E8F0] dark:border-[#2B3554] bg-[#F1F5F9] dark:bg-[#111629] shrink-0">
                        <img
                          src={thumbUrl}
                          alt={hotel.name}
                          loading="lazy"
                          onError={(e) =>
                            handleImageFallbackError(
                              e,
                              resolveHospitalityFallbackImage({
                                hotelName: hotel.name,
                                city: hotel.city,
                                destination: hotel.destination,
                                starCategory: hotel.starCategory,
                              })
                            )
                          }
                          className="w-full h-full object-cover"
                        />
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1.5 min-w-0">
                          <span className="text-[12.5px] font-semibold text-[#0F172A] dark:text-white truncate">
                            {hotel.name}
                          </span>
                          {hotel.isDefault && (
                            <span className="shrink-0 inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-full bg-[#FEF3C7] dark:bg-[#78350F]/40 text-[#B45309] dark:text-[#FBBF24] text-[9.5px] font-bold">
                              <Crown className="w-2.5 h-2.5" />
                              Default
                            </span>
                          )}
                        </div>
                        <div className="flex items-center flex-wrap gap-1.5 text-[10.5px] text-[#64748B] dark:text-[#8E98B8] mt-0.5">
                          <span className="inline-flex items-center gap-0.5 text-amber-500 font-semibold">
                            <Star className="w-2.5 h-2.5 fill-amber-500" />
                            {starCount}★
                          </span>
                          <span>· {Number(hotel.rating || 4).toFixed(1)}/5</span>
                          <span className="truncate">· {hotel.city}</span>
                          {hotel.roomTypes?.[0] && (
                            <span className="px-1.5 py-0.2 rounded bg-slate-100 dark:bg-[#1E2548] text-[#475569] dark:text-[#CBD5E1] text-[9.5px] font-medium truncate max-w-[125px]">
                              {hotel.roomTypes[0]}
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
              {!hasExactMatch && cleanDraftName ? (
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
                    Add &ldquo;{cleanDraftName}&rdquo; to {cleanCity || destination || 'Master Hotels'}
                  </span>
                </button>
              ) : (
                onOpenFullAddModal && (
                  <button
                    type="button"
                    onMouseDown={(e) => {
                      e.preventDefault();
                      setIsOpen(false);
                      onOpenFullAddModal(cleanDraftName);
                    }}
                    className="w-full px-3 py-2 text-left flex items-center gap-2 text-[12px] font-semibold text-[#5B46F6] dark:text-[#818CF8] hover:bg-[#EEF2FF] dark:hover:bg-[#1E2949] cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5 shrink-0" />
                    <span>+ Add New Hotel{cleanCity ? ` in ${cleanCity}` : ''}</span>
                  </button>
                )
              )}
            </div>
          </div>,
          document.body
        )
      : null;

  return (
    <div ref={triggerRef} className={`relative ${className}`}>
      <Building2
        className={`pointer-events-none absolute top-1/2 -translate-y-1/2 text-[#94A3B8] ${
          size === 'sm' ? 'left-2.5 w-3.5 h-3.5' : 'left-3 w-4 h-4'
        }`}
      />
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
            ? 'pl-8 pr-12 py-1.5 text-[12.5px] rounded-xl'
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
            title="Clear hotel"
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
          title="Toggle hotels dropdown"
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
