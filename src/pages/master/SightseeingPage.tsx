import React, { useState, useMemo, useRef } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import {
  Plus,
  Search,
  MapPin,
  Clock,
  Timer,
  Camera,
  ArrowUp,
  ArrowDown,
  ArrowUpDown,
  MoreHorizontal,
  Pencil,
  Trash2,
  X,
  Compass,
  Eye,
  CheckCircle2,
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
  RemoveFormatting,
  Image as ImageIcon,
} from 'lucide-react';
import { useQuotation } from '@/context/QuotationContext';
import { MasterSightseeingItem } from '@/types/quotation';
import { MasterEditDrawer } from '@/components/masters/MasterEditDrawer';
import { prepareUltraHdImageDataUrl } from '@/lib/imageUploadHd';
import { CitySelectCombobox } from '@/components/common/CitySelectCombobox';
import { INITIAL_MASTER_COUNTRIES } from '@/data/masterCities';
import {
  cleanSightseeingCity,
  cleanSightseeingTitle,
  findDuplicateMasterSightseeing,
  getSightseeingPhoto,
  isJunkSightseeingTitle,
  resolveSightseeingDestinationImageUrl,
} from '@/data/masterSightseeing';
import { handleImageFallbackError, resolveCrmImageUrl } from '@/utils/crmImageRegistry';
import {
  doesCityBelongToDestination,
  filterCitiesStrictlyByDestination,
} from '@/data/masterDestinations';

export const SightseeingPage: React.FC = () => {
  const navigate = useNavigate();
  const { authUser, masterSightseeing, masterDestinations, masterCities, pdfCoverPhotos, addSightseeing, updateSightseeing, deleteSightseeing } = useQuotation();

  // Role Gate: Agency Admin Only -> redirect to /dashboard
  const isAdmin = authUser?.role === 'Agency Admin' || authUser?.role === 'Company Admin' || (authUser?.role as any) === 'admin';
  if (!isAdmin) {
    return <Navigate to="/dashboard" replace state={{ accessDenied: true }} />;
  }

  const [searchQuery, setSearchQuery] = useState('');
  const [destFilter, setDestFilter] = useState('All destinations');
  const [cityFilter, setCityFilter] = useState('All cities');

  // Expanded destinations state: Andaman Island expanded by default
  const [expandedDests, setExpandedDests] = useState<Record<string, boolean>>({
    'Andaman Island': true,
  });

  // Drawer State
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [drawerMode, setDrawerMode] = useState<'add' | 'edit'>('add');
  const [editingItem, setEditingItem] = useState<MasterSightseeingItem | null>(null);

  // Drawer form fields
  const [formTitle, setFormTitle] = useState('');
  const [formDest, setFormDest] = useState('Andaman Island');
  const [formCity, setFormCity] = useState('Havelock Island');
  const [formOrder, setFormOrder] = useState<number>(1);
  const [formEstimatedHours, setFormEstimatedHours] = useState<number>(6.0);
  const [formStartTime, setFormStartTime] = useState('08:00 AM');
  const [formImage, setFormImage] = useState<string>('');
  const [formDescription, setFormDescription] = useState<string>('');
  const [formRemarks, setFormRemarks] = useState<string>('');

  // Dropdown actions menu per row
  const [activeMenuId, setActiveMenuId] = useState<string | null>(null);

  // File upload input ref
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Delete State
  const [deleteTarget, setDeleteTarget] = useState<MasterSightseeingItem | null>(null);

  // Toast
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  // Distinct list of all destinations
  const destinations = useMemo(() => {
    const set = new Set<string>();
    masterSightseeing.forEach((s) => {
      if (s.destination) set.add(s.destination);
    });
    return ['All destinations', ...Array.from(set).sort((a, b) => a.localeCompare(b))];
  }, [masterSightseeing]);

  // Distinct list of cities filtered by selected destination
  const cityOptions = useMemo(() => {
    let filtered = masterSightseeing;
    if (destFilter !== 'All destinations') {
      filtered = filtered.filter((s) => s.destination === destFilter);
    }
    const set = new Set<string>();
    filtered.forEach((s) => {
      if (s.city) set.add(s.city);
    });
    return ['All cities', ...Array.from(set).sort((a, b) => a.localeCompare(b))];
  }, [masterSightseeing, destFilter]);

  // Group sightseeing items by Destination -> City dynamically
  const destinationGroups = useMemo(() => {
    const destMap = new Map<
      string,
      {
        destination: string;
        cities: Map<string, MasterSightseeingItem[]>;
      }
    >();

    masterSightseeing.forEach((item) => {
      if (destFilter !== 'All destinations' && item.destination !== destFilter) return;
      if (cityFilter !== 'All cities' && item.city !== cityFilter) return;

      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchTitle = item.title.toLowerCase().includes(q);
        const matchDest = item.destination.toLowerCase().includes(q);
        const matchCity = item.city.toLowerCase().includes(q);
        if (!matchTitle && !matchDest && !matchCity) return;
      }

      if (!destMap.has(item.destination)) {
        destMap.set(item.destination, {
          destination: item.destination,
          cities: new Map(),
        });
      }

      const grp = destMap.get(item.destination)!;
      if (!grp.cities.has(item.city)) {
        grp.cities.set(item.city, []);
      }
      grp.cities.get(item.city)!.push(item);
    });

    return Array.from(destMap.values()).sort((a, b) =>
      a.destination.localeCompare(b.destination)
    );
  }, [masterSightseeing, destFilter, cityFilter, searchQuery]);

  const filteredAttractionsCount = useMemo(() => {
    let count = 0;
    destinationGroups.forEach((g) => {
      g.cities.forEach((arr) => {
        count += arr.length;
      });
    });
    return count;
  }, [destinationGroups]);

  const hasActiveFilter =
    searchQuery.trim().length > 0 ||
    destFilter !== 'All destinations' ||
    cityFilter !== 'All cities';

  // Expand / Collapse All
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

  // Reordering within a city
  const handleMoveUp = (cityItems: MasterSightseeingItem[], index: number) => {
    if (index <= 0) return;
    const current = cityItems[index];
    const prev = cityItems[index - 1];
    const currentOrder = current.order ?? (index + 1);
    const prevOrder = prev.order ?? index;

    if (currentOrder === prevOrder) {
      updateSightseeing(current.id, { order: prevOrder });
      updateSightseeing(prev.id, { order: prevOrder + 1 });
    } else {
      updateSightseeing(current.id, { order: prevOrder });
      updateSightseeing(prev.id, { order: currentOrder });
    }
    showToast(`Updated sequence order for "${current.title}"`);
  };

  const handleMoveDown = (cityItems: MasterSightseeingItem[], index: number) => {
    if (index >= cityItems.length - 1) return;
    const current = cityItems[index];
    const next = cityItems[index + 1];
    const currentOrder = current.order ?? (index + 1);
    const nextOrder = next.order ?? (index + 2);

    if (currentOrder === nextOrder) {
      updateSightseeing(current.id, { order: nextOrder + 1 });
      updateSightseeing(next.id, { order: nextOrder });
    } else {
      updateSightseeing(current.id, { order: nextOrder });
      updateSightseeing(next.id, { order: currentOrder });
    }
    showToast(`Updated sequence order for "${current.title}"`);
  };

  // Open Drawer for Add
  const handleOpenAdd = (destName?: string, cityName?: string) => {
    setDrawerMode('add');
    setEditingItem(null);
    const targetDest = destName || 'Andaman Island';
    const firstDestCity = masterSightseeing.find(
      (s) => s.destination === targetDest && s.city
    )?.city;
    const defaultCity = cityName || firstDestCity || 'Havelock Island';
    setFormDest(targetDest);
    setFormCity(defaultCity);
    setFormTitle('');
    setFormOrder(1);
    setFormEstimatedHours(6.0);
    setFormStartTime('08:00 AM');
    setFormImage('');
    setFormDescription(
      `• Proceed to the harbor and board a private / non-government ferry\n• Enjoy scenic journey and transfers as per itinerary\n• Leisure time to relax and explore`
    );
    setFormRemarks(
      `Ferry tickets and resort transfers as per package inclusions. Schedules subject to weather conditions.`
    );
    setIsDrawerOpen(true);
  };

  // Open Drawer for Edit
  const handleOpenEdit = (item: MasterSightseeingItem) => {
    setDrawerMode('edit');
    setEditingItem(item);
    setFormDest(item.destination);
    setFormCity(item.city);
    setFormTitle(item.title);
    setFormOrder(item.order ?? 1);
    setFormEstimatedHours(item.estimatedHours ?? (parseFloat(item.duration?.replace('h', '') || '6') || 6.0));
    setFormStartTime(item.startTime || '08:00 AM');
    setFormImage(item.imageUrl || '');
    setFormDescription(item.description || '');
    setFormRemarks(item.remarks || '');
    setIsDrawerOpen(true);
  };

  // Image Upload Handler
  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    void prepareUltraHdImageDataUrl(file).then((dataUrl) => {
      setFormImage(dataUrl);
    });
  };

  // Toolbar Formatting helper for Description & Remarks
  const handleToolbarFormat = (
    target: 'description' | 'remarks',
    action: string
  ) => {
    const currentVal = target === 'description' ? formDescription : formRemarks;
    const setVal = target === 'description' ? setFormDescription : setFormRemarks;

    switch (action) {
      case 'bold':
        setVal(`**${currentVal}**`);
        break;
      case 'italic':
        setVal(`*${currentVal}*`);
        break;
      case 'underline':
        setVal(`<u>${currentVal}</u>`);
        break;
      case 'strike':
        setVal(`~~${currentVal}~~`);
        break;
      case 'highlight':
        setVal(`==${currentVal}==`);
        break;
      case 'h2':
        setVal(`## ${currentVal}`);
        break;
      case 'h3':
        setVal(`### ${currentVal}`);
        break;
      case 'list': {
        const lines = currentVal.split('\n');
        const bulleted = lines.map((l) => (l.startsWith('• ') ? l : `• ${l}`)).join('\n');
        setVal(bulleted);
        break;
      }
      case 'listOrdered': {
        const lines = currentVal.split('\n');
        const numbered = lines.map((l, i) => `${i + 1}. ${l.replace(/^•\s*/, '')}`).join('\n');
        setVal(numbered);
        break;
      }
      case 'quote':
        setVal(`> ${currentVal}`);
        break;
      case 'link':
        setVal(`${currentVal} [Link Title](https://example.com)`);
        break;
      case 'removeFormat': {
        const cleaned = currentVal
          .replace(/[*_~`#>•]/g, '')
          .replace(/<\/?u>/g, '')
          .replace(/^\d+\.\s*/gm, '');
        setVal(cleaned);
        break;
      }
      default:
        break;
    }
  };

  // Save Sightseeing Activity (Add or Update)
  const handleSaveSightseeing = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanedTitle = cleanSightseeingTitle(formTitle);
    const cleanedDest = formDest.replace(/\u00a0/g, ' ').replace(/\s+/g, ' ').trim();
    const cleanedCity = cleanSightseeingCity(formCity);
    if (!cleanedDest || !cleanedCity) return;

    if (isJunkSightseeingTitle(cleanedTitle)) {
      showToast('Please enter a valid activity title (numeric or punctuation placeholders are excluded)');
      return;
    }

    const durationLabel = formEstimatedHours > 0 ? `${formEstimatedHours}h` : '—';

    if (drawerMode === 'add') {
      const dup = findDuplicateMasterSightseeing(
        { title: cleanedTitle, city: cleanedCity },
        masterSightseeing
      );
      addSightseeing({
        title: cleanedTitle,
        destination: cleanedDest,
        city: cleanedCity,
        order: Number(formOrder) || 1,
        duration: durationLabel,
        estimatedHours: Number(formEstimatedHours) || undefined,
        startTime: formStartTime.trim() || '—',
        imageUrl: formImage.trim() || undefined,
        description: formDescription.trim() || undefined,
        remarks: formRemarks.trim() || undefined,
      });
      showToast(
        dup
          ? `Merged with existing activity "${cleanedTitle}" in ${cleanedCity}`
          : `Sightseeing "${cleanedTitle}" added successfully`
      );
    } else if (editingItem) {
      updateSightseeing(editingItem.id, {
        title: cleanedTitle,
        destination: cleanedDest,
        city: cleanedCity,
        order: Number(formOrder) || 1,
        duration: durationLabel,
        estimatedHours: Number(formEstimatedHours) || undefined,
        startTime: formStartTime.trim() || '—',
        imageUrl: formImage.trim() || undefined,
        description: formDescription.trim() || undefined,
        remarks: formRemarks.trim() || undefined,
      });
      showToast(`Sightseeing "${cleanedTitle}" updated successfully`);
    }

    setIsDrawerOpen(false);
  };

  // Delete Action Confirm
  const handleDeleteConfirm = () => {
    if (!deleteTarget) return;
    deleteSightseeing(deleteTarget.id);
    showToast(`Sightseeing "${deleteTarget.title}" deleted`);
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
            Sightseeing
          </h1>
          <p className="text-[13px] text-[#64748B] dark:text-[#8E98B8] mt-0.5">
            Tours and activities by city, in itinerary order.
          </p>
        </div>

        <button
          type="button"
          onClick={() => handleOpenAdd()}
          className="bg-[#5B46F6] hover:bg-[#4F46E5] text-white rounded-full px-5 py-2 text-[13px] font-semibold inline-flex items-center gap-1.5 shadow-xs cursor-pointer transition active:scale-95"
        >
          <Plus className="w-4 h-4" />
          <span>Add sightseeing</span>
        </button>
      </div>

      {/* Filter & Expand/Collapse Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5">
          {/* Search Input */}
          <div className="w-full sm:w-[240px] bg-white dark:bg-[#151B2E] border border-[#E2E8F0] dark:border-[#232C47] rounded-xl px-3.5 py-2 flex items-center gap-2 shadow-2xs">
            <Search className="w-4 h-4 text-[#94A3B8] shrink-0" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search title, city or destination"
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

          {/* Destination Filter Dropdown */}
          <select
            value={destFilter}
            onChange={(e) => {
              setDestFilter(e.target.value);
              setCityFilter('All cities');
            }}
            className="bg-white dark:bg-[#151B2E] border border-[#E2E8F0] dark:border-[#232C47] rounded-xl px-3.5 py-2 text-[13px] font-medium text-[#334155] dark:text-[#CBD5E1] min-w-[170px] shadow-2xs focus:outline-hidden cursor-pointer"
          >
            {destinations.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>

          {/* City Filter Dropdown */}
          <select
            value={cityFilter}
            onChange={(e) => setCityFilter(e.target.value)}
            className="bg-white dark:bg-[#151B2E] border border-[#E2E8F0] dark:border-[#232C47] rounded-xl px-3.5 py-2 text-[13px] font-medium text-[#334155] dark:text-[#CBD5E1] min-w-[155px] shadow-2xs focus:outline-hidden cursor-pointer"
          >
            {cityOptions.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>

        {/* Right Summary & Expand/Collapse All Button */}
        <div className="flex items-center gap-3 text-[12.5px] text-[#64748B] dark:text-[#8E98B8]">
          <span className="font-medium">
            {filteredAttractionsCount} attractions · {destinationGroups.length} destinations
          </span>
          <button
            type="button"
            onClick={toggleExpandAll}
            className="bg-white dark:bg-[#151B2E] border border-[#E2E8F0] dark:border-[#232C47] rounded-xl px-3.5 py-2 font-semibold text-[#0F172A] dark:text-white inline-flex items-center gap-1.5 cursor-pointer shadow-2xs hover:bg-slate-50 dark:hover:bg-[#1E2640] transition"
          >
            <ArrowUpDown className="w-3.5 h-3.5 text-[#5B46F6]" />
            <span>{allExpanded ? 'Collapse all' : 'Expand all'}</span>
          </button>
        </div>
      </div>

      {/* Hierarchical Destination Accordion Cards */}
      <div className="space-y-4">
        {destinationGroups.length === 0 ? (
          <div className="bg-white dark:bg-[#151B2E] rounded-2xl border border-[#E2E8F0] dark:border-[#232C47] py-14 text-center text-[#64748B] dark:text-[#8E98B8] shadow-xs">
            <Compass className="w-10 h-10 mx-auto text-[#94A3B8] mb-2 opacity-60" />
            <p className="text-[14px] font-semibold text-[#0F172A] dark:text-white">
              No sightseeing activities found
            </p>
            <p className="text-[12.5px] text-[#94A3B8] mt-1">
              Try adjusting your search terms or filter selection.
            </p>
          </div>
        ) : (
          destinationGroups.map((grp) => {
            const isExpanded = hasActiveFilter || !!expandedDests[grp.destination];

            // Gather all cities sorted alphabetically, items sorted by sequence ascending
            const cityEntries: { cityName: string; items: MasterSightseeingItem[] }[] = [];
            Array.from(grp.cities.keys())
              .sort((a, b) => a.localeCompare(b))
              .forEach((cityName) => {
                const items = grp.cities.get(cityName) || [];
                const sorted = [...items].sort((a, b) => (a.order ?? 1) - (b.order ?? 1));
                cityEntries.push({ cityName, items: sorted });
              });

            const totalAttractions = cityEntries.reduce((sum, c) => sum + c.items.length, 0);
            const totalCities = cityEntries.length;

            return (
              <div
                key={grp.destination}
                className={`bg-white dark:bg-[#151B2E] rounded-2xl border ${
                  isExpanded
                    ? 'border-[#5B46F6]/40 ring-1 ring-[#5B46F6]/30'
                    : 'border-[#E2E8F0] dark:border-[#232C47]'
                } overflow-hidden shadow-2xs transition-all`}
              >
                {/* Destination Accordion Header */}
                <div
                  onClick={() => toggleDestination(grp.destination)}
                  className="px-5 py-3.5 flex flex-wrap items-center justify-between gap-3 cursor-pointer hover:bg-slate-50/70 dark:hover:bg-white/[0.02] transition"
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    {/* Expand/Collapse circular button */}
                    <button
                      type="button"
                      className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-[14px] shrink-0 transition ${
                        isExpanded
                          ? 'bg-[#5B46F6] text-white shadow-xs'
                          : 'bg-[#EEF2FF] dark:bg-[#1E2642] text-[#5B46F6] dark:text-[#818CF8]'
                      }`}
                    >
                      {isExpanded ? '−' : '+'}
                    </button>

                    {/* Destination info */}
                    <div className="w-8 h-8 rounded-xl bg-[#EEF2FF] dark:bg-[#1E2642] text-[#5B46F6] dark:text-[#818CF8] flex items-center justify-center shrink-0">
                      <MapPin className="w-4 h-4" />
                    </div>

                    <div className="text-left min-w-0">
                      <span className="text-[15px] font-bold text-[#0F172A] dark:text-white truncate block">
                        {grp.destination}
                      </span>
                      <span className="text-[12px] text-[#64748B] dark:text-[#8E98B8]">
                        {totalAttractions} attractions ({totalCities} cities)
                      </span>
                    </div>
                  </div>

                  {/* Right Header Buttons */}
                  <div
                    className="flex items-center gap-3 shrink-0"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <button
                      type="button"
                      onClick={() => handleOpenAdd(grp.destination)}
                      className="border border-[#E2E8F0] dark:border-[#26304D] hover:border-[#5B46F6] rounded-full px-3.5 py-1.5 text-[12px] font-semibold text-[#334155] dark:text-[#CBD5E1] bg-white dark:bg-[#151B2E] transition cursor-pointer hover:bg-slate-50 dark:hover:bg-[#1E2640] shadow-2xs"
                    >
                      + Add sightseeing
                    </button>
                    <button
                      type="button"
                      onClick={() => navigate('/master-data/destinations')}
                      className="text-[12.5px] font-medium text-[#475569] dark:text-[#8E98B8] hover:text-[#5B46F6] inline-flex items-center gap-1 cursor-pointer transition"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>View destination</span>
                    </button>
                  </div>
                </div>

                {/* Expanded Table */}
                {isExpanded && (
                  <div className="border-t border-[#F1F5F9] dark:border-[#232C47]">
                    {/* Indigo gradient table column header */}
                    <div className="bg-gradient-to-r from-[#5B46F6] to-[#6366F1] px-6 py-2.5 grid grid-cols-12 gap-3 text-[11px] font-bold uppercase tracking-wider text-white">
                      <div className="col-span-6">SIGHTSEEING</div>
                      <div className="col-span-2">ORDER</div>
                      <div className="col-span-1">DURATION</div>
                      <div className="col-span-2">START</div>
                      <div className="col-span-1 text-right">ACTIONS</div>
                    </div>

                    {/* Cities and their attractions */}
                    {cityEntries.length === 0 ? (
                      <div className="p-8 text-center text-[#94A3B8] text-[13px]">
                        No attractions listed for this destination yet.
                      </div>
                    ) : (
                      cityEntries.map(({ cityName, items }) => (
                        <div key={cityName} className="border-b last:border-b-0 border-[#F1F5F9] dark:border-[#232C47]">
                          {/* City Sub-Header Strip */}
                          <div className="bg-[#F0F9FF]/70 dark:bg-[#111629] px-6 py-2.5 border-y border-[#E2E8F0] dark:border-[#232C47] flex items-center justify-between">
                            <div className="flex items-center gap-2.5 text-[13px] font-bold text-[#0F172A] dark:text-white">
                              <Camera className="w-4 h-4 text-[#5B46F6] dark:text-[#818CF8]" />
                              <span>{cityName}</span>
                              <span className="w-5 h-5 rounded-full bg-[#E0E7FF] dark:bg-[#1E2548] text-[#4338CA] dark:text-[#818CF8] text-[11px] font-bold flex items-center justify-center">
                                {items.length}
                              </span>
                            </div>

                            <button
                              type="button"
                              onClick={() => handleOpenAdd(grp.destination, cityName)}
                              className="text-[12px] font-semibold text-[#5B46F6] hover:underline cursor-pointer inline-flex items-center gap-1"
                            >
                              <Plus className="w-3.5 h-3.5" />
                              <span>Add sightseeing</span>
                            </button>
                          </div>

                          {/* Attraction Rows for this City */}
                          {items.length === 0 ? (
                            <div className="px-6 py-4 text-[12.5px] text-[#94A3B8] italic bg-white dark:bg-[#151B2E]">
                              No attractions in {cityName}. Click "Add sightseeing" to add one.
                            </div>
                          ) : (
                            <div className="divide-y divide-[#F1F5F9] dark:divide-[#232C47] bg-white dark:bg-[#151B2E]">
                              {items.map((item, idx) => (
                                <div
                                  key={item.id}
                                  className="px-6 py-3 grid grid-cols-12 gap-3 items-center hover:bg-slate-50/70 dark:hover:bg-white/[0.02] transition"
                                >
                                  {/* SIGHTSEEING */}
                                  <div className="col-span-6 flex items-center gap-3 min-w-0">
                                    {(() => {
                                      const destCoverFallback =
                                        resolveCrmImageUrl(item.destinationImageUrl) ||
                                        resolveSightseeingDestinationImageUrl(
                                          item.destination,
                                          masterDestinations,
                                          pdfCoverPhotos
                                        );
                                      const thumbSrc =
                                        resolveCrmImageUrl(item.imageUrl) ||
                                        getSightseeingPhoto(
                                          item.title,
                                          item.city,
                                          item.destination,
                                          destCoverFallback
                                        ) ||
                                        destCoverFallback;
                                      return (
                                        <img
                                          src={thumbSrc}
                                          alt={item.title}
                                          loading="lazy"
                                          onError={(e) =>
                                            handleImageFallbackError(e, destCoverFallback)
                                          }
                                          className="w-9 h-9 rounded-full object-cover border border-[#E2E8F0] dark:border-[#26304D] shrink-0"
                                        />
                                      );
                                    })()}
                                    <span className="text-[13px] font-semibold text-[#0F172A] dark:text-white truncate" title={item.title}>
                                      {item.title}
                                    </span>
                                  </div>

                                  {/* ORDER with Sequence Number & Swap Arrows */}
                                  <div className="col-span-2 flex items-center gap-2">
                                    <span className="w-6 h-6 rounded-full bg-[#EEF2FF] dark:bg-[#1E2642] text-[#5B46F6] dark:text-[#818CF8] font-bold text-[11.5px] flex items-center justify-center shrink-0">
                                      {item.order ?? (idx + 1)}
                                    </span>
                                    <div className="flex items-center gap-1">
                                      <button
                                        type="button"
                                        disabled={idx === 0}
                                        onClick={() => handleMoveUp(items, idx)}
                                        className="w-6 h-6 rounded-md border border-[#E2E8F0] dark:border-[#26304D] hover:bg-[#EEF2FF] dark:hover:bg-[#1E2642] hover:text-[#5B46F6] flex items-center justify-center text-slate-500 cursor-pointer disabled:opacity-25 disabled:cursor-not-allowed transition"
                                        title="Move Up in Itinerary"
                                      >
                                        <ArrowUp className="w-3.5 h-3.5" />
                                      </button>
                                      <button
                                        type="button"
                                        disabled={idx === items.length - 1}
                                        onClick={() => handleMoveDown(items, idx)}
                                        className="w-6 h-6 rounded-md border border-[#E2E8F0] dark:border-[#26304D] hover:bg-[#EEF2FF] dark:hover:bg-[#1E2642] hover:text-[#5B46F6] flex items-center justify-center text-slate-500 cursor-pointer disabled:opacity-25 disabled:cursor-not-allowed transition"
                                        title="Move Down in Itinerary"
                                      >
                                        <ArrowDown className="w-3.5 h-3.5" />
                                      </button>
                                    </div>
                                  </div>

                                  {/* DURATION */}
                                  <div className="col-span-1 flex items-center gap-1 text-[12.5px] text-[#475569] dark:text-[#8E98B8]">
                                    {item.duration && item.duration !== '—' ? (
                                      <>
                                        <Timer className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                                        <span>{item.duration}</span>
                                      </>
                                    ) : (
                                      <span className="text-slate-400">—</span>
                                    )}
                                  </div>

                                  {/* START */}
                                  <div className="col-span-2 flex items-center gap-1.5 text-[12.5px] text-[#475569] dark:text-[#8E98B8]">
                                    {item.startTime && item.startTime !== '—' ? (
                                      <>
                                        <Clock className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                                        <span>{item.startTime}</span>
                                      </>
                                    ) : (
                                      <span className="text-slate-400">—</span>
                                    )}
                                  </div>

                                  {/* ACTIONS with MoreHorizontal Menu */}
                                  <div className="col-span-1 flex items-center justify-end relative">
                                    <button
                                      type="button"
                                      onClick={() => setActiveMenuId(activeMenuId === item.id ? null : item.id)}
                                      className="w-8 h-8 rounded-lg hover:bg-slate-100 dark:hover:bg-[#1E2640] text-slate-600 dark:text-slate-300 flex items-center justify-center transition cursor-pointer"
                                      title="Actions"
                                    >
                                      <MoreHorizontal className="w-4 h-4" />
                                    </button>

                                    {activeMenuId === item.id && (
                                      <>
                                        <div
                                          className="fixed inset-0 z-20"
                                          onClick={() => setActiveMenuId(null)}
                                        />
                                        <div className="absolute right-0 top-full mt-1 w-32 bg-white dark:bg-[#161C30] border border-[#E2E8F0] dark:border-[#26304D] rounded-xl shadow-lg py-1 z-30 animate-in fade-in zoom-in-95 text-left">
                                          <button
                                            type="button"
                                            onClick={() => {
                                              setActiveMenuId(null);
                                              handleOpenEdit(item);
                                            }}
                                            className="w-full px-3 py-1.5 text-[12.5px] font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 flex items-center gap-2 cursor-pointer transition"
                                          >
                                            <Pencil className="w-3.5 h-3.5 text-[#5B46F6]" />
                                            <span>Edit</span>
                                          </button>
                                          <button
                                            type="button"
                                            onClick={() => {
                                              setActiveMenuId(null);
                                              setDeleteTarget(item);
                                            }}
                                            className="w-full px-3 py-1.5 text-[12.5px] font-medium text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 flex items-center gap-2 cursor-pointer transition"
                                          >
                                            <Trash2 className="w-3.5 h-3.5" />
                                            <span>Delete</span>
                                          </button>
                                        </div>
                                      </>
                                    )}
                                  </div>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      ))
                    )}
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>

      {/* Wide Edit Sightseeing / Add Sightseeing Slide-Over Drawer */}
      <MasterEditDrawer
        isOpen={isDrawerOpen}
        onClose={() => setIsDrawerOpen(false)}
        title={drawerMode === 'add' ? 'Add sightseeing' : 'Edit sightseeing'}
        subtitle="Tours and activities per city, in the order they appear in itineraries."
        onSubmit={handleSaveSightseeing}
        submitLabel={drawerMode === 'add' ? 'Save' : 'Update'}
        maxWidth="max-w-[640px]"
      >
        <div className="space-y-5 text-left">
          {/* Destination & City */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-[12.5px] font-semibold text-[#1E293B] dark:text-[#E2E8F0] mb-1.5">
                Destination <span className="text-red-500">*</span>
              </label>
              <select
                required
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
                  const destActivityCity = masterSightseeing.find(
                    (s) =>
                      s.destination === newDest &&
                      s.city &&
                      doesCityBelongToDestination(
                        s.city,
                        newDest,
                        masterCities,
                        masterDestinations
                      )
                  )?.city;
                  setFormCity(destActivityCity || scopedCities[0]?.name || '');
                }}
                className="w-full h-10 rounded-xl border border-[#E2E8F0] dark:border-[#26304D] bg-white dark:bg-[#111629] px-3.5 text-[13px] text-[#0F172A] dark:text-white focus:border-[#5B46F6] outline-hidden cursor-pointer"
              >
                {Array.from(
                  new Set([
                    formDest,
                    ...destinations.filter((d) => d !== 'All destinations'),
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

          {/* Title */}
          <div>
            <label className="block text-[12.5px] font-semibold text-[#1E293B] dark:text-[#E2E8F0] mb-1.5">
              Title <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              required
              value={formTitle}
              onChange={(e) => setFormTitle(e.target.value)}
              placeholder="e.g. Transfer to Havelock Island – Private Ferry"
              className="w-full h-10 rounded-xl border border-[#E2E8F0] dark:border-[#26304D] bg-white dark:bg-[#111629] px-3.5 text-[13px] text-[#0F172A] dark:text-white placeholder:text-[#94A3B8] focus:border-[#5B46F6] outline-hidden"
            />
          </div>

          {/* Sequence, Estimated Hours, Start Time */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-[12.5px] font-semibold text-[#1E293B] dark:text-[#E2E8F0] mb-1">
                Sequence <span className="text-red-500">*</span>
              </label>
              <input
                type="number"
                min="0"
                required
                value={formOrder}
                onChange={(e) => setFormOrder(Number(e.target.value) || 0)}
                className="w-full h-10 rounded-xl border border-[#E2E8F0] dark:border-[#26304D] bg-white dark:bg-[#111629] px-3.5 text-[13px] text-[#0F172A] dark:text-white focus:border-[#5B46F6] outline-hidden"
              />
              <p className="text-[10.5px] text-[#64748B] dark:text-[#8E98B8] mt-1 leading-tight">
                Order within the city. 0 = day-trip activity, used only on a 0-night day
              </p>
            </div>

            <div>
              <label className="block text-[12.5px] font-semibold text-[#1E293B] dark:text-[#E2E8F0] mb-1">
                Estimated hours
              </label>
              <input
                type="number"
                step="0.5"
                min="0"
                value={formEstimatedHours}
                onChange={(e) => setFormEstimatedHours(parseFloat(e.target.value) || 0)}
                placeholder="6.00"
                className="w-full h-10 rounded-xl border border-[#E2E8F0] dark:border-[#26304D] bg-white dark:bg-[#111629] px-3.5 text-[13px] text-[#0F172A] dark:text-white focus:border-[#5B46F6] outline-hidden"
              />
            </div>

            <div>
              <label className="block text-[12.5px] font-semibold text-[#1E293B] dark:text-[#E2E8F0] mb-1">
                Start time
              </label>
              <div className="relative">
                <input
                  type="text"
                  value={formStartTime}
                  onChange={(e) => setFormStartTime(e.target.value)}
                  placeholder="08:00 AM"
                  className="w-full h-10 rounded-xl border border-[#E2E8F0] dark:border-[#26304D] bg-white dark:bg-[#111629] pl-9 pr-3.5 text-[13px] text-[#0F172A] dark:text-white focus:border-[#5B46F6] outline-hidden"
                />
                <Clock className="w-4 h-4 text-slate-400 absolute left-3 top-3 pointer-events-none" />
              </div>
            </div>
          </div>

          {/* Image Upload Card */}
          <div>
            <label className="block text-[12.5px] font-semibold text-[#1E293B] dark:text-[#E2E8F0] mb-1.5">
              Image
            </label>
            <div className="border-2 border-dashed border-[#E2E8F0] dark:border-[#26304D] rounded-2xl p-4 bg-[#F8FAFC] dark:bg-[#111629] flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-3.5 min-w-0">
                {(() => {
                  const drawerDestCover = resolveSightseeingDestinationImageUrl(
                    formDest,
                    masterDestinations,
                    pdfCoverPhotos
                  );
                  const previewUrl =
                    resolveCrmImageUrl(formImage) || formImage || drawerDestCover;
                  return previewUrl ? (
                    <img
                      src={previewUrl}
                      alt="Sightseeing preview"
                      onError={(e) => handleImageFallbackError(e, drawerDestCover)}
                      className="w-16 h-16 rounded-xl object-cover border border-[#E2E8F0] dark:border-[#26304D] shrink-0"
                    />
                  ) : (
                    <div className="w-16 h-16 rounded-xl bg-white dark:bg-[#151B2E] border border-[#E2E8F0] dark:border-[#26304D] flex items-center justify-center text-[#94A3B8] shrink-0">
                      <ImageIcon className="w-6 h-6" />
                    </div>
                  );
                })()}
                <div>
                  <h4 className="text-[13px] font-semibold text-[#0F172A] dark:text-white">
                    {formImage ? 'Current image' : `${formDest || 'Destination'} default cover`}
                  </h4>
                  <p className="text-[11.5px] text-[#64748B] dark:text-[#8E98B8]">
                    JPG, PNG or GIF, up to 5 MB (auto-uses {formDest || 'destination'} HD cover if not uploaded)
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={handleImageUpload}
                  accept="image/*"
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="px-3.5 py-1.5 text-[12px] font-semibold text-[#5B46F6] dark:text-[#818CF8] bg-white dark:bg-[#151B2E] border border-[#CBD5E1] dark:border-[#26304D] rounded-xl hover:border-[#5B46F6] flex items-center gap-1.5 cursor-pointer shadow-2xs transition"
                >
                  <RotateCw className="w-3.5 h-3.5" />
                  <span>{formImage ? 'Replace' : 'Browse'}</span>
                </button>
                {formImage && (
                  <button
                    type="button"
                    onClick={() => setFormImage('')}
                    className="px-3 py-1.5 text-[12px] font-semibold text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 rounded-xl cursor-pointer transition"
                  >
                    Remove
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Description Rich-Text Editor */}
          <div>
            <label className="block text-[12.5px] font-semibold text-[#1E293B] dark:text-[#E2E8F0] mb-1.5">
              Description
            </label>
            <div className="rounded-xl border border-[#E2E8F0] dark:border-[#26304D] overflow-hidden focus-within:border-[#5B46F6]">
              {/* Toolbar with 16 controls */}
              <div className="flex flex-wrap items-center gap-1 p-2 bg-[#F8FAFC] dark:bg-[#111629] border-b border-[#E2E8F0] dark:border-[#26304D] text-[#64748B] dark:text-[#8E98B8]">
                <button
                  type="button"
                  onClick={() => handleToolbarFormat('description', 'bold')}
                  className="p-1.5 hover:bg-white dark:hover:bg-[#1E2548] hover:text-[#0F172A] dark:hover:text-white rounded transition"
                  title="Bold"
                >
                  <Bold className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => handleToolbarFormat('description', 'italic')}
                  className="p-1.5 hover:bg-white dark:hover:bg-[#1E2548] hover:text-[#0F172A] dark:hover:text-white rounded transition"
                  title="Italic"
                >
                  <Italic className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => handleToolbarFormat('description', 'underline')}
                  className="p-1.5 hover:bg-white dark:hover:bg-[#1E2548] hover:text-[#0F172A] dark:hover:text-white rounded transition"
                  title="Underline"
                >
                  <Underline className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => handleToolbarFormat('description', 'strike')}
                  className="p-1.5 hover:bg-white dark:hover:bg-[#1E2548] hover:text-[#0F172A] dark:hover:text-white rounded transition"
                  title="Strikethrough"
                >
                  <Strikethrough className="w-3.5 h-3.5" />
                </button>
                <div className="w-[1px] h-4 bg-slate-200 dark:bg-slate-700 mx-0.5" />
                <button
                  type="button"
                  onClick={() => handleToolbarFormat('description', 'highlight')}
                  className="p-1.5 hover:bg-white dark:hover:bg-[#1E2548] hover:text-[#0F172A] dark:hover:text-white rounded transition"
                  title="Highlight"
                >
                  <Highlighter className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => handleToolbarFormat('description', 'h2')}
                  className="p-1.5 hover:bg-white dark:hover:bg-[#1E2548] hover:text-[#0F172A] dark:hover:text-white rounded transition"
                  title="Heading 2"
                >
                  <Heading2 className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => handleToolbarFormat('description', 'h3')}
                  className="p-1.5 hover:bg-white dark:hover:bg-[#1E2548] hover:text-[#0F172A] dark:hover:text-white rounded transition"
                  title="Heading 3"
                >
                  <Heading3 className="w-3.5 h-3.5" />
                </button>
                <div className="w-[1px] h-4 bg-slate-200 dark:bg-slate-700 mx-0.5" />
                <button
                  type="button"
                  onClick={() => handleToolbarFormat('description', 'list')}
                  className="p-1.5 hover:bg-white dark:hover:bg-[#1E2548] hover:text-[#0F172A] dark:hover:text-white rounded transition"
                  title="Bullet List"
                >
                  <List className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => handleToolbarFormat('description', 'listOrdered')}
                  className="p-1.5 hover:bg-white dark:hover:bg-[#1E2548] hover:text-[#0F172A] dark:hover:text-white rounded transition"
                  title="Numbered List"
                >
                  <ListOrdered className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => handleToolbarFormat('description', 'quote')}
                  className="p-1.5 hover:bg-white dark:hover:bg-[#1E2548] hover:text-[#0F172A] dark:hover:text-white rounded transition"
                  title="Quote"
                >
                  <Quote className="w-3.5 h-3.5" />
                </button>
                <div className="w-[1px] h-4 bg-slate-200 dark:bg-slate-700 mx-0.5" />
                <button
                  type="button"
                  onClick={() => handleToolbarFormat('description', 'alignLeft')}
                  className="p-1.5 hover:bg-white dark:hover:bg-[#1E2548] hover:text-[#0F172A] dark:hover:text-white rounded transition"
                  title="Align Left"
                >
                  <AlignLeft className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => handleToolbarFormat('description', 'alignCenter')}
                  className="p-1.5 hover:bg-white dark:hover:bg-[#1E2548] hover:text-[#0F172A] dark:hover:text-white rounded transition"
                  title="Align Center"
                >
                  <AlignCenter className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => handleToolbarFormat('description', 'alignRight')}
                  className="p-1.5 hover:bg-white dark:hover:bg-[#1E2548] hover:text-[#0F172A] dark:hover:text-white rounded transition"
                  title="Align Right"
                >
                  <AlignRight className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => handleToolbarFormat('description', 'alignJustify')}
                  className="p-1.5 hover:bg-white dark:hover:bg-[#1E2548] hover:text-[#0F172A] dark:hover:text-white rounded transition"
                  title="Align Justify"
                >
                  <AlignJustify className="w-3.5 h-3.5" />
                </button>
                <div className="w-[1px] h-4 bg-slate-200 dark:bg-slate-700 mx-0.5" />
                <button
                  type="button"
                  onClick={() => handleToolbarFormat('description', 'link')}
                  className="p-1.5 hover:bg-white dark:hover:bg-[#1E2548] hover:text-[#0F172A] dark:hover:text-white rounded transition"
                  title="Insert Link"
                >
                  <LinkIcon className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => handleToolbarFormat('description', 'removeFormat')}
                  className="p-1.5 hover:bg-white dark:hover:bg-[#1E2548] hover:text-[#0F172A] dark:hover:text-white rounded transition"
                  title="Clear Formatting"
                >
                  <RemoveFormatting className="w-3.5 h-3.5" />
                </button>
              </div>

              <textarea
                rows={5}
                value={formDescription}
                onChange={(e) => setFormDescription(e.target.value)}
                placeholder="• Enter bullet points or activity description..."
                className="w-full p-3.5 text-[13px] text-[#0F172A] dark:text-white bg-white dark:bg-[#111629] placeholder:text-[#94A3B8] outline-hidden resize-y font-mono leading-relaxed"
              />
            </div>
          </div>

          {/* Remarks Rich-Text Editor */}
          <div>
            <label className="block text-[12.5px] font-semibold text-[#1E293B] dark:text-[#E2E8F0] mb-1.5">
              Remarks
            </label>
            <div className="rounded-xl border border-[#E2E8F0] dark:border-[#26304D] overflow-hidden focus-within:border-[#5B46F6]">
              {/* Remarks Toolbar */}
              <div className="flex flex-wrap items-center gap-1 p-2 bg-[#F8FAFC] dark:bg-[#111629] border-b border-[#E2E8F0] dark:border-[#26304D] text-[#64748B] dark:text-[#8E98B8]">
                <button
                  type="button"
                  onClick={() => handleToolbarFormat('remarks', 'bold')}
                  className="p-1.5 hover:bg-white dark:hover:bg-[#1E2548] hover:text-[#0F172A] dark:hover:text-white rounded transition"
                  title="Bold"
                >
                  <Bold className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => handleToolbarFormat('remarks', 'italic')}
                  className="p-1.5 hover:bg-white dark:hover:bg-[#1E2548] hover:text-[#0F172A] dark:hover:text-white rounded transition"
                  title="Italic"
                >
                  <Italic className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => handleToolbarFormat('remarks', 'underline')}
                  className="p-1.5 hover:bg-white dark:hover:bg-[#1E2548] hover:text-[#0F172A] dark:hover:text-white rounded transition"
                  title="Underline"
                >
                  <Underline className="w-3.5 h-3.5" />
                </button>
                <div className="w-[1px] h-4 bg-slate-200 dark:bg-slate-700 mx-0.5" />
                <button
                  type="button"
                  onClick={() => handleToolbarFormat('remarks', 'list')}
                  className="p-1.5 hover:bg-white dark:hover:bg-[#1E2548] hover:text-[#0F172A] dark:hover:text-white rounded transition"
                  title="Bullet List"
                >
                  <List className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => handleToolbarFormat('remarks', 'quote')}
                  className="p-1.5 hover:bg-white dark:hover:bg-[#1E2548] hover:text-[#0F172A] dark:hover:text-white rounded transition"
                  title="Quote"
                >
                  <Quote className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => handleToolbarFormat('remarks', 'removeFormat')}
                  className="p-1.5 hover:bg-white dark:hover:bg-[#1E2548] hover:text-[#0F172A] dark:hover:text-white rounded transition"
                  title="Clear Formatting"
                >
                  <RemoveFormatting className="w-3.5 h-3.5" />
                </button>
              </div>

              <textarea
                rows={3}
                value={formRemarks}
                onChange={(e) => setFormRemarks(e.target.value)}
                placeholder="Ferry tickets and resort transfers as per package inclusions. Ferry schedules are subject to weather and sea conditions."
                className="w-full p-3.5 text-[13px] text-[#0F172A] dark:text-white bg-white dark:bg-[#111629] placeholder:text-[#94A3B8] outline-hidden resize-y leading-relaxed"
              />
            </div>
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
                <h3 className="text-[15px] font-bold text-[#0F172A] dark:text-white">Delete Sightseeing</h3>
                <p className="text-[12px] text-[#64748B] dark:text-[#8E98B8]">This action cannot be undone.</p>
              </div>
            </div>

            <p className="text-[13px] text-[#334155] dark:text-[#CBD5E1]">
              Are you sure you want to delete <span className="font-semibold text-[#0F172A] dark:text-white">"{deleteTarget.title}"</span>?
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

export default SightseeingPage;
