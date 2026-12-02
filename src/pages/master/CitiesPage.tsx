import React, { useState, useMemo } from 'react';
import { Navigate } from 'react-router-dom';
import {
  Plus,
  Search,
  MapPin,
  Plane,
  X,
  ChevronLeft,
  ChevronRight,
  Pencil,
  Trash2,
  CheckCircle2,
} from 'lucide-react';
import { useQuotation } from '@/context/QuotationContext';
import { MasterCity } from '@/types/quotation';
import { MasterEditDrawer } from '@/components/masters/MasterEditDrawer';
import { INITIAL_MASTER_COUNTRIES } from '@/data/masterCities';

export const CitiesPage: React.FC = () => {
  const { authUser, masterCities, addCity, updateCity, deleteCity } = useQuotation();

  // Role Gate: Agency Admin Only -> redirect to /dashboard
  const isAdmin = authUser?.role === 'Agency Admin' || authUser?.role === 'Company Admin' || (authUser?.role as any) === 'admin';
  if (!isAdmin) {
    return <Navigate to="/dashboard" replace state={{ accessDenied: true }} />;
  }

  // Filters & Pagination
  const [searchQuery, setSearchQuery] = useState('');
  const [countryFilter, setCountryFilter] = useState('All countries');
  const [currentPage, setCurrentPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(25);

  // Drawer & Edit State
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [drawerMode, setDrawerMode] = useState<'add' | 'edit'>('add');
  const [editingCity, setEditingCity] = useState<MasterCity | null>(null);

  // Drawer Form fields
  const [formCountry, setFormCountry] = useState('Australia');
  const [formCityName, setFormCityName] = useState('');
  const [formAirportCode, setFormAirportCode] = useState('');

  // Delete Modal State
  const [deleteTarget, setDeleteTarget] = useState<MasterCity | null>(null);

  // Toast Notification
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  // Dynamic countries list merged from normalized seed countries + live masterCities
  const allCountries = useMemo(() => {
    const set = new Set<string>(INITIAL_MASTER_COUNTRIES.map((c) => c.name));
    masterCities.forEach((c) => {
      if (c.country?.trim()) set.add(c.country.trim());
    });
    return Array.from(set).sort((a, b) => a.localeCompare(b));
  }, [masterCities]);

  // Extract unique countries from data for filter
  const filterCountries = useMemo(() => {
    const list = Array.from(new Set(masterCities.map((c) => c.country).filter(Boolean))).sort();
    return ['All countries', ...list];
  }, [masterCities]);

  // Filtered Cities (diacritic-insensitive on city, country, airport code)
  const filteredCities = useMemo(() => {
    const norm = (val: string) =>
      val.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
    const q = norm(searchQuery);
    return masterCities.filter((c) => {
      if (countryFilter !== 'All countries' && c.country !== countryFilter) return false;
      if (q) {
        const matchesName = norm(c.name).includes(q);
        const matchesCode = (c.airportCode || '').toLowerCase().includes(q);
        const matchesCountry = norm(c.country).includes(q);
        if (!matchesName && !matchesCode && !matchesCountry) return false;
      }
      return true;
    });
  }, [masterCities, countryFilter, searchQuery]);

  // Pagination
  const totalPages = Math.ceil(filteredCities.length / rowsPerPage) || 1;
  const validPage = Math.min(currentPage, totalPages);
  const paginatedCities = useMemo(() => {
    const start = (validPage - 1) * rowsPerPage;
    return filteredCities.slice(start, start + rowsPerPage);
  }, [filteredCities, validPage, rowsPerPage]);

  const rangeStart = filteredCities.length === 0 ? 0 : (validPage - 1) * rowsPerPage + 1;
  const rangeEnd = Math.min(validPage * rowsPerPage, filteredCities.length);

  // Handlers for Drawer
  const handleOpenAdd = () => {
    setDrawerMode('add');
    setEditingCity(null);
    setFormCountry('Australia');
    setFormCityName('');
    setFormAirportCode('');
    setIsDrawerOpen(true);
  };

  const handleOpenEdit = (city: MasterCity) => {
    setDrawerMode('edit');
    setEditingCity(city);
    setFormCountry(city.country || 'Australia');
    setFormCityName(city.name || '');
    setFormAirportCode(city.airportCode === '—' ? '' : city.airportCode || '');
    setIsDrawerOpen(true);
  };

  const handleSaveCity = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formCityName.trim() || !formCountry.trim()) return;

    if (drawerMode === 'add') {
      addCity({
        name: formCityName.trim(),
        country: formCountry.trim(),
        airportCode: formAirportCode.trim().toUpperCase() || '—',
      });
      showToast(`City "${formCityName.trim()}" added successfully`);
    } else if (editingCity) {
      updateCity(editingCity.id, {
        name: formCityName.trim(),
        country: formCountry.trim(),
        airportCode: formAirportCode.trim().toUpperCase() || '—',
      });
      showToast(`City "${formCityName.trim()}" updated successfully`);
    }

    setIsDrawerOpen(false);
  };

  const handleDeleteConfirm = () => {
    if (!deleteTarget) return;
    deleteCity(deleteTarget.id);
    showToast(`City "${deleteTarget.name}" deleted`);
    setDeleteTarget(null);
  };

  return (
    <div className="bg-[#F4F6FB] dark:bg-[#0E1324] min-h-[calc(100vh-56px)] p-6 space-y-5">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed top-5 right-5 z-50 bg-[#0F172A] text-white px-4 py-2.5 rounded-xl shadow-lg text-[13px] font-medium flex items-center gap-2 animate-in slide-in-from-top-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Header Row */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="text-left">
          <h1 className="text-[22px] font-bold text-[#0F172A] dark:text-white">
            Cities
          </h1>
          <p className="text-[13.5px] text-[#64748B] dark:text-[#8E98B8] mt-0.5">
            Cities your hotels, sightseeing and destinations belong to.
          </p>
        </div>

        <button
          type="button"
          onClick={handleOpenAdd}
          className="bg-gradient-to-r from-[#5B46F6] to-[#4F6EF7] hover:opacity-95 text-white rounded-full px-4 py-2 text-[13px] font-semibold flex items-center gap-1.5 shadow-sm cursor-pointer transition"
        >
          <Plus className="w-4 h-4" />
          <span>Add city</span>
        </button>
      </div>

      {/* Controls Row */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5">
          {/* Search Box */}
          <div className="w-full sm:w-[275px] bg-white dark:bg-[#151B2E] border border-[#E2E8F0] dark:border-[#232C47] rounded-xl px-3.5 py-2 flex items-center gap-2 shadow-xs">
            <Search className="w-4 h-4 text-[#94A3B8] shrink-0" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setCurrentPage(1);
              }}
              placeholder="Search city or airport code"
              className="bg-transparent text-[13px] text-[#0F172A] dark:text-white placeholder:text-[#94A3B8] dark:placeholder:text-[#64748B] focus:outline-hidden w-full"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="text-[#94A3B8] hover:text-[#0F172A] dark:hover:text-white cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Country Dropdown */}
          <select
            value={countryFilter}
            onChange={(e) => {
              setCountryFilter(e.target.value);
              setCurrentPage(1);
            }}
            className="bg-white dark:bg-[#151B2E] border border-[#E2E8F0] dark:border-[#232C47] rounded-xl px-3.5 py-2 text-[13px] text-[#334155] dark:text-[#CBD5E1] min-w-[150px] shadow-xs focus:outline-hidden cursor-pointer"
          >
            {filterCountries.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>

        {/* Count Indicator */}
        <div className="text-[13px] font-medium text-[#64748B] dark:text-[#8E98B8]">
          {countryFilter === 'All countries' && !searchQuery.trim()
            ? `1–${Math.min(rowsPerPage, filteredCities.length)} of ${filteredCities.length}`
            : `${rangeStart}–${rangeEnd} of ${filteredCities.length}`}
        </div>
      </div>

      {/* Table Container */}
      <div className="bg-white dark:bg-[#151B2E] rounded-2xl border border-[#E2E8F0] dark:border-[#232C47] shadow-sm overflow-x-auto">
        {/* Table Header Row */}
        <div className="min-w-[760px] bg-gradient-to-r from-[#5B46F6] to-[#4361EE] text-white px-5 py-3.5 text-[11px] font-bold uppercase tracking-wider grid grid-cols-[1.6fr_1.4fr_1.2fr_1fr_0.6fr] items-center gap-3 text-left">
          <div>CITY</div>
          <div>COUNTRY</div>
          <div>AIRPORT CODE</div>
          <div>CREATED</div>
          <div className="text-right">ACTIONS</div>
        </div>

        {/* Table Body */}
        {paginatedCities.length === 0 ? (
          <div className="py-12 text-center text-[#64748B] dark:text-[#8E98B8]">
            <MapPin className="w-10 h-10 mx-auto text-[#94A3B8] mb-2 opacity-50" />
            <p className="text-[14px] font-medium">No cities found</p>
          </div>
        ) : (
          paginatedCities.map((city) => (
            <div
              key={city.id}
              className="min-w-[760px] px-5 py-3.5 border-b border-[#F1F5F9] dark:border-[#232C47] grid grid-cols-[1.6fr_1.4fr_1.2fr_1fr_0.6fr] items-center gap-3 hover:bg-slate-50/70 dark:hover:bg-white/[0.02] transition-colors text-left"
            >
              {/* CITY */}
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-8 h-8 rounded-full bg-[#E0F2FE] dark:bg-[#102A43] text-[#0284C7] dark:text-[#38BDF8] flex items-center justify-center shrink-0">
                  <MapPin className="w-4 h-4" />
                </div>
                <span className="text-[13.5px] font-semibold text-[#0F172A] dark:text-white truncate">
                  {city.name}
                </span>
              </div>

              {/* COUNTRY */}
              <div className="text-[13px] text-[#334155] dark:text-[#CBD5E1] truncate">
                {city.country}
              </div>

              {/* AIRPORT CODE */}
              <div>
                {city.airportCode ? (
                  <span className="bg-[#EEF2FF] dark:bg-[#1E2640] text-[#4338CA] dark:text-[#A5B4FC] px-2.5 py-0.5 rounded-full text-[11px] font-semibold font-mono inline-flex items-center gap-1">
                    <Plane className="w-3 h-3" />
                    <span>{city.airportCode}</span>
                  </span>
                ) : (
                  <span className="text-[12px] text-[#94A3B8] dark:text-[#64748B]">—</span>
                )}
              </div>

              {/* CREATED */}
              <div className="text-[12.5px] text-[#64748B] dark:text-[#8E98B8]">
                {city.createdAt}
              </div>

              {/* ACTIONS */}
              <div className="text-right flex items-center justify-end gap-1.5">
                <button
                  type="button"
                  onClick={() => handleOpenEdit(city)}
                  className="w-8 h-8 rounded-lg bg-[#EEF2FF] dark:bg-[#1E2640] hover:bg-[#5B46F6] dark:hover:bg-[#5B46F6] text-[#5B46F6] hover:text-white inline-flex items-center justify-center transition-colors cursor-pointer"
                  title="Edit city"
                >
                  <Pencil className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setDeleteTarget(city)}
                  className="w-8 h-8 rounded-lg bg-rose-50 dark:bg-rose-950/40 hover:bg-rose-500 text-rose-600 dark:text-rose-400 hover:text-white inline-flex items-center justify-center transition-colors cursor-pointer"
                  title="Delete city"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))
        )}

        {/* Pagination Footer */}
        <div className="px-5 py-3 flex items-center justify-between text-[12.5px] text-[#64748B] dark:text-[#8E98B8] bg-slate-50/50 dark:bg-[#111629]">
          <div>
            Showing {rangeStart}–{rangeEnd} of {filteredCities.length}
          </div>

          <div className="flex items-center gap-3">
            <select
              value={rowsPerPage}
              onChange={(e) => {
                setRowsPerPage(Number(e.target.value));
                setCurrentPage(1);
              }}
              className="border border-[#E2E8F0] dark:border-[#26304D] rounded-lg px-2 py-1 text-[#334155] dark:text-[#CBD5E1] bg-white dark:bg-[#161C30] outline-none cursor-pointer"
            >
              <option value="25">25 / page</option>
              <option value="50">50 / page</option>
              <option value="100">100 / page</option>
            </select>

            <span>
              Page {validPage} of {totalPages}
            </span>

            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                disabled={validPage === 1}
                className="w-7 h-7 rounded-lg border border-[#E2E8F0] dark:border-[#26304D] flex items-center justify-center text-[#475569] dark:text-[#CBD5E1] disabled:opacity-40 disabled:cursor-not-allowed hover:bg-white dark:hover:bg-[#1E2640] transition cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                disabled={validPage === totalPages}
                className="w-7 h-7 rounded-lg border border-[#E2E8F0] dark:border-[#26304D] flex items-center justify-center text-[#475569] dark:text-[#CBD5E1] disabled:opacity-40 disabled:cursor-not-allowed hover:bg-white dark:hover:bg-[#1E2640] transition cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Right Slide-Over Edit / Add Drawer */}
      <MasterEditDrawer
        isOpen={isDrawerOpen}
        onClose={() => setIsDrawerOpen(false)}
        title={drawerMode === 'edit' ? 'Edit city' : 'Add city'}
        subtitle="Cities are used by hotels, sightseeing and destinations."
        onSubmit={handleSaveCity}
        submitLabel={drawerMode === 'edit' ? 'Update' : 'Save'}
      >
        {/* Country Select */}
        <div>
          <label className="text-[12.5px] font-semibold text-[#0F172A] dark:text-white block mb-1.5">
            Country *
          </label>
          <select
            value={formCountry}
            onChange={(e) => setFormCountry(e.target.value)}
            required
            className="w-full rounded-xl border border-[#E2E8F0] dark:border-[#232C47] bg-white dark:bg-[#111629] px-3.5 py-2.5 text-[13.5px] text-[#0F172A] dark:text-white focus:border-[#5B46F6] focus:ring-2 focus:ring-[#5B46F6]/15 outline-none cursor-pointer"
          >
            {allCountries.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>

        {/* City Name Input */}
        <div>
          <label className="text-[12.5px] font-semibold text-[#0F172A] dark:text-white block mb-1.5">
            City name *
          </label>
          <input
            type="text"
            required
            value={formCityName}
            onChange={(e) => setFormCityName(e.target.value)}
            placeholder="e.g. Adelaide"
            className="w-full rounded-xl border border-[#E2E8F0] dark:border-[#232C47] bg-white dark:bg-[#111629] px-3.5 py-2.5 text-[13.5px] text-[#0F172A] dark:text-white focus:border-[#5B46F6] focus:ring-2 focus:ring-[#5B46F6]/15 outline-none"
          />
        </div>

        {/* Airport Code Input */}
        <div>
          <label className="text-[12.5px] font-semibold text-[#0F172A] dark:text-white block mb-1.5">
            Airport code
          </label>
          <input
            type="text"
            value={formAirportCode}
            onChange={(e) => setFormAirportCode(e.target.value.toUpperCase())}
            placeholder="e.g. ADL"
            maxLength={4}
            className="w-full rounded-xl border border-[#E2E8F0] dark:border-[#232C47] bg-white dark:bg-[#111629] px-3.5 py-2.5 text-[13.5px] font-mono text-[#0F172A] dark:text-white focus:border-[#5B46F6] focus:ring-2 focus:ring-[#5B46F6]/15 outline-none uppercase"
          />
          <p className="text-[11.5px] text-[#94A3B8] dark:text-[#64748B] mt-1.5">
            Optional, e.g. BOM, DXB
          </p>
        </div>
      </MasterEditDrawer>

      {/* Delete Confirmation Modal */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-[2px] flex items-center justify-center p-4 animate-in fade-in duration-150">
          <div
            className="bg-white dark:bg-[#151B2E] border border-[#E2E8F0] dark:border-[#232C47] rounded-2xl w-full max-w-md shadow-2xl p-6 text-center animate-in zoom-in-95 duration-150"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="w-12 h-12 rounded-full bg-rose-100 dark:bg-rose-950/60 text-rose-600 dark:text-rose-400 flex items-center justify-center mx-auto mb-3">
              <Trash2 className="w-6 h-6" />
            </div>
            <h3 className="text-[17px] font-bold text-[#0F172A] dark:text-white mb-1.5">
              Delete City "{deleteTarget.name}"?
            </h3>
            <p className="text-[13px] text-[#64748B] dark:text-[#8E98B8] leading-relaxed mb-6">
              Are you sure you want to remove this city? Hotels, sightseeing, and destinations referencing it will remain unaffected.
            </p>
            <div className="flex items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="px-4 py-2 rounded-xl border border-[#E2E8F0] dark:border-[#26304D] text-[#475569] dark:text-[#CBD5E1] text-[13px] font-medium hover:bg-slate-50 dark:hover:bg-[#1E2640] transition cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleDeleteConfirm}
                className="px-5 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-[13px] font-semibold shadow-xs transition cursor-pointer inline-flex items-center gap-1.5"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Yes, Delete</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
