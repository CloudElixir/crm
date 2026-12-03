import React, { useState, useMemo } from 'react';
import {
  ArrowLeft,
  MapPin,
  Plane,
  BedDouble,
  Camera,
  FileCheck2,
  AlertCircle,
  Plus,
  Minus,
  Trash2,
  Info,
  Pencil,
  Zap,
  Save,
  Check,
  PackagePlus,
  Ship,
  Car,
  IdCard,
  BookmarkPlus,
  FileDown,
  Sparkles,
} from 'lucide-react';
import { CoverHeroPhotoPicker } from '@/components/quotations/CoverHeroPhotoPicker';
import { BulletListEditor } from '@/components/quotations/BulletListEditor';
import { TaxCalculatorPanel } from '@/components/quotations/TaxCalculatorPanel';
import { CitySelectCombobox } from '@/components/common/CitySelectCombobox';
import { DestinationSelectCombobox } from '@/components/common/DestinationSelectCombobox';
import { HotelSelectCombobox } from '@/components/common/HotelSelectCombobox';
import { SightseeingSelectCombobox } from '@/components/common/SightseeingSelectCombobox';
import { AirlineSelectCombobox } from '@/components/common/AirlineSelectCombobox';
import { CruiseSelectCombobox } from '@/components/common/CruiseSelectCombobox';
import { VehicleSelectCombobox } from '@/components/common/VehicleSelectCombobox';
import { useQuotation } from '@/context/QuotationContext';
import { resolveAirlineBrandMeta } from '@/data/masterAirlines';
import { resolveDestinationHeroImage } from '@/data/destinationHeroImages';
import { searchMasterHotels } from '@/data/masterHotels';
import {
  getSightseeingPhoto,
  resolveItineraryActivityPhoto,
  resolveSightseeingDestinationImageUrl,
} from '@/data/masterSightseeing';
import { getCruisePhoto, stripHtmlToPlainText } from '@/data/masterCruises';
import {
  resolveVehicleDisplayMeta,
  suggestVehicleForPax,
} from '@/data/masterVehicles';
import {
  computeAddonEffectiveAmount,
  stripAddonFormatting,
} from '@/data/masterAddonServices';
import { handleImageFallbackError, resolveCrmImageUrl } from '@/utils/crmImageRegistry';
import {
  TAX_NOTE_OPTIONS,
  TaxCalcMode,
  TaxCalculationResult,
} from '@/lib/taxCalculator';
import { QuotationTemplate } from '@/types/quotation';

export interface SmartQuotationBuilderProps {
  isEditMode: boolean;
  clientName: string;
  targetLead: any;
  quotationTitle: string;
  setQuotationTitle: (v: string) => void;
  itineraryPackageName: string;
  setItineraryPackageName: (v: string) => void;
  version: string;
  setVersion: (v: string) => void;
  leadStage: string;
  handleLeadStageChange: (v: string) => void;
  customNights: number;
  setCustomNights: (v: number) => void;
  customDays: number;
  setCustomDays: (v: number) => void;
  customDestination: string;
  setCustomDestination: (v: string) => void;
  coverImageUrl?: string;
  setCoverImageUrl?: (v: string) => void;
  adultsCountInput: number;
  setAdultsCountInput: (v: number) => void;
  cwbCountInput: number;
  setCwbCountInput: (v: number) => void;
  cwobCountInput: number;
  setCwobCountInput: (v: number) => void;
  infantCountInput: number;
  setInfantCountInput: (v: number) => void;
  extraBedCountInput: number;
  setExtraBedCountInput: (v: number) => void;
  includeFlight: boolean;
  setIncludeFlight: (v: boolean) => void;
  flightSectionTitle: string;
  setFlightSectionTitle: (v: string) => void;
  flightSectors: any[];
  setFlightSectors: React.Dispatch<React.SetStateAction<any[]>>;
  flightAmount: number;
  setFlightAmount: (v: number) => void;
  includeHotel: boolean;
  setIncludeHotel: (v: boolean) => void;
  hotelOptions: any[];
  setHotelOptions: React.Dispatch<React.SetStateAction<any[]>>;
  hotelAmount: number;
  setHotelAmount: (v: number) => void;
  includeSightseeing: boolean;
  setIncludeSightseeing: (v: boolean) => void;
  itineraryDays: any[];
  setItineraryDays: React.Dispatch<React.SetStateAction<any[]>>;
  sightseeingAmount: number;
  setSightseeingAmount: (v: number) => void;
  includeCruise: boolean;
  setIncludeCruise: (v: boolean) => void;
  cruiseLine: string;
  setCruiseLine: (v: string) => void;
  cruiseCabin: string;
  setCruiseCabin: (v: string) => void;
  cruiseRoute: string;
  setCruiseRoute: (v: string) => void;
  cruiseDescription?: string;
  setCruiseDescription?: (v: string) => void;
  cruiseImageUrl?: string;
  setCruiseImageUrl?: (v: string) => void;
  cruiseType?: string;
  setCruiseType?: (v: string) => void;
  cruiseAmount: number;
  setCruiseAmount: (v: number) => void;
  includeVehicle: boolean;
  setIncludeVehicle: (v: boolean) => void;
  vehicleType: string;
  setVehicleType: (v: string) => void;
  vehicleServiceScope: string;
  setVehicleServiceScope: (v: string) => void;
  vehicleDays: number;
  setVehicleDays: (v: number) => void;
  vehicleDescription?: string;
  setVehicleDescription?: (v: string) => void;
  vehicleManuallyLocked?: boolean;
  setVehicleManuallyLocked?: (v: boolean) => void;
  vehicleAmount: number;
  setVehicleAmount: (v: number) => void;
  includeVisa: boolean;
  setIncludeVisa: (v: boolean) => void;
  visaType: string;
  setVisaType: (v: string) => void;
  visaCountry: string;
  setVisaCountry: (v: string) => void;
  visaValidity: string;
  setVisaValidity: (v: string) => void;
  visaAmount: number;
  setVisaAmount: (v: number) => void;
  addonServices: any[];
  setAddonServices: React.Dispatch<React.SetStateAction<any[]>>;
  onAddCustomAddon?: (custom?: {
    name?: string;
    description?: string;
    price?: number;
    inclusionMode?: 'included' | 'optional';
    pricingMode?: 'per_person' | 'flat';
    saveToMaster?: boolean;
  }) => void;
  pricingCurrency: 'INR' | 'USD' | 'EUR' | 'AED';
  setPricingCurrency: (v: any) => void;
  perAdultPrice: number | string;
  setPerAdultPrice: (v: any) => void;
  perCWBPrice: number | string;
  setPerCWBPrice: (v: any) => void;
  perCWOBPrice: number | string;
  setPerCWOBPrice: (v: any) => void;
  perInfantPrice: number | string;
  setPerInfantPrice: (v: any) => void;
  perExtraBedPrice: number | string;
  setPerExtraBedPrice: (v: any) => void;
  taxNote: string;
  setTaxNote: (v: string) => void;
  gstPercent: number | string;
  setGstPercent: (v: number | string) => void;
  tcsPercent: number | string;
  onChangeTcsPercent: (v: number | string) => void;
  taxCalcMode: TaxCalcMode;
  setTaxCalcMode: (m: TaxCalcMode) => void;
  tcsOnBaseOnly: boolean;
  setTcsOnBaseOnly: (v: boolean) => void;
  taxSummary: TaxCalculationResult;
  netAmount: number | string;
  setNetAmount: (v: any) => void;
  showServiceChargesSeparately: boolean;
  setShowServiceChargesSeparately: (v: boolean) => void;
  markServiceChargesOutside: boolean;
  setMarkServiceChargesOutside: (v: boolean) => void;
  hidePricingInWeblink: boolean;
  setHidePricingInWeblink: (v: boolean) => void;
  showIndividualPricingProminently: boolean;
  setShowIndividualPricingProminently: (v: boolean) => void;
  initialBookingAmount: number | string;
  setInitialBookingAmount: (v: any) => void;
  paymentGatewayLink: string;
  setPaymentGatewayLink: (v: string) => void;
  totalPackagePrice: number;
  margin: number;
  inclusionsText: string;
  setInclusionsText: (v: string) => void;
  exclusionsText: string;
  setExclusionsText: (v: string) => void;
  paymentPoliciesText: string;
  setPaymentPoliciesText: (v: string) => void;
  cancellationPoliciesText: string;
  setCancellationPoliciesText: (v: string) => void;
  bookingTermsText: string;
  setBookingTermsText: (v: string) => void;
  handleCreateQuotation: (e: React.FormEvent) => void;
  onSwitchToClassic: () => void;
  onBack: () => void;
  onOpenQuickAddSightseeing: (dayNumber: number, city: string) => void;
  onOpenEditActivity: (dayNumber: number, actIdx: number, act: any) => void;
  onOpenQuickAddHotel?: (optId: string, hIdx: number, city: string) => void;
  onOpenEditHotel?: (optId: string, hIdx: number) => void;
  masterSightseeing: any[];
  showToast: (msg: string) => void;
  quotationTemplates?: QuotationTemplate[];
  onApplySavedTemplate?: (template: QuotationTemplate) => void;
  onSaveAsTemplate?: () => void;
  onSaveAndPreviewPdf?: () => void;
}

export const SmartQuotationBuilder: React.FC<SmartQuotationBuilderProps> = ({
  isEditMode,
  clientName,
  targetLead,
  quotationTitle,
  setQuotationTitle,
  itineraryPackageName,
  setItineraryPackageName,
  version,
  setVersion,
  leadStage,
  handleLeadStageChange,
  customNights,
  setCustomNights,
  customDays,
  setCustomDays,
  customDestination,
  setCustomDestination,
  coverImageUrl = '',
  setCoverImageUrl,
  adultsCountInput,
  setAdultsCountInput,
  cwbCountInput,
  setCwbCountInput,
  cwobCountInput,
  setCwobCountInput,
  infantCountInput,
  setInfantCountInput,
  extraBedCountInput,
  setExtraBedCountInput,
  includeFlight,
  setIncludeFlight,
  flightSectionTitle,
  setFlightSectionTitle,
  flightSectors,
  setFlightSectors,
  flightAmount,
  setFlightAmount,
  includeHotel,
  setIncludeHotel,
  hotelOptions,
  setHotelOptions,
  hotelAmount,
  setHotelAmount,
  includeSightseeing,
  setIncludeSightseeing,
  itineraryDays,
  setItineraryDays,
  sightseeingAmount,
  setSightseeingAmount,
  includeCruise,
  setIncludeCruise,
  cruiseLine,
  setCruiseLine,
  cruiseCabin,
  setCruiseCabin,
  cruiseRoute,
  setCruiseRoute,
  cruiseDescription = '',
  setCruiseDescription,
  cruiseImageUrl = '',
  setCruiseImageUrl,
  cruiseType = '',
  setCruiseType,
  cruiseAmount,
  setCruiseAmount,
  includeVehicle,
  setIncludeVehicle,
  vehicleType,
  setVehicleType,
  vehicleServiceScope,
  setVehicleServiceScope,
  vehicleDays,
  setVehicleDays,
  vehicleDescription = '',
  setVehicleDescription,
  vehicleManuallyLocked = false,
  setVehicleManuallyLocked,
  vehicleAmount,
  setVehicleAmount,
  includeVisa,
  setIncludeVisa,
  visaType,
  setVisaType,
  visaCountry,
  setVisaCountry,
  visaValidity,
  setVisaValidity,
  visaAmount,
  setVisaAmount,
  addonServices,
  setAddonServices,
  onAddCustomAddon,
  pricingCurrency,
  setPricingCurrency,
  perAdultPrice,
  setPerAdultPrice,
  perCWBPrice,
  setPerCWBPrice,
  perCWOBPrice,
  setPerCWOBPrice,
  perInfantPrice,
  setPerInfantPrice,
  perExtraBedPrice,
  setPerExtraBedPrice,
  taxNote,
  setTaxNote,
  gstPercent,
  setGstPercent,
  tcsPercent,
  onChangeTcsPercent,
  taxCalcMode,
  setTaxCalcMode,
  tcsOnBaseOnly,
  setTcsOnBaseOnly,
  taxSummary,
  netAmount,
  setNetAmount,
  showServiceChargesSeparately,
  setShowServiceChargesSeparately,
  markServiceChargesOutside,
  setMarkServiceChargesOutside,
  hidePricingInWeblink,
  setHidePricingInWeblink,
  showIndividualPricingProminently,
  setShowIndividualPricingProminently,
  initialBookingAmount,
  setInitialBookingAmount,
  paymentGatewayLink,
  setPaymentGatewayLink,
  totalPackagePrice,
  margin,
  inclusionsText,
  setInclusionsText,
  exclusionsText,
  setExclusionsText,
  paymentPoliciesText,
  setPaymentPoliciesText,
  cancellationPoliciesText,
  setCancellationPoliciesText,
  bookingTermsText,
  setBookingTermsText,
  handleCreateQuotation,
  onSwitchToClassic,
  onBack,
  onOpenQuickAddSightseeing,
  onOpenEditActivity,
  onOpenQuickAddHotel,
  onOpenEditHotel,
  showToast,
  quotationTemplates = [],
  onApplySavedTemplate,
  onSaveAsTemplate,
  onSaveAndPreviewPdf,
}) => {
  const {
    masterHotels,
    masterCruises,
    masterVehicles,
    masterAirlines,
    masterDestinations,
    pdfCoverPhotos,
    masterSightseeing: ctxMasterSightseeing,
    addAddonService,
  } = useQuotation();

  const exactDestCoverUrl =
    resolveCrmImageUrl(coverImageUrl) ||
    resolveDestinationHeroImage({
      destination: customDestination,
      title: itineraryPackageName || quotationTitle,
      cities: hotelOptions.flatMap((opt) =>
        (opt.hotels || []).map((h: any) => h.city).filter(Boolean)
      ),
      customCoverImageUrl: coverImageUrl,
      pdfCoverPhotos,
      masterDestinations,
    }).imageUrl ||
    resolveSightseeingDestinationImageUrl(
      customDestination,
      masterDestinations,
      pdfCoverPhotos
    );

  const resolveDayDestFallback = (day: any): string => {
    const dayDest =
      day?.destination && day.destination !== customDestination
        ? day.destination
        : '';
    if (dayDest) {
      return resolveSightseeingDestinationImageUrl(
        dayDest,
        masterDestinations,
        pdfCoverPhotos
      );
    }
    return exactDestCoverUrl;
  };

  const [newAddonName, setNewAddonName] = useState('');
  const [newAddonPrice, setNewAddonPrice] = useState<number>(0);
  const [newAddonSaveMaster, setNewAddonSaveMaster] = useState<boolean>(false);

  const totalPayingPax = Math.max(
    1,
    (Number(adultsCountInput) || 0) +
      (Number(cwbCountInput) || 0) +
      (Number(cwobCountInput) || 0) +
      (Number(extraBedCountInput) || 0) ||
      Number(adultsCountInput) ||
      1
  );

  const includedAddonsTotal = useMemo(
    () =>
      (addonServices || [])
        .filter((a: any) => a?.included && a?.inclusionMode !== 'optional')
        .reduce(
          (sum: number, a: any) =>
            sum + computeAddonEffectiveAmount(a, totalPayingPax),
          0
        ),
    [addonServices, totalPayingPax]
  );

  const optionalAddonsTotal = useMemo(
    () =>
      (addonServices || [])
        .filter((a: any) => a?.included && a?.inclusionMode === 'optional')
        .reduce(
          (sum: number, a: any) =>
            sum + computeAddonEffectiveAmount(a, totalPayingPax),
          0
        ),
    [addonServices, totalPayingPax]
  );

  const totalTravelerPax = Math.max(
    1,
    (Number(adultsCountInput) || 0) +
      (Number(cwbCountInput) || 0) +
      (Number(cwobCountInput) || 0)
  );

  const suggestedPaxVehicle = useMemo(
    () => suggestVehicleForPax(totalTravelerPax, masterVehicles),
    [totalTravelerPax, masterVehicles]
  );

  const matchedMasterVehicle = useMemo(
    () =>
      vehicleType.trim()
        ? resolveVehicleDisplayMeta(vehicleType, masterVehicles)
        : undefined,
    [vehicleType, masterVehicles]
  );

  const matchedMasterCruise = useMemo(() => {
    const lower = (cruiseLine || '').trim().toLowerCase();
    if (!lower) return undefined;
    return masterCruises.find((c) => c.name.toLowerCase() === lower);
  }, [cruiseLine, masterCruises]);

  // Accordion card states: Trip, Flights, Hotels, Itinerary, Extras, Pricing, Policies
  const [openCards, setOpenCards] = useState<Record<string, boolean>>({
    templates: false,
    trip: false,
    flights: false,
    hotels: false,
    itinerary: false,
    extras: false,
    pricing: true, // Pricing expanded by default matching spec
    policies: false,
  });

  const toggleCard = (card: string) => {
    setOpenCards((prev) => ({ ...prev, [card]: !prev[card] }));
  };

  const isAllExpanded = useMemo(() => {
    return ['trip', 'flights', 'hotels', 'itinerary', 'extras', 'pricing', 'policies'].every(
      (c) => openCards[c]
    );
  }, [openCards]);

  const handleToggleAll = () => {
    const nextState = !isAllExpanded;
    setOpenCards({
      templates: nextState,
      trip: nextState,
      flights: nextState,
      hotels: nextState,
      itinerary: nextState,
      extras: nextState,
      pricing: nextState,
      policies: nextState,
    });
  };

  // Active hotel option tab
  const [activeHotelOptionIdx, setActiveHotelOptionIdx] = useState(0);

  // Active policy tab ('inclusions' | 'exclusions' | 'payment' | 'cancellation' | 'terms')
  const [activePolicyTab, setActivePolicyTab] = useState<
    'inclusions' | 'exclusions' | 'payment' | 'cancellation' | 'terms'
  >('inclusions');

  // Validation items to fix
  const validationErrors = useMemo(() => {
    const errors: string[] = [];
    if (Number(perAdultPrice) <= 0) {
      errors.push('Per Adult Price must be greater than 0');
    }
    if (!quotationTitle.trim()) {
      errors.push('Quotation Title is required');
    }
    if (!itineraryPackageName.trim()) {
      errors.push('Package / Itinerary Name is required');
    }
    if (!customDestination.trim()) {
      errors.push('Destination is required');
    }
    if (!taxNote || taxNote === '-- Select tax note --') {
      errors.push('Tax Note on Total Price is required');
    }
    return errors;
  }, [perAdultPrice, quotationTitle, itineraryPackageName, customDestination, taxNote]);

  // Compute how many of the 7 cards are "ready"
  const readyCount = useMemo(() => {
    let count = 0;
    // 1. Trip
    if (quotationTitle.trim() && itineraryPackageName.trim() && customDestination.trim() && adultsCountInput > 0) {
      count++;
    }
    // 2. Flights
    if (!includeFlight || flightSectors.length > 0) {
      count++;
    }
    // 3. Hotels
    if (!includeHotel || (hotelOptions.length > 0 && hotelOptions[0].hotels.length > 0)) {
      count++;
    }
    // 4. Itinerary
    if (!includeSightseeing || itineraryDays.length > 0) {
      count++;
    }
    // 5. Extras (configured/optional)
    count++;
    // 6. Pricing
    if (Number(perAdultPrice) > 0 && Boolean(taxNote) && taxNote !== '-- Select tax note --') {
      count++;
    }
    // 7. Policies
    if (inclusionsText.trim() && exclusionsText.trim()) {
      count++;
    }
    return count;
  }, [
    quotationTitle,
    itineraryPackageName,
    customDestination,
    adultsCountInput,
    includeFlight,
    flightSectors,
    includeHotel,
    hotelOptions,
    includeSightseeing,
    itineraryDays,
    perAdultPrice,
    taxNote,
    inclusionsText,
    exclusionsText,
  ]);

  // Route summary string
  const routeSummary = useMemo(() => {
    if (hotelOptions[0]?.hotels?.length > 1) {
      return hotelOptions[0].hotels
        .map((h: any) => `${h.city || customDestination} ${h.nights || 1}N`)
        .join(' → ');
    }
    return `${customDestination} ${customNights}N`;
  }, [hotelOptions, customDestination, customNights]);

  const roomsCount = Math.max(1, Math.ceil(adultsCountInput / 2));

  // Services list summary for Trip card
  const servicesList = useMemo(() => {
    const list: string[] = [];
    if (includeHotel) list.push('Hotel');
    if (includeSightseeing) list.push('Sightseeing');
    if (includeFlight) list.push('Flight');
    if (includeCruise) list.push('Cruise');
    if (includeVehicle) list.push('Vehicle');
    if (includeVisa) list.push('Visa');
    return list.length > 0 ? list.join(', ') : 'None selected';
  }, [includeHotel, includeSightseeing, includeFlight, includeCruise, includeVehicle, includeVisa]);

  // Hotels names summary
  const hotelsSummary = useMemo(() => {
    if (!hotelOptions[0]?.hotels?.length) return '';
    return hotelOptions[0].hotels
      .map((h: any) => h.hotelName.replace(/\(.*?\)/g, '').trim())
      .slice(0, 3)
      .join(' · ');
  }, [hotelOptions]);

  // Total activities and meal days
  const totalActivitiesCount = useMemo(() => {
    return itineraryDays.reduce((sum, d) => sum + (d.activities?.length || 0), 0);
  }, [itineraryDays]);

  const daysWithMealsCount = useMemo(() => {
    return itineraryDays.filter((d) => d.breakfast || d.lunch || d.dinner).length;
  }, [itineraryDays]);

  // Extras summary
  const extrasSummary = useMemo(() => {
    const items: string[] = [];
    if (includeCruise) items.push(`Cruise (${cruiseLine || 'Included'})`);
    if (includeVehicle) items.push(`Vehicle (${vehicleType || 'Private'})`);
    if (includeVisa) items.push(`Visa (${visaType || 'Assistance'})`);
    const activeAddons = addonServices.filter((a) => a.included);
    if (activeAddons.length > 0) {
      const addonCostLabel =
        includedAddonsTotal > 0
          ? ` (+₹${includedAddonsTotal.toLocaleString('en-IN')})`
          : '';
      items.push(`${activeAddons.length} add-on${activeAddons.length === 1 ? '' : 's'}${addonCostLabel}`);
    }
    return items.length > 0 ? items.join(' · ') : 'None added (cruise, vehicle, visa, add-ons)';
  }, [includeCruise, cruiseLine, includeVehicle, vehicleType, includeVisa, visaType, addonServices, includedAddonsTotal]);

  // Total service amounts
  const includedServiceSectionsTotal = useMemo(() => {
    let sum = 0;
    if (includeFlight) sum += Number(flightAmount) || 0;
    if (includeHotel) sum += Number(hotelAmount) || 0;
    if (includeSightseeing) sum += Number(sightseeingAmount) || 0;
    if (includeCruise) sum += Number(cruiseAmount) || 0;
    if (includeVehicle) sum += Number(vehicleAmount) || 0;
    if (includeVisa) sum += Number(visaAmount) || 0;
    sum += includedAddonsTotal;
    return sum;
  }, [
    includeFlight,
    flightAmount,
    includeHotel,
    hotelAmount,
    includeSightseeing,
    sightseeingAmount,
    includeCruise,
    cruiseAmount,
    includeVehicle,
    vehicleAmount,
    includeVisa,
    visaAmount,
    includedAddonsTotal,
  ]);

  // Show validation popup state
  const [showFixPopover, setShowFixPopover] = useState(false);

  return (
    <div className="bg-[#F4F6FB] dark:bg-[#0E1324] min-h-[calc(100vh-56px)] p-6 pb-28 space-y-5 text-left transition-colors">
      {/* ========================================================= */}
      {/* 1. TOP HEADER BAR                                         */}
      {/* ========================================================= */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <button
            type="button"
            onClick={onBack}
            className="text-[12.5px] font-semibold text-[#5B46F6] dark:text-[#818CF8] hover:underline cursor-pointer inline-flex items-center gap-1 mb-1.5"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Leads / Quotations</span>
          </button>

          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-[22px] font-bold text-[#0F172A] dark:text-white">
              {isEditMode ? 'Edit Quotation' : 'Create Quotation'}
            </h1>
            <span className="bg-indigo-50 dark:bg-indigo-950/50 text-[#5B46F6] dark:text-[#818CF8] border border-indigo-200 dark:border-indigo-900/40 px-2.5 py-0.5 rounded-full text-xs font-semibold">
              Version {version}
            </span>
            <button
              type="button"
              onClick={onSwitchToClassic}
              className="text-[12.5px] font-semibold text-[#5B46F6] dark:text-[#818CF8] hover:underline cursor-pointer"
            >
              Switch to Classic builder
            </button>
          </div>

          <p className="text-[13px] text-[#64748B] dark:text-[#8E98B8] mt-1">
            {clientName} · {customDestination} · {routeSummary} · {customNights} Nights / {customDays} Days · {adultsCountInput} Adults · {cwbCountInput + cwobCountInput} Child · {roomsCount} Rooms
          </p>
        </div>

        {/* Right Progress & Expand all */}
        <div className="flex items-center gap-4 bg-white dark:bg-[#151B2E] border border-[#E2E8F0] dark:border-[#232C47] rounded-xl px-4 py-2.5 shadow-2xs">
          <div className="flex flex-col items-end">
            <span className="text-[12px] font-semibold text-[#0F172A] dark:text-white">
              {readyCount} of 7 ready
            </span>
            <div className="w-28 h-1.5 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden mt-1">
              <div
                className="bg-[#5B46F6] h-full transition-all duration-300"
                style={{ width: `${(readyCount / 7) * 100}%` }}
              />
            </div>
          </div>

          <div className="h-6 w-px bg-slate-200 dark:bg-slate-700" />

          <button
            type="button"
            onClick={handleToggleAll}
            className="text-[12.5px] font-semibold text-[#334155] dark:text-[#CBD5E1] hover:text-[#5B46F6] dark:hover:text-[#818CF8] cursor-pointer"
          >
            {isAllExpanded ? 'Collapse all' : 'Expand all'}
          </button>
        </div>
      </div>

      {/* ========================================================= */}
      {/* 2. CARD 1 — SAVED TEMPLATES                               */}
      {/* ========================================================= */}
      <div className="bg-white dark:bg-[#151B2E] rounded-2xl border border-[#E2E8F0] dark:border-[#232C47] shadow-2xs p-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-amber-100 dark:bg-amber-950/50 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0">
              <Zap className="w-5 h-5 fill-amber-500/20" />
            </div>
            <div>
              <h3 className="text-[14.5px] font-bold text-[#0F172A] dark:text-white">
                Saved templates
              </h3>
              <p className="text-[12px] text-[#64748B] dark:text-[#8E98B8]">
                Pick one to pre-fill every card; you can still change anything before saving.
              </p>
            </div>
          </div>

          <div className="flex flex-col items-end gap-1">
            <select
              defaultValue=""
              onChange={(e) => {
                const val = e.target.value;
                if (!val) return;
                if (val.startsWith('saved:')) {
                  const tmplId = val.slice('saved:'.length);
                  const found = quotationTemplates.find((t) => t.id === tmplId);
                  if (found && onApplySavedTemplate) {
                    onApplySavedTemplate(found);
                  }
                  return;
                }
                if (val === 'kashmir-5n6d') {
                  setItineraryPackageName('5N/6D Kashmir Luxury Tour');
                  setCustomDestination('Kashmir');
                  setCustomNights(5);
                  setCustomDays(6);
                  showToast('Loaded 5N/6D Kashmir Luxury Tour template!');
                } else if (val === 'vietnam-5n6d') {
                  setItineraryPackageName('5N/6D Vietnam Heritage (Hanoi & Da Nang)');
                  setCustomDestination('Vietnam');
                  setCustomNights(5);
                  setCustomDays(6);
                  showToast('Loaded 5N/6D Vietnam Heritage template!');
                } else if (val === 'golden-triangle') {
                  setItineraryPackageName('4N/5D Golden Triangle');
                  setCustomDestination('Delhi-Agra-Jaipur');
                  setCustomNights(4);
                  setCustomDays(5);
                  showToast('Loaded Golden Triangle template!');
                } else if (val === 'kerala-6n7d') {
                  setItineraryPackageName('6N/7D Kerala Backwaters');
                  setCustomDestination('Kerala');
                  setCustomNights(6);
                  setCustomDays(7);
                  showToast('Loaded 6N/7D Kerala Backwaters template!');
                }
              }}
              className="bg-white dark:bg-[#111629] border border-[#E2E8F0] dark:border-[#26304D] rounded-xl px-3.5 py-1.5 text-[12.5px] font-medium text-[#0F172A] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#5B46F6] cursor-pointer"
            >
              <option value="">
                {quotationTemplates.length > 0
                  ? `Select saved template (${quotationTemplates.length} ready)`
                  : 'Start from a saved template'}
              </option>
              {quotationTemplates.length > 0 && (
                <optgroup label="Saved CRM Quotation Templates">
                  {quotationTemplates.map((tmpl) => (
                    <option key={tmpl.id} value={`saved:${tmpl.id}`}>
                      {tmpl.title} ({tmpl.country} · {tmpl.duration})
                    </option>
                  ))}
                </optgroup>
              )}
              <optgroup label="Quick Starter Layouts">
                <option value="kashmir-5n6d">5N/6D Kashmir Luxury Tour</option>
                <option value="vietnam-5n6d">5N/6D Vietnam Heritage (Hanoi &amp; Da Nang)</option>
                <option value="golden-triangle">4N/5D Golden Triangle</option>
                <option value="kerala-6n7d">6N/7D Kerala Backwaters</option>
              </optgroup>
            </select>
            <span className="text-[11px] text-[#64748B] dark:text-[#8E98B8]">
              {quotationTemplates.length > 0
                ? `${quotationTemplates.length} reusable template${quotationTemplates.length === 1 ? '' : 's'} available from Quotation Templates.`
                : 'Save any quotation as a reusable template for 1-click loading.'}
            </span>
          </div>
        </div>
      </div>

      {/* ========================================================= */}
      {/* 3. CARD 2 — TRIP (Green MapPin circle)                    */}
      {/* ========================================================= */}
      <div className="bg-white dark:bg-[#151B2E] rounded-2xl border border-[#E2E8F0] dark:border-[#232C47] shadow-2xs overflow-hidden transition-all">
        {/* Card Header Row */}
        <div className="p-5 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-emerald-100 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
              <MapPin className="w-4 h-4" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-[14.5px] font-bold text-[#0F172A] dark:text-white">
                  Trip
                </h3>
              </div>
              <p className="text-[12.5px] text-[#64748B] dark:text-[#8E98B8] mt-0.5">
                {targetLead?.leadId ? `[${targetLead.leadId}] ` : ''}
                {itineraryPackageName || quotationTitle} · {adultsCountInput} Adults · {cwbCountInput + cwobCountInput} Child · {roomsCount} Rooms · {servicesList}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => toggleCard('trip')}
            className="text-[12.5px] font-semibold text-[#5B46F6] dark:text-[#818CF8] hover:underline cursor-pointer flex items-center gap-1"
          >
            {openCards.trip ? 'Close ^' : 'Edit ⌄'}
          </button>
        </div>

        {/* Expanded Body */}
        {openCards.trip && (
          <div className="p-6 pt-0 border-t border-[#F1F5F9] dark:border-[#232C47] mt-1 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 pt-4">
              <div>
                <label className="block text-[12px] font-semibold text-[#0F172A] dark:text-white mb-1.5">
                  Quotation Title *
                </label>
                <input
                  type="text"
                  value={quotationTitle}
                  onChange={(e) => setQuotationTitle(e.target.value)}
                  placeholder="e.g. Kashmir Package for Bharath"
                  className="w-full rounded-xl border border-[#E2E8F0] dark:border-[#26304D] px-3.5 py-2 text-[12.5px] bg-white dark:bg-[#111629] text-[#0F172A] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#5B46F6]"
                />
              </div>

              <div>
                <label className="block text-[12px] font-semibold text-[#0F172A] dark:text-white mb-1.5">
                  Package / Itinerary Name *
                </label>
                <input
                  type="text"
                  value={itineraryPackageName}
                  onChange={(e) => setItineraryPackageName(e.target.value)}
                  placeholder="e.g. 5N/6D Kashmir Luxury Tour"
                  className="w-full rounded-xl border border-[#E2E8F0] dark:border-[#26304D] px-3.5 py-2 text-[12.5px] bg-white dark:bg-[#111629] text-[#0F172A] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#5B46F6]"
                />
              </div>

              <div>
                <label className="block text-[12px] font-semibold text-[#0F172A] dark:text-white mb-1.5">
                  Destination(s) *
                </label>
                <DestinationSelectCombobox
                  value={customDestination}
                  onChange={setCustomDestination}
                  placeholder="Select destination (e.g. Thailand, Rajasthan, UAE)..."
                  inputClassName="rounded-xl text-[12.5px]"
                />
              </div>

              <div>
                <label className="block text-[12px] font-semibold text-[#0F172A] dark:text-white mb-1.5">
                  Version
                </label>
                <input
                  type="text"
                  value={version}
                  onChange={(e) => setVersion(e.target.value)}
                  className="w-full rounded-xl border border-[#E2E8F0] dark:border-[#26304D] px-3.5 py-2 text-[12.5px] bg-white dark:bg-[#111629] text-[#0F172A] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#5B46F6]"
                />
              </div>

              <div>
                <label className="block text-[12px] font-semibold text-[#0F172A] dark:text-white mb-1.5">
                  Lead Stage
                </label>
                <select
                  value={leadStage}
                  onChange={(e) => handleLeadStageChange(e.target.value)}
                  className="w-full rounded-xl border border-[#E2E8F0] dark:border-[#26304D] px-3.5 py-2 text-[12.5px] bg-white dark:bg-[#111629] text-[#0F172A] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#5B46F6] cursor-pointer"
                >
                  <option value="New Lead">New Lead</option>
                  <option value="Contacted">Contacted</option>
                  <option value="Prospect">Prospect</option>
                  <option value="Quotation Sent">Quotation Sent</option>
                  <option value="In Negotiation">In Negotiation</option>
                  <option value="Payment Awaited">Payment Awaited</option>
                  <option value="Ready to Book">Ready to Book</option>
                  <option value="Booking Confirmed">Booking Confirmed</option>
                </select>
              </div>

              <div className="flex items-center gap-3">
                <div className="flex-1">
                  <label className="block text-[12px] font-semibold text-[#0F172A] dark:text-white mb-1.5">
                    Total Nights
                  </label>
                  <div className="flex items-center border border-[#E2E8F0] dark:border-[#26304D] rounded-xl overflow-hidden bg-white dark:bg-[#111629]">
                    <button
                      type="button"
                      onClick={() => {
                        const n = Math.max(1, customNights - 1);
                        setCustomNights(n);
                        setCustomDays(n + 1);
                      }}
                      className="px-3 py-2 hover:bg-slate-100 dark:hover:bg-[#1E2640] cursor-pointer"
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <span className="flex-1 text-center font-bold text-[13px] text-[#0F172A] dark:text-white">
                      {customNights}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        const n = customNights + 1;
                        setCustomNights(n);
                        setCustomDays(n + 1);
                      }}
                      className="px-3 py-2 hover:bg-slate-100 dark:hover:bg-[#1E2640] cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                <div className="flex-1">
                  <label className="block text-[12px] font-semibold text-[#0F172A] dark:text-white mb-1.5">
                    Total Days
                  </label>
                  <div className="flex items-center border border-[#E2E8F0] dark:border-[#26304D] rounded-xl overflow-hidden bg-white dark:bg-[#111629]">
                    <button
                      type="button"
                      onClick={() => setCustomDays(Math.max(1, customDays - 1))}
                      className="px-3 py-2 hover:bg-slate-100 dark:hover:bg-[#1E2640] cursor-pointer"
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <span className="flex-1 text-center font-bold text-[13px] text-[#0F172A] dark:text-white">
                      {customDays}
                    </span>
                    <button
                      type="button"
                      onClick={() => setCustomDays(customDays + 1)}
                      className="px-3 py-2 hover:bg-slate-100 dark:hover:bg-[#1E2640] cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {setCoverImageUrl && (
              <CoverHeroPhotoPicker
                destination={customDestination}
                title={itineraryPackageName || quotationTitle}
                cities={hotelOptions.flatMap((opt) =>
                  (opt.hotels || []).map((h: any) => h.city).filter(Boolean)
                )}
                coverImageUrl={coverImageUrl}
                onChange={setCoverImageUrl}
              />
            )}

            {/* Travellers Sub-section */}
            <div className="pt-2">
              <label className="block text-[12px] font-bold text-[#0F172A] dark:text-white mb-2">
                Traveller Counts
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
                {/* Adults */}
                <div className="bg-[#F8FAFC] dark:bg-[#111629] p-2.5 rounded-xl border border-[#E2E8F0] dark:border-[#232C47]">
                  <span className="text-[11px] text-[#64748B] dark:text-[#8E98B8] font-medium block mb-1">
                    Adults *
                  </span>
                  <div className="flex items-center justify-between">
                    <button
                      type="button"
                      onClick={() => setAdultsCountInput(Math.max(1, adultsCountInput - 1))}
                      className="w-6 h-6 rounded bg-white dark:bg-[#151B2E] border border-slate-200 dark:border-slate-700 flex items-center justify-center cursor-pointer"
                    >
                      <Minus className="w-3 h-3" />
                    </button>
                    <span className="font-bold text-[13px] text-[#0F172A] dark:text-white">
                      {adultsCountInput}
                    </span>
                    <button
                      type="button"
                      onClick={() => setAdultsCountInput(adultsCountInput + 1)}
                      className="w-6 h-6 rounded bg-white dark:bg-[#151B2E] border border-slate-200 dark:border-slate-700 flex items-center justify-center cursor-pointer"
                    >
                      <Plus className="w-3 h-3" />
                    </button>
                  </div>
                </div>

                {/* Child with bed */}
                <div className="bg-[#F8FAFC] dark:bg-[#111629] p-2.5 rounded-xl border border-[#E2E8F0] dark:border-[#232C47]">
                  <span className="text-[11px] text-[#64748B] dark:text-[#8E98B8] font-medium block mb-1">
                    Child (Bed)
                  </span>
                  <div className="flex items-center justify-between">
                    <button
                      type="button"
                      onClick={() => setCwbCountInput(Math.max(0, cwbCountInput - 1))}
                      className="w-6 h-6 rounded bg-white dark:bg-[#151B2E] border border-slate-200 dark:border-slate-700 flex items-center justify-center cursor-pointer"
                    >
                      <Minus className="w-3 h-3" />
                    </button>
                    <span className="font-bold text-[13px] text-[#0F172A] dark:text-white">
                      {cwbCountInput}
                    </span>
                    <button
                      type="button"
                      onClick={() => setCwbCountInput(cwbCountInput + 1)}
                      className="w-6 h-6 rounded bg-white dark:bg-[#151B2E] border border-slate-200 dark:border-slate-700 flex items-center justify-center cursor-pointer"
                    >
                      <Plus className="w-3 h-3" />
                    </button>
                  </div>
                </div>

                {/* Child without bed */}
                <div className="bg-[#F8FAFC] dark:bg-[#111629] p-2.5 rounded-xl border border-[#E2E8F0] dark:border-[#232C47]">
                  <span className="text-[11px] text-[#64748B] dark:text-[#8E98B8] font-medium block mb-1">
                    Child (No Bed)
                  </span>
                  <div className="flex items-center justify-between">
                    <button
                      type="button"
                      onClick={() => setCwobCountInput(Math.max(0, cwobCountInput - 1))}
                      className="w-6 h-6 rounded bg-white dark:bg-[#151B2E] border border-slate-200 dark:border-slate-700 flex items-center justify-center cursor-pointer"
                    >
                      <Minus className="w-3 h-3" />
                    </button>
                    <span className="font-bold text-[13px] text-[#0F172A] dark:text-white">
                      {cwobCountInput}
                    </span>
                    <button
                      type="button"
                      onClick={() => setCwobCountInput(cwobCountInput + 1)}
                      className="w-6 h-6 rounded bg-white dark:bg-[#151B2E] border border-slate-200 dark:border-slate-700 flex items-center justify-center cursor-pointer"
                    >
                      <Plus className="w-3 h-3" />
                    </button>
                  </div>
                </div>

                {/* Infant */}
                <div className="bg-[#F8FAFC] dark:bg-[#111629] p-2.5 rounded-xl border border-[#E2E8F0] dark:border-[#232C47]">
                  <span className="text-[11px] text-[#64748B] dark:text-[#8E98B8] font-medium block mb-1">
                    Infant
                  </span>
                  <div className="flex items-center justify-between">
                    <button
                      type="button"
                      onClick={() => setInfantCountInput(Math.max(0, infantCountInput - 1))}
                      className="w-6 h-6 rounded bg-white dark:bg-[#151B2E] border border-slate-200 dark:border-slate-700 flex items-center justify-center cursor-pointer"
                    >
                      <Minus className="w-3 h-3" />
                    </button>
                    <span className="font-bold text-[13px] text-[#0F172A] dark:text-white">
                      {infantCountInput}
                    </span>
                    <button
                      type="button"
                      onClick={() => setInfantCountInput(infantCountInput + 1)}
                      className="w-6 h-6 rounded bg-white dark:bg-[#151B2E] border border-slate-200 dark:border-slate-700 flex items-center justify-center cursor-pointer"
                    >
                      <Plus className="w-3 h-3" />
                    </button>
                  </div>
                </div>

                {/* Extra Bed */}
                <div className="bg-[#F8FAFC] dark:bg-[#111629] p-2.5 rounded-xl border border-[#E2E8F0] dark:border-[#232C47]">
                  <span className="text-[11px] text-[#64748B] dark:text-[#8E98B8] font-medium block mb-1">
                    Extra Bed
                  </span>
                  <div className="flex items-center justify-between">
                    <button
                      type="button"
                      onClick={() => setExtraBedCountInput(Math.max(0, extraBedCountInput - 1))}
                      className="w-6 h-6 rounded bg-white dark:bg-[#151B2E] border border-slate-200 dark:border-slate-700 flex items-center justify-center cursor-pointer"
                    >
                      <Minus className="w-3 h-3" />
                    </button>
                    <span className="font-bold text-[13px] text-[#0F172A] dark:text-white">
                      {extraBedCountInput}
                    </span>
                    <button
                      type="button"
                      onClick={() => setExtraBedCountInput(extraBedCountInput + 1)}
                      className="w-6 h-6 rounded bg-white dark:bg-[#151B2E] border border-slate-200 dark:border-slate-700 flex items-center justify-center cursor-pointer"
                    >
                      <Plus className="w-3 h-3" />
                    </button>
                  </div>
                </div>

                {/* Rooms Count */}
                <div className="bg-[#F8FAFC] dark:bg-[#111629] p-2.5 rounded-xl border border-[#E2E8F0] dark:border-[#232C47]">
                  <span className="text-[11px] text-[#64748B] dark:text-[#8E98B8] font-medium block mb-1">
                    Rooms
                  </span>
                  <div className="flex items-center justify-center h-6">
                    <span className="font-bold text-[13px] text-[#5B46F6] dark:text-[#818CF8]">
                      {roomsCount} Rooms
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* ========================================================= */}
      {/* 4. CARD 3 — FLIGHTS (Plane circle)                        */}
      {/* ========================================================= */}
      <div className="bg-white dark:bg-[#151B2E] rounded-2xl border border-[#E2E8F0] dark:border-[#232C47] shadow-2xs overflow-hidden transition-all">
        {/* Card Header Row */}
        <div className="p-5 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-sky-100 dark:bg-sky-950/50 text-sky-600 dark:text-sky-400 flex items-center justify-center shrink-0">
              <Plane className="w-4 h-4" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-[14.5px] font-bold text-[#0F172A] dark:text-white">
                  Flights
                </h3>
              </div>
              <p className="text-[12.5px] text-[#64748B] dark:text-[#8E98B8] mt-0.5">
                {!includeFlight
                  ? 'Not included'
                  : `${flightSectors.length} flights · ${flightSectors
                      .map((s) => `${s.fromSector.split(' ')[0]}→${s.toSector.split(' ')[0]}`)
                      .join(', ')}`}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setIncludeFlight(!includeFlight)}
              className={`px-3 py-1 rounded-full text-[11.5px] font-bold cursor-pointer transition-colors ${
                includeFlight
                  ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300'
                  : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400'
              }`}
            >
              {includeFlight ? 'Included' : 'Off'}
            </button>
            <button
              type="button"
              onClick={() => toggleCard('flights')}
              className="text-[12.5px] font-semibold text-[#5B46F6] dark:text-[#818CF8] hover:underline cursor-pointer flex items-center gap-1"
            >
              {openCards.flights ? 'Close ^' : 'Edit ⌄'}
            </button>
          </div>
        </div>

        {/* Expanded Body */}
        {openCards.flights && (
          <div className="p-6 pt-0 border-t border-[#F1F5F9] dark:border-[#232C47] mt-1 space-y-4">
            <div className="pt-4 flex items-center justify-between gap-4">
              <input
                type="text"
                value={flightSectionTitle}
                onChange={(e) => setFlightSectionTitle(e.target.value)}
                placeholder="Section Title, e.g. Flight Details"
                className="rounded-xl border border-[#E2E8F0] dark:border-[#26304D] px-3.5 py-1.5 text-[12.5px] bg-white dark:bg-[#111629] text-[#0F172A] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#5B46F6]"
              />

              <button
                type="button"
                onClick={() => {
                  setFlightSectors((prev) => [
                    ...prev,
                    {
                      id: `fl-${Date.now()}`,
                      airline: 'IndiGo',
                      flightNumber: '6E-101',
                      fromSector: 'Bengaluru (BLR)',
                      toSector: customDestination,
                      departureTime: '08:00 AM',
                      arrivalTime: '11:00 AM',
                      travelDate: '2026-12-10',
                      cabinClass: 'Economy',
                    },
                  ]);
                }}
                className="bg-[#EEF2FF] dark:bg-indigo-950/40 text-[#5B46F6] dark:text-[#818CF8] hover:bg-indigo-100 px-3.5 py-1.5 rounded-xl text-[12.5px] font-semibold flex items-center gap-1 cursor-pointer transition-colors"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Flight Leg</span>
              </button>
            </div>

            {flightSectors.map((sector, sIdx) => {
              const sectorAirlineMeta = sector.airline
                ? resolveAirlineBrandMeta(sector.airline, masterAirlines)
                : null;
              return (
              <div
                key={sector.id || sIdx}
                className="p-4 rounded-xl border border-[#E2E8F0] dark:border-[#232C47] bg-[#F8FAFC] dark:bg-[#111629] grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-left relative"
              >
                {sectorAirlineMeta?.logoUrl && (
                  <div className="col-span-full flex items-center gap-2.5 pb-1 border-b border-[#E2E8F0]/70 dark:border-[#232C47]/70">
                    <span className="w-8 h-8 rounded-xl bg-white border border-slate-200/90 shadow-2xs p-1 flex items-center justify-center shrink-0 overflow-hidden">
                      <img
                        src={resolveCrmImageUrl(sectorAirlineMeta.logoUrl) || sectorAirlineMeta.logoUrl}
                        alt={sectorAirlineMeta.name}
                        onError={(e) => {
                          e.currentTarget.style.display = 'none';
                        }}
                        className="w-full h-full object-contain"
                      />
                    </span>
                    <span className="text-[12px] font-bold text-[#0F172A] dark:text-white truncate">
                      {sectorAirlineMeta.name}
                    </span>
                    <span className="px-1.5 py-0.5 rounded-full bg-[#EEF2FF] dark:bg-[#1E2548] text-[#4338CA] dark:text-[#A5B4FC] font-mono text-[10px] font-bold">
                      {sector.airlineCode || sectorAirlineMeta.iataCode}
                    </span>
                  </div>
                )}
                <div>
                  <span className="text-[11px] text-[#64748B] dark:text-[#8E98B8] font-medium block mb-1">
                    Airline & Flight #
                  </span>
                  <div className="flex gap-2">
                    <AirlineSelectCombobox
                      value={sector.airline}
                      onChange={(val) => {
                        setFlightSectors((prev) =>
                          prev.map((s, i) => (i === sIdx ? { ...s, airline: val } : s))
                        );
                      }}
                      onSelectAirline={(airline) => {
                        setFlightSectors((prev) =>
                          prev.map((s, i) =>
                            i === sIdx
                              ? {
                                  ...s,
                                  airline: airline.name,
                                  airlineCode: airline.iataCode,
                                  flightNumber:
                                    s.flightNumber && s.flightNumber.trim()
                                      ? s.flightNumber
                                      : airline.iataCode
                                        ? `${airline.iataCode}-`
                                        : '',
                                }
                              : s
                          )
                        );
                      }}
                      placeholder="Airline / IATA..."
                      size="sm"
                      className="w-3/5"
                      inputClassName="rounded-lg py-1 text-[12px] bg-white dark:bg-[#151B2E]"
                    />
                    <input
                      type="text"
                      value={sector.flightNumber}
                      onChange={(e) => {
                        const val = e.target.value;
                        setFlightSectors((prev) =>
                          prev.map((s, i) => (i === sIdx ? { ...s, flightNumber: val } : s))
                        );
                      }}
                      placeholder="6E-554"
                      className="w-2/5 rounded-lg border border-[#E2E8F0] dark:border-[#26304D] px-2.5 py-1 text-[12px] bg-white dark:bg-[#151B2E]"
                    />
                  </div>
                </div>

                <div>
                  <span className="text-[11px] text-[#64748B] dark:text-[#8E98B8] font-medium block mb-1">
                    From → To Sector
                  </span>
                  <div className="flex gap-2">
                    <CitySelectCombobox
                      value={sector.fromSector}
                      onChange={(val) => {
                        setFlightSectors((prev) =>
                          prev.map((s, i) => (i === sIdx ? { ...s, fromSector: val } : s))
                        );
                      }}
                      displayFormat="city-with-code"
                      placeholder="From (e.g. BLR)"
                      size="sm"
                      showIcon={false}
                      className="w-1/2"
                      inputClassName="bg-white dark:bg-[#151B2E]"
                    />
                    <CitySelectCombobox
                      value={sector.toSector}
                      onChange={(val) => {
                        setFlightSectors((prev) =>
                          prev.map((s, i) => (i === sIdx ? { ...s, toSector: val } : s))
                        );
                      }}
                      destination={customDestination}
                      displayFormat="city-with-code"
                      placeholder="To (e.g. DXB)"
                      size="sm"
                      showIcon={false}
                      className="w-1/2"
                      inputClassName="bg-white dark:bg-[#151B2E]"
                    />
                  </div>
                </div>

                <div>
                  <span className="text-[11px] text-[#64748B] dark:text-[#8E98B8] font-medium block mb-1">
                    Departure → Arrival
                  </span>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={sector.departureTime}
                      onChange={(e) => {
                        const val = e.target.value;
                        setFlightSectors((prev) =>
                          prev.map((s, i) => (i === sIdx ? { ...s, departureTime: val } : s))
                        );
                      }}
                      className="w-1/2 rounded-lg border border-[#E2E8F0] dark:border-[#26304D] px-2.5 py-1 text-[12px] bg-white dark:bg-[#151B2E]"
                    />
                    <input
                      type="text"
                      value={sector.arrivalTime}
                      onChange={(e) => {
                        const val = e.target.value;
                        setFlightSectors((prev) =>
                          prev.map((s, i) => (i === sIdx ? { ...s, arrivalTime: val } : s))
                        );
                      }}
                      className="w-1/2 rounded-lg border border-[#E2E8F0] dark:border-[#26304D] px-2.5 py-1 text-[12px] bg-white dark:bg-[#151B2E]"
                    />
                  </div>
                </div>

                <div className="flex items-center justify-between gap-2">
                  <div className="flex-1">
                    <span className="text-[11px] text-[#64748B] dark:text-[#8E98B8] font-medium block mb-1">
                      Travel Date
                    </span>
                    <input
                      type="date"
                      value={sector.travelDate}
                      onChange={(e) => {
                        const val = e.target.value;
                        setFlightSectors((prev) =>
                          prev.map((s, i) => (i === sIdx ? { ...s, travelDate: val } : s))
                        );
                      }}
                      className="w-full rounded-lg border border-[#E2E8F0] dark:border-[#26304D] px-2.5 py-1 text-[12px] bg-white dark:bg-[#151B2E]"
                    />
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      setFlightSectors((prev) => prev.filter((_, i) => i !== sIdx));
                    }}
                    className="w-8 h-8 rounded-lg text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/30 flex items-center justify-center mt-4 cursor-pointer"
                    title="Remove flight"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
              );
            })}

            <div className="flex items-center justify-end gap-3 pt-2">
              <label className="text-[12px] font-semibold text-[#0F172A] dark:text-white">
                Flight Amount (INR):
              </label>
              <input
                type="number"
                value={flightAmount}
                onChange={(e) => setFlightAmount(Number(e.target.value) || 0)}
                className="w-36 rounded-xl border border-[#E2E8F0] dark:border-[#26304D] px-3.5 py-1.5 text-[12.5px] bg-white dark:bg-[#111629] text-right font-bold text-[#0F172A] dark:text-white"
              />
            </div>
          </div>
        )}
      </div>

      {/* ========================================================= */}
      {/* 5. CARD 4 — HOTELS (Emerald BedDouble circle)             */}
      {/* ========================================================= */}
      <div className="bg-white dark:bg-[#151B2E] rounded-2xl border border-[#E2E8F0] dark:border-[#232C47] shadow-2xs overflow-hidden transition-all">
        {/* Card Header Row */}
        <div className="p-5 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-emerald-100 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
              <BedDouble className="w-4 h-4" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-[14.5px] font-bold text-[#0F172A] dark:text-white">
                  Hotels
                </h3>
              </div>
              <p className="text-[12.5px] text-[#64748B] dark:text-[#8E98B8] mt-0.5">
                {!includeHotel ? 'Not included' : hotelsSummary || 'No hotels selected'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setIncludeHotel(!includeHotel)}
              className={`px-3 py-1 rounded-full text-[11.5px] font-bold cursor-pointer transition-colors ${
                includeHotel
                  ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300'
                  : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400'
              }`}
            >
              {includeHotel ? 'Included' : 'Off'}
            </button>
            <button
              type="button"
              onClick={() => toggleCard('hotels')}
              className="text-[12.5px] font-semibold text-[#5B46F6] dark:text-[#818CF8] hover:underline cursor-pointer flex items-center gap-1"
            >
              {openCards.hotels ? 'Close ^' : 'Edit ⌄'}
            </button>
          </div>
        </div>

        {/* Expanded Body */}
        {openCards.hotels && (
          <div className="p-6 pt-0 border-t border-[#F1F5F9] dark:border-[#232C47] mt-1 space-y-4">
            {/* Options Tabs */}
            <div className="flex items-center justify-between gap-3 pt-4 border-b border-[#F1F5F9] dark:border-[#232C47] pb-3">
              <div className="flex items-center gap-2">
                {hotelOptions.map((opt, oIdx) => (
                  <button
                    key={opt.id || oIdx}
                    type="button"
                    onClick={() => setActiveHotelOptionIdx(oIdx)}
                    className={`px-4 py-1.5 rounded-xl text-[12.5px] font-semibold transition-colors cursor-pointer ${
                      activeHotelOptionIdx === oIdx
                        ? 'bg-[#5B46F6] text-white shadow-xs'
                        : 'bg-[#F1F5F9] dark:bg-[#1E2640] text-[#475569] dark:text-[#94A3B8] hover:bg-slate-200'
                    }`}
                  >
                    {opt.title || `Option ${oIdx + 1}`}
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => {
                    const nextIdx = hotelOptions.length + 1;
                    setHotelOptions((prev) => [
                      ...prev,
                      {
                        id: `opt-${nextIdx}`,
                        title: `Option ${nextIdx}`,
                        hotels: [
                          {
                            city: customDestination,
                            hotelName: 'Luxury Palace (4 Star)',
                            starRating: 4,
                            starCategory: '4 Star',
                            ratingScore: 4.8,
                            checkIn: '2026-12-10',
                            checkInTime: '02:00 PM',
                            checkOut: '2026-12-13',
                            checkOutTime: '12:00 PM',
                            roomType: 'Deluxe Room',
                            mealPlan: 'Breakfast Only (CP)',
                            nights: 3,
                            amount: 0,
                            isNonRefundable: true,
                            isRefundable: false,
                            refundableBefore: '',
                            remark: '',
                          },
                        ],
                      },
                    ]);
                    setActiveHotelOptionIdx(hotelOptions.length);
                  }}
                  className="px-3 py-1.5 rounded-xl text-[12px] font-semibold text-[#5B46F6] hover:bg-indigo-50 dark:hover:bg-indigo-950/30 flex items-center gap-1 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Hotel Option</span>
                </button>
              </div>

              <button
                type="button"
                onClick={() => {
                  setHotelOptions((prev) =>
                    prev.map((opt, oIdx) =>
                      oIdx === activeHotelOptionIdx
                        ? {
                            ...opt,
                            hotels: [
                              ...opt.hotels,
                              {
                                city: customDestination,
                                hotelName: 'New Hotel (4 Star)',
                                starRating: 4,
                                starCategory: '4 Star',
                                ratingScore: 4.5,
                                checkIn: '2026-12-10',
                                checkInTime: '02:00 PM',
                                checkOut: '2026-12-12',
                                checkOutTime: '12:00 PM',
                                roomType: 'Standard Room',
                                mealPlan: 'Breakfast Only (CP)',
                                nights: 2,
                                amount: 0,
                                isNonRefundable: true,
                                isRefundable: false,
                                refundableBefore: '',
                                remark: '',
                              },
                            ],
                          }
                        : opt
                    )
                  );
                }}
                className="bg-[#EEF2FF] dark:bg-indigo-950/40 text-[#5B46F6] dark:text-[#818CF8] hover:bg-indigo-100 px-3.5 py-1.5 rounded-xl text-[12.5px] font-semibold flex items-center gap-1 cursor-pointer transition-colors"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Hotel</span>
              </button>
            </div>

            {/* Hotels List in active option */}
            {hotelOptions[activeHotelOptionIdx]?.hotels?.map((hotel: any, hIdx: number) => (
              <div
                key={hIdx}
                className="p-4 rounded-xl border border-[#E2E8F0] dark:border-[#232C47] bg-[#F8FAFC] dark:bg-[#111629] grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-left relative"
              >
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-[11px] text-[#64748B] dark:text-[#8E98B8] font-medium block">
                      Hotel Name
                    </span>
                    <div className="flex items-center gap-1">
                      {onOpenQuickAddHotel && (
                        <button
                          type="button"
                          onClick={() =>
                            onOpenQuickAddHotel(
                              hotelOptions[activeHotelOptionIdx]?.id || 'opt-1',
                              hIdx,
                              hotel.city || 'Srinagar'
                            )
                          }
                          className="w-5 h-5 rounded hover:bg-[#EEF2FF] dark:hover:bg-indigo-950/40 text-[#5B46F6] inline-flex items-center justify-center cursor-pointer transition-colors"
                          title={`Add new hotel to ${hotel.city || 'City'} & select`}
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      )}
                      {onOpenEditHotel && (
                        <button
                          type="button"
                          onClick={() =>
                            onOpenEditHotel(
                              hotelOptions[activeHotelOptionIdx]?.id || 'opt-1',
                              hIdx
                            )
                          }
                          className="w-5 h-5 rounded hover:bg-slate-100 dark:hover:bg-slate-800 text-[#64748B] inline-flex items-center justify-center cursor-pointer transition-colors"
                          title="Edit hotel details & photo"
                        >
                          <Pencil className="w-3 h-3" />
                        </button>
                      )}
                    </div>
                  </div>
                  <HotelSelectCombobox
                    value={hotel.hotelName}
                    city={hotel.city}
                    destination={customDestination}
                    placeholder={`Select hotel in ${hotel.city || customDestination || 'City'}...`}
                    size="sm"
                    inputClassName="rounded-lg py-1 text-[12px] bg-white dark:bg-[#151B2E]"
                    onChange={(val) => {
                      setHotelOptions((prev) =>
                        prev.map((opt, oIdx) =>
                          oIdx === activeHotelOptionIdx
                            ? {
                                ...opt,
                                hotels: opt.hotels.map((h: any, i: number) =>
                                  i === hIdx ? { ...h, hotelName: val } : h
                                ),
                              }
                            : opt
                        )
                      );
                    }}
                    onSelectHotel={(selectedHotel, resolvedImage) => {
                      const starNum = Number(
                        selectedHotel.starCategory || selectedHotel.rating || 4
                      );
                      setHotelOptions((prev) =>
                        prev.map((opt, oIdx) =>
                          oIdx === activeHotelOptionIdx
                            ? {
                                ...opt,
                                hotels: opt.hotels.map((h: any, i: number) =>
                                  i === hIdx
                                    ? {
                                        ...h,
                                        hotelName: selectedHotel.name,
                                        city: selectedHotel.city || h.city,
                                        starRating: starNum,
                                        starCategory: `${starNum} Star`,
                                        ratingScore: selectedHotel.rating || 4.3,
                                        imageUrl: resolvedImage || selectedHotel.imageUrl,
                                        address: selectedHotel.address || h.address,
                                        roomType:
                                          selectedHotel.roomTypes?.[0] ||
                                          h.roomType ||
                                          'Deluxe Room',
                                        mealPlan:
                                          selectedHotel.mealPlans?.[0] ||
                                          h.mealPlan ||
                                          'Breakfast Only (CP)',
                                      }
                                    : h
                                ),
                              }
                            : opt
                        )
                      );
                    }}
                    onOpenFullAddModal={
                      onOpenQuickAddHotel
                        ? () =>
                            onOpenQuickAddHotel(
                              hotelOptions[activeHotelOptionIdx]?.id || 'opt-1',
                              hIdx,
                              hotel.city || customDestination || 'City'
                            )
                        : undefined
                    }
                  />
                </div>

                <div>
                  <span className="text-[11px] text-[#64748B] dark:text-[#8E98B8] font-medium block mb-1">
                    City & Star Rating
                  </span>
                  <div className="flex gap-2">
                    <CitySelectCombobox
                      value={hotel.city}
                      onChange={(val) => {
                        setHotelOptions((prev) =>
                          prev.map((opt, oIdx) => {
                            if (opt && oIdx === activeHotelOptionIdx) {
                              return {
                                ...opt,
                                hotels: opt.hotels.map((h: any, i: number) => {
                                  if (i !== hIdx) return h;
                                  const nextHotel = { ...h, city: val };
                                  if (!String(h.hotelName || '').trim() && val.trim()) {
                                    const defMatch = searchMasterHotels(masterHotels, {
                                      city: val,
                                      destination: customDestination,
                                      defaultOnly: true,
                                      limit: 1,
                                    })[0];
                                    if (defMatch) {
                                      const starNum = Number(
                                        defMatch.starCategory || defMatch.rating || 4
                                      );
                                      return {
                                        ...nextHotel,
                                        hotelName: defMatch.name,
                                        starRating: starNum,
                                        starCategory: `${starNum} Star`,
                                        ratingScore: defMatch.rating || 4.3,
                                        imageUrl:
                                          defMatch.imageUrl || nextHotel.imageUrl,
                                        roomType:
                                          defMatch.roomTypes?.[0] ||
                                          nextHotel.roomType ||
                                          'Deluxe Room',
                                        mealPlan:
                                          defMatch.mealPlans?.[0] ||
                                          nextHotel.mealPlan ||
                                          'Breakfast Only (CP)',
                                      };
                                    }
                                  }
                                  return nextHotel;
                                }),
                              };
                            }
                            return opt;
                          })
                        );
                      }}
                      destination={customDestination}
                      placeholder="City..."
                      size="sm"
                      className="w-1/2"
                      inputClassName="bg-white dark:bg-[#151B2E]"
                    />
                    <select
                      value={hotel.starRating}
                      onChange={(e) => {
                        const val = Number(e.target.value);
                        setHotelOptions((prev) =>
                          prev.map((opt, oIdx) =>
                            oIdx === activeHotelOptionIdx
                              ? {
                                  ...opt,
                                  hotels: opt.hotels.map((h: any, i: number) =>
                                    i === hIdx
                                      ? { ...h, starRating: val, starCategory: `${val} Star` }
                                      : h
                                  ),
                                }
                              : opt
                          )
                        );
                      }}
                      className="w-1/2 rounded-lg border border-[#E2E8F0] dark:border-[#26304D] px-2.5 py-1 text-[12px] bg-white dark:bg-[#151B2E]"
                    >
                      <option value={2}>2 Star ★★</option>
                      <option value={3}>3 Star ★★★</option>
                      <option value={4}>4 Star ★★★★</option>
                      <option value={5}>5 Star ★★★★★</option>
                    </select>
                  </div>
                </div>

                <div>
                  <span className="text-[11px] text-[#64748B] dark:text-[#8E98B8] font-medium block mb-1">
                    Room Type & Meal Plan
                  </span>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      list={`smart-room-types-${activeHotelOptionIdx}-${hIdx}`}
                      value={hotel.roomType}
                      onChange={(e) => {
                        const val = e.target.value;
                        setHotelOptions((prev) =>
                          prev.map((opt, oIdx) =>
                            oIdx === activeHotelOptionIdx
                              ? {
                                  ...opt,
                                  hotels: opt.hotels.map((h: any, i: number) =>
                                    i === hIdx ? { ...h, roomType: val } : h
                                  ),
                                }
                              : opt
                          )
                        );
                      }}
                      className="w-1/2 rounded-lg border border-[#E2E8F0] dark:border-[#26304D] px-2.5 py-1 text-[12px] bg-white dark:bg-[#151B2E]"
                    />
                    <datalist id={`smart-room-types-${activeHotelOptionIdx}-${hIdx}`}>
                      {Array.from(
                        new Set([
                          ...(masterHotels.find(
                            (mh) =>
                              mh.name.toLowerCase() ===
                              String(hotel.hotelName || '')
                                .replace(/\s*\(\d+\s*Star\)/i, '')
                                .trim()
                                .toLowerCase()
                          )?.roomTypes || []),
                          'Standard Room',
                          'Deluxe Room',
                          'Super Deluxe Room',
                          'Executive Suite',
                          'Deluxe Houseboat',
                        ])
                      ).map((rt) => (
                        <option key={rt} value={rt} />
                      ))}
                    </datalist>
                    <select
                      value={hotel.mealPlan}
                      onChange={(e) => {
                        const val = e.target.value;
                        setHotelOptions((prev) =>
                          prev.map((opt, oIdx) =>
                            oIdx === activeHotelOptionIdx
                              ? {
                                  ...opt,
                                  hotels: opt.hotels.map((h: any, i: number) =>
                                    i === hIdx ? { ...h, mealPlan: val } : h
                                  ),
                                }
                              : opt
                          )
                        );
                      }}
                      className="w-1/2 rounded-lg border border-[#E2E8F0] dark:border-[#26304D] px-2.5 py-1 text-[12px] bg-white dark:bg-[#151B2E]"
                    >
                      <option value="Room Only (EP)">Room Only (EP)</option>
                      <option value="EP (Room Only)">EP (Room Only)</option>
                      <option value="Breakfast Only (CP)">CP (Breakfast)</option>
                      <option value="Breakfast & Dinner (MAP)">Breakfast & Dinner (MAP)</option>
                      <option value="MAP (Breakfast + Dinner)">MAP (Dinner+Bf)</option>
                      <option value="All Meals (AP)">All Meals (AP)</option>
                      <option value="AP (All Meals)">AP (All Meals)</option>
                    </select>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-2">
                  <div className="flex-1">
                    <span className="text-[11px] text-[#64748B] dark:text-[#8E98B8] font-medium block mb-1">
                      Nights
                    </span>
                    <input
                      type="number"
                      value={hotel.nights || 1}
                      onChange={(e) => {
                        const val = Number(e.target.value);
                        setHotelOptions((prev) =>
                          prev.map((opt, oIdx) =>
                            oIdx === activeHotelOptionIdx
                              ? {
                                  ...opt,
                                  hotels: opt.hotels.map((h: any, i: number) =>
                                    i === hIdx ? { ...h, nights: val } : h
                                  ),
                                }
                              : opt
                          )
                        );
                      }}
                      className="w-full rounded-lg border border-[#E2E8F0] dark:border-[#26304D] px-2.5 py-1 text-[12px] bg-white dark:bg-[#151B2E]"
                    />
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      setHotelOptions((prev) =>
                        prev.map((opt, oIdx) =>
                          oIdx === activeHotelOptionIdx
                            ? {
                                ...opt,
                                hotels: opt.hotels.filter((_: any, i: number) => i !== hIdx),
                              }
                            : opt
                        )
                      );
                    }}
                    className="w-8 h-8 rounded-lg text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/30 flex items-center justify-center mt-4 cursor-pointer"
                    title="Remove hotel"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}

            <div className="flex items-center justify-end gap-3 pt-2">
              <label className="text-[12px] font-semibold text-[#0F172A] dark:text-white">
                Hotel Amount (INR):
              </label>
              <input
                type="number"
                value={hotelAmount}
                onChange={(e) => setHotelAmount(Number(e.target.value) || 0)}
                className="w-36 rounded-xl border border-[#E2E8F0] dark:border-[#26304D] px-3.5 py-1.5 text-[12.5px] bg-white dark:bg-[#111629] text-right font-bold text-[#0F172A] dark:text-white"
              />
            </div>
          </div>
        )}
      </div>

      {/* ========================================================= */}
      {/* 6. CARD 5 — ITINERARY (Emerald Camera circle)             */}
      {/* ========================================================= */}
      <div className="bg-white dark:bg-[#151B2E] rounded-2xl border border-[#E2E8F0] dark:border-[#232C47] shadow-2xs overflow-hidden transition-all">
        {/* Card Header Row */}
        <div className="p-5 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-emerald-100 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
              <Camera className="w-4 h-4" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-[14.5px] font-bold text-[#0F172A] dark:text-white">
                  Itinerary
                </h3>
              </div>
              <p className="text-[12.5px] text-[#64748B] dark:text-[#8E98B8] mt-0.5">
                {!includeSightseeing
                  ? 'Not included'
                  : `${itineraryDays.length} days · ${totalActivitiesCount} activities · meals on ${daysWithMealsCount} days`}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setIncludeSightseeing(!includeSightseeing)}
              className={`px-3 py-1 rounded-full text-[11.5px] font-bold cursor-pointer transition-colors ${
                includeSightseeing
                  ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300'
                  : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400'
              }`}
            >
              {includeSightseeing ? 'Included' : 'Off'}
            </button>
            <button
              type="button"
              onClick={() => toggleCard('itinerary')}
              className="text-[12.5px] font-semibold text-[#5B46F6] dark:text-[#818CF8] hover:underline cursor-pointer flex items-center gap-1"
            >
              {openCards.itinerary ? 'Close ^' : 'Edit ⌄'}
            </button>
          </div>
        </div>

        {/* Expanded Body */}
        {openCards.itinerary && (
          <div className="p-6 pt-0 border-t border-[#F1F5F9] dark:border-[#232C47] mt-1 space-y-4">
            <div className="pt-4 flex items-center justify-between gap-4">
              <span className="text-[13px] font-bold text-[#0F172A] dark:text-white">
                Day-by-Day Itinerary Plan
              </span>
              <button
                type="button"
                onClick={() => {
                  const nextDayNum = itineraryDays.length + 1;
                  setItineraryDays((prev) => [
                    ...prev,
                    {
                      dayNumber: nextDayNum,
                      title: `Day ${nextDayNum}: Sightseeing`,
                      activities: [],
                      breakfast: true,
                      breakfastMode: 'Include At Hotel',
                      lunch: false,
                      dinner: false,
                      dailyTransfer: 'Shared Transfer',
                    },
                  ]);
                }}
                className="bg-[#EEF2FF] dark:bg-indigo-950/40 text-[#5B46F6] dark:text-[#818CF8] hover:bg-indigo-100 px-3.5 py-1.5 rounded-xl text-[12.5px] font-semibold flex items-center gap-1 cursor-pointer transition-colors"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Day</span>
              </button>
            </div>

            {itineraryDays.map((day, dIdx) => (
              <div
                key={day.dayNumber || dIdx}
                className="p-4 rounded-xl border border-[#E2E8F0] dark:border-[#232C47] bg-[#F8FAFC] dark:bg-[#111629] space-y-3"
              >
                {/* Day Header */}
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-2.5 flex-1 min-w-[240px]">
                    {(() => {
                      const dayDestFallback = resolveDayDestFallback(day);
                      const dayCircleSrc = resolveItineraryActivityPhoto({
                        activityName: day.activities?.[0]?.activityName || day.title,
                        dayTitle: day.title,
                        city: day.city || customDestination,
                        destination: day.destination || customDestination,
                        explicitImageUrl: day.imageUrl || day.activities?.[0]?.imageUrl,
                        masterSightseeing: ctxMasterSightseeing,
                        masterDestinations,
                        pdfCoverPhotos,
                        fallbackDestinationImageUrl: dayDestFallback,
                      });
                      return (
                        <div className="w-11 h-11 rounded-full p-0.5 ring-2 ring-[#1D63B8] bg-white dark:bg-[#151B2E] shadow-2xs shrink-0 overflow-hidden">
                          <img
                            src={resolveCrmImageUrl(dayCircleSrc) || dayDestFallback}
                            alt={day.title || `Day ${day.dayNumber}`}
                            loading="lazy"
                            onError={(e) => handleImageFallbackError(e, dayDestFallback)}
                            className="rounded-full object-cover w-full h-full"
                          />
                        </div>
                      );
                    })()}
                    <input
                      type="text"
                      value={day.title}
                      onChange={(e) => {
                        const val = e.target.value;
                        setItineraryDays((prev) =>
                          prev.map((d, i) => (i === dIdx ? { ...d, title: val } : d))
                        );
                      }}
                      className="flex-1 min-w-[180px] font-bold text-[13.5px] text-[#0F172A] dark:text-white bg-transparent border-b border-transparent hover:border-slate-300 focus:border-[#5B46F6] focus:outline-none"
                    />
                    <CitySelectCombobox
                      value={day.city || ''}
                      onChange={(val) => {
                        setItineraryDays((prev) =>
                          prev.map((d, i) => (i === dIdx ? { ...d, city: val } : d))
                        );
                      }}
                      destination={customDestination}
                      placeholder="Day city..."
                      size="sm"
                      className="w-36 shrink-0"
                    />
                  </div>

                  <div className="flex items-center gap-3">
                    <select
                      value={day.dailyTransfer}
                      onChange={(e) => {
                        const val = e.target.value as any;
                        setItineraryDays((prev) =>
                          prev.map((d, i) => (i === dIdx ? { ...d, dailyTransfer: val } : d))
                        );
                      }}
                      className="rounded-lg border border-[#E2E8F0] dark:border-[#26304D] px-2.5 py-1 text-[11.5px] bg-white dark:bg-[#151B2E]"
                    >
                      <option value="Private Transfer">Private Transfer</option>
                      <option value="Shared Transfer">Shared Transfer</option>
                      <option value="No Transfer">No Transfer</option>
                    </select>

                    <label className="inline-flex items-center gap-1 text-[12px]">
                      <input
                        type="checkbox"
                        checked={day.breakfast}
                        onChange={(e) => {
                          const checked = e.target.checked;
                          setItineraryDays((prev) =>
                            prev.map((d, i) => (i === dIdx ? { ...d, breakfast: checked } : d))
                          );
                        }}
                        className="rounded border-[#E2E8F0] text-[#5B46F6]"
                      />
                      <span>Breakfast</span>
                    </label>

                    <label className="inline-flex items-center gap-1 text-[12px]">
                      <input
                        type="checkbox"
                        checked={day.lunch}
                        onChange={(e) => {
                          const checked = e.target.checked;
                          setItineraryDays((prev) =>
                            prev.map((d, i) => (i === dIdx ? { ...d, lunch: checked } : d))
                          );
                        }}
                        className="rounded border-[#E2E8F0] text-[#5B46F6]"
                      />
                      <span>Lunch</span>
                    </label>

                    <label className="inline-flex items-center gap-1 text-[12px]">
                      <input
                        type="checkbox"
                        checked={day.dinner}
                        onChange={(e) => {
                          const checked = e.target.checked;
                          setItineraryDays((prev) =>
                            prev.map((d, i) => (i === dIdx ? { ...d, dinner: checked } : d))
                          );
                        }}
                        className="rounded border-[#E2E8F0] text-[#5B46F6]"
                      />
                      <span>Dinner</span>
                    </label>

                    <button
                      type="button"
                      onClick={() => {
                        setItineraryDays((prev) => prev.filter((_, i) => i !== dIdx));
                      }}
                      className="text-rose-500 hover:text-rose-700 p-1 cursor-pointer"
                      title="Remove Day"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {/* Activities list for this day */}
                <div className="space-y-2 pt-1">
                  {day.activities?.map((act: any, actIdx: number) => {
                    const actThumbUrl = resolveItineraryActivityPhoto({
                      activityName: act.activityName,
                      dayTitle: day.title,
                      city: day.city || customDestination,
                      destination: customDestination,
                      explicitImageUrl: act.imageUrl,
                      masterSightseeing: ctxMasterSightseeing,
                      masterDestinations,
                      pdfCoverPhotos,
                      fallbackDestinationImageUrl: exactDestCoverUrl,
                    });
                    return (
                    <div
                      key={act.id || actIdx}
                      className="p-3 rounded-lg border border-[#E2E8F0] dark:border-[#232C47] bg-white dark:bg-[#151B2E] flex items-start justify-between gap-3"
                    >
                      <div className="flex items-start gap-2.5 flex-1 min-w-0">
                        <div className="w-11 h-11 rounded-full p-0.5 ring-1 ring-[#1D63B8]/40 bg-white dark:bg-[#151B2E] shrink-0 overflow-hidden mt-0.5">
                          <img
                            src={resolveCrmImageUrl(actThumbUrl) || resolveDayDestFallback(day)}
                            alt={act.activityName || day.title}
                            loading="lazy"
                            onError={(e) =>
                              handleImageFallbackError(e, resolveDayDestFallback(day))
                            }
                            className="rounded-full object-cover w-full h-full"
                          />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="font-mono text-[11px] font-bold text-[#5B46F6] dark:text-[#818CF8]">
                              {act.startTime || '09:00 AM'}
                            </span>
                            <span className="font-bold text-[12.5px] text-[#0F172A] dark:text-white truncate">
                              {act.activityName}
                            </span>
                          </div>
                          {act.bullets && act.bullets.length > 0 && (
                            <ul className="mt-1 list-disc list-inside text-[11.5px] text-[#64748B] dark:text-[#8E98B8] space-y-0.5">
                              {act.bullets.slice(0, 2).map((b: string, bIdx: number) => (
                                <li key={bIdx}>{b}</li>
                              ))}
                            </ul>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => onOpenEditActivity(day.dayNumber, actIdx, act)}
                          className="w-7 h-7 rounded-lg text-slate-500 hover:text-[#5B46F6] hover:bg-slate-100 dark:hover:bg-[#1E2640] flex items-center justify-center cursor-pointer"
                          title="Edit activity"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setItineraryDays((prev) =>
                              prev.map((d, i) =>
                                i === dIdx
                                  ? {
                                      ...d,
                                      activities: d.activities.filter((_: any, idx: number) => idx !== actIdx),
                                    }
                                  : d
                              )
                            );
                          }}
                          className="w-7 h-7 rounded-lg text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/30 flex items-center justify-center cursor-pointer"
                          title="Delete activity"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                  })}

                  {/* Quick-Add Sightseeing Bar for this day (Phase 111) */}
                  <div className="flex flex-wrap items-center gap-2 pt-1.5">
                    <SightseeingSelectCombobox
                      city={day.city || customDestination}
                      destination={customDestination}
                      placeholder={`Add from Master Sightseeing (${day.city || customDestination || 'City'})...`}
                      size="sm"
                      clearOnSelect
                      className="flex-1 min-w-[230px]"
                      onSelectActivity={(item, resolvedPhotoUrl) => {
                        const startStr =
                          item.startTime && item.startTime !== '—' ? item.startTime.trim() : '';
                        const durStr =
                          item.duration && item.duration !== '—'
                            ? item.duration.trim()
                            : item.estimatedHours
                              ? `${item.estimatedHours}h`
                              : '';
                        const timingNote = [startStr, durStr].filter(Boolean).join(' · ');
                        const bulletText = timingNote
                          ? `${item.title} (${timingNote})`
                          : item.title;
                        const photo =
                          resolvedPhotoUrl ||
                          resolveCrmImageUrl(item.imageUrl) ||
                          resolveCrmImageUrl(item.destinationImageUrl) ||
                          getSightseeingPhoto(
                            item.title,
                            item.city || day.city || '',
                            item.destination || customDestination,
                            item.destinationImageUrl || exactDestCoverUrl
                          );

                        setItineraryDays((prev) =>
                          prev.map((d, i) => {
                            if (i !== dIdx) return d;
                            const isGenericTitle =
                              !String(d.title || '').trim() ||
                              /^Day\s+\d+\s*(?::\s*(?:.*Sightseeing.*|Arrival\s*&\s*Leisure|New\s*Day)?)?$/i.test(
                                String(d.title || '').trim()
                              );
                            const newAct = {
                              id: `act-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
                              activityName: item.title,
                              startTime: item.startTime || '09:00 AM',
                              imageUrl: photo,
                              imageCaption: item.imageUrl ? 'Master Image' : 'Activity Photo',
                              bullets: item.description
                                ? item.description.split('\n').filter((l) => l.trim().length > 0)
                                : [bulletText],
                              estimatedHours: item.estimatedHours,
                            };
                            return {
                              ...d,
                              title: isGenericTitle ? `Day ${d.dayNumber}: ${item.title}` : d.title,
                              city: d.city || item.city,
                              activities: [...(d.activities || []), newAct],
                            };
                          })
                        );
                        showToast(`Added "${item.title}" to Day ${day.dayNumber}`);
                      }}
                      onOpenFullAddModal={() =>
                        onOpenQuickAddSightseeing(
                          day.dayNumber,
                          day.city || customDestination || 'City'
                        )
                      }
                    />
                    <button
                      type="button"
                      onClick={() =>
                        onOpenQuickAddSightseeing(
                          day.dayNumber,
                          day.city || (day.title.includes('Pahalgam') ? 'Pahalgam' : customDestination)
                        )
                      }
                      className="bg-[#5B46F6] hover:bg-[#4F46E5] text-white h-8 px-2.5 rounded-lg inline-flex items-center gap-1 text-[11.5px] font-semibold cursor-pointer shrink-0 shadow-xs"
                      title="Quick Add New Sightseeing (Modal)"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>New</span>
                    </button>
                  </div>
                </div>
              </div>
            ))}

            <div className="flex items-center justify-end gap-3 pt-2">
              <label className="text-[12px] font-semibold text-[#0F172A] dark:text-white">
                Sightseeing Amount (INR):
              </label>
              <input
                type="number"
                value={sightseeingAmount}
                onChange={(e) => setSightseeingAmount(Number(e.target.value) || 0)}
                className="w-36 rounded-xl border border-[#E2E8F0] dark:border-[#26304D] px-3.5 py-1.5 text-[12.5px] bg-white dark:bg-[#111629] text-right font-bold text-[#0F172A] dark:text-white"
              />
            </div>
          </div>
        )}
      </div>

      {/* ========================================================= */}
      {/* 7. CARD 6 — EXTRAS (Cube Package circle)                  */}
      {/* ========================================================= */}
      <div className="bg-white dark:bg-[#151B2E] rounded-2xl border border-[#E2E8F0] dark:border-[#232C47] shadow-2xs overflow-hidden transition-all">
        {/* Card Header Row */}
        <div className="p-5 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-purple-100 dark:bg-purple-950/50 text-purple-600 dark:text-purple-400 flex items-center justify-center shrink-0">
              <PackagePlus className="w-4 h-4" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-[14.5px] font-bold text-[#0F172A] dark:text-white">
                  Extras
                </h3>
              </div>
              <p className="text-[12.5px] text-[#64748B] dark:text-[#8E98B8] mt-0.5">
                {extrasSummary}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => toggleCard('extras')}
            className="text-[12.5px] font-semibold text-[#5B46F6] dark:text-[#818CF8] hover:underline cursor-pointer flex items-center gap-1"
          >
            {openCards.extras ? 'Close ^' : 'Edit ⌄'}
          </button>
        </div>

        {/* Expanded Body */}
        {openCards.extras && (
          <div className="p-6 pt-0 border-t border-[#F1F5F9] dark:border-[#232C47] mt-1 space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-4">
              {/* Cruise block */}
              <div className="p-4 rounded-xl border border-[#E2E8F0] dark:border-[#232C47] bg-[#F8FAFC] dark:bg-[#111629]">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <Ship className="w-4 h-4 text-purple-600 dark:text-purple-400" />
                    <span className="font-bold text-[13px] text-[#0F172A] dark:text-white">
                      Cruise
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setIncludeCruise(!includeCruise)}
                    className={`px-2.5 py-0.5 rounded-full text-[10.5px] font-bold cursor-pointer ${
                      includeCruise
                        ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60'
                        : 'bg-slate-200 text-slate-600 dark:bg-slate-800'
                    }`}
                  >
                    {includeCruise ? 'Included' : 'Off'}
                  </button>
                </div>
                {includeCruise && (
                  <div className="space-y-2">
                    <CruiseSelectCombobox
                      size="sm"
                      value={cruiseLine}
                      destination={customDestination}
                      onChange={setCruiseLine}
                      onSelectCruise={(cruise, photoUrl) => {
                        setCruiseLine(cruise.name);
                        const routeStr = [cruise.city, cruise.destination]
                          .filter(Boolean)
                          .join(', ');
                        if (routeStr) setCruiseRoute(routeStr);
                        if (cruise.roomTypes && cruise.roomTypes.length > 0 && cruise.roomTypes[0]?.name) {
                          setCruiseCabin(cruise.roomTypes[0].name);
                        }
                        if (setCruiseDescription) {
                          setCruiseDescription(stripHtmlToPlainText(cruise.description || ''));
                        }
                        if (setCruiseImageUrl) {
                          setCruiseImageUrl(cruise.imageUrl || photoUrl);
                        }
                        if (setCruiseType) {
                          setCruiseType(cruise.cruiseType || '');
                        }
                      }}
                      placeholder="Search master cruise or dinner cruise..."
                    />
                    {cruiseLine.trim() && (
                      <div className="flex items-center gap-2 rounded-lg border border-[#E2E8F0] dark:border-[#26304D] bg-white dark:bg-[#151B2E] p-1.5">
                        <img
                          src={
                            resolveCrmImageUrl(cruiseImageUrl) ||
                            resolveCrmImageUrl(matchedMasterCruise?.imageUrl) ||
                            getCruisePhoto(cruiseLine, cruiseType || matchedMasterCruise?.cruiseType)
                          }
                          alt={cruiseLine}
                          onError={(e) =>
                            handleImageFallbackError(
                              e,
                              getCruisePhoto(cruiseLine, cruiseType || matchedMasterCruise?.cruiseType)
                            )
                          }
                          className="w-9 h-9 rounded-md object-cover shrink-0 border border-[#E2E8F0] dark:border-[#26304D]"
                        />
                        <div className="min-w-0 flex-1">
                          <div className="text-[11px] font-bold text-[#0F172A] dark:text-white truncate">
                            {cruiseLine}
                          </div>
                          <div className="text-[10px] text-[#64748B] dark:text-[#94A3B8] truncate">
                            {cruiseType || matchedMasterCruise?.cruiseType || 'Master Cruise'}
                            {matchedMasterCruise?.roomTypes?.length
                              ? ` · ${matchedMasterCruise.roomTypes.length} cabin types`
                              : ''}
                          </div>
                        </div>
                      </div>
                    )}
                    <input
                      type="text"
                      list="smart-cruise-cabins-list"
                      value={cruiseCabin}
                      onChange={(e) => setCruiseCabin(e.target.value)}
                      placeholder="Cabin / Ticket Category"
                      className="w-full rounded-lg border border-[#E2E8F0] dark:border-[#26304D] px-2.5 py-1 text-[12px] bg-white dark:bg-[#151B2E]"
                    />
                    <datalist id="smart-cruise-cabins-list">
                      {Array.from(
                        new Set([
                          ...(matchedMasterCruise?.roomTypes?.map((rt) => rt.name).filter(Boolean) || []),
                          'Ocean View Stateroom',
                          'Interior Stateroom',
                          'Balcony Stateroom',
                          'Upper Deck Seat',
                          'Open Air Deck',
                          'VIP Table',
                        ])
                      ).map((cab) => (
                        <option key={cab} value={cab} />
                      ))}
                    </datalist>
                    <input
                      type="text"
                      value={cruiseRoute}
                      onChange={(e) => setCruiseRoute(e.target.value)}
                      placeholder="Cruise Route / Ports"
                      className="w-full rounded-lg border border-[#E2E8F0] dark:border-[#26304D] px-2.5 py-1 text-[12px] bg-white dark:bg-[#151B2E]"
                    />
                    {setCruiseDescription && (
                      <textarea
                        rows={2}
                        value={cruiseDescription}
                        onChange={(e) => setCruiseDescription(e.target.value)}
                        placeholder="Cruise highlights & inclusions..."
                        className="w-full rounded-lg border border-[#E2E8F0] dark:border-[#26304D] px-2.5 py-1 text-[11.5px] bg-white dark:bg-[#151B2E] resize-y"
                      />
                    )}
                    <input
                      type="number"
                      value={cruiseAmount}
                      onChange={(e) => setCruiseAmount(Number(e.target.value) || 0)}
                      placeholder="Amount (₹)"
                      className="w-full rounded-lg border border-[#E2E8F0] dark:border-[#26304D] px-2.5 py-1 text-[12px] bg-white dark:bg-[#151B2E]"
                    />
                  </div>
                )}
              </div>

              {/* Vehicle block */}
              <div className="p-4 rounded-xl border border-[#E2E8F0] dark:border-[#232C47] bg-[#F8FAFC] dark:bg-[#111629]">
                <div className="flex items-center justify-between mb-3 gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <Car className="w-4 h-4 text-purple-600 dark:text-purple-400 shrink-0" />
                    <span className="font-bold text-[13px] text-[#0F172A] dark:text-white truncate">
                      Vehicle & Ground
                    </span>
                    {!includeVehicle && suggestedPaxVehicle && (
                      <span className="hidden sm:inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-indigo-50 dark:bg-indigo-950/50 text-indigo-700 dark:text-indigo-300 text-[10px] font-semibold truncate">
                        {suggestedPaxVehicle.name}
                      </span>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => setIncludeVehicle(!includeVehicle)}
                    className={`px-2.5 py-0.5 rounded-full text-[10.5px] font-bold cursor-pointer shrink-0 ${
                      includeVehicle
                        ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60'
                        : 'bg-slate-200 text-slate-600 dark:bg-slate-800'
                    }`}
                  >
                    {includeVehicle ? 'Included' : 'Off'}
                  </button>
                </div>
                {includeVehicle && (
                  <div className="space-y-2">
                    <VehicleSelectCombobox
                      size="sm"
                      value={vehicleType}
                      paxCount={totalTravelerPax}
                      onChange={(val) => {
                        setVehicleManuallyLocked?.(true);
                        setVehicleType(val);
                      }}
                      onSelectVehicle={(veh) => {
                        setVehicleManuallyLocked?.(true);
                        setVehicleType(veh.name);
                        if (veh.description && setVehicleDescription) {
                          setVehicleDescription(veh.description);
                        }
                      }}
                      placeholder="Select or add fleet vehicle..."
                    />
                    <div className="flex flex-wrap items-center justify-between gap-1.5 text-[10.5px]">
                      {matchedMasterVehicle?.matched ? (
                        <span className="inline-flex items-center gap-1 text-[#475569] dark:text-[#94A3B8] font-medium">
                          <Sparkles className="w-3 h-3 text-emerald-600 shrink-0" />
                          <span>
                            {matchedMasterVehicle.vehicleName} ({matchedMasterVehicle.vehicleType} · Up to{' '}
                            {matchedMasterVehicle.capacity || 4} Pax)
                          </span>
                        </span>
                      ) : (
                        <span className="text-[#64748B] dark:text-[#94A3B8]">
                          Pax Fit ({totalTravelerPax} Pax): {suggestedPaxVehicle?.name || 'Custom'}
                        </span>
                      )}
                      {vehicleManuallyLocked && suggestedPaxVehicle && setVehicleManuallyLocked && (
                        <button
                          type="button"
                          onClick={() => {
                            setVehicleManuallyLocked(false);
                            setVehicleType(suggestedPaxVehicle.name);
                            if (suggestedPaxVehicle.description && setVehicleDescription) {
                              setVehicleDescription(suggestedPaxVehicle.description);
                            }
                          }}
                          className="text-[10.5px] font-semibold text-[#5B46F6] dark:text-[#818CF8] hover:underline cursor-pointer"
                        >
                          Use suggested ({suggestedPaxVehicle.name})
                        </button>
                      )}
                    </div>
                    <input
                      type="text"
                      value={vehicleServiceScope}
                      onChange={(e) => setVehicleServiceScope(e.target.value)}
                      placeholder="Service Scope"
                      className="w-full rounded-lg border border-[#E2E8F0] dark:border-[#26304D] px-2.5 py-1 text-[12px] bg-white dark:bg-[#151B2E]"
                    />
                    <input
                      type="number"
                      value={vehicleDays}
                      onChange={(e) => setVehicleDays(Number(e.target.value) || 1)}
                      placeholder="Number of days"
                      className="w-full rounded-lg border border-[#E2E8F0] dark:border-[#26304D] px-2.5 py-1 text-[12px] bg-white dark:bg-[#151B2E]"
                    />
                    {setVehicleDescription && (
                      <textarea
                        rows={2}
                        value={vehicleDescription}
                        onChange={(e) => setVehicleDescription(e.target.value)}
                        placeholder="Vehicle inclusions, AC comfort, driver allowance..."
                        className="w-full rounded-lg border border-[#E2E8F0] dark:border-[#26304D] px-2.5 py-1 text-[11.5px] bg-white dark:bg-[#151B2E] resize-y"
                      />
                    )}
                    <input
                      type="number"
                      value={vehicleAmount}
                      onChange={(e) => setVehicleAmount(Number(e.target.value) || 0)}
                      placeholder="Amount (₹)"
                      className="w-full rounded-lg border border-[#E2E8F0] dark:border-[#26304D] px-2.5 py-1 text-[12px] bg-white dark:bg-[#151B2E]"
                    />
                  </div>
                )}
              </div>

              {/* Visa block */}
              <div className="p-4 rounded-xl border border-[#E2E8F0] dark:border-[#232C47] bg-[#F8FAFC] dark:bg-[#111629]">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <IdCard className="w-4 h-4 text-purple-600 dark:text-purple-400" />
                    <span className="font-bold text-[13px] text-[#0F172A] dark:text-white">
                      Visa Assistance
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setIncludeVisa(!includeVisa)}
                    className={`px-2.5 py-0.5 rounded-full text-[10.5px] font-bold cursor-pointer ${
                      includeVisa
                        ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60'
                        : 'bg-slate-200 text-slate-600 dark:bg-slate-800'
                    }`}
                  >
                    {includeVisa ? 'Included' : 'Off'}
                  </button>
                </div>
                {includeVisa && (
                  <div className="space-y-2">
                    <input
                      type="text"
                      value={visaType}
                      onChange={(e) => setVisaType(e.target.value)}
                      placeholder="Visa Type"
                      className="w-full rounded-lg border border-[#E2E8F0] dark:border-[#26304D] px-2.5 py-1 text-[12px] bg-white dark:bg-[#151B2E]"
                    />
                    <input
                      type="text"
                      value={visaValidity}
                      onChange={(e) => setVisaValidity(e.target.value)}
                      placeholder="Validity"
                      className="w-full rounded-lg border border-[#E2E8F0] dark:border-[#26304D] px-2.5 py-1 text-[12px] bg-white dark:bg-[#151B2E]"
                    />
                    <input
                      type="text"
                      value={visaCountry}
                      onChange={(e) => setVisaCountry(e.target.value)}
                      placeholder="Country / Destination"
                      className="w-full rounded-lg border border-[#E2E8F0] dark:border-[#26304D] px-2.5 py-1 text-[12px] bg-white dark:bg-[#151B2E]"
                    />
                    <input
                      type="number"
                      value={visaAmount}
                      onChange={(e) => setVisaAmount(Number(e.target.value) || 0)}
                      placeholder="Amount (₹)"
                      className="w-full rounded-lg border border-[#E2E8F0] dark:border-[#26304D] px-2.5 py-1 text-[12px] bg-white dark:bg-[#151B2E]"
                    />
                  </div>
                )}
              </div>
            </div>

            {/* Add-on Services Interactive Selector */}
            <div className="rounded-xl border border-[#E2E8F0] dark:border-[#232C47] bg-[#F8FAFC] dark:bg-[#111629] p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <div className="flex items-center gap-2">
                    <PackagePlus className="w-4 h-4 text-[#D97706]" />
                    <span className="text-[13px] font-bold text-[#0F172A] dark:text-white">
                      Add-On Services
                    </span>
                    <span className="px-2 py-0.5 rounded-full bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 text-[10.5px] font-bold">
                      {addonServices.filter((a) => a.included).length} selected
                    </span>
                  </div>
                  <p className="text-[11px] text-[#64748B] dark:text-[#8E98B8] mt-0.5">
                    Toggle Included vs Optional status, Rate (₹), and Per Person (×{totalPayingPax}) vs Flat Total.
                  </p>
                </div>

                <div className="text-right text-[11.5px]">
                  <span className="font-semibold text-emerald-700 dark:text-emerald-400">
                    Included: ₹{includedAddonsTotal.toLocaleString('en-IN')}
                  </span>
                  {optionalAddonsTotal > 0 && (
                    <span className="ml-2 text-amber-700 dark:text-amber-400 font-medium">
                      · Optional: ₹{optionalAddonsTotal.toLocaleString('en-IN')}
                    </span>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                {(addonServices || []).map((addon: any) => {
                  const isIncluded = Boolean(addon.included);
                  const isOptional = addon.inclusionMode === 'optional';
                  const isPerPax = addon.pricingMode === 'per_person';
                  const effectiveLine = computeAddonEffectiveAmount(addon, totalPayingPax);
                  return (
                    <div
                      key={addon.id || addon.name}
                      className={`rounded-xl border p-3 transition-colors ${
                        isIncluded
                          ? isOptional
                            ? 'bg-amber-50/70 dark:bg-amber-950/20 border-amber-300 dark:border-amber-800/60'
                            : 'bg-white dark:bg-[#151B2E] border-emerald-300 dark:border-emerald-800/60 shadow-2xs'
                          : 'bg-white/70 dark:bg-[#151B2E]/60 border-[#E2E8F0] dark:border-[#232C47]'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <label className="flex items-start gap-2 cursor-pointer min-w-0 flex-1">
                          <input
                            type="checkbox"
                            checked={isIncluded}
                            onChange={(e) => {
                              const checked = e.target.checked;
                              setAddonServices((prev) =>
                                prev.map((a) =>
                                  a.id === addon.id ? { ...a, included: checked } : a
                                )
                              );
                            }}
                            className="mt-0.5 w-4 h-4 rounded border-[#CBD5E1] text-[#D97706] focus:ring-[#D97706] cursor-pointer shrink-0"
                          />
                          <div className="min-w-0">
                            <span className="text-[12.5px] font-bold text-[#0F172A] dark:text-white block truncate">
                              {addon.title || addon.name}
                            </span>
                            {addon.description && (
                              <span className="text-[10.5px] text-[#64748B] dark:text-[#8E98B8] line-clamp-1 block">
                                {stripAddonFormatting(addon.description)}
                              </span>
                            )}
                          </div>
                        </label>
                        {effectiveLine > 0 && isIncluded && (
                          <span
                            className={`shrink-0 text-[11px] font-bold px-2 py-0.5 rounded-md ${
                              isOptional
                                ? 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300'
                                : 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300'
                            }`}
                          >
                            {isOptional ? 'Opt ' : '+'}₹{effectiveLine.toLocaleString('en-IN')}
                          </span>
                        )}
                      </div>

                      {isIncluded && (
                        <div className="mt-2.5 pt-2.5 border-t border-slate-200/70 dark:border-[#232C47] space-y-2">
                          <div className="grid grid-cols-2 gap-1.5 text-[10.5px] font-semibold">
                            <button
                              type="button"
                              onClick={() =>
                                setAddonServices((prev) =>
                                  prev.map((a) =>
                                    a.id === addon.id ? { ...a, inclusionMode: 'included' } : a
                                  )
                                )
                              }
                              className={`py-1 px-2 rounded-lg transition cursor-pointer ${
                                !isOptional
                                  ? 'bg-emerald-600 text-white'
                                  : 'bg-slate-100 dark:bg-[#111629] text-[#64748B] dark:text-[#94A3B8]'
                              }`}
                            >
                              Included in Package
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                setAddonServices((prev) =>
                                  prev.map((a) =>
                                    a.id === addon.id ? { ...a, inclusionMode: 'optional' } : a
                                  )
                                )
                              }
                              className={`py-1 px-2 rounded-lg transition cursor-pointer ${
                                isOptional
                                  ? 'bg-amber-600 text-white'
                                  : 'bg-slate-100 dark:bg-[#111629] text-[#64748B] dark:text-[#94A3B8]'
                              }`}
                            >
                              Optional / Add-on Cost
                            </button>
                          </div>

                          <div className="flex flex-wrap items-center gap-1.5">
                            <div className="relative flex-1 min-w-[95px]">
                              <span className="absolute left-2 top-1/2 -translate-y-1/2 text-[11px] font-semibold text-[#64748B]">
                                ₹
                              </span>
                              <input
                                type="number"
                                min={0}
                                value={addon.price ?? 0}
                                onChange={(e) => {
                                  const val = Number(e.target.value) || 0;
                                  setAddonServices((prev) =>
                                    prev.map((a) =>
                                      a.id === addon.id ? { ...a, price: val } : a
                                    )
                                  );
                                }}
                                placeholder="0"
                                className="w-full rounded-lg border border-[#E2E8F0] dark:border-[#26304D] pl-5 pr-2 py-1 text-[12px] font-semibold bg-white dark:bg-[#151B2E] text-right"
                              />
                            </div>

                            <div className="flex items-center gap-1 bg-slate-100 dark:bg-[#111629] rounded-lg p-0.5 text-[10.5px] font-semibold">
                              <button
                                type="button"
                                onClick={() =>
                                  setAddonServices((prev) =>
                                    prev.map((a) =>
                                      a.id === addon.id ? { ...a, pricingMode: 'per_person' } : a
                                    )
                                  )
                                }
                                className={`px-2 py-1 rounded-md transition cursor-pointer ${
                                  isPerPax
                                    ? 'bg-[#5B46F6] text-white'
                                    : 'text-[#64748B] dark:text-[#94A3B8]'
                                }`}
                              >
                                × {totalPayingPax} Pax
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  setAddonServices((prev) =>
                                    prev.map((a) =>
                                      a.id === addon.id ? { ...a, pricingMode: 'flat' } : a
                                    )
                                  )
                                }
                                className={`px-2 py-1 rounded-md transition cursor-pointer ${
                                  !isPerPax
                                    ? 'bg-[#5B46F6] text-white'
                                    : 'text-[#64748B] dark:text-[#94A3B8]'
                                }`}
                              >
                                Flat Total
                              </button>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              {/* Inline + Add Custom Service bar */}
              <div className="pt-2 border-t border-[#E2E8F0] dark:border-[#232C47] flex flex-wrap items-center gap-2">
                <input
                  type="text"
                  value={newAddonName}
                  onChange={(e) => setNewAddonName(e.target.value)}
                  placeholder="Custom add-on name (e.g. Lounge Access, Candlelight Dinner)..."
                  className="flex-1 min-w-[180px] rounded-lg border border-[#E2E8F0] dark:border-[#26304D] bg-white dark:bg-[#151B2E] px-3 py-1.5 text-[12px] text-[#0F172A] dark:text-white"
                />
                <input
                  type="number"
                  min={0}
                  value={newAddonPrice || ''}
                  onChange={(e) => setNewAddonPrice(Number(e.target.value) || 0)}
                  placeholder="Rate (₹)"
                  className="w-24 rounded-lg border border-[#E2E8F0] dark:border-[#26304D] bg-white dark:bg-[#151B2E] px-2.5 py-1.5 text-[12px] text-right"
                />
                <label className="inline-flex items-center gap-1 text-[11px] text-[#475569] dark:text-[#94A3B8] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={newAddonSaveMaster}
                    onChange={(e) => setNewAddonSaveMaster(e.target.checked)}
                    className="rounded border-[#CBD5E1] text-[#5B46F6]"
                  />
                  <span>Save to Master</span>
                </label>
                <button
                  type="button"
                  onClick={() => {
                    const cleanName = newAddonName.trim();
                    if (!cleanName) return;
                    if (onAddCustomAddon) {
                      onAddCustomAddon({
                        name: cleanName,
                        price: Number(newAddonPrice) || 0,
                        saveToMaster: newAddonSaveMaster,
                      });
                    } else {
                      if (newAddonSaveMaster) {
                        addAddonService({
                          name: cleanName,
                          description: 'Custom travel add-on service',
                          price: Number(newAddonPrice) || 0,
                          status: 'Active',
                        });
                      }
                      setAddonServices((prev) => [
                        ...prev,
                        {
                          id: `addon-${Date.now().toString(36)}`,
                          name: cleanName,
                          included: true,
                          inclusionMode: 'included',
                          pricingMode: 'flat',
                          description: 'Custom travel add-on service',
                          price: Number(newAddonPrice) || 0,
                        },
                      ]);
                    }
                    setNewAddonName('');
                    setNewAddonPrice(0);
                    setNewAddonSaveMaster(false);
                  }}
                  className="px-3 py-1.5 rounded-lg bg-[#D97706] hover:bg-[#B45309] text-white text-[12px] font-semibold inline-flex items-center gap-1 cursor-pointer transition"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Custom</span>
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* ========================================================= */}
      {/* 8. CARD 7 — PRICING (Red ! circle / Emerald checkmark)    */}
      {/* ========================================================= */}
      <div className="bg-white dark:bg-[#151B2E] rounded-2xl border border-[#E2E8F0] dark:border-[#232C47] shadow-2xs overflow-hidden transition-all">
        {/* Card Header Row */}
        <div className="p-5 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            {Number(perAdultPrice) <= 0 ? (
              <div className="w-8 h-8 rounded-full bg-rose-100 dark:bg-rose-950/50 text-[#E11D48] flex items-center justify-center font-bold text-sm shrink-0">
                !
              </div>
            ) : (
              <div className="w-8 h-8 rounded-full bg-emerald-100 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400 flex items-center justify-center font-bold text-sm shrink-0">
                <Check className="w-4 h-4 stroke-[3]" />
              </div>
            )}

            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-[14.5px] font-bold text-[#0F172A] dark:text-white">
                  Pricing
                </h3>
              </div>
              <p
                className={`text-[12.5px] font-medium mt-0.5 ${
                  Number(perAdultPrice) <= 0
                    ? 'text-[#E11D48]'
                    : 'text-emerald-600 dark:text-emerald-400'
                }`}
              >
                {Number(perAdultPrice) <= 0
                  ? `₹0.00 · Per Adult Price must be greater than 0 (${validationErrors.length > 1 ? `+${validationErrors.length - 1} more` : 'required'})`
                  : `₹${totalPackagePrice.toLocaleString('en-IN')} · Pricing ready`}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => toggleCard('pricing')}
            className="text-[12.5px] font-semibold text-[#5B46F6] dark:text-[#818CF8] hover:underline cursor-pointer flex items-center gap-1"
          >
            {openCards.pricing ? 'Close ^' : 'Edit ⌄'}
          </button>
        </div>

        {/* Expanded 2-Column Body */}
        {openCards.pricing && (
          <div className="p-6 pt-0 border-t border-[#F1F5F9] dark:border-[#232C47] mt-1 space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 pt-4">
              {/* Left Column: Traveller Pricing Table */}
              <div className="lg:col-span-7 space-y-4">
                <div className="overflow-x-auto rounded-xl border border-[#E2E8F0] dark:border-[#232C47]">
                  <table className="w-full text-left text-[12.5px]">
                    <thead className="bg-[#F8FAFC] dark:bg-[#111629] text-[11px] font-bold text-[#64748B] dark:text-[#8E98B8] uppercase border-b border-[#E2E8F0] dark:border-[#232C47]">
                      <tr>
                        <th className="py-2.5 px-3">TRAVELLER</th>
                        <th className="py-2.5 px-3 text-center">COUNT</th>
                        <th className="py-2.5 px-3 text-right">PRICE EACH (₹)</th>
                        <th className="py-2.5 px-3 text-right">SUBTOTAL (₹)</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#F1F5F9] dark:divide-[#232C47]">
                      {/* Adult */}
                      <tr>
                        <td className="py-2.5 px-3 font-semibold text-[#0F172A] dark:text-white">
                          Adult *
                        </td>
                        <td className="py-2.5 px-3 text-center font-bold">{adultsCountInput}</td>
                        <td className="py-2.5 px-3 text-right">
                          <input
                            type="number"
                            value={perAdultPrice}
                            onChange={(e) => setPerAdultPrice(e.target.value)}
                            placeholder="0"
                            className="w-28 rounded-lg border border-[#E2E8F0] dark:border-[#26304D] px-2.5 py-1 text-right font-bold text-[#0F172A] dark:text-white bg-white dark:bg-[#111629] focus:outline-none focus:ring-2 focus:ring-[#5B46F6]"
                          />
                        </td>
                        <td className="py-2.5 px-3 text-right font-bold text-[#0F172A] dark:text-white">
                          ₹{(adultsCountInput * (Number(perAdultPrice) || 0)).toLocaleString('en-IN')}
                        </td>
                      </tr>

                      {/* Child with bed */}
                      <tr>
                        <td className="py-2.5 px-3 font-semibold text-[#0F172A] dark:text-white">
                          Child with bed *
                        </td>
                        <td className="py-2.5 px-3 text-center font-bold">{cwbCountInput}</td>
                        <td className="py-2.5 px-3 text-right">
                          <input
                            type="number"
                            value={perCWBPrice}
                            onChange={(e) => setPerCWBPrice(e.target.value)}
                            placeholder="0"
                            className="w-28 rounded-lg border border-[#E2E8F0] dark:border-[#26304D] px-2.5 py-1 text-right font-bold text-[#0F172A] dark:text-white bg-white dark:bg-[#111629] focus:outline-none focus:ring-2 focus:ring-[#5B46F6]"
                          />
                        </td>
                        <td className="py-2.5 px-3 text-right font-bold text-[#0F172A] dark:text-white">
                          ₹{(cwbCountInput * (Number(perCWBPrice) || 0)).toLocaleString('en-IN')}
                        </td>
                      </tr>

                      {/* Child without bed */}
                      <tr>
                        <td className="py-2.5 px-3 text-[#64748B] dark:text-[#8E98B8]">
                          Child without bed
                        </td>
                        <td className="py-2.5 px-3 text-center">{cwobCountInput}</td>
                        <td className="py-2.5 px-3 text-right">
                          <input
                            type="number"
                            value={perCWOBPrice}
                            onChange={(e) => setPerCWOBPrice(e.target.value)}
                            placeholder="0"
                            className="w-28 rounded-lg border border-[#E2E8F0] dark:border-[#26304D] px-2.5 py-1 text-right text-[#0F172A] dark:text-white bg-white dark:bg-[#111629] focus:outline-none focus:ring-2 focus:ring-[#5B46F6]"
                          />
                        </td>
                        <td className="py-2.5 px-3 text-right text-[#64748B] dark:text-[#8E98B8]">
                          ₹{(cwobCountInput * (Number(perCWOBPrice) || 0)).toLocaleString('en-IN')}
                        </td>
                      </tr>

                      {/* Infant */}
                      <tr>
                        <td className="py-2.5 px-3 text-[#64748B] dark:text-[#8E98B8]">Infant</td>
                        <td className="py-2.5 px-3 text-center">{infantCountInput}</td>
                        <td className="py-2.5 px-3 text-right">
                          <input
                            type="number"
                            value={perInfantPrice}
                            onChange={(e) => setPerInfantPrice(e.target.value)}
                            placeholder="0"
                            className="w-28 rounded-lg border border-[#E2E8F0] dark:border-[#26304D] px-2.5 py-1 text-right text-[#0F172A] dark:text-white bg-white dark:bg-[#111629] focus:outline-none focus:ring-2 focus:ring-[#5B46F6]"
                          />
                        </td>
                        <td className="py-2.5 px-3 text-right text-[#64748B] dark:text-[#8E98B8]">
                          ₹{(infantCountInput * (Number(perInfantPrice) || 0)).toLocaleString('en-IN')}
                        </td>
                      </tr>

                      {/* Extra bed */}
                      <tr>
                        <td className="py-2.5 px-3 text-[#64748B] dark:text-[#8E98B8]">Extra bed</td>
                        <td className="py-2.5 px-3 text-center">{extraBedCountInput}</td>
                        <td className="py-2.5 px-3 text-right">
                          <input
                            type="number"
                            value={perExtraBedPrice}
                            onChange={(e) => setPerExtraBedPrice(e.target.value)}
                            placeholder="0"
                            className="w-28 rounded-lg border border-[#E2E8F0] dark:border-[#26304D] px-2.5 py-1 text-right text-[#0F172A] dark:text-white bg-white dark:bg-[#111629] focus:outline-none focus:ring-2 focus:ring-[#5B46F6]"
                          />
                        </td>
                        <td className="py-2.5 px-3 text-right text-[#64748B] dark:text-[#8E98B8]">
                          ₹{(extraBedCountInput * (Number(perExtraBedPrice) || 0)).toLocaleString('en-IN')}
                        </td>
                      </tr>

                      {/* Highlighted Total Row */}
                      <tr className="bg-indigo-50/40 dark:bg-indigo-950/30 font-bold">
                        <td colSpan={3} className="py-3 px-3 text-[#5B46F6] dark:text-[#818CF8]">
                          Total package price
                        </td>
                        <td className="py-3 px-3 text-right text-[15px] text-[#5B46F6] dark:text-[#818CF8]">
                          ₹{totalPackagePrice.toLocaleString('en-IN')}
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>

                {/* Amber Info Box */}
                <div className="bg-amber-50 dark:bg-amber-950/25 border border-amber-200 dark:border-amber-900/50 rounded-xl p-3 text-[12px] text-amber-900 dark:text-amber-200">
                  <div className="flex items-center gap-1.5 font-bold mb-0.5">
                    <Info className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
                    <span>Included services &amp; add-ons synced to Base Cost</span>
                  </div>
                  <p className="text-[11.5px] text-amber-800/90 dark:text-amber-300/80">
                    {includedServiceSectionsTotal > 0
                      ? `Total Services & Included Add-Ons: ₹${includedServiceSectionsTotal.toLocaleString('en-IN')}`
                      : 'No included service sections with amounts entered yet. Total Services Amount: ₹0.00'}
                    {optionalAddonsTotal > 0
                      ? ` · Optional Client Add-ons: ₹${optionalAddonsTotal.toLocaleString('en-IN')}`
                      : ''}
                  </p>
                </div>
              </div>

              {/* Right Column: Pricing & Booking Payment Controls */}
              <div className="lg:col-span-5 space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[12px] font-semibold text-[#0F172A] dark:text-white mb-1.5">
                      Currency *
                    </label>
                    <select
                      value={pricingCurrency}
                      onChange={(e) => setPricingCurrency(e.target.value as any)}
                      className="w-full rounded-xl border border-[#E2E8F0] dark:border-[#26304D] px-3.5 py-2 text-[12.5px] bg-white dark:bg-[#111629] text-[#0F172A] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#5B46F6]"
                    >
                      <option value="INR">INR (₹) - Indian Rupee</option>
                      <option value="USD">USD ($) - US Dollar</option>
                      <option value="EUR">EUR (€) - Euro</option>
                      <option value="AED">AED (AED) - UAE Dirham</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-[12px] font-semibold text-[#0F172A] dark:text-white mb-1.5">
                      Tax Note on Total Price *
                    </label>
                    <select
                      value={taxNote}
                      onChange={(e) => setTaxNote(e.target.value)}
                      className="w-full rounded-xl border border-[#E2E8F0] dark:border-[#26304D] px-3.5 py-2 text-[12.5px] bg-white dark:bg-[#111629] text-[#0F172A] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#5B46F6]"
                    >
                      {TAX_NOTE_OPTIONS.map((opt) => (
                        <option key={opt.value || 'empty'} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <TaxCalculatorPanel
                  taxNote={taxNote}
                  gstPercent={gstPercent}
                  setGstPercent={setGstPercent}
                  tcsPercent={tcsPercent}
                  onChangeTcsPercent={onChangeTcsPercent}
                  taxCalcMode={taxCalcMode}
                  setTaxCalcMode={setTaxCalcMode}
                  tcsOnBaseOnly={tcsOnBaseOnly}
                  setTcsOnBaseOnly={setTcsOnBaseOnly}
                  taxSummary={taxSummary}
                  currencySymbol={pricingCurrency === 'USD' ? '$' : pricingCurrency === 'EUR' ? '€' : pricingCurrency === 'AED' ? 'AED ' : '₹'}
                />

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[12px] font-semibold text-[#0F172A] dark:text-white mb-1">
                      Net Amount
                    </label>
                    <input
                      type="number"
                      value={netAmount}
                      onChange={(e) => setNetAmount(e.target.value)}
                      placeholder="0"
                      className="w-full rounded-xl border border-[#E2E8F0] dark:border-[#26304D] px-3.5 py-1.5 text-[12.5px] bg-white dark:bg-[#111629] text-[#0F172A] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#5B46F6]"
                    />
                    <span className="text-[10.5px] text-[#64748B] dark:text-[#8E98B8]">
                      Your cost, to work out margin
                    </span>
                  </div>

                  <div>
                    <label className="block text-[12px] font-semibold text-[#0F172A] dark:text-white mb-1">
                      Margin
                    </label>
                    <div className="h-9 px-3.5 flex items-center bg-[#F8FAFC] dark:bg-[#111629] border border-[#E2E8F0] dark:border-[#26304D] rounded-xl font-bold text-[13px] text-emerald-600 dark:text-emerald-400">
                      ₹{margin.toLocaleString('en-IN')}
                    </div>
                    <span className="text-[10.5px] text-[#64748B] dark:text-[#8E98B8]">
                      Total – net amount
                    </span>
                  </div>
                </div>

                {/* Display options box */}
                <div className="p-3.5 rounded-xl border border-[#E2E8F0] dark:border-[#232C47] bg-[#F8FAFC] dark:bg-[#111629] space-y-2">
                  <span className="text-[11.5px] font-bold text-[#0F172A] dark:text-white block">
                    Display options
                  </span>
                  <label className="flex items-center gap-2 text-[12px] text-[#334155] dark:text-[#CBD5E1] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={showServiceChargesSeparately}
                      onChange={(e) => setShowServiceChargesSeparately(e.target.checked)}
                      className="rounded border-[#E2E8F0] text-[#5B46F6]"
                    />
                    <span>Show Service Charges Separately in PDF</span>
                  </label>
                  <label className="flex items-center gap-2 text-[12px] text-[#334155] dark:text-[#CBD5E1] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={markServiceChargesOutside}
                      onChange={(e) => setMarkServiceChargesOutside(e.target.checked)}
                      className="rounded border-[#E2E8F0] text-[#5B46F6]"
                    />
                    <span>Mark Service Charges as Outside Land Package Cost</span>
                  </label>
                  <label className="flex items-center gap-2 text-[12px] text-[#334155] dark:text-[#CBD5E1] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={hidePricingInWeblink}
                      onChange={(e) => setHidePricingInWeblink(e.target.checked)}
                      className="rounded border-[#E2E8F0] text-[#5B46F6]"
                    />
                    <span>Hide Pricing in Weblink and PDFs</span>
                  </label>
                  <label className="flex items-center gap-2 text-[12px] text-[#334155] dark:text-[#CBD5E1] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={showIndividualPricingProminently}
                      onChange={(e) => setShowIndividualPricingProminently(e.target.checked)}
                      className="rounded border-[#E2E8F0] text-[#5B46F6]"
                    />
                    <span>Show Individual Pricing Prominently</span>
                  </label>
                </div>

                {/* Booking payment box */}
                <div className="p-3.5 rounded-xl border border-[#E2E8F0] dark:border-[#232C47] bg-[#F8FAFC] dark:bg-[#111629] space-y-2.5">
                  <span className="text-[11.5px] font-bold text-[#0F172A] dark:text-white block">
                    Booking payment
                  </span>
                  <div>
                    <label className="block text-[11px] text-[#64748B] dark:text-[#8E98B8] mb-1">
                      Initial Amount for Booking (₹)
                    </label>
                    <input
                      type="number"
                      value={initialBookingAmount}
                      onChange={(e) => setInitialBookingAmount(e.target.value)}
                      placeholder="0"
                      className="w-full rounded-lg border border-[#E2E8F0] dark:border-[#26304D] px-2.5 py-1 text-[12px] bg-white dark:bg-[#151B2E]"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] text-[#64748B] dark:text-[#8E98B8] mb-1">
                      Payment Link
                    </label>
                    <input
                      type="url"
                      value={paymentGatewayLink}
                      onChange={(e) => setPaymentGatewayLink(e.target.value)}
                      placeholder="https://example.com/pay"
                      className="w-full rounded-lg border border-[#E2E8F0] dark:border-[#26304D] px-2.5 py-1 text-[12px] bg-white dark:bg-[#151B2E]"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Bottom Centered Close Pricing Bar */}
            <div className="pt-2 text-center">
              <button
                type="button"
                onClick={() => toggleCard('pricing')}
                className="w-full py-2 bg-[#F8FAFC] dark:bg-[#111629] hover:bg-slate-100 dark:hover:bg-[#1E2640] border border-[#E2E8F0] dark:border-[#26304D] rounded-xl text-[12.5px] font-semibold text-[#5B46F6] dark:text-[#818CF8] cursor-pointer transition-colors"
              >
                ^ Close Pricing
              </button>
            </div>
          </div>
        )}
      </div>

      {/* ========================================================= */}
      {/* 9. CARD 8 — POLICIES (Emerald FileCheck circle)           */}
      {/* ========================================================= */}
      <div className="bg-white dark:bg-[#151B2E] rounded-2xl border border-[#E2E8F0] dark:border-[#232C47] shadow-2xs overflow-hidden transition-all">
        {/* Card Header Row */}
        <div className="p-5 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-emerald-100 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
              <FileCheck2 className="w-4 h-4" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-[14.5px] font-bold text-[#0F172A] dark:text-white">
                  Policies
                </h3>
              </div>
              <p className="text-[12.5px] text-[#64748B] dark:text-[#8E98B8] mt-0.5">
                5 of 5 filled
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => toggleCard('policies')}
            className="text-[12.5px] font-semibold text-[#5B46F6] dark:text-[#818CF8] hover:underline cursor-pointer flex items-center gap-1"
          >
            {openCards.policies ? 'Close ^' : 'Edit ⌄'}
          </button>
        </div>

        {/* Expanded Body */}
        {openCards.policies && (
          <div className="p-6 pt-0 border-t border-[#F1F5F9] dark:border-[#232C47] mt-1 space-y-4">
            {/* 5 Tab Selector */}
            <div className="flex flex-wrap items-center gap-2 pt-4 border-b border-[#F1F5F9] dark:border-[#232C47] pb-3">
              {[
                { id: 'inclusions', label: 'Tour Cost Includes' },
                { id: 'exclusions', label: 'Tour Cost Excludes' },
                { id: 'terms', label: 'Note & Important Info' },
                { id: 'payment', label: 'Booking Policy' },
                { id: 'cancellation', label: 'Cancellation Policy' },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActivePolicyTab(tab.id as any)}
                  className={`px-3.5 py-1.5 rounded-xl text-[12px] font-semibold transition-colors cursor-pointer ${
                    activePolicyTab === tab.id
                      ? 'bg-[#5B46F6] text-white shadow-xs'
                      : 'bg-[#F1F5F9] dark:bg-[#1E2640] text-[#475569] dark:text-[#94A3B8] hover:bg-slate-200'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {/* Line-by-Line & Bulk Editor Area */}
            <div>
              {activePolicyTab === 'inclusions' && (
                <BulletListEditor
                  value={inclusionsText}
                  onChange={setInclusionsText}
                  placeholder="e.g. Daily breakfast at hotel"
                  addButtonLabel="Add Inclusion"
                  accentColor="emerald"
                  textareaRows={8}
                />
              )}
              {activePolicyTab === 'exclusions' && (
                <BulletListEditor
                  value={exclusionsText}
                  onChange={setExclusionsText}
                  placeholder="e.g. Entry tickets and personal expenses"
                  addButtonLabel="Add Exclusion"
                  accentColor="rose"
                  textareaRows={8}
                />
              )}
              {activePolicyTab === 'terms' && (
                <BulletListEditor
                  value={bookingTermsText}
                  onChange={setBookingTermsText}
                  placeholder="e.g. Standard hotel check-in 15:00 hrs"
                  addButtonLabel="Add Note"
                  accentColor="sky"
                  textareaRows={8}
                />
              )}
              {activePolicyTab === 'payment' && (
                <BulletListEditor
                  value={paymentPoliciesText}
                  onChange={setPaymentPoliciesText}
                  placeholder="e.g. 50% advance at booking"
                  addButtonLabel="Add Booking Term"
                  accentColor="amber"
                  textareaRows={8}
                />
              )}
              {activePolicyTab === 'cancellation' && (
                <BulletListEditor
                  value={cancellationPoliciesText}
                  onChange={setCancellationPoliciesText}
                  placeholder="e.g. 30 days or more: 15% of total package cost"
                  addButtonLabel="Add Cancellation Slab"
                  accentColor="rose"
                  textareaRows={8}
                />
              )}
            </div>
          </div>
        )}
      </div>

      {/* ========================================================= */}
      {/* 10. STICKY BOTTOM SUMMARY & SAVE BAR                      */}
      {/* ========================================================= */}
      <div className="fixed bottom-0 left-0 right-0 z-30 bg-white dark:bg-[#151B2E] border-t border-[#E2E8F0] dark:border-[#232C47] px-6 py-3.5 shadow-lg flex items-center justify-between gap-4">
        {/* Left Total Summary */}
        <div>
          <span className="text-[11px] font-bold text-[#64748B] dark:text-[#8E98B8] uppercase tracking-wider block">
            Total package price
          </span>
          <div className="flex items-baseline gap-2">
            <span className="text-[22px] font-bold text-[#0F172A] dark:text-white">
              ₹{totalPackagePrice.toLocaleString('en-IN')}
            </span>
            <span className="text-[12px] text-[#64748B] dark:text-[#8E98B8]">
              {taxSummary.perPersonAmount > 0
                ? `₹${taxSummary.perPersonAmount.toLocaleString('en-IN')} / person`
                : 'Per person after pricing'}{' '}
              · {adultsCountInput} Adults · {cwbCountInput + cwobCountInput} Child · {roomsCount} Rooms
            </span>
          </div>
        </div>

        {/* Right Action & Validation Pill */}
        <div className="flex items-center gap-3">
          {/* Validation Pill */}
          <div className="relative">
            {validationErrors.length > 0 ? (
              <button
                type="button"
                onClick={() => setShowFixPopover(!showFixPopover)}
                className="bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400 border border-rose-200 dark:border-rose-900/40 px-3 py-1.5 rounded-full text-[12px] font-semibold flex items-center gap-1.5 cursor-pointer"
              >
                <AlertCircle className="w-3.5 h-3.5" />
                <span>{validationErrors.length} to fix</span>
              </button>
            ) : (
              <div className="bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-900/40 px-3 py-1.5 rounded-full text-[12px] font-semibold flex items-center gap-1.5">
                <Check className="w-3.5 h-3.5" />
                <span>All ready</span>
              </div>
            )}

            {/* Validation Dropdown Popover */}
            {showFixPopover && validationErrors.length > 0 && (
              <div className="absolute bottom-full right-0 mb-2 w-72 bg-white dark:bg-[#161C30] border border-[#E2E8F0] dark:border-[#26304D] rounded-xl p-3 shadow-xl z-50 text-left">
                <div className="text-[12px] font-bold text-[#0F172A] dark:text-white mb-2 pb-1 border-b border-[#F1F5F9] dark:border-[#232C47]">
                  Items to fix before saving:
                </div>
                <ul className="space-y-1 text-[11.5px] text-rose-600 dark:text-rose-400">
                  {validationErrors.map((err, i) => (
                    <li key={i} className="flex items-center gap-1.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-rose-500 shrink-0" />
                      <span>{err}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          {onSaveAsTemplate && (
            <button
              type="button"
              onClick={onSaveAsTemplate}
              className="bg-white dark:bg-[#1E2640] border border-[#E2E8F0] dark:border-[#2E3A5C] hover:bg-slate-50 dark:hover:bg-[#283254] text-[#334155] dark:text-slate-200 font-semibold px-4 py-2.5 rounded-xl text-[13px] transition-colors cursor-pointer flex items-center gap-1.5"
            >
              <BookmarkPlus className="w-4 h-4 text-[#5B46F6]" />
              <span>Save as Quotation Template</span>
            </button>
          )}

          {onSaveAndPreviewPdf && (
            <button
              type="button"
              onClick={onSaveAndPreviewPdf}
              className="bg-[#0B2545] hover:bg-[#1D63B8] text-white font-semibold px-4 py-2.5 rounded-xl text-[13px] shadow-sm transition-colors cursor-pointer flex items-center gap-1.5"
            >
              <FileDown className="w-4 h-4" />
              <span>Save &amp; Preview PDF</span>
            </button>
          )}

          {/* Primary Create / Save Button */}
          <button
            type="button"
            onClick={handleCreateQuotation}
            className="bg-[#5B46F6] hover:bg-[#4F46E5] text-white font-semibold px-5 py-2.5 rounded-xl text-[13.5px] shadow-sm transition-colors cursor-pointer flex items-center gap-2"
          >
            <Save className="w-4 h-4" />
            <span>{isEditMode ? 'Save Quotation' : 'Create Quotation'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
