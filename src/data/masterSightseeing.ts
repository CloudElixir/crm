import {
  MasterDestination,
  MasterSightseeingItem,
  PdfCoverPhoto,
} from '@/types/quotation';
import {
  matchesHotelCity,
  matchesHotelDestination,
  normalizeLocationToken,
} from '@/data/masterHotels';
import {
  CRM_DESTINATION_LOCAL_IMAGES,
  canonicalDestinationKey,
  findPrimaryCoverForDestination,
  getDestinationDefaultCoverUrl,
} from '@/data/masterCoverPhotos';
import {
  CRM_SIGHTSEEING_IMAGE_FILES,
  preferCrmImageOrCustom,
  resolveCrmImageUrl,
} from '@/utils/crmImageRegistry';

export interface MasterSightseeingRecord {
  id: number;
  title: string;
  cityId: number;
  cityName: string;
  destinationId: number;
  destinationName: string;
  sequence: number;
  estimatedHours: number | null;
  startTime: string | null;
  createdAt: string;
  imageUrl?: string | null;
  destinationImageUrl?: string | null;
}

const SIGHTSEEING_PHOTO_POOLS = {
  beachIslandFerry: [
    '/crmimage/sightseeing/andaman-elephant-beach-snorkeling.jpg',
    '/crmimage/sightseeing/maldives-coral-island.jpg',
    '/crmimage/sightseeing/seychelles-praslin-anse-lazio.jpg',
    '/crmimage/sightseeing/mauritius-ile-aux-cerfs.jpg',
  ],
  mountainValleySnow: [
    '/crmimage/sightseeing/solang-valley-manali.jpg',
    '/crmimage/sightseeing/gulmarg-snow-meadows.jpg',
    '/crmimage/sightseeing/sonamarg-thajiwas.jpg',
    '/crmimage/sightseeing/yumthang-valley-sikkim.jpg',
  ],
  desertSkyline: [
    '/crmimage/sightseeing/uae-desert-safari-bbq.jpg',
    '/crmimage/sightseeing/wahiba-sands-oman.jpg',
    '/crmimage/sightseeing/khor-al-adaid-qatar.jpg',
    '/crmimage/sightseeing/jaisalmer-sam-dunes.jpg',
  ],
  templeCulturalCity: [
    '/crmimage/sightseeing/jaipur-hawa-mahal.jpg',
    '/crmimage/sightseeing/muscat-grand-mosque.jpg',
    '/crmimage/sightseeing/up-varanasi-ganga-aarti.jpg',
    '/crmimage/sightseeing/hong-kong-victoria-peak.jpg',
  ],
  wildlifeSafariWaterfall: [
    '/crmimage/sightseeing/kaziranga-rhino-safari.jpg',
    '/crmimage/sightseeing/ranthambore-tiger-safari.jpg',
    '/crmimage/sightseeing/nohkalikai-falls-cherrapunji.jpg',
    '/crmimage/sightseeing/sa-addo-elephant-park.jpg',
  ],
  transferDrive: [
    '/crmimage/sightseeing/andaman-port-blair-airport-arrival.jpg',
    '/crmimage/sightseeing/azerbaijan-baku-airport-arrival.jpg',
    '/crmimage/sightseeing/singapore-changi-terminal-departure.jpg',
    '/crmimage/sightseeing/malaysia-kl-highway-departure.jpg',
    '/crmimage/sightseeing/bali-ubud-scenic-hotel-transfer.jpg',
    '/crmimage/sightseeing/vietnam-da-nang-airport-departure.jpg',
  ],
};

export const LEGACY_UPGRADED_SIGHTSEEING_BASENAMES = new Set<string>([
  'addo_elephant_national_park_1766123186.png',
  'adf_1787997893.jpg',
  'alas_harum_bali_1791884470.jpg',
  'aloha_swing_1791883471.jpg',
  'aquaria_1763987540.png',
  'austin_roberts_bird_sanctuary_1766392569.png',
  'ayung_river_1791888287.jpg',
  'bali_atv_kuber_tandem_adventure_1791885101.jpg',
  'bali_dining_1791884811.jpg',
  'bali_massage_1791886901.jpg',
  'bali_massage_1791888154.jpg',
  'bali_zoo_1791884256.jpg',
  'banana_boat_ride_1791883903.jpg',
  'bangkok_airport_1791805978.jpg',
  'bayworld_1766151838.png',
  'betaab_valley__aru_valley__and_chandanwari_1794501194.png',
  'botanical_garden_gerorge_1766047732.png',
  'bua_tong_sticky_waterfall_1791804801.jpg',
  'candle_night_dinner_1791885456.jpg',
  'candle_night_dinner_1791887014.jpg',
  'chai_lai_orchid_1791804693.jpg',
  'chatgpt_image_dec_13__2025__09_46_58_am_1765599440.png',
  'chatgpt_image_nov_28__2025__04_56_51_am_1764286076.png',
  'chatgpt_image_nov_28__2025__04_56_51_am_1764288522.png',
  'chatgpt_image_oct_16__2025__06_41_18_pm_1760620307.png',
  'chiang_mai_1791804217.jpg',
  'coach_transfer_1764226699.png',
  'coach_transfer_1764226833.png',
  'coach_transfer_1766211033.png',
  'coach_transfer_1766211258.png',
  'cruise_terminal_1766210822.png',
  'cruise_terminal_1766210876.png',
  'dall__e_2025-10-16_18.12.09_-_a_stunning_view_of_abu_dhabi_city_tour_highlights__featuring_the_sheikh_zayed_grand_mosque__emirates_palace__etihad_towers__and_corniche_road._the_cit_1760620159.jpg',
  'dall__e_2025-10-16_18.12.09_-_a_stunning_view_of_abu_dhabi_city_tour_highlights__featuring_the_sheikh_zayed_grand_mosque__emirates_palace__etihad_towers__and_corniche_road._the_cit_1760620204.jpg',
  'danu_bratan_temple_1791887183.jpg',
  'delta_melong_1770709885.jpg',
  'departure_1791806114.jpg',
  'diamond_beach_1791888451.jpg',
  'disposal_vehicle_1764075386.png',
  'dolphin_show_1763706522.png',
  'dolphin_show_1763708084.png',
  'drop_to_airport_1764075589.png',
  'drop_to_airport_1764226077.png',
  'drop_to_airport_1764226314.png',
  'drop_to_airport_1764226333.png',
  'drop_to_airport_1764226516.png',
  'durban_centre_1766122813.png',
  'east_bali_1791885657.jpg',
  'east_bali_1791887389.jpg',
  'eden_island_marina_1791954670.jpg',
  'elephant-beach-andaman.jpg',
  'ferry_1763707741.png',
  'ferry_1763707763.png',
  'ferry_1764225429.png',
  'ferry_1764225778.png',
  'ferry_1764225799.png',
  'ferry_1764225820.png',
  'ferry_1764225930.png',
  'ferry_boat_1791809065.jpg',
  'ferry_boat_1791891776.jpg',
  'ferry_boat_1791892242.jpg',
  'ferry_boat_1791894935.jpg',
  'ferry_boat_1791953141.jpg',
  'ferry_boat_1791953544.jpg',
  'ferry_transfer-phi_phi__tonsai_pier__to_krabi_airport_1791803992.jpg',
  'ferry_transfer-phi_phi__tonsai_pier__to_krabi_airport_1791805683.jpg',
  'ferry_transfer_1764225374.png',
  'ferry_transfer_1764225758.png',
  'ferry_transfer_1764225838.png',
  'finns_beach_club_visit_1791887958.jpg',
  'fly_1764075752.png',
  'fly_1764075778.png',
  'fly_1764076113.png',
  'fly_1764226260.png',
  'fly_1764226432.png',
  'fly_1764226450.png',
  'gabala_city_1791892999.jpg',
  'golden_mile_beach_1766121054.png',
  'greenmarket_square_1766039708.png',
  'halong_bay_highlights_day_tour_with_lunch_1770710833.jpg',
  'halong_bay_highlights_day_tour_with_lunch_1770711409.jpg',
  'hobie_beach_1766123946.png',
  'hong_kong_city_1791893555.jpg',
  'hong_kong_city_1791894871.jpg',
  'hotel_in_patong_1791805850.jpg',
  'hotel_transfer_1764075213.png',
  'hotel_transfer_1764224989.png',
  'hotel_transfer_1764225516.png',
  'hotel_transfer_1764225900.png',
  'hotel_transfer_1764226287.png',
  'hotel_transfer_1764226352.png',
  'hotel_transfer_1764226481.png',
  'hotel_transfer_1791871358.jpg',
  'hotel_transfer_1791882591.jpg',
  'hotel_transfer_1791884550.jpg',
  'hotel_transfer_1791888365.jpg',
  'hotel_transfer_1791891532.jpg',
  'hotel_transfer_1791892439.jpg',
  'hotel_transfer_1791893206.jpg',
  'hotel_transfer_1791893438.jpg',
  'hotel_transfer_1791894993.jpg',
  'hotel_transfer_1791953706.jpg',
  'hotel_transfer_1791953875.jpg',
  'humewood_beach_1766124147.png',
  'hunuman_world_1791807247.jpeg',
  'ile_aux_cerfs_island_tour_1767961839.png',
  'image_17-11-26_at_4.48______pm_1795237618.png',
  'image_17-11-26_at_4.54______pm_1795238015.png',
  'image_17-11-26_at_5.20______pm_1795237843.png',
  'image_1766063373.png',
  'images__1__1770728515.jpg',
  'images__1__1770876224.jpg',
  'images__1__1770876397.jpg',
  'images__1__1770876647.jpg',
  'images__1__1770876883.jpg',
  'images__1__1770877059.jpg',
  'jmusem_1766059727.png',
  'jungle_swing_1791887528.jpg',
  'kingdom_of_lights_1791800636.jpg',
  'kings_beach_1766123774.png',
  'koh_samui_city_1791805598.jpg',
  'koh_samui_island_hopping_tour_1791805399.jpg',
  'krabi_7_island_sunset_tour_1791968251.jpg',
  'kragga_kamma_game_park_1766125326.png',
  'la_digue_island_tour_1791954490.jpg',
  'legoland_1791894588.jpg',
  'lempuyang_temple_1791884916.jpg',
  'macau_1791953307.jpg',
  'macau_1791953390.jpg',
  'mahanakhon_skywalk_1791545142.jpg',
  'map_of_africa_viewpoint_1766058803.png',
  'marina_sands_and_gardens_1766211383.png',
  'marine_park_in_gianyar__bali_1791886581.jpg',
  'mauritius_1767961325.png',
  'miracle_graden_1760617612.jpg',
  'moses_mabhida_stadium_1766121711.png',
  'mount_agung_1791885308.jpg',
  'mount_batur_sunrise_trekking_1791884366.jpg',
  'muizenberg_beach_1766041331.png',
  'national_zoological_gardens_1766387093.png',
  'neil-island-andaman.jpg',
  'neil-island-transfer.jpg',
  'neil_island_1791891450.jpg',
  'neil_island_1791891994.jpg',
  'nelson_mandela_house_1766060472.png',
  'ngong_ping_village_1791893780.jpg',
  'ninh_binh_1770707416.jpg',
  'north_m_1767961535.png',
  'oceanarium_1766209252.png',
  'oceanarium_1766209312.png',
  'padang_padang_beach_1791883672.jpg',
  'phu_quoc_1791870617.jpg',
  'phuket_to_phi_phi_island_transfer_by_ferry_1791800778.jpg',
  'pretoria_national_botanical_garden_1766392235.png',
  'pretoria_nature_reserve_1766393213.png',
  'pvt_feery_1764288499.png',
  'pvt_feery_1764288821.png',
  'redberry_farm_1766058623.png',
  'road_transfer_1763704061.png',
  'road_transfer_1764225993.png',
  'screenshot_2026-09-03_161344_1788432352.png',
  'screenshot_2026-10-29_152303_1793267745.png',
  'screenshot_2026-10-29_153749_1793268497.png',
  'screenshot_2026-10-29_155010_1793269246.png',
  'screenshot_2026-10-29_155714_1793269671.png',
  'screenshot_2026-10-31_125344_1793431466.png',
  'screenshot_2026-11-12_123630_1794467225.png',
  'screenshot_2026-11-12_124959_1794468021.png',
  'sea_life_bangkok_ocean_world_1791545684.jpg',
  'sentosa_sic_1_1766125577.png',
  'shutterstock788375635-1684471078365_1770709254.jpeg',
  'sightseeing_107_1781163856.png',
  'sightseeing_1781261927_6a2be667ae677.png',
  'sightseeing_1782392930_6a3d286213e2c.png',
  'sightseeing_1783662942_6a50895ece5ec.png',
  'sightseeing_1783673664_6a50b340ba617.png',
  'sightseeing_1784022134_6a560476e666b.png',
  'sightseeing_498_1781163959.png',
  'sightseeing_98_1781163786.png',
  'sky_1775559603.png',
  'south_african_museum___castle_of_good_hope_1766037309.png',
  'sun_city_1766059374.png',
  'sunset_tour_with_uluwatu_temple_1765601066.png',
  'tirta_empul_1791887821.jpg',
  'train_musem_1766047525.png',
  'ubud_village_1791886428.jpg',
  'uluwatu_temple_in_bali_1791886058.jpg',
  'umgeni_river_bird_park_1766122422.png',
  'union_building_1766385969.png',
  'unnamed_1763449211.jpg',
  'victoria_bay__vic_bay__1766051176.png',
  'victoria_street_market_1766122111.png',
  'voortrekker_monument_1766386353.png',
  'zoo_1766210278.png',
  'zoo_1766210595.png',
]);

export function isUserUploadedSightseeingImage(url?: string | null): boolean {
  const clean = String(url || '').trim();
  if (!clean) return false;
  if (/^(data:image\/|blob:)/i.test(clean)) return true;
  return /^https?:\/\//i.test(clean) && !/images\.unsplash\.com/i.test(clean);
}

export function isLegacyOrLowResSightseeingImage(url?: string | null): boolean {
  const clean = String(url || '').trim();
  if (!clean) return true;
  if (isUserUploadedSightseeingImage(clean)) return false;
  if (/images\.unsplash\.com/i.test(clean) || /^\/assets\//i.test(clean)) return true;
  const base = clean.split('?')[0].split('/').pop()?.toLowerCase() || '';
  if (!base) return true;
  if (base.startsWith('screenshot_') || base.startsWith('images__')) return true;
  return LEGACY_UPGRADED_SIGHTSEEING_BASENAMES.has(base);
}

export function resolveSightseeingDestinationImageUrl(
  destinationName = '',
  masterDestinations: MasterDestination[] = [],
  pdfCoverPhotos?: PdfCoverPhoto[]
): string {
  const primaryCover = findPrimaryCoverForDestination(
    pdfCoverPhotos,
    destinationName,
    masterDestinations
  );
  const resolvedPrimary = resolveCrmImageUrl(primaryCover?.imageDataUrl);
  if (resolvedPrimary && !isLegacyOrLowResSightseeingImage(resolvedPrimary)) {
    return resolvedPrimary;
  }
  const destCanon = canonicalDestinationKey(destinationName);
  const matchedMaster = destCanon
    ? masterDestinations.find((d) => {
        const dCanon = canonicalDestinationKey(d.name);
        const cCanon = canonicalDestinationKey(d.country);
        return dCanon === destCanon || (cCanon === destCanon && cCanon !== 'india');
      })
    : undefined;
  const masterCover = resolveCrmImageUrl(
    matchedMaster?.coverImageUrl || matchedMaster?.imageUrl
  );
  if (masterCover && !isLegacyOrLowResSightseeingImage(masterCover)) {
    return masterCover;
  }
  return getDestinationDefaultCoverUrl(destinationName, masterDestinations);
}

function stableSeedHash(value: string): number {
  let hash = 0;
  for (let i = 0; i < value.length; i += 1) {
    hash = (hash * 31 + value.charCodeAt(i)) >>> 0;
  }
  return hash;
}

const CUSTOM_SIGHTSEEING_TITLE_PHOTO_RULES: Array<[RegExp, string]> = [
  [/radhanagar.*sunset|sunset.*radhanagar/i, '/crmimage/sightseeing/andaman-radhanagar-sunset-tour.jpg'],
  [/radhanagar/i, '/crmimage/ChatGPT_Image_Nov_28__2025__04_56_51_AM_1764286518.png'],
  [/(water\s*sport|watersport|parasail|jet\s*ski|banana\s*boat|kayak)/i, '/crmimage/sightseeing/andaman-elephant-water-sports.jpg'],
  [/elephant beach/i, '/crmimage/sightseeing/andaman-elephant-beach-snorkeling.jpg'],
  [/kala\s*pathar|kalapathar/i, '/crmimage/sightseeing/andaman-kala-pathar-beach.jpg'],
  [/vijaynagar/i, '/crmimage/sightseeing/andaman-vijaynagar-beach.jpg'],
  [/bharatpur beach|sitapur beach/i, '/crmimage/sightseeing/andaman-neil-bharatpur-beach.jpg'],
  [/natural bridge|howrah bridge|neil island(?!.*ferry)/i, '/crmimage/sightseeing/andaman-neil-natural-bridge.jpg'],
  [/havelock.*neil.*ferry|neil.*havelock.*ferry|makruzz|green ocean|nautika/i, '/crmimage/sightseeing/andaman-havelock-neil-catamaran.jpg'],
  [/private ferry.*havelock|havelock.*private ferry|transfer to havelock/i, '/crmimage/sightseeing/andaman-havelock-neil-express-ferry.jpg'],
  [/ross island|netaji subhas/i, '/crmimage/sightseeing/andaman-ross-island-bay.jpg'],
  [/phoenix bay|haddo|port blair.*harbour/i, '/crmimage/sightseeing/andaman-port-blair-phoenix-harbour.jpg'],
  [/veer savarkar|port blair.*airport/i, '/crmimage/sightseeing/andaman-port-blair-airport-arrival.jpg'],
  [/scuba|sea walk|underwater/i, '/crmimage/Scuba_diving_sea_walk_1764286717.png'],
];

const DESTINATION_SIGHTSEEING_FILE_PREFIXES: Array<[RegExp, string[]]> = [
  [/andaman/i, ['sightseeing/andaman-']],
  [/united arab emirates|\buae\b|dubai|abu dhabi|sharjah/i, ['sightseeing/uae-', 'sightseeing/dubai-', 'sightseeing/abu-dhabi-']],
  [/hong kong/i, ['sightseeing/hk-', 'sightseeing/hong-kong-']],
  [/macau/i, ['sightseeing/macau-']],
  [/indonesia|bali/i, ['sightseeing/bali-', 'sightseeing/indonesia-', 'sightseeing/nusa-', 'sightseeing/ubud-']],
  [/malaysia|kuala lumpur|langkawi|penang|genting/i, ['sightseeing/malaysia-', 'sightseeing/kl-', 'sightseeing/langkawi-', 'sightseeing/penang-']],
  [/singapore/i, ['sightseeing/singapore-', 'sightseeing/sentosa-', 'sightseeing/marina-']],
  [/thailand|bangkok|phuket|krabi|samui|pattaya|chiang/i, ['sightseeing/thailand-', 'sightseeing/bangkok-', 'sightseeing/phuket-', 'sightseeing/krabi-', 'sightseeing/pattaya-']],
  [/vietnam|hanoi|halong|da nang|phu quoc|ho chi minh/i, ['sightseeing/vietnam-', 'sightseeing/hanoi-', 'sightseeing/halong-', 'sightseeing/ho-chi-minh-']],
  [/mauritius/i, ['sightseeing/mauritius-']],
  [/kashmir|srinagar|gulmarg|pahalgam|sonamarg/i, ['sightseeing/kashmir-', 'sightseeing/gulmarg-', 'sightseeing/pahalgam-', 'sightseeing/sonamarg-']],
  [/kazakhstan|almaty|astana/i, ['sightseeing/kazakhstan-', 'sightseeing/almaty-']],
  [/australia|sydney|melbourne|gold coast|cairns/i, ['sightseeing/australia-', 'sightseeing/sydney-', 'sightseeing/melbourne-', 'sightseeing/cairns-']],
];

function findDestinationScopedSightseeingUrls(destinationName: string, cityName = ''): string[] {
  const hay = `${destinationName} ${cityName}`.trim().toLowerCase();
  if (!hay) return [];
  const prefixes = new Set<string>();
  for (const [pattern, list] of DESTINATION_SIGHTSEEING_FILE_PREFIXES) {
    if (pattern.test(hay)) {
      list.forEach((p) => prefixes.add(p));
    }
  }
  const destToken = destinationName
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
  const matched: string[] = [];
  for (const rel of CRM_SIGHTSEEING_IMAGE_FILES) {
    const low = rel.toLowerCase();
    if (
      Array.from(prefixes).some((p) => low.startsWith(p)) ||
      (destToken.length >= 4 && low.includes(destToken))
    ) {
      matched.push(`/crmimage/${rel}`);
    }
  }
  return matched;
}

function pickNonCollidingCandidate(candidates: string[], excludeUrls?: Set<string>): string {
  const resolvedList: string[] = [];
  for (const cand of candidates) {
    const res = resolveCrmImageUrl(cand) || cand;
    if (!res || isLegacyOrLowResSightseeingImage(res)) continue;
    resolvedList.push(res);
    if (!excludeUrls || !excludeUrls.has(res.toLowerCase())) {
      return res;
    }
  }
  return resolvedList[0] || '';
}

function rotatePool<T>(pool: T[], seed: number): T[] {
  if (pool.length <= 1) return pool;
  const offset = seed % pool.length;
  return [...pool.slice(offset), ...pool.slice(0, offset)];
}

/**
 * Returns crisp local HD photography matched semantically to the sightseeing/transfer
 * activity or its exact destination HD cover image (zero external Unsplash links or clones).
 */
export function getSightseeingPhoto(
  title = '',
  cityName = '',
  destinationName = '',
  explicitDestinationImageUrl?: string,
  excludeUrls?: Set<string>
): string {
  const resolvedDestCover =
    resolveCrmImageUrl(explicitDestinationImageUrl) ||
    (destinationName ? resolveSightseeingDestinationImageUrl(destinationName) : '');
  const titleLower = String(title || '').toLowerCase();
  const combined = `${title} ${cityName} ${destinationName}`.toLowerCase();
  const seed = stableSeedHash(`${title}|${cityName}|${destinationName}`);
  const candidates: string[] = [];

  for (const [pattern, url] of CUSTOM_SIGHTSEEING_TITLE_PHOTO_RULES) {
    if (pattern.test(titleLower) || pattern.test(combined)) {
      candidates.push(url);
    }
  }

  if (/(desert safari|sam dunes|wahiba|inland sea)/i.test(combined)) {
    candidates.push(...rotatePool(SIGHTSEEING_PHOTO_POOLS.desertSkyline, seed));
  }
  if (/(disposal|coach|bus transfer|hotel to airport|drop to airport|to .*airport|airport drop|transfer|pickup|pick up|drop|drive to|hotel to)/i.test(combined)) {
    candidates.push(...findDestinationScopedSightseeingUrls(destinationName, cityName));
    candidates.push(...rotatePool(SIGHTSEEING_PHOTO_POOLS.transferDrive, seed));
  } else {
    candidates.push(...findDestinationScopedSightseeingUrls(destinationName, cityName));
  }

  if (resolvedDestCover && !excludeUrls?.has(resolvedDestCover.toLowerCase())) {
    candidates.push(resolvedDestCover);
  }

  if (/(safari|wildlife|elephant|tiger|zoo|aquarium|marine park|dolphin|waterfall|falls|sanctuary|bird park)/i.test(combined)) {
    candidates.push(...rotatePool(SIGHTSEEING_PHOTO_POOLS.wildlifeSafariWaterfall, seed));
  }
  if (/(beach|island|ferry|snorkel|snorkell|scuba|sea walk|speedboat|boat|cruise|harbour|reef|diving|ocean|kayak|lagoon|watersport|banana boat)/i.test(combined)) {
    candidates.push(...rotatePool(SIGHTSEEING_PHOTO_POOLS.beachIslandFerry, seed));
  }
  if (/(mountain|valley|snow|gondola|peak|canyon|glacier|solang|atal|gulmarg|pahalgam|sonamarg|kufri|manali|shimla|gangtok|darjeeling|lachung|mussoorie|nainital|munnar|tea|volcano|batur|kintamani|highland|lake|caves|charyn|shymbulak|table mountain)/i.test(combined)) {
    candidates.push(...rotatePool(SIGHTSEEING_PHOTO_POOLS.mountainValleySnow, seed));
  }
  candidates.push(...rotatePool(SIGHTSEEING_PHOTO_POOLS.templeCulturalCity, seed));
  if (resolvedDestCover) {
    candidates.push(resolvedDestCover);
  }

  const picked = pickNonCollidingCandidate(candidates, excludeUrls);
  if (picked && (!excludeUrls || !excludeUrls.has(picked.toLowerCase()))) {
    return picked;
  }

  if (CRM_SIGHTSEEING_IMAGE_FILES.length > 0 && excludeUrls) {
    const startIdx = seed % CRM_SIGHTSEEING_IMAGE_FILES.length;
    for (let i = 0; i < CRM_SIGHTSEEING_IMAGE_FILES.length; i += 1) {
      const url = `/crmimage/${CRM_SIGHTSEEING_IMAGE_FILES[(startIdx + i) % CRM_SIGHTSEEING_IMAGE_FILES.length]}`;
      if (!isLegacyOrLowResSightseeingImage(url) && !excludeUrls.has(url.toLowerCase())) {
        return url;
      }
    }
  }

  return picked || resolvedDestCover || '/crmimage/sightseeing/jaipur-hawa-mahal.jpg';
}

export interface ResolveItineraryActivityPhotoOptions {
  activityName?: string;
  dayTitle?: string;
  city?: string;
  destination?: string;
  explicitImageUrl?: string;
  masterSightseeing?: MasterSightseeingItem[];
  masterDestinations?: MasterDestination[];
  pdfCoverPhotos?: PdfCoverPhoto[];
  fallbackDestinationImageUrl?: string;
  excludeUrls?: Set<string>;
}

const DESTINATION_KEYS_BY_COVER_URL = (() => {
  const map = new Map<string, Set<string>>();
  for (const [key, rawUrl] of Object.entries(CRM_DESTINATION_LOCAL_IMAGES)) {
    const low = String(rawUrl || '').trim().toLowerCase();
    if (!low) continue;
    if (!map.has(low)) map.set(low, new Set<string>());
    map.get(low)!.add(key.toLowerCase());
    map.get(low)!.add(canonicalDestinationKey(key));
  }
  return map;
})();

function isPhotoMismatchedForDestination(
  url: string,
  activityName: string,
  dayTitle: string,
  city: string,
  destination: string,
  exactDestCover: string
): boolean {
  const cleanUrl = String(url || '').trim().toLowerCase();
  if (!cleanUrl || isLegacyOrLowResSightseeingImage(cleanUrl)) return true;
  if (exactDestCover && cleanUrl === exactDestCover.toLowerCase()) return false;
  const coverDestKeys = DESTINATION_KEYS_BY_COVER_URL.get(cleanUrl);
  if (!coverDestKeys || coverDestKeys.size === 0) return false;
  const hay = `${destination} ${city} ${dayTitle} ${activityName}`.toLowerCase();
  for (const destKey of coverDestKeys) {
    if (destKey && hay.includes(destKey)) return false;
  }
  return true;
}

/**
 * Resolves a crystal-clear HD circular day or activity photo using Priority Chain:
 * 1. Explicit valid day/sightseeing HD photo matching the destination/activity.
 * 2. Exact selected destination's HD photo (matching day city/destination or quotation destination).
 * 3. Deterministic semantic/fallback HD photography.
 */
export function resolveItineraryActivityPhoto(
  options: ResolveItineraryActivityPhotoOptions
): string {
  const {
    activityName = '',
    dayTitle = '',
    city = '',
    destination = '',
    explicitImageUrl,
    masterSightseeing = [],
    masterDestinations = [],
    pdfCoverPhotos,
    fallbackDestinationImageUrl,
    excludeUrls,
  } = options;

  const cleanCity = cleanSightseeingCity(city);
  const cleanDest = String(destination || '')
    .replace(/\u00a0/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  const resolvedFallbackDest = resolveCrmImageUrl(fallbackDestinationImageUrl);
  const exactDestCover =
    (resolvedFallbackDest && !isLegacyOrLowResSightseeingImage(resolvedFallbackDest)
      ? resolvedFallbackDest
      : '') ||
    resolveSightseeingDestinationImageUrl(
      cleanDest || cleanCity,
      masterDestinations,
      pdfCoverPhotos
    );

  const resolvedExplicit = resolveCrmImageUrl(explicitImageUrl);
  if (isUserUploadedSightseeingImage(resolvedExplicit)) {
    return resolvedExplicit!;
  }

  const actToken = normalizeLocationToken(cleanSightseeingTitle(activityName));
  const dayToken = normalizeLocationToken(cleanSightseeingTitle(dayTitle));

  const matchesActivityToken = (item: MasterSightseeingItem): boolean => {
    const itemToken = normalizeLocationToken(cleanSightseeingTitle(item.title));
    if (!itemToken || !actToken) return false;
    return itemToken === actToken || (actToken.length >= 8 && itemToken.includes(actToken));
  };

  const matchesDayToken = (item: MasterSightseeingItem): boolean => {
    const itemToken = normalizeLocationToken(cleanSightseeingTitle(item.title));
    if (!itemToken || !dayToken) return false;
    return itemToken.length >= 6 && dayToken.includes(itemToken);
  };

  let matchedActivity: MasterSightseeingItem | undefined;
  if (masterSightseeing.length > 0 && actToken) {
    if (cleanCity) {
      matchedActivity = masterSightseeing.find(
        (item) =>
          matchesHotelCity(item.city, cleanCity) &&
          (!cleanDest || matchesHotelDestination(item.destination, cleanDest)) &&
          matchesActivityToken(item)
      );
    }
    if (!matchedActivity && cleanDest) {
      matchedActivity = masterSightseeing.find(
        (item) =>
          matchesHotelDestination(item.destination, cleanDest) &&
          matchesActivityToken(item)
      );
    }
    if (!matchedActivity && actToken.length >= 8) {
      matchedActivity = masterSightseeing.find(
        (item) => normalizeLocationToken(cleanSightseeingTitle(item.title)) === actToken
      );
    }
  }
  if (!matchedActivity && masterSightseeing.length > 0 && dayToken) {
    if (cleanCity) {
      matchedActivity = masterSightseeing.find(
        (item) =>
          matchesHotelCity(item.city, cleanCity) &&
          (!cleanDest || matchesHotelDestination(item.destination, cleanDest)) &&
          matchesDayToken(item)
      );
    }
    if (!matchedActivity && cleanDest) {
      matchedActivity = masterSightseeing.find(
        (item) =>
          matchesHotelDestination(item.destination, cleanDest) &&
          matchesDayToken(item)
      );
    }
  }

  // Priority 1a: Valid explicit day/sightseeing HD image matching this destination/activity
  if (
    resolvedExplicit &&
    !isLegacyOrLowResSightseeingImage(explicitImageUrl) &&
    !isPhotoMismatchedForDestination(
      resolvedExplicit,
      activityName,
      dayTitle,
      cleanCity,
      cleanDest,
      exactDestCover
    ) &&
    resolvedExplicit.toLowerCase() !== exactDestCover.toLowerCase()
  ) {
    return resolvedExplicit;
  }

  // Priority 1b: Matched authoritative sightseeing activity HD photo
  if (matchedActivity) {
    const matchedUrl = resolveCrmImageUrl(matchedActivity.imageUrl);
    if (matchedUrl && !isLegacyOrLowResSightseeingImage(matchedUrl)) {
      return matchedUrl;
    }
  }

  // Priority 1c: Landmark/activity keyword rules for custom sightseeing titles
  const titleCombined = `${activityName} ${dayTitle}`.toLowerCase();
  for (const [pattern, ruleUrl] of CUSTOM_SIGHTSEEING_TITLE_PHOTO_RULES) {
    if (pattern.test(titleCombined)) {
      const resolvedRule = resolveCrmImageUrl(ruleUrl) || ruleUrl;
      if (!excludeUrls || !excludeUrls.has(resolvedRule.toLowerCase())) {
        return resolvedRule;
      }
    }
  }

  // Priority 2: Exact selected destination's verified HD photo
  if (exactDestCover && (!excludeUrls || !excludeUrls.has(exactDestCover.toLowerCase()))) {
    return exactDestCover;
  }

  const semantic = getSightseeingPhoto(
    activityName || dayTitle,
    cleanCity,
    cleanDest,
    exactDestCover,
    excludeUrls
  );
  return semantic || exactDestCover;
}

export const INITIAL_MASTER_SIGHTSEEING: MasterSightseeingRecord[] = [
  {
    "id": 193,
    "title": "Transfer to Havelock Island – Private Ferry",
    "cityId": 224,
    "cityName": "Havelock Island",
    "destinationId": 13,
    "destinationName": "Andaman Island",
    "sequence": 1,
    "estimatedHours": 6,
    "startTime": "08:00 AM",
    "createdAt": "2025-10-11 15:26:37",
    "imageUrl": "/crmimage/Pvt_feery_1764286458.png",
    "destinationImageUrl": "/crmimage/covers/andaman-island.jpg"
  },
  {
    "id": 194,
    "title": "Elephant Beach Excursion with Snorkelling – Havelock Island",
    "cityId": 224,
    "cityName": "Havelock Island",
    "destinationId": 13,
    "destinationName": "Andaman Island",
    "sequence": 2,
    "estimatedHours": 6,
    "startTime": "08:00 AM",
    "createdAt": "2025-10-11 15:26:37",
    "imageUrl": "/crmimage/sightseeing/andaman-elephant-beach-snorkeling.jpg",
    "destinationImageUrl": "/crmimage/covers/andaman-island.jpg"
  },
  {
    "id": 281,
    "title": "Radhanagar Beach Visit – Havelock Island",
    "cityId": 224,
    "cityName": "Havelock Island",
    "destinationId": 13,
    "destinationName": "Andaman Island",
    "sequence": 3,
    "estimatedHours": null,
    "startTime": "10:00 AM",
    "createdAt": "2025-10-11 15:26:37",
    "imageUrl": "/crmimage/ChatGPT_Image_Nov_28__2025__04_56_51_AM_1764286518.png",
    "destinationImageUrl": "/crmimage/covers/andaman-island.jpg"
  },
  {
    "id": 406,
    "title": "Underwater Adventure",
    "cityId": 224,
    "cityName": "Havelock Island",
    "destinationId": 13,
    "destinationName": "Andaman Island",
    "sequence": 4,
    "estimatedHours": null,
    "startTime": null,
    "createdAt": "2025-11-28 05:08:37",
    "imageUrl": "/crmimage/Scuba_diving_sea_walk_1764286717.png",
    "destinationImageUrl": "/crmimage/covers/andaman-island.jpg"
  },
  {
    "id": 407,
    "title": "Kala Pathar Beach",
    "cityId": 224,
    "cityName": "Havelock Island",
    "destinationId": 13,
    "destinationName": "Andaman Island",
    "sequence": 5,
    "estimatedHours": null,
    "startTime": null,
    "createdAt": "2025-11-28 05:27:27",
    "imageUrl": "/crmimage/sightseeing/andaman-kala-pathar-beach.jpg",
    "destinationImageUrl": "/crmimage/covers/andaman-island.jpg"
  },
  {
    "id": 195,
    "title": "Havelock to Neil Island – Private Ferry & Resort Transfer",
    "cityId": 225,
    "cityName": "Neil Island",
    "destinationId": 13,
    "destinationName": "Andaman Island",
    "sequence": 1,
    "estimatedHours": 6,
    "startTime": "08:00 AM",
    "createdAt": "2025-10-11 15:26:37",
    "imageUrl": "/crmimage/sightseeing/andaman-havelock-neil-catamaran.jpg",
    "destinationImageUrl": "/crmimage/covers/andaman-island.jpg"
  },
  {
    "id": 196,
    "title": "Neil Island Sightseeing Tour",
    "cityId": 225,
    "cityName": "Neil Island",
    "destinationId": 13,
    "destinationName": "Andaman Island",
    "sequence": 2,
    "estimatedHours": 6,
    "startTime": "09:00 AM",
    "createdAt": "2025-10-11 15:26:37",
    "imageUrl": "/crmimage/sightseeing/andaman-neil-natural-bridge.jpg",
    "destinationImageUrl": "/crmimage/covers/andaman-island.jpg"
  },
  {
    "id": 108,
    "title": "Pick up from Port Blair Airport and Drop to Port Blair",
    "cityId": 223,
    "cityName": "Port Blair",
    "destinationId": 13,
    "destinationName": "Andaman Island",
    "sequence": 1,
    "estimatedHours": 1,
    "startTime": "09:00 AM",
    "createdAt": "2025-10-11 15:26:37",
    "imageUrl": "/crmimage/sightseeing/andaman-port-blair-airport-arrival.jpg",
    "destinationImageUrl": "/crmimage/covers/andaman-island.jpg"
  },
  {
    "id": 109,
    "title": "Cellular Jail and Light and Sound Show",
    "cityId": 223,
    "cityName": "Port Blair",
    "destinationId": 13,
    "destinationName": "Andaman Island",
    "sequence": 2,
    "estimatedHours": 4,
    "startTime": "09:00 AM",
    "createdAt": "2025-10-11 15:26:37",
    "imageUrl": "/crmimage/155d829e-4960-4af8-a6ba-ec214cd983ed_1764285848.png",
    "destinationImageUrl": "/crmimage/covers/andaman-island.jpg"
  },
  {
    "id": 133,
    "title": "Havelock Island – Scenic Beach & Nature Experience",
    "cityId": 223,
    "cityName": "Port Blair",
    "destinationId": 13,
    "destinationName": "Andaman Island",
    "sequence": 3,
    "estimatedHours": 5,
    "startTime": "09:00 AM",
    "createdAt": "2025-10-11 15:26:37",
    "imageUrl": "/crmimage/sightseeing/andaman-vijaynagar-beach.jpg",
    "destinationImageUrl": "/crmimage/covers/andaman-island.jpg"
  },
  {
    "id": 113,
    "title": "Havelock to Neil Island Transfer – Private Ferry",
    "cityId": 223,
    "cityName": "Port Blair",
    "destinationId": 13,
    "destinationName": "Andaman Island",
    "sequence": 6,
    "estimatedHours": 3,
    "startTime": "09:00 AM",
    "createdAt": "2025-10-11 15:26:37",
    "imageUrl": "/crmimage/sightseeing/andaman-havelock-neil-express-ferry.jpg",
    "destinationImageUrl": "/crmimage/covers/andaman-island.jpg"
  },
  {
    "id": 134,
    "title": "Neil Island Transfer & Sightseeing Tour",
    "cityId": 223,
    "cityName": "Port Blair",
    "destinationId": 13,
    "destinationName": "Andaman Island",
    "sequence": 9,
    "estimatedHours": 6,
    "startTime": "09:00 AM",
    "createdAt": "2025-10-11 15:26:37",
    "imageUrl": "/crmimage/sightseeing/andaman-neil-bharatpur-beach.jpg",
    "destinationImageUrl": "/crmimage/covers/andaman-island.jpg"
  },
  {
    "id": 135,
    "title": "Neil Island to Port Blair Transfer & Hotel Check-In",
    "cityId": 223,
    "cityName": "Port Blair",
    "destinationId": 13,
    "destinationName": "Andaman Island",
    "sequence": 10,
    "estimatedHours": 3,
    "startTime": "12:00 PM",
    "createdAt": "2025-10-11 15:26:37",
    "imageUrl": "/crmimage/sightseeing/andaman-ross-island-bay.jpg",
    "destinationImageUrl": "/crmimage/covers/andaman-island.jpg"
  },
  {
    "id": 110,
    "title": "Havelock Island to Port Blair – Private Ferry Transfer",
    "cityId": 223,
    "cityName": "Port Blair",
    "destinationId": 13,
    "destinationName": "Andaman Island",
    "sequence": 13,
    "estimatedHours": 3,
    "startTime": "12:00 PM",
    "createdAt": "2025-10-11 15:26:37",
    "imageUrl": "/crmimage/sightseeing/andaman-port-blair-phoenix-harbour.jpg",
    "destinationImageUrl": "/crmimage/covers/andaman-island.jpg"
  },
  {
    "id": 405,
    "title": "Corbyn’s Cove Beach Visit – Port Blair",
    "cityId": 223,
    "cityName": "Port Blair",
    "destinationId": 13,
    "destinationName": "Andaman Island",
    "sequence": 16,
    "estimatedHours": null,
    "startTime": null,
    "createdAt": "2025-11-28 04:41:21",
    "imageUrl": "/crmimage/ChatGPT_Image_Nov_28__2025__04_44_03_AM_1764285263.png",
    "destinationImageUrl": "/crmimage/covers/andaman-island.jpg"
  },
  {
    "id": 685,
    "title": "Guwahati Arrival with Kamakhya & Umananda Temple Visit",
    "cityId": 38,
    "cityName": "Guwahati",
    "destinationId": 45,
    "destinationName": "Assam",
    "sequence": 1,
    "estimatedHours": null,
    "startTime": null,
    "createdAt": "2026-11-12 12:37:05",
    "imageUrl": "/crmimage/sightseeing/kamakhya-temple-guwahati.jpg",
    "destinationImageUrl": "/crmimage/covers/assam.jpg"
  },
  {
    "id": 691,
    "title": "Arrival in Guwahati & Local Sightseeing",
    "cityId": 38,
    "cityName": "Guwahati",
    "destinationId": 45,
    "destinationName": "Assam",
    "sequence": 2,
    "estimatedHours": null,
    "startTime": null,
    "createdAt": "2026-11-12 13:22:55",
    "imageUrl": "/crmimage/sightseeing/guwahati-brahmaputra.jpg",
    "destinationImageUrl": "/crmimage/covers/assam.jpg"
  },
  {
    "id": 686,
    "title": "Hajo Excursion & Kaziranga Transfer via Hathikuli Tea Estate",
    "cityId": 44,
    "cityName": "Kaziranga",
    "destinationId": 45,
    "destinationName": "Assam",
    "sequence": 1,
    "estimatedHours": null,
    "startTime": null,
    "createdAt": "2026-11-12 12:50:21",
    "imageUrl": "/crmimage/sightseeing/assam-tea-estate.jpg",
    "destinationImageUrl": "/crmimage/covers/assam.jpg"
  },
  {
    "id": 687,
    "title": "Kaziranga Jeep Safari – Transfer to Shillong",
    "cityId": 44,
    "cityName": "Kaziranga",
    "destinationId": 45,
    "destinationName": "Assam",
    "sequence": 2,
    "estimatedHours": null,
    "startTime": null,
    "createdAt": "2026-11-12 12:58:21",
    "imageUrl": "/crmimage/sightseeing/kaziranga-rhino-safari.jpg",
    "destinationImageUrl": "/crmimage/covers/assam.jpg"
  },
  {
    "id": 149,
    "title": "Baku Airport Arrival & Hotel Transfer",
    "cityId": 520,
    "cityName": "Baku",
    "destinationId": 11,
    "destinationName": "Azerbaijan",
    "sequence": 1,
    "estimatedHours": 2,
    "startTime": "08:00 AM",
    "createdAt": "2025-10-11 15:26:37",
    "imageUrl": "/crmimage/sightseeing/azerbaijan-baku-airport-arrival.jpg",
    "destinationImageUrl": "/crmimage/Baku_City_1791893334.jpg"
  },
  {
    "id": 151,
    "title": "Gobustan Rock Art Museum & Mud Volcanoes Tour",
    "cityId": 520,
    "cityName": "Baku",
    "destinationId": 11,
    "destinationName": "Azerbaijan",
    "sequence": 2,
    "estimatedHours": 5,
    "startTime": "10:00 AM",
    "createdAt": "2025-10-11 15:26:37",
    "imageUrl": "/crmimage/Gobustan_Rock_Art_Museum_1791892747.jpg",
    "destinationImageUrl": "/crmimage/Baku_City_1791893334.jpg"
  },
  {
    "id": 152,
    "title": "Gabala City Tour",
    "cityId": 520,
    "cityName": "Baku",
    "destinationId": 11,
    "destinationName": "Azerbaijan",
    "sequence": 3,
    "estimatedHours": 12,
    "startTime": "08:00 AM",
    "createdAt": "2025-10-11 15:26:37",
    "imageUrl": "/crmimage/sightseeing/gabala-caucasus.jpg",
    "destinationImageUrl": "/crmimage/Baku_City_1791893334.jpg"
  },
  {
    "id": 153,
    "title": "Ateshgah Fire Temple & Yanar Dag (Fire Mountain) Tour",
    "cityId": 520,
    "cityName": "Baku",
    "destinationId": 11,
    "destinationName": "Azerbaijan",
    "sequence": 4,
    "estimatedHours": 5,
    "startTime": "10:00 AM",
    "createdAt": "2025-10-11 15:26:37",
    "imageUrl": "/crmimage/Ateshgah_Fire_Temple_1791893130.jpg",
    "destinationImageUrl": "/crmimage/Baku_City_1791893334.jpg"
  },
  {
    "id": 150,
    "title": "Hotel Check-Out & Airport Transfer – Departure",
    "cityId": 520,
    "cityName": "Baku",
    "destinationId": 11,
    "destinationName": "Azerbaijan",
    "sequence": 5,
    "estimatedHours": 2,
    "startTime": "02:00 PM",
    "createdAt": "2025-10-11 15:26:37",
    "imageUrl": "/crmimage/sightseeing/azerbaijan-baku-flame-towers-drop.jpg",
    "destinationImageUrl": "/crmimage/Baku_City_1791893334.jpg"
  },
  {
    "id": 176,
    "title": "Baku City Tour – Carpet Museum & Little Venice",
    "cityId": 520,
    "cityName": "Baku",
    "destinationId": 11,
    "destinationName": "Azerbaijan",
    "sequence": 6,
    "estimatedHours": 6,
    "startTime": "09:00 AM",
    "createdAt": "2025-10-11 15:26:37",
    "imageUrl": "/crmimage/Baku_City_1791893334.jpg",
    "destinationImageUrl": "/crmimage/Baku_City_1791893334.jpg"
  },
  {
    "id": 197,
    "title": "Arrival At Airport (Dabolim/Mopa) and Station(Madgaon) and Transfer to North Goa Hotels",
    "cityId": 547,
    "cityName": "Goa",
    "destinationId": 23,
    "destinationName": "Goa",
    "sequence": 1,
    "estimatedHours": 1,
    "startTime": null,
    "createdAt": "2025-10-11 15:26:37",
    "imageUrl": "/crmimage/sightseeing/north-goa-calangute.jpg",
    "destinationImageUrl": "/crmimage/covers/goa.jpg"
  },
  {
    "id": 198,
    "title": "North Goa Sightseeing from North Goa Hotels",
    "cityId": 547,
    "cityName": "Goa",
    "destinationId": 23,
    "destinationName": "Goa",
    "sequence": 2,
    "estimatedHours": 6,
    "startTime": null,
    "createdAt": "2025-10-11 15:26:37",
    "imageUrl": "/crmimage/sightseeing/fort-aguada-goa.jpg",
    "destinationImageUrl": "/crmimage/covers/goa.jpg"
  },
  {
    "id": 199,
    "title": "South Goa Sight Seeing from North Goa Hotels",
    "cityId": 547,
    "cityName": "Goa",
    "destinationId": 23,
    "destinationName": "Goa",
    "sequence": 3,
    "estimatedHours": 6,
    "startTime": null,
    "createdAt": "2025-10-11 15:26:37",
    "imageUrl": "/crmimage/sightseeing/south-goa-palolem.jpg",
    "destinationImageUrl": "/crmimage/covers/goa.jpg"
  },
  {
    "id": 200,
    "title": "Drop from North Goa Hotels to Airport (Dambolim/Mopa)",
    "cityId": 547,
    "cityName": "Goa",
    "destinationId": 23,
    "destinationName": "Goa",
    "sequence": 4,
    "estimatedHours": 1,
    "startTime": null,
    "createdAt": "2025-10-11 15:26:37",
    "imageUrl": "/crmimage/sightseeing/goa-chapora-coast.jpg",
    "destinationImageUrl": "/crmimage/covers/goa.jpg"
  },
  {
    "id": 341,
    "title": "Chandigarh – Manikaran – Manali",
    "cityId": 13,
    "cityName": "Manali",
    "destinationId": 16,
    "destinationName": "Himachal",
    "sequence": 1,
    "estimatedHours": 8,
    "startTime": "08:00 AM",
    "createdAt": "2025-10-27 12:00:11",
    "imageUrl": "/crmimage/sightseeing/manikaran-parvati.jpg",
    "destinationImageUrl": "/crmimage/covers/himachal.jpg"
  },
  {
    "id": 343,
    "title": "Solang Valley & Atal Tunnel Excursion",
    "cityId": 13,
    "cityName": "Manali",
    "destinationId": 16,
    "destinationName": "Himachal",
    "sequence": 3,
    "estimatedHours": 6.99,
    "startTime": "09:00 AM",
    "createdAt": "2025-10-27 12:07:40",
    "imageUrl": "/crmimage/sightseeing/atal-tunnel-solang.jpg",
    "destinationImageUrl": "/crmimage/covers/himachal.jpg"
  },
  {
    "id": 694,
    "title": "Chandigarh to Manali Transfer & Arrival",
    "cityId": 13,
    "cityName": "Manali",
    "destinationId": 16,
    "destinationName": "Himachal",
    "sequence": 4,
    "estimatedHours": null,
    "startTime": null,
    "createdAt": "2026-11-12 15:16:09",
    "imageUrl": "/crmimage/sightseeing/manali-beas-river.jpg",
    "destinationImageUrl": "/crmimage/covers/himachal.jpg"
  },
  {
    "id": 695,
    "title": "Manali Local Sightseeing Tour",
    "cityId": 13,
    "cityName": "Manali",
    "destinationId": 16,
    "destinationName": "Himachal",
    "sequence": 5,
    "estimatedHours": null,
    "startTime": null,
    "createdAt": "2026-11-12 15:19:12",
    "imageUrl": "/crmimage/sightseeing/hadimba-temple-manali.jpg",
    "destinationImageUrl": "/crmimage/covers/himachal.jpg"
  },
  {
    "id": 696,
    "title": "Solang Valley Excursion",
    "cityId": 13,
    "cityName": "Manali",
    "destinationId": 16,
    "destinationName": "Himachal",
    "sequence": 6,
    "estimatedHours": null,
    "startTime": null,
    "createdAt": "2026-11-12 15:20:48",
    "imageUrl": "/crmimage/sightseeing/solang-valley-manali.jpg",
    "destinationImageUrl": "/crmimage/covers/himachal.jpg"
  },
  {
    "id": 697,
    "title": "Kullu Valley & Manikaran Excursion",
    "cityId": 13,
    "cityName": "Manali",
    "destinationId": 16,
    "destinationName": "Himachal",
    "sequence": 7,
    "estimatedHours": null,
    "startTime": null,
    "createdAt": "2026-11-12 15:22:51",
    "imageUrl": "/crmimage/sightseeing/kullu-valley-himachal.jpg",
    "destinationImageUrl": "/crmimage/covers/himachal.jpg"
  },
  {
    "id": 698,
    "title": "Manali to Chandigarh Departure",
    "cityId": 13,
    "cityName": "Manali",
    "destinationId": 16,
    "destinationName": "Himachal",
    "sequence": 8,
    "estimatedHours": null,
    "startTime": null,
    "createdAt": "2026-11-12 15:24:36",
    "imageUrl": "/crmimage/sightseeing/manali-himalayan-peaks.jpg",
    "destinationImageUrl": "/crmimage/covers/himachal.jpg"
  },
  {
    "id": 699,
    "title": "Chandigarh to Manikaran & Manali Transfer",
    "cityId": 13,
    "cityName": "Manali",
    "destinationId": 16,
    "destinationName": "Himachal",
    "sequence": 9,
    "estimatedHours": null,
    "startTime": null,
    "createdAt": "2026-11-12 15:49:20",
    "imageUrl": "/crmimage/sightseeing/kasol-parvati-river.jpg",
    "destinationImageUrl": "/crmimage/covers/himachal.jpg"
  },
  {
    "id": 701,
    "title": "Manali to Shimla via Kullu",
    "cityId": 13,
    "cityName": "Manali",
    "destinationId": 16,
    "destinationName": "Himachal",
    "sequence": 11,
    "estimatedHours": null,
    "startTime": null,
    "createdAt": "2026-11-12 15:52:47",
    "imageUrl": "/crmimage/sightseeing/shimla-pine-hills.jpg",
    "destinationImageUrl": "/crmimage/covers/himachal.jpg"
  },
  {
    "id": 702,
    "title": "Kufri Excursion & Shimla Local Sightseeing",
    "cityId": 12,
    "cityName": "Shimla",
    "destinationId": 16,
    "destinationName": "Himachal",
    "sequence": 1,
    "estimatedHours": null,
    "startTime": null,
    "createdAt": "2026-11-12 15:54:48",
    "imageUrl": "/crmimage/sightseeing/shimla-kufri-ridge.jpg",
    "destinationImageUrl": "/crmimage/covers/himachal.jpg"
  },
  {
    "id": 703,
    "title": "Shimla to Chandigarh Departure",
    "cityId": 12,
    "cityName": "Shimla",
    "destinationId": 16,
    "destinationName": "Himachal",
    "sequence": 2,
    "estimatedHours": null,
    "startTime": null,
    "createdAt": "2026-11-12 15:56:22",
    "imageUrl": "/crmimage/sightseeing/shimla-chandigarh-view.jpg",
    "destinationImageUrl": "/crmimage/covers/himachal.jpg"
  },
  {
    "id": 259,
    "title": "Hong Kong Airport to Hotel Transfers",
    "cityId": 550,
    "cityName": "Hong Kong",
    "destinationId": 20,
    "destinationName": "Hong Kong",
    "sequence": 1,
    "estimatedHours": 2,
    "startTime": "10:00 AM",
    "createdAt": "2025-10-11 15:26:37",
    "imageUrl": "/crmimage/sightseeing/hk-international-airport-transfer.jpg",
    "destinationImageUrl": "/crmimage/covers/hong-kong.jpg"
  },
  {
    "id": 260,
    "title": "Hong Kong City Tour – Victoria Peak, Peak Tram & Star Ferry",
    "cityId": 550,
    "cityName": "Hong Kong",
    "destinationId": 20,
    "destinationName": "Hong Kong",
    "sequence": 2,
    "estimatedHours": 5,
    "startTime": "09:30 AM",
    "createdAt": "2025-10-11 15:26:37",
    "imageUrl": "/crmimage/sightseeing/hong-kong-victoria-peak.jpg",
    "destinationImageUrl": "/crmimage/covers/hong-kong.jpg"
  },
  {
    "id": 262,
    "title": "Disneyland Full day Tour",
    "cityId": 550,
    "cityName": "Hong Kong",
    "destinationId": 20,
    "destinationName": "Hong Kong",
    "sequence": 3,
    "estimatedHours": 8,
    "startTime": "09:30 AM",
    "createdAt": "2025-10-11 15:26:37",
    "imageUrl": "/crmimage/Hong_Kong_Disneyland_1764731181.png",
    "destinationImageUrl": "/crmimage/covers/hong-kong.jpg"
  },
  {
    "id": 261,
    "title": "Ngong Ping 360 Cable Car & Ngong Ping Village Tour",
    "cityId": 550,
    "cityName": "Hong Kong",
    "destinationId": 20,
    "destinationName": "Hong Kong",
    "sequence": 4,
    "estimatedHours": 5,
    "startTime": "09:30 AM",
    "createdAt": "2025-10-11 15:26:37",
    "imageUrl": "/crmimage/sightseeing/ngong-ping-big-buddha.jpg",
    "destinationImageUrl": "/crmimage/covers/hong-kong.jpg"
  },
  {
    "id": 263,
    "title": "Shenzhen City Tour from Hong Kong",
    "cityId": 550,
    "cityName": "Hong Kong",
    "destinationId": 20,
    "destinationName": "Hong Kong",
    "sequence": 5,
    "estimatedHours": 10,
    "startTime": "09:00 AM",
    "createdAt": "2025-10-11 15:26:37",
    "imageUrl": "/crmimage/Shenzhen_City_1791894154.jpg",
    "destinationImageUrl": "/crmimage/covers/hong-kong.jpg"
  },
  {
    "id": 264,
    "title": "Ocean Park Tour",
    "cityId": 550,
    "cityName": "Hong Kong",
    "destinationId": 20,
    "destinationName": "Hong Kong",
    "sequence": 6,
    "estimatedHours": 7,
    "startTime": "09:00 AM",
    "createdAt": "2025-10-11 15:26:37",
    "imageUrl": "/crmimage/Ocean_Park_Tour_1791894240.jpg",
    "destinationImageUrl": "/crmimage/covers/hong-kong.jpg"
  },
  {
    "id": 265,
    "title": "Wild Life Park Shenzhen Tour",
    "cityId": 550,
    "cityName": "Hong Kong",
    "destinationId": 20,
    "destinationName": "Hong Kong",
    "sequence": 7,
    "estimatedHours": 8,
    "startTime": "09:00 AM",
    "createdAt": "2025-10-11 15:26:37",
    "imageUrl": "/crmimage/Wild_Life_Park_Shenzhen_1791894346.jpg",
    "destinationImageUrl": "/crmimage/covers/hong-kong.jpg"
  },
  {
    "id": 266,
    "title": "Legoland Tour - Private Transfer With Ticket",
    "cityId": 550,
    "cityName": "Hong Kong",
    "destinationId": 20,
    "destinationName": "Hong Kong",
    "sequence": 8,
    "estimatedHours": 8,
    "startTime": "09:30 AM",
    "createdAt": "2025-10-11 15:26:37",
    "imageUrl": "/crmimage/sightseeing/hong-kong-theme-park.jpg",
    "destinationImageUrl": "/crmimage/covers/hong-kong.jpg"
  },
  {
    "id": 267,
    "title": "Hong Kong City Tour with Peak Tram & Symphony of Lights",
    "cityId": 550,
    "cityName": "Hong Kong",
    "destinationId": 20,
    "destinationName": "Hong Kong",
    "sequence": 9,
    "estimatedHours": 5,
    "startTime": "04:00 PM",
    "createdAt": "2025-10-11 15:26:37",
    "imageUrl": "/crmimage/sightseeing/symphony-of-lights-hk.jpg",
    "destinationImageUrl": "/crmimage/covers/hong-kong.jpg"
  },
  {
    "id": 415,
    "title": "Macau to Hong Kong Ferry Transfer",
    "cityId": 550,
    "cityName": "Hong Kong",
    "destinationId": 20,
    "destinationName": "Hong Kong",
    "sequence": 10,
    "estimatedHours": null,
    "startTime": null,
    "createdAt": "2025-12-03 11:41:23",
    "imageUrl": "/crmimage/sightseeing/hk-macau-turbojet-ferry.jpg",
    "destinationImageUrl": "/crmimage/covers/hong-kong.jpg"
  },
  {
    "id": 416,
    "title": "Arrive Hong Kong Ferry Terminal -Private transfer to hotel",
    "cityId": 550,
    "cityName": "Hong Kong",
    "destinationId": 20,
    "destinationName": "Hong Kong",
    "sequence": 11,
    "estimatedHours": null,
    "startTime": null,
    "createdAt": "2025-12-03 11:42:29",
    "imageUrl": "/crmimage/sightseeing/hk-central-ferry-pier.jpg",
    "destinationImageUrl": "/crmimage/covers/hong-kong.jpg"
  },
  {
    "id": 414,
    "title": "Hong Kong Airport Arrival & Direct Transfer to Macau",
    "cityId": 551,
    "cityName": "Macau",
    "destinationId": 20,
    "destinationName": "Hong Kong",
    "sequence": 1,
    "estimatedHours": null,
    "startTime": null,
    "createdAt": "2025-12-03 11:35:23",
    "imageUrl": "/crmimage/sightseeing/hk-macau-zhuhai-bridge.jpg",
    "destinationImageUrl": "/crmimage/covers/hong-kong.jpg"
  },
  {
    "id": 268,
    "title": "Hong Kong to Macau Ferry Transfer & Hotel Drop-Off",
    "cityId": 551,
    "cityName": "Macau",
    "destinationId": 20,
    "destinationName": "Hong Kong",
    "sequence": 2,
    "estimatedHours": 4,
    "startTime": "09:30 AM",
    "createdAt": "2025-10-11 15:26:37",
    "imageUrl": "/crmimage/sightseeing/macau-outer-harbour-ferry.jpg",
    "destinationImageUrl": "/crmimage/covers/hong-kong.jpg"
  },
  {
    "id": 269,
    "title": "Macau Evening City Tour",
    "cityId": 551,
    "cityName": "Macau",
    "destinationId": 20,
    "destinationName": "Hong Kong",
    "sequence": 3,
    "estimatedHours": 5,
    "startTime": "05:00 PM",
    "createdAt": "2025-10-11 15:26:37",
    "imageUrl": "/crmimage/sightseeing/macau-cotai-evening.jpg",
    "destinationImageUrl": "/crmimage/covers/hong-kong.jpg"
  },
  {
    "id": 271,
    "title": "Macau to Hong Kong Ferry Transfer & Airport Drop-off",
    "cityId": 551,
    "cityName": "Macau",
    "destinationId": 20,
    "destinationName": "Hong Kong",
    "sequence": 4,
    "estimatedHours": 4,
    "startTime": "11:00 AM",
    "createdAt": "2025-10-11 15:26:37",
    "imageUrl": "/crmimage/sightseeing/macau-airport-departure-bridge.jpg",
    "destinationImageUrl": "/crmimage/covers/hong-kong.jpg"
  },
  {
    "id": 270,
    "title": "Macau Sightseeing Tour",
    "cityId": 551,
    "cityName": "Macau",
    "destinationId": 20,
    "destinationName": "Hong Kong",
    "sequence": 5,
    "estimatedHours": 5,
    "startTime": "10:00 AM",
    "createdAt": "2025-10-11 15:26:37",
    "imageUrl": "/crmimage/sightseeing/macau-ruins-st-paul.jpg",
    "destinationImageUrl": "/crmimage/covers/hong-kong.jpg"
  },
  {
    "id": 1,
    "title": "Bali Airport Arrival and Hotel Transfer",
    "cityId": 6,
    "cityName": "Bali",
    "destinationId": 2,
    "destinationName": "Indonesia",
    "sequence": 1,
    "estimatedHours": 1,
    "startTime": null,
    "createdAt": "2025-10-11 15:26:37",
    "imageUrl": "/crmimage/sightseeing/bali-ngurah-rai-airport-arrival.jpg",
    "destinationImageUrl": "/crmimage/covers/indonesia.jpg"
  },
  {
    "id": 76,
    "title": "Garuda Wisnu Kencana Cultural Park Tour",
    "cityId": 6,
    "cityName": "Bali",
    "destinationId": 2,
    "destinationName": "Indonesia",
    "sequence": 2,
    "estimatedHours": 3,
    "startTime": "09:00 AM",
    "createdAt": "2025-10-11 15:26:37",
    "imageUrl": "/crmimage/Garuda_Wisnu_Kencana__GWK__Cultural_1765600137.png",
    "destinationImageUrl": "/crmimage/covers/indonesia.jpg"
  },
  {
    "id": 23,
    "title": "Nusa Penida West Island Tour",
    "cityId": 6,
    "cityName": "Bali",
    "destinationId": 2,
    "destinationName": "Indonesia",
    "sequence": 3,
    "estimatedHours": 8,
    "startTime": "09:00 AM",
    "createdAt": "2025-10-11 15:26:37",
    "imageUrl": "/crmimage/Nusa_1765600862.png",
    "destinationImageUrl": "/crmimage/covers/indonesia.jpg"
  },
  {
    "id": 73,
    "title": "ATV Ride",
    "cityId": 6,
    "cityName": "Bali",
    "destinationId": 2,
    "destinationName": "Indonesia",
    "sequence": 4,
    "estimatedHours": 3,
    "startTime": "11:00 AM",
    "createdAt": "2025-10-11 15:26:37",
    "imageUrl": "/crmimage/sightseeing/bali-atv-adventure.jpg",
    "destinationImageUrl": "/crmimage/covers/indonesia.jpg"
  },
  {
    "id": 24,
    "title": "Tanah Lot Temple Tour",
    "cityId": 6,
    "cityName": "Bali",
    "destinationId": 2,
    "destinationName": "Indonesia",
    "sequence": 5,
    "estimatedHours": 4,
    "startTime": "10:00 AM",
    "createdAt": "2025-10-11 15:26:37",
    "imageUrl": "/crmimage/Tanah_Lot_Temple_Tour_sun_set_1765599966.png",
    "destinationImageUrl": "/crmimage/covers/indonesia.jpg"
  },
  {
    "id": 4,
    "title": "Bali Swing – Aloha",
    "cityId": 6,
    "cityName": "Bali",
    "destinationId": 2,
    "destinationName": "Indonesia",
    "sequence": 6,
    "estimatedHours": 3,
    "startTime": "10:00 AM",
    "createdAt": "2025-10-11 15:26:37",
    "imageUrl": "/crmimage/sightseeing/bali-swing-tegalalang.jpg",
    "destinationImageUrl": "/crmimage/covers/indonesia.jpg"
  },
  {
    "id": 383,
    "title": "Bali Jungle Swing",
    "cityId": 6,
    "cityName": "Bali",
    "destinationId": 2,
    "destinationName": "Indonesia",
    "sequence": 9,
    "estimatedHours": 4.01,
    "startTime": "06:39 AM",
    "createdAt": "2025-11-18 03:37:58",
    "imageUrl": "/crmimage/sightseeing/bali-jungle-swing.jpg",
    "destinationImageUrl": "/crmimage/covers/indonesia.jpg"
  },
  {
    "id": 62,
    "title": "Uluwatu Temple",
    "cityId": 6,
    "cityName": "Bali",
    "destinationId": 2,
    "destinationName": "Indonesia",
    "sequence": 10,
    "estimatedHours": 4,
    "startTime": "09:00 AM",
    "createdAt": "2025-10-11 15:26:37",
    "imageUrl": "/crmimage/sightseeing/uluwatu-temple-bali.jpg",
    "destinationImageUrl": "/crmimage/covers/indonesia.jpg"
  },
  {
    "id": 141,
    "title": "Kecak dance",
    "cityId": 6,
    "cityName": "Bali",
    "destinationId": 2,
    "destinationName": "Indonesia",
    "sequence": 11,
    "estimatedHours": 1,
    "startTime": "06:00 PM",
    "createdAt": "2025-10-11 15:26:37",
    "imageUrl": "/crmimage/sightseeing/bali-kecak-dance.jpg",
    "destinationImageUrl": "/crmimage/covers/indonesia.jpg"
  },
  {
    "id": 650,
    "title": "Bali River Rafting",
    "cityId": 6,
    "cityName": "Bali",
    "destinationId": 2,
    "destinationName": "Indonesia",
    "sequence": 12,
    "estimatedHours": null,
    "startTime": null,
    "createdAt": "2026-08-04 13:43:08",
    "imageUrl": "/crmimage/sightseeing/bali-ayung-rafting.jpg",
    "destinationImageUrl": "/crmimage/covers/indonesia.jpg"
  },
  {
    "id": 115,
    "title": "Tukad Cepung Waterfall",
    "cityId": 6,
    "cityName": "Bali",
    "destinationId": 2,
    "destinationName": "Indonesia",
    "sequence": 13,
    "estimatedHours": 6,
    "startTime": "09:00 AM",
    "createdAt": "2025-10-11 15:26:37",
    "imageUrl": "/crmimage/sightseeing/bali-tukad-cepung.jpg",
    "destinationImageUrl": "/crmimage/covers/indonesia.jpg"
  },
  {
    "id": 27,
    "title": "Bali Water Sports Package",
    "cityId": 6,
    "cityName": "Bali",
    "destinationId": 2,
    "destinationName": "Indonesia",
    "sequence": 14,
    "estimatedHours": 6,
    "startTime": "10:00 AM",
    "createdAt": "2025-10-11 15:26:37",
    "imageUrl": "/crmimage/Water_Sports_1765599646.png",
    "destinationImageUrl": "/crmimage/covers/indonesia.jpg"
  },
  {
    "id": 75,
    "title": "Lempuyang Temple & Tirta Gangga Full-Day Tour",
    "cityId": 6,
    "cityName": "Bali",
    "destinationId": 2,
    "destinationName": "Indonesia",
    "sequence": 15,
    "estimatedHours": 6,
    "startTime": "09:00 AM",
    "createdAt": "2025-10-11 15:26:37",
    "imageUrl": "/crmimage/sightseeing/lempuyang-temple-bali.jpg",
    "destinationImageUrl": "/crmimage/covers/indonesia.jpg"
  },
  {
    "id": 331,
    "title": "Bali Temple Tour – Ulun Danu Bratan Handara Gate & Tanah Lot",
    "cityId": 6,
    "cityName": "Bali",
    "destinationId": 2,
    "destinationName": "Indonesia",
    "sequence": 16,
    "estimatedHours": 6,
    "startTime": "09:29 AM",
    "createdAt": "2025-10-14 13:46:58",
    "imageUrl": "/crmimage/sightseeing/ulun-danu-bratan-bali.jpg",
    "destinationImageUrl": "/crmimage/covers/indonesia.jpg"
  },
  {
    "id": 2,
    "title": "Kintamani Volcano Tour",
    "cityId": 6,
    "cityName": "Bali",
    "destinationId": 2,
    "destinationName": "Indonesia",
    "sequence": 17,
    "estimatedHours": 10,
    "startTime": "08:00 AM",
    "createdAt": "2025-10-11 15:26:37",
    "imageUrl": "/crmimage/2da8d4bf-7020-47f3-80f5-5fd3f242adad_1765599277.png",
    "destinationImageUrl": "/crmimage/covers/indonesia.jpg"
  },
  {
    "id": 74,
    "title": "Bali Zoo",
    "cityId": 6,
    "cityName": "Bali",
    "destinationId": 2,
    "destinationName": "Indonesia",
    "sequence": 18,
    "estimatedHours": 3,
    "startTime": "09:00 AM",
    "createdAt": "2025-10-11 15:26:37",
    "imageUrl": "/crmimage/sightseeing/bali-zoo-elephants.jpg",
    "destinationImageUrl": "/crmimage/covers/indonesia.jpg"
  },
  {
    "id": 44,
    "title": "Internal Hotel Transfer",
    "cityId": 6,
    "cityName": "Bali",
    "destinationId": 2,
    "destinationName": "Indonesia",
    "sequence": 19,
    "estimatedHours": 1,
    "startTime": "09:00 AM",
    "createdAt": "2025-10-11 15:26:37",
    "imageUrl": "/crmimage/sightseeing/bali-ubud-scenic-hotel-transfer.jpg",
    "destinationImageUrl": "/crmimage/covers/indonesia.jpg"
  },
  {
    "id": 65,
    "title": "Candle Light Dinner",
    "cityId": 6,
    "cityName": "Bali",
    "destinationId": 2,
    "destinationName": "Indonesia",
    "sequence": 21,
    "estimatedHours": 3,
    "startTime": "06:00 PM",
    "createdAt": "2025-10-11 15:26:37",
    "imageUrl": "/crmimage/sightseeing/bali-candlelight-dinner.jpg",
    "destinationImageUrl": "/crmimage/covers/indonesia.jpg"
  },
  {
    "id": 332,
    "title": "Tirta Gangga",
    "cityId": 6,
    "cityName": "Bali",
    "destinationId": 2,
    "destinationName": "Indonesia",
    "sequence": 22,
    "estimatedHours": 1,
    "startTime": "03:30 PM",
    "createdAt": "2025-10-14 14:17:24",
    "imageUrl": "/crmimage/sightseeing/tirta-gangga-bali.jpg",
    "destinationImageUrl": "/crmimage/covers/indonesia.jpg"
  },
  {
    "id": 648,
    "title": "Finns Beach Club Visit",
    "cityId": 6,
    "cityName": "Bali",
    "destinationId": 2,
    "destinationName": "Indonesia",
    "sequence": 23,
    "estimatedHours": 2.5,
    "startTime": "09:00 PM",
    "createdAt": "2026-08-04 13:37:05",
    "imageUrl": "/crmimage/sightseeing/bali-canggu-beach-club.jpg",
    "destinationImageUrl": "/crmimage/covers/indonesia.jpg"
  },
  {
    "id": 628,
    "title": "Tirta Empul",
    "cityId": 6,
    "cityName": "Bali",
    "destinationId": 2,
    "destinationName": "Indonesia",
    "sequence": 24,
    "estimatedHours": null,
    "startTime": null,
    "createdAt": "2026-07-08 17:03:25",
    "imageUrl": "/crmimage/sightseeing/tirta-empul-bali.jpg",
    "destinationImageUrl": "/crmimage/covers/indonesia.jpg"
  },
  {
    "id": 63,
    "title": "Pandwa Dreamland Patang Beach",
    "cityId": 6,
    "cityName": "Bali",
    "destinationId": 2,
    "destinationName": "Indonesia",
    "sequence": 26,
    "estimatedHours": 2,
    "startTime": null,
    "createdAt": "2025-10-11 15:26:37",
    "imageUrl": "/crmimage/sightseeing/pandawa-beach-bali.jpg",
    "destinationImageUrl": "/crmimage/covers/indonesia.jpg"
  },
  {
    "id": 3,
    "title": "Bedugul Highland Tour",
    "cityId": 6,
    "cityName": "Bali",
    "destinationId": 2,
    "destinationName": "Indonesia",
    "sequence": 30,
    "estimatedHours": 10,
    "startTime": "09:00 AM",
    "createdAt": "2025-10-11 15:26:37",
    "imageUrl": "/crmimage/sightseeing/bali-bedugul-lake-highlands.jpg",
    "destinationImageUrl": "/crmimage/covers/indonesia.jpg"
  },
  {
    "id": 66,
    "title": "Pirate-Themed Dinner Cruise with Live Entertainment",
    "cityId": 6,
    "cityName": "Bali",
    "destinationId": 2,
    "destinationName": "Indonesia",
    "sequence": 31,
    "estimatedHours": 5,
    "startTime": "06:00 PM",
    "createdAt": "2025-10-11 15:26:37",
    "imageUrl": "/crmimage/sightseeing/bali-sunset-cruise.jpg",
    "destinationImageUrl": "/crmimage/covers/indonesia.jpg"
  },
  {
    "id": 28,
    "title": "Alas Harum Bali – Rice Terrace & Swing Experience",
    "cityId": 6,
    "cityName": "Bali",
    "destinationId": 2,
    "destinationName": "Indonesia",
    "sequence": 32,
    "estimatedHours": 1,
    "startTime": "09:00 AM",
    "createdAt": "2025-10-11 15:26:37",
    "imageUrl": "/crmimage/sightseeing/alas-harum-rice-terrace.jpg",
    "destinationImageUrl": "/crmimage/covers/indonesia.jpg"
  },
  {
    "id": 29,
    "title": "Romantic Beachfront Candlelight Dinner",
    "cityId": 6,
    "cityName": "Bali",
    "destinationId": 2,
    "destinationName": "Indonesia",
    "sequence": 33,
    "estimatedHours": 3,
    "startTime": "06:00 PM",
    "createdAt": "2025-10-11 15:26:37",
    "imageUrl": "/crmimage/sightseeing/jimbaran-beach-dinner.jpg",
    "destinationImageUrl": "/crmimage/covers/indonesia.jpg"
  },
  {
    "id": 26,
    "title": "Mount Batur Sunrise Trekking Experience",
    "cityId": 6,
    "cityName": "Bali",
    "destinationId": 2,
    "destinationName": "Indonesia",
    "sequence": 36,
    "estimatedHours": 6,
    "startTime": "02:30 AM",
    "createdAt": "2025-10-11 15:26:37",
    "imageUrl": "/crmimage/sightseeing/mount-batur-sunrise.jpg",
    "destinationImageUrl": "/crmimage/covers/indonesia.jpg"
  },
  {
    "id": 64,
    "title": "Lahangan Sweet Viewpoint – Mount Agung Scenic Tour",
    "cityId": 6,
    "cityName": "Bali",
    "destinationId": 2,
    "destinationName": "Indonesia",
    "sequence": 37,
    "estimatedHours": 2,
    "startTime": "10:00 AM",
    "createdAt": "2025-10-11 15:26:37",
    "imageUrl": "/crmimage/sightseeing/mount-agung-bali.jpg",
    "destinationImageUrl": "/crmimage/covers/indonesia.jpg"
  },
  {
    "id": 202,
    "title": "Ubud Village & Traditional Market Tour",
    "cityId": 6,
    "cityName": "Bali",
    "destinationId": 2,
    "destinationName": "Indonesia",
    "sequence": 39,
    "estimatedHours": 5,
    "startTime": "09:00 AM",
    "createdAt": "2025-10-11 15:26:37",
    "imageUrl": "/crmimage/sightseeing/ubud-royal-palace.jpg",
    "destinationImageUrl": "/crmimage/covers/indonesia.jpg"
  },
  {
    "id": 215,
    "title": "Bali Safari",
    "cityId": 6,
    "cityName": "Bali",
    "destinationId": 2,
    "destinationName": "Indonesia",
    "sequence": 40,
    "estimatedHours": 6,
    "startTime": "10:00 AM",
    "createdAt": "2025-10-11 15:26:37",
    "imageUrl": "/crmimage/sightseeing/bali-safari-marine.jpg",
    "destinationImageUrl": "/crmimage/covers/indonesia.jpg"
  },
  {
    "id": 305,
    "title": "Traditional Balinese Massage",
    "cityId": 6,
    "cityName": "Bali",
    "destinationId": 2,
    "destinationName": "Indonesia",
    "sequence": 42,
    "estimatedHours": 2,
    "startTime": "10:00 AM",
    "createdAt": "2025-10-11 15:26:37",
    "imageUrl": "/crmimage/sightseeing/balinese-massage-spa.jpg",
    "destinationImageUrl": "/crmimage/covers/indonesia.jpg"
  },
  {
    "id": 388,
    "title": "Cidomo transfer",
    "cityId": 6,
    "cityName": "Bali",
    "destinationId": 2,
    "destinationName": "Indonesia",
    "sequence": 43,
    "estimatedHours": 2,
    "startTime": "10:00 AM",
    "createdAt": "2025-11-20 08:15:34",
    "imageUrl": "/crmimage/Cidomo_transfer_pc_1793692191.png",
    "destinationImageUrl": "/crmimage/covers/indonesia.jpg"
  },
  {
    "id": 649,
    "title": "Traditional Balinese Spa & Wellness Experience",
    "cityId": 6,
    "cityName": "Bali",
    "destinationId": 2,
    "destinationName": "Indonesia",
    "sequence": 44,
    "estimatedHours": null,
    "startTime": null,
    "createdAt": "2026-08-04 13:37:54",
    "imageUrl": "/crmimage/sightseeing/bali-wellness-retreat.jpg",
    "destinationImageUrl": "/crmimage/covers/indonesia.jpg"
  },
  {
    "id": 5,
    "title": "Drop to Airport from Hotel",
    "cityId": 6,
    "cityName": "Bali",
    "destinationId": 2,
    "destinationName": "Indonesia",
    "sequence": 45,
    "estimatedHours": 1,
    "startTime": null,
    "createdAt": "2025-10-11 15:26:37",
    "imageUrl": "/crmimage/sightseeing/bali-sunset-coastal-departure.jpg",
    "destinationImageUrl": "/crmimage/covers/indonesia.jpg"
  },
  {
    "id": 655,
    "title": "Diamond Beach Visit & Transfer to Ubud",
    "cityId": 6,
    "cityName": "Bali",
    "destinationId": 2,
    "destinationName": "Indonesia",
    "sequence": 46,
    "estimatedHours": null,
    "startTime": null,
    "createdAt": "2026-09-07 13:53:11",
    "imageUrl": "/crmimage/sightseeing/diamond-beach-nusa-penida.jpg",
    "destinationImageUrl": "/crmimage/covers/indonesia.jpg"
  },
  {
    "id": 272,
    "title": "Airport/Hotel to Coorg drive (3 hrs.)",
    "cityId": 106,
    "cityName": "Coorg",
    "destinationId": 21,
    "destinationName": "Karnataka",
    "sequence": 1,
    "estimatedHours": 3,
    "startTime": "10:00 AM",
    "createdAt": "2025-10-11 15:26:37",
    "imageUrl": "/crmimage/sightseeing/coorg-coffee-estates.jpg",
    "destinationImageUrl": "/crmimage/covers/karnataka.jpg"
  },
  {
    "id": 273,
    "title": "Coorg Full-Day Sightseeing Tour",
    "cityId": 106,
    "cityName": "Coorg",
    "destinationId": 21,
    "destinationName": "Karnataka",
    "sequence": 2,
    "estimatedHours": 5,
    "startTime": "10:00 AM",
    "createdAt": "2025-10-11 15:26:37",
    "imageUrl": "/crmimage/sightseeing/coorg-rajas-seat.jpg",
    "destinationImageUrl": "/crmimage/covers/karnataka.jpg"
  },
  {
    "id": 274,
    "title": "Coorg Local Sightseeing - Iruppu Falls – Nagarhole National Park",
    "cityId": 106,
    "cityName": "Coorg",
    "destinationId": 21,
    "destinationName": "Karnataka",
    "sequence": 3,
    "estimatedHours": 6,
    "startTime": "10:00 AM",
    "createdAt": "2025-10-11 15:26:37",
    "imageUrl": "/crmimage/sightseeing/iruppu-falls-coorg.jpg",
    "destinationImageUrl": "/crmimage/covers/karnataka.jpg"
  },
  {
    "id": 275,
    "title": "Coorg Sightseeing - Dubare Elephant Camp, Nisargadhama & Namdroling Monastery",
    "cityId": 106,
    "cityName": "Coorg",
    "destinationId": 21,
    "destinationName": "Karnataka",
    "sequence": 4,
    "estimatedHours": 5,
    "startTime": "10:00 AM",
    "createdAt": "2025-10-11 15:26:37",
    "imageUrl": "/crmimage/sightseeing/namdroling-monastery-coorg.jpg",
    "destinationImageUrl": "/crmimage/covers/karnataka.jpg"
  },
  {
    "id": 666,
    "title": "Mysore Full Day tour",
    "cityId": 103,
    "cityName": "Mysuru",
    "destinationId": 21,
    "destinationName": "Karnataka",
    "sequence": 1,
    "estimatedHours": null,
    "startTime": null,
    "createdAt": "2026-10-19 12:08:06",
    "imageUrl": "/crmimage/sightseeing/mysore-palace-karnataka.jpg",
    "destinationImageUrl": "/crmimage/covers/karnataka.jpg"
  },
  {
    "id": 162,
    "title": "Srinagar to Gulmarg Transfer",
    "cityId": 233,
    "cityName": "Gulmarg",
    "destinationId": 18,
    "destinationName": "Kashmir",
    "sequence": 1,
    "estimatedHours": null,
    "startTime": "09:00 AM",
    "createdAt": "2025-10-11 15:26:37",
    "imageUrl": "/crmimage/sightseeing/srinagar-gulmarg-pine-road.jpg",
    "destinationImageUrl": "/crmimage/covers/kashmir.jpg"
  },
  {
    "id": 235,
    "title": "Gulmarg Local Sightseeing",
    "cityId": 233,
    "cityName": "Gulmarg",
    "destinationId": 18,
    "destinationName": "Kashmir",
    "sequence": 2,
    "estimatedHours": 5,
    "startTime": "10:00 AM",
    "createdAt": "2025-10-11 15:26:37",
    "imageUrl": "/crmimage/sightseeing/gulmarg-snow-meadows.jpg",
    "destinationImageUrl": "/crmimage/covers/kashmir.jpg"
  },
  {
    "id": 610,
    "title": "Gulmarg to Srinagar Transfer",
    "cityId": 233,
    "cityName": "Gulmarg",
    "destinationId": 18,
    "destinationName": "Kashmir",
    "sequence": 3,
    "estimatedHours": 1,
    "startTime": "10:00 AM",
    "createdAt": "2026-05-08 16:18:54",
    "imageUrl": "/crmimage/sightseeing/kashmir-chinar-autumn.jpg",
    "destinationImageUrl": "/crmimage/covers/kashmir.jpg"
  },
  {
    "id": 705,
    "title": "Srinagar to Pahalgam Transfer",
    "cityId": 234,
    "cityName": "Pahalgam",
    "destinationId": 18,
    "destinationName": "Kashmir",
    "sequence": 2,
    "estimatedHours": 2,
    "startTime": "09:00 AM",
    "createdAt": "2026-11-12 23:07:29",
    "imageUrl": "/crmimage/sightseeing/srinagar-pahalgam-lidder.jpg",
    "destinationImageUrl": "/crmimage/covers/kashmir.jpg"
  },
  {
    "id": 161,
    "title": "Pahalgam Local Sightseeing",
    "cityId": 234,
    "cityName": "Pahalgam",
    "destinationId": 18,
    "destinationName": "Kashmir",
    "sequence": 3,
    "estimatedHours": null,
    "startTime": "08:00 AM",
    "createdAt": "2025-10-11 15:26:37",
    "imageUrl": "/crmimage/Betaab_Valley__Aru_Valley__and_Chandanwari_1794501177.png",
    "destinationImageUrl": "/crmimage/covers/kashmir.jpg"
  },
  {
    "id": 160,
    "title": "Pahalgam to Srinagar Transfer",
    "cityId": 234,
    "cityName": "Pahalgam",
    "destinationId": 18,
    "destinationName": "Kashmir",
    "sequence": 4,
    "estimatedHours": null,
    "startTime": "08:00 AM",
    "createdAt": "2025-10-11 15:26:37",
    "imageUrl": "/crmimage/sightseeing/pahalgam-srinagar-valley.jpg",
    "destinationImageUrl": "/crmimage/covers/kashmir.jpg"
  },
  {
    "id": 704,
    "title": "Departure from Pahalgam to Srinagar Airport Transfer",
    "cityId": 234,
    "cityName": "Pahalgam",
    "destinationId": 18,
    "destinationName": "Kashmir",
    "sequence": 5,
    "estimatedHours": null,
    "startTime": null,
    "createdAt": "2026-11-12 18:26:27",
    "imageUrl": "/crmimage/sightseeing/pahalgam-mountain-river.jpg",
    "destinationImageUrl": "/crmimage/covers/kashmir.jpg"
  },
  {
    "id": 159,
    "title": "Srinagar Airport Arrival & Hotel Transfer",
    "cityId": 231,
    "cityName": "Srinagar",
    "destinationId": 18,
    "destinationName": "Kashmir",
    "sequence": 1,
    "estimatedHours": null,
    "startTime": "08:00 AM",
    "createdAt": "2025-10-11 15:26:37",
    "imageUrl": "/crmimage/sightseeing/srinagar-dal-lake-shikara.jpg",
    "destinationImageUrl": "/crmimage/covers/kashmir.jpg"
  },
  {
    "id": 237,
    "title": "Srinagar local sightseeing",
    "cityId": 231,
    "cityName": "Srinagar",
    "destinationId": 18,
    "destinationName": "Kashmir",
    "sequence": 2,
    "estimatedHours": 5,
    "startTime": "10:00 AM",
    "createdAt": "2025-10-11 15:26:37",
    "imageUrl": "/crmimage/sightseeing/srinagar-shalimar-bagh.jpg",
    "destinationImageUrl": "/crmimage/covers/kashmir.jpg"
  },
  {
    "id": 647,
    "title": "Sonamarg Day Trip from Srinagar",
    "cityId": 231,
    "cityName": "Srinagar",
    "destinationId": 18,
    "destinationName": "Kashmir",
    "sequence": 3,
    "estimatedHours": 6,
    "startTime": "09:00 AM",
    "createdAt": "2026-07-28 13:23:18",
    "imageUrl": "/crmimage/sightseeing/sonamarg-thajiwas.jpg",
    "destinationImageUrl": "/crmimage/covers/kashmir.jpg"
  },
  {
    "id": 163,
    "title": "Pahalgam Day Trip from Srinagar",
    "cityId": 231,
    "cityName": "Srinagar",
    "destinationId": 18,
    "destinationName": "Kashmir",
    "sequence": 4,
    "estimatedHours": 8,
    "startTime": "09:00 AM",
    "createdAt": "2025-10-11 15:26:37",
    "imageUrl": "/crmimage/sightseeing/kashmir-aru-valley-pahalgam.jpg",
    "destinationImageUrl": "/crmimage/covers/kashmir.jpg"
  },
  {
    "id": 236,
    "title": "Gulmarg Day Trip from Srinagar",
    "cityId": 231,
    "cityName": "Srinagar",
    "destinationId": 18,
    "destinationName": "Kashmir",
    "sequence": 5,
    "estimatedHours": 8,
    "startTime": "09:00 AM",
    "createdAt": "2025-10-11 15:26:37",
    "imageUrl": "/crmimage/sightseeing/gulmarg-apharwat-peak.jpg",
    "destinationImageUrl": "/crmimage/covers/kashmir.jpg"
  },
  {
    "id": 238,
    "title": "Doodhpathri Day Trip from Srinagar",
    "cityId": 231,
    "cityName": "Srinagar",
    "destinationId": 18,
    "destinationName": "Kashmir",
    "sequence": 6,
    "estimatedHours": 7,
    "startTime": "09:00 AM",
    "createdAt": "2025-10-11 15:26:37",
    "imageUrl": "/crmimage/sightseeing/doodhpathri-kashmir.jpg",
    "destinationImageUrl": "/crmimage/covers/kashmir.jpg"
  },
  {
    "id": 239,
    "title": "Yusmarg Day Trip from Srinagar",
    "cityId": 231,
    "cityName": "Srinagar",
    "destinationId": 18,
    "destinationName": "Kashmir",
    "sequence": 7,
    "estimatedHours": 7,
    "startTime": "09:00 AM",
    "createdAt": "2025-10-11 15:26:37",
    "imageUrl": "/crmimage/sightseeing/yusmarg-kashmir.jpg",
    "destinationImageUrl": "/crmimage/covers/kashmir.jpg"
  },
  {
    "id": 164,
    "title": "Departure from Srinagar",
    "cityId": 231,
    "cityName": "Srinagar",
    "destinationId": 18,
    "destinationName": "Kashmir",
    "sequence": 8,
    "estimatedHours": null,
    "startTime": "08:00 AM",
    "createdAt": "2025-10-11 15:26:37",
    "imageUrl": "/crmimage/sightseeing/srinagar-nigeen-lake.jpg",
    "destinationImageUrl": "/crmimage/covers/kashmir.jpg"
  },
  {
    "id": 612,
    "title": "Departure to Srinagar airport",
    "cityId": 231,
    "cityName": "Srinagar",
    "destinationId": 18,
    "destinationName": "Kashmir",
    "sequence": 9,
    "estimatedHours": null,
    "startTime": null,
    "createdAt": "2026-05-08 16:22:17",
    "imageUrl": "/crmimage/sightseeing/srinagar-boulevard-lake.jpg",
    "destinationImageUrl": "/crmimage/covers/kashmir.jpg"
  },
  {
    "id": 608,
    "title": "Arrival In Srinagar",
    "cityId": 231,
    "cityName": "Srinagar",
    "destinationId": 18,
    "destinationName": "Kashmir",
    "sequence": 10,
    "estimatedHours": null,
    "startTime": null,
    "createdAt": "2026-05-08 16:16:08",
    "imageUrl": "/crmimage/sightseeing/srinagar-houseboats-morning.jpg",
    "destinationImageUrl": "/crmimage/covers/kashmir.jpg"
  },
  {
    "id": 611,
    "title": "Srinagar Sightseeing",
    "cityId": 231,
    "cityName": "Srinagar",
    "destinationId": 18,
    "destinationName": "Kashmir",
    "sequence": 11,
    "estimatedHours": null,
    "startTime": null,
    "createdAt": "2026-05-08 16:20:36",
    "imageUrl": "/crmimage/sightseeing/pari-mahal-srinagar.jpg",
    "destinationImageUrl": "/crmimage/covers/kashmir.jpg"
  },
  {
    "id": 609,
    "title": "Srinagar → Gulmarg",
    "cityId": 231,
    "cityName": "Srinagar",
    "destinationId": 18,
    "destinationName": "Kashmir",
    "sequence": 12,
    "estimatedHours": null,
    "startTime": null,
    "createdAt": "2026-05-08 16:17:57",
    "imageUrl": "/crmimage/sightseeing/srinagar-gulmarg-slopes.jpg",
    "destinationImageUrl": "/crmimage/covers/kashmir.jpg"
  },
  {
    "id": 727,
    "title": "Gulmarg Excursion with Gondola Ride",
    "cityId": 231,
    "cityName": "Srinagar",
    "destinationId": 18,
    "destinationName": "Kashmir",
    "sequence": 13,
    "estimatedHours": null,
    "startTime": null,
    "createdAt": "2026-11-25 13:15:16",
    "imageUrl": "/crmimage/sightseeing/gulmarg-gondola.jpg",
    "destinationImageUrl": "/crmimage/covers/kashmir.jpg"
  },
  {
    "id": 711,
    "title": "Arrival in almaty & hotel transfer",
    "cityId": 616,
    "cityName": "Almaty",
    "destinationId": 46,
    "destinationName": "Kazakhstan",
    "sequence": 1,
    "estimatedHours": 1.25,
    "startTime": null,
    "createdAt": "2026-11-17 16:48:38",
    "imageUrl": "/crmimage/Image_17-11-26_at_4.48______PM_1794914318.png",
    "destinationImageUrl": "/crmimage/covers/kazakhstan.jpg"
  },
  {
    "id": 712,
    "title": "Almaty City Tour",
    "cityId": 616,
    "cityName": "Almaty",
    "destinationId": 46,
    "destinationName": "Kazakhstan",
    "sequence": 2,
    "estimatedHours": 4,
    "startTime": null,
    "createdAt": "2026-11-17 16:51:36",
    "imageUrl": "/crmimage/Image_17-11-26_at_4.51______PM_1794914496.png",
    "destinationImageUrl": "/crmimage/covers/kazakhstan.jpg"
  },
  {
    "id": 713,
    "title": "Kok-tobe hill & evening city views",
    "cityId": 616,
    "cityName": "Almaty",
    "destinationId": 46,
    "destinationName": "Kazakhstan",
    "sequence": 3,
    "estimatedHours": 4,
    "startTime": null,
    "createdAt": "2026-11-17 16:54:59",
    "imageUrl": "/crmimage/Image_17-11-26_at_4.54______PM_1794914699.png",
    "destinationImageUrl": "/crmimage/covers/kazakhstan.jpg"
  },
  {
    "id": 714,
    "title": "Medeu ice skating rink",
    "cityId": 616,
    "cityName": "Almaty",
    "destinationId": 46,
    "destinationName": "Kazakhstan",
    "sequence": 4,
    "estimatedHours": 8,
    "startTime": null,
    "createdAt": "2026-11-17 16:59:02",
    "imageUrl": "/crmimage/Image_17-11-26_at_4.58______PM_1794914942.png",
    "destinationImageUrl": "/crmimage/covers/kazakhstan.jpg"
  },
  {
    "id": 715,
    "title": "Shymbulak Mountain Resort",
    "cityId": 616,
    "cityName": "Almaty",
    "destinationId": 46,
    "destinationName": "Kazakhstan",
    "sequence": 5,
    "estimatedHours": 8,
    "startTime": null,
    "createdAt": "2026-11-17 17:06:01",
    "imageUrl": "/crmimage/Image_17-11-26_at_5.04______PM_1794915361.png",
    "destinationImageUrl": "/crmimage/covers/kazakhstan.jpg"
  },
  {
    "id": 716,
    "title": "Big Almaty lake excursion",
    "cityId": 616,
    "cityName": "Almaty",
    "destinationId": 46,
    "destinationName": "Kazakhstan",
    "sequence": 6,
    "estimatedHours": 4,
    "startTime": null,
    "createdAt": "2026-11-17 17:09:08",
    "imageUrl": "/crmimage/Image_17-11-26_at_5.08______PM_1794915548.png",
    "destinationImageUrl": "/crmimage/covers/kazakhstan.jpg"
  },
  {
    "id": 717,
    "title": "Green bazaar & Arbat Street exploration",
    "cityId": 616,
    "cityName": "Almaty",
    "destinationId": 46,
    "destinationName": "Kazakhstan",
    "sequence": 7,
    "estimatedHours": 4,
    "startTime": null,
    "createdAt": "2026-11-17 17:11:34",
    "imageUrl": "/crmimage/Image_17-11-26_at_5.10______PM_1794915694.png",
    "destinationImageUrl": "/crmimage/covers/kazakhstan.jpg"
  },
  {
    "id": 718,
    "title": "Charyn Canyon day excursion",
    "cityId": 616,
    "cityName": "Almaty",
    "destinationId": 46,
    "destinationName": "Kazakhstan",
    "sequence": 8,
    "estimatedHours": null,
    "startTime": null,
    "createdAt": "2026-11-17 17:12:34",
    "imageUrl": "/crmimage/Image_17-11-26_at_5.12______PM_1794915754.png",
    "destinationImageUrl": "/crmimage/covers/kazakhstan.jpg"
  },
  {
    "id": 719,
    "title": "Kolsai lakes day excursion",
    "cityId": 616,
    "cityName": "Almaty",
    "destinationId": 46,
    "destinationName": "Kazakhstan",
    "sequence": 9,
    "estimatedHours": 8,
    "startTime": null,
    "createdAt": "2026-11-17 17:20:25",
    "imageUrl": "/crmimage/Image_17-11-26_at_5.20______PM_1794916225.png",
    "destinationImageUrl": "/crmimage/covers/kazakhstan.jpg"
  },
  {
    "id": 721,
    "title": "Scenic drive from Almaty to Saty village",
    "cityId": 621,
    "cityName": "Saty Village",
    "destinationId": 46,
    "destinationName": "Kazakhstan",
    "sequence": 1,
    "estimatedHours": 8,
    "startTime": null,
    "createdAt": "2026-11-21 10:36:58",
    "imageUrl": "/crmimage/sightseeing/kazakhstan-saty-steppe-drive.jpg",
    "destinationImageUrl": "/crmimage/covers/kazakhstan.jpg"
  },
  {
    "id": 722,
    "title": "Kandy lake & Sunken forest excursion",
    "cityId": 621,
    "cityName": "Saty Village",
    "destinationId": 46,
    "destinationName": "Kazakhstan",
    "sequence": 2,
    "estimatedHours": 7,
    "startTime": null,
    "createdAt": "2026-11-21 10:39:21",
    "imageUrl": "/crmimage/Image_21-11-26_at_10.39______AM_1795237761.png",
    "destinationImageUrl": "/crmimage/covers/kazakhstan.jpg"
  },
  {
    "id": 723,
    "title": "Kolsai lake & scenic nature experience",
    "cityId": 621,
    "cityName": "Saty Village",
    "destinationId": 46,
    "destinationName": "Kazakhstan",
    "sequence": 3,
    "estimatedHours": 6,
    "startTime": null,
    "createdAt": "2026-11-21 10:40:43",
    "imageUrl": "/crmimage/sightseeing/kazakhstan-kolsai-lower-lake.jpg",
    "destinationImageUrl": "/crmimage/covers/kazakhstan.jpg"
  },
  {
    "id": 724,
    "title": "Horse Riding Experience at Kolsai Lake",
    "cityId": 621,
    "cityName": "Saty Village",
    "destinationId": 46,
    "destinationName": "Kazakhstan",
    "sequence": 4,
    "estimatedHours": null,
    "startTime": null,
    "createdAt": "2026-11-21 10:42:13",
    "imageUrl": "/crmimage/Image_21-11-26_at_10.41______AM_1795237933.png",
    "destinationImageUrl": "/crmimage/covers/kazakhstan.jpg"
  },
  {
    "id": 725,
    "title": "Saty village local experience",
    "cityId": 621,
    "cityName": "Saty Village",
    "destinationId": 46,
    "destinationName": "Kazakhstan",
    "sequence": 5,
    "estimatedHours": null,
    "startTime": null,
    "createdAt": "2026-11-21 10:43:35",
    "imageUrl": "/crmimage/sightseeing/kazakhstan-saty-village-yurts.jpg",
    "destinationImageUrl": "/crmimage/covers/kazakhstan.jpg"
  },
  {
    "id": 12,
    "title": "Munnar – Alleppey (190 KM / 5 Hrs)",
    "cityId": 3,
    "cityName": "Alleppey",
    "destinationId": 1,
    "destinationName": "Kerala",
    "sequence": 1,
    "estimatedHours": 5,
    "startTime": null,
    "createdAt": "2025-10-11 15:26:37",
    "imageUrl": "/crmimage/sightseeing/munnar-alleppey-ghats.jpg",
    "destinationImageUrl": "/crmimage/covers/kerala.jpg"
  },
  {
    "id": 317,
    "title": "Arrival at Alleppey from Munnar/Thekkady",
    "cityId": 3,
    "cityName": "Alleppey",
    "destinationId": 1,
    "destinationName": "Kerala",
    "sequence": 2,
    "estimatedHours": 4,
    "startTime": "09:00 AM",
    "createdAt": "2025-10-11 15:26:37",
    "imageUrl": "/crmimage/sightseeing/alleppey-vembanad-lake.jpg",
    "destinationImageUrl": "/crmimage/covers/kerala.jpg"
  },
  {
    "id": 318,
    "title": "Alleppey Hotel to Alleppey Houseboat",
    "cityId": 3,
    "cityName": "Alleppey",
    "destinationId": 1,
    "destinationName": "Kerala",
    "sequence": 3,
    "estimatedHours": 1,
    "startTime": "11:00 AM",
    "createdAt": "2025-10-11 15:26:37",
    "imageUrl": "/crmimage/sightseeing/alleppey-houseboat.jpg",
    "destinationImageUrl": "/crmimage/covers/kerala.jpg"
  },
  {
    "id": 10,
    "title": "Cochin Airport to Munnar – En Route Sightseeing",
    "cityId": 2,
    "cityName": "Munnar",
    "destinationId": 1,
    "destinationName": "Kerala",
    "sequence": 1,
    "estimatedHours": 5,
    "startTime": null,
    "createdAt": "2025-10-11 15:26:37",
    "imageUrl": "/crmimage/sightseeing/athirappilly-falls-kerala.jpg",
    "destinationImageUrl": "/crmimage/covers/kerala.jpg"
  },
  {
    "id": 11,
    "title": "Munnar Local Sightseeing – Full Day",
    "cityId": 2,
    "cityName": "Munnar",
    "destinationId": 1,
    "destinationName": "Kerala",
    "sequence": 2,
    "estimatedHours": 6,
    "startTime": "09:00 AM",
    "createdAt": "2025-10-11 15:26:37",
    "imageUrl": "/crmimage/sightseeing/munnar-tea-gardens.jpg",
    "destinationImageUrl": "/crmimage/covers/kerala.jpg"
  },
  {
    "id": 157,
    "title": "Munnar to Thekkady",
    "cityId": 2,
    "cityName": "Munnar",
    "destinationId": 1,
    "destinationName": "Kerala",
    "sequence": 3,
    "estimatedHours": 3,
    "startTime": "10:00 AM",
    "createdAt": "2025-10-11 15:26:37",
    "imageUrl": "/crmimage/sightseeing/mattupetty-dam-munnar.jpg",
    "destinationImageUrl": "/crmimage/covers/kerala.jpg"
  },
  {
    "id": 315,
    "title": "Arrival at Thekkady from Munnar (3hrs)",
    "cityId": 14,
    "cityName": "Thekkady",
    "destinationId": 1,
    "destinationName": "Kerala",
    "sequence": 1,
    "estimatedHours": 3,
    "startTime": "10:00 AM",
    "createdAt": "2025-10-11 15:26:37",
    "imageUrl": "/crmimage/sightseeing/idukki-thekkady-hills.jpg",
    "destinationImageUrl": "/crmimage/covers/kerala.jpg"
  },
  {
    "id": 158,
    "title": "Thekkady to Cochin Drop",
    "cityId": 14,
    "cityName": "Thekkady",
    "destinationId": 1,
    "destinationName": "Kerala",
    "sequence": 2,
    "estimatedHours": 3,
    "startTime": "10:00 AM",
    "createdAt": "2025-10-11 15:26:37",
    "imageUrl": "/crmimage/sightseeing/fort-kochi-fishing-nets.jpg",
    "destinationImageUrl": "/crmimage/covers/kerala.jpg"
  },
  {
    "id": 316,
    "title": "Thekkady Local Sightseeing",
    "cityId": 14,
    "cityName": "Thekkady",
    "destinationId": 1,
    "destinationName": "Kerala",
    "sequence": 3,
    "estimatedHours": 5,
    "startTime": "10:00 AM",
    "createdAt": "2025-10-11 15:26:37",
    "imageUrl": "/crmimage/sightseeing/thekkady-periyar-lake.jpg",
    "destinationImageUrl": "/crmimage/covers/kerala.jpg"
  },
  {
    "id": 676,
    "title": "Bangalore to Wayanad Transfer",
    "cityId": 605,
    "cityName": "Wayanad",
    "destinationId": 1,
    "destinationName": "Kerala",
    "sequence": 1,
    "estimatedHours": null,
    "startTime": null,
    "createdAt": "2026-10-31 12:54:26",
    "imageUrl": "/crmimage/sightseeing/wayanad-ghat-mist.jpg",
    "destinationImageUrl": "/crmimage/covers/kerala.jpg"
  },
  {
    "id": 677,
    "title": "Wayanad Local Sightseeing",
    "cityId": 605,
    "cityName": "Wayanad",
    "destinationId": 1,
    "destinationName": "Kerala",
    "sequence": 2,
    "estimatedHours": null,
    "startTime": null,
    "createdAt": "2026-10-31 12:56:30",
    "imageUrl": "/crmimage/sightseeing/wayanad-banasura-dam.jpg",
    "destinationImageUrl": "/crmimage/covers/kerala.jpg"
  },
  {
    "id": 678,
    "title": "Wayanad to Bangalore Transfer",
    "cityId": 605,
    "cityName": "Wayanad",
    "destinationId": 1,
    "destinationName": "Kerala",
    "sequence": 3,
    "estimatedHours": null,
    "startTime": null,
    "createdAt": "2026-10-31 12:58:34",
    "imageUrl": "/crmimage/sightseeing/wayanad-soochipara-falls.jpg",
    "destinationImageUrl": "/crmimage/covers/kerala.jpg"
  },
  {
    "id": 33,
    "title": "Kuala Lumpur Airport to Hotel Transfer",
    "cityId": 271,
    "cityName": "Kuala Lumpur",
    "destinationId": 3,
    "destinationName": "Malaysia",
    "sequence": 1,
    "estimatedHours": 3,
    "startTime": "06:00 AM",
    "createdAt": "2025-10-11 15:26:37",
    "imageUrl": "/crmimage/sightseeing/malaysia-klia-airport-arrival.jpg",
    "destinationImageUrl": "/crmimage/Malaysia_1763640718.jpg"
  },
  {
    "id": 37,
    "title": "Kuala Lumpur City Tour",
    "cityId": 271,
    "cityName": "Kuala Lumpur",
    "destinationId": 3,
    "destinationName": "Malaysia",
    "sequence": 2,
    "estimatedHours": 3,
    "startTime": "09:00 AM",
    "createdAt": "2025-10-11 15:26:37",
    "imageUrl": "/crmimage/KUL_city_tour_1764226400.png",
    "destinationImageUrl": "/crmimage/Malaysia_1763640718.jpg"
  },
  {
    "id": 82,
    "title": "Petronas Twin Towers",
    "cityId": 271,
    "cityName": "Kuala Lumpur",
    "destinationId": 3,
    "destinationName": "Malaysia",
    "sequence": 3,
    "estimatedHours": 1.5,
    "startTime": "11:00 AM",
    "createdAt": "2025-10-11 15:26:37",
    "imageUrl": "/crmimage/twin_1763988357.png",
    "destinationImageUrl": "/crmimage/Malaysia_1763640718.jpg"
  },
  {
    "id": 32,
    "title": "Genting Highlands Full-Day Tour with Batu Caves & Cable Car",
    "cityId": 271,
    "cityName": "Kuala Lumpur",
    "destinationId": 3,
    "destinationName": "Malaysia",
    "sequence": 4,
    "estimatedHours": 8,
    "startTime": "09:00 AM",
    "createdAt": "2025-10-11 15:26:37",
    "imageUrl": "/crmimage/Genting_islaand_1763987469.png",
    "destinationImageUrl": "/crmimage/Malaysia_1763640718.jpg"
  },
  {
    "id": 596,
    "title": "Genting Skytropolis Indoor Theme Park",
    "cityId": 271,
    "cityName": "Kuala Lumpur",
    "destinationId": 3,
    "destinationName": "Malaysia",
    "sequence": 5,
    "estimatedHours": null,
    "startTime": null,
    "createdAt": "2026-04-07 16:00:26",
    "imageUrl": "/crmimage/Genting_2_1763988167.png",
    "destinationImageUrl": "/crmimage/Malaysia_1763640718.jpg"
  },
  {
    "id": 505,
    "title": "Malacca Tour",
    "cityId": 271,
    "cityName": "Kuala Lumpur",
    "destinationId": 3,
    "destinationName": "Malaysia",
    "sequence": 6,
    "estimatedHours": 9,
    "startTime": "08:00 AM",
    "createdAt": "2025-12-31 16:05:38",
    "imageUrl": "/crmimage/jpg_m_1788457478.jpg",
    "destinationImageUrl": "/crmimage/Malaysia_1763640718.jpg"
  },
  {
    "id": 139,
    "title": "Sunway Lagoon – Theme Park & Water Park",
    "cityId": 271,
    "cityName": "Kuala Lumpur",
    "destinationId": 3,
    "destinationName": "Malaysia",
    "sequence": 7,
    "estimatedHours": 8,
    "startTime": "10:00 AM",
    "createdAt": "2025-10-11 15:26:37",
    "imageUrl": "/crmimage/sunway_1763987882.png",
    "destinationImageUrl": "/crmimage/Malaysia_1763640718.jpg"
  },
  {
    "id": 34,
    "title": "Aquaria KLCC & KL Bird Park",
    "cityId": 271,
    "cityName": "Kuala Lumpur",
    "destinationId": 3,
    "destinationName": "Malaysia",
    "sequence": 8,
    "estimatedHours": 3,
    "startTime": "10:00 AM",
    "createdAt": "2025-10-11 15:26:37",
    "imageUrl": "/crmimage/sightseeing/kl-bird-park-aquaria.jpg",
    "destinationImageUrl": "/crmimage/Malaysia_1763640718.jpg"
  },
  {
    "id": 38,
    "title": "Kuala Lumpur Night Tour",
    "cityId": 271,
    "cityName": "Kuala Lumpur",
    "destinationId": 3,
    "destinationName": "Malaysia",
    "sequence": 9,
    "estimatedHours": 4,
    "startTime": "05:00 PM",
    "createdAt": "2025-10-11 15:26:37",
    "imageUrl": "/crmimage/night_tour_1763987989.png",
    "destinationImageUrl": "/crmimage/Malaysia_1763640718.jpg"
  },
  {
    "id": 81,
    "title": "KL Tower Tickets",
    "cityId": 271,
    "cityName": "Kuala Lumpur",
    "destinationId": 3,
    "destinationName": "Malaysia",
    "sequence": 10,
    "estimatedHours": 2,
    "startTime": "05:00 PM",
    "createdAt": "2025-10-11 15:26:37",
    "imageUrl": "/crmimage/KL_tower_1763988420.png",
    "destinationImageUrl": "/crmimage/Malaysia_1763640718.jpg"
  },
  {
    "id": 314,
    "title": "Half-Day KL Bird Park Tour",
    "cityId": 271,
    "cityName": "Kuala Lumpur",
    "destinationId": 3,
    "destinationName": "Malaysia",
    "sequence": 11,
    "estimatedHours": 4,
    "startTime": "09:20 AM",
    "createdAt": "2025-10-11 15:26:37",
    "imageUrl": "/crmimage/bird_park_1763989094.png",
    "destinationImageUrl": "/crmimage/Malaysia_1763640718.jpg"
  },
  {
    "id": 335,
    "title": "Putrajaya City Tour",
    "cityId": 271,
    "cityName": "Kuala Lumpur",
    "destinationId": 3,
    "destinationName": "Malaysia",
    "sequence": 12,
    "estimatedHours": 4,
    "startTime": "09:20 AM",
    "createdAt": "2025-10-22 11:22:21",
    "imageUrl": "/crmimage/putrajaya_1763989162.png",
    "destinationImageUrl": "/crmimage/Malaysia_1763640718.jpg"
  },
  {
    "id": 212,
    "title": "Kuala Lumpur Hotel to Airport Transfer",
    "cityId": 271,
    "cityName": "Kuala Lumpur",
    "destinationId": 3,
    "destinationName": "Malaysia",
    "sequence": 13,
    "estimatedHours": 1,
    "startTime": "09:00 AM",
    "createdAt": "2025-10-11 15:26:37",
    "imageUrl": "/crmimage/sightseeing/malaysia-kl-highway-departure.jpg",
    "destinationImageUrl": "/crmimage/Malaysia_1763640718.jpg"
  },
  {
    "id": 310,
    "title": "Singapore to Kuala Lumpur - Standard AC Coach",
    "cityId": 271,
    "cityName": "Kuala Lumpur",
    "destinationId": 3,
    "destinationName": "Malaysia",
    "sequence": 15,
    "estimatedHours": 8,
    "startTime": null,
    "createdAt": "2025-10-11 15:26:37",
    "imageUrl": "/crmimage/sightseeing/malaysia-sg-kl-coach-highway.jpg",
    "destinationImageUrl": "/crmimage/Malaysia_1763640718.jpg"
  },
  {
    "id": 684,
    "title": "KLCC Aquaria",
    "cityId": 271,
    "cityName": "Kuala Lumpur",
    "destinationId": 3,
    "destinationName": "Malaysia",
    "sequence": 42,
    "estimatedHours": null,
    "startTime": null,
    "createdAt": "2026-11-11 17:36:28",
    "imageUrl": "/crmimage/sightseeing/malaysia-aquaria-klcc-tunnel.jpg",
    "destinationImageUrl": "/crmimage/Malaysia_1763640718.jpg"
  },
  {
    "id": 14,
    "title": "Langkawi Airport to Hotel Transfer",
    "cityId": 274,
    "cityName": "Langkawi",
    "destinationId": 3,
    "destinationName": "Malaysia",
    "sequence": 1,
    "estimatedHours": 2,
    "startTime": "09:00 AM",
    "createdAt": "2025-10-11 15:26:37",
    "imageUrl": "/crmimage/sightseeing/malaysia-langkawi-airport-arrival.jpg",
    "destinationImageUrl": "/crmimage/Malaysia_1763640718.jpg"
  },
  {
    "id": 15,
    "title": "Half Day Langkawi Island City Tour",
    "cityId": 274,
    "cityName": "Langkawi",
    "destinationId": 3,
    "destinationName": "Malaysia",
    "sequence": 2,
    "estimatedHours": 4,
    "startTime": "09:00 AM",
    "createdAt": "2025-10-11 15:26:37",
    "imageUrl": "/crmimage/LGK_island_tour_1763989719.png",
    "destinationImageUrl": "/crmimage/Malaysia_1763640718.jpg"
  },
  {
    "id": 22,
    "title": "Free Day",
    "cityId": 274,
    "cityName": "Langkawi",
    "destinationId": 3,
    "destinationName": "Malaysia",
    "sequence": 4,
    "estimatedHours": null,
    "startTime": "09:00 AM",
    "createdAt": "2025-10-11 15:26:37",
    "imageUrl": "/crmimage/Free_day_1764227054.png",
    "destinationImageUrl": "/crmimage/Malaysia_1763640718.jpg"
  },
  {
    "id": 18,
    "title": "Langkawi Hotel to Airport Transfer",
    "cityId": 274,
    "cityName": "Langkawi",
    "destinationId": 3,
    "destinationName": "Malaysia",
    "sequence": 5,
    "estimatedHours": 1,
    "startTime": "09:00 AM",
    "createdAt": "2025-10-11 15:26:37",
    "imageUrl": "/crmimage/sightseeing/malaysia-langkawi-cenang-drop.jpg",
    "destinationImageUrl": "/crmimage/Malaysia_1763640718.jpg"
  },
  {
    "id": 101,
    "title": "Underwater World Tour – Langkawi",
    "cityId": 274,
    "cityName": "Langkawi",
    "destinationId": 3,
    "destinationName": "Malaysia",
    "sequence": 6,
    "estimatedHours": 4,
    "startTime": "10:00 AM",
    "createdAt": "2025-10-11 15:26:37",
    "imageUrl": "/crmimage/LGK_underwaater_1763989961.png",
    "destinationImageUrl": "/crmimage/Malaysia_1763640718.jpg"
  },
  {
    "id": 59,
    "title": "Langkawi Cable Car & Sky Bridge",
    "cityId": 274,
    "cityName": "Langkawi",
    "destinationId": 3,
    "destinationName": "Malaysia",
    "sequence": 7,
    "estimatedHours": 4,
    "startTime": "09:00 AM",
    "createdAt": "2025-10-11 15:26:37",
    "imageUrl": "/crmimage/skydome_3d_art_musuem_1763990116.png",
    "destinationImageUrl": "/crmimage/Malaysia_1763640718.jpg"
  },
  {
    "id": 214,
    "title": "Langkawi Wildlife Park & Bird Paradise",
    "cityId": 274,
    "cityName": "Langkawi",
    "destinationId": 3,
    "destinationName": "Malaysia",
    "sequence": 8,
    "estimatedHours": 4,
    "startTime": "10:00 AM",
    "createdAt": "2025-10-11 15:26:37",
    "imageUrl": "/crmimage/lgk_wildlife_park_1763990303.png",
    "destinationImageUrl": "/crmimage/Malaysia_1763640718.jpg"
  },
  {
    "id": 340,
    "title": "Half Day Island Hopping tour",
    "cityId": 274,
    "cityName": "Langkawi",
    "destinationId": 3,
    "destinationName": "Malaysia",
    "sequence": 9,
    "estimatedHours": 4,
    "startTime": "09:00 AM",
    "createdAt": "2025-10-25 16:26:30",
    "imageUrl": "/crmimage/hopping_tour_1763990417.png",
    "destinationImageUrl": "/crmimage/Malaysia_1763640718.jpg"
  },
  {
    "id": 353,
    "title": "Transfer from Langkawi Airport to Hotel",
    "cityId": 274,
    "cityName": "Langkawi",
    "destinationId": 3,
    "destinationName": "Malaysia",
    "sequence": 10,
    "estimatedHours": null,
    "startTime": null,
    "createdAt": "2025-11-05 16:57:54",
    "imageUrl": "/crmimage/sightseeing/malaysia-langkawi-skycab-bay.jpg",
    "destinationImageUrl": "/crmimage/Malaysia_1763640718.jpg"
  },
  {
    "id": 373,
    "title": "Langkawi Sunset Dinner Cruise",
    "cityId": 274,
    "cityName": "Langkawi",
    "destinationId": 3,
    "destinationName": "Malaysia",
    "sequence": 11,
    "estimatedHours": 4,
    "startTime": "05:00 AM",
    "createdAt": "2025-11-14 17:19:50",
    "imageUrl": "/crmimage/Sunset_dinner_cruise_1763990657.png",
    "destinationImageUrl": "/crmimage/Malaysia_1763640718.jpg"
  },
  {
    "id": 515,
    "title": "Mangrove Forest Tour – Langkawi",
    "cityId": 274,
    "cityName": "Langkawi",
    "destinationId": 3,
    "destinationName": "Malaysia",
    "sequence": 12,
    "estimatedHours": 4,
    "startTime": "09:03 AM",
    "createdAt": "2026-01-20 14:54:55",
    "imageUrl": "/crmimage/sightseeing/langkawi-mangrove-kilim.jpg",
    "destinationImageUrl": "/crmimage/Malaysia_1763640718.jpg"
  },
  {
    "id": 680,
    "title": "Kuala Lumpur to Penang Coach Transfer",
    "cityId": 608,
    "cityName": "Penang",
    "destinationId": 3,
    "destinationName": "Malaysia",
    "sequence": 1,
    "estimatedHours": null,
    "startTime": null,
    "createdAt": "2026-11-05 12:05:59",
    "imageUrl": "/crmimage/sightseeing/malaysia-penang-bridge-coach.jpg",
    "destinationImageUrl": "/crmimage/Malaysia_1763640718.jpg"
  },
  {
    "id": 681,
    "title": "Penang City Tour",
    "cityId": 608,
    "cityName": "Penang",
    "destinationId": 3,
    "destinationName": "Malaysia",
    "sequence": 2,
    "estimatedHours": 4,
    "startTime": "09:00 AM",
    "createdAt": "2026-11-05 12:09:04",
    "imageUrl": "/crmimage/sightseeing/penang-george-town.jpg",
    "destinationImageUrl": "/crmimage/Malaysia_1763640718.jpg"
  },
  {
    "id": 682,
    "title": "Entopia by Penang – Admission Ticket Included",
    "cityId": 608,
    "cityName": "Penang",
    "destinationId": 3,
    "destinationName": "Malaysia",
    "sequence": 3,
    "estimatedHours": 3,
    "startTime": "10:00 AM",
    "createdAt": "2026-11-05 12:12:05",
    "imageUrl": "/crmimage/sightseeing/penang-hill-rainforest.jpg",
    "destinationImageUrl": "/crmimage/Malaysia_1763640718.jpg"
  },
  {
    "id": 104,
    "title": "Arrival at The Airport by SpeedBoat",
    "cityId": 310,
    "cityName": "Male",
    "destinationId": 8,
    "destinationName": "Maldives",
    "sequence": 1,
    "estimatedHours": 2,
    "startTime": null,
    "createdAt": "2025-10-11 15:26:37",
    "imageUrl": "/crmimage/sightseeing/maldives-speedboat-arrival.jpg",
    "destinationImageUrl": "/crmimage/hotel_590_1787234065.jpg"
  },
  {
    "id": 105,
    "title": "Drop At Airport By SpeedBoat",
    "cityId": 310,
    "cityName": "Male",
    "destinationId": 8,
    "destinationName": "Maldives",
    "sequence": 4,
    "estimatedHours": null,
    "startTime": null,
    "createdAt": "2025-10-11 15:26:37",
    "imageUrl": "/crmimage/sightseeing/maldives-velana-airport.jpg",
    "destinationImageUrl": "/crmimage/hotel_590_1787234065.jpg"
  },
  {
    "id": 652,
    "title": "Return Domestic Flight",
    "cityId": 310,
    "cityName": "Male",
    "destinationId": 8,
    "destinationName": "Maldives",
    "sequence": 5,
    "estimatedHours": null,
    "startTime": null,
    "createdAt": "2026-08-20 19:26:24",
    "imageUrl": "/crmimage/sightseeing/maldives-seaplane-atoll.jpg",
    "destinationImageUrl": "/crmimage/hotel_590_1787234065.jpg"
  },
  {
    "id": 653,
    "title": "Arrival at Maldives Airport",
    "cityId": 310,
    "cityName": "Male",
    "destinationId": 8,
    "destinationName": "Maldives",
    "sequence": 6,
    "estimatedHours": null,
    "startTime": null,
    "createdAt": "2026-08-20 19:28:32",
    "imageUrl": "/crmimage/sightseeing/maldives-coral-island.jpg",
    "destinationImageUrl": "/crmimage/hotel_590_1787234065.jpg"
  },
  {
    "id": 117,
    "title": "Arrival at Mauritius Airport and Transfer to Hotel",
    "cityId": 545,
    "cityName": "Mauritius (Port Louis)",
    "destinationId": 10,
    "destinationName": "Mauritius",
    "sequence": 1,
    "estimatedHours": 2,
    "startTime": "08:00 AM",
    "createdAt": "2025-10-11 15:26:37",
    "imageUrl": "/crmimage/sightseeing/mauritius-airport-mountains-transfer.jpg",
    "destinationImageUrl": "/crmimage/covers/mauritius.jpg"
  },
  {
    "id": 118,
    "title": "North Island Tour",
    "cityId": 545,
    "cityName": "Mauritius (Port Louis)",
    "destinationId": 10,
    "destinationName": "Mauritius",
    "sequence": 2,
    "estimatedHours": 5,
    "startTime": "09:00 AM",
    "createdAt": "2025-10-11 15:26:37",
    "imageUrl": "/crmimage/sightseeing/mauritius-north-port-louis.jpg",
    "destinationImageUrl": "/crmimage/covers/mauritius.jpg"
  },
  {
    "id": 119,
    "title": "South Island Tour",
    "cityId": 545,
    "cityName": "Mauritius (Port Louis)",
    "destinationId": 10,
    "destinationName": "Mauritius",
    "sequence": 3,
    "estimatedHours": 7,
    "startTime": "09:00 AM",
    "createdAt": "2025-10-11 15:26:37",
    "imageUrl": "/crmimage/sightseeing/mauritius-le-morne-south.jpg",
    "destinationImageUrl": "/crmimage/covers/mauritius.jpg"
  },
  {
    "id": 240,
    "title": "Ile aux Cerfs Island Tour with Speedboat Ride",
    "cityId": 545,
    "cityName": "Mauritius (Port Louis)",
    "destinationId": 10,
    "destinationName": "Mauritius",
    "sequence": 4,
    "estimatedHours": 5,
    "startTime": "10:00 AM",
    "createdAt": "2025-10-11 15:26:37",
    "imageUrl": "/crmimage/sightseeing/mauritius-ile-aux-cerfs.jpg",
    "destinationImageUrl": "/crmimage/covers/mauritius.jpg"
  },
  {
    "id": 279,
    "title": "Praslin & La Digue Island Tour",
    "cityId": 545,
    "cityName": "Mauritius (Port Louis)",
    "destinationId": 10,
    "destinationName": "Mauritius",
    "sequence": 5,
    "estimatedHours": 7,
    "startTime": "10:00 AM",
    "createdAt": "2025-10-11 15:26:37",
    "imageUrl": "/crmimage/sightseeing/mauritius-blue-lagoon-beach.jpg",
    "destinationImageUrl": "/crmimage/covers/mauritius.jpg"
  },
  {
    "id": 280,
    "title": "Marine Park Excursion with Glass-Bottom Boat & Cerf Island",
    "cityId": 545,
    "cityName": "Mauritius (Port Louis)",
    "destinationId": 10,
    "destinationName": "Mauritius",
    "sequence": 6,
    "estimatedHours": 7,
    "startTime": "10:00 AM",
    "createdAt": "2025-10-11 15:26:37",
    "imageUrl": "/crmimage/sightseeing/mauritius-blue-bay-marine.jpg",
    "destinationImageUrl": "/crmimage/covers/mauritius.jpg"
  },
  {
    "id": 688,
    "title": "Cherrapunji Waterfalls, Caves & Valley Sightseeing",
    "cityId": 147,
    "cityName": "Cherrapunji",
    "destinationId": 43,
    "destinationName": "Meghalaya",
    "sequence": 1,
    "estimatedHours": null,
    "startTime": null,
    "createdAt": "2026-11-12 13:01:33",
    "imageUrl": "/crmimage/sightseeing/nohkalikai-falls-cherrapunji.jpg",
    "destinationImageUrl": "/crmimage/covers/meghalaya.jpg"
  },
  {
    "id": 693,
    "title": "Cherrapunji Full-Day Sightseeing Tour",
    "cityId": 147,
    "cityName": "Cherrapunji",
    "destinationId": 43,
    "destinationName": "Meghalaya",
    "sequence": 2,
    "estimatedHours": null,
    "startTime": null,
    "createdAt": "2026-11-12 13:34:08",
    "imageUrl": "/crmimage/sightseeing/cherrapunji-sohra-valley.jpg",
    "destinationImageUrl": "/crmimage/covers/meghalaya.jpg"
  },
  {
    "id": 689,
    "title": "Shillong – Mawlynnong – Living Root Bridge – Dawki – Shillong",
    "cityId": 146,
    "cityName": "Shillong",
    "destinationId": 43,
    "destinationName": "Meghalaya",
    "sequence": 1,
    "estimatedHours": null,
    "startTime": null,
    "createdAt": "2026-11-12 13:04:11",
    "imageUrl": "/crmimage/sightseeing/meghalaya-living-root-bridge.jpg",
    "destinationImageUrl": "/crmimage/covers/meghalaya.jpg"
  },
  {
    "id": 690,
    "title": "Shillong – Guwahati Departure Transfer",
    "cityId": 146,
    "cityName": "Shillong",
    "destinationId": 43,
    "destinationName": "Meghalaya",
    "sequence": 2,
    "estimatedHours": null,
    "startTime": null,
    "createdAt": "2026-11-12 13:06:44",
    "imageUrl": "/crmimage/sightseeing/shillong-umiam-lake.jpg",
    "destinationImageUrl": "/crmimage/covers/meghalaya.jpg"
  },
  {
    "id": 692,
    "title": "Guwahati to Shillong Transfer & Local Sightseeing",
    "cityId": 146,
    "cityName": "Shillong",
    "destinationId": 43,
    "destinationName": "Meghalaya",
    "sequence": 3,
    "estimatedHours": null,
    "startTime": null,
    "createdAt": "2026-11-12 13:28:35",
    "imageUrl": "/crmimage/sightseeing/dawki-umngot-river.jpg",
    "destinationImageUrl": "/crmimage/covers/meghalaya.jpg"
  },
  {
    "id": 390,
    "title": "Pokhara Muktinath Jomsom (7–8 hrs Drive)",
    "cityId": 559,
    "cityName": "Jomsom",
    "destinationId": 28,
    "destinationName": "Nepal",
    "sequence": 1,
    "estimatedHours": null,
    "startTime": null,
    "createdAt": "2025-11-20 09:06:30",
    "imageUrl": "/crmimage/sightseeing/jomsom-muktinath-nepal.jpg",
    "destinationImageUrl": "/crmimage/covers/nepal.jpg"
  },
  {
    "id": 392,
    "title": "Pokhara Kathmandu (9 hrs Drive)",
    "cityId": 320,
    "cityName": "Kathmandu",
    "destinationId": 28,
    "destinationName": "Nepal",
    "sequence": 1,
    "estimatedHours": null,
    "startTime": null,
    "createdAt": "2025-11-20 09:07:54",
    "imageUrl": "/crmimage/sightseeing/nepal-himalayan-highway.jpg",
    "destinationImageUrl": "/crmimage/covers/nepal.jpg"
  },
  {
    "id": 393,
    "title": "Kathmandu City Tour",
    "cityId": 320,
    "cityName": "Kathmandu",
    "destinationId": 28,
    "destinationName": "Nepal",
    "sequence": 2,
    "estimatedHours": null,
    "startTime": null,
    "createdAt": "2025-11-20 09:11:55",
    "imageUrl": "/crmimage/sightseeing/kathmandu-boudhanath.jpg",
    "destinationImageUrl": "/crmimage/covers/nepal.jpg"
  },
  {
    "id": 389,
    "title": "Kathmandu Pokhara (9 hrs Drive)",
    "cityId": 321,
    "cityName": "Pokhara",
    "destinationId": 28,
    "destinationName": "Nepal",
    "sequence": 1,
    "estimatedHours": null,
    "startTime": null,
    "createdAt": "2025-11-20 09:05:20",
    "imageUrl": "/crmimage/sightseeing/kathmandu-pashupatinath.jpg",
    "destinationImageUrl": "/crmimage/covers/nepal.jpg"
  },
  {
    "id": 391,
    "title": "Jomsom Pokhara (5–6 hrs Drive) + Pokhara Sightseeing",
    "cityId": 321,
    "cityName": "Pokhara",
    "destinationId": 28,
    "destinationName": "Nepal",
    "sequence": 2,
    "estimatedHours": null,
    "startTime": null,
    "createdAt": "2025-11-20 09:07:12",
    "imageUrl": "/crmimage/sightseeing/pokhara-phewa-lake.jpg",
    "destinationImageUrl": "/crmimage/covers/nepal.jpg"
  },
  {
    "id": 230,
    "title": "Drive to Darjeeling from Gangtok (enroute tour)",
    "cityId": 217,
    "cityName": "Darjeeling",
    "destinationId": 17,
    "destinationName": "North East",
    "sequence": 1,
    "estimatedHours": 4,
    "startTime": "10:00 AM",
    "createdAt": "2025-10-11 15:26:37",
    "imageUrl": "/crmimage/sightseeing/teesta-river-sikkim.jpg",
    "destinationImageUrl": "/crmimage/covers/north-east.jpg"
  },
  {
    "id": 231,
    "title": "Mirk Lake Full day trip from Darjeeling",
    "cityId": 217,
    "cityName": "Darjeeling",
    "destinationId": 17,
    "destinationName": "North East",
    "sequence": 2,
    "estimatedHours": 8,
    "startTime": "09:00 AM",
    "createdAt": "2025-10-11 15:26:37",
    "imageUrl": "/crmimage/sightseeing/mirik-lake-darjeeling.jpg",
    "destinationImageUrl": "/crmimage/covers/north-east.jpg"
  },
  {
    "id": 232,
    "title": "Full day sightseeing of Darjeeling with Tibetan Refugee Self-Help centre",
    "cityId": 217,
    "cityName": "Darjeeling",
    "destinationId": 17,
    "destinationName": "North East",
    "sequence": 3,
    "estimatedHours": 8,
    "startTime": "04:00 AM",
    "createdAt": "2025-10-11 15:26:37",
    "imageUrl": "/crmimage/sightseeing/darjeeling-toy-train.jpg",
    "destinationImageUrl": "/crmimage/covers/north-east.jpg"
  },
  {
    "id": 233,
    "title": "Sightseeing of Darjeeling with Zoological Park",
    "cityId": 217,
    "cityName": "Darjeeling",
    "destinationId": 17,
    "destinationName": "North East",
    "sequence": 4,
    "estimatedHours": 8,
    "startTime": "04:00 AM",
    "createdAt": "2025-10-11 15:26:37",
    "imageUrl": "/crmimage/sightseeing/darjeeling-tiger-hill.jpg",
    "destinationImageUrl": "/crmimage/covers/north-east.jpg"
  },
  {
    "id": 234,
    "title": "Bagdogra Airport from Darjeeling",
    "cityId": 217,
    "cityName": "Darjeeling",
    "destinationId": 17,
    "destinationName": "North East",
    "sequence": 5,
    "estimatedHours": 4,
    "startTime": "09:00 AM",
    "createdAt": "2025-10-11 15:26:37",
    "imageUrl": "/crmimage/sightseeing/darjeeling-tea-estate.jpg",
    "destinationImageUrl": "/crmimage/covers/north-east.jpg"
  },
  {
    "id": 227,
    "title": "Arrive at Bagdogra Airport | Drive to Gangtok (135km) | 5hrs approx",
    "cityId": 177,
    "cityName": "Gangtok",
    "destinationId": 17,
    "destinationName": "North East",
    "sequence": 1,
    "estimatedHours": 5,
    "startTime": "09:00 AM",
    "createdAt": "2025-10-11 15:26:37",
    "imageUrl": "/crmimage/sightseeing/bagdogra-gangtok-sikkim.jpg",
    "destinationImageUrl": "/crmimage/covers/north-east.jpg"
  },
  {
    "id": 228,
    "title": "Local Sightseeing at Gangtok",
    "cityId": 177,
    "cityName": "Gangtok",
    "destinationId": 17,
    "destinationName": "North East",
    "sequence": 2,
    "estimatedHours": 5,
    "startTime": "10:00 AM",
    "createdAt": "2025-10-11 15:26:37",
    "imageUrl": "/crmimage/sightseeing/gangtok-rumtek-monastery.jpg",
    "destinationImageUrl": "/crmimage/covers/north-east.jpg"
  },
  {
    "id": 229,
    "title": "Excursion to Tsomgo and Baba mandir",
    "cityId": 177,
    "cityName": "Gangtok",
    "destinationId": 17,
    "destinationName": "North East",
    "sequence": 3,
    "estimatedHours": 8,
    "startTime": "09:00 AM",
    "createdAt": "2025-10-11 15:26:37",
    "imageUrl": "/crmimage/sightseeing/tsomgo-lake-sikkim.jpg",
    "destinationImageUrl": "/crmimage/covers/north-east.jpg"
  },
  {
    "id": 241,
    "title": "Drive from Gangtok to Lachung. (125 kms./ approx 7.00 Hrs drive)",
    "cityId": 179,
    "cityName": "Lachung",
    "destinationId": 17,
    "destinationName": "North East",
    "sequence": 1,
    "estimatedHours": 7,
    "startTime": "08:00 AM",
    "createdAt": "2025-10-11 15:26:37",
    "imageUrl": "/crmimage/sightseeing/lachung-valley-north-sikkim.jpg",
    "destinationImageUrl": "/crmimage/covers/north-east.jpg"
  },
  {
    "id": 242,
    "title": "Lachung - Local sightseeing of Yumthang",
    "cityId": 179,
    "cityName": "Lachung",
    "destinationId": 17,
    "destinationName": "North East",
    "sequence": 2,
    "estimatedHours": 5,
    "startTime": "10:00 AM",
    "createdAt": "2025-10-11 15:26:37",
    "imageUrl": "/crmimage/sightseeing/yumthang-valley-sikkim.jpg",
    "destinationImageUrl": "/crmimage/covers/north-east.jpg"
  },
  {
    "id": 668,
    "title": "Bhubaneswar – Konark – Puri",
    "cityId": 157,
    "cityName": "Puri",
    "destinationId": 44,
    "destinationName": "Odisha",
    "sequence": 1,
    "estimatedHours": null,
    "startTime": null,
    "createdAt": "2026-10-29 15:25:45",
    "imageUrl": "/crmimage/sightseeing/konark-sun-temple.jpg",
    "destinationImageUrl": "/crmimage/Screenshot_2026-10-29_152303_1793267745.png"
  },
  {
    "id": 669,
    "title": "Puri – Chilika – Puri",
    "cityId": 157,
    "cityName": "Puri",
    "destinationId": 44,
    "destinationName": "Odisha",
    "sequence": 2,
    "estimatedHours": null,
    "startTime": null,
    "createdAt": "2026-10-29 15:38:17",
    "imageUrl": "/crmimage/sightseeing/chilika-lake-odisha.jpg",
    "destinationImageUrl": "/crmimage/Screenshot_2026-10-29_152303_1793267745.png"
  },
  {
    "id": 670,
    "title": "Puri – Bhubaneswar",
    "cityId": 157,
    "cityName": "Puri",
    "destinationId": 44,
    "destinationName": "Odisha",
    "sequence": 3,
    "estimatedHours": null,
    "startTime": null,
    "createdAt": "2026-10-29 15:50:46",
    "imageUrl": "/crmimage/sightseeing/puri-bhubaneswar-temples.jpg",
    "destinationImageUrl": "/crmimage/Screenshot_2026-10-29_152303_1793267745.png"
  },
  {
    "id": 671,
    "title": "Bhubaneswar – Departure",
    "cityId": 157,
    "cityName": "Puri",
    "destinationId": 44,
    "destinationName": "Odisha",
    "sequence": 4,
    "estimatedHours": null,
    "startTime": null,
    "createdAt": "2026-10-29 15:57:51",
    "imageUrl": "/crmimage/sightseeing/dhauli-shanti-stupa.jpg",
    "destinationImageUrl": "/crmimage/Screenshot_2026-10-29_152303_1793267745.png"
  },
  {
    "id": 205,
    "title": "Arrive Muscat and transfer to Hotel",
    "cityId": 490,
    "cityName": "Muscat",
    "destinationId": 14,
    "destinationName": "Oman",
    "sequence": 1,
    "estimatedHours": 2,
    "startTime": "08:00 AM",
    "createdAt": "2025-10-11 15:26:37",
    "imageUrl": "/crmimage/sightseeing/muscat-mutrah-corniche.jpg",
    "destinationImageUrl": "/crmimage/covers/oman.jpg"
  },
  {
    "id": 206,
    "title": "City Tour - Muscat Impression",
    "cityId": 490,
    "cityName": "Muscat",
    "destinationId": 14,
    "destinationName": "Oman",
    "sequence": 2,
    "estimatedHours": 3,
    "startTime": "09:00 AM",
    "createdAt": "2025-10-11 15:26:37",
    "imageUrl": "/crmimage/sightseeing/muscat-grand-mosque.jpg",
    "destinationImageUrl": "/crmimage/covers/oman.jpg"
  },
  {
    "id": 207,
    "title": "Wadi Al Arbaeen Tour",
    "cityId": 490,
    "cityName": "Muscat",
    "destinationId": 14,
    "destinationName": "Oman",
    "sequence": 3,
    "estimatedHours": 8,
    "startTime": "08:30 AM",
    "createdAt": "2025-10-11 15:26:37",
    "imageUrl": "/crmimage/sightseeing/wadi-shab-arbaeen-oman.jpg",
    "destinationImageUrl": "/crmimage/covers/oman.jpg"
  },
  {
    "id": 208,
    "title": "Desert Safari Wahiba To Wadi Bani Khalid Desert",
    "cityId": 490,
    "cityName": "Muscat",
    "destinationId": 14,
    "destinationName": "Oman",
    "sequence": 4,
    "estimatedHours": 8,
    "startTime": "09:00 AM",
    "createdAt": "2025-10-11 15:26:37",
    "imageUrl": "/crmimage/sightseeing/wahiba-sands-oman.jpg",
    "destinationImageUrl": "/crmimage/covers/oman.jpg"
  },
  {
    "id": 209,
    "title": "Grand Canyon with Nizwa (Jabal Shams & Nizwa visits)",
    "cityId": 490,
    "cityName": "Muscat",
    "destinationId": 14,
    "destinationName": "Oman",
    "sequence": 5,
    "estimatedHours": 8,
    "startTime": "08:30 AM",
    "createdAt": "2025-10-11 15:26:37",
    "imageUrl": "/crmimage/sightseeing/jebel-shams-nizwa-oman.jpg",
    "destinationImageUrl": "/crmimage/covers/oman.jpg"
  },
  {
    "id": 568,
    "title": "Arrival Doha",
    "cityId": 500,
    "cityName": "Doha",
    "destinationId": 37,
    "destinationName": "Qatar",
    "sequence": 1,
    "estimatedHours": null,
    "startTime": null,
    "createdAt": "2026-03-02 12:24:55",
    "imageUrl": "/crmimage/sightseeing/doha-west-bay-skyline.jpg",
    "destinationImageUrl": "/crmimage/covers/qatar.jpg"
  },
  {
    "id": 569,
    "title": "Half Day Doha City Tour by Licensed Tour Guide and visit Souq Waqif",
    "cityId": 500,
    "cityName": "Doha",
    "destinationId": 37,
    "destinationName": "Qatar",
    "sequence": 2,
    "estimatedHours": null,
    "startTime": null,
    "createdAt": "2026-03-02 12:26:18",
    "imageUrl": "/crmimage/sightseeing/souq-waqif-doha.jpg",
    "destinationImageUrl": "/crmimage/covers/qatar.jpg"
  },
  {
    "id": 570,
    "title": "Half Day Desert Safari and visit to Inland Sea",
    "cityId": 500,
    "cityName": "Doha",
    "destinationId": 37,
    "destinationName": "Qatar",
    "sequence": 3,
    "estimatedHours": null,
    "startTime": null,
    "createdAt": "2026-03-02 12:27:51",
    "imageUrl": "/crmimage/sightseeing/khor-al-adaid-qatar.jpg",
    "destinationImageUrl": "/crmimage/covers/qatar.jpg"
  },
  {
    "id": 246,
    "title": "Sam Dunes Jaisalmer To Bikaner (7 Hrs)",
    "cityId": 173,
    "cityName": "Bikaner",
    "destinationId": 19,
    "destinationName": "Rajasthan",
    "sequence": 1,
    "estimatedHours": 7,
    "startTime": "08:00 AM",
    "createdAt": "2025-10-11 15:26:37",
    "imageUrl": "/crmimage/sightseeing/bikaner-junagarh-fort.jpg",
    "destinationImageUrl": "/crmimage/covers/rajasthan.jpg"
  },
  {
    "id": 248,
    "title": "Jaipur Local Sightseeing",
    "cityId": 167,
    "cityName": "Jaipur",
    "destinationId": 19,
    "destinationName": "Rajasthan",
    "sequence": 2,
    "estimatedHours": 5,
    "startTime": "10:00 AM",
    "createdAt": "2025-10-11 15:26:37",
    "imageUrl": "/crmimage/sightseeing/jaipur-hawa-mahal.jpg",
    "destinationImageUrl": "/crmimage/covers/rajasthan.jpg"
  },
  {
    "id": 249,
    "title": "Jaipur Local Sightseeing + Chokhi Dhani Visit (tickets at own cost)",
    "cityId": 167,
    "cityName": "Jaipur",
    "destinationId": 19,
    "destinationName": "Rajasthan",
    "sequence": 3,
    "estimatedHours": 6,
    "startTime": "10:00 AM",
    "createdAt": "2025-10-11 15:26:37",
    "imageUrl": "/crmimage/sightseeing/jaipur-amer-fort.jpg",
    "destinationImageUrl": "/crmimage/covers/rajasthan.jpg"
  },
  {
    "id": 247,
    "title": "Bikaner to Jaipur ( 7 Hrs)",
    "cityId": 167,
    "cityName": "Jaipur",
    "destinationId": 19,
    "destinationName": "Rajasthan",
    "sequence": 4,
    "estimatedHours": 7,
    "startTime": "08:00 AM",
    "createdAt": "2025-10-11 15:26:37",
    "imageUrl": "/crmimage/sightseeing/jaipur-jal-mahal.jpg",
    "destinationImageUrl": "/crmimage/covers/rajasthan.jpg"
  },
  {
    "id": 250,
    "title": "Khatu shyam ji & Salasar balaji. Salasar Dham or Salasar Balaji Day excursion (195km one way) 3hrs",
    "cityId": 167,
    "cityName": "Jaipur",
    "destinationId": 19,
    "destinationName": "Rajasthan",
    "sequence": 5,
    "estimatedHours": 8,
    "startTime": "07:00 AM",
    "createdAt": "2025-10-11 15:26:37",
    "imageUrl": "/crmimage/sightseeing/rajasthan-heritage-temple.jpg",
    "destinationImageUrl": "/crmimage/covers/rajasthan.jpg"
  },
  {
    "id": 672,
    "title": "Jaipur Arrival & Local Sightseeing",
    "cityId": 167,
    "cityName": "Jaipur",
    "destinationId": 19,
    "destinationName": "Rajasthan",
    "sequence": 6,
    "estimatedHours": null,
    "startTime": null,
    "createdAt": "2026-10-29 18:56:05",
    "imageUrl": "/crmimage/sightseeing/jaipur-city-palace.jpg",
    "destinationImageUrl": "/crmimage/covers/rajasthan.jpg"
  },
  {
    "id": 673,
    "title": "Jaipur – Udaipur Transfer",
    "cityId": 167,
    "cityName": "Jaipur",
    "destinationId": 19,
    "destinationName": "Rajasthan",
    "sequence": 7,
    "estimatedHours": null,
    "startTime": null,
    "createdAt": "2026-10-30 12:55:43",
    "imageUrl": "/crmimage/sightseeing/chittorgarh-aravalli-route.jpg",
    "destinationImageUrl": "/crmimage/covers/rajasthan.jpg"
  },
  {
    "id": 244,
    "title": "Jodhpur to Sam Dunes Jaisalmer ( 7 Hrs. )",
    "cityId": 170,
    "cityName": "Jaisalmer",
    "destinationId": 19,
    "destinationName": "Rajasthan",
    "sequence": 1,
    "estimatedHours": 7,
    "startTime": "10:00 AM",
    "createdAt": "2025-10-11 15:26:37",
    "imageUrl": "/crmimage/sightseeing/jaisalmer-golden-fort.jpg",
    "destinationImageUrl": "/crmimage/covers/rajasthan.jpg"
  },
  {
    "id": 245,
    "title": "Sam Dunes to Jaisalmer Excursion",
    "cityId": 170,
    "cityName": "Jaisalmer",
    "destinationId": 19,
    "destinationName": "Rajasthan",
    "sequence": 2,
    "estimatedHours": 5,
    "startTime": "10:00 AM",
    "createdAt": "2025-10-11 15:26:37",
    "imageUrl": "/crmimage/sightseeing/jaisalmer-sam-dunes.jpg",
    "destinationImageUrl": "/crmimage/covers/rajasthan.jpg"
  },
  {
    "id": 122,
    "title": "Sam Dunes (Jaisalmer) to Jodhpur (7hrs.)",
    "cityId": 170,
    "cityName": "Jaisalmer",
    "destinationId": 19,
    "destinationName": "Rajasthan",
    "sequence": 3,
    "estimatedHours": 7,
    "startTime": null,
    "createdAt": "2025-10-11 15:26:37",
    "imageUrl": "/crmimage/sightseeing/jaisalmer-patwon-haveli.jpg",
    "destinationImageUrl": "/crmimage/covers/rajasthan.jpg"
  },
  {
    "id": 123,
    "title": "Jodhpur Half Day Local and Jodhpur Airport / Railway Station",
    "cityId": 170,
    "cityName": "Jaisalmer",
    "destinationId": 19,
    "destinationName": "Rajasthan",
    "sequence": 4,
    "estimatedHours": 2,
    "startTime": null,
    "createdAt": "2025-10-11 15:26:37",
    "imageUrl": "/crmimage/sightseeing/jodhpur-umaid-bhawan.jpg",
    "destinationImageUrl": "/crmimage/covers/rajasthan.jpg"
  },
  {
    "id": 120,
    "title": "Arrival at Jodhpur and Local Sight Seeing",
    "cityId": 169,
    "cityName": "Jodhpur",
    "destinationId": 19,
    "destinationName": "Rajasthan",
    "sequence": 1,
    "estimatedHours": 1,
    "startTime": "10:00 AM",
    "createdAt": "2025-10-11 15:26:37",
    "imageUrl": "/crmimage/sightseeing/jodhpur-mehrangarh-fort.jpg",
    "destinationImageUrl": "/crmimage/covers/rajasthan.jpg"
  },
  {
    "id": 243,
    "title": "Jodhpur Local Sightseeing",
    "cityId": 169,
    "cityName": "Jodhpur",
    "destinationId": 19,
    "destinationName": "Rajasthan",
    "sequence": 2,
    "estimatedHours": 6,
    "startTime": "10:00 AM",
    "createdAt": "2025-10-11 15:26:37",
    "imageUrl": "/crmimage/sightseeing/jodhpur-blue-city.jpg",
    "destinationImageUrl": "/crmimage/covers/rajasthan.jpg"
  },
  {
    "id": 121,
    "title": "Jodhpur to Jaisalmer (6hrs.)",
    "cityId": 169,
    "cityName": "Jodhpur",
    "destinationId": 19,
    "destinationName": "Rajasthan",
    "sequence": 4,
    "estimatedHours": 6,
    "startTime": "09:00 AM",
    "createdAt": "2025-10-11 15:26:37",
    "imageUrl": "/crmimage/sightseeing/jodhpur-jaswant-thada.jpg",
    "destinationImageUrl": "/crmimage/covers/rajasthan.jpg"
  },
  {
    "id": 226,
    "title": "Jodhpur to Sam Dunes Jaisalmer ( 7 Hrs. )",
    "cityId": 169,
    "cityName": "Jodhpur",
    "destinationId": 19,
    "destinationName": "Rajasthan",
    "sequence": 5,
    "estimatedHours": 7,
    "startTime": "08:00 AM",
    "createdAt": "2025-10-11 15:26:37",
    "imageUrl": "/crmimage/sightseeing/jaisalmer-gadisar-lake.jpg",
    "destinationImageUrl": "/crmimage/covers/rajasthan.jpg"
  },
  {
    "id": 253,
    "title": "Jaisalmer Sam Dunes to Jodhpur",
    "cityId": 169,
    "cityName": "Jodhpur",
    "destinationId": 19,
    "destinationName": "Rajasthan",
    "sequence": 6,
    "estimatedHours": 7,
    "startTime": "09:00 AM",
    "createdAt": "2025-10-11 15:26:37",
    "imageUrl": "/crmimage/sightseeing/thar-desert-sunset-dunes.jpg",
    "destinationImageUrl": "/crmimage/covers/rajasthan.jpg"
  },
  {
    "id": 254,
    "title": "Arrival from Jaipur/Udaipur/Jodhpur to Ranthambore",
    "cityId": 549,
    "cityName": "Ranthambore",
    "destinationId": 19,
    "destinationName": "Rajasthan",
    "sequence": 1,
    "estimatedHours": 6,
    "startTime": "10:00 AM",
    "createdAt": "2025-10-11 15:26:37",
    "imageUrl": "/crmimage/sightseeing/ranthambore-fort.jpg",
    "destinationImageUrl": "/crmimage/covers/rajasthan.jpg"
  },
  {
    "id": 255,
    "title": "Ranthambore Local Sightseeing",
    "cityId": 549,
    "cityName": "Ranthambore",
    "destinationId": 19,
    "destinationName": "Rajasthan",
    "sequence": 2,
    "estimatedHours": 5,
    "startTime": "10:00 AM",
    "createdAt": "2025-10-11 15:26:37",
    "imageUrl": "/crmimage/sightseeing/ranthambore-padam-lake.jpg",
    "destinationImageUrl": "/crmimage/covers/rajasthan.jpg"
  },
  {
    "id": 256,
    "title": "Ranthambore Safari (At Own Cost)",
    "cityId": 549,
    "cityName": "Ranthambore",
    "destinationId": 19,
    "destinationName": "Rajasthan",
    "sequence": 3,
    "estimatedHours": 5,
    "startTime": "10:00 AM",
    "createdAt": "2025-10-11 15:26:37",
    "imageUrl": "/crmimage/sightseeing/ranthambore-tiger-safari.jpg",
    "destinationImageUrl": "/crmimage/covers/rajasthan.jpg"
  },
  {
    "id": 674,
    "title": "Udaipur Sightseeing",
    "cityId": 168,
    "cityName": "Udaipur",
    "destinationId": 19,
    "destinationName": "Rajasthan",
    "sequence": 1,
    "estimatedHours": null,
    "startTime": null,
    "createdAt": "2026-10-30 13:06:17",
    "imageUrl": "/crmimage/sightseeing/udaipur-city-palace.jpg",
    "destinationImageUrl": "/crmimage/covers/rajasthan.jpg"
  },
  {
    "id": 675,
    "title": "Udaipur – Departure",
    "cityId": 168,
    "cityName": "Udaipur",
    "destinationId": 19,
    "destinationName": "Rajasthan",
    "sequence": 2,
    "estimatedHours": null,
    "startTime": null,
    "createdAt": "2026-10-30 13:10:02",
    "imageUrl": "/crmimage/sightseeing/udaipur-lake-pichola.jpg",
    "destinationImageUrl": "/crmimage/covers/rajasthan.jpg"
  },
  {
    "id": 286,
    "title": "Arrival at Mahe & Transfer to Hotel",
    "cityId": 552,
    "cityName": "Mahe Island",
    "destinationId": 22,
    "destinationName": "Seychelles",
    "sequence": 1,
    "estimatedHours": 3,
    "startTime": "10:00 AM",
    "createdAt": "2025-10-11 15:26:37",
    "imageUrl": "/crmimage/sightseeing/seychelles-mahe-beau-vallon.jpg",
    "destinationImageUrl": "/crmimage/covers/seychelles.jpg"
  },
  {
    "id": 287,
    "title": "Reef Safari Full Day ( Semi-submersible + Creole BBQ lunch)",
    "cityId": 552,
    "cityName": "Mahe Island",
    "destinationId": 22,
    "destinationName": "Seychelles",
    "sequence": 2,
    "estimatedHours": 8,
    "startTime": "08:00 AM",
    "createdAt": "2025-10-11 15:26:37",
    "imageUrl": "/crmimage/sightseeing/seychelles-sainte-anne-reef.jpg",
    "destinationImageUrl": "/crmimage/covers/seychelles.jpg"
  },
  {
    "id": 288,
    "title": "La Digue Full Day : Bikes and Beaches Without Lunch",
    "cityId": 552,
    "cityName": "Mahe Island",
    "destinationId": 22,
    "destinationName": "Seychelles",
    "sequence": 3,
    "estimatedHours": 8,
    "startTime": "08:00 AM",
    "createdAt": "2025-10-11 15:26:37",
    "imageUrl": "/crmimage/sightseeing/seychelles-la-digue-argent.jpg",
    "destinationImageUrl": "/crmimage/covers/seychelles.jpg"
  },
  {
    "id": 289,
    "title": "Mahe island Full Day tour with lunch at local restaurant",
    "cityId": 552,
    "cityName": "Mahe Island",
    "destinationId": 22,
    "destinationName": "Seychelles",
    "sequence": 4,
    "estimatedHours": 8,
    "startTime": "08:00 AM",
    "createdAt": "2025-10-11 15:26:37",
    "imageUrl": "/crmimage/sightseeing/seychelles-mahe-intendance.jpg",
    "destinationImageUrl": "/crmimage/covers/seychelles.jpg"
  },
  {
    "id": 290,
    "title": "Glass Bottom Boat with Lunch",
    "cityId": 552,
    "cityName": "Mahe Island",
    "destinationId": 22,
    "destinationName": "Seychelles",
    "sequence": 5,
    "estimatedHours": 6,
    "startTime": "09:00 AM",
    "createdAt": "2025-10-11 15:26:37",
    "imageUrl": "/crmimage/sightseeing/seychelles-coral-reef-boat.jpg",
    "destinationImageUrl": "/crmimage/covers/seychelles.jpg"
  },
  {
    "id": 291,
    "title": "Praslin and La Digue in one full day from Mahe",
    "cityId": 552,
    "cityName": "Mahe Island",
    "destinationId": 22,
    "destinationName": "Seychelles",
    "sequence": 6,
    "estimatedHours": 8,
    "startTime": "08:00 AM",
    "createdAt": "2025-10-11 15:26:37",
    "imageUrl": "/crmimage/sightseeing/seychelles-praslin-anse-lazio.jpg",
    "destinationImageUrl": "/crmimage/covers/seychelles.jpg"
  },
  {
    "id": 78,
    "title": "Pick up from Airport / Hotel Drop to Cruise terminal",
    "cityId": 540,
    "cityName": "Cruise",
    "destinationId": 4,
    "destinationName": "Singapore",
    "sequence": 1,
    "estimatedHours": 2,
    "startTime": "10:00 AM",
    "createdAt": "2025-10-11 15:26:37",
    "imageUrl": "/crmimage/sightseeing/singapore-marina-cruise-terminal.jpg",
    "destinationImageUrl": "/crmimage/covers/singapore.jpg"
  },
  {
    "id": 79,
    "title": "Pick up from Cruise terminal | Drop to Airport/Hotel",
    "cityId": 540,
    "cityName": "Cruise",
    "destinationId": 4,
    "destinationName": "Singapore",
    "sequence": 2,
    "estimatedHours": 2,
    "startTime": "10:00 AM",
    "createdAt": "2025-10-11 15:26:37",
    "imageUrl": "/crmimage/sightseeing/singapore-harbourfront-port-transfer.jpg",
    "destinationImageUrl": "/crmimage/covers/singapore.jpg"
  },
  {
    "id": 39,
    "title": "Singapore Airport Arrival & Hotel Transfer",
    "cityId": 261,
    "cityName": "Singapore",
    "destinationId": 4,
    "destinationName": "Singapore",
    "sequence": 1,
    "estimatedHours": 2,
    "startTime": "10:00 AM",
    "createdAt": "2025-10-11 15:26:37",
    "imageUrl": "/crmimage/Coach1_1766210964.png",
    "destinationImageUrl": "/crmimage/covers/singapore.jpg"
  },
  {
    "id": 144,
    "title": "Marina Bay Sands SkyPark & Gardens by the Bay – Combo",
    "cityId": 261,
    "cityName": "Singapore",
    "destinationId": 4,
    "destinationName": "Singapore",
    "sequence": 2,
    "estimatedHours": 6,
    "startTime": "02:00 PM",
    "createdAt": "2025-10-11 15:26:37",
    "imageUrl": "/crmimage/marina_sands_and_gardens_1764583203.png",
    "destinationImageUrl": "/crmimage/covers/singapore.jpg"
  },
  {
    "id": 42,
    "title": "Universal Studio",
    "cityId": 261,
    "cityName": "Singapore",
    "destinationId": 4,
    "destinationName": "Singapore",
    "sequence": 3,
    "estimatedHours": 8,
    "startTime": "10:00 AM",
    "createdAt": "2025-10-11 15:26:37",
    "imageUrl": "/crmimage/Universal_Studio_1764582721.png",
    "destinationImageUrl": "/crmimage/covers/singapore.jpg"
  },
  {
    "id": 167,
    "title": "Half-Day City Tour Singapore & Sentosa Island – Madame Tussauds",
    "cityId": 261,
    "cityName": "Singapore",
    "destinationId": 4,
    "destinationName": "Singapore",
    "sequence": 4,
    "estimatedHours": 8,
    "startTime": "09:00 AM",
    "createdAt": "2025-10-11 15:26:37",
    "imageUrl": "/crmimage/Sentosa_SIC_1766125125.png",
    "destinationImageUrl": "/crmimage/covers/singapore.jpg"
  },
  {
    "id": 41,
    "title": "Full Day Sentosa",
    "cityId": 261,
    "cityName": "Singapore",
    "destinationId": 4,
    "destinationName": "Singapore",
    "sequence": 5,
    "estimatedHours": 7,
    "startTime": "10:00 AM",
    "createdAt": "2025-10-11 15:26:37",
    "imageUrl": "/crmimage/sentosa_1764582368.png",
    "destinationImageUrl": "/crmimage/covers/singapore.jpg"
  },
  {
    "id": 40,
    "title": "Singapore City Tour",
    "cityId": 261,
    "cityName": "Singapore",
    "destinationId": 4,
    "destinationName": "Singapore",
    "sequence": 6,
    "estimatedHours": 4,
    "startTime": "09:30 AM",
    "createdAt": "2025-10-11 15:26:37",
    "imageUrl": "/crmimage/covers/singapore.jpg",
    "destinationImageUrl": "/crmimage/covers/singapore.jpg"
  },
  {
    "id": 145,
    "title": "Singapore Zoo",
    "cityId": 261,
    "cityName": "Singapore",
    "destinationId": 4,
    "destinationName": "Singapore",
    "sequence": 7,
    "estimatedHours": 3,
    "startTime": "09:00 AM",
    "createdAt": "2025-10-11 15:26:37",
    "imageUrl": "/crmimage/zoo_1764583081.png",
    "destinationImageUrl": "/crmimage/covers/singapore.jpg"
  },
  {
    "id": 43,
    "title": "Gardens by the Bay – Flower Dome and Cloud Forest",
    "cityId": 261,
    "cityName": "Singapore",
    "destinationId": 4,
    "destinationName": "Singapore",
    "sequence": 8,
    "estimatedHours": 4,
    "startTime": "10:00 AM",
    "createdAt": "2025-10-11 15:26:37",
    "imageUrl": "/crmimage/Gardens_by_the_bay_1764582884.png",
    "destinationImageUrl": "/crmimage/covers/singapore.jpg"
  },
  {
    "id": 277,
    "title": "Marina Bay Sands SkyPark Observation Deck",
    "cityId": 261,
    "cityName": "Singapore",
    "destinationId": 4,
    "destinationName": "Singapore",
    "sequence": 9,
    "estimatedHours": 2,
    "startTime": "05:00 PM",
    "createdAt": "2025-10-11 15:26:37",
    "imageUrl": "/crmimage/sightseeing/singapore-marina-bay-skypark.jpg",
    "destinationImageUrl": "/crmimage/covers/singapore.jpg"
  },
  {
    "id": 399,
    "title": "6-in-1 Wildlife Adventure – Singapore",
    "cityId": 261,
    "cityName": "Singapore",
    "destinationId": 4,
    "destinationName": "Singapore",
    "sequence": 10,
    "estimatedHours": null,
    "startTime": null,
    "createdAt": "2025-11-25 14:46:28",
    "imageUrl": "/crmimage/sightseeing/singapore-river-wonders-mandai.jpg",
    "destinationImageUrl": "/crmimage/covers/singapore.jpg"
  },
  {
    "id": 77,
    "title": "Night Safari",
    "cityId": 261,
    "cityName": "Singapore",
    "destinationId": 4,
    "destinationName": "Singapore",
    "sequence": 11,
    "estimatedHours": 5,
    "startTime": "05:00 PM",
    "createdAt": "2025-10-11 15:26:37",
    "imageUrl": "/crmimage/Night_safari_1764582807.png",
    "destinationImageUrl": "/crmimage/covers/singapore.jpg"
  },
  {
    "id": 80,
    "title": "Transfer from Singapore to Kuala Lumpur - Standard AC Coach",
    "cityId": 261,
    "cityName": "Singapore",
    "destinationId": 4,
    "destinationName": "Singapore",
    "sequence": 14,
    "estimatedHours": 7,
    "startTime": "09:00 AM",
    "createdAt": "2025-10-11 15:26:37",
    "imageUrl": "/crmimage/sightseeing/singapore-tuas-second-link-coach.jpg",
    "destinationImageUrl": "/crmimage/covers/singapore.jpg"
  },
  {
    "id": 278,
    "title": "Museum of Ice Cream",
    "cityId": 261,
    "cityName": "Singapore",
    "destinationId": 4,
    "destinationName": "Singapore",
    "sequence": 15,
    "estimatedHours": 2,
    "startTime": "10:00 AM",
    "createdAt": "2025-10-11 15:26:37",
    "imageUrl": "/crmimage/sightseeing/singapore-clarke-quay.jpg",
    "destinationImageUrl": "/crmimage/covers/singapore.jpg"
  },
  {
    "id": 284,
    "title": "Singapore Hotel to Harbour Transfer",
    "cityId": 261,
    "cityName": "Singapore",
    "destinationId": 4,
    "destinationName": "Singapore",
    "sequence": 16,
    "estimatedHours": 0.5,
    "startTime": "10:00 AM",
    "createdAt": "2025-10-11 15:26:37",
    "imageUrl": "/crmimage/cruise_to_hote__1766211174.png",
    "destinationImageUrl": "/crmimage/covers/singapore.jpg"
  },
  {
    "id": 319,
    "title": "Singapore Oceanarium S.E.A. Aquarium",
    "cityId": 261,
    "cityName": "Singapore",
    "destinationId": 4,
    "destinationName": "Singapore",
    "sequence": 17,
    "estimatedHours": 3,
    "startTime": "10:00 AM",
    "createdAt": "2025-10-11 15:26:37",
    "imageUrl": "/crmimage/sightseeing/singapore-sea-aquarium-sentosa.jpg",
    "destinationImageUrl": "/crmimage/covers/singapore.jpg"
  },
  {
    "id": 320,
    "title": "Singapore River Cruise",
    "cityId": 261,
    "cityName": "Singapore",
    "destinationId": 4,
    "destinationName": "Singapore",
    "sequence": 18,
    "estimatedHours": 2,
    "startTime": "12:00 PM",
    "createdAt": "2025-10-11 15:26:37",
    "imageUrl": "/crmimage/Singapore_cruise_1766209380.png",
    "destinationImageUrl": "/crmimage/covers/singapore.jpg"
  },
  {
    "id": 354,
    "title": "Singapore Airport Tour – Jewel Changi Airport",
    "cityId": 261,
    "cityName": "Singapore",
    "destinationId": 4,
    "destinationName": "Singapore",
    "sequence": 19,
    "estimatedHours": null,
    "startTime": null,
    "createdAt": "2025-11-05 17:02:58",
    "imageUrl": "/crmimage/Airport_Tour_1766210513.png",
    "destinationImageUrl": "/crmimage/covers/singapore.jpg"
  },
  {
    "id": 710,
    "title": "Singapore: ArtScience Museum® teamLab Future World",
    "cityId": 261,
    "cityName": "Singapore",
    "destinationId": 4,
    "destinationName": "Singapore",
    "sequence": 40,
    "estimatedHours": null,
    "startTime": null,
    "createdAt": "2026-11-17 13:08:49",
    "imageUrl": "/crmimage/sightseeing/singapore-artscience-museum.jpg",
    "destinationImageUrl": "/crmimage/covers/singapore.jpg"
  },
  {
    "id": 634,
    "title": "Overnight on Genting Dream Cruise",
    "cityId": 261,
    "cityName": "Singapore",
    "destinationId": 4,
    "destinationName": "Singapore",
    "sequence": 41,
    "estimatedHours": null,
    "startTime": null,
    "createdAt": "2026-07-10 14:24:24",
    "imageUrl": "/crmimage/sightseeing/singapore-cruise-centre.jpg",
    "destinationImageUrl": "/crmimage/covers/singapore.jpg"
  },
  {
    "id": 306,
    "title": "Hotel to transfer to Singapore Airport",
    "cityId": 261,
    "cityName": "Singapore",
    "destinationId": 4,
    "destinationName": "Singapore",
    "sequence": 42,
    "estimatedHours": 5,
    "startTime": "09:00 AM",
    "createdAt": "2025-10-11 15:26:37",
    "imageUrl": "/crmimage/sightseeing/singapore-changi-terminal-departure.jpg",
    "destinationImageUrl": "/crmimage/covers/singapore.jpg"
  },
  {
    "id": 707,
    "title": "Singapore Mandai Wildlife",
    "cityId": 261,
    "cityName": "Singapore",
    "destinationId": 4,
    "destinationName": "Singapore",
    "sequence": 43,
    "estimatedHours": null,
    "startTime": null,
    "createdAt": "2026-11-17 11:47:40",
    "imageUrl": "/crmimage/sightseeing/singapore-mandai-bird-paradise.jpg",
    "destinationImageUrl": "/crmimage/covers/singapore.jpg"
  },
  {
    "id": 709,
    "title": "Half-Day City Tour",
    "cityId": 261,
    "cityName": "Singapore",
    "destinationId": 4,
    "destinationName": "Singapore",
    "sequence": 44,
    "estimatedHours": null,
    "startTime": null,
    "createdAt": "2026-11-17 12:56:25",
    "imageUrl": "/crmimage/Singapore_city_tour_1764582267.png",
    "destinationImageUrl": "/crmimage/covers/singapore.jpg"
  },
  {
    "id": 720,
    "title": "Singapore Flyer",
    "cityId": 261,
    "cityName": "Singapore",
    "destinationId": 4,
    "destinationName": "Singapore",
    "sequence": 59,
    "estimatedHours": null,
    "startTime": null,
    "createdAt": "2026-11-19 14:52:00",
    "imageUrl": "/crmimage/sightseeing/singapore-flyer.jpg",
    "destinationImageUrl": "/crmimage/covers/singapore.jpg"
  },
  {
    "id": 434,
    "title": "Table Mountain National Park",
    "cityId": 560,
    "cityName": "Cape Town",
    "destinationId": 29,
    "destinationName": "South Africa",
    "sequence": 1,
    "estimatedHours": 4,
    "startTime": "07:00 AM",
    "createdAt": "2025-12-18 10:52:11",
    "imageUrl": "/crmimage/Table_mount_CT_1766035331.png",
    "destinationImageUrl": "/crmimage/Table_mount_CT_1766035331.png"
  },
  {
    "id": 435,
    "title": "Iziko South African Museum",
    "cityId": 560,
    "cityName": "Cape Town",
    "destinationId": 29,
    "destinationName": "South Africa",
    "sequence": 2,
    "estimatedHours": 2.5,
    "startTime": "11:00 AM",
    "createdAt": "2025-12-18 11:19:03",
    "imageUrl": "/crmimage/Iziko_South_African_Museum_1766036943.png",
    "destinationImageUrl": "/crmimage/Table_mount_CT_1766035331.png"
  },
  {
    "id": 436,
    "title": "Castle of Good Hope",
    "cityId": 560,
    "cityName": "Cape Town",
    "destinationId": 29,
    "destinationName": "South Africa",
    "sequence": 3,
    "estimatedHours": 2,
    "startTime": "03:00 PM",
    "createdAt": "2025-12-18 11:25:09",
    "imageUrl": "/crmimage/sightseeing/sa-castle-good-hope.jpg",
    "destinationImageUrl": "/crmimage/Table_mount_CT_1766035331.png"
  },
  {
    "id": 437,
    "title": "Bo-Kaap",
    "cityId": 560,
    "cityName": "Cape Town",
    "destinationId": 29,
    "destinationName": "South Africa",
    "sequence": 4,
    "estimatedHours": 1.5,
    "startTime": "01:00 PM",
    "createdAt": "2025-12-18 11:35:10",
    "imageUrl": "/crmimage/Bo-Kaap_1766037910.png",
    "destinationImageUrl": "/crmimage/Table_mount_CT_1766035331.png"
  },
  {
    "id": 438,
    "title": "Slave Lodge",
    "cityId": 560,
    "cityName": "Cape Town",
    "destinationId": 29,
    "destinationName": "South Africa",
    "sequence": 5,
    "estimatedHours": 1,
    "startTime": "12:00 PM",
    "createdAt": "2025-12-18 11:42:54",
    "imageUrl": "/crmimage/Slave_Lodges_1766038374.png",
    "destinationImageUrl": "/crmimage/Table_mount_CT_1766035331.png"
  },
  {
    "id": 439,
    "title": "Greenmarket Square",
    "cityId": 560,
    "cityName": "Cape Town",
    "destinationId": 29,
    "destinationName": "South Africa",
    "sequence": 6,
    "estimatedHours": 1,
    "startTime": "02:00 PM",
    "createdAt": "2025-12-18 11:50:57",
    "imageUrl": "/crmimage/sightseeing/sa-greenmarket-square.jpg",
    "destinationImageUrl": "/crmimage/Table_mount_CT_1766035331.png"
  },
  {
    "id": 440,
    "title": "Hout Bay Harbour",
    "cityId": 560,
    "cityName": "Cape Town",
    "destinationId": 29,
    "destinationName": "South Africa",
    "sequence": 7,
    "estimatedHours": 3,
    "startTime": "10:00 AM",
    "createdAt": "2025-12-18 12:10:12",
    "imageUrl": "/crmimage/Hout_1766040012.png",
    "destinationImageUrl": "/crmimage/Table_mount_CT_1766035331.png"
  },
  {
    "id": 441,
    "title": "Boulders Beach",
    "cityId": 560,
    "cityName": "Cape Town",
    "destinationId": 29,
    "destinationName": "South Africa",
    "sequence": 8,
    "estimatedHours": 1,
    "startTime": null,
    "createdAt": "2025-12-18 12:14:24",
    "imageUrl": "/crmimage/Boulders_Beach_1766040264.png",
    "destinationImageUrl": "/crmimage/Table_mount_CT_1766035331.png"
  },
  {
    "id": 442,
    "title": "Cape of Good Hope Nature Reserve",
    "cityId": 560,
    "cityName": "Cape Town",
    "destinationId": 29,
    "destinationName": "South Africa",
    "sequence": 9,
    "estimatedHours": 2,
    "startTime": "09:00 AM",
    "createdAt": "2025-12-18 12:21:24",
    "imageUrl": "/crmimage/Cape_of_Good_Hope_Nature_Reserve_1766040684.png",
    "destinationImageUrl": "/crmimage/Table_mount_CT_1766035331.png"
  },
  {
    "id": 443,
    "title": "Muizenberg Beach",
    "cityId": 560,
    "cityName": "Cape Town",
    "destinationId": 29,
    "destinationName": "South Africa",
    "sequence": 10,
    "estimatedHours": 1,
    "startTime": null,
    "createdAt": "2025-12-18 12:32:11",
    "imageUrl": "/crmimage/sightseeing/sa-muizenberg-beach.jpg",
    "destinationImageUrl": "/crmimage/Table_mount_CT_1766035331.png"
  },
  {
    "id": 444,
    "title": "Oudtshoorn",
    "cityId": 560,
    "cityName": "Cape Town",
    "destinationId": 29,
    "destinationName": "South Africa",
    "sequence": 11,
    "estimatedHours": 10,
    "startTime": null,
    "createdAt": "2025-12-18 13:49:55",
    "imageUrl": "/crmimage/Oudtshoor_1766046027.png",
    "destinationImageUrl": "/crmimage/Table_mount_CT_1766035331.png"
  },
  {
    "id": 445,
    "title": "Knysna",
    "cityId": 560,
    "cityName": "Cape Town",
    "destinationId": 29,
    "destinationName": "South Africa",
    "sequence": 12,
    "estimatedHours": 10,
    "startTime": null,
    "createdAt": "2025-12-18 14:00:41",
    "imageUrl": "/crmimage/Knysna_1766046641.png",
    "destinationImageUrl": "/crmimage/Table_mount_CT_1766035331.png"
  },
  {
    "id": 461,
    "title": "Golden Mile Beach",
    "cityId": 563,
    "cityName": "Durban",
    "destinationId": 29,
    "destinationName": "South Africa",
    "sequence": 1,
    "estimatedHours": 3,
    "startTime": null,
    "createdAt": "2025-12-19 10:40:54",
    "imageUrl": "/crmimage/sightseeing/sa-durban-golden-mile.jpg",
    "destinationImageUrl": "/crmimage/Table_mount_CT_1766035331.png"
  },
  {
    "id": 462,
    "title": "uShaka Marine World",
    "cityId": 563,
    "cityName": "Durban",
    "destinationId": 29,
    "destinationName": "South Africa",
    "sequence": 2,
    "estimatedHours": 6,
    "startTime": null,
    "createdAt": "2025-12-19 10:47:15",
    "imageUrl": "/crmimage/uShaka_Marine_World_1766121435.png",
    "destinationImageUrl": "/crmimage/Table_mount_CT_1766035331.png"
  },
  {
    "id": 463,
    "title": "Moses Mabhida Stadium",
    "cityId": 563,
    "cityName": "Durban",
    "destinationId": 29,
    "destinationName": "South Africa",
    "sequence": 3,
    "estimatedHours": 1.98,
    "startTime": null,
    "createdAt": "2025-12-19 10:51:51",
    "imageUrl": "/crmimage/sightseeing/sa-moses-mabhida-stadium.jpg",
    "destinationImageUrl": "/crmimage/Table_mount_CT_1766035331.png"
  },
  {
    "id": 464,
    "title": "Durban Botanic Gardens",
    "cityId": 563,
    "cityName": "Durban",
    "destinationId": 29,
    "destinationName": "South Africa",
    "sequence": 4,
    "estimatedHours": 1.5,
    "startTime": null,
    "createdAt": "2025-12-19 10:54:39",
    "imageUrl": "/crmimage/Durban_Garden_1766121879.png",
    "destinationImageUrl": "/crmimage/Table_mount_CT_1766035331.png"
  },
  {
    "id": 466,
    "title": "Victoria Street Market",
    "cityId": 563,
    "cityName": "Durban",
    "destinationId": 29,
    "destinationName": "South Africa",
    "sequence": 5,
    "estimatedHours": 1,
    "startTime": null,
    "createdAt": "2025-12-19 10:58:31",
    "imageUrl": "/crmimage/sightseeing/sa-durban-victoria-market.jpg",
    "destinationImageUrl": "/crmimage/Table_mount_CT_1766035331.png"
  },
  {
    "id": 468,
    "title": "Umgeni River Bird Park",
    "cityId": 563,
    "cityName": "Durban",
    "destinationId": 29,
    "destinationName": "South Africa",
    "sequence": 6,
    "estimatedHours": 1.5,
    "startTime": null,
    "createdAt": "2025-12-19 11:03:12",
    "imageUrl": "/crmimage/sightseeing/sa-umgeni-bird-park.jpg",
    "destinationImageUrl": "/crmimage/Table_mount_CT_1766035331.png"
  },
  {
    "id": 469,
    "title": "Suncoast Casino & Entertainment World",
    "cityId": 563,
    "cityName": "Durban",
    "destinationId": 29,
    "destinationName": "South Africa",
    "sequence": 7,
    "estimatedHours": 2,
    "startTime": null,
    "createdAt": "2025-12-19 11:06:39",
    "imageUrl": "/crmimage/Suncoast_Casino___Entertainment_World_1766122598.png",
    "destinationImageUrl": "/crmimage/Table_mount_CT_1766035331.png"
  },
  {
    "id": 470,
    "title": "KwaZulu-Natal Sharks Board & Maritime Centre of Excellence",
    "cityId": 563,
    "cityName": "Durban",
    "destinationId": 29,
    "destinationName": "South Africa",
    "sequence": 8,
    "estimatedHours": 1,
    "startTime": null,
    "createdAt": "2025-12-19 11:10:13",
    "imageUrl": "/crmimage/sightseeing/sa-ushaka-marine-durban.jpg",
    "destinationImageUrl": "/crmimage/Table_mount_CT_1766035331.png"
  },
  {
    "id": 446,
    "title": "Outeniqua Transport Museum",
    "cityId": 566,
    "cityName": "George",
    "destinationId": 29,
    "destinationName": "South Africa",
    "sequence": 1,
    "estimatedHours": 1,
    "startTime": null,
    "createdAt": "2025-12-18 14:15:25",
    "imageUrl": "/crmimage/sightseeing/sa-outeniqua-transport-museum.jpg",
    "destinationImageUrl": "/crmimage/Table_mount_CT_1766035331.png"
  },
  {
    "id": 447,
    "title": "Garden Route Botanical Garden",
    "cityId": 566,
    "cityName": "George",
    "destinationId": 29,
    "destinationName": "South Africa",
    "sequence": 2,
    "estimatedHours": 1,
    "startTime": null,
    "createdAt": "2025-12-18 14:18:52",
    "imageUrl": "/crmimage/sightseeing/sa-garden-route-forest.jpg",
    "destinationImageUrl": "/crmimage/Table_mount_CT_1766035331.png"
  },
  {
    "id": 448,
    "title": "Victoria Bay (Vic Bay)",
    "cityId": 566,
    "cityName": "George",
    "destinationId": 29,
    "destinationName": "South Africa",
    "sequence": 3,
    "estimatedHours": 1,
    "startTime": null,
    "createdAt": "2025-12-18 15:16:16",
    "imageUrl": "/crmimage/sightseeing/sa-victoria-bay-george.jpg",
    "destinationImageUrl": "/crmimage/Table_mount_CT_1766035331.png"
  },
  {
    "id": 449,
    "title": "George Peak Viewpoint",
    "cityId": 566,
    "cityName": "George",
    "destinationId": 29,
    "destinationName": "South Africa",
    "sequence": 4,
    "estimatedHours": 1,
    "startTime": null,
    "createdAt": "2025-12-18 15:19:14",
    "imageUrl": "/crmimage/George_Peak_Viewpoint_1766051354.png",
    "destinationImageUrl": "/crmimage/Table_mount_CT_1766035331.png"
  },
  {
    "id": 450,
    "title": "Redberry Farm",
    "cityId": 566,
    "cityName": "George",
    "destinationId": 29,
    "destinationName": "South Africa",
    "sequence": 5,
    "estimatedHours": 1,
    "startTime": null,
    "createdAt": "2025-12-18 17:20:23",
    "imageUrl": "/crmimage/sightseeing/sa-george-outeniqua-farm.jpg",
    "destinationImageUrl": "/crmimage/Table_mount_CT_1766035331.png"
  },
  {
    "id": 451,
    "title": "Map of Africa Viewpoint",
    "cityId": 566,
    "cityName": "George",
    "destinationId": 29,
    "destinationName": "South Africa",
    "sequence": 6,
    "estimatedHours": 0.3,
    "startTime": "10:00 AM",
    "createdAt": "2025-12-18 17:23:23",
    "imageUrl": "/crmimage/sightseeing/sa-map-of-africa-viewpoint.jpg",
    "destinationImageUrl": "/crmimage/Table_mount_CT_1766035331.png"
  },
  {
    "id": 452,
    "title": "Sun City",
    "cityId": 561,
    "cityName": "Johannesburg",
    "destinationId": 29,
    "destinationName": "South Africa",
    "sequence": 1,
    "estimatedHours": 10,
    "startTime": null,
    "createdAt": "2025-12-18 17:32:54",
    "imageUrl": "/crmimage/sightseeing/sa-sun-city-resort.jpg",
    "destinationImageUrl": "/crmimage/Table_mount_CT_1766035331.png"
  },
  {
    "id": 453,
    "title": "Apartheid Museum",
    "cityId": 561,
    "cityName": "Johannesburg",
    "destinationId": 29,
    "destinationName": "South Africa",
    "sequence": 2,
    "estimatedHours": 2.5,
    "startTime": null,
    "createdAt": "2025-12-18 17:38:47",
    "imageUrl": "/crmimage/sightseeing/sa-apartheid-museum.jpg",
    "destinationImageUrl": "/crmimage/Table_mount_CT_1766035331.png"
  },
  {
    "id": 454,
    "title": "Hector Pieterson Memorial & Museum",
    "cityId": 561,
    "cityName": "Johannesburg",
    "destinationId": 29,
    "destinationName": "South Africa",
    "sequence": 3,
    "estimatedHours": 1,
    "startTime": null,
    "createdAt": "2025-12-18 17:47:35",
    "imageUrl": "/crmimage/Hector_Pieterson_Memorial___Museum_1766060255.png",
    "destinationImageUrl": "/crmimage/Table_mount_CT_1766035331.png"
  },
  {
    "id": 455,
    "title": "Nelson Mandela House",
    "cityId": 561,
    "cityName": "Johannesburg",
    "destinationId": 29,
    "destinationName": "South Africa",
    "sequence": 4,
    "estimatedHours": 1,
    "startTime": null,
    "createdAt": "2025-12-18 17:51:12",
    "imageUrl": "/crmimage/sightseeing/sa-mandela-house-soweto.jpg",
    "destinationImageUrl": "/crmimage/Table_mount_CT_1766035331.png"
  },
  {
    "id": 456,
    "title": "Gold Reef City",
    "cityId": 561,
    "cityName": "Johannesburg",
    "destinationId": 29,
    "destinationName": "South Africa",
    "sequence": 5,
    "estimatedHours": 7,
    "startTime": null,
    "createdAt": "2025-12-18 18:06:23",
    "imageUrl": "/crmimage/Gold_Reef_City_1766061383.png",
    "destinationImageUrl": "/crmimage/Table_mount_CT_1766035331.png"
  },
  {
    "id": 457,
    "title": "Johannesburg Botanical Garden & Emmarentia Dam",
    "cityId": 561,
    "cityName": "Johannesburg",
    "destinationId": 29,
    "destinationName": "South Africa",
    "sequence": 6,
    "estimatedHours": 1,
    "startTime": null,
    "createdAt": "2025-12-18 18:28:24",
    "imageUrl": "/crmimage/BG_1766062704.png",
    "destinationImageUrl": "/crmimage/Table_mount_CT_1766035331.png"
  },
  {
    "id": 458,
    "title": "Johannesburg Zoo",
    "cityId": 561,
    "cityName": "Johannesburg",
    "destinationId": 29,
    "destinationName": "South Africa",
    "sequence": 7,
    "estimatedHours": 3,
    "startTime": null,
    "createdAt": "2025-12-18 18:34:40",
    "imageUrl": "/crmimage/Johannesburg_Zoo_1766063080.png",
    "destinationImageUrl": "/crmimage/Table_mount_CT_1766035331.png"
  },
  {
    "id": 459,
    "title": "Maboneng Precinct",
    "cityId": 561,
    "cityName": "Johannesburg",
    "destinationId": 29,
    "destinationName": "South Africa",
    "sequence": 8,
    "estimatedHours": 2,
    "startTime": null,
    "createdAt": "2025-12-18 18:39:33",
    "imageUrl": "/crmimage/Johannesburg_1765976990.png",
    "destinationImageUrl": "/crmimage/Table_mount_CT_1766035331.png"
  },
  {
    "id": 460,
    "title": "Kruger National Park",
    "cityId": 561,
    "cityName": "Johannesburg",
    "destinationId": 29,
    "destinationName": "South Africa",
    "sequence": 9,
    "estimatedHours": 10,
    "startTime": null,
    "createdAt": "2025-12-18 18:56:56",
    "imageUrl": "/crmimage/Kruger_National_Park_1766064416.png",
    "destinationImageUrl": "/crmimage/Table_mount_CT_1766035331.png"
  },
  {
    "id": 471,
    "title": "Addo Elephant National Park",
    "cityId": 564,
    "cityName": "Port Elizabeth",
    "destinationId": 29,
    "destinationName": "South Africa",
    "sequence": 1,
    "estimatedHours": 5,
    "startTime": null,
    "createdAt": "2025-12-19 11:16:26",
    "imageUrl": "/crmimage/sightseeing/sa-addo-elephant-park.jpg",
    "destinationImageUrl": "/crmimage/Table_mount_CT_1766035331.png"
  },
  {
    "id": 472,
    "title": "Kings Beach",
    "cityId": 564,
    "cityName": "Port Elizabeth",
    "destinationId": 29,
    "destinationName": "South Africa",
    "sequence": 2,
    "estimatedHours": 1.5,
    "startTime": null,
    "createdAt": "2025-12-19 11:26:14",
    "imageUrl": "/crmimage/sightseeing/sa-kings-beach-pe.jpg",
    "destinationImageUrl": "/crmimage/Table_mount_CT_1766035331.png"
  },
  {
    "id": 473,
    "title": "Hobie Beach",
    "cityId": 564,
    "cityName": "Port Elizabeth",
    "destinationId": 29,
    "destinationName": "South Africa",
    "sequence": 3,
    "estimatedHours": 1.5,
    "startTime": null,
    "createdAt": "2025-12-19 11:29:06",
    "imageUrl": "/crmimage/sightseeing/sa-hobie-beach-pe.jpg",
    "destinationImageUrl": "/crmimage/Table_mount_CT_1766035331.png"
  },
  {
    "id": 474,
    "title": "Humewood Beach",
    "cityId": 564,
    "cityName": "Port Elizabeth",
    "destinationId": 29,
    "destinationName": "South Africa",
    "sequence": 4,
    "estimatedHours": 1.5,
    "startTime": null,
    "createdAt": "2025-12-19 11:32:27",
    "imageUrl": "/crmimage/sightseeing/sa-humewood-beach-pe.jpg",
    "destinationImageUrl": "/crmimage/Table_mount_CT_1766035331.png"
  },
  {
    "id": 475,
    "title": "Donkin Reserve & Lighthouse",
    "cityId": 564,
    "cityName": "Port Elizabeth",
    "destinationId": 29,
    "destinationName": "South Africa",
    "sequence": 5,
    "estimatedHours": 0.3,
    "startTime": null,
    "createdAt": "2025-12-19 11:38:09",
    "imageUrl": "/crmimage/DONKIN_RESERVE__PYRAMID_AND_LIGHTHOUSE_1766124489.png",
    "destinationImageUrl": "/crmimage/Table_mount_CT_1766035331.png"
  },
  {
    "id": 476,
    "title": "The Boardwalk Casino & Entertainment World",
    "cityId": 564,
    "cityName": "Port Elizabeth",
    "destinationId": 29,
    "destinationName": "South Africa",
    "sequence": 6,
    "estimatedHours": 2,
    "startTime": null,
    "createdAt": "2025-12-19 11:42:22",
    "imageUrl": "/crmimage/The_Boardwalk_Casino___Entertainment_World_1766124742.png",
    "destinationImageUrl": "/crmimage/Table_mount_CT_1766035331.png"
  },
  {
    "id": 477,
    "title": "Kragga Kamma Game Park",
    "cityId": 564,
    "cityName": "Port Elizabeth",
    "destinationId": 29,
    "destinationName": "South Africa",
    "sequence": 7,
    "estimatedHours": 3,
    "startTime": null,
    "createdAt": "2025-12-19 11:52:06",
    "imageUrl": "/crmimage/sightseeing/sa-kragga-kamma-safari.jpg",
    "destinationImageUrl": "/crmimage/Table_mount_CT_1766035331.png"
  },
  {
    "id": 478,
    "title": "Sardinia Bay Nature Reserve",
    "cityId": 564,
    "cityName": "Port Elizabeth",
    "destinationId": 29,
    "destinationName": "South Africa",
    "sequence": 8,
    "estimatedHours": 2,
    "startTime": null,
    "createdAt": "2025-12-19 17:50:44",
    "imageUrl": "/crmimage/Sardinia_Bay_Nature_Reserve_1766146844.png",
    "destinationImageUrl": "/crmimage/Table_mount_CT_1766035331.png"
  },
  {
    "id": 479,
    "title": "Bayworld Museum Complex",
    "cityId": 564,
    "cityName": "Port Elizabeth",
    "destinationId": 29,
    "destinationName": "South Africa",
    "sequence": 9,
    "estimatedHours": 2,
    "startTime": null,
    "createdAt": "2025-12-19 19:13:58",
    "imageUrl": "/crmimage/sightseeing/sa-bayworld-port-elizabeth.jpg",
    "destinationImageUrl": "/crmimage/Table_mount_CT_1766035331.png"
  },
  {
    "id": 484,
    "title": "Union Buildings",
    "cityId": 562,
    "cityName": "Pretoria",
    "destinationId": 29,
    "destinationName": "South Africa",
    "sequence": 1,
    "estimatedHours": 1,
    "startTime": null,
    "createdAt": "2025-12-22 12:16:09",
    "imageUrl": "/crmimage/sightseeing/sa-union-buildings-pretoria.jpg",
    "destinationImageUrl": "/crmimage/Table_mount_CT_1766035331.png"
  },
  {
    "id": 485,
    "title": "Voortrekker Monument",
    "cityId": 562,
    "cityName": "Pretoria",
    "destinationId": 29,
    "destinationName": "South Africa",
    "sequence": 2,
    "estimatedHours": 1,
    "startTime": null,
    "createdAt": "2025-12-22 12:22:33",
    "imageUrl": "/crmimage/sightseeing/sa-voortrekker-monument.jpg",
    "destinationImageUrl": "/crmimage/Table_mount_CT_1766035331.png"
  },
  {
    "id": 486,
    "title": "Freedom Park",
    "cityId": 562,
    "cityName": "Pretoria",
    "destinationId": 29,
    "destinationName": "South Africa",
    "sequence": 3,
    "estimatedHours": 1,
    "startTime": null,
    "createdAt": "2025-12-22 12:28:00",
    "imageUrl": "/crmimage/freedom_park_south_africa_1766386918.png",
    "destinationImageUrl": "/crmimage/Table_mount_CT_1766035331.png"
  },
  {
    "id": 487,
    "title": "National Zoological Gardens",
    "cityId": 562,
    "cityName": "Pretoria",
    "destinationId": 29,
    "destinationName": "South Africa",
    "sequence": 4,
    "estimatedHours": 3,
    "startTime": null,
    "createdAt": "2025-12-22 12:34:53",
    "imageUrl": "/crmimage/sightseeing/sa-pretoria-zoo.jpg",
    "destinationImageUrl": "/crmimage/Table_mount_CT_1766035331.png"
  },
  {
    "id": 488,
    "title": "Pretoria National Botanical Garden",
    "cityId": 562,
    "cityName": "Pretoria",
    "destinationId": 29,
    "destinationName": "South Africa",
    "sequence": 5,
    "estimatedHours": 1.48,
    "startTime": null,
    "createdAt": "2025-12-22 14:00:35",
    "imageUrl": "/crmimage/sightseeing/sa-pretoria-botanical-garden.jpg",
    "destinationImageUrl": "/crmimage/Table_mount_CT_1766035331.png"
  },
  {
    "id": 489,
    "title": "Austin Roberts Bird Sanctuary",
    "cityId": 562,
    "cityName": "Pretoria",
    "destinationId": 29,
    "destinationName": "South Africa",
    "sequence": 6,
    "estimatedHours": 1,
    "startTime": null,
    "createdAt": "2025-12-22 14:06:09",
    "imageUrl": "/crmimage/sightseeing/sa-austin-roberts-birds.jpg",
    "destinationImageUrl": "/crmimage/Table_mount_CT_1766035331.png"
  },
  {
    "id": 490,
    "title": "Rietvlei Nature Reserve",
    "cityId": 562,
    "cityName": "Pretoria",
    "destinationId": 29,
    "destinationName": "South Africa",
    "sequence": 7,
    "estimatedHours": 3,
    "startTime": null,
    "createdAt": "2025-12-22 14:09:27",
    "imageUrl": "/crmimage/sightseeing/sa-rietvlei-nature-reserve.jpg",
    "destinationImageUrl": "/crmimage/Table_mount_CT_1766035331.png"
  },
  {
    "id": 491,
    "title": "Jacaranda-lined streets",
    "cityId": 562,
    "cityName": "Pretoria",
    "destinationId": 29,
    "destinationName": "South Africa",
    "sequence": 8,
    "estimatedHours": null,
    "startTime": null,
    "createdAt": "2025-12-22 14:23:15",
    "imageUrl": "/crmimage/sightseeing/sa-jacaranda-pretoria.jpg",
    "destinationImageUrl": "/crmimage/Table_mount_CT_1766035331.png"
  },
  {
    "id": 294,
    "title": "Transfer from Kandy to Bentota",
    "cityId": 305,
    "cityName": "Bentota",
    "destinationId": 15,
    "destinationName": "Sri Lanka",
    "sequence": 1,
    "estimatedHours": 5,
    "startTime": "10:00 AM",
    "createdAt": "2025-10-11 15:26:37",
    "imageUrl": "/crmimage/sightseeing/sri-lanka-bentota-beach.jpg",
    "destinationImageUrl": "/crmimage/covers/sri-lanka.jpg"
  },
  {
    "id": 295,
    "title": "Bentota to Galle to Bentota",
    "cityId": 305,
    "cityName": "Bentota",
    "destinationId": 15,
    "destinationName": "Sri Lanka",
    "sequence": 2,
    "estimatedHours": 6,
    "startTime": "10:00 AM",
    "createdAt": "2025-10-11 15:26:37",
    "imageUrl": "/crmimage/sightseeing/sri-lanka-galle-fort.jpg",
    "destinationImageUrl": "/crmimage/covers/sri-lanka.jpg"
  },
  {
    "id": 296,
    "title": "Arrival at Colombo with city tour",
    "cityId": 300,
    "cityName": "Colombo",
    "destinationId": 15,
    "destinationName": "Sri Lanka",
    "sequence": 1,
    "estimatedHours": 7,
    "startTime": "10:00 AM",
    "createdAt": "2025-10-11 15:26:37",
    "imageUrl": "/crmimage/sightseeing/sri-lanka-colombo-city.jpg",
    "destinationImageUrl": "/crmimage/covers/sri-lanka.jpg"
  },
  {
    "id": 292,
    "title": "Arrival at Colombo Airport and Transfer to Kandy",
    "cityId": 301,
    "cityName": "Kandy",
    "destinationId": 15,
    "destinationName": "Sri Lanka",
    "sequence": 1,
    "estimatedHours": 8,
    "startTime": "10:00 AM",
    "createdAt": "2025-10-11 15:26:37",
    "imageUrl": "/crmimage/sightseeing/sri-lanka-pinnawala-kandy.jpg",
    "destinationImageUrl": "/crmimage/covers/sri-lanka.jpg"
  },
  {
    "id": 293,
    "title": "Kandy City tour",
    "cityId": 301,
    "cityName": "Kandy",
    "destinationId": 15,
    "destinationName": "Sri Lanka",
    "sequence": 2,
    "estimatedHours": 6,
    "startTime": "10:00 AM",
    "createdAt": "2025-10-11 15:26:37",
    "imageUrl": "/crmimage/sightseeing/sri-lanka-temple-tooth.jpg",
    "destinationImageUrl": "/crmimage/covers/sri-lanka.jpg"
  },
  {
    "id": 657,
    "title": "Cultural Show",
    "cityId": 301,
    "cityName": "Kandy",
    "destinationId": 15,
    "destinationName": "Sri Lanka",
    "sequence": 3,
    "estimatedHours": null,
    "startTime": null,
    "createdAt": "2026-10-12 18:36:22",
    "imageUrl": "/crmimage/sightseeing/sri-lanka-kandy-dance.jpg",
    "destinationImageUrl": "/crmimage/covers/sri-lanka.jpg"
  },
  {
    "id": 321,
    "title": "Arrival at Bangkok Airport & Hotel Transfer",
    "cityId": 245,
    "cityName": "Bangkok",
    "destinationId": 6,
    "destinationName": "Thailand",
    "sequence": 1,
    "estimatedHours": 2,
    "startTime": "10:00 AM",
    "createdAt": "2025-10-11 15:26:37",
    "imageUrl": "/crmimage/Bangkok_Airport_1763643076.png",
    "destinationImageUrl": "/crmimage/covers/thailand.jpg"
  },
  {
    "id": 385,
    "title": "Bangkok City Tour",
    "cityId": 245,
    "cityName": "Bangkok",
    "destinationId": 6,
    "destinationName": "Thailand",
    "sequence": 2,
    "estimatedHours": 4,
    "startTime": "09:00 AM",
    "createdAt": "2025-11-18 11:18:35",
    "imageUrl": "/crmimage/City_Tour_1_1763643588.png",
    "destinationImageUrl": "/crmimage/covers/thailand.jpg"
  },
  {
    "id": 322,
    "title": "Safari World And Marine Park with Lunch",
    "cityId": 245,
    "cityName": "Bangkok",
    "destinationId": 6,
    "destinationName": "Thailand",
    "sequence": 3,
    "estimatedHours": 7,
    "startTime": "09:00 AM",
    "createdAt": "2025-10-11 15:26:37",
    "imageUrl": "/crmimage/Safriwolrd_marin_park_1763641807.png",
    "destinationImageUrl": "/crmimage/covers/thailand.jpg"
  },
  {
    "id": 376,
    "title": "Dinner Cruise – Chao Phraya Princess",
    "cityId": 245,
    "cityName": "Bangkok",
    "destinationId": 6,
    "destinationName": "Thailand",
    "sequence": 4,
    "estimatedHours": 3,
    "startTime": "07:00 PM",
    "createdAt": "2025-11-17 14:01:32",
    "imageUrl": "/crmimage/Chao_dinner_cruise_1763643562.png",
    "destinationImageUrl": "/crmimage/covers/thailand.jpg"
  },
  {
    "id": 581,
    "title": "Mahanakhon Skywalk",
    "cityId": 245,
    "cityName": "Bangkok",
    "destinationId": 6,
    "destinationName": "Thailand",
    "sequence": 5,
    "estimatedHours": 2,
    "startTime": "04:00 PM",
    "createdAt": "2026-03-29 09:37:48",
    "imageUrl": "/crmimage/sightseeing/thailand-mahanakhon-bangkok.jpg",
    "destinationImageUrl": "/crmimage/covers/thailand.jpg"
  },
  {
    "id": 635,
    "title": "Ayutthaya Day Tour",
    "cityId": 245,
    "cityName": "Bangkok",
    "destinationId": 6,
    "destinationName": "Thailand",
    "sequence": 6,
    "estimatedHours": 9,
    "startTime": "08:00 AM",
    "createdAt": "2026-07-14 15:12:14",
    "imageUrl": "/crmimage/sightseeing/thailand-ayutthaya-ruins.jpg",
    "destinationImageUrl": "/crmimage/covers/thailand.jpg"
  },
  {
    "id": 56,
    "title": "Pattaya to Bangkok Transfer",
    "cityId": 245,
    "cityName": "Bangkok",
    "destinationId": 6,
    "destinationName": "Thailand",
    "sequence": 9,
    "estimatedHours": 2,
    "startTime": "09:00 AM",
    "createdAt": "2025-10-11 15:26:37",
    "imageUrl": "/crmimage/Transfer_from_Pattaya_to_bangkok_1764075284.png",
    "destinationImageUrl": "/crmimage/covers/thailand.jpg"
  },
  {
    "id": 324,
    "title": "Vehicle on Disposal",
    "cityId": 245,
    "cityName": "Bangkok",
    "destinationId": 6,
    "destinationName": "Thailand",
    "sequence": 10,
    "estimatedHours": 8,
    "startTime": "10:00 AM",
    "createdAt": "2025-10-11 15:26:37",
    "imageUrl": "/crmimage/sightseeing/thailand-bangkok-private-car-disposal.jpg",
    "destinationImageUrl": "/crmimage/covers/thailand.jpg"
  },
  {
    "id": 323,
    "title": "Dream World Full Day Park",
    "cityId": 245,
    "cityName": "Bangkok",
    "destinationId": 6,
    "destinationName": "Thailand",
    "sequence": 11,
    "estimatedHours": 7,
    "startTime": "10:00 AM",
    "createdAt": "2025-10-11 15:26:37",
    "imageUrl": "/crmimage/Dream_world_1763642012.png",
    "destinationImageUrl": "/crmimage/covers/thailand.jpg"
  },
  {
    "id": 57,
    "title": "Grand Palace Tour",
    "cityId": 245,
    "cityName": "Bangkok",
    "destinationId": 6,
    "destinationName": "Thailand",
    "sequence": 12,
    "estimatedHours": 5,
    "startTime": "09:00 AM",
    "createdAt": "2025-10-11 15:26:37",
    "imageUrl": "/crmimage/Tourist_at_Wat_Phra_Kaew__Bangkok_1763641242.png",
    "destinationImageUrl": "/crmimage/covers/thailand.jpg"
  },
  {
    "id": 615,
    "title": "SEA LIFE Bangkok Ocean World",
    "cityId": 245,
    "cityName": "Bangkok",
    "destinationId": 6,
    "destinationName": "Thailand",
    "sequence": 13,
    "estimatedHours": 3,
    "startTime": "10:00 AM",
    "createdAt": "2026-05-10 10:48:14",
    "imageUrl": "/crmimage/sightseeing/thailand-sea-life-bangkok.jpg",
    "destinationImageUrl": "/crmimage/covers/thailand.jpg"
  },
  {
    "id": 656,
    "title": "Ferry Transfer – Phi Phi (Tonsai Pier) to Krabi Airport",
    "cityId": 245,
    "cityName": "Bangkok",
    "destinationId": 6,
    "destinationName": "Thailand",
    "sequence": 15,
    "estimatedHours": null,
    "startTime": null,
    "createdAt": "2026-10-12 15:02:02",
    "imageUrl": "/crmimage/sightseeing/thailand-tonsai-pier-krabi-ferry.jpg",
    "destinationImageUrl": "/crmimage/covers/thailand.jpg"
  },
  {
    "id": 659,
    "title": "Krabi to Bangkok Transfer",
    "cityId": 245,
    "cityName": "Bangkok",
    "destinationId": 6,
    "destinationName": "Thailand",
    "sequence": 40,
    "estimatedHours": null,
    "startTime": null,
    "createdAt": "2026-10-14 16:02:28",
    "imageUrl": "/crmimage/Krabi_Airport_1764075689.png",
    "destinationImageUrl": "/crmimage/covers/thailand.jpg"
  },
  {
    "id": 417,
    "title": "Arrival in Chiang Mai, transfer to hotel",
    "cityId": 246,
    "cityName": "Chiang Mai",
    "destinationId": 6,
    "destinationName": "Thailand",
    "sequence": 1,
    "estimatedHours": null,
    "startTime": null,
    "createdAt": "2025-12-03 13:26:52",
    "imageUrl": "/crmimage/sightseeing/thailand-chiang-mai-gate.jpg",
    "destinationImageUrl": "/crmimage/covers/thailand.jpg"
  },
  {
    "id": 418,
    "title": "Chiang Mai Hot Spring, White Temple, Black House, Blue Temple & Golden Triangle Boat Trip (Excluding Donsao Fee) (Shared Transfer)",
    "cityId": 246,
    "cityName": "Chiang Mai",
    "destinationId": 6,
    "destinationName": "Thailand",
    "sequence": 2,
    "estimatedHours": 12,
    "startTime": "07:00 AM",
    "createdAt": "2025-12-03 13:28:34",
    "imageUrl": "/crmimage/White_temple_1791804308.jpg",
    "destinationImageUrl": "/crmimage/covers/thailand.jpg"
  },
  {
    "id": 426,
    "title": "Chiang Mai Hotel - Day Trip to The Chai Lai Orchid Elephant Jungle Expedition",
    "cityId": 246,
    "cityName": "Chiang Mai",
    "destinationId": 6,
    "destinationName": "Thailand",
    "sequence": 3,
    "estimatedHours": 7,
    "startTime": "08:00 AM",
    "createdAt": "2025-12-05 12:41:54",
    "imageUrl": "/crmimage/sightseeing/thailand-chiang-mai-elephant.jpg",
    "destinationImageUrl": "/crmimage/covers/thailand.jpg"
  },
  {
    "id": 427,
    "title": "Bua Tong Sticky Waterfall – Nature & Adventure Experience",
    "cityId": 246,
    "cityName": "Chiang Mai",
    "destinationId": 6,
    "destinationName": "Thailand",
    "sequence": 4,
    "estimatedHours": 5,
    "startTime": "09:00 AM",
    "createdAt": "2025-12-05 12:43:58",
    "imageUrl": "/crmimage/sightseeing/thailand-chiang-mai-waterfall.jpg",
    "destinationImageUrl": "/crmimage/covers/thailand.jpg"
  },
  {
    "id": 103,
    "title": "Angthong Marine Park Full-Day Tour by Speedboat",
    "cityId": 543,
    "cityName": "Ko Samui",
    "destinationId": 6,
    "destinationName": "Thailand",
    "sequence": 1,
    "estimatedHours": 8,
    "startTime": "08:00 AM",
    "createdAt": "2025-10-11 15:26:37",
    "imageUrl": "/crmimage/Ko_sumai_1763643785.png",
    "destinationImageUrl": "/crmimage/covers/thailand.jpg"
  },
  {
    "id": 325,
    "title": "Phuket to Koh Samui Transfer – Shared Transfers & Ferry",
    "cityId": 543,
    "cityName": "Ko Samui",
    "destinationId": 6,
    "destinationName": "Thailand",
    "sequence": 2,
    "estimatedHours": 8,
    "startTime": "10:00 AM",
    "createdAt": "2025-10-11 15:26:37",
    "imageUrl": "/crmimage/Transfer_to_Ko_sumai_1763644117.png",
    "destinationImageUrl": "/crmimage/covers/thailand.jpg"
  },
  {
    "id": 326,
    "title": "Angthong National Marine Park",
    "cityId": 543,
    "cityName": "Ko Samui",
    "destinationId": 6,
    "destinationName": "Thailand",
    "sequence": 3,
    "estimatedHours": 8,
    "startTime": "08:00 AM",
    "createdAt": "2025-10-11 15:26:37",
    "imageUrl": "/crmimage/Marine_park_1763644250.png",
    "destinationImageUrl": "/crmimage/covers/thailand.jpg"
  },
  {
    "id": 327,
    "title": "Koh Samui Hotel to Airport – Private Transfer",
    "cityId": 543,
    "cityName": "Ko Samui",
    "destinationId": 6,
    "destinationName": "Thailand",
    "sequence": 4,
    "estimatedHours": 5,
    "startTime": "08:00 AM",
    "createdAt": "2025-10-11 15:26:37",
    "imageUrl": "/crmimage/sightseeing/thailand-koh-samui-airport-departure.jpg",
    "destinationImageUrl": "/crmimage/covers/thailand.jpg"
  },
  {
    "id": 409,
    "title": "Koh Samui Island Hopping Tour",
    "cityId": 543,
    "cityName": "Ko Samui",
    "destinationId": 6,
    "destinationName": "Thailand",
    "sequence": 5,
    "estimatedHours": 7,
    "startTime": "08:00 AM",
    "createdAt": "2025-12-01 14:31:16",
    "imageUrl": "/crmimage/sightseeing/thailand-koh-samui-islands.jpg",
    "destinationImageUrl": "/crmimage/covers/thailand.jpg"
  },
  {
    "id": 410,
    "title": "Koh Samui Private City Tour",
    "cityId": 543,
    "cityName": "Ko Samui",
    "destinationId": 6,
    "destinationName": "Thailand",
    "sequence": 6,
    "estimatedHours": 5,
    "startTime": "09:00 AM",
    "createdAt": "2025-12-01 14:32:12",
    "imageUrl": "/crmimage/sightseeing/thailand-koh-samui-buddha.jpg",
    "destinationImageUrl": "/crmimage/covers/thailand.jpg"
  },
  {
    "id": 421,
    "title": "Phi Phi Island to Koh Samui – Ferry & Hotel Transfer",
    "cityId": 543,
    "cityName": "Ko Samui",
    "destinationId": 6,
    "destinationName": "Thailand",
    "sequence": 7,
    "estimatedHours": null,
    "startTime": null,
    "createdAt": "2025-12-03 16:26:58",
    "imageUrl": "/crmimage/sightseeing/thailand-koh-samui-ferry.jpg",
    "destinationImageUrl": "/crmimage/covers/thailand.jpg"
  },
  {
    "id": 422,
    "title": "Hotel to Airport Transfer",
    "cityId": 543,
    "cityName": "Ko Samui",
    "destinationId": 6,
    "destinationName": "Thailand",
    "sequence": 8,
    "estimatedHours": null,
    "startTime": null,
    "createdAt": "2025-12-03 16:27:54",
    "imageUrl": "/crmimage/sightseeing/thailand-samui-airport.jpg",
    "destinationImageUrl": "/crmimage/covers/thailand.jpg"
  },
  {
    "id": 430,
    "title": "Phuket Patong to Koh Samui – SIC Transfer",
    "cityId": 543,
    "cityName": "Ko Samui",
    "destinationId": 6,
    "destinationName": "Thailand",
    "sequence": 9,
    "estimatedHours": null,
    "startTime": null,
    "createdAt": "2025-12-05 12:51:57",
    "imageUrl": "/crmimage/sightseeing/thailand-cheow-lan-lake.jpg",
    "destinationImageUrl": "/crmimage/covers/thailand.jpg"
  },
  {
    "id": 618,
    "title": "Bangkok to Koh Samui – Flight Transfer",
    "cityId": 543,
    "cityName": "Ko Samui",
    "destinationId": 6,
    "destinationName": "Thailand",
    "sequence": 10,
    "estimatedHours": null,
    "startTime": null,
    "createdAt": "2026-05-21 11:17:44",
    "imageUrl": "/crmimage/sightseeing/thailand-bangkok-aerial-flight.jpg",
    "destinationImageUrl": "/crmimage/covers/thailand.jpg"
  },
  {
    "id": 45,
    "title": "Arrival – Krabi Airport",
    "cityId": 9,
    "cityName": "Krabi",
    "destinationId": 6,
    "destinationName": "Thailand",
    "sequence": 1,
    "estimatedHours": 1,
    "startTime": "12:00 PM",
    "createdAt": "2025-10-11 15:26:37",
    "imageUrl": "/crmimage/Transfer_from_krabi_1764076176.png",
    "destinationImageUrl": "/crmimage/covers/thailand.jpg"
  },
  {
    "id": 46,
    "title": "Krabi Four Island Tour",
    "cityId": 9,
    "cityName": "Krabi",
    "destinationId": 6,
    "destinationName": "Thailand",
    "sequence": 2,
    "estimatedHours": 7,
    "startTime": "09:00 AM",
    "createdAt": "2025-10-11 15:26:37",
    "imageUrl": "/crmimage/4_Island_tour_1763644468.png",
    "destinationImageUrl": "/crmimage/covers/thailand.jpg"
  },
  {
    "id": 47,
    "title": "Phuket Airport Arrival & Hotel Transfer",
    "cityId": 9,
    "cityName": "Krabi",
    "destinationId": 6,
    "destinationName": "Thailand",
    "sequence": 3,
    "estimatedHours": 1,
    "startTime": null,
    "createdAt": "2025-10-11 15:26:37",
    "imageUrl": "/crmimage/KBV_to_HKT_1764161056.png",
    "destinationImageUrl": "/crmimage/covers/thailand.jpg"
  },
  {
    "id": 61,
    "title": "Krabi Four Island Tour - Longtail boat (Shared)",
    "cityId": 9,
    "cityName": "Krabi",
    "destinationId": 6,
    "destinationName": "Thailand",
    "sequence": 4,
    "estimatedHours": 7,
    "startTime": "08:30 AM",
    "createdAt": "2025-10-11 15:26:37",
    "imageUrl": "/crmimage/Longtail_boat_1763644643.png",
    "destinationImageUrl": "/crmimage/covers/thailand.jpg"
  },
  {
    "id": 190,
    "title": "Phi Phi Island Tour Full Day tour from Krabi",
    "cityId": 9,
    "cityName": "Krabi",
    "destinationId": 6,
    "destinationName": "Thailand",
    "sequence": 5,
    "estimatedHours": 8,
    "startTime": "08:00 AM",
    "createdAt": "2025-10-11 15:26:37",
    "imageUrl": "/crmimage/phi_phi_islands_1763645049.png",
    "destinationImageUrl": "/crmimage/covers/thailand.jpg"
  },
  {
    "id": 168,
    "title": "Transfer from Krabi Airport to Krabi Hotel",
    "cityId": 9,
    "cityName": "Krabi",
    "destinationId": 6,
    "destinationName": "Thailand",
    "sequence": 8,
    "estimatedHours": 1,
    "startTime": null,
    "createdAt": "2025-10-11 15:26:37",
    "imageUrl": "/crmimage/sightseeing/thailand-krabi-airport-transfer.jpg",
    "destinationImageUrl": "/crmimage/covers/thailand.jpg"
  },
  {
    "id": 169,
    "title": "Krabi Island Hopping Tour",
    "cityId": 9,
    "cityName": "Krabi",
    "destinationId": 6,
    "destinationName": "Thailand",
    "sequence": 10,
    "estimatedHours": 7,
    "startTime": "08:30 AM",
    "createdAt": "2025-10-11 15:26:37",
    "imageUrl": "/crmimage/Seven_island_1763645371.png",
    "destinationImageUrl": "/crmimage/covers/thailand.jpg"
  },
  {
    "id": 170,
    "title": "Transfers From Krabi to Phi Phi Island",
    "cityId": 9,
    "cityName": "Krabi",
    "destinationId": 6,
    "destinationName": "Thailand",
    "sequence": 11,
    "estimatedHours": 3,
    "startTime": null,
    "createdAt": "2025-10-11 15:26:37",
    "imageUrl": "/crmimage/sightseeing/thailand-krabi-phi-phi-crossing.jpg",
    "destinationImageUrl": "/crmimage/covers/thailand.jpg"
  },
  {
    "id": 333,
    "title": "Krabi City Tour",
    "cityId": 9,
    "cityName": "Krabi",
    "destinationId": 6,
    "destinationName": "Thailand",
    "sequence": 12,
    "estimatedHours": 4,
    "startTime": "09:00 AM",
    "createdAt": "2025-10-16 13:38:28",
    "imageUrl": "/crmimage/Krabi_tour_1763645929.png",
    "destinationImageUrl": "/crmimage/covers/thailand.jpg"
  },
  {
    "id": 334,
    "title": "Phuket Hotel to Krabi by road transfer",
    "cityId": 9,
    "cityName": "Krabi",
    "destinationId": 6,
    "destinationName": "Thailand",
    "sequence": 13,
    "estimatedHours": 4,
    "startTime": null,
    "createdAt": "2025-10-20 02:45:34",
    "imageUrl": "/crmimage/sightseeing/thailand-phuket-krabi-coastal-road.jpg",
    "destinationImageUrl": "/crmimage/covers/thailand.jpg"
  },
  {
    "id": 361,
    "title": "Transfers from Phi Phi island to Krabi",
    "cityId": 9,
    "cityName": "Krabi",
    "destinationId": 6,
    "destinationName": "Thailand",
    "sequence": 14,
    "estimatedHours": 3,
    "startTime": null,
    "createdAt": "2025-11-12 16:22:11",
    "imageUrl": "/crmimage/sightseeing/thailand-phi-phi-to-krabi-boat.jpg",
    "destinationImageUrl": "/crmimage/covers/thailand.jpg"
  },
  {
    "id": 363,
    "title": "Ferry Transfer – Phi Phi (Tonsai Pier) to Krabi Hotel",
    "cityId": 9,
    "cityName": "Krabi",
    "destinationId": 6,
    "destinationName": "Thailand",
    "sequence": 15,
    "estimatedHours": null,
    "startTime": null,
    "createdAt": "2025-11-12 17:09:45",
    "imageUrl": "/crmimage/tonsai_1763704140.png",
    "destinationImageUrl": "/crmimage/covers/thailand.jpg"
  },
  {
    "id": 658,
    "title": "Krabi 7 Island Sunset Tour",
    "cityId": 9,
    "cityName": "Krabi",
    "destinationId": 6,
    "destinationName": "Thailand",
    "sequence": 16,
    "estimatedHours": 7,
    "startTime": "01:00 PM",
    "createdAt": "2026-10-14 12:09:08",
    "imageUrl": "/crmimage/sightseeing/thailand-krabi-sunset-islands.jpg",
    "destinationImageUrl": "/crmimage/covers/thailand.jpg"
  },
  {
    "id": 661,
    "title": "Phuket Airport Arrival & Transfer to Krabi Hotel",
    "cityId": 9,
    "cityName": "Krabi",
    "destinationId": 6,
    "destinationName": "Thailand",
    "sequence": 32,
    "estimatedHours": null,
    "startTime": null,
    "createdAt": "2026-10-14 16:54:18",
    "imageUrl": "/crmimage/sightseeing/thailand-phuket-airport-to-krabi.jpg",
    "destinationImageUrl": "/crmimage/covers/thailand.jpg"
  },
  {
    "id": 662,
    "title": "Tiger Park",
    "cityId": 9,
    "cityName": "Krabi",
    "destinationId": 6,
    "destinationName": "Thailand",
    "sequence": 33,
    "estimatedHours": 2,
    "startTime": "10:00 AM",
    "createdAt": "2026-10-14 16:56:29",
    "imageUrl": "/crmimage/Topio_1764225870.png",
    "destinationImageUrl": "/crmimage/covers/thailand.jpg"
  },
  {
    "id": 706,
    "title": "Krabi Jungle Tour",
    "cityId": 9,
    "cityName": "Krabi",
    "destinationId": 6,
    "destinationName": "Thailand",
    "sequence": 35,
    "estimatedHours": null,
    "startTime": null,
    "createdAt": "2026-11-14 10:48:00",
    "imageUrl": "/crmimage/sightseeing/thailand-krabi-emerald-pool.jpg",
    "destinationImageUrl": "/crmimage/covers/thailand.jpg"
  },
  {
    "id": 52,
    "title": "Bangkok Airport to Pattaya Hotel Transfer",
    "cityId": 247,
    "cityName": "Pattaya",
    "destinationId": 6,
    "destinationName": "Thailand",
    "sequence": 1,
    "estimatedHours": 1,
    "startTime": "09:00 AM",
    "createdAt": "2025-10-11 15:26:37",
    "imageUrl": "/crmimage/sightseeing/thailand-bangkok-to-pattaya-transfer.jpg",
    "destinationImageUrl": "/crmimage/covers/thailand.jpg"
  },
  {
    "id": 53,
    "title": "Coral Island Tour with Lunch",
    "cityId": 247,
    "cityName": "Pattaya",
    "destinationId": 6,
    "destinationName": "Thailand",
    "sequence": 2,
    "estimatedHours": 6,
    "startTime": "09:00 AM",
    "createdAt": "2025-10-11 15:26:37",
    "imageUrl": "/crmimage/coral_island_1763705149.png",
    "destinationImageUrl": "/crmimage/covers/thailand.jpg"
  },
  {
    "id": 54,
    "title": "Alcazar Cabaret Show",
    "cityId": 247,
    "cityName": "Pattaya",
    "destinationId": 6,
    "destinationName": "Thailand",
    "sequence": 3,
    "estimatedHours": 2,
    "startTime": "06:00 AM",
    "createdAt": "2025-10-11 15:26:37",
    "imageUrl": "/crmimage/alcazar_1763705284.png",
    "destinationImageUrl": "/crmimage/covers/thailand.jpg"
  },
  {
    "id": 358,
    "title": "Nong Nooch Tropical Garden with Lunch",
    "cityId": 247,
    "cityName": "Pattaya",
    "destinationId": 6,
    "destinationName": "Thailand",
    "sequence": 4,
    "estimatedHours": 5,
    "startTime": "09:00 AM",
    "createdAt": "2025-11-11 20:55:02",
    "imageUrl": "/crmimage/Noong_nach_1763707103.png",
    "destinationImageUrl": "/crmimage/covers/thailand.jpg"
  },
  {
    "id": 55,
    "title": "Tiger Topia Sriracha Zoo",
    "cityId": 247,
    "cityName": "Pattaya",
    "destinationId": 6,
    "destinationName": "Thailand",
    "sequence": 5,
    "estimatedHours": 2,
    "startTime": "10:00 AM",
    "createdAt": "2025-10-11 15:26:37",
    "imageUrl": "/crmimage/tiger_park_1763705379.png",
    "destinationImageUrl": "/crmimage/covers/thailand.jpg"
  },
  {
    "id": 177,
    "title": "69 Show Pattaya",
    "cityId": 247,
    "cityName": "Pattaya",
    "destinationId": 6,
    "destinationName": "Thailand",
    "sequence": 6,
    "estimatedHours": 2,
    "startTime": "06:00 PM",
    "createdAt": "2025-10-11 15:26:37",
    "imageUrl": "/crmimage/69_Show_Pattaya_1791807508.jpg",
    "destinationImageUrl": "/crmimage/covers/thailand.jpg"
  },
  {
    "id": 187,
    "title": "Dolphin Show Pattaya",
    "cityId": 247,
    "cityName": "Pattaya",
    "destinationId": 6,
    "destinationName": "Thailand",
    "sequence": 7,
    "estimatedHours": 3,
    "startTime": "11:00 AM",
    "createdAt": "2025-10-11 15:26:37",
    "imageUrl": "/crmimage/sightseeing/thailand-pattaya-dolphin-show.jpg",
    "destinationImageUrl": "/crmimage/covers/thailand.jpg"
  },
  {
    "id": 189,
    "title": "Underwater World Pattaya",
    "cityId": 247,
    "cityName": "Pattaya",
    "destinationId": 6,
    "destinationName": "Thailand",
    "sequence": 8,
    "estimatedHours": 4,
    "startTime": "10:00 AM",
    "createdAt": "2025-10-11 15:26:37",
    "imageUrl": "/crmimage/Underwater_1763706702.png",
    "destinationImageUrl": "/crmimage/covers/thailand.jpg"
  },
  {
    "id": 178,
    "title": "Pattaya City tour",
    "cityId": 247,
    "cityName": "Pattaya",
    "destinationId": 6,
    "destinationName": "Thailand",
    "sequence": 10,
    "estimatedHours": 3,
    "startTime": "09:00 AM",
    "createdAt": "2025-10-11 15:26:37",
    "imageUrl": "/crmimage/City_1_1763705924.png",
    "destinationImageUrl": "/crmimage/covers/thailand.jpg"
  },
  {
    "id": 349,
    "title": "Yatch Party",
    "cityId": 247,
    "cityName": "Pattaya",
    "destinationId": 6,
    "destinationName": "Thailand",
    "sequence": 11,
    "estimatedHours": 6,
    "startTime": "10:00 AM",
    "createdAt": "2025-10-28 16:55:37",
    "imageUrl": "/crmimage/Yatch_1763706963.png",
    "destinationImageUrl": "/crmimage/covers/thailand.jpg"
  },
  {
    "id": 156,
    "title": "Tiger Park Pattaya",
    "cityId": 247,
    "cityName": "Pattaya",
    "destinationId": 6,
    "destinationName": "Thailand",
    "sequence": 15,
    "estimatedHours": 2,
    "startTime": "10:00 AM",
    "createdAt": "2025-10-11 15:26:37",
    "imageUrl": "/crmimage/Small_tiger_1763705774.png",
    "destinationImageUrl": "/crmimage/covers/thailand.jpg"
  },
  {
    "id": 329,
    "title": "Skydiving with Video & Photos",
    "cityId": 247,
    "cityName": "Pattaya",
    "destinationId": 6,
    "destinationName": "Thailand",
    "sequence": 16,
    "estimatedHours": null,
    "startTime": null,
    "createdAt": "2025-10-11 18:16:05",
    "imageUrl": "/crmimage/Sky_dive_1763706861.png",
    "destinationImageUrl": "/crmimage/covers/thailand.jpg"
  },
  {
    "id": 402,
    "title": "Pattaya Floating Market",
    "cityId": 247,
    "cityName": "Pattaya",
    "destinationId": 6,
    "destinationName": "Thailand",
    "sequence": 17,
    "estimatedHours": 2,
    "startTime": "10:00 AM",
    "createdAt": "2025-11-26 17:05:33",
    "imageUrl": "/crmimage/floating_1764226195.png",
    "destinationImageUrl": "/crmimage/covers/thailand.jpg"
  },
  {
    "id": 400,
    "title": "Sanctuary of Truth – Wood Carving Experience",
    "cityId": 247,
    "cityName": "Pattaya",
    "destinationId": 6,
    "destinationName": "Thailand",
    "sequence": 18,
    "estimatedHours": 3,
    "startTime": "10:00 AM",
    "createdAt": "2025-11-25 15:13:25",
    "imageUrl": "/crmimage/Santuary_of_truth_1764225591.png",
    "destinationImageUrl": "/crmimage/covers/thailand.jpg"
  },
  {
    "id": 171,
    "title": "Transfer from Phi Phi Islands to Phuket",
    "cityId": 546,
    "cityName": "Phi Phi Island",
    "destinationId": 6,
    "destinationName": "Thailand",
    "sequence": 1,
    "estimatedHours": 2,
    "startTime": "09:30 AM",
    "createdAt": "2025-10-11 15:26:37",
    "imageUrl": "/crmimage/sightseeing/thailand-phi-phi-phuket-crossing.jpg",
    "destinationImageUrl": "/crmimage/covers/thailand.jpg"
  },
  {
    "id": 359,
    "title": "Transfer to Phi Phi Island from Phuket",
    "cityId": 546,
    "cityName": "Phi Phi Island",
    "destinationId": 6,
    "destinationName": "Thailand",
    "sequence": 2,
    "estimatedHours": null,
    "startTime": null,
    "createdAt": "2025-11-12 16:18:26",
    "imageUrl": "/crmimage/sightseeing/thailand-phuket-to-phi-phi-cruiser.jpg",
    "destinationImageUrl": "/crmimage/covers/thailand.jpg"
  },
  {
    "id": 360,
    "title": "Phi Phi Island Tour by Longtail Boat",
    "cityId": 546,
    "cityName": "Phi Phi Island",
    "destinationId": 6,
    "destinationName": "Thailand",
    "sequence": 3,
    "estimatedHours": null,
    "startTime": null,
    "createdAt": "2025-11-12 16:21:22",
    "imageUrl": "/crmimage/Phi_PHitour_1763707684.png",
    "destinationImageUrl": "/crmimage/covers/thailand.jpg"
  },
  {
    "id": 362,
    "title": "Ferry Transfer – Phuket Hotel to Phi Phi",
    "cityId": 546,
    "cityName": "Phi Phi Island",
    "destinationId": 6,
    "destinationName": "Thailand",
    "sequence": 4,
    "estimatedHours": null,
    "startTime": null,
    "createdAt": "2025-11-12 17:09:22",
    "imageUrl": "/crmimage/sightseeing/thailand-phuket-phi-phi-speedboat.jpg",
    "destinationImageUrl": "/crmimage/covers/thailand.jpg"
  },
  {
    "id": 378,
    "title": "Ferry Transfer – Krabi Hotel to Phi Phi (Tonsai Pier) (Shared Transfer)",
    "cityId": 546,
    "cityName": "Phi Phi Island",
    "destinationId": 6,
    "destinationName": "Thailand",
    "sequence": 5,
    "estimatedHours": null,
    "startTime": null,
    "createdAt": "2025-11-17 14:06:41",
    "imageUrl": "/crmimage/sightseeing/thailand-krabi-to-phi-phi-ferry.jpg",
    "destinationImageUrl": "/crmimage/covers/thailand.jpg"
  },
  {
    "id": 394,
    "title": "Ferry Transfer -Phuket Hotel Phi Phi (Tonsai Pier) (Shared Transfer)",
    "cityId": 546,
    "cityName": "Phi Phi Island",
    "destinationId": 6,
    "destinationName": "Thailand",
    "sequence": 6,
    "estimatedHours": null,
    "startTime": null,
    "createdAt": "2025-11-21 15:18:17",
    "imageUrl": "/crmimage/sightseeing/thailand-phuket-tonsai-passenger-ferry.jpg",
    "destinationImageUrl": "/crmimage/covers/thailand.jpg"
  },
  {
    "id": 396,
    "title": "Ferry Transfer – Phuket Hotel to Phi Phi (Tonsai Pier) (Shared Transfer)",
    "cityId": 546,
    "cityName": "Phi Phi Island",
    "destinationId": 6,
    "destinationName": "Thailand",
    "sequence": 7,
    "estimatedHours": null,
    "startTime": null,
    "createdAt": "2025-11-24 10:44:19",
    "imageUrl": "/crmimage/sightseeing/thailand-phuket-tonsai-shared-ferry.jpg",
    "destinationImageUrl": "/crmimage/covers/thailand.jpg"
  },
  {
    "id": 397,
    "title": "Transfer from Phuket Airport to Phi Phi Island",
    "cityId": 546,
    "cityName": "Phi Phi Island",
    "destinationId": 6,
    "destinationName": "Thailand",
    "sequence": 8,
    "estimatedHours": null,
    "startTime": null,
    "createdAt": "2025-11-24 14:41:44",
    "imageUrl": "/crmimage/sightseeing/thailand-phuket-airport-to-phi-phi.jpg",
    "destinationImageUrl": "/crmimage/covers/thailand.jpg"
  },
  {
    "id": 420,
    "title": "Phuket Airport to Phi Phi Island – Transfer & Ferry",
    "cityId": 546,
    "cityName": "Phi Phi Island",
    "destinationId": 6,
    "destinationName": "Thailand",
    "sequence": 9,
    "estimatedHours": null,
    "startTime": null,
    "createdAt": "2025-12-03 16:26:00",
    "imageUrl": "/crmimage/sightseeing/thailand-ao-por-phuket-catamaran.jpg",
    "destinationImageUrl": "/crmimage/covers/thailand.jpg"
  },
  {
    "id": 495,
    "title": "Sunset Island Hopping Tour by Speedboat",
    "cityId": 546,
    "cityName": "Phi Phi Island",
    "destinationId": 6,
    "destinationName": "Thailand",
    "sequence": 10,
    "estimatedHours": null,
    "startTime": null,
    "createdAt": "2025-12-22 17:00:02",
    "imageUrl": "/crmimage/Sunset_Island_1791809160.jpg",
    "destinationImageUrl": "/crmimage/covers/thailand.jpg"
  },
  {
    "id": 51,
    "title": "Arrival at Phuket ,Drop to Phuket Hotel",
    "cityId": 8,
    "cityName": "Phuket",
    "destinationId": 6,
    "destinationName": "Thailand",
    "sequence": 1,
    "estimatedHours": 1,
    "startTime": "09:00 AM",
    "createdAt": "2025-10-11 15:26:37",
    "imageUrl": "/crmimage/sightseeing/thailand-phuket-airport-hotel-drop.jpg",
    "destinationImageUrl": "/crmimage/covers/thailand.jpg"
  },
  {
    "id": 142,
    "title": "Phuket City Tour",
    "cityId": 8,
    "cityName": "Phuket",
    "destinationId": 6,
    "destinationName": "Thailand",
    "sequence": 2,
    "estimatedHours": 4,
    "startTime": "09:00 AM",
    "createdAt": "2025-10-11 15:26:37",
    "imageUrl": "/crmimage/View_1763708000.png",
    "destinationImageUrl": "/crmimage/covers/thailand.jpg"
  },
  {
    "id": 48,
    "title": "Phi Phi Islands With Lunch",
    "cityId": 8,
    "cityName": "Phuket",
    "destinationId": 6,
    "destinationName": "Thailand",
    "sequence": 3,
    "estimatedHours": 8,
    "startTime": "08:00 AM",
    "createdAt": "2025-10-11 15:26:37",
    "imageUrl": "/crmimage/local_1763707873.png",
    "destinationImageUrl": "/crmimage/covers/thailand.jpg"
  },
  {
    "id": 252,
    "title": "James Bond Island with Lunch",
    "cityId": 8,
    "cityName": "Phuket",
    "destinationId": 6,
    "destinationName": "Thailand",
    "sequence": 4,
    "estimatedHours": 8,
    "startTime": "08:00 AM",
    "createdAt": "2025-10-11 15:26:37",
    "imageUrl": "/crmimage/james_1763716230.png",
    "destinationImageUrl": "/crmimage/covers/thailand.jpg"
  },
  {
    "id": 49,
    "title": "Dolphin Show",
    "cityId": 8,
    "cityName": "Phuket",
    "destinationId": 6,
    "destinationName": "Thailand",
    "sequence": 5,
    "estimatedHours": 2,
    "startTime": "11:00 AM",
    "createdAt": "2025-10-11 15:26:37",
    "imageUrl": "/crmimage/sightseeing/thailand-phuket-dolphin-bay.jpg",
    "destinationImageUrl": "/crmimage/covers/thailand.jpg"
  },
  {
    "id": 50,
    "title": "Tiger Park Phuket",
    "cityId": 8,
    "cityName": "Phuket",
    "destinationId": 6,
    "destinationName": "Thailand",
    "sequence": 6,
    "estimatedHours": 2,
    "startTime": "10:00 AM",
    "createdAt": "2025-10-11 15:26:37",
    "imageUrl": "/crmimage/tiger_big_1763708059.png",
    "destinationImageUrl": "/crmimage/covers/thailand.jpg"
  },
  {
    "id": 593,
    "title": "Phuket Fantasea – Cultural Theme Park Experience",
    "cityId": 8,
    "cityName": "Phuket",
    "destinationId": 6,
    "destinationName": "Thailand",
    "sequence": 7,
    "estimatedHours": 5,
    "startTime": "05:30 PM",
    "createdAt": "2026-04-06 17:29:18",
    "imageUrl": "/crmimage/sightseeing/thailand-phuket-wat-chalong.jpg",
    "destinationImageUrl": "/crmimage/covers/thailand.jpg"
  },
  {
    "id": 143,
    "title": "Phuket FantaSea Show",
    "cityId": 8,
    "cityName": "Phuket",
    "destinationId": 6,
    "destinationName": "Thailand",
    "sequence": 8,
    "estimatedHours": 2,
    "startTime": null,
    "createdAt": "2025-10-11 15:26:37",
    "imageUrl": "/crmimage/Fantasea_1763708532.png",
    "destinationImageUrl": "/crmimage/covers/thailand.jpg"
  },
  {
    "id": 646,
    "title": "Phuket to Phi Phi Island Transfer by Ferry",
    "cityId": 8,
    "cityName": "Phuket",
    "destinationId": 6,
    "destinationName": "Thailand",
    "sequence": 9,
    "estimatedHours": 3,
    "startTime": null,
    "createdAt": "2026-07-23 13:42:44",
    "imageUrl": "/crmimage/sightseeing/thailand-phi-phi-ferry-pier.jpg",
    "destinationImageUrl": "/crmimage/covers/thailand.jpg"
  },
  {
    "id": 97,
    "title": "Hanuman World",
    "cityId": 8,
    "cityName": "Phuket",
    "destinationId": 6,
    "destinationName": "Thailand",
    "sequence": 12,
    "estimatedHours": 4,
    "startTime": "09:00 AM",
    "createdAt": "2025-10-11 15:26:37",
    "imageUrl": "/crmimage/sightseeing/thailand-phuket-zipline.jpg",
    "destinationImageUrl": "/crmimage/covers/thailand.jpg"
  },
  {
    "id": 660,
    "title": "Phuket Airport Arrival & Transfer to Krabi Hotel",
    "cityId": 8,
    "cityName": "Phuket",
    "destinationId": 6,
    "destinationName": "Thailand",
    "sequence": 50,
    "estimatedHours": null,
    "startTime": null,
    "createdAt": "2026-10-14 16:50:01",
    "imageUrl": "/crmimage/sightseeing/thailand-phuket-airport-krabi-hotel.jpg",
    "destinationImageUrl": "/crmimage/covers/thailand.jpg"
  },
  {
    "id": 663,
    "title": "Transfer from Krabi to Phuket",
    "cityId": 8,
    "cityName": "Phuket",
    "destinationId": 6,
    "destinationName": "Thailand",
    "sequence": 51,
    "estimatedHours": null,
    "startTime": null,
    "createdAt": "2026-10-14 16:58:35",
    "imageUrl": "/crmimage/sightseeing/thailand-krabi-to-phuket-road.jpg",
    "destinationImageUrl": "/crmimage/covers/thailand.jpg"
  },
  {
    "id": 665,
    "title": "Krabi to Phuket Transfer",
    "cityId": 8,
    "cityName": "Phuket",
    "destinationId": 6,
    "destinationName": "Thailand",
    "sequence": 52,
    "estimatedHours": null,
    "startTime": null,
    "createdAt": "2026-10-14 17:24:23",
    "imageUrl": "/crmimage/sightseeing/thailand-krabi-phuket-transfer-highway.jpg",
    "destinationImageUrl": "/crmimage/covers/thailand.jpg"
  },
  {
    "id": 179,
    "title": "Abu Dhabi Airport Arrival & Hotel Transfer",
    "cityId": 542,
    "cityName": "Abu Dhabi",
    "destinationId": 7,
    "destinationName": "UAE",
    "sequence": 1,
    "estimatedHours": 2,
    "startTime": "10:00 AM",
    "createdAt": "2025-10-11 15:26:37",
    "imageUrl": "/crmimage/sightseeing/uae-abu-dhabi-airport-arrival.jpg",
    "destinationImageUrl": "/crmimage/Dubai_Frame_1787996549.jpg"
  },
  {
    "id": 180,
    "title": "Yas Island – 2 Park Access | 2 Days",
    "cityId": 542,
    "cityName": "Abu Dhabi",
    "destinationId": 7,
    "destinationName": "UAE",
    "sequence": 2,
    "estimatedHours": 7,
    "startTime": "09:00 AM",
    "createdAt": "2025-10-11 15:26:37",
    "imageUrl": "/crmimage/al-falaj-race_1772519744.jpg",
    "destinationImageUrl": "/crmimage/Dubai_Frame_1787996549.jpg"
  },
  {
    "id": 356,
    "title": "Abu Dhabi Hotel to Airport Transfer",
    "cityId": 542,
    "cityName": "Abu Dhabi",
    "destinationId": 7,
    "destinationName": "UAE",
    "sequence": 3,
    "estimatedHours": null,
    "startTime": null,
    "createdAt": "2025-11-08 13:26:27",
    "imageUrl": "/crmimage/sightseeing/uae-abu-dhabi-airport-departure.jpg",
    "destinationImageUrl": "/crmimage/Dubai_Frame_1787996549.jpg"
  },
  {
    "id": 211,
    "title": "Yas Island – 3 Park Access | 3 Days",
    "cityId": 542,
    "cityName": "Abu Dhabi",
    "destinationId": 7,
    "destinationName": "UAE",
    "sequence": 4,
    "estimatedHours": 7,
    "startTime": "10:00 AM",
    "createdAt": "2025-10-11 15:26:37",
    "imageUrl": "/crmimage/DALL__E_2025-10-16_18.10.20_-_A_thrilling_view_of_Ferrari_World_in_Abu_Dhabi__featuring_the_iconic_red_roof_with_the_Ferrari_logo._The_scene_captures_high-speed_roller_coasters__ex_1760620124.jpg",
    "destinationImageUrl": "/crmimage/Dubai_Frame_1787996549.jpg"
  },
  {
    "id": 181,
    "title": "Abu Dhabi City Tour with Grand Mosque & BAPS Hindu Mandir",
    "cityId": 542,
    "cityName": "Abu Dhabi",
    "destinationId": 7,
    "destinationName": "UAE",
    "sequence": 5,
    "estimatedHours": 8,
    "startTime": "08:00 AM",
    "createdAt": "2025-10-11 15:26:37",
    "imageUrl": "/crmimage/DALL__E_2025-10-16_18.12.09_-_A_stunning_view_of_Abu_Dhabi_city_tour_highlights__featuring_the_Sheikh_Zayed_Grand_Mosque__Emirates_Palace__Etihad_Towers__and_Corniche_Road._The_cit_1760619893.jpg",
    "destinationImageUrl": "/crmimage/Dubai_Frame_1787996549.jpg"
  },
  {
    "id": 282,
    "title": "Abu Dhabi to Dubai Transfer",
    "cityId": 542,
    "cityName": "Abu Dhabi",
    "destinationId": 7,
    "destinationName": "UAE",
    "sequence": 6,
    "estimatedHours": null,
    "startTime": "10:00 AM",
    "createdAt": "2025-10-11 15:26:37",
    "imageUrl": "/crmimage/sightseeing/uae-abu-dhabi-to-dubai-highway.jpg",
    "destinationImageUrl": "/crmimage/Dubai_Frame_1787996549.jpg"
  },
  {
    "id": 679,
    "title": "TeamLab Phenomena Abu Dhabi",
    "cityId": 542,
    "cityName": "Abu Dhabi",
    "destinationId": 7,
    "destinationName": "UAE",
    "sequence": 36,
    "estimatedHours": 3,
    "startTime": "10:31 AM",
    "createdAt": "2026-11-04 15:47:51",
    "imageUrl": "/crmimage/sightseeing/uae-abu-dhabi-louvre.jpg",
    "destinationImageUrl": "/crmimage/Dubai_Frame_1787996549.jpg"
  },
  {
    "id": 86,
    "title": "Dubai Airport Arrival & Hotel Transfer",
    "cityId": 541,
    "cityName": "Dubai",
    "destinationId": 7,
    "destinationName": "UAE",
    "sequence": 1,
    "estimatedHours": null,
    "startTime": null,
    "createdAt": "2025-10-11 15:26:37",
    "imageUrl": "/crmimage/ChatGPT_Image_Oct_16__2025__06_41_18_PM_1760620338.png",
    "destinationImageUrl": "/crmimage/Dubai_Frame_1787996549.jpg"
  },
  {
    "id": 89,
    "title": "Dubai City Tour",
    "cityId": 541,
    "cityName": "Dubai",
    "destinationId": 7,
    "destinationName": "UAE",
    "sequence": 2,
    "estimatedHours": 7,
    "startTime": "09:30 AM",
    "createdAt": "2025-10-11 15:26:37",
    "imageUrl": "/crmimage/DALL__E_2025-10-16_18.12.30_-_A_stunning_view_of_Dubai_city_tour_highlights__featuring_the_Burj_Khalifa__Burj_Al_Arab__Palm_Jumeirah__and_Dubai_Marina._The_city_skyline_is_illumina_1760619951.jpg",
    "destinationImageUrl": "/crmimage/Dubai_Frame_1787996549.jpg"
  },
  {
    "id": 90,
    "title": "Burj Khalifa 124th Floor & Dubai Fountain Show",
    "cityId": 541,
    "cityName": "Dubai",
    "destinationId": 7,
    "destinationName": "UAE",
    "sequence": 3,
    "estimatedHours": 3,
    "startTime": "04:00 PM",
    "createdAt": "2025-10-11 15:26:37",
    "imageUrl": "/crmimage/Dubai_Skyline_at_Dusk_1760620033.jpg",
    "destinationImageUrl": "/crmimage/Dubai_Frame_1787996549.jpg"
  },
  {
    "id": 92,
    "title": "Miracle garden + Global village",
    "cityId": 541,
    "cityName": "Dubai",
    "destinationId": 7,
    "destinationName": "UAE",
    "sequence": 4,
    "estimatedHours": 7,
    "startTime": "02:30 PM",
    "createdAt": "2025-10-11 15:26:37",
    "imageUrl": "/crmimage/sightseeing/uae-global-village-dubai.jpg",
    "destinationImageUrl": "/crmimage/Dubai_Frame_1787996549.jpg"
  },
  {
    "id": 96,
    "title": "Abu Dhabi City Tour – Full Day",
    "cityId": 541,
    "cityName": "Dubai",
    "destinationId": 7,
    "destinationName": "UAE",
    "sequence": 5,
    "estimatedHours": 8,
    "startTime": "08:00 AM",
    "createdAt": "2025-10-11 15:26:37",
    "imageUrl": "/crmimage/sightseeing/uae-abu-dhabi-corniche-full-day.jpg",
    "destinationImageUrl": "/crmimage/Dubai_Frame_1787996549.jpg"
  },
  {
    "id": 91,
    "title": "Miracle Garden Tour",
    "cityId": 541,
    "cityName": "Dubai",
    "destinationId": 7,
    "destinationName": "UAE",
    "sequence": 6,
    "estimatedHours": 4,
    "startTime": "10:00 AM",
    "createdAt": "2025-10-11 15:26:37",
    "imageUrl": "/crmimage/sightseeing/uae-miracle-garden.jpg",
    "destinationImageUrl": "/crmimage/Dubai_Frame_1787996549.jpg"
  },
  {
    "id": 98,
    "title": "Dolphinarium - Dolphin and Seal Show",
    "cityId": 541,
    "cityName": "Dubai",
    "destinationId": 7,
    "destinationName": "UAE",
    "sequence": 7,
    "estimatedHours": 4,
    "startTime": "10:00 AM",
    "createdAt": "2025-10-11 15:26:37",
    "imageUrl": "/crmimage/sightseeing/uae-dolphinarium-show.jpg",
    "destinationImageUrl": "/crmimage/Dubai_Frame_1787996549.jpg"
  },
  {
    "id": 99,
    "title": "Museum of Future visit",
    "cityId": 541,
    "cityName": "Dubai",
    "destinationId": 7,
    "destinationName": "UAE",
    "sequence": 8,
    "estimatedHours": 3,
    "startTime": "10:00 AM",
    "createdAt": "2025-10-11 15:26:37",
    "imageUrl": "/crmimage/darcey-beau-q8D7WZc40eA-unsplash_1760618132.jpg",
    "destinationImageUrl": "/crmimage/Dubai_Frame_1787996549.jpg"
  },
  {
    "id": 87,
    "title": "Dhow Cruise",
    "cityId": 541,
    "cityName": "Dubai",
    "destinationId": 7,
    "destinationName": "UAE",
    "sequence": 9,
    "estimatedHours": 4,
    "startTime": "07:00 PM",
    "createdAt": "2025-10-11 15:26:37",
    "imageUrl": "/crmimage/Dubai_Dhow_Cruise_1760617921.jpg",
    "destinationImageUrl": "/crmimage/Dubai_Frame_1787996549.jpg"
  },
  {
    "id": 93,
    "title": "Dubai Hotel to Airport Transfer",
    "cityId": 541,
    "cityName": "Dubai",
    "destinationId": 7,
    "destinationName": "UAE",
    "sequence": 10,
    "estimatedHours": 1,
    "startTime": "01:00 PM",
    "createdAt": "2025-10-11 15:26:37",
    "imageUrl": "/crmimage/sightseeing/uae-dubai-dxb-airport-departure.jpg",
    "destinationImageUrl": "/crmimage/Dubai_Frame_1787996549.jpg"
  },
  {
    "id": 100,
    "title": "Dubai Frame Visit",
    "cityId": 541,
    "cityName": "Dubai",
    "destinationId": 7,
    "destinationName": "UAE",
    "sequence": 11,
    "estimatedHours": 2,
    "startTime": "10:00 AM",
    "createdAt": "2025-10-11 15:26:37",
    "imageUrl": "/crmimage/Dubai_Frame_1787996549.jpg",
    "destinationImageUrl": "/crmimage/Dubai_Frame_1787996549.jpg"
  },
  {
    "id": 102,
    "title": "Global Village",
    "cityId": 541,
    "cityName": "Dubai",
    "destinationId": 7,
    "destinationName": "UAE",
    "sequence": 12,
    "estimatedHours": 5,
    "startTime": "04:00 PM",
    "createdAt": "2025-10-11 15:26:37",
    "imageUrl": "/crmimage/bed872846b6c9714_1787996919.jpg",
    "destinationImageUrl": "/crmimage/Dubai_Frame_1787996549.jpg"
  },
  {
    "id": 106,
    "title": "Abu Dhabi City tour with Ferrari World",
    "cityId": 541,
    "cityName": "Dubai",
    "destinationId": 7,
    "destinationName": "UAE",
    "sequence": 13,
    "estimatedHours": 10,
    "startTime": "08:30 AM",
    "createdAt": "2025-10-11 15:26:37",
    "imageUrl": "/crmimage/sightseeing/uae-ferrari-world.jpg",
    "destinationImageUrl": "/crmimage/Dubai_Frame_1787996549.jpg"
  },
  {
    "id": 107,
    "title": "AYA Universe Dubai (Tickets)",
    "cityId": 541,
    "cityName": "Dubai",
    "destinationId": 7,
    "destinationName": "UAE",
    "sequence": 14,
    "estimatedHours": 3,
    "startTime": "11:00 AM",
    "createdAt": "2025-10-11 15:26:37",
    "imageUrl": "/crmimage/sightseeing/uae-museum-of-future.jpg",
    "destinationImageUrl": "/crmimage/Dubai_Frame_1787996549.jpg"
  },
  {
    "id": 136,
    "title": "Abu Dhabi City Tour with Grand Mosque & BAPS Hindu Mandir",
    "cityId": 541,
    "cityName": "Dubai",
    "destinationId": 7,
    "destinationName": "UAE",
    "sequence": 15,
    "estimatedHours": 9,
    "startTime": "08:00 AM",
    "createdAt": "2025-10-11 15:26:37",
    "imageUrl": "/crmimage/sightseeing/uae-abu-dhabi-baps-mandir.jpg",
    "destinationImageUrl": "/crmimage/Dubai_Frame_1787996549.jpg"
  },
  {
    "id": 185,
    "title": "Dubai Aquarium & Underwater Zoo",
    "cityId": 541,
    "cityName": "Dubai",
    "destinationId": 7,
    "destinationName": "UAE",
    "sequence": 16,
    "estimatedHours": 6,
    "startTime": "12:00 PM",
    "createdAt": "2025-10-11 15:26:37",
    "imageUrl": "/crmimage/sightseeing/uae-dubai-mall-aquarium.jpg",
    "destinationImageUrl": "/crmimage/Dubai_Frame_1787996549.jpg"
  },
  {
    "id": 186,
    "title": "Full Day Private Car on Disposal",
    "cityId": 541,
    "cityName": "Dubai",
    "destinationId": 7,
    "destinationName": "UAE",
    "sequence": 17,
    "estimatedHours": 8,
    "startTime": "10:00 AM",
    "createdAt": "2025-10-11 15:26:37",
    "imageUrl": "/crmimage/sightseeing/uae-dubai-private-car-disposal.jpg",
    "destinationImageUrl": "/crmimage/Dubai_Frame_1787996549.jpg"
  },
  {
    "id": 357,
    "title": "Sky Views Observatory Deck",
    "cityId": 541,
    "cityName": "Dubai",
    "destinationId": 7,
    "destinationName": "UAE",
    "sequence": 18,
    "estimatedHours": null,
    "startTime": null,
    "createdAt": "2025-11-08 13:29:39",
    "imageUrl": "/crmimage/SKY_WALK_1787998469.jpg",
    "destinationImageUrl": "/crmimage/Dubai_Frame_1787996549.jpg"
  },
  {
    "id": 303,
    "title": "Dubai Parks – 1 Day 1 Park",
    "cityId": 541,
    "cityName": "Dubai",
    "destinationId": 7,
    "destinationName": "UAE",
    "sequence": 19,
    "estimatedHours": 9,
    "startTime": "08:00 AM",
    "createdAt": "2025-10-11 15:26:37",
    "imageUrl": "/crmimage/sightseeing/uae-dubai-parks-resort.jpg",
    "destinationImageUrl": "/crmimage/Dubai_Frame_1787996549.jpg"
  },
  {
    "id": 338,
    "title": "Burj Al Arab Tour",
    "cityId": 541,
    "cityName": "Dubai",
    "destinationId": 7,
    "destinationName": "UAE",
    "sequence": 20,
    "estimatedHours": 2,
    "startTime": "10:00 AM",
    "createdAt": "2025-10-24 13:48:29",
    "imageUrl": "/crmimage/sightseeing/uae-burj-al-arab.jpg",
    "destinationImageUrl": "/crmimage/Dubai_Frame_1787996549.jpg"
  },
  {
    "id": 513,
    "title": "The Lost Chambers Aquarium at Atlantis – Water Park & Aquarium",
    "cityId": 541,
    "cityName": "Dubai",
    "destinationId": 7,
    "destinationName": "UAE",
    "sequence": 22,
    "estimatedHours": 8,
    "startTime": "10:00 AM",
    "createdAt": "2026-01-17 12:12:13",
    "imageUrl": "/crmimage/sightseeing/uae-atlantis-chambers-aquarium.jpg",
    "destinationImageUrl": "/crmimage/Dubai_Frame_1787996549.jpg"
  },
  {
    "id": 367,
    "title": "1 Hour Limousine Ride",
    "cityId": 541,
    "cityName": "Dubai",
    "destinationId": 7,
    "destinationName": "UAE",
    "sequence": 23,
    "estimatedHours": null,
    "startTime": null,
    "createdAt": "2025-11-13 16:31:39",
    "imageUrl": "/crmimage/sightseeing/uae-dubai-limo-skyline.jpg",
    "destinationImageUrl": "/crmimage/Dubai_Frame_1787996549.jpg"
  },
  {
    "id": 191,
    "title": "Skydive at The Palm Drop Zone",
    "cityId": 541,
    "cityName": "Dubai",
    "destinationId": 7,
    "destinationName": "UAE",
    "sequence": 24,
    "estimatedHours": 4,
    "startTime": "08:00 AM",
    "createdAt": "2025-10-11 15:26:37",
    "imageUrl": "/crmimage/sightseeing/uae-skydive-palm-jumeirah.jpg",
    "destinationImageUrl": "/crmimage/Dubai_Frame_1787996549.jpg"
  },
  {
    "id": 204,
    "title": "Sharjah Airport to Dubai Transfer",
    "cityId": 541,
    "cityName": "Dubai",
    "destinationId": 7,
    "destinationName": "UAE",
    "sequence": 25,
    "estimatedHours": 4,
    "startTime": "07:00 AM",
    "createdAt": "2025-10-11 15:26:37",
    "imageUrl": "/crmimage/sightseeing/uae-sharjah-to-dubai-transfer.jpg",
    "destinationImageUrl": "/crmimage/Dubai_Frame_1787996549.jpg"
  },
  {
    "id": 298,
    "title": "Yas Island – Multi Park Access",
    "cityId": 541,
    "cityName": "Dubai",
    "destinationId": 7,
    "destinationName": "UAE",
    "sequence": 27,
    "estimatedHours": null,
    "startTime": "08:00 AM",
    "createdAt": "2025-10-11 15:26:37",
    "imageUrl": "/crmimage/sightseeing/uae-yas-marina-abu-dhabi.jpg",
    "destinationImageUrl": "/crmimage/Dubai_Frame_1787996549.jpg"
  },
  {
    "id": 148,
    "title": "The View at The Palm",
    "cityId": 541,
    "cityName": "Dubai",
    "destinationId": 7,
    "destinationName": "UAE",
    "sequence": 28,
    "estimatedHours": 2.5,
    "startTime": "09:00 AM",
    "createdAt": "2025-10-11 15:26:37",
    "imageUrl": "/crmimage/sightseeing/uae-the-view-palm.jpg",
    "destinationImageUrl": "/crmimage/Dubai_Frame_1787996549.jpg"
  },
  {
    "id": 301,
    "title": "Ain Dubai – Daytime View Ticket",
    "cityId": 541,
    "cityName": "Dubai",
    "destinationId": 7,
    "destinationName": "UAE",
    "sequence": 29,
    "estimatedHours": null,
    "startTime": null,
    "createdAt": "2025-10-11 15:26:37",
    "imageUrl": "/crmimage/sightseeing/uae-ain-dubai.jpg",
    "destinationImageUrl": "/crmimage/Dubai_Frame_1787996549.jpg"
  },
  {
    "id": 498,
    "title": "Desert Safari Tour with BBQ Dinner",
    "cityId": 541,
    "cityName": "Dubai",
    "destinationId": 7,
    "destinationName": "UAE",
    "sequence": 30,
    "estimatedHours": 6,
    "startTime": "04:00 AM",
    "createdAt": "2025-12-24 17:14:12",
    "imageUrl": "/crmimage/sightseeing/uae-desert-safari-bbq.jpg",
    "destinationImageUrl": "/crmimage/Dubai_Frame_1787996549.jpg"
  },
  {
    "id": 683,
    "title": "Atlantis Aquaventure Waterpark",
    "cityId": 541,
    "cityName": "Dubai",
    "destinationId": 7,
    "destinationName": "UAE",
    "sequence": 76,
    "estimatedHours": 7,
    "startTime": "10:00 AM",
    "createdAt": "2026-11-06 11:02:58",
    "imageUrl": "/crmimage/sightseeing/uae-atlantis-aquaventure.jpg",
    "destinationImageUrl": "/crmimage/Dubai_Frame_1787996549.jpg"
  },
  {
    "id": 629,
    "title": "Ayodhya Arrival",
    "cityId": 198,
    "cityName": "Varanasi",
    "destinationId": 26,
    "destinationName": "Uttar Pradesh",
    "sequence": 1,
    "estimatedHours": null,
    "startTime": null,
    "createdAt": "2026-07-09 13:08:50",
    "imageUrl": "/crmimage/sightseeing/up-ayodhya-sarayu-ghat.jpg",
    "destinationImageUrl": "/crmimage/covers/uttar-pradesh.jpg"
  },
  {
    "id": 630,
    "title": "Ayodhya to Varanasi Transfer & Stay",
    "cityId": 198,
    "cityName": "Varanasi",
    "destinationId": 26,
    "destinationName": "Uttar Pradesh",
    "sequence": 2,
    "estimatedHours": null,
    "startTime": null,
    "createdAt": "2026-07-09 13:09:32",
    "imageUrl": "/crmimage/sightseeing/up-varanasi-morning-boats.jpg",
    "destinationImageUrl": "/crmimage/covers/uttar-pradesh.jpg"
  },
  {
    "id": 631,
    "title": "Varanasi Local Sightseeing, Ganga Aarti & Boat Ride",
    "cityId": 198,
    "cityName": "Varanasi",
    "destinationId": 26,
    "destinationName": "Uttar Pradesh",
    "sequence": 3,
    "estimatedHours": null,
    "startTime": null,
    "createdAt": "2026-07-09 13:10:10",
    "imageUrl": "/crmimage/sightseeing/up-varanasi-ganga-aarti.jpg",
    "destinationImageUrl": "/crmimage/covers/uttar-pradesh.jpg"
  },
  {
    "id": 632,
    "title": "Varanasi Sightseeing & Airport Drop",
    "cityId": 198,
    "cityName": "Varanasi",
    "destinationId": 26,
    "destinationName": "Uttar Pradesh",
    "sequence": 4,
    "estimatedHours": null,
    "startTime": null,
    "createdAt": "2026-07-09 13:10:44",
    "imageUrl": "/crmimage/sightseeing/up-sarnath-varanasi-stupa.jpg",
    "destinationImageUrl": "/crmimage/covers/uttar-pradesh.jpg"
  },
  {
    "id": 223,
    "title": "Mussoorie to Jim Corbett by Road (8hrs)",
    "cityId": 548,
    "cityName": "Jim Corbett",
    "destinationId": 12,
    "destinationName": "Uttarakhand",
    "sequence": 1,
    "estimatedHours": 8,
    "startTime": "09:00 AM",
    "createdAt": "2025-10-11 15:26:37",
    "imageUrl": "/crmimage/sightseeing/uk-jim-corbett-river.jpg",
    "destinationImageUrl": "/crmimage/covers/uttarakhand.jpg"
  },
  {
    "id": 224,
    "title": "Morning Jeep Safari (Cost Inclusive) , rest day free for leisure",
    "cityId": 548,
    "cityName": "Jim Corbett",
    "destinationId": 12,
    "destinationName": "Uttarakhand",
    "sequence": 2,
    "estimatedHours": 4,
    "startTime": "09:00 AM",
    "createdAt": "2025-10-11 15:26:37",
    "imageUrl": "/crmimage/sightseeing/uk-jim-corbett-morning-safari.jpg",
    "destinationImageUrl": "/crmimage/covers/uttarakhand.jpg"
  },
  {
    "id": 225,
    "title": "Afternoon Jeep Safari (Cost Inclusive) , rest day free for leisure",
    "cityId": 548,
    "cityName": "Jim Corbett",
    "destinationId": 12,
    "destinationName": "Uttarakhand",
    "sequence": 3,
    "estimatedHours": 6,
    "startTime": "12:00 PM",
    "createdAt": "2025-10-11 15:26:37",
    "imageUrl": "/crmimage/sightseeing/uk-jim-corbett-tiger-safari.jpg",
    "destinationImageUrl": "/crmimage/covers/uttarakhand.jpg"
  },
  {
    "id": 220,
    "title": "Nainital to Mussoorie by road",
    "cityId": 211,
    "cityName": "Mussoorie",
    "destinationId": 12,
    "destinationName": "Uttarakhand",
    "sequence": 1,
    "estimatedHours": 9,
    "startTime": "10:00 AM",
    "createdAt": "2025-10-11 15:26:37",
    "imageUrl": "/crmimage/sightseeing/uk-garhwal-hills-road.jpg",
    "destinationImageUrl": "/crmimage/covers/uttarakhand.jpg"
  },
  {
    "id": 221,
    "title": "Mussoorie Local Sightseeing",
    "cityId": 211,
    "cityName": "Mussoorie",
    "destinationId": 12,
    "destinationName": "Uttarakhand",
    "sequence": 2,
    "estimatedHours": 5,
    "startTime": "10:00 AM",
    "createdAt": "2025-10-11 15:26:37",
    "imageUrl": "/crmimage/sightseeing/uk-mussoorie-kempty.jpg",
    "destinationImageUrl": "/crmimage/covers/uttarakhand.jpg"
  },
  {
    "id": 222,
    "title": "Dehradun day tour from Mussoorie",
    "cityId": 211,
    "cityName": "Mussoorie",
    "destinationId": 12,
    "destinationName": "Uttarakhand",
    "sequence": 3,
    "estimatedHours": 8,
    "startTime": "10:00 AM",
    "createdAt": "2025-10-11 15:26:37",
    "imageUrl": "/crmimage/sightseeing/uk-dehradun-fri.jpg",
    "destinationImageUrl": "/crmimage/covers/uttarakhand.jpg"
  },
  {
    "id": 216,
    "title": "Arrival from Delhi/Dehradun to Nainital by Road",
    "cityId": 210,
    "cityName": "Nainital",
    "destinationId": 12,
    "destinationName": "Uttarakhand",
    "sequence": 1,
    "estimatedHours": 12,
    "startTime": "05:00 AM",
    "createdAt": "2025-10-11 15:26:37",
    "imageUrl": "/crmimage/sightseeing/uk-nainital-valley-arrival.jpg",
    "destinationImageUrl": "/crmimage/covers/uttarakhand.jpg"
  },
  {
    "id": 217,
    "title": "Ranikhet Tour from Nainital",
    "cityId": 210,
    "cityName": "Nainital",
    "destinationId": 12,
    "destinationName": "Uttarakhand",
    "sequence": 2,
    "estimatedHours": 6,
    "startTime": "10:00 AM",
    "createdAt": "2025-10-11 15:26:37",
    "imageUrl": "/crmimage/sightseeing/uk-ranikhet-himalayas.jpg",
    "destinationImageUrl": "/crmimage/covers/uttarakhand.jpg"
  },
  {
    "id": 219,
    "title": "Mukteshwar via Neem Karoli baba Ashram Kainchi Dham from Nainital",
    "cityId": 210,
    "cityName": "Nainital",
    "destinationId": 12,
    "destinationName": "Uttarakhand",
    "sequence": 3,
    "estimatedHours": 7,
    "startTime": "10:00 AM",
    "createdAt": "2025-10-11 15:26:37",
    "imageUrl": "/crmimage/sightseeing/uk-kainchi-dham-mukteshwar.jpg",
    "destinationImageUrl": "/crmimage/covers/uttarakhand.jpg"
  },
  {
    "id": 218,
    "title": "Nainital Mall Road Tour",
    "cityId": 210,
    "cityName": "Nainital",
    "destinationId": 12,
    "destinationName": "Uttarakhand",
    "sequence": 4,
    "estimatedHours": 5,
    "startTime": "10:00 AM",
    "createdAt": "2025-10-11 15:26:37",
    "imageUrl": "/crmimage/sightseeing/uk-naini-lake-nainital.jpg",
    "destinationImageUrl": "/crmimage/covers/uttarakhand.jpg"
  },
  {
    "id": 83,
    "title": "Da Nang Airport to Hotel Transfer",
    "cityId": 292,
    "cityName": "Da Nang",
    "destinationId": 5,
    "destinationName": "Vietnam",
    "sequence": 1,
    "estimatedHours": 1,
    "startTime": "09:00 AM",
    "createdAt": "2025-10-11 15:26:37",
    "imageUrl": "/crmimage/sightseeing/vietnam-da-nang-dragon-bridge.jpg",
    "destinationImageUrl": "/crmimage/Halong_Bay_Highlights_Day_Tour_with_Lunch_1770707990.jpg"
  },
  {
    "id": 85,
    "title": "Ba Na Hills Tour",
    "cityId": 292,
    "cityName": "Da Nang",
    "destinationId": 5,
    "destinationName": "Vietnam",
    "sequence": 2,
    "estimatedHours": 8,
    "startTime": "09:00 AM",
    "createdAt": "2025-10-11 15:26:37",
    "imageUrl": "/crmimage/ban_hill_golden_bridage_1766321960.png",
    "destinationImageUrl": "/crmimage/Halong_Bay_Highlights_Day_Tour_with_Lunch_1770707990.jpg"
  },
  {
    "id": 84,
    "title": "Marble Mountains & Hoi An Ancient Town Tour",
    "cityId": 292,
    "cityName": "Da Nang",
    "destinationId": 5,
    "destinationName": "Vietnam",
    "sequence": 3,
    "estimatedHours": 8,
    "startTime": "09:00 AM",
    "createdAt": "2025-10-11 15:26:37",
    "imageUrl": "/crmimage/Marble_Mountain_and_Hoi_An_Ancient_Town_1766322398.png",
    "destinationImageUrl": "/crmimage/Halong_Bay_Highlights_Day_Tour_with_Lunch_1770707990.jpg"
  },
  {
    "id": 95,
    "title": "Hoi An City Evening Tour",
    "cityId": 292,
    "cityName": "Da Nang",
    "destinationId": 5,
    "destinationName": "Vietnam",
    "sequence": 4,
    "estimatedHours": 6,
    "startTime": "06:00 PM",
    "createdAt": "2025-10-11 15:26:37",
    "imageUrl": "/crmimage/Hoi_An_City_Evening_Tour__Ancient_Town_and_Japanese_Bridge__with_Lantern_Boat_Ride_1766323336.png",
    "destinationImageUrl": "/crmimage/Halong_Bay_Highlights_Day_Tour_with_Lunch_1770707990.jpg"
  },
  {
    "id": 127,
    "title": "Da Nang City Half Day Tour",
    "cityId": 292,
    "cityName": "Da Nang",
    "destinationId": 5,
    "destinationName": "Vietnam",
    "sequence": 5,
    "estimatedHours": 6,
    "startTime": "02:00 PM",
    "createdAt": "2025-10-11 15:26:37",
    "imageUrl": "/crmimage/Danang_city_tour_1766323009.png",
    "destinationImageUrl": "/crmimage/Halong_Bay_Highlights_Day_Tour_with_Lunch_1770707990.jpg"
  },
  {
    "id": 532,
    "title": "Hue Day Tour",
    "cityId": 292,
    "cityName": "Da Nang",
    "destinationId": 5,
    "destinationName": "Vietnam",
    "sequence": 6,
    "estimatedHours": null,
    "startTime": null,
    "createdAt": "2026-02-10 12:08:48",
    "imageUrl": "/crmimage/4086a0cd-a5c7-45bc-aca2-216aefa23518_1770705528.png",
    "destinationImageUrl": "/crmimage/Halong_Bay_Highlights_Day_Tour_with_Lunch_1770707990.jpg"
  },
  {
    "id": 548,
    "title": "Hue City Tour via Hai Van Pass",
    "cityId": 292,
    "cityName": "Da Nang",
    "destinationId": 5,
    "destinationName": "Vietnam",
    "sequence": 7,
    "estimatedHours": null,
    "startTime": null,
    "createdAt": "2026-02-12 11:47:39",
    "imageUrl": "/crmimage/sightseeing/vietnam-hai-van-pass.jpg",
    "destinationImageUrl": "/crmimage/Halong_Bay_Highlights_Day_Tour_with_Lunch_1770707990.jpg"
  },
  {
    "id": 483,
    "title": "Bay Mau Coconut Forest & Hoi An Ancient Town Tour",
    "cityId": 292,
    "cityName": "Da Nang",
    "destinationId": 5,
    "destinationName": "Vietnam",
    "sequence": 8,
    "estimatedHours": null,
    "startTime": null,
    "createdAt": "2025-12-21 08:04:52",
    "imageUrl": "/crmimage/Bay_Mau_Coconut_Forest___Hoi_An_Tour_1766322705.png",
    "destinationImageUrl": "/crmimage/Halong_Bay_Highlights_Day_Tour_with_Lunch_1770707990.jpg"
  },
  {
    "id": 549,
    "title": "Hoi An Ancient Town Night Tour",
    "cityId": 292,
    "cityName": "Da Nang",
    "destinationId": 5,
    "destinationName": "Vietnam",
    "sequence": 9,
    "estimatedHours": null,
    "startTime": null,
    "createdAt": "2026-02-12 11:52:52",
    "imageUrl": "/crmimage/image__1__1770877372.png",
    "destinationImageUrl": "/crmimage/Halong_Bay_Highlights_Day_Tour_with_Lunch_1770707990.jpg"
  },
  {
    "id": 533,
    "title": "Da Nang City Tour – Monkey Mountain & Marble Mountains",
    "cityId": 292,
    "cityName": "Da Nang",
    "destinationId": 5,
    "destinationName": "Vietnam",
    "sequence": 10,
    "estimatedHours": null,
    "startTime": null,
    "createdAt": "2026-02-10 12:24:44",
    "imageUrl": "/crmimage/Monkey_1770706484.png",
    "destinationImageUrl": "/crmimage/Halong_Bay_Highlights_Day_Tour_with_Lunch_1770707990.jpg"
  },
  {
    "id": 534,
    "title": "Danang City – Coconut Forest & Hoi An City Tour",
    "cityId": 292,
    "cityName": "Da Nang",
    "destinationId": 5,
    "destinationName": "Vietnam",
    "sequence": 11,
    "estimatedHours": null,
    "startTime": null,
    "createdAt": "2026-02-10 12:31:43",
    "imageUrl": "/crmimage/coconut_forest_1770706903.png",
    "destinationImageUrl": "/crmimage/Halong_Bay_Highlights_Day_Tour_with_Lunch_1770707990.jpg"
  },
  {
    "id": 536,
    "title": "Transfer from Da Nang Hotel to Airport",
    "cityId": 292,
    "cityName": "Da Nang",
    "destinationId": 5,
    "destinationName": "Vietnam",
    "sequence": 12,
    "estimatedHours": null,
    "startTime": null,
    "createdAt": "2026-02-10 13:14:03",
    "imageUrl": "/crmimage/sightseeing/vietnam-da-nang-airport-departure.jpg",
    "destinationImageUrl": "/crmimage/Halong_Bay_Highlights_Day_Tour_with_Lunch_1770707990.jpg"
  },
  {
    "id": 543,
    "title": "Halong Bay Cruise, Transfer to Hanoi Airport & Da Nang Arrival",
    "cityId": 292,
    "cityName": "Da Nang",
    "destinationId": 5,
    "destinationName": "Vietnam",
    "sequence": 13,
    "estimatedHours": null,
    "startTime": null,
    "createdAt": "2026-02-11 10:54:50",
    "imageUrl": "/crmimage/cruise_1791868608.jpg",
    "destinationImageUrl": "/crmimage/Halong_Bay_Highlights_Day_Tour_with_Lunch_1770707990.jpg"
  },
  {
    "id": 481,
    "title": "Halong Bay Cruise – Overnight Experience",
    "cityId": 299,
    "cityName": "Ha Long",
    "destinationId": 5,
    "destinationName": "Vietnam",
    "sequence": 1,
    "estimatedHours": null,
    "startTime": null,
    "createdAt": "2025-12-21 08:02:35",
    "imageUrl": "/crmimage/sightseeing/vietnam-halong-overnight-junk.jpg",
    "destinationImageUrl": "/crmimage/Halong_Bay_Highlights_Day_Tour_with_Lunch_1770707990.jpg"
  },
  {
    "id": 297,
    "title": "Hanoi Airport Arrival & Hotel Transfer",
    "cityId": 7,
    "cityName": "Hanoi",
    "destinationId": 5,
    "destinationName": "Vietnam",
    "sequence": 2,
    "estimatedHours": null,
    "startTime": "09:00 AM",
    "createdAt": "2025-10-11 15:26:37",
    "imageUrl": "/crmimage/sightseeing/vietnam-hanoi-noi-bai-arrival.jpg",
    "destinationImageUrl": "/crmimage/Halong_Bay_Highlights_Day_Tour_with_Lunch_1770707990.jpg"
  },
  {
    "id": 13,
    "title": "Hanoi City Tour",
    "cityId": 7,
    "cityName": "Hanoi",
    "destinationId": 5,
    "destinationName": "Vietnam",
    "sequence": 3,
    "estimatedHours": 8,
    "startTime": "08:00 AM",
    "createdAt": "2025-10-11 15:26:37",
    "imageUrl": "/crmimage/Hanoi_city_tour_1770707662.jpg",
    "destinationImageUrl": "/crmimage/Halong_Bay_Highlights_Day_Tour_with_Lunch_1770707990.jpg"
  },
  {
    "id": 128,
    "title": "Halong Bay Day Cruise from Hanoi",
    "cityId": 7,
    "cityName": "Hanoi",
    "destinationId": 5,
    "destinationName": "Vietnam",
    "sequence": 4,
    "estimatedHours": 10,
    "startTime": "08:00 AM",
    "createdAt": "2025-10-11 15:26:37",
    "imageUrl": "/crmimage/Halong_Bay_Highlights_Day_Tour_with_Lunch_1770707990.jpg",
    "destinationImageUrl": "/crmimage/Halong_Bay_Highlights_Day_Tour_with_Lunch_1770707990.jpg"
  },
  {
    "id": 16,
    "title": "Ninh Binh Day Tour",
    "cityId": 7,
    "cityName": "Hanoi",
    "destinationId": 5,
    "destinationName": "Vietnam",
    "sequence": 5,
    "estimatedHours": 7,
    "startTime": "07:00 AM",
    "createdAt": "2025-10-11 15:26:37",
    "imageUrl": "/crmimage/sightseeing/vietnam-ninh-binh-tam-coc.jpg",
    "destinationImageUrl": "/crmimage/Halong_Bay_Highlights_Day_Tour_with_Lunch_1770707990.jpg"
  },
  {
    "id": 20,
    "title": "Hanoi Airport Transfer",
    "cityId": 7,
    "cityName": "Hanoi",
    "destinationId": 5,
    "destinationName": "Vietnam",
    "sequence": 6,
    "estimatedHours": 1,
    "startTime": null,
    "createdAt": "2025-10-11 15:26:37",
    "imageUrl": "/crmimage/airport_transfer_1791871482.jpg",
    "destinationImageUrl": "/crmimage/Halong_Bay_Highlights_Day_Tour_with_Lunch_1770707990.jpg"
  },
  {
    "id": 547,
    "title": "Van Phuc Silk Village & Quang Phu Cau Incense Village Tour",
    "cityId": 7,
    "cityName": "Hanoi",
    "destinationId": 5,
    "destinationName": "Vietnam",
    "sequence": 10,
    "estimatedHours": null,
    "startTime": null,
    "createdAt": "2026-02-12 11:44:43",
    "imageUrl": "/crmimage/sightseeing/vietnam-incense-village.jpg",
    "destinationImageUrl": "/crmimage/Halong_Bay_Highlights_Day_Tour_with_Lunch_1770707990.jpg"
  },
  {
    "id": 482,
    "title": "Halong Bay Morning Cruise & Return to Hanoi",
    "cityId": 7,
    "cityName": "Hanoi",
    "destinationId": 5,
    "destinationName": "Vietnam",
    "sequence": 11,
    "estimatedHours": null,
    "startTime": null,
    "createdAt": "2025-12-21 08:03:52",
    "imageUrl": "/crmimage/sightseeing/vietnam-halong-limestone-morning.jpg",
    "destinationImageUrl": "/crmimage/Halong_Bay_Highlights_Day_Tour_with_Lunch_1770707990.jpg"
  },
  {
    "id": 545,
    "title": "Vespa Tour – The Insiders Hanoi",
    "cityId": 7,
    "cityName": "Hanoi",
    "destinationId": 5,
    "destinationName": "Vietnam",
    "sequence": 12,
    "estimatedHours": null,
    "startTime": null,
    "createdAt": "2026-02-12 11:36:37",
    "imageUrl": "/crmimage/sightseeing/vietnam-hanoi-old-quarter.jpg",
    "destinationImageUrl": "/crmimage/Halong_Bay_Highlights_Day_Tour_with_Lunch_1770707990.jpg"
  },
  {
    "id": 544,
    "title": "Water Puppet Show",
    "cityId": 7,
    "cityName": "Hanoi",
    "destinationId": 5,
    "destinationName": "Vietnam",
    "sequence": 13,
    "estimatedHours": null,
    "startTime": null,
    "createdAt": "2026-02-12 11:33:44",
    "imageUrl": "/crmimage/sightseeing/vietnam-hoan-kiem-hanoi.jpg",
    "destinationImageUrl": "/crmimage/Halong_Bay_Highlights_Day_Tour_with_Lunch_1770707990.jpg"
  },
  {
    "id": 546,
    "title": "Uoc Le Village & Bat Trang Pottery Village Tour",
    "cityId": 7,
    "cityName": "Hanoi",
    "destinationId": 5,
    "destinationName": "Vietnam",
    "sequence": 14,
    "estimatedHours": null,
    "startTime": null,
    "createdAt": "2026-02-12 11:40:47",
    "imageUrl": "/crmimage/sightseeing/vietnam-bat-trang-pottery.jpg",
    "destinationImageUrl": "/crmimage/Halong_Bay_Highlights_Day_Tour_with_Lunch_1770707990.jpg"
  },
  {
    "id": 125,
    "title": "Ho Chi Minh City Airport Arrival & Hotel Transfer",
    "cityId": 291,
    "cityName": "Ho Chi Minh City",
    "destinationId": 5,
    "destinationName": "Vietnam",
    "sequence": 1,
    "estimatedHours": 2,
    "startTime": "10:00 AM",
    "createdAt": "2025-10-11 15:26:37",
    "imageUrl": "/crmimage/ho_chi_mink_1770709605.jpg",
    "destinationImageUrl": "/crmimage/Halong_Bay_Highlights_Day_Tour_with_Lunch_1770707990.jpg"
  },
  {
    "id": 124,
    "title": "Mekong Delta Village & River Life Tour",
    "cityId": 291,
    "cityName": "Ho Chi Minh City",
    "destinationId": 5,
    "destinationName": "Vietnam",
    "sequence": 2,
    "estimatedHours": 10,
    "startTime": "08:00 AM",
    "createdAt": "2025-10-11 15:26:37",
    "imageUrl": "/crmimage/sightseeing/vietnam-mekong-delta.jpg",
    "destinationImageUrl": "/crmimage/Halong_Bay_Highlights_Day_Tour_with_Lunch_1770707990.jpg"
  },
  {
    "id": 126,
    "title": "Cu Chi Tunnels Experience from Ho Chi Minh City",
    "cityId": 291,
    "cityName": "Ho Chi Minh City",
    "destinationId": 5,
    "destinationName": "Vietnam",
    "sequence": 3,
    "estimatedHours": 5,
    "startTime": "07:00 AM",
    "createdAt": "2025-10-11 15:26:37",
    "imageUrl": "/crmimage/71770b76-7e21-4784-ad2b-9ea093ee31c2_1770710105.jpg",
    "destinationImageUrl": "/crmimage/Halong_Bay_Highlights_Day_Tour_with_Lunch_1770707990.jpg"
  },
  {
    "id": 129,
    "title": "Ho Chi Minh Hotel to Airport Transfer",
    "cityId": 291,
    "cityName": "Ho Chi Minh City",
    "destinationId": 5,
    "destinationName": "Vietnam",
    "sequence": 4,
    "estimatedHours": 1,
    "startTime": "10:00 AM",
    "createdAt": "2025-10-11 15:26:37",
    "imageUrl": "/crmimage/sightseeing/vietnam-ho-chi-minh-tan-son-nhat.jpg",
    "destinationImageUrl": "/crmimage/Halong_Bay_Highlights_Day_Tour_with_Lunch_1770707990.jpg"
  },
  {
    "id": 537,
    "title": "Ho Chi Minh City Classic City Tour",
    "cityId": 291,
    "cityName": "Ho Chi Minh City",
    "destinationId": 5,
    "destinationName": "Vietnam",
    "sequence": 5,
    "estimatedHours": null,
    "startTime": null,
    "createdAt": "2026-02-10 13:30:11",
    "imageUrl": "/crmimage/Exploring-Saigon-shopping-streets-in-Ho-Chi-Minh-City_1770710411.jpg",
    "destinationImageUrl": "/crmimage/Halong_Bay_Highlights_Day_Tour_with_Lunch_1770707990.jpg"
  },
  {
    "id": 538,
    "title": "Saigon Zoo & Botanical Garden Tour",
    "cityId": 291,
    "cityName": "Ho Chi Minh City",
    "destinationId": 5,
    "destinationName": "Vietnam",
    "sequence": 6,
    "estimatedHours": null,
    "startTime": null,
    "createdAt": "2026-02-10 18:07:01",
    "imageUrl": "/crmimage/746053_1dd65eea6f87498ab912b513e191f222_mv2_1770727021.png",
    "destinationImageUrl": "/crmimage/Halong_Bay_Highlights_Day_Tour_with_Lunch_1770707990.jpg"
  },
  {
    "id": 539,
    "title": "Mui Ne Day Tour",
    "cityId": 291,
    "cityName": "Ho Chi Minh City",
    "destinationId": 5,
    "destinationName": "Vietnam",
    "sequence": 7,
    "estimatedHours": null,
    "startTime": null,
    "createdAt": "2026-02-10 18:11:14",
    "imageUrl": "/crmimage/ume-atv_1770727274.png",
    "destinationImageUrl": "/crmimage/Halong_Bay_Highlights_Day_Tour_with_Lunch_1770707990.jpg"
  },
  {
    "id": 541,
    "title": "Bitexco Financial Tower – Saigon Skydeck Visit",
    "cityId": 291,
    "cityName": "Ho Chi Minh City",
    "destinationId": 5,
    "destinationName": "Vietnam",
    "sequence": 9,
    "estimatedHours": null,
    "startTime": null,
    "createdAt": "2026-02-10 18:31:55",
    "imageUrl": "/crmimage/sightseeing/vietnam-bitexco-saigon.jpg",
    "destinationImageUrl": "/crmimage/Halong_Bay_Highlights_Day_Tour_with_Lunch_1770707990.jpg"
  },
  {
    "id": 68,
    "title": "Phu Quoc Airport to Hotel – Private Transfer",
    "cityId": 298,
    "cityName": "Phu Quoc",
    "destinationId": 5,
    "destinationName": "Vietnam",
    "sequence": 1,
    "estimatedHours": 1,
    "startTime": "09:00 AM",
    "createdAt": "2025-10-11 15:26:37",
    "imageUrl": "/crmimage/One-way_transfer_from_Phu_Quoc_Airport_to_Hotel_1766197972.png",
    "destinationImageUrl": "/crmimage/Halong_Bay_Highlights_Day_Tour_with_Lunch_1770707990.jpg"
  },
  {
    "id": 67,
    "title": "Phu Quoc Island Hopping Tour with Snorkelling & Cable Car",
    "cityId": 298,
    "cityName": "Phu Quoc",
    "destinationId": 5,
    "destinationName": "Vietnam",
    "sequence": 2,
    "estimatedHours": 6,
    "startTime": "09:00 AM",
    "createdAt": "2025-10-11 15:26:37",
    "imageUrl": "/crmimage/4_island_1766197597.png",
    "destinationImageUrl": "/crmimage/Halong_Bay_Highlights_Day_Tour_with_Lunch_1770707990.jpg"
  },
  {
    "id": 69,
    "title": "Phu Quoc City tour",
    "cityId": 298,
    "cityName": "Phu Quoc",
    "destinationId": 5,
    "destinationName": "Vietnam",
    "sequence": 3,
    "estimatedHours": 5,
    "startTime": "10:00 AM",
    "createdAt": "2025-10-11 15:26:37",
    "imageUrl": "/crmimage/sightseeing/vietnam-phu-quoc-coast.jpg",
    "destinationImageUrl": "/crmimage/Halong_Bay_Highlights_Day_Tour_with_Lunch_1770707990.jpg"
  },
  {
    "id": 72,
    "title": "Vinpearl Safari & VinWonders Phu Quoc Tour",
    "cityId": 298,
    "cityName": "Phu Quoc",
    "destinationId": 5,
    "destinationName": "Vietnam",
    "sequence": 4,
    "estimatedHours": 7,
    "startTime": "09:00 AM",
    "createdAt": "2025-10-11 15:26:37",
    "imageUrl": "/crmimage/ChatGPT_Image_Dec_20__2025__07_33_49_AM_1766196254.png",
    "destinationImageUrl": "/crmimage/Halong_Bay_Highlights_Day_Tour_with_Lunch_1770707990.jpg"
  },
  {
    "id": 71,
    "title": "Transfer from Phu Quoc Hotel to Airport",
    "cityId": 298,
    "cityName": "Phu Quoc",
    "destinationId": 5,
    "destinationName": "Vietnam",
    "sequence": 5,
    "estimatedHours": 1,
    "startTime": "12:00 PM",
    "createdAt": "2025-10-11 15:26:37",
    "imageUrl": "/crmimage/sightseeing/vietnam-phu-quoc-airport-departure.jpg",
    "destinationImageUrl": "/crmimage/Halong_Bay_Highlights_Day_Tour_with_Lunch_1770707990.jpg"
  },
  {
    "id": 70,
    "title": "Vinpearl Safari",
    "cityId": 298,
    "cityName": "Phu Quoc",
    "destinationId": 5,
    "destinationName": "Vietnam",
    "sequence": 6,
    "estimatedHours": 6,
    "startTime": "10:00 AM",
    "createdAt": "2025-10-11 15:26:37",
    "imageUrl": "/crmimage/VindSafri_1766196461.png",
    "destinationImageUrl": "/crmimage/Halong_Bay_Highlights_Day_Tour_with_Lunch_1770707990.jpg"
  },
  {
    "id": 154,
    "title": "VinWonders Phu Quoc Theme Park Visit",
    "cityId": 298,
    "cityName": "Phu Quoc",
    "destinationId": 5,
    "destinationName": "Vietnam",
    "sequence": 7,
    "estimatedHours": 5,
    "startTime": "10:00 AM",
    "createdAt": "2025-10-11 15:26:37",
    "imageUrl": "/crmimage/vindworld_1766196619.png",
    "destinationImageUrl": "/crmimage/Halong_Bay_Highlights_Day_Tour_with_Lunch_1770707990.jpg"
  },
  {
    "id": 155,
    "title": "Sunset Town & Kiss Bridge Visit",
    "cityId": 298,
    "cityName": "Phu Quoc",
    "destinationId": 5,
    "destinationName": "Vietnam",
    "sequence": 8,
    "estimatedHours": 5,
    "startTime": "03:00 PM",
    "createdAt": "2025-10-11 15:26:37",
    "imageUrl": "/crmimage/sunset_twon_1766197093.png",
    "destinationImageUrl": "/crmimage/Halong_Bay_Highlights_Day_Tour_with_Lunch_1770707990.jpg"
  },
  {
    "id": 174,
    "title": "Grand World Evening Tour",
    "cityId": 298,
    "cityName": "Phu Quoc",
    "destinationId": 5,
    "destinationName": "Vietnam",
    "sequence": 9,
    "estimatedHours": 5,
    "startTime": "04:00 PM",
    "createdAt": "2025-10-11 15:26:37",
    "imageUrl": "/crmimage/Grand_wordl_1766196814.png",
    "destinationImageUrl": "/crmimage/Halong_Bay_Highlights_Day_Tour_with_Lunch_1770707990.jpg"
  },
  {
    "id": 480,
    "title": "Internal Hotel Transfer",
    "cityId": 298,
    "cityName": "Phu Quoc",
    "destinationId": 5,
    "destinationName": "Vietnam",
    "sequence": 11,
    "estimatedHours": null,
    "startTime": null,
    "createdAt": "2025-12-20 08:04:24",
    "imageUrl": "/crmimage/sightseeing/vietnam-phu-quoc-palm-hotel-transfer.jpg",
    "destinationImageUrl": "/crmimage/Halong_Bay_Highlights_Day_Tour_with_Lunch_1770707990.jpg"
  }
];

export function toMasterSightseeingEntity(
  record: MasterSightseeingRecord
): MasterSightseeingItem {
  const hrs = record.estimatedHours != null && record.estimatedHours > 0 ? record.estimatedHours : undefined;
  const resolvedDestImageUrl =
    resolveCrmImageUrl(record.destinationImageUrl) ||
    resolveSightseeingDestinationImageUrl(record.destinationName);
  const resolvedImageUrl =
    resolveCrmImageUrl(record.imageUrl) ||
    getSightseeingPhoto(
      record.title,
      record.cityName,
      record.destinationName,
      resolvedDestImageUrl
    );
  return {
    id: String(record.id),
    destinationId: record.destinationId,
    cityId: record.cityId,
    title: record.title,
    destination: record.destinationName,
    city: record.cityName,
    order: record.sequence || 1,
    duration: hrs ? `${hrs}h` : '—',
    estimatedHours: hrs,
    startTime: record.startTime || undefined,
    imageUrl: resolvedImageUrl,
    destinationImageUrl: resolvedDestImageUrl,
    createdAt: record.createdAt || '2026-01-01 00:00:00',
  };
}

export function cleanSightseeingCity(city: string): string {
  const cleaned = String(city || '')
    .replace(/\u00a0/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  if (/^wayanad\s*1$/i.test(cleaned)) return 'Wayanad';
  return cleaned;
}

export function isJunkSightseeingTitle(title?: string | null): boolean {
  const trimmed = String(title || '')
    .replace(/\u00a0/g, ' ')
    .trim();
  if (!trimmed) return true;
  if (/^[0-9.\-–—_\s]+$/.test(trimmed)) return true;
  if (/^[\d\W_]+$/.test(trimmed)) return true;
  return false;
}

export function cleanSightseeingTitle(title: string): string {
  let cleaned = String(title || '')
    .replace(/\u00a0/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/\.+$/g, '')
    .trim();

  if (!cleaned) return '';

  cleaned = cleaned
    .replace(/Transfer to Krabi Hote$/i, 'Transfer to Krabi Hotel')
    .replace(/Solang Valley s Atal Tunnel Excursion/i, 'Solang Valley & Atal Tunnel Excursion')
    .replace(/Dinner Cruise-Chao Phraya Princes$/i, 'Dinner Cruise – Chao Phraya Princess')
    .replace(/^BANGALORE TO WAYANAD$/i, 'Bangalore to Wayanad Transfer')
    .replace(/^WAYANAD SIGHTSEEING$/i, 'Wayanad Local Sightseeing')
    .replace(/^WAYANAD TO BANGALORE$/i, 'Wayanad to Bangalore Transfer')
    .replace(/^GLASS BOTTOM BOAT WITH LUNCH$/i, 'Glass Bottom Boat with Lunch')
    .replace(/^Bangkok-City Tour$/i, 'Bangkok City Tour')
    .replace(/\bAirpot\b/gi, 'Airport')
    .replace(/\baiport\b/gi, 'Airport')
    .replace(/\bIaipur\b/g, 'Jaipur')
    .replace(/\bMusoorie\b/gi, 'Mussoorie')
    .replace(/\bMede u\b/gi, 'Medeu')
    .replace(/\bArbab street\b/gi, 'Arbat Street')
    .replace(/Chokni Dhani Visit \(tickets ay own cost\)/i, 'Chokhi Dhani Visit (tickets at own cost)');

  if (/^kintamani volcano tour$/i.test(cleaned)) {
    return 'Kintamani Volcano Tour';
  }

  return cleaned.trim();
}

export function normalizeSightseeingDedupKey(city: string, title: string): string {
  return `${normalizeLocationToken(cleanSightseeingCity(city))}|${normalizeLocationToken(cleanSightseeingTitle(title))}`;
}

export function mergeMasterSightseeingRecords(
  primary: MasterSightseeingItem,
  secondary: Partial<MasterSightseeingItem> & Pick<MasterSightseeingItem, 'title' | 'city' | 'destination'>
): MasterSightseeingItem {
  const title = cleanSightseeingTitle(primary.title || secondary.title);
  const city = cleanSightseeingCity(primary.city || secondary.city || '');
  const destination = String(primary.destination || secondary.destination || '')
    .replace(/\u00a0/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  const estimatedHours = primary.estimatedHours ?? secondary.estimatedHours;
  const duration =
    primary.duration && primary.duration !== '—'
      ? primary.duration
      : secondary.duration && secondary.duration !== '—'
        ? secondary.duration
        : estimatedHours && estimatedHours > 0
          ? `${estimatedHours}h`
          : '—';
  const startTime =
    primary.startTime && primary.startTime !== '—'
      ? primary.startTime
      : secondary.startTime && secondary.startTime !== '—'
        ? secondary.startTime
        : primary.startTime ?? secondary.startTime;

  return {
    ...secondary,
    ...primary,
    id: String(primary.id || secondary.id || ''),
    destinationId: primary.destinationId ?? secondary.destinationId,
    cityId: primary.cityId ?? secondary.cityId,
    title,
    city,
    destination,
    order: primary.order ?? secondary.order ?? 1,
    duration,
    estimatedHours,
    startTime,
    imageUrl: preferCrmImageOrCustom(
      isLegacyOrLowResSightseeingImage(primary.imageUrl) ? undefined : primary.imageUrl,
      resolveCrmImageUrl(secondary.imageUrl)
    ),
    destinationImageUrl:
      preferCrmImageOrCustom(primary.destinationImageUrl, secondary.destinationImageUrl) ||
      resolveSightseeingDestinationImageUrl(destination),
    description: primary.description || secondary.description,
    remarks: primary.remarks || secondary.remarks,
    createdAt: primary.createdAt || secondary.createdAt || '2026-01-01 00:00:00',
  };
}

export function findDuplicateMasterSightseeing(
  candidate: { id?: string; title: string; city?: string },
  list: MasterSightseeingItem[]
): MasterSightseeingItem | undefined {
  const candId = candidate.id ? String(candidate.id).trim() : '';
  const cleanedTitle = cleanSightseeingTitle(candidate.title);
  const cleanedCity = cleanSightseeingCity(candidate.city || '');
  const candTitleToken = normalizeLocationToken(cleanedTitle);
  if (!candTitleToken || isJunkSightseeingTitle(cleanedTitle)) return undefined;
  const candKey = normalizeSightseeingDedupKey(cleanedCity, cleanedTitle);

  return list.find((item) => {
    if (candId && String(item.id).trim() === candId) return true;
    const itemKey = normalizeSightseeingDedupKey(item.city, item.title);
    if (itemKey === candKey) return true;
    if (!cleanedCity || !cleanSightseeingCity(item.city)) {
      return normalizeLocationToken(cleanSightseeingTitle(item.title)) === candTitleToken;
    }
    return false;
  });
}

export function deduplicateMasterSightseeing(
  list: MasterSightseeingItem[]
): MasterSightseeingItem[] {
  const deduped: MasterSightseeingItem[] = [];
  const indexById = new Map<string, number>();
  const indexByKey = new Map<string, number>();

  for (const raw of list) {
    if (!raw || isJunkSightseeingTitle(raw.title)) continue;

    const cleanedTitle = cleanSightseeingTitle(raw.title);
    const cleanedCity = cleanSightseeingCity(raw.city || '');
    const cleanedDest = String(raw.destination || '')
      .replace(/\u00a0/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();

    const destCover =
      resolveCrmImageUrl(raw.destinationImageUrl) ||
      resolveSightseeingDestinationImageUrl(cleanedDest);
    const prepared: MasterSightseeingItem = {
      ...raw,
      id: String(raw.id || ''),
      title: cleanedTitle,
      city: cleanedCity,
      destination: cleanedDest,
      imageUrl:
        (isLegacyOrLowResSightseeingImage(raw.imageUrl)
          ? undefined
          : resolveCrmImageUrl(raw.imageUrl)) ||
        getSightseeingPhoto(cleanedTitle, cleanedCity, cleanedDest, destCover),
      destinationImageUrl: destCover,
    };
    if (!prepared.title || isJunkSightseeingTitle(prepared.title)) continue;

    const idKey = prepared.id.trim();
    const compositeKey = normalizeSightseeingDedupKey(prepared.city, prepared.title);
    const existingIdx =
      (idKey && indexById.has(idKey) ? indexById.get(idKey) : undefined) ??
      indexByKey.get(compositeKey);

    if (existingIdx !== undefined) {
      const existing = deduped[existingIdx];
      // Prefer richer record when merging duplicates (e.g. non-null duration/startTime or image)
      const existingScore =
        (existing.estimatedHours ? 2 : 0) +
        (existing.startTime ? 1 : 0) +
        (existing.imageUrl ? 1 : 0);
      const preparedScore =
        (prepared.estimatedHours ? 2 : 0) +
        (prepared.startTime ? 1 : 0) +
        (prepared.imageUrl ? 1 : 0);
      const merged =
        preparedScore > existingScore
          ? mergeMasterSightseeingRecords(prepared, existing)
          : mergeMasterSightseeingRecords(existing, prepared);
      deduped[existingIdx] = merged;
      if (merged.id) indexById.set(merged.id, existingIdx);
      indexByKey.set(normalizeSightseeingDedupKey(merged.city, merged.title), existingIdx);
    } else {
      const nextIdx = deduped.length;
      deduped.push(prepared);
      if (idKey) indexById.set(idKey, nextIdx);
      indexByKey.set(compositeKey, nextIdx);
    }
  }

  return deduped;
}

export const INITIAL_MASTER_SIGHTSEEING_ENTITIES: MasterSightseeingItem[] =
  deduplicateMasterSightseeing(INITIAL_MASTER_SIGHTSEEING.map(toMasterSightseeingEntity));

const AUTHORITATIVE_SIGHTSEEING_BY_ID = new Map<string, MasterSightseeingItem>(
  INITIAL_MASTER_SIGHTSEEING_ENTITIES.map((s) => [String(s.id), s])
);

const AUTHORITATIVE_SIGHTSEEING_BY_KEY = new Map<string, MasterSightseeingItem>(
  INITIAL_MASTER_SIGHTSEEING_ENTITIES.map((s) => [
    normalizeSightseeingDedupKey(s.city, s.title),
    s,
  ])
);

const LEGACY_SIGHTSEEING_MISMATCHED_IMAGE_FRAGMENTS: Record<string, string> = {
  '92': 'DALL__E_2025-10-16_18.12.22',
  '278': 'Sentosa_SIC_1_1766125577',
  '306': 'singapore-cable-car-sentosa_1766208966',
  '297': 'Exploring-Saigon-shopping-streets-in-Ho-Chi-Minh-City_1770711192',
  '536': 'images_1770709443',
  '129': 'images_1770710603',
  '71': '5a848338a9258f7025933044d2e15ec9_1770720634',
};

export function ensureUniqueMasterSightseeingImages(
  items: MasterSightseeingItem[],
  masterDestinations: MasterDestination[] = [],
  pdfCoverPhotos?: PdfCoverPhoto[]
): MasterSightseeingItem[] {
  const ownerByUrl = new Map<string, string>();
  for (const item of items) {
    if (!item) continue;
    const idStr = String(item.id || '').trim();
    const cur = resolveCrmImageUrl(item.imageUrl) || '';
    if (!cur) continue;
    if (isUserUploadedSightseeingImage(cur)) {
      const low = cur.toLowerCase();
      if (!ownerByUrl.has(low)) ownerByUrl.set(low, idStr);
      continue;
    }
    const authMatch = AUTHORITATIVE_SIGHTSEEING_BY_ID.get(idStr);
    if (authMatch?.imageUrl) {
      ownerByUrl.set(authMatch.imageUrl.toLowerCase(), idStr);
    }
  }

  const usedUrls = new Set<string>();
  return items.map((item) => {
    const idStr = String(item.id || '').trim();
    const syncedDestImg =
      resolveSightseeingDestinationImageUrl(
        item.destination || '',
        masterDestinations,
        pdfCoverPhotos
      ) || item.destinationImageUrl;

    const rawCur = String(item.imageUrl || '').trim();
    if (isUserUploadedSightseeingImage(rawCur)) {
      usedUrls.add(rawCur.toLowerCase());
      return {
        ...item,
        imageUrl: rawCur,
        destinationImageUrl: syncedDestImg || item.destinationImageUrl,
      };
    }

    const cur = resolveCrmImageUrl(rawCur) || '';
    const lowCur = cur.toLowerCase();
    const reservedOwner = ownerByUrl.get(lowCur);
    const canKeepCurrent =
      Boolean(cur) &&
      !isLegacyOrLowResSightseeingImage(cur) &&
      !usedUrls.has(lowCur) &&
      (!reservedOwner || reservedOwner === idStr);

    let nextImg = cur;
    if (!canKeepCurrent) {
      const authMatch =
        AUTHORITATIVE_SIGHTSEEING_BY_ID.get(idStr) ||
        AUTHORITATIVE_SIGHTSEEING_BY_KEY.get(
          normalizeSightseeingDedupKey(item.city || '', item.title)
        );
      if (authMatch?.imageUrl && !usedUrls.has(authMatch.imageUrl.toLowerCase())) {
        nextImg = authMatch.imageUrl;
      } else {
        nextImg = getSightseeingPhoto(
          item.title,
          item.city || '',
          item.destination || '',
          syncedDestImg,
          usedUrls
        );
      }
    }

    if (nextImg) {
      usedUrls.add(nextImg.toLowerCase());
    }

    return {
      ...item,
      imageUrl: nextImg,
      destinationImageUrl: syncedDestImg || item.destinationImageUrl,
    };
  });
}

export function mergeWithInitialMasterSightseeing(
  stored: MasterSightseeingItem[],
  masterDestinations: MasterDestination[] = [],
  pdfCoverPhotos?: PdfCoverPhoto[],
  forceSync = false
): MasterSightseeingItem[] {
  if (!Array.isArray(stored) || stored.length === 0) {
    return ensureUniqueMasterSightseeingImages(
      syncMasterSightseeingDestinationImages(
        INITIAL_MASTER_SIGHTSEEING_ENTITIES,
        masterDestinations,
        pdfCoverPhotos
      ),
      masterDestinations,
      pdfCoverPhotos
    );
  }

  const normalizedInput = stored
    .filter((item) => item && !isJunkSightseeingTitle(item.title))
    .map((item) => {
      const idStr = String(item.id || '').trim();
      const mismatchFrag = LEGACY_SIGHTSEEING_MISMATCHED_IMAGE_FRAGMENTS[idStr];
      const hasKnownMismatch =
        mismatchFrag &&
        typeof item.imageUrl === 'string' &&
        item.imageUrl.includes(mismatchFrag);
      const authMatch =
        AUTHORITATIVE_SIGHTSEEING_BY_ID.get(idStr) ||
        AUTHORITATIVE_SIGHTSEEING_BY_KEY.get(
          normalizeSightseeingDedupKey(item.city || '', item.title)
        );
      const syncedDestImg = resolveSightseeingDestinationImageUrl(
        item.destination || authMatch?.destination || '',
        masterDestinations,
        pdfCoverPhotos
      );
      const userUploaded = isUserUploadedSightseeingImage(item.imageUrl);
      const isSeededItem =
        AUTHORITATIVE_SIGHTSEEING_BY_ID.has(idStr) || Boolean(authMatch);
      const hasValidExistingImg =
        Boolean(resolveCrmImageUrl(item.imageUrl)) &&
        !hasKnownMismatch &&
        !isLegacyOrLowResSightseeingImage(item.imageUrl);
      const isUpgradeNeeded =
        !userUploaded &&
        (hasKnownMismatch ||
          isLegacyOrLowResSightseeingImage(item.imageUrl) ||
          (forceSync && isSeededItem) ||
          Boolean(authMatch?.imageUrl));
      const upgradedImg = userUploaded
        ? String(item.imageUrl).trim()
        : !isSeededItem && hasValidExistingImg
          ? resolveCrmImageUrl(item.imageUrl)!
          : isUpgradeNeeded
            ? authMatch?.imageUrl ||
              getSightseeingPhoto(
                item.title,
                item.city || '',
                item.destination || authMatch?.destination || '',
                syncedDestImg
              )
            : preferCrmImageOrCustom(item.imageUrl, authMatch?.imageUrl);
      return {
        ...item,
        imageUrl: upgradedImg,
        destinationImageUrl:
          syncedDestImg || authMatch?.destinationImageUrl || item.destinationImageUrl,
      };
    });

  const sanitizedStored = deduplicateMasterSightseeing(normalizedInput);

  const seenIds = new Set(sanitizedStored.map((item) => String(item.id)));
  const seenKeys = new Set(
    sanitizedStored.map((item) => normalizeSightseeingDedupKey(item.city, item.title))
  );

  const missingInitial = INITIAL_MASTER_SIGHTSEEING_ENTITIES.filter((initItem) => {
    const key = normalizeSightseeingDedupKey(initItem.city, initItem.title);
    return !seenIds.has(String(initItem.id)) && !seenKeys.has(key);
  });

  const combined =
    missingInitial.length === 0
      ? sanitizedStored
      : deduplicateMasterSightseeing([...sanitizedStored, ...missingInitial]);

  return ensureUniqueMasterSightseeingImages(
    syncMasterSightseeingDestinationImages(
      combined,
      masterDestinations,
      pdfCoverPhotos
    ),
    masterDestinations,
    pdfCoverPhotos
  );
}

export function syncMasterSightseeingDestinationImages(
  items: MasterSightseeingItem[],
  masterDestinations: MasterDestination[] = [],
  pdfCoverPhotos?: PdfCoverPhoto[]
): MasterSightseeingItem[] {
  const synced = items.map((item) => {
    const syncedDestImg = resolveSightseeingDestinationImageUrl(
      item.destination || '',
      masterDestinations,
      pdfCoverPhotos
    );
    if (isUserUploadedSightseeingImage(item.imageUrl)) {
      return {
        ...item,
        destinationImageUrl: syncedDestImg || item.destinationImageUrl,
      };
    }
    const currentImg = resolveCrmImageUrl(item.imageUrl);
    const nextImg =
      !currentImg || isLegacyOrLowResSightseeingImage(currentImg)
        ? getSightseeingPhoto(
            item.title,
            item.city || '',
            item.destination || '',
            syncedDestImg
          )
        : currentImg;
    return {
      ...item,
      imageUrl: nextImg,
      destinationImageUrl: syncedDestImg || item.destinationImageUrl,
    };
  });
  return ensureUniqueMasterSightseeingImages(synced, masterDestinations, pdfCoverPhotos);
}

export interface SearchMasterSightseeingOptions {
  city?: string;
  destination?: string;
  query?: string;
  includeAllDestination?: boolean;
  limit?: number;
}

/**
 * Searches sightseeing and transfer items scoped by city (with optional destination expansion),
 * sorted strictly by itinerary sequence order ascending, then alphabetically.
 */
export function searchMasterSightseeing(
  items: MasterSightseeingItem[],
  options: SearchMasterSightseeingOptions = {}
): MasterSightseeingItem[] {
  const {
    city = '',
    destination = '',
    query = '',
    includeAllDestination = false,
    limit,
  } = options;

  const q = normalizeLocationToken(query);
  const cleanCity = normalizeLocationToken(city.replace(/\s*\([A-Za-z]{3,4}\)\s*$/, ''));
  const hasCity = cleanCity.length > 0;
  const hasDestination = normalizeLocationToken(destination).length > 0;

  const filtered = items.filter((item) => {
    if (!item || isJunkSightseeingTitle(item.title)) return false;

    if (!includeAllDestination && hasCity) {
      if (!matchesHotelCity(item.city, cleanCity)) return false;
    } else if (hasDestination) {
      if (!matchesHotelDestination(item.destination, destination)) return false;
    }

    if (q) {
      const hay = `${item.title} ${item.city} ${item.destination}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  const sorted = [...filtered].sort((a, b) => {
    if (hasCity && includeAllDestination) {
      const aCity = matchesHotelCity(a.city, cleanCity) ? 1 : 0;
      const bCity = matchesHotelCity(b.city, cleanCity) ? 1 : 0;
      if (bCity !== aCity) return bCity - aCity;
    }
    if (q) {
      const aStarts = a.title.toLowerCase().startsWith(q) ? 1 : 0;
      const bStarts = b.title.toLowerCase().startsWith(q) ? 1 : 0;
      if (bStarts !== aStarts) return bStarts - aStarts;
    }
    const orderDiff = (a.order ?? 999) - (b.order ?? 999);
    if (orderDiff !== 0) return orderDiff;
    return a.title.localeCompare(b.title);
  });

  return typeof limit === 'number' && limit > 0 ? sorted.slice(0, limit) : sorted;
}
