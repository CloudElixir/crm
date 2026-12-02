import React, { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { ChevronDown, Plane, Plus, X } from 'lucide-react';
import { useQuotation } from '@/context/QuotationContext';
import { MasterAirline } from '@/types/quotation';
import {
  cleanAirlineName,
  resolveAirlineBrandMeta,
  searchMasterAirlines,
} from '@/data/masterAirlines';
import { resolveCrmImageUrl } from '@/utils/crmImageRegistry';

export interface AirlineSelectComboboxProps {
  value: string;
  onChange: (value: string) => void;
  onSelectAirline?: (airline: MasterAirline) => void;
  placeholder?: string;
  className?: string;
  inputClassName?: string;
  disabled?: boolean;
  size?: 'sm' | 'md';
  id?: string;
  name?: string;
}

export const AirlineSelectCombobox: React.FC<AirlineSelectComboboxProps> = ({
  value,
  onChange,
  onSelectAirline,
  placeholder = 'Search airline or IATA (e.g. IndiGo, 6E, EK)...',
  className = '',
  inputClassName = '',
  disabled = false,
  size = 'sm',
  id,
  name,
}) => {
  const { masterAirlines, addAirline } = useQuotation();

  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState(value || '');
  const [isDirtyTyping, setIsDirtyTyping] = useState(false);
  const [highlightedIndex, setHighlightedIndex] = useState(0);
  const [inputLogoFailed, setInputLogoFailed] = useState(false);
  const [brokenDropdownIds, setBrokenDropdownIds] = useState<Record<string, boolean>>({});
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
    setInputLogoFailed(false);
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
    const maxHeight = Math.min(310, availableSpace);
    const width = Math.max(rect.width, 280);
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

  const stripIata = (s: string) => s.replace(/\s*\([A-Za-z0-9]{2}\)\s*$/, '').trim();
  const effectiveQuery = isDirtyTyping ? stripIata(searchTerm) : '';

  const filteredAirlines = useMemo(
    () => searchMasterAirlines(masterAirlines, effectiveQuery),
    [masterAirlines, effectiveQuery]
  );

  const cleanDraft = stripIata(searchTerm);
  const hasExactMatch = useMemo(() => {
    if (!cleanDraft) return true;
    const q = cleanDraft.toLowerCase();
    const canonicalQ = cleanAirlineName(cleanDraft).toLowerCase();
    return masterAirlines.some(
      (a) =>
        a.name.toLowerCase() === q ||
        cleanAirlineName(a.name).toLowerCase() === canonicalQ ||
        (a.iataCode && a.iataCode.toLowerCase() === q)
    );
  }, [cleanDraft, masterAirlines]);

  const activeMeta = useMemo(
    () => (value ? resolveAirlineBrandMeta(value, masterAirlines) : null),
    [value, masterAirlines]
  );

  const handleSelect = (airline: MasterAirline) => {
    setSearchTerm(airline.name);
    setIsDirtyTyping(false);
    setIsOpen(false);
    onChange(airline.name);
    onSelectAirline?.(airline);
  };

  const handleQuickAdd = () => {
    if (!cleanDraft) return;
    const iata = cleanDraft
      .replace(/[^A-Za-z0-9]/g, '')
      .slice(0, 2)
      .toUpperCase();
    const created = addAirline({
      name: cleanDraft,
      iataCode: iata || 'FL',
      brandColor: '#1D4ED8',
    });
    setSearchTerm(created.name);
    setIsDirtyTyping(false);
    setIsOpen(false);
    onChange(created.name);
    onSelectAirline?.(created);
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
    if (filteredAirlines.length === 0) {
      if (e.key === 'Enter' && cleanDraft) {
        e.preventDefault();
        handleQuickAdd();
      }
      return;
    }
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setHighlightedIndex((prev) => Math.min(prev + 1, filteredAirlines.length - 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setHighlightedIndex((prev) => Math.max(prev - 1, 0));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      const chosen = filteredAirlines[highlightedIndex];
      if (chosen) handleSelect(chosen);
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
            <div
              ref={listRef}
              onWheel={(e) => e.stopPropagation()}
              onTouchMove={(e) => e.stopPropagation()}
              className="flex-1 min-h-0 overflow-y-auto overscroll-contain divide-y divide-[#F1F5F9] dark:divide-[#232C47]/60 pb-3"
            >
              {filteredAirlines.length === 0 ? (
                <div className="px-3.5 py-4 text-center text-[12px] text-[#64748B] dark:text-[#8E98B8]">
                  No matching airlines found
                </div>
              ) : (
                filteredAirlines.map((airline, idx) => {
                  const isHighlighted = idx === highlightedIndex;
                  const isSelected =
                    stripIata(value || '').toLowerCase() === airline.name.toLowerCase();
                  const meta = resolveAirlineBrandMeta(airline.name, masterAirlines);
                  const logoSrc = airline.logoUrl || airline.imageUrl;

                  return (
                    <button
                      key={airline.id}
                      type="button"
                      onMouseDown={(e) => {
                        e.preventDefault();
                        handleSelect(airline);
                      }}
                      onMouseEnter={() => setHighlightedIndex(idx)}
                      className={`w-full px-3 py-2 text-left flex items-center justify-between gap-2.5 text-[12.5px] transition-colors cursor-pointer ${
                        isHighlighted
                          ? 'bg-[#EEF2FF] dark:bg-[#1E2949] text-[#3730A3] dark:text-white'
                          : isSelected
                            ? 'bg-slate-50 dark:bg-white/[0.04] text-[#0F172A] dark:text-white'
                            : 'text-[#0F172A] dark:text-[#E2E8F0] hover:bg-slate-50 dark:hover:bg-white/[0.04]'
                      }`}
                    >
                      <div className="min-w-0 flex items-center gap-2.5">
                        {logoSrc && !brokenDropdownIds[airline.id] ? (
                          <span className="w-8 h-8 rounded-xl border border-slate-200/90 dark:border-slate-700/80 bg-white p-1 flex items-center justify-center shrink-0 overflow-hidden shadow-2xs">
                            <img
                              src={resolveCrmImageUrl(logoSrc) || logoSrc}
                              alt={airline.name}
                              onError={() =>
                                setBrokenDropdownIds((prev) =>
                                  prev[airline.id] ? prev : { ...prev, [airline.id]: true }
                                )
                              }
                              className="w-full h-full object-contain"
                            />
                          </span>
                        ) : (
                          <span
                            style={{ backgroundColor: meta.brandColor }}
                            className="w-8 h-8 rounded-xl text-white font-mono text-[10px] font-bold flex items-center justify-center shrink-0 shadow-2xs"
                          >
                            {meta.iataCode}
                          </span>
                        )}
                        <span className="font-semibold truncate">{airline.name}</span>
                      </div>

                      <span className="shrink-0 px-1.5 py-0.5 rounded bg-[#E0E7FF] dark:bg-[#232E52] text-[#4338CA] dark:text-[#A5B4FC] font-mono text-[10px] font-bold">
                        {meta.iataCode}
                      </span>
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
                    handleQuickAdd();
                  }}
                  className="w-full px-3 py-2 text-left flex items-center gap-2 text-[12px] font-semibold text-emerald-600 dark:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-950/30 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5 shrink-0" />
                  <span className="truncate">+ Add Airline &ldquo;{cleanDraft}&rdquo;</span>
                </button>
              </div>
            )}
          </div>,
          document.body
        )
      : null;

  return (
    <div ref={triggerRef} className={`relative ${className}`}>
      {activeMeta?.logoUrl && !inputLogoFailed ? (
        <span className="pointer-events-none absolute left-2 top-1/2 -translate-y-1/2 w-6 h-6 rounded-lg bg-white border border-slate-200/90 p-0.5 shadow-2xs flex items-center justify-center overflow-hidden">
          <img
            src={resolveCrmImageUrl(activeMeta.logoUrl) || activeMeta.logoUrl}
            alt={activeMeta.name}
            onError={() => setInputLogoFailed(true)}
            className="w-full h-full object-contain"
          />
        </span>
      ) : activeMeta && value.trim() ? (
        <span
          style={{ backgroundColor: activeMeta.brandColor }}
          className="pointer-events-none absolute left-2 top-1/2 -translate-y-1/2 w-6 h-6 rounded-lg text-white font-mono text-[8.5px] font-bold flex items-center justify-center shadow-2xs"
        >
          {activeMeta.iataCode}
        </span>
      ) : (
        <Plane
          className={`pointer-events-none absolute top-1/2 -translate-y-1/2 text-[#94A3B8] ${
            size === 'sm' ? 'left-2.5 w-3.5 h-3.5' : 'left-3 w-4 h-4'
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
        className={`w-full bg-white dark:bg-[#151B2E] border border-[#E2E8F0] dark:border-[#26304D] text-[#0F172A] dark:text-white placeholder:text-[#94A3B8] focus:outline-none focus:ring-2 focus:ring-[#5B46F6] pl-10 pr-11 ${
          size === 'sm' ? 'py-1.5 text-[12px] rounded-xl' : 'py-2 text-[13px] rounded-xl'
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
            title="Clear airline"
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
          title="Browse airlines"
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
