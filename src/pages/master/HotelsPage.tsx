import React, { useState, useMemo, useRef, useEffect } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import {
  Plus,
  Search,
  MapPin,
  Building2,
  Star,
  Crown,
  X,
  Pencil,
  Trash2,
  CheckCircle2,
  BedDouble,
  Utensils,
  Hotel,
  MoreHorizontal,
  ImagePlus,
  RotateCw,
  Bold,
  Italic,
  Underline,
  Strikethrough,
  Highlighter,
  Heading2,
  Heading3,
  List,
  ListOrdered,
  Quote,
  AlignLeft,
  AlignCenter,
  AlignRight,
  AlignJustify,
  Link as LinkIcon,
  Eraser,
  ExternalLink,
} from 'lucide-react';
import { useQuotation } from '@/context/QuotationContext';
import { MasterHotel, HotelRoomType, HotelMealPlan } from '@/types/quotation';
import { MasterEditDrawer } from '@/components/masters/MasterEditDrawer';
import { prepareUltraHdImageDataUrl } from '@/lib/imageUploadHd';
import { CitySelectCombobox } from '@/components/common/CitySelectCombobox';
import { INITIAL_MASTER_COUNTRIES } from '@/data/masterCities';
import {
  cleanHotelLocationText,
  cleanHotelName,
  findDuplicateMasterHotel,
  isExcludedHotelEntry,
  resolveHospitalityFallbackImage,
  sanitizeHotelImageUrl,
} from '@/data/masterHotels';
import { handleImageFallbackError, resolveCrmImageUrl } from '@/utils/crmImageRegistry';
import {
  doesCityBelongToDestination,
  filterCitiesStrictlyByDestination,
} from '@/data/masterDestinations';

export const HotelsPage: React.FC = () => {
  const { authUser, masterHotels, masterDestinations, masterCities, addHotel, updateHotel, deleteHotel } = useQuotation();
  const navigate = useNavigate();

  // Role Gate: Agency Admin Only -> redirect to /dashboard
  const isAdmin = authUser?.role === 'Agency Admin' || authUser?.role === 'Company Admin' || (authUser?.role as any) === 'admin';
  if (!isAdmin) {
    return <Navigate to="/dashboard" replace state={{ accessDenied: true }} />;
  }

  // Filter States
  const [searchQuery, setSearchQuery] = useState('');
  const [destFilter, setDestFilter] = useState('All destinations');
  const [cityFilter, setCityFilter] = useState('All cities');
  const [categoryFilter, setCategoryFilter] = useState('Any category');
  const [defaultOnlyFilter, setDefaultOnlyFilter] = useState(false);

  // Expanded Destinations state (Andaman Island expanded by default)
  const [expandedDests, setExpandedDests] = useState<Record<string, boolean>>({
    'Andaman Island': true,
  });

  // Action Menu state
  const [openActionMenuId, setOpenActionMenuId] = useState<string | null>(null);

  // Drawer State
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [drawerMode, setDrawerMode] = useState<'add' | 'edit'>('add');
  const [editingHotel, setEditingHotel] = useState<MasterHotel | null>(null);

  // Form Fields
  const [formDest, setFormDest] = useState('Andaman Island');
  const [formCity, setFormCity] = useState('Havelock Island');
  const [formName, setFormName] = useState('');
  const [formStarCategory, setFormStarCategory] = useState<number>(3);
  const [formRating, setFormRating] = useState<number>(3.2);
  const [formReviewLink, setFormReviewLink] = useState('');
  const [formIsDefault, setFormIsDefault] = useState(false);
  const [formAddress, setFormAddress] = useState('');
  const [formImageUrl, setFormImageUrl] = useState('');
  const [formDescription, setFormDescription] = useState('');
  const [formAmenities, setFormAmenities] = useState('');
  const [formRoomTypesList, setFormRoomTypesList] = useState<HotelRoomType[]>([]);
  const [formMealPlansList, setFormMealPlansList] = useState<HotelMealPlan[]>([]);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const descTextareaRef = useRef<HTMLTextAreaElement>(null);
  const amenitiesTextareaRef = useRef<HTMLTextAreaElement>(null);

  // Delete State
  const [deleteTarget, setDeleteTarget] = useState<MasterHotel | null>(null);

  // Toast
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  // Close open action menu on outside click
  useEffect(() => {
    const handleOutsideClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      if (!target.closest('.hotel-action-menu-container')) {
        setOpenActionMenuId(null);
      }
    };
    document.addEventListener('click', handleOutsideClick);
    return () => document.removeEventListener('click', handleOutsideClick);
  }, []);

  // Filter dropdown options
  const destinationOptions = useMemo(() => {
    const list = Array.from(new Set(masterHotels.map((h) => h.destination))).sort();
    return ['All destinations', ...list];
  }, [masterHotels]);

  const cityOptions = useMemo(() => {
    let filtered = masterHotels;
    if (destFilter !== 'All destinations') {
      filtered = filtered.filter((h) => h.destination === destFilter);
    }
    const list = Array.from(new Set(filtered.map((h) => h.city))).sort();
    return ['All cities', ...list];
  }, [masterHotels, destFilter]);

  // Live catalog KPIs & filtered totals
  const catalogStats = useMemo(() => {
    const totalHotels = masterHotels.length;
    const totalDestinations = new Set(masterHotels.map((h) => h.destination).filter(Boolean)).size;
    const totalCities = new Set(masterHotels.map((h) => h.city).filter(Boolean)).size;
    const avgRating =
      totalHotels > 0
        ? (
            masterHotels.reduce((acc, h) => acc + (Number(h.rating) || 0), 0) / totalHotels
          ).toFixed(1)
        : '0.0';
    const defaultCount = masterHotels.filter((h) => h.isDefault).length;
    return {
      totalHotels,
      totalDestinations,
      totalCities,
      avgRating,
      defaultCount,
    };
  }, [masterHotels]);

  // Group hotels by Destination -> City
  const destinationGroups = useMemo(() => {
    interface CityGroup {
      city: string;
      hotels: MasterHotel[];
      defaultCount: number;
    }

    interface DestGroup {
      destination: string;
      citiesMap: Map<string, CityGroup>;
      totalHotels: number;
      defaultCount: number;
    }

    const destMap = new Map<string, DestGroup>();

    masterHotels.forEach((hotel) => {
      // Filters
      if (destFilter !== 'All destinations' && hotel.destination !== destFilter) return;
      if (cityFilter !== 'All cities' && hotel.city !== cityFilter) return;
      if (defaultOnlyFilter && !hotel.isDefault) return;
      if (categoryFilter !== 'Any category') {
        const starMatch = hotel.starCategory
          ? `${hotel.starCategory} Star` === categoryFilter
          : hotel.category?.includes(categoryFilter.replace(' Star', ''));
        if (!starMatch) return;
      }
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchName = hotel.name.toLowerCase().includes(q);
        const matchDest = hotel.destination.toLowerCase().includes(q);
        const matchCity = hotel.city.toLowerCase().includes(q);
        if (!matchName && !matchDest && !matchCity) return;
      }

      if (!destMap.has(hotel.destination)) {
        destMap.set(hotel.destination, {
          destination: hotel.destination,
          citiesMap: new Map(),
          totalHotels: 0,
          defaultCount: 0,
        });
      }

      const destGroup = destMap.get(hotel.destination)!;
      destGroup.totalHotels += 1;
      if (hotel.isDefault) destGroup.defaultCount += 1;

      if (!destGroup.citiesMap.has(hotel.city)) {
        destGroup.citiesMap.set(hotel.city, {
          city: hotel.city,
          hotels: [],
          defaultCount: 0,
        });
      }

      const cityGroup = destGroup.citiesMap.get(hotel.city)!;
      cityGroup.hotels.push(hotel);
      if (hotel.isDefault) cityGroup.defaultCount += 1;
    });

    return Array.from(destMap.values())
      .sort((a, b) => a.destination.localeCompare(b.destination))
      .map((dg) => ({
        ...dg,
        citiesList: Array.from(dg.citiesMap.values())
          .sort((a, b) => a.city.localeCompare(b.city))
          .map((cg) => ({
            ...cg,
            hotels: [...cg.hotels].sort((a, b) => {
              const defDiff = (b.isDefault ? 1 : 0) - (a.isDefault ? 1 : 0);
              if (defDiff !== 0) return defDiff;
              const starDiff = (b.starCategory || 3) - (a.starCategory || 3);
              if (starDiff !== 0) return starDiff;
              return a.name.localeCompare(b.name);
            }),
          })),
      }));
  }, [masterHotels, destFilter, cityFilter, categoryFilter, defaultOnlyFilter, searchQuery]);

  const filteredHotelsCount = useMemo(
    () => destinationGroups.reduce((acc, grp) => acc + grp.totalHotels, 0),
    [destinationGroups]
  );

  const hasActiveFilter =
    searchQuery.trim().length > 0 ||
    destFilter !== 'All destinations' ||
    cityFilter !== 'All cities' ||
    categoryFilter !== 'Any category' ||
    defaultOnlyFilter;

  const allExpanded = useMemo(() => {
    return (
      destinationGroups.length > 0 &&
      destinationGroups.every((g) => expandedDests[g.destination])
    );
  }, [destinationGroups, expandedDests]);

  const toggleExpandAll = () => {
    if (allExpanded) {
      setExpandedDests({});
    } else {
      const next: Record<string, boolean> = {};
      destinationGroups.forEach((g) => {
        next[g.destination] = true;
      });
      setExpandedDests(next);
    }
  };

  const toggleDestination = (dest: string) => {
    setExpandedDests((prev) => ({
      ...prev,
      [dest]: !prev[dest],
    }));
  };

  // Open Drawer in Add mode
  const handleOpenAdd = (destName?: string, cityName?: string) => {
    setDrawerMode('add');
    setEditingHotel(null);
    const targetDest = destName || (masterDestinations[0]?.name || 'Andaman Island');
    setFormDest(targetDest);
    setFormCity(cityName || 'Havelock Island');
    setFormName('');
    setFormStarCategory(3);
    setFormRating(3.5);
    setFormReviewLink('');
    setFormIsDefault(false);
    setFormAddress('');
    setFormImageUrl('');
    setFormDescription('');
    setFormAmenities('');
    setFormRoomTypesList([
      { id: `rm-${Date.now()}-1`, name: 'Deluxe Room', price: 3500, description: 'Comfortable air-conditioned deluxe room' },
    ]);
    setFormMealPlansList([]);
    setIsDrawerOpen(true);
  };

  // Open Drawer in Edit mode
  const handleOpenEdit = (hotel: MasterHotel) => {
    setDrawerMode('edit');
    setEditingHotel(hotel);
    setFormDest(hotel.destination);
    setFormCity(hotel.city);
    setFormName(hotel.name);
    setFormStarCategory(hotel.starCategory || 3);
    setFormRating(hotel.rating || 3.5);
    setFormReviewLink(hotel.reviewLink || '');
    setFormIsDefault(!!hotel.isDefault);
    setFormAddress(hotel.address || '');
    setFormImageUrl(hotel.imageUrl || '');
    setFormDescription(hotel.description || '');
    setFormAmenities(hotel.amenities || '');

    // Setup Room types list
    if (hotel.roomTypesList && hotel.roomTypesList.length > 0) {
      setFormRoomTypesList([...hotel.roomTypesList]);
    } else if (hotel.roomTypes && hotel.roomTypes.length > 0) {
      setFormRoomTypesList(
        hotel.roomTypes.map((r, i) => ({
          id: `rm-${Date.now()}-${i}`,
          name: r,
          price: 3500 + i * 1500,
          description: `Comfortable ${r} with attached bath and amenities`,
        }))
      );
    } else {
      setFormRoomTypesList([]);
    }

    // Setup Meal plans list
    if (hotel.mealPlansList && hotel.mealPlansList.length > 0) {
      setFormMealPlansList([...hotel.mealPlansList]);
    } else if (hotel.mealPlans && hotel.mealPlans.length > 0) {
      setFormMealPlansList(
        hotel.mealPlans.map((m, i) => ({
          id: `mp-${Date.now()}-${i}`,
          name: m,
          price: m === 'CP' ? 800 : m === 'MAP' ? 1800 : 2500,
          description: `${m} meal plan`,
        }))
      );
    } else {
      setFormMealPlansList([]);
    }

    setIsDrawerOpen(true);
    setOpenActionMenuId(null);
  };

  // Toggle Default Hotel
  const handleToggleDefault = (hotel: MasterHotel) => {
    const nextStatus = !hotel.isDefault;
    updateHotel(hotel.id, { isDefault: nextStatus });
    showToast(`Hotel "${hotel.name}" ${nextStatus ? 'set as default' : 'removed from default'} for ${hotel.city}`);
    setOpenActionMenuId(null);
  };

  // Image Upload Handler
  const handleImageFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 10 * 1024 * 1024) {
        alert('File size exceeds 10 MB. Please upload a smaller image.');
        return;
      }
      void prepareUltraHdImageDataUrl(file).then((dataUrl) => {
        setFormImageUrl(dataUrl);
      });
    }
  };

  // Room Types handlers
  const handleAddRoomType = () => {
    setFormRoomTypesList((prev) => [
      ...prev,
      {
        id: `rm-${Date.now()}-${prev.length}`,
        name: 'Deluxe Room',
        price: 3500,
        description: '',
      },
    ]);
  };

  const handleUpdateRoomType = (id: string, updates: Partial<HotelRoomType>) => {
    setFormRoomTypesList((prev) => prev.map((rm) => (rm.id === id ? { ...rm, ...updates } : rm)));
  };

  const handleDeleteRoomType = (id: string) => {
    setFormRoomTypesList((prev) => prev.filter((rm) => rm.id !== id));
  };

  // Meal Plans handlers
  const handleAddMealPlan = () => {
    setFormMealPlansList((prev) => [
      ...prev,
      {
        id: `mp-${Date.now()}-${prev.length}`,
        name: 'CP (Bed & Breakfast)',
        price: 800,
        description: 'Daily buffet breakfast',
      },
    ]);
  };

  const handleUpdateMealPlan = (id: string, updates: Partial<HotelMealPlan>) => {
    setFormMealPlansList((prev) => prev.map((mp) => (mp.id === id ? { ...mp, ...updates } : mp)));
  };

  const handleDeleteMealPlan = (id: string) => {
    setFormMealPlansList((prev) => prev.filter((mp) => mp.id !== id));
  };

  // Textarea formatting helper
  const applyToolbarFormat = (
    ref: React.RefObject<HTMLTextAreaElement>,
    setter: React.Dispatch<React.SetStateAction<string>>,
    prefix: string,
    suffix: string = ''
  ) => {
    const textarea = ref.current;
    if (!textarea) return;

    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const currentVal = textarea.value || '';
    const selectedText = currentVal.substring(start, end);

    let replacement = '';
    if (selectedText) {
      replacement = `${prefix}${selectedText}${suffix}`;
    } else {
      replacement = `${prefix}${suffix}`;
    }

    const newVal = currentVal.substring(0, start) + replacement + currentVal.substring(end);
    setter(newVal);

    setTimeout(() => {
      textarea.focus();
      textarea.setSelectionRange(start + prefix.length, start + replacement.length - suffix.length);
    }, 0);
  };

  // Form Submit Handler
  const handleSaveHotel = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanedName = cleanHotelName(formName);
    const cleanedDest = cleanHotelLocationText(formDest);
    const cleanedCity = cleanHotelLocationText(formCity);
    if (!cleanedName || !cleanedDest || !cleanedCity) return;

    if (isExcludedHotelEntry({ name: cleanedName })) {
      showToast('"By your own" is excluded from Master Hotels');
      return;
    }

    const resolvedFormImage = sanitizeHotelImageUrl(formImageUrl, {
      hotelName: cleanedName,
      city: cleanedCity,
      destination: cleanedDest,
      starCategory: formStarCategory,
    });

    const payload = {
      name: cleanedName,
      destination: cleanedDest,
      city: cleanedCity,
      starCategory: formStarCategory,
      category: `${formStarCategory} Star`,
      rating: Number(formRating) || 3.5,
      reviewLink: formReviewLink.trim() || undefined,
      isDefault: formIsDefault,
      address: formAddress.trim() || undefined,
      imageUrl: resolvedFormImage,
      imagePath: resolvedFormImage,
      description: formDescription.trim() || undefined,
      amenities: formAmenities.trim() || undefined,
      roomTypes: formRoomTypesList.map((r) => r.name),
      mealPlans: formMealPlansList.map((m) => m.name),
      roomTypesList: formRoomTypesList,
      mealPlansList: formMealPlansList,
    };

    if (drawerMode === 'add') {
      const dup = findDuplicateMasterHotel({ name: cleanedName, city: cleanedCity }, masterHotels);
      addHotel(payload);
      showToast(
        dup
          ? `Merged with existing hotel "${cleanedName}" in ${cleanedCity}`
          : `Hotel "${cleanedName}" created successfully`
      );
    } else if (editingHotel) {
      updateHotel(editingHotel.id, payload);
      showToast(`Hotel "${cleanedName}" updated successfully`);
    }

    setIsDrawerOpen(false);
  };

  // Delete Confirm
  const handleDeleteConfirm = () => {
    if (!deleteTarget) return;
    deleteHotel(deleteTarget.id);
    showToast(`Hotel "${deleteTarget.name}" deleted`);
    setDeleteTarget(null);
  };

  return (
    <div className="bg-[#F4F6FB] dark:bg-[#0E1324] min-h-[calc(100vh-56px)] p-6 space-y-5 text-left">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed top-5 right-5 z-50 bg-[#0F172A] text-white px-4 py-2.5 rounded-xl shadow-lg text-[13px] font-medium flex items-center gap-2 animate-in slide-in-from-top-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Header Row */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-[22px] font-bold text-[#0F172A] dark:text-white">
            Hotels
          </h1>
          <p className="text-[13px] text-[#64748B] dark:text-[#8E98B8] mt-0.5">
            Hotels by destination and city, with room types and meal plans.
          </p>
        </div>

        <button
          type="button"
          onClick={() => handleOpenAdd()}
          className="bg-[#5B46F6] hover:bg-[#4F46E5] text-white rounded-full px-5 py-2 text-[13px] font-semibold inline-flex items-center gap-1.5 shadow-xs cursor-pointer transition"
        >
          <Plus className="w-4 h-4" />
          <span>Add hotel</span>
        </button>
      </div>

      {/* 4 KPI Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Hotels */}
        <div className="bg-white dark:bg-[#151B2E] rounded-2xl border border-[#E2E8F0] dark:border-[#232C47] p-4 flex items-center gap-3.5 shadow-2xs">
          <span className="w-1 h-9 rounded-full bg-[#5B46F6] shrink-0" />
          <div>
            <span className="text-[12px] text-[#64748B] dark:text-[#8E98B8] font-medium block">
              Total hotels
            </span>
            <span className="text-[22px] font-bold text-[#0F172A] dark:text-white leading-tight block mt-0.5">
              {catalogStats.totalHotels}
            </span>
          </div>
        </div>

        {/* Destinations */}
        <div className="bg-white dark:bg-[#151B2E] rounded-2xl border border-[#E2E8F0] dark:border-[#232C47] p-4 flex items-center gap-3.5 shadow-2xs">
          <span className="w-1 h-9 rounded-full bg-[#0EA5E9] shrink-0" />
          <div>
            <span className="text-[12px] text-[#64748B] dark:text-[#8E98B8] font-medium block">
              Destinations
            </span>
            <span className="text-[22px] font-bold text-[#0F172A] dark:text-white leading-tight block mt-0.5">
              {catalogStats.totalDestinations}
            </span>
          </div>
        </div>

        {/* Cities */}
        <div className="bg-white dark:bg-[#151B2E] rounded-2xl border border-[#E2E8F0] dark:border-[#232C47] p-4 flex items-center gap-3.5 shadow-2xs">
          <span className="w-1 h-9 rounded-full bg-[#10B981] shrink-0" />
          <div>
            <span className="text-[12px] text-[#64748B] dark:text-[#8E98B8] font-medium block">
              Cities
            </span>
            <span className="text-[22px] font-bold text-[#0F172A] dark:text-white leading-tight block mt-0.5">
              {catalogStats.totalCities}
            </span>
          </div>
        </div>

        {/* Avg rating */}
        <div className="bg-white dark:bg-[#151B2E] rounded-2xl border border-[#E2E8F0] dark:border-[#232C47] p-4 flex items-center gap-3.5 shadow-2xs">
          <span className="w-1 h-9 rounded-full bg-[#F59E0B] shrink-0" />
          <div>
            <span className="text-[12px] text-[#64748B] dark:text-[#8E98B8] font-medium block">
              Avg rating
            </span>
            <span className="text-[22px] font-bold text-[#0F172A] dark:text-white leading-tight block mt-0.5">
              {catalogStats.avgRating}
            </span>
          </div>
        </div>
      </div>

      {/* Filter & Expand/Collapse Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5">
          {/* Search Box */}
          <div className="w-full sm:w-[240px] bg-white dark:bg-[#151B2E] border border-[#E2E8F0] dark:border-[#232C47] rounded-xl px-3.5 py-2 flex items-center gap-2 shadow-xs">
            <Search className="w-4 h-4 text-[#94A3B8] shrink-0" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search hotel, city or destination"
              className="bg-transparent text-[13px] text-[#0F172A] dark:text-white placeholder:text-[#94A3B8] dark:placeholder:text-[#64748B] focus:outline-hidden w-full"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="text-[#94A3B8] hover:text-[#0F172A] dark:hover:text-white"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Destination Dropdown */}
          <select
            value={destFilter}
            onChange={(e) => {
              setDestFilter(e.target.value);
              setCityFilter('All cities');
            }}
            className="bg-white dark:bg-[#151B2E] border border-[#E2E8F0] dark:border-[#232C47] rounded-xl px-3.5 py-2 text-[13px] text-[#334155] dark:text-[#CBD5E1] min-w-[150px] shadow-xs focus:outline-hidden cursor-pointer"
          >
            {destinationOptions.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>

          {/* City Dropdown */}
          <select
            value={cityFilter}
            onChange={(e) => setCityFilter(e.target.value)}
            className="bg-white dark:bg-[#151B2E] border border-[#E2E8F0] dark:border-[#232C47] rounded-xl px-3.5 py-2 text-[13px] text-[#334155] dark:text-[#CBD5E1] min-w-[140px] shadow-xs focus:outline-hidden cursor-pointer"
          >
            {cityOptions.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>

          {/* Category Dropdown */}
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="bg-white dark:bg-[#151B2E] border border-[#E2E8F0] dark:border-[#232C47] rounded-xl px-3.5 py-2 text-[13px] text-[#334155] dark:text-[#CBD5E1] min-w-[130px] shadow-xs focus:outline-hidden cursor-pointer"
          >
            <option value="Any category">Any category</option>
            <option value="1 Star">1 Star</option>
            <option value="2 Star">2 Star</option>
            <option value="3 Star">3 Star</option>
            <option value="4 Star">4 Star</option>
            <option value="5 Star">5 Star</option>
          </select>

          {/* Default Recommended Toggle */}
          <button
            type="button"
            onClick={() => setDefaultOnlyFilter((prev) => !prev)}
            className={`border rounded-xl px-3.5 py-2 text-[12.5px] font-semibold inline-flex items-center gap-1.5 shadow-xs transition cursor-pointer ${
              defaultOnlyFilter
                ? 'bg-[#FEF3C7] dark:bg-[#78350F]/40 border-[#F59E0B] text-[#B45309] dark:text-[#FBBF24]'
                : 'bg-white dark:bg-[#151B2E] border-[#E2E8F0] dark:border-[#232C47] text-[#334155] dark:text-[#CBD5E1] hover:bg-slate-50 dark:hover:bg-[#1E2640]'
            }`}
          >
            <Crown className={`w-3.5 h-3.5 ${defaultOnlyFilter ? 'text-[#D97706]' : 'text-[#94A3B8]'}`} />
            <span>Default Recommended ({catalogStats.defaultCount})</span>
          </button>
        </div>

        {/* Right Summary & Expand/Collapse All Button */}
        <div className="flex items-center gap-3">
          <span className="text-[12.5px] text-[#64748B] dark:text-[#8E98B8]">
            {filteredHotelsCount} hotels · {destinationGroups.length} destinations
          </span>
          <button
            type="button"
            onClick={toggleExpandAll}
            className="bg-white dark:bg-[#151B2E] border border-[#E2E8F0] dark:border-[#232C47] rounded-xl px-3.5 py-2 text-[12.5px] font-semibold text-[#0F172A] dark:text-white inline-flex items-center gap-1.5 shadow-2xs hover:bg-slate-50 dark:hover:bg-[#1E2640] transition cursor-pointer"
          >
            <span>↕</span>
            <span>{allExpanded ? 'Collapse all' : 'Expand all'}</span>
          </button>
        </div>
      </div>

      {/* Hierarchical Destination Accordion List */}
      <div className="space-y-4">
        {destinationGroups.length === 0 ? (
          <div className="bg-white dark:bg-[#151B2E] rounded-2xl border border-[#E2E8F0] dark:border-[#232C47] py-14 text-center text-[#64748B] dark:text-[#8E98B8]">
            <Hotel className="w-10 h-10 mx-auto text-[#94A3B8] mb-2 opacity-50" />
            <p className="text-[14px] font-medium">No hotels found matching your filters</p>
          </div>
        ) : (
          destinationGroups.map((grp) => {
            const isExpanded = hasActiveFilter || !!expandedDests[grp.destination];
            const cityCount = grp.citiesList.length;

            return (
              <div
                key={grp.destination}
                className={`bg-white dark:bg-[#151B2E] rounded-2xl border transition shadow-2xs overflow-hidden ${
                  isExpanded
                    ? 'border-[#5B46F6]/50 ring-1 ring-[#5B46F6]'
                    : 'border-[#E2E8F0] dark:border-[#232C47]'
                }`}
              >
                {/* Destination Accordion Header */}
                <div
                  onClick={() => toggleDestination(grp.destination)}
                  className="px-5 py-3.5 flex flex-wrap items-center justify-between gap-3 cursor-pointer hover:bg-slate-50/70 dark:hover:bg-white/[0.02] transition"
                >
                  {/* Left info */}
                  <div className="flex items-center gap-3.5 min-w-0">
                    <button
                      type="button"
                      className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-[14px] shrink-0 transition ${
                        isExpanded
                          ? 'bg-[#5B46F6] text-white shadow-xs'
                          : 'bg-[#EEF2FF] dark:bg-[#1E2548] text-[#5B46F6] dark:text-[#818CF8]'
                      }`}
                    >
                      {isExpanded ? '−' : '+'}
                    </button>

                    <div className="w-8 h-8 rounded-xl bg-[#EEF2FF] dark:bg-[#1E2548] text-[#5B46F6] dark:text-[#818CF8] flex items-center justify-center shrink-0">
                      <MapPin className="w-4 h-4" />
                    </div>

                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-[15px] font-bold text-[#0F172A] dark:text-white truncate">
                          {grp.destination}
                        </span>
                        {grp.defaultCount > 0 && (
                          <span className="bg-[#ECFDF5] dark:bg-[#064E3B]/40 text-[#059669] dark:text-[#34D399] rounded-full px-2.5 py-0.5 text-[11px] font-semibold inline-flex items-center gap-1">
                            <span>👑</span>
                            <span>{grp.defaultCount} default</span>
                          </span>
                        )}
                      </div>
                      <span className="text-[12px] text-[#64748B] dark:text-[#8E98B8] block">
                        {grp.totalHotels} hotels ({cityCount} {cityCount === 1 ? 'city' : 'cities'})
                      </span>
                    </div>
                  </div>

                  {/* Right Actions */}
                  <div
                    className="flex items-center gap-3 shrink-0"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <button
                      type="button"
                      onClick={() => handleOpenAdd(grp.destination)}
                      className="border border-[#E2E8F0] dark:border-[#26304D] hover:border-[#5B46F6] text-[#0F172A] dark:text-white rounded-full px-3.5 py-1.5 text-[12px] font-semibold bg-white dark:bg-[#151B2E] inline-flex items-center gap-1 cursor-pointer transition shadow-2xs hover:bg-slate-50 dark:hover:bg-[#1E2640]"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Add hotel</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => navigate('/master-data/destinations')}
                      className="text-[12.5px] font-medium text-[#475569] dark:text-[#94A3B8] hover:text-[#5B46F6] dark:hover:text-[#818CF8] inline-flex items-center gap-1 cursor-pointer"
                    >
                      <span>👁</span>
                      <span>View destination</span>
                    </button>
                  </div>
                </div>

                {/* Expanded Destination Content: Table & City Sub-Groups */}
                {isExpanded && (
                  <div className="border-t border-[#F1F5F9] dark:border-[#232C47]">
                    {/* Indigo Gradient Table Header */}
                    <div className="bg-gradient-to-r from-[#5B46F6] to-[#6366F1] px-6 py-2.5 grid grid-cols-12 gap-3 text-[11px] font-bold uppercase tracking-wider text-white items-center min-w-[760px]">
                      <div className="col-span-6">HOTEL</div>
                      <div className="col-span-2">CATEGORY</div>
                      <div className="col-span-1">RATING</div>
                      <div className="col-span-1">ROOMS</div>
                      <div className="col-span-1">MEALS</div>
                      <div className="col-span-1 text-right">ACTIONS</div>
                    </div>

                    {/* City Sub-groups */}
                    <div>
                      {grp.citiesList.map((cityGroup) => (
                        <div key={cityGroup.city} className="border-b border-[#F1F5F9] dark:border-[#232C47] last:border-b-0">
                          {/* City Sub-Header Strip */}
                          <div className="bg-[#F0F9FF]/70 dark:bg-[#111629] px-6 py-2.5 border-b border-[#E2E8F0] dark:border-[#232C47] flex items-center justify-between min-w-[760px]">
                            <div className="flex items-center gap-2.5">
                              <Building2 className="w-4 h-4 text-[#5B46F6]" />
                              <span className="text-[13px] font-bold text-[#0F172A] dark:text-white">
                                {cityGroup.city}
                              </span>
                              <span className="w-5 h-5 rounded-full bg-[#EEF2FF] dark:bg-[#1E2548] text-[#5B46F6] text-[11px] font-bold flex items-center justify-center">
                                {cityGroup.hotels.length}
                              </span>
                              {cityGroup.defaultCount > 0 && (
                                <span className="bg-[#ECFDF5] dark:bg-[#064E3B]/40 text-[#059669] dark:text-[#34D399] rounded-full px-2 py-0.5 text-[10.5px] font-semibold inline-flex items-center gap-1">
                                  <span>☆</span>
                                  <span>{cityGroup.defaultCount} default</span>
                                </span>
                              )}
                            </div>

                            <button
                              type="button"
                              onClick={() => handleOpenAdd(grp.destination, cityGroup.city)}
                              className="text-[12px] font-semibold text-[#5B46F6] hover:underline cursor-pointer"
                            >
                              + Add hotel
                            </button>
                          </div>

                          {/* Hotel Rows */}
                          <div className="divide-y divide-[#F1F5F9] dark:divide-[#232C47]">
                            {cityGroup.hotels.map((hotel) => {
                              const starCount = hotel.starCategory || 3;
                              const roomsCount = hotel.roomTypesList?.length || hotel.roomTypes?.length || 0;
                              const mealsCount = hotel.mealPlansList?.length || hotel.mealPlans?.length || 0;

                              return (
                                <div
                                  key={hotel.id}
                                  className="px-6 py-3.5 grid grid-cols-12 gap-3 min-w-[760px] items-center hover:bg-slate-50/70 dark:hover:bg-white/[0.02] transition-colors"
                                >
                                  {/* HOTEL */}
                                  <div className="col-span-6 flex items-center gap-3 min-w-0">
                                    <div className="w-10 h-10 rounded-xl overflow-hidden border border-[#E2E8F0] dark:border-[#232C47] bg-[#EEF2FF] dark:bg-[#1E2548] shrink-0">
                                      <img
                                        src={sanitizeHotelImageUrl(
                                          hotel.imageUrl ?? hotel.imagePath,
                                          {
                                            hotelName: hotel.name,
                                            city: hotel.city,
                                            destination: hotel.destination,
                                            starCategory: hotel.starCategory,
                                          }
                                        )}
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
                                    <div className="min-w-0 flex items-center gap-2">
                                      <span className="text-[13.5px] font-bold text-[#0F172A] dark:text-white truncate">
                                        {hotel.name}
                                      </span>
                                      {hotel.isDefault && (
                                        <span className="bg-[#FEF3C7] dark:bg-[#78350F]/40 text-[#D97706] dark:text-[#FBBF24] rounded-full px-2 py-0.5 text-[10.5px] font-semibold inline-flex items-center gap-1 shrink-0">
                                          <span>👑</span>
                                          <span>Default</span>
                                        </span>
                                      )}
                                    </div>
                                  </div>

                                  {/* CATEGORY (5 Stars row) */}
                                  <div className="col-span-2 flex items-center gap-0.5">
                                    {[1, 2, 3, 4, 5].map((starIdx) => (
                                      <Star
                                        key={starIdx}
                                        className={`w-3.5 h-3.5 ${
                                          starIdx <= starCount
                                            ? 'text-[#F59E0B] fill-[#F59E0B]'
                                            : 'text-[#CBD5E1] dark:text-[#334155]'
                                        }`}
                                      />
                                    ))}
                                  </div>

                                  {/* RATING */}
                                  <div className="col-span-1 font-bold text-[12.5px] text-[#0F172A] dark:text-white">
                                    {hotel.rating.toFixed(1)}/5
                                  </div>

                                  {/* ROOMS */}
                                  <div className="col-span-1 flex items-center gap-1.5 text-[12.5px] text-[#475569] dark:text-[#94A3B8]">
                                    <BedDouble className="w-3.5 h-3.5 text-[#94A3B8] shrink-0" />
                                    <span>{roomsCount}</span>
                                  </div>

                                  {/* MEALS */}
                                  <div className="col-span-1 flex items-center gap-1.5 text-[12.5px] text-[#475569] dark:text-[#94A3B8]">
                                    <Utensils className="w-3.5 h-3.5 text-[#94A3B8] shrink-0" />
                                    <span>{mealsCount}</span>
                                  </div>

                                  {/* ACTIONS Dropdown */}
                                  <div className="col-span-1 flex items-center justify-end relative hotel-action-menu-container">
                                    <button
                                      type="button"
                                      onClick={() => setOpenActionMenuId(openActionMenuId === hotel.id ? null : hotel.id)}
                                      className="w-7 h-7 rounded-lg hover:bg-slate-100 dark:hover:bg-[#1E2548] flex items-center justify-center text-[#64748B] hover:text-[#0F172A] dark:hover:text-white transition cursor-pointer"
                                      title="Actions"
                                    >
                                      <MoreHorizontal className="w-4 h-4" />
                                    </button>

                                    {/* Action Popup Dropdown */}
                                    {openActionMenuId === hotel.id && (
                                      <div className="absolute right-0 top-full mt-1 w-44 bg-white dark:bg-[#161C30] border border-[#E2E8F0] dark:border-[#26304D] rounded-xl shadow-xl z-30 py-1.5 animate-in fade-in zoom-in-95 duration-100">
                                        <button
                                          type="button"
                                          onClick={() => handleOpenEdit(hotel)}
                                          className="w-full px-3.5 py-1.5 text-[12.5px] text-[#0F172A] dark:text-white hover:bg-[#EEF2FF] dark:hover:bg-[#1E2548] flex items-center gap-2 cursor-pointer transition text-left"
                                        >
                                          <Pencil className="w-3.5 h-3.5 text-[#5B46F6]" />
                                          <span>Edit hotel</span>
                                        </button>

                                        <button
                                          type="button"
                                          onClick={() => handleToggleDefault(hotel)}
                                          className="w-full px-3.5 py-1.5 text-[12.5px] text-[#0F172A] dark:text-white hover:bg-[#EEF2FF] dark:hover:bg-[#1E2548] flex items-center gap-2 cursor-pointer transition text-left"
                                        >
                                          <Crown className="w-3.5 h-3.5 text-[#F59E0B]" />
                                          <span>{hotel.isDefault ? 'Remove Default' : 'Set as Default'}</span>
                                        </button>

                                        <div className="h-px bg-[#F1F5F9] dark:bg-[#232C47] my-1" />

                                        <button
                                          type="button"
                                          onClick={() => {
                                            setDeleteTarget(hotel);
                                            setOpenActionMenuId(null);
                                          }}
                                          className="w-full px-3.5 py-1.5 text-[12.5px] text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 flex items-center gap-2 cursor-pointer transition text-left"
                                        >
                                          <Trash2 className="w-3.5 h-3.5 text-rose-600" />
                                          <span>Delete</span>
                                        </button>
                                      </div>
                                    )}
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>

      {/* Full Edit / Add Hotel Slide-Over Drawer */}
      <MasterEditDrawer
        isOpen={isDrawerOpen}
        onClose={() => setIsDrawerOpen(false)}
        title={drawerMode === 'edit' ? 'Edit hotel' : 'Add hotel'}
        subtitle="Hotel details, room types and meal plans used when building quotations."
        onSubmit={handleSaveHotel}
        submitLabel={drawerMode === 'edit' ? 'Update' : 'Save'}
        maxWidth="max-w-[540px]"
      >
        <div className="space-y-5 text-left">
          {/* Row 1: Destination & City Dropdowns */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-[12.5px] font-semibold text-[#1E293B] dark:text-[#E2E8F0] mb-1.5">
                Destination <span className="text-red-500">*</span>
              </label>
              <select
                value={formDest}
                onChange={(e) => {
                  const newDest = e.target.value;
                  setFormDest(newDest);
                  if (
                    formCity &&
                    doesCityBelongToDestination(
                      formCity,
                      newDest,
                      masterCities,
                      masterDestinations
                    )
                  ) {
                    return;
                  }
                  const scopedCities = filterCitiesStrictlyByDestination(
                    masterCities,
                    newDest,
                    masterDestinations
                  );
                  const matchingCity = masterHotels
                    .filter((h) => h.destination === newDest)
                    .map((h) => h.city)
                    .find(
                      (c) =>
                        c &&
                        doesCityBelongToDestination(
                          c,
                          newDest,
                          masterCities,
                          masterDestinations
                        )
                    );
                  setFormCity(matchingCity || scopedCities[0]?.name || '');
                }}
                className="w-full h-10 rounded-xl border border-[#E2E8F0] dark:border-[#26304D] bg-white dark:bg-[#111629] px-3 text-[13px] text-[#0F172A] dark:text-white focus:border-[#5B46F6] outline-hidden cursor-pointer"
              >
                {Array.from(
                  new Set([
                    formDest,
                    ...destinationOptions.filter((d) => d !== 'All destinations'),
                    ...masterDestinations.map((d) => d.name),
                    ...INITIAL_MASTER_COUNTRIES.map((c) => c.name),
                  ])
                )
                  .filter(Boolean)
                  .sort((a, b) => a.localeCompare(b))
                  .map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
              </select>
            </div>

            <div>
              <label className="block text-[12.5px] font-semibold text-[#1E293B] dark:text-[#E2E8F0] mb-1.5">
                City <span className="text-red-500">*</span>
              </label>
              <CitySelectCombobox
                value={formCity}
                onChange={setFormCity}
                destination={formDest}
                country={
                  masterDestinations.find((d) => d.name === formDest)?.country ||
                  (INITIAL_MASTER_COUNTRIES.some(
                    (c) => c.name.toLowerCase() === formDest.toLowerCase()
                  )
                    ? formDest
                    : undefined)
                }
                defaultAddCountry={
                  masterDestinations.find((d) => d.name === formDest)?.country || 'India'
                }
                placeholder="Search city or IATA code..."
                inputClassName="h-10 rounded-xl"
              />
            </div>
          </div>

          {/* Row 2: Hotel Name */}
          <div>
            <label className="block text-[12.5px] font-semibold text-[#1E293B] dark:text-[#E2E8F0] mb-1.5">
              Hotel name <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              required
              value={formName}
              onChange={(e) => setFormName(e.target.value)}
              placeholder="e.g. RADHAKRISHNA RESORT Havelock"
              className="w-full h-10 rounded-xl border border-[#E2E8F0] dark:border-[#26304D] bg-white dark:bg-[#111629] px-3.5 text-[13px] text-[#0F172A] dark:text-white placeholder:text-[#94A3B8] focus:border-[#5B46F6] outline-hidden"
            />
          </div>

          {/* Row 3: Star Category & User Rating */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-[12.5px] font-semibold text-[#1E293B] dark:text-[#E2E8F0] mb-1.5">
                Star category <span className="text-red-500">*</span>
              </label>
              <div className="grid grid-cols-5 gap-1.5">
                {[1, 2, 3, 4, 5].map((star) => {
                  const isActive = formStarCategory === star;
                  return (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setFormStarCategory(star)}
                      className={`h-9 rounded-xl border text-[12px] flex items-center justify-center transition cursor-pointer ${
                        isActive
                          ? 'border-[#F59E0B] bg-[#FFFBEB] dark:bg-[#78350F]/20 text-[#D97706] font-bold shadow-2xs'
                          : 'border-[#E2E8F0] dark:border-[#26304D] bg-white dark:bg-[#111629] text-[#475569] dark:text-[#CBD5E1] hover:border-slate-300'
                      }`}
                    >
                      {star} ★
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label className="block text-[12.5px] font-semibold text-[#1E293B] dark:text-[#E2E8F0] mb-1.5">
                User rating (0–5)
              </label>
              <input
                type="number"
                step="0.1"
                min="0"
                max="5"
                value={formRating}
                onChange={(e) => setFormRating(parseFloat(e.target.value) || 0)}
                placeholder="3.2"
                className="w-full h-10 rounded-xl border border-[#E2E8F0] dark:border-[#26304D] bg-white dark:bg-[#111629] px-3.5 text-[13px] text-[#0F172A] dark:text-white focus:border-[#5B46F6] outline-hidden"
              />
              <span className="text-[11px] text-[#94A3B8] mt-1 block">
                e.g. 4.5 from TripAdvisor or Google
              </span>
            </div>
          </div>

          {/* Row 4: Review link */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-[12.5px] font-semibold text-[#1E293B] dark:text-[#E2E8F0]">
                Review link
              </label>
              {formReviewLink && (
                <a
                  href={formReviewLink}
                  target="_blank"
                  rel="noreferrer"
                  className="text-[11.5px] text-[#5B46F6] hover:underline inline-flex items-center gap-1"
                >
                  <span>Test link</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              )}
            </div>
            <input
              type="url"
              value={formReviewLink}
              onChange={(e) => setFormReviewLink(e.target.value)}
              placeholder="https://tripadvisor.com/..."
              className="w-full h-10 rounded-xl border border-[#E2E8F0] dark:border-[#26304D] bg-white dark:bg-[#111629] px-3.5 text-[13px] text-[#0F172A] dark:text-white placeholder:text-[#94A3B8] focus:border-[#5B46F6] outline-hidden"
            />
            <span className="text-[11px] text-[#94A3B8] mt-1 block">
              Optional link to reviews
            </span>
          </div>

          {/* Row 5: Default Hotel Toggle Card */}
          <div className="rounded-xl border border-[#E2E8F0] dark:border-[#232C47] px-4 py-3 flex items-center justify-between gap-4 bg-slate-50/50 dark:bg-[#111629]/50">
            <div>
              <div className="text-[13px] font-semibold text-[#0F172A] dark:text-white flex items-center gap-1.5">
                <span>👑</span>
                <span>Default hotel for this city</span>
              </div>
              <div className="text-[11.5px] text-[#64748B] dark:text-[#8E98B8] mt-0.5">
                Picked automatically when this city is added to a quotation.
              </div>
            </div>

            <button
              type="button"
              onClick={() => setFormIsDefault(!formIsDefault)}
              className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-hidden ${
                formIsDefault ? 'bg-[#5B46F6]' : 'bg-[#CBD5E1] dark:bg-[#334155]'
              }`}
              role="switch"
              aria-checked={formIsDefault}
            >
              <span
                className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-lg ring-0 transition duration-200 ease-in-out ${
                  formIsDefault ? 'translate-x-5' : 'translate-x-0'
                }`}
              />
            </button>
          </div>

          {/* Row 6: Address */}
          <div>
            <label className="block text-[12.5px] font-semibold text-[#1E293B] dark:text-[#E2E8F0] mb-1.5">
              Address
            </label>
            <textarea
              rows={2}
              value={formAddress}
              onChange={(e) => setFormAddress(e.target.value)}
              placeholder="Govindnagar, Havelock Island, Swaraj Dweep, Andaman and Nicobar Islands 744211"
              className="w-full rounded-xl border border-[#E2E8F0] dark:border-[#26304D] bg-white dark:bg-[#111629] p-3 text-[13px] text-[#0F172A] dark:text-white placeholder:text-[#94A3B8] focus:border-[#5B46F6] outline-hidden resize-none"
            />
          </div>

          {/* Row 7: Image Upload Box */}
          <div>
            <label className="block text-[12.5px] font-semibold text-[#1E293B] dark:text-[#E2E8F0] mb-1.5">
              Image
            </label>
            <div className="rounded-xl border border-dashed border-[#CBD5E1] dark:border-[#334155] p-5 text-center bg-[#F8FAFC]/50 dark:bg-[#111629]/30">
              <input
                type="file"
                ref={fileInputRef}
                accept="image/*"
                onChange={handleImageFileChange}
                className="hidden"
              />
              {formImageUrl ? (
                <div className="flex items-center justify-center gap-4">
                  <img
                    src={resolveCrmImageUrl(formImageUrl) || formImageUrl}
                    alt="Hotel preview"
                    onError={(e) => handleImageFallbackError(e)}
                    className="w-20 h-20 rounded-xl object-cover border border-[#E2E8F0] dark:border-[#26304D] shadow-xs"
                  />
                  <div className="text-left">
                    <span className="text-[12px] font-semibold text-[#0F172A] dark:text-white block">
                      Image attached
                    </span>
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="text-[12px] font-semibold text-[#5B46F6] hover:underline cursor-pointer block mt-1"
                    >
                      Choose another image
                    </button>
                    <button
                      type="button"
                      onClick={() => setFormImageUrl('')}
                      className="text-[11.5px] text-rose-500 hover:underline cursor-pointer block mt-1"
                    >
                      Remove image
                    </button>
                  </div>
                </div>
              ) : (
                <div className="space-y-2">
                  <div className="w-10 h-10 rounded-full bg-[#EEF2FF] dark:bg-[#1E2548] text-[#5B46F6] flex items-center justify-center mx-auto">
                    <ImagePlus className="w-5 h-5" />
                  </div>
                  <div className="text-[13px] font-semibold text-[#0F172A] dark:text-white">
                    Drag an image here, or choose one
                  </div>
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="bg-[#F1F5F9] dark:bg-[#1E2642] hover:bg-[#E2E8F0] dark:hover:bg-[#2A3458] text-[#334155] dark:text-[#CBD5E1] rounded-lg px-3 py-1.5 text-[12px] font-semibold inline-flex items-center gap-1.5 cursor-pointer transition shadow-2xs"
                  >
                    <RotateCw className="w-3.5 h-3.5" />
                    <span>Choose image</span>
                  </button>
                  <span className="text-[11px] text-[#94A3B8] block">
                    JPG, PNG or GIF, up to 5 MB
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* Row 8: Description Rich-Text Editor */}
          <div className="space-y-1.5">
            <label className="block text-[12.5px] font-semibold text-[#1E293B] dark:text-[#E2E8F0]">
              Description
            </label>
            <div className="border border-[#E2E8F0] dark:border-[#26304D] rounded-t-xl bg-[#F8FAFC] dark:bg-[#111629] p-1.5 flex flex-wrap items-center gap-1 text-[#475569] dark:text-[#94A3B8]">
              <button
                type="button"
                onClick={() => applyToolbarFormat(descTextareaRef, setFormDescription, '**', '**')}
                className="w-6 h-6 rounded hover:bg-slate-200 dark:hover:bg-[#1E2642] flex items-center justify-center cursor-pointer"
                title="Bold"
              >
                <Bold className="w-3 h-3" />
              </button>
              <button
                type="button"
                onClick={() => applyToolbarFormat(descTextareaRef, setFormDescription, '*', '*')}
                className="w-6 h-6 rounded hover:bg-slate-200 dark:hover:bg-[#1E2642] flex items-center justify-center cursor-pointer"
                title="Italic"
              >
                <Italic className="w-3 h-3" />
              </button>
              <button
                type="button"
                onClick={() => applyToolbarFormat(descTextareaRef, setFormDescription, '<u>', '</u>')}
                className="w-6 h-6 rounded hover:bg-slate-200 dark:hover:bg-[#1E2642] flex items-center justify-center cursor-pointer"
                title="Underline"
              >
                <Underline className="w-3 h-3" />
              </button>
              <button
                type="button"
                onClick={() => applyToolbarFormat(descTextareaRef, setFormDescription, '~~', '~~')}
                className="w-6 h-6 rounded hover:bg-slate-200 dark:hover:bg-[#1E2642] flex items-center justify-center cursor-pointer"
                title="Strikethrough"
              >
                <Strikethrough className="w-3 h-3" />
              </button>
              <button
                type="button"
                onClick={() => applyToolbarFormat(descTextareaRef, setFormDescription, '<mark>', '</mark>')}
                className="w-6 h-6 rounded hover:bg-slate-200 dark:hover:bg-[#1E2642] flex items-center justify-center cursor-pointer"
                title="Highlight"
              >
                <Highlighter className="w-3 h-3" />
              </button>

              <span className="w-px h-3.5 bg-slate-200 dark:bg-slate-700 mx-0.5" />

              <button
                type="button"
                onClick={() => applyToolbarFormat(descTextareaRef, setFormDescription, '## ')}
                className="w-6 h-6 rounded hover:bg-slate-200 dark:hover:bg-[#1E2642] flex items-center justify-center cursor-pointer"
                title="Heading 2"
              >
                <Heading2 className="w-3 h-3" />
              </button>
              <button
                type="button"
                onClick={() => applyToolbarFormat(descTextareaRef, setFormDescription, '### ')}
                className="w-6 h-6 rounded hover:bg-slate-200 dark:hover:bg-[#1E2642] flex items-center justify-center cursor-pointer"
                title="Heading 3"
              >
                <Heading3 className="w-3 h-3" />
              </button>

              <span className="w-px h-3.5 bg-slate-200 dark:bg-slate-700 mx-0.5" />

              <button
                type="button"
                onClick={() => applyToolbarFormat(descTextareaRef, setFormDescription, '• ')}
                className="w-6 h-6 rounded hover:bg-slate-200 dark:hover:bg-[#1E2642] flex items-center justify-center cursor-pointer"
                title="Bullet List"
              >
                <List className="w-3 h-3" />
              </button>
              <button
                type="button"
                onClick={() => applyToolbarFormat(descTextareaRef, setFormDescription, '1. ')}
                className="w-6 h-6 rounded hover:bg-slate-200 dark:hover:bg-[#1E2642] flex items-center justify-center cursor-pointer"
                title="Numbered List"
              >
                <ListOrdered className="w-3 h-3" />
              </button>
              <button
                type="button"
                onClick={() => applyToolbarFormat(descTextareaRef, setFormDescription, '> ')}
                className="w-6 h-6 rounded hover:bg-slate-200 dark:hover:bg-[#1E2642] flex items-center justify-center cursor-pointer"
                title="Quote"
              >
                <Quote className="w-3 h-3" />
              </button>

              <span className="w-px h-3.5 bg-slate-200 dark:bg-slate-700 mx-0.5" />

              <button
                type="button"
                onClick={() => applyToolbarFormat(descTextareaRef, setFormDescription, '')}
                className="w-6 h-6 rounded hover:bg-slate-200 dark:hover:bg-[#1E2642] flex items-center justify-center cursor-pointer"
                title="Align Left"
              >
                <AlignLeft className="w-3 h-3" />
              </button>
              <button
                type="button"
                onClick={() => applyToolbarFormat(descTextareaRef, setFormDescription, '')}
                className="w-6 h-6 rounded hover:bg-slate-200 dark:hover:bg-[#1E2642] flex items-center justify-center cursor-pointer"
                title="Align Center"
              >
                <AlignCenter className="w-3 h-3" />
              </button>
              <button
                type="button"
                onClick={() => applyToolbarFormat(descTextareaRef, setFormDescription, '')}
                className="w-6 h-6 rounded hover:bg-slate-200 dark:hover:bg-[#1E2642] flex items-center justify-center cursor-pointer"
                title="Align Right"
              >
                <AlignRight className="w-3 h-3" />
              </button>
              <button
                type="button"
                onClick={() => applyToolbarFormat(descTextareaRef, setFormDescription, '')}
                className="w-6 h-6 rounded hover:bg-slate-200 dark:hover:bg-[#1E2642] flex items-center justify-center cursor-pointer"
                title="Justify"
              >
                <AlignJustify className="w-3 h-3" />
              </button>

              <span className="w-px h-3.5 bg-slate-200 dark:bg-slate-700 mx-0.5" />

              <button
                type="button"
                onClick={() => applyToolbarFormat(descTextareaRef, setFormDescription, '[', '](https://)')}
                className="w-6 h-6 rounded hover:bg-slate-200 dark:hover:bg-[#1E2642] flex items-center justify-center cursor-pointer"
                title="Insert Link"
              >
                <LinkIcon className="w-3 h-3" />
              </button>
              <button
                type="button"
                onClick={() => {
                  const cleaned = formDescription.replace(/[*_#~<>]/g, '');
                  setFormDescription(cleaned);
                }}
                className="w-6 h-6 rounded hover:bg-slate-200 dark:hover:bg-[#1E2642] flex items-center justify-center cursor-pointer"
                title="Clear Formatting"
              >
                <Eraser className="w-3 h-3" />
              </button>
            </div>
            <textarea
              ref={descTextareaRef}
              rows={3}
              value={formDescription}
              onChange={(e) => setFormDescription(e.target.value)}
              placeholder="Enter brief description of property..."
              className="w-full rounded-b-xl border-x border-b border-[#E2E8F0] dark:border-[#26304D] bg-white dark:bg-[#151B2E] p-3 text-[13px] text-[#0F172A] dark:text-white focus:outline-hidden resize-y"
            />
          </div>

          {/* Row 9: Amenities Rich-Text Editor */}
          <div className="space-y-1.5">
            <label className="block text-[12.5px] font-semibold text-[#1E293B] dark:text-[#E2E8F0]">
              Amenities
            </label>
            <div className="border border-[#E2E8F0] dark:border-[#26304D] rounded-t-xl bg-[#F8FAFC] dark:bg-[#111629] p-1.5 flex flex-wrap items-center gap-1 text-[#475569] dark:text-[#94A3B8]">
              <button
                type="button"
                onClick={() => applyToolbarFormat(amenitiesTextareaRef, setFormAmenities, '**', '**')}
                className="w-6 h-6 rounded hover:bg-slate-200 dark:hover:bg-[#1E2642] flex items-center justify-center cursor-pointer"
                title="Bold"
              >
                <Bold className="w-3 h-3" />
              </button>
              <button
                type="button"
                onClick={() => applyToolbarFormat(amenitiesTextareaRef, setFormAmenities, '• ')}
                className="w-6 h-6 rounded hover:bg-slate-200 dark:hover:bg-[#1E2642] flex items-center justify-center cursor-pointer"
                title="Bullet List"
              >
                <List className="w-3 h-3" />
              </button>
            </div>
            <textarea
              ref={amenitiesTextareaRef}
              rows={2}
              value={formAmenities}
              onChange={(e) => setFormAmenities(e.target.value)}
              placeholder="e.g. Free WiFi, Swimming Pool, Beach Access, Restaurant..."
              className="w-full rounded-b-xl border-x border-b border-[#E2E8F0] dark:border-[#26304D] bg-white dark:bg-[#151B2E] p-3 text-[13px] text-[#0F172A] dark:text-white focus:outline-hidden resize-y"
            />
          </div>

          {/* Row 10: Dynamic Room Types Section */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <label className="block text-[12.5px] font-semibold text-[#1E293B] dark:text-[#E2E8F0]">
                Room types
              </label>
              <button
                type="button"
                onClick={handleAddRoomType}
                className="bg-[#5B46F6] text-white rounded-full px-3 py-1 text-[11.5px] font-semibold inline-flex items-center gap-1 hover:bg-[#4F46E5] transition cursor-pointer"
              >
                <Plus className="w-3 h-3" />
                <span>Add</span>
              </button>
            </div>

            {formRoomTypesList.length === 0 ? (
              <div className="rounded-xl border border-dashed border-[#CBD5E1] dark:border-[#334155] p-4 text-center text-[#94A3B8] text-[12.5px]">
                No room types added yet. Click "+ Add" to create one.
              </div>
            ) : (
              <div className="space-y-3">
                {formRoomTypesList.map((rm) => (
                  <div
                    key={rm.id}
                    className="rounded-xl border border-[#E2E8F0] dark:border-[#26304D] p-3.5 space-y-2.5 bg-slate-50/50 dark:bg-[#111629]/40"
                  >
                    <div className="flex items-center gap-2">
                      <div className="w-7 h-7 rounded-lg bg-[#EEF2FF] dark:bg-[#1E2548] text-[#5B46F6] flex items-center justify-center shrink-0">
                        <BedDouble className="w-3.5 h-3.5" />
                      </div>
                      <input
                        type="text"
                        value={rm.name}
                        onChange={(e) => handleUpdateRoomType(rm.id, { name: e.target.value })}
                        placeholder="Room Name (e.g. Deluxe Room)"
                        className="flex-1 h-9 rounded-lg border border-[#E2E8F0] dark:border-[#26304D] bg-white dark:bg-[#151B2E] px-2.5 text-[12.5px] text-[#0F172A] dark:text-white focus:border-[#5B46F6] outline-hidden font-medium"
                      />
                      <div className="flex items-center gap-1">
                        <span className="text-[12px] text-[#64748B] font-semibold">₹</span>
                        <input
                          type="number"
                          value={rm.price || 0}
                          onChange={(e) => handleUpdateRoomType(rm.id, { price: parseFloat(e.target.value) || 0 })}
                          placeholder="Price"
                          className="w-24 h-9 rounded-lg border border-[#E2E8F0] dark:border-[#26304D] bg-white dark:bg-[#151B2E] px-2 text-[12.5px] text-[#0F172A] dark:text-white focus:border-[#5B46F6] outline-hidden"
                        />
                      </div>
                      <button
                        type="button"
                        onClick={() => handleDeleteRoomType(rm.id)}
                        className="w-7 h-7 rounded-lg text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/40 flex items-center justify-center transition cursor-pointer"
                        title="Delete Room Type"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <input
                      type="text"
                      value={rm.description || ''}
                      onChange={(e) => handleUpdateRoomType(rm.id, { description: e.target.value })}
                      placeholder="Room description (e.g. King bed, ocean view, free breakfast)..."
                      className="w-full h-8 rounded-lg border border-[#E2E8F0] dark:border-[#26304D] bg-white dark:bg-[#151B2E] px-2.5 text-[12px] text-[#0F172A] dark:text-white focus:border-[#5B46F6] outline-hidden"
                    />
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Row 11: Dynamic Meal Plans Section */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <label className="block text-[12.5px] font-semibold text-[#1E293B] dark:text-[#E2E8F0]">
                Meal plans
              </label>
              <button
                type="button"
                onClick={handleAddMealPlan}
                className="bg-[#5B46F6] text-white rounded-full px-3 py-1 text-[11.5px] font-semibold inline-flex items-center gap-1 hover:bg-[#4F46E5] transition cursor-pointer"
              >
                <Plus className="w-3 h-3" />
                <span>Add</span>
              </button>
            </div>

            {formMealPlansList.length === 0 ? (
              <div className="rounded-xl border border-dashed border-[#CBD5E1] dark:border-[#334155] p-4 text-center text-[#94A3B8] text-[12.5px]">
                No meal plans yet. Click "+ Add" to create one.
              </div>
            ) : (
              <div className="space-y-3">
                {formMealPlansList.map((mp) => (
                  <div
                    key={mp.id}
                    className="rounded-xl border border-[#E2E8F0] dark:border-[#26304D] p-3.5 space-y-2.5 bg-slate-50/50 dark:bg-[#111629]/40"
                  >
                    <div className="flex items-center gap-2">
                      <div className="w-7 h-7 rounded-lg bg-[#EEF2FF] dark:bg-[#1E2548] text-[#5B46F6] flex items-center justify-center shrink-0">
                        <Utensils className="w-3.5 h-3.5" />
                      </div>
                      <input
                        type="text"
                        value={mp.name}
                        onChange={(e) => handleUpdateMealPlan(mp.id, { name: e.target.value })}
                        placeholder="e.g. CP (Bed & Breakfast)"
                        className="flex-1 h-9 rounded-lg border border-[#E2E8F0] dark:border-[#26304D] bg-white dark:bg-[#151B2E] px-2.5 text-[12.5px] text-[#0F172A] dark:text-white focus:border-[#5B46F6] outline-hidden font-medium"
                      />
                      <div className="flex items-center gap-1">
                        <span className="text-[12px] text-[#64748B] font-semibold">₹</span>
                        <input
                          type="number"
                          value={mp.price || 0}
                          onChange={(e) => handleUpdateMealPlan(mp.id, { price: parseFloat(e.target.value) || 0 })}
                          placeholder="Price"
                          className="w-24 h-9 rounded-lg border border-[#E2E8F0] dark:border-[#26304D] bg-white dark:bg-[#151B2E] px-2 text-[12.5px] text-[#0F172A] dark:text-white focus:border-[#5B46F6] outline-hidden"
                        />
                      </div>
                      <button
                        type="button"
                        onClick={() => handleDeleteMealPlan(mp.id)}
                        className="w-7 h-7 rounded-lg text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/40 flex items-center justify-center transition cursor-pointer"
                        title="Delete Meal Plan"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <input
                      type="text"
                      value={mp.description || ''}
                      onChange={(e) => handleUpdateMealPlan(mp.id, { description: e.target.value })}
                      placeholder="Meal plan details (e.g. Buffet breakfast in main restaurant)..."
                      className="w-full h-8 rounded-lg border border-[#E2E8F0] dark:border-[#26304D] bg-white dark:bg-[#151B2E] px-2.5 text-[12px] text-[#0F172A] dark:text-white focus:border-[#5B46F6] outline-hidden"
                    />
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </MasterEditDrawer>

      {/* Delete Confirmation Modal */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in">
          <div className="bg-white dark:bg-[#151B2E] border border-[#E2E8F0] dark:border-[#232C47] rounded-2xl w-full max-w-sm p-5 shadow-2xl text-left space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-rose-100 dark:bg-rose-950/50 text-rose-600 flex items-center justify-center shrink-0">
                <Trash2 className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-[15px] font-bold text-[#0F172A] dark:text-white">Delete Hotel</h3>
                <p className="text-[12px] text-[#64748B] dark:text-[#8E98B8]">This action cannot be undone.</p>
              </div>
            </div>

            <p className="text-[13px] text-[#334155] dark:text-[#CBD5E1]">
              Are you sure you want to delete <span className="font-semibold text-[#0F172A] dark:text-white">"{deleteTarget.name}"</span>?
            </p>

            <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-[#F1F5F9] dark:border-[#232C47]">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="px-4 py-2 text-[12.5px] font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleDeleteConfirm}
                className="px-4 py-2 text-[12.5px] font-semibold bg-rose-600 hover:bg-rose-700 text-white rounded-xl shadow-xs transition cursor-pointer"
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

export default HotelsPage;
