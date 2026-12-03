import { MasterDestination, PdfCoverPhoto } from '@/types/quotation';
import {
  canonicalDestinationKey,
  DESTINATION_COVER_IMAGES,
  findMasterDestinationMatch,
} from '@/data/masterDestinations';
import {
  LEGACY_DESTINATION_LOWRES_URLS,
  resolveAuthoritativeCoverUrl,
} from '@/data/masterCoverPhotos';
import { resolveCrmImageUrl } from '@/utils/crmImageRegistry';

export interface DestinationHeroPreset {
  key: string;
  label: string;
  region: 'Domestic' | 'International';
  imageUrl: string;
  fallbackGradient: string;
  keywords: string[];
}

export const DEFAULT_TRAVEL_HERO_IMAGE =
  '/crmimage/covers/indonesia.jpg';

export const DESTINATION_HERO_PRESETS: DestinationHeroPreset[] = [
  // Indian States & Regions
  {
    key: 'kerala',
    label: 'Kerala (Munnar & Backwaters)',
    region: 'Domestic',
    imageUrl: DESTINATION_COVER_IMAGES.kerala,
    fallbackGradient: 'from-emerald-950 via-teal-900 to-slate-900',
    keywords: [
      'kerala',
      'munnar',
      'alleppey',
      'alappuzha',
      'thekkady',
      'kochi',
      'cochin',
      'kovalam',
      'kumarakom',
      'wayanad',
      'trivandrum',
    ],
  },
  {
    key: 'kashmir',
    label: 'Kashmir (Dal Lake & Himalayas)',
    region: 'Domestic',
    imageUrl: DESTINATION_COVER_IMAGES.kashmir,
    fallbackGradient: 'from-slate-950 via-sky-950 to-indigo-950',
    keywords: [
      'kashmir',
      'jammu',
      'srinagar',
      'gulmarg',
      'pahalgam',
      'sonmarg',
      'sonamarg',
      'dal lake',
      'nigeen',
      'ladakh',
      'leh',
    ],
  },
  {
    key: 'himachal',
    label: 'Himachal (Shimla & Manali)',
    region: 'Domestic',
    imageUrl: DESTINATION_COVER_IMAGES.himachal,
    fallbackGradient: 'from-slate-900 via-blue-950 to-emerald-950',
    keywords: [
      'himachal',
      'shimla',
      'manali',
      'rohtang',
      'solang',
      'dharamshala',
      'dalhousie',
      'kasol',
      'kullu',
      'spiti',
      'kufri',
    ],
  },
  {
    key: 'goa',
    label: 'Goa (Tropical Coastline)',
    region: 'Domestic',
    imageUrl: DESTINATION_COVER_IMAGES.goa,
    fallbackGradient: 'from-amber-950 via-orange-950 to-slate-900',
    keywords: ['goa', 'panaji', 'calangute', 'baga', 'anjuna', 'candolim', 'palolem'],
  },
  {
    key: 'andaman',
    label: 'Andaman Island (Havelock Lagoon)',
    region: 'Domestic',
    imageUrl: DESTINATION_COVER_IMAGES['andaman island'],
    fallbackGradient: 'from-cyan-950 via-teal-900 to-slate-900',
    keywords: ['andaman', 'havelock', 'neil island', 'port blair', 'radhanagar', 'nicobar'],
  },
  {
    key: 'rajasthan',
    label: 'Rajasthan (Palaces & Heritage)',
    region: 'Domestic',
    imageUrl: DESTINATION_COVER_IMAGES.rajasthan,
    fallbackGradient: 'from-amber-950 via-rose-950 to-slate-900',
    keywords: [
      'rajasthan',
      'jaipur',
      'udaipur',
      'jodhpur',
      'jaisalmer',
      'pichola',
      'bikaner',
      'pushkar',
    ],
  },
  {
    key: 'karnataka',
    label: 'Karnataka (Coorg & Mysore)',
    region: 'Domestic',
    imageUrl: DESTINATION_COVER_IMAGES.karnataka,
    fallbackGradient: 'from-emerald-950 via-slate-900 to-amber-950',
    keywords: [
      'karnataka',
      'coorg',
      'kodagu',
      'mysore',
      'mysuru',
      'chikmagalur',
      'hampi',
      'bengaluru',
      'bangalore',
    ],
  },
  {
    key: 'northeast',
    label: 'Northeast (Gangtok & Himalayan Valleys)',
    region: 'Domestic',
    imageUrl: DESTINATION_COVER_IMAGES['north east'],
    fallbackGradient: 'from-emerald-950 via-cyan-950 to-slate-900',
    keywords: [
      'northeast',
      'north east',
      'sikkim',
      'gangtok',
      'tawang',
      'darjeeling',
      'lachung',
      'pelling',
      'arunachal',
    ],
  },

  // International Countries
  {
    key: 'vietnam',
    label: 'Vietnam (Ha Long Bay & Da Nang)',
    region: 'International',
    imageUrl: DESTINATION_COVER_IMAGES.vietnam,
    fallbackGradient: 'from-teal-950 via-slate-900 to-emerald-950',
    keywords: [
      'vietnam',
      'hanoi',
      'da nang',
      'danang',
      'ha long',
      'halong',
      'hoi an',
      'phu quoc',
      'ho chi minh',
      'saigon',
      'ninh binh',
    ],
  },
  {
    key: 'thailand',
    label: 'Thailand (Phuket & Krabi)',
    region: 'International',
    imageUrl: DESTINATION_COVER_IMAGES.thailand,
    fallbackGradient: 'from-cyan-950 via-sky-900 to-slate-900',
    keywords: ['thailand', 'phuket', 'krabi', 'bangkok', 'phi phi', 'pattaya', 'koh samui'],
  },
  {
    key: 'singapore',
    label: 'Singapore (Marina Bay & Gardens)',
    region: 'International',
    imageUrl: DESTINATION_COVER_IMAGES.singapore,
    fallbackGradient: 'from-indigo-950 via-violet-950 to-slate-900',
    keywords: ['singapore', 'sentosa', 'marina bay'],
  },
  {
    key: 'malaysia',
    label: 'Malaysia (Kuala Lumpur & Langkawi)',
    region: 'International',
    imageUrl: DESTINATION_COVER_IMAGES.malaysia,
    fallbackGradient: 'from-slate-950 via-indigo-950 to-sky-950',
    keywords: ['malaysia', 'kuala lumpur', 'langkawi', 'genting', 'penang'],
  },
  {
    key: 'dubai',
    label: 'Dubai & UAE (Skyline & Desert)',
    region: 'International',
    imageUrl: DESTINATION_COVER_IMAGES.uae,
    fallbackGradient: 'from-amber-950 via-slate-900 to-indigo-950',
    keywords: ['dubai', 'uae', 'united arab emirates', 'abu dhabi', 'sharjah', 'burj'],
  },
  {
    key: 'maldives',
    label: 'Maldives (Overwater Villas)',
    region: 'International',
    imageUrl: DESTINATION_COVER_IMAGES.maldives,
    fallbackGradient: 'from-cyan-950 via-teal-900 to-blue-950',
    keywords: ['maldives', 'male', 'atoll', 'maafushi'],
  },
  {
    key: 'bali',
    label: 'Bali & Indonesia (Ubud & Cliffs)',
    region: 'International',
    imageUrl: DESTINATION_COVER_IMAGES.indonesia,
    fallbackGradient: 'from-emerald-950 via-teal-950 to-slate-900',
    keywords: [
      'bali',
      'indonesia',
      'ubud',
      'uluwatu',
      'nusa penida',
      'nusa dua',
      'seminyak',
      'kuta',
      'denpasar',
    ],
  },
  {
    key: 'europe',
    label: 'Europe & Switzerland (Alps)',
    region: 'International',
    imageUrl: DESTINATION_COVER_IMAGES.switzerland,
    fallbackGradient: 'from-slate-950 via-blue-950 to-indigo-950',
    keywords: [
      'europe',
      'switzerland',
      'swiss',
      'zurich',
      'interlaken',
      'lucerne',
      'zermatt',
      'paris',
      'france',
      'italy',
      'rome',
      'venice',
      'greece',
      'santorini',
      'austria',
      'germany',
      'spain',
      'london',
      'uk',
    ],
  },
  {
    key: 'norway',
    label: 'Norway (Fjords & Northern Lights)',
    region: 'International',
    imageUrl: DESTINATION_COVER_IMAGES.norway,
    fallbackGradient: 'from-slate-950 via-cyan-950 to-indigo-950',
    keywords: ['norway', 'oslo', 'tromso', 'bergen', 'fjord'],
  },
  {
    key: 'new zealand',
    label: 'New Zealand (Milford Sound & Queenstown)',
    region: 'International',
    imageUrl: DESTINATION_COVER_IMAGES['new zealand'],
    fallbackGradient: 'from-slate-950 via-teal-950 to-emerald-950',
    keywords: ['new zealand', 'auckland', 'queenstown', 'christchurch', 'wellington', 'rotorua'],
  },
  {
    key: 'south africa',
    label: 'South Africa (Cape Town & Safari)',
    region: 'International',
    imageUrl: DESTINATION_COVER_IMAGES['south africa'],
    fallbackGradient: 'from-amber-950 via-slate-900 to-emerald-950',
    keywords: ['south africa', 'cape town', 'johannesburg', 'durban', 'knysna', 'kruger'],
  },
  {
    key: 'sri lanka',
    label: 'Sri Lanka (Kandy, Ella & Coastline)',
    region: 'International',
    imageUrl: DESTINATION_COVER_IMAGES['sri lanka'],
    fallbackGradient: 'from-emerald-950 via-teal-900 to-slate-900',
    keywords: ['sri lanka', 'colombo', 'kandy', 'bentota', 'galle', 'ella', 'nuwara', 'sigiriya'],
  },
  {
    key: 'turkey',
    label: 'Turkey (Istanbul & Cappadocia)',
    region: 'International',
    imageUrl: DESTINATION_COVER_IMAGES.turkey,
    fallbackGradient: 'from-amber-950 via-rose-950 to-slate-900',
    keywords: ['turkey', 'istanbul', 'cappadocia', 'antalya', 'pamukkale', 'ankara'],
  },
  {
    key: 'nepal',
    label: 'Nepal (Kathmandu & Pokhara Himalayas)',
    region: 'Domestic',
    imageUrl: DESTINATION_COVER_IMAGES.nepal,
    fallbackGradient: 'from-slate-950 via-sky-950 to-indigo-950',
    keywords: ['nepal', 'kathmandu', 'pokhara', 'chitwan', 'nagarkot', 'lumbini'],
  },
  {
    key: 'bhutan',
    label: 'Bhutan (Paro & Thimphu Monasteries)',
    region: 'International',
    imageUrl: DESTINATION_COVER_IMAGES.bhutan,
    fallbackGradient: 'from-amber-950 via-slate-900 to-indigo-950',
    keywords: ['bhutan', 'paro', 'thimphu', 'punakha', 'bumthang'],
  },
  {
    key: 'azerbaijan',
    label: 'Azerbaijan (Baku & Caucasus)',
    region: 'International',
    imageUrl: DESTINATION_COVER_IMAGES.azerbaijan,
    fallbackGradient: 'from-slate-950 via-indigo-950 to-cyan-950',
    keywords: ['azerbaijan', 'baku', 'gabala', 'shahdag', 'sheki'],
  },
  {
    key: 'japan',
    label: 'Japan (Tokyo, Kyoto & Mt. Fuji)',
    region: 'International',
    imageUrl: DESTINATION_COVER_IMAGES.japan,
    fallbackGradient: 'from-rose-950 via-slate-900 to-indigo-950',
    keywords: ['japan', 'tokyo', 'kyoto', 'osaka', 'hiroshima', 'sapporo', 'nara'],
  },
  {
    key: 'australia',
    label: 'Australia (Sydney & Melbourne)',
    region: 'International',
    imageUrl: DESTINATION_COVER_IMAGES.australia,
    fallbackGradient: 'from-sky-950 via-slate-900 to-indigo-950',
    keywords: ['australia', 'sydney', 'melbourne', 'gold coast', 'cairns', 'perth', 'brisbane'],
  },
  {
    key: 'seychelles',
    label: 'Seychelles (Mahé & Praslin Islands)',
    region: 'International',
    imageUrl: DESTINATION_COVER_IMAGES.seychelles,
    fallbackGradient: 'from-cyan-950 via-teal-900 to-slate-900',
    keywords: ['seychelles', 'mahe', 'mahé', 'praslin', 'la digue'],
  },
  {
    key: 'mauritius',
    label: 'Mauritius (Lagoons & Resorts)',
    region: 'International',
    imageUrl: DESTINATION_COVER_IMAGES.mauritius,
    fallbackGradient: 'from-cyan-950 via-sky-900 to-slate-900',
    keywords: ['mauritius', 'port louis', 'grand baie', 'belle mare', 'le morne'],
  },
  {
    key: 'oman',
    label: 'Oman (Muscat & Wadis)',
    region: 'International',
    imageUrl: DESTINATION_COVER_IMAGES.oman,
    fallbackGradient: 'from-amber-950 via-slate-900 to-teal-950',
    keywords: ['oman', 'muscat', 'salalah', 'nizwa'],
  },
  {
    key: 'qatar',
    label: 'Qatar (Doha Skyline & Desert)',
    region: 'International',
    imageUrl: DESTINATION_COVER_IMAGES.qatar,
    fallbackGradient: 'from-slate-950 via-amber-950 to-indigo-950',
    keywords: ['qatar', 'doha', 'lusail'],
  },
  {
    key: 'philippines',
    label: 'Philippines (Boracay & Palawan)',
    region: 'International',
    imageUrl: DESTINATION_COVER_IMAGES.philippines,
    fallbackGradient: 'from-cyan-950 via-teal-900 to-slate-900',
    keywords: ['philippines', 'manila', 'boracay', 'palawan', 'cebu', 'bohol'],
  },
  {
    key: 'uttarakhand',
    label: 'Uttarakhand (Nainital, Rishikesh & Mussoorie)',
    region: 'Domestic',
    imageUrl: DESTINATION_COVER_IMAGES.uttarakhand,
    fallbackGradient: 'from-emerald-950 via-slate-900 to-blue-950',
    keywords: ['uttarakhand', 'nainital', 'mussoorie', 'rishikesh', 'haridwar', 'jim corbett', 'auli', 'dehradun'],
  },
  {
    key: 'uttar pradesh',
    label: 'Uttar Pradesh (Taj Mahal & Varanasi)',
    region: 'Domestic',
    imageUrl: DESTINATION_COVER_IMAGES['uttar pradesh'],
    fallbackGradient: 'from-amber-950 via-slate-900 to-indigo-950',
    keywords: ['uttar pradesh', 'varanasi', 'ayodhya', 'lucknow', 'mathura', 'vrindavan'],
  },
  {
    key: 'tamil nadu',
    label: 'Tamil Nadu (Temples, Hills & Coast)',
    region: 'Domestic',
    imageUrl: DESTINATION_COVER_IMAGES['tamil nadu'],
    fallbackGradient: 'from-amber-950 via-teal-950 to-slate-900',
    keywords: ['tamil nadu', 'chennai', 'madurai', 'kodaikanal', 'mahabalipuram', 'kanyakumari', 'rameswaram', 'thanjavur'],
  },
  {
    key: 'odisha',
    label: 'Odisha (Konark, Puri & Chilika)',
    region: 'Domestic',
    imageUrl: DESTINATION_COVER_IMAGES.odisha,
    fallbackGradient: 'from-amber-950 via-sky-950 to-slate-900',
    keywords: ['odisha', 'odissa', 'puri', 'bhubaneswar', 'konark', 'chilika'],
  },
  {
    key: 'new delhi',
    label: 'New Delhi (Heritage & Monuments)',
    region: 'Domestic',
    imageUrl: DESTINATION_COVER_IMAGES['new delhi'],
    fallbackGradient: 'from-amber-950 via-slate-900 to-rose-950',
    keywords: ['new delhi'],
  },
  {
    key: 'kazakhstan',
    label: 'Kazakhstan (Almaty & Tian Shan)',
    region: 'International',
    imageUrl: DESTINATION_COVER_IMAGES.kazakhstan,
    fallbackGradient: 'from-slate-950 via-sky-950 to-indigo-950',
    keywords: ['kazakhstan', 'almaty', 'astana'],
  },
  {
    key: 'egypt',
    label: 'Egypt (Cairo, Nile & Pyramids)',
    region: 'International',
    imageUrl: DESTINATION_COVER_IMAGES.egypt,
    fallbackGradient: 'from-amber-950 via-slate-900 to-orange-950',
    keywords: ['egypt', 'cairo', 'luxor', 'aswan', 'nile', 'hurghada', 'sharm'],
  },
  {
    key: 'china',
    label: 'China (Zhangjiajie, Chengdu & Shanghai)',
    region: 'International',
    imageUrl: DESTINATION_COVER_IMAGES.china,
    fallbackGradient: 'from-slate-950 via-rose-950 to-indigo-950',
    keywords: ['china', 'shanghai', 'chengdu', 'hong kong', 'zhangjiajie', 'macau'],
  },
  {
    key: 'canada',
    label: 'Canada (Banff, Vancouver & Toronto)',
    region: 'International',
    imageUrl: DESTINATION_COVER_IMAGES.switzerland,
    fallbackGradient: 'from-slate-950 via-cyan-950 to-blue-950',
    keywords: ['canada', 'toronto', 'vancouver', 'calgary', 'montreal', 'ottawa', 'quebec'],
  },
  {
    key: 'assam',
    label: 'Assam (Kaziranga & Brahmaputra Tea Hills)',
    region: 'Domestic',
    imageUrl: DESTINATION_COVER_IMAGES.assam,
    fallbackGradient: 'from-emerald-950 via-teal-950 to-slate-900',
    keywords: ['assam', 'guwahati', 'kaziranga', 'majuli', 'jorhat', 'dibrugarh'],
  },
  {
    key: 'france',
    label: 'France (Paris, Riviera & Alps)',
    region: 'International',
    imageUrl: DESTINATION_COVER_IMAGES.france,
    fallbackGradient: 'from-indigo-950 via-rose-950 to-slate-900',
    keywords: ['france', 'paris', 'nice', 'lyon', 'marseille', 'eiffel'],
  },
  {
    key: 'greece',
    label: 'Greece (Santorini & Athens)',
    region: 'International',
    imageUrl: DESTINATION_COVER_IMAGES.greece,
    fallbackGradient: 'from-sky-950 via-blue-950 to-slate-900',
    keywords: ['greece', 'santorini', 'athens', 'mykonos', 'crete'],
  },
  {
    key: 'italy',
    label: 'Italy (Amalfi Coast, Rome & Venice)',
    region: 'International',
    imageUrl: DESTINATION_COVER_IMAGES.italy,
    fallbackGradient: 'from-amber-950 via-cyan-950 to-slate-900',
    keywords: ['italy', 'rome', 'venice', 'florence', 'milan', 'amalfi'],
  },
  {
    key: 'ooty',
    label: 'Ooty (Nilgiri Hills & Tea Estates)',
    region: 'Domestic',
    imageUrl: DESTINATION_COVER_IMAGES.ooty,
    fallbackGradient: 'from-emerald-950 via-teal-900 to-slate-900',
    keywords: ['ooty', 'coonoor', 'nilgiri', 'udhagamandalam'],
  },
  {
    key: 'gujarat',
    label: 'Gujarat (Rann of Kutch, Somnath & Gir)',
    region: 'Domestic',
    imageUrl: DESTINATION_COVER_IMAGES.gujarat,
    fallbackGradient: 'from-amber-950 via-slate-900 to-emerald-950',
    keywords: ['gujarat', 'ahmedabad', 'dwarka', 'somnath', 'gir', 'kutch', 'statue of unity'],
  },
  {
    key: 'maharashtra',
    label: 'Maharashtra (Mumbai, Lonavala & Sahyadris)',
    region: 'Domestic',
    imageUrl: DESTINATION_COVER_IMAGES.maharashtra,
    fallbackGradient: 'from-slate-950 via-emerald-950 to-indigo-950',
    keywords: ['maharashtra', 'mumbai', 'lonavala', 'mahabaleshwar', 'pune', 'aurangabad'],
  },
  {
    key: 'meghalaya',
    label: 'Meghalaya (Shillong, Cherrapunji & Dawki)',
    region: 'Domestic',
    imageUrl: DESTINATION_COVER_IMAGES.meghalaya,
    fallbackGradient: 'from-emerald-950 via-teal-950 to-slate-900',
    keywords: ['meghalaya', 'shillong', 'cherrapunji', 'dawki', 'mawlynnong'],
  },
  {
    key: 'hong kong',
    label: 'Hong Kong (Victoria Harbour & Lantau)',
    region: 'International',
    imageUrl: DESTINATION_COVER_IMAGES['hong kong'],
    fallbackGradient: 'from-slate-950 via-rose-950 to-indigo-950',
    keywords: ['hong kong', 'victoria peak', 'lantau', 'disneyland hong kong', 'macau'],
  },
];

export interface HeroImageLookupInput {
  destination?: string;
  title?: string;
  cities?: string[];
  customCoverImageUrl?: string;
  pdfCoverPhotos?: PdfCoverPhoto[];
  masterDestinations?: MasterDestination[];
  selectedCoverPhotoUrl?: string;
}

export interface HeroImageResolution {
  imageUrl: string;
  fallbackGradient: string;
  matchedLabel: string;
  isCustomOverride: boolean;
  sourceKind?: 'viewer_selection' | 'quotation_custom' | 'master_cover' | 'preset' | 'fallback';
  masterCoverPhoto?: PdfCoverPhoto;
}

export function findMasterCoverPhotosForDestination(
  pdfCoverPhotos: PdfCoverPhoto[] | undefined,
  destination?: string,
  cities?: string[],
  masterDestinations?: MasterDestination[]
): PdfCoverPhoto[] {
  if (!pdfCoverPhotos || pdfCoverPhotos.length === 0) return [];
  const validPhotos = pdfCoverPhotos.filter(
    (p) => Boolean(p?.imageDataUrl?.trim()) && Boolean(p?.destination?.trim())
  );
  if (validPhotos.length === 0) return [];

  const destNorm = (destination || '').trim().toLowerCase();
  const destCanon = canonicalDestinationKey(destNorm);
  const matchedMaster =
    masterDestinations && destNorm
      ? findMasterDestinationMatch(destination || '', masterDestinations)
      : undefined;
  const masterCanon = matchedMaster ? canonicalDestinationKey(matchedMaster.name) : '';

  const cityNorms = (cities || [])
    .map((c) => canonicalDestinationKey(c))
    .filter(Boolean);

  if (!destNorm && cityNorms.length === 0) return [];

  const exactDestMatches: PdfCoverPhoto[] = [];
  const exactCityMatches: PdfCoverPhoto[] = [];
  const partialMatches: PdfCoverPhoto[] = [];

  for (const photo of validPhotos) {
    const pDest = photo.destination.trim().toLowerCase();
    const pCanon = canonicalDestinationKey(pDest);
    if (
      destNorm &&
      (pDest === destNorm || pCanon === destCanon || (masterCanon && pCanon === masterCanon))
    ) {
      exactDestMatches.push(photo);
    } else if (cityNorms.includes(pDest) || cityNorms.includes(pCanon)) {
      exactCityMatches.push(photo);
    } else if (
      (destNorm &&
        (destNorm.includes(pDest) ||
          pDest.includes(destNorm) ||
          destCanon.includes(pCanon) ||
          pCanon.includes(destCanon))) ||
      cityNorms.some((c) => c.includes(pCanon) || pCanon.includes(c))
    ) {
      partialMatches.push(photo);
    }
  }

  const combined =
    exactDestMatches.length > 0
      ? exactDestMatches
      : exactCityMatches.length > 0
      ? exactCityMatches
      : partialMatches;

  return [...combined].sort((a, b) => {
    const aPrim = Boolean(a.isPrimary || a.isDefaultCover);
    const bPrim = Boolean(b.isPrimary || b.isDefaultCover);
    if (aPrim === bPrim) return 0;
    return aPrim ? -1 : 1;
  });
}

function resolvePresetMatch(
  destination?: string,
  title?: string,
  cities?: string[]
): DestinationHeroPreset | undefined {
  const haystack = [destination, title, ...(cities || [])]
    .filter(Boolean)
    .join(' ')
    .toLowerCase();
  return DESTINATION_HERO_PRESETS.find((preset) =>
    preset.keywords.some((kw) => haystack.includes(kw))
  );
}

export function resolveDestinationHeroImage({
  destination,
  title,
  cities,
  customCoverImageUrl,
  pdfCoverPhotos,
  masterDestinations,
  selectedCoverPhotoUrl,
}: HeroImageLookupInput): HeroImageResolution {
  const matchedPreset = resolvePresetMatch(destination, title, cities);
  const fallbackGradient =
    matchedPreset?.fallbackGradient ||
    'from-slate-950 via-indigo-950 to-amber-950';

  const isDeprecatedLegacyUrl = (url?: string): boolean => {
    const clean = String(url || '').trim().toLowerCase();
    return Boolean(
      clean &&
        (LEGACY_DESTINATION_LOWRES_URLS.has(clean) ||
          /^\/crmimage\/covers\/[^/]+\.png$/i.test(clean))
    );
  };

  const resolvedSelectedUrl = resolveCrmImageUrl(selectedCoverPhotoUrl);
  if (resolvedSelectedUrl && !isDeprecatedLegacyUrl(resolvedSelectedUrl)) {
    const matchedMaster = pdfCoverPhotos?.find(
      (p) => p.imageDataUrl.trim() === resolvedSelectedUrl
    );
    return {
      imageUrl: resolvedSelectedUrl,
      fallbackGradient,
      matchedLabel: matchedMaster
        ? `${matchedMaster.destination}: ${matchedMaster.title}`
        : 'Selected cover photo',
      isCustomOverride: true,
      sourceKind: 'viewer_selection',
      masterCoverPhoto: matchedMaster,
    };
  }

  const resolvedCustomUrl = resolveCrmImageUrl(customCoverImageUrl);
  if (resolvedCustomUrl && !isDeprecatedLegacyUrl(resolvedCustomUrl)) {
    const matchedMaster = pdfCoverPhotos?.find(
      (p) => p.imageDataUrl.trim() === resolvedCustomUrl
    );
    return {
      imageUrl: resolvedCustomUrl,
      fallbackGradient,
      matchedLabel: matchedMaster
        ? `Master Cover: ${matchedMaster.title}`
        : 'Custom cover photo',
      isCustomOverride: true,
      sourceKind: 'quotation_custom',
      masterCoverPhoto: matchedMaster,
    };
  }

  const masterMatches = findMasterCoverPhotosForDestination(
    pdfCoverPhotos,
    destination,
    cities,
    masterDestinations
  );
  if (masterMatches.length > 0) {
    const chosen =
      masterMatches.find((p) => p.isPrimary || p.isDefaultCover) || masterMatches[0];
    const rawMasterUrl =
      resolveCrmImageUrl(chosen.imageDataUrl) || chosen.imageDataUrl;
    const resolvedMasterUrl =
      resolveAuthoritativeCoverUrl(
        rawMasterUrl,
        matchedPreset?.imageUrl || DEFAULT_TRAVEL_HERO_IMAGE
      ) || rawMasterUrl;
    return {
      imageUrl: resolvedMasterUrl,
      fallbackGradient,
      matchedLabel: `Master Cover (${chosen.destination}): ${chosen.title}`,
      isCustomOverride: false,
      sourceKind: 'master_cover',
      masterCoverPhoto: chosen,
    };
  }

  const matchedMasterDest = findMasterDestinationMatch(
    destination || '',
    masterDestinations
  );
  const rawDestUrl = resolveCrmImageUrl(
    matchedMasterDest?.coverImageUrl || matchedMasterDest?.imageUrl
  );
  const resolvedDestUrl = rawDestUrl
    ? resolveAuthoritativeCoverUrl(rawDestUrl, matchedPreset?.imageUrl) || rawDestUrl
    : undefined;
  if (resolvedDestUrl && matchedMasterDest) {
    return {
      imageUrl: resolvedDestUrl,
      fallbackGradient,
      matchedLabel: matchedMasterDest.name,
      isCustomOverride: false,
      sourceKind: 'preset',
    };
  }

  if (matchedPreset) {
    return {
      imageUrl: matchedPreset.imageUrl,
      fallbackGradient: matchedPreset.fallbackGradient,
      matchedLabel: matchedPreset.label,
      isCustomOverride: false,
      sourceKind: 'preset',
    };
  }

  return {
    imageUrl: DEFAULT_TRAVEL_HERO_IMAGE,
    fallbackGradient: 'from-slate-950 via-indigo-950 to-amber-950',
    matchedLabel: 'Signature Luxury Travel Hero',
    isCustomOverride: false,
    sourceKind: 'fallback',
  };
}
