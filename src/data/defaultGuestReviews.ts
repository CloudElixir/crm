import { GuestReview } from '@/types/quotation';

export const SKYRA_GUEST_REVIEWS_STORAGE_KEY = 'skyra_guest_reviews';

export const DEFAULT_SKYRA_GUEST_REVIEWS: GuestReview[] = [
  {
    id: 'grev-1',
    name: 'Saisria',
    tripTag: 'THAILAND & PHUKET',
    quote:
      'We went to Phuket and Krabi with Skyra Holidays. We enjoyed our trip thoroughly! It was one of the most memorable trips. Hotels and scheduled transfers were completely hassle-free.',
    rating: 5,
    showInPdf: true,
    sortOrder: 1,
    createdAt: '01 Nov 2026',
  },
  {
    id: 'grev-2',
    name: 'Tarun M',
    tripTag: 'HONG KONG & MACAU',
    quote:
      'I recently visited Hong Kong and Macau for our vacation. The team guided and coordinated very well throughout the tour. Everything from private HKIA pickup to ferry was top class!',
    rating: 5,
    showInPdf: true,
    sortOrder: 2,
    createdAt: '01 Nov 2026',
  },
  {
    id: 'grev-3',
    name: 'Harika Vurime',
    tripTag: 'BALI & GILI ISLANDS',
    quote:
      'Exceptional service and stunning views! I just returned from our family holiday curated by Skyra Holidays, and I am still thinking about how well-planned every single day was. Highly recommended!',
    rating: 5,
    showInPdf: true,
    sortOrder: 3,
    createdAt: '01 Nov 2026',
  },
  {
    id: 'grev-4',
    name: 'Hemanth R',
    tripTag: 'INTERNATIONAL TRAVEL',
    quote:
      'Everything ran like clockwork, from airport pickup to hotel check-in and city tour. Extremely transparent pricing with zero surprise charges. Will definitely book again!',
    rating: 5,
    showInPdf: true,
    sortOrder: 4,
    createdAt: '01 Nov 2026',
  },
  {
    id: 'grev-5',
    name: 'Ritika Sharma',
    tripTag: 'CUSTOMIZED TOUR',
    quote:
      'Skyra Holidays is hands-down the most reliable travel partner. Fast support on WhatsApp whenever we had a question during the trip.',
    rating: 5,
    showInPdf: true,
    sortOrder: 5,
    createdAt: '01 Nov 2026',
  },
  {
    id: 'grev-6',
    name: 'Dr. Ramesh Kumar',
    tripTag: 'DUBAI & ABU DHABI',
    quote:
      'A truly world-class experience. The private desert safari and city tour were impeccably organized. The 24/7 dedicated support team made our entire journey stress-free.',
    rating: 5,
    showInPdf: true,
    sortOrder: 6,
    createdAt: '01 Nov 2026',
  },
];

export function deduplicateGuestReviews(reviews: GuestReview[]): GuestReview[] {
  const deduped: GuestReview[] = [];
  const seenIds = new Set<string>();
  const seenKeys = new Set<string>();

  for (const r of reviews) {
    if (!r || !r.name || !r.quote) continue;
    const cleanName = r.name.trim().replace(/\s+/g, ' ');
    const cleanTag = (r.tripTag || '').trim().replace(/\s+/g, ' ');
    const cleanQuote = r.quote.trim().replace(/\s+/g, ' ');
    const idKey = String(r.id || '').trim();
    const contentKey = `${cleanName.toLowerCase()}::${cleanTag.toLowerCase()}::${cleanQuote.toLowerCase()}`;
    if ((idKey && seenIds.has(idKey)) || seenKeys.has(contentKey)) {
      continue;
    }
    if (idKey) seenIds.add(idKey);
    seenKeys.add(contentKey);
    deduped.push({
      ...r,
      name: cleanName,
      tripTag: cleanTag,
      quote: cleanQuote,
      sortOrder: r.sortOrder ?? deduped.length + 1,
    });
  }

  return deduped;
}

/**
 * Loads Guest Reviews from localStorage, falling back to the 6 default
 * verified Skyra Holidays reviews when empty or uninitialized.
 */
export function loadSkyraGuestReviews(): GuestReview[] {
  try {
    const raw = localStorage.getItem(SKYRA_GUEST_REVIEWS_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        const clean = deduplicateGuestReviews(parsed);
        if (clean.length > 0) return clean;
      }
    }
  } catch {
    // Fallback to defaults below
  }
  return DEFAULT_SKYRA_GUEST_REVIEWS;
}
