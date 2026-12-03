import React, { useContext, useMemo, useState } from 'react';
import {
  Car,
  Check,
  IdCard,
  Plane,
  Ship,
  Sparkles,
  Star,
  X,
} from 'lucide-react';
import {
  SKYRA_DEFAULT_LOGO,
  SKYRA_DEFAULT_NAME,
  SKYRA_DEFAULT_TAGLINE,
} from '@/components/common/SkyraLogo';
import { QuotationContext } from '@/context/QuotationContext';
import {
  DEFAULT_TRAVEL_HERO_IMAGE,
  resolveDestinationHeroImage,
} from '@/data/destinationHeroImages';
import { getDestinationDefaultCoverUrl } from '@/data/masterCoverPhotos';
import {
  isAutoHotelPoolImage,
  isDeprecatedOrStockHotelImage,
  resolveHospitalityFallbackImage,
  sanitizeHotelImageUrl,
} from '@/data/masterHotels';
import {
  canonicalDestinationKey,
  findMasterDestinationMatch,
} from '@/data/masterDestinations';
import { resolveItineraryActivityPhoto } from '@/data/masterSightseeing';
import { resolveAirlineBrandMeta } from '@/data/masterAirlines';
import {
  getCruisePhoto,
  isOvernightCruise,
  stripHtmlToPlainText,
} from '@/data/masterCruises';
import { resolveVehicleDisplayMeta } from '@/data/masterVehicles';
import { stripAddonFormatting } from '@/data/masterAddonServices';
import { loadSkyraGuestReviews } from '@/data/defaultGuestReviews';
import { handleImageFallbackError, resolveCrmImageUrl } from '@/utils/crmImageRegistry';
import { formatTaxNoteForPdf } from '@/lib/taxCalculator';
import { formatINR } from '@/lib/utils';
import {
  CompanyProfile,
  GuestReview,
  Hotel,
  ItineraryDay,
  MasterDestination,
  MasterHotel,
  MasterSightseeingItem,
  PdfCoverPhoto,
  Quotation,
  QuotationHotelOptionGroup,
} from '@/types/quotation';

export interface QuotationPdfBrochureProps {
  quotation: Quotation;
  hidePricing?: boolean;
  masterHotels?: MasterHotel[];
  masterSightseeing?: MasterSightseeingItem[];
  masterDestinations?: MasterDestination[];
  pdfCoverPhotos?: PdfCoverPhoto[];
  guestReviews?: GuestReview[];
  selectedCoverPhotoUrl?: string;
  companyProfile?: CompanyProfile;
}

const DEFAULT_PHONE = '9148306006';
const DEFAULT_EMAIL = 'skyraholidays.travel@gmail.com';
const DEFAULT_ADDRESS =
  'No 200, 4th Block, Ramakrishna Nagar, Bengaluru, Karnataka 560096';

const SERIF_FONT = { fontFamily: "'Georgia', 'Times New Roman', serif" };

function formatMoney(amount: number, currency?: string): string {
  const safeAmount = Number.isFinite(amount) ? Math.round(amount) : 0;
  if (!currency || currency.toUpperCase() === 'INR') {
    return formatINR(safeAmount);
  }
  try {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currency.toUpperCase(),
      maximumFractionDigits: 0,
    }).format(safeAmount);
  } catch {
    return `${currency.toUpperCase()} ${safeAmount.toLocaleString()}`;
  }
}

export function cleanBulletText(line: string): string {
  return (line || '')
    .replace(/^[\s•▪\u2022\u2023\u25CF\u25CB\u25E6\u00B7\u2013\u2014\-\*✓✔➤►]+/, '')
    .replace(/\.{2,}/g, '.')
    .trim();
}

function splitBullets(text?: string): string[] {
  if (!text) return [];
  return text
    .split(/\r?\n|•|▪/)
    .map((line) => cleanBulletText(line))
    .filter(Boolean);
}

function formatShortDate(raw?: string): string {
  if (!raw) return '';
  const trimmed = raw.trim();
  const parsed = new Date(trimmed);
  if (!Number.isNaN(parsed.getTime()) && /^\d{4}-\d{2}-\d{2}/.test(trimmed)) {
    return parsed.toLocaleDateString('en-GB', {
      day: '2-digit',
      month: 'short',
    });
  }
  return trimmed;
}

function deduplicateHotels(hotels: Hotel[]): Hotel[] {
  const seen = new Set<string>();
  const result: Hotel[] = [];
  for (const hotel of hotels) {
    const key = `${(hotel.optionGroup || '').toLowerCase()}__${(hotel.name || '').toLowerCase()}__${(hotel.city || '').toLowerCase()}__${(hotel.roomType || '').toLowerCase()}__${(hotel.mealPlan || '').toLowerCase()}`;
    if (!seen.has(key)) {
      seen.add(key);
      result.push(hotel);
    }
  }
  return result;
}

function resolveHotelOptionGroups(
  quotation: Quotation,
  fallbackNights: number,
  allowFallbackCard: boolean
): QuotationHotelOptionGroup[] {
  if (quotation.hotelOptions && quotation.hotelOptions.length > 0) {
    const populated = quotation.hotelOptions.filter(
      (opt) => Array.isArray(opt.hotels) && opt.hotels.length > 0
    );
    if (populated.length > 0) {
      return populated;
    }
  }

  const rawHotels = quotation.hotels || [];
  if (rawHotels.length > 0) {
    const unique = deduplicateHotels(rawHotels);
    const groups = new Map<string, Hotel[]>();
    unique.forEach((h) => {
      const optTitle =
        (h.optionGroup || h.inclusions?.[0] || 'Standard Package').trim() ||
        'Standard Package';
      if (!groups.has(optTitle)) groups.set(optTitle, []);
      groups.get(optTitle)!.push(h);
    });

    return Array.from(groups.entries()).map(([title, list], idx) => ({
      id: `opt-${idx + 1}`,
      title,
      packageAmount: list.reduce((sum, h) => sum + (Number(h.totalCost) || 0), 0),
      hotels: list.map((h) => ({
        id: h.id,
        city: h.city || quotation.destination || 'Destination',
        hotelName: h.name,
        starRating: h.starRating || 4,
        roomType: h.roomType || 'Deluxe Room',
        mealPlan: h.mealPlan || 'CP (Breakfast)',
        checkIn: h.checkInDate,
        checkInTime: h.checkInTime,
        checkOut: h.checkOutDate,
        checkOutTime: h.checkOutTime,
        nights: h.nights || 1,
        roomsCount: h.roomsCount || 1,
        amount: h.totalCost,
        remark: h.remark,
        imageUrl: h.imageUrl,
      })),
    }));
  }

  if (!allowFallbackCard) {
    return [];
  }

  return [
    {
      id: 'fallback-opt',
      title: 'Standard Package',
      hotels: [
        {
          id: 'fallback-hotel',
          hotelName: `${quotation.destination || 'Signature'} Curated Resort`,
          city: quotation.destination || 'Destination Center',
          starRating: 4,
          roomType: 'Deluxe Room',
          mealPlan: 'CP (Breakfast)',
          nights: Math.max(1, fallbackNights),
          checkIn: quotation.startDate,
          checkOut: quotation.endDate,
          roomsCount: 1,
        },
      ],
    },
  ];
}

function buildNormalizedItinerary(
  quotation: Quotation,
  primaryHotels: { city?: string; hotelName?: string }[]
): ItineraryDay[] {
  const sourceDays =
    quotation.days && quotation.days.length > 0
      ? quotation.days
      : quotation.itinerary || [];
  const sorted = [...sourceDays].sort(
    (a, b) => (a.dayNumber || 0) - (b.dayNumber || 0)
  );
  const targetDays = Math.max(sorted.length, quotation.durationDays || 1);

  if (sorted.length >= targetDays) {
    return sorted;
  }

  const normalized: ItineraryDay[] = [...sorted];
  const fallbackCity =
    primaryHotels[0]?.city || quotation.destination || 'Signature Destination';

  for (let dayNum = sorted.length + 1; dayNum <= targetDays; dayNum++) {
    const isDeparture = dayNum === targetDays && targetDays > 1;
    const isArrival = dayNum === 1;
    const hotelMatch =
      primaryHotels[
        Math.min(Math.max(0, dayNum - 1), Math.max(0, primaryHotels.length - 1))
      ];
    const dayCity = hotelMatch?.city || fallbackCity;

    normalized.push({
      id: `auto-day-${dayNum}`,
      dayNumber: dayNum,
      title: isArrival
        ? `Arrival in ${dayCity}`
        : isDeparture
          ? `${dayCity} & Departure`
          : `${dayCity} Sightseeing`,
      destination: dayCity,
      description: isArrival
        ? `Arrive at ${dayCity} and meet your representative.\nProceed toward hotel with scenic en-route photo stops.\nCheck in to the hotel and enjoy evening at leisure.`
        : isDeparture
          ? `After breakfast, check out from the hotel.\nProceed for airport / railway station transfer for your onward journey.`
          : `After breakfast, proceed for a full-day sightseeing tour.\nExplore iconic attractions, viewpoints, and scenic landscapes in ${dayCity}.\nReturn to the hotel.`,
      activities: isArrival
        ? ['Arrival Assistance', 'Private Hotel Transfer']
        : isDeparture
          ? ['Hotel Check-out', 'Departure Transfer']
          : [`${dayCity} Sightseeing`, 'Scenic Viewpoints'],
      transfers: ['Private AC Vehicle'],
      mealsIncluded: isArrival ? [] : ['Breakfast'],
      accommodation: isDeparture ? '' : hotelMatch?.hotelName || dayCity,
    });
  }

  return normalized;
}

function normalizeBulletCompareKey(text: string): string {
  return cleanBulletText(text)
    .toLowerCase()
    .replace(/\bday\s*\d+\s*[:\-–—]?\s*/g, '')
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

const CLOSING_ITINERARY_BULLET_REGEX =
  /\b(return to (?:the |your )?hotel|overnight stay|check[- ]?out.*(?:airport|station|departure))\b/i;

function getMergedDayBullets(day: ItineraryDay): string[] {
  const descriptionBullets = splitBullets(day.description);
  const titleKey = normalizeBulletCompareKey(day.title || '');
  const activityList = (day.activities || [])
    .map((act) => cleanBulletText(act))
    .filter(Boolean);
  const summaryHeadingKey = normalizeBulletCompareKey(
    activityList.slice(0, 3).join(' ')
  );
  const activityKeys = new Set(
    activityList.map((act) => normalizeBulletCompareKey(act)).filter(Boolean)
  );

  // Use rich description bullets when present (do not append summary activity headings below "Return to hotel...")
  const sourceBullets =
    descriptionBullets.length > 0 ? descriptionBullets : activityList;

  const seenKeys = new Set<string>();
  const cleaned: string[] = [];
  let sawClosingStayLine = false;

  for (const rawBullet of sourceBullets) {
    const cleanedBullet = cleanBulletText(rawBullet);
    if (!cleanedBullet) continue;

    const key = normalizeBulletCompareKey(cleanedBullet);
    if (!key) continue;

    // Skip exact duplicate bullets
    if (seenKeys.has(key)) continue;

    // Skip trailing summary-heading repeats appearing after a closing overnight/hotel bullet
    if (
      sawClosingStayLine &&
      (key === titleKey || key === summaryHeadingKey || activityKeys.has(key))
    ) {
      continue;
    }

    // Skip bullet identical to the day title when other descriptive bullets exist
    if (
      descriptionBullets.length > 1 &&
      (key === titleKey || key === summaryHeadingKey)
    ) {
      continue;
    }

    seenKeys.add(key);
    cleaned.push(cleanedBullet);
    if (CLOSING_ITINERARY_BULLET_REGEX.test(cleanedBullet)) {
      sawClosingStayLine = true;
    }
  }

  return cleaned;
}

function estimateDayCardHeight(day: ItineraryDay): number {
  const bullets = getMergedDayBullets(day);
  const bulletLines =
    bullets.length > 0
      ? bullets.reduce(
          (sum, b) => sum + Math.max(1, Math.ceil(b.length / 74)),
          0
        )
      : 1;
  const remarksLines = day.remarks?.trim()
    ? Math.max(1, Math.ceil(day.remarks.trim().length / 72))
    : 0;
  const subtitleText =
    (day.activities || []).filter(Boolean).slice(0, 3).join(' · ') ||
    `${day.destination || ''} Curated Experiences`;
  const titleLines = Math.max(
    1,
    Math.ceil(((day.title || '').length + 20) / 50)
  );
  const subtitleLines = Math.max(1, Math.ceil(subtitleText.length / 72));
  const leftHeight =
    titleLines * 22 +
    subtitleLines * 16 +
    4 +
    6 +
    bulletLines * 16 +
    Math.max(0, bullets.length - 1) * 6 +
    (remarksLines > 0 ? remarksLines * 15 + 6 : 0);

  // Right circular thumbnail is 156px; bottom MEALS strip + compact card padding ~70px
  return Math.max(156, leftHeight) + 70;
}

function paginateItineraryDays(days: ItineraryDay[]): ItineraryDay[][] {
  if (days.length === 0) return [];

  const FIRST_SHEET_BUDGET = 955;
  const NEXT_SHEET_BUDGET = 995;
  const CARD_GAP = 12;

  const chunks: ItineraryDay[][] = [];
  let current: ItineraryDay[] = [];
  let usedHeight = 0;

  for (const day of days) {
    const budget = chunks.length === 0 ? FIRST_SHEET_BUDGET : NEXT_SHEET_BUDGET;
    const cardEst = estimateDayCardHeight(day);
    const nextUsed =
      current.length === 0 ? cardEst : usedHeight + CARD_GAP + cardEst;

    // Pack 2 to 3 well-proportioned cards per A4 sheet without splitting individual cards
    if (current.length > 0 && (current.length >= 3 || nextUsed > budget)) {
      chunks.push(current);
      current = [day];
      usedHeight = cardEst;
    } else {
      current.push(day);
      usedHeight = nextUsed;
    }
  }
  if (current.length > 0) {
    chunks.push(current);
  }

  // Rebalance orphan 1-day final sheet (e.g. [..., 3, 1] -> [..., 2, 2]) when both cards fit cleanly
  if (chunks.length >= 2) {
    const lastIdx = chunks.length - 1;
    if (chunks[lastIdx].length === 1 && chunks[lastIdx - 1].length === 3) {
      const movedDay = chunks[lastIdx - 1][2];
      const combinedEst =
        estimateDayCardHeight(movedDay) +
        CARD_GAP +
        estimateDayCardHeight(chunks[lastIdx][0]);
      if (combinedEst <= NEXT_SHEET_BUDGET) {
        chunks[lastIdx - 1] = chunks[lastIdx - 1].slice(0, 2);
        chunks[lastIdx] = [movedDay, chunks[lastIdx][0]];
      }
    }
  }

  return chunks;
}

function formatNightSequencePlan(
  hotels: { city?: string; nights?: number }[],
  fallbackDestination: string,
  totalNights: number
): string {
  if (hotels.length === 0) {
    return `${fallbackDestination || 'Destination'} for ${totalNights} Night${totalNights === 1 ? '' : 's'}.`;
  }
  let nightCursor = 1;
  const segments: string[] = [];
  hotels.forEach((hotel) => {
    const city = hotel.city || fallbackDestination || 'Stay';
    const count = Math.max(1, hotel.nights || 1);
    if (count === 1) {
      segments.push(`${city} on Night ${nightCursor}`);
    } else if (count === 2) {
      segments.push(`${city} on Nights ${nightCursor} & ${nightCursor + 1}`);
    } else {
      segments.push(`${city} on Nights ${nightCursor}–${nightCursor + count - 1}`);
    }
    nightCursor += count;
  });
  if (segments.length === 1) return `${segments[0]}.`;
  if (segments.length === 2) return `${segments[0]} and ${segments[1]}.`;
  return `${segments.slice(0, -1).join(', ')} and ${segments[segments.length - 1]}.`;
}

function formatMealLabel(rawPlans: (string | undefined)[]): string {
  const plans = Array.from(
    new Set(rawPlans.map((p) => (p || '').trim()).filter(Boolean))
  );
  if (plans.length === 0) return 'Daily breakfast';
  if (
    plans.length === 1 &&
    (plans[0].toLowerCase().includes('cp') ||
      plans[0].toLowerCase() === 'breakfast only (cp)')
  ) {
    return 'Daily breakfast';
  }
  return plans.join(' / ');
}

interface BrochureImgProps {
  src: string;
  alt: string;
  className?: string;
  fallbackSrc?: string;
}

function BrochureImage({ src, alt, className, fallbackSrc }: BrochureImgProps) {
  const safeFallback = resolveCrmImageUrl(fallbackSrc) || fallbackSrc || DEFAULT_TRAVEL_HERO_IMAGE;
  const resolvedInitial = resolveCrmImageUrl(src) || safeFallback;
  const [imgSrc, setImgSrc] = useState(resolvedInitial);

  React.useEffect(() => {
    setImgSrc(resolveCrmImageUrl(src) || safeFallback);
  }, [src, safeFallback]);

  return (
    <img
      src={imgSrc}
      alt={alt}
      className={className}
      loading="eager"
      decoding="sync"
      onError={() => {
        if (imgSrc !== safeFallback) {
          setImgSrc(safeFallback);
        } else if (imgSrc !== DEFAULT_TRAVEL_HERO_IMAGE) {
          setImgSrc(DEFAULT_TRAVEL_HERO_IMAGE);
        }
      }}
    />
  );
}

function AirlinePdfLogoOrBadge({
  name,
  iataCode,
  brandColor,
  logoUrl,
}: {
  name: string;
  iataCode: string;
  brandColor: string;
  logoUrl?: string;
}) {
  const [imgFailed, setImgFailed] = useState(false);
  const resolvedLogo = resolveCrmImageUrl(logoUrl);
  if (resolvedLogo && !imgFailed) {
    return (
      <span className="w-10 h-10 rounded-xl bg-white border border-slate-200/90 shadow-2xs p-1.5 flex items-center justify-center shrink-0 overflow-hidden">
        <img
          src={resolvedLogo}
          alt={name}
          loading="eager"
          decoding="sync"
          onError={() => setImgFailed(true)}
          className="w-full h-full object-contain"
        />
      </span>
    );
  }
  return (
    <span
      style={{ backgroundColor: brandColor }}
      className="w-10 h-10 rounded-xl text-white font-mono text-[10px] font-bold flex items-center justify-center shrink-0 shadow-2xs"
    >
      {iataCode}
    </span>
  );
}

function getReviewerInitials(name: string): string {
  const parts = (name || '').trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'SH';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function ReviewAvatar({ name, avatarUrl }: { name: string; avatarUrl?: string }) {
  const [imgFailed, setImgFailed] = useState(false);
  const resolvedAvatar = resolveCrmImageUrl(avatarUrl);
  if (resolvedAvatar && !imgFailed) {
    return (
      <img
        src={resolvedAvatar}
        alt={name}
        loading="eager"
        decoding="sync"
        onError={() => setImgFailed(true)}
        className="w-8 h-8 rounded-full object-cover ring-1 ring-[#CBD5E1] shrink-0"
      />
    );
  }
  return (
    <div className="w-8 h-8 rounded-full bg-[#EFF6FF] text-[#1D63B8] ring-1 ring-[#CBD5E1] flex items-center justify-center text-[11px] font-extrabold shrink-0">
      {getReviewerInitials(name)}
    </div>
  );
}

export const QuotationPdfBrochure: React.FC<QuotationPdfBrochureProps> = ({
  quotation,
  hidePricing,
  masterHotels: propMasterHotels,
  masterSightseeing: propMasterSightseeing,
  masterDestinations: propMasterDestinations,
  pdfCoverPhotos: propPdfCoverPhotos,
  guestReviews: propGuestReviews,
  selectedCoverPhotoUrl,
  companyProfile: propCompanyProfile,
}) => {
  const ctx = useContext(QuotationContext);
  const profile = propCompanyProfile || ctx?.companyProfile;
  const masterHotels = propMasterHotels ?? ctx?.masterHotels ?? [];
  const masterSightseeing = propMasterSightseeing ?? ctx?.masterSightseeing ?? [];
  const masterDestinations = propMasterDestinations ?? ctx?.masterDestinations ?? [];
  const masterAirlines = ctx?.masterAirlines ?? [];
  const masterVehicles = ctx?.masterVehicles ?? [];
  const pdfCoverPhotos = propPdfCoverPhotos ?? ctx?.pdfCoverPhotos ?? [];
  const rawGuestReviews = useMemo(
    () => propGuestReviews ?? ctx?.guestReviews ?? loadSkyraGuestReviews(),
    [propGuestReviews, ctx?.guestReviews]
  );

  const activePdfReviews = useMemo(
    () =>
      rawGuestReviews
        .filter((r) => r.showInPdf !== false)
        .slice()
        .sort((a, b) => (a.sortOrder ?? 999) - (b.sortOrder ?? 999))
        .slice(0, 6),
    [rawGuestReviews]
  );

  const agencyName = profile?.name?.trim() || SKYRA_DEFAULT_NAME;
  const agencyTagline = profile?.tagline?.trim() || SKYRA_DEFAULT_TAGLINE;
  const agencyPhone = profile?.phone?.trim() || DEFAULT_PHONE;
  const agencyEmail = profile?.email?.trim() || DEFAULT_EMAIL;
  const agencyAddress = profile?.address?.trim() || DEFAULT_ADDRESS;
  const agencyLogoUrl = profile?.logoUrl?.trim() || SKYRA_DEFAULT_LOGO;

  const isPricingHidden = Boolean(
    hidePricing ??
      quotation.packagePricingBreakdown?.hidePricingInPdf ??
      profile?.hidePricingInWeblinkPdf
  );

  const adults = quotation.pricing?.adultCount ?? 2;
  const children = quotation.pricing?.childCount ?? 0;
  const infants = quotation.pricing?.infantCount ?? 0;
  const totalPax =
    quotation.pricing?.totalPax || adults + children + infants || 2;
  const nights =
    quotation.durationNights ??
    Math.max(0, (quotation.durationDays || 1) - 1);
  const days = quotation.durationDays || Math.max(1, nights + 1);
  const currency = quotation.pricing?.currency || 'INR';

  const flights = quotation.flights || [];
  const cruises = Array.isArray(quotation.cruise) ? quotation.cruise : [];
  const overnightCruises = cruises.filter((c: any) =>
    isOvernightCruise(c.cruiseLine || c.sectionTitle, c.cruiseType)
  );
  const highlightCruises = cruises.filter(
    (c: any) => !isOvernightCruise(c.cruiseLine || c.sectionTitle, c.cruiseType)
  );
  const vehicles = Array.isArray(quotation.vehicles) ? quotation.vehicles : [];
  const visas = Array.isArray(quotation.visas) ? quotation.visas : [];
  const addons = Array.isArray(quotation.addons)
    ? quotation.addons.filter((a: any) => a?.included !== false)
    : [];
  const includedPackageAddons = addons.filter(
    (a: any) => a?.inclusionMode !== 'optional'
  );
  const optionalPackageAddons = addons.filter(
    (a: any) => a?.inclusionMode === 'optional'
  );
  const hasExtras =
    flights.length > 0 ||
    highlightCruises.length > 0 ||
    vehicles.length > 0 ||
    visas.length > 0 ||
    addons.length > 0;

  // Preserve hotels & multi-option groups cleanly
  const resolvedHotelOptions = useMemo(
    () =>
      resolveHotelOptionGroups(
        quotation,
        nights,
        !(hasExtras || overnightCruises.length > 0) && quotation.hotelOptions === undefined
      ),
    [quotation, nights, hasExtras, overnightCruises.length]
  );

  const primaryOptionHotels = useMemo(
    () => resolvedHotelOptions[0]?.hotels || [],
    [resolvedHotelOptions]
  );

  const allHotelsFlat = useMemo(
    () => resolvedHotelOptions.flatMap((opt) => opt.hotels || []),
    [resolvedHotelOptions]
  );

  const matchedMasterDest = useMemo(
    () => findMasterDestinationMatch(quotation.destination || '', masterDestinations),
    [masterDestinations, quotation.destination]
  );

  const allCities = useMemo(() => {
    const cities = new Set<string>();
    allHotelsFlat.forEach((h) => h.city && cities.add(h.city));
    (quotation.itinerary || []).forEach(
      (d) => d.destination && cities.add(d.destination)
    );
    matchedMasterDest?.cities?.forEach((c) => cities.add(c));
    return Array.from(cities);
  }, [allHotelsFlat, quotation.itinerary, matchedMasterDest]);

  const heroResolution = useMemo(
    () =>
      resolveDestinationHeroImage({
        destination: quotation.destination,
        title: quotation.title,
        cities: allCities,
        customCoverImageUrl: quotation.coverImageUrl,
        pdfCoverPhotos,
        masterDestinations,
        selectedCoverPhotoUrl,
      }),
    [
      quotation.destination,
      quotation.title,
      allCities,
      quotation.coverImageUrl,
      pdfCoverPhotos,
      masterDestinations,
      selectedCoverPhotoUrl,
    ]
  );

  const normalizedDays = useMemo(
    () => buildNormalizedItinerary(quotation, primaryOptionHotels),
    [quotation, primaryOptionHotels]
  );

  const dayPages = useMemo(
    () => paginateItineraryDays(normalizedDays),
    [normalizedDays]
  );

  const rawQuotationAny = quotation as any;
  const fallbackOptionsAmount = resolvedHotelOptions.reduce(
    (maxVal, opt) => Math.max(maxVal, Number(opt.packageAmount) || 0),
    0
  );

  const rawTotalAmount =
    (Number(rawQuotationAny.totalAmount) > 0 && Number(rawQuotationAny.totalAmount)) ||
    (Number(quotation.pricing?.totalAmount) > 0 && Number(quotation.pricing?.totalAmount)) ||
    (Number(rawQuotationAny.grandTotal) > 0 && Number(rawQuotationAny.grandTotal)) ||
    (Number(rawQuotationAny.pricing?.total) > 0 && Number(rawQuotationAny.pricing?.total)) ||
    (Number(quotation.pricing?.subtotal) > 0 && Number(quotation.pricing?.subtotal)) ||
    (Number(quotation.pricing?.baseCost) > 0 && Number(quotation.pricing?.baseCost)) ||
    fallbackOptionsAmount ||
    0;

  const directAdultRate =
    Number(rawQuotationAny.perPersonPrice) > 0
      ? Number(rawQuotationAny.perPersonPrice)
      : Number(quotation.pricing?.perPersonCost) > 0
        ? Number(quotation.pricing?.perPersonCost)
        : Number(rawQuotationAny.pricing?.perPerson) > 0
          ? Number(rawQuotationAny.pricing?.perPerson)
          : Number(quotation.packagePricingBreakdown?.adultRate) > 0
            ? Number(quotation.packagePricingBreakdown?.adultRate)
            : 0;

  const perPersonPrice =
    directAdultRate > 0
      ? directAdultRate
      : rawTotalAmount > 0
        ? Math.round(rawTotalAmount / Math.max(1, totalPax))
        : 0;

  const totalPrice =
    rawTotalAmount > 0
      ? rawTotalAmount
      : perPersonPrice * Math.max(1, totalPax);

  const resolvedTaxNoteRaw = String(
    rawQuotationAny.taxNote ?? quotation.packagePricingBreakdown?.taxNote ?? ''
  );
  const resolvedGstPercent =
    rawQuotationAny.gstPercent ??
    quotation.packagePricingBreakdown?.gstPercent ??
    quotation.pricing?.gstPercentage ??
    0;
  const resolvedTcsPercent =
    rawQuotationAny.tcsPercent ??
    quotation.packagePricingBreakdown?.tcsPercent ??
    quotation.pricing?.tcsPercentage ??
    0;
  const pdfTaxSubline = formatTaxNoteForPdf(
    resolvedTaxNoteRaw,
    resolvedGstPercent,
    resolvedTcsPercent
  );

  const paxSummaryLabel = useMemo(() => {
    const parts = [`${adults} ADULT${adults === 1 ? '' : 'S'}`];
    if (children > 0) parts.push(`${children} CHILD${children === 1 ? '' : 'REN'}`);
    if (infants > 0) parts.push(`${infants} INFANT${infants === 1 ? '' : 'S'}`);
    return parts.join(' · ');
  }, [adults, children, infants]);

  const uniqueMealPlans = useMemo(
    () => formatMealLabel(allHotelsFlat.map((h) => h.mealPlan)),
    [allHotelsFlat]
  );

  const vehicleName = useMemo(() => {
    const vehicleNames = vehicles
      .map((v: any) => {
        const raw = v?.vehicleName || v?.name || v?.type;
        if (!raw) return '';
        return resolveVehicleDisplayMeta(raw, masterVehicles).vehicleName;
      })
      .filter(Boolean);
    if (vehicleNames.length > 0) {
      return Array.from(new Set(vehicleNames)).join(', ');
    }
    const dayTransfers = Array.from(
      new Set(
        normalizedDays
          .flatMap((d) => d.transfers || [])
          .map((t) => (t || '').trim())
          .filter((t) => Boolean(t) && t.toLowerCase() !== 'no transfer')
      )
    );
    if (dayTransfers.length > 0) {
      return dayTransfers
        .map((t) => resolveVehicleDisplayMeta(t, masterVehicles).vehicleName)
        .join(' / ');
    }
    return 'Private AC Vehicle';
  }, [vehicles, normalizedDays, masterVehicles]);

  const vehicleShortLabel = useMemo(() => {
    const lower = vehicleName.toLowerCase();
    if (lower === 'private ac vehicle' || lower === 'private transfer') {
      return 'private transfers';
    }
    if (lower === 'shared transfer') return 'shared transfers';
    return vehicleName;
  }, [vehicleName]);

  const stayPlanSentence = useMemo(
    () =>
      formatNightSequencePlan(
        primaryOptionHotels,
        quotation.destination || allCities[0] || 'Destination',
        nights
      ),
    [primaryOptionHotels, quotation.destination, allCities, nights]
  );

  const primaryHotelCategory = useMemo(() => {
    if (allHotelsFlat.length === 0) return 'Land & Services';
    const stars = Array.from(
      new Set(
        allHotelsFlat
          .map((h) => h.starRating)
          .filter((s) => Number.isFinite(s) && s > 0)
      )
    ).sort();
    if (stars.length === 0) return 'Curated Stays';
    const hasHouseboat = allHotelsFlat.some((h) =>
      `${h.hotelName} ${h.roomType}`.toLowerCase().includes('houseboat')
    );
    if (stars.length === 1) {
      return hasHouseboat ? `${stars[0]} Star & Houseboat` : `${stars[0]} Star Curated`;
    }
    return `${stars[0]}–${stars[stars.length - 1]} Star Curated`;
  }, [allHotelsFlat]);

  const resolveHotelThumbnail = (
    hotel: {
      imageUrl?: string;
      hotelName?: string;
      city?: string;
      starRating?: number;
      starCategory?: string | number;
    },
    excludeUrls?: Set<string>
  ): string => {
    const cleanName = (hotel.hotelName || '')
      .replace(/\s*\(\d+\s*Star\)/i, '')
      .trim()
      .toLowerCase();
    const match = masterHotels.find((mh) => mh.name.toLowerCase() === cleanName);
    const parsedStar =
      typeof hotel.starRating === 'number'
        ? hotel.starRating
        : Number(String(hotel.starCategory || '').replace(/\D+/g, '')) ||
          match?.starCategory ||
          4;
    const rawOwn = String(hotel.imageUrl || '').trim();
    const isCustomUpload = /^(data:|blob:)/i.test(rawOwn);
    const shouldPreferMaster =
      Boolean(match?.imageUrl) &&
      !isCustomUpload &&
      (!rawOwn || isDeprecatedOrStockHotelImage(rawOwn) || isAutoHotelPoolImage(rawOwn));

    let chosen = shouldPreferMaster && match?.imageUrl
      ? sanitizeHotelImageUrl(
          match.imageUrl,
          {
            hotelName: hotel.hotelName || match.name,
            city: hotel.city || match.city,
            destination: match.destination || quotation.destination,
            starCategory: parsedStar,
          },
          match.imageUrl
        )
      : sanitizeHotelImageUrl(
          hotel.imageUrl,
          {
            hotelName: hotel.hotelName || match?.name,
            city: hotel.city || match?.city,
            destination: match?.destination || quotation.destination,
            starCategory: parsedStar,
          },
          match?.imageUrl ?? match?.imagePath
        );

    if (excludeUrls && excludeUrls.has(chosen) && !isCustomUpload) {
      chosen = resolveHospitalityFallbackImage({
        hotelName: hotel.hotelName || match?.name,
        city: hotel.city || match?.city,
        destination: match?.destination || quotation.destination,
        starCategory: parsedStar,
        excludeUrls,
      });
    }
    excludeUrls?.add(chosen);
    return chosen;
  };

  const resolveDayDestinationFallback = (day: ItineraryDay): string => {
    const dayDestCandidate =
      day.destination &&
      findMasterDestinationMatch(day.destination, masterDestinations)
        ? day.destination
        : day.city && findMasterDestinationMatch(day.city, masterDestinations)
          ? day.city
          : quotation.destination || day.destination;

    const isSameAsQuotationDest =
      !quotation.destination ||
      canonicalDestinationKey(dayDestCandidate || '') ===
        canonicalDestinationKey(quotation.destination || '');

    const exactDayHero = resolveDestinationHeroImage({
      destination: dayDestCandidate,
      title: day.title,
      cities: day.city
        ? [day.city]
        : day.destination
          ? [day.destination]
          : allCities,
      customCoverImageUrl: isSameAsQuotationDest
        ? quotation.coverImageUrl
        : undefined,
      pdfCoverPhotos,
      masterDestinations,
      selectedCoverPhotoUrl: isSameAsQuotationDest
        ? selectedCoverPhotoUrl
        : undefined,
    }).imageUrl;

    return (
      resolveCrmImageUrl(exactDayHero) ||
      resolveCrmImageUrl(heroResolution.imageUrl) ||
      getDestinationDefaultCoverUrl(
        dayDestCandidate || quotation.destination,
        masterDestinations
      )
    );
  };

  const resolveDayThumbnail = (day: ItineraryDay): string => {
    const dayDestFallback = resolveDayDestinationFallback(day);

    return resolveItineraryActivityPhoto({
      activityName: day.activities?.[0] || day.title,
      dayTitle: day.title,
      city: day.city || day.destination,
      destination: quotation.destination || day.destination,
      explicitImageUrl: day.imageUrl,
      masterSightseeing,
      masterDestinations,
      pdfCoverPhotos,
      fallbackDestinationImageUrl: dayDestFallback,
    });
  };

  const effectiveInclusions = useMemo(() => {
    let baseList = Array.isArray(quotation.inclusions)
      ? quotation.inclusions.map((i) => cleanBulletText(i)).filter(Boolean)
      : [
          `${nights} night's accommodation in hotels mentioned`,
          `${uniqueMealPlans} at the hotel`,
          `${vehicleName} for transportation`,
          'All tours and transfers as per itinerary',
          'Round Trip Airport/Railway Transfers',
          'GST & applicable taxes',
          '24X7 phone assistance',
        ];

    if (
      vehicles.length > 0 &&
      vehicleName &&
      vehicleName !== 'Private AC Vehicle'
    ) {
      const hasVehicleMention = baseList.some((item) =>
        item.toLowerCase().includes(vehicleName.toLowerCase())
      );
      if (!hasVehicleMention) {
        const genericIdx = baseList.findIndex((item) =>
          /\b(private vehicle|all transfers and sightseeing|tours and transfers)\b/i.test(
            item
          )
        );
        if (genericIdx !== -1) {
          const line = baseList[genericIdx];
          baseList = baseList.map((item, idx) =>
            idx === genericIdx
              ? /private vehicle/i.test(line)
                ? line.replace(/private vehicle/i, `private ${vehicleName}`)
                : `${line} (${vehicleName})`
              : item
          );
        } else {
          baseList = [...baseList, `${vehicleName} for all transfers and sightseeing`];
        }
      }
    }

    if (includedPackageAddons.length > 0) {
      includedPackageAddons.forEach((a: any) => {
        const addonName = cleanBulletText(a?.name || a?.title || '');
        if (!addonName) return;
        const alreadyPresent = baseList.some((item) =>
          item.toLowerCase().includes(addonName.toLowerCase())
        );
        if (!alreadyPresent) {
          baseList = [...baseList, addonName];
        }
      });
    }

    if (
      flights.length > 0 &&
      !baseList.some((item) => /\bflight(s)?\b/i.test(item))
    ) {
      return [...baseList, 'Flight tickets included as per itinerary'];
    }
    return baseList;
  }, [quotation.inclusions, flights.length, vehicles.length, includedPackageAddons, nights, uniqueMealPlans, vehicleName]);

  const effectiveExclusions = useMemo(() => {
    if (Array.isArray(quotation.exclusions)) {
      return quotation.exclusions
        .map((e) => cleanBulletText(e))
        .filter(Boolean);
    }
    return [
      'Any tour, activities, meal & services other than mentioned above',
      'Monument entry tickets & optional excursions',
      'Personal expenses, tips, laundry & beverages',
      ...(flights.length === 0
        ? ['International / Domestic flights unless included']
        : []),
      'Additional accommodation before and after the tour',
      'Government-imposed tax increases or peak surcharges',
    ];
  }, [quotation.exclusions, flights.length]);

  const effectiveNotes = useMemo(() => {
    if (Array.isArray(quotation.importantNotes)) {
      return quotation.importantNotes
        .map((n) => cleanBulletText(n))
        .filter(Boolean);
    }
    if (quotation.notes !== undefined) {
      return splitBullets(quotation.notes);
    }
    return [
      'Standard Hotel Check-in Time: 15:00 hrs · Check-out: 11:00 hrs',
      'Early check-in and late check-out are subject to hotel availability',
      'Valid government-issued photo ID is mandatory at check-in',
      'Rooms and rates are subject to availability at confirmation',
    ];
  }, [quotation.importantNotes, quotation.notes]);

  const policyItems = useMemo(() => {
    if (Array.isArray(quotation.bookingPolicy)) {
      return quotation.bookingPolicy
        .map((t) => cleanBulletText(t))
        .filter(Boolean);
    }
    if (Array.isArray(quotation.paymentTerms)) {
      return quotation.paymentTerms
        .map((t) => cleanBulletText(t))
        .filter(Boolean);
    }
    return [
      '50% of total package cost required at the time of booking confirmation.',
      '100% payment for flights required at the time of ticket issuance.',
      'Remaining balance payable at least 30 days prior to departure date.',
    ];
  }, [quotation.bookingPolicy, quotation.paymentTerms]);

  const cancellationItems = useMemo(() => {
    if (Array.isArray(quotation.cancellationPolicy)) {
      return quotation.cancellationPolicy
        .map((c) => cleanBulletText(c))
        .filter(Boolean);
    }
    return [
      '30 days or more: Deposit amount or 15% of package cost, whichever is higher.',
      '29 to 15 days: 50% of the total package cost.',
      '14 to 7 days: 75% of the total package cost.',
      'Less than 7 days / No-show: 100% of total package cost (non-refundable).',
      'Flight cancellation charges apply as per the airline policy.',
    ];
  }, [quotation.cancellationPolicy]);

  // Dynamic Stay + Extras + Journey A4 sheet pagination decision
  const estimateOptionGroupHeight = (opt: QuotationHotelOptionGroup, multi: boolean) => {
    const len = opt.hotels?.length || 1;
    const cols = len === 1 ? 1 : len === 2 || len === 4 ? 2 : 3;
    const rows = Math.ceil(len / cols);
    return (multi ? 36 : 0) + rows * 265;
  };

  const staySheetLayout = useMemo(() => {
    const isMultiOption = resolvedHotelOptions.length > 1;
    const optionPages: QuotationHotelOptionGroup[][] = [];
    let currentOpts: QuotationHotelOptionGroup[] = [];
    let currentOptHeight = 72; // header + metrics/stay strip headroom

    resolvedHotelOptions.forEach((opt) => {
      const optEst = estimateOptionGroupHeight(opt, isMultiOption);
      const budget = optionPages.length === 0 ? 840 : 940;
      if (currentOpts.length > 0 && currentOptHeight + optEst > budget) {
        optionPages.push(currentOpts);
        currentOpts = [opt];
        currentOptHeight = optEst + 30;
      } else {
        currentOpts.push(opt);
        currentOptHeight += optEst + 18;
      }
    });
    if (currentOpts.length > 0) {
      optionPages.push(currentOpts);
    }

    const lastStayUsedHeight = currentOptHeight + 100; // + metrics & stay plan pill
    const extrasHeight = hasExtras
      ? 58 +
        (flights.length > 0 ? 44 + flights.length * 36 : 0) +
        (highlightCruises.length > 0 ? 48 : 0) +
        (vehicles.length > 0 ? 44 : 0) +
        (visas.length > 0 ? 44 : 0) +
        (includedPackageAddons.length > 0 ? 40 + Math.ceil(includedPackageAddons.length / 2) * 24 : 0) +
        (optionalPackageAddons.length > 0 ? 40 + Math.ceil(optionalPackageAddons.length / 2) * 24 : 0)
      : 0;

    const journeyCols = normalizedDays.length > 9 ? 4 : 3;
    const journeyRows = Math.ceil(normalizedDays.length / journeyCols);
    const journeyHeight = 76 + journeyRows * 74;

    const shouldSplitExtrasToJourneySheet =
      hasExtras && lastStayUsedHeight + extrasHeight > 940;
    const remainingAfterStay =
      960 -
      lastStayUsedHeight -
      (!shouldSplitExtrasToJourneySheet ? extrasHeight : 0);

    const shouldSplitJourneyToNextSheet =
      optionPages.length > 1 || remainingAfterStay < journeyHeight;

    return {
      optionPages,
      isMultiOption,
      shouldSplitJourneyToNextSheet,
      shouldSplitExtrasToJourneySheet,
      journeyCols,
    };
  }, [
    resolvedHotelOptions,
    hasExtras,
    flights.length,
    highlightCruises.length,
    vehicles.length,
    visas.length,
    addons.length,
    normalizedDays.length,
  ]);

  // Single-page GOOD TO KNOW density scaling (always fits cleanly on 1 dedicated A4 sheet)
  const hasLeftPolicyCol =
    effectiveInclusions.length > 0 ||
    effectiveNotes.length > 0 ||
    policyItems.length > 0;
  const hasRightPolicyCol =
    effectiveExclusions.length > 0 || cancellationItems.length > 0;
  const hasAnyPolicyContent = hasLeftPolicyCol || hasRightPolicyCol;

  const policyDensity = useMemo(() => {
    const leftCount =
      effectiveInclusions.length + effectiveNotes.length + policyItems.length;
    const rightCount = effectiveExclusions.length + cancellationItems.length;
    const maxCol = hasLeftPolicyCol && hasRightPolicyCol
      ? Math.max(leftCount, rightCount)
      : leftCount + rightCount;
    const total = leftCount + rightCount;

    if (maxCol > 28 || total > 46) {
      return {
        textClass: 'text-[9.2px] leading-[1.28]',
        listSpaceClass: 'space-y-0.5',
        colGapClass: 'space-y-2',
        cardPadClass: 'p-2.5',
      };
    }
    if (maxCol > 22 || total > 36) {
      return {
        textClass: 'text-[9.8px] leading-[1.32]',
        listSpaceClass: 'space-y-0.5',
        colGapClass: 'space-y-2.5',
        cardPadClass: 'p-3',
      };
    }
    if (maxCol > 14 || total > 22) {
      return {
        textClass: 'text-[10.5px] leading-[1.38]',
        listSpaceClass: 'space-y-1',
        colGapClass: 'space-y-3',
        cardPadClass: 'p-3.5',
      };
    }
    return {
      textClass: 'text-[11px] leading-[1.42]',
      listSpaceClass: 'space-y-1.5',
      colGapClass: 'space-y-3.5',
      cardPadClass: 'p-4',
    };
  }, [
    effectiveInclusions.length,
    effectiveNotes.length,
    policyItems.length,
    effectiveExclusions.length,
    cancellationItems.length,
    hasLeftPolicyCol,
    hasRightPolicyCol,
  ]);

  // Dynamic sequential page numbering across all generated A4 sheets
  let pageCursor = 1; // Cover Hero is Page 01
  const staySheetCount = Math.max(1, staySheetLayout.optionPages.length);
  const stayStartPageNum = pageCursor + 1;
  pageCursor += staySheetCount;
  const journeyPageNum = staySheetLayout.shouldSplitJourneyToNextSheet
    ? ++pageCursor
    : pageCursor;
  const itineraryStartPageNum = pageCursor + 1;
  pageCursor += dayPages.length;
  const reviewsPageNum = activePdfReviews.length > 0 ? ++pageCursor : pageCursor;
  const policyPageNum = hasAnyPolicyContent ? ++pageCursor : pageCursor;
  // Closing page is always its own dedicated full A4 page after Good To Know
  const closingPageNum = ++pageCursor;

  const assignedExpertName =
    (quotation as any).assignedUser ||
    (quotation as any).assignedToName ||
    (quotation.agent?.name &&
    quotation.agent.name.trim().toLowerCase() !== 'skyra holidays'
      ? quotation.agent.name.trim()
      : '');

  const destinationTag = (
    quotation.destination ||
    allCities[0] ||
    'BESPOKE TRAVEL'
  ).toUpperCase();

  const resolvedTitle =
    quotation.title?.trim() ||
    `${nights}N/${days}D ${quotation.destination || 'Curated'} Tour Package`;

  const renderPageFooter = (pageNum?: number) => (
    <div className="mt-auto border-t border-[#E2E8F0] px-10 py-2.5 flex items-center justify-between text-[10px] font-bold tracking-wider text-[#1E3A5F] bg-white">
      <div className="flex items-center gap-2">
        <span className="uppercase">{agencyName}</span>
        <span className="text-[#94A3B8]">·</span>
        <span>{agencyPhone}</span>
        <span className="text-[#94A3B8]">·</span>
        <span className="font-semibold lowercase">{agencyEmail}</span>
      </div>
      {pageNum !== undefined && (
        <span className="tabular-nums">{String(pageNum).padStart(2, '0')}</span>
      )}
    </div>
  );

  const renderExtrasDetailBlock = (compact = false) => {
    if (!hasExtras) return null;
    return (
      <div
        className={`${compact ? 'mt-4 p-3.5' : 'mt-5 p-4'} rounded-xl border border-[#DBEAFE] bg-[#F8FBFF] space-y-2.5 no-split`}
      >
        <p className="text-[9.5px] font-bold tracking-[0.24em] text-[#1D63B8] uppercase">
          FLIGHTS, TRANSFERS &amp; INCLUDED SERVICES
        </p>

        <div className="space-y-2 text-[11px] text-[#334155]">
          {flights.length > 0 && (
            <div className="space-y-1">
              <div className="flex items-center gap-1.5 font-bold text-[#0B2545] text-[11px]">
                <Plane className="w-3.5 h-3.5 text-[#1D63B8]" />
                <span>Flight Sectors ({flights.length})</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                {flights.map((fl, fIdx) => {
                  const airlineMeta = resolveAirlineBrandMeta(fl.airline, masterAirlines);
                  const displayCode = fl.airlineCode || airlineMeta.iataCode;
                  return (
                    <div
                      key={fl.id || `fl-${fIdx}`}
                      className="rounded-lg bg-white border border-[#E2E8F0] px-2.5 py-2 flex items-center justify-between gap-2"
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <AirlinePdfLogoOrBadge
                          name={airlineMeta.name}
                          iataCode={displayCode}
                          brandColor={airlineMeta.brandColor}
                          logoUrl={airlineMeta.logoUrl}
                        />
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5 min-w-0">
                            <p className="font-bold text-[#0B2545] truncate">
                              {airlineMeta.name}
                            </p>
                            <span className="px-1 py-0.2 rounded bg-[#EFF6FF] border border-[#BFDBFE] text-[#1D4ED8] font-mono text-[8.5px] font-bold shrink-0">
                              {displayCode}
                            </span>
                            {fl.flightNumber && (
                              <span className="text-[10px] font-mono font-semibold text-[#334155] shrink-0">
                                {fl.flightNumber}
                              </span>
                            )}
                          </div>
                          <p className="text-[10px] text-[#64748B] truncate mt-0.5">
                            {fl.departureCity}
                            {fl.departureAirportCode &&
                            !fl.departureCity?.includes(fl.departureAirportCode)
                              ? ` (${fl.departureAirportCode})`
                              : ''}{' '}
                            → {fl.arrivalCity}
                            {fl.arrivalAirportCode &&
                            !fl.arrivalCity?.includes(fl.arrivalAirportCode)
                              ? ` (${fl.arrivalAirportCode})`
                              : ''}
                          </p>
                        </div>
                      </div>
                      <div className="text-right shrink-0 text-[9.5px]">
                        <p className="font-semibold text-[#1D63B8]">
                          {fl.departureDateTime}
                        </p>
                        <p className="text-[#64748B]">
                          {fl.cabinClass}
                          {fl.baggageAllowance ? ` · ${fl.baggageAllowance}` : ''}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {(vehicles.length > 0 || highlightCruises.length > 0 || visas.length > 0) && (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              {vehicles.map((v: any, vIdx: number) => {
                const rawVeh = v?.vehicleName || v?.name || v?.type || '';
                const vehMeta = resolveVehicleDisplayMeta(rawVeh, masterVehicles);
                const cap = v?.capacity || vehMeta.capacity;
                return (
                  <div
                    key={`veh-${vIdx}`}
                    className="rounded-lg bg-white border border-[#E2E8F0] px-2.5 py-1.5"
                  >
                    <div className="flex items-center gap-1.5 font-bold text-[#0B2545]">
                      <Car className="w-3.5 h-3.5 text-[#1D63B8] shrink-0" />
                      <span className="truncate">
                        {v.sectionTitle || 'Vehicle & Transfers'}
                      </span>
                    </div>
                    <p className="text-[10.5px] font-bold text-[#0B2545] mt-0.5 truncate">
                      {vehMeta.vehicleName}
                    </p>
                    <p className="text-[10px] text-[#64748B]">
                      {[
                        v.vehicleCategory || vehMeta.vehicleType,
                        cap ? `Up to ${cap} Pax` : '',
                        v.scope || '',
                        v.days ? `${v.days} Days` : '',
                      ]
                        .filter(Boolean)
                        .join(' · ')}
                    </p>
                  </div>
                );
              })}

              {cruises
                .filter(
                  (c: any) =>
                    !isOvernightCruise(c.cruiseLine || c.sectionTitle, c.cruiseType)
                )
                .map((c: any, cIdx: number) => {
                  const thumbUrl =
                    resolveCrmImageUrl(c.imageUrl) ||
                    getCruisePhoto(c.cruiseLine, c.cruiseType);
                  const cleanDesc = stripHtmlToPlainText(c.description || '');
                  return (
                    <div
                      key={`cruise-${cIdx}`}
                      className="rounded-lg bg-white border border-[#E2E8F0] px-2.5 py-2 flex items-start gap-2.5"
                    >
                      <BrochureImage
                        src={thumbUrl}
                        fallbackSrc={DEFAULT_TRAVEL_HERO_IMAGE}
                        alt={c.cruiseLine || 'Cruise'}
                        className="w-9 h-9 rounded-lg object-cover border border-[#E2E8F0] shrink-0 mt-0.5"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1.5 font-bold text-[#0B2545]">
                          <Ship className="w-3 h-3 text-[#1D63B8] shrink-0" />
                          <span className="truncate">
                            {c.cruiseLine || c.sectionTitle || 'Cruise Highlights'}
                          </span>
                        </div>
                        <p className="text-[10px] font-medium text-[#334155] mt-0.5">
                          {[c.cabin, c.route].filter(Boolean).join(' · ')}
                        </p>
                        {cleanDesc && (
                          <p className="text-[9.5px] text-[#64748B] line-clamp-2 mt-0.5 leading-snug">
                            {cleanDesc}
                          </p>
                        )}
                      </div>
                    </div>
                  );
                })}

              {visas.map((vs: any, vsIdx: number) => (
                <div
                  key={`visa-${vsIdx}`}
                  className="rounded-lg bg-white border border-[#E2E8F0] px-2.5 py-1.5"
                >
                  <div className="flex items-center gap-1.5 font-bold text-[#0B2545]">
                    <IdCard className="w-3.5 h-3.5 text-[#1D63B8] shrink-0" />
                    <span className="truncate">
                      {vs.sectionTitle || 'Visa Assistance'}
                    </span>
                  </div>
                  <p className="text-[10.5px] font-medium text-[#334155] mt-0.5">
                    {vs.type} {vs.country ? `(${vs.country})` : ''}
                  </p>
                  {vs.validity && (
                    <p className="text-[10px] text-[#64748B]">{vs.validity}</p>
                  )}
                </div>
              ))}
            </div>
          )}

          {includedPackageAddons.length > 0 && (
            <div className="rounded-lg bg-white border border-[#E2E8F0] px-3 py-2">
              <div className="flex items-center gap-1.5 font-bold text-[#0B2545] mb-1.5">
                <Sparkles className="w-3.5 h-3.5 text-[#1D63B8]" />
                <span>Included Add-On Services</span>
              </div>
              <div className="flex flex-wrap gap-1.5 text-[10.5px] text-[#334155]">
                {includedPackageAddons.map((addon: any, aIdx: number) => {
                  const addonTitle = cleanBulletText(addon?.name || addon?.title || '');
                  const effAmt =
                    Number(addon?.effectiveTotal) > 0
                      ? Number(addon.effectiveTotal)
                      : Number(addon?.price) > 0
                        ? addon?.pricingMode === 'per_person'
                          ? Number(addon.price) * totalPax
                          : Number(addon.price)
                        : 0;
                  return (
                    <span
                      key={addon.id || `addon-inc-${aIdx}`}
                      className="inline-flex items-center gap-1.5 rounded-md border border-[#BFDBFE] bg-[#F8FBFF] px-2 py-0.5"
                    >
                      <Check className="w-3 h-3 text-[#059669] shrink-0" strokeWidth={2.75} />
                      <strong className="text-[#0B2545]">{addonTitle}</strong>
                      {!isPricingHidden && effAmt > 0 && (
                        <span className="text-[#64748B]">
                          ({formatMoney(effAmt, currency)})
                        </span>
                      )}
                    </span>
                  );
                })}
              </div>
            </div>
          )}

          {optionalPackageAddons.length > 0 && (
            <div className="rounded-lg bg-[#FFFBEB] border border-[#FDE68A] px-3 py-2">
              <div className="flex items-center gap-1.5 font-bold text-[#92400E] mb-1.5">
                <Sparkles className="w-3.5 h-3.5 text-[#D97706]" />
                <span>Optional Add-On Services (Extra Supplement)</span>
              </div>
              <div className="flex flex-wrap gap-1.5 text-[10.5px] text-[#78350F]">
                {optionalPackageAddons.map((addon: any, aIdx: number) => {
                  const addonTitle = cleanBulletText(addon?.name || addon?.title || '');
                  const cleanDesc = stripAddonFormatting(addon?.description || '');
                  const unitAmt = Number(addon?.unitPrice ?? addon?.price) || 0;
                  const effAmt =
                    Number(addon?.effectiveTotal) > 0
                      ? Number(addon.effectiveTotal)
                      : unitAmt > 0
                        ? addon?.pricingMode === 'per_person'
                          ? unitAmt * totalPax
                          : unitAmt
                        : 0;
                  return (
                    <span
                      key={addon.id || `addon-opt-${aIdx}`}
                      className="inline-flex items-center gap-1.5 rounded-md border border-[#FCD34D] bg-white px-2 py-0.5"
                      title={cleanDesc || addonTitle}
                    >
                      <strong className="text-[#92400E]">{addonTitle}</strong>
                      {!isPricingHidden && effAmt > 0 && (
                        <span className="text-[#B45309] font-semibold">
                          +{formatMoney(effAmt, currency)}
                          {addon?.pricingMode === 'per_person' && unitAmt > 0
                            ? ` (${formatMoney(unitAmt, currency)}/pax)`
                            : ''}
                        </span>
                      )}
                    </span>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    );
  };

  const renderJourneyBlock = (cols: number) => (
    <div className="no-split">
      <p className="text-[10px] font-bold tracking-[0.28em] text-[#1D63B8] uppercase">
        AT A GLANCE
      </p>
      <h2
        className="text-[26px] font-extrabold text-[#0B2545] mt-0.5 leading-tight"
        style={SERIF_FONT}
      >
        The Journey
      </h2>
      <div className="w-8 h-[2.5px] bg-[#1D63B8] mt-2" />

      <div
        className={`mt-4 grid ${
          cols === 4 ? 'grid-cols-4 gap-x-4 gap-y-4' : 'grid-cols-3 gap-x-6 gap-y-4'
        }`}
      >
        {normalizedDays.map((day) => (
          <div
            key={day.id || day.dayNumber}
            className="flex items-center gap-3"
          >
            {/* Circular Blue-Ringed Thumbnail */}
            <div className="w-16 h-16 rounded-full ring-2 ring-[#1D63B8] p-[2px] shrink-0 bg-white overflow-hidden">
              <BrochureImage
                src={resolveDayThumbnail(day)}
                alt={day.title}
                fallbackSrc={resolveDayDestinationFallback(day)}
                className="rounded-full object-cover w-full h-full bg-[#F4F8FD]"
              />
            </div>
            <div className="min-w-0">
              <span className="text-[9px] font-bold tracking-[0.2em] text-[#1D63B8] uppercase block">
                DAY {String(day.dayNumber).padStart(2, '0')}
              </span>
              <p
                className="text-[12px] font-extrabold text-[#0B2545] leading-snug mt-0.5 line-clamp-2"
                style={SERIF_FONT}
              >
                {day.title}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  const renderStayOptionSection = (
    opt: QuotationHotelOptionGroup,
    optIdx: number,
    showOptionHeading: boolean
  ) => {
    const optionHotels = opt.hotels || [];
    const gridClass =
      optionHotels.length === 1
        ? 'grid-cols-1 max-w-xs'
        : optionHotels.length === 2 || optionHotels.length === 4
          ? 'grid-cols-2'
          : 'grid-cols-3';

    return (
      <div key={opt.id || `hotel-opt-${optIdx}`} className="no-split">
        {showOptionHeading && (
          <div className="flex items-center justify-between gap-2 mb-3 pb-1.5 border-b border-[#E2E8F0]">
            <span className="inline-flex items-center gap-2 text-[11px] font-extrabold tracking-[0.16em] text-[#0B2545] uppercase">
              <span className="px-2 py-0.5 rounded-md bg-[#EFF6FF] text-[#1D63B8]">
                OPTION {String(optIdx + 1).padStart(2, '0')}
              </span>
              <span>{opt.title}</span>
            </span>
            {!isPricingHidden && opt.packageAmount && opt.packageAmount > 0 ? (
              <span className="text-[11px] font-bold text-[#1D63B8] tabular-nums">
                {formatMoney(opt.packageAmount, currency)}
              </span>
            ) : null}
          </div>
        )}

        <div className={`grid ${gridClass} gap-4 no-split`}>
          {(() => {
            const usedStayThumbnails = new Set<string>();
            return optionHotels.map((hotel, hIdx) => {
            const stars = Math.min(5, Math.max(0, hotel.starRating || 0));
            const cIn = formatShortDate(hotel.checkIn);
            const cOut = formatShortDate(hotel.checkOut);
            return (
              <article
                key={hotel.id || `h-${optIdx}-${hIdx}`}
                className="flex flex-col bg-white no-split"
              >
                <div className="aspect-[16/10] w-full rounded-xl overflow-hidden bg-[#F4F8FD]">
                  <BrochureImage
                    src={resolveHotelThumbnail(hotel, usedStayThumbnails)}
                    alt={hotel.hotelName}
                    className="w-full h-full object-cover"
                  />
                </div>

                <div className="pt-2.5 flex-1 flex flex-col">
                  <p className="text-[9.5px] font-bold tracking-[0.22em] text-[#1D63B8] uppercase">
                    {hotel.city || quotation.destination}
                  </p>
                  <h3
                    className="text-[13.5px] font-extrabold text-[#0B2545] leading-snug mt-0.5"
                    style={SERIF_FONT}
                  >
                    {hotel.hotelName}
                  </h3>

                  {stars > 0 && (
                    <div className="flex items-center gap-0.5 mt-1 text-amber-500">
                      {Array.from({ length: stars }).map((_, sIdx) => (
                        <Star
                          key={sIdx}
                          className="w-3.5 h-3.5 fill-amber-400 text-amber-500"
                        />
                      ))}
                    </div>
                  )}

                  <p className="text-[11px] font-medium text-[#334155] mt-1.5 leading-snug">
                    {hotel.roomType || 'Deluxe Room'}
                    {hotel.mealPlan ? ` · ${hotel.mealPlan}` : ''}
                  </p>

                  <p className="text-[10.5px] font-semibold text-[#64748B] mt-0.5">
                    {hotel.nights || 1} Night{(hotel.nights || 1) > 1 ? 's' : ''}
                    {cIn && cOut ? ` (${cIn} – ${cOut})` : ''}
                  </p>

                  {hotel.remark && (
                    <p className="text-[10px] italic text-[#475569] mt-1">
                      Note: {hotel.remark}
                    </p>
                  )}
                </div>
              </article>
            );
          });
          })()}
        </div>
      </div>
    );
  };

  const renderSinglePageGoodToKnowGrid = () => {
    const isBalancedTwoCol = hasLeftPolicyCol && hasRightPolicyCol;

    // Parse BOOKING POLICY into general terms + optional Payment Options sub-strip
    const bookingGeneralLines: string[] = [];
    const paymentOptionLines: string[] = [];
    let inPaymentOptions = false;
    let paymentHeading = 'Payment Options:';

    policyItems.forEach((rawLine) => {
      const clean = cleanBulletText(rawLine);
      if (!clean) return;
      const inlineMatch = clean.match(/^payment options?\s*:\s*(.*)$/i);
      if (inlineMatch) {
        inPaymentOptions = true;
        if (inlineMatch[1]?.trim()) {
          paymentOptionLines.push(inlineMatch[1].trim());
        }
        return;
      }
      if (
        inPaymentOptions ||
        /(credit\s*card|debit\s*card|net\s*banking|\bupi\b|\bneft\b|\bimps\b|\brtgs\b|gateway\s*charge)/i.test(
          clean
        )
      ) {
        paymentOptionLines.push(clean);
      } else {
        bookingGeneralLines.push(clean);
      }
    });

    // Parse CANCELLATION POLICY into optional package sub-label, tiered slabs, and extra notes
    let cancellationSubLabel = '';
    const cancellationSlabs: { period: string; charge: string }[] = [];
    const cancellationExtraNotes: string[] = [];

    cancellationItems.forEach((rawLine) => {
      const clean = cleanBulletText(rawLine);
      if (!clean) return;
      if (/^domestic tour packages\s*:?$/i.test(clean) || /^[^:]{2,34}:\s*$/.test(clean)) {
        if (!cancellationSubLabel) {
          cancellationSubLabel = clean.endsWith(':') ? clean : `${clean}:`;
        } else {
          cancellationExtraNotes.push(clean);
        }
        return;
      }
      const slabMatch = clean.match(
        /^((?:\d+\s*(?:to|[-–])\s*\d+|30\s*days\s*or\s*more|less\s*than\s*\d+|\d+\s*\+?)\s*days?(?:\s*or\s*more)?(?:\s*\/\s*no[\s-]*show)?|before\s*\d+\s*days?)\s*[:\-–]\s*(.+)$/i
      );
      if (slabMatch) {
        cancellationSlabs.push({
          period: slabMatch[1].trim(),
          charge: slabMatch[2].trim(),
        });
      } else {
        cancellationExtraNotes.push(clean);
      }
    });

    return (
      <div
        className={`grid ${
          isBalancedTwoCol ? 'grid-cols-2 gap-4' : 'grid-cols-1 gap-4'
        } items-start`}
      >
        {/* Left Column: Box 1 Includes, Box 2 Note, Box 3 Booking Policy */}
        {hasLeftPolicyCol && (
          <div className={policyDensity.colGapClass}>
            {effectiveInclusions.length > 0 && (
              <div
                className={`no-split rounded-2xl border border-[#BFDBFE] bg-[#F8FBFF] ${policyDensity.cardPadClass} shadow-sm`}
              >
                <p className="text-[10.5px] font-extrabold tracking-[0.16em] text-[#1D63B8] uppercase mb-2">
                  TOUR COST INCLUDES
                </p>
                <ul
                  className={`${policyDensity.listSpaceClass} ${policyDensity.textClass} text-[#1E293B]`}
                >
                  {effectiveInclusions.map((rawLine, idx) => {
                    const clean = cleanBulletText(rawLine);
                    if (!clean) return null;
                    return (
                      <li key={idx} className="flex items-start gap-2">
                        <Check
                          className="w-3.5 h-3.5 text-[#059669] shrink-0 mt-0.5"
                          strokeWidth={2.75}
                          aria-hidden="true"
                        />
                        <span>{clean}</span>
                      </li>
                    );
                  })}
                </ul>
              </div>
            )}

            {effectiveNotes.length > 0 && (
              <div
                className={`no-split rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] ${policyDensity.cardPadClass}`}
              >
                <p className="text-[10.5px] font-extrabold tracking-[0.16em] text-[#1D63B8] uppercase mb-2">
                  NOTE
                </p>
                <ul
                  className={`${policyDensity.listSpaceClass} ${policyDensity.textClass} text-[#334155]`}
                >
                  {effectiveNotes.map((rawLine, idx) => {
                    const clean = cleanBulletText(rawLine);
                    if (!clean) return null;
                    return (
                      <li key={idx} className="flex items-start gap-2">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#1D63B8] shrink-0 mt-1.5" />
                        <span>{clean}</span>
                      </li>
                    );
                  })}
                </ul>
              </div>
            )}

            {policyItems.length > 0 && (
              <div
                className={`no-split rounded-2xl border border-[#CBD5E1] bg-white ${policyDensity.cardPadClass}`}
              >
                <p className="text-[10.5px] font-extrabold tracking-[0.16em] text-[#1D63B8] uppercase mb-2">
                  BOOKING POLICY
                </p>
                {bookingGeneralLines.length > 0 && (
                  <ul
                    className={`${policyDensity.listSpaceClass} ${policyDensity.textClass} text-[#334155]`}
                  >
                    {bookingGeneralLines.map((clean, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#1D63B8] shrink-0 mt-1.5" />
                        <span>{clean}</span>
                      </li>
                    ))}
                  </ul>
                )}

                {paymentOptionLines.length > 0 && (
                  <div className="mt-2.5 rounded-xl border border-[#DBEAFE] bg-[#F8FBFF] px-3 py-2">
                    <p className="text-[10px] font-extrabold tracking-[0.08em] text-[#0B2545] uppercase mb-1">
                      {paymentHeading}
                    </p>
                    <div className="space-y-0.5 text-[10px] leading-[1.35] text-[#334155]">
                      {paymentOptionLines.map((line, idx) => {
                        const isFeeNote = /gateway\s*charge|note\s*:/i.test(line);
                        return (
                          <p
                            key={idx}
                            className={
                              isFeeNote
                                ? 'text-[#B45309] font-semibold mt-0.5'
                                : 'font-medium text-[#1E293B]'
                            }
                          >
                            {line}
                          </p>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* Right Column: Box 4 Excludes & Box 5 Cancellation Policy */}
        {hasRightPolicyCol && (
          <div className={policyDensity.colGapClass}>
            {effectiveExclusions.length > 0 && (
              <div
                className={`no-split rounded-2xl border border-[#FED7AA] bg-[#FFFBF7] ${policyDensity.cardPadClass}`}
              >
                <p className="text-[10.5px] font-extrabold tracking-[0.16em] text-[#B45309] uppercase mb-2">
                  TOUR COST EXCLUDES
                </p>
                <ul
                  className={`${policyDensity.listSpaceClass} ${policyDensity.textClass} text-[#334155]`}
                >
                  {effectiveExclusions.map((rawLine, idx) => {
                    const clean = cleanBulletText(rawLine);
                    if (!clean) return null;
                    return (
                      <li key={idx} className="flex items-start gap-2">
                        <X
                          className="w-3.5 h-3.5 text-[#DC2626] shrink-0 mt-0.5"
                          strokeWidth={2.75}
                          aria-hidden="true"
                        />
                        <span>{clean}</span>
                      </li>
                    );
                  })}
                </ul>
              </div>
            )}

            {cancellationItems.length > 0 && (
              <div
                className={`no-split rounded-2xl border border-[#CBD5E1] bg-white ${policyDensity.cardPadClass}`}
              >
                <p className="text-[10.5px] font-extrabold tracking-[0.16em] text-[#1D63B8] uppercase mb-2">
                  CANCELLATION POLICY
                </p>

                {cancellationSubLabel && (
                  <p className="text-[10.5px] font-bold text-[#0B2545] mb-1.5">
                    {cancellationSubLabel}
                  </p>
                )}

                {cancellationSlabs.length > 0 && (
                  <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-1.5 divide-y divide-dashed divide-[#CBD5E1] mb-2">
                    {cancellationSlabs.map((slab, idx) => (
                      <div
                        key={idx}
                        className="flex items-baseline justify-between gap-2 py-1 text-[10px] leading-[1.35]"
                      >
                        <span className="font-bold text-[#0B2545] shrink-0">
                          {slab.period}
                        </span>
                        <span className="text-[#475569] text-right font-medium">
                          {slab.charge}
                        </span>
                      </div>
                    ))}
                  </div>
                )}

                {cancellationExtraNotes.length > 0 && (
                  <ul
                    className={`${policyDensity.listSpaceClass} ${policyDensity.textClass} text-[#334155]`}
                  >
                    {cancellationExtraNotes.map((clean, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#1D63B8] shrink-0 mt-1.5" />
                        <span>{clean}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    );
  };

  const renderRoyalBlueClosingPage = () => (
    <section
      aria-label={`Closing page ${String(closingPageNum).padStart(2, '0')}`}
      className="pdf-sheet pdf-page brochure-page w-[210mm] h-[297mm] mx-auto relative overflow-hidden flex flex-col items-center justify-center px-16 py-14 text-center text-white shadow-xl print:shadow-none print:m-0 select-none"
      style={{
        background:
          'linear-gradient(180deg, #0D3B8E 0%, #092866 55%, #061B47 100%)',
      }}
    >
      {/* Translucent Decorative Corner Circles */}
      <div
        aria-hidden="true"
        className="absolute -top-24 -right-20 w-[340px] h-[340px] rounded-full bg-white/[0.06] pointer-events-none"
      />
      <div
        aria-hidden="true"
        className="absolute -bottom-28 -left-24 w-[310px] h-[310px] rounded-full bg-white/[0.05] pointer-events-none"
      />

      {/* Centered Rounded White Square Logo Tile */}
      <div className="relative z-10 w-[148px] h-[148px] rounded-[28px] bg-white shadow-2xl flex items-center justify-center p-4 mb-9 no-split">
        <img
          src={agencyLogoUrl || SKYRA_DEFAULT_LOGO}
          alt={`${agencyName} — ${agencyTagline}`}
          loading="eager"
          decoding="sync"
          onError={(e) => handleImageFallbackError(e, SKYRA_DEFAULT_LOGO)}
          className="w-full h-full object-contain"
        />
      </div>

      {/* Editorial Heading & Accent Divider */}
      <div className="relative z-10 flex flex-col items-center no-split">
        <h2
          className="font-serif text-[44px] font-bold text-white tracking-tight leading-none"
          style={SERIF_FONT}
        >
          Thank you
        </h2>
        <p
          className="font-serif italic text-[20px] font-normal text-[#93C5FD] mt-3"
          style={SERIF_FONT}
        >
          for choosing us as your travel partner
        </p>
        <div className="w-12 h-[2px] bg-[#3B82F6] rounded-full my-6" />
      </div>

      {/* Appreciation Paragraph */}
      <p className="relative z-10 max-w-[440px] text-[12.5px] leading-[1.75] text-slate-200 font-normal no-split">
        We truly appreciate your trust in us. Our team is committed to crafting an unforgettable travel experience for you. Should you have any questions, feel free to reach out anytime.
      </p>

      {/* 2-Row Centered Contact Layout */}
      <div className="relative z-10 mt-9 w-full max-w-[480px] flex flex-col items-center space-y-6 no-split">
        <div className="w-full grid grid-cols-2 gap-8 text-center">
          <div>
            <span className="text-[9.5px] font-bold tracking-[0.22em] text-[#93C5FD] uppercase block">
              PHONE
            </span>
            <p className="text-[13.5px] font-extrabold text-white mt-1.5">
              {agencyPhone}
            </p>
          </div>
          <div>
            <span className="text-[9.5px] font-bold tracking-[0.22em] text-[#93C5FD] uppercase block">
              EMAIL
            </span>
            <p className="text-[13.5px] font-extrabold text-white mt-1.5 break-all">
              {agencyEmail}
            </p>
          </div>
        </div>

        <div className="text-center">
          <span className="text-[9.5px] font-bold tracking-[0.22em] text-[#93C5FD] uppercase block">
            OFFICE
          </span>
          <p className="text-[12px] font-medium text-slate-200 mt-1.5 leading-relaxed">
            {agencyAddress}
          </p>
        </div>
      </div>

      {/* Bottom Signature Line */}
      <p
        className="relative z-10 mt-10 font-serif text-[12.5px] tracking-wide text-[#93C5FD]"
        style={SERIF_FONT}
      >
        {agencyName}
        {'\u00A0\u00A0·\u00A0\u00A0'}
        {agencyTagline}
      </p>
    </section>
  );

  return (
    <div
      className="space-y-8 print:space-y-0"
      style={{ printColorAdjust: 'exact', WebkitPrintColorAdjust: 'exact' }}
    >
      {/* Inline print guarantee for .pdf-sheet across any modal or route */}
      <style>{`
        @media print {
          @page { size: A4 portrait; margin: 0; }
          * {
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
            color-adjust: exact !important;
          }
          img {
            image-rendering: -webkit-optimize-contrast;
            image-rendering: high-quality;
          }
          .pdf-sheet { break-after: page; page-break-after: always; }
          .pdf-sheet:last-child { break-after: auto; page-break-after: auto; }
          .no-split { break-inside: avoid; page-break-inside: avoid; }
        }
      `}</style>

      {/* ==================== SHEET 1: EXACT 1:1 PHASE 104 COVER PAGE LOCK ==================== */}
      <section className="pdf-sheet pdf-page brochure-page w-[210mm] h-[297mm] mx-auto bg-white text-[#0B2545] shadow-xl print:shadow-none print:m-0 flex flex-col justify-between overflow-hidden relative select-none">
        {/* Top Full-Bleed Destination Hero (no dark overlay, smooth bottom white fade) */}
        <div
          className={`relative w-full h-[142mm] overflow-hidden shrink-0 bg-gradient-to-br ${heroResolution.fallbackGradient}`}
        >
          <BrochureImage
            src={heroResolution.imageUrl}
            fallbackSrc={getDestinationDefaultCoverUrl(
              quotation.destination,
              masterDestinations
            )}
            alt={quotation.destination || resolvedTitle}
            className="w-full h-full object-cover object-center"
          />

          {/* Top-Left White Square Logo Badge */}
          <div className="absolute top-7 left-10 z-20 w-[68px] h-[68px] rounded-[18px] bg-white shadow-lg flex items-center justify-center p-2">
            <img
              src={agencyLogoUrl || SKYRA_DEFAULT_LOGO}
              alt={`${agencyName} — ${agencyTagline}`}
              loading="eager"
              decoding="sync"
              onError={(e) => handleImageFallbackError(e, SKYRA_DEFAULT_LOGO)}
              className="w-full h-full object-contain"
            />
          </div>

          {/* Smooth Bottom White-Fade Transition */}
          <div
            aria-hidden="true"
            className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-white via-white/75 to-transparent pointer-events-none z-10"
          />
        </div>

        {/* Title & Trip Metadata Block on Crisp White */}
        <div className="px-11 pt-1 pb-4 bg-white shrink-0">
          <p className="text-[10.5px] font-extrabold tracking-[0.26em] text-[#1D63B8] uppercase mb-1.5">
            {destinationTag}
          </p>
          <h1
            className="font-serif text-[34px] font-bold text-[#0B2545] leading-[1.15] tracking-tight"
            style={SERIF_FONT}
          >
            {resolvedTitle}
          </h1>
          <div className="mt-2.5 flex items-center gap-2.5 text-[10.5px] font-bold tracking-[0.16em] text-[#64748B] uppercase">
            <span>
              {nights} NIGHT{nights === 1 ? '' : 'S'}
            </span>
            <span aria-hidden="true">·</span>
            <span>
              {days} DAY{days === 1 ? '' : 'S'}
            </span>
            <span aria-hidden="true">·</span>
            <span>{paxSummaryLabel}</span>
          </div>
        </div>

        {/* 3-Column Package Summary Grid (HOTELS | ROOM | MEALS) */}
        <div className="mx-11 py-4 border-y border-[#E2E8F0] grid grid-cols-3 gap-6 bg-white shrink-0 no-split">
          <div>
            <p className="text-[9.5px] font-bold tracking-[0.18em] text-[#94A3B8] uppercase mb-2">
              {resolvedHotelOptions.length > 1
                ? `HOTELS (${resolvedHotelOptions.length} OPTIONS)`
                : 'HOTELS'}
            </p>
            <div>
              {primaryOptionHotels.length > 0 ? (
                <>
                  {primaryOptionHotels.slice(0, 4).map((hotel, idx) => (
                    <p
                      key={hotel.id || `cov-h-${idx}`}
                      className="text-[11.5px] font-extrabold text-[#0B2545] leading-[1.55]"
                    >
                      {hotel.hotelName}
                    </p>
                  ))}
                  {resolvedHotelOptions.length > 1 && (
                    <p className="text-[10.5px] font-semibold text-[#1D63B8] mt-0.5">
                      + {resolvedHotelOptions.length - 1} more hotel option
                      {resolvedHotelOptions.length > 2 ? 's' : ''} inside
                    </p>
                  )}
                </>
              ) : (
                <p className="text-[11.5px] font-semibold text-[#475569] leading-[1.55]">
                  Land / Services Only
                </p>
              )}
            </div>
          </div>

          <div>
            <p className="text-[9.5px] font-bold tracking-[0.18em] text-[#94A3B8] uppercase mb-2">
              ROOM
            </p>
            <div>
              {primaryOptionHotels.length > 0 ? (
                primaryOptionHotels.slice(0, 4).map((hotel, idx) => (
                  <p
                    key={hotel.id || `cov-r-${idx}`}
                    className={`text-[11.5px] leading-[1.55] ${
                      idx === 0
                        ? 'font-extrabold text-[#0B2545]'
                        : 'font-medium text-[#475569]'
                    }`}
                  >
                    {hotel.roomType || 'Deluxe Room'}
                  </p>
                ))
              ) : (
                <p className="text-[11.5px] font-medium text-[#475569] leading-[1.55]">
                  As per Itinerary
                </p>
              )}
            </div>
          </div>

          <div>
            <p className="text-[9.5px] font-bold tracking-[0.18em] text-[#94A3B8] uppercase mb-2">
              MEALS
            </p>
            <div>
              <p className="text-[11.5px] font-extrabold text-[#0B2545] leading-[1.55]">
                {uniqueMealPlans}
              </p>
              <p className="text-[11.5px] font-medium text-[#475569] leading-[1.55]">
                PVT tours &amp; transfers
              </p>
              <p className="text-[11.5px] font-medium text-[#475569] leading-[1.55]">
                {vehicleName}
              </p>
            </div>
          </div>
        </div>

        {/* Unified Deep-Navy Dual Pricing Card */}
        {!isPricingHidden ? (
          <div
            className="mx-11 my-auto rounded-[20px] px-8 py-6 text-white shadow-md grid grid-cols-2 items-center no-split"
            style={{
              background: 'linear-gradient(90deg, #0D357A 0%, #092559 100%)',
            }}
          >
            <div className="pr-6 border-r border-white/15">
              <p className="text-[9.5px] font-bold tracking-[0.22em] text-[#93C5FD] uppercase">
                PER PERSON
              </p>
              <p className="text-[32px] font-extrabold text-white leading-tight mt-1 tabular-nums">
                {formatMoney(perPersonPrice, currency)}
              </p>
              <p
                className="font-serif italic text-[11.5px] text-slate-300 mt-1"
                style={SERIF_FONT}
              >
                Hotels, {vehicleShortLabel} · {uniqueMealPlans}
              </p>
            </div>

            <div className="pl-8">
              <p className="text-[9.5px] font-bold tracking-[0.22em] text-[#93C5FD] uppercase">
                TOTAL FOR {paxSummaryLabel}
              </p>
              <p className="text-[32px] font-extrabold text-white leading-tight mt-1 tabular-nums">
                {formatMoney(totalPrice, currency)}
              </p>
              {(pdfTaxSubline || quotation.packagePricingBreakdown?.initialPaymentAmount) && (
                <p
                  className="font-serif italic text-[11.5px] text-slate-300 mt-1"
                  style={SERIF_FONT}
                >
                  {[
                    pdfTaxSubline,
                    quotation.packagePricingBreakdown?.initialPaymentAmount
                      ? `Deposit ${formatMoney(quotation.packagePricingBreakdown.initialPaymentAmount, currency)}`
                      : '',
                  ]
                    .filter(Boolean)
                    .join(' · ')}
                </p>
              )}
            </div>
          </div>
        ) : (
          <div
            className="mx-11 my-auto rounded-[20px] px-8 py-6 text-white shadow-md grid grid-cols-2 items-center no-split"
            style={{
              background: 'linear-gradient(90deg, #0D357A 0%, #092559 100%)',
            }}
          >
            <div className="pr-6 border-r border-white/15">
              <p className="text-[9.5px] font-bold tracking-[0.22em] text-[#93C5FD] uppercase">
                PREPARED FOR
              </p>
              <p
                className="font-serif text-[22px] font-bold text-white leading-tight mt-1"
                style={SERIF_FONT}
              >
                {quotation.client?.name || quotation.leadName || 'Valued Guest'}
              </p>
              <p
                className="font-serif italic text-[11.5px] text-slate-300 mt-1"
                style={SERIF_FONT}
              >
                {paxSummaryLabel} · {nights} Nights / {days} Days
              </p>
            </div>

            <div className="pl-8">
              <p className="text-[9.5px] font-bold tracking-[0.22em] text-[#93C5FD] uppercase">
                STAY OVERVIEW
              </p>
              <p
                className="font-serif italic text-[12.5px] text-slate-200 mt-1.5 leading-snug"
                style={SERIF_FONT}
              >
                {stayPlanSentence}
              </p>
            </div>
          </div>
        )}

        {/* Page 1 Bottom Footer Strip */}
        <div className="border-t border-[#E2E8F0] px-11 py-3.5 bg-white flex items-center gap-3 text-[9.5px] font-bold tracking-[0.2em] uppercase shrink-0">
          <span className="text-[#0B2545] font-extrabold">{agencyName}</span>
          <span className="text-[#64748B] font-medium">
            {agencyPhone} · <span className="lowercase">{agencyEmail}</span>
          </span>
        </div>
      </section>

      {/* ==================== SHEET 2+: YOUR STAY (ALL HOTEL OPTIONS) + EXTRAS (+ JOURNEY IF FITS) ==================== */}
      {(staySheetLayout.optionPages.length > 0
        ? staySheetLayout.optionPages
        : [[]]
      ).map((optChunk, chunkIdx) => {
        const currentStayPageNum = stayStartPageNum + chunkIdx;
        const isFirstStaySheet = chunkIdx === 0;
        const isLastStaySheet =
          chunkIdx === Math.max(0, staySheetLayout.optionPages.length - 1);
        const startOptIdx = staySheetLayout.optionPages
          .slice(0, chunkIdx)
          .reduce((sum, ch) => sum + ch.length, 0);

        return (
          <section
            key={`stay-sheet-${currentStayPageNum}`}
            className="pdf-sheet pdf-page brochure-page w-[210mm] min-h-[297mm] mx-auto bg-white text-[#0B2545] shadow-xl print:shadow-none print:m-0 flex flex-col relative"
          >
            <div className="p-9 pb-4 flex-1 flex flex-col justify-between">
              <div className="space-y-5">
                <div>
                  {isFirstStaySheet ? (
                    <>
                      <p className="text-[10px] font-bold tracking-[0.28em] text-[#1D63B8] uppercase">
                        YOUR STAY
                      </p>
                      <h2
                        className="text-[28px] font-extrabold text-[#0B2545] mt-0.5 leading-tight"
                        style={SERIF_FONT}
                      >
                        The Hotels
                      </h2>
                      <div className="w-8 h-[2.5px] bg-[#1D63B8] mt-2" />
                    </>
                  ) : (
                    <span className="text-[9.5px] font-bold tracking-[0.24em] text-[#1D63B8] uppercase block">
                      YOUR STAY · HOTEL OPTIONS (CONT.)
                    </span>
                  )}

                  {optChunk.length > 0 ? (
                    <div className="mt-4 space-y-5">
                      {optChunk.map((opt, idx) =>
                        renderStayOptionSection(
                          opt,
                          startOptIdx + idx,
                          staySheetLayout.isMultiOption
                        )
                      )}
                    </div>
                  ) : (
                    <div className="mt-4 rounded-xl border border-[#E2E8F0] bg-[#F8FBFF] p-4 text-[12px] text-[#475569]">
                      <strong className="text-[#0B2545]">Land &amp; Transfers Only:</strong>{' '}
                      No hotel accommodation is bundled in this quotation.
                    </div>
                  )}

                  {isLastStaySheet &&
                    cruises
                      .filter((c: any) =>
                        isOvernightCruise(c.cruiseLine || c.sectionTitle, c.cruiseType)
                      )
                      .map((c: any, cIdx: number) => {
                        const thumbUrl =
                          resolveCrmImageUrl(c.imageUrl) ||
                          getCruisePhoto(c.cruiseLine, c.cruiseType);
                        const cleanDesc = stripHtmlToPlainText(c.description || '');
                        return (
                          <div
                            key={`overnight-cruise-${cIdx}`}
                            className="mt-3 rounded-xl border border-[#BFDBFE] bg-[#F4F8FD] p-3.5 flex items-center gap-3.5 no-split"
                          >
                            <BrochureImage
                              src={thumbUrl}
                              fallbackSrc={DEFAULT_TRAVEL_HERO_IMAGE}
                              alt={c.cruiseLine || 'Overnight Cruise'}
                              className="w-20 h-16 rounded-lg object-cover border border-[#CBD5E1] shrink-0"
                            />
                            <div className="min-w-0 flex-1">
                              <div className="flex items-center justify-between gap-2">
                                <span className="text-[9px] font-bold tracking-[0.2em] text-[#1D63B8] uppercase">
                                  {c.cruiseType || 'OVERNIGHT CRUISE STAY'}
                                </span>
                                {c.route && (
                                  <span className="text-[10px] font-semibold text-[#475569]">
                                    {c.route}
                                  </span>
                                )}
                              </div>
                              <p
                                className="text-[14px] font-extrabold text-[#0B2545] mt-0.5 truncate"
                                style={SERIF_FONT}
                              >
                                {c.cruiseLine || c.sectionTitle}
                              </p>
                              <div className="flex flex-wrap items-center gap-2 mt-0.5 text-[10.5px] text-[#334155]">
                                {c.cabin && (
                                  <span className="px-2 py-0.5 rounded bg-white border border-[#DBEAFE] font-semibold text-[#1D63B8]">
                                    {c.cabin}
                                  </span>
                                )}
                                {cleanDesc && (
                                  <span className="text-[#475569] line-clamp-2 leading-snug">
                                    {cleanDesc}
                                  </span>
                                )}
                              </div>
                            </div>
                          </div>
                        );
                      })}

                  {isLastStaySheet && (
                    <>
                      {/* Summary Bar directly below Hotel Cards */}
                      <div className="mt-4 rounded-xl bg-[#F4F8FD] px-5 py-3 border border-[#DBEAFE] space-y-2.5 no-split">
                        <div className="grid grid-cols-3 gap-6">
                          <div>
                            <span className="text-[9.5px] font-bold tracking-[0.22em] text-[#94A3B8] uppercase block">
                              HOTEL CATEGORY
                            </span>
                            <span
                              className="text-[14px] font-extrabold text-[#0B2545] mt-0.5 block"
                              style={SERIF_FONT}
                            >
                              {primaryHotelCategory}
                            </span>
                          </div>
                          <div>
                            <span className="text-[9.5px] font-bold tracking-[0.22em] text-[#94A3B8] uppercase block">
                              MEAL PLAN
                            </span>
                            <span
                              className="text-[14px] font-extrabold text-[#0B2545] mt-0.5 block capitalize"
                              style={SERIF_FONT}
                            >
                              {uniqueMealPlans}
                            </span>
                          </div>
                          <div>
                            <span className="text-[9.5px] font-bold tracking-[0.22em] text-[#94A3B8] uppercase block">
                              NIGHTS
                            </span>
                            <span
                              className="text-[14px] font-extrabold text-[#0B2545] mt-0.5 block"
                              style={SERIF_FONT}
                            >
                              {nights} Nights
                            </span>
                          </div>
                        </div>

                        {allHotelsFlat.length > 0 && (
                          <div className="pt-2 border-t border-[#DBEAFE] text-[11.5px] text-[#334155]">
                            <strong className="text-[#1D63B8] font-bold">Stay plan –</strong>{' '}
                            {stayPlanSentence}
                          </div>
                        )}
                      </div>
                    </>
                  )}
                </div>

                {/* Render Extras block here when it fits comfortably */}
                {isLastStaySheet &&
                  !staySheetLayout.shouldSplitExtrasToJourneySheet &&
                  renderExtrasDetailBlock(true)}

                {/* Render AT A GLANCE: The Journey on Stay sheet when it fits without crowding */}
                {isLastStaySheet &&
                  !staySheetLayout.shouldSplitJourneyToNextSheet &&
                  renderJourneyBlock(staySheetLayout.journeyCols)}
              </div>
            </div>

            {renderPageFooter(currentStayPageNum)}
          </section>
        );
      })}

      {/* ==================== OPTIONAL JOURNEY/EXTRAS SHEET WHEN MULTI-OPTION HOTELS OR EXTRAS FILL STAY SHEET ==================== */}
      {staySheetLayout.shouldSplitJourneyToNextSheet && (
        <section className="pdf-sheet pdf-page brochure-page w-[210mm] min-h-[297mm] mx-auto bg-white text-[#0B2545] shadow-xl print:shadow-none print:m-0 flex flex-col relative">
          <div className="p-9 pb-4 flex-1 flex flex-col justify-start space-y-6">
            {staySheetLayout.shouldSplitExtrasToJourneySheet &&
              renderExtrasDetailBlock(false)}
            {renderJourneyBlock(staySheetLayout.journeyCols)}
          </div>

          {renderPageFooter(journeyPageNum)}
        </section>
      )}

      {/* ==================== DYNAMIC ITINERARY SHEETS: DAY BY DAY (2–3 DAYS PER A4 SHEET, NO-SPLIT) ==================== */}
      {dayPages.map((sheetDays, pageIdx) => {
        const pageNum = itineraryStartPageNum + pageIdx;
        const pageLabel = String(pageNum).padStart(2, '0');
        const isDenseSheet = sheetDays.length >= 3;

        return (
          <section
            key={`day-page-${pageLabel}`}
            className="pdf-sheet pdf-page brochure-page w-[210mm] min-h-[297mm] mx-auto bg-white text-[#0B2545] shadow-xl print:shadow-none print:m-0 flex flex-col relative"
          >
            <div className={`${isDenseSheet ? 'px-8 pt-6 pb-3' : 'px-9 pt-7 pb-3.5'} flex-1 flex flex-col`}>
              {/* Show Full Section Header on first itinerary sheet; compact continuation tag after */}
              {pageIdx === 0 ? (
                <div className="mb-3">
                  <p className="text-[10px] font-bold tracking-[0.28em] text-[#1D63B8] uppercase">
                    DAY BY DAY
                  </p>
                  <h2
                    className="text-[28px] font-extrabold text-[#0B2545] mt-0.5 leading-tight"
                    style={SERIF_FONT}
                  >
                    The Itinerary
                  </h2>
                  <div className="w-8 h-[2.5px] bg-[#1D63B8] mt-1.5" />
                </div>
              ) : (
                <div className="mb-2.5 flex items-center justify-between">
                  <span className="text-[9.5px] font-bold tracking-[0.24em] text-[#1D63B8] uppercase">
                    DAY BY DAY · THE ITINERARY (CONT.)
                  </span>
                </div>
              )}

              <div className={isDenseSheet ? 'space-y-2.5' : 'space-y-3'}>
                {sheetDays.map((day) => {
                  const mergedBullets = getMergedDayBullets(day);
                  const isFinalDay =
                    day.dayNumber === normalizedDays.length &&
                    normalizedDays.length > 1;
                  const matchingHotel = allHotelsFlat.find(
                    (h) =>
                      h.city.toLowerCase() ===
                      (day.destination || '').toLowerCase()
                  );
                  const overnightPlace =
                    day.accommodation ||
                    (isFinalDay
                      ? ''
                      : matchingHotel
                        ? matchingHotel.city
                        : day.destination || quotation.destination);

                  const dayStageTag = `DAY ${String(day.dayNumber).padStart(2, '0')} · ${
                    day.dayNumber === 1
                      ? 'ARRIVAL DAY'
                      : isFinalDay
                        ? 'DEPARTURE DAY'
                        : 'SIGHTSEEING'
                  }`;

                  const daySubtitle =
                    (day.activities || []).filter(Boolean).slice(0, 3).join(' · ') ||
                    `${day.destination || quotation.destination || 'Destination'} Curated Experiences`;

                  const mealText =
                    day.mealsIncluded && day.mealsIncluded.length > 0
                      ? day.mealsIncluded.join(' + ')
                      : day.dayNumber === 1
                        ? 'Nil'
                        : 'Breakfast';

                  return (
                    <article
                      key={day.id || `day-${day.dayNumber}`}
                      className={`no-split rounded-2xl border border-[#E2E8F0] bg-white ${
                        isDenseSheet ? 'p-3.5' : 'p-4'
                      }`}
                    >
                      {/* Unified Top-Aligned Flex Row matching 1:1 Day Layout */}
                      <div className="flex items-start gap-5">
                        {/* Left Column: Day Number + Title + Subtitle + Clean Single-Bullet List */}
                        <div className="flex-1 min-w-0 flex items-start gap-3.5">
                          <div className="w-9 shrink-0 pt-0.5 text-center">
                            <span
                              className="block text-[24px] font-extrabold text-[#1D63B8] leading-none tabular-nums"
                              style={SERIF_FONT}
                            >
                              {String(day.dayNumber).padStart(2, '0')}
                            </span>
                            <span className="block text-[8.5px] font-bold tracking-[0.2em] text-[#94A3B8] uppercase mt-1">
                              DAY
                            </span>
                          </div>

                          <div className="flex-1 min-w-0 space-y-1">
                            <div>
                              <div className="flex flex-wrap items-center gap-2 mb-0.5">
                                <h3
                                  className="text-[17.5px] font-extrabold text-[#0B2545] leading-snug"
                                  style={SERIF_FONT}
                                >
                                  {day.title}
                                </h3>
                                <span className="px-2.5 py-0.5 rounded-full bg-[#F4F8FD] border border-[#DBEAFE] text-[#1D63B8] text-[9.5px] font-bold tracking-[0.14em] uppercase">
                                  {dayStageTag}
                                </span>
                              </div>

                              <p className="text-[11.5px] font-semibold text-[#0B2545] leading-snug">
                                {daySubtitle}
                              </p>
                            </div>

                            <ul className="mt-1.5 space-y-1.5 text-[11.5px] leading-snug text-[#334155]">
                              {(mergedBullets.length > 0
                                ? mergedBullets
                                : [
                                    `Explore the highlights of ${day.destination || quotation.destination} with comfortable transfers.`,
                                  ]
                              ).map((bullet, bIdx) => (
                                <li key={bIdx} className="flex items-start gap-2">
                                  <span className="text-[#1D63B8] font-bold shrink-0">
                                    •
                                  </span>
                                  <span>{cleanBulletText(bullet)}</span>
                                </li>
                              ))}
                            </ul>

                            {day.remarks && (
                              <p className="text-[11px] italic text-[#475569] pt-0.5">
                                <strong className="not-italic font-semibold text-[#0B2545]">
                                  Note:{' '}
                                </strong>
                                {day.remarks}
                              </p>
                            )}
                          </div>
                        </div>

                        {/* Right Column: Prominent 156px x 156px Circular Photo Flush with Top */}
                        <div className="w-[156px] h-[156px] rounded-full p-1 ring-2 ring-[#1D63B8] bg-white shadow-sm shrink-0 self-start mt-0 overflow-hidden">
                          <BrochureImage
                            src={resolveDayThumbnail(day)}
                            alt={day.title}
                            fallbackSrc={resolveDayDestinationFallback(day)}
                            className="rounded-full object-cover w-full h-full"
                          />
                        </div>
                      </div>

                      {/* Compact Bottom MEALS & Overnight Stay Strip */}
                      <div className="mt-2.5 px-3.5 py-1.5 rounded-xl bg-[#F4F8FD] flex flex-wrap items-center justify-between gap-2 text-[11px]">
                        <div className="flex items-center gap-2">
                          <span className="text-[9.5px] font-bold tracking-[0.2em] text-[#1D63B8] uppercase">
                            MEALS
                          </span>
                          <span className="font-bold text-[#0B2545]">
                            {mealText}
                          </span>
                        </div>

                        {!isFinalDay && overnightPlace && (
                          <span
                            className="italic text-[#475569]"
                            style={SERIF_FONT}
                          >
                            Overnight stay in{' '}
                            <strong className="not-italic font-bold text-[#0B2545]">
                              {overnightPlace}
                            </strong>
                          </span>
                        )}
                      </div>
                    </article>
                  );
                })}
              </div>
            </div>

            {renderPageFooter(pageNum)}
          </section>
        );
      })}

      {/* ==================== REAL GUEST EXPERIENCES — GUEST REVIEWS (BETWEEN ITINERARY & POLICIES) ==================== */}
      {activePdfReviews.length > 0 && (
        <section
          aria-label={`Guest Reviews page ${String(reviewsPageNum).padStart(2, '0')}`}
          className="pdf-sheet pdf-page brochure-page w-[210mm] h-[297mm] mx-auto bg-white text-[#0B2545] shadow-xl print:shadow-none print:m-0 flex flex-col justify-between overflow-hidden relative select-none"
        >
          {/* 1. Header Block */}
          <div className="px-11 pt-9 pb-4 shrink-0">
            <p className="text-[10px] font-extrabold tracking-[0.24em] text-[#1D63B8] uppercase">
              REAL GUEST EXPERIENCES
            </p>
            <h2
              className="font-serif text-[32px] font-bold text-[#0B2545] leading-tight mt-1"
              style={SERIF_FONT}
            >
              Guest Reviews
            </h2>
            <div className="w-10 h-[2.5px] bg-[#1D63B8] rounded-full mt-2.5 mb-3" />
            <p className="text-[11.5px] font-medium text-[#64748B]">
              Verified feedback from travellers who planned their holidays with {agencyName}.
            </p>
          </div>

          {/* 2. 2-Column x 3-Row Review Card Grid */}
          <div className="px-11 py-2 grid grid-cols-2 grid-rows-3 gap-4 flex-1 min-h-0">
            {activePdfReviews.map((review) => {
              const starCount = Math.min(5, Math.max(1, review.rating || 5));
              return (
                <article
                  key={review.id}
                  className="rounded-2xl border border-[#E2E8F0] bg-white p-5 flex flex-col justify-between shadow-sm no-split"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-2.5">
                      <span
                        className="text-[13px] tracking-wider text-[#F59E0B] leading-none"
                        aria-label={`${starCount} out of 5 stars`}
                      >
                        {'★'.repeat(starCount)}
                      </span>
                      <span className="text-[8.5px] font-extrabold tracking-[0.16em] text-[#1D63B8] uppercase text-right">
                        {review.tripTag}
                      </span>
                    </div>

                    <p
                      className="font-serif italic text-[11.5px] leading-[1.55] text-[#1E293B] my-auto line-clamp-5"
                      style={SERIF_FONT}
                    >
                      "{review.quote}"
                    </p>
                  </div>

                  <div className="mt-4 pt-3 border-t border-[#F1F5F9] flex items-center gap-3">
                    <ReviewAvatar name={review.name} avatarUrl={review.avatarUrl} />
                    <div className="leading-tight min-w-0">
                      <p className="text-[11.5px] font-extrabold text-[#0B2545] truncate">
                        {review.name}
                      </p>
                      <p className="text-[9.5px] font-medium text-[#64748B] mt-0.5">
                        Verified traveller
                      </p>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>

          {/* 3. Bottom Verification Banner */}
          <div className="mx-11 mt-3 mb-3 rounded-xl bg-[#F4F8FD] border border-[#DBEAFE] px-5 py-3 flex items-center justify-between shrink-0 no-split">
            <div>
              <p className="text-[9.5px] font-extrabold tracking-[0.18em] text-[#1D63B8] uppercase">
                GOOGLE &amp; GUEST VERIFIED
              </p>
              <p className="text-[10px] font-medium text-[#64748B] mt-0.5">
                Real trips · Real families · Real feedback
              </p>
            </div>
            <div className="text-right">
              <p className="text-[12px] font-extrabold text-[#0B2545]">
                Rated 4.9 / 5
              </p>
              <p className="text-[9.5px] font-medium text-[#64748B] mt-0.5">
                {agencyName} travellers
              </p>
            </div>
          </div>

          {/* 4. Bottom Page Footer Strip */}
          <div className="border-t border-[#E2E8F0] px-11 py-2.5 bg-white flex items-center justify-between text-[9.5px] font-bold tracking-[0.16em] shrink-0">
            <div className="flex items-center flex-wrap gap-2 text-[#1E3A5F]">
              <span className="uppercase text-[#0B2545]">{agencyName}</span>
              <span className="text-[#94A3B8]">·</span>
              <span>{agencyPhone}</span>
              <span className="text-[#94A3B8]">·</span>
              <span className="font-semibold lowercase">{agencyEmail}</span>
              {assignedExpertName && (
                <>
                  <span className="text-[#94A3B8]">·</span>
                  <span>Travel Expert: {assignedExpertName}</span>
                </>
              )}
            </div>
            <span className="tabular-nums text-[#0B2545]">
              {String(reviewsPageNum).padStart(2, '0')}
            </span>
          </div>
        </section>
      )}

      {/* ==================== SINGLE-PAGE BOXED GOOD TO KNOW + ROYAL-BLUE DESIGNER CLOSING PAGE ==================== */}
      {hasAnyPolicyContent && (
        <section className="pdf-sheet pdf-page brochure-page w-[210mm] h-[297mm] mx-auto bg-white text-[#0B2545] shadow-xl print:shadow-none print:m-0 flex flex-col justify-between overflow-hidden relative">
          <div className="px-10 pt-8 pb-3 flex-1 flex flex-col min-h-0">
            <div className="pb-4">
              <p className="text-[10.5px] font-extrabold tracking-[0.22em] text-[#1D63B8] uppercase">
                GOOD TO KNOW
              </p>
              <h2
                className="text-[26px] font-extrabold text-[#0B2545] mt-0.5 leading-tight"
                style={SERIF_FONT}
              >
                Inclusions &amp; Policies
              </h2>
              <div className="w-10 h-0.5 bg-[#1D63B8] mt-1.5" />
            </div>

            {renderSinglePageGoodToKnowGrid()}
          </div>

          {renderPageFooter(policyPageNum)}
        </section>
      )}

      {renderRoyalBlueClosingPage()}
    </div>
  );
};

export default QuotationPdfBrochure;
