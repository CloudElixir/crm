import {
  Hotel,
  ItineraryDay,
  Quotation,
  QuotationTemplate,
  TemplateStop,
} from '@/types/quotation';

function parseNightsDays(template: QuotationTemplate): {
  nights: number;
  days: number;
} {
  if (
    typeof template.durationNights === 'number' &&
    typeof template.durationDays === 'number'
  ) {
    return {
      nights: Math.max(0, template.durationNights),
      days: Math.max(1, template.durationDays),
    };
  }
  const nightsMatch = template.duration.match(/(\d+)\s*N/i);
  const daysMatch = template.duration.match(/(\d+)\s*D/i);
  const parsedNights = nightsMatch ? parseInt(nightsMatch[1], 10) : 4;
  const parsedDays = daysMatch
    ? parseInt(daysMatch[1], 10)
    : Math.max(1, parsedNights + 1);
  return { nights: parsedNights, days: parsedDays };
}

export function buildTemplatePayloadFromQuotation(
  quotation: Quotation,
  createdBy = 'Harish',
  customTitle?: string
): Omit<QuotationTemplate, 'id' | 'createdAt' | 'usageCount'> {
  const nights =
    quotation.durationNights ??
    Math.max(0, (quotation.durationDays || 1) - 1);
  const days = quotation.durationDays || Math.max(1, nights + 1);

  const stopsMap = new Map<string, number>();
  (quotation.hotels || []).forEach((h) => {
    const city = (h.city || quotation.destination || 'Highlight').trim();
    stopsMap.set(city, (stopsMap.get(city) || 0) + (h.nights || 1));
  });

  if (stopsMap.size === 0 && quotation.itinerary?.length) {
    quotation.itinerary.forEach((d) => {
      const city = (d.destination || quotation.destination || 'Highlight').trim();
      stopsMap.set(city, (stopsMap.get(city) || 0) + 1);
    });
  }

  const stops: TemplateStop[] =
    stopsMap.size > 0
      ? Array.from(stopsMap.entries()).map(([name, n]) => ({
          name,
          nights: `${n}N`,
        }))
      : [{ name: quotation.destination || 'Custom Destination', nights: `${nights}N` }];

  const breakdown = quotation.packagePricingBreakdown;
  const perAdult =
    (breakdown?.adultRate && breakdown.adultRate > 0
      ? breakdown.adultRate
      : quotation.pricing?.perPersonCost) ||
    Math.round(
      (quotation.pricing?.totalAmount || 0) /
        Math.max(1, quotation.pricing?.adultCount || 2)
    );

  return {
    title: customTitle?.trim() || quotation.title,
    duration: `${nights} Nights / ${days} Days`,
    country: quotation.destination || 'Bespoke Destination',
    countryNights: `${nights}N`,
    stops,
    pricing: {
      adult: Math.round(perAdult),
      cwb: Math.round(breakdown?.cwbRate || 0),
      cwob: Math.round(breakdown?.cwobRate || 0),
      infant: Math.round(breakdown?.infantRate || 0),
      extraBed: Math.round(breakdown?.extraBedRate || 0),
    },
    createdBy,
    status: 'Active',
    durationDays: days,
    durationNights: nights,
    coverImageUrl: quotation.coverImageUrl,
    hotels: quotation.hotels ? [...quotation.hotels] : [],
    hotelOptions: quotation.hotelOptions
      ? quotation.hotelOptions.map((opt) => ({
          ...opt,
          hotels: [...(opt.hotels || [])],
        }))
      : undefined,
    itinerary: quotation.itinerary ? [...quotation.itinerary] : [],
    flights: quotation.flights ? [...quotation.flights] : [],
    cruise: quotation.cruise ? [...quotation.cruise] : [],
    vehicles: quotation.vehicles ? [...quotation.vehicles] : [],
    visas: quotation.visas ? [...quotation.visas] : [],
    addons: quotation.addons ? [...quotation.addons] : [],
    inclusions: quotation.inclusions ? [...quotation.inclusions] : [],
    exclusions: quotation.exclusions ? [...quotation.exclusions] : [],
    paymentTerms: quotation.paymentTerms ? [...quotation.paymentTerms] : [],
    cancellationPolicy: quotation.cancellationPolicy
      ? [...quotation.cancellationPolicy]
      : [],
    notes: quotation.notes,
    currency: quotation.pricing?.currency || 'INR',
    taxNote: quotation.packagePricingBreakdown?.taxNote,
    sourceQuotationId: quotation.id,
  };
}

export function buildQuotationFromTemplate(
  template: QuotationTemplate,
  options?: {
    clientName?: string;
    clientPhone?: string;
    clientEmail?: string;
    leadId?: string;
    quotationNumber?: string;
    travelDate?: string;
    adultCount?: number;
  }
): Quotation {
  const { nights, days } = parseNightsDays(template);
  const adults = Math.max(1, options?.adultCount ?? 2);
  const perAdult = template.pricing?.adult || 0;
  const totalAmount = perAdult * adults;
  const startDate =
    options?.travelDate || new Date().toISOString().split('T')[0];

  const fallbackHotels: Hotel[] =
    template.hotels && template.hotels.length > 0
      ? template.hotels
      : (template.stops.length > 0
          ? template.stops
          : [{ name: template.country, nights: `${nights}N` }]
        ).map((stop, idx) => {
          const nMatch = stop.nights.match(/(\d+)/);
          const stopNights = nMatch ? parseInt(nMatch[1], 10) : 1;
          return {
            id: `tmpl-h-${idx}`,
            name: `${stop.name} Signature Retreat`,
            city: stop.name,
            starRating: 4,
            roomType: 'Deluxe Room',
            mealPlan: 'CP (Breakfast)',
            checkInDate: startDate,
            checkOutDate: startDate,
            nights: stopNights,
            roomsCount: 1,
            pricePerNight: 0,
            totalCost: 0,
          };
        });

  const fallbackItinerary: ItineraryDay[] =
    template.itinerary && template.itinerary.length > 0
      ? template.itinerary
      : Array.from({ length: days }).map((_, idx) => {
          const dayNum = idx + 1;
          const stop =
            template.stops[
              Math.min(idx, Math.max(0, template.stops.length - 1))
            ];
          const city = stop?.name || template.country;
          const isArrival = dayNum === 1;
          const isDeparture = dayNum === days && days > 1;
          return {
            id: `tmpl-day-${dayNum}`,
            dayNumber: dayNum,
            title: isArrival
              ? `Arrival in ${city} & Resort Check-in`
              : isDeparture
                ? `Departure from ${city}`
                : `${city} Guided Sightseeing & Local Highlights`,
            destination: city,
            description: isArrival
              ? `Arrive in ${city} with private representative greeting and comfortable hotel transfer. Settle into your room and enjoy a relaxed evening.`
              : isDeparture
                ? `Enjoy breakfast at the hotel before check-out and private airport/station departure transfer.`
                : `Discover iconic sights, scenic viewpoints, and curated cultural stops across ${city}.`,
            activities: isArrival
              ? ['Arrival Transfer', 'Leisure Evening']
              : isDeparture
                ? ['Breakfast & Check-out', 'Departure Transfer']
                : [`${city} Guided Tour`, 'Scenic Stops'],
            transfers: ['Private AC Vehicle'],
            mealsIncluded: isArrival
              ? ['Dinner']
              : isDeparture
                ? ['Breakfast']
                : ['Breakfast', 'Dinner'],
          };
        });

  const now = new Date().toISOString();

  return {
    id: `preview-${template.id}`,
    quotationNumber: options?.quotationNumber || 'TEMPLATE-FOLIO',
    version: '1',
    title: template.title,
    destination: template.country,
    coverImageUrl: template.coverImageUrl,
    durationDays: days,
    durationNights: nights,
    startDate,
    endDate: startDate,
    status: 'draft',
    client: {
      id: options?.leadId || `cli-tmpl-${template.id}`,
      name: options?.clientName || 'Valued Guest',
      email: options?.clientEmail || '',
      phone: options?.clientPhone || '',
      createdAt: now,
    },
    agent: {
      id: 'folio-preview',
      name: '',
      email: '',
      phone: '',
      role: '',
      agencyName: '',
    },
    hotels: fallbackHotels,
    hotelOptions: template.hotelOptions,
    flights: template.flights || [],
    cruise: template.cruise || [],
    vehicles: template.vehicles || [],
    visas: template.visas || [],
    addons: template.addons || [],
    itinerary: fallbackItinerary,
    pricing: {
      adultCount: adults,
      childCount: 0,
      infantCount: 0,
      totalPax: adults,
      baseCost: totalAmount,
      hotelCost: 0,
      flightCost: 0,
      transferCost: 0,
      activityCost: 0,
      markupType: 'percentage',
      markupValue: 0,
      markupAmount: 0,
      discount: 0,
      subtotal: totalAmount,
      gstPercentage: 5,
      gstAmount: Math.round(totalAmount * 0.05),
      tcsPercentage: 0,
      tcsAmount: 0,
      totalAmount,
      perPersonCost: perAdult,
      currency: template.currency || 'INR',
    },
    packagePricingBreakdown: {
      adultRate: template.pricing?.adult || 0,
      cwbRate: template.pricing?.cwb || 0,
      cwobRate: template.pricing?.cwob || 0,
      infantRate: template.pricing?.infant || 0,
      extraBedRate: template.pricing?.extraBed || 0,
      taxNote: template.taxNote || 'Inclusive of GST',
    },
    inclusions:
      template.inclusions && template.inclusions.length > 0
        ? template.inclusions
        : (undefined as any),
    exclusions:
      template.exclusions && template.exclusions.length > 0
        ? template.exclusions
        : (undefined as any),
    paymentTerms:
      template.paymentTerms && template.paymentTerms.length > 0
        ? template.paymentTerms
        : (undefined as any),
    cancellationPolicy:
      template.cancellationPolicy && template.cancellationPolicy.length > 0
        ? template.cancellationPolicy
        : (undefined as any),
    notes: template.notes,
    createdAt: now,
    updatedAt: now,
    leadId: options?.leadId,
    leadName: options?.clientName,
  };
}
