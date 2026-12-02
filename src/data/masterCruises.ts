import { CruiseCabinCategory, MasterCruise } from '@/types/quotation';
import {
  matchesHotelCity,
  matchesHotelDestination,
  normalizeLocationToken,
} from '@/data/masterHotels';
import { preferCrmImageOrCustom, resolveCrmImageUrl } from '@/utils/crmImageRegistry';

export interface MasterCruiseRecord {
  id: number;
  name: string;
  description: string;
  cityName: string;
  destinationName: string;
  cruiseType:
    | 'Evening Dinner Cruise'
    | 'Overnight Luxury Bay Cruise'
    | 'Multi-Night Ocean Cruise'
    | string;
  cabinTypes: string[];
  roomTypesCount: number;
  minPrice: number | null;
  maxPrice: number | null;
  createdAt: string;
  imageUrl?: string | null;
}

export function stripHtmlToPlainText(raw: string): string {
  return String(raw || '')
    .replace(/<br\s*\/?>/gi, ' ')
    .replace(/<\/?(p|div|li|strong|em|b|i|u|span|h[1-6])[^>]*>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'")
    .replace(/\u00a0/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

const CRUISE_PHOTO_POOLS = {
  dinner: [
    '/crmimage/Chao_dinner_cruise_1763642372.png',
    '/crmimage/Chao_dinner_cruise_1763643562.png',
  ],
  overnightBay: [
    '/crmimage/cruise_1791868608.jpg',
    '/crmimage/Halong_Bay_Highlights_Day_Tour_with_Lunch_1770710833.jpg',
  ],
  oceanLiner: [
    '/crmimage/sightseeing_1783673664_6a50b340ba617.png',
    '/crmimage/Singapore_cruise_1766209380.png',
  ],
};

export function getCruisePhoto(name = '', cruiseType = ''): string {
  const combined = `${name} ${cruiseType}`.toLowerCase();
  if (/(dinner|evening|chao|river)/i.test(combined)) {
    return CRUISE_PHOTO_POOLS.dinner[0];
  }
  if (/(regina|bay|halong|ha long)/i.test(combined)) {
    return CRUISE_PHOTO_POOLS.overnightBay[0];
  }
  return CRUISE_PHOTO_POOLS.oceanLiner[0];
}

export function isOvernightCruise(name = '', cruiseType = ''): boolean {
  const combined = `${name} ${cruiseType}`.toLowerCase();
  if (/(evening|dinner)/i.test(combined)) return false;
  return /(overnight|multi-night|bay cruise|ocean cruise|regina|genting|dream|cordelia)/i.test(
    combined
  );
}

export const INITIAL_MASTER_CRUISES: MasterCruiseRecord[] = [
  {
    id: 3,
    name: 'Chao Praya Dinner Cruise',
    description: stripHtmlToPlainText(
      "<p><strong>Enjoy a scenic evening cruise along the Chao Phraya River with a delicious buffet dinner, live music, and stunning views of Bangkok's iconic landmarks illuminated at night. Perfect for a relaxing and memorable experience.</strong></p><p><br></p>"
    ),
    cityName: 'Bangkok',
    destinationName: 'Thailand',
    cruiseType: 'Evening Dinner Cruise',
    cabinTypes: ['Main Deck Dining', 'Upper Open-Air Deck'],
    roomTypesCount: 2,
    minPrice: null,
    maxPrice: null,
    createdAt: '2026-03-30 18:45:51',
    imageUrl: '/crmimage/Chao_dinner_cruise_1763642372.png',
  },
  {
    id: 2,
    name: 'La Regina Legend Cruise',
    description:
      'This property boasts clean rooms, a restaurant, a bar and various services for an excellent cruising experience.',
    cityName: 'Ha Long',
    destinationName: 'Vietnam',
    cruiseType: 'Overnight Luxury Bay Cruise',
    cabinTypes: ['Princess Suite with Balcony', 'Queen Regent Suite'],
    roomTypesCount: 2,
    minPrice: null,
    maxPrice: null,
    createdAt: '2025-10-11 15:26:37',
    imageUrl: '/crmimage/cruise_1791868608.jpg',
  },
  {
    id: 1,
    name: 'Dream Genting Cruise',
    description:
      "'Best Cruise Line - Asia Pacific' and 'Best Cruise Line - Cuisine' awards at the Travel Weekly Asia Reader's Choice Awards 2024.",
    cityName: 'Singapore',
    destinationName: 'Singapore',
    cruiseType: 'Multi-Night Ocean Cruise',
    cabinTypes: [
      'Interior Stateroom',
      'Oceanview Stateroom',
      'Balcony Stateroom',
      'Palace Suite',
    ],
    roomTypesCount: 4,
    minPrice: null,
    maxPrice: null,
    createdAt: '2025-10-11 15:26:37',
    imageUrl: '/crmimage/sightseeing_1783673664_6a50b340ba617.png',
  },
];

export function formatCruisePriceRange(
  minPrice?: number | null,
  maxPrice?: number | null,
  roomTypes?: CruiseCabinCategory[]
): string {
  const minVal =
    minPrice != null && minPrice > 0
      ? minPrice
      : roomTypes && roomTypes.length > 0
        ? Math.min(...roomTypes.map((r) => Number(r.price) || 0).filter((p) => p > 0))
        : 0;
  const maxVal =
    maxPrice != null && maxPrice > 0
      ? maxPrice
      : roomTypes && roomTypes.length > 0
        ? Math.max(...roomTypes.map((r) => Number(r.price) || 0))
        : 0;

  if (minVal > 0 && isFinite(minVal)) {
    if (maxVal > minVal) {
      return `₹${minVal.toLocaleString('en-IN')} – ₹${maxVal.toLocaleString('en-IN')}`;
    }
    return `₹${minVal.toLocaleString('en-IN')}`;
  }
  return 'On Request';
}

export function toMasterCruiseEntity(record: MasterCruiseRecord): MasterCruise {
  const roomTypes: CruiseCabinCategory[] = record.cabinTypes.map((cabinName, idx) => ({
    id: `cab-${record.id}-${idx + 1}`,
    name: cabinName,
    description: `${cabinName} (${record.cruiseType})`,
  }));

  return {
    id: String(record.id),
    name: record.name,
    description: stripHtmlToPlainText(record.description),
    city: record.cityName,
    destination: record.destinationName,
    cruiseType: record.cruiseType,
    roomTypesCount: roomTypes.length || record.roomTypesCount || 0,
    minPrice: record.minPrice,
    maxPrice: record.maxPrice,
    priceRange: formatCruisePriceRange(record.minPrice, record.maxPrice, roomTypes),
    imageUrl: resolveCrmImageUrl(record.imageUrl) || record.imageUrl || undefined,
    roomTypes,
    createdAt: record.createdAt,
  };
}

export function deduplicateMasterCruises(cruises: MasterCruise[]): MasterCruise[] {
  const deduped: MasterCruise[] = [];
  const indexById = new Map<string, number>();
  const indexByName = new Map<string, number>();

  for (const c of cruises) {
    if (!c || !c.name) continue;
    const cleanName = c.name.trim().replace(/\s+/g, ' ');
    if (!cleanName) continue;
    const cleanCity = (c.city || '').trim().replace(/\s+/g, ' ');
    const prepared: MasterCruise = {
      ...c,
      name: cleanName,
      city: cleanCity || undefined,
      description: stripHtmlToPlainText(c.description || ''),
    };
    const idKey = String(prepared.id || '').trim();
    const nameKey = `${prepared.name.toLowerCase()}::${(prepared.city || '').toLowerCase()}`;
    const existingIdx =
      (idKey ? indexById.get(idKey) : undefined) ?? indexByName.get(nameKey);

    if (existingIdx !== undefined) {
      const existing = deduped[existingIdx];
      deduped[existingIdx] = {
        ...existing,
        ...prepared,
        imageUrl: preferCrmImageOrCustom(prepared.imageUrl, existing.imageUrl),
        description: prepared.description || existing.description,
        roomTypes:
          prepared.roomTypes && prepared.roomTypes.length > 0
            ? prepared.roomTypes
            : existing.roomTypes,
      };
    } else {
      const nextIdx = deduped.length;
      deduped.push(prepared);
      if (idKey) indexById.set(idKey, nextIdx);
      indexByName.set(nameKey, nextIdx);
    }
  }
  return deduped;
}

export const INITIAL_MASTER_CRUISE_ENTITIES: MasterCruise[] =
  deduplicateMasterCruises(INITIAL_MASTER_CRUISES.map(toMasterCruiseEntity));

const INITIAL_CRUISE_BY_NAME = new Map<string, MasterCruise>(
  INITIAL_MASTER_CRUISE_ENTITIES.map((c) => [c.name.toLowerCase(), c])
);

export function mergeWithInitialMasterCruises(stored: MasterCruise[]): MasterCruise[] {
  if (!Array.isArray(stored) || stored.length === 0) {
    return INITIAL_MASTER_CRUISE_ENTITIES;
  }

  const normalizedStored = deduplicateMasterCruises(stored).map((c) => {
    const initMatch = INITIAL_CRUISE_BY_NAME.get(c.name.trim().toLowerCase());
    const cleanDesc = stripHtmlToPlainText(c.description || initMatch?.description || '');
    return {
      ...c,
      description: cleanDesc,
      city: c.city || initMatch?.city,
      destination: c.destination || initMatch?.destination,
      cruiseType: c.cruiseType || initMatch?.cruiseType,
      imageUrl: preferCrmImageOrCustom(c.imageUrl, initMatch?.imageUrl),
      roomTypes:
        c.roomTypes && c.roomTypes.length > 0 ? c.roomTypes : initMatch?.roomTypes || [],
      roomTypesCount:
        c.roomTypes?.length || c.roomTypesCount || initMatch?.roomTypesCount || 0,
    };
  });

  const seenIds = new Set(normalizedStored.map((c) => String(c.id)));
  const seenNames = new Set(normalizedStored.map((c) => c.name.trim().toLowerCase()));

  const missingInitial = INITIAL_MASTER_CRUISE_ENTITIES.filter(
    (initC) =>
      !seenIds.has(String(initC.id)) && !seenNames.has(initC.name.trim().toLowerCase())
  );

  return deduplicateMasterCruises([...normalizedStored, ...missingInitial]);
}

export interface SearchMasterCruisesOptions {
  destination?: string;
  city?: string;
  query?: string;
  filterByLocation?: boolean;
}

export function searchMasterCruises(
  cruises: MasterCruise[],
  options: SearchMasterCruisesOptions = {}
): MasterCruise[] {
  const { destination = '', city = '', query = '', filterByLocation = false } = options;
  const q = normalizeLocationToken(query);
  const hasDest = normalizeLocationToken(destination).length > 0;
  const hasCity = normalizeLocationToken(city).length > 0;

  const filtered = cruises.filter((c) => {
    if (filterByLocation && (hasCity || hasDest)) {
      const cityHit = hasCity && c.city && matchesHotelCity(c.city, city);
      const destHit = hasDest && c.destination && matchesHotelDestination(c.destination, destination);
      if (!cityHit && !destHit) return false;
    }
    if (q) {
      const hay = `${c.name} ${c.city || ''} ${c.destination || ''} ${c.cruiseType || ''} ${c.description || ''}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  // Sort destination/port matches to top first, then alphabetical
  return [...filtered].sort((a, b) => {
    const aCity = hasCity && a.city && matchesHotelCity(a.city, city) ? 2 : 0;
    const bCity = hasCity && b.city && matchesHotelCity(b.city, city) ? 2 : 0;
    const aDest =
      hasDest && a.destination && matchesHotelDestination(a.destination, destination) ? 1 : 0;
    const bDest =
      hasDest && b.destination && matchesHotelDestination(b.destination, destination) ? 1 : 0;
    const scoreDiff = bCity + bDest - (aCity + aDest);
    if (scoreDiff !== 0) return scoreDiff;
    return a.name.localeCompare(b.name);
  });
}
