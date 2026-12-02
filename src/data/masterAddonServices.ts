import { MasterAddonService } from '@/types/quotation';

export interface MasterAddonServiceRecord {
  id: number;
  serviceName: string;
  description: string | null;
  price: number | string;
  isActive: boolean;
  createdAt: string;
}

export interface MasterAddonServicesPagePayload {
  items: MasterAddonServiceRecord[];
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export type MasterAddonServiceInput = {
  id?: string | number;
  name?: string;
  serviceName?: string;
  description?: string | null;
  price?: number | string;
  status?: 'Active' | 'Inactive';
  isActive?: boolean;
  createdAt?: string;
};

export interface QuotationAddonSelection {
  id: string;
  name: string;
  included: boolean;
  inclusionMode: 'included' | 'optional';
  pricingMode: 'per_person' | 'flat';
  description: string;
  price: number;
  effectiveTotal?: number;
  paxCount?: number;
}

export function stripAddonFormatting(raw: string): string {
  return String(raw || '')
    .replace(/<br\s*\/?>/gi, ' ')
    .replace(/<\/?(p|div|li|strong|em|b|i|u|span|h[1-6])[^>]*>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/[*_`~#>]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

export const INITIAL_MASTER_ADDON_SERVICE_RECORDS: MasterAddonServiceRecord[] = [
  {
    id: 4,
    serviceName: 'Arrival Card',
    description:
      'Digital or physical arrival/immigration card assistance prior to departure.',
    price: 0,
    isActive: true,
    createdAt: '2025-10-11 15:26:37',
  },
  {
    id: 2,
    serviceName: 'eVISA Service',
    description:
      'Electronic visa processing assistance and documentation support.',
    price: 0,
    isActive: true,
    createdAt: '2025-10-11 15:26:37',
  },
  {
    id: 1,
    serviceName: 'Ferry Service',
    description:
      'Inter-island or port-to-port high-speed ferry tickets and transfers.',
    price: 0,
    isActive: true,
    createdAt: '2025-10-11 15:26:37',
  },
  {
    id: 6,
    serviceName: 'Train (Railway Service)',
    description:
      'Intercity rail / bullet or express train tickets as per itinerary.',
    price: 0,
    isActive: true,
    createdAt: '2025-10-11 15:26:37',
  },
  {
    id: 3,
    serviceName: 'Travel Insurance',
    description:
      'Comprehensive travel & medical protection coverage for the trip duration.',
    price: 0,
    isActive: true,
    createdAt: '2025-10-11 15:26:37',
  },
  {
    id: 5,
    serviceName: 'VISA (Physical) Service',
    description:
      'Sticker / physical embassy visa submission and processing support.',
    price: 0,
    isActive: true,
    createdAt: '2025-10-11 15:26:37',
  },
];

export function cleanAddonServiceName(name: string): string {
  return String(name || '').replace(/\u00a0/g, ' ').replace(/\s+/g, ' ').trim();
}

export function normalizeAddonServiceKey(name: string): string {
  return String(name || '')
    .replace(/\u00a0/g, ' ')
    .toLowerCase()
    .replace(/[^\w\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/\be\s+visa\b/g, 'evisa');
}

const RAW_INITIAL_ADDON_ENTITIES: MasterAddonService[] =
  INITIAL_MASTER_ADDON_SERVICE_RECORDS.map((r) => ({
    id: `addon-${r.id}`,
    name: cleanAddonServiceName(r.serviceName),
    description:
      stripAddonFormatting(String(r.description ?? '')) ||
      'Optional travel add-on service.',
    price: Number(r.price) || 0,
    status: r.isActive ? 'Active' : 'Inactive',
    createdAt: r.createdAt,
  }));

const INITIAL_ADDON_BY_ID = new Map(
  RAW_INITIAL_ADDON_ENTITIES.map((a) => [String(a.id), a])
);

const INITIAL_ADDON_BY_KEY = new Map(
  RAW_INITIAL_ADDON_ENTITIES.map((a) => [normalizeAddonServiceKey(a.name), a])
);

function findInitialAddonMatch(
  rawId: string | number | undefined,
  normKey: string
): MasterAddonService | undefined {
  const idStr = String(rawId ?? '').trim();
  const normalizedId = idStr && /^\d+$/.test(idStr) ? `addon-${idStr}` : idStr;
  return (
    (normalizedId ? INITIAL_ADDON_BY_ID.get(normalizedId) : undefined) ||
    INITIAL_ADDON_BY_KEY.get(normKey)
  );
}

function isSameMasterAddonEntry(a: MasterAddonService, b: MasterAddonService): boolean {
  const idA = String(a.id || '').trim();
  const idB = String(b.id || '').trim();
  if (idA && idB && idA === idB) return true;

  const keyA = normalizeAddonServiceKey(a.name);
  const keyB = normalizeAddonServiceKey(b.name);
  return Boolean(keyA && keyB && keyA === keyB);
}

export function mergeMasterAddonRecords(
  primary: MasterAddonService,
  secondary: MasterAddonService
): MasterAddonService {
  const normKey = normalizeAddonServiceKey(primary.name || secondary.name);
  const initMatch =
    findInitialAddonMatch(primary.id, normKey) ||
    findInitialAddonMatch(secondary.id, normKey);

  const primaryDesc = stripAddonFormatting(primary.description || '');
  const secondaryDesc = stripAddonFormatting(secondary.description || '');
  const resolvedDesc =
    (primaryDesc && primaryDesc !== '—' ? primaryDesc : '') ||
    (secondaryDesc && secondaryDesc !== '—' ? secondaryDesc : '') ||
    stripAddonFormatting(String(initMatch?.description || '')) ||
    'Optional travel add-on service.';

  const primaryPrice = Number(primary.price);
  const secondaryPrice = Number(secondary.price);
  const resolvedPrice =
    Number.isFinite(primaryPrice) && primaryPrice > 0
      ? primaryPrice
      : Number.isFinite(secondaryPrice) && secondaryPrice > 0
        ? secondaryPrice
        : initMatch?.price || 0;

  return {
    ...secondary,
    ...primary,
    id: initMatch ? initMatch.id : String(primary.id || secondary.id),
    name: initMatch?.name || cleanAddonServiceName(primary.name || secondary.name),
    description: resolvedDesc,
    price: resolvedPrice,
    status: (primary.status === 'Inactive' && secondary.status === 'Inactive'
      ? 'Inactive'
      : primary.status === 'Inactive'
        ? 'Inactive'
        : 'Active') as 'Active' | 'Inactive',
  };
}

export function findDuplicateMasterAddonService(
  candidate: Partial<MasterAddonService>,
  services: MasterAddonService[]
): MasterAddonService | undefined {
  const normalizedCandidate: MasterAddonService = {
    id: String(candidate.id || ''),
    name: cleanAddonServiceName(candidate.name || ''),
    description: candidate.description || '',
    price: Number(candidate.price) || 0,
    status: candidate.status === 'Inactive' ? 'Inactive' : 'Active',
    createdAt: candidate.createdAt || '',
  };
  return services.find((existing) => isSameMasterAddonEntry(existing, normalizedCandidate));
}

export function deduplicateMasterAddonServices(
  list: MasterAddonServiceInput[]
): MasterAddonService[] {
  const result: MasterAddonService[] = [];

  for (const raw of list) {
    if (!raw) continue;
    const rawTitle = raw.name ?? raw.serviceName ?? '';
    if (!String(rawTitle).trim()) continue;

    const normName = cleanAddonServiceName(rawTitle);
    const normKey = normalizeAddonServiceKey(normName);
    const initMatch = findInitialAddonMatch(raw.id, normKey);

    const cleanedDesc = stripAddonFormatting(String(raw.description ?? ''));
    const rawIdStr = String(raw.id ?? '').trim();
    const resolvedStatus: 'Active' | 'Inactive' =
      raw.status === 'Inactive' || raw.isActive === false ? 'Inactive' : 'Active';

    const prepared: MasterAddonService = {
      id: initMatch
        ? initMatch.id
        : rawIdStr && /^\d+$/.test(rawIdStr)
          ? `addon-${rawIdStr}`
          : rawIdStr,
      name: initMatch?.name || normName,
      description:
        cleanedDesc && cleanedDesc !== '—'
          ? cleanedDesc
          : stripAddonFormatting(String(initMatch?.description || '')) ||
            'Optional travel add-on service.',
      price: Number.isFinite(Number(raw.price))
        ? Number(raw.price)
        : initMatch?.price || 0,
      status: resolvedStatus,
      createdAt: raw.createdAt || initMatch?.createdAt || '2025-10-11 15:26:37',
    };

    const dupIdx = result.findIndex((existing) =>
      isSameMasterAddonEntry(existing, prepared)
    );
    if (dupIdx !== -1) {
      result[dupIdx] = mergeMasterAddonRecords(result[dupIdx], prepared);
    } else {
      result.push(prepared);
    }
  }

  return result;
}

export const INITIAL_MASTER_ADDON_SERVICE_ENTITIES: MasterAddonService[] =
  deduplicateMasterAddonServices(RAW_INITIAL_ADDON_ENTITIES);

export const INITIAL_MASTER_ADDON_SERVICES: MasterAddonService[] =
  INITIAL_MASTER_ADDON_SERVICE_ENTITIES;

export const INITIAL_MASTER_ADDON_SERVICES_PAGE: MasterAddonServicesPagePayload = {
  items: INITIAL_MASTER_ADDON_SERVICE_RECORDS,
  page: 1,
  limit: 100,
  total: INITIAL_MASTER_ADDON_SERVICE_RECORDS.length,
  totalPages: 1,
};

export function mergeWithInitialMasterAddonServices(
  stored: unknown
): MasterAddonService[] {
  const rawList = Array.isArray(stored)
    ? stored
    : stored &&
        typeof stored === 'object' &&
        Array.isArray((stored as { items?: unknown }).items)
      ? (stored as { items: unknown[] }).items
      : null;

  if (!rawList || rawList.length === 0) {
    return INITIAL_MASTER_ADDON_SERVICE_ENTITIES;
  }

  const dedupedStored = deduplicateMasterAddonServices(
    rawList as MasterAddonServiceInput[]
  );
  const missingInitial = INITIAL_MASTER_ADDON_SERVICE_ENTITIES.filter(
    (initA) => !dedupedStored.some((s) => isSameMasterAddonEntry(s, initA))
  );

  return deduplicateMasterAddonServices([...dedupedStored, ...missingInitial]);
}

export function computeAddonEffectiveAmount(
  addon: {
    included?: boolean;
    pricingMode?: 'per_person' | 'flat';
    price?: number;
  },
  paxCount: number
): number {
  if (addon.included === false) return 0;
  const unitPrice = Number(addon.price) || 0;
  if (unitPrice <= 0) return 0;
  const safePax = Math.max(1, Number(paxCount) || 1);
  return addon.pricingMode === 'per_person' ? unitPrice * safePax : unitPrice;
}
