import React, { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { ChevronDown, MapPin, Plane, Plus, X } from 'lucide-react';
import { useQuotation } from '@/context/QuotationContext';
import { MasterCity } from '@/types/quotation';
import {
  filterCitiesStrictlyByDestination,
  findMasterDestinationMatch,
  resolveCountryFilterForDestination,
} from '@/data/masterDestinations';

export interface CitySelectComboboxProps {
  value: string;
  onChange: (value: string) => void;
  onSelectCity?: (city: MasterCity) => void;
  country?: string;
  destination?: string;
  placeholder?: string;
  className?: string;
  inputClassName?: string;
  disabled?: boolean;
  displayFormat?: 'city' | 'city-with-code';
  allowCustomText?: boolean;
  defaultAddCountry?: string;
  disableQuickAdd?: boolean;
  id?: string;
  name?: string;
  size?: 'sm' | 'md';
  showAirportCodeBadge?: boolean;
  showIcon?: boolean;
}

function normalizeText(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

function stripTrailingAirportCode(value: string): string {
  return value.replace(/\s*\([A-Za-z]{3,4}\)\s*$/, '').trim();
}

export function formatCityValue(
  city: Pick<MasterCity, 'name' | 'airportCode'>,
  displayFormat: 'city' | 'city-with-code' = 'city'
): string {
  const code = (city.airportCode || '').trim().toUpperCase();
  if (displayFormat === 'city-with-code' && code) {
    return `${city.name} (${code})`;
  }
  return city.name;
}

export const CitySelectCombobox: React.FC<CitySelectComboboxProps> = ({
  value,
  onChange,
  onSelectCity,
  country,
  destination,
  placeholder = 'Search city or airport code...',
  className = '',
  inputClassName = '',
  disabled = false,
  displayFormat = 'city',
  allowCustomText = true,
  defaultAddCountry,
  disableQuickAdd = false,
  id,
  name,
  size = 'md',
  showAirportCodeBadge = true,
  showIcon = true,
}) => {
  const { masterCities, masterDestinations, addCity } = useQuotation();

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
    const maxHeight = Math.min(280, availableSpace);
    const width = Math.max(rect.width, 250);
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
      // Do not recalculate popover geometry while scrolling inside the dropdown itself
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

  const effectiveQuery = isDirtyTyping ? searchTerm : stripTrailingAirportCode(searchTerm);

  const matchedDest = useMemo(
    () =>
      destination
        ? findMasterDestinationMatch(destination, masterDestinations)
        : undefined,
    [destination, masterDestinations]
  );

  const scopedPool = useMemo(() => {
    const destNorm = normalizeText(destination || '');
    const countryNorm = normalizeText(country || '');
    const hasDest = Boolean(destNorm) && destNorm !== 'all' && destNorm !== 'all destinations';
    const hasCountry = Boolean(countryNorm) && countryNorm !== 'all' && countryNorm !== 'all countries';
    return filterCitiesStrictlyByDestination(
      masterCities,
      hasDest ? destination : undefined,
      masterDestinations,
      hasCountry ? country : undefined
    );
  }, [masterCities, masterDestinations, destination, country]);

  const filteredCities = useMemo(() => {
    const q = normalizeText(stripTrailingAirportCode(effectiveQuery));
    if (!q) {
      return scopedPool;
    }

    const prefixMatches: MasterCity[] = [];
    const substringMatches: MasterCity[] = [];

    for (const c of scopedPool) {
      const nameNorm = normalizeText(c.name);
      const codeNorm = (c.airportCode || '').toLowerCase();
      const countryStrNorm = normalizeText(c.country || '');
      const destStrNorm = normalizeText(c.destinationName || '');

      const matches =
        nameNorm.includes(q) ||
        codeNorm.includes(q) ||
        countryStrNorm.includes(q) ||
        destStrNorm.includes(q);
      if (!matches) continue;

      if (nameNorm.startsWith(q) || codeNorm === q || codeNorm.startsWith(q)) {
        prefixMatches.push(c);
      } else {
        substringMatches.push(c);
      }
    }

    return [...prefixMatches, ...substringMatches];
  }, [scopedPool, effectiveQuery]);

  const cleanDraftCity = stripTrailingAirportCode(searchTerm).trim();
  const hasExactMatch = useMemo(() => {
    if (!cleanDraftCity) return true;
    const target = normalizeText(cleanDraftCity);
    return scopedPool.some((c) => normalizeText(c.name) === target);
  }, [cleanDraftCity, scopedPool]);

  const showQuickAdd =
    !disableQuickAdd && isDirtyTyping && cleanDraftCity.length >= 2 && !hasExactMatch;

  useEffect(() => {
    setHighlightedIndex(0);
  }, [filteredCities.length, searchTerm]);

  useEffect(() => {
    if (!isOpen || !listRef.current) return;
    const activeEl = listRef.current.querySelector(
      `[data-city-option-idx="${highlightedIndex}"]`
    ) as HTMLElement | null;
    if (activeEl) {
      activeEl.scrollIntoView({ block: 'nearest' });
    }
  }, [highlightedIndex, isOpen]);

  const handleSelect = (city: MasterCity) => {
    const formatted = formatCityValue(city, displayFormat);
    setSearchTerm(formatted);
    setIsDirtyTyping(false);
    setIsOpen(false);
    onChange(formatted);
    onSelectCity?.(city);
  };

  const resolvedQuickAddCountry =
    (country && country !== 'All' && country !== 'All countries' ? country : '') ||
    matchedDest?.country ||
    (destination ? resolveCountryFilterForDestination(destination, masterDestinations) : undefined) ||
    defaultAddCountry ||
    'India';

  const handleQuickAdd = () => {
    if (!cleanDraftCity) return;
    const created = addCity({
      name: cleanDraftCity,
      country: resolvedQuickAddCountry,
      destinationId: matchedDest?.id,
      destinationName: matchedDest?.name || destination?.trim() || undefined,
      airportCode: '',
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

  const totalOptions = filteredCities.length + (showQuickAdd ? 1 : 0);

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
      if (filteredCities[highlightedIndex]) {
        e.preventDefault();
        handleSelect(filteredCities[highlightedIndex]);
      } else if (showQuickAdd && highlightedIndex === filteredCities.length) {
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
              className="flex-1 min-h-0 max-h-[240px] overflow-y-auto overscroll-contain py-1 pb-3"
            >
              {filteredCities.length === 0 && !showQuickAdd ? (
                <div className="px-3 py-3 text-[12px] text-[#64748B] dark:text-[#8E98B8] text-center">
                  {destination && normalizeText(destination) !== 'all' && normalizeText(destination) !== 'all destinations'
                    ? disableQuickAdd
                      ? `No cities mapped to ${destination} yet`
                      : `No matching cities in ${destination}. Type a name to add one.`
                    : 'No matching cities found'}
                </div>
              ) : (
                filteredCities.map((city, idx) => {
                  const isHighlighted = highlightedIndex === idx;
                  const isSelected =
                    normalizeText(stripTrailingAirportCode(value || '')) ===
                      normalizeText(city.name) &&
                    (!country || normalizeText(country) === normalizeText(city.country));
                  return (
                    <button
                      key={city.id}
                      type="button"
                      data-city-option-idx={idx}
                      onMouseDown={(e) => {
                        e.preventDefault();
                        handleSelect(city);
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
                      <div className="min-w-0 flex items-center gap-1.5">
                        <MapPin className="w-3.5 h-3.5 text-[#5B46F6] dark:text-[#818CF8] shrink-0" />
                        <span className="font-medium truncate">{city.name}</span>
                        <span className="text-[11px] text-[#64748B] dark:text-[#8E98B8] truncate">
                          · {city.country}
                        </span>
                      </div>
                      {showAirportCodeBadge && city.airportCode ? (
                        <span className="shrink-0 inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-[#E0E7FF] dark:bg-[#232E52] text-[#4338CA] dark:text-[#A5B4FC] font-mono text-[10px] font-semibold">
                          <Plane className="w-2.5 h-2.5" />
                          {city.airportCode}
                        </span>
                      ) : null}
                    </button>
                  );
                })
              )}
            </div>

            {showQuickAdd && (
              <div className="shrink-0 sticky bottom-0 bg-white dark:bg-[#151B2E] border-t border-[#E2E8F0] dark:border-[#232C47]">
                <button
                  type="button"
                  data-city-option-idx={filteredCities.length}
                  onMouseDown={(e) => {
                    e.preventDefault();
                    handleQuickAdd();
                  }}
                  onMouseEnter={() => setHighlightedIndex(filteredCities.length)}
                  className={`w-full px-3 py-2 text-left flex items-center gap-2 text-[12.5px] font-medium cursor-pointer ${
                    highlightedIndex === filteredCities.length
                      ? 'bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300'
                      : 'text-emerald-600 dark:text-emerald-400 hover:bg-emerald-50/70 dark:hover:bg-emerald-950/30'
                  }`}
                >
                  <Plus className="w-3.5 h-3.5 shrink-0" />
                  <span className="truncate">
                    Add &ldquo;{cleanDraftCity}&rdquo; (
                    {destination && normalizeText(destination) !== 'all' && normalizeText(destination) !== 'all destinations'
                      ? matchedDest?.name || destination
                      : resolvedQuickAddCountry}
                    )
                  </span>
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
          title="Clear city"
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
