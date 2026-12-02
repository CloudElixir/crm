import React, { useState, useMemo, useRef } from 'react';
import { Navigate } from 'react-router-dom';
import {
  Plus,
  Search,
  Car,
  Users,
  X,
  ChevronLeft,
  ChevronRight,
  Pencil,
  Trash2,
  CheckCircle2,
  ImagePlus,
  RotateCw,
} from 'lucide-react';
import { useQuotation } from '@/context/QuotationContext';
import { MasterVehicle } from '@/types/quotation';
import { MasterEditDrawer } from '@/components/masters/MasterEditDrawer';
import { getVehiclePhoto } from '@/data/masterVehicles';
import { handleImageFallbackError, resolveCrmImageUrl } from '@/utils/crmImageRegistry';

const VEHICLE_TYPE_PRESETS = ['Car', 'SUV', 'Coach', 'Van', 'Luxury Sedan'];

const getVehicleTypeBadgeStyle = (type: string): string => {
  const lower = (type || '').toLowerCase();
  if (lower.includes('suv')) {
    return 'border-indigo-200 dark:border-indigo-800/60 bg-indigo-50 dark:bg-indigo-950/40 text-indigo-700 dark:text-indigo-300';
  }
  if (lower.includes('coach') || lower.includes('van')) {
    return 'border-amber-200 dark:border-amber-800/60 bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300';
  }
  if (lower.includes('luxury')) {
    return 'border-purple-200 dark:border-purple-800/60 bg-purple-50 dark:bg-purple-950/40 text-purple-700 dark:text-purple-300';
  }
  return 'border-sky-200 dark:border-sky-800/60 bg-sky-50 dark:bg-sky-950/40 text-sky-700 dark:text-sky-300';
};

export const VehiclesPage: React.FC = () => {
  const { authUser, masterVehicles, addVehicle, updateVehicle, deleteVehicle } = useQuotation();

  // Role Gate: Agency Admin Only -> redirect to /dashboard
  const isAdmin = authUser?.role === 'Agency Admin' || authUser?.role === 'Company Admin' || (authUser?.role as any) === 'admin';
  if (!isAdmin) {
    return <Navigate to="/dashboard" replace state={{ accessDenied: true }} />;
  }

  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState('All');
  const [currentPage, setCurrentPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(50);

  const availableTypes = useMemo(() => {
    const base = ['All', 'Car', 'SUV', 'Coach'];
    const extras = Array.from(
      new Set(
        masterVehicles
          .map((v) => (v.type || '').trim())
          .filter((t) => Boolean(t) && !base.some((b) => b.toLowerCase() === t.toLowerCase()))
      )
    );
    return [...base, ...extras];
  }, [masterVehicles]);

  // Drawer State
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [drawerMode, setDrawerMode] = useState<'add' | 'edit'>('add');
  const [editingVehicle, setEditingVehicle] = useState<MasterVehicle | null>(null);

  // Form Fields
  const [formName, setFormName] = useState('');
  const [formType, setFormType] = useState('Car');
  const [formCapacity, setFormCapacity] = useState(4);
  const [formDescription, setFormDescription] = useState('');
  const [formImageUrl, setFormImageUrl] = useState('');

  const fileInputRef = useRef<HTMLInputElement>(null);

  // Delete State
  const [deleteTarget, setDeleteTarget] = useState<MasterVehicle | null>(null);

  // Toast
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const filteredVehicles = useMemo(() => {
    return masterVehicles.filter((v) => {
      if (typeFilter !== 'All' && v.type.toLowerCase() !== typeFilter.toLowerCase()) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchName = v.name.toLowerCase().includes(q);
        const matchType = v.type.toLowerCase().includes(q);
        const matchDesc = v.description?.toLowerCase().includes(q);
        const matchCap = `${v.capacity} pax`.includes(q);
        if (!matchName && !matchType && !matchDesc && !matchCap) return false;
      }
      return true;
    });
  }, [masterVehicles, typeFilter, searchQuery]);

  const totalPages = Math.ceil(filteredVehicles.length / rowsPerPage) || 1;
  const validPage = Math.min(currentPage, totalPages);
  const paginatedVehicles = useMemo(() => {
    const start = (validPage - 1) * rowsPerPage;
    return filteredVehicles.slice(start, start + rowsPerPage);
  }, [filteredVehicles, validPage, rowsPerPage]);

  const rangeStart = filteredVehicles.length === 0 ? 0 : (validPage - 1) * rowsPerPage + 1;
  const rangeEnd = Math.min(validPage * rowsPerPage, filteredVehicles.length);

  const handleOpenAdd = () => {
    setDrawerMode('add');
    setEditingVehicle(null);
    setFormName('');
    setFormType('Car');
    setFormCapacity(4);
    setFormDescription('');
    setFormImageUrl('');
    setIsDrawerOpen(true);
  };

  const handleOpenEdit = (vehicle: MasterVehicle) => {
    setDrawerMode('edit');
    setEditingVehicle(vehicle);
    setFormName(vehicle.name);
    setFormType(vehicle.type || 'Car');
    setFormCapacity(vehicle.capacity || 4);
    setFormDescription(vehicle.description || '');
    setFormImageUrl(vehicle.imageUrl || '');
    setIsDrawerOpen(true);
  };

  const handleImageFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        alert('File size exceeds 5 MB. Please upload a smaller image.');
        return;
      }
      const reader = new FileReader();
      reader.onload = (evt) => {
        if (evt.target?.result) {
          setFormImageUrl(evt.target.result as string);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSaveVehicle = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formName.trim() || !formType.trim()) return;

    const payload = {
      name: formName.trim(),
      type: formType.trim(),
      capacity: Number(formCapacity) || 4,
      description: formDescription.trim() || undefined,
      imageUrl: formImageUrl || undefined,
    };

    if (drawerMode === 'add') {
      addVehicle(payload);
      showToast(`Vehicle "${formName.trim()}" added successfully`);
    } else if (editingVehicle) {
      updateVehicle(editingVehicle.id, payload);
      showToast(`Vehicle "${formName.trim()}" updated successfully`);
    }

    setIsDrawerOpen(false);
  };

  const handleDeleteConfirm = () => {
    if (!deleteTarget) return;
    deleteVehicle(deleteTarget.id);
    showToast(`Vehicle "${deleteTarget.name}" deleted`);
    setDeleteTarget(null);
  };

  return (
    <div className="bg-[#F4F6FB] dark:bg-[#0E1324] min-h-[calc(100vh-56px)] p-6 space-y-5 text-left">
      {/* Toast */}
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
            Vehicles
          </h1>
          <p className="text-[13px] text-[#64748B] dark:text-[#8E98B8] mt-0.5">
            Cars, coaches and other vehicles for transfers and tours.
          </p>
        </div>

        <button
          type="button"
          onClick={handleOpenAdd}
          className="bg-gradient-to-r from-[#5B46F6] to-[#4F6EF7] hover:opacity-95 text-white rounded-full px-5 py-2 text-[13px] font-semibold flex items-center gap-1.5 shadow-sm cursor-pointer transition"
        >
          <Plus className="w-4 h-4" />
          <span>Add vehicle</span>
        </button>
      </div>

      {/* Filter Row */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5">
          {/* Search Box */}
          <div className="w-full sm:w-[270px] bg-white dark:bg-[#151B2E] border border-[#E2E8F0] dark:border-[#232C47] rounded-xl px-3.5 py-2 flex items-center gap-2 shadow-xs">
            <Search className="w-4 h-4 text-[#94A3B8] shrink-0" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setCurrentPage(1);
              }}
              placeholder="Search name, type or description"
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

          {/* Type Filter Pills */}
          <div className="flex flex-wrap items-center gap-1.5 bg-white dark:bg-[#151B2E] border border-[#E2E8F0] dark:border-[#232C47] rounded-xl p-1 shadow-xs">
            {availableTypes.map((t) => {
              const active = typeFilter.toLowerCase() === t.toLowerCase();
              return (
                <button
                  key={t}
                  type="button"
                  onClick={() => {
                    setTypeFilter(t);
                    setCurrentPage(1);
                  }}
                  className={`px-3 py-1 rounded-lg text-[12px] font-semibold transition cursor-pointer ${
                    active
                      ? 'bg-[#5B46F6] text-white shadow-2xs'
                      : 'text-[#475569] dark:text-[#94A3B8] hover:bg-slate-100 dark:hover:bg-[#1E2548]'
                  }`}
                >
                  {t}
                </button>
              );
            })}
          </div>
        </div>

        {/* Counter */}
        <div className="text-[13px] font-medium text-[#64748B] dark:text-[#8E98B8]">
          {filteredVehicles.length === 0
            ? '0 vehicles'
            : `Showing ${rangeStart}–${rangeEnd} of ${filteredVehicles.length} vehicles`}
        </div>
      </div>

      {/* Indigo-Header Table: VEHICLE | TYPE | CAPACITY | DESCRIPTION | ACTIONS */}
      <div className="bg-white dark:bg-[#151B2E] rounded-2xl border border-[#E2E8F0] dark:border-[#232C47] shadow-sm overflow-x-auto">
        {/* Table Header Row */}
        <div className="min-w-[820px] bg-gradient-to-r from-[#5B46F6] to-[#6366F1] px-6 py-3.5 grid grid-cols-12 gap-3 text-[11px] font-bold uppercase tracking-wider text-white text-left items-center">
          <div className="col-span-3">VEHICLE</div>
          <div className="col-span-2">TYPE</div>
          <div className="col-span-2">MAX CAPACITY</div>
          <div className="col-span-3">DESCRIPTION</div>
          <div className="col-span-2 text-right">ACTIONS</div>
        </div>

        {/* Table Rows */}
        <div className="divide-y divide-[#F1F5F9] dark:divide-[#232C47] text-[13px]">
          {paginatedVehicles.length === 0 ? (
            <div className="py-14 text-center text-[#64748B] dark:text-[#8E98B8]">
              <Car className="w-10 h-10 mx-auto text-[#94A3B8] mb-2 opacity-50" />
              <p className="text-[14px] font-medium">No vehicles found</p>
            </div>
          ) : (
            paginatedVehicles.map((vehicle) => {
              const photoUrl = vehicle.imageUrl || getVehiclePhoto(vehicle.name, vehicle.type);
              return (
                <div
                  key={vehicle.id}
                  className="px-6 py-3.5 grid grid-cols-12 gap-3 min-w-[820px] items-center hover:bg-slate-50/70 dark:hover:bg-white/[0.02] transition-colors"
                >
                  {/* VEHICLE */}
                  <div className="col-span-3 flex items-center gap-3 min-w-0">
                    <img
                      src={resolveCrmImageUrl(photoUrl) || photoUrl}
                      alt={vehicle.name}
                      loading="lazy"
                      onError={(e) =>
                        handleImageFallbackError(
                          e,
                          getVehiclePhoto(vehicle.name, vehicle.type)
                        )
                      }
                      className="w-11 h-11 rounded-xl object-cover shrink-0 border border-[#E2E8F0] dark:border-[#26304D] shadow-2xs"
                    />
                    <div className="min-w-0">
                      <span className="text-[13.5px] font-bold text-[#0F172A] dark:text-white truncate block">
                        {vehicle.name}
                      </span>
                      <span className="text-[11px] text-[#64748B] dark:text-[#8E98B8] block">
                        AC Private Fleet
                      </span>
                    </div>
                  </div>

                  {/* TYPE */}
                  <div className="col-span-2">
                    <span
                      className={`border rounded-full px-2.5 py-0.5 text-[11.5px] font-semibold inline-flex items-center ${getVehicleTypeBadgeStyle(
                        vehicle.type
                      )}`}
                    >
                      {vehicle.type}
                    </span>
                  </div>

                  {/* CAPACITY */}
                  <div className="col-span-2">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800/60 px-2.5 py-0.5 text-[11.5px] font-bold">
                      <Users className="w-3 h-3" />
                      <span>{vehicle.capacity} Pax</span>
                    </span>
                  </div>

                  {/* DESCRIPTION */}
                  <div className="col-span-3 min-w-0">
                    <p
                      className="text-[12px] text-[#475569] dark:text-[#94A3B8] line-clamp-2 leading-relaxed"
                      title={vehicle.description || ''}
                    >
                      {vehicle.description || '—'}
                    </p>
                  </div>

                  {/* ACTIONS */}
                  <div className="col-span-2 flex items-center justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => handleOpenEdit(vehicle)}
                      className="w-8 h-8 rounded-lg bg-[#EEF2FF] dark:bg-[#1E2548] text-[#5B46F6] dark:text-[#818CF8] hover:bg-[#5B46F6] hover:text-white flex items-center justify-center transition cursor-pointer"
                      title="Edit vehicle"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(vehicle)}
                      className="w-8 h-8 rounded-lg bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400 hover:bg-rose-600 hover:text-white flex items-center justify-center transition cursor-pointer"
                      title="Delete vehicle"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Pagination & Rows Per Page */}
        <div className="px-6 py-3.5 border-t border-[#F1F5F9] dark:border-[#232C47] flex flex-wrap items-center justify-between gap-3 text-[12.5px] text-[#64748B] dark:text-[#8E98B8]">
          <div className="flex items-center gap-2">
            <span>Rows per page:</span>
            <select
              value={rowsPerPage}
              onChange={(e) => {
                setRowsPerPage(Number(e.target.value));
                setCurrentPage(1);
              }}
              className="bg-transparent border border-[#CBD5E1] dark:border-[#334155] rounded-md px-2 py-0.5 text-[#0F172A] dark:text-white focus:outline-hidden cursor-pointer"
            >
              <option value={10}>10</option>
              <option value={25}>25</option>
              <option value={50}>50</option>
            </select>
          </div>

          <div className="flex items-center gap-3">
            <span>
              Page {validPage} of {totalPages}
            </span>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                disabled={validPage <= 1}
                className="w-7 h-7 rounded-lg border border-[#CBD5E1] dark:border-[#334155] flex items-center justify-center disabled:opacity-30 disabled:cursor-not-allowed hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                disabled={validPage >= totalPages}
                className="w-7 h-7 rounded-lg border border-[#CBD5E1] dark:border-[#334155] flex items-center justify-center disabled:opacity-30 disabled:cursor-not-allowed hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer"
              >
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Slide-over Drawer for Add / Edit */}
      <MasterEditDrawer
        isOpen={isDrawerOpen}
        onClose={() => setIsDrawerOpen(false)}
        title={drawerMode === 'edit' ? 'Edit vehicle' : 'Add vehicle'}
        subtitle="Vehicles offered for transfers and sightseeing."
        onSubmit={handleSaveVehicle}
        submitLabel={drawerMode === 'edit' ? 'Update' : 'Save'}
        maxWidth="max-w-[440px]"
      >
        <div className="space-y-4">
          {/* Vehicle Name */}
          <div>
            <label className="block text-[12.5px] font-semibold text-[#1E293B] dark:text-[#E2E8F0] mb-1.5">
              Vehicle name <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              required
              value={formName}
              onChange={(e) => setFormName(e.target.value)}
              placeholder="e.g. Vehicle on Disposal"
              className="w-full h-10 rounded-xl border border-[#E2E8F0] dark:border-[#26304D] bg-white dark:bg-[#111629] px-3.5 text-[13px] text-[#0F172A] dark:text-white placeholder:text-[#94A3B8] focus:border-[#5B46F6] outline-hidden"
            />
          </div>

          {/* 2-Column Row: Type & Capacity */}
          <div className="grid grid-cols-2 gap-3.5">
            <div>
              <label className="block text-[12.5px] font-semibold text-[#1E293B] dark:text-[#E2E8F0] mb-1.5">
                Vehicle type <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                list="vehicle-type-presets-list"
                required
                value={formType}
                onChange={(e) => setFormType(e.target.value)}
                placeholder="Car, SUV, Coach, Van..."
                className="w-full h-10 rounded-xl border border-[#E2E8F0] dark:border-[#26304D] bg-white dark:bg-[#111629] px-3.5 text-[13px] text-[#0F172A] dark:text-white focus:border-[#5B46F6] outline-hidden"
              />
              <datalist id="vehicle-type-presets-list">
                {VEHICLE_TYPE_PRESETS.map((preset) => (
                  <option key={preset} value={preset} />
                ))}
              </datalist>
              <span className="text-[11px] text-[#94A3B8] mt-1 block">
                Car, SUV, Coach, Van, or Luxury Sedan
              </span>
            </div>

            <div>
              <label className="block text-[12.5px] font-semibold text-[#1E293B] dark:text-[#E2E8F0] mb-1.5">
                Capacity
              </label>
              <input
                type="number"
                min="1"
                max="60"
                value={formCapacity}
                onChange={(e) => setFormCapacity(parseInt(e.target.value) || 1)}
                placeholder="4"
                className="w-full h-10 rounded-xl border border-[#E2E8F0] dark:border-[#26304D] bg-white dark:bg-[#111629] px-3.5 text-[13px] text-[#0F172A] dark:text-white focus:border-[#5B46F6] outline-hidden"
              />
              <span className="text-[11px] text-[#94A3B8] mt-1 block">
                Number of passengers
              </span>
            </div>
          </div>

          {/* Description */}
          <div>
            <label className="block text-[12.5px] font-semibold text-[#1E293B] dark:text-[#E2E8F0] mb-1.5">
              Description
            </label>
            <textarea
              rows={3}
              value={formDescription}
              onChange={(e) => setFormDescription(e.target.value)}
              placeholder="Features, AC/non-AC, luggage space..."
              className="w-full rounded-xl border border-[#E2E8F0] dark:border-[#26304D] bg-white dark:bg-[#111629] p-3 text-[13px] text-[#0F172A] dark:text-white placeholder:text-[#94A3B8] focus:border-[#5B46F6] outline-hidden resize-none"
            />
          </div>

          {/* Image Upload Box */}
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
                    alt="Vehicle preview"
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
        </div>
      </MasterEditDrawer>

      {/* Delete Confirmation Modal */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-[2px] flex items-center justify-center p-4 animate-in fade-in duration-150">
          <div className="bg-white dark:bg-[#151B2E] border border-[#E2E8F0] dark:border-[#232C47] rounded-2xl w-full max-w-sm p-5 shadow-2xl text-left space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-rose-100 dark:bg-rose-950/50 text-rose-600 flex items-center justify-center shrink-0">
                <Trash2 className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-[15px] font-bold text-[#0F172A] dark:text-white">Delete Vehicle</h3>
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

export default VehiclesPage;
