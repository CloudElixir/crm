import React, { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Car, ChevronDown, Plus, Sparkles, Users, X } from 'lucide-react';
import { useQuotation } from '@/context/QuotationContext';
import { MasterVehicle } from '@/types/quotation';
import {
  formatVehicleOptionLabel,
  getVehiclePhoto,
  resolveVehicleDisplayMeta,
  searchMasterVehicles,
  suggestVehicleForPax,
} from '@/data/masterVehicles';
import { handleImageFallbackError, resolveCrmImageUrl } from '@/utils/crmImageRegistry';

export interface VehicleSelectComboboxProps {
  value: string;
  paxCount?: number;
  onChange: (value: string) => void;
  onSelectVehicle: (vehicle: MasterVehicle, resolvedPhotoUrl: string) => void;
  placeholder?: string;
  className?: string;
  inputClassName?: string;
  disabled?: boolean;
  size?: 'sm' | 'md';
}

export const VehicleSelectCombobox: React.FC<VehicleSelectComboboxProps> = ({
  value,
  paxCount = 0,
  onChange,
  onSelectVehicle,
  placeholder = 'Search vehicle (e.g. Maruti Swift, Innova Crysta, Tempo)...',
  className = '',
  inputClassName = '',
  disabled = false,
  size = 'sm',
}) => {
  const { masterVehicles, addVehicle } = useQuotation();

  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState(value || '');
  const [isDirtyTyping, setIsDirtyTyping] = useState(false);
  const [typeFilter, setTypeFilter] = useState<string>('All types');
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

  const recommendedVehicle = useMemo(
    () => (paxCount > 0 ? suggestVehicleForPax(paxCount, masterVehicles) : undefined),
    [paxCount, masterVehicles]
  );

  const filteredVehicles = useMemo(
    () =>
      searchMasterVehicles(masterVehicles, {
        query: effectiveQuery,
        typeFilter,
        paxCount,
      }),
    [masterVehicles, effectiveQuery, typeFilter, paxCount]
  );

  const cleanDraft = resolveVehicleDisplayMeta(searchTerm, masterVehicles).vehicleName === 'Private AC Vehicle'
    ? searchTerm.trim()
    : searchTerm.trim();

  const hasExactMatch = useMemo(() => {
    const raw = searchTerm.trim().toLowerCase();
    if (!raw) return true;
    return masterVehicles.some(
      (v) =>
        v.name.trim().toLowerCase() === raw ||
        formatVehicleOptionLabel(v).toLowerCase() === raw
    );
  }, [searchTerm, masterVehicles]);

  const handleSelect = (vehicle: MasterVehicle) => {
    const resolvedPhoto = vehicle.imageUrl || getVehiclePhoto(vehicle.name, vehicle.type);
    setSearchTerm(vehicle.name);
    setIsDirtyTyping(false);
    setIsOpen(false);
    onChange(vehicle.name);
    onSelectVehicle(vehicle, resolvedPhoto);
  };

  const handleQuickCreateAndSelect = () => {
    const draftName = searchTerm.trim();
    if (!draftName) return;
    const guessedType = /(tempo|coach|bus)/i.test(draftName)
      ? 'Coach'
      : /(innova|crysta|suv|fortuner|ertiga)/i.test(draftName)
        ? 'SUV'
        : /(van|hiace)/i.test(draftName)
          ? 'Van'
          : 'Car';
    const guessedCap = guessedType === 'Coach' ? 12 : guessedType === 'SUV' ? 6 : 4;
    const resolvedPhoto = getVehiclePhoto(draftName, guessedType);

    const created = addVehicle({
      name: draftName,
      type: guessedType,
      capacity: Math.max(guessedCap, paxCount || guessedCap),
      description: `Private AC ${draftName} for transfers and sightseeing.`,
      imageUrl: resolvedPhoto,
    });
    setSearchTerm(created.name);
    setIsDirtyTyping(false);
    setIsOpen(false);
    onChange(created.name);
    onSelectVehicle(created, resolvedPhoto);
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
    if (filteredVehicles.length === 0) {
      if (e.key === 'Enter' && cleanDraft) {
        e.preventDefault();
        handleQuickCreateAndSelect();
      }
      return;
    }
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setHighlightedIndex((prev) => Math.min(prev + 1, filteredVehicles.length - 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setHighlightedIndex((prev) => Math.max(prev - 1, 0));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      const target = filteredVehicles[highlightedIndex];
      if (target) handleSelect(target);
    }
  };

  const matchedMeta = useMemo(
    () => (value?.trim() ? resolveVehicleDisplayMeta(value, masterVehicles).matched : undefined),
    [value, masterVehicles]
  );

  const paddingClass =
    size === 'sm' ? 'pl-7 pr-12 py-1 text-[12px]' : 'pl-8 pr-14 py-2 text-[13px]';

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
            {/* Scope & Category Filter Header */}
            <div className="shrink-0 px-3 py-2 bg-[#F8FAFC] dark:bg-[#111629] border-b border-[#E2E8F0] dark:border-[#232C47] flex flex-wrap items-center justify-between gap-2 text-[11px]">
              <span className="font-semibold text-[#475569] dark:text-[#94A3B8] truncate">
                {filteredVehicles.length} fleet vehicle{filteredVehicles.length === 1 ? '' : 's'}
                {paxCount > 0 ? ` · ${paxCount} Pax` : ''}
              </span>
              <div className="flex items-center gap-1">
                {['All types', 'Car', 'SUV', 'Coach'].map((t) => (
                  <button
                    key={t}
                    type="button"
                    onMouseDown={(e) => {
                      e.preventDefault();
                      setTypeFilter(t);
                      setHighlightedIndex(0);
                    }}
                    className={`px-2 py-0.5 rounded-md font-semibold transition cursor-pointer ${
                      typeFilter === t
                        ? 'bg-[#5B46F6] text-white'
                        : 'bg-[#EEF2FF] dark:bg-[#1E2548] text-[#4338CA] dark:text-[#A5B4FC] hover:bg-[#E0E7FF]'
                    }`}
                  >
                    {t === 'All types' ? 'All' : t}
                  </button>
                ))}
              </div>
            </div>

            <div
              onWheel={(e) => e.stopPropagation()}
              onTouchMove={(e) => e.stopPropagation()}
              className="flex-1 min-h-0 overflow-y-auto overscroll-contain divide-y divide-[#F1F5F9] dark:divide-[#232C47]/60 pb-3"
            >
              {filteredVehicles.length === 0 ? (
                <div className="px-3.5 py-4 text-center text-[12px] text-[#64748B] dark:text-[#8E98B8]">
                  No master vehicles match your search
                </div>
              ) : (
                filteredVehicles.map((vehicle, idx) => {
                  const isHighlighted = idx === highlightedIndex;
                  const isSelected =
                    matchedMeta?.id === vehicle.id ||
                    vehicle.name.trim().toLowerCase() === value.trim().toLowerCase();
                  const isRecommended = recommendedVehicle?.id === vehicle.id;
                  const thumb = resolveCrmImageUrl(vehicle.imageUrl) || getVehiclePhoto(vehicle.name, vehicle.type);

                  return (
                    <button
                      key={vehicle.id}
                      type="button"
                      onMouseDown={(e) => {
                        e.preventDefault();
                        handleSelect(vehicle);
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
                          alt={vehicle.name}
                          onError={(e) =>
                            handleImageFallbackError(
                              e,
                              getVehiclePhoto(vehicle.name, vehicle.type)
                            )
                          }
                          className="w-full h-full object-cover"
                        />
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-1.5">
                          <span className="text-[12.5px] font-bold text-[#0F172A] dark:text-white truncate">
                            {formatVehicleOptionLabel(vehicle)}
                          </span>
                          {isRecommended && (
                            <span className="shrink-0 inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 text-[9.5px] font-bold">
                              <Sparkles className="w-2.5 h-2.5" />
                              Best Fit
                            </span>
                          )}
                        </div>
                        <div className="flex items-center flex-wrap gap-2 text-[10.5px] text-[#64748B] dark:text-[#8E98B8] mt-0.5">
                          <span className="px-1.5 py-0.2 rounded bg-sky-50 dark:bg-sky-950/50 text-sky-700 dark:text-sky-300 font-semibold">
                            {vehicle.type}
                          </span>
                          <span className="inline-flex items-center gap-0.5 font-medium text-[#475569] dark:text-[#CBD5E1]">
                            <Users className="w-2.5 h-2.5 text-[#5B46F6]" />
                            Up to {vehicle.capacity} Pax
                          </span>
                        </div>
                        {vehicle.description && (
                          <p className="text-[10.5px] text-[#64748B] dark:text-[#8E98B8] line-clamp-1 mt-0.5">
                            {vehicle.description}
                          </p>
                        )}
                      </div>
                    </button>
                  );
                })
              )}
            </div>

            {!hasExactMatch && searchTerm.trim() && (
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
                  <span className="truncate">+ Add Vehicle &ldquo;{searchTerm.trim()}&rdquo;</span>
                </button>
              </div>
            )}
          </div>,
          document.body
        )
      : null;

  return (
    <div ref={triggerRef} className={`relative ${className}`}>
      <Car className="w-3.5 h-3.5 text-[#5B46F6] dark:text-[#818CF8] absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
      <input
        ref={inputRef}
        type="text"
        disabled={disabled}
        value={isOpen ? searchTerm : matchedMeta ? formatVehicleOptionLabel(matchedMeta) : value}
        onFocus={() => {
          setIsOpen(true);
          setSearchTerm(value || '');
          setIsDirtyTyping(false);
          setHighlightedIndex(0);
        }}
        onChange={(e) => {
          const val = e.target.value;
          setSearchTerm(val);
          setIsDirtyTyping(true);
          setHighlightedIndex(0);
          onChange(val);
          if (!isOpen) setIsOpen(true);
        }}
        onKeyDown={handleKeyDown}
        placeholder={placeholder}
        className={`w-full rounded-lg border border-[#E2E8F0] dark:border-[#26304D] bg-white dark:bg-[#111629] text-[#0F172A] dark:text-white placeholder:text-[#94A3B8] focus:outline-none focus:ring-2 focus:ring-[#5B46F6]/40 focus:border-[#5B46F6] ${paddingClass} ${inputClassName}`}
      />
      <div className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center gap-1">
        {value && !disabled && (
          <button
            type="button"
            tabIndex={-1}
            onMouseDown={(e) => {
              e.preventDefault();
              setSearchTerm('');
              setIsDirtyTyping(false);
              onChange('');
              setIsOpen(true);
              inputRef.current?.focus();
            }}
            className="text-[#94A3B8] hover:text-[#475569] dark:hover:text-white p-0.5 rounded cursor-pointer"
            title="Clear vehicle"
          >
            <X className="w-3 h-3" />
          </button>
        )}
        <button
          type="button"
          tabIndex={-1}
          disabled={disabled}
          onMouseDown={(e) => {
            e.preventDefault();
            if (disabled) return;
            setIsOpen((prev) => !prev);
            inputRef.current?.focus();
          }}
          className="text-[#94A3B8] hover:text-[#475569] dark:hover:text-white p-0.5 rounded cursor-pointer"
        >
          <ChevronDown className={`w-3.5 h-3.5 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
        </button>
      </div>
      {dropdownPortal}
    </div>
  );
};
