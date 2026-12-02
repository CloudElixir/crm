// Destination-Filtered Website Package Catalog for Travel CRM
// Starts empty by default in clean 0-record mode; interfaces preserved for manual templates.

export interface WebsitePackageHotel {
  city: string;
  hotelName: string;
  starRating: number;
  starCategory: string;
  roomType: string;
  mealPlan: string;
  nights: number;
}

export interface WebsitePackageActivity {
  activityName: string;
  startTime: string;
  descriptionText: string;
  estimatedHours: number;
  bullets?: string[];
}

export interface WebsitePackageDay {
  dayNumber: number;
  title: string;
  breakfast: boolean;
  breakfastMode: 'No Transfer' | 'Include At Hotel' | 'With Transfer';
  lunch: boolean;
  dinner: boolean;
  dailyTransfer: 'Private Transfer' | 'Shared Transfer' | 'No Transfer';
  activities: WebsitePackageActivity[];
}

export interface WebsitePackage {
  id: string;
  destination: string;
  packageName: string;
  nights: number;
  days: number;
  routeOverview: string;
  tag?: string;
  hotels: WebsitePackageHotel[];
  daysList: WebsitePackageDay[];
  inclusions: string[];
  exclusions: string[];
}

export const POPULAR_DESTINATIONS = [] as const;

export const WEBSITE_PACKAGES: WebsitePackage[] = [];
