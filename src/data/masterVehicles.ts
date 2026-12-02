import { MasterVehicle } from '@/types/quotation';
import { preferCrmImageOrCustom, resolveCrmImageUrl } from '@/utils/crmImageRegistry';

export interface MasterVehicleRecord {
  id: number;
  vehicleName: string;
  vehicleType: 'Car' | 'SUV' | 'Coach' | 'Van' | 'Luxury Sedan' | string;
  capacity: number;
  description: string;
  imagePath?: string | null;
  imageUrl?: string | null;
  createdAt: string;
}

const VEHICLE_PHOTO_POOLS = {
  sedan: '/crmimage/Drop_to_Airport_1764075589.png',
  suv: '/crmimage/Coach1_1764226858.png',
  coach: '/crmimage/Coach_transfer_1764226833.png',
  disposal: '/crmimage/Disposal_vehicle_1764075386.png',
};

export function getVehiclePhoto(vehicleName = '', vehicleType = ''): string {
  const combined = `${vehicleName} ${vehicleType}`.toLowerCase();
  if (/(coach|tempo|traveller|bus|minibus|van)/i.test(combined)) {
    return VEHICLE_PHOTO_POOLS.coach;
  }
  if (/(innova|crysta|suv|fortuner|ertiga|muv|xuv)/i.test(combined)) {
    return VEHICLE_PHOTO_POOLS.suv;
  }
  if (/(disposal)/i.test(combined)) {
    return VEHICLE_PHOTO_POOLS.disposal;
  }
  return VEHICLE_PHOTO_POOLS.sedan;
}

export const INITIAL_MASTER_VEHICLE_RECORDS: MasterVehicleRecord[] = [
  {
    id: 2,
    vehicleName: 'Maruti Swift / Etios',
    vehicleType: 'Car',
    capacity: 4,
    description:
      'Comfortable AC Sedan for up to 3–4 travellers with luggage for airport transfers and local sightseeing.',
    imagePath: 'Drop_to_Airport_1764075589.png',
    imageUrl: '/crmimage/Drop_to_Airport_1764075589.png',
    createdAt: '2025-10-11 15:26:37',
  },
  {
    id: 3,
    vehicleName: 'Innova Crysta',
    vehicleType: 'SUV',
    capacity: 5,
    description:
      'Spacious AC Premium SUV ideal for families and hill-station or outstation touring.',
    imagePath: 'Coach1_1764226858.png',
    imageUrl: '/crmimage/Coach1_1764226858.png',
    createdAt: '2025-10-11 15:26:37',
  },
  {
    id: 1,
    vehicleName: 'Tempo Traveller',
    vehicleType: 'Coach',
    capacity: 12,
    description:
      '12-Seater AC Tempo Traveller with push-back seats and ample luggage carrier for group tours.',
    imagePath: 'Coach_transfer_1764226833.png',
    imageUrl: '/crmimage/Coach_transfer_1764226833.png',
    createdAt: '2025-10-11 15:26:37',
  },
  {
    id: 4,
    vehicleName: 'Vehicle on Disposal',
    vehicleType: 'Car',
    capacity: 4,
    description:
      'Dedicated private AC vehicle on full-day disposal for flexible point-to-point city travel.',
    imagePath: 'Disposal_vehicle_1764075386.png',
    imageUrl: '/crmimage/Disposal_vehicle_1764075386.png',
    createdAt: '2025-10-11 15:26:37',
  },
];

export function deduplicateMasterVehicles(vehicles: MasterVehicle[]): MasterVehicle[] {
  const deduped: MasterVehicle[] = [];
  const indexById = new Map<string, number>();
  const indexByName = new Map<string, number>();

  for (const v of vehicles) {
    if (!v || !v.name) continue;
    const cleanName = v.name.trim().replace(/\s+/g, ' ');
    if (!cleanName) continue;
    const prepared: MasterVehicle = {
      ...v,
      name: cleanName,
      type: v.type || 'Car',
      capacity: Number(v.capacity) > 0 ? Number(v.capacity) : 4,
      imageUrl: preferCrmImageOrCustom(v.imageUrl, getVehiclePhoto(cleanName, v.type || 'Car')),
    };
    const idKey = String(prepared.id || '').trim();
    const nameKey = prepared.name.toLowerCase();
    const existingIdx =
      (idKey ? indexById.get(idKey) : undefined) ?? indexByName.get(nameKey);

    if (existingIdx !== undefined) {
      const existing = deduped[existingIdx];
      deduped[existingIdx] = {
        ...existing,
        ...prepared,
        imageUrl: preferCrmImageOrCustom(prepared.imageUrl, existing.imageUrl),
        description: (prepared.description || '').trim() || existing.description,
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

export const INITIAL_MASTER_VEHICLE_ENTITIES: MasterVehicle[] =
  deduplicateMasterVehicles(
    INITIAL_MASTER_VEHICLE_RECORDS.map((v) => ({
      id: `veh-${v.id}`,
      name: v.vehicleName,
      type: v.vehicleType,
      capacity: v.capacity,
      description: v.description,
      imageUrl: resolveCrmImageUrl(v.imageUrl) || v.imageUrl || undefined,
      createdAt: v.createdAt,
    }))
  );

const INITIAL_VEHICLE_BY_NAME = new Map(
  INITIAL_MASTER_VEHICLE_ENTITIES.map((v) => [v.name.trim().toLowerCase(), v])
);

export function mergeWithInitialMasterVehicles(stored: MasterVehicle[]): MasterVehicle[] {
  if (!Array.isArray(stored) || stored.length === 0) {
    return INITIAL_MASTER_VEHICLE_ENTITIES;
  }

  const normalizedStored = deduplicateMasterVehicles(stored).map((v) => {
    const initMatch = INITIAL_VEHICLE_BY_NAME.get(v.name.trim().toLowerCase());
    return {
      ...v,
      type: v.type || initMatch?.type || 'Car',
      capacity: Number(v.capacity) > 0 ? Number(v.capacity) : initMatch?.capacity || 4,
      description: (v.description || '').trim() || initMatch?.description || undefined,
      imageUrl: preferCrmImageOrCustom(v.imageUrl, initMatch?.imageUrl),
    };
  });

  const seenIds = new Set(normalizedStored.map((v) => String(v.id)));
  const seenNames = new Set(normalizedStored.map((v) => v.name.trim().toLowerCase()));

  const missingInitial = INITIAL_MASTER_VEHICLE_ENTITIES.filter(
    (initV) =>
      !seenIds.has(String(initV.id)) && !seenNames.has(initV.name.trim().toLowerCase())
  );

  return deduplicateMasterVehicles([...normalizedStored, ...missingInitial]);
}

export function formatVehicleOptionLabel(vehicle: Pick<MasterVehicle, 'name' | 'type' | 'capacity'>): string {
  const cap = Number(vehicle.capacity) || 4;
  return `${vehicle.name} (${vehicle.type || 'Car'} · Up to ${cap} Pax)`;
}

/**
 * Strip display suffixes like " (SUV · Up to 5 Pax)" or " - Private AC"
 * and match against master vehicles so PDF / chips render clean vehicle names.
 */
export function resolveVehicleDisplayMeta(
  rawValue: string,
  masterVehicles: MasterVehicle[] = INITIAL_MASTER_VEHICLE_ENTITIES
): {
  vehicleName: string;
  vehicleType: string;
  capacity?: number;
  description?: string;
  imageUrl: string;
  matched?: MasterVehicle;
} {
  const pool =
    Array.isArray(masterVehicles) && masterVehicles.length > 0
      ? masterVehicles
      : INITIAL_MASTER_VEHICLE_ENTITIES;

  const raw = String(rawValue || '').trim();
  const stripped = raw
    .replace(/\s*\([^)]*Up to\s+\d+\s*Pax[^)]*\)\s*$/i, '')
    .replace(/\s*\((Car|SUV|Coach|Van|Luxury Sedan)\)\s*$/i, '')
    .trim();

  const lowerStripped = stripped.toLowerCase();

  let matched = pool.find((v) => v.name.trim().toLowerCase() === lowerStripped);
  if (!matched && lowerStripped) {
    matched = pool.find(
      (v) =>
        lowerStripped.includes(v.name.trim().toLowerCase()) ||
        v.name.trim().toLowerCase().includes(lowerStripped)
    );
  }
  if (!matched && lowerStripped) {
    if (/(swift|etios|dzire)/i.test(lowerStripped)) {
      matched = pool.find((v) => /(swift|etios|dzire)/i.test(v.name));
    } else if (/(innova|crysta)/i.test(lowerStripped)) {
      matched = pool.find((v) => /(innova|crysta)/i.test(v.name));
    } else if (/(tempo|traveller)/i.test(lowerStripped)) {
      matched = pool.find((v) => /(tempo|traveller)/i.test(v.name));
    } else if (/disposal/i.test(lowerStripped)) {
      matched = pool.find((v) => /disposal/i.test(v.name));
    }
  }

  if (matched) {
    return {
      vehicleName: matched.name,
      vehicleType: matched.type || 'Car',
      capacity: matched.capacity,
      description: matched.description,
      imageUrl: matched.imageUrl || getVehiclePhoto(matched.name, matched.type),
      matched,
    };
  }

  return {
    vehicleName: stripped || raw || 'Private AC Vehicle',
    vehicleType: /(tempo|coach|bus)/i.test(raw)
      ? 'Coach'
      : /(innova|suv|fortuner|ertiga)/i.test(raw)
        ? 'SUV'
        : 'Car',
    imageUrl: getVehiclePhoto(stripped || raw),
  };
}

/**
 * Pax-to-Vehicle automatic suggestion:
 * - 1-3 Pax -> Maruti Swift / Etios
 * - 4-6 Pax -> Innova Crysta
 * - 7-12+ Pax -> Tempo Traveller (or smallest Coach/Van fitting pax)
 */
export function suggestVehicleForPax(
  totalPax: number,
  masterVehicles: MasterVehicle[] = INITIAL_MASTER_VEHICLE_ENTITIES
): MasterVehicle | undefined {
  const pool =
    Array.isArray(masterVehicles) && masterVehicles.length > 0
      ? masterVehicles
      : INITIAL_MASTER_VEHICLE_ENTITIES;

  const pax = Math.max(1, Number(totalPax) || 1);

  if (pax <= 3) {
    return (
      pool.find((v) => /maruti\s+swift|etios/i.test(v.name)) ||
      pool
        .filter((v) => /car|sedan/i.test(v.type) && !/disposal/i.test(v.name))
        .sort((a, b) => (a.capacity || 4) - (b.capacity || 4))[0] ||
      pool[0]
    );
  }

  if (pax <= 6) {
    return (
      pool.find((v) => /innova\s*crysta/i.test(v.name)) ||
      pool.find((v) => /suv|muv|van/i.test(v.type)) ||
      pool
        .filter((v) => (v.capacity || 0) >= pax)
        .sort((a, b) => (a.capacity || 4) - (b.capacity || 4))[0] ||
      pool[0]
    );
  }

  return (
    pool
      .filter((v) => /tempo\s*traveller|coach|van/i.test(`${v.name} ${v.type}`) && (v.capacity || 0) >= pax)
      .sort((a, b) => (a.capacity || 12) - (b.capacity || 12))[0] ||
    pool.find((v) => /tempo\s*traveller/i.test(v.name)) ||
    pool.find((v) => /coach|van/i.test(v.type)) ||
    [...pool].sort((a, b) => (b.capacity || 4) - (a.capacity || 4))[0]
  );
}

export function searchMasterVehicles(
  vehicles: MasterVehicle[],
  options: { query?: string; typeFilter?: string; paxCount?: number } = {}
): MasterVehicle[] {
  const { query = '', typeFilter = 'All types', paxCount = 0 } = options;
  const q = query.trim().toLowerCase();

  const filtered = vehicles.filter((v) => {
    if (typeFilter && typeFilter !== 'All types' && v.type.toLowerCase() !== typeFilter.toLowerCase()) {
      return false;
    }
    if (q) {
      const hay = `${v.name} ${v.type} ${v.capacity} pax ${v.description || ''}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  const recommendedId = paxCount > 0 ? suggestVehicleForPax(paxCount, vehicles)?.id : undefined;

  return [...filtered].sort((a, b) => {
    if (recommendedId) {
      if (a.id === recommendedId && b.id !== recommendedId) return -1;
      if (b.id === recommendedId && a.id !== recommendedId) return 1;
    }
    return (a.capacity || 4) - (b.capacity || 4) || a.name.localeCompare(b.name);
  });
}
