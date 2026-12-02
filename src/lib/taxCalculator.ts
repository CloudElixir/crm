export type TaxCalcMode = 'auto' | 'exclusive' | 'inclusive';

export interface TaxNoteOption {
  value: string;
  label: string;
}

export const TAX_NOTE_OPTIONS: TaxNoteOption[] = [
  { value: '', label: '-- Select tax note --' },
  { value: 'Do not show', label: 'Do not show' },
  { value: 'Inclusive of all taxes', label: 'Inclusive of all taxes' },
  {
    value: 'Inclusive of all taxes, excluding TCS',
    label: 'Inclusive of all taxes, excluding TCS',
  },
  { value: 'Inclusive of GST and TCS', label: 'Inclusive of GST and TCS' },
  { value: 'Excluding all taxes', label: 'Excluding all taxes' },
  { value: 'Excluding GST and TCS', label: 'Excluding GST and TCS' },
];

export const GST_PRESET_PERCENTS = [0, 5, 12, 18] as const;
export const TCS_PRESET_PERCENTS = [0, 5, 20] as const;

const DOMESTIC_KEYWORDS = [
  'india',
  'kerala',
  'kashmir',
  'himachal',
  'goa',
  'andaman',
  'rajasthan',
  'karnataka',
  'northeast',
  'north east',
  'sikkim',
  'meghalaya',
  'assam',
  'uttarakhand',
  'uttar pradesh',
  'tamil nadu',
  'odisha',
  'new delhi',
  'gujarat',
  'ladakh',
  'leh',
  'manali',
  'shimla',
  'munnar',
  'alleppey',
  'thekkady',
  'kochi',
  'coorg',
  'ooty',
  'jaipur',
  'udaipur',
  'mumbai',
  'delhi',
  'bengaluru',
  'bangalore',
  'darjeeling',
  'pondicherry',
  'rishikesh',
  'varanasi',
];

const INTERNATIONAL_KEYWORDS = [
  'dubai',
  'abu dhabi',
  'uae',
  'united arab emirates',
  'bali',
  'indonesia',
  'thailand',
  'phuket',
  'krabi',
  'bangkok',
  'vietnam',
  'singapore',
  'malaysia',
  'maldives',
  'hong kong',
  'macau',
  'europe',
  'switzerland',
  'paris',
  'france',
  'italy',
  'germany',
  'spain',
  'greece',
  'norway',
  'london',
  'uk',
  'united kingdom',
  'sri lanka',
  'nepal',
  'bhutan',
  'azerbaijan',
  'baku',
  'georgia',
  'kazakhstan',
  'japan',
  'china',
  'canada',
  'mauritius',
  'seychelles',
  'south africa',
  'new zealand',
  'oman',
  'qatar',
  'philippines',
  'saudi arabia',
  'turkey',
  'australia',
  'usa',
  'united states',
  'egypt',
  'kenya',
];

export function isInternationalDestination(
  destination?: string,
  masterDestinations?: { name: string; country: string; type: 'Domestic' | 'International' | string }[]
): boolean {
  const lower = (destination || '').trim().toLowerCase();
  if (!lower) return false;
  if (masterDestinations && masterDestinations.length > 0) {
    const exactMatch =
      masterDestinations.find((d) => d.name.trim().toLowerCase() === lower) ||
      masterDestinations.find(
        (d) =>
          lower.includes(d.name.trim().toLowerCase()) ||
          d.country.trim().toLowerCase() === lower
      );
    if (exactMatch) {
      return exactMatch.type === 'International';
    }
  }
  if (INTERNATIONAL_KEYWORDS.some((kw) => lower.includes(kw))) return true;
  if (DOMESTIC_KEYWORDS.some((kw) => lower.includes(kw))) return false;
  return false;
}

export function normalizeTaxNoteValue(raw?: string): string {
  const trimmed = (raw || '').trim();
  if (!trimmed || trimmed === '-- Select tax note --') return '';
  if (TAX_NOTE_OPTIONS.some((opt) => opt.value === trimmed)) {
    return trimmed;
  }
  const lower = trimmed.toLowerCase();
  if (lower.includes('do not show')) return 'Do not show';
  if (lower.includes('excluding tcs') && lower.includes('inclusive')) {
    return 'Inclusive of all taxes, excluding TCS';
  }
  if (lower.includes('inclusive') && lower.includes('gst') && lower.includes('tcs')) {
    return 'Inclusive of GST and TCS';
  }
  if (lower.includes('inclusive') || lower.includes('included')) {
    return 'Inclusive of all taxes';
  }
  if (lower.includes('exclud') && lower.includes('gst') && lower.includes('tcs')) {
    return 'Excluding GST and TCS';
  }
  if (lower.includes('exclud') || lower.includes('applicable')) {
    return 'Excluding all taxes';
  }
  return trimmed;
}

export interface TaxCalculationInput {
  baseAmount: number;
  gstPercent: number;
  tcsPercent: number;
  taxNote: string;
  totalPayingPax: number;
  taxCalcMode?: TaxCalcMode;
  tcsOnBaseOnly?: boolean;
}

export interface TaxCalculationResult {
  baseAmount: number;
  gstPercent: number;
  tcsPercent: number;
  gstAmount: number;
  tcsAmount: number;
  gstAdded: number;
  tcsAdded: number;
  grandTotal: number;
  perPersonAmount: number;
  effectiveBehavior: 'all_included' | 'gst_included_tcs_extra' | 'add_both' | 'none';
}

export function calculatePackageTaxBreakdown(
  input: TaxCalculationInput
): TaxCalculationResult {
  const safeBase = Math.max(0, Math.round(Number(input.baseAmount) || 0));
  const safeGstPct = Math.max(0, Number(input.gstPercent) || 0);
  const safeTcsPct = Math.max(0, Number(input.tcsPercent) || 0);
  const safePax = Math.max(1, Math.round(Number(input.totalPayingPax) || 1));
  const note = normalizeTaxNoteValue(input.taxNote);
  const mode = input.taxCalcMode || 'auto';

  let effectiveBehavior: TaxCalculationResult['effectiveBehavior'] = 'none';
  if (mode === 'exclusive') {
    effectiveBehavior = 'add_both';
  } else if (mode === 'inclusive') {
    effectiveBehavior = 'all_included';
  } else {
    if (note === 'Inclusive of all taxes' || note === 'Inclusive of GST and TCS') {
      effectiveBehavior = 'all_included';
    } else if (note === 'Inclusive of all taxes, excluding TCS') {
      effectiveBehavior = 'gst_included_tcs_extra';
    } else if (note === 'Excluding all taxes' || note === 'Excluding GST and TCS') {
      effectiveBehavior = 'add_both';
    } else {
      effectiveBehavior = 'none';
    }
  }

  let gstAmount = 0;
  let tcsAmount = 0;
  let gstAdded = 0;
  let tcsAdded = 0;
  let grandTotal = safeBase;

  if (effectiveBehavior === 'all_included') {
    const tcsInBase =
      note === 'Inclusive of GST and TCS' && safeTcsPct > 0
        ? Math.round((safeBase * safeTcsPct) / (100 + safeTcsPct))
        : 0;
    const gstBase = Math.max(0, safeBase - tcsInBase);
    gstAmount =
      safeGstPct > 0
        ? Math.round((gstBase * safeGstPct) / (100 + safeGstPct))
        : 0;
    tcsAmount = tcsInBase;
    grandTotal = safeBase;
  } else if (effectiveBehavior === 'gst_included_tcs_extra') {
    gstAmount =
      safeGstPct > 0
        ? Math.round((safeBase * safeGstPct) / (100 + safeGstPct))
        : 0;
    tcsAdded = Math.round(safeBase * (safeTcsPct / 100));
    tcsAmount = tcsAdded;
    grandTotal = safeBase + tcsAdded;
  } else if (effectiveBehavior === 'add_both') {
    gstAdded = Math.round(safeBase * (safeGstPct / 100));
    const tcsBase = input.tcsOnBaseOnly ? safeBase : safeBase + gstAdded;
    tcsAdded = Math.round(tcsBase * (safeTcsPct / 100));
    gstAmount = gstAdded;
    tcsAmount = tcsAdded;
    grandTotal = safeBase + gstAdded + tcsAdded;
  }

  const perPersonAmount = Math.round(grandTotal / safePax);

  return {
    baseAmount: safeBase,
    gstPercent: safeGstPct,
    tcsPercent: safeTcsPct,
    gstAmount,
    tcsAmount,
    gstAdded,
    tcsAdded,
    grandTotal,
    perPersonAmount,
    effectiveBehavior,
  };
}

export function formatTaxNoteForPdf(
  rawTaxNote?: string,
  gstPercent?: number,
  tcsPercent?: number
): string {
  const note = (rawTaxNote || '').trim();
  if (!note || note === 'Do not show' || note === '-- Select tax note --') {
    return '';
  }

  const gst = Math.max(0, Number(gstPercent) || 0);
  const tcs = Math.max(0, Number(tcsPercent) || 0);

  if (note === 'Inclusive of all taxes') {
    return 'Inclusive of all taxes';
  }
  if (note === 'Inclusive of all taxes, excluding TCS') {
    return tcs > 0
      ? `Inclusive of all taxes, excluding TCS (${tcs}%)`
      : 'Inclusive of all taxes, excluding TCS';
  }
  if (note === 'Inclusive of GST and TCS') {
    if (gst > 0 && tcs > 0) {
      return `Inclusive of GST (${gst}%) and TCS (${tcs}%)`;
    }
    if (gst > 0) {
      return `Inclusive of GST (${gst}%) and TCS`;
    }
    return 'Inclusive of GST and TCS';
  }
  if (note === 'Excluding all taxes') {
    if (gst > 0 && tcs > 0) {
      return `Excluding all taxes (GST ${gst}%, TCS ${tcs}%)`;
    }
    if (gst > 0) {
      return `Excluding all taxes (GST ${gst}%)`;
    }
    return 'Excluding all taxes';
  }
  if (note === 'Excluding GST and TCS') {
    if (gst > 0 && tcs > 0) {
      return `Excluding GST (${gst}%) and TCS (${tcs}%)`;
    }
    if (gst > 0) {
      return `Excluding GST (${gst}%)`;
    }
    return 'Excluding GST and TCS';
  }

  return note;
}
