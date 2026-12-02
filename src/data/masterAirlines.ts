import { MasterAirline } from '@/types/quotation';
import { resolveCrmImageUrl } from '@/utils/crmImageRegistry';

export interface MasterAirlineRecord {
  id: number;
  airlineName: string;
  iataCode: string;
  brandColor: string;
  createdAt: string;
  imageUrl?: string | null;
}

export const CRM_AIRLINE_LOCAL_LOGOS: Record<string, string> = {
  'air asia': '/crmimage/airlines/air-asia.png',
  'air canada': '/crmimage/airlines/air-canada.png',
  'air france': '/crmimage/airlines/air-france.png',
  'air india': '/crmimage/airlines/air-india.png',
  'air india express': '/crmimage/airlines/air-india-express.png',
  'air new zealand': '/crmimage/airlines/air-new-zealand.png',
  'akasa air': '/crmimage/airlines/akasa-air.png',
  'american airlines': '/crmimage/airlines/american-airlines.png',
  'austrian airlines': '/crmimage/airlines/austrian-airlines.png',
  'azerbaijan airlines': '/crmimage/airlines/azerbaijan-airlines.png',
  'bangkok airways': '/crmimage/airlines/bangkok-airways.png',
  'british airways': '/crmimage/airlines/british-airways.png',
  'cathay pacific': '/crmimage/airlines/cathay-pacific.png',
  'delta airlines': '/crmimage/airlines/delta-airlines.png',
  emirates: '/crmimage/airlines/emirates.png',
  'ethiopian airlines': '/crmimage/airlines/ethiopian-airlines.png',
  'etihad airways': '/crmimage/airlines/etihad-airways.png',
  eurowings: '/crmimage/airlines/eurowings.png',
  finnair: '/crmimage/airlines/finnair.png',
  'hong kong airlines': '/crmimage/airlines/hong-kong-airlines.png',
  indigo: '/crmimage/airlines/indigo.png',
  'japan airlines': '/crmimage/airlines/japan-airlines.png',
  'jetstar airways': '/crmimage/airlines/jetstar-airways.png',
  lufthansa: '/crmimage/airlines/lufthansa.png',
  'malaysia airlines': '/crmimage/airlines/malaysia-airlines.png',
  'nok air': '/crmimage/airlines/nok-air.png',
  'qatar airways': '/crmimage/airlines/qatar-airways.png',
  'royal air maroc': '/crmimage/airlines/royal-air-maroc.png',
  'scoot airlines': '/crmimage/airlines/scoot-airlines.png',
  'singapore airlines': '/crmimage/airlines/singapore-airlines.png',
  'south african airways': '/crmimage/airlines/south-african-airways.png',
  spicejet: '/crmimage/airlines/spicejet.png',
  'srilankan airlines': '/crmimage/airlines/srilankan-airlines.png',
  'swiss international air lines': '/crmimage/airlines/swiss-international-air-lines.png',
  'thai airways': '/crmimage/airlines/thai-airways.png',
  'thai lion air': '/crmimage/airlines/thai-lion-air.png',
  'turkish airlines': '/crmimage/airlines/turkish-airlines.png',
  'united airlines': '/crmimage/airlines/united-airlines.png',
  'vietjet air': '/crmimage/airlines/vietjet-air.png',
  'vietnam airways': '/crmimage/airlines/vietnam-airlines.png',
  'vietnam airlines': '/crmimage/airlines/vietnam-airlines.png',
};

export const INITIAL_MASTER_AIRLINES: MasterAirlineRecord[] = [
  { id: 2, airlineName: 'Air Asia', iataCode: 'AK', brandColor: '#DC2626', createdAt: '2025-10-11 15:26:37', imageUrl: '/crmimage/airlines/air-asia.png' },
  { id: 25, airlineName: 'Air Canada', iataCode: 'AC', brandColor: '#B91C1C', createdAt: '2025-12-17 17:51:03', imageUrl: '/crmimage/airlines/air-canada.png' },
  { id: 17, airlineName: 'Air France', iataCode: 'AF', brandColor: '#1E3A8A', createdAt: '2025-12-17 17:30:54', imageUrl: '/crmimage/airlines/air-france.png' },
  { id: 4, airlineName: 'Air India', iataCode: 'AI', brandColor: '#B91C1C', createdAt: '2025-10-11 15:26:37', imageUrl: '/crmimage/airlines/air-india.png' },
  { id: 10, airlineName: 'Air India Express', iataCode: 'IX', brandColor: '#EA580C', createdAt: '2025-10-11 15:26:37', imageUrl: '/crmimage/airlines/air-india-express.png' },
  { id: 18, airlineName: 'Air New Zealand', iataCode: 'NZ', brandColor: '#0F172A', createdAt: '2025-12-17 17:33:58', imageUrl: '/crmimage/airlines/air-new-zealand.png' },
  { id: 37, airlineName: 'Akasa Air', iataCode: 'QP', brandColor: '#EA580C', createdAt: '2025-12-18 11:56:55', imageUrl: '/crmimage/airlines/akasa-air.png' },
  { id: 15, airlineName: 'American Airlines', iataCode: 'AA', brandColor: '#1D4ED8', createdAt: '2025-12-17 17:23:57', imageUrl: '/crmimage/airlines/american-airlines.png' },
  { id: 19, airlineName: 'Austrian Airlines', iataCode: 'OS', brandColor: '#DC2626', createdAt: '2025-12-17 17:36:05', imageUrl: '/crmimage/airlines/austrian-airlines.png' },
  { id: 11, airlineName: 'Azerbaijan Airlines', iataCode: 'J2', brandColor: '#0284C7', createdAt: '2025-10-11 15:26:37', imageUrl: '/crmimage/airlines/azerbaijan-airlines.png' },
  { id: 26, airlineName: 'Bangkok Airways', iataCode: 'PG', brandColor: '#0369A1', createdAt: '2025-12-17 17:52:51', imageUrl: '/crmimage/airlines/bangkok-airways.png' },
  { id: 13, airlineName: 'British Airways', iataCode: 'BA', brandColor: '#1E3A8A', createdAt: '2025-12-17 17:19:56', imageUrl: '/crmimage/airlines/british-airways.png' },
  { id: 16, airlineName: 'Cathay Pacific', iataCode: 'CX', brandColor: '#0F766E', createdAt: '2025-12-17 17:27:13', imageUrl: '/crmimage/airlines/cathay-pacific.png' },
  { id: 22, airlineName: 'Delta Airlines', iataCode: 'DL', brandColor: '#1E40AF', createdAt: '2025-12-17 17:43:21', imageUrl: '/crmimage/airlines/delta-airlines.png' },
  { id: 5, airlineName: 'Emirates', iataCode: 'EK', brandColor: '#B91C1C', createdAt: '2025-10-11 15:26:37', imageUrl: '/crmimage/airlines/emirates.png' },
  { id: 34, airlineName: 'Ethiopian Airlines', iataCode: 'ET', brandColor: '#15803D', createdAt: '2025-12-18 10:23:44', imageUrl: '/crmimage/airlines/ethiopian-airlines.png' },
  { id: 12, airlineName: 'Etihad Airways', iataCode: 'EY', brandColor: '#A16207', createdAt: '2025-10-11 15:26:37', imageUrl: '/crmimage/airlines/etihad-airways.png' },
  { id: 28, airlineName: 'Eurowings', iataCode: 'EW', brandColor: '#7E22CE', createdAt: '2025-12-17 17:55:53', imageUrl: '/crmimage/airlines/eurowings.png' },
  { id: 24, airlineName: 'Finnair', iataCode: 'AY', brandColor: '#1D4ED8', createdAt: '2025-12-17 17:48:47', imageUrl: '/crmimage/airlines/finnair.png' },
  { id: 20, airlineName: 'Hong Kong Airlines', iataCode: 'HX', brandColor: '#DC2626', createdAt: '2025-12-17 17:39:16', imageUrl: '/crmimage/airlines/hong-kong-airlines.png' },
  { id: 1, airlineName: 'IndiGo', iataCode: '6E', brandColor: '#1E3A8A', createdAt: '2025-10-11 15:26:37', imageUrl: '/crmimage/airlines/indigo.png' },
  { id: 32, airlineName: 'Japan Airlines', iataCode: 'JL', brandColor: '#B91C1C', createdAt: '2025-12-17 18:06:21', imageUrl: '/crmimage/airlines/japan-airlines.png' },
  { id: 29, airlineName: 'Jetstar Airways', iataCode: 'JQ', brandColor: '#EA580C', createdAt: '2025-12-17 17:57:39', imageUrl: '/crmimage/airlines/jetstar-airways.png' },
  { id: 14, airlineName: 'Lufthansa', iataCode: 'LH', brandColor: '#0B2545', createdAt: '2025-12-17 17:22:16', imageUrl: '/crmimage/airlines/lufthansa.png' },
  { id: 39, airlineName: 'Malaysia Airlines', iataCode: 'MH', brandColor: '#1D4ED8', createdAt: '2025-12-27 14:26:07', imageUrl: '/crmimage/airlines/malaysia-airlines.png' },
  { id: 38, airlineName: 'Nok Air', iataCode: 'DD', brandColor: '#CA8A04', createdAt: '2025-12-18 11:57:16', imageUrl: '/crmimage/airlines/nok-air.png' },
  { id: 21, airlineName: 'Qatar Airways', iataCode: 'QR', brandColor: '#881337', createdAt: '2025-12-17 17:41:16', imageUrl: '/crmimage/airlines/qatar-airways.png' },
  { id: 36, airlineName: 'Royal Air Maroc', iataCode: 'AT', brandColor: '#991B1B', createdAt: '2025-12-18 10:28:06', imageUrl: '/crmimage/airlines/royal-air-maroc.png' },
  { id: 27, airlineName: 'Scoot Airlines', iataCode: 'TR', brandColor: '#D97706', createdAt: '2025-12-17 17:53:56', imageUrl: '/crmimage/airlines/scoot-airlines.png' },
  { id: 9, airlineName: 'Singapore Airlines', iataCode: 'SQ', brandColor: '#B45309', createdAt: '2025-10-11 15:26:37', imageUrl: '/crmimage/airlines/singapore-airlines.png' },
  { id: 35, airlineName: 'South African Airways', iataCode: 'SA', brandColor: '#1D4ED8', createdAt: '2025-12-18 10:26:16', imageUrl: '/crmimage/airlines/south-african-airways.png' },
  { id: 3, airlineName: 'SpiceJet', iataCode: 'SG', brandColor: '#DC2626', createdAt: '2025-10-11 15:26:37', imageUrl: '/crmimage/airlines/spicejet.png' },
  { id: 40, airlineName: 'SriLankan Airlines', iataCode: 'UL', brandColor: '#0369A1', createdAt: '2026-11-23 11:54:30', imageUrl: '/crmimage/airlines/srilankan-airlines.png' },
  { id: 30, airlineName: 'Swiss International Air Lines', iataCode: 'LX', brandColor: '#DC2626', createdAt: '2025-12-17 18:01:05', imageUrl: '/crmimage/airlines/swiss-international-air-lines.png' },
  { id: 8, airlineName: 'Thai Airways', iataCode: 'TG', brandColor: '#6D28D9', createdAt: '2025-10-11 15:26:37', imageUrl: '/crmimage/airlines/thai-airways.png' },
  { id: 33, airlineName: 'Thai Lion Air', iataCode: 'SL', brandColor: '#B91C1C', createdAt: '2025-12-17 18:09:29', imageUrl: '/crmimage/airlines/thai-lion-air.png' },
  { id: 31, airlineName: 'Turkish Airlines', iataCode: 'TK', brandColor: '#991B1B', createdAt: '2025-12-17 18:03:43', imageUrl: '/crmimage/airlines/turkish-airlines.png' },
  { id: 23, airlineName: 'United Airlines', iataCode: 'UA', brandColor: '#1E40AF', createdAt: '2025-12-17 17:45:21', imageUrl: '/crmimage/airlines/united-airlines.png' },
  { id: 6, airlineName: 'VietJet Air', iataCode: 'VJ', brandColor: '#DC2626', createdAt: '2025-10-11 15:26:37', imageUrl: '/crmimage/airlines/vietjet-air.png' },
  { id: 7, airlineName: 'Vietnam Airways', iataCode: 'VN', brandColor: '#0F766E', createdAt: '2025-10-11 15:26:37', imageUrl: '/crmimage/airlines/vietnam-airlines.png' },
];

const AIRLINE_IATA_TO_LOGO: Record<string, string> = Object.fromEntries(
  INITIAL_MASTER_AIRLINES.filter((a) => a.imageUrl).map((a) => [
    a.iataCode.toUpperCase(),
    String(a.imageUrl),
  ])
);

const AIRLINE_NAME_FIXES: Record<string, string> = {
  indigo: 'IndiGo',
  'srilankan airlines': 'SriLankan Airlines',
  'sri lankan airlines': 'SriLankan Airlines',
  'srilankan airline': 'SriLankan Airlines',
  'singapore airline': 'Singapore Airlines',
  'malaysian airlines': 'Malaysia Airlines',
  'malaysian airline': 'Malaysia Airlines',
  'malaysia airline': 'Malaysia Airlines',
  'swiss international airlines': 'Swiss International Air Lines',
  'vietnam airlines': 'Vietnam Airways',
};

export function cleanAirlineName(name: string): string {
  const trimmed = String(name || '').replace(/\u00a0/g, ' ').replace(/\s+/g, ' ').trim();
  const mapped = AIRLINE_NAME_FIXES[trimmed.toLowerCase()];
  return mapped || trimmed;
}

export function normalizeAirlineLookupKey(name: string): string {
  return cleanAirlineName(name).toLowerCase();
}

export function resolveAirlineDefaultLogoUrl(
  airlineName?: string,
  iataCode?: string
): string | undefined {
  const key = normalizeAirlineLookupKey(airlineName || '');
  if (key && CRM_AIRLINE_LOCAL_LOGOS[key]) {
    return CRM_AIRLINE_LOCAL_LOGOS[key];
  }
  const code = String(iataCode || '').trim().toUpperCase();
  if (code && AIRLINE_IATA_TO_LOGO[code]) {
    return AIRLINE_IATA_TO_LOGO[code];
  }
  return undefined;
}

const LEGACY_OR_MISMATCHED_AIRLINE_LOGO_RX =
  /Norwegian_Air|Screenshot_|Air_Inidia|Swiss_InernationaL|QA_1765|CP_1765|TG_Lion|\/assets\/images\/airlines\//i;

export function buildAirlineBadgeDataUri(iataCode: string, brandColor = '#1D4ED8'): string {
  const code = String(iataCode || 'FL').trim().toUpperCase().slice(0, 3) || 'FL';
  const safeColor = /^#[0-9a-fA-F]{3,8}$/.test(String(brandColor || '').trim())
    ? String(brandColor).trim()
    : '#1D4ED8';
  const fontSize = code.length > 2 ? 26 : 32;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96" width="96" height="96"><rect width="96" height="96" rx="48" fill="${safeColor}"/><circle cx="48" cy="48" r="41" fill="none" stroke="rgba(255,255,255,0.22)" stroke-width="2"/><text x="48" y="55" text-anchor="middle" font-family="ui-monospace,SFMono-Regular,Menlo,Monaco,Consolas,monospace" font-weight="800" font-size="${fontSize}" fill="#FFFFFF" letter-spacing="1">${code}</text></svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

export function sanitizeAirlineLogoUrl(
  rawUrl: string | null | undefined,
  airlineName: string,
  iataCode: string,
  brandColor = '#1D4ED8'
): string {
  const defaultLocalLogo = resolveAirlineDefaultLogoUrl(airlineName, iataCode);
  const rawStr = String(rawUrl || '').trim();
  const isLegacyInlineBadge = /^data:image\/svg\+xml/i.test(rawStr);
  const isMismatchedOrBroken =
    !rawStr ||
    isLegacyInlineBadge ||
    LEGACY_OR_MISMATCHED_AIRLINE_LOGO_RX.test(rawStr);

  if (!isMismatchedOrBroken) {
    const resolved = resolveCrmImageUrl(rawStr);
    if (resolved) {
      return resolved;
    }
  }

  return defaultLocalLogo || buildAirlineBadgeDataUri(iataCode, brandColor);
}

export function toMasterAirlineEntity(record: MasterAirlineRecord): MasterAirline {
  const name = cleanAirlineName(record.airlineName);
  const iataCode = record.iataCode.trim().toUpperCase();
  const brandColor = record.brandColor || '#1D4ED8';
  const badgeUrl = sanitizeAirlineLogoUrl(record.imageUrl, name, iataCode, brandColor);
  return {
    id: String(record.id),
    name,
    iataCode,
    brandColor,
    logoUrl: badgeUrl,
    imageUrl: badgeUrl,
    createdAt: record.createdAt,
  };
}

const RAW_INITIAL_ENTITIES: MasterAirline[] = INITIAL_MASTER_AIRLINES.map(toMasterAirlineEntity);

const INITIAL_BY_ID = new Map<string, MasterAirline>(
  RAW_INITIAL_ENTITIES.map((a) => [String(a.id), a])
);

const INITIAL_BY_NAME = new Map<string, MasterAirline>(
  RAW_INITIAL_ENTITIES.map((a) => [normalizeAirlineLookupKey(a.name), a])
);

const INITIAL_BY_CODE = new Map<string, MasterAirline>(
  RAW_INITIAL_ENTITIES.filter((a) => Boolean(a.iataCode)).map((a) => [
    String(a.iataCode).toUpperCase(),
    a,
  ])
);

export function mergeMasterAirlineRecords(
  primary: MasterAirline,
  secondary: MasterAirline
): MasterAirline {
  const canonName = cleanAirlineName(primary.name || secondary.name);
  const initMatch =
    INITIAL_BY_ID.get(String(primary.id)) ||
    INITIAL_BY_ID.get(String(secondary.id)) ||
    INITIAL_BY_NAME.get(canonName.toLowerCase());

  const resolvedId = initMatch
    ? String(initMatch.id)
    : /^\d+$/.test(String(secondary.id)) && !/^\d+$/.test(String(primary.id))
      ? String(secondary.id)
      : String(primary.id || secondary.id);

  const resolvedName = initMatch?.name || canonName;
  const resolvedCode =
    initMatch?.iataCode ||
    primary.iataCode?.trim().toUpperCase() ||
    secondary.iataCode?.trim().toUpperCase() ||
    canonName.slice(0, 2).toUpperCase();
  const resolvedColor =
    primary.brandColor ||
    secondary.brandColor ||
    initMatch?.brandColor ||
    '#1D4ED8';

  const primaryLogo = primary.logoUrl || primary.imageUrl;
  const secondaryLogo = secondary.logoUrl || secondary.imageUrl;
  const bestLogo = sanitizeAirlineLogoUrl(
    primaryLogo || secondaryLogo,
    resolvedName,
    resolvedCode,
    resolvedColor
  );

  return {
    ...secondary,
    ...primary,
    id: resolvedId,
    name: resolvedName,
    iataCode: resolvedCode,
    brandColor: resolvedColor,
    logoUrl: bestLogo,
    imageUrl: bestLogo,
  };
}

function isSameAirlineEntry(a: MasterAirline, b: MasterAirline): boolean {
  const idA = String(a.id || '').trim();
  const idB = String(b.id || '').trim();
  if (idA && idB && idA === idB) return true;

  const keyA = normalizeAirlineLookupKey(a.name);
  const keyB = normalizeAirlineLookupKey(b.name);
  if (keyA && keyB && keyA === keyB) return true;

  const codeA = String(a.iataCode || '').trim().toUpperCase();
  const codeB = String(b.iataCode || '').trim().toUpperCase();
  if (codeA && codeB && codeA === codeB) {
    // Only merge on IATA code if neither belongs to a conflicting canonical carrier
    const initA = INITIAL_BY_ID.get(idA) || INITIAL_BY_NAME.get(keyA);
    const initB = INITIAL_BY_ID.get(idB) || INITIAL_BY_NAME.get(keyB);
    if (initA && initB && initA.id !== initB.id) return false;
    if (initA && !initB) {
      const wordsA = keyA.split(/\s+/);
      const wordsB = keyB.split(/\s+/);
      const sharesRoot = wordsA.some((w) => w.length >= 3 && wordsB.includes(w));
      return keyB === codeA.toLowerCase() || sharesRoot;
    }
    if (initB && !initA) {
      const wordsA = keyA.split(/\s+/);
      const wordsB = keyB.split(/\s+/);
      const sharesRoot = wordsB.some((w) => w.length >= 3 && wordsA.includes(w));
      return keyA === codeB.toLowerCase() || sharesRoot;
    }
    return true;
  }

  return false;
}

export function findDuplicateMasterAirline(
  candidate: Partial<MasterAirline>,
  airlines: MasterAirline[]
): MasterAirline | undefined {
  const normCandidate: MasterAirline = {
    id: String(candidate.id || ''),
    name: cleanAirlineName(candidate.name || ''),
    iataCode: (candidate.iataCode || '').trim().toUpperCase(),
    createdAt: candidate.createdAt || '',
  };
  return airlines.find((existing) => isSameAirlineEntry(existing, normCandidate));
}

export function deduplicateMasterAirlines(list: MasterAirline[]): MasterAirline[] {
  const result: MasterAirline[] = [];

  for (const raw of list) {
    if (!raw || !raw.name || !String(raw.name).trim()) continue;
    const normalizedName = cleanAirlineName(raw.name);
    const rawCode = String(raw.iataCode || '').trim().toUpperCase();
    const initMatch =
      INITIAL_BY_ID.get(String(raw.id)) ||
      INITIAL_BY_NAME.get(normalizedName.toLowerCase()) ||
      (rawCode && INITIAL_BY_CODE.get(rawCode)?.name.toLowerCase() === normalizedName.toLowerCase()
        ? INITIAL_BY_CODE.get(rawCode)
        : undefined);

    const resolvedName = initMatch?.name || normalizedName;
    const resolvedCode =
      rawCode ||
      initMatch?.iataCode ||
      normalizedName.replace(/[^A-Za-z0-9]/g, '').slice(0, 2).toUpperCase();
    const resolvedColor = raw.brandColor || initMatch?.brandColor || '#1D4ED8';
    const resolvedLogo = sanitizeAirlineLogoUrl(
      raw.logoUrl || raw.imageUrl,
      resolvedName,
      resolvedCode,
      resolvedColor
    );

    const prepared: MasterAirline = {
      ...raw,
      id: initMatch ? String(initMatch.id) : String(raw.id || ''),
      name: resolvedName,
      iataCode: resolvedCode,
      brandColor: resolvedColor,
      logoUrl: resolvedLogo,
      imageUrl: resolvedLogo,
    };

    const dupIdx = result.findIndex((existing) => isSameAirlineEntry(existing, prepared));
    if (dupIdx !== -1) {
      result[dupIdx] = mergeMasterAirlineRecords(result[dupIdx], prepared);
    } else {
      result.push(prepared);
    }
  }

  return result;
}

export const INITIAL_MASTER_AIRLINE_ENTITIES: MasterAirline[] =
  deduplicateMasterAirlines(RAW_INITIAL_ENTITIES);

/**
 * Merges stored Master Airlines with curated initial carriers, deduplicating aliases,
 * duplicate IDs, and duplicate IATA codes without losing user-uploaded logos or custom carriers.
 */
export function mergeWithInitialMasterAirlines(stored: MasterAirline[]): MasterAirline[] {
  if (!Array.isArray(stored) || stored.length === 0) {
    return INITIAL_MASTER_AIRLINE_ENTITIES;
  }

  const dedupedStored = deduplicateMasterAirlines(stored);
  const missingInitial = INITIAL_MASTER_AIRLINE_ENTITIES.filter(
    (initAirline) => !dedupedStored.some((s) => isSameAirlineEntry(s, initAirline))
  );

  return deduplicateMasterAirlines([...dedupedStored, ...missingInitial]);
}

export function resolveAirlineBrandMeta(
  airlineNameOrCode: string,
  masterAirlines: MasterAirline[] = INITIAL_MASTER_AIRLINE_ENTITIES
): { name: string; iataCode: string; brandColor: string; logoUrl?: string } {
  const token = String(airlineNameOrCode || '').trim();
  const stripParen = token.replace(/\s*\([A-Za-z0-9]{2,3}\)\s*$/, '').trim();
  const canonQuery = cleanAirlineName(stripParen).toLowerCase();
  const parenCode = token.match(/\(([A-Za-z0-9]{2,3})\)\s*$/)?.[1]?.toUpperCase();

  const pool = masterAirlines.length > 0 ? masterAirlines : INITIAL_MASTER_AIRLINE_ENTITIES;
  const match =
    pool.find(
      (a) =>
        a.name.toLowerCase() === stripParen.toLowerCase() ||
        cleanAirlineName(a.name).toLowerCase() === canonQuery ||
        (a.iataCode && a.iataCode.toUpperCase() === token.toUpperCase()) ||
        (parenCode && a.iataCode?.toUpperCase() === parenCode)
    ) ||
    INITIAL_MASTER_AIRLINE_ENTITIES.find(
      (a) =>
        a.name.toLowerCase() === stripParen.toLowerCase() ||
        cleanAirlineName(a.name).toLowerCase() === canonQuery ||
        a.iataCode?.toUpperCase() === token.toUpperCase() ||
        (parenCode && a.iataCode?.toUpperCase() === parenCode)
    );

  if (match) {
    const resolvedLogo = sanitizeAirlineLogoUrl(
      match.logoUrl || match.imageUrl,
      match.name,
      match.iataCode || parenCode || match.name.slice(0, 2).toUpperCase(),
      match.brandColor || '#1D4ED8'
    );
    return {
      name: match.name,
      iataCode: match.iataCode || parenCode || match.name.slice(0, 2).toUpperCase(),
      brandColor: match.brandColor || '#1D4ED8',
      logoUrl: resolvedLogo,
    };
  }

  const resolvedFallbackCode = parenCode || (stripParen ? stripParen.slice(0, 2).toUpperCase() : 'FL');
  return {
    name: cleanAirlineName(stripParen) || 'Airline',
    iataCode: resolvedFallbackCode,
    brandColor: '#1D4ED8',
    logoUrl: resolveAirlineDefaultLogoUrl(stripParen, resolvedFallbackCode),
  };
}

export function searchMasterAirlines(
  airlines: MasterAirline[],
  query = ''
): MasterAirline[] {
  const q = String(query || '').trim().toLowerCase();
  if (!q) {
    return [...airlines].sort((a, b) => a.name.localeCompare(b.name));
  }

  const exactCode: MasterAirline[] = [];
  const startsWith: MasterAirline[] = [];
  const contains: MasterAirline[] = [];

  for (const airline of airlines) {
    const nameLower = airline.name.toLowerCase();
    const codeLower = (airline.iataCode || '').toLowerCase();
    if (codeLower === q) {
      exactCode.push(airline);
    } else if (nameLower.startsWith(q) || codeLower.startsWith(q)) {
      startsWith.push(airline);
    } else if (nameLower.includes(q) || codeLower.includes(q)) {
      contains.push(airline);
    }
  }

  return [
    ...exactCode.sort((a, b) => a.name.localeCompare(b.name)),
    ...startsWith.sort((a, b) => a.name.localeCompare(b.name)),
    ...contains.sort((a, b) => a.name.localeCompare(b.name)),
  ];
}
