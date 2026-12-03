import { MasterDestination, PdfCoverPhoto } from '@/types/quotation';
import { preferCrmImageOrCustom } from '@/utils/crmImageRegistry';

export function cleanCoverDestinationName(name: string): string {
  return String(name || '').replace(/\u00a0/g, ' ').replace(/\s+/g, ' ').trim();
}

export const DESTINATION_ALIASES: Record<string, string> = {
  andaman: 'andaman island',
  dubai: 'uae',
  'united arab emirates': 'uae',
  bali: 'indonesia',
  northeast: 'north east',
  delhi: 'new delhi',
  odissa: 'odisha',
};

export function canonicalDestinationKey(raw: string): string {
  const k = cleanCoverDestinationName(raw).toLowerCase();
  return DESTINATION_ALIASES[k] || k;
}

/**
 * Local verified CRM destination covers imported from public/crmimage/* and public/crmimage/covers/*.
 */
export const CRM_DESTINATION_LOCAL_IMAGES: Record<string, string> = {
  'andaman island': '/crmimage/covers/andaman-island.jpg',
  andaman: '/crmimage/covers/andaman-island.jpg',
  assam: '/crmimage/covers/assam.jpg',
  australia: '/crmimage/covers/australia.jpg',
  azerbaijan: '/crmimage/Baku_City_1791893334.jpg',
  bali: '/crmimage/covers/indonesia.jpg',
  bhutan: '/crmimage/covers/bhutan.jpg',
  china: '/crmimage/covers/china.jpg',
  delhi: '/crmimage/covers/new-delhi.jpg',
  dubai: '/crmimage/Dubai_Frame_1787996549.jpg',
  egypt: '/crmimage/covers/egypt.jpg',
  france: '/crmimage/covers/france.jpg',
  goa: '/crmimage/covers/goa.jpg',
  greece: '/crmimage/covers/greece.jpg',
  gujarat: '/crmimage/covers/gujarat.jpg',
  himachal: '/crmimage/covers/himachal.jpg',
  'hong kong': '/crmimage/covers/hong-kong.jpg',
  indonesia: '/crmimage/covers/indonesia.jpg',
  italy: '/crmimage/covers/italy.jpg',
  japan: '/crmimage/covers/japan.jpg',
  karnataka: '/crmimage/covers/karnataka.jpg',
  kashmir: '/crmimage/covers/kashmir.jpg',
  kazakhstan: '/crmimage/covers/kazakhstan.jpg',
  kerala: '/crmimage/covers/kerala.jpg',
  maharashtra: '/crmimage/covers/maharashtra.jpg',
  malaysia: '/crmimage/Malaysia_1763640718.jpg',
  maldives: '/crmimage/covers/maldives.jpg',
  mauritius: '/crmimage/covers/mauritius.jpg',
  meghalaya: '/crmimage/covers/meghalaya.jpg',
  nepal: '/crmimage/covers/nepal.jpg',
  'new delhi': '/crmimage/covers/new-delhi.jpg',
  'new zealand': '/crmimage/covers/new-zealand.jpg',
  'north east': '/crmimage/covers/north-east.jpg',
  northeast: '/crmimage/covers/north-east.jpg',
  norway: '/crmimage/Norway_1766216501.png',
  odisha: '/crmimage/covers/odisha.jpg',
  odissa: '/crmimage/covers/odisha.jpg',
  oman: '/crmimage/covers/oman.jpg',
  ooty: '/crmimage/covers/ooty.jpg',
  philippines: '/crmimage/covers/philippines.jpg',
  qatar: '/crmimage/covers/qatar.jpg',
  rajasthan: '/crmimage/covers/rajasthan.jpg',
  seychelles: '/crmimage/covers/seychelles.jpg',
  singapore: '/crmimage/covers/singapore.jpg',
  'south africa': '/crmimage/Table_mount_CT_1766035331.png',
  'sri lanka': '/crmimage/covers/sri-lanka.jpg',
  switzerland: '/crmimage/covers/switzerland.jpg',
  'tamil nadu': '/crmimage/covers/tamil-nadu.jpg',
  thailand: '/crmimage/covers/thailand.jpg',
  turkey: '/crmimage/covers/turkey.jpg',
  uae: '/crmimage/Dubai_Frame_1787996549.jpg',
  'united arab emirates': '/crmimage/Dubai_Frame_1787996549.jpg',
  'uttar pradesh': '/crmimage/covers/uttar-pradesh.jpg',
  uttarakhand: '/crmimage/covers/uttarakhand.jpg',
  vietnam: '/crmimage/Halong_Bay_Highlights_Day_Tour_with_Lunch_1770707990.jpg',
};

export const LEGACY_DESTINATION_LOWRES_URLS = new Set<string>([
  '/crmimage/img_20260904_001703_1788461251.jpg',
  '/crmimage/039b87fa97ab5cfd5b05d097c38b5ac9_1788157151.jpg',
  '/crmimage/jpg_1791550392.jpg',
  '/crmimage/north_m_1767961535.png',
  '/crmimage/mauritius_1767961325.png',
  '/crmimage/switzerland_1769600887.png',
  '/crmimage/krabi_-_phuket_1763640989.jpg',
  '/crmimage/la_digue_island_tour_1791954490.jpg',
  '/crmimage/johannesburg_1765976990.png',
  '/crmimage/bali_travel_view_1763640889.jpg',
  '/crmimage/honkong_pc_2_1764730487.png',
  '/crmimage/kazakhstan_wallpaper_1794910520.png',
  '/crmimage/singapore_city_tour_1764582267.png',
  '/crmimage/screenshot_2026-10-09_152146_1791539544.png',
  '/crmimage/betaab_valley__aru_valley__and_chandanwari_1794502592.png',
  '/crmimage/chatgpt_image_nov_25__2025__11_08_05_am_1764049240.png',
  '/crmimage/hotel_590_1787234065.jpg',
  '/crmimage/screenshot_2026-10-29_152303_1793267745.png',
  '/crmimage/covers/maharashtra.png',
  '/crmimage/covers/meghalaya.png',
  '/crmimage/covers/nepal.png',
  '/crmimage/covers/new-delhi.png',
  '/crmimage/covers/new-zealand.png',
  '/crmimage/covers/north-east.png',
  '/crmimage/covers/oman.png',
  '/crmimage/covers/ooty.png',
  '/crmimage/covers/philippines.png',
  '/crmimage/covers/qatar.png',
  '/crmimage/covers/rajasthan.png',
  '/crmimage/covers/sri-lanka.png',
  '/crmimage/covers/tamil-nadu.png',
  '/crmimage/covers/turkey.png',
  '/crmimage/covers/uttar-pradesh.png',
  '/crmimage/covers/uttarakhand.png',
]);

export function resolveAuthoritativeCoverUrl(
  existingUrl: string | null | undefined,
  mappedLocalUrl: string | undefined
): string | undefined {
  const clean = String(existingUrl || '').trim();
  const cleanLower = clean.toLowerCase();
  if (
    mappedLocalUrl &&
    (LEGACY_DESTINATION_LOWRES_URLS.has(cleanLower) ||
      /^\/crmimage\/covers\/[^/]+\.png$/i.test(cleanLower))
  ) {
    return mappedLocalUrl;
  }
  return preferCrmImageOrCustom(existingUrl, mappedLocalUrl);
}

export interface MasterCoverSeedSpec {
  id: number;
  destinationName: string;
  countryName: string;
  createdAt: string;
}

export const MASTER_COVER_PHOTO_SEED_SPECS: MasterCoverSeedSpec[] = [
  { id: 13, destinationName: 'Andaman Island', countryName: 'India', createdAt: '2025-10-11 15:26:37' },
  { id: 45, destinationName: 'Assam', countryName: 'India', createdAt: '2026-11-12 12:32:57' },
  { id: 31, destinationName: 'Australia', countryName: 'Australia', createdAt: '2026-01-24 12:01:59' },
  { id: 11, destinationName: 'Azerbaijan', countryName: 'Azerbaijan', createdAt: '2025-10-11 15:26:37' },
  { id: 24, destinationName: 'Bhutan', countryName: 'Bhutan', createdAt: '2025-10-11 15:26:37' },
  { id: 33, destinationName: 'China', countryName: 'China', createdAt: '2026-01-26 14:20:59' },
  { id: 41, destinationName: 'Egypt', countryName: 'Egypt', createdAt: '2026-08-25 02:08:58' },
  { id: 34, destinationName: 'France', countryName: 'France', createdAt: '2026-01-28 17:08:46' },
  { id: 23, destinationName: 'Goa', countryName: 'India', createdAt: '2025-10-11 15:26:37' },
  { id: 39, destinationName: 'Greece', countryName: 'Greece', createdAt: '2026-08-20 09:45:36' },
  { id: 25, destinationName: 'Gujarat', countryName: 'India', createdAt: '2025-10-20 07:56:14' },
  { id: 16, destinationName: 'Himachal', countryName: 'India', createdAt: '2025-10-11 15:26:37' },
  { id: 20, destinationName: 'Hong Kong', countryName: 'China', createdAt: '2025-10-11 15:26:37' },
  { id: 2, destinationName: 'Indonesia', countryName: 'Indonesia', createdAt: '2025-10-11 15:26:37' },
  { id: 9, destinationName: 'Italy', countryName: 'Italy', createdAt: '2025-10-11 15:26:37' },
  { id: 38, destinationName: 'Japan', countryName: 'Japan', createdAt: '2026-06-11 17:20:08' },
  { id: 21, destinationName: 'Karnataka', countryName: 'India', createdAt: '2025-10-11 15:26:37' },
  { id: 18, destinationName: 'Kashmir', countryName: 'India', createdAt: '2025-10-11 15:26:37' },
  { id: 46, destinationName: 'Kazakhstan', countryName: 'Kazakhstan', createdAt: '2026-11-17 15:45:20' },
  { id: 1, destinationName: 'Kerala', countryName: 'India', createdAt: '2025-10-11 15:26:37' },
  { id: 47, destinationName: 'Maharashtra', countryName: 'India', createdAt: '2026-11-25 16:43:43' },
  { id: 3, destinationName: 'Malaysia', countryName: 'Malaysia', createdAt: '2025-10-11 15:26:37' },
  { id: 8, destinationName: 'Maldives', countryName: 'Maldives', createdAt: '2025-10-11 15:26:37' },
  { id: 10, destinationName: 'Mauritius', countryName: 'Mauritius', createdAt: '2025-10-11 15:26:37' },
  { id: 43, destinationName: 'Meghalaya', countryName: 'India', createdAt: '2026-10-19 16:25:15' },
  { id: 28, destinationName: 'Nepal', countryName: 'Nepal', createdAt: '2025-11-19 20:50:27' },
  { id: 48, destinationName: 'New Delhi', countryName: 'India', createdAt: '2026-11-25 17:17:15' },
  { id: 36, destinationName: 'New Zealand', countryName: 'New Zealand', createdAt: '2026-01-31 12:59:30' },
  { id: 17, destinationName: 'North East', countryName: 'India', createdAt: '2025-10-11 15:26:37' },
  { id: 30, destinationName: 'Norway', countryName: 'Norway', createdAt: '2025-12-20 13:11:41' },
  { id: 44, destinationName: 'Odisha', countryName: 'India', createdAt: '2026-10-29 12:04:18' },
  { id: 14, destinationName: 'Oman', countryName: 'Oman', createdAt: '2025-10-11 15:26:37' },
  { id: 32, destinationName: 'Ooty', countryName: 'India', createdAt: '2026-01-24 13:05:55' },
  { id: 27, destinationName: 'Philippines', countryName: 'Philippines', createdAt: '2025-11-07 11:54:49' },
  { id: 37, destinationName: 'Qatar', countryName: 'Qatar', createdAt: '2026-03-02 12:22:29' },
  { id: 19, destinationName: 'Rajasthan', countryName: 'India', createdAt: '2025-10-11 15:26:37' },
  { id: 22, destinationName: 'Seychelles', countryName: 'Seychelles', createdAt: '2025-10-11 15:26:37' },
  { id: 4, destinationName: 'Singapore', countryName: 'Singapore', createdAt: '2025-10-11 15:26:37' },
  { id: 29, destinationName: 'South Africa', countryName: 'South Africa', createdAt: '2025-12-17 18:39:50' },
  { id: 15, destinationName: 'Sri Lanka', countryName: 'Sri Lanka', createdAt: '2025-10-11 15:26:37' },
  { id: 35, destinationName: 'Switzerland', countryName: 'Switzerland', createdAt: '2026-01-28 17:18:07' },
  { id: 42, destinationName: 'Tamil Nadu', countryName: 'India', createdAt: '2026-10-15 17:17:33' },
  { id: 6, destinationName: 'Thailand', countryName: 'Thailand', createdAt: '2025-10-11 15:26:37' },
  { id: 40, destinationName: 'Turkey', countryName: 'Turkey', createdAt: '2026-08-20 09:46:51' },
  { id: 7, destinationName: 'UAE', countryName: 'United Arab Emirates', createdAt: '2025-10-11 15:26:37' },
  { id: 26, destinationName: 'Uttar Pradesh', countryName: 'India', createdAt: '2025-11-06 15:32:04' },
  { id: 12, destinationName: 'Uttarakhand', countryName: 'India', createdAt: '2025-10-11 15:26:37' },
  { id: 5, destinationName: 'Vietnam', countryName: 'Vietnam', createdAt: '2025-10-11 15:26:37' },
];

export const INITIAL_CRM_PDF_COVER_PHOTOS: PdfCoverPhoto[] =
  MASTER_COVER_PHOTO_SEED_SPECS.map((spec) => {
    const cleanName = cleanCoverDestinationName(spec.destinationName);
    const key = cleanName.toLowerCase();
    const imageDataUrl =
      CRM_DESTINATION_LOCAL_IMAGES[key] ||
      CRM_DESTINATION_LOCAL_IMAGES[canonicalDestinationKey(cleanName)] ||
      '/crmimage/covers/indonesia.jpg';
    return {
      id: `pcp-crm-${spec.id}`,
      destination: cleanName,
      title: `${cleanName} Signature Cover`,
      imageDataUrl,
      isDefaultCover: true,
      isPrimary: true,
      createdAt: spec.createdAt,
    };
  });

export const INITIAL_MASTER_COVER_PHOTOS = INITIAL_CRM_PDF_COVER_PHOTOS;

/**
 * Normalizes and backfills all 48 local CRM destination cover photos into
 * Master Data -> PDF Cover Photos while preserving existing saved entries,
 * user-uploaded cover images, and primary cover selections.
 */
export function mergeWithInitialPdfCoverPhotos(
  stored: PdfCoverPhoto[],
  deletedSeedIds: string[] = []
): PdfCoverPhoto[] {
  const deletedSet = new Set(deletedSeedIds.map((id) => String(id).trim()).filter(Boolean));
  if (!Array.isArray(stored) || stored.length === 0) {
    return INITIAL_CRM_PDF_COVER_PHOTOS.filter((p) => !deletedSet.has(p.id));
  }

  const normalizedStored = stored
    .filter((p) => p && (p.imageDataUrl || '').trim())
    .map((p) => {
      const destNorm = cleanCoverDestinationName(p.destination || '').toLowerCase();
      const canonicalDest = canonicalDestinationKey(destNorm);
      const mappedLocal =
        CRM_DESTINATION_LOCAL_IMAGES[destNorm] ||
        CRM_DESTINATION_LOCAL_IMAGES[canonicalDest];
      const rawUrl = String(p.imageDataUrl || '').trim();
      const rawLower = rawUrl.toLowerCase();
      const isSeededOrLegacy =
        String(p.id || '').startsWith('pcp-crm-') ||
        LEGACY_DESTINATION_LOWRES_URLS.has(rawLower) ||
        /^\/crmimage\/covers\/[^/]+\.png$/i.test(rawLower) ||
        /images\.unsplash\.com/i.test(rawLower);
      const resolvedUrl =
        isSeededOrLegacy && mappedLocal
          ? resolveAuthoritativeCoverUrl(p.imageDataUrl, mappedLocal) || mappedLocal
          : resolveAuthoritativeCoverUrl(p.imageDataUrl, undefined) || p.imageDataUrl;
      const primaryFlag = Boolean(p.isDefaultCover || p.isPrimary);
      return {
        ...p,
        destination: cleanCoverDestinationName(p.destination || '') || p.destination,
        imageDataUrl: resolvedUrl,
        isDefaultCover: primaryFlag,
        isPrimary: primaryFlag,
      };
    });

  const storedIds = new Set(normalizedStored.map((p) => String(p.id)));
  const storedDestUrlPairs = new Set(
    normalizedStored.map(
      (p) =>
        `${canonicalDestinationKey(p.destination || '')}::${p.imageDataUrl.trim().toLowerCase()}`
    )
  );
  const destsWithDefault = new Set(
    normalizedStored
      .filter((p) => p.isDefaultCover || p.isPrimary)
      .map((p) => canonicalDestinationKey(p.destination || ''))
      .filter(Boolean)
  );

  const missingCrmCovers = INITIAL_CRM_PDF_COVER_PHOTOS.filter((crmCover) => {
    if (deletedSet.has(String(crmCover.id))) return false;
    if (storedIds.has(String(crmCover.id))) return false;
    const destCanon = canonicalDestinationKey(crmCover.destination);
    const pairKey = `${destCanon}::${crmCover.imageDataUrl.trim().toLowerCase()}`;
    if (storedDestUrlPairs.has(pairKey)) return false;
    return true;
  }).map((crmCover) => {
    const isPrim = !destsWithDefault.has(canonicalDestinationKey(crmCover.destination));
    return {
      ...crmCover,
      isDefaultCover: isPrim,
      isPrimary: isPrim,
    };
  });

  if (missingCrmCovers.length === 0) {
    return normalizedStored;
  }

  return [...normalizedStored, ...missingCrmCovers];
}

export function findPrimaryCoverForDestination(
  pdfCoverPhotos: PdfCoverPhoto[] | undefined,
  destination?: string,
  masterDestinations: MasterDestination[] = [],
  cities: string[] = []
): PdfCoverPhoto | undefined {
  if (!pdfCoverPhotos || pdfCoverPhotos.length === 0) return undefined;
  const rawDest = cleanCoverDestinationName(destination || '');
  const destLower = rawDest.toLowerCase();
  const destCanon = canonicalDestinationKey(destLower);

  const matchedMaster = masterDestinations.find((d) => {
    const dName = canonicalDestinationKey(d.name);
    const dCountry = canonicalDestinationKey(d.country);
    return (
      (destCanon && dName === destCanon) ||
      (destLower && (d.name.trim().toLowerCase() === destLower || d.country.trim().toLowerCase() === destLower)) ||
      (destCanon && dCountry === destCanon && dCountry !== 'india')
    );
  });

  const targetKeys = new Set<string>(
    [destLower, destCanon, matchedMaster ? canonicalDestinationKey(matchedMaster.name) : '']
      .filter(Boolean)
  );

  const cityKeys = cities.map((c) => canonicalDestinationKey(c)).filter(Boolean);

  const exactMatches = pdfCoverPhotos.filter((p) => {
    const pLower = cleanCoverDestinationName(p.destination).toLowerCase();
    const pCanon = canonicalDestinationKey(pLower);
    return Boolean(p.imageDataUrl?.trim()) && (targetKeys.has(pLower) || targetKeys.has(pCanon));
  });

  const pool =
    exactMatches.length > 0
      ? exactMatches
      : pdfCoverPhotos.filter((p) => {
          if (!p.imageDataUrl?.trim()) return false;
          const pLower = cleanCoverDestinationName(p.destination).toLowerCase();
          const pCanon = canonicalDestinationKey(pLower);
          return (
            cityKeys.includes(pLower) ||
            cityKeys.includes(pCanon) ||
            (destCanon &&
              (destCanon.includes(pCanon) || pCanon.includes(destCanon)))
          );
        });

  if (pool.length === 0) return undefined;
  return pool.find((p) => p.isPrimary || p.isDefaultCover) || pool[0];
}

export function getDestinationDefaultCoverUrl(
  destination?: string,
  masterDestinations: MasterDestination[] = []
): string {
  const clean = cleanCoverDestinationName(destination || '');
  const lower = clean.toLowerCase();
  const canon = canonicalDestinationKey(clean);
  const direct =
    CRM_DESTINATION_LOCAL_IMAGES[lower] || CRM_DESTINATION_LOCAL_IMAGES[canon];
  if (direct) return direct;

  const matched = masterDestinations.find((d) => {
    const dn = canonicalDestinationKey(d.name);
    const dc = canonicalDestinationKey(d.country);
    return dn === canon || (dc === canon && dc !== 'india');
  });
  if (matched) {
    const rawMasterUrl = matched.coverImageUrl || matched.imageUrl;
    const resolvedMaster = rawMasterUrl ? resolveAuthoritativeCoverUrl(rawMasterUrl, undefined) : undefined;
    if (resolvedMaster) return resolvedMaster;
    const byMatchedName = CRM_DESTINATION_LOCAL_IMAGES[canonicalDestinationKey(matched.name)];
    if (byMatchedName) return byMatchedName;
  }
  return '/crmimage/covers/indonesia.jpg';
}
