export type QuotationStatus = 'draft' | 'sent' | 'confirmed' | 'cancelled' | 'expired';

export type UserRole = 'Company Admin' | 'Company User' | 'Agency Admin' | 'Staff' | 'Sales Executive' | 'Operations Manager' | 'Manager' | 'Customer Support' | string;

export type AppTheme = 'light' | 'dark' | 'system';

export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  description?: string;
  timestamp: string;
  read: boolean;
  type?: 'info' | 'success' | 'warning' | 'reminder' | 'quotation' | 'urgent';
  category?: 'reminder' | 'escalation' | 'general' | 'system' | 'lead' | 'quotation' | 'booking';
  targetRoute?: string;
  targetId?: string;
  unread?: boolean;
  updatedAt?: string;
}

export type LeadReminderStatus = 'active' | 'snoozed' | 'completed' | 'Overdue' | 'Active' | 'Completed';

export interface LeadReminder {
  id: string;
  title: string;
  leadId?: string;
  leadName?: string;
  leadCode?: string;
  leadPhone?: string;
  leadNamePhone?: string;
  bookingId?: string;
  bookingCode?: string;
  dueDateTime: string;
  status: LeadReminderStatus;
  priority?: 'High' | 'Medium' | 'Low';
  assignedTo?: string;
  assignee?: string;
  categoryType?: string;
  notes?: string;
  description?: string;
  overdueText?: string;
  createdAt: string;
  updatedAt?: string;
  snoozedUntil?: string;
  createdBy?: string;
}

export type BookingReminderStatus = 'pending' | 'sent' | 'completed' | 'cancelled';

export interface BookingReminder {
  id: string;
  code?: string;
  title?: string;
  bookingId?: string;
  bookingCode?: string;
  clientName: string;
  customer?: string;
  customerId?: string;
  destination: string;
  travelDate: string;
  travelStart?: string;
  taskTitle: string;
  dueDaysAhead?: number | string;
  dueDateTime?: string;
  dueTime?: string;
  daysBefore?: string;
  assignedTo?: string;
  status: BookingReminderStatus;
  sentAt?: string;
  completedAt?: string;
  notes?: string;
  type?: 'departure' | 'payment' | 'voucher' | 'visa' | 'general';
  amount?: string;
  createdAt?: string;
  updatedAt?: string;
}

export type LeadTemperature = 'Hot' | 'Warm' | 'Cold' | 'Fresh';
export type LeadQuotationStatus = 'accepted' | 'revision' | 'rejected' | 'pending' | 'sent';

export interface Lead {
  id: string;
  leadId: string;
  name: string;
  phone: string;
  email: string;
  assignee?: string;
  temperature: LeadTemperature;
  type?: LeadTemperature;
  destination: string;
  tripDuration?: string;
  travelDate?: string;
  budget?: number;
  quotationStatus?: LeadQuotationStatus;
  quotationNumber?: string;
  weblink?: string;
  isBooked?: boolean;
  hasBooking?: boolean;
  hasQuotation?: boolean;
  amount?: number;
  status: string;
  followUpDate?: string;
  createdAt: string;
  updatedAt?: string;
  tags?: string[];
  b2bMode?: boolean;
  receivedVia?: string;
  stage?: string;
  birthDate?: string;
  departingCountry?: string;
  departingCity?: string;
  rooms?: number;
  adults?: number;
  childWithBed?: number;
  childNoBed?: number;
  infants?: number;
  extraBeds?: number;
  servicesRequired?: string[];
  stops?: LeadStop[];
  routeCode?: string;
  totalNights?: number;
}

export interface LeadStop {
  id: string;
  destination: string;
  city: string;
  nights: number;
}

export interface LeadLog {
  id: string;
  leadId: string;
  leadName: string;
  stage: string;
  actionText: string;
  createdBy: string;
  timestamp: string;
}

export interface AuthUser {
  id?: string;
  username: string;
  name?: string;
  email?: string;
  phone?: string;
  role: UserRole;
  status?: StaffStatus;
  isAuthenticated: boolean;
  permissionTemplate?: string;
  pagesGranted?: number;
  dataScope?: 'own' | 'team' | 'all';
  permissions?: Record<string, { granted: boolean; scope: 'own' | 'team' | 'all' }>;
}

export interface Agent {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: string;
  avatarUrl?: string;
  agencyName: string;
}

export interface Client {
  id: string;
  name: string;
  email: string;
  phone: string;
  city?: string;
  country?: string;
  company?: string;
  notes?: string;
  createdAt: string;
  updatedAt?: string;
}

export interface Hotel {
  id: string;
  name: string;
  city: string;
  starRating: number;
  roomType: string;
  mealPlan:
    | 'EP (Room Only)'
    | 'CP (Breakfast)'
    | 'MAP (Breakfast + Dinner)'
    | 'AP (All Meals)'
    | 'All Inclusive'
    | string;
  checkInDate: string;
  checkOutDate: string;
  checkInTime?: string;
  checkOutTime?: string;
  nights: number;
  roomsCount: number;
  pricePerNight: number;
  totalCost: number;
  imageUrl?: string;
  inclusions?: string[];
  optionGroup?: string;
  remark?: string;
  voucherStatus?: 'pending' | 'issued' | 'confirmed';
}

export interface QuotationHotelOptionItem {
  id?: string;
  city: string;
  hotelName: string;
  starRating: number;
  starCategory?: string;
  ratingScore?: number;
  roomType: string;
  mealPlan: string;
  checkIn?: string;
  checkInTime?: string;
  checkOut?: string;
  checkOutTime?: string;
  nights: number;
  roomsCount?: number;
  amount?: number;
  remark?: string;
  imageUrl?: string;
}

export interface QuotationHotelOptionGroup {
  id: string;
  title: string;
  packageAmount?: number;
  hotels: QuotationHotelOptionItem[];
}

export interface Flight {
  id: string;
  airline: string;
  airlineCode?: string;
  flightNumber: string;
  departureCity: string;
  arrivalCity: string;
  departureAirportCode: string;
  arrivalAirportCode: string;
  departureDateTime: string;
  arrivalDateTime: string;
  cabinClass: 'Economy' | 'Premium Economy' | 'Business' | 'First';
  stops: number;
  baggageAllowance?: string;
  pnr?: string;
  pricePerPerson: number;
  totalCost: number;
}

export interface ItineraryDay {
  id: string;
  dayNumber: number;
  date?: string;
  title: string;
  city?: string;
  destination: string;
  description: string;
  activities: string[];
  transfers?: string[];
  mealsIncluded?: string[];
  accommodation?: string;
  imageUrl?: string;
  remarks?: string;
}

export interface PricingBreakdown {
  adultCount: number;
  childCount: number;
  infantCount: number;
  totalPax: number;
  baseCost: number;
  hotelCost: number;
  flightCost: number;
  transferCost: number;
  activityCost: number;
  markupType: 'percentage' | 'fixed';
  markupValue: number;
  markupAmount: number;
  discount: number;
  subtotal: number;
  gstPercentage: number;
  gstAmount: number;
  tcsPercentage: number;
  tcsAmount: number;
  totalAmount: number;
  perPersonCost: number;
  currency: 'INR' | string;
}

export interface Quotation {
  id: string;
  quotationNumber: string;
  title: string;
  destination: string;
  durationDays: number;
  durationNights: number;
  startDate: string;
  endDate: string;
  status: QuotationStatus;
  client: Client;
  agent: Agent;
  hotels: Hotel[];
  flights: Flight[];
  itinerary: ItineraryDay[];
  pricing: PricingBreakdown;
  inclusions: string[];
  exclusions: string[];
  paymentTerms: string[];
  cancellationPolicy: string[];
  importantNotes?: string[];
  bookingPolicy?: string[];
  days?: ItineraryDay[];
  notes?: string;
  version: number | string;
  createdAt: string;
  updatedAt: string;
  // Phase 58 & 88 Luxury PDF & Manual Builder extensions
  leadId?: string;
  leadName?: string;
  b2bMode?: boolean;
  coverImageUrl?: string;
  baseAmount?: number;
  gstPercent?: number;
  gstAmount?: number;
  tcsPercent?: number;
  tcsAmount?: number;
  taxNote?: string;
  perPersonPrice?: number;
  totalAmount?: number;
  packagePricingBreakdown?: {
    adultRate?: number;
    cwbRate?: number;
    cwobRate?: number;
    infantRate?: number;
    extraBedRate?: number;
    netAmount?: number;
    marginPercent?: number;
    baseAmount?: number;
    gstPercent?: number;
    gstAmount?: number;
    tcsPercent?: number;
    tcsAmount?: number;
    taxCalcMode?: 'auto' | 'exclusive' | 'inclusive';
    tcsOnBaseOnly?: boolean;
    taxNote?: string;
    initialPaymentAmount?: number;
    paymentLink?: string;
    hidePricingInPdf?: boolean;
    showServiceChargesSeparately?: boolean;
  };
  hotelOptions?: QuotationHotelOptionGroup[];
  cruise?: any[];
  vehicles?: any[];
  visas?: any[];
  addons?: any[];
}

export type QuotationFilter = {
  search?: string;
  status?: QuotationStatus | 'all';
  destination?: string;
  dateRange?: {
    from?: string;
    to?: string;
  };
};

export interface TemplatePricing {
  adult: number;
  cwb: number;
  cwob: number;
  infant: number;
  extraBed: number;
}

export interface TemplateStop {
  name: string;
  nights: string;
}

export interface QuotationTemplate {
  id: string;
  title: string;
  duration: string;
  country: string;
  countryNights: string;
  stops: TemplateStop[];
  pricing: TemplatePricing;
  usageCount: number;
  createdBy: string;
  createdAt: string;
  updatedAt?: string;
  status: 'Active' | 'Inactive';
  // Phase 91: Rich reusable quotation folio snapshot
  durationDays?: number;
  durationNights?: number;
  coverImageUrl?: string;
  hotels?: Hotel[];
  hotelOptions?: QuotationHotelOptionGroup[];
  itinerary?: ItineraryDay[];
  flights?: Flight[];
  cruise?: any[];
  vehicles?: any[];
  visas?: any[];
  addons?: any[];
  inclusions?: string[];
  exclusions?: string[];
  paymentTerms?: string[];
  cancellationPolicy?: string[];
  notes?: string;
  currency?: string;
  taxNote?: string;
  sourceQuotationId?: string;
}

export type BookingStatus = 'Confirmed' | 'Completed' | 'Cancelled' | 'Draft';
export type BookingPaymentStatus = 'Paid' | 'Partial' | 'Pending' | 'Unpaid';

export interface Booking {
  id: string;
  bookingCode: string;
  title: string;
  destination: string;
  tripType?: 'International' | 'Domestic';
  durationText?: string;
  travelersCount?: number;
  leadId?: string;
  customerCode?: string;
  customerName: string;
  customerPhone: string;
  customerEmail?: string;
  travelDate: string;
  travelEndDate?: string;
  travelMonth?: string;
  bookingMonth?: string;
  customerAmount: number;
  gstAmount: number;
  gstRateText?: string;
  tcsAmount: number;
  tcsExempt?: boolean;
  totalPayable: number;
  vendorCosts: number;
  vendorId?: string;
  vendorName?: string;
  vendorCode?: string;
  paymentStatus: BookingPaymentStatus;
  paidAmount?: number;
  dueAmount?: number;
  netProfit: number;
  profitPercentText?: string;
  status: BookingStatus;
  createdAt: string;
  updatedAt?: string;
  createdBy?: string;
  paxCount?: number;
  airline?: string;
  flightRoute?: string;
  vehicleName?: string;
  vehicleCapacity?: number;
}

export interface ChatMessage {
  id: string;
  sender: 'client' | 'agent';
  text: string;
  timestamp: string;
}

export interface ClientConversation {
  id: string;
  clientName: string;
  clientPhone?: string;
  clientEmail?: string;
  quotationId?: string;
  quotationNumber?: string;
  destination?: string;
  weblinkUrl?: string;
  messages: ChatMessage[];
  unreadCount: number;
  updatedAt: string;
}

export interface CustomerCommunication {
  id: string;
  channel: 'Phone' | 'WhatsApp' | 'Email' | 'In-Person' | string;
  direction: 'Outbound' | 'Inbound' | string;
  subject: string;
  details: string;
  timestamp: string;
  author?: string;
}

export interface Customer {
  id: string;
  customerCode: string;
  name: string;
  phone: string;
  email?: string;
  type: 'Individual' | 'Corporate' | 'N/A' | string;
  tier: string;
  bookingsCount: number;
  totalSpent: number;
  totalPaid?: number;
  city?: string;
  country?: string;
  state?: string;
  status: 'Active' | 'N/A' | 'Inactive' | string;
  createdAt: string;
  updatedAt?: string;
  leadId?: string;
  preferredContact?: string;
  preferences?: string;
  documents?: string;
  communications?: CustomerCommunication[];
}

export interface VendorContact {
  person?: string;
  phone?: string;
  email?: string;
}

export type VendorType = 'DMC' | 'Hotel' | 'Airline' | 'Visa service' | 'Transport' | 'Activity provider' | string;
export type VendorPaymentStatus = 'Paid' | 'Overdue' | '—' | string;

export interface VendorCatalogService {
  id: string;
  name: string;
  category: string;
  price?: number;
  description?: string;
  createdAt?: string;
}

export interface VendorBookingService {
  id: string;
  bookingId: string;
  bookingCode: string;
  serviceName: string;
  serviceType: string;
  date?: string;
  confirmationStatus: 'Confirmed' | 'Pending' | 'Rejected';
  cost: number;
}

export interface VendorPayment {
  id: string;
  paymentCode: string;
  bookingCode?: string;
  amount: number;
  date: string;
  status: 'Paid' | 'Pending' | 'Partial';
  method?: string;
}

export interface Vendor {
  id: string;
  vendorCode: string;
  name: string;
  type: VendorType;
  contact: VendorContact;
  rating: number;
  businessAmount: number;
  outstandingAmount: number;
  paymentStatus: VendorPaymentStatus;
  status: 'Active' | 'Inactive' | string;
  createdAt: string;
  updatedAt?: string;
  contractType?: string;
  paymentTerms?: string;
  city?: string;
  country?: string;
  address?: string;
  coverageAreas?: string;
  servicesOffered?: string;
  catalog?: VendorCatalogService[];
  bookingServices?: VendorBookingService[];
  payments?: VendorPayment[];
}

export interface MasterCity {
  id: string;
  countryId?: number;
  destinationId?: string;
  destinationName?: string;
  name: string;
  country: string;
  airportCode: string;
  createdAt: string;
  updatedAt?: string;
}

export type DestinationType = 'Domestic' | 'International';

export interface DestinationPolicies {
  inclusions?: string;
  exclusions?: string;
  paymentPolicy?: string;
  cancellationPolicy?: string;
  bookingTerms?: string;
}

export interface MasterDestination {
  id: string;
  countryId?: number;
  name: string;
  country: string;
  type: DestinationType;
  citiesCount: number;
  cities?: string[];
  imageUrl?: string;
  coverImageUrl?: string;
  policies?: DestinationPolicies;
  createdAt: string;
  updatedAt?: string;
}

export interface HotelRoomType {
  id: string;
  name: string;
  price?: number;
  description?: string;
}

export interface HotelMealPlan {
  id: string;
  name: string;
  price?: number;
  description?: string;
}

export interface MasterHotel {
  id: string;
  destinationId?: number;
  cityId?: number;
  name: string;
  destination: string;
  city: string;
  rating: number;
  starCategory?: number;
  category?: string;
  reviewLink?: string;
  address?: string;
  imageUrl?: string;
  imagePath?: string;
  description?: string;
  amenities?: string;
  roomTypes?: string[];
  mealPlans?: string[];
  roomTypesList?: HotelRoomType[];
  mealPlansList?: HotelMealPlan[];
  isDefault?: boolean;
  createdAt: string;
  updatedAt?: string;
}

export interface MasterAirline {
  id: string;
  name: string;
  iataCode?: string;
  brandColor?: string;
  logoUrl?: string;
  imageUrl?: string;
  createdAt: string;
  updatedAt?: string;
}

export interface CruiseCabinCategory {
  id: string;
  name: string;
  price?: number;
  description?: string;
}

export interface MasterCruise {
  id: string;
  name: string;
  description: string;
  city?: string;
  destination?: string;
  cruiseType?: string;
  roomTypesCount: number;
  minPrice?: number | null;
  maxPrice?: number | null;
  priceRange: string;
  imageUrl?: string;
  roomTypes?: CruiseCabinCategory[];
  createdAt: string;
  updatedAt?: string;
}

export interface MasterVehicle {
  id: string;
  name: string;
  type: 'Car' | 'SUV' | 'Coach' | string;
  capacity: number;
  description?: string;
  imageUrl?: string;
  createdAt: string;
  updatedAt?: string;
}

export interface MasterSightseeingItem {
  id: string;
  destinationId?: number;
  cityId?: number;
  title: string;
  destination: string;
  city: string;
  order?: number;
  duration?: string;
  estimatedHours?: number;
  startTime?: string;
  imageUrl?: string;
  destinationImageUrl?: string;
  description?: string;
  remarks?: string;
  createdAt: string;
  updatedAt?: string;
}

export interface MasterAddonService {
  id: string;
  name: string;
  description: string;
  price: number;
  status: 'Active' | 'Inactive';
  createdAt: string;
  updatedAt?: string;
}

export interface MasterVisaSection {
  id: string;
  name: string;
  content: string;
}

export interface MasterVisaType {
  id: string;
  name: string;
  destination: string;
  sectionsCount: number;
  sections?: MasterVisaSection[];
  status: 'Active' | 'Inactive';
  description?: string;
  createdAt: string;
  updatedAt?: string;
}

export interface MasterTestimonial {
  id: string;
  clientName: string;
  destination: string;
  testimonialText: string;
  imageUrl?: string;
  clientPhoto?: string;
  status: 'Active' | 'Inactive';
  visible: boolean;
  createdAt: string;
  updatedAt?: string;
}

export interface GuestReview {
  id: string;
  name: string;
  tripTag: string;
  quote: string;
  rating: number;
  avatarUrl?: string;
  showInPdf: boolean;
  sortOrder: number;
  createdAt: string;
  updatedAt?: string;
}

export interface PdfCoverPhoto {
  id: string;
  destination: string;
  title: string;
  imageDataUrl: string;
  isDefaultCover: boolean;
  isPrimary?: boolean;
  createdAt: string;
  updatedAt?: string;
}

export interface CompanySubscription {
  plan: string;
  startDate: string;
  endDate: string;
  status: 'active' | 'expired' | string;
}

export interface BankDetails {
  accountName: string;
  bankName: string;
  accountType: string;
  accountNumber: string;
  ifsc: string;
  branch: string;
}

export interface UpiDetails {
  upiId: string;
  qrImage?: string;
  removeQr?: boolean;
}

export interface SocialMediaLinks {
  facebook?: string;
  instagram?: string;
  twitter?: string;
  linkedin?: string;
  tiktok?: string;
}

export interface TaxRateItem {
  id: string;
  type: 'GST' | 'TCS';
  rate: number;
  calculation: 'Additive' | 'Inclusive';
  effectiveFrom: string;
  effectiveTo: string;
  description: string;
  status: 'active' | 'inactive';
}

export interface CompanyProfile {
  name: string;
  tagline?: string;
  prefix: string;
  status: 'active' | 'inactive' | string;
  email: string;
  phone: string;
  operatingSince: string;
  reviews: string;
  tripsSold: string;
  gstin: string;
  created: string;
  website: string;
  address: string;
  state: string;
  subscription: CompanySubscription;
  tan?: string;
  weblinkValidityDays?: number;
  logoUrl?: string;
  faviconUrl?: string;
  bankDetails?: BankDetails;
  upiDetails?: UpiDetails;
  socialMedia?: SocialMediaLinks;
  b2bMode?: boolean;
  hidePricingInWeblinkPdf?: boolean;
  updatedAt?: string;
}

export type StaffRole = 'Staff' | 'Sales Executive' | 'Operations Manager' | 'Company Admin' | 'Manager' | 'Customer Support' | 'Agency Admin' | 'Company User';
export type StaffStatus = 'Active' | 'Inactive';

export interface CompanyStaffUser {
  id: string;
  idNumber: number;
  username: string;
  name: string;
  email: string;
  phone?: string;
  role: StaffRole;
  status: StaffStatus;
  lastLogin: string;
  createdAt: string;
  updatedAt?: string;
  password?: string;
  pagesGranted: number;
  permissionTemplate?: string;
  ownCount?: number;
  teamCount?: number;
  allDataCount?: number;
  dataScope?: 'own' | 'team' | 'all';
  permissions?: Record<string, { granted: boolean; scope: 'own' | 'team' | 'all' }>;
}

export interface PermissionTemplate {
  id: string;
  name: string;
  description: string;
  pagesCount: number;
  creator: string;
  updatedAt: string;
  isDefault?: boolean;
  permissions?: Record<string, { granted: boolean; scope: 'own' | 'team' | 'all' }>;
}

export type CrmSyncStatus = 'synced' | 'syncing' | 'local-only' | 'error';

export interface CrmSyncState {
  status: CrmSyncStatus;
  isCloudConfigured: boolean;
  workspaceId: string;
  lastSyncedAt: string | null;
  lastError: string | null;
  activeListeners: number;
  pendingWrites: number;
}

