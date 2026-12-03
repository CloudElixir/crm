import React, { useState, useRef, useEffect } from 'react';
import { useNavigate, useSearchParams, useParams, useLocation } from 'react-router-dom';
import {
  ArrowLeft,
  ChevronDown,
  X,
  ImagePlus,
  Pencil,
  FileText,
  Plane,
  BedDouble,
  Hotel,
  Camera,
  Ship,
  Car,
  IdCard,
  Package,
  Receipt,
  Sparkles,
  Plus,
  Minus,
  Trash2,
  Layers,
  Save,
  CheckCircle2,
  XCircle,
  Ban,
  CreditCard,
  Calendar,
  Clock,
  MapPin,
  Info,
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
  BookmarkPlus,
  FileDown,
} from 'lucide-react';
import { useQuotation } from '@/context/QuotationContext';
import { SmartQuotationBuilder } from '@/components/quotations/SmartQuotationBuilder';
import { CoverHeroPhotoPicker } from '@/components/quotations/CoverHeroPhotoPicker';
import { BulletListEditor, stripLeadingBulletChars } from '@/components/quotations/BulletListEditor';
import { prepareUltraHdImageDataUrl } from '@/lib/imageUploadHd';
import { CitySelectCombobox } from '@/components/common/CitySelectCombobox';
import { DestinationSelectCombobox } from '@/components/common/DestinationSelectCombobox';
import { HotelSelectCombobox } from '@/components/common/HotelSelectCombobox';
import { SightseeingSelectCombobox } from '@/components/common/SightseeingSelectCombobox';
import { AirlineSelectCombobox } from '@/components/common/AirlineSelectCombobox';
import { CruiseSelectCombobox } from '@/components/common/CruiseSelectCombobox';
import { VehicleSelectCombobox } from '@/components/common/VehicleSelectCombobox';
import {
  cleanHotelLocationText,
  cleanHotelName,
  findDuplicateMasterHotel,
  isExcludedHotelEntry,
} from '@/data/masterHotels';
import { resolveAirlineBrandMeta } from '@/data/masterAirlines';
import { getCruisePhoto, stripHtmlToPlainText } from '@/data/masterCruises';
import {
  formatVehicleOptionLabel,
  resolveVehicleDisplayMeta,
  suggestVehicleForPax,
} from '@/data/masterVehicles';
import {
  INITIAL_MASTER_ADDON_SERVICE_ENTITIES,
  QuotationAddonSelection,
  computeAddonEffectiveAmount,
  normalizeAddonServiceKey,
  stripAddonFormatting,
} from '@/data/masterAddonServices';
import {
  doesCityBelongToDestination,
  filterCitiesStrictlyByDestination,
  findMasterDestinationMatch,
} from '@/data/masterDestinations';
import {
  findPrimaryCoverForDestination,
  getDestinationDefaultCoverUrl,
} from '@/data/masterCoverPhotos';
import {
  resolveHospitalityFallbackImage,
  searchMasterHotels,
} from '@/data/masterHotels';
import {
  cleanSightseeingCity,
  cleanSightseeingTitle,
  isJunkSightseeingTitle,
  resolveItineraryActivityPhoto,
  resolveSightseeingDestinationImageUrl,
} from '@/data/masterSightseeing';
import { handleImageFallbackError, resolveCrmImageUrl } from '@/utils/crmImageRegistry';
import { TaxCalculatorPanel } from '@/components/quotations/TaxCalculatorPanel';
import {
  TAX_NOTE_OPTIONS,
  TaxCalcMode,
  calculatePackageTaxBreakdown,
  isInternationalDestination,
  normalizeTaxNoteValue,
} from '@/lib/taxCalculator';
import {
  BuilderChooserModal,
  BUILDER_MODE_STORAGE_KEY,
  getSavedBuilderMode,
} from '@/components/quotations/BuilderChooserModal';
import { MasterDestination, QuotationTemplate } from '@/types/quotation';
import {
  buildQuotationFromTemplate,
  buildTemplatePayloadFromQuotation,
} from '@/lib/quotationTemplateMapper';

interface ItineraryActivity {
  id: string;
  activityName: string;
  startTime: string;
  imageCaption: string;
  imageUrl?: string;
  bullets: string[];
  remarks?: string;
  highlightedBullet?: string;
  descriptionText?: string;
  estimatedHours?: number;
}

interface FlightSector {
  id: string;
  airline: string;
  airlineCode?: string;
  flightNumber: string;
  fromSector: string;
  toSector: string;
  departureTime: string;
  arrivalTime: string;
  travelDate: string;
  cabinClass: string;
  baggageAllowance?: string;
}

interface ItineraryDayData {
  dayNumber: number;
  title: string;
  city?: string;
  destination?: string;
  imageUrl?: string;
  activities: ItineraryActivity[];
  breakfast: boolean;
  breakfastMode: 'No Transfer' | 'Include At Hotel' | 'With Transfer';
  lunch: boolean;
  dinner: boolean;
  dailyTransfer: 'Private Transfer' | 'Shared Transfer' | 'No Transfer';
}

interface AddonServiceRow extends QuotationAddonSelection {}

export const CreateQuotationPage: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { id: routeQuotationId } = useParams<{ id: string }>();
  const [searchParams, setSearchParams] = useSearchParams();
  const leadId = searchParams.get('leadId');
  // Phase 79 / Phase 86 / Phase 126: Builder mode ('smart' | 'classic')
  const rawModeParam = searchParams.get('builder') || searchParams.get('mode');
  const builderParam: 'smart' | 'classic' | null =
    rawModeParam === 'smart' || rawModeParam === 'classic' ? rawModeParam : null;
  const [builderMode, setBuilderMode] = useState<'smart' | 'classic'>(() => {
    if (builderParam) return builderParam;
    return getSavedBuilderMode() || 'smart';
  });
  const [isBuilderChooserOpen, setIsBuilderChooserOpen] = useState<boolean>(() => {
    if (Boolean(routeQuotationId)) return false;
    if (builderParam) return false;
    return !getSavedBuilderMode();
  });

  useEffect(() => {
    if (builderParam) {
      setBuilderMode(builderParam);
      setIsBuilderChooserOpen(false);
    } else if (!routeQuotationId) {
      const saved = getSavedBuilderMode();
      if (saved) {
        setBuilderMode(saved);
        setIsBuilderChooserOpen(false);
      } else {
        setIsBuilderChooserOpen(true);
      }
    }
  }, [builderParam, routeQuotationId]);

  const {
    leads,
    currentAgent,
    addQuotation,
    updateQuotation,
    getQuotationById,
    updateLead,
    masterHotels,
    addHotel,
    updateHotel,
    masterCities,
    masterDestinations,
    pdfCoverPhotos,
    masterAirlines,
    masterCruises,
    masterVehicles,
    masterSightseeing,
    addSightseeing,
    masterAddonServices: masterAddons,
    addAddonService,
    masterVisaTypes,
    quotationTemplates,
    getQuotationTemplateById,
    addQuotationTemplate,
    authUser,
  } = useQuotation();

  const existingQuotation = routeQuotationId ? getQuotationById(routeQuotationId) : undefined;
  const isEditMode = Boolean(routeQuotationId && existingQuotation);

  // Find lead strictly matching existing quotation's leadId or explicit leadId URL param
  const targetLead =
    (existingQuotation?.leadId
      ? leads.find((l) => l.id === existingQuotation.leadId || l.leadId === existingQuotation.leadId)
      : undefined) ||
    (leadId ? leads.find((l) => l.id === leadId || l.leadId === leadId) : undefined);

  const clientName = existingQuotation?.client?.name || targetLead?.name || 'Valued Guest';
  const clientPhone = existingQuotation?.client?.phone || targetLead?.phone || '';
  const initialDestination = existingQuotation?.destination || targetLead?.destination || 'Kashmir';
  const initialNights = existingQuotation?.durationNights || targetLead?.totalNights || 4;
  const initialDays = existingQuotation?.durationDays || initialNights + 1;
  const travelDate = existingQuotation?.startDate || targetLead?.travelDate || new Date().toISOString().split('T')[0];
  const adultsCount = existingQuotation?.pricing?.adultCount || targetLead?.adults || 2;

  const resolvePrimaryCoverForDest = (
    destName: string,
    selectedDestObj?: MasterDestination
  ): string => {
    const clean = (destName || '').trim();
    if (!clean) return '';
    const primaryMaster = findPrimaryCoverForDestination(
      pdfCoverPhotos,
      clean,
      masterDestinations
    );
    if (primaryMaster?.imageDataUrl) {
      return primaryMaster.imageDataUrl;
    }
    const matchedMaster = findMasterDestinationMatch(clean, masterDestinations);
    return (
      selectedDestObj?.coverImageUrl ||
      selectedDestObj?.imageUrl ||
      matchedMaster?.coverImageUrl ||
      matchedMaster?.imageUrl ||
      getDestinationDefaultCoverUrl(clean, masterDestinations)
    );
  };

  // Phase 56: 100% Manual Package & Duration State
  const [itineraryPackageName, setItineraryPackageName] = useState(
    existingQuotation?.title || `${initialNights}N/${initialDays}D ${initialDestination} Luxury Tour`
  );
  const [customNights, setCustomNights] = useState<number>(initialNights);
  const [customDays, setCustomDays] = useState<number>(initialDays);
  const [customDestination, setCustomDestination] = useState<string>(initialDestination);
  const [coverImageUrl, setCoverImageUrl] = useState<string>(
    () =>
      existingQuotation?.coverImageUrl ||
      resolvePrimaryCoverForDest(initialDestination)
  );

  // Card 1 — Quotation Details State (Phase 59: 100% Manual Editable)
  const [quotationTitle, setQuotationTitle] = useState(
    existingQuotation?.title ||
      (targetLead?.name
        ? `${initialDestination} Package for ${targetLead.name}`
        : `${initialNights}N/${initialDays}D ${initialDestination} Tour Package`)
  );
  const [version, setVersion] = useState<string>(
    existingQuotation?.version ? String(existingQuotation.version) : '1'
  );
  const [leadStage, setLeadStage] = useState<string>(targetLead?.stage || 'Quotation Sent');

  const handleLeadStageChange = (newStage: string) => {
    setLeadStage(newStage);
    if (targetLead) {
      updateLead(targetLead.id, { stage: newStage });
      showToast(`Lead stage updated to ${newStage}`);
    }
  };

  const getStageDotColor = (stg: string) => {
    switch (stg) {
      case 'New Lead':
        return 'bg-sky-500';
      case 'Contacted':
        return 'bg-indigo-500';
      case 'Prospect':
        return 'bg-amber-500';
      case 'Quotation Sent':
        return 'bg-purple-500';
      case 'In Negotiation':
        return 'bg-violet-500';
      case 'Payment Awaited':
        return 'bg-orange-500';
      case 'Ready to Book':
        return 'bg-teal-500';
      case 'Booking Confirmed':
      case 'Won':
        return 'bg-emerald-500';
      case 'Lost':
        return 'bg-rose-500';
      default:
        return 'bg-emerald-500';
    }
  };

  // Active Builder Tab State
  type BuilderTab =
    | 'flight'
    | 'hotel'
    | 'sightseeing'
    | 'cruise'
    | 'vehicle'
    | 'visa'
    | 'addons'
    | 'inclusions'
    | 'summary';

  const [activeTab, setActiveTab] = useState<BuilderTab>('hotel');

  // Service Enable Toggles (Default Off for Cruise, Vehicle, Visa matching Phase 49 spec)
  const [includeFlight, setIncludeFlight] = useState(false);
  const [includeHotel, setIncludeHotel] = useState(true);
  const [includeSightseeing, setIncludeSightseeing] = useState(true);
  const [includeCruise, setIncludeCruise] = useState(false);
  const [includeVehicle, setIncludeVehicle] = useState(true);
  const [includeVisa, setIncludeVisa] = useState(false);

  // Service Amounts (INR)
  const [flightAmount, setFlightAmount] = useState(0);
  const [hotelAmount, setHotelAmount] = useState(0);
  const [sightseeingAmount, setSightseeingAmount] = useState(0);
  const [cruiseAmount, setCruiseAmount] = useState(0);
  const [vehicleAmount, setVehicleAmount] = useState(0);
  const [visaAmount, setVisaAmount] = useState(0);

  // Flight Tab State (Phase 56 Manual Flight Sectors)
  const [flightSectionTitle, setFlightSectionTitle] = useState('Flight Details');
  const [flightSectors, setFlightSectors] = useState<FlightSector[]>([
    {
      id: 'fl-1',
      airline: 'IndiGo',
      flightNumber: '6E-554',
      fromSector: 'Bengaluru (BLR)',
      toSector: 'Srinagar (SXR)',
      departureTime: '06:15 AM',
      arrivalTime: '11:30 AM',
      travelDate: '2026-12-10',
      cabinClass: 'Economy',
    },
    {
      id: 'fl-2',
      airline: 'Air India',
      flightNumber: 'AI-822',
      fromSector: 'Srinagar (SXR)',
      toSector: 'Bengaluru (BLR)',
      departureTime: '01:45 PM',
      arrivalTime: '07:10 PM',
      travelDate: '2026-12-14',
      cabinClass: 'Economy',
    },
  ]);

  // Cruise Tab State
  const [cruiseSectionTitle, setCruiseSectionTitle] = useState('Cruise Details');
  const [cruiseLine, setCruiseLine] = useState('Cordelia Cruises');
  const [cruiseCabin, setCruiseCabin] = useState('Ocean View Stateroom');
  const [cruiseRoute, setCruiseRoute] = useState('Mumbai - Goa - Lakshadweep - Mumbai');
  const [cruiseDescription, setCruiseDescription] = useState('');
  const [cruiseImageUrl, setCruiseImageUrl] = useState('');
  const [cruiseType, setCruiseType] = useState('');

  // Vehicle Tab State
  const [vehicleSectionTitle, setVehicleSectionTitle] = useState('Vehicle & Ground Transportation');
  const [vehicleType, setVehicleType] = useState('Maruti Swift / Etios');
  const [vehicleServiceScope, setVehicleServiceScope] = useState('All Intercity Sightseeing & Transfers');
  const [vehicleDays, setVehicleDays] = useState<number>(5);
  const [vehicleDescription, setVehicleDescription] = useState(
    'Comfortable AC Sedan for up to 3–4 travellers with luggage for airport transfers and local sightseeing.'
  );
  const [vehicleManuallyLocked, setVehicleManuallyLocked] = useState(false);

  // Visa Tab State
  const [visaSectionTitle, setVisaSectionTitle] = useState('Visa Assistance');
  const [visaType, setVisaType] = useState('Tourist eVisa (30 Days)');
  const [visaCountry, setVisaCountry] = useState('Domestic (Exempt)');
  const [visaValidity, setVisaValidity] = useState('30 Days Single Entry / 4-5 Working Days');
  const [visaDescription, setVisaDescription] = useState('');

  // Phase 50: Summary & Pricing Tab State
  const [pricingCurrency, setPricingCurrency] = useState<'INR' | 'USD' | 'EUR' | 'AED'>('INR');
  const [perAdultPrice, setPerAdultPrice] = useState<number | string>(0);
  const [perCWBPrice, setPerCWBPrice] = useState<number | string>(0);
  const [perCWOBPrice, setPerCWOBPrice] = useState<number | string>(0);
  const [perInfantPrice, setPerInfantPrice] = useState<number | string>(0);
  const [perExtraBedPrice, setPerExtraBedPrice] = useState<number | string>(0);

  const [adultsCountInput, setAdultsCountInput] = useState<number>(adultsCount || 2);
  const [cwbCountInput, setCwbCountInput] = useState<number>(targetLead?.childWithBed ?? 0);
  const [cwobCountInput, setCwobCountInput] = useState<number>(targetLead?.childNoBed ?? 0);
  const [infantCountInput, setInfantCountInput] = useState<number>(0);
  const [extraBedCountInput, setExtraBedCountInput] = useState<number>(0);

  const [taxNote, setTaxNote] = useState<string>('');
  const [gstPercent, setGstPercent] = useState<number | string>(5);
  const [tcsPercent, setTcsPercent] = useState<number | string>(() =>
    isInternationalDestination(targetLead?.destination, masterDestinations) ? 5 : 0
  );
  const [tcsManuallyEdited, setTcsManuallyEdited] = useState<boolean>(false);

  const handleDestinationChange = (
    nextDest: string,
    selectedDestObj?: MasterDestination
  ) => {
    setCustomDestination(nextDest);
    const matched =
      selectedDestObj || findMasterDestinationMatch(nextDest, masterDestinations);
    const intl = matched
      ? matched.type === 'International'
      : isInternationalDestination(nextDest, masterDestinations);
    if (!tcsManuallyEdited) {
      setTcsPercent(intl ? 5 : 0);
    }
    if (!coverImageUrl.startsWith('data:')) {
      const boundPrimary = resolvePrimaryCoverForDest(nextDest, matched);
      setCoverImageUrl(boundPrimary);
    }
    const nextNorm = (nextDest || '').trim().toLowerCase();
    if (
      nextNorm &&
      nextNorm !== 'all' &&
      nextNorm !== 'all destinations' &&
      nextNorm !== 'custom'
    ) {
      setHotelOptions((prev) =>
        prev.map((opt) => ({
          ...opt,
          hotels: opt.hotels.map((h) =>
            h.city &&
            !doesCityBelongToDestination(
              h.city,
              nextDest,
              masterCities,
              masterDestinations
            )
              ? { ...h, city: '' }
              : h
          ),
        }))
      );
      setItineraryDays((prev) =>
        prev.map((day) =>
          day.city &&
          !doesCityBelongToDestination(
            day.city,
            nextDest,
            masterCities,
            masterDestinations
          )
            ? { ...day, city: '' }
            : day
        )
      );
      setFlightSectors((prev) =>
        prev.map((sector) =>
          sector.toSector &&
          !doesCityBelongToDestination(
            sector.toSector,
            nextDest,
            masterCities,
            masterDestinations
          )
            ? { ...sector, toSector: '' }
            : sector
        )
      );
    }
  };
  const [taxCalcMode, setTaxCalcMode] = useState<TaxCalcMode>('auto');
  const [tcsOnBaseOnly, setTcsOnBaseOnly] = useState<boolean>(false);
  const [netAmount, setNetAmount] = useState<number | string>(0);

  const handleTcsPercentChange = (value: number | string) => {
    setTcsManuallyEdited(true);
    setTcsPercent(value);
  };

  // 4 Display & PDF Checkboxes
  const [showServiceChargesSeparately, setShowServiceChargesSeparately] = useState<boolean>(false);
  const [markServiceChargesOutside, setMarkServiceChargesOutside] = useState<boolean>(false);
  const [hidePricingInWeblink, setHidePricingInWeblink] = useState<boolean>(false);
  const [showIndividualPricingProminently, setShowIndividualPricingProminently] = useState<boolean>(false);

  // Initial Payment Details State
  const [initialBookingAmount, setInitialBookingAmount] = useState<number | string>('');
  const [paymentGatewayLink, setPaymentGatewayLink] = useState<string>('');

  // Toast feedback
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  // Hotel Tab Specific State
  const [hotelSectionTitle, setHotelSectionTitle] = useState('Accommodation Details');
  const [hotelDescription, setHotelDescription] = useState('');
  const [starFilter, setStarFilter] = useState('Any ★');
  const [ratingFilter, setRatingFilter] = useState('>3 Rating');

  // Sightseeing Tab Specific State
  const [sightseeingSectionTitle, setSightseeingSectionTitle] = useState('Sightseeing & Experiences');
  const [sightseeingDescription, setSightseeingDescription] = useState('');

  // 5-Day Pre-Populated Kashmir Itinerary Data
  const [itineraryDays, setItineraryDays] = useState<ItineraryDayData[]>([
    {
      dayNumber: 1,
      title: 'Day 1: Arrival in Srinagar',
      activities: [
        {
          id: 'act-1-1',
          activityName: 'Srinagar Airport Arrival & Hotel Transfer',
          startTime: '08:00 AM',
          imageCaption: 'No image. Use ✎ to add.',
          bullets: [
            'Arrive at Srinagar International Airport (SXR)',
            'Meet and greet by the local representative',
            'Transfer from the airport to the hotel',
            'Proceed with hotel check-in and relax',
          ],
          remarks: 'Airport pickup and hotel transfer as per confirmed flight arrival time.',
        },
      ],
      breakfast: true,
      breakfastMode: 'Include At Hotel',
      lunch: false,
      dinner: false,
      dailyTransfer: 'Shared Transfer',
    },
    {
      dayNumber: 2,
      title: 'Day 2: Srinagar',
      activities: [
        {
          id: 'act-2-1',
          activityName: 'Srinagar local sightseeing',
          startTime: '10:00 AM',
          imageCaption: 'No image. Use ✎ to add.',
          bullets: [
            'Proceed for local sightseeing of Srinagar City',
            'Visit Chashme Shahi – The Royal Spring',
            'Visit Nishat Bagh – The Garden of Bliss',
            'Visit Shalimar Bagh – The Abode of Love',
            'Explore the beautiful Mughal gardens and their scenic surroundings',
            'Enjoy a relaxing 1-hour Shikara ride on the beautiful Dal Lake',
            'Return to the hotel after sightseeing',
          ],
        },
      ],
      breakfast: true,
      breakfastMode: 'Include At Hotel',
      lunch: false,
      dinner: false,
      dailyTransfer: 'Shared Transfer',
    },
    {
      dayNumber: 3,
      title: 'Day 3: Srinagar',
      activities: [
        {
          id: 'act-3-1',
          activityName: 'Sonamarg Day Trip from Srinagar',
          startTime: '09:00 AM',
          imageCaption: 'No image. Use ✎ to add.',
          bullets: [
            'Enjoy a scenic drive from Srinagar to Sonamarg (Meadow of Gold) (80 km | Approx. 2 hrs 18 mins)',
            'Enjoy breathtaking views of mountains and snow-clad landscapes',
            'Pony Ride to Thajiwas Glacier (Self-Paid)',
            'Explore the beautiful surroundings and enjoy photography',
            'Return to Srinagar in the evening',
          ],
          highlightedBullet: 'Pony Ride to Thajiwas Glacier (Self-Paid)',
          remarks:
            'In case of road closure, the vehicle will proceed up to Gagangir. Further transportation will be at an additional cost',
        },
      ],
      breakfast: true,
      breakfastMode: 'Include At Hotel',
      lunch: false,
      dinner: false,
      dailyTransfer: 'Shared Transfer',
    },
    {
      dayNumber: 4,
      title: 'Day 4: Pahalgam',
      activities: [
        {
          id: 'act-4-1',
          activityName: 'Srinagar to Pahalgam Transfer',
          startTime: '09:00 AM',
          imageCaption: 'No image. Use ✎ to add.',
          bullets: [
            'Proceed from Srinagar to Pahalgam.',
            'Enjoy a scenic drive through the beautiful valleys and landscapes of Kashmir.',
            'Approximate Distance: 90 km.',
            'Approximate Travel Time: 2 Hours 20 Minutes (One Way).',
          ],
        },
      ],
      breakfast: true,
      breakfastMode: 'Include At Hotel',
      lunch: false,
      dinner: false,
      dailyTransfer: 'Shared Transfer',
    },
    {
      dayNumber: 5,
      title: 'Day 5: Departure from Pahalgam',
      activities: [
        {
          id: 'act-5-1',
          activityName: 'Check-out and Departure Transfer',
          startTime: '--:-- --',
          imageCaption: 'Default image will be used.',
          bullets: ['After breakfast, check-out and transfer to airport/station.'],
        },
      ],
      breakfast: true,
      breakfastMode: 'Include At Hotel',
      lunch: false,
      dinner: false,
      dailyTransfer: 'Shared Transfer',
    },
  ]);

  // Hotel Options list
  interface HotelOption {
    id: string;
    title: string;
    hotels: {
      city: string;
      hotelName: string;
      starRating: number;
      starCategory?: string;
      ratingScore: number;
      checkIn: string;
      checkInTime: string;
      checkOut: string;
      checkOutTime: string;
      roomType: string;
      mealPlan: string;
      nights?: number;
      amount?: number;
      isNonRefundable: boolean;
      isRefundable: boolean;
      refundableBefore: string;
      remark: string;
      imageUrl?: string;
      address?: string;
    }[];
  }

  const [hotelOptions, setHotelOptions] = useState<HotelOption[]>([
    {
      id: 'opt-1',
      title: 'Standard Package',
      hotels: [
        {
          city: 'Srinagar',
          hotelName: 'Hotel Royal Heritage (3 Star)',
          starRating: 3,
          starCategory: '3 Star',
          ratingScore: 4.8,
          checkIn: '2026-12-10',
          checkInTime: '02:00 PM',
          checkOut: '2026-12-13',
          checkOutTime: '12:00 PM',
          roomType: 'Premium Room',
          mealPlan: 'Breakfast Only (CP)',
          nights: 3,
          amount: 0,
          isNonRefundable: true,
          isRefundable: false,
          refundableBefore: '',
          remark: '',
        },
        {
          city: 'Pahalgam',
          hotelName: 'Pahalgam Retreat (3 Star)',
          starRating: 3,
          starCategory: '3 Star',
          ratingScore: 4.7,
          checkIn: '2026-12-13',
          checkInTime: '02:00 PM',
          checkOut: '2026-12-14',
          checkOutTime: '12:00 PM',
          roomType: 'Premium Room',
          mealPlan: 'Breakfast Only (CP)',
          nights: 1,
          amount: 0,
          isNonRefundable: true,
          isRefundable: false,
          refundableBefore: '',
          remark: '',
        },
      ],
    },
  ]);

  const handleAddHotelOption = () => {
    const newId = `opt-${hotelOptions.length + 1}`;
    const keepKashmirDefaults =
      !customDestination ||
      doesCityBelongToDestination(
        'Srinagar',
        customDestination,
        masterCities,
        masterDestinations
      );
    const scopedCities = filterCitiesStrictlyByDestination(
      masterCities,
      customDestination,
      masterDestinations
    );
    const firstScopedCity = scopedCities[0]?.name || '';
    const secondScopedCity = scopedCities[1]?.name || firstScopedCity;

    setHotelOptions((prev) => [
      ...prev,
      {
        id: newId,
        title: `Luxury Package (Option ${hotelOptions.length + 1})`,
        hotels: [
          {
            city: keepKashmirDefaults ? 'Srinagar' : firstScopedCity,
            hotelName: keepKashmirDefaults ? 'Vivanta Dal View (5 Star)' : '',
            starRating: 5,
            starCategory: '5 Star',
            ratingScore: 4.9,
            checkIn: '2026-12-10',
            checkInTime: '02:00 PM',
            checkOut: '2026-12-13',
            checkOutTime: '12:00 PM',
            roomType: 'Deluxe Room',
            mealPlan: 'Breakfast & Dinner (MAP)',
            nights: 3,
            amount: 0,
            isNonRefundable: false,
            isRefundable: true,
            refundableBefore: '2026-12-05',
            remark: keepKashmirDefaults ? 'Complimentary high tea included' : '',
          },
          {
            city: keepKashmirDefaults ? 'Pahalgam' : secondScopedCity,
            hotelName: keepKashmirDefaults ? 'Pine N Peak (5 Star)' : '',
            starRating: 5,
            starCategory: '5 Star',
            ratingScore: 4.8,
            checkIn: '2026-12-13',
            checkInTime: '02:00 PM',
            checkOut: '2026-12-14',
            checkOutTime: '12:00 PM',
            roomType: 'Suite',
            mealPlan: 'Breakfast & Dinner (MAP)',
            nights: 1,
            amount: 0,
            isNonRefundable: false,
            isRefundable: true,
            refundableBefore: '2026-12-05',
            remark: '',
          },
        ],
      },
    ]);
    showToast('New hotel package option added');
  };

  const handleAISuggestHotels = () => {
    showToast('AI found & suggested verified 3★ & 4★ hotels in Srinagar and Pahalgam!');
  };

  const handleAISuggestActivities = () => {
    showToast('AI suggested top attractions and timings for Srinagar & Pahalgam!');
  };

  // Phase 56: Reactive Synchronization & Manual Builder Handlers
  const syncItineraryDays = (targetCount: number) => {
    setItineraryDays((prev) => {
      if (targetCount === prev.length) return prev;
      if (targetCount > prev.length) {
        const added: ItineraryDayData[] = [];
        for (let i = prev.length + 1; i <= targetCount; i++) {
          added.push({
            dayNumber: i,
            title: `Day ${i}: ${customDestination} Sightseeing & Excursions`,
            activities: [
              {
                id: `act-${i}-1`,
                activityName: `${customDestination} Exploration & Sightseeing`,
                startTime: '09:30 AM',
                imageCaption: 'Default image will be used.',
                bullets: [
                  `Full day sightseeing and local cultural experiences in ${customDestination}.`,
                  'Leisure time for shopping and evening stroll.',
                ],
                descriptionText: `Full day sightseeing and local cultural experiences in ${customDestination}.\nLeisure time for shopping and evening stroll.`,
              },
            ],
            breakfast: true,
            breakfastMode: 'Include At Hotel',
            lunch: false,
            dinner: false,
            dailyTransfer: 'Shared Transfer',
          });
        }
        return [...prev, ...added];
      } else {
        return prev.slice(0, targetCount);
      }
    });
  };

  const handleNightsChange = (val: number) => {
    const n = Math.max(1, val);
    setCustomNights(n);
    const d = n + 1;
    setCustomDays(d);
    syncItineraryDays(d);
  };

  const handleDaysChange = (val: number) => {
    const d = Math.max(1, val);
    setCustomDays(d);
    setCustomNights(Math.max(1, d - 1));
    syncItineraryDays(d);
  };

  const handleAddDay = () => {
    const nextNum = itineraryDays.length + 1;
    const newDay: ItineraryDayData = {
      dayNumber: nextNum,
      title: `Day ${nextNum}: ${customDestination} Sightseeing & Leisure`,
      activities: [
        {
          id: `act-${nextNum}-1`,
          activityName: `${customDestination} Sightseeing Activity`,
          startTime: '10:00 AM',
          imageCaption: 'No image. Use ✎ to add.',
          bullets: [`Explore top attractions in ${customDestination}.`],
          descriptionText: `Explore top attractions in ${customDestination}.`,
        },
      ],
      breakfast: true,
      breakfastMode: 'Include At Hotel',
      lunch: false,
      dinner: false,
      dailyTransfer: 'Shared Transfer',
    };
    setItineraryDays((prev) => [...prev, newDay]);
    setCustomDays(nextNum);
    setCustomNights(Math.max(1, nextNum - 1));
    showToast(`Day ${nextNum} added to itinerary`);
  };

  const handleDeleteDay = (dayNumber: number) => {
    if (itineraryDays.length <= 1) {
      showToast('Itinerary must have at least 1 day');
      return;
    }
    setItineraryDays((prev) => {
      const filtered = prev.filter((d) => d.dayNumber !== dayNumber);
      const renumbered = filtered.map((d, idx) => {
        const newNum = idx + 1;
        const updatedTitle = d.title.startsWith(`Day ${d.dayNumber}:`)
          ? d.title.replace(`Day ${d.dayNumber}:`, `Day ${newNum}:`)
          : d.title;
        return {
          ...d,
          dayNumber: newNum,
          title: updatedTitle,
        };
      });
      setCustomDays(renumbered.length);
      setCustomNights(Math.max(1, renumbered.length - 1));
      return renumbered;
    });
    showToast(`Day ${dayNumber} removed`);
  };

  const handleAddActivityToDay = (dayNumber: number) => {
    setItineraryDays((prev) =>
      prev.map((d) => {
        if (d.dayNumber !== dayNumber) return d;
        const newAct: ItineraryActivity = {
          id: `act-${dayNumber}-${Date.now()}`,
          activityName: 'New Sightseeing Activity',
          startTime: '02:00 PM',
          imageCaption: 'No image. Use ✎ to add.',
          bullets: [
            'Explore local attractions and handicraft markets.',
            'Leisure walk along scenic spots.',
          ],
          descriptionText: 'Explore local attractions and handicraft markets.\nLeisure walk along scenic spots.',
        };
        return { ...d, activities: [...d.activities, newAct] };
      })
    );
    showToast(`Added activity to Day ${dayNumber}`);
  };

  const handleDeleteActivity = (dayNumber: number, actId: string) => {
    setItineraryDays((prev) =>
      prev.map((d) => {
        if (d.dayNumber !== dayNumber) return d;
        if (d.activities.length <= 1) {
          showToast('At least 1 activity required per day');
          return d;
        }
        return {
          ...d,
          activities: d.activities.filter((a) => a.id !== actId),
        };
      })
    );
    showToast(`Activity removed from Day ${dayNumber}`);
  };

  const handleAIWriteActivity = (dayNumber: number, actIdx: number, dayTitle: string) => {
    setItineraryDays((prev) =>
      prev.map((d) => {
        if (d.dayNumber !== dayNumber) return d;
        const updatedActs = [...d.activities];
        const currentAct = updatedActs[actIdx];
        const generated = `• Explore scenic highlights of ${currentAct.activityName || dayTitle}.\n• Includes verified local transfers, panoramic photo stops, and guided commentary.\n• Ample leisure time for traditional food tasting and local handicraft souvenirs.`;
        updatedActs[actIdx] = {
          ...currentAct,
          descriptionText: generated,
          bullets: generated.split('\n').filter((l) => l.trim().length > 0),
        };
        return { ...d, activities: updatedActs };
      })
    );
    showToast(`✨ AI generated detailed description for ${dayTitle}`);
  };

  // Phase 77 & Phase 138: Destination-Scoped Activity City Resolver
  const getDayCity = (day: ItineraryDayData): string => {
    if (day.city && day.city.trim()) return day.city.trim();

    const destNorm = (customDestination || '').trim().toLowerCase();
    const hasScopedDest =
      Boolean(destNorm) &&
      destNorm !== 'all' &&
      destNorm !== 'all destinations' &&
      destNorm !== 'custom';
    const scopedCities = hasScopedDest
      ? filterCitiesStrictlyByDestination(
          masterCities,
          customDestination,
          masterDestinations
        )
      : masterCities;

    const title = (day.title || '').toLowerCase();
    const allowedInDest = (candidate: string) =>
      !hasScopedDest ||
      doesCityBelongToDestination(
        candidate,
        customDestination,
        masterCities,
        masterDestinations
      );

    const matchedScoped = scopedCities.find(
      (c) => c.name && title.includes(c.name.toLowerCase())
    );
    if (matchedScoped?.name) return matchedScoped.name;

    if (title.includes('srinagar') && allowedInDest('Srinagar')) return 'Srinagar';
    if (title.includes('gulmarg') && allowedInDest('Gulmarg')) return 'Gulmarg';
    if (title.includes('pahalgam') && allowedInDest('Pahalgam')) return 'Pahalgam';
    if ((title.includes('sonamarg') || title.includes('sonmarg')) && allowedInDest('Sonamarg')) return 'Sonamarg';
    if (title.includes('havelock') && allowedInDest('Havelock Island')) return 'Havelock Island';
    if (title.includes('neil') && allowedInDest('Neil Island')) return 'Neil Island';
    if (title.includes('port blair') && allowedInDest('Port Blair')) return 'Port Blair';
    if (title.includes('phuket') && allowedInDest('Phuket')) return 'Phuket';
    if (title.includes('krabi') && allowedInDest('Krabi')) return 'Krabi';
    if (title.includes('bangkok') && allowedInDest('Bangkok')) return 'Bangkok';
    if ((title.includes('bali') || title.includes('ubud')) && allowedInDest('Bali')) return 'Bali';
    if (title.includes('dubai') && allowedInDest('Dubai')) return 'Dubai';
    if (title.includes('singapore') && allowedInDest('Singapore')) return 'Singapore';
    if (title.includes('munnar') && allowedInDest('Munnar')) return 'Munnar';

    const matched = masterSightseeing.find(
      (s) => s.city && title.includes(s.city.toLowerCase()) && allowedInDest(s.city)
    );
    if (matched?.city) return matched.city;

    if (hasScopedDest) {
      if (destNorm.includes('kashmir')) return 'Srinagar';
      return scopedCities[0]?.name || '';
    }
    return 'Srinagar';
  };

  // Phase 80: Dynamic City Breakdown summary (e.g. "Hanoi (3N) - Da Nang (2N)")
  const getCityBreakdown = (): string => {
    if ((targetLead as any)?.cityBreakdown) return (targetLead as any).cityBreakdown;
    const cityCounts: Record<string, number> = {};
    itineraryDays.forEach((d) => {
      if (d.city && d.city.trim()) {
        const c = d.city.trim();
        cityCounts[c] = (cityCounts[c] || 0) + 1;
        return;
      }
      const t = (d.title || '').toLowerCase();
      if (t.includes('hanoi')) cityCounts['Hanoi'] = (cityCounts['Hanoi'] || 0) + 1;
      else if (t.includes('da nang') || t.includes('danang')) cityCounts['Da Nang'] = (cityCounts['Da Nang'] || 0) + 1;
      else if (t.includes('srinagar')) cityCounts['Srinagar'] = (cityCounts['Srinagar'] || 0) + 1;
      else if (t.includes('pahalgam')) cityCounts['Pahalgam'] = (cityCounts['Pahalgam'] || 0) + 1;
      else if (t.includes('gulmarg')) cityCounts['Gulmarg'] = (cityCounts['Gulmarg'] || 0) + 1;
      else if (t.includes('sonamarg') || t.includes('sonmarg')) cityCounts['Sonamarg'] = (cityCounts['Sonamarg'] || 0) + 1;
      else if (t.includes('manali')) cityCounts['Manali'] = (cityCounts['Manali'] || 0) + 1;
      else if (t.includes('shimla')) cityCounts['Shimla'] = (cityCounts['Shimla'] || 0) + 1;
      else if (t.includes('delhi')) cityCounts['Delhi'] = (cityCounts['Delhi'] || 0) + 1;
      else if (t.includes('agra')) cityCounts['Agra'] = (cityCounts['Agra'] || 0) + 1;
      else if (t.includes('jaipur')) cityCounts['Jaipur'] = (cityCounts['Jaipur'] || 0) + 1;
      else if (t.includes('kuala lumpur')) cityCounts['Kuala Lumpur'] = (cityCounts['Kuala Lumpur'] || 0) + 1;
      else if (t.includes('langkawi')) cityCounts['Langkawi'] = (cityCounts['Langkawi'] || 0) + 1;
      else if (t.includes('phuket')) cityCounts['Phuket'] = (cityCounts['Phuket'] || 0) + 1;
      else if (t.includes('krabi')) cityCounts['Krabi'] = (cityCounts['Krabi'] || 0) + 1;
      else if (t.includes('bangkok')) cityCounts['Bangkok'] = (cityCounts['Bangkok'] || 0) + 1;
      else if (t.includes('bali')) cityCounts['Bali'] = (cityCounts['Bali'] || 0) + 1;
      else if (t.includes('dubai')) cityCounts['Dubai'] = (cityCounts['Dubai'] || 0) + 1;
      else if (t.includes('singapore')) cityCounts['Singapore'] = (cityCounts['Singapore'] || 0) + 1;
    });
    const parts = Object.entries(cityCounts).map(([city, count]) => `${city} (${count}N)`);
    if (parts.length > 0) return parts.join(' - ');
    if (customDestination.toLowerCase().includes('vietnam')) {
      return 'Hanoi (3N) - Da Nang (2N)';
    }
    if (customDestination.toLowerCase().includes('kashmir')) {
      return 'Srinagar (3N) - Pahalgam (1N) - Gulmarg (1N)';
    }
    return `${customDestination} (${customNights}N)`;
  };

  const isGenericDayTitle = (title: string): boolean => {
    const t = String(title || '').trim();
    if (!t) return true;
    return /^Day\s+\d+\s*(?::\s*(?:.*Sightseeing.*|Arrival\s*&\s*Leisure|New\s*Day)?)?$/i.test(t);
  };

  const formatMasterActivityTiming = (item: {
    startTime?: string;
    duration?: string;
    estimatedHours?: number;
  }): string => {
    const start = item.startTime && item.startTime !== '—' ? item.startTime.trim() : '';
    const dur =
      item.duration && item.duration !== '—'
        ? item.duration.trim()
        : item.estimatedHours && item.estimatedHours > 0
          ? `${item.estimatedHours}h`
          : '';
    return [start, dur].filter(Boolean).join(' · ');
  };

  const handleSelectMasterActivity = (
    dayNumber: number,
    actIdx: number,
    item: {
      title: string;
      city?: string;
      destination?: string;
      startTime?: string;
      duration?: string;
      estimatedHours?: number;
      imageUrl?: string;
      destinationImageUrl?: string;
      description?: string;
      remarks?: string;
    }
  ) => {
    setItineraryDays((prev) =>
      prev.map((d) => {
        if (d.dayNumber !== dayNumber) return d;
        const resolvedDestCover =
          item.destinationImageUrl ||
          resolveSightseeingDestinationImageUrl(
            item.destination || customDestination,
            masterDestinations,
            pdfCoverPhotos
          );
        const resolvedPhoto = resolveItineraryActivityPhoto({
          activityName: item.title,
          dayTitle: d.title,
          city: item.city || getDayCity(d),
          destination: item.destination || customDestination,
          explicitImageUrl: item.imageUrl,
          masterSightseeing,
          masterDestinations,
          pdfCoverPhotos,
          fallbackDestinationImageUrl: resolvedDestCover,
        });
        const timingNote = formatMasterActivityTiming(item);
        const defaultBullet = timingNote ? `${item.title} (${timingNote})` : item.title;
        const nextBullets = item.description
          ? item.description.split('\n').filter((l) => l.trim().length > 0)
          : [defaultBullet];

        const updatedActs = [...d.activities];
        updatedActs[actIdx] = {
          ...updatedActs[actIdx],
          activityName: item.title,
          startTime: item.startTime || updatedActs[actIdx].startTime || '09:00 AM',
          imageUrl: resolvedPhoto,
          imageCaption: item.imageUrl ? 'Master Image' : 'Activity Photo',
          descriptionText: item.description || updatedActs[actIdx].descriptionText,
          bullets: nextBullets,
          remarks: item.remarks || updatedActs[actIdx].remarks,
        };
        return {
          ...d,
          title: isGenericDayTitle(d.title) ? `Day ${d.dayNumber}: ${item.title}` : d.title,
          activities: updatedActs,
        };
      })
    );
  };

  const handleAddMasterActivityToDay = (
    dayNumber: number,
    item: {
      title: string;
      city?: string;
      destination?: string;
      startTime?: string;
      duration?: string;
      estimatedHours?: number;
      imageUrl?: string;
      destinationImageUrl?: string;
      description?: string;
      remarks?: string;
    },
    resolvedPhotoUrl: string
  ) => {
    setItineraryDays((prev) =>
      prev.map((d) => {
        if (d.dayNumber !== dayNumber) return d;
        const timingNote = formatMasterActivityTiming(item);
        const defaultBullet = timingNote ? `${item.title} (${timingNote})` : item.title;
        const nextBullets = item.description
          ? item.description.split('\n').filter((l) => l.trim().length > 0)
          : [defaultBullet];

        const resolvedDestCover =
          item.destinationImageUrl ||
          resolveSightseeingDestinationImageUrl(
            item.destination || customDestination,
            masterDestinations,
            pdfCoverPhotos
          );
        const photo =
          resolvedPhotoUrl ||
          resolveItineraryActivityPhoto({
            activityName: item.title,
            dayTitle: d.title,
            city: item.city || getDayCity(d),
            destination: item.destination || customDestination,
            explicitImageUrl: item.imageUrl,
            masterSightseeing,
            masterDestinations,
            pdfCoverPhotos,
            fallbackDestinationImageUrl: resolvedDestCover,
          });

        const newAct: ItineraryActivity = {
          id: `act-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          activityName: item.title,
          startTime: item.startTime || '09:00 AM',
          imageUrl: photo,
          imageCaption: item.imageUrl ? 'Master Image' : 'Activity Photo',
          bullets: nextBullets,
          descriptionText: item.description,
          estimatedHours: item.estimatedHours,
          remarks: item.remarks,
        };

        const hasSinglePlaceholder =
          d.activities.length === 1 &&
          (!d.activities[0].activityName ||
            d.activities[0].activityName === 'New Sightseeing Activity' ||
            d.activities[0].activityName === `${customDestination} Sightseeing Activity`);

        const nextActs = hasSinglePlaceholder ? [newAct] : [...d.activities, newAct];

        return {
          ...d,
          title: isGenericDayTitle(d.title) ? `Day ${d.dayNumber}: ${item.title}` : d.title,
          city: d.city || item.city || getDayCity(d),
          activities: nextActs,
        };
      })
    );
    showToast(`Added "${item.title}" to Day ${dayNumber}`);
  };

  // Phase 77: Add New Sightseeing – {City} Modal State
  const [quickAddModalOpen, setQuickAddModalOpen] = useState(false);
  const [quickAddTarget, setQuickAddTarget] = useState<{ dayNumber: number; actIdx: number; city: string } | null>(null);
  const [quickAddTitle, setQuickAddTitle] = useState('');
  const [quickAddDescription, setQuickAddDescription] = useState('');
  const [quickAddImageUrl, setQuickAddImageUrl] = useState('');
  const [quickAddImageName, setQuickAddImageName] = useState('');
  const [quickAddSequence, setQuickAddSequence] = useState<number>(1);
  const [quickAddHours, setQuickAddHours] = useState('');
  const [quickAddStartTime, setQuickAddStartTime] = useState('09:00 AM');

  const handleOpenQuickAddModal = (dayNumber: number, actIdx: number, city: string, act: ItineraryActivity) => {
    const cityActivities = masterSightseeing.filter((s) => s.city?.toLowerCase() === city.toLowerCase());
    setQuickAddTarget({ dayNumber, actIdx, city });
    setQuickAddTitle('');
    setQuickAddDescription('');
    setQuickAddImageUrl('');
    setQuickAddImageName('');
    setQuickAddSequence(cityActivities.length + 1);
    setQuickAddHours('4');
    setQuickAddStartTime(act.startTime && act.startTime !== '--:-- --' ? act.startTime : '09:00 AM');
    setQuickAddModalOpen(true);
  };

  const handleCreateSightseeingSubmit = () => {
    const cleanedTitle = cleanSightseeingTitle(quickAddTitle);
    if (!cleanedTitle || isJunkSightseeingTitle(cleanedTitle)) {
      showToast('Please enter a valid attraction/activity title (not just numbers or punctuation)');
      return;
    }
    if (!quickAddTarget) return;

    const activeDest = customDestination && customDestination !== 'All' ? customDestination : 'Kashmir';
    const cleanedCity = cleanSightseeingCity(quickAddTarget.city || '');
    const destCover = resolveSightseeingDestinationImageUrl(
      activeDest,
      masterDestinations,
      pdfCoverPhotos
    );
    const newSightseeing = addSightseeing({
      title: cleanedTitle,
      destination: activeDest,
      city: cleanedCity,
      order: Number(quickAddSequence) || 1,
      duration: quickAddHours ? `${quickAddHours}h` : '—',
      estimatedHours: Number(quickAddHours) || undefined,
      startTime: quickAddStartTime.trim() || undefined,
      imageUrl: quickAddImageUrl.trim() || undefined,
      destinationImageUrl: destCover,
      description: quickAddDescription.trim(),
      remarks: '',
    });

    // Auto-select on target day card
    setItineraryDays((prev) =>
      prev.map((d) => {
        if (d.dayNumber !== quickAddTarget.dayNumber) return d;
        const updatedActs = [...d.activities];
        updatedActs[quickAddTarget.actIdx] = {
          ...updatedActs[quickAddTarget.actIdx],
          activityName: newSightseeing.title,
          startTime: newSightseeing.startTime || updatedActs[quickAddTarget.actIdx].startTime || '09:00 AM',
          imageUrl: newSightseeing.imageUrl,
          imageCaption: newSightseeing.imageUrl ? 'Master Image' : 'No image. Use ✎ to add.',
          descriptionText: newSightseeing.description,
          bullets: newSightseeing.description
            ? newSightseeing.description.split('\n').filter((l) => l.trim().length > 0)
            : updatedActs[quickAddTarget.actIdx].bullets,
        };
        return { ...d, activities: updatedActs };
      })
    );

    setQuickAddModalOpen(false);
    setQuickAddTarget(null);
    showToast(`Added "${newSightseeing.title}" to ${quickAddTarget.city} & selected!`);
  };

  // Phase 77: Edit Activity Modal State
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [editTarget, setEditTarget] = useState<{ dayNumber: number; actIdx: number } | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editStartTime, setEditStartTime] = useState('09:00 AM');
  const [editImageUrl, setEditImageUrl] = useState('');
  const [editImageName, setEditImageName] = useState('');
  const [editDescription, setEditDescription] = useState('');
  const [editRemarks, setEditRemarks] = useState('');

  const handleOpenEditActivityModal = (dayNumber: number, actIdx: number, act: ItineraryActivity) => {
    setEditTarget({ dayNumber, actIdx });
    setEditTitle(act.activityName);
    setEditStartTime(act.startTime || '09:00 AM');
    setEditImageUrl(act.imageUrl || '');
    setEditImageName(act.imageUrl ? 'Uploaded Image' : '');
    setEditDescription(act.descriptionText || act.bullets.join('\n'));
    setEditRemarks(act.remarks || '');
    setEditModalOpen(true);
  };

  const handleSaveEditedActivity = () => {
    if (!editTarget) return;
    setItineraryDays((prev) =>
      prev.map((d) => {
        if (d.dayNumber !== editTarget.dayNumber) return d;
        const updatedActs = [...d.activities];
        updatedActs[editTarget.actIdx] = {
          ...updatedActs[editTarget.actIdx],
          activityName: editTitle.trim() || updatedActs[editTarget.actIdx].activityName,
          startTime: editStartTime.trim() || updatedActs[editTarget.actIdx].startTime,
          imageUrl: editImageUrl.trim() || undefined,
          imageCaption: editImageUrl.trim() ? 'Custom Image' : 'No image. Use ✎ to add.',
          descriptionText: editDescription.trim(),
          bullets: editDescription.trim()
            ? editDescription.trim().split('\n').filter((l) => l.trim().length > 0)
            : updatedActs[editTarget.actIdx].bullets,
          remarks: editRemarks.trim() || undefined,
        };
        return { ...d, activities: updatedActs };
      })
    );
    setEditModalOpen(false);
    setEditTarget(null);
    showToast('Activity details updated!');
  };

  // Phase 82: Add New Hotel – {City} Modal State
  const [quickAddHotelModalOpen, setQuickAddHotelModalOpen] = useState(false);
  const [quickAddHotelTarget, setQuickAddHotelTarget] = useState<{
    optId: string;
    hIdx: number;
    city: string;
  } | null>(null);
  const [quickAddHotelName, setQuickAddHotelName] = useState('');
  const [quickAddHotelStar, setQuickAddHotelStar] = useState<number>(3);
  const [quickAddHotelRating, setQuickAddHotelRating] = useState('4.5');
  const [quickAddHotelAddress, setQuickAddHotelAddress] = useState('');
  const [quickAddHotelImageUrl, setQuickAddHotelImageUrl] = useState('');
  const [quickAddHotelImageName, setQuickAddHotelImageName] = useState('');
  const [quickAddHotelRoomTypes, setQuickAddHotelRoomTypes] = useState<string[]>([
    'Standard',
    'Deluxe Room',
  ]);

  const handleOpenQuickAddHotelModal = (optId: string, hIdx: number, city: string) => {
    setQuickAddHotelTarget({ optId, hIdx, city: city || 'Srinagar' });
    setQuickAddHotelName('');
    setQuickAddHotelStar(3);
    setQuickAddHotelRating('4.5');
    setQuickAddHotelAddress('');
    setQuickAddHotelImageUrl('');
    setQuickAddHotelImageName('');
    setQuickAddHotelRoomTypes(['Standard', 'Deluxe Room']);
    setQuickAddHotelModalOpen(true);
  };

  const handleCreateHotelSubmit = () => {
    const cleanedHotelName = cleanHotelName(quickAddHotelName);
    if (!cleanedHotelName) {
      showToast('Please enter a hotel name');
      return;
    }
    if (isExcludedHotelEntry({ name: cleanedHotelName })) {
      showToast('"By your own" is excluded from Master Hotels');
      return;
    }
    if (!quickAddHotelTarget) return;

    const activeDest = customDestination && customDestination !== 'All' ? customDestination : 'Kashmir';
    const cleanCityTarget = cleanHotelLocationText(quickAddHotelTarget.city || 'Srinagar');
    const cleanRoomTypes = quickAddHotelRoomTypes
      .map((r) => r.trim())
      .filter((r) => r.length > 0);

    const newHotel = addHotel({
      name: cleanedHotelName,
      destination: activeDest,
      city: cleanCityTarget,
      rating: parseFloat(quickAddHotelRating) || 4.5,
      starCategory: quickAddHotelStar,
      category: `${quickAddHotelStar} Star`,
      address: quickAddHotelAddress.trim(),
      imageUrl: quickAddHotelImageUrl.trim() || undefined,
      roomTypes: cleanRoomTypes.length > 0 ? cleanRoomTypes : ['Standard', 'Deluxe Room'],
      mealPlans: ['Breakfast Only (CP)', 'Breakfast & Dinner (MAP)', 'All Meals (AP)', 'Room Only (EP)'],
    });

    // Auto-select on target hotel row
    setHotelOptions((prev) =>
      prev.map((o) => {
        if (o.id !== quickAddHotelTarget.optId) return o;
        const updatedHotels = [...o.hotels];
        const defaultRoom = cleanRoomTypes[0] || 'Standard';
        updatedHotels[quickAddHotelTarget.hIdx] = {
          ...updatedHotels[quickAddHotelTarget.hIdx],
          hotelName: `${newHotel.name} (${quickAddHotelStar} Star)`,
          city: quickAddHotelTarget.city,
          starRating: quickAddHotelStar,
          starCategory: `${quickAddHotelStar} Star`,
          ratingScore: newHotel.rating || 4.5,
          imageUrl: newHotel.imageUrl,
          address: newHotel.address,
          roomType: defaultRoom,
        };
        return { ...o, hotels: updatedHotels };
      })
    );

    setQuickAddHotelModalOpen(false);
    setQuickAddHotelTarget(null);
    showToast(`Added "${newHotel.name}" to ${quickAddHotelTarget.city} & selected!`);
  };

  // Phase 82: Edit Hotel Modal State
  const [editHotelModalOpen, setEditHotelModalOpen] = useState(false);
  const [editHotelTarget, setEditHotelTarget] = useState<{
    optId: string;
    hIdx: number;
  } | null>(null);
  const [editHotelName, setEditHotelName] = useState('');
  const [editHotelCity, setEditHotelCity] = useState('');
  const [editHotelStar, setEditHotelStar] = useState<number>(3);
  const [editHotelRating, setEditHotelRating] = useState('4.5');
  const [editHotelAddress, setEditHotelAddress] = useState('');
  const [editHotelImageUrl, setEditHotelImageUrl] = useState('');
  const [editHotelImageName, setEditHotelImageName] = useState('');
  const [editHotelRoomTypes, setEditHotelRoomTypes] = useState<string[]>([
    'Standard',
    'Deluxe Room',
  ]);

  const handleOpenEditHotelModal = (optId: string, hIdx: number) => {
    const opt = hotelOptions.find((o) => o.id === optId);
    if (!opt) return;
    const h = opt.hotels[hIdx];
    if (!h) return;

    const rawName = h.hotelName.replace(/\s*\(\d+\s*Star\)/i, '').trim();
    const matchedMaster = masterHotels.find(
      (mh) => mh.name.toLowerCase() === rawName.toLowerCase() || mh.name.toLowerCase() === h.hotelName.toLowerCase()
    );

    setEditHotelTarget({ optId, hIdx });
    setEditHotelName(rawName || h.hotelName);
    setEditHotelCity(h.city || matchedMaster?.city || 'Srinagar');
    setEditHotelStar(h.starRating || matchedMaster?.starCategory || 3);
    setEditHotelRating(String(h.ratingScore || matchedMaster?.rating || 4.5));
    setEditHotelAddress(h.address || matchedMaster?.address || '');
    setEditHotelImageUrl(h.imageUrl || matchedMaster?.imageUrl || '');
    setEditHotelImageName(h.imageUrl || matchedMaster?.imageUrl ? 'Current Image' : '');
    setEditHotelRoomTypes(
      matchedMaster?.roomTypes && matchedMaster.roomTypes.length > 0
        ? matchedMaster.roomTypes
        : [h.roomType || 'Standard', 'Deluxe Room']
    );
    setEditHotelModalOpen(true);
  };

  const handleSaveEditHotelSubmit = () => {
    if (!editHotelName.trim()) {
      showToast('Please enter a hotel name');
      return;
    }
    if (!editHotelTarget) return;

    const cleanRoomTypes = editHotelRoomTypes
      .map((r) => r.trim())
      .filter((r) => r.length > 0);

    const cleanName = cleanHotelName(editHotelName.replace(/\s*\(\d+\s*Star\)/i, ''));
    const formattedHotelName = `${cleanName} (${editHotelStar} Star)`;

    // Update hotel row
    setHotelOptions((prev) =>
      prev.map((o) => {
        if (o.id !== editHotelTarget.optId) return o;
        const updatedHotels = [...o.hotels];
        updatedHotels[editHotelTarget.hIdx] = {
          ...updatedHotels[editHotelTarget.hIdx],
          hotelName: formattedHotelName,
          city: editHotelCity,
          starRating: editHotelStar,
          starCategory: `${editHotelStar} Star`,
          ratingScore: parseFloat(editHotelRating) || 4.5,
          imageUrl: editHotelImageUrl.trim() || undefined,
          address: editHotelAddress.trim(),
          roomType: cleanRoomTypes[0] || updatedHotels[editHotelTarget.hIdx].roomType || 'Standard',
        };
        return { ...o, hotels: updatedHotels };
      })
    );

    // If matching master hotel exists, update it as well
    const matchedMaster = findDuplicateMasterHotel(
      { name: cleanName, city: editHotelCity },
      masterHotels
    );
    if (matchedMaster) {
      updateHotel(matchedMaster.id, {
        name: cleanName,
        city: cleanHotelLocationText(editHotelCity) || matchedMaster.city,
        starCategory: editHotelStar,
        category: `${editHotelStar} Star`,
        rating: parseFloat(editHotelRating) || 4.5,
        address: editHotelAddress.trim(),
        imageUrl: editHotelImageUrl.trim() || undefined,
        roomTypes: cleanRoomTypes.length > 0 ? cleanRoomTypes : matchedMaster.roomTypes,
      });
    }

    setEditHotelModalOpen(false);
    setEditHotelTarget(null);
    showToast(`Updated "${cleanName}" details!`);
  };

  const handleAddHotelToOption = (optionId: string) => {
    setHotelOptions((prev) =>
      prev.map((opt) => {
        if (opt.id !== optionId) return opt;
        const newHotel = {
          city: customDestination || 'Srinagar',
          hotelName: '',
          starRating: 3,
          starCategory: '3 Star',
          ratingScore: 4.5,
          checkIn: '2026-12-10',
          checkInTime: '02:00 PM',
          checkOut: '2026-12-14',
          checkOutTime: '12:00 PM',
          roomType: 'Deluxe Room',
          mealPlan: 'Breakfast Only (CP)',
          nights: customNights || 3,
          amount: 0,
          isNonRefundable: false,
          isRefundable: true,
          refundableBefore: '2026-12-05',
          remark: '',
        };
        return { ...opt, hotels: [...opt.hotels, newHotel] };
      })
    );
    showToast('New hotel row added');
  };

  const handleDeleteHotelFromOption = (optionId: string, hotelIdx: number) => {
    setHotelOptions((prev) =>
      prev.map((opt) => {
        if (opt.id !== optionId) return opt;
        if (opt.hotels.length <= 1) {
          showToast('Option must contain at least 1 hotel');
          return opt;
        }
        return {
          ...opt,
          hotels: opt.hotels.filter((_, idx) => idx !== hotelIdx),
        };
      })
    );
    showToast('Hotel row removed');
  };

  const handleAddFlightSector = () => {
    const newFl: FlightSector = {
      id: `fl-${Date.now()}`,
      airline: 'IndiGo',
      flightNumber: '6E-101',
      fromSector: 'Bengaluru (BLR)',
      toSector: customDestination || 'Srinagar (SXR)',
      departureTime: '10:00 AM',
      arrivalTime: '01:00 PM',
      travelDate: travelDate || '2026-12-10',
      cabinClass: 'Economy',
    };
    setFlightSectors((prev) => [...prev, newFl]);
    showToast('New flight sector added');
  };

  const handleDeleteFlightSector = (id: string) => {
    if (flightSectors.length <= 1) {
      showToast('At least 1 flight sector required');
      return;
    }
    setFlightSectors((prev) => prev.filter((f) => f.id !== id));
    showToast('Flight sector removed');
  };

  const handleAddCustomAddon = (custom?: {
    name?: string;
    description?: string;
    price?: number;
    inclusionMode?: 'included' | 'optional';
    pricingMode?: 'per_person' | 'flat';
    saveToMaster?: boolean;
  }) => {
    const cleanName = (custom?.name || 'Custom Service').trim() || 'Custom Service';
    const cleanDesc =
      stripAddonFormatting(custom?.description || '') ||
      'Custom travel add-on service';
    const numericPrice = Number(custom?.price) || 0;

    if (custom?.saveToMaster && cleanName !== 'Custom Service') {
      addAddonService({
        name: cleanName,
        description: cleanDesc,
        price: numericPrice,
        status: 'Active',
      });
    }

    const newAddon: AddonServiceRow = {
      id: `addon-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
      name: cleanName,
      included: true,
      inclusionMode: custom?.inclusionMode || 'included',
      pricingMode: custom?.pricingMode || 'flat',
      description: cleanDesc,
      price: numericPrice,
    };
    setAddonServices((prev) => [...prev, newAddon]);
    showToast(`Add-on "${cleanName}" added`);
  };

  const handleDeleteAddon = (id: string) => {
    setAddonServices((prev) => prev.filter((a) => a.id !== id));
    showToast('Add-on service removed');
  };

  // Phase 115: Initialize interactively from Master Add-on Services store
  const [addonServices, setAddonServices] = useState<AddonServiceRow[]>(() => {
    const source =
      masterAddons && masterAddons.length > 0
        ? masterAddons
        : INITIAL_MASTER_ADDON_SERVICE_ENTITIES;
    return source
      .filter((m) => m.status !== 'Inactive')
      .map((m) => ({
        id: m.id,
        name: m.name,
        included: false,
        inclusionMode: 'included' as const,
        pricingMode: 'flat' as const,
        description: stripAddonFormatting(m.description || ''),
        price: Number(m.price) || 0,
      }));
  });

  // Sync newly added active master add-ons cleanly without resetting current selections or duplicating normalized names
  useEffect(() => {
    if (!masterAddons || masterAddons.length === 0) return;
    setAddonServices((prev) => {
      const seenKeys = new Set<string>();
      const seenIds = new Set<string>();
      const dedupedPrev = prev.filter((p) => {
        const key = normalizeAddonServiceKey(p.name);
        const id = String(p.id);
        if (seenIds.has(id) || (key && seenKeys.has(key))) return false;
        seenIds.add(id);
        if (key) seenKeys.add(key);
        return true;
      });

      const additions = masterAddons
        .filter((m) => {
          if (m.status === 'Inactive') return false;
          const key = normalizeAddonServiceKey(m.name);
          const id = String(m.id);
          if (seenIds.has(id) || (key && seenKeys.has(key))) return false;
          seenIds.add(id);
          if (key) seenKeys.add(key);
          return true;
        })
        .map((m) => ({
          id: m.id,
          name: m.name,
          included: false,
          inclusionMode: 'included' as const,
          pricingMode: 'flat' as const,
          description: stripAddonFormatting(m.description || ''),
          price: Number(m.price) || 0,
        }));
      return additions.length > 0 || dedupedPrev.length !== prev.length
        ? [...dedupedPrev, ...additions]
        : prev;
    });
  }, [masterAddons]);

  // Phase 49: Exact Pre-Populated Policy Content for Inclusions & Exclusions Tab
  const [inclusionsText, setInclusionsText] = useState(
`• Pick-up & drop from Srinagar Airport / Railway Station / Bus Stand.
• Hotel accommodation.
• MAP Plan (Breakfast & Dinner).
• All transfers and sightseeing by private vehicle.
• Gulmarg Gondola Phase 1 & 2 tickets.
• Pahalgam sightseeing – Aru Valley, Betaab Valley & Chandanwari.
• 01-hour Shikara ride on Dal Lake.
• Toll, parking, driver allowance
• Applicable taxes.
• 24/7 phone assistance.`
  );

  const [exclusionsText, setExclusionsText] = useState(
`• Flight / train tickets.
• Lunch, personal expenses and shopping.
• Pony rides and adventure activities.
• Local union cab charges at Pahalgam, Gulmarg and Sonamarg.
• Drang Waterfall local cab.
• Snow/chain vehicle charges.
• Gulmarg guide charges and garden entry fees.
• Any services not mentioned under inclusions.`
  );

  const [paymentPoliciesText, setPaymentPoliciesText] = useState(
`• 50% payment required at the time of booking.
• 100% payment required for flight tickets at the time of issuance.
• Remaining package amount must be paid 30 days before travel.
• Bookings made within 15 days of travel require full payment.

Payment Options:
• Credit Card, Debit Card, Net Banking, Upi, NEFT, IMPS, RTGS.
Note: Credit card payments attract a 3% gateway charge.`
  );

  const [cancellationPoliciesText, setCancellationPoliciesText] = useState(
`Domestic Tour Packages:
• 30 days or more: Deposit amount or 15% of the total package cost, whichever is higher.
• 29 to 15 days: 50% of the total package cost.
• 14 to 7 days: 75% of the total package cost.
• Less than 7 days / No-show: 100% of the total package cost. No refund.

Flight cancellation charges are as per the airline's policy (vary by fare type, airline & travel date).`
  );

  const [bookingTermsText, setBookingTermsText] = useState(
`• Booking is subject to advance payment and availability.
• Valid government-issued ID proof is mandatory.
• Hotel check-in and check-out timings are subject to the respective hotel's policy.
• Cancellation charges apply as per supplier policies.
• Sightseeing is subject to weather and local conditions.
• Additional services and personal expenses are chargeable.
• Unused services are non-refundable
• Any changes in itinerary may attract extra charges.`
  );

  // Calculations
  const includedServiceSectionsTotal =
    (includeFlight ? Number(flightAmount) || 0 : 0) +
    (includeHotel ? Number(hotelAmount) || 0 : 0) +
    (includeSightseeing ? Number(sightseeingAmount) || 0 : 0) +
    (includeCruise ? Number(cruiseAmount) || 0 : 0) +
    (includeVehicle ? Number(vehicleAmount) || 0 : 0) +
    (includeVisa ? Number(visaAmount) || 0 : 0);

  const totalPaxPrice =
    ((Number(adultsCountInput) || 0) * (Number(perAdultPrice) || 0)) +
    ((Number(cwbCountInput) || 0) * (Number(perCWBPrice) || 0)) +
    ((Number(cwobCountInput) || 0) * (Number(perCWOBPrice) || 0)) +
    ((Number(infantCountInput) || 0) * (Number(perInfantPrice) || 0)) +
    ((Number(extraBedCountInput) || 0) * (Number(perExtraBedPrice) || 0));

  const totalPayingPax = Math.max(
    1,
    (Number(adultsCountInput) || 0) +
      (Number(cwbCountInput) || 0) +
      (Number(cwobCountInput) || 0) +
      (Number(extraBedCountInput) || 0) ||
      Number(adultsCountInput) ||
      1
  );

  const includedAddonsTotal = addonServices
    .filter((a) => a.included && a.inclusionMode !== 'optional')
    .reduce((sum, a) => sum + computeAddonEffectiveAmount(a, totalPayingPax), 0);

  const optionalAddonsTotal = addonServices
    .filter((a) => a.included && a.inclusionMode === 'optional')
    .reduce((sum, a) => sum + computeAddonEffectiveAmount(a, totalPayingPax), 0);

  const [manualTotalOverride, setManualTotalOverride] = useState<number | null>(null);
  const calculatedBaseTotal =
    totalPaxPrice + includedServiceSectionsTotal + includedAddonsTotal;
  const basePackageCost =
    manualTotalOverride !== null ? manualTotalOverride : calculatedBaseTotal;

  const taxSummary = calculatePackageTaxBreakdown({
    baseAmount: basePackageCost,
    gstPercent: Number(gstPercent) || 0,
    tcsPercent: Number(tcsPercent) || 0,
    taxNote,
    totalPayingPax,
    taxCalcMode,
    tcsOnBaseOnly,
  });

  const totalPackagePrice = taxSummary.grandTotal;
  const finalQuotationTotal = totalPackagePrice;

  const margin = (Number(totalPackagePrice) || 0) - (Number(netAmount) || 0);

  const getCurrencySymbol = (c: string = pricingCurrency) => {
    switch (c) {
      case 'USD':
        return '$';
      case 'EUR':
        return '€';
      case 'AED':
        return 'AED ';
      case 'INR':
      default:
        return '₹';
    }
  };

  const formatCurrencyAmount = (val: number, c: string = pricingCurrency) => {
    const sym = getCurrencySymbol(c);
    if (c === 'INR') {
      return `${sym}${Number(val || 0).toLocaleString('en-IN', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      })}`;
    }
    return `${sym}${Number(val || 0).toLocaleString('en-US', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`;
  };

  const includedSectionsWithAmount: { label: string; amount: number }[] = [];
  if (includeHotel && hotelAmount > 0) includedSectionsWithAmount.push({ label: 'Hotel Accommodations', amount: hotelAmount });
  if (includeSightseeing && sightseeingAmount > 0) includedSectionsWithAmount.push({ label: 'Sightseeing & Activities', amount: sightseeingAmount });
  if (includeFlight && flightAmount > 0) includedSectionsWithAmount.push({ label: 'Flight', amount: flightAmount });
  if (includeCruise && cruiseAmount > 0) includedSectionsWithAmount.push({ label: 'Cruise', amount: cruiseAmount });
  if (includeVehicle && vehicleAmount > 0) includedSectionsWithAmount.push({ label: 'Vehicle & Ground Transfers', amount: vehicleAmount });
  if (includeVisa && visaAmount > 0) includedSectionsWithAmount.push({ label: 'Visa Assistance', amount: visaAmount });
  if (includedAddonsTotal > 0) includedSectionsWithAmount.push({ label: 'Add-On Services (Included)', amount: includedAddonsTotal });

  // Reusable Compact Formatting Toolbar for rich-text editors
  const renderCompactToolbar = () => (
    <div className="flex flex-wrap items-center gap-1 p-1.5 bg-[#F8FAFC] dark:bg-[#111629] border border-[#E2E8F0] dark:border-[#232C47] rounded-xl text-[#475569] dark:text-[#94A3B8]">
      <button type="button" className="p-1 hover:bg-slate-200 dark:hover:bg-white/10 rounded cursor-pointer" title="Bold"><Bold className="w-3 h-3" /></button>
      <button type="button" className="p-1 hover:bg-slate-200 dark:hover:bg-white/10 rounded cursor-pointer" title="Italic"><Italic className="w-3 h-3" /></button>
      <button type="button" className="p-1 hover:bg-slate-200 dark:hover:bg-white/10 rounded cursor-pointer" title="Underline"><Underline className="w-3 h-3" /></button>
      <button type="button" className="p-1 hover:bg-slate-200 dark:hover:bg-white/10 rounded cursor-pointer" title="Strikethrough"><Strikethrough className="w-3 h-3" /></button>
      <span className="w-px h-3.5 bg-slate-300 dark:bg-slate-700 mx-0.5" />
      <button type="button" className="p-1 hover:bg-slate-200 dark:hover:bg-white/10 rounded cursor-pointer" title="Highlight"><Highlighter className="w-3 h-3" /></button>
      <button type="button" className="p-1 hover:bg-slate-200 dark:hover:bg-white/10 rounded cursor-pointer" title="Heading 2"><Heading2 className="w-3 h-3" /></button>
      <button type="button" className="p-1 hover:bg-slate-200 dark:hover:bg-white/10 rounded cursor-pointer" title="Heading 3"><Heading3 className="w-3 h-3" /></button>
      <span className="w-px h-3.5 bg-slate-300 dark:bg-slate-700 mx-0.5" />
      <button type="button" className="p-1 hover:bg-slate-200 dark:hover:bg-white/10 rounded cursor-pointer" title="Bullet List"><List className="w-3 h-3" /></button>
      <button type="button" className="p-1 hover:bg-slate-200 dark:hover:bg-white/10 rounded cursor-pointer" title="Ordered List"><ListOrdered className="w-3 h-3" /></button>
      <button type="button" className="p-1 hover:bg-slate-200 dark:hover:bg-white/10 rounded cursor-pointer" title="Quote"><Quote className="w-3 h-3" /></button>
      <span className="w-px h-3.5 bg-slate-300 dark:bg-slate-700 mx-0.5" />
      <button type="button" className="p-1 hover:bg-slate-200 dark:hover:bg-white/10 rounded cursor-pointer" title="Align Left"><AlignLeft className="w-3 h-3" /></button>
      <button type="button" className="p-1 hover:bg-slate-200 dark:hover:bg-white/10 rounded cursor-pointer" title="Align Center"><AlignCenter className="w-3 h-3" /></button>
      <button type="button" className="p-1 hover:bg-slate-200 dark:hover:bg-white/10 rounded cursor-pointer" title="Align Right"><AlignRight className="w-3 h-3" /></button>
      <button type="button" className="p-1 hover:bg-slate-200 dark:hover:bg-white/10 rounded cursor-pointer" title="Justify"><AlignJustify className="w-3 h-3" /></button>
      <span className="w-px h-3.5 bg-slate-300 dark:bg-slate-700 mx-0.5" />
      <button type="button" className="p-1 hover:bg-slate-200 dark:hover:bg-white/10 rounded cursor-pointer" title="Link"><LinkIcon className="w-3 h-3" /></button>
      <button type="button" className="p-1 hover:bg-slate-200 dark:hover:bg-white/10 rounded cursor-pointer" title="Clear Formatting"><RemoveFormatting className="w-3 h-3" /></button>
    </div>
  );

  // Handle Save / Create Quotation
  const computeEndDate = (startStr: string, nightsCount: number): string => {
    const parsed = new Date(startStr);
    if (!Number.isNaN(parsed.getTime())) {
      parsed.setDate(parsed.getDate() + Math.max(0, nightsCount || 0));
      return parsed.toISOString().split('T')[0];
    }
    return startStr || '';
  };

  const buildDraftQuotationPayload = () => {
    const clientObj = targetLead
      ? {
          id: targetLead.id,
          name: targetLead.name,
          email: targetLead.email || '',
          phone: targetLead.phone,
          createdAt: new Date().toISOString(),
        }
      : existingQuotation?.client || {
          id: `cli-${Date.now()}`,
          name: clientName || 'Valued Guest',
          email: '',
          phone: clientPhone || '',
          createdAt: new Date().toISOString(),
        };

    const allHotelRows = hotelOptions.flatMap((opt) => opt.hotels || []);
    const fallbackDayCity = allHotelRows[0]?.city || customDestination;

    const mappedItinerary = itineraryDays.map((d) => {
      const dayCity = getDayCity(d) || fallbackDayCity;
      const matchedHotel = allHotelRows.find(
        (h) => (h.city || '').toLowerCase() === dayCity.toLowerCase()
      );
      const isLastDay = d.dayNumber === itineraryDays.length && itineraryDays.length > 1;
      const combinedRemarks = d.activities
        .map((a) => a.remarks?.trim())
        .filter(Boolean)
        .join(' · ');
      return {
        id: `it-${d.dayNumber}`,
        dayNumber: d.dayNumber,
        title: d.title,
        city: dayCity,
        destination: dayCity,
        imageUrl: resolveItineraryActivityPhoto({
          activityName: d.activities.find((a) => Boolean(a.activityName))?.activityName,
          dayTitle: d.title,
          city: dayCity,
          destination: customDestination,
          explicitImageUrl: d.activities.find((a) => Boolean(a.imageUrl))?.imageUrl,
          masterSightseeing,
          masterDestinations,
          pdfCoverPhotos,
          fallbackDestinationImageUrl:
            resolvePrimaryCoverForDest(customDestination) ||
            resolveSightseeingDestinationImageUrl(
              customDestination,
              masterDestinations,
              pdfCoverPhotos
            ),
        }),
        description: d.activities
          .map((a) => a.bullets.map((b) => b.replace(/\.{2,}/g, '.').trim()).filter(Boolean).join('\n'))
          .filter(Boolean)
          .join('\n'),
        activities: d.activities.map((a) => a.activityName).filter(Boolean),
        mealsIncluded: [
          ...(d.breakfast ? ['Breakfast'] : []),
          ...(d.lunch ? ['Lunch'] : []),
          ...(d.dinner ? ['Dinner'] : []),
        ],
        transfers: d.dailyTransfer ? [d.dailyTransfer] : [],
        accommodation: isLastDay ? '' : matchedHotel?.hotelName || dayCity,
        remarks: combinedRemarks || undefined,
      };
    });

    const structuredHotelOptions = includeHotel
      ? hotelOptions.map((opt) => ({
          id: opt.id,
          title: opt.title,
          packageAmount: opt.hotels.reduce((s, h) => s + (Number(h.amount) || 0), 0),
          hotels: opt.hotels.map((h) => ({
            city: h.city || customDestination,
            hotelName: h.hotelName || 'Selected Property',
            starRating: h.starRating || 4,
            starCategory: h.starCategory,
            ratingScore: h.ratingScore,
            roomType: h.roomType || 'Deluxe Room',
            mealPlan: h.mealPlan || 'Breakfast Only (CP)',
            checkIn: h.checkIn || travelDate,
            checkInTime: h.checkInTime || '02:00 PM',
            checkOut: h.checkOut || computeEndDate(h.checkIn || travelDate, h.nights || 1),
            checkOutTime: h.checkOutTime || '11:00 AM',
            nights: h.nights || customNights || 1,
            roomsCount: targetLead?.rooms || 1,
            amount: h.amount || 0,
            remark: h.remark?.trim() || undefined,
            imageUrl: h.imageUrl,
          })),
        }))
      : [];

    const flatHotels = includeHotel
      ? hotelOptions.flatMap((opt, optIdx) =>
          opt.hotels.map((h, hIdx) => ({
            id: `h-${optIdx}-${hIdx}`,
            name: h.hotelName || 'Selected Property',
            city: h.city || customDestination,
            starRating: h.starRating || 4,
            roomType: h.roomType || 'Deluxe Room',
            mealPlan: h.mealPlan || 'CP (Breakfast)',
            checkInDate: h.checkIn || travelDate,
            checkOutDate: h.checkOut || computeEndDate(h.checkIn || travelDate, h.nights || 1),
            checkInTime: h.checkInTime || '02:00 PM',
            checkOutTime: h.checkOutTime || '11:00 AM',
            nights: h.nights || customNights || 1,
            roomsCount: targetLead?.rooms || 1,
            pricePerNight: h.amount && (h.nights || 1) > 0 ? Math.round(h.amount / (h.nights || 1)) : Math.round(hotelAmount / (h.nights || 1)),
            totalCost: h.amount || hotelAmount,
            imageUrl: h.imageUrl,
            inclusions: [opt.title || `Option ${optIdx + 1}`],
            optionGroup: opt.title || `Option ${optIdx + 1}`,
            remark: h.remark?.trim() || undefined,
          }))
        )
      : [];

    const fallbackHotelsTotal = includeHotel
      ? structuredHotelOptions.reduce(
          (maxVal, opt) => Math.max(maxVal, Number(opt.packageAmount) || 0),
          0
        )
      : 0;
    const effectiveBaseCost =
      basePackageCost > 0 ? basePackageCost : fallbackHotelsTotal;
    const saveTaxSummary =
      basePackageCost > 0
        ? taxSummary
        : calculatePackageTaxBreakdown({
            baseAmount: effectiveBaseCost,
            gstPercent: Number(gstPercent) || 0,
            tcsPercent: Number(tcsPercent) || 0,
            taxNote,
            totalPayingPax,
            taxCalcMode,
            tcsOnBaseOnly,
          });

    const derivedPerPerson =
      saveTaxSummary.perPersonAmount > 0
        ? saveTaxSummary.perPersonAmount
        : Number(perAdultPrice) || 0;

    const savedVehicleMeta = resolveVehicleDisplayMeta(vehicleType, masterVehicles);

    return {
      title: quotationTitle,
      destination: customDestination,
      coverImageUrl: coverImageUrl.trim() || undefined,
      durationDays: customDays,
      durationNights: customNights,
      startDate: travelDate,
      endDate: computeEndDate(travelDate, customNights),
      status: (existingQuotation?.status || 'draft') as any,
      client: clientObj,
      agent: currentAgent,
      hotels: flatHotels,
      hotelOptions: structuredHotelOptions,
      flights: includeFlight
        ? flightSectors.map((s) => ({
            id: s.id,
            airline: s.airline,
            airlineCode: s.airlineCode || resolveAirlineBrandMeta(s.airline, masterAirlines).iataCode,
            flightNumber: s.flightNumber,
            departureCity: s.fromSector,
            arrivalCity: s.toSector,
            departureAirportCode: s.fromSector.includes('(') ? s.fromSector.split('(')[1].replace(')', '') : s.fromSector,
            arrivalAirportCode: s.toSector.includes('(') ? s.toSector.split('(')[1].replace(')', '') : s.toSector,
            departureDateTime: `${s.travelDate} ${s.departureTime}`,
            arrivalDateTime: `${s.travelDate} ${s.arrivalTime}`,
            cabinClass: (s.cabinClass as any) || 'Economy',
            baggageAllowance: s.baggageAllowance?.trim() || '15 kg Check-in + 7 kg Cabin',
            stops: 0,
            pricePerPerson: Math.round(flightAmount / (adultsCountInput || 1)),
            totalCost: flightAmount,
          }))
        : [],
      itinerary: mappedItinerary,
      baseAmount: saveTaxSummary.baseAmount,
      gstPercent: saveTaxSummary.gstPercent,
      gstAmount: saveTaxSummary.gstAmount,
      tcsPercent: saveTaxSummary.tcsPercent,
      tcsAmount: saveTaxSummary.tcsAmount,
      taxNote: taxNote,
      perPersonPrice: derivedPerPerson,
      totalAmount: saveTaxSummary.grandTotal,
      pricing: {
        adultCount: adultsCountInput,
        childCount: cwbCountInput + cwobCountInput,
        infantCount: infantCountInput,
        totalPax: adultsCountInput + cwbCountInput + cwobCountInput + infantCountInput + extraBedCountInput,
        baseCost: saveTaxSummary.baseAmount,
        hotelCost: hotelAmount,
        flightCost: includeFlight ? flightAmount : 0,
        transferCost: includeVehicle ? vehicleAmount : 0,
        activityCost: includeSightseeing ? sightseeingAmount : 0,
        markupType: 'percentage' as const,
        markupValue: 0,
        markupAmount: 0,
        discount: 0,
        subtotal: saveTaxSummary.baseAmount,
        gstPercentage: saveTaxSummary.gstPercent,
        gstAmount: saveTaxSummary.gstAmount,
        tcsPercentage: saveTaxSummary.tcsPercent,
        tcsAmount: saveTaxSummary.tcsAmount,
        totalAmount: saveTaxSummary.grandTotal,
        perPersonCost: derivedPerPerson,
        currency: pricingCurrency,
      },
      inclusions: inclusionsText
        .split('\n')
        .map((l) => stripLeadingBulletChars(l).trim())
        .filter((l) => l.length > 0),
      exclusions: exclusionsText
        .split('\n')
        .map((l) => stripLeadingBulletChars(l).trim())
        .filter((l) => l.length > 0),
      paymentTerms: paymentPoliciesText
        .split('\n')
        .map((l) => stripLeadingBulletChars(l).trim())
        .filter((l) => l.length > 0),
      cancellationPolicy: cancellationPoliciesText
        .split('\n')
        .map((l) => stripLeadingBulletChars(l).trim())
        .filter((l) => l.length > 0),
      notes: bookingTermsText
        .split('\n')
        .map((l) => stripLeadingBulletChars(l).trim())
        .filter((l) => l.length > 0)
        .join('\n'),
      importantNotes: bookingTermsText
        .split('\n')
        .map((l) => stripLeadingBulletChars(l).trim())
        .filter((l) => l.length > 0),
      bookingPolicy: paymentPoliciesText
        .split('\n')
        .map((l) => stripLeadingBulletChars(l).trim())
        .filter((l) => l.length > 0),
      version: version || '1',
      leadId: targetLead?.id,
      leadName: targetLead?.name,
      b2bMode: targetLead?.b2bMode || false,
      packagePricingBreakdown: {
        adultRate: Number(perAdultPrice) > 0 ? Number(perAdultPrice) : derivedPerPerson,
        cwbRate: Number(perCWBPrice) || 0,
        cwobRate: Number(perCWOBPrice) || 0,
        infantRate: Number(perInfantPrice) || 0,
        extraBedRate: Number(perExtraBedPrice) || 0,
        netAmount: Number(netAmount) || 0,
        marginPercent: Number(netAmount) > 0 ? Math.round((margin / Number(netAmount)) * 100) : 0,
        baseAmount: saveTaxSummary.baseAmount,
        gstPercent: saveTaxSummary.gstPercent,
        gstAmount: saveTaxSummary.gstAmount,
        tcsPercent: saveTaxSummary.tcsPercent,
        tcsAmount: saveTaxSummary.tcsAmount,
        taxCalcMode,
        tcsOnBaseOnly,
        taxNote: taxNote,
        initialPaymentAmount: Number(initialBookingAmount) || 0,
        paymentLink: paymentGatewayLink,
        hidePricingInPdf: hidePricingInWeblink,
        showServiceChargesSeparately: showServiceChargesSeparately,
      },
      cruise: includeCruise ? [{
        sectionTitle: cruiseSectionTitle,
        cruiseLine,
        cabin: cruiseCabin,
        route: cruiseRoute,
        description: stripHtmlToPlainText(cruiseDescription),
        imageUrl: cruiseImageUrl || getCruisePhoto(cruiseLine, cruiseType),
        cruiseType,
        amount: cruiseAmount,
      }] : [],
      vehicles: includeVehicle ? [{
        sectionTitle: vehicleSectionTitle,
        vehicleName: savedVehicleMeta.vehicleName,
        name: savedVehicleMeta.vehicleName,
        type: savedVehicleMeta.vehicleName,
        vehicleCategory: savedVehicleMeta.vehicleType,
        capacity: savedVehicleMeta.capacity,
        imageUrl: savedVehicleMeta.imageUrl,
        scope: vehicleServiceScope,
        days: vehicleDays,
        description: vehicleDescription,
        amount: vehicleAmount,
      }] : [],
      visas: includeVisa ? [{
        sectionTitle: visaSectionTitle,
        type: visaType,
        country: visaCountry,
        validity: visaValidity,
        description: visaDescription,
        amount: visaAmount,
      }] : [],
      addons: addonServices
        .filter((a) => a.included)
        .map((a) => ({
          ...a,
          inclusionMode: a.inclusionMode || 'included',
          pricingMode: a.pricingMode || 'flat',
          unitPrice: Number(a.price) || 0,
          effectiveTotal: computeAddonEffectiveAmount(a, totalPayingPax),
          paxCount: totalPayingPax,
        })),
    };
  };

  const applySavedTemplateToBuilder = (template: QuotationTemplate) => {
    const draft = buildQuotationFromTemplate(template, {
      clientName,
      travelDate,
      adultCount: adultsCountInput,
    });
    setItineraryPackageName(template.title);
    setQuotationTitle(
      targetLead?.name ? `${template.title} for ${targetLead.name}` : template.title
    );
    setCustomDestination(template.country || customDestination);
    setCustomNights(draft.durationNights);
    setCustomDays(draft.durationDays);
    if (template.coverImageUrl) {
      setCoverImageUrl(template.coverImageUrl);
    }
    if (template.hotelOptions && template.hotelOptions.length > 0) {
      setIncludeHotel(true);
      setHotelOptions(
        template.hotelOptions.map((opt, optIdx) => ({
          id: opt.id || `opt-${optIdx + 1}`,
          title: opt.title || `Option ${optIdx + 1}`,
          hotels: (opt.hotels || []).map((h) => ({
            city: h.city || template.country,
            hotelName: h.hotelName,
            starRating: h.starRating || 4,
            starCategory: h.starCategory || `${h.starRating || 4} Star`,
            ratingScore: h.ratingScore || 4.5,
            checkIn: h.checkIn || travelDate,
            checkInTime: h.checkInTime || '02:00 PM',
            checkOut: h.checkOut || computeEndDate(travelDate, h.nights || 1),
            checkOutTime: h.checkOutTime || '11:00 AM',
            roomType: h.roomType || 'Deluxe Room',
            mealPlan: h.mealPlan || 'Breakfast Only (CP)',
            nights: h.nights || 1,
            amount: h.amount || 0,
            isNonRefundable: false,
            isRefundable: true,
            refundableBefore: '',
            remark: h.remark || '',
            imageUrl: h.imageUrl,
          })),
        }))
      );
    } else if (draft.hotels.length > 0) {
      setIncludeHotel(true);
      setHotelOptions([
        {
          id: 'opt-1',
          title: 'Standard Package',
          hotels: draft.hotels.map((h) => ({
            city: h.city || template.country,
            hotelName: h.name,
            starRating: h.starRating || 4,
            starCategory: `${h.starRating || 4} Star`,
            ratingScore: 4.5,
            checkIn: h.checkInDate || travelDate,
            checkInTime: h.checkInTime || '02:00 PM',
            checkOut: h.checkOutDate || travelDate,
            checkOutTime: h.checkOutTime || '11:00 AM',
            roomType: h.roomType || 'Deluxe Room',
            mealPlan: h.mealPlan || 'Breakfast Only (CP)',
            nights: h.nights || 1,
            amount: 0,
            isNonRefundable: false,
            isRefundable: true,
            refundableBefore: '',
            remark: h.remark || '',
            imageUrl: h.imageUrl,
          })),
        },
      ]);
    }
    if (draft.flights && draft.flights.length > 0) {
      setIncludeFlight(true);
      setFlightSectors(
        draft.flights.map((fl) => ({
          id: fl.id || `fl-${Date.now()}`,
          airline: fl.airline,
          airlineCode: fl.airlineCode || resolveAirlineBrandMeta(fl.airline, masterAirlines).iataCode,
          flightNumber: fl.flightNumber,
          fromSector: fl.departureCity,
          toSector: fl.arrivalCity,
          departureTime: fl.departureDateTime.split(' ').slice(1).join(' ') || '09:00 AM',
          arrivalTime: fl.arrivalDateTime.split(' ').slice(1).join(' ') || '12:00 PM',
          travelDate: fl.departureDateTime.split(' ')[0] || travelDate,
          cabinClass: fl.cabinClass || 'Economy',
          baggageAllowance: fl.baggageAllowance,
        }))
      );
    }
    if (draft.cruise && draft.cruise.length > 0) {
      const c = draft.cruise[0];
      setIncludeCruise(true);
      if (c.sectionTitle) setCruiseSectionTitle(c.sectionTitle);
      if (c.cruiseLine) setCruiseLine(c.cruiseLine);
      if (c.cabin) setCruiseCabin(c.cabin);
      if (c.route) setCruiseRoute(c.route);
      if (c.description) setCruiseDescription(stripHtmlToPlainText(c.description));
      if (c.imageUrl) setCruiseImageUrl(c.imageUrl);
      if (c.cruiseType) setCruiseType(c.cruiseType);
      if (c.amount !== undefined) setCruiseAmount(Number(c.amount) || 0);
    }
    if (draft.vehicles && draft.vehicles.length > 0) {
      const v = draft.vehicles[0];
      const rawVeh = v.vehicleName || v.name || v.type;
      setIncludeVehicle(true);
      setVehicleManuallyLocked(true);
      if (v.sectionTitle) setVehicleSectionTitle(v.sectionTitle);
      if (rawVeh) setVehicleType(resolveVehicleDisplayMeta(rawVeh, masterVehicles).vehicleName);
      if (v.scope) setVehicleServiceScope(v.scope);
      if (v.days !== undefined) setVehicleDays(Number(v.days) || draft.durationDays);
      if (v.description) setVehicleDescription(v.description);
      if (v.amount !== undefined) setVehicleAmount(Number(v.amount) || 0);
    } else if (draft.vehicles) {
      setIncludeVehicle(false);
    }
    if (draft.visas && draft.visas.length > 0) {
      const vs = draft.visas[0];
      setIncludeVisa(true);
      if (vs.sectionTitle) setVisaSectionTitle(vs.sectionTitle);
      if (vs.type) setVisaType(vs.type);
      if (vs.country) setVisaCountry(vs.country);
      if (vs.validity) setVisaValidity(vs.validity);
      if (vs.description) setVisaDescription(vs.description);
      if (vs.amount !== undefined) setVisaAmount(Number(vs.amount) || 0);
    }
    if (draft.addons && draft.addons.length > 0) {
      setAddonServices((prev) => {
        const includedMap = new Map(
          draft.addons!.map((a: any) => [normalizeAddonServiceKey(a.name || '') || a.id, a])
        );
        const updated = prev.map((row) => {
          const match =
            includedMap.get(normalizeAddonServiceKey(row.name)) || includedMap.get(row.id);
          return match
            ? {
                ...row,
                included: true,
                inclusionMode: (match.inclusionMode === 'optional' ? 'optional' : 'included') as 'included' | 'optional',
                pricingMode: (match.pricingMode === 'per_person' ? 'per_person' : 'flat') as 'per_person' | 'flat',
                description: stripAddonFormatting(match.description || row.description),
                price: Number(match.unitPrice ?? match.price) || row.price,
              }
            : row;
        });
        const customExtras = draft.addons!.filter(
          (a: any) =>
            !prev.some(
              (r) =>
                normalizeAddonServiceKey(r.name) === normalizeAddonServiceKey(a.name || '') ||
                String(r.id) === String(a.id)
            )
        );
        return [
          ...updated,
          ...customExtras.map((a: any) => ({
            id: a.id || `addon-${Date.now().toString(36)}`,
            name: a.name || 'Add-On Service',
            included: true,
            inclusionMode: (a.inclusionMode === 'optional' ? 'optional' : 'included') as 'included' | 'optional',
            pricingMode: (a.pricingMode === 'per_person' ? 'per_person' : 'flat') as 'per_person' | 'flat',
            description: stripAddonFormatting(a.description || ''),
            price: Number(a.unitPrice ?? a.price) || 0,
          })),
        ];
      });
    }
    if (draft.itinerary.length > 0) {
      setIncludeSightseeing(true);
      setItineraryDays(
        draft.itinerary.map((d) => {
          const bullets = (d.description || '')
            .split('\n')
            .map((line) => line.trim())
            .filter(Boolean);
          const primaryTitle = d.activities?.[0] || d.title || `Day ${d.dayNumber}`;
          return {
            dayNumber: d.dayNumber,
            title: d.title,
            city: d.city || d.destination || undefined,
            activities: [
              {
                id: `act-tmpl-${d.dayNumber}-1`,
                activityName: primaryTitle,
                startTime: '09:00 AM',
                imageCaption: d.imageUrl ? 'Template Image' : 'No image. Use edit to add.',
                imageUrl: d.imageUrl,
                bullets: bullets.length > 0 ? bullets : [d.title],
                remarks: d.remarks,
              },
            ],
            breakfast: (d.mealsIncluded || []).some((m) =>
              m.toLowerCase().includes('breakfast')
            ),
            breakfastMode: 'Include At Hotel' as const,
            lunch: (d.mealsIncluded || []).some((m) =>
              m.toLowerCase().includes('lunch')
            ),
            dinner: (d.mealsIncluded || []).some((m) =>
              m.toLowerCase().includes('dinner')
            ),
            dailyTransfer: ((d.transfers?.[0] as any) || 'Private Transfer') as
              | 'Private Transfer'
              | 'Shared Transfer'
              | 'No Transfer',
          };
        })
      );
    }
    setPerAdultPrice(template.pricing.adult || 0);
    setPerCWBPrice(template.pricing.cwb || 0);
    setPerCWOBPrice(template.pricing.cwob || 0);
    setPerInfantPrice(template.pricing.infant || 0);
    setPerExtraBedPrice(template.pricing.extraBed || 0);
    if (template.taxNote) {
      setTaxNote(normalizeTaxNoteValue(template.taxNote));
    }
    if (!tcsManuallyEdited) {
      setTcsPercent(isInternationalDestination(template.country) ? 5 : 0);
    }
    if (draft.inclusions && draft.inclusions.length > 0) {
      setInclusionsText(draft.inclusions.join('\n'));
    }
    if (draft.exclusions && draft.exclusions.length > 0) {
      setExclusionsText(draft.exclusions.join('\n'));
    }
    if (draft.paymentTerms && draft.paymentTerms.length > 0) {
      setPaymentPoliciesText(draft.paymentTerms.join('\n'));
    }
    if (draft.cancellationPolicy && draft.cancellationPolicy.length > 0) {
      setCancellationPoliciesText(draft.cancellationPolicy.join('\n'));
    }
    if (draft.notes !== undefined) {
      setBookingTermsText(draft.notes);
    }
    showToast(`Loaded template "${template.title}"`);
  };

  // Hydrate full existing quotation when opening /quotations/:id/edit
  const hydratedEditIdRef = useRef<string | null>(null);
  useEffect(() => {
    if (!isEditMode || !existingQuotation) return;
    if (hydratedEditIdRef.current === existingQuotation.id) return;
    hydratedEditIdRef.current = existingQuotation.id;

    const q = existingQuotation;
    setQuotationTitle(q.title || '');
    setItineraryPackageName(q.title || '');
    setCustomDestination(q.destination || 'Kashmir');
    setCustomNights(q.durationNights ?? Math.max(1, (q.durationDays || 1) - 1));
    setCustomDays(q.durationDays || 1);
    setCoverImageUrl(
      q.coverImageUrl || resolvePrimaryCoverForDest(q.destination || 'Kashmir')
    );
    setVersion(q.version ? String(q.version) : '1');

    const bd = q.packagePricingBreakdown;
    const rawAny = q as any;
    const hydratedAdultCount = q.pricing?.adultCount ?? 2;
    const hydratedTotalPax =
      q.pricing?.totalPax ||
      hydratedAdultCount + (q.pricing?.childCount ?? 0) + (q.pricing?.infantCount ?? 0) ||
      2;
    const hydratedTotal =
      (Number(q.pricing?.totalAmount) > 0 && Number(q.pricing?.totalAmount)) ||
      (Number(rawAny.totalAmount) > 0 && Number(rawAny.totalAmount)) ||
      (Number(rawAny.grandTotal) > 0 && Number(rawAny.grandTotal)) ||
      0;
    const hydratedBaseAmount =
      (Number(rawAny.baseAmount) > 0 && Number(rawAny.baseAmount)) ||
      (Number(bd?.baseAmount) > 0 && Number(bd?.baseAmount)) ||
      (Number(q.pricing?.baseCost) > 0 && Number(q.pricing?.baseCost)) ||
      0;
    const hydratedPerAdult =
      (Number(bd?.adultRate) > 0 && Number(bd?.adultRate)) ||
      (Number(q.pricing?.perPersonCost) > 0 && Number(q.pricing?.perPersonCost)) ||
      (Number(rawAny.perPersonPrice) > 0 && Number(rawAny.perPersonPrice)) ||
      (hydratedTotal > 0 ? Math.round(hydratedTotal / Math.max(1, hydratedTotalPax)) : 0);

    setPricingCurrency((q.pricing?.currency as any) || 'INR');
    setAdultsCountInput(hydratedAdultCount);
    setCwbCountInput(q.pricing?.childCount ?? 0);
    setCwobCountInput(0);
    setInfantCountInput(q.pricing?.infantCount ?? 0);
    setPerAdultPrice(hydratedPerAdult);
    if (
      hydratedBaseAmount > 0 &&
      hydratedBaseAmount !== hydratedAdultCount * hydratedPerAdult
    ) {
      setManualTotalOverride(hydratedBaseAmount);
    } else if (
      hydratedBaseAmount === 0 &&
      hydratedTotal > 0 &&
      hydratedTotal !== hydratedAdultCount * hydratedPerAdult
    ) {
      setManualTotalOverride(hydratedTotal);
    }
    setPerCWBPrice(bd?.cwbRate ?? 0);
    setPerCWOBPrice(bd?.cwobRate ?? 0);
    setPerInfantPrice(bd?.infantRate ?? 0);
    setPerExtraBedPrice(bd?.extraBedRate ?? 0);
    setNetAmount(bd?.netAmount ?? 0);
    setGstPercent(
      rawAny.gstPercent ?? bd?.gstPercent ?? q.pricing?.gstPercentage ?? 5
    );
    setTcsPercent(
      rawAny.tcsPercent ??
        bd?.tcsPercent ??
        q.pricing?.tcsPercentage ??
        (isInternationalDestination(q.destination) ? 5 : 0)
    );
    setTcsManuallyEdited(true);
    setTaxCalcMode(bd?.taxCalcMode || 'auto');
    setTcsOnBaseOnly(Boolean(bd?.tcsOnBaseOnly));
    if (rawAny.taxNote !== undefined || bd?.taxNote !== undefined) {
      setTaxNote(normalizeTaxNoteValue(rawAny.taxNote ?? bd?.taxNote ?? ''));
    }
    if (bd?.initialPaymentAmount !== undefined) setInitialBookingAmount(bd.initialPaymentAmount || '');
    if (bd?.paymentLink !== undefined) setPaymentGatewayLink(bd.paymentLink || '');
    setHidePricingInWeblink(Boolean(bd?.hidePricingInPdf));
    setShowServiceChargesSeparately(Boolean(bd?.showServiceChargesSeparately));

    if (q.hotelOptions && q.hotelOptions.length > 0) {
      setIncludeHotel(true);
      setHotelOptions(
        q.hotelOptions.map((opt, optIdx) => ({
          id: opt.id || `opt-${optIdx + 1}`,
          title: opt.title || `Option ${optIdx + 1}`,
          hotels: (opt.hotels || []).map((h) => ({
            city: h.city || q.destination,
            hotelName: h.hotelName,
            starRating: h.starRating || 4,
            starCategory: h.starCategory || `${h.starRating || 4} Star`,
            ratingScore: h.ratingScore || 4.5,
            checkIn: h.checkIn || q.startDate,
            checkInTime: h.checkInTime || '02:00 PM',
            checkOut: h.checkOut || q.endDate,
            checkOutTime: h.checkOutTime || '11:00 AM',
            roomType: h.roomType || 'Deluxe Room',
            mealPlan: h.mealPlan || 'Breakfast Only (CP)',
            nights: h.nights || 1,
            amount: h.amount || 0,
            isNonRefundable: false,
            isRefundable: true,
            refundableBefore: '',
            remark: h.remark || '',
            imageUrl: h.imageUrl,
          })),
        }))
      );
    } else if (q.hotels && q.hotels.length > 0) {
      setIncludeHotel(true);
      const groups = new Map<string, typeof q.hotels>();
      q.hotels.forEach((h) => {
        const gKey = h.optionGroup || h.inclusions?.[0] || 'Standard Package';
        if (!groups.has(gKey)) groups.set(gKey, []);
        groups.get(gKey)!.push(h);
      });
      setHotelOptions(
        Array.from(groups.entries()).map(([title, list], idx) => ({
          id: `opt-${idx + 1}`,
          title,
          hotels: list.map((h) => ({
            city: h.city || q.destination,
            hotelName: h.name,
            starRating: h.starRating || 4,
            starCategory: `${h.starRating || 4} Star`,
            ratingScore: 4.5,
            checkIn: h.checkInDate || q.startDate,
            checkInTime: h.checkInTime || '02:00 PM',
            checkOut: h.checkOutDate || q.endDate,
            checkOutTime: h.checkOutTime || '11:00 AM',
            roomType: h.roomType || 'Deluxe Room',
            mealPlan: h.mealPlan || 'Breakfast Only (CP)',
            nights: h.nights || 1,
            amount: h.totalCost || 0,
            isNonRefundable: false,
            isRefundable: true,
            refundableBefore: '',
            remark: h.remark || '',
            imageUrl: h.imageUrl,
          })),
        }))
      );
    } else {
      setIncludeHotel(false);
    }
    setHotelAmount(q.pricing?.hotelCost || 0);

    if (q.flights && q.flights.length > 0) {
      setIncludeFlight(true);
      setFlightAmount(q.pricing?.flightCost || 0);
      setFlightSectors(
        q.flights.map((fl) => ({
          id: fl.id || `fl-${Date.now()}`,
          airline: fl.airline,
          airlineCode: fl.airlineCode || resolveAirlineBrandMeta(fl.airline, masterAirlines).iataCode,
          flightNumber: fl.flightNumber,
          fromSector: fl.departureCity,
          toSector: fl.arrivalCity,
          departureTime: fl.departureDateTime.split(' ').slice(1).join(' ') || '09:00 AM',
          arrivalTime: fl.arrivalDateTime.split(' ').slice(1).join(' ') || '12:00 PM',
          travelDate: fl.departureDateTime.split(' ')[0] || q.startDate,
          cabinClass: fl.cabinClass || 'Economy',
          baggageAllowance: fl.baggageAllowance,
        }))
      );
    } else {
      setIncludeFlight(false);
    }

    if (q.itinerary && q.itinerary.length > 0) {
      setIncludeSightseeing(true);
      setSightseeingAmount(q.pricing?.activityCost || 0);
      setItineraryDays(
        [...q.itinerary]
          .sort((a, b) => a.dayNumber - b.dayNumber)
          .map((d) => {
            const bullets = (d.description || '')
              .split('\n')
              .map((l) => l.trim())
              .filter(Boolean);
            const activityNames = d.activities && d.activities.length > 0 ? d.activities : [d.title];
            return {
              dayNumber: d.dayNumber,
              title: d.title,
              city: d.city || d.destination || undefined,
              activities: activityNames.map((actName, idx) => ({
                id: `act-edit-${d.dayNumber}-${idx}`,
                activityName: actName,
                startTime: '09:30 AM',
                imageCaption: idx === 0 && d.imageUrl ? 'Saved Image' : 'No image. Use edit to add.',
                imageUrl: idx === 0 ? d.imageUrl : undefined,
                bullets: idx === 0 ? (bullets.length > 0 ? bullets : [actName]) : [],
                remarks: idx === 0 ? d.remarks : undefined,
              })),
              breakfast: (d.mealsIncluded || []).some((m) => m.toLowerCase().includes('breakfast')),
              breakfastMode: 'Include At Hotel' as const,
              lunch: (d.mealsIncluded || []).some((m) => m.toLowerCase().includes('lunch')),
              dinner: (d.mealsIncluded || []).some((m) => m.toLowerCase().includes('dinner')),
              dailyTransfer: ((d.transfers?.[0] as any) || 'Private Transfer') as
                | 'Private Transfer'
                | 'Shared Transfer'
                | 'No Transfer',
            };
          })
      );
    }

    if (q.cruise && q.cruise.length > 0) {
      const c = q.cruise[0];
      setIncludeCruise(true);
      if (c.sectionTitle) setCruiseSectionTitle(c.sectionTitle);
      if (c.cruiseLine) setCruiseLine(c.cruiseLine);
      if (c.cabin) setCruiseCabin(c.cabin);
      if (c.route) setCruiseRoute(c.route);
      if (c.description !== undefined) setCruiseDescription(stripHtmlToPlainText(c.description));
      if (c.imageUrl) setCruiseImageUrl(c.imageUrl);
      if (c.cruiseType) setCruiseType(c.cruiseType);
      setCruiseAmount(Number(c.amount) || 0);
    }
    if (q.vehicles && q.vehicles.length > 0) {
      const v = q.vehicles[0];
      const rawVeh = v.vehicleName || v.name || v.type;
      setIncludeVehicle(true);
      setVehicleManuallyLocked(true);
      if (v.sectionTitle) setVehicleSectionTitle(v.sectionTitle);
      if (rawVeh) setVehicleType(resolveVehicleDisplayMeta(rawVeh, masterVehicles).vehicleName);
      if (v.scope) setVehicleServiceScope(v.scope);
      if (v.days !== undefined) setVehicleDays(Number(v.days) || q.durationDays);
      if (v.description !== undefined) setVehicleDescription(v.description);
      setVehicleAmount(Number(v.amount) || 0);
    } else {
      setIncludeVehicle(false);
    }
    if (q.visas && q.visas.length > 0) {
      const vs = q.visas[0];
      setIncludeVisa(true);
      if (vs.sectionTitle) setVisaSectionTitle(vs.sectionTitle);
      if (vs.type) setVisaType(vs.type);
      if (vs.country) setVisaCountry(vs.country);
      if (vs.validity) setVisaValidity(vs.validity);
      if (vs.description !== undefined) setVisaDescription(vs.description);
      setVisaAmount(Number(vs.amount) || 0);
    }
    if (q.addons && q.addons.length > 0) {
      const includedMap = new Map(
        q.addons.map((a: any) => [normalizeAddonServiceKey(a.name || '') || a.id, a])
      );
      setAddonServices((prev) => {
        const updated = prev.map((row) => {
          const match =
            includedMap.get(normalizeAddonServiceKey(row.name)) || includedMap.get(row.id);
          return match
            ? {
                ...row,
                included: true,
                inclusionMode: (match.inclusionMode === 'optional' ? 'optional' : 'included') as 'included' | 'optional',
                pricingMode: (match.pricingMode === 'per_person' ? 'per_person' : 'flat') as 'per_person' | 'flat',
                description: stripAddonFormatting(match.description || row.description),
                price: Number(match.unitPrice ?? match.price) || row.price,
              }
            : { ...row, included: false };
        });
        const customExtras = q.addons!.filter(
          (a: any) =>
            !prev.some(
              (r) =>
                normalizeAddonServiceKey(r.name) === normalizeAddonServiceKey(a.name || '') ||
                String(r.id) === String(a.id)
            )
        );
        return [
          ...updated,
          ...customExtras.map((a: any) => ({
            id: a.id || `addon-${Date.now().toString(36)}`,
            name: a.name || 'Add-On Service',
            included: true,
            inclusionMode: (a.inclusionMode === 'optional' ? 'optional' : 'included') as 'included' | 'optional',
            pricingMode: (a.pricingMode === 'per_person' ? 'per_person' : 'flat') as 'per_person' | 'flat',
            description: stripAddonFormatting(a.description || ''),
            price: Number(a.unitPrice ?? a.price) || 0,
          })),
        ];
      });
    }

    if (Array.isArray(q.inclusions)) setInclusionsText(q.inclusions.join('\n'));
    if (Array.isArray(q.exclusions)) setExclusionsText(q.exclusions.join('\n'));
    if (Array.isArray(q.bookingPolicy)) {
      setPaymentPoliciesText(q.bookingPolicy.join('\n'));
    } else if (Array.isArray(q.paymentTerms)) {
      setPaymentPoliciesText(q.paymentTerms.join('\n'));
    }
    if (Array.isArray(q.cancellationPolicy)) setCancellationPoliciesText(q.cancellationPolicy.join('\n'));
    if (Array.isArray(q.importantNotes)) {
      setBookingTermsText(q.importantNotes.join('\n'));
    } else if (q.notes !== undefined) {
      setBookingTermsText(q.notes);
    }
  }, [isEditMode, existingQuotation]);

  // Hydrate new quotation defaults dynamically from targetLead (when not editing or using a saved template)
  const templateIdParam = searchParams.get('templateId');
  const hydratedLeadIdRef = useRef<string | null>(null);
  useEffect(() => {
    if (isEditMode || templateIdParam || !targetLead) return;
    if (hydratedLeadIdRef.current === targetLead.id) return;
    hydratedLeadIdRef.current = targetLead.id;

    const leadDest = (targetLead.destination || '').trim();
    if (!leadDest || leadDest.toLowerCase().includes('kashmir')) return;

    const stopsList =
      targetLead.stops && targetLead.stops.length > 0
        ? targetLead.stops
        : [{ id: 'stop-1', destination: leadDest, city: leadDest, nights: initialNights }];
    const totalNightsCalc =
      targetLead.totalNights ||
      stopsList.reduce((acc, s) => acc + Math.max(1, s.nights || 1), 0) ||
      4;
    const totalDaysCalc = Math.max(2, totalNightsCalc + 1);
    const startDt = targetLead.travelDate || travelDate;

    setCustomDestination(leadDest);
    if (!coverImageUrl.startsWith('data:')) {
      setCoverImageUrl(resolvePrimaryCoverForDest(leadDest));
    }
    setCustomNights(totalNightsCalc);
    setCustomDays(totalDaysCalc);
    setVehicleDays(totalDaysCalc);
    setQuotationTitle(`${leadDest} Package for ${targetLead.name}`);
    setItineraryPackageName(`${totalNightsCalc}N/${totalDaysCalc}D ${leadDest} Tour Package`);
    setAdultsCountInput(targetLead.adults ?? 2);
    setCwbCountInput(targetLead.childWithBed ?? 0);
    setCwobCountInput(targetLead.childNoBed ?? 0);
    setInfantCountInput(targetLead.infants ?? 0);
    setExtraBedCountInput(targetLead.extraBeds ?? 0);

    let dayCursor = 0;
    const generatedHotels = stopsList.map((st, sIdx) => {
      const stNights = Math.max(1, st.nights || 1);
      const cIn = computeEndDate(startDt, dayCursor);
      const cOut = computeEndDate(startDt, dayCursor + stNights);
      dayCursor += stNights;
      const cityLabel = st.city || st.destination || leadDest;
      return {
        city: cityLabel,
        hotelName: `${cityLabel} Signature Resort`,
        starRating: 4,
        starCategory: '4 Star',
        ratingScore: 4.5,
        checkIn: cIn,
        checkInTime: '02:00 PM',
        checkOut: cOut,
        checkOutTime: '11:00 AM',
        roomType: 'Deluxe Room',
        mealPlan: 'Breakfast Only (CP)',
        nights: stNights,
        amount: 0,
        isNonRefundable: sIdx === 0,
        isRefundable: sIdx > 0,
        refundableBefore: '',
        remark: '',
      };
    });
    setHotelOptions([
      {
        id: 'opt-1',
        title: 'Standard Package',
        hotels: generatedHotels,
      },
    ]);

    const dayCities: string[] = [];
    stopsList.forEach((st) => {
      const c = st.city || st.destination || leadDest;
      const count = Math.max(1, st.nights || 1);
      for (let i = 0; i < count; i++) dayCities.push(c);
    });
    const lastCity = dayCities[dayCities.length - 1] || leadDest;
    const generatedDays: ItineraryDayData[] = Array.from({ length: totalDaysCalc }).map((_, idx) => {
      const dayNumber = idx + 1;
      const isArrival = dayNumber === 1;
      const isDeparture = dayNumber === totalDaysCalc;
      const city = dayCities[Math.min(idx, Math.max(0, dayCities.length - 1))] || lastCity;
      return {
        dayNumber,
        title: isArrival
          ? `Day ${dayNumber}: Arrival in ${city}`
          : isDeparture
            ? `Day ${dayNumber}: Departure from ${city}`
            : `Day ${dayNumber}: ${city} Sightseeing`,
        activities: [
          {
            id: `act-lead-${dayNumber}-1`,
            activityName: isArrival
              ? `${city} Airport / Station Arrival & Hotel Transfer`
              : isDeparture
                ? `Check-out & Departure Transfer from ${city}`
                : `${city} Local Sightseeing & Curated Experiences`,
            startTime: isArrival ? '10:00 AM' : '09:30 AM',
            imageCaption: 'Default destination image will be used.',
            bullets: isArrival
              ? [
                  `Arrive at ${city} and meet your representative`,
                  'Private transfer to hotel and check-in',
                  'Evening at leisure',
                ]
              : isDeparture
                ? [
                    'Enjoy breakfast at the hotel',
                    'Check out and proceed for airport / railway station transfer',
                  ]
                : [
                    `Proceed for full-day guided sightseeing in ${city}`,
                    'Visit iconic viewpoints, cultural landmarks, and scenic spots',
                    'Return to hotel for overnight stay',
                  ],
          },
        ],
        breakfast: !isArrival,
        breakfastMode: 'Include At Hotel' as const,
        lunch: false,
        dinner: false,
        dailyTransfer: 'Private Transfer' as const,
      };
    });
    setItineraryDays(generatedDays);

    setInclusionsText(
      `• Pick-up & drop from ${leadDest} Airport / Railway Station\n• ${totalNightsCalc} nights accommodation in hotels mentioned\n• Daily breakfast at the hotel\n• All tours and transfers on a private basis\n• Toll, parking & driver allowance\n• Applicable GST\n• 24/7 phone assistance`
    );
    setExclusionsText(
      `• International / Domestic airfare unless mentioned\n• Lunch, personal expenses and shopping\n• Entry tickets, optional rides & adventure activities\n• Early check-in / late check-out subject to availability\n• Any services not mentioned under inclusions`
    );
  }, [isEditMode, templateIdParam, targetLead]);

  const hydratedTemplateRef = useRef<string | null>(null);
  const totalTravelerPax = Math.max(
    1,
    (Number(adultsCountInput) || 0) +
      (Number(cwbCountInput) || 0) +
      (Number(cwobCountInput) || 0)
  );

  useEffect(() => {
    if (isEditMode || tcsManuallyEdited) return;
    setTcsPercent(isInternationalDestination(customDestination) ? 5 : 0);
  }, [customDestination, isEditMode, tcsManuallyEdited]);

  useEffect(() => {
    if (isEditMode || vehicleManuallyLocked || masterVehicles.length === 0) return;
    const suggested = suggestVehicleForPax(totalTravelerPax, masterVehicles);
    if (suggested) {
      setVehicleType(suggested.name);
      if (suggested.description) {
        setVehicleDescription(suggested.description);
      }
    }
  }, [totalTravelerPax, isEditMode, vehicleManuallyLocked, masterVehicles]);

  useEffect(() => {
    if (!templateIdParam || isEditMode) return;
    if (hydratedTemplateRef.current === templateIdParam) return;
    const found = getQuotationTemplateById(templateIdParam);
    if (found) {
      hydratedTemplateRef.current = templateIdParam;
      applySavedTemplateToBuilder(found);
    }
  }, [templateIdParam, isEditMode, quotationTemplates]);

  const handleSaveCurrentAsTemplate = () => {
    const draft = buildDraftQuotationPayload();
    const previewStyleQuotation: any = {
      ...draft,
      id: existingQuotation?.id || 'draft-template',
      quotationNumber: existingQuotation?.quotationNumber || 'DRAFT',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    const payload = buildTemplatePayloadFromQuotation(
      previewStyleQuotation,
      authUser?.name || currentAgent?.name || 'Harish',
      itineraryPackageName || quotationTitle
    );
    const created = addQuotationTemplate(payload);
    showToast(`Saved "${created.title}" to Quotation Templates!`);
  };

  const persistQuotationAndNavigate = (openPdfMode = false) => {
    let savedQuotationId = existingQuotation?.id;
    let savedQuotationNumber = existingQuotation?.quotationNumber;

    const quotationPayload = buildDraftQuotationPayload();

    if (isEditMode && existingQuotation) {
      updateQuotation(existingQuotation.id, quotationPayload);
      savedQuotationId = existingQuotation.id;
      savedQuotationNumber = existingQuotation.quotationNumber;
      showToast('Quotation updated successfully');
    } else {
      const newQ = addQuotation(quotationPayload);
      savedQuotationId = newQ.id;
      savedQuotationNumber = newQ.quotationNumber;
      showToast('Quotation created successfully');
    }

    if (targetLead && savedQuotationNumber) {
      updateLead(targetLead.id, {
        stage: leadStage,
        budget: totalPackagePrice,
        quotationNumber: savedQuotationNumber,
        quotationStatus: 'sent',
        hasQuotation: true,
        weblink: `https://quote.travelcrm.in/view/${savedQuotationNumber.replace(/[^a-zA-Z0-9]/g, '')}`,
      });
    }

    if (savedQuotationId) {
      navigate(
        openPdfMode
          ? `/quotations/${savedQuotationId}?mode=pdf`
          : `/quotations/${savedQuotationId}`
      );
    } else {
      navigate('/quotations');
    }
  };

  const handleCreateQuotation = (e: React.FormEvent) => {
    e.preventDefault();
    persistQuotationAndNavigate(false);
  };

  const handleSaveAndPreviewPdf = () => {
    persistQuotationAndNavigate(true);
  };

  // Shared Modals for both Smart and Classic builders (Quick-Add Sightseeing & Edit Activity)
  const renderActivityModals = () => (
    <>
      {/* Phase 77: Add New Sightseeing – {City} Modal */}
      {quickAddModalOpen && quickAddTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 backdrop-blur-[1px] p-4 text-left animate-in fade-in duration-150">
          <div className="w-full max-w-[560px] rounded-2xl bg-white dark:bg-[#151B2E] shadow-2xl border border-[#E2E8F0] dark:border-[#232C47] p-6 space-y-4.5 relative max-h-[90vh] overflow-y-auto">
            {/* Top Close Button */}
            <button
              type="button"
              onClick={() => setQuickAddModalOpen(false)}
              className="absolute top-5 right-5 text-[#64748B] hover:text-[#0F172A] dark:hover:text-white cursor-pointer p-1 rounded-lg"
              title="Close modal"
            >
              <X className="w-4 h-4" />
            </button>

            {/* Header */}
            <div>
              <h3 className="text-[18px] font-bold text-[#0F172A] dark:text-white">
                Add New Sightseeing – {quickAddTarget.city}
              </h3>
              <p className="text-[12.5px] text-[#64748B] dark:text-[#8E98B8] mt-0.5">
                Adds the activity to your masters and selects it here.
              </p>
            </div>

            {/* Form Fields */}
            <div className="space-y-4">
              {/* Title * */}
              <div>
                <label className="block text-[12px] font-semibold text-[#0F172A] dark:text-white mb-1.5">
                  Title <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  value={quickAddTitle}
                  onChange={(e) => setQuickAddTitle(e.target.value)}
                  placeholder="e.g., City Palace Tour"
                  className="w-full rounded-xl border border-[#5B46F6] ring-2 ring-[#5B46F6]/15 px-3.5 py-2 text-[13px] bg-white dark:bg-[#111629] text-[#0F172A] dark:text-white focus:outline-none placeholder:text-[#94A3B8]"
                  autoFocus
                />
              </div>

              {/* Description */}
              <div className="space-y-1.5">
                <label className="block text-[12px] font-semibold text-[#0F172A] dark:text-white">
                  Description
                </label>
                {renderCompactToolbar()}
                <textarea
                  rows={4}
                  value={quickAddDescription}
                  onChange={(e) => setQuickAddDescription(e.target.value)}
                  placeholder="Type sightseeing description, inclusions, timings, highlights..."
                  className="w-full rounded-xl border border-[#E2E8F0] dark:border-[#26304D] p-3 text-[12.5px] bg-white dark:bg-[#111629] text-[#0F172A] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#5B46F6] placeholder:text-[#94A3B8] resize-y leading-relaxed font-sans"
                />
              </div>

              {/* Image Dropzone */}
              <div>
                <label className="block text-[12px] font-semibold text-[#0F172A] dark:text-white mb-1.5">
                  Image
                </label>
                {quickAddImageUrl ? (
                  <div className="flex items-center gap-3 p-3 rounded-xl border border-[#E2E8F0] dark:border-[#232C47] bg-[#F8FAFC] dark:bg-[#111629]">
                    <img
                      src={resolveCrmImageUrl(quickAddImageUrl) || quickAddImageUrl}
                      alt="Preview"
                      onError={(e) => handleImageFallbackError(e)}
                      className="w-16 h-12 rounded-lg object-cover border border-[#CBD5E1]"
                    />
                    <div className="flex-1 min-w-0">
                      <p className="text-[12px] font-medium text-[#0F172A] dark:text-white truncate">
                        {quickAddImageName || 'Selected image'}
                      </p>
                      <span className="text-[11px] text-emerald-600 dark:text-emerald-400">Ready to save</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setQuickAddImageUrl('');
                        setQuickAddImageName('');
                      }}
                      className="text-rose-500 hover:text-rose-700 text-[12px] font-semibold cursor-pointer"
                    >
                      Remove
                    </button>
                  </div>
                ) : (
                  <div className="rounded-xl border border-dashed border-[#CBD5E1] dark:border-[#334155] p-4 flex items-center gap-4 bg-[#F8FAFC] dark:bg-[#111629]">
                    <div className="w-10 h-10 rounded-xl bg-white dark:bg-[#151B2E] border border-[#E2E8F0] dark:border-[#26304D] flex items-center justify-center shrink-0">
                      <ImagePlus className="w-5 h-5 text-[#5B46F6]" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-[12px] text-[#334155] dark:text-[#CBD5E1]">
                        Drag an image here, paste it, or choose a file
                      </p>
                      <div className="flex items-center gap-2 mt-1">
                        <label className="bg-white dark:bg-[#151B2E] border border-[#E2E8F0] dark:border-[#26304D] hover:bg-slate-50 dark:hover:bg-[#1E2640] text-[#0F172A] dark:text-white text-[11.5px] font-semibold px-2.5 py-1 rounded-lg cursor-pointer shadow-2xs">
                          Choose image
                          <input
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={(e) => {
                              const file = e.target.files?.[0];
                              if (file) {
                                setQuickAddImageName(file.name);
                                void prepareUltraHdImageDataUrl(file).then((dataUrl) => {
                                  setQuickAddImageUrl(dataUrl);
                                });
                              }
                            }}
                          />
                        </label>
                        <span className="text-[11px] text-[#94A3B8]">JPEG, PNG, WEBP (2560px Ultra-HD)</span>
                      </div>
                    </div>
                  </div>
                )}
                <p className="text-[11px] text-[#94A3B8] mt-1.5">
                  Upload only royalty-free or owned images (e.g. Pexels, Pixabay, Unsplash).
                </p>
              </div>

              {/* Bottom 3-Column Row */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                {/* Sequence * */}
                <div>
                  <label className="block text-[11.5px] font-semibold text-[#0F172A] dark:text-white mb-1">
                    Sequence <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={quickAddSequence}
                    onChange={(e) => setQuickAddSequence(Number(e.target.value) || 1)}
                    className="w-full rounded-xl border border-[#E2E8F0] dark:border-[#26304D] px-3 py-1.5 text-[12.5px] bg-white dark:bg-[#111629] text-[#0F172A] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#5B46F6]"
                  />
                </div>

                {/* Estimated Hours */}
                <div>
                  <label className="block text-[11.5px] font-semibold text-[#0F172A] dark:text-white mb-1">
                    Estimated Hours
                  </label>
                  <input
                    type="number"
                    step="0.5"
                    value={quickAddHours}
                    onChange={(e) => setQuickAddHours(e.target.value)}
                    placeholder="e.g., 4"
                    className="w-full rounded-xl border border-[#E2E8F0] dark:border-[#26304D] px-3 py-1.5 text-[12.5px] bg-white dark:bg-[#111629] text-[#0F172A] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#5B46F6] placeholder:text-[#94A3B8]"
                  />
                </div>

                {/* Start Time */}
                <div>
                  <label className="block text-[11.5px] font-semibold text-[#0F172A] dark:text-white mb-1">
                    Start Time
                  </label>
                  <div className="relative">
                    <input
                      type="text"
                      value={quickAddStartTime}
                      onChange={(e) => setQuickAddStartTime(e.target.value)}
                      placeholder="--:-- --"
                      className="w-full rounded-xl border border-[#E2E8F0] dark:border-[#26304D] px-2.5 py-1.5 text-[12.5px] bg-white dark:bg-[#111629] text-[#0F172A] dark:text-white pl-7 focus:outline-none focus:ring-2 focus:ring-[#5B46F6]"
                    />
                    <Clock className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5" />
                  </div>
                </div>
              </div>
            </div>

            {/* Footer Buttons */}
            <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-[#F1F5F9] dark:border-[#232C47]">
              <button
                type="button"
                onClick={() => setQuickAddModalOpen(false)}
                className="bg-[#F1F5F9] dark:bg-[#1E2640] hover:bg-[#E2E8F0] dark:hover:bg-[#26304D] text-[#334155] dark:text-[#CBD5E1] rounded-xl px-4 py-2 text-[13px] font-semibold cursor-pointer transition-colors"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleCreateSightseeingSubmit}
                className="bg-[#5B46F6] hover:bg-[#4F46E5] text-white rounded-xl px-5 py-2 text-[13px] font-semibold shadow-xs cursor-pointer transition-colors"
              >
                Create Sightseeing
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Phase 77: Edit Activity Modal */}
      {editModalOpen && editTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 backdrop-blur-[1px] p-4 text-left animate-in fade-in duration-150">
          <div className="w-full max-w-[560px] rounded-2xl bg-white dark:bg-[#151B2E] shadow-2xl border border-[#E2E8F0] dark:border-[#232C47] p-6 space-y-4.5 relative max-h-[90vh] overflow-y-auto">
            <button
              type="button"
              onClick={() => setEditModalOpen(false)}
              className="absolute top-5 right-5 text-[#64748B] hover:text-[#0F172A] dark:hover:text-white cursor-pointer p-1 rounded-lg"
            >
              <X className="w-4 h-4" />
            </button>

            <div>
              <h3 className="text-[18px] font-bold text-[#0F172A] dark:text-white">
                Edit Activity Details
              </h3>
              <p className="text-[12.5px] text-[#64748B] dark:text-[#8E98B8] mt-0.5">
                Update the activity title, timing, image, and description for Day {editTarget.dayNumber}.
              </p>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-[12px] font-semibold text-[#0F172A] dark:text-white mb-1.5">
                  Activity Title
                </label>
                <input
                  type="text"
                  value={editTitle}
                  onChange={(e) => setEditTitle(e.target.value)}
                  className="w-full rounded-xl border border-[#E2E8F0] dark:border-[#26304D] px-3.5 py-2 text-[13px] bg-white dark:bg-[#111629] text-[#0F172A] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#5B46F6]"
                />
              </div>

              <div>
                <label className="block text-[12px] font-semibold text-[#0F172A] dark:text-white mb-1.5">
                  Start Time
                </label>
                <div className="relative w-40">
                  <input
                    type="text"
                    value={editStartTime}
                    onChange={(e) => setEditStartTime(e.target.value)}
                    className="w-full rounded-xl border border-[#E2E8F0] dark:border-[#26304D] px-2.5 py-1.5 text-[12.5px] bg-white dark:bg-[#111629] text-[#0F172A] dark:text-white pl-7 focus:outline-none focus:ring-2 focus:ring-[#5B46F6]"
                  />
                  <Clock className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5" />
                </div>
              </div>

              <div>
                <label className="block text-[12px] font-semibold text-[#0F172A] dark:text-white mb-1.5">
                  Activity Image
                </label>
                {editImageUrl ? (
                  <div className="flex items-center gap-3 p-3 rounded-xl border border-[#E2E8F0] dark:border-[#232C47] bg-[#F8FAFC] dark:bg-[#111629]">
                    <img
                      src={resolveCrmImageUrl(editImageUrl) || editImageUrl}
                      alt="Preview"
                      onError={(e) => handleImageFallbackError(e)}
                      className="w-16 h-12 rounded-lg object-cover border border-[#CBD5E1]"
                    />
                    <div className="flex-1 min-w-0">
                      <p className="text-[12px] font-medium text-[#0F172A] dark:text-white truncate">
                        {editImageName || 'Current image'}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setEditImageUrl('');
                        setEditImageName('');
                      }}
                      className="text-rose-500 hover:text-rose-700 text-[12px] font-semibold cursor-pointer"
                    >
                      Remove
                    </button>
                  </div>
                ) : (
                  <div className="rounded-xl border border-dashed border-[#CBD5E1] dark:border-[#334155] p-3 flex items-center gap-3 bg-[#F8FAFC] dark:bg-[#111629]">
                    <label className="bg-white dark:bg-[#151B2E] border border-[#E2E8F0] dark:border-[#26304D] hover:bg-slate-50 dark:hover:bg-[#1E2640] text-[#0F172A] dark:text-white text-[11.5px] font-semibold px-2.5 py-1 rounded-lg cursor-pointer shadow-2xs">
                      Upload image
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) {
                            setEditImageName(file.name);
                            void prepareUltraHdImageDataUrl(file).then((dataUrl) => {
                              setEditImageUrl(dataUrl);
                            });
                          }
                        }}
                      />
                    </label>
                    <span className="text-[11px] text-[#94A3B8]">PNG, JPG, WEBP up to 2.5MB Ultra-HD</span>
                  </div>
                )}
              </div>

              <div className="space-y-1.5">
                <label className="block text-[12px] font-semibold text-[#0F172A] dark:text-white">
                  Description & Highlights
                </label>
                {renderCompactToolbar()}
                <textarea
                  rows={4}
                  value={editDescription}
                  onChange={(e) => setEditDescription(e.target.value)}
                  className="w-full rounded-xl border border-[#E2E8F0] dark:border-[#26304D] p-3 text-[12.5px] bg-white dark:bg-[#111629] text-[#0F172A] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#5B46F6] resize-y leading-relaxed font-sans"
                />
              </div>

              <div>
                <label className="block text-[12px] font-semibold text-[#0F172A] dark:text-white mb-1.5">
                  Remarks
                </label>
                <input
                  type="text"
                  value={editRemarks}
                  onChange={(e) => setEditRemarks(e.target.value)}
                  placeholder="e.g. Ferry tickets included, subject to weather conditions"
                  className="w-full rounded-xl border border-[#E2E8F0] dark:border-[#26304D] px-3.5 py-2 text-[12.5px] bg-white dark:bg-[#111629] text-[#0F172A] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#5B46F6]"
                />
              </div>
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-[#F1F5F9] dark:border-[#232C47]">
              <button
                type="button"
                onClick={() => setEditModalOpen(false)}
                className="bg-[#F1F5F9] dark:bg-[#1E2640] hover:bg-[#E2E8F0] text-[#334155] dark:text-[#CBD5E1] rounded-xl px-4 py-2 text-[13px] font-semibold cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSaveEditedActivity}
                className="bg-[#5B46F6] hover:bg-[#4F46E5] text-white rounded-xl px-5 py-2 text-[13px] font-semibold shadow-xs cursor-pointer"
              >
                Save Changes
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );

  // Phase 82: Shared Modals for Quick-Add Hotel and Edit Hotel
  const renderHotelModals = () => (
    <>
      {/* Phase 82: Add New Hotel – {City} Modal */}
      {quickAddHotelModalOpen && quickAddHotelTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 backdrop-blur-[1px] p-4 text-left animate-in fade-in duration-150">
          <div className="w-full max-w-[560px] rounded-2xl bg-white dark:bg-[#151B2E] shadow-2xl border border-[#E2E8F0] dark:border-[#232C47] p-6 space-y-5 relative max-h-[90vh] overflow-y-auto">
            {/* Top Close Button */}
            <button
              type="button"
              onClick={() => setQuickAddHotelModalOpen(false)}
              className="absolute top-5 right-5 text-[#64748B] hover:text-[#0F172A] dark:hover:text-white cursor-pointer p-1 rounded-lg"
              title="Close modal"
            >
              <X className="w-4 h-4" />
            </button>

            {/* Header */}
            <div>
              <h3 className="text-[18px] font-bold text-[#0F172A] dark:text-white">
                Add New Hotel – {quickAddHotelTarget.city || 'Srinagar'}
              </h3>
              <p className="text-[12.5px] text-[#64748B] dark:text-[#8E98B8] mt-0.5">
                Adds the hotel to your masters and selects it here.
              </p>
            </div>

            {/* Form Fields */}
            <div className="space-y-4">
              {/* Hotel Name * */}
              <div>
                <label className="block text-[12px] font-semibold text-[#0F172A] dark:text-white mb-1.5">
                  Hotel Name <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  value={quickAddHotelName}
                  onChange={(e) => setQuickAddHotelName(e.target.value)}
                  placeholder="e.g., Grand Heritage Resort"
                  className="w-full rounded-xl border border-[#5B46F6] ring-2 ring-[#5B46F6]/15 px-3.5 py-2 text-[13px] bg-white dark:bg-[#111629] text-[#0F172A] dark:text-white focus:outline-none placeholder:text-[#94A3B8]"
                  autoFocus
                />
              </div>

              {/* Star Category & User Rating */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[12px] font-semibold text-[#0F172A] dark:text-white mb-1.5">
                    Star Category <span className="text-rose-500">*</span>
                  </label>
                  <div className="flex items-center gap-1.5">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setQuickAddHotelStar(star)}
                        className={`flex-1 py-1.5 rounded-xl text-[12.5px] font-bold border transition-all cursor-pointer ${
                          quickAddHotelStar === star
                            ? 'bg-[#5B46F6] text-white border-[#5B46F6] shadow-xs'
                            : 'bg-white dark:bg-[#111629] border-[#E2E8F0] dark:border-[#26304D] text-[#334155] dark:text-[#CBD5E1] hover:border-[#5B46F6]'
                        }`}
                      >
                        {star} ★
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-[12px] font-semibold text-[#0F172A] dark:text-white mb-1.5">
                    User Rating (0–5)
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    min="0"
                    max="5"
                    value={quickAddHotelRating}
                    onChange={(e) => setQuickAddHotelRating(e.target.value)}
                    placeholder="e.g., 4.5"
                    className="w-full rounded-xl border border-[#E2E8F0] dark:border-[#26304D] px-3.5 py-2 text-[13px] bg-white dark:bg-[#111629] text-[#0F172A] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#5B46F6] placeholder:text-[#94A3B8]"
                  />
                </div>
              </div>

              {/* Address */}
              <div>
                <label className="block text-[12px] font-semibold text-[#0F172A] dark:text-white mb-1.5">
                  Address
                </label>
                <input
                  type="text"
                  value={quickAddHotelAddress}
                  onChange={(e) => setQuickAddHotelAddress(e.target.value)}
                  placeholder="Street, area, city"
                  className="w-full rounded-xl border border-[#E2E8F0] dark:border-[#26304D] px-3.5 py-2 text-[13px] bg-white dark:bg-[#111629] text-[#0F172A] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#5B46F6] placeholder:text-[#94A3B8]"
                />
              </div>

              {/* Image Dropzone */}
              <div>
                <label className="block text-[12px] font-semibold text-[#0F172A] dark:text-white mb-1.5">
                  Image
                </label>
                {quickAddHotelImageUrl ? (
                  <div className="flex items-center gap-3 p-3 rounded-xl border border-[#E2E8F0] dark:border-[#232C47] bg-[#F8FAFC] dark:bg-[#111629]">
                    <img
                      src={resolveCrmImageUrl(quickAddHotelImageUrl) || quickAddHotelImageUrl}
                      alt="Preview"
                      onError={(e) => handleImageFallbackError(e)}
                      className="w-16 h-12 rounded-lg object-cover border border-[#CBD5E1]"
                    />
                    <div className="flex-1 min-w-0">
                      <p className="text-[12px] font-medium text-[#0F172A] dark:text-white truncate">
                        {quickAddHotelImageName || 'Selected image'}
                      </p>
                      <span className="text-[11px] text-emerald-600 dark:text-emerald-400">Ready to save</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setQuickAddHotelImageUrl('');
                        setQuickAddHotelImageName('');
                      }}
                      className="text-rose-500 hover:text-rose-700 text-[12px] font-semibold cursor-pointer"
                    >
                      Remove
                    </button>
                  </div>
                ) : (
                  <div className="rounded-xl border border-dashed border-[#CBD5E1] dark:border-[#334155] p-4 flex items-center gap-4 bg-[#F8FAFC] dark:bg-[#111629]">
                    <div className="w-10 h-10 rounded-xl bg-white dark:bg-[#151B2E] border border-[#E2E8F0] dark:border-[#26304D] flex items-center justify-center shrink-0">
                      <ImagePlus className="w-5 h-5 text-[#5B46F6]" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-[12px] text-[#334155] dark:text-[#CBD5E1]">
                        Drag an image here, paste it, or choose a file
                      </p>
                      <div className="flex items-center gap-2 mt-1">
                        <label className="bg-white dark:bg-[#151B2E] border border-[#E2E8F0] dark:border-[#26304D] hover:bg-slate-50 dark:hover:bg-[#1E2640] text-[#0F172A] dark:text-white text-[11.5px] font-semibold px-2.5 py-1 rounded-lg cursor-pointer shadow-2xs">
                          Choose image
                          <input
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={(e) => {
                              const file = e.target.files?.[0];
                              if (file) {
                                setQuickAddHotelImageName(file.name);
                                void prepareUltraHdImageDataUrl(file).then((dataUrl) => {
                                  setQuickAddHotelImageUrl(dataUrl);
                                });
                              }
                            }}
                          />
                        </label>
                        <span className="text-[11px] text-[#94A3B8]">JPEG, PNG, WEBP (2560px Ultra-HD)</span>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Room Types (Quick List) */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="block text-[12px] font-semibold text-[#0F172A] dark:text-white">
                    Room Types
                  </label>
                  <button
                    type="button"
                    onClick={() => setQuickAddHotelRoomTypes((prev) => [...prev, ''])}
                    className="text-[#5B46F6] hover:text-[#4F46E5] text-[11.5px] font-semibold inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add Room Type</span>
                  </button>
                </div>
                <div className="space-y-2">
                  {quickAddHotelRoomTypes.map((rt, rtIdx) => (
                    <div key={rtIdx} className="flex items-center gap-2">
                      <input
                        type="text"
                        value={rt}
                        onChange={(e) => {
                          const val = e.target.value;
                          setQuickAddHotelRoomTypes((prev) =>
                            prev.map((r, i) => (i === rtIdx ? val : r))
                          );
                        }}
                        placeholder="e.g. Deluxe Room"
                        className="flex-1 rounded-xl border border-[#E2E8F0] dark:border-[#26304D] px-3 py-1.5 text-[12.5px] bg-white dark:bg-[#111629] text-[#0F172A] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#5B46F6] placeholder:text-[#94A3B8]"
                      />
                      {quickAddHotelRoomTypes.length > 1 && (
                        <button
                          type="button"
                          onClick={() =>
                            setQuickAddHotelRoomTypes((prev) => prev.filter((_, i) => i !== rtIdx))
                          }
                          className="p-1.5 text-rose-500 hover:text-rose-700 cursor-pointer rounded-lg hover:bg-rose-50 dark:hover:bg-rose-950/30"
                          title="Remove room type"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Footer Buttons */}
            <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-[#F1F5F9] dark:border-[#232C47]">
              <button
                type="button"
                onClick={() => setQuickAddHotelModalOpen(false)}
                className="bg-[#F1F5F9] dark:bg-[#111629] hover:bg-[#E2E8F0] dark:hover:bg-[#1E2640] text-[#334155] dark:text-[#CBD5E1] rounded-xl px-4 py-2 text-[13px] font-semibold cursor-pointer transition-colors"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleCreateHotelSubmit}
                className="bg-[#5B46F6] hover:bg-[#4F46E5] text-white rounded-xl px-5 py-2 text-[13px] font-semibold shadow-xs cursor-pointer transition-colors"
              >
                Create Hotel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Phase 82: Edit Hotel Modal */}
      {editHotelModalOpen && editHotelTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 backdrop-blur-[1px] p-4 text-left animate-in fade-in duration-150">
          <div className="w-full max-w-[560px] rounded-2xl bg-white dark:bg-[#151B2E] shadow-2xl border border-[#E2E8F0] dark:border-[#232C47] p-6 space-y-5 relative max-h-[90vh] overflow-y-auto">
            {/* Top Close Button */}
            <button
              type="button"
              onClick={() => setEditHotelModalOpen(false)}
              className="absolute top-5 right-5 text-[#64748B] hover:text-[#0F172A] dark:hover:text-white cursor-pointer p-1 rounded-lg"
              title="Close modal"
            >
              <X className="w-4 h-4" />
            </button>

            {/* Header */}
            <div>
              <h3 className="text-[18px] font-bold text-[#0F172A] dark:text-white">
                Edit Hotel – {editHotelName || 'Hotel'}
              </h3>
              <p className="text-[12.5px] text-[#64748B] dark:text-[#8E98B8] mt-0.5">
                Update hotel information, star category, photo, and room types.
              </p>
            </div>

            {/* Form Fields */}
            <div className="space-y-4">
              {/* Hotel Name * */}
              <div>
                <label className="block text-[12px] font-semibold text-[#0F172A] dark:text-white mb-1.5">
                  Hotel Name <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  value={editHotelName}
                  onChange={(e) => setEditHotelName(e.target.value)}
                  placeholder="e.g., Grand Heritage Resort"
                  className="w-full rounded-xl border border-[#5B46F6] ring-2 ring-[#5B46F6]/15 px-3.5 py-2 text-[13px] bg-white dark:bg-[#111629] text-[#0F172A] dark:text-white focus:outline-none placeholder:text-[#94A3B8]"
                />
              </div>

              {/* City & Address */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[12px] font-semibold text-[#0F172A] dark:text-white mb-1.5">
                    City / Location
                  </label>
                  <input
                    type="text"
                    value={editHotelCity}
                    onChange={(e) => setEditHotelCity(e.target.value)}
                    placeholder="e.g. Srinagar"
                    className="w-full rounded-xl border border-[#E2E8F0] dark:border-[#26304D] px-3.5 py-2 text-[13px] bg-white dark:bg-[#111629] text-[#0F172A] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#5B46F6]"
                  />
                </div>
                <div>
                  <label className="block text-[12px] font-semibold text-[#0F172A] dark:text-white mb-1.5">
                    Address
                  </label>
                  <input
                    type="text"
                    value={editHotelAddress}
                    onChange={(e) => setEditHotelAddress(e.target.value)}
                    placeholder="Street, area"
                    className="w-full rounded-xl border border-[#E2E8F0] dark:border-[#26304D] px-3.5 py-2 text-[13px] bg-white dark:bg-[#111629] text-[#0F172A] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#5B46F6]"
                  />
                </div>
              </div>

              {/* Star Category & User Rating */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[12px] font-semibold text-[#0F172A] dark:text-white mb-1.5">
                    Star Category <span className="text-rose-500">*</span>
                  </label>
                  <div className="flex items-center gap-1.5">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setEditHotelStar(star)}
                        className={`flex-1 py-1.5 rounded-xl text-[12.5px] font-bold border transition-all cursor-pointer ${
                          editHotelStar === star
                            ? 'bg-[#5B46F6] text-white border-[#5B46F6] shadow-xs'
                            : 'bg-white dark:bg-[#111629] border-[#E2E8F0] dark:border-[#26304D] text-[#334155] dark:text-[#CBD5E1] hover:border-[#5B46F6]'
                        }`}
                      >
                        {star} ★
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-[12px] font-semibold text-[#0F172A] dark:text-white mb-1.5">
                    User Rating (0–5)
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    min="0"
                    max="5"
                    value={editHotelRating}
                    onChange={(e) => setEditHotelRating(e.target.value)}
                    placeholder="e.g., 4.5"
                    className="w-full rounded-xl border border-[#E2E8F0] dark:border-[#26304D] px-3.5 py-2 text-[13px] bg-white dark:bg-[#111629] text-[#0F172A] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#5B46F6]"
                  />
                </div>
              </div>

              {/* Image Dropzone */}
              <div>
                <label className="block text-[12px] font-semibold text-[#0F172A] dark:text-white mb-1.5">
                  Image
                </label>
                {editHotelImageUrl ? (
                  <div className="flex items-center gap-3 p-3 rounded-xl border border-[#E2E8F0] dark:border-[#232C47] bg-[#F8FAFC] dark:bg-[#111629]">
                    <img
                      src={resolveCrmImageUrl(editHotelImageUrl) || editHotelImageUrl}
                      alt="Preview"
                      onError={(e) => handleImageFallbackError(e)}
                      className="w-16 h-12 rounded-lg object-cover border border-[#CBD5E1]"
                    />
                    <div className="flex-1 min-w-0">
                      <p className="text-[12px] font-medium text-[#0F172A] dark:text-white truncate">
                        {editHotelImageName || 'Current image'}
                      </p>
                      <span className="text-[11px] text-emerald-600 dark:text-emerald-400">Attached to hotel</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setEditHotelImageUrl('');
                        setEditHotelImageName('');
                      }}
                      className="text-rose-500 hover:text-rose-700 text-[12px] font-semibold cursor-pointer"
                    >
                      Remove
                    </button>
                  </div>
                ) : (
                  <div className="rounded-xl border border-dashed border-[#CBD5E1] dark:border-[#334155] p-4 flex items-center gap-4 bg-[#F8FAFC] dark:bg-[#111629]">
                    <div className="w-10 h-10 rounded-xl bg-white dark:bg-[#151B2E] border border-[#E2E8F0] dark:border-[#26304D] flex items-center justify-center shrink-0">
                      <ImagePlus className="w-5 h-5 text-[#5B46F6]" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-[12px] text-[#334155] dark:text-[#CBD5E1]">
                        Drag an image here, paste it, or choose a file
                      </p>
                      <div className="flex items-center gap-2 mt-1">
                        <label className="bg-white dark:bg-[#151B2E] border border-[#E2E8F0] dark:border-[#26304D] hover:bg-slate-50 dark:hover:bg-[#1E2640] text-[#0F172A] dark:text-white text-[11.5px] font-semibold px-2.5 py-1 rounded-lg cursor-pointer shadow-2xs">
                          Choose image
                          <input
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={(e) => {
                              const file = e.target.files?.[0];
                              if (file) {
                                setEditHotelImageName(file.name);
                                void prepareUltraHdImageDataUrl(file).then((dataUrl) => {
                                  setEditHotelImageUrl(dataUrl);
                                });
                              }
                            }}
                          />
                        </label>
                        <span className="text-[11px] text-[#94A3B8]">JPEG, PNG, WEBP (2560px Ultra-HD)</span>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Room Types (Quick List) */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="block text-[12px] font-semibold text-[#0F172A] dark:text-white">
                    Room Types
                  </label>
                  <button
                    type="button"
                    onClick={() => setEditHotelRoomTypes((prev) => [...prev, ''])}
                    className="text-[#5B46F6] hover:text-[#4F46E5] text-[11.5px] font-semibold inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add Room Type</span>
                  </button>
                </div>
                <div className="space-y-2">
                  {editHotelRoomTypes.map((rt, rtIdx) => (
                    <div key={rtIdx} className="flex items-center gap-2">
                      <input
                        type="text"
                        value={rt}
                        onChange={(e) => {
                          const val = e.target.value;
                          setEditHotelRoomTypes((prev) =>
                            prev.map((r, i) => (i === rtIdx ? val : r))
                          );
                        }}
                        placeholder="e.g. Deluxe Room"
                        className="flex-1 rounded-xl border border-[#E2E8F0] dark:border-[#26304D] px-3 py-1.5 text-[12.5px] bg-white dark:bg-[#111629] text-[#0F172A] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#5B46F6] placeholder:text-[#94A3B8]"
                      />
                      {editHotelRoomTypes.length > 1 && (
                        <button
                          type="button"
                          onClick={() =>
                            setEditHotelRoomTypes((prev) => prev.filter((_, i) => i !== rtIdx))
                          }
                          className="p-1.5 text-rose-500 hover:text-rose-700 cursor-pointer rounded-lg hover:bg-rose-50 dark:hover:bg-rose-950/30"
                          title="Remove room type"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Footer Buttons */}
            <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-[#F1F5F9] dark:border-[#232C47]">
              <button
                type="button"
                onClick={() => setEditHotelModalOpen(false)}
                className="bg-[#F1F5F9] dark:bg-[#111629] hover:bg-[#E2E8F0] dark:hover:bg-[#1E2640] text-[#334155] dark:text-[#CBD5E1] rounded-xl px-4 py-2 text-[13px] font-semibold cursor-pointer transition-colors"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSaveEditHotelSubmit}
                className="bg-[#5B46F6] hover:bg-[#4F46E5] text-white rounded-xl px-5 py-2 text-[13px] font-semibold shadow-xs cursor-pointer transition-colors"
              >
                Save Changes
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );

  const renderBuilderChooserModal = () => (
    <BuilderChooserModal
      isOpen={isBuilderChooserOpen}
      onClose={() => {
        setIsBuilderChooserOpen(false);
        if (targetLead && leadId) {
          navigate(`/leads/${targetLead.id}`);
        } else if (location.key !== 'default') {
          navigate(-1);
        } else {
          navigate('/quotations');
        }
      }}
      onConfirm={(mode) => {
        setBuilderMode(mode);
        setIsBuilderChooserOpen(false);
        const nextParams = new URLSearchParams(searchParams);
        nextParams.delete('mode');
        nextParams.set('builder', mode);
        setSearchParams(nextParams, { replace: true });
      }}
      initialMode={builderMode}
    />
  );

  // If Smart Builder is active, render single-page accordion cards
  if (builderMode === 'smart') {
    return (
      <>
        {toastMessage && (
          <div className="fixed bottom-6 right-6 z-50 bg-[#0F172A] dark:bg-[#1E2640] text-white px-4 py-2.5 rounded-xl shadow-xl flex items-center gap-2 text-[13px] border border-white/10 animate-in fade-in slide-in-from-bottom-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>{toastMessage}</span>
          </div>
        )}

        <SmartQuotationBuilder
          isEditMode={isEditMode}
          clientName={clientName}
          targetLead={targetLead}
          quotationTitle={quotationTitle}
          setQuotationTitle={setQuotationTitle}
          itineraryPackageName={itineraryPackageName}
          setItineraryPackageName={setItineraryPackageName}
          version={version}
          setVersion={setVersion}
          leadStage={leadStage}
          handleLeadStageChange={handleLeadStageChange}
          customNights={customNights}
          setCustomNights={setCustomNights}
          customDays={customDays}
          setCustomDays={setCustomDays}
          customDestination={customDestination}
          setCustomDestination={(val) => handleDestinationChange(val)}
          coverImageUrl={coverImageUrl}
          setCoverImageUrl={setCoverImageUrl}
          adultsCountInput={adultsCountInput}
          setAdultsCountInput={setAdultsCountInput}
          cwbCountInput={cwbCountInput}
          setCwbCountInput={setCwbCountInput}
          cwobCountInput={cwobCountInput}
          setCwobCountInput={setCwobCountInput}
          infantCountInput={infantCountInput}
          setInfantCountInput={setInfantCountInput}
          extraBedCountInput={extraBedCountInput}
          setExtraBedCountInput={setExtraBedCountInput}
          includeFlight={includeFlight}
          setIncludeFlight={setIncludeFlight}
          flightSectionTitle={flightSectionTitle}
          setFlightSectionTitle={setFlightSectionTitle}
          flightSectors={flightSectors}
          setFlightSectors={setFlightSectors}
          flightAmount={flightAmount}
          setFlightAmount={setFlightAmount}
          includeHotel={includeHotel}
          setIncludeHotel={setIncludeHotel}
          hotelOptions={hotelOptions}
          setHotelOptions={setHotelOptions}
          hotelAmount={hotelAmount}
          setHotelAmount={setHotelAmount}
          includeSightseeing={includeSightseeing}
          setIncludeSightseeing={setIncludeSightseeing}
          itineraryDays={itineraryDays}
          setItineraryDays={setItineraryDays}
          sightseeingAmount={sightseeingAmount}
          setSightseeingAmount={setSightseeingAmount}
          includeCruise={includeCruise}
          setIncludeCruise={setIncludeCruise}
          cruiseLine={cruiseLine}
          setCruiseLine={setCruiseLine}
          cruiseCabin={cruiseCabin}
          setCruiseCabin={setCruiseCabin}
          cruiseRoute={cruiseRoute}
          setCruiseRoute={setCruiseRoute}
          cruiseDescription={cruiseDescription}
          setCruiseDescription={setCruiseDescription}
          cruiseImageUrl={cruiseImageUrl}
          setCruiseImageUrl={setCruiseImageUrl}
          cruiseType={cruiseType}
          setCruiseType={setCruiseType}
          cruiseAmount={cruiseAmount}
          setCruiseAmount={setCruiseAmount}
          includeVehicle={includeVehicle}
          setIncludeVehicle={setIncludeVehicle}
          vehicleType={vehicleType}
          setVehicleType={setVehicleType}
          vehicleServiceScope={vehicleServiceScope}
          setVehicleServiceScope={setVehicleServiceScope}
          vehicleDays={vehicleDays}
          setVehicleDays={setVehicleDays}
          vehicleDescription={vehicleDescription}
          setVehicleDescription={setVehicleDescription}
          vehicleManuallyLocked={vehicleManuallyLocked}
          setVehicleManuallyLocked={setVehicleManuallyLocked}
          vehicleAmount={vehicleAmount}
          setVehicleAmount={setVehicleAmount}
          includeVisa={includeVisa}
          setIncludeVisa={setIncludeVisa}
          visaType={visaType}
          setVisaType={setVisaType}
          visaCountry={visaCountry}
          setVisaCountry={setVisaCountry}
          visaValidity={visaValidity}
          setVisaValidity={setVisaValidity}
          visaAmount={visaAmount}
          setVisaAmount={setVisaAmount}
          addonServices={addonServices}
          setAddonServices={setAddonServices}
          onAddCustomAddon={handleAddCustomAddon}
          pricingCurrency={pricingCurrency}
          setPricingCurrency={setPricingCurrency}
          perAdultPrice={perAdultPrice}
          setPerAdultPrice={setPerAdultPrice}
          perCWBPrice={perCWBPrice}
          setPerCWBPrice={setPerCWBPrice}
          perCWOBPrice={perCWOBPrice}
          setPerCWOBPrice={setPerCWOBPrice}
          perInfantPrice={perInfantPrice}
          setPerInfantPrice={setPerInfantPrice}
          perExtraBedPrice={perExtraBedPrice}
          setPerExtraBedPrice={setPerExtraBedPrice}
          taxNote={taxNote}
          setTaxNote={setTaxNote}
          gstPercent={gstPercent}
          setGstPercent={setGstPercent}
          tcsPercent={tcsPercent}
          onChangeTcsPercent={handleTcsPercentChange}
          taxCalcMode={taxCalcMode}
          setTaxCalcMode={setTaxCalcMode}
          tcsOnBaseOnly={tcsOnBaseOnly}
          setTcsOnBaseOnly={setTcsOnBaseOnly}
          taxSummary={taxSummary}
          netAmount={netAmount}
          setNetAmount={setNetAmount}
          showServiceChargesSeparately={showServiceChargesSeparately}
          setShowServiceChargesSeparately={setShowServiceChargesSeparately}
          markServiceChargesOutside={markServiceChargesOutside}
          setMarkServiceChargesOutside={setMarkServiceChargesOutside}
          hidePricingInWeblink={hidePricingInWeblink}
          setHidePricingInWeblink={setHidePricingInWeblink}
          showIndividualPricingProminently={showIndividualPricingProminently}
          setShowIndividualPricingProminently={setShowIndividualPricingProminently}
          initialBookingAmount={initialBookingAmount}
          setInitialBookingAmount={setInitialBookingAmount}
          paymentGatewayLink={paymentGatewayLink}
          setPaymentGatewayLink={setPaymentGatewayLink}
          totalPackagePrice={totalPackagePrice}
          margin={margin}
          inclusionsText={inclusionsText}
          setInclusionsText={setInclusionsText}
          exclusionsText={exclusionsText}
          setExclusionsText={setExclusionsText}
          paymentPoliciesText={paymentPoliciesText}
          setPaymentPoliciesText={setPaymentPoliciesText}
          cancellationPoliciesText={cancellationPoliciesText}
          setCancellationPoliciesText={setCancellationPoliciesText}
          bookingTermsText={bookingTermsText}
          setBookingTermsText={setBookingTermsText}
          handleCreateQuotation={handleCreateQuotation}
          onSwitchToClassic={() => {
            setBuilderMode('classic');
            if (getSavedBuilderMode()) {
              localStorage.setItem(BUILDER_MODE_STORAGE_KEY, 'classic');
            }
            const nextParams = new URLSearchParams(searchParams);
            nextParams.delete('mode');
            nextParams.set('builder', 'classic');
            setSearchParams(nextParams, { replace: true });
          }}
          onBack={() => {
            if (targetLead) {
              navigate(`/leads/${targetLead.id}`);
            } else {
              navigate('/quotations');
            }
          }}
          onOpenQuickAddSightseeing={(dayNumber, city) => {
            setQuickAddTarget({ dayNumber, city, actIdx: 0 });
            setQuickAddTitle('');
            setQuickAddDescription('');
            setQuickAddImageUrl('');
            setQuickAddImageName('');
            setQuickAddSequence(1);
            setQuickAddHours('4');
            setQuickAddStartTime('09:00 AM');
            setQuickAddModalOpen(true);
          }}
          onOpenEditActivity={(dayNumber, actIdx, act) => {
            handleOpenEditActivityModal(dayNumber, actIdx, act);
          }}
          onOpenQuickAddHotel={(optId, hIdx, city) => {
            handleOpenQuickAddHotelModal(optId, hIdx, city);
          }}
          onOpenEditHotel={(optId, hIdx) => {
            handleOpenEditHotelModal(optId, hIdx);
          }}
          masterSightseeing={masterSightseeing}
          showToast={showToast}
          quotationTemplates={quotationTemplates}
          onApplySavedTemplate={applySavedTemplateToBuilder}
          onSaveAsTemplate={handleSaveCurrentAsTemplate}
          onSaveAndPreviewPdf={handleSaveAndPreviewPdf}
        />

        {renderActivityModals()}
        {renderHotelModals()}
        {renderBuilderChooserModal()}
      </>
    );
  }


  return (
    <div className="bg-[#F4F6FB] dark:bg-[#0E1324] min-h-[calc(100vh-56px)] p-6 pb-28 space-y-5 text-left transition-colors">
      {/* Toast Feedback */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 bg-[#0F172A] dark:bg-[#1E2640] text-white px-4 py-2.5 rounded-xl shadow-xl flex items-center gap-2 text-[13px] border border-white/10 animate-in fade-in slide-in-from-bottom-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* 1. Header Row */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-[22px] font-bold text-[#0F172A] dark:text-white">
            {isEditMode ? 'Edit Quotation' : 'Create Quotation'}
          </h1>
          <p className="text-[13px] text-[#64748B] dark:text-[#8E98B8] mt-0.5">
            Quotation for{' '}
            <strong className="font-semibold text-[#0F172A] dark:text-white">
              {clientName}
            </strong>{' '}
            ({customNights} Nights / {customDays} Days) - {customDestination} ({getCityBreakdown()})
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => {
              setBuilderMode('smart');
              if (getSavedBuilderMode()) {
                localStorage.setItem(BUILDER_MODE_STORAGE_KEY, 'smart');
              }
              const nextParams = new URLSearchParams(searchParams);
              nextParams.delete('mode');
              nextParams.set('builder', 'smart');
              setSearchParams(nextParams, { replace: true });
            }}
            className="bg-white dark:bg-[#151B2E] border border-[#E2E8F0] dark:border-[#232C47] text-[#5B46F6] dark:text-[#818CF8] hover:bg-slate-50 dark:hover:bg-[#1E2640] rounded-xl px-3.5 py-2 text-[13px] font-semibold inline-flex items-center gap-1.5 cursor-pointer shadow-2xs transition-colors"
          >
            <span>Switch to Smart builder</span>
          </button>
          <button
            type="button"
            onClick={() => {
              if (targetLead) {
                navigate(`/leads/${targetLead.id}`);
              } else {
                navigate('/quotations');
              }
            }}
            className="bg-white dark:bg-[#151B2E] border border-[#E2E8F0] dark:border-[#232C47] text-[#334155] dark:text-[#CBD5E1] hover:bg-slate-50 dark:hover:bg-[#1E2640] rounded-xl px-4 py-2 text-[13px] font-semibold cursor-pointer inline-flex items-center gap-1.5 transition-colors shadow-2xs"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back</span>
          </button>
        </div>
      </div>

      {/* 2. Card 1 — Quotation Details */}
      <div className="bg-white dark:bg-[#151B2E] rounded-2xl border border-[#E2E8F0] dark:border-[#232C47] overflow-hidden shadow-2xs">
        <div className="bg-gradient-to-r from-[#5B46F6] to-[#6366F1] px-5 py-3 flex items-center gap-2 text-white font-semibold text-[14px] shadow-xs">
          <Receipt className="w-4 h-4" />
          <span>Quotation Details</span>
        </div>

        <div className="p-6 space-y-4 text-left">
          {/* Row 1: Title, Version, Lead Stage */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
            <div className="lg:col-span-6">
              <label className="block text-[12px] font-semibold text-[#0F172A] dark:text-white mb-1.5">
                Quotation Title *
              </label>
              <input
                type="text"
                value={quotationTitle}
                onChange={(e) => setQuotationTitle(e.target.value)}
                placeholder="e.g. Vietnam Package for Murthy"
                className="w-full bg-white dark:bg-[#111629] border border-[#E2E8F0] dark:border-[#26304D] rounded-xl px-3.5 py-2 text-[13px] text-[#0F172A] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#5B46F6]"
                required
              />
            </div>

            <div className="lg:col-span-3">
              <label className="block text-[12px] font-semibold text-[#0F172A] dark:text-white mb-1.5">
                Version
              </label>
              <input
                type="text"
                value={version}
                onChange={(e) => setVersion(e.target.value)}
                placeholder="e.g., 1, 2, 7, V2.1"
                className="w-full bg-white dark:bg-[#151B2E] border border-[#E2E8F0] dark:border-[#232C47] text-[#0F172A] dark:text-white focus:border-[#5B46F6] focus:ring-2 focus:ring-[#5B46F6]/15 rounded-xl px-3.5 py-2 text-[13px] font-semibold outline-none"
              />
            </div>

            <div className="lg:col-span-3">
              <label className="block text-[12px] font-semibold text-[#0F172A] dark:text-white mb-1.5">
                Lead Stage
              </label>
              <div className="relative">
                <select
                  value={leadStage}
                  onChange={(e) => handleLeadStageChange(e.target.value)}
                  className="w-full appearance-none bg-white dark:bg-[#151B2E] border border-[#E2E8F0] dark:border-[#232C47] text-[#0F172A] dark:text-white focus:border-[#5B46F6] focus:ring-2 focus:ring-[#5B46F6]/15 rounded-xl pl-3.5 pr-8 py-2 text-[13px] font-semibold cursor-pointer outline-none"
                >
                  <option value="New Lead">New Lead</option>
                  <option value="Contacted">Contacted</option>
                  <option value="Prospect">Prospect</option>
                  <option value="Quotation Sent">Quotation Sent</option>
                  <option value="In Negotiation">In Negotiation</option>
                  <option value="Payment Awaited">Payment Awaited</option>
                  <option value="Ready to Book">Ready to Book</option>
                  <option value="Booking Confirmed">Booking Confirmed</option>
                  <option value="Won">Won</option>
                  <option value="Lost">Lost</option>
                </select>
                <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none flex items-center gap-1.5">
                  <span className={`w-2 h-2 rounded-full ${getStageDotColor(leadStage)}`} />
                  <ChevronDown className="w-3.5 h-3.5 text-[#64748B] dark:text-[#8E98B8]" />
                </div>
              </div>
            </div>
          </div>

          {/* Row 2: Saved Templates Selector */}
          <div className="lg:w-1/2 space-y-1 pt-1">
            <label className="block text-[12px] font-semibold text-[#0F172A] dark:text-white mb-1">
              Start from a saved template
            </label>
            <select
              defaultValue=""
              onChange={(e) => {
                const val = e.target.value;
                if (!val) return;
                if (val.startsWith('saved:')) {
                  const tmplId = val.slice('saved:'.length);
                  const found = quotationTemplates.find((t) => t.id === tmplId);
                  if (found) {
                    applySavedTemplateToBuilder(found);
                  }
                  return;
                }
                if (val === 'kashmir-5n6d') {
                  setItineraryPackageName('5N/6D Kashmir Luxury Tour');
                  handleDestinationChange('Kashmir');
                  setCustomNights(5);
                  setCustomDays(6);
                  showToast('Loaded 5N/6D Kashmir Luxury Tour template!');
                } else if (val === 'vietnam-5n6d') {
                  setItineraryPackageName('5N/6D Vietnam Heritage (Hanoi & Da Nang)');
                  handleDestinationChange('Vietnam');
                  setCustomNights(5);
                  setCustomDays(6);
                  showToast('Loaded 5N/6D Vietnam Heritage template!');
                } else if (val === 'golden-triangle') {
                  setItineraryPackageName('4N/5D Golden Triangle');
                  handleDestinationChange('Rajasthan');
                  setCustomNights(4);
                  setCustomDays(5);
                  showToast('Loaded Golden Triangle template!');
                } else if (val === 'kerala-6n7d') {
                  setItineraryPackageName('6N/7D Kerala Backwaters');
                  handleDestinationChange('Kerala');
                  setCustomNights(6);
                  setCustomDays(7);
                  showToast('Loaded 6N/7D Kerala Backwaters template!');
                }
              }}
              className="w-full bg-white dark:bg-[#111629] border border-[#E2E8F0] dark:border-[#26304D] rounded-xl px-3.5 py-2 text-[13px] text-[#0F172A] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#5B46F6] cursor-pointer"
            >
              <option value="">
                {quotationTemplates.length > 0
                  ? `Select saved template (${quotationTemplates.length} available)`
                  : 'Select template or starter layout'}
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
                <option value="vietnam-5n6d">5N/6D Vietnam Heritage (Hanoi &amp; Da Nang)</option>
                <option value="kashmir-5n6d">5N/6D Kashmir Luxury Tour</option>
                <option value="golden-triangle">4N/5D Golden Triangle</option>
                <option value="kerala-6n7d">6N/7D Kerala Backwaters</option>
              </optgroup>
            </select>
            <p className="text-[11.5px] text-[#64748B] dark:text-[#8E98B8]">
              {quotationTemplates.length > 0
                ? `${quotationTemplates.length} saved template${quotationTemplates.length === 1 ? '' : 's'} ready to pre-fill itinerary, hotels & pricing.`
                : 'Save any quotation as a reusable template for 1-click pre-fill.'}
            </p>
          </div>

          {/* Row 2: Manual Package & Duration Setup (Phase 56 Specification) */}
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 pt-1">
            {/* 1. Itinerary / Package Name * (sm:col-span-6) */}
            <div className="sm:col-span-6">
              <label className="block text-[12px] font-semibold text-[#0F172A] dark:text-white mb-1.5">
                Itinerary / Package Name *
              </label>
              <input
                type="text"
                value={itineraryPackageName}
                onChange={(e) => setItineraryPackageName(e.target.value)}
                placeholder="Type custom itinerary / package name, e.g., 5N/6D Kashmir Luxury Tour"
                className="w-full bg-white dark:bg-[#111629] border border-[#E2E8F0] dark:border-[#26304D] rounded-xl px-3.5 py-2 text-[13px] text-[#0F172A] dark:text-white placeholder:text-[#94A3B8] focus:outline-none focus:ring-2 focus:ring-[#5B46F6]"
                required
              />
            </div>

            {/* 2. Total Nights (sm:col-span-2) with - / + steppers */}
            <div className="sm:col-span-2">
              <label className="block text-[12px] font-semibold text-[#0F172A] dark:text-white mb-1.5">
                Total Nights
              </label>
              <div className="flex items-center">
                <button
                  type="button"
                  onClick={() => handleNightsChange(customNights - 1)}
                  className="w-8 h-9 rounded-l-xl bg-slate-100 dark:bg-[#1E2640] border border-r-0 border-[#E2E8F0] dark:border-[#26304D] text-[#475569] dark:text-[#94A3B8] hover:bg-slate-200 dark:hover:bg-[#283254] flex items-center justify-center cursor-pointer transition-colors"
                  title="Decrease Nights"
                >
                  <Minus className="w-3.5 h-3.5" />
                </button>
                <input
                  type="number"
                  min={1}
                  value={customNights}
                  onChange={(e) => handleNightsChange(parseInt(e.target.value) || 1)}
                  className="w-full text-center bg-white dark:bg-[#111629] border-y border-[#E2E8F0] dark:border-[#26304D] py-1.5 text-[13px] font-bold text-[#0F172A] dark:text-white focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => handleNightsChange(customNights + 1)}
                  className="w-8 h-9 rounded-r-xl bg-slate-100 dark:bg-[#1E2640] border border-l-0 border-[#E2E8F0] dark:border-[#26304D] text-[#475569] dark:text-[#94A3B8] hover:bg-slate-200 dark:hover:bg-[#283254] flex items-center justify-center cursor-pointer transition-colors"
                  title="Increase Nights"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* 3. Total Days (sm:col-span-2) with - / + steppers */}
            <div className="sm:col-span-2">
              <label className="block text-[12px] font-semibold text-[#0F172A] dark:text-white mb-1.5">
                Total Days
              </label>
              <div className="flex items-center">
                <button
                  type="button"
                  onClick={() => handleDaysChange(customDays - 1)}
                  className="w-8 h-9 rounded-l-xl bg-slate-100 dark:bg-[#1E2640] border border-r-0 border-[#E2E8F0] dark:border-[#26304D] text-[#475569] dark:text-[#94A3B8] hover:bg-slate-200 dark:hover:bg-[#283254] flex items-center justify-center cursor-pointer transition-colors"
                  title="Decrease Days"
                >
                  <Minus className="w-3.5 h-3.5" />
                </button>
                <input
                  type="number"
                  min={1}
                  value={customDays}
                  onChange={(e) => handleDaysChange(parseInt(e.target.value) || 1)}
                  className="w-full text-center bg-white dark:bg-[#111629] border-y border-[#E2E8F0] dark:border-[#26304D] py-1.5 text-[13px] font-bold text-[#0F172A] dark:text-white focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => handleDaysChange(customDays + 1)}
                  className="w-8 h-9 rounded-r-xl bg-slate-100 dark:bg-[#1E2640] border border-l-0 border-[#E2E8F0] dark:border-[#26304D] text-[#475569] dark:text-[#94A3B8] hover:bg-slate-200 dark:hover:bg-[#283254] flex items-center justify-center cursor-pointer transition-colors"
                  title="Increase Days"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* 4. Destination(s) (sm:col-span-2) */}
            <div className="sm:col-span-2">
              <label className="block text-[12px] font-semibold text-[#0F172A] dark:text-white mb-1.5">
                Destination(s)
              </label>
              <DestinationSelectCombobox
                value={customDestination}
                onChange={(val) => handleDestinationChange(val)}
                onSelectDestination={(dest) => handleDestinationChange(dest.name, dest)}
                placeholder="Select destination (e.g. Thailand, Rajasthan, Kerala)..."
                inputClassName="rounded-xl py-2 text-[13px]"
              />
            </div>
          </div>

          <CoverHeroPhotoPicker
            destination={customDestination}
            title={itineraryPackageName || quotationTitle}
            cities={hotelOptions.flatMap((opt) =>
              (opt.hotels || []).map((h: any) => h.city).filter(Boolean)
            )}
            coverImageUrl={coverImageUrl}
            onChange={setCoverImageUrl}
          />
        </div>
      </div>

      {/* 3. Card 2 — Multi-Tab Service Builder */}
      <div className="bg-white dark:bg-[#151B2E] rounded-2xl border border-[#E2E8F0] dark:border-[#232C47] p-5 space-y-5 shadow-2xs">
        {/* Horizontal Scrollable Tab Strip */}
        <div className="flex items-center gap-2 overflow-x-auto pb-2 border-b border-[#F1F5F9] dark:border-[#232C47]">
          {/* Tab 1: Flight */}
          <button
            type="button"
            onClick={() => setActiveTab('flight')}
            className={`rounded-xl px-4 py-2 text-[13px] inline-flex items-center gap-2 shrink-0 cursor-pointer transition-all ${
              activeTab === 'flight'
                ? 'bg-white dark:bg-[#151B2E] border border-[#E2E8F0] dark:border-[#5B46F6] text-[#5B46F6] dark:text-[#818CF8] font-semibold shadow-xs'
                : 'text-[#475569] dark:text-[#94A3B8] hover:bg-slate-50 dark:hover:bg-white/5 font-medium border border-transparent'
            }`}
          >
            <Plane className="w-4 h-4 text-[#5B46F6]" />
            <span>Flight</span>
            {includeFlight && <span className="w-2 h-2 rounded-full bg-emerald-500 shrink-0" />}
          </button>

          {/* Tab 2: Hotel * */}
          <button
            type="button"
            onClick={() => setActiveTab('hotel')}
            className={`rounded-xl px-4 py-2 text-[13px] inline-flex items-center gap-2 shrink-0 cursor-pointer transition-all ${
              activeTab === 'hotel'
                ? 'bg-white dark:bg-[#151B2E] border border-[#E2E8F0] dark:border-[#5B46F6] text-[#5B46F6] dark:text-[#818CF8] font-semibold shadow-xs'
                : 'text-[#475569] dark:text-[#94A3B8] hover:bg-slate-50 dark:hover:bg-white/5 font-medium border border-transparent'
            }`}
          >
            <BedDouble className="w-4 h-4 text-[#5B46F6]" />
            <span>
              Hotel <span className="text-rose-500">*</span>
            </span>
            {(includeHotel || hotelOptions.some((opt) => opt.hotels.length > 0)) && (
              <span className="w-2 h-2 rounded-full bg-emerald-500 shrink-0" />
            )}
          </button>

          {/* Tab 3: Sightseeing * */}
          <button
            type="button"
            onClick={() => setActiveTab('sightseeing')}
            className={`rounded-xl px-4 py-2 text-[13px] inline-flex items-center gap-2 shrink-0 cursor-pointer transition-all ${
              activeTab === 'sightseeing'
                ? 'bg-white dark:bg-[#151B2E] border border-[#E2E8F0] dark:border-[#5B46F6] text-[#5B46F6] dark:text-[#818CF8] font-semibold shadow-xs'
                : 'text-[#475569] dark:text-[#94A3B8] hover:bg-slate-50 dark:hover:bg-white/5 font-medium border border-transparent'
            }`}
          >
            <Camera className="w-4 h-4 text-[#5B46F6]" />
            <span>
              Sightseeing <span className="text-rose-500">*</span>
            </span>
            {(includeSightseeing || itineraryDays.some((d) => d.activities && d.activities.length > 0)) && (
              <span className="w-2 h-2 rounded-full bg-emerald-500 shrink-0" />
            )}
          </button>

          {/* Tab 4: Cruise */}
          <button
            type="button"
            onClick={() => setActiveTab('cruise')}
            className={`rounded-xl px-4 py-2 text-[13px] inline-flex items-center gap-2 shrink-0 cursor-pointer transition-all ${
              activeTab === 'cruise'
                ? 'bg-white dark:bg-[#151B2E] border border-[#E2E8F0] dark:border-[#5B46F6] text-[#5B46F6] dark:text-[#818CF8] font-semibold shadow-xs'
                : 'text-[#475569] dark:text-[#94A3B8] hover:bg-slate-50 dark:hover:bg-white/5 font-medium border border-transparent'
            }`}
          >
            <Ship className="w-4 h-4 text-[#5B46F6]" />
            <span>Cruise</span>
            {includeCruise && <span className="w-2 h-2 rounded-full bg-emerald-500 shrink-0" />}
          </button>

          {/* Tab 5: Vehicle */}
          <button
            type="button"
            onClick={() => setActiveTab('vehicle')}
            className={`rounded-xl px-4 py-2 text-[13px] inline-flex items-center gap-2 shrink-0 cursor-pointer transition-all ${
              activeTab === 'vehicle'
                ? 'bg-white dark:bg-[#151B2E] border border-[#E2E8F0] dark:border-[#5B46F6] text-[#5B46F6] dark:text-[#818CF8] font-semibold shadow-xs'
                : 'text-[#475569] dark:text-[#94A3B8] hover:bg-slate-50 dark:hover:bg-white/5 font-medium border border-transparent'
            }`}
          >
            <Car className="w-4 h-4 text-[#5B46F6]" />
            <span>Vehicle</span>
            {includeVehicle && <span className="w-2 h-2 rounded-full bg-emerald-500 shrink-0" />}
          </button>

          {/* Tab 6: Visa */}
          <button
            type="button"
            onClick={() => setActiveTab('visa')}
            className={`rounded-xl px-4 py-2 text-[13px] inline-flex items-center gap-2 shrink-0 cursor-pointer transition-all ${
              activeTab === 'visa'
                ? 'bg-white dark:bg-[#151B2E] border border-[#E2E8F0] dark:border-[#5B46F6] text-[#5B46F6] dark:text-[#818CF8] font-semibold shadow-xs'
                : 'text-[#475569] dark:text-[#94A3B8] hover:bg-slate-50 dark:hover:bg-white/5 font-medium border border-transparent'
            }`}
          >
            <IdCard className="w-4 h-4 text-[#5B46F6]" />
            <span>Visa</span>
            {includeVisa && <span className="w-2 h-2 rounded-full bg-emerald-500 shrink-0" />}
          </button>

          {/* Tab 7: Add-on Services */}
          <button
            type="button"
            onClick={() => setActiveTab('addons')}
            className={`rounded-xl px-4 py-2 text-[13px] inline-flex items-center gap-2 shrink-0 cursor-pointer transition-all ${
              activeTab === 'addons'
                ? 'bg-white dark:bg-[#151B2E] border border-[#E2E8F0] dark:border-[#5B46F6] text-[#5B46F6] dark:text-[#818CF8] font-semibold shadow-xs'
                : 'text-[#475569] dark:text-[#94A3B8] hover:bg-slate-50 dark:hover:bg-white/5 font-medium border border-transparent'
            }`}
          >
            <Package className="w-4 h-4 text-[#5B46F6]" />
            <span>Add-on Services</span>
            {addonServices.some((a) => a.included) && (
              <span className="w-2 h-2 rounded-full bg-emerald-500 shrink-0" />
            )}
          </button>

          {/* Tab 8: Inclusions & Exclusions */}
          <button
            type="button"
            onClick={() => setActiveTab('inclusions')}
            className={`rounded-xl px-4 py-2 text-[13px] inline-flex items-center gap-2 shrink-0 cursor-pointer transition-all ${
              activeTab === 'inclusions'
                ? 'bg-white dark:bg-[#151B2E] border border-[#E2E8F0] dark:border-[#5B46F6] text-[#5B46F6] dark:text-[#818CF8] font-semibold shadow-xs'
                : 'text-[#475569] dark:text-[#94A3B8] hover:bg-slate-50 dark:hover:bg-white/5 font-medium border border-transparent'
            }`}
          >
            <FileText className="w-4 h-4 text-[#5B46F6]" />
            <span>Inclusions & Exclusions</span>
            {(Boolean(inclusionsText.trim()) || Boolean(exclusionsText.trim())) && (
              <span className="w-2 h-2 rounded-full bg-emerald-500 shrink-0" />
            )}
          </button>

          {/* Tab 9: Summary & Pricing */}
          <button
            type="button"
            onClick={() => setActiveTab('summary')}
            className={`rounded-xl px-4 py-2 text-[13px] inline-flex items-center gap-2 shrink-0 cursor-pointer transition-all ${
              activeTab === 'summary'
                ? 'bg-white dark:bg-[#151B2E] border border-[#E2E8F0] dark:border-[#5B46F6] text-[#5B46F6] dark:text-[#818CF8] font-semibold shadow-xs'
                : 'text-[#475569] dark:text-[#94A3B8] hover:bg-slate-50 dark:hover:bg-white/5 font-medium border border-transparent'
            }`}
          >
            <Receipt className="w-4 h-4 text-[#5B46F6]" />
            <span>Summary & Pricing</span>
            {finalQuotationTotal > 0 && <span className="w-2 h-2 rounded-full bg-emerald-500 shrink-0" />}
          </button>
        </div>

        {/* Tab 1: Flight View */}
        {activeTab === 'flight' && (
          <div className="space-y-4 animate-in fade-in text-left">
            <div className={`rounded-xl border px-4 py-3.5 flex items-center justify-between transition-colors ${
              includeFlight
                ? 'bg-[#ECFDF5] dark:bg-[#064E3B]/25 border-[#A7F3D0] dark:border-[#059669]/40'
                : 'bg-[#F8FAFC] dark:bg-[#111629] border-[#E2E8F0] dark:border-[#232C47]'
            }`}>
              <span className="text-[13px] font-semibold text-[#0F172A] dark:text-white">
                Include Flight in Quotation
              </span>
              <button
                type="button"
                onClick={() => setIncludeFlight((prev) => !prev)}
                className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                  includeFlight ? 'bg-[#5B46F6]' : 'bg-slate-300 dark:bg-[#26304D]'
                }`}
              >
                <span
                  className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow-sm ring-0 transition duration-200 ease-in-out ${
                    includeFlight ? 'translate-x-4' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>

            {includeFlight && (
              <div className="p-5 rounded-2xl border border-[#E2E8F0] dark:border-[#232C47] bg-white dark:bg-[#151B2E] space-y-4 shadow-2xs">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[12px] font-semibold text-[#0F172A] dark:text-white mb-1.5">
                      Section Title
                    </label>
                    <input
                      type="text"
                      value={flightSectionTitle}
                      onChange={(e) => setFlightSectionTitle(e.target.value)}
                      className="w-full bg-white dark:bg-[#111629] border border-[#E2E8F0] dark:border-[#26304D] rounded-xl px-3.5 py-2 text-[13px] text-[#0F172A] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#5B46F6]"
                    />
                  </div>
                  <div>
                    <label className="block text-[12px] font-semibold text-[#0F172A] dark:text-white mb-1.5">
                      Amount (₹)
                    </label>
                    <input
                      type="number"
                      min={0}
                      value={flightAmount}
                      onChange={(e) => setFlightAmount(Number(e.target.value) || 0)}
                      className="w-full bg-white dark:bg-[#111629] border border-[#E2E8F0] dark:border-[#26304D] rounded-xl px-3.5 py-2 text-[13px] text-[#0F172A] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#5B46F6]"
                    />
                  </div>
                </div>

                <div className="space-y-3 pt-1">
                  <div className="flex items-center justify-between">
                    <span className="text-[13px] font-bold text-[#0F172A] dark:text-white">
                      Flight Sectors ({flightSectors.length})
                    </span>
                    <button
                      type="button"
                      onClick={handleAddFlightSector}
                      className="bg-[#5B46F6] hover:bg-[#4F46E5] text-white rounded-xl px-3.5 py-1.5 text-[12px] font-semibold inline-flex items-center gap-1.5 cursor-pointer shadow-xs transition-colors"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Add Flight Sector</span>
                    </button>
                  </div>

                  <div className="space-y-3">
                    {flightSectors.map((sector, sIdx) => (
                      <div
                        key={sector.id}
                        className="p-4 bg-[#F8FAFC] dark:bg-[#111629] rounded-xl border border-[#E2E8F0] dark:border-[#232C47] space-y-3"
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2 min-w-0">
                            {(() => {
                              const sMeta = sector.airline
                                ? resolveAirlineBrandMeta(sector.airline, masterAirlines)
                                : null;
                              if (!sMeta?.logoUrl) return null;
                              return (
                                <span className="w-8 h-8 rounded-xl bg-white border border-slate-200/90 p-1 flex items-center justify-center shrink-0 overflow-hidden shadow-2xs">
                                  <img
                                    src={sMeta.logoUrl}
                                    alt={sMeta.name}
                                    onError={(e) => {
                                      e.currentTarget.style.display = 'none';
                                    }}
                                    className="w-full h-full object-contain"
                                  />
                                </span>
                              );
                            })()}
                            <span className="text-[12.5px] font-bold text-[#0F172A] dark:text-white truncate">
                              Sector {sIdx + 1}: {sector.fromSector} → {sector.toSector}
                            </span>
                          </div>
                          <button
                            type="button"
                            onClick={() => handleDeleteFlightSector(sector.id)}
                            className="bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900/50 hover:bg-rose-100 dark:hover:bg-rose-900/60 text-rose-600 dark:text-rose-400 rounded-xl p-1.5 cursor-pointer shadow-2xs transition-colors"
                            title="Delete Sector"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 text-left">
                          <div className="sm:col-span-3">
                            <label className="block text-[11px] font-semibold text-[#64748B] dark:text-[#8E98B8] mb-1">
                              Airline
                            </label>
                            <AirlineSelectCombobox
                              value={sector.airline}
                              onChange={(val) => {
                                setFlightSectors((prev) =>
                                  prev.map((f) => (f.id === sector.id ? { ...f, airline: val } : f))
                                );
                              }}
                              onSelectAirline={(airline) => {
                                setFlightSectors((prev) =>
                                  prev.map((f) =>
                                    f.id === sector.id
                                      ? {
                                          ...f,
                                          airline: airline.name,
                                          airlineCode: airline.iataCode,
                                          flightNumber:
                                            f.flightNumber && f.flightNumber.trim()
                                              ? f.flightNumber
                                              : airline.iataCode
                                                ? `${airline.iataCode}-`
                                                : '',
                                        }
                                      : f
                                  )
                                );
                              }}
                              placeholder="Search airline / IATA (e.g. 6E, EK)..."
                              size="sm"
                              inputClassName="rounded-xl text-[12px]"
                            />
                          </div>

                          <div className="sm:col-span-2">
                            <label className="block text-[11px] font-semibold text-[#64748B] dark:text-[#8E98B8] mb-1">
                              Flight No.
                            </label>
                            <input
                              type="text"
                              value={sector.flightNumber}
                              onChange={(e) => {
                                const val = e.target.value;
                                setFlightSectors((prev) =>
                                  prev.map((f) => (f.id === sector.id ? { ...f, flightNumber: val } : f))
                                );
                              }}
                              placeholder="e.g. 6E-554"
                              className="w-full bg-white dark:bg-[#151B2E] border border-[#E2E8F0] dark:border-[#26304D] rounded-xl px-2.5 py-1.5 text-[12px] text-[#0F172A] dark:text-white"
                            />
                          </div>

                          <div className="sm:col-span-2">
                            <label className="block text-[11px] font-semibold text-[#64748B] dark:text-[#8E98B8] mb-1">
                              From
                            </label>
                            <CitySelectCombobox
                              value={sector.fromSector}
                              onChange={(val) => {
                                setFlightSectors((prev) =>
                                  prev.map((f) => (f.id === sector.id ? { ...f, fromSector: val } : f))
                                );
                              }}
                              displayFormat="city-with-code"
                              placeholder="City or IATA (e.g. BLR)"
                              size="sm"
                              showIcon={false}
                              inputClassName="rounded-xl text-[12px]"
                            />
                          </div>

                          <div className="sm:col-span-2">
                            <label className="block text-[11px] font-semibold text-[#64748B] dark:text-[#8E98B8] mb-1">
                              To
                            </label>
                            <CitySelectCombobox
                              value={sector.toSector}
                              onChange={(val) => {
                                setFlightSectors((prev) =>
                                  prev.map((f) => (f.id === sector.id ? { ...f, toSector: val } : f))
                                );
                              }}
                              destination={customDestination}
                              displayFormat="city-with-code"
                              placeholder="City or IATA (e.g. SXR)"
                              size="sm"
                              showIcon={false}
                              inputClassName="rounded-xl text-[12px]"
                            />
                          </div>

                          <div className="sm:col-span-3">
                            <label className="block text-[11px] font-semibold text-[#64748B] dark:text-[#8E98B8] mb-1">
                              Travel Date
                            </label>
                            <input
                              type="date"
                              value={sector.travelDate}
                              onChange={(e) => {
                                const val = e.target.value;
                                setFlightSectors((prev) =>
                                  prev.map((f) => (f.id === sector.id ? { ...f, travelDate: val } : f))
                                );
                              }}
                              className="w-full bg-white dark:bg-[#151B2E] border border-[#E2E8F0] dark:border-[#26304D] rounded-xl px-2.5 py-1.5 text-[12px] text-[#0F172A] dark:text-white"
                            />
                          </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 text-left">
                          <div>
                            <label className="block text-[11px] font-semibold text-[#64748B] dark:text-[#8E98B8] mb-1">
                              Departure Time
                            </label>
                            <input
                              type="text"
                              value={sector.departureTime}
                              onChange={(e) => {
                                const val = e.target.value;
                                setFlightSectors((prev) =>
                                  prev.map((f) => (f.id === sector.id ? { ...f, departureTime: val } : f))
                                );
                              }}
                              placeholder="06:15 AM"
                              className="w-full bg-white dark:bg-[#151B2E] border border-[#E2E8F0] dark:border-[#26304D] rounded-xl px-2.5 py-1.5 text-[12px] text-[#0F172A] dark:text-white"
                            />
                          </div>
                          <div>
                            <label className="block text-[11px] font-semibold text-[#64748B] dark:text-[#8E98B8] mb-1">
                              Arrival Time
                            </label>
                            <input
                              type="text"
                              value={sector.arrivalTime}
                              onChange={(e) => {
                                const val = e.target.value;
                                setFlightSectors((prev) =>
                                  prev.map((f) => (f.id === sector.id ? { ...f, arrivalTime: val } : f))
                                );
                              }}
                              placeholder="11:30 AM"
                              className="w-full bg-white dark:bg-[#151B2E] border border-[#E2E8F0] dark:border-[#26304D] rounded-xl px-2.5 py-1.5 text-[12px] text-[#0F172A] dark:text-white"
                            />
                          </div>
                          <div>
                            <label className="block text-[11px] font-semibold text-[#64748B] dark:text-[#8E98B8] mb-1">
                              Cabin Class
                            </label>
                            <input
                              type="text"
                              value={sector.cabinClass}
                              onChange={(e) => {
                                const val = e.target.value;
                                setFlightSectors((prev) =>
                                  prev.map((f) => (f.id === sector.id ? { ...f, cabinClass: val } : f))
                                );
                              }}
                              placeholder="Economy / Business"
                              className="w-full bg-white dark:bg-[#151B2E] border border-[#E2E8F0] dark:border-[#26304D] rounded-xl px-2.5 py-1.5 text-[12px] text-[#0F172A] dark:text-white"
                            />
                          </div>
                          <div>
                            <label className="block text-[11px] font-semibold text-[#64748B] dark:text-[#8E98B8] mb-1">
                              Baggage
                            </label>
                            <input
                              type="text"
                              value={sector.baggageAllowance || ''}
                              onChange={(e) => {
                                const val = e.target.value;
                                setFlightSectors((prev) =>
                                  prev.map((f) =>
                                    f.id === sector.id ? { ...f, baggageAllowance: val } : f
                                  )
                                );
                              }}
                              placeholder="15 kg + 7 kg Cabin"
                              className="w-full bg-white dark:bg-[#151B2E] border border-[#E2E8F0] dark:border-[#26304D] rounded-xl px-2.5 py-1.5 text-[12px] text-[#0F172A] dark:text-white"
                            />
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Tab 2: Hotel * View */}
        {activeTab === 'hotel' && (
          <div className="space-y-4 animate-in fade-in">
            {/* Top Toggle Strip */}
            <div className="rounded-xl bg-[#ECFDF5] dark:bg-[#064E3B]/25 border border-[#A7F3D0] dark:border-[#059669]/40 px-4 py-3 flex items-center justify-between gap-3">
              <span className="text-[13px] font-semibold text-[#0F172A] dark:text-white">
                Include Hotel in Quotation
              </span>
              <button
                type="button"
                onClick={() => setIncludeHotel((prev) => !prev)}
                className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                  includeHotel ? 'bg-[#5B46F6]' : 'bg-slate-300 dark:bg-[#26304D]'
                }`}
              >
                <span
                  className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow-sm ring-0 transition duration-200 ease-in-out ${
                    includeHotel ? 'translate-x-4' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>

            {/* AI Hotel Suggestion Bar */}
            <div className="rounded-xl bg-[#EFF6FF] dark:bg-[#172554]/50 border border-[#DBEAFE] dark:border-[#1E3A8A] px-4 py-2.5 flex flex-wrap items-center justify-between gap-3">
              <span className="text-[13px] text-[#334155] dark:text-[#CBD5E1]">
                AI can suggest real hotels for your itinerary cities
              </span>

              <div className="flex items-center gap-2">
                <select
                  value={starFilter}
                  onChange={(e) => setStarFilter(e.target.value)}
                  className="bg-white dark:bg-[#111629] border border-[#BFDBFE] dark:border-[#26304D] rounded-lg px-2.5 py-1 text-[12px] text-[#0F172A] dark:text-white focus:outline-none"
                >
                  <option value="Any ★">Any ★</option>
                  <option value="3 ★">3 ★</option>
                  <option value="4 ★">4 ★</option>
                  <option value="5 ★">5 ★</option>
                </select>

                <select
                  value={ratingFilter}
                  onChange={(e) => setRatingFilter(e.target.value)}
                  className="bg-white dark:bg-[#111629] border border-[#BFDBFE] dark:border-[#26304D] rounded-lg px-2.5 py-1 text-[12px] text-[#0F172A] dark:text-white focus:outline-none"
                >
                  <option value=">3 Rating">&gt;3 Rating</option>
                  <option value=">4 Rating">&gt;4 Rating</option>
                  <option value=">4.5 Rating">&gt;4.5 Rating</option>
                </select>

                <button
                  type="button"
                  onClick={handleAISuggestHotels}
                  className="bg-gradient-to-r from-[#5B46F6] to-[#7C3AED] hover:from-[#4F46E5] hover:to-[#6D28D9] text-white rounded-full px-4 py-1.5 text-[12.5px] font-semibold inline-flex items-center gap-1.5 cursor-pointer shadow-xs transition-all"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Suggest Hotels</span>
                </button>
              </div>
            </div>

            {/* Section Title & Amount */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-[12px] font-semibold text-[#0F172A] dark:text-white mb-1.5">
                  Section Title
                </label>
                <input
                  type="text"
                  value={hotelSectionTitle}
                  onChange={(e) => setHotelSectionTitle(e.target.value)}
                  className="w-full bg-white dark:bg-[#111629] border border-[#E2E8F0] dark:border-[#26304D] rounded-xl px-3.5 py-2 text-[13px] text-[#0F172A] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#5B46F6]"
                />
              </div>

              <div>
                <label className="block text-[12px] font-semibold text-[#0F172A] dark:text-white mb-1.5">
                  Amount
                </label>
                <input
                  type="number"
                  min={0}
                  value={hotelAmount}
                  onChange={(e) => setHotelAmount(Number(e.target.value) || 0)}
                  className="w-full bg-white dark:bg-[#111629] border border-[#E2E8F0] dark:border-[#26304D] rounded-xl px-3.5 py-2 text-[13px] text-[#0F172A] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#5B46F6]"
                />
              </div>
            </div>

            {/* Description Editor */}
            <div className="space-y-1.5">
              <label className="block text-[12px] font-semibold text-[#0F172A] dark:text-white">
                Description
              </label>

              <div className="border border-[#E2E8F0] dark:border-[#232C47] rounded-xl overflow-hidden bg-white dark:bg-[#111629]">
                {renderCompactToolbar()}
                <textarea
                  rows={3}
                  value={hotelDescription}
                  onChange={(e) => setHotelDescription(e.target.value)}
                  placeholder="Enter hotel description or notes..."
                  className="w-full p-3 text-[13px] bg-transparent text-[#0F172A] dark:text-white placeholder:text-[#94A3B8] focus:outline-none resize-y"
                />
              </div>
            </div>

            {/* Hotel Options List */}
            <div className="space-y-5">
              {hotelOptions.map((opt, optIdx) => (
                <div
                  key={opt.id}
                  className="rounded-2xl border border-[#E2E8F0] dark:border-[#232C47] overflow-hidden bg-white dark:bg-[#151B2E] shadow-2xs"
                >
                  <div className="bg-[#2563EB] px-5 py-2.5 text-white font-semibold text-[13.5px] flex items-center justify-between">
                    <span>{optIdx === 0 ? 'Default Hotel Option' : `Hotel Option ${optIdx + 1}`}</span>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleAddHotelToOption(opt.id)}
                        className="bg-white/20 hover:bg-white/30 text-white rounded-lg px-3 py-1 text-[12px] font-semibold inline-flex items-center gap-1 cursor-pointer transition-colors shadow-2xs"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>Add Hotel</span>
                      </button>
                      {optIdx > 0 && (
                        <button
                          type="button"
                          onClick={() =>
                            setHotelOptions((prev) => prev.filter((o) => o.id !== opt.id))
                          }
                          className="text-white/80 hover:text-white cursor-pointer ml-1"
                          title="Remove Option"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="p-5 space-y-4">
                    <div className="max-w-[460px]">
                      <label className="block text-[12px] font-semibold text-[#0F172A] dark:text-white mb-1">
                        Option Title *
                      </label>
                      <input
                        type="text"
                        value={opt.title}
                        onChange={(e) => {
                          const val = e.target.value;
                          setHotelOptions((prev) =>
                            prev.map((o) => (o.id === opt.id ? { ...o, title: val } : o))
                          );
                        }}
                        className="w-full bg-white dark:bg-[#111629] border border-[#E2E8F0] dark:border-[#26304D] rounded-xl px-3 py-1.5 text-[13px] text-[#0F172A] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#5B46F6]"
                        required
                      />
                      <span className="text-[11px] text-[#64748B] dark:text-[#8E98B8] mt-1 block">
                        This will be shown to customer
                      </span>
                    </div>

                    <div className="flex items-center justify-between pt-1">
                      <h4 className="text-[13px] font-bold text-[#0F172A] dark:text-white">
                        Hotels for {opt.title} ({opt.hotels.length}):
                      </h4>
                      <button
                        type="button"
                        onClick={() => handleAddHotelToOption(opt.id)}
                        className="text-[#5B46F6] hover:text-[#4F46E5] text-[12px] font-semibold inline-flex items-center gap-1 cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>Add Another Hotel</span>
                      </button>
                    </div>

                    <div className="space-y-4">
                      {opt.hotels.map((h, hIdx) => (
                        <div
                          key={hIdx}
                          className="bg-[#F8FAFC] dark:bg-[#111629] rounded-xl border border-[#E2E8F0] dark:border-[#232C47] p-4 space-y-3.5 text-left"
                        >
                          {/* Row Header with Delete button */}
                          <div className="flex items-center justify-between pb-2 border-b border-[#E2E8F0] dark:border-[#232C47]">
                            <span className="text-[12.5px] font-bold text-[#0F172A] dark:text-white">
                              Hotel #{hIdx + 1} {h.hotelName ? `· ${h.hotelName}` : ''}
                            </span>
                            <button
                              type="button"
                              onClick={() => handleDeleteHotelFromOption(opt.id, hIdx)}
                              className="bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900/50 hover:bg-rose-100 dark:hover:bg-rose-900/60 text-rose-600 dark:text-rose-400 rounded-xl p-1.5 cursor-pointer shadow-2xs transition-colors"
                              title="Delete Hotel"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>

                          {/* Phase 82: Top Row (Hotel Name Combobox + Quick-Add Button + Pencil Edit Button + Refundable Controls + Right-Side Meta/Image Box) */}
                          <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 items-start">
                            {/* Left 8 Cols: Hotel Combobox + Quick Add + Pencil + City + Refundable Strip */}
                            <div className="lg:col-span-8 space-y-2.5">
                              <div className="flex items-center gap-2">
                                {/* Viewport-Aware Master Hotel Combobox */}
                                <div className="flex-1 min-w-0">
                                  <label className="block text-[11.5px] font-semibold text-[#0F172A] dark:text-white mb-1">
                                    Hotel Name *
                                  </label>
                                  <HotelSelectCombobox
                                    value={h.hotelName}
                                    city={h.city}
                                    destination={customDestination}
                                    placeholder={`Select hotel in ${h.city || customDestination || 'City'}...`}
                                    size="sm"
                                    inputClassName="rounded-xl text-[12.5px] py-2"
                                    onChange={(val) => {
                                      setHotelOptions((prev) =>
                                        prev.map((o) => {
                                          if (o.id !== opt.id) return o;
                                          const updated = [...o.hotels];
                                          updated[hIdx] = {
                                            ...updated[hIdx],
                                            hotelName: val,
                                          };
                                          return { ...o, hotels: updated };
                                        })
                                      );
                                    }}
                                    onSelectHotel={(hotel, resolvedImage) => {
                                      const starNum = Number(hotel.starCategory || hotel.rating || 3);
                                      const starCat = `${starNum} Star`;
                                      setHotelOptions((prev) =>
                                        prev.map((o) => {
                                          if (o.id !== opt.id) return o;
                                          const updated = [...o.hotels];
                                          updated[hIdx] = {
                                            ...updated[hIdx],
                                            hotelName: hotel.name,
                                            city: hotel.city || updated[hIdx].city,
                                            starRating: starNum,
                                            starCategory: starCat,
                                            ratingScore: hotel.rating || 4.3,
                                            imageUrl: resolvedImage || hotel.imageUrl,
                                            address: hotel.address || updated[hIdx].address,
                                            roomType:
                                              hotel.roomTypes?.[0] ||
                                              updated[hIdx].roomType ||
                                              'Deluxe Room',
                                            mealPlan:
                                              hotel.mealPlans?.[0] ||
                                              updated[hIdx].mealPlan ||
                                              'Breakfast Only (CP)',
                                          };
                                          return { ...o, hotels: updated };
                                        })
                                      );
                                    }}
                                    onOpenFullAddModal={() =>
                                      handleOpenQuickAddHotelModal(
                                        opt.id,
                                        hIdx,
                                        h.city || customDestination || 'City'
                                      )
                                    }
                                  />
                                </div>

                                {/* Quick-Add '+' button */}
                                <div className="pt-5">
                                  <button
                                    type="button"
                                    onClick={() =>
                                      handleOpenQuickAddHotelModal(opt.id, hIdx, h.city || 'Srinagar')
                                    }
                                    className="w-9 h-9 rounded-xl border border-[#E2E8F0] dark:border-[#232C47] bg-white dark:bg-[#151B2E] hover:border-[#5B46F6] hover:bg-[#EEF2FF] dark:hover:bg-indigo-950/40 text-[#0F172A] dark:text-white inline-flex items-center justify-center shrink-0 cursor-pointer transition-colors shadow-2xs"
                                    title={`Add new hotel to ${h.city || 'City'} & select`}
                                  >
                                    <Plus className="w-4 h-4 text-[#5B46F6]" />
                                  </button>
                                </div>

                                {/* Edit 'Pencil' button */}
                                <div className="pt-5">
                                  <button
                                    type="button"
                                    onClick={() => handleOpenEditHotelModal(opt.id, hIdx)}
                                    className="w-9 h-9 rounded-xl border border-[#E2E8F0] dark:border-[#232C47] bg-white dark:bg-[#151B2E] hover:border-[#5B46F6] hover:bg-[#EEF2FF] dark:hover:bg-indigo-950/40 text-[#0F172A] dark:text-white inline-flex items-center justify-center shrink-0 cursor-pointer transition-colors shadow-2xs"
                                    title="Edit hotel details & photo"
                                  >
                                    <Pencil className="w-3.5 h-3.5 text-[#64748B] dark:text-[#8E98B8]" />
                                  </button>
                                </div>

                                {/* City / Location */}
                                <div className="w-44 sm:w-52">
                                  <label className="block text-[11.5px] font-semibold text-[#0F172A] dark:text-white mb-1">
                                    City / Location *
                                  </label>
                                  <CitySelectCombobox
                                    value={h.city}
                                    onChange={(val) => {
                                      setHotelOptions((prev) =>
                                        prev.map((o) => {
                                          if (o.id !== opt.id) return o;
                                          const updated = [...o.hotels];
                                          const current = updated[hIdx];
                                          updated[hIdx] = { ...current, city: val };
                                          if (!String(current.hotelName || '').trim() && val.trim()) {
                                            const defMatch = searchMasterHotels(masterHotels, {
                                              city: val,
                                              destination: customDestination,
                                              defaultOnly: true,
                                              limit: 1,
                                            })[0];
                                            if (defMatch) {
                                              const starNum = Number(
                                                defMatch.starCategory || defMatch.rating || 3
                                              );
                                              updated[hIdx] = {
                                                ...updated[hIdx],
                                                hotelName: defMatch.name,
                                                starRating: starNum,
                                                starCategory: `${starNum} Star`,
                                                ratingScore: defMatch.rating || 4.3,
                                                imageUrl:
                                                  defMatch.imageUrl ||
                                                  resolveHospitalityFallbackImage({
                                                    hotelName: defMatch.name,
                                                    city: defMatch.city,
                                                    destination: defMatch.destination,
                                                    starCategory: starNum,
                                                  }),
                                                roomType:
                                                  defMatch.roomTypes?.[0] ||
                                                  current.roomType ||
                                                  'Deluxe Room',
                                                mealPlan:
                                                  defMatch.mealPlans?.[0] ||
                                                  current.mealPlan ||
                                                  'Breakfast Only (CP)',
                                              };
                                            }
                                          }
                                          return { ...o, hotels: updated };
                                        })
                                      );
                                    }}
                                    destination={customDestination}
                                    placeholder="Search city..."
                                    size="sm"
                                    inputClassName="rounded-xl text-[12.5px]"
                                  />
                                </div>
                              </div>

                              {/* Cancellation Policy Strip */}
                              <div className="flex flex-wrap items-center gap-4 pt-1 text-[12px]">
                                <label className="inline-flex items-center gap-1.5 cursor-pointer text-rose-600 dark:text-rose-400 font-medium">
                                  <input
                                    type="checkbox"
                                    checked={h.isNonRefundable}
                                    onChange={(e) => {
                                      const checked = e.target.checked;
                                      setHotelOptions((prev) =>
                                        prev.map((o) => {
                                          if (o.id !== opt.id) return o;
                                          const updated = [...o.hotels];
                                          updated[hIdx].isNonRefundable = checked;
                                          if (checked) updated[hIdx].isRefundable = false;
                                          return { ...o, hotels: updated };
                                        })
                                      );
                                    }}
                                    className="rounded border-[#E2E8F0] text-rose-600 focus:ring-rose-500"
                                  />
                                  <span>Non-Refundable</span>
                                </label>

                                <label className="inline-flex items-center gap-1.5 cursor-pointer text-emerald-600 dark:text-emerald-400 font-medium">
                                  <input
                                    type="checkbox"
                                    checked={h.isRefundable}
                                    onChange={(e) => {
                                      const checked = e.target.checked;
                                      setHotelOptions((prev) =>
                                        prev.map((o) => {
                                          if (o.id !== opt.id) return o;
                                          const updated = [...o.hotels];
                                          updated[hIdx].isRefundable = checked;
                                          if (checked) updated[hIdx].isNonRefundable = false;
                                          return { ...o, hotels: updated };
                                        })
                                      );
                                    }}
                                    className="rounded border-[#E2E8F0] text-emerald-600 focus:ring-emerald-500"
                                  />
                                  <span>Refundable</span>
                                </label>

                                {h.isRefundable && (
                                  <div className="flex items-center gap-1.5 animate-in fade-in">
                                    <span className="text-[11.5px] text-[#64748B] dark:text-[#8E98B8]">
                                      Refundable before:
                                    </span>
                                    <input
                                      type="date"
                                      value={h.refundableBefore}
                                      onChange={(e) => {
                                        const val = e.target.value;
                                        setHotelOptions((prev) =>
                                          prev.map((o) => {
                                            if (o.id !== opt.id) return o;
                                            const updated = [...o.hotels];
                                            updated[hIdx].refundableBefore = val;
                                            return { ...o, hotels: updated };
                                          })
                                        );
                                      }}
                                      className="bg-white dark:bg-[#151B2E] border border-[#E2E8F0] dark:border-[#26304D] rounded-lg px-2 py-1 text-[11px] text-[#0F172A] dark:text-white"
                                    />
                                  </div>
                                )}
                              </div>
                            </div>

                            {/* Right 4 Cols: Hotel Meta & Image Box */}
                            <div className="lg:col-span-4 bg-white dark:bg-[#151B2E] border border-[#E2E8F0] dark:border-[#232C47] rounded-xl p-3 flex items-center gap-3 shadow-2xs">
                              <div className="w-16 h-16 rounded-2xl bg-[#F1F5F9] dark:bg-[#111629] border border-[#E2E8F0] dark:border-[#232C47] flex items-center justify-center overflow-hidden shrink-0">
                                {(() => {
                                  const displayThumb =
                                    h.imageUrl ||
                                    (h.hotelName || h.city
                                      ? resolveHospitalityFallbackImage({
                                          hotelName: h.hotelName,
                                          city: h.city,
                                          destination: customDestination,
                                          starCategory: h.starRating,
                                        })
                                      : '');
                                  return displayThumb ? (
                                    <img
                                      src={resolveCrmImageUrl(displayThumb) || displayThumb}
                                      alt={h.hotelName || h.city || 'Hotel'}
                                      onError={(e) => handleImageFallbackError(e)}
                                      className="w-full h-full object-cover"
                                    />
                                  ) : (
                                    <Hotel className="w-6 h-6 text-[#94A3B8]" />
                                  );
                                })()}
                              </div>
                              <div className="text-[12px] space-y-0.5 min-w-0">
                                <div className="font-semibold text-[#0F172A] dark:text-white truncate">
                                  City: {h.city || 'Not set'}
                                </div>
                                <div className="text-amber-500 font-medium flex items-center gap-1">
                                  <span>⭐ {h.starCategory || `${h.starRating || 3} Star`}</span>
                                  <span className="text-[#64748B] dark:text-[#8E98B8]">
                                    · {h.ratingScore || 4.5}/5
                                  </span>
                                </div>
                                <div className="text-[11px] text-[#94A3B8] truncate">
                                  {h.imageUrl ? 'Master Image' : 'No image. Use ✎ to add.'}
                                </div>
                              </div>
                            </div>
                          </div>

                          {/* Full-Width Remark Input */}
                          <div>
                            <input
                              type="text"
                              value={h.remark}
                              onChange={(e) => {
                                const val = e.target.value;
                                setHotelOptions((prev) =>
                                  prev.map((o) => {
                                    if (o.id !== opt.id) return o;
                                    const updatedHotels = [...o.hotels];
                                    updatedHotels[hIdx].remark = val;
                                    return { ...o, hotels: updatedHotels };
                                  })
                                );
                              }}
                              placeholder="Remark e.g. 1 additional bed, flower arrangement"
                              className="w-full bg-white dark:bg-[#151B2E] border border-[#E2E8F0] dark:border-[#26304D] rounded-xl px-3 py-1.5 text-[12px] text-[#0F172A] dark:text-white placeholder:text-[#94A3B8] focus:outline-none focus:ring-2 focus:ring-[#5B46F6]"
                            />
                          </div>

                          {/* 6-Column Bottom Row (Stay Schedule & Selection) */}
                          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
                            <div>
                              <label className="block text-[11px] font-semibold text-[#64748B] dark:text-[#8E98B8] mb-1">
                                Check-In *
                              </label>
                              <input
                                type="date"
                                value={h.checkIn}
                                onChange={(e) => {
                                  const val = e.target.value;
                                  setHotelOptions((prev) =>
                                    prev.map((o) => {
                                      if (o.id !== opt.id) return o;
                                      const updatedHotels = [...o.hotels];
                                      updatedHotels[hIdx].checkIn = val;
                                      return { ...o, hotels: updatedHotels };
                                    })
                                  );
                                }}
                                className="w-full bg-white dark:bg-[#151B2E] border border-[#E2E8F0] dark:border-[#26304D] rounded-xl px-2 py-1.5 text-[11.5px] text-[#0F172A] dark:text-white"
                              />
                            </div>

                            <div>
                              <label className="block text-[11px] font-semibold text-[#64748B] dark:text-[#8E98B8] mb-1">
                                Time
                              </label>
                              <input
                                type="text"
                                value={h.checkInTime}
                                onChange={(e) => {
                                  const val = e.target.value;
                                  setHotelOptions((prev) =>
                                    prev.map((o) => {
                                      if (o.id !== opt.id) return o;
                                      const updatedHotels = [...o.hotels];
                                      updatedHotels[hIdx].checkInTime = val;
                                      return { ...o, hotels: updatedHotels };
                                    })
                                  );
                                }}
                                placeholder="02:00 PM"
                                className="w-full bg-white dark:bg-[#151B2E] border border-[#E2E8F0] dark:border-[#26304D] rounded-xl px-2 py-1.5 text-[11.5px] text-[#0F172A] dark:text-white"
                              />
                            </div>

                            <div>
                              <label className="block text-[11px] font-semibold text-[#64748B] dark:text-[#8E98B8] mb-1">
                                Check-Out *
                              </label>
                              <input
                                type="date"
                                value={h.checkOut}
                                onChange={(e) => {
                                  const val = e.target.value;
                                  setHotelOptions((prev) =>
                                    prev.map((o) => {
                                      if (o.id !== opt.id) return o;
                                      const updatedHotels = [...o.hotels];
                                      updatedHotels[hIdx].checkOut = val;
                                      return { ...o, hotels: updatedHotels };
                                    })
                                  );
                                }}
                                className="w-full bg-white dark:bg-[#151B2E] border border-[#E2E8F0] dark:border-[#26304D] rounded-xl px-2 py-1.5 text-[11.5px] text-[#0F172A] dark:text-white"
                              />
                            </div>

                            <div>
                              <label className="block text-[11px] font-semibold text-[#64748B] dark:text-[#8E98B8] mb-1">
                                Time
                              </label>
                              <input
                                type="text"
                                value={h.checkOutTime}
                                onChange={(e) => {
                                  const val = e.target.value;
                                  setHotelOptions((prev) =>
                                    prev.map((o) => {
                                      if (o.id !== opt.id) return o;
                                      const updatedHotels = [...o.hotels];
                                      updatedHotels[hIdx].checkOutTime = val;
                                      return { ...o, hotels: updatedHotels };
                                    })
                                  );
                                }}
                                placeholder="12:00 PM"
                                className="w-full bg-white dark:bg-[#151B2E] border border-[#E2E8F0] dark:border-[#26304D] rounded-xl px-2 py-1.5 text-[11.5px] text-[#0F172A] dark:text-white"
                              />
                            </div>

                            <div>
                              <label className="block text-[11px] font-semibold text-[#64748B] dark:text-[#8E98B8] mb-1">
                                Room Type *
                              </label>
                              <select
                                value={h.roomType}
                                onChange={(e) => {
                                  const val = e.target.value;
                                  setHotelOptions((prev) =>
                                    prev.map((o) => {
                                      if (o.id !== opt.id) return o;
                                      const updatedHotels = [...o.hotels];
                                      updatedHotels[hIdx].roomType = val;
                                      return { ...o, hotels: updatedHotels };
                                    })
                                  );
                                }}
                                className="w-full bg-white dark:bg-[#151B2E] border border-[#E2E8F0] dark:border-[#26304D] rounded-xl px-2.5 py-1.5 text-[12px] text-[#0F172A] dark:text-white focus:outline-none"
                              >
                                {(() => {
                                  const rawName = h.hotelName.replace(/\s*\(\d+\s*Star\)/i, '').trim();
                                  const matchedMaster = masterHotels.find(
                                    (mh) =>
                                      mh.name.toLowerCase() === rawName.toLowerCase() ||
                                      mh.name.toLowerCase() === h.hotelName.toLowerCase()
                                  );
                                  const options = Array.from(
                                    new Set(
                                      [
                                        'Standard',
                                        'Deluxe Room',
                                        'Super Deluxe',
                                        'Suite',
                                        'Family Cottage',
                                        ...(matchedMaster?.roomTypes || []),
                                        h.roomType,
                                      ].filter(Boolean)
                                    )
                                  );
                                  return options.map((rt) => (
                                    <option key={rt} value={rt}>
                                      {rt}
                                    </option>
                                  ));
                                })()}
                              </select>
                            </div>

                            <div>
                              <label className="block text-[11px] font-semibold text-[#64748B] dark:text-[#8E98B8] mb-1">
                                Meal Plan
                              </label>
                              <select
                                value={h.mealPlan}
                                onChange={(e) => {
                                  const val = e.target.value;
                                  setHotelOptions((prev) =>
                                    prev.map((o) => {
                                      if (o.id !== opt.id) return o;
                                      const updatedHotels = [...o.hotels];
                                      updatedHotels[hIdx].mealPlan = val;
                                      return { ...o, hotels: updatedHotels };
                                    })
                                  );
                                }}
                                className="w-full bg-white dark:bg-[#151B2E] border border-[#E2E8F0] dark:border-[#26304D] rounded-xl px-2 py-1.5 text-[11.5px] text-[#0F172A] dark:text-white focus:outline-none"
                              >
                                <option value="Breakfast Only (CP)">Breakfast Only (CP)</option>
                                <option value="Breakfast & Dinner (MAP)">Breakfast & Dinner (MAP)</option>
                                <option value="All Meals (AP)">All Meals (AP)</option>
                                <option value="Room Only (EP)">Room Only (EP)</option>
                              </select>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              ))}

              {/* Multiple Hotel Options Bar */}
              <div className="pt-2 flex flex-wrap items-center gap-3">
                <div className="flex items-center gap-1.5">
                  <Layers className="w-4 h-4 text-[#5B46F6]" />
                  <span className="font-bold text-[13.5px] text-[#0F172A] dark:text-white">
                    Hotel Options
                  </span>
                </div>
                <span className="text-[12px] text-[#64748B] dark:text-[#8E98B8]">
                  (Provide multiple hotel combinations for customer to choose)
                </span>
                <button
                  type="button"
                  onClick={handleAddHotelOption}
                  className="bg-[#5B46F6] hover:bg-[#4F46E5] text-white rounded-full px-4 py-1.5 text-[12.5px] font-semibold inline-flex items-center gap-1.5 cursor-pointer shadow-xs ml-auto transition-colors"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Hotel Option</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Tab 3: Sightseeing * View */}
        {activeTab === 'sightseeing' && (
          <div className="space-y-5 animate-in fade-in text-left">
            {/* Top Toggle Strip */}
            <div className="rounded-xl bg-[#ECFDF5] dark:bg-[#064E3B]/25 border border-[#A7F3D0] dark:border-[#059669]/40 px-4 py-3 flex items-center justify-between gap-3">
              <span className="text-[13px] font-semibold text-[#0F172A] dark:text-white">
                Include Sightseeing in Quotation
              </span>
              <button
                type="button"
                onClick={() => setIncludeSightseeing((prev) => !prev)}
                className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                  includeSightseeing ? 'bg-[#5B46F6]' : 'bg-slate-300 dark:bg-[#26304D]'
                }`}
              >
                <span
                  className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow-sm ring-0 transition duration-200 ease-in-out ${
                    includeSightseeing ? 'translate-x-4' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>

            {/* AI Activity Bar */}
            <div className="rounded-xl bg-[#EFF6FF] dark:bg-[#172554]/50 border border-[#DBEAFE] dark:border-[#1E3A8A] px-4 py-2.5 flex flex-wrap items-center justify-between gap-3">
              <div className="text-[13px] text-[#334155] dark:text-[#CBD5E1]">
                AI enabled | Credits this month:{' '}
                <strong className="font-bold text-[#0F172A] dark:text-white">0 / 10</strong>{' '}
                remaining
              </div>

              <button
                type="button"
                onClick={handleAISuggestActivities}
                className="bg-gradient-to-r from-[#5B46F6] to-[#7C3AED] hover:from-[#4F46E5] hover:to-[#6D28D9] text-white rounded-full px-4 py-1.5 text-[12.5px] font-semibold inline-flex items-center gap-1.5 shadow-xs cursor-pointer transition-all"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <MapPin className="w-3.5 h-3.5" />
                <span>Suggest Activities</span>
              </button>
            </div>

            {/* Section Title & Amount Row */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-[12px] font-semibold text-[#0F172A] dark:text-white mb-1.5">
                  Section Title
                </label>
                <input
                  type="text"
                  value={sightseeingSectionTitle}
                  onChange={(e) => setSightseeingSectionTitle(e.target.value)}
                  className="w-full bg-white dark:bg-[#111629] border border-[#E2E8F0] dark:border-[#26304D] rounded-xl px-3.5 py-2 text-[13px] text-[#0F172A] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#5B46F6]"
                />
              </div>

              <div>
                <label className="block text-[12px] font-semibold text-[#0F172A] dark:text-white mb-1.5">
                  Amount
                </label>
                <input
                  type="number"
                  min={0}
                  value={sightseeingAmount}
                  onChange={(e) => setSightseeingAmount(Number(e.target.value) || 0)}
                  className="w-full bg-white dark:bg-[#111629] border border-[#E2E8F0] dark:border-[#26304D] rounded-xl px-3.5 py-2 text-[13px] text-[#0F172A] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#5B46F6]"
                />
              </div>
            </div>

            {/* Section Rich Text Description Editor */}
            <div className="space-y-1.5">
              <label className="block text-[12px] font-semibold text-[#0F172A] dark:text-white">
                Description
              </label>

              <div className="border border-[#E2E8F0] dark:border-[#232C47] rounded-xl overflow-hidden bg-white dark:bg-[#111629]">
                {renderCompactToolbar()}
                <textarea
                  rows={2}
                  value={sightseeingDescription}
                  onChange={(e) => setSightseeingDescription(e.target.value)}
                  placeholder="Enter general sightseeing description or notes..."
                  className="w-full p-3 text-[13px] bg-transparent text-[#0F172A] dark:text-white placeholder:text-[#94A3B8] focus:outline-none resize-y"
                />
              </div>
            </div>

            {/* Top Bar with Prominent + Add Day button */}
            <div className="flex items-center justify-between pt-1">
              <span className="text-[13.5px] font-bold text-[#0F172A] dark:text-white">
                Day-by-Day Itinerary ({itineraryDays.length} Days)
              </span>
              <button
                type="button"
                onClick={handleAddDay}
                className="bg-[#5B46F6] hover:bg-[#4F46E5] text-white rounded-xl px-4 py-2 text-[12.5px] font-semibold inline-flex items-center gap-1.5 cursor-pointer shadow-xs transition-colors"
              >
                <Plus className="w-4 h-4" />
                <span>Add Day</span>
              </button>
            </div>

            {/* Day-by-Day Itinerary Cards */}
            <div className="space-y-4">
              {itineraryDays.map((day) => (
                <div
                  key={day.dayNumber}
                  className="rounded-2xl border border-[#BAE6FD] dark:border-[#1E3A8A] bg-[#F0F9FF]/50 dark:bg-[#111629] p-4.5 space-y-4 shadow-2xs text-left"
                >
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5 text-[13.5px] font-bold text-[#0F172A] dark:text-white flex-1 mr-2">
                      {(() => {
                        const dayCityName = day.city ?? getDayCity(day);
                        const dayDestFallback =
                          (day.destination && day.destination !== customDestination
                            ? resolvePrimaryCoverForDest(day.destination)
                            : '') ||
                          resolveCrmImageUrl(coverImageUrl) ||
                          resolvePrimaryCoverForDest(customDestination) ||
                          resolveSightseeingDestinationImageUrl(
                            day.destination || customDestination,
                            masterDestinations,
                            pdfCoverPhotos
                          );
                        const dayCirclePhoto = resolveItineraryActivityPhoto({
                          activityName: day.activities?.[0]?.activityName || day.title,
                          dayTitle: day.title,
                          city: dayCityName,
                          destination: day.destination || customDestination,
                          explicitImageUrl: day.imageUrl || day.activities?.[0]?.imageUrl,
                          masterSightseeing,
                          masterDestinations,
                          pdfCoverPhotos,
                          fallbackDestinationImageUrl: dayDestFallback,
                        });
                        return (
                          <div className="w-11 h-11 rounded-full p-0.5 ring-2 ring-[#1D63B8] bg-white dark:bg-[#151B2E] shadow-2xs shrink-0 overflow-hidden">
                            <img
                              src={resolveCrmImageUrl(dayCirclePhoto) || dayDestFallback}
                              alt={day.title || `Day ${day.dayNumber}`}
                              loading="lazy"
                              onError={(e) => handleImageFallbackError(e, dayDestFallback)}
                              className="rounded-full object-cover w-full h-full"
                            />
                          </div>
                        );
                      })()}
                      <Calendar className="w-4 h-4 text-[#0284C7] shrink-0" />
                      <input
                        type="text"
                        value={day.title}
                        onChange={(e) => {
                          const val = e.target.value;
                          setItineraryDays((prev) =>
                            prev.map((d) => (d.dayNumber === day.dayNumber ? { ...d, title: val } : d))
                          );
                        }}
                        placeholder="Type day title, e.g., Day 1: Arrival in Srinagar & Dal Lake Shikara"
                        className="w-full bg-white dark:bg-[#151B2E] border border-[#BAE6FD] dark:border-[#1E3A8A] rounded-xl px-3 py-1.5 text-[13px] font-bold text-[#0F172A] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#0284C7]"
                      />
                      <CitySelectCombobox
                        value={day.city ?? getDayCity(day)}
                        onChange={(val) => {
                          setItineraryDays((prev) =>
                            prev.map((d) =>
                              d.dayNumber === day.dayNumber ? { ...d, city: val } : d
                            )
                          );
                        }}
                        destination={customDestination}
                        placeholder="Day city..."
                        size="sm"
                        className="w-40 sm:w-44 shrink-0"
                        inputClassName="rounded-xl border-[#BAE6FD] dark:border-[#1E3A8A] font-medium text-[12px]"
                      />
                    </div>

                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      <SightseeingSelectCombobox
                        city={day.city ?? getDayCity(day)}
                        destination={customDestination}
                        placeholder={`Add from Master Sightseeing (${day.city ?? getDayCity(day)})...`}
                        size="sm"
                        clearOnSelect
                        className="w-60 sm:w-72"
                        inputClassName="rounded-xl border-[#BAE6FD] dark:border-[#1E3A8A] text-[12px]"
                        onSelectActivity={(item, resolvedPhotoUrl) =>
                          handleAddMasterActivityToDay(day.dayNumber, item, resolvedPhotoUrl)
                        }
                        onOpenFullAddModal={() => {
                          const targetIdx = Math.max(0, day.activities.length - 1);
                          const targetAct = day.activities[targetIdx] || {
                            id: 'temp',
                            activityName: '',
                            startTime: '09:00 AM',
                            imageCaption: '',
                            bullets: [],
                          };
                          handleOpenQuickAddModal(
                            day.dayNumber,
                            targetIdx,
                            day.city ?? getDayCity(day),
                            targetAct
                          );
                        }}
                      />

                      <button
                        type="button"
                        onClick={() => handleAddActivityToDay(day.dayNumber)}
                        className="bg-white dark:bg-[#151B2E] border border-[#E2E8F0] dark:border-[#232C47] hover:bg-slate-50 dark:hover:bg-[#1E2640] text-[#334155] dark:text-white rounded-xl px-3.5 py-1.5 text-[12px] font-semibold inline-flex items-center gap-1 cursor-pointer shadow-2xs transition-colors"
                      >
                        <Plus className="w-3.5 h-3.5 text-[#5B46F6]" />
                        <span>Add Activity</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => handleDeleteDay(day.dayNumber)}
                        className="bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900/50 hover:bg-rose-100 dark:hover:bg-rose-900/60 text-rose-600 dark:text-rose-400 rounded-xl p-1.5 cursor-pointer shadow-2xs transition-colors"
                        title="Delete Day"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  <div className="space-y-3.5">
                    {day.activities.map((act, actIdx) => (
                      <div
                        key={act.id || actIdx}
                        className="bg-white dark:bg-[#151B2E] rounded-xl border border-[#E2E8F0] dark:border-[#232C47] p-4.5 grid grid-cols-1 lg:grid-cols-12 gap-5"
                      >
                        <div className="lg:col-span-5 space-y-3.5">
                          <div>
                            <label className="block text-[11.5px] font-semibold text-[#0F172A] dark:text-white mb-1">
                              Attraction/Activity <span className="text-rose-500">*</span>
                            </label>
                            <div className="flex items-center gap-2 relative">
                              {/* Viewport-Aware Master Sightseeing Combobox */}
                              <div className="flex-1 min-w-0">
                                <SightseeingSelectCombobox
                                  value={act.activityName}
                                  city={day.city ?? getDayCity(day)}
                                  destination={customDestination}
                                  placeholder="Select attraction/activity..."
                                  size="sm"
                                  inputClassName="h-9 rounded-xl text-[12.5px]"
                                  onChange={(val) => {
                                    setItineraryDays((prev) =>
                                      prev.map((d) => {
                                        if (d.dayNumber !== day.dayNumber) return d;
                                        const updatedActs = [...d.activities];
                                        updatedActs[actIdx] = {
                                          ...updatedActs[actIdx],
                                          activityName: val,
                                        };
                                        return { ...d, activities: updatedActs };
                                      })
                                    );
                                  }}
                                  onSelectActivity={(item) =>
                                    handleSelectMasterActivity(day.dayNumber, actIdx, item)
                                  }
                                  onOpenFullAddModal={() =>
                                    handleOpenQuickAddModal(
                                      day.dayNumber,
                                      actIdx,
                                      getDayCity(day),
                                      act
                                    )
                                  }
                                />
                              </div>

                              {/* Quick-Add '+' Square Icon Button */}
                              {(() => {
                                const activeCity = getDayCity(day);
                                return (
                                  <button
                                    type="button"
                                    onClick={() => handleOpenQuickAddModal(day.dayNumber, actIdx, activeCity, act)}
                                    className="w-9 h-9 rounded-xl border border-[#E2E8F0] dark:border-[#232C47] bg-white dark:bg-[#151B2E] hover:border-[#5B46F6] hover:bg-[#EEF2FF] dark:hover:bg-[#1E2640] text-[#0F172A] dark:text-white inline-flex items-center justify-center shrink-0 cursor-pointer shadow-2xs transition-colors"
                                    title={`Add new sightseeing to ${activeCity} & select`}
                                  >
                                    <Plus className="w-4 h-4 text-[#5B46F6]" />
                                  </button>
                                );
                              })()}

                              {/* Edit 'Pencil' Square Icon Button */}
                              <button
                                type="button"
                                onClick={() => handleOpenEditActivityModal(day.dayNumber, actIdx, act)}
                                className="w-9 h-9 rounded-xl border border-[#E2E8F0] dark:border-[#232C47] bg-white dark:bg-[#151B2E] hover:border-[#5B46F6] hover:bg-[#EEF2FF] dark:hover:bg-[#1E2640] text-[#0F172A] dark:text-white inline-flex items-center justify-center shrink-0 cursor-pointer shadow-2xs transition-colors"
                                title="Edit activity details"
                              >
                                <Pencil className="w-3.5 h-3.5 text-[#64748B] dark:text-[#8E98B8]" />
                              </button>

                              {/* Delete Activity Button */}
                              <button
                                type="button"
                                onClick={() => handleDeleteActivity(day.dayNumber, act.id)}
                                className="w-9 h-9 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900/50 text-rose-600 dark:text-rose-400 hover:bg-rose-100 dark:hover:bg-rose-900/60 inline-flex items-center justify-center shrink-0 cursor-pointer shadow-2xs transition-colors"
                                title="Delete Activity"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>

                          <div className="flex items-center justify-between gap-3 pt-1">
                            <div className="flex items-center gap-2.5">
                              {(() => {
                                const dayCityName = day.city ?? getDayCity(day);
                                const destCoverFallback =
                                  resolveCrmImageUrl(coverImageUrl) ||
                                  resolvePrimaryCoverForDest(customDestination) ||
                                  resolveSightseeingDestinationImageUrl(
                                    day.destination || customDestination,
                                    masterDestinations,
                                    pdfCoverPhotos
                                  );
                                const displayThumb = resolveItineraryActivityPhoto({
                                  activityName: act.activityName,
                                  dayTitle: day.title,
                                  city: dayCityName,
                                  destination: day.destination || customDestination,
                                  explicitImageUrl: act.imageUrl,
                                  masterSightseeing,
                                  masterDestinations,
                                  pdfCoverPhotos,
                                  fallbackDestinationImageUrl: destCoverFallback,
                                });
                                const resolvedSrc =
                                  resolveCrmImageUrl(displayThumb) ||
                                  displayThumb ||
                                  destCoverFallback;
                                return resolvedSrc ? (
                                  <div className="w-12 h-12 rounded-full p-0.5 ring-1 ring-[#1D63B8]/40 bg-white dark:bg-[#151B2E] shrink-0 overflow-hidden">
                                    <img
                                      src={resolvedSrc}
                                      alt={act.activityName || day.title || 'Activity'}
                                      onError={(e) =>
                                        handleImageFallbackError(e, destCoverFallback)
                                      }
                                      className="rounded-full object-cover w-full h-full"
                                    />
                                  </div>
                                ) : (
                                  <div className="w-12 h-12 rounded-full bg-[#F8FAFC] dark:bg-[#111629] border border-dashed border-[#CBD5E1] dark:border-[#334155] flex items-center justify-center p-1 text-center shrink-0">
                                    <Camera className="w-4 h-4 text-slate-400" />
                                  </div>
                                );
                              })()}
                              <div className="text-[11px] text-[#64748B] dark:text-[#8E98B8] leading-tight">
                                <span className="font-semibold text-[#0F172A] dark:text-white block truncate max-w-[140px]">
                                  {act.activityName}
                                </span>
                                <span className="text-[10px] text-slate-400">
                                  {act.imageUrl ? 'Image uploaded' : 'HD synced photo'}
                                </span>
                              </div>
                            </div>

                            <div className="w-[125px] shrink-0">
                              <label className="block text-[11px] font-semibold text-[#64748B] dark:text-[#8E98B8] mb-1">
                                Start Time
                              </label>
                              <div className="relative">
                                <input
                                  type="text"
                                  value={act.startTime}
                                  onChange={(e) => {
                                    const val = e.target.value;
                                    setItineraryDays((prev) =>
                                      prev.map((d) => {
                                        if (d.dayNumber !== day.dayNumber) return d;
                                        const updatedActs = [...d.activities];
                                        updatedActs[actIdx].startTime = val;
                                        return { ...d, activities: updatedActs };
                                      })
                                    );
                                  }}
                                  className="w-full rounded-xl border border-[#E2E8F0] dark:border-[#26304D] px-2.5 py-1.5 text-[12px] bg-white dark:bg-[#111629] text-[#0F172A] dark:text-white pl-7"
                                />
                                <Clock className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5" />
                              </div>
                            </div>
                          </div>
                        </div>

                        <div className="lg:col-span-7 space-y-2">
                          <div className="flex items-center justify-between gap-2.5">
                            <label className="text-[12.5px] font-semibold text-[#0F172A] dark:text-white">
                              Description & Highlights
                            </label>
                            <button
                              type="button"
                              onClick={() => handleAIWriteActivity(day.dayNumber, actIdx, day.title)}
                              className="bg-gradient-to-r from-[#5B46F6] to-[#7C3AED] hover:from-[#4F46E5] text-white rounded-full px-3.5 py-1 text-[11.5px] font-semibold inline-flex items-center gap-1 cursor-pointer shadow-2xs transition-all"
                            >
                              <span>✨ AI Write</span>
                            </button>
                          </div>

                          {renderCompactToolbar()}

                          <div className="rounded-xl border border-[#E2E8F0] dark:border-[#232C47] overflow-hidden bg-white dark:bg-[#111629]">
                            <textarea
                              rows={4}
                              value={
                                act.descriptionText !== undefined
                                  ? act.descriptionText
                                  : act.bullets.join('\n')
                              }
                              onChange={(e) => {
                                const val = e.target.value;
                                setItineraryDays((prev) =>
                                  prev.map((d) => {
                                    if (d.dayNumber !== day.dayNumber) return d;
                                    const updatedActs = [...d.activities];
                                    updatedActs[actIdx] = {
                                      ...updatedActs[actIdx],
                                      descriptionText: val,
                                      bullets: val.split('\n').filter((l) => l.trim().length > 0),
                                    };
                                    return { ...d, activities: updatedActs };
                                  })
                                );
                              }}
                              placeholder="Type activity highlights, sightseeing details, timings, entry tickets included, or transport instructions..."
                              className="w-full p-3 text-[12.5px] bg-transparent text-[#0F172A] dark:text-white placeholder:text-[#94A3B8] focus:outline-none resize-y leading-relaxed font-sans"
                            />
                          </div>

                          {act.remarks && (
                            <div className="text-[11.5px] text-[#64748B] dark:text-[#8E98B8] italic pt-0.5">
                              <span className="font-semibold text-[#0F172A] dark:text-white not-italic">Remarks: </span>
                              {act.remarks}
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Meals Included Strip */}
                  <div className="bg-white dark:bg-[#151B2E] rounded-xl border border-[#E2E8F0] dark:border-[#232C47] px-4 py-3 space-y-2 text-left">
                    <span className="text-[12.5px] font-bold text-[#0F172A] dark:text-white block">
                      Meals Included:
                    </span>
                    <div className="flex flex-wrap items-center gap-5 text-[12.5px] text-[#334155] dark:text-[#CBD5E1]">
                      <div className="flex items-center gap-3">
                        <label className="inline-flex items-center gap-1.5 cursor-pointer font-medium">
                          <input
                            type="checkbox"
                            checked={day.breakfast}
                            onChange={(e) => {
                              const checked = e.target.checked;
                              setItineraryDays((prev) =>
                                prev.map((d) =>
                                  d.dayNumber === day.dayNumber
                                    ? { ...d, breakfast: checked }
                                    : d
                                )
                              );
                            }}
                            className="rounded border-[#E2E8F0] text-[#5B46F6] focus:ring-[#5B46F6]"
                          />
                          <span>Breakfast</span>
                        </label>

                        {day.breakfast && (
                          <div className="flex items-center gap-3 pl-1 text-[11.5px] text-[#64748B] dark:text-[#8E98B8]">
                            {(['No Transfer', 'Include At Hotel', 'With Transfer'] as const).map(
                              (mode) => (
                                <label
                                  key={mode}
                                  className="inline-flex items-center gap-1 cursor-pointer"
                                >
                                  <input
                                    type="radio"
                                    name={`breakfast-mode-${day.dayNumber}`}
                                    checked={day.breakfastMode === mode}
                                    onChange={() => {
                                      setItineraryDays((prev) =>
                                        prev.map((d) =>
                                          d.dayNumber === day.dayNumber
                                            ? { ...d, breakfastMode: mode }
                                            : d
                                        )
                                      );
                                    }}
                                    className="text-[#5B46F6] focus:ring-[#5B46F6]"
                                  />
                                  <span>{mode}</span>
                                </label>
                              )
                            )}
                          </div>
                        )}
                      </div>

                      <label className="inline-flex items-center gap-1.5 cursor-pointer font-medium">
                        <input
                          type="checkbox"
                          checked={day.lunch}
                          onChange={(e) => {
                            const checked = e.target.checked;
                            setItineraryDays((prev) =>
                              prev.map((d) =>
                                d.dayNumber === day.dayNumber ? { ...d, lunch: checked } : d
                              )
                            );
                          }}
                          className="rounded border-[#E2E8F0] text-[#5B46F6] focus:ring-[#5B46F6]"
                        />
                        <span>Lunch</span>
                      </label>

                      <label className="inline-flex items-center gap-1.5 cursor-pointer font-medium">
                        <input
                          type="checkbox"
                          checked={day.dinner}
                          onChange={(e) => {
                            const checked = e.target.checked;
                            setItineraryDays((prev) =>
                              prev.map((d) =>
                                d.dayNumber === day.dayNumber ? { ...d, dinner: checked } : d
                              )
                            );
                          }}
                          className="rounded border-[#E2E8F0] text-[#5B46F6] focus:ring-[#5B46F6]"
                        />
                        <span>Dinner</span>
                      </label>
                    </div>
                  </div>

                  {/* Daily Transfer Strip */}
                  <div className="bg-white dark:bg-[#151B2E] rounded-xl border border-[#E2E8F0] dark:border-[#232C47] px-4 py-3 flex flex-wrap items-center gap-5 text-[12.5px] text-[#334155] dark:text-[#CBD5E1] text-left">
                    <span className="font-bold text-[#0F172A] dark:text-white">
                      Daily Transfer:
                    </span>
                    {(['Private Transfer', 'Shared Transfer', 'No Transfer'] as const).map(
                      (mode) => (
                        <label key={mode} className="inline-flex items-center gap-1.5 cursor-pointer font-medium">
                          <input
                            type="radio"
                            name={`daily-transfer-${day.dayNumber}`}
                            checked={day.dailyTransfer === mode}
                            onChange={() => {
                              setItineraryDays((prev) =>
                                prev.map((d) =>
                                  d.dayNumber === day.dayNumber
                                    ? { ...d, dailyTransfer: mode }
                                    : d
                                )
                              );
                            }}
                            className="text-[#5B46F6] focus:ring-[#5B46F6]"
                          />
                          <span>{mode}</span>
                        </label>
                      )
                    )}
                  </div>
                </div>
              ))}

              {/* Bottom + Add Day Button */}
              <div className="pt-2 flex justify-center">
                <button
                  type="button"
                  onClick={handleAddDay}
                  className="bg-white dark:bg-[#151B2E] border-2 border-dashed border-[#5B46F6] hover:bg-[#EEF2FF] dark:hover:bg-[#5B46F6]/10 text-[#5B46F6] dark:text-[#818CF8] rounded-2xl px-6 py-3 text-[13.5px] font-bold inline-flex items-center gap-2 cursor-pointer transition-colors shadow-2xs"
                >
                  <Plus className="w-4 h-4" />
                  <span>Add Day to Itinerary</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Tab 4: Cruise View (Phase 49 Specification) */}
        {activeTab === 'cruise' && (
          <div className="space-y-4 animate-in fade-in text-left">
            <div
              className={`rounded-xl border px-4 py-3.5 flex items-center justify-between transition-colors ${
                includeCruise
                  ? 'bg-[#ECFDF5] dark:bg-[#064E3B]/25 border-[#A7F3D0] dark:border-[#059669]/40'
                  : 'bg-[#F8FAFC] dark:bg-[#111629] border-[#E2E8F0] dark:border-[#232C47]'
              }`}
            >
              <span className="text-[13px] font-semibold text-[#0F172A] dark:text-white">
                Include Cruise in Quotation
              </span>
              <button
                type="button"
                onClick={() => setIncludeCruise((prev) => !prev)}
                className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                  includeCruise ? 'bg-[#5B46F6]' : 'bg-slate-300 dark:bg-[#26304D]'
                }`}
              >
                <span
                  className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow-sm ring-0 transition duration-200 ease-in-out ${
                    includeCruise ? 'translate-x-4' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>

            {includeCruise && (
              <div className="p-5 rounded-2xl border border-[#E2E8F0] dark:border-[#232C47] bg-white dark:bg-[#151B2E] space-y-4 shadow-2xs">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[12px] font-semibold text-[#0F172A] dark:text-white mb-1.5">
                      Section Title
                    </label>
                    <input
                      type="text"
                      value={cruiseSectionTitle}
                      onChange={(e) => setCruiseSectionTitle(e.target.value)}
                      className="w-full bg-white dark:bg-[#111629] border border-[#E2E8F0] dark:border-[#26304D] rounded-xl px-3.5 py-2 text-[13px] text-[#0F172A] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#5B46F6]"
                    />
                  </div>
                  <div>
                    <label className="block text-[12px] font-semibold text-[#0F172A] dark:text-white mb-1.5">
                      Amount
                    </label>
                    <input
                      type="number"
                      min={0}
                      value={cruiseAmount}
                      onChange={(e) => setCruiseAmount(Number(e.target.value) || 0)}
                      className="w-full bg-white dark:bg-[#111629] border border-[#E2E8F0] dark:border-[#26304D] rounded-xl px-3.5 py-2 text-[13px] text-[#0F172A] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#5B46F6]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-[12px] font-semibold text-[#0F172A] dark:text-white mb-1.5">
                      Cruise Line
                    </label>
                    <CruiseSelectCombobox
                      size="md"
                      value={cruiseLine}
                      destination={customDestination}
                      onChange={setCruiseLine}
                      onSelectCruise={(cruise, photoUrl) => {
                        setCruiseLine(cruise.name);
                        const portRoute = [cruise.city, cruise.destination]
                          .filter(Boolean)
                          .join(', ');
                        if (portRoute) setCruiseRoute(portRoute);
                        if (cruise.roomTypes && cruise.roomTypes.length > 0 && cruise.roomTypes[0]?.name) {
                          setCruiseCabin(cruise.roomTypes[0].name);
                        }
                        setCruiseDescription(stripHtmlToPlainText(cruise.description || ''));
                        setCruiseImageUrl(cruise.imageUrl || photoUrl);
                        setCruiseType(cruise.cruiseType || '');
                      }}
                      placeholder="Search master cruise or dinner cruise..."
                    />
                  </div>

                  <div>
                    <label className="block text-[12px] font-semibold text-[#0F172A] dark:text-white mb-1.5">
                      Cabin / Ticket Category
                    </label>
                    <input
                      type="text"
                      list="cruise-cabins-list"
                      value={cruiseCabin}
                      onChange={(e) => setCruiseCabin(e.target.value)}
                      placeholder="e.g. Ocean View Stateroom / Open Air Deck"
                      className="w-full bg-white dark:bg-[#111629] border border-[#E2E8F0] dark:border-[#26304D] rounded-xl px-3.5 py-2 text-[13px] text-[#0F172A] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#5B46F6]"
                    />
                  </div>

                  <div>
                    <label className="block text-[12px] font-semibold text-[#0F172A] dark:text-white mb-1.5">
                      Sailing Route / Port
                    </label>
                    <input
                      type="text"
                      value={cruiseRoute}
                      onChange={(e) => setCruiseRoute(e.target.value)}
                      placeholder="e.g. Halong Bay, Vietnam"
                      className="w-full bg-white dark:bg-[#111629] border border-[#E2E8F0] dark:border-[#26304D] rounded-xl px-3.5 py-2 text-[13px] text-[#0F172A] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#5B46F6]"
                    />
                  </div>
                </div>

                {cruiseLine.trim() && (() => {
                  const matchedMc = masterCruises?.find(
                    (mc) => mc.name.toLowerCase() === cruiseLine.trim().toLowerCase()
                  );
                  const previewPhoto =
                    cruiseImageUrl ||
                    matchedMc?.imageUrl ||
                    getCruisePhoto(cruiseLine, cruiseType || matchedMc?.cruiseType);
                  return (
                    <div className="flex flex-wrap items-center gap-3 rounded-xl border border-[#E2E8F0] dark:border-[#232C47] bg-[#F8FAFC] dark:bg-[#151B2E] px-3.5 py-2.5">
                      <img
                        src={resolveCrmImageUrl(previewPhoto) || previewPhoto}
                        alt={cruiseLine}
                        onError={(e) =>
                          handleImageFallbackError(
                            e,
                            getCruisePhoto(cruiseLine, cruiseType || matchedMc?.cruiseType)
                          )
                        }
                        className="w-14 h-11 rounded-lg object-cover border border-[#E2E8F0] dark:border-[#26304D] shrink-0"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center flex-wrap gap-2">
                          <span className="text-[12.5px] font-bold text-[#0F172A] dark:text-white">
                            {cruiseLine}
                          </span>
                          {(cruiseType || matchedMc?.cruiseType) && (
                            <span className="px-2 py-0.5 rounded-full bg-[#E0F2FE] dark:bg-sky-950/60 text-[#0369A1] dark:text-sky-300 text-[10px] font-semibold">
                              {cruiseType || matchedMc?.cruiseType}
                            </span>
                          )}
                        </div>
                        <p className="text-[11px] text-[#64748B] dark:text-[#94A3B8] mt-0.5">
                          {matchedMc?.roomTypes && matchedMc.roomTypes.length > 0
                            ? `Master cabins available: ${matchedMc.roomTypes.map((rt) => rt.name).join(' · ')}`
                            : cruiseRoute || 'Matched cruise photo & highlights will appear in PDF brochure'}
                        </p>
                      </div>
                    </div>
                  );
                })()}

                <div className="space-y-1.5">
                  <label className="block text-[12px] font-semibold text-[#0F172A] dark:text-white">
                    Description
                  </label>
                  <div className="border border-[#E2E8F0] dark:border-[#232C47] rounded-xl overflow-hidden bg-white dark:bg-[#111629]">
                    {renderCompactToolbar()}
                    <textarea
                      rows={2.5}
                      value={cruiseDescription}
                      onChange={(e) => setCruiseDescription(e.target.value)}
                      placeholder="Enter sailing dates, ports of call, meal inclusions, entertainment details..."
                      className="w-full p-3 text-[13px] bg-transparent text-[#0F172A] dark:text-white placeholder:text-[#94A3B8] focus:outline-none resize-y"
                    />
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Tab 5: Vehicle View (Phase 49 Specification) */}
        {activeTab === 'vehicle' && (
          <div className="space-y-4 animate-in fade-in text-left">
            <div
              className={`rounded-xl border px-4 py-3.5 flex items-center justify-between transition-colors ${
                includeVehicle
                  ? 'bg-[#ECFDF5] dark:bg-[#064E3B]/25 border-[#A7F3D0] dark:border-[#059669]/40'
                  : 'bg-[#F8FAFC] dark:bg-[#111629] border-[#E2E8F0] dark:border-[#232C47]'
              }`}
            >
              <span className="text-[13px] font-semibold text-[#0F172A] dark:text-white">
                Include Vehicle in Quotation
              </span>
              <button
                type="button"
                onClick={() => setIncludeVehicle((prev) => !prev)}
                className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                  includeVehicle ? 'bg-[#5B46F6]' : 'bg-slate-300 dark:bg-[#26304D]'
                }`}
              >
                <span
                  className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow-sm ring-0 transition duration-200 ease-in-out ${
                    includeVehicle ? 'translate-x-4' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>

            {includeVehicle && (
              <div className="p-5 rounded-2xl border border-[#E2E8F0] dark:border-[#232C47] bg-white dark:bg-[#151B2E] space-y-4 shadow-2xs">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[12px] font-semibold text-[#0F172A] dark:text-white mb-1.5">
                      Section Title
                    </label>
                    <input
                      type="text"
                      value={vehicleSectionTitle}
                      onChange={(e) => setVehicleSectionTitle(e.target.value)}
                      className="w-full bg-white dark:bg-[#111629] border border-[#E2E8F0] dark:border-[#26304D] rounded-xl px-3.5 py-2 text-[13px] text-[#0F172A] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#5B46F6]"
                    />
                  </div>

                  <div>
                    <label className="block text-[12px] font-semibold text-[#0F172A] dark:text-white mb-1.5">
                      Amount
                    </label>
                    <input
                      type="number"
                      min={0}
                      value={vehicleAmount}
                      onChange={(e) => setVehicleAmount(Number(e.target.value) || 0)}
                      className="w-full bg-white dark:bg-[#111629] border border-[#E2E8F0] dark:border-[#26304D] rounded-xl px-3.5 py-2 text-[13px] text-[#0F172A] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#5B46F6]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-[12px] font-semibold text-[#0F172A] dark:text-white mb-1.5">
                      Vehicle / Fleet Model
                    </label>
                    <VehicleSelectCombobox
                      size="md"
                      value={vehicleType}
                      paxCount={totalTravelerPax}
                      onChange={(val) => {
                        setVehicleManuallyLocked(true);
                        setVehicleType(val);
                      }}
                      onSelectVehicle={(veh) => {
                        setVehicleManuallyLocked(true);
                        setVehicleType(veh.name);
                        if (veh.description) {
                          setVehicleDescription(veh.description);
                        }
                      }}
                      placeholder="Search vehicle (e.g. Maruti Swift / Etios, Innova Crysta)..."
                    />
                  </div>

                  <div>
                    <label className="block text-[12px] font-semibold text-[#0F172A] dark:text-white mb-1.5">
                      Service Scope
                    </label>
                    <input
                      type="text"
                      list="vehicle-scopes-list"
                      value={vehicleServiceScope}
                      onChange={(e) => setVehicleServiceScope(e.target.value)}
                      placeholder="e.g. All Intercity Sightseeing & Transfers"
                      className="w-full bg-white dark:bg-[#111629] border border-[#E2E8F0] dark:border-[#26304D] rounded-xl px-3.5 py-2 text-[13px] text-[#0F172A] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#5B46F6]"
                    />
                  </div>

                  <div>
                    <label className="block text-[12px] font-semibold text-[#0F172A] dark:text-white mb-1.5">
                      Days / Duration
                    </label>
                    <input
                      type="number"
                      min={1}
                      value={vehicleDays}
                      onChange={(e) => setVehicleDays(Number(e.target.value) || 1)}
                      className="w-full bg-white dark:bg-[#111629] border border-[#E2E8F0] dark:border-[#26304D] rounded-xl px-3.5 py-2 text-[13px] text-[#0F172A] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#5B46F6]"
                    />
                  </div>
                </div>

                {(() => {
                  const vehMeta = resolveVehicleDisplayMeta(vehicleType, masterVehicles);
                  const suggestedVeh = suggestVehicleForPax(totalTravelerPax, masterVehicles);
                  return (
                    <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#E2E8F0] dark:border-[#232C47] bg-[#F8FAFC] dark:bg-[#151B2E] px-3.5 py-2.5">
                      <div className="flex items-center gap-3 min-w-0">
                        <img
                          src={vehMeta.imageUrl}
                          alt={vehMeta.vehicleName}
                          onError={(e) => handleImageFallbackError(e)}
                          className="w-12 h-9 rounded-lg object-cover border border-[#E2E8F0] dark:border-[#26304D] shrink-0"
                        />
                        <div className="min-w-0">
                          <div className="flex items-center flex-wrap gap-2">
                            <span className="text-[12.5px] font-bold text-[#0F172A] dark:text-white">
                              {vehMeta.vehicleName}
                            </span>
                            <span className="px-2 py-0.5 rounded-full bg-sky-50 dark:bg-sky-950/50 text-sky-700 dark:text-sky-300 text-[10px] font-semibold">
                              {vehMeta.vehicleType}
                              {vehMeta.capacity ? ` · Up to ${vehMeta.capacity} Pax` : ''}
                            </span>
                            {!vehicleManuallyLocked && (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 text-[10px] font-semibold">
                                <Sparkles className="w-2.5 h-2.5" />
                                Auto-suggested for {totalTravelerPax} Pax
                              </span>
                            )}
                          </div>
                          {vehMeta.description && (
                            <p className="text-[11px] text-[#64748B] dark:text-[#94A3B8] line-clamp-1 mt-0.5">
                              {vehMeta.description}
                            </p>
                          )}
                        </div>
                      </div>
                      {vehicleManuallyLocked && suggestedVeh && (
                        <button
                          type="button"
                          onClick={() => {
                            setVehicleManuallyLocked(false);
                            setVehicleType(suggestedVeh.name);
                            if (suggestedVeh.description) {
                              setVehicleDescription(suggestedVeh.description);
                            }
                          }}
                          className="px-2.5 py-1 rounded-lg bg-[#EEF2FF] dark:bg-[#1E2548] text-[#4338CA] dark:text-[#A5B4FC] text-[11px] font-semibold hover:bg-[#E0E7FF] cursor-pointer shrink-0"
                        >
                          Use {totalTravelerPax} Pax suggestion ({suggestedVeh.name})
                        </button>
                      )}
                    </div>
                  );
                })()}

                <div className="space-y-1.5">
                  <label className="block text-[12px] font-semibold text-[#0F172A] dark:text-white">
                    Description
                  </label>
                  <div className="border border-[#E2E8F0] dark:border-[#232C47] rounded-xl overflow-hidden bg-white dark:bg-[#111629]">
                    {renderCompactToolbar()}
                    <textarea
                      rows={2.5}
                      value={vehicleDescription}
                      onChange={(e) => setVehicleDescription(e.target.value)}
                      placeholder="Enter vehicle inclusions, driver allowance, toll, parking and fuel details..."
                      className="w-full p-3 text-[13px] bg-transparent text-[#0F172A] dark:text-white placeholder:text-[#94A3B8] focus:outline-none resize-y"
                    />
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Tab 6: Visa View (Phase 49 Specification) */}
        {activeTab === 'visa' && (
          <div className="space-y-4 animate-in fade-in text-left">
            <div
              className={`rounded-xl border px-4 py-3.5 flex items-center justify-between transition-colors ${
                includeVisa
                  ? 'bg-[#ECFDF5] dark:bg-[#064E3B]/25 border-[#A7F3D0] dark:border-[#059669]/40'
                  : 'bg-[#F8FAFC] dark:bg-[#111629] border-[#E2E8F0] dark:border-[#232C47]'
              }`}
            >
              <span className="text-[13px] font-semibold text-[#0F172A] dark:text-white">
                Include Visa in Quotation
              </span>
              <button
                type="button"
                onClick={() => setIncludeVisa((prev) => !prev)}
                className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                  includeVisa ? 'bg-[#5B46F6]' : 'bg-slate-300 dark:bg-[#26304D]'
                }`}
              >
                <span
                  className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow-sm ring-0 transition duration-200 ease-in-out ${
                    includeVisa ? 'translate-x-4' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>

            {includeVisa && (
              <div className="p-5 rounded-2xl border border-[#E2E8F0] dark:border-[#232C47] bg-white dark:bg-[#151B2E] space-y-4 shadow-2xs">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[12px] font-semibold text-[#0F172A] dark:text-white mb-1.5">
                      Section Title
                    </label>
                    <input
                      type="text"
                      value={visaSectionTitle}
                      onChange={(e) => setVisaSectionTitle(e.target.value)}
                      className="w-full bg-white dark:bg-[#111629] border border-[#E2E8F0] dark:border-[#26304D] rounded-xl px-3.5 py-2 text-[13px] text-[#0F172A] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#5B46F6]"
                    />
                  </div>
                  <div>
                    <label className="block text-[12px] font-semibold text-[#0F172A] dark:text-white mb-1.5">
                      Amount
                    </label>
                    <input
                      type="number"
                      min={0}
                      value={visaAmount}
                      onChange={(e) => setVisaAmount(Number(e.target.value) || 0)}
                      className="w-full bg-white dark:bg-[#111629] border border-[#E2E8F0] dark:border-[#26304D] rounded-xl px-3.5 py-2 text-[13px] text-[#0F172A] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#5B46F6]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-[12px] font-semibold text-[#0F172A] dark:text-white mb-1.5">
                      Visa Type
                    </label>
                    <input
                      type="text"
                      list="visa-types-list"
                      value={visaType}
                      onChange={(e) => setVisaType(e.target.value)}
                      placeholder="e.g. Tourist eVisa (30 Days)"
                      className="w-full bg-white dark:bg-[#111629] border border-[#E2E8F0] dark:border-[#26304D] rounded-xl px-3.5 py-2 text-[13px] text-[#0F172A] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#5B46F6]"
                    />
                  </div>

                  <div>
                    <label className="block text-[12px] font-semibold text-[#0F172A] dark:text-white mb-1.5">
                      Country
                    </label>
                    <input
                      type="text"
                      value={visaCountry}
                      onChange={(e) => setVisaCountry(e.target.value)}
                      placeholder="Domestic (Exempt)"
                      className="w-full bg-white dark:bg-[#111629] border border-[#E2E8F0] dark:border-[#26304D] rounded-xl px-3.5 py-2 text-[13px] text-[#0F172A] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#5B46F6]"
                    />
                  </div>

                  <div>
                    <label className="block text-[12px] font-semibold text-[#0F172A] dark:text-white mb-1.5">
                      Validity & Processing
                    </label>
                    <input
                      type="text"
                      value={visaValidity}
                      onChange={(e) => setVisaValidity(e.target.value)}
                      placeholder="e.g. 30 Days Single Entry / 4-5 Working Days"
                      className="w-full bg-white dark:bg-[#111629] border border-[#E2E8F0] dark:border-[#26304D] rounded-xl px-3.5 py-2 text-[13px] text-[#0F172A] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#5B46F6]"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="block text-[12px] font-semibold text-[#0F172A] dark:text-white">
                    Description
                  </label>
                  <div className="border border-[#E2E8F0] dark:border-[#232C47] rounded-xl overflow-hidden bg-white dark:bg-[#111629]">
                    {renderCompactToolbar()}
                    <textarea
                      rows={2.5}
                      value={visaDescription}
                      onChange={(e) => setVisaDescription(e.target.value)}
                      placeholder="Enter processing time, document requirements, and consulate guidelines..."
                      className="w-full p-3 text-[13px] bg-transparent text-[#0F172A] dark:text-white placeholder:text-[#94A3B8] focus:outline-none resize-y"
                    />
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Tab 7: Add-on Services View (Exact Phase 49 & Phase 56 Specification) */}
        {activeTab === 'addons' && (
          <div className="space-y-4 animate-in fade-in text-left">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-[13px] font-medium text-[#475569] dark:text-[#94A3B8]">
                  Select services from Master Add-On Services ({masterAddons.filter((m) => m.status !== 'Inactive').length} active) or add custom items.
                </p>
                <p className="text-[11.5px] text-[#64748B] dark:text-[#8E98B8] mt-0.5">
                  Included services automatically add into Base Package Cost, GST/TCS totals &amp; TOUR COST INCLUDES.
                </p>
              </div>
              <button
                type="button"
                onClick={() => handleAddCustomAddon()}
                className="bg-[#D97706] hover:bg-[#B45309] text-white rounded-xl px-4 py-2 text-[12.5px] font-semibold inline-flex items-center gap-1.5 cursor-pointer shadow-xs transition-colors"
              >
                <Plus className="w-4 h-4" />
                <span>Add Custom Add-on</span>
              </button>
            </div>

            {/* Add-on Services Table */}
            <div className="rounded-2xl border border-[#E2E8F0] dark:border-[#232C47] overflow-hidden bg-white dark:bg-[#151B2E] shadow-2xs">
              {/* Amber-Orange Gradient Header */}
              <div className="bg-gradient-to-r from-[#D97706] to-[#F59E0B] px-5 py-3 grid grid-cols-12 gap-3 text-[12px] font-bold text-white items-center">
                <div className="col-span-1">Select</div>
                <div className="col-span-3">Service &amp; Status</div>
                <div className="col-span-4">Description</div>
                <div className="col-span-3 text-right">Rate ({getCurrencySymbol(pricingCurrency)}) &amp; Multiplier</div>
                <div className="col-span-1 text-center">Action</div>
              </div>

              {/* Add-on Service Rows */}
              <div className="divide-y divide-[#F1F5F9] dark:divide-[#232C47]">
                {addonServices.map((addon) => {
                  const effectiveLine = computeAddonEffectiveAmount(addon, totalPayingPax);
                  const isOptional = addon.inclusionMode === 'optional';
                  const isPerPax = addon.pricingMode === 'per_person';
                  return (
                    <div
                      key={addon.id}
                      className={`px-5 py-4 grid grid-cols-12 gap-3 items-start transition-colors ${
                        addon.included
                          ? isOptional
                            ? 'bg-amber-50/40 dark:bg-amber-950/15'
                            : 'bg-emerald-50/35 dark:bg-emerald-950/15'
                          : ''
                      }`}
                    >
                      {/* Col 1: Include Checkbox */}
                      <div className="col-span-1 pt-2">
                        <input
                          type="checkbox"
                          checked={addon.included}
                          onChange={(e) => {
                            const checked = e.target.checked;
                            setAddonServices((prev) =>
                              prev.map((a) => (a.id === addon.id ? { ...a, included: checked } : a))
                            );
                          }}
                          className="w-4 h-4 rounded border-[#E2E8F0] text-[#D97706] focus:ring-[#D97706] cursor-pointer"
                        />
                      </div>

                      {/* Col 3: Service Title + Status Switch */}
                      <div className="col-span-3 pt-1 space-y-2">
                        <input
                          type="text"
                          list="addon-services-list"
                          value={addon.name}
                          onChange={(e) => {
                            const val = e.target.value;
                            setAddonServices((prev) =>
                              prev.map((a) => (a.id === addon.id ? { ...a, name: val } : a))
                            );
                          }}
                          placeholder="Service name..."
                          className="w-full bg-[#F8FAFC] dark:bg-[#111629] border border-[#E2E8F0] dark:border-[#26304D] rounded-xl px-2.5 py-1.5 text-[12.5px] font-semibold text-[#0F172A] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#D97706]"
                        />
                        <div className="flex items-center gap-1 bg-[#F1F5F9] dark:bg-[#111629] rounded-lg p-0.5 text-[10.5px] font-semibold">
                          <button
                            type="button"
                            onClick={() =>
                              setAddonServices((prev) =>
                                prev.map((a) =>
                                  a.id === addon.id ? { ...a, inclusionMode: 'included' } : a
                                )
                              )
                            }
                            className={`flex-1 py-1 px-1.5 rounded-md transition cursor-pointer ${
                              !isOptional
                                ? 'bg-emerald-600 text-white shadow-2xs'
                                : 'text-[#64748B] dark:text-[#94A3B8] hover:text-[#0F172A]'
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
                            className={`flex-1 py-1 px-1.5 rounded-md transition cursor-pointer ${
                              isOptional
                                ? 'bg-amber-600 text-white shadow-2xs'
                                : 'text-[#64748B] dark:text-[#94A3B8] hover:text-[#0F172A]'
                            }`}
                          >
                            Optional / Add-on Cost
                          </button>
                        </div>
                      </div>

                      {/* Col 4: Compact Rich-Text Toolbar + Textarea */}
                      <div className="col-span-4 space-y-1.5">
                        {renderCompactToolbar()}
                        <textarea
                          rows={2}
                          value={addon.description}
                          onChange={(e) => {
                            const val = e.target.value;
                            setAddonServices((prev) =>
                              prev.map((a) => (a.id === addon.id ? { ...a, description: val } : a))
                            );
                          }}
                          placeholder="Service description..."
                          className="w-full bg-[#F8FAFC] dark:bg-[#111629] border border-[#E2E8F0] dark:border-[#26304D] rounded-xl p-2.5 text-[12.5px] text-[#0F172A] dark:text-white focus:outline-none resize-y"
                        />
                      </div>

                      {/* Col 3: Price Input + Multiplier */}
                      <div className="col-span-3 pt-1 space-y-2 text-right">
                        <div className="flex items-center gap-1.5">
                          <span className="text-[12px] font-semibold text-[#64748B]">
                            {getCurrencySymbol(pricingCurrency)}
                          </span>
                          <input
                            type="number"
                            min={0}
                            value={addon.price}
                            onChange={(e) => {
                              const val = Number(e.target.value) || 0;
                              setAddonServices((prev) =>
                                prev.map((a) => (a.id === addon.id ? { ...a, price: val } : a))
                              );
                            }}
                            className="w-full bg-white dark:bg-[#111629] border border-[#E2E8F0] dark:border-[#26304D] rounded-xl px-3 py-1.5 text-[13px] font-semibold text-[#0F172A] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#D97706] text-right"
                          />
                        </div>
                        <div className="flex items-center gap-1 bg-[#F1F5F9] dark:bg-[#111629] rounded-lg p-0.5 text-[10.5px] font-semibold">
                          <button
                            type="button"
                            onClick={() =>
                              setAddonServices((prev) =>
                                prev.map((a) =>
                                  a.id === addon.id ? { ...a, pricingMode: 'per_person' } : a
                                )
                              )
                            }
                            className={`flex-1 py-1 px-1.5 rounded-md transition cursor-pointer ${
                              isPerPax
                                ? 'bg-[#5B46F6] text-white shadow-2xs'
                                : 'text-[#64748B] dark:text-[#94A3B8]'
                            }`}
                          >
                            Per Person (×{totalPayingPax})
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
                            className={`flex-1 py-1 px-1.5 rounded-md transition cursor-pointer ${
                              !isPerPax
                                ? 'bg-[#5B46F6] text-white shadow-2xs'
                                : 'text-[#64748B] dark:text-[#94A3B8]'
                            }`}
                          >
                            Flat Total
                          </button>
                        </div>
                        {addon.included && effectiveLine > 0 && (
                          <div className="text-[11px] font-bold text-emerald-700 dark:text-emerald-400">
                            {isOptional ? 'Optional: ' : '+ Base Cost: '}
                            {formatCurrencyAmount(effectiveLine)}
                          </div>
                        )}
                      </div>

                      {/* Col 1: Action (Delete) */}
                      <div className="col-span-1 pt-2 flex justify-center">
                        <button
                          type="button"
                          onClick={() => handleDeleteAddon(addon.id)}
                          className="bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900/50 hover:bg-rose-100 dark:hover:bg-rose-900/60 text-rose-600 dark:text-rose-400 rounded-xl p-1.5 cursor-pointer shadow-2xs transition-colors"
                          title="Delete Add-on"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Table Footer */}
              <div className="bg-[#F8FAFC] dark:bg-[#111629] px-5 py-3.5 border-t border-[#E2E8F0] dark:border-[#232C47] flex flex-wrap items-center justify-between gap-4 text-[13px]">
                <div className="text-[12px] text-[#64748B] dark:text-[#94A3B8]">
                  Paying Pax Multiplier: <strong className="text-[#0F172A] dark:text-white">{totalPayingPax} Pax</strong>
                  {optionalAddonsTotal > 0 && (
                    <span className="ml-3">
                      · Optional Add-Ons: <strong className="text-amber-600">{formatCurrencyAmount(optionalAddonsTotal)}</strong>
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-3">
                  <span className="font-bold text-[#0F172A] dark:text-white">
                    Included Add-ons (Added to Base Cost):
                  </span>
                  <span className="font-extrabold text-[15px] text-emerald-600 dark:text-emerald-400">
                    {formatCurrencyAmount(includedAddonsTotal)}
                  </span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Tab 8: Inclusions & Exclusions View (Exact Phase 49 Specification) */}
        {activeTab === 'inclusions' && (
          <div className="space-y-6 animate-in fade-in text-left">
            <p className="text-[13px] text-[#475569] dark:text-[#94A3B8]">
              Customize the inclusions and exclusions for this quotation. These will override the
              default destination policies.
            </p>

            {/* Top 2-Column Grid: Inclusions & Exclusions */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 items-start">
              {/* Card 1: Tour Cost Includes */}
              <div className="bg-white dark:bg-[#151B2E] rounded-2xl border border-[#E2E8F0] dark:border-[#232C47] p-4.5 space-y-3 shadow-2xs">
                <div className="flex items-center gap-2 text-[13.5px] font-bold text-[#0F172A] dark:text-white">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                  <span>Tour Cost Includes</span>
                </div>

                <BulletListEditor
                  value={inclusionsText}
                  onChange={setInclusionsText}
                  placeholder="e.g. Daily breakfast at hotel"
                  addButtonLabel="Add Inclusion"
                  helperText="Add, edit, or delete included items (or switch to Bulk Paste)."
                  accentColor="emerald"
                  textareaRows={8}
                />
              </div>

              {/* Card 2: Tour Cost Excludes */}
              <div className="bg-white dark:bg-[#151B2E] rounded-2xl border border-[#E2E8F0] dark:border-[#232C47] p-4.5 space-y-3 shadow-2xs">
                <div className="flex items-center gap-2 text-[13.5px] font-bold text-[#0F172A] dark:text-white">
                  <XCircle className="w-4 h-4 text-rose-600 dark:text-rose-400" />
                  <span>Tour Cost Excludes</span>
                </div>

                <BulletListEditor
                  value={exclusionsText}
                  onChange={setExclusionsText}
                  placeholder="e.g. Personal expenses and entry tickets"
                  addButtonLabel="Add Exclusion"
                  helperText="Add, edit, or delete excluded items (or switch to Bulk Paste)."
                  accentColor="rose"
                  textareaRows={8}
                />
              </div>
            </div>

            {/* Middle 2-Column Grid: Booking Policy & Cancellation Policy */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 items-start">
              {/* Card 3: Booking Policy */}
              <div className="bg-white dark:bg-[#151B2E] rounded-2xl border border-[#E2E8F0] dark:border-[#232C47] p-4.5 space-y-3 shadow-2xs">
                <div className="flex items-center gap-2 text-[13.5px] font-bold text-[#0F172A] dark:text-white">
                  <CreditCard className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                  <span>Booking Policy</span>
                </div>

                <BulletListEditor
                  value={paymentPoliciesText}
                  onChange={setPaymentPoliciesText}
                  placeholder="e.g. 50% advance required at the time of booking"
                  addButtonLabel="Add Booking Term"
                  helperText="Payment milestones and advance booking requirements."
                  accentColor="amber"
                  textareaRows={7}
                />
              </div>

              {/* Card 4: Cancellation Policy */}
              <div className="bg-white dark:bg-[#151B2E] rounded-2xl border border-[#E2E8F0] dark:border-[#232C47] p-4.5 space-y-3 shadow-2xs">
                <div className="flex items-center gap-2 text-[13.5px] font-bold text-[#0F172A] dark:text-white">
                  <Ban className="w-4 h-4 text-rose-600 dark:text-rose-400" />
                  <span>Cancellation Policy</span>
                </div>

                <BulletListEditor
                  value={cancellationPoliciesText}
                  onChange={setCancellationPoliciesText}
                  placeholder="e.g. 30 days or more: 15% of total package cost"
                  addButtonLabel="Add Cancellation Slab"
                  helperText="Cancellation charges and timeline conditions."
                  accentColor="rose"
                  textareaRows={7}
                />
              </div>
            </div>

            {/* Bottom Card: Note & Important Info */}
            <div className="bg-white dark:bg-[#151B2E] rounded-2xl border border-[#E2E8F0] dark:border-[#232C47] p-4.5 space-y-3 shadow-2xs">
              <div className="flex items-center gap-2 text-[13.5px] font-bold text-[#0F172A] dark:text-white">
                <FileText className="w-4 h-4 text-sky-600 dark:text-sky-400" />
                <span>Note &amp; Important Info</span>
              </div>

              <BulletListEditor
                value={bookingTermsText}
                onChange={setBookingTermsText}
                placeholder="e.g. Standard hotel check-in 15:00 hrs / check-out 11:00 hrs"
                addButtonLabel="Add Note"
                helperText="General notes, hotel timings, and important travel advisories."
                accentColor="sky"
                textareaRows={6}
              />
            </div>
          </div>
        )}

        {/* Tab 9: Summary & Pricing View */}
        {activeTab === 'summary' && (
          <div className="space-y-6 animate-in fade-in text-left">
            {/* Card 1 — Package Pricing */}
            <div className="bg-white dark:bg-[#151B2E] rounded-2xl border border-[#E2E8F0] dark:border-[#232C47] overflow-hidden shadow-2xs">
              {/* Royal Blue Header Banner */}
              <div className="bg-[#2563EB] px-5 py-3 text-white font-semibold text-[14px]">
                Package Pricing
              </div>

              {/* Form Body */}
              <div className="p-5 space-y-5">
                {/* 1. Currency Row */}
                <div className="max-w-[300px]">
                  <label className="block text-[12px] font-semibold text-[#0F172A] dark:text-white mb-1.5">
                    Currency <span className="text-rose-500">*</span>
                  </label>
                  <select
                    value={pricingCurrency}
                    onChange={(e) => setPricingCurrency(e.target.value as 'INR' | 'USD' | 'EUR' | 'AED')}
                    className="w-full bg-white dark:bg-[#111629] border border-[#E2E8F0] dark:border-[#26304D] rounded-xl px-3 py-2 text-[13px] text-[#0F172A] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                  >
                    <option value="INR">INR (₹) - Indian Rupee</option>
                    <option value="USD">USD ($) - US Dollar</option>
                    <option value="EUR">EUR (€) - Euro</option>
                    <option value="AED">AED - UAE Dirham</option>
                  </select>
                  <p className="text-[11px] text-[#64748B] dark:text-[#8E98B8] mt-1">
                    Select currency for this quotation
                  </p>
                </div>

                {/* 2. Per-Traveller Unit Prices */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5">
                  {/* Per Adult Price * */}
                  <div>
                    <label className="block text-[12px] font-semibold text-[#0F172A] dark:text-white mb-1.5">
                      Per Adult Price <span className="text-rose-500">*</span>
                    </label>
                    <div className="relative">
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[13px] text-[#64748B] dark:text-[#8E98B8] font-medium">
                        {getCurrencySymbol(pricingCurrency)}
                      </span>
                      <input
                        type="number"
                        min={0}
                        value={perAdultPrice}
                        onChange={(e) => setPerAdultPrice(e.target.value === '' ? '' : Number(e.target.value))}
                        className="w-full bg-white dark:bg-[#111629] border border-[#E2E8F0] dark:border-[#26304D] rounded-xl pl-8 pr-3.5 py-2.5 text-[13px] text-[#0F172A] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                      />
                    </div>
                    <p className="text-[11px] text-[#64748B] dark:text-[#8E98B8] mt-1">Required</p>
                  </div>

                  {/* Per CWB Price */}
                  <div>
                    <label className="block text-[12px] font-semibold text-[#0F172A] dark:text-white mb-1.5">
                      Per CWB Price
                    </label>
                    <div className="relative">
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[13px] text-[#64748B] dark:text-[#8E98B8] font-medium">
                        {getCurrencySymbol(pricingCurrency)}
                      </span>
                      <input
                        type="number"
                        min={0}
                        value={perCWBPrice}
                        onChange={(e) => setPerCWBPrice(e.target.value === '' ? '' : Number(e.target.value))}
                        className="w-full bg-white dark:bg-[#111629] border border-[#E2E8F0] dark:border-[#26304D] rounded-xl pl-8 pr-3.5 py-2.5 text-[13px] text-[#0F172A] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                      />
                    </div>
                  </div>

                  {/* Per CWOB Price */}
                  <div>
                    <label className="block text-[12px] font-semibold text-[#0F172A] dark:text-white mb-1.5">
                      Per CWOB Price
                    </label>
                    <div className="relative">
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[13px] text-[#64748B] dark:text-[#8E98B8] font-medium">
                        {getCurrencySymbol(pricingCurrency)}
                      </span>
                      <input
                        type="number"
                        min={0}
                        value={perCWOBPrice}
                        onChange={(e) => setPerCWOBPrice(e.target.value === '' ? '' : Number(e.target.value))}
                        className="w-full bg-white dark:bg-[#111629] border border-[#E2E8F0] dark:border-[#26304D] rounded-xl pl-8 pr-3.5 py-2.5 text-[13px] text-[#0F172A] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                      />
                    </div>
                  </div>

                  {/* Per Infant Price */}
                  <div>
                    <label className="block text-[12px] font-semibold text-[#0F172A] dark:text-white mb-1.5">
                      Per Infant Price
                    </label>
                    <div className="relative">
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[13px] text-[#64748B] dark:text-[#8E98B8] font-medium">
                        {getCurrencySymbol(pricingCurrency)}
                      </span>
                      <input
                        type="number"
                        min={0}
                        value={perInfantPrice}
                        onChange={(e) => setPerInfantPrice(e.target.value === '' ? '' : Number(e.target.value))}
                        className="w-full bg-white dark:bg-[#111629] border border-[#E2E8F0] dark:border-[#26304D] rounded-xl pl-8 pr-3.5 py-2.5 text-[13px] text-[#0F172A] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                      />
                    </div>
                  </div>

                  {/* Per Extra Bed Price */}
                  <div>
                    <label className="block text-[12px] font-semibold text-[#0F172A] dark:text-white mb-1.5">
                      Per Extra Bed Price
                    </label>
                    <div className="relative">
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[13px] text-[#64748B] dark:text-[#8E98B8] font-medium">
                        {getCurrencySymbol(pricingCurrency)}
                      </span>
                      <input
                        type="number"
                        min={0}
                        value={perExtraBedPrice}
                        onChange={(e) => setPerExtraBedPrice(e.target.value === '' ? '' : Number(e.target.value))}
                        className="w-full bg-white dark:bg-[#111629] border border-[#E2E8F0] dark:border-[#26304D] rounded-xl pl-8 pr-3.5 py-2.5 text-[13px] text-[#0F172A] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                      />
                    </div>
                    <p className="text-[11px] text-[#64748B] dark:text-[#8E98B8] mt-1">Optional</p>
                  </div>
                </div>

                {/* 3. Traveller Counts, Total Package Price & Tax Note */}
                <div className="grid grid-cols-2 sm:grid-cols-12 gap-3 items-start">
                  {/* Adults */}
                  <div className="col-span-1 sm:col-span-1">
                    <label className="block text-[11.5px] font-semibold text-[#0F172A] dark:text-white mb-1 truncate" title="Adults">
                      Adults
                    </label>
                    <input
                      type="number"
                      min={1}
                      value={adultsCountInput}
                      onChange={(e) => setAdultsCountInput(Math.max(1, parseInt(e.target.value) || 0))}
                      className="w-full bg-white dark:bg-[#111629] border border-[#E2E8F0] dark:border-[#26304D] rounded-xl px-2 py-2 text-[13px] text-center font-medium text-[#0F172A] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                    />
                  </div>

                  {/* CWB */}
                  <div className="col-span-1 sm:col-span-1">
                    <label className="block text-[11.5px] font-semibold text-[#0F172A] dark:text-white mb-1 truncate" title="Child With Bed">
                      CWB
                    </label>
                    <input
                      type="number"
                      min={0}
                      value={cwbCountInput}
                      onChange={(e) => setCwbCountInput(Math.max(0, parseInt(e.target.value) || 0))}
                      className="w-full bg-white dark:bg-[#111629] border border-[#E2E8F0] dark:border-[#26304D] rounded-xl px-2 py-2 text-[13px] text-center font-medium text-[#0F172A] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                    />
                  </div>

                  {/* CWOB */}
                  <div className="col-span-1 sm:col-span-1">
                    <label className="block text-[11.5px] font-semibold text-[#0F172A] dark:text-white mb-1 truncate" title="Child Without Bed">
                      CWOB
                    </label>
                    <input
                      type="number"
                      min={0}
                      value={cwobCountInput}
                      onChange={(e) => setCwobCountInput(Math.max(0, parseInt(e.target.value) || 0))}
                      className="w-full bg-white dark:bg-[#111629] border border-[#E2E8F0] dark:border-[#26304D] rounded-xl px-2 py-2 text-[13px] text-center font-medium text-[#0F172A] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                    />
                  </div>

                  {/* Infants */}
                  <div className="col-span-1 sm:col-span-1">
                    <label className="block text-[11.5px] font-semibold text-[#0F172A] dark:text-white mb-1 truncate" title="Infants">
                      Infants
                    </label>
                    <input
                      type="number"
                      min={0}
                      value={infantCountInput}
                      onChange={(e) => setInfantCountInput(Math.max(0, parseInt(e.target.value) || 0))}
                      className="w-full bg-white dark:bg-[#111629] border border-[#E2E8F0] dark:border-[#26304D] rounded-xl px-2 py-2 text-[13px] text-center font-medium text-[#0F172A] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                    />
                  </div>

                  {/* Extra Beds */}
                  <div className="col-span-1 sm:col-span-1">
                    <label className="block text-[11.5px] font-semibold text-[#0F172A] dark:text-white mb-1 truncate" title="Extra Beds">
                      Extra Beds
                    </label>
                    <input
                      type="number"
                      min={0}
                      value={extraBedCountInput}
                      onChange={(e) => setExtraBedCountInput(Math.max(0, parseInt(e.target.value) || 0))}
                      className="w-full bg-white dark:bg-[#111629] border border-[#E2E8F0] dark:border-[#26304D] rounded-xl px-2 py-2 text-[13px] text-center font-medium text-[#0F172A] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                    />
                  </div>

                  {/* Base Package Cost (auto or manual override) */}
                  <div className="col-span-2 sm:col-span-3">
                    <div className="flex items-center justify-between mb-1">
                      <label className="block text-[11.5px] font-semibold text-[#0F172A] dark:text-white">
                        Base Package Cost
                      </label>
                      {manualTotalOverride !== null && (
                        <button
                          type="button"
                          onClick={() => setManualTotalOverride(null)}
                          className="text-[10px] text-[#5B46F6] hover:underline cursor-pointer font-medium"
                          title="Reset to calculated base total from pax and services"
                        >
                          Reset Auto
                        </button>
                      )}
                    </div>
                    <div className="relative">
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[13px] text-[#64748B] dark:text-[#8E98B8] font-medium">
                        {getCurrencySymbol(pricingCurrency)}
                      </span>
                      <input
                        type="number"
                        min={0}
                        value={manualTotalOverride !== null ? manualTotalOverride : (basePackageCost || '')}
                        onChange={(e) => setManualTotalOverride(e.target.value === '' ? null : Number(e.target.value))}
                        className="w-full bg-white dark:bg-[#111629] border border-[#E2E8F0] dark:border-[#26304D] rounded-xl pl-8 pr-3 py-2 text-[13px] font-bold text-[#0F172A] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#5B46F6]"
                        placeholder="0.00"
                      />
                    </div>
                  </div>

                  {/* Tax Note on Total Price * */}
                  <div className="col-span-2 sm:col-span-4">
                    <label className="block text-[11.5px] font-semibold text-[#0F172A] dark:text-white mb-1">
                      Tax Note on Total Price <span className="text-rose-500">*</span>
                    </label>
                    <select
                      value={taxNote}
                      onChange={(e) => setTaxNote(e.target.value)}
                      className="w-full bg-white dark:bg-[#111629] border border-[#E2E8F0] dark:border-[#26304D] rounded-xl px-3 py-2 text-[13px] text-[#0F172A] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                    >
                      {TAX_NOTE_OPTIONS.map((opt) => (
                        <option key={opt.value || 'empty'} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                    <p className="text-[11px] text-[#64748B] dark:text-[#8E98B8] mt-1">
                      Shown near total price in weblinks &amp; PDFs
                    </p>
                  </div>
                </div>

                {/* Live GST / TCS Percentage Calculator & Final Total Sync */}
                <TaxCalculatorPanel
                  taxNote={taxNote}
                  gstPercent={gstPercent}
                  setGstPercent={setGstPercent}
                  tcsPercent={tcsPercent}
                  onChangeTcsPercent={handleTcsPercentChange}
                  taxCalcMode={taxCalcMode}
                  setTaxCalcMode={setTaxCalcMode}
                  tcsOnBaseOnly={tcsOnBaseOnly}
                  setTcsOnBaseOnly={setTcsOnBaseOnly}
                  taxSummary={taxSummary}
                  currencySymbol={getCurrencySymbol(pricingCurrency)}
                />

                {/* 4. Net Amount & Auto-Calculated Margin */}
                <div className="grid grid-cols-1 sm:grid-cols-12 gap-4">
                  {/* Net Amount */}
                  <div className="sm:col-span-4">
                    <label className="block text-[12px] font-semibold text-[#0F172A] dark:text-white mb-1.5">
                      Net Amount
                    </label>
                    <div className="relative">
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[13px] text-[#64748B] dark:text-[#8E98B8] font-medium">
                        {getCurrencySymbol(pricingCurrency)}
                      </span>
                      <input
                        type="number"
                        min={0}
                        value={netAmount}
                        onChange={(e) => setNetAmount(e.target.value === '' ? '' : Number(e.target.value))}
                        className="w-full bg-white dark:bg-[#111629] border border-[#E2E8F0] dark:border-[#26304D] rounded-xl pl-8 pr-3 py-2 text-[13px] text-[#0F172A] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                      />
                    </div>
                    <p className="text-[11px] text-[#64748B] dark:text-[#8E98B8] mt-1">
                      Enter net amount to calculate margin
                    </p>
                  </div>

                  {/* Margin */}
                  <div className="sm:col-span-4">
                    <label className="block text-[12px] font-semibold text-[#0F172A] dark:text-white mb-1.5">
                      Margin
                    </label>
                    <div className="relative">
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[13px] text-[#64748B] dark:text-[#8E98B8] font-medium">
                        {getCurrencySymbol(pricingCurrency)}
                      </span>
                      <input
                        type="text"
                        readOnly
                        value={`${margin >= 0 ? '' : '-'}${Math.abs(margin).toLocaleString('en-IN', {
                          minimumFractionDigits: 2,
                          maximumFractionDigits: 2,
                        })}`}
                        className={`w-full bg-[#F8FAFC] dark:bg-[#111629] border border-[#E2E8F0] dark:border-[#26304D] rounded-xl pl-8 pr-3 py-2 text-[13px] font-bold focus:outline-none cursor-default ${
                          margin >= 0
                            ? 'text-emerald-600 dark:text-emerald-400'
                            : 'text-rose-600 dark:text-rose-400'
                        }`}
                      />
                    </div>
                    <p className="text-[11px] text-[#64748B] dark:text-[#8E98B8] mt-1">
                      Total Amount - Net Amount
                    </p>
                  </div>
                </div>

                {/* 5. Package Pricing Breakdown Callout */}
                <div className="rounded-xl bg-[#EFF6FF] dark:bg-[#172554]/40 border border-[#DBEAFE] dark:border-[#1E3A8A] p-4 space-y-1.5">
                  <div className="flex items-center gap-2 text-[13px] font-bold text-[#0F172A] dark:text-white">
                    <Info className="w-4 h-4 text-[#2563EB]" />
                    <span>Package Pricing Breakdown</span>
                  </div>
                  {totalPackagePrice === 0 ? (
                    <p className="text-[12.5px] text-[#475569] dark:text-[#CBD5E1]">
                      Enter prices to see the breakdown.
                    </p>
                  ) : (
                    <div className="space-y-1 text-[12.5px] text-[#334155] dark:text-[#CBD5E1] pt-1">
                      {Number(perAdultPrice) > 0 && (
                        <div className="flex items-center justify-between">
                          <span>• {adultsCountInput} Adult(s) × {formatCurrencyAmount(Number(perAdultPrice))}</span>
                          <span className="font-semibold">{formatCurrencyAmount(adultsCountInput * Number(perAdultPrice))}</span>
                        </div>
                      )}
                      {Number(cwbCountInput) > 0 && Number(perCWBPrice) > 0 && (
                        <div className="flex items-center justify-between">
                          <span>• {cwbCountInput} CWB × {formatCurrencyAmount(Number(perCWBPrice))}</span>
                          <span className="font-semibold">{formatCurrencyAmount(cwbCountInput * Number(perCWBPrice))}</span>
                        </div>
                      )}
                      {Number(cwobCountInput) > 0 && Number(perCWOBPrice) > 0 && (
                        <div className="flex items-center justify-between">
                          <span>• {cwobCountInput} CWOB × {formatCurrencyAmount(Number(perCWOBPrice))}</span>
                          <span className="font-semibold">{formatCurrencyAmount(cwobCountInput * Number(perCWOBPrice))}</span>
                        </div>
                      )}
                      {Number(infantCountInput) > 0 && Number(perInfantPrice) > 0 && (
                        <div className="flex items-center justify-between">
                          <span>• {infantCountInput} Infant(s) × {formatCurrencyAmount(Number(perInfantPrice))}</span>
                          <span className="font-semibold">{formatCurrencyAmount(infantCountInput * Number(perInfantPrice))}</span>
                        </div>
                      )}
                      {Number(extraBedCountInput) > 0 && Number(perExtraBedPrice) > 0 && (
                        <div className="flex items-center justify-between">
                          <span>• {extraBedCountInput} Extra Bed(s) × {formatCurrencyAmount(Number(perExtraBedPrice))}</span>
                          <span className="font-semibold">{formatCurrencyAmount(extraBedCountInput * Number(perExtraBedPrice))}</span>
                        </div>
                      )}
                      {includedServiceSectionsTotal > 0 && (
                        <div className="flex items-center justify-between">
                          <span>• Included Service Sections</span>
                          <span className="font-semibold">{formatCurrencyAmount(includedServiceSectionsTotal)}</span>
                        </div>
                      )}
                      {taxSummary.gstAdded > 0 && (
                        <div className="flex items-center justify-between">
                          <span>• GST ({taxSummary.gstPercent}%)</span>
                          <span className="font-semibold">+ {formatCurrencyAmount(taxSummary.gstAdded)}</span>
                        </div>
                      )}
                      {taxSummary.tcsAdded > 0 && (
                        <div className="flex items-center justify-between">
                          <span>• TCS ({taxSummary.tcsPercent}%)</span>
                          <span className="font-semibold">+ {formatCurrencyAmount(taxSummary.tcsAdded)}</span>
                        </div>
                      )}
                      <div className="flex items-center justify-between pt-1 border-t border-blue-200 dark:border-blue-800/60 font-bold text-[#0F172A] dark:text-white">
                        <span>Total Package Price</span>
                        <span className="text-[#2563EB]">{formatCurrencyAmount(totalPackagePrice)}</span>
                      </div>
                    </div>
                  )}
                </div>

                {/* 6. 4 Display & PDF Checkboxes */}
                <div className="space-y-2.5 text-[13px] text-[#0F172A] dark:text-white pt-1">
                  <label className="flex items-center gap-2.5 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={showServiceChargesSeparately}
                      onChange={(e) => setShowServiceChargesSeparately(e.target.checked)}
                      className="w-4 h-4 rounded border-[#E2E8F0] dark:border-[#26304D] text-[#2563EB] focus:ring-[#2563EB]"
                    />
                    <span>Show Service Charges Separately in PDF (does not affect final total)</span>
                  </label>

                  <label className="flex items-center gap-2.5 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={markServiceChargesOutside}
                      onChange={(e) => setMarkServiceChargesOutside(e.target.checked)}
                      className="w-4 h-4 rounded border-[#E2E8F0] dark:border-[#26304D] text-[#2563EB] focus:ring-[#2563EB]"
                    />
                    <span>Mark Service Charges as Outside Land Package Cost (does not affect final total)</span>
                  </label>

                  <label className="flex items-center gap-2.5 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={hidePricingInWeblink}
                      onChange={(e) => setHidePricingInWeblink(e.target.checked)}
                      className="w-4 h-4 rounded border-[#E2E8F0] dark:border-[#26304D] text-[#2563EB] focus:ring-[#2563EB]"
                    />
                    <span>Hide Pricing in Weblink and PDFs</span>
                  </label>

                  <label className="flex items-center gap-2.5 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={showIndividualPricingProminently}
                      onChange={(e) => setShowIndividualPricingProminently(e.target.checked)}
                      className="w-4 h-4 rounded border-[#E2E8F0] dark:border-[#26304D] text-[#2563EB] focus:ring-[#2563EB]"
                    />
                    <span>Show Individual Pricing Prominently</span>
                  </label>
                </div>

                {/* 7. Service Sections Pricing Callout */}
                <div className="rounded-xl bg-[#FFFBEB] dark:bg-[#422006]/25 border-l-4 border-l-[#F59E0B] border border-[#FEF3C7] dark:border-[#854D0E]/40 p-4 space-y-1 text-[12.5px]">
                  <div className="font-bold text-[#0F172A] dark:text-white">
                    Service Sections Pricing (For PDF Display)
                  </div>
                  {includedSectionsWithAmount.length === 0 ? (
                    <p className="text-[#64748B] dark:text-[#8E98B8]">
                      No included service sections with amounts entered yet.
                    </p>
                  ) : (
                    <div className="space-y-1 text-[#334155] dark:text-[#CBD5E1] pt-1">
                      {includedSectionsWithAmount.map((sec, idx) => (
                        <div key={idx} className="flex items-center justify-between">
                          <span>• {sec.label}</span>
                          <span className="font-semibold">{formatCurrencyAmount(sec.amount)}</span>
                        </div>
                      ))}
                    </div>
                  )}
                  <div className="pt-1.5 border-t border-amber-200/60 dark:border-amber-900/40 flex items-center justify-between font-medium text-[#0F172A] dark:text-white">
                    <span>Total Services Amount:</span>
                    <span className="font-bold">{formatCurrencyAmount(includedServiceSectionsTotal)}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Card 2 — Initial Payment Details */}
            <div className="bg-white dark:bg-[#151B2E] rounded-2xl border border-[#E2E8F0] dark:border-[#232C47] overflow-hidden shadow-2xs">
              <div className="bg-[#059669] px-5 py-3 text-white font-semibold text-[14px]">
                Initial Payment Details
              </div>
              <div className="p-5 grid grid-cols-1 sm:grid-cols-2 gap-4 text-left">
                <div>
                  <label className="block text-[12px] font-semibold text-[#0F172A] dark:text-white mb-1.5">
                    Initial Amount for Booking
                  </label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[13px] text-[#64748B] dark:text-[#8E98B8] font-medium">
                      {getCurrencySymbol(pricingCurrency)}
                    </span>
                    <input
                      type="number"
                      min={0}
                      value={initialBookingAmount}
                      onChange={(e) => setInitialBookingAmount(e.target.value === '' ? '' : Number(e.target.value))}
                      placeholder="Amount required to confirm booking"
                      className="w-full bg-white dark:bg-[#111629] border border-[#E2E8F0] dark:border-[#26304D] rounded-xl pl-8 pr-3.5 py-2.5 text-[13px] text-[#0F172A] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#059669]"
                    />
                  </div>
                  <p className="text-[11px] text-[#64748B] dark:text-[#8E98B8] mt-1">
                    Enter the initial amount required to confirm the booking.
                  </p>
                </div>

                <div>
                  <label className="block text-[12px] font-semibold text-[#0F172A] dark:text-white mb-1.5">
                    Payment Link
                  </label>
                  <input
                    type="url"
                    value={paymentGatewayLink}
                    onChange={(e) => setPaymentGatewayLink(e.target.value)}
                    placeholder="https://example.com/pay"
                    className="w-full bg-white dark:bg-[#111629] border border-[#E2E8F0] dark:border-[#26304D] rounded-xl px-3.5 py-2.5 text-[13px] text-[#0F172A] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#059669]"
                  />
                  <p className="text-[11px] text-[#64748B] dark:text-[#8E98B8] mt-1">
                    Enter the payment gateway link for the client to make the payment.
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* 4. Card 3 — Quotation Summary */}
      <div className="bg-white dark:bg-[#151B2E] rounded-2xl border border-[#E2E8F0] dark:border-[#232C47] overflow-hidden shadow-2xs text-left">
        <div className="bg-gradient-to-r from-[#059669] to-[#10B981] px-5 py-3 flex items-center gap-2 text-white font-semibold text-[14px] shadow-xs">
          <Receipt className="w-4 h-4" />
          <span>Quotation Summary</span>
        </div>

        <div className="p-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          {/* Left Column (lg:col-span-6) */}
          <div className="lg:col-span-6 space-y-2.5 text-[13px]">
            <div className="flex items-center justify-between py-1 border-b border-[#F1F5F9] dark:border-[#232C47]">
              <span className="text-[#64748B] dark:text-[#8E98B8]">Client Name</span>
              <span className="font-bold text-[#0F172A] dark:text-white">{clientName}</span>
            </div>

            <div className="flex items-center justify-between py-1 border-b border-[#F1F5F9] dark:border-[#232C47]">
              <span className="text-[#64748B] dark:text-[#8E98B8]">Contact</span>
              <span className="font-semibold text-[#0F172A] dark:text-white">
                {clientPhone || targetLead?.phone || '93435 68400'} / {targetLead?.email || 'N/A'}
              </span>
            </div>

            <div className="flex items-center justify-between py-1 border-b border-[#F1F5F9] dark:border-[#232C47]">
              <span className="text-[#64748B] dark:text-[#8E98B8]">Destination</span>
              <span className="font-semibold text-[#0F172A] dark:text-white">
                {customDestination} ({getCityBreakdown()})
              </span>
            </div>

            <div className="flex items-center justify-between py-1">
              <span className="text-[#64748B] dark:text-[#8E98B8]">Duration & Pax</span>
              <span className="font-semibold text-[#0F172A] dark:text-white">
                {customNights} Nights / {customDays} Days · {adultsCountInput} Adults, {cwbCountInput + cwobCountInput} Child
              </span>
            </div>
          </div>

          {/* Right Column (lg:col-span-6) */}
          <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Emerald Card */}
            <div className="bg-gradient-to-br from-[#059669] to-[#10B981] rounded-2xl p-5 text-white shadow-sm flex flex-col justify-between">
              <div>
                <div className="text-[11px] font-bold uppercase tracking-wider text-white/85">
                  FINAL QUOTATION TOTAL
                </div>
                <div className="text-[26px] font-extrabold tracking-tight mt-1">
                  {formatCurrencyAmount(finalQuotationTotal)}
                </div>
              </div>
              <div className="text-[11.5px] text-white/80 mt-1">
                (Package Price)
              </div>
            </div>

            {/* Amber-Orange Card */}
            <div className="bg-gradient-to-br from-[#D97706] to-[#F59E0B] rounded-2xl p-5 text-white shadow-sm flex flex-col justify-between">
              <div>
                <div className="text-[11px] font-bold uppercase tracking-wider text-white/85">
                  ADD-ON SERVICES TOTAL
                </div>
                <div className="text-[26px] font-extrabold tracking-tight mt-1">
                  {formatCurrencyAmount(includedAddonsTotal + optionalAddonsTotal)}
                </div>
              </div>
              <div className="text-[11.5px] text-white/90 mt-1">
                {includedAddonsTotal > 0
                  ? `Included in Base Cost (${formatCurrencyAmount(includedAddonsTotal)})`
                  : optionalAddonsTotal > 0
                    ? `Optional client add-ons (${formatCurrencyAmount(optionalAddonsTotal)})`
                    : 'No paid add-on selected'}
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Action Row */}
        <div className="px-6 py-4 border-t border-[#F1F5F9] dark:border-[#232C47] flex items-center justify-end gap-3 bg-[#FAFBFC] dark:bg-[#111629]/60">
          <button
            type="button"
            onClick={() => {
              if (targetLead) {
                navigate(`/leads/${targetLead.id}`);
              } else {
                navigate('/quotations');
              }
            }}
            className="bg-white dark:bg-[#151B2E] border border-[#E2E8F0] dark:border-[#26304D] text-[#334155] dark:text-[#CBD5E1] hover:bg-slate-50 dark:hover:bg-[#1E2640] rounded-xl px-4 py-2 text-[13px] font-semibold cursor-pointer transition-colors shadow-2xs"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleSaveCurrentAsTemplate}
            className="bg-white dark:bg-[#151B2E] border border-[#E2E8F0] dark:border-[#26304D] text-[#334155] dark:text-[#CBD5E1] hover:bg-slate-50 dark:hover:bg-[#1E2640] rounded-xl px-4 py-2 text-[13px] font-semibold inline-flex items-center gap-1.5 cursor-pointer transition-colors shadow-2xs"
          >
            <BookmarkPlus className="w-4 h-4 text-[#5B46F6]" />
            <span>Save as Quotation Template</span>
          </button>
          <button
            type="button"
            onClick={handleSaveAndPreviewPdf}
            className="bg-[#0B2545] hover:bg-[#1D63B8] text-white rounded-xl px-4 py-2 text-[13px] font-semibold inline-flex items-center gap-1.5 shadow-xs cursor-pointer transition-colors"
          >
            <FileDown className="w-4 h-4" />
            <span>Save &amp; Preview PDF</span>
          </button>
          <button
            type="button"
            onClick={handleCreateQuotation}
            className="bg-[#5B46F6] hover:bg-[#4F46E5] text-white rounded-xl px-5 py-2 text-[13px] font-semibold inline-flex items-center gap-1.5 shadow-xs cursor-pointer transition-colors active:scale-[0.99]"
          >
            <Save className="w-4 h-4" />
            <span>{isEditMode ? 'Update Quotation' : 'Create Quotation'}</span>
          </button>
        </div>
      </div>

      {/* 5. Sticky Bottom Bar */}
      <div className="fixed bottom-0 left-0 lg:left-[230px] right-0 z-30 bg-white/95 dark:bg-[#151B2E]/95 backdrop-blur-xs border-t border-[#E2E8F0] dark:border-[#232C47] px-6 py-3.5 flex items-center justify-between gap-4 shadow-lg">
        <div className="text-[13px] text-[#475569] dark:text-[#94A3B8]">
          Total{' '}
          <strong className="text-[15px] font-extrabold text-[#0F172A] dark:text-white">
            {formatCurrencyAmount(finalQuotationTotal)}
          </strong>{' '}
          · Version {version || '1'}
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => {
              if (targetLead) {
                navigate(`/leads/${targetLead.id}`);
              } else {
                navigate('/quotations');
              }
            }}
            className="bg-[#F8FAFC] dark:bg-[#1E2640] border border-[#E2E8F0] dark:border-[#2E3A5C] text-[#334155] dark:text-[#CBD5E1] hover:bg-slate-100 dark:hover:bg-[#283254] rounded-xl px-4 py-2 text-[13px] font-semibold cursor-pointer transition-colors shadow-2xs"
          >
            Cancel
          </button>

          <button
            type="button"
            onClick={handleSaveCurrentAsTemplate}
            className="bg-[#F8FAFC] dark:bg-[#1E2640] border border-[#E2E8F0] dark:border-[#2E3A5C] text-[#334155] dark:text-[#CBD5E1] hover:bg-slate-100 dark:hover:bg-[#283254] rounded-xl px-4 py-2 text-[13px] font-semibold inline-flex items-center gap-1.5 cursor-pointer transition-colors shadow-2xs"
          >
            <BookmarkPlus className="w-4 h-4 text-[#5B46F6]" />
            <span>Save as Quotation Template</span>
          </button>

          <button
            type="button"
            onClick={handleSaveAndPreviewPdf}
            className="bg-[#0B2545] hover:bg-[#1D63B8] text-white rounded-xl px-4 py-2 text-[13px] font-semibold inline-flex items-center gap-1.5 shadow-xs cursor-pointer transition-colors"
          >
            <FileDown className="w-4 h-4" />
            <span>Save &amp; Preview PDF</span>
          </button>

          <button
            type="button"
            onClick={handleCreateQuotation}
            className="bg-[#5B46F6] hover:bg-[#4F46E5] text-white rounded-xl px-5 py-2 text-[13px] font-semibold inline-flex items-center gap-1.5 shadow-xs cursor-pointer transition-colors"
          >
            <Save className="w-4 h-4" />
            <span>{isEditMode ? 'Update Quotation' : 'Create Quotation'}</span>
          </button>
        </div>
      </div>

      {/* Autocomplete Datalists for 100% Free Typing */}
      <datalist id="hotel-names-list">
        {masterHotels?.map((h) => (
          <option key={h.id} value={`${h.name} (${h.category})`} />
        ))}
        <option value="Vivanta Dal View (5 Star)" />
        <option value="The Lalit Grand Palace (5 Star)" />
        <option value="Hotel Royal Heritage (3 Star)" />
        <option value="Four Points by Sheraton (4 Star)" />
        <option value="Pine N Peak (5 Star)" />
        <option value="Hotel Heevan (4 Star)" />
        <option value="The Khyber Himalayan Resort & Spa (5 Star)" />
        <option value="Grand Mumtaz Resorts (4 Star)" />
      </datalist>

      <datalist id="city-names-list">
        {filterCitiesStrictlyByDestination(
          masterCities || [],
          customDestination,
          masterDestinations
        ).map((c) => (
          <option key={c.id} value={c.name} />
        ))}
      </datalist>

      <datalist id="destinations-list">
        {masterDestinations?.map((d) => (
          <option key={d.id} value={d.name} />
        ))}
      </datalist>

      <datalist id="airlines-list">
        {masterAirlines?.map((a) => (
          <option key={a.id} value={a.iataCode ? `${a.name} (${a.iataCode})` : a.name} />
        ))}
      </datalist>

      <datalist id="star-category-list">
        <option value="3 Star" />
        <option value="4 Star" />
        <option value="5 Star" />
        <option value="Heritage / Boutique" />
        <option value="Luxury Resort" />
      </datalist>

      <datalist id="room-types-list">
        <option value="Premium Room" />
        <option value="Deluxe Valley View" />
        <option value="Executive Suite" />
        <option value="Pine View Suite" />
        <option value="Heritage Suite" />
        <option value="Standard Room" />
        <option value="Club Room" />
      </datalist>

      <datalist id="meal-plans-list">
        <option value="Breakfast Only (CP)" />
        <option value="Breakfast + Dinner (MAP)" />
        <option value="All Meals (AP)" />
        <option value="Room Only (EP)" />
      </datalist>

      <datalist id="activity-suggestions-list">
        {masterSightseeing?.map((s) => (
          <option key={s.id} value={s.title} />
        ))}
        <option value="Srinagar Airport Arrival & Hotel Transfer" />
        <option value="Srinagar local sightseeing" />
        <option value="Sonamarg Day Trip from Srinagar" />
        <option value="Srinagar to Pahalgam Transfer" />
        <option value="Check-out and Departure Transfer" />
        <option value="Dal Lake Shikara Ride" />
        <option value="Mughal Gardens Tour (Nishat & Shalimar)" />
        <option value="Gulmarg Day Excursion with Gondola Phase 1 & 2" />
        <option value="Betaab Valley & Aru Valley Tour" />
        <option value="Shankaracharya Temple Visit" />
        <option value="Doodhpathri Day Trip" />
      </datalist>

      <datalist id="vehicle-types-list">
        {masterVehicles?.map((v) => (
          <option key={v.id} value={formatVehicleOptionLabel(v)} />
        ))}
      </datalist>

      <datalist id="vehicle-scopes-list">
        <option value="All Intercity Sightseeing & Transfers" />
        <option value="Airport Pick & Drop Only" />
        <option value="Disposal 8 hrs / 80 km per day" />
        <option value="Point-to-Point Sightseeing & Excursions" />
      </datalist>

      <datalist id="cruise-lines-list">
        {masterCruises?.map((c) => (
          <option key={c.id} value={c.name} />
        ))}
        <option value="Cordelia Cruises (Mumbai - Goa - Lakshadweep)" />
        <option value="Costa Cruises (Mediterranean / Dubai)" />
        <option value="Royal Caribbean International" />
        <option value="Norwegian Cruise Line" />
        <option value="Princess Cruises" />
      </datalist>

      <datalist id="cruise-cabins-list">
        {Array.from(
          new Set([
            ...(masterCruises
              ?.find((mc) => mc.name.toLowerCase() === (cruiseLine || '').trim().toLowerCase())
              ?.roomTypes?.map((rt) => rt.name)
              .filter(Boolean) || []),
            'Ocean View Stateroom',
            'Interior Stateroom',
            'Balcony Stateroom',
            'Mini Suite with Private Balcony',
            'Chairman Luxury Suite',
            'Upper Deck Seat',
            'Open Air Deck',
            'VIP Table',
          ])
        ).map((cab) => (
          <option key={cab} value={cab} />
        ))}
      </datalist>

      <datalist id="visa-types-list">
        {masterVisaTypes?.map((v) => (
          <option key={v.id} value={v.name} />
        ))}
        <option value="Tourist eVisa (30 Days)" />
        <option value="Tourist Sticker Visa (Single Entry)" />
        <option value="Tourist Sticker Visa (Multiple Entry)" />
        <option value="Express Visa Assistance" />
        <option value="Transit Visa (96 Hours)" />
      </datalist>

      <datalist id="addon-services-list">
        {masterAddons?.map((a) => (
          <option key={a.id} value={a.name} />
        ))}
      </datalist>

      {/* Activity Modals */}
      {renderActivityModals()}

      {/* Hotel Modals */}
      {renderHotelModals()}

      {/* Builder Chooser Modal */}
      {renderBuilderChooserModal()}
    </div>
  );
};

export default CreateQuotationPage;
