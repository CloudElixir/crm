import { MasterCity, MasterDestination } from '@/types/quotation';
import {
  CRM_DESTINATION_LOCAL_IMAGES,
  DESTINATION_ALIASES,
  INITIAL_CRM_PDF_COVER_PHOTOS,
  canonicalDestinationKey,
  mergeWithInitialPdfCoverPhotos,
  resolveAuthoritativeCoverUrl,
} from '@/data/masterCoverPhotos';

export {
  CRM_DESTINATION_LOCAL_IMAGES,
  DESTINATION_ALIASES,
  INITIAL_CRM_PDF_COVER_PHOTOS,
  canonicalDestinationKey,
  mergeWithInitialPdfCoverPhotos,
};

export interface MasterDestinationRecord {
  id: number;
  countryId: number;
  countryName: string;
  destinationName: string;
  isInternational: boolean;
  imageUrl?: string | null;
  coverImageUrl?: string | null;
  cityCount: number;
  cities?: string[];
  createdAt: string;
}

export function cleanDestinationName(name: string): string {
  return String(name || '').replace(/\u00a0/g, ' ').replace(/\s+/g, ' ').trim();
}

export function normalizeDestinationKey(name: string): string {
  return cleanDestinationName(name).toLowerCase();
}

// Destination cover registry and authoritative cover helpers are defined in @/data/masterCoverPhotos.

/**
 * Destination cover photography mapped across all 48 destinations:
 * uses dedicated verified local /crmimage/* and /crmimage/covers/* assets.
 */
export const DESTINATION_COVER_IMAGES: Record<string, string> = {
  'andaman island': CRM_DESTINATION_LOCAL_IMAGES['andaman island'],
  andaman: CRM_DESTINATION_LOCAL_IMAGES.andaman,
  assam: CRM_DESTINATION_LOCAL_IMAGES.assam,
  australia: CRM_DESTINATION_LOCAL_IMAGES.australia,
  azerbaijan: CRM_DESTINATION_LOCAL_IMAGES.azerbaijan,
  bali: CRM_DESTINATION_LOCAL_IMAGES.bali,
  bhutan: CRM_DESTINATION_LOCAL_IMAGES.bhutan,
  china: CRM_DESTINATION_LOCAL_IMAGES.china,
  delhi: CRM_DESTINATION_LOCAL_IMAGES.delhi,
  dubai: CRM_DESTINATION_LOCAL_IMAGES.dubai,
  egypt: CRM_DESTINATION_LOCAL_IMAGES.egypt,
  france: CRM_DESTINATION_LOCAL_IMAGES.france,
  goa: CRM_DESTINATION_LOCAL_IMAGES.goa,
  greece: CRM_DESTINATION_LOCAL_IMAGES.greece,
  gujarat: CRM_DESTINATION_LOCAL_IMAGES.gujarat,
  himachal: CRM_DESTINATION_LOCAL_IMAGES.himachal,
  'hong kong': CRM_DESTINATION_LOCAL_IMAGES['hong kong'],
  indonesia: CRM_DESTINATION_LOCAL_IMAGES.indonesia,
  italy: CRM_DESTINATION_LOCAL_IMAGES.italy,
  japan: CRM_DESTINATION_LOCAL_IMAGES.japan,
  karnataka: CRM_DESTINATION_LOCAL_IMAGES.karnataka,
  kashmir: CRM_DESTINATION_LOCAL_IMAGES.kashmir,
  kazakhstan: CRM_DESTINATION_LOCAL_IMAGES.kazakhstan,
  kerala: CRM_DESTINATION_LOCAL_IMAGES.kerala,
  maharashtra: CRM_DESTINATION_LOCAL_IMAGES.maharashtra,
  malaysia: CRM_DESTINATION_LOCAL_IMAGES.malaysia,
  maldives: CRM_DESTINATION_LOCAL_IMAGES.maldives,
  mauritius: CRM_DESTINATION_LOCAL_IMAGES.mauritius,
  meghalaya: CRM_DESTINATION_LOCAL_IMAGES.meghalaya,
  nepal: CRM_DESTINATION_LOCAL_IMAGES.nepal,
  'new delhi': CRM_DESTINATION_LOCAL_IMAGES['new delhi'],
  'new zealand': CRM_DESTINATION_LOCAL_IMAGES['new zealand'],
  'north east': CRM_DESTINATION_LOCAL_IMAGES['north east'],
  northeast: CRM_DESTINATION_LOCAL_IMAGES.northeast,
  norway: CRM_DESTINATION_LOCAL_IMAGES.norway,
  odisha: CRM_DESTINATION_LOCAL_IMAGES.odisha,
  odissa: CRM_DESTINATION_LOCAL_IMAGES.odissa,
  oman: CRM_DESTINATION_LOCAL_IMAGES.oman,
  ooty: CRM_DESTINATION_LOCAL_IMAGES.ooty,
  philippines: CRM_DESTINATION_LOCAL_IMAGES.philippines,
  qatar: CRM_DESTINATION_LOCAL_IMAGES.qatar,
  rajasthan: CRM_DESTINATION_LOCAL_IMAGES.rajasthan,
  seychelles: CRM_DESTINATION_LOCAL_IMAGES.seychelles,
  singapore: CRM_DESTINATION_LOCAL_IMAGES.singapore,
  'south africa': CRM_DESTINATION_LOCAL_IMAGES['south africa'],
  'sri lanka': CRM_DESTINATION_LOCAL_IMAGES['sri lanka'],
  switzerland: CRM_DESTINATION_LOCAL_IMAGES.switzerland,
  'tamil nadu': CRM_DESTINATION_LOCAL_IMAGES['tamil nadu'],
  thailand: CRM_DESTINATION_LOCAL_IMAGES.thailand,
  turkey: CRM_DESTINATION_LOCAL_IMAGES.turkey,
  uae: CRM_DESTINATION_LOCAL_IMAGES.uae,
  'uttar pradesh': CRM_DESTINATION_LOCAL_IMAGES['uttar pradesh'],
  uttarakhand: CRM_DESTINATION_LOCAL_IMAGES.uttarakhand,
  vietnam: CRM_DESTINATION_LOCAL_IMAGES.vietnam,
};

/**
 * Maps Indian state/regional destinations & multi-city islands to their curated city hubs inside Master Cities.
 * International or whole-country destinations resolve directly via `countryName` in Master Cities.
 */
export const DESTINATION_REGIONAL_CITIES: Record<string, string[]> = {
  'andaman island': ['Port Blair', 'Havelock Island', 'Neil Island', 'Andaman'],
  andaman: ['Port Blair', 'Havelock Island', 'Neil Island', 'Andaman'],
  assam: ['Guwahati', 'Kaziranga', 'Majuli', 'Jorhat', 'Dibrugarh'],
  bali: ['Bali', 'Ubud', 'Kuta', 'Seminyak', 'Nusa Penida', 'Gili Island', 'Gili Trawangan', 'Gili Air', 'Gili Meno'],
  china: ['Beijing', 'Chengdu', 'Chongqing', 'Guilin', 'Jiuzhaigou', 'Shanghai', "Xi'an", 'Zhangjiajie'],
  dubai: ['Dubai', 'Abu Dhabi', 'Sharjah', 'Ras Al Khaimah'],
  goa: ['Goa', 'Panaji', 'Calangute', 'Baga', 'Anjuna'],
  gujarat: ['Ahmedabad', 'Dwarka', 'Somnath', 'Gir', 'Rann of Kutch', 'Statue of Unity', 'Vadodara', 'Bhuj'],
  himachal: ['Shimla', 'Manali', 'Dharamshala', 'Dalhousie', 'Kullu', 'Spiti'],
  'hong kong': ['Hong Kong', 'Macau'],
  indonesia: ['Bali', 'Jakarta', 'Seminyak', 'Ubud', 'Kuta', 'Nusa Penida', 'Gili Island', 'Gili Trawangan', 'Gili Air', 'Gili Meno', 'Bandung', 'Surabaya', 'Yogyakarta', 'Medan', 'Makassar'],
  karnataka: ['Bengaluru', 'Mysuru', 'Coorg', 'Chikmagalur', 'Hampi', 'Gokarna', 'Mangalore', 'Udupi', 'Badami', 'Belur', 'Dandeli'],
  kashmir: ['Srinagar', 'Gulmarg', 'Pahalgam', 'Sonamarg', 'Leh'],
  kerala: ['Kochi', 'Munnar', 'Alleppey', 'Thekkady', 'Wayanad', 'Kumarakom', 'Thiruvananthapuram'],
  maharashtra: ['Mumbai', 'Lonavala', 'Mahabaleshwar', 'Pune', 'Aurangabad'],
  meghalaya: ['Shillong', 'Cherrapunji', 'Dawki', 'Mawlynnong'],
  'new delhi': ['New Delhi'],
  'north east': ['Gangtok', 'Darjeeling', 'Kalimpong', 'Lachung', 'Pelling', 'Shillong', 'Guwahati', 'Kaziranga', 'Tawang'],
  odisha: ['Bhubaneswar', 'Puri', 'Konark', 'Chilika'],
  ooty: ['Ooty'],
  rajasthan: ['Jaipur', 'Udaipur', 'Jodhpur', 'Jaisalmer', 'Bikaner', 'Pushkar', 'Mount Abu', 'Ranthambore'],
  'tamil nadu': ['Chennai', 'Madurai', 'Coimbatore', 'Ooty', 'Kodaikanal', 'Kanyakumari', 'Mahabalipuram', 'Rameswaram'],
  uae: ['Dubai', 'Abu Dhabi', 'Sharjah', 'Ras Al Khaimah'],
  'uttar pradesh': ['Agra', 'Varanasi', 'Lucknow', 'Ayodhya', 'Mathura', 'Prayagraj'],
  uttarakhand: ['Nainital', 'Mussoorie', 'Dehradun', 'Rishikesh', 'Haridwar', 'Jim Corbett', 'Auli'],
};

// DESTINATION_ALIASES and canonicalDestinationKey are re-exported from @/data/masterCoverPhotos.

const RAW_MASTER_DESTINATIONS: MasterDestinationRecord[] = [
  { id: 13, countryId: 75, countryName: 'India', destinationName: 'Andaman Island', isInternational: false, cityCount: 3, createdAt: '2025-10-11 15:26:37' },
  { id: 45, countryId: 75, countryName: 'India', destinationName: 'Assam', isInternational: false, cityCount: 2, createdAt: '2026-11-12 12:32:57' },
  { id: 31, countryId: 9, countryName: 'Australia', destinationName: 'Australia', isInternational: true, cityCount: 3, createdAt: '2026-01-24 12:01:59' },
  { id: 11, countryId: 11, countryName: 'Azerbaijan', destinationName: 'Azerbaijan', isInternational: true, cityCount: 3, createdAt: '2025-10-11 15:26:37' },
  { id: 24, countryId: 20, countryName: 'Bhutan', destinationName: 'Bhutan', isInternational: true, cityCount: 5, createdAt: '2025-10-11 15:26:37' },
  { id: 33, countryId: 36, countryName: 'China', destinationName: 'China', isInternational: true, cityCount: 5, createdAt: '2026-01-26 14:20:59' },
  { id: 41, countryId: 50, countryName: 'Egypt', destinationName: 'Egypt', isInternational: true, cityCount: 7, createdAt: '2026-08-25 02:08:58' },
  { id: 34, countryId: 59, countryName: 'France', destinationName: 'France', isInternational: true, cityCount: 1, createdAt: '2026-01-28 17:08:46' },
  { id: 23, countryId: 75, countryName: 'India', destinationName: 'Goa', isInternational: false, cityCount: 1, createdAt: '2025-10-11 15:26:37' },
  { id: 39, countryId: 65, countryName: 'Greece', destinationName: 'Greece', isInternational: true, cityCount: 3, createdAt: '2026-08-20 09:45:36' },
  { id: 25, countryId: 75, countryName: 'India', destinationName: 'Gujarat', isInternational: false, cityCount: 8, createdAt: '2025-10-20 07:56:14' },
  { id: 16, countryId: 75, countryName: 'India', destinationName: 'Himachal', isInternational: false, cityCount: 3, createdAt: '2025-10-11 15:26:37' },
  { id: 20, countryId: 36, countryName: 'China', destinationName: 'Hong Kong', isInternational: true, cityCount: 2, createdAt: '2025-10-11 15:26:37' },
  { id: 2, countryId: 76, countryName: 'Indonesia', destinationName: 'Indonesia', isInternational: true, cityCount: 1, createdAt: '2025-10-11 15:26:37' },
  { id: 9, countryId: 81, countryName: 'Italy', destinationName: 'Italy', isInternational: true, cityCount: 3, createdAt: '2025-10-11 15:26:37' },
  { id: 38, countryId: 83, countryName: 'Japan', destinationName: 'Japan', isInternational: true, cityCount: 5, createdAt: '2026-06-11 17:20:08' },
  { id: 21, countryId: 75, countryName: 'India', destinationName: 'Karnataka', isInternational: false, cityCount: 11, createdAt: '2025-10-11 15:26:37' },
  { id: 18, countryId: 75, countryName: 'India', destinationName: 'Kashmir', isInternational: false, cityCount: 3, createdAt: '2025-10-11 15:26:37' },
  { id: 46, countryId: 85, countryName: 'Kazakhstan', destinationName: 'Kazakhstan', isInternational: true, cityCount: 6, createdAt: '2026-11-17 15:45:20' },
  { id: 1, countryId: 75, countryName: 'India', destinationName: 'Kerala', isInternational: false, cityCount: 7, createdAt: '2025-10-11 15:26:37' },
  { id: 47, countryId: 75, countryName: 'India', destinationName: 'Maharashtra', isInternational: false, cityCount: 2, createdAt: '2026-11-25 16:43:43' },
  { id: 3, countryId: 104, countryName: 'Malaysia', destinationName: 'Malaysia', isInternational: true, cityCount: 3, createdAt: '2025-10-11 15:26:37' },
  { id: 8, countryId: 105, countryName: 'Maldives', destinationName: 'Maldives', isInternational: true, cityCount: 1, createdAt: '2025-10-11 15:26:37' },
  { id: 10, countryId: 110, countryName: 'Mauritius', destinationName: 'Mauritius', isInternational: true, cityCount: 1, createdAt: '2025-10-11 15:26:37' },
  { id: 43, countryId: 75, countryName: 'India', destinationName: 'Meghalaya', isInternational: false, cityCount: 3, createdAt: '2026-10-19 16:25:15' },
  { id: 28, countryId: 122, countryName: 'Nepal', destinationName: 'Nepal', isInternational: false, cityCount: 4, createdAt: '2025-11-19 20:50:27' },
  { id: 48, countryId: 75, countryName: 'India', destinationName: 'New Delhi', isInternational: false, cityCount: 1, createdAt: '2026-11-25 17:17:15' },
  { id: 36, countryId: 124, countryName: 'New Zealand', destinationName: 'New Zealand', isInternational: true, cityCount: 3, createdAt: '2026-01-31 12:59:30' },
  { id: 17, countryId: 75, countryName: 'India', destinationName: 'North East', isInternational: false, cityCount: 3, createdAt: '2025-10-11 15:26:37' },
  { id: 30, countryId: 129, countryName: 'Norway', destinationName: 'Norway', isInternational: true, cityCount: 1, createdAt: '2025-12-20 13:11:41' },
  { id: 44, countryId: 75, countryName: 'India', destinationName: 'Odisha', isInternational: false, cityCount: 1, createdAt: '2026-10-29 12:04:18' },
  { id: 14, countryId: 130, countryName: 'Oman', destinationName: 'Oman', isInternational: true, cityCount: 1, createdAt: '2025-10-11 15:26:37' },
  { id: 32, countryId: 75, countryName: 'India', destinationName: 'Ooty', isInternational: false, cityCount: 1, createdAt: '2026-01-24 13:05:55' },
  { id: 27, countryId: 138, countryName: 'Philippines', destinationName: 'Philippines', isInternational: true, cityCount: 1, createdAt: '2025-11-07 11:54:49' },
  { id: 37, countryId: 141, countryName: 'Qatar', destinationName: 'Qatar', isInternational: true, cityCount: 1, createdAt: '2026-03-02 12:22:29' },
  { id: 19, countryId: 75, countryName: 'India', destinationName: 'Rajasthan', isInternational: false, cityCount: 6, createdAt: '2025-10-11 15:26:37' },
  { id: 22, countryId: 154, countryName: 'Seychelles', destinationName: 'Seychelles', isInternational: true, cityCount: 1, createdAt: '2025-10-11 15:26:37' },
  { id: 4, countryId: 156, countryName: 'Singapore', destinationName: 'Singapore', isInternational: true, cityCount: 2, createdAt: '2025-10-11 15:26:37' },
  { id: 29, countryId: 161, countryName: 'South Africa', destinationName: 'South Africa', isInternational: true, cityCount: 6, createdAt: '2025-12-17 18:39:50' },
  { id: 15, countryId: 164, countryName: 'Sri Lanka', destinationName: 'Sri Lanka', isInternational: true, cityCount: 7, createdAt: '2025-10-11 15:26:37' },
  { id: 35, countryId: 168, countryName: 'Switzerland', destinationName: 'Switzerland', isInternational: true, cityCount: 2, createdAt: '2026-01-28 17:18:07' },
  { id: 42, countryId: 75, countryName: 'India', destinationName: 'Tamil Nadu', isInternational: false, cityCount: 8, createdAt: '2026-10-15 17:17:33' },
  { id: 6, countryId: 173, countryName: 'Thailand', destinationName: 'Thailand', isInternational: true, cityCount: 8, createdAt: '2025-10-11 15:26:37' },
  { id: 40, countryId: 179, countryName: 'Turkey', destinationName: 'Turkey', isInternational: true, cityCount: 5, createdAt: '2026-08-20 09:46:51' },
  { id: 7, countryId: 184, countryName: 'United Arab Emirates', destinationName: 'UAE', isInternational: true, cityCount: 2, createdAt: '2025-10-11 15:26:37' },
  { id: 26, countryId: 75, countryName: 'India', destinationName: 'Uttar Pradesh', isInternational: false, cityCount: 2, createdAt: '2025-11-06 15:32:04' },
  { id: 12, countryId: 75, countryName: 'India', destinationName: 'Uttarakhand', isInternational: false, cityCount: 3, createdAt: '2025-10-11 15:26:37' },
  { id: 5, countryId: 192, countryName: 'Vietnam', destinationName: 'Vietnam', isInternational: true, cityCount: 5, createdAt: '2025-10-11 15:26:37' },
];

function deduplicateDestinationRecords(
  records: MasterDestinationRecord[]
): MasterDestinationRecord[] {
  const byId = new Set<string>();
  const byName = new Set<string>();
  const unique: MasterDestinationRecord[] = [];

  for (const item of records) {
    const cleanName = cleanDestinationName(item.destinationName);
    if (!cleanName) continue;
    const idKey = String(item.id);
    const nameKey = cleanName.toLowerCase();
    if (byId.has(idKey) || byName.has(nameKey)) continue;
    byId.add(idKey);
    byName.add(nameKey);
    const resolvedCover =
      item.coverImageUrl || item.imageUrl || DESTINATION_COVER_IMAGES[nameKey] || null;
    unique.push({
      ...item,
      destinationName: cleanName,
      imageUrl: resolvedCover,
      coverImageUrl: resolvedCover,
    });
  }

  return unique.sort((a, b) => a.destinationName.localeCompare(b.destinationName));
}

export const INITIAL_MASTER_DESTINATIONS: MasterDestinationRecord[] =
  deduplicateDestinationRecords(RAW_MASTER_DESTINATIONS);

const AUTHORITATIVE_DEST_BY_KEY = new Map(
  INITIAL_MASTER_DESTINATIONS.map((r) => [normalizeDestinationKey(r.destinationName), r])
);

const AUTHORITATIVE_DEST_BY_ID = new Map(
  INITIAL_MASTER_DESTINATIONS.map((r) => [`dest-${r.id}`, r])
);

function escapeRegExp(val: string): string {
  return val.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function stripCityDiacritics(value: string): string {
  return String(value || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

function stripCityAirportSuffix(value: string): string {
  return String(value || '').replace(/\s*\([A-Za-z]{2,5}\)\s*$/, '').trim();
}

function matchesBoundedCityKeyword(cityName: string, keyword: string): boolean {
  const cNorm = stripCityDiacritics(stripCityAirportSuffix(cityName));
  const kNorm = stripCityDiacritics(keyword);
  if (!cNorm || !kNorm) return false;
  if (cNorm === kNorm) return true;
  const re = new RegExp(`(?:^|[\\s,/|-])${escapeRegExp(kNorm)}(?:$|[\\s,/|-])`, 'i');
  return re.test(cNorm);
}

const CITY_REGION_PARENT_COUNTRY: Record<string, string> = {
  bali: 'indonesia',
  indonesia: 'indonesia',
  dubai: 'united arab emirates',
  uae: 'united arab emirates',
  china: 'china',
  'hong kong': 'china',
};

export function resolveDestinationLinkedCities(
  destinationName: string,
  countryName: string,
  masterCities: MasterCity[] = []
): MasterCity[] {
  const rawKey = normalizeDestinationKey(destinationName);
  const destNorm = DESTINATION_ALIASES[rawKey] || rawKey;
  const countryNorm = normalizeDestinationKey(countryName);
  const authDest =
    AUTHORITATIVE_DEST_BY_KEY.get(rawKey) || AUTHORITATIVE_DEST_BY_KEY.get(destNorm);
  const authDestId = authDest ? `dest-${authDest.id}` : '';

  const directTagMatches = masterCities.filter((c) => {
    const cDestId = normalizeDestinationKey(c.destinationId || '');
    const cDestName = normalizeDestinationKey(c.destinationName || '');
    const cDestAlias = cDestName ? DESTINATION_ALIASES[cDestName] || cDestName : '';
    if (authDestId && cDestId && cDestId === authDestId.toLowerCase()) return true;
    if (cDestName && (cDestName === rawKey || cDestName === destNorm || cDestAlias === destNorm)) {
      return true;
    }
    return false;
  });

  // Check explicit regional hub mapping first (for states/regions inside India, Indonesia, UAE, China)
  const regionalKey = Object.keys(DESTINATION_REGIONAL_CITIES).find(
    (k) =>
      rawKey === k ||
      destNorm === k ||
      (k.length >= 4 &&
        (new RegExp(`(?:^|[\\s,&/+|-])${escapeRegExp(k)}(?:$|[\\s,&/+|-])`, 'i').test(destNorm) ||
          new RegExp(`(?:^|[\\s,&/+|-])${escapeRegExp(destNorm)}(?:$|[\\s,&/+|-])`, 'i').test(k)))
  );

  if (regionalKey) {
    const requiredCountry =
      CITY_REGION_PARENT_COUNTRY[regionalKey] || countryNorm || 'india';
    const cityKeywords = DESTINATION_REGIONAL_CITIES[regionalKey];
    const regionalMatches = masterCities.filter((c) => {
      const cCountry = stripCityDiacritics(c.country || '');
      if (requiredCountry && cCountry && cCountry !== requiredCountry) {
        return false;
      }
      return cityKeywords.some((kw) => matchesBoundedCityKeyword(c.name, kw));
    });

    const combinedMap = new Map<string, MasterCity>();
    for (const c of [...regionalMatches, ...directTagMatches]) {
      if (!combinedMap.has(c.id)) combinedMap.set(c.id, c);
    }
    if (combinedMap.size > 0) {
      return Array.from(combinedMap.values());
    }
  }

  // Whole-country destination match: filter strictly by parent country + direct tags
  if (countryNorm) {
    const byCountry = masterCities.filter(
      (c) => stripCityDiacritics(c.country || '') === countryNorm
    );
    const combinedMap = new Map<string, MasterCity>();
    for (const c of [...directTagMatches, ...byCountry]) {
      if (!combinedMap.has(c.id)) combinedMap.set(c.id, c);
    }
    if (combinedMap.size > 0) return Array.from(combinedMap.values());
  }

  // Exact fallback only for uncatalogued custom destinations matching country or destination tag
  if (directTagMatches.length > 0) {
    return directTagMatches;
  }
  if (destNorm) {
    return masterCities.filter(
      (c) =>
        stripCityDiacritics(c.country || '') === destNorm ||
        matchesBoundedCityKeyword(c.name, destNorm)
    );
  }

  return [];
}

export function toMasterDestinationEntity(
  record: MasterDestinationRecord,
  masterCities: MasterCity[] = []
): MasterDestination {
  const cleanName = cleanDestinationName(record.destinationName);
  const nameKey = cleanName.toLowerCase();
  const linked = resolveDestinationLinkedCities(cleanName, record.countryName, masterCities);
  const regionalCities = DESTINATION_REGIONAL_CITIES[nameKey];
  const cityNames =
    linked.length > 0
      ? linked.map((c) => c.name)
      : record.cities || regionalCities || [];

  const resolvedImage =
    record.coverImageUrl || record.imageUrl || DESTINATION_COVER_IMAGES[nameKey];

  return {
    id: `dest-${record.id}`,
    countryId: record.countryId,
    name: cleanName,
    country: cleanDestinationName(record.countryName),
    type: record.isInternational ? 'International' : 'Domestic',
    citiesCount: Number.isFinite(Number(record.cityCount))
      ? Number(record.cityCount)
      : cityNames.length,
    cities: cityNames,
    imageUrl: resolvedImage,
    coverImageUrl: resolvedImage,
    createdAt: record.createdAt || '2025-10-11 15:26:37',
  };
}

export function buildInitialMasterDestinationEntities(
  masterCities: MasterCity[] = []
): MasterDestination[] {
  return INITIAL_MASTER_DESTINATIONS.map((record) =>
    toMasterDestinationEntity(record, masterCities)
  );
}

function isSameDestinationEntity(a: MasterDestination, b: MasterDestination): boolean {
  const idA = String(a.id || '').trim();
  const idB = String(b.id || '').trim();
  if (idA && idB && idA === idB) return true;

  const keyA = normalizeDestinationKey(a.name);
  const keyB = normalizeDestinationKey(b.name);
  return Boolean(keyA && keyB && keyA === keyB);
}

export function mergeMasterDestinationRecords(
  primary: MasterDestination,
  secondary: MasterDestination
): MasterDestination {
  const cleanName = cleanDestinationName(primary.name || secondary.name);
  const nameKey = cleanName.toLowerCase();
  const authMatch = AUTHORITATIVE_DEST_BY_KEY.get(nameKey);
  const mergedCover =
    resolveAuthoritativeCoverUrl(
      primary.coverImageUrl || primary.imageUrl,
      resolveAuthoritativeCoverUrl(
        secondary.coverImageUrl || secondary.imageUrl,
        CRM_DESTINATION_LOCAL_IMAGES[nameKey] || DESTINATION_COVER_IMAGES[nameKey]
      )
    ) || undefined;

  return {
    ...secondary,
    ...primary,
    id: authMatch ? `dest-${authMatch.id}` : String(primary.id || secondary.id),
    countryId: authMatch?.countryId ?? primary.countryId ?? secondary.countryId,
    name: authMatch?.destinationName || cleanName,
    country: authMatch?.countryName || cleanDestinationName(primary.country || secondary.country),
    type: authMatch
      ? authMatch.isInternational
        ? 'International'
        : 'Domestic'
      : primary.type || secondary.type,
    citiesCount:
      authMatch !== undefined
        ? authMatch.cityCount
        : Math.max(Number(primary.citiesCount) || 0, Number(secondary.citiesCount) || 0),
    cities:
      (primary.cities && primary.cities.length > 0 ? primary.cities : secondary.cities) || [],
    imageUrl: mergedCover,
    coverImageUrl: mergedCover,
    policies: primary.policies || secondary.policies,
  };
}

export function findDuplicateMasterDestination(
  candidate: Partial<MasterDestination>,
  destinations: MasterDestination[]
): MasterDestination | undefined {
  const candId = String(candidate.id || '').trim();
  const candKey = normalizeDestinationKey(candidate.name || '');
  return destinations.find(
    (d) =>
      (candId && String(d.id).trim() === candId) ||
      (candKey && normalizeDestinationKey(d.name) === candKey)
  );
}

export function deduplicateMasterDestinations(
  list: MasterDestination[]
): MasterDestination[] {
  const deduped: MasterDestination[] = [];

  for (const raw of list) {
    if (!raw || !raw.name || !String(raw.name).trim()) continue;
    const cleanName = cleanDestinationName(raw.name);
    const nameKey = cleanName.toLowerCase();
    const authByKey = AUTHORITATIVE_DEST_BY_KEY.get(nameKey);

    const resolvedPreparedImg =
      resolveAuthoritativeCoverUrl(
        raw.coverImageUrl || raw.imageUrl,
        CRM_DESTINATION_LOCAL_IMAGES[nameKey] || DESTINATION_COVER_IMAGES[nameKey]
      ) || undefined;

    const prepared: MasterDestination = {
      ...raw,
      id: authByKey ? `dest-${authByKey.id}` : String(raw.id || ''),
      name: authByKey?.destinationName || cleanName,
      countryId: authByKey?.countryId ?? raw.countryId,
      country: authByKey?.countryName || cleanDestinationName(raw.country || ''),
      type: authByKey
        ? authByKey.isInternational
          ? 'International'
          : 'Domestic'
        : raw.type,
      citiesCount:
        authByKey !== undefined
          ? authByKey.cityCount
          : Number(raw.citiesCount) || raw.cities?.length || 1,
      imageUrl: resolvedPreparedImg,
      coverImageUrl: resolvedPreparedImg,
    };

    const dupIdx = deduped.findIndex((existing) =>
      isSameDestinationEntity(existing, prepared)
    );
    if (dupIdx !== -1) {
      deduped[dupIdx] = mergeMasterDestinationRecords(deduped[dupIdx], prepared);
    } else {
      deduped.push(prepared);
    }
  }

  return deduped.sort((a, b) => a.name.localeCompare(b.name));
}

export function mergeWithInitialMasterDestinations(
  existing: MasterDestination[],
  masterCities: MasterCity[] = []
): MasterDestination[] {
  const seeded = buildInitialMasterDestinationEntities(masterCities);
  if (!Array.isArray(existing) || existing.length === 0) {
    return seeded;
  }

  // Index existing stored destinations by normalized name first (so Phase 109 guessed IDs never collide with official IDs 1..48)
  const existingByKey = new Map<string, MasterDestination>();
  const customAdditions: MasterDestination[] = [];

  for (const item of existing) {
    if (!item?.name?.trim()) continue;
    const cleanName = cleanDestinationName(item.name);
    const nameKey = cleanName.toLowerCase();

    if (AUTHORITATIVE_DEST_BY_KEY.has(nameKey)) {
      const prev = existingByKey.get(nameKey);
      existingByKey.set(
        nameKey,
        prev ? mergeMasterDestinationRecords(prev, item) : { ...item, name: cleanName }
      );
      continue;
    }

    // Discard stale Phase 109 guessed-ID auto-seed items whose ID belongs to another official destination in 1..48
    const idStr = String(item.id || '').trim();
    const isStalePhase109Seed =
      AUTHORITATIVE_DEST_BY_ID.has(idStr) && !AUTHORITATIVE_DEST_BY_KEY.has(nameKey);
    if (isStalePhase109Seed) {
      continue;
    }

    customAdditions.push({ ...item, name: cleanName });
  }

  const mergedAuthoritative = seeded.map((seedItem) => {
    const storedMatch = existingByKey.get(normalizeDestinationKey(seedItem.name));
    if (!storedMatch) return seedItem;
    const nameKey = normalizeDestinationKey(seedItem.name);
    const localCover =
      CRM_DESTINATION_LOCAL_IMAGES[nameKey] || seedItem.coverImageUrl || seedItem.imageUrl;
    const resolvedCover = resolveAuthoritativeCoverUrl(
      storedMatch.coverImageUrl || storedMatch.imageUrl,
      localCover
    );
    return {
      ...seedItem,
      cities:
        storedMatch.cities && storedMatch.cities.length > 0
          ? storedMatch.cities
          : seedItem.cities,
      imageUrl: resolvedCover,
      coverImageUrl: resolvedCover,
      policies: storedMatch.policies || seedItem.policies,
    };
  });

  return deduplicateMasterDestinations([...mergedAuthoritative, ...customAdditions]);
}

// INITIAL_CRM_PDF_COVER_PHOTOS and mergeWithInitialPdfCoverPhotos are re-exported from @/data/masterCoverPhotos.

export function findMasterDestinationMatch(
  destinationName: string,
  masterDestinations: MasterDestination[] = []
): MasterDestination | undefined {
  const qRaw = normalizeDestinationKey(destinationName);
  if (!qRaw) return undefined;
  const qAlias = DESTINATION_ALIASES[qRaw] || qRaw;

  const exact =
    masterDestinations.find((d) => normalizeDestinationKey(d.name) === qRaw) ||
    masterDestinations.find((d) => normalizeDestinationKey(d.name) === qAlias);
  if (exact) return exact;

  return masterDestinations.find((d) => {
    const dName = normalizeDestinationKey(d.name);
    const dCountry = normalizeDestinationKey(d.country);
    if (dCountry && dCountry === qRaw) return true;
    if (!dName || dName.length < 3) return false;
    const bounded = new RegExp(
      `(?:^|[\\s,&/+|-])${escapeRegExp(dName)}(?:$|[\\s,&/+|-])`,
      'i'
    );
    return bounded.test(qRaw) || bounded.test(qAlias);
  });
}

export function resolveCountryFilterForDestination(
  destinationName: string,
  masterDestinations: MasterDestination[] = []
): string | undefined {
  const matched = findMasterDestinationMatch(destinationName, masterDestinations);
  if (matched?.country) return matched.country;

  const q = normalizeDestinationKey(destinationName);
  if (!q) return undefined;
  if (DESTINATION_REGIONAL_CITIES[q]) {
    if (q === 'bali' || q === 'indonesia') return 'Indonesia';
    if (q === 'dubai' || q === 'uae') return 'United Arab Emirates';
    if (q === 'hong kong' || q === 'china') return 'China';
    return 'India';
  }
  return undefined;
}

/**
 * Strictly returns ONLY cities belonging to the selected destination (or country filter when no destination is set).
 * Never leaks cities from other destinations or countries; returns [] if none match yet.
 */
export function filterCitiesStrictlyByDestination(
  cities: MasterCity[],
  destination?: string,
  masterDestinations: MasterDestination[] = [],
  countryFilter?: string
): MasterCity[] {
  const destRaw = normalizeDestinationKey(destination || '');
  const countryRaw = normalizeDestinationKey(countryFilter || '');
  const hasDest =
    Boolean(destRaw) && destRaw !== 'all' && destRaw !== 'all destinations';
  const hasCountry =
    Boolean(countryRaw) && countryRaw !== 'all' && countryRaw !== 'all countries';

  if (hasDest) {
    const matchedDest = findMasterDestinationMatch(destination || '', masterDestinations);
    const targetName = matchedDest?.name || destination || '';
    const targetCountry =
      matchedDest?.country || resolveCountryFilterForDestination(targetName, masterDestinations) || '';
    const linked = resolveDestinationLinkedCities(targetName, targetCountry, cities);

    // Also include explicit destinationId / destinationName matches when custom destinations match directly
    const targetDestId = normalizeDestinationKey(matchedDest?.id || '');
    const targetDestKey = normalizeDestinationKey(targetName);
    const targetAliasKey = DESTINATION_ALIASES[targetDestKey] || targetDestKey;

    const map = new Map<string, MasterCity>();
    for (const c of linked) {
      map.set(c.id, c);
    }
    for (const c of cities) {
      if (map.has(c.id)) continue;
      const cDestId = normalizeDestinationKey(c.destinationId || '');
      const cDestName = normalizeDestinationKey(c.destinationName || '');
      if (
        (targetDestId && cDestId && cDestId === targetDestId) ||
        (cDestName && (cDestName === targetDestKey || cDestName === targetAliasKey))
      ) {
        map.set(c.id, c);
      }
    }

    const result = Array.from(map.values());
    if (hasCountry) {
      return result.filter((c) => stripCityDiacritics(c.country || '') === countryRaw);
    }
    return result;
  }

  if (hasCountry) {
    return cities.filter((c) => stripCityDiacritics(c.country || '') === countryRaw);
  }

  return cities;
}

export function doesCityBelongToDestination(
  cityValue: string,
  destination?: string,
  cities: MasterCity[] = [],
  masterDestinations: MasterDestination[] = []
): boolean {
  const cleanCity = stripCityDiacritics(stripCityAirportSuffix(cityValue || ''));
  if (!cleanCity) return false;
  const destNorm = normalizeDestinationKey(destination || '');
  if (!destNorm || destNorm === 'all' || destNorm === 'all destinations') return true;
  const scoped = filterCitiesStrictlyByDestination(cities, destination, masterDestinations);
  return scoped.some(
    (c) =>
      stripCityDiacritics(c.name) === cleanCity ||
      (c.airportCode || '').trim().toLowerCase() === cleanCity
  );
}

export function doesCityBelongToCountry(
  cityValue: string,
  countryName?: string,
  cities: MasterCity[] = []
): boolean {
  const cleanCity = stripCityDiacritics(stripCityAirportSuffix(cityValue || ''));
  if (!cleanCity) return false;
  const countryNorm = normalizeDestinationKey(countryName || '');
  if (!countryNorm || countryNorm === 'all' || countryNorm === 'all countries') return true;
  return cities.some(
    (c) =>
      stripCityDiacritics(c.country || '') === countryNorm &&
      (stripCityDiacritics(c.name) === cleanCity ||
        (c.airportCode || '').trim().toLowerCase() === cleanCity)
  );
}
