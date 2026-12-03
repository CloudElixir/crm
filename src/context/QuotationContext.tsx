import React, { createContext, useContext, useState, useEffect, useRef } from 'react';
import {
  Quotation,
  Client,
  Agent,
  QuotationStatus,
  UserRole,
  AuthUser,
  Lead,
  AppTheme,
  NotificationItem,
  BookingReminder,
  QuotationTemplate,
  Booking,
  LeadReminder,
  ChatMessage,
  ClientConversation,
  Customer,
  Vendor,
  MasterCity,
  MasterDestination,
  MasterHotel,
  MasterAirline,
  MasterCruise,
  MasterVehicle,
  MasterSightseeingItem,
  MasterAddonService,
  MasterVisaType,
  MasterTestimonial,
  GuestReview,
  PdfCoverPhoto,
  CompanyProfile,
  LeadLog,
  CompanyStaffUser,
  PermissionTemplate,
  CrmSyncState,
} from '@/types/quotation';
import {
  DEFAULT_SKYRA_GUEST_REVIEWS,
  SKYRA_GUEST_REVIEWS_STORAGE_KEY,
  deduplicateGuestReviews,
} from '@/data/defaultGuestReviews';
import {
  INITIAL_MASTER_CITY_ENTITIES,
  deduplicateMasterCities,
  mergeWithInitialMasterCities,
} from '@/data/masterCities';
import {
  DESTINATION_COVER_IMAGES,
  buildInitialMasterDestinationEntities,
  cleanDestinationName,
  deduplicateMasterDestinations,
  findDuplicateMasterDestination,
  findMasterDestinationMatch,
  mergeMasterDestinationRecords,
  mergeWithInitialMasterDestinations,
  normalizeDestinationKey,
} from '@/data/masterDestinations';
import {
  INITIAL_CRM_PDF_COVER_PHOTOS,
  LEGACY_DESTINATION_LOWRES_URLS,
  canonicalDestinationKey,
  getDestinationDefaultCoverUrl,
  mergeWithInitialPdfCoverPhotos,
} from '@/data/masterCoverPhotos';
import {
  INITIAL_MASTER_HOTEL_ENTITIES,
  cleanHotelLocationText,
  cleanHotelName,
  deduplicateMasterHotels,
  ensureUniqueMasterHotelImages,
  findDuplicateMasterHotel,
  isExcludedHotelEntry,
  mergeMasterHotelRecords,
  mergeWithInitialMasterHotels,
  resolveHospitalityFallbackImage,
} from '@/data/masterHotels';
import {
  INITIAL_MASTER_AIRLINE_ENTITIES,
  cleanAirlineName,
  deduplicateMasterAirlines,
  findDuplicateMasterAirline,
  mergeMasterAirlineRecords,
  mergeWithInitialMasterAirlines,
} from '@/data/masterAirlines';
import {
  INITIAL_MASTER_CRUISE_ENTITIES,
  deduplicateMasterCruises,
  mergeWithInitialMasterCruises,
} from '@/data/masterCruises';
import {
  INITIAL_MASTER_VEHICLE_ENTITIES,
  deduplicateMasterVehicles,
  mergeWithInitialMasterVehicles,
} from '@/data/masterVehicles';
import {
  INITIAL_MASTER_SIGHTSEEING_ENTITIES,
  cleanSightseeingCity,
  cleanSightseeingTitle,
  deduplicateMasterSightseeing,
  findDuplicateMasterSightseeing,
  getSightseeingPhoto,
  isJunkSightseeingTitle,
  isLegacyOrLowResSightseeingImage,
  mergeMasterSightseeingRecords,
  mergeWithInitialMasterSightseeing,
  resolveSightseeingDestinationImageUrl,
  syncMasterSightseeingDestinationImages,
} from '@/data/masterSightseeing';
import { resolveCrmImageUrl } from '@/utils/crmImageRegistry';
import {
  INITIAL_MASTER_ADDON_SERVICE_ENTITIES,
  cleanAddonServiceName,
  deduplicateMasterAddonServices,
  findDuplicateMasterAddonService,
  mergeMasterAddonRecords,
  mergeWithInitialMasterAddonServices,
  stripAddonFormatting,
} from '@/data/masterAddonServices';
import {
  getDefaultSalesExecutivePermissions,
  getDataEntryOperatorPermissions,
  getManagerPermissions,
  getViewOnlyPermissions,
} from '@/data/permissionMatrixData';
import { buildTemplatePayloadFromQuotation } from '@/lib/quotationTemplateMapper';
import {
  SyncCollectionKey,
  SyncableRecord,
  crmCloudSync,
  loadLocalTombstones,
  nonDestructiveMergeCollection,
  nonDestructiveMergeSingleton,
  recordLocalTombstone,
  saveLocalTombstones,
  stableHashString,
  stampRecordForSync,
} from '@/lib/cloudSync';

const STORAGE_KEY_QUOTATIONS = 'travelcrm_quotations_v2';
const STORAGE_KEY_CLIENTS = 'travelcrm_clients_v2';
const STORAGE_KEY_AUTH = 'travelcrm_auth_v2';
const STORAGE_KEY_LEADS = 'travelcrm_leads_v2';
const STORAGE_KEY_THEME = 'tcr_theme';
const STORAGE_KEY_USER_EMAIL = 'travelcrm_user_email_v2';
const STORAGE_KEY_NOTIFICATIONS = 'travelcrm_notifications_v2';
const STORAGE_KEY_REMINDERS = 'travelcrm_reminders_v2';
const STORAGE_KEY_LEAD_REMINDERS = 'travelcrm_lead_reminders_v2';
const STORAGE_KEY_TEMPLATES = 'travelcrm_quotation_templates_v2';
const STORAGE_KEY_BOOKINGS = 'travelcrm_bookings_v2';
const STORAGE_KEY_CONVERSATIONS = 'travelcrm_conversations_v2';
const STORAGE_KEY_CUSTOMERS = 'travelcrm_customers_v2';
const STORAGE_KEY_VENDORS = 'travelcrm_vendors_v2';
const STORAGE_KEY_MASTER_CITIES = 'skyra_master_cities';
const STORAGE_KEY_MASTER_DESTINATIONS = 'skyra_master_destinations';
const STORAGE_KEY_MASTER_HOTELS = 'skyra_master_hotels';
const STORAGE_KEY_MASTER_AIRLINES = 'skyra_master_airlines';
const STORAGE_KEY_MASTER_CRUISES = 'skyra_master_cruises';
const STORAGE_KEY_MASTER_VEHICLES = 'skyra_master_vehicles';
const STORAGE_KEY_MASTER_SIGHTSEEING = 'skyra_master_sightseeing';
const STORAGE_KEY_MASTER_SIGHTSEEING_VERSION = 'skyra_sightseeing_hd_v2';
const MASTER_SIGHTSEEING_SCHEMA_VERSION = '2026.12.03.v2';
const STORAGE_KEY_MASTER_ADDON_SERVICES = 'skyra_master_addon_services';
const STORAGE_KEY_MASTER_VISA_TYPES = 'travelcrm_master_visa_types_v3';
const STORAGE_KEY_MASTER_TESTIMONIALS = 'travelcrm_master_testimonials_v3';
const STORAGE_KEY_GUEST_REVIEWS = SKYRA_GUEST_REVIEWS_STORAGE_KEY;
const STORAGE_KEY_PDF_COVER_PHOTOS = 'skyra_pdf_cover_photos';
const STORAGE_KEY_LEGACY_PDF_COVER_PHOTOS = 'travel_crm_pdf_cover_photos';
const STORAGE_KEY_PDF_COVERS_CRM_SEEDED = 'skyra_pdf_covers_crm_v132';
const STORAGE_KEY_PDF_COVERS_DELETED_IDS = 'skyra_pdf_covers_deleted_v129';
const STORAGE_KEY_COMPANY_PROFILE = 'travelcrm_company_profile_v2';
const STORAGE_KEY_LEAD_LOGS = 'travelcrm_lead_logs_v2';
const STORAGE_KEY_STAFF_USERS = 'travel_crm_users';
const STORAGE_KEY_PERMISSION_TEMPLATES = 'travelcrm_permission_templates_v3';

export const CLEAN_WIPE_FLAG_KEY = 'travel_crm_clean_wipe_v1';
export const CLEAN_WIPE_ALT_FLAG_KEY = 'v_clean_empty_2026';

const ALL_CRM_COLLECTION_STORAGE_KEYS = [
  STORAGE_KEY_QUOTATIONS,
  STORAGE_KEY_CLIENTS,
  STORAGE_KEY_LEADS,
  STORAGE_KEY_NOTIFICATIONS,
  STORAGE_KEY_REMINDERS,
  STORAGE_KEY_LEAD_REMINDERS,
  STORAGE_KEY_TEMPLATES,
  STORAGE_KEY_BOOKINGS,
  STORAGE_KEY_CONVERSATIONS,
  STORAGE_KEY_CUSTOMERS,
  STORAGE_KEY_VENDORS,
  STORAGE_KEY_MASTER_VISA_TYPES,
  STORAGE_KEY_MASTER_TESTIMONIALS,
  STORAGE_KEY_LEAD_LOGS,
  // Legacy & auxiliary module keys
  'travel_crm_leads',
  'travel_crm_quotations',
  'travel_crm_bookings',
  'travel_crm_customers',
  'travel_crm_vendors',
  'travel_crm_reminders',
  'travel_crm_notifications',
  'travel_crm_masters',
  'travel_crm_logs',
  'travelcrm_chats_b2b_v2',
  'travelcrm_activity_logs_v2',
  'travelcrm_payment_deadlines_v2',
  'travel_crm_website_packages',
];

export const initialStaffUsers: CompanyStaffUser[] = [
  {
    id: 'usr-1',
    idNumber: 1,
    username: 'admin_tcr',
    name: 'Harish',
    email: 'harish@travelcrm.in',
    role: 'Agency Admin',
    status: 'Active',
    lastLogin: 'Active now',
    createdAt: '01 Jan 2026',
    pagesGranted: 102,
    permissionTemplate: 'Administrator',
    ownCount: 0,
    teamCount: 0,
    allDataCount: 102,
    dataScope: 'all',
  },
  {
    id: 'usr-9',
    idNumber: 2,
    username: 'venky',
    name: 'Venkay',
    email: 'venkay@travelcrm.in',
    role: 'Company User',
    status: 'Active',
    lastLogin: 'Never',
    createdAt: '17 Aug 2026',
    permissionTemplate: 'Sales Executive',
    pagesGranted: 74,
    ownCount: 74,
    teamCount: 0,
    allDataCount: 0,
    dataScope: 'own',
  },
];

export const initialPermissionTemplates: PermissionTemplate[] = [
  {
    id: 'tpl-1',
    name: 'Sales Executive',
    description: 'Full lead management, quotation creation, own data only',
    pagesCount: 74,
    creator: 'Harish',
    updatedAt: '13 Oct 2025',
    isDefault: true,
    permissions: getDefaultSalesExecutivePermissions(),
  },
  {
    id: 'tpl-2',
    name: 'Data Entry Operator',
    description: 'Master data management only, all CRUD operations',
    pagesCount: 25,
    creator: 'Harish',
    updatedAt: '15 Oct 2025',
    permissions: getDataEntryOperatorPermissions(),
  },
  {
    id: 'tpl-3',
    name: 'Manager',
    description: 'Access to core functions, team data visibility',
    pagesCount: 21,
    creator: 'Harish',
    updatedAt: '20 Oct 2025',
    permissions: getManagerPermissions(),
  },
  {
    id: 'tpl-4',
    name: 'View Only User',
    description: 'Read-only access to leads and basic data',
    pagesCount: 11,
    creator: 'Harish',
    updatedAt: '22 Oct 2025',
    permissions: getViewOnlyPermissions(),
  },
];

export const mockCurrentAgent: Agent = {
  id: 'agt-01',
  name: 'Harish',
  email: 'harish@skyraholidays.com',
  phone: '+91 86601 23608',
  role: 'Agency Admin',
  agencyName: 'Skyra Holidays',
  avatarUrl: '/skyra-logo-header.webp',
};

export const initialClients: Client[] = [];
export const initialQuotations: Quotation[] = [];
export const initialQuotationTemplates: QuotationTemplate[] = [];
export const defaultMockBookings: Booking[] = [];
export const initialLeadReminders: LeadReminder[] = [];
export const initialBookingReminders: BookingReminder[] = [];
export const initialNotifications: NotificationItem[] = [];
export const sampleConversations: ClientConversation[] = [];
export const initialCustomers: Customer[] = [];
export const initialVendors: Vendor[] = [];
export const initialMasterCities: MasterCity[] = INITIAL_MASTER_CITY_ENTITIES;
export const initialMasterDestinations: MasterDestination[] =
  buildInitialMasterDestinationEntities(initialMasterCities);
export const initialMasterHotels: MasterHotel[] = INITIAL_MASTER_HOTEL_ENTITIES;
export const initialMasterAirlines: MasterAirline[] = INITIAL_MASTER_AIRLINE_ENTITIES;
export const initialMasterCruises: MasterCruise[] = INITIAL_MASTER_CRUISE_ENTITIES;
export const initialMasterVehicles: MasterVehicle[] = INITIAL_MASTER_VEHICLE_ENTITIES;
export const initialMasterSightseeing: MasterSightseeingItem[] =
  INITIAL_MASTER_SIGHTSEEING_ENTITIES;
export const initialMasterAddonServices: MasterAddonService[] =
  INITIAL_MASTER_ADDON_SERVICE_ENTITIES;
export const initialMasterVisaTypes: MasterVisaType[] = [];
export const initialMasterTestimonials: MasterTestimonial[] = [];
export const initialPdfCoverPhotos: PdfCoverPhoto[] = [];

export const initialCompanyProfile: CompanyProfile = {
  name: 'Skyra Holidays',
  tagline: 'Fly Beyond Limits',
  prefix: 'TCR',
  status: 'active',
  email: 'skyraholidays.travel@gmail.com',
  phone: '9148306006',
  operatingSince: '2018',
  reviews: '586',
  tripsSold: '1,50,000',
  gstin: '29AAECH6735Q1ZS',
  created: '11 Oct 2025',
  website: 'https://skyraholidays.com/',
  address: 'No 200, 4th Block, Ramakrishna Nagar, Bengaluru, Karnataka 560096',
  state: 'Karnataka',
  logoUrl: '/skyra-logo-header.webp',
  faviconUrl: '/skyra-logo-header.webp',
  subscription: {
    plan: 'Skyra Holidays Enterprise Plan',
    startDate: '11 Oct 2025',
    endDate: '11 Jan 2027',
    status: 'active',
  },
  tan: 'ABCD12345E',
  weblinkValidityDays: 14,
  bankDetails: {
    accountName: 'Skyra Holidays',
    bankName: 'HDFC',
    accountType: 'Current',
    accountNumber: '50200012345678',
    ifsc: 'HDFC0001234',
    branch: 'RACECOURSE ROAD, BANGALORE',
  },
  upiDetails: {
    upiId: 'tr•••@ybl',
  },
  socialMedia: {
    facebook: 'https://facebook.com/travelcrm',
    instagram: 'https://instagram.com/travelcrm',
    twitter: 'https://x.com/travelcrm',
    linkedin: 'https://linkedin.com/company/travelcrm',
    tiktok: 'https://tiktok.com/@travelcrm',
  },
  b2bMode: false,
};

interface QuotationContextType {
  quotations: Quotation[];
  clients: Client[];
  leads: Lead[];
  currentAgent: Agent;
  getQuotationById: (id: string) => Quotation | undefined;
  addQuotation: (quotation: Omit<Quotation, 'id' | 'quotationNumber' | 'createdAt' | 'updatedAt' | 'version'> & { version?: number | string }) => Quotation;
  updateQuotation: (id: string, updates: Partial<Quotation>) => void;
  deleteQuotation: (id: string) => void;
  duplicateQuotation: (id: string) => Quotation | undefined;
  updateQuotationStatus: (id: string, status: QuotationStatus) => void;
  addClient: (client: Omit<Client, 'id' | 'createdAt'>) => Client;
  addLead: (lead: Omit<Lead, 'id' | 'leadId' | 'createdAt'>) => Lead;
  updateLead: (id: string, updates: Partial<Lead>) => void;
  deleteLead: (id: string) => void;
  leadLogs: LeadLog[];
  addLeadLog: (log: Omit<LeadLog, 'id' | 'timestamp'>) => LeadLog;
  clearLeadLogs: () => void;
  resetToMockData: () => void;
  authUser: AuthUser | null;
  login: (username: string, role: UserRole) => void;
  logout: () => void;
  sessionExpired: boolean;
  setSessionExpired: (expired: boolean) => void;
  triggerSessionTimeout: () => void;
  theme: AppTheme;
  setTheme: (theme: AppTheme) => void;
  userEmail: string;
  setUserEmail: (email: string) => void;
  notifications: NotificationItem[];
  addNotification: (item: Omit<NotificationItem, 'id' | 'timestamp' | 'read'>) => void;
  markNotificationAsRead: (id: string) => void;
  markAllNotificationsAsRead: () => void;
  deleteNotification: (id: string) => void;
  clearNotifications: () => void;
  bookingReminders: BookingReminder[];
  addBookingReminder: (reminder: Omit<BookingReminder, 'id'>) => BookingReminder;
  updateBookingReminderStatus: (id: string, status: BookingReminder['status']) => void;
  updateBookingReminder: (id: string, updates: Partial<BookingReminder>) => void;
  deleteBookingReminder: (id: string) => void;
  leadReminders: LeadReminder[];
  addLeadReminder: (reminder: Omit<LeadReminder, 'id' | 'createdAt'>) => LeadReminder;
  updateLeadReminder: (id: string, updates: Partial<LeadReminder>) => void;
  toggleLeadReminderComplete: (id: string) => void;
  snoozeLeadReminder: (id: string, hoursOrDate?: number | string) => void;
  deleteLeadReminder: (id: string) => void;
  quotationTemplates: QuotationTemplate[];
  addQuotationTemplate: (template: Omit<QuotationTemplate, 'id' | 'createdAt' | 'usageCount'>) => QuotationTemplate;
  saveQuotationAsTemplate: (quotationId: string, customTitle?: string) => QuotationTemplate | undefined;
  getQuotationTemplateById: (id: string) => QuotationTemplate | undefined;
  updateQuotationTemplate: (id: string, updates: Partial<QuotationTemplate>) => void;
  deleteQuotationTemplate: (id: string) => void;
  toggleTemplateStatus: (id: string) => void;
  incrementTemplateUsage: (id: string) => void;
  bookings: Booking[];
  addBooking: (booking: Omit<Booking, 'id' | 'bookingCode' | 'createdAt'>) => Booking;
  updateBooking: (id: string, updates: Partial<Booking>) => void;
  deleteBooking: (id: string) => void;
  conversations: ClientConversation[];
  sendChatMessage: (conversationId: string, text: string) => void;
  markConversationAsRead: (conversationId: string) => void;
  addConversation: (conversation: Omit<ClientConversation, 'id' | 'updatedAt'>) => ClientConversation;
  deleteConversation: (id: string) => void;
  seedSampleConversations: () => void;
  customers: Customer[];
  addCustomer: (customer: Omit<Customer, 'id' | 'customerCode' | 'createdAt'>) => Customer;
  updateCustomer: (id: string, updates: Partial<Customer>) => void;
  deleteCustomer: (id: string) => void;
  vendors: Vendor[];
  addVendor: (vendor: Omit<Vendor, 'id' | 'vendorCode' | 'createdAt'>) => Vendor;
  updateVendor: (id: string, updates: Partial<Vendor>) => void;
  deleteVendor: (id: string) => void;
  // Master Cities
  masterCities: MasterCity[];
  addCity: (city: Omit<MasterCity, 'id' | 'createdAt'>) => MasterCity;
  updateCity: (id: string, updates: Partial<MasterCity>) => void;
  deleteCity: (id: string) => void;
  addMasterCity: (city: Omit<MasterCity, 'id' | 'createdAt'>) => MasterCity;
  updateMasterCity: (id: string, updates: Partial<MasterCity>) => void;
  deleteMasterCity: (id: string) => void;
  // Master Destinations
  masterDestinations: MasterDestination[];
  addDestination: (destination: Omit<MasterDestination, 'id' | 'createdAt'>) => MasterDestination;
  updateDestination: (id: string, updates: Partial<MasterDestination>) => void;
  deleteDestination: (id: string) => void;
  addMasterDestination: (destination: Omit<MasterDestination, 'id' | 'createdAt'>) => MasterDestination;
  updateMasterDestination: (id: string, updates: Partial<MasterDestination>) => void;
  deleteMasterDestination: (id: string) => void;
  // Master Hotels
  masterHotels: MasterHotel[];
  addHotel: (hotel: Omit<MasterHotel, 'id' | 'createdAt'>) => MasterHotel;
  updateHotel: (id: string, updates: Partial<MasterHotel>) => void;
  deleteHotel: (id: string) => void;
  addMasterHotel: (hotel: Omit<MasterHotel, 'id' | 'createdAt'>) => MasterHotel;
  updateMasterHotel: (id: string, updates: Partial<MasterHotel>) => void;
  deleteMasterHotel: (id: string) => void;
  // Master Airlines
  masterAirlines: MasterAirline[];
  addAirline: (airline: Omit<MasterAirline, 'id' | 'createdAt'>) => MasterAirline;
  updateAirline: (id: string, updates: Partial<MasterAirline>) => void;
  deleteAirline: (id: string) => void;
  addMasterAirline: (airline: Omit<MasterAirline, 'id' | 'createdAt'>) => MasterAirline;
  updateMasterAirline: (id: string, updates: Partial<MasterAirline>) => void;
  deleteMasterAirline: (id: string) => void;
  // Master Cruises
  masterCruises: MasterCruise[];
  addCruise: (cruise: Omit<MasterCruise, 'id' | 'createdAt'>) => MasterCruise;
  updateCruise: (id: string, updates: Partial<MasterCruise>) => void;
  deleteCruise: (id: string) => void;
  addMasterCruise: (cruise: Omit<MasterCruise, 'id' | 'createdAt'>) => MasterCruise;
  updateMasterCruise: (id: string, updates: Partial<MasterCruise>) => void;
  deleteMasterCruise: (id: string) => void;
  // Master Vehicles
  masterVehicles: MasterVehicle[];
  addVehicle: (vehicle: Omit<MasterVehicle, 'id' | 'createdAt'>) => MasterVehicle;
  updateVehicle: (id: string, updates: Partial<MasterVehicle>) => void;
  deleteVehicle: (id: string) => void;
  addMasterVehicle: (vehicle: Omit<MasterVehicle, 'id' | 'createdAt'>) => MasterVehicle;
  updateMasterVehicle: (id: string, updates: Partial<MasterVehicle>) => void;
  deleteMasterVehicle: (id: string) => void;
  // Master Sightseeing
  masterSightseeing: MasterSightseeingItem[];
  addSightseeing: (item: Omit<MasterSightseeingItem, 'id' | 'createdAt'>) => MasterSightseeingItem;
  updateSightseeing: (id: string, updates: Partial<MasterSightseeingItem>) => void;
  deleteSightseeing: (id: string) => void;
  addMasterSightseeing: (item: Omit<MasterSightseeingItem, 'id' | 'createdAt'>) => MasterSightseeingItem;
  updateMasterSightseeing: (id: string, updates: Partial<MasterSightseeingItem>) => void;
  deleteMasterSightseeing: (id: string) => void;
  swapSightseeingOrder: (id1: string, id2: string) => void;
  // Master Add-on Services
  masterAddonServices: MasterAddonService[];
  addAddonService: (service: Omit<MasterAddonService, 'id' | 'createdAt'>) => MasterAddonService;
  updateAddonService: (id: string, updates: Partial<MasterAddonService>) => void;
  deleteAddonService: (id: string) => void;
  addMasterAddonService: (service: Omit<MasterAddonService, 'id' | 'createdAt'>) => MasterAddonService;
  updateMasterAddonService: (id: string, updates: Partial<MasterAddonService>) => void;
  deleteMasterAddonService: (id: string) => void;
  // Master Visa Types
  masterVisaTypes: MasterVisaType[];
  addVisaType: (visaType: Omit<MasterVisaType, 'id' | 'createdAt'>) => MasterVisaType;
  updateVisaType: (id: string, updates: Partial<MasterVisaType>) => void;
  deleteVisaType: (id: string) => void;
  // Master Testimonials
  masterTestimonials: MasterTestimonial[];
  addTestimonial: (testimonial: Omit<MasterTestimonial, 'id' | 'createdAt'>) => MasterTestimonial;
  updateTestimonial: (id: string, updates: Partial<MasterTestimonial>) => void;
  deleteTestimonial: (id: string) => void;
  // Guest Reviews (PDF Brochure Page)
  guestReviews: GuestReview[];
  addGuestReview: (review: Omit<GuestReview, 'id' | 'createdAt' | 'sortOrder'>) => GuestReview;
  updateGuestReview: (id: string, updates: Partial<GuestReview>) => void;
  deleteGuestReview: (id: string) => void;
  toggleGuestReviewInPdf: (id: string) => void;
  moveGuestReview: (id: string, direction: 'up' | 'down') => void;
  resetDefaultGuestReviews: () => void;
  // Master PDF Cover Photos
  pdfCoverPhotos: PdfCoverPhoto[];
  addPdfCoverPhoto: (photo: Omit<PdfCoverPhoto, 'id' | 'createdAt'>) => PdfCoverPhoto;
  updatePdfCoverPhoto: (id: string, updates: Partial<PdfCoverPhoto>) => void;
  deletePdfCoverPhoto: (id: string) => void;
  setDefaultPdfCoverPhoto: (id: string) => void;
  resetDestinationCoverPhoto: (destinationName: string) => boolean;
  getCoverPhotosForDestination: (destination: string) => PdfCoverPhoto[];
  getCoverPhotoForDestination: (destination: string) => PdfCoverPhoto | undefined;
  // Company Profile
  companyProfile: CompanyProfile;
  updateCompanyProfile: (updates: Partial<CompanyProfile>) => void;
  // Staff Users & RBAC
  staffUsers: CompanyStaffUser[];
  addStaffUser: (user: Omit<CompanyStaffUser, 'id' | 'idNumber' | 'createdAt' | 'lastLogin' | 'pagesGranted'> & Partial<CompanyStaffUser>) => void;
  updateStaffUser: (id: string, updates: Partial<CompanyStaffUser>) => void;
  toggleStaffStatus: (id: string) => void;
  resetStaffPassword: (id: string) => void;
  updateUserPagesGranted: (id: string, pages: number) => void;
  bulkUpdateUserPermissions: (userIds: string[], pages: number) => void;
  // Permission Templates
  permissionTemplates: PermissionTemplate[];
  addPermissionTemplate: (tpl: Omit<PermissionTemplate, 'id' | 'updatedAt'> & { id?: string }) => PermissionTemplate;
  updatePermissionTemplate: (id: string, updates: Partial<PermissionTemplate>) => void;
  deletePermissionTemplate: (id: string) => void;
  // Demo Reset & Clean Wipe
  resetDemoData: () => void;
  wipeAllCrmData: () => void;
  // Real-Time Cloud & Cross-Tab Sync
  syncStatus: CrmSyncState;
  isCloudSyncConfigured: boolean;
  triggerManualSync: () => Promise<void>;
}

export const defaultMockLeads: Lead[] = [];

export const initialLeadLogs: LeadLog[] = [];

export function runCleanEmptyWipeIfNeeded(forceWipe = false): void {
  if (typeof window === 'undefined') return;
  try {
    const alreadyWiped = window.localStorage.getItem(CLEAN_WIPE_FLAG_KEY) === 'true';
    if (!forceWipe && alreadyWiped) return;

    for (const key of ALL_CRM_COLLECTION_STORAGE_KEYS) {
      window.localStorage.setItem(key, '[]');
    }

    window.localStorage.setItem(STORAGE_KEY_STAFF_USERS, JSON.stringify(initialStaffUsers));
    if (!window.localStorage.getItem(STORAGE_KEY_PERMISSION_TEMPLATES)) {
      window.localStorage.setItem(
        STORAGE_KEY_PERMISSION_TEMPLATES,
        JSON.stringify(initialPermissionTemplates)
      );
    }

    if (!forceWipe) {
      window.localStorage.removeItem(STORAGE_KEY_AUTH);
    }

    window.localStorage.setItem(CLEAN_WIPE_FLAG_KEY, 'true');
    window.localStorage.setItem(CLEAN_WIPE_ALT_FLAG_KEY, 'true');
  } catch (e) {
    console.error('Failed to run clean CRM storage wipe:', e);
  }
}

export const QuotationContext = createContext<QuotationContextType | undefined>(undefined);

const SYNC_STORAGE_KEY_MAP: Partial<Record<SyncCollectionKey, string>> = {
  leads: STORAGE_KEY_LEADS,
  quotations: STORAGE_KEY_QUOTATIONS,
  masterDestinations: STORAGE_KEY_MASTER_DESTINATIONS,
  masterCities: STORAGE_KEY_MASTER_CITIES,
  masterHotels: STORAGE_KEY_MASTER_HOTELS,
  masterSightseeing: STORAGE_KEY_MASTER_SIGHTSEEING,
  masterAirlines: STORAGE_KEY_MASTER_AIRLINES,
  pdfCoverPhotos: STORAGE_KEY_PDF_COVER_PHOTOS,
  bookings: STORAGE_KEY_BOOKINGS,
  customers: STORAGE_KEY_CUSTOMERS,
  vendors: STORAGE_KEY_VENDORS,
  masterCruises: STORAGE_KEY_MASTER_CRUISES,
  masterVehicles: STORAGE_KEY_MASTER_VEHICLES,
  masterAddonServices: STORAGE_KEY_MASTER_ADDON_SERVICES,
  masterVisaTypes: STORAGE_KEY_MASTER_VISA_TYPES,
  masterTestimonials: STORAGE_KEY_MASTER_TESTIMONIALS,
  guestReviews: STORAGE_KEY_GUEST_REVIEWS,
  quotationTemplates: STORAGE_KEY_TEMPLATES,
  leadReminders: STORAGE_KEY_LEAD_REMINDERS,
  bookingReminders: STORAGE_KEY_REMINDERS,
  notifications: STORAGE_KEY_NOTIFICATIONS,
  conversations: STORAGE_KEY_CONVERSATIONS,
  clients: STORAGE_KEY_CLIENTS,
  leadLogs: STORAGE_KEY_LEAD_LOGS,
  staffUsers: STORAGE_KEY_STAFF_USERS,
  permissionTemplates: STORAGE_KEY_PERMISSION_TEMPLATES,
  companyProfile: STORAGE_KEY_COMPANY_PROFILE,
};

function useSyncedCollection<T extends SyncableRecord>(
  collectionKey: SyncCollectionKey,
  storageKey: string,
  state: T[],
  setState: React.Dispatch<React.SetStateAction<T[]>>,
  postMergeNormalize?: (items: T[]) => T[],
  getSemanticKey?: (item: T) => string
) {
  const mountedRef = useRef(false);
  const skipNextRemotePushRef = useRef(false);
  const stateRef = useRef(state);
  stateRef.current = state;
  const postMergeNormalizeRef = useRef(postMergeNormalize);
  postMergeNormalizeRef.current = postMergeNormalize;
  const getSemanticKeyRef = useRef(getSemanticKey);
  getSemanticKeyRef.current = getSemanticKey;

  useEffect(() => {
    try {
      localStorage.setItem(storageKey, JSON.stringify(state));
    } catch (e) {
      console.error(`Failed to save ${collectionKey} to localStorage:`, e);
    }

    if (!mountedRef.current) {
      mountedRef.current = true;
      return;
    }

    const skipRemotePush = skipNextRemotePushRef.current;
    skipNextRemotePushRef.current = false;

    crmCloudSync.scheduleCollectionSync(collectionKey, state, storageKey, {
      skipRemotePush,
    });
  }, [collectionKey, storageKey, state]);

  useEffect(() => {
    return crmCloudSync.registerCollectionHandler(
      collectionKey,
      ({ items, tombstones }) => {
        if (!Array.isArray(items)) return;
        const remoteTyped = items as T[];
        setState((prev) => {
          const allTombstones = loadLocalTombstones();
          const merged = nonDestructiveMergeCollection({
            localItems: prev,
            remoteItems: remoteTyped,
            localTombstones: allTombstones[collectionKey] || {},
            remoteTombstones: tombstones,
            getSemanticKey: getSemanticKeyRef.current,
          });
          const normalizer = postMergeNormalizeRef.current;
          const normalized = normalizer ? normalizer(merged.items) : merged.items;

          saveLocalTombstones({
            ...allTombstones,
            [collectionKey]: merged.tombstones,
          });

          const localHash = stableHashString(JSON.stringify(prev));
          const mergedHash = stableHashString(JSON.stringify(normalized));
          if (localHash === mergedHash) {
            return prev;
          }

          const remoteHash = stableHashString(JSON.stringify(remoteTyped));
          skipNextRemotePushRef.current = mergedHash === remoteHash;
          return normalized;
        });
      },
      () => stateRef.current
    );
  }, [collectionKey, setState]);
}

function useSyncedSingleton<T extends SyncableRecord>(
  collectionKey: SyncCollectionKey,
  storageKey: string,
  state: T,
  setState: React.Dispatch<React.SetStateAction<T>>
) {
  const mountedRef = useRef(false);
  const skipNextRemotePushRef = useRef(false);
  const stateRef = useRef(state);
  stateRef.current = state;

  useEffect(() => {
    try {
      localStorage.setItem(storageKey, JSON.stringify(state));
    } catch (e) {
      console.error(`Failed to save ${collectionKey} to localStorage:`, e);
    }

    if (!mountedRef.current) {
      mountedRef.current = true;
      return;
    }

    const skipRemotePush = skipNextRemotePushRef.current;
    skipNextRemotePushRef.current = false;

    crmCloudSync.scheduleCollectionSync(collectionKey, state, storageKey, {
      skipRemotePush,
    });
  }, [collectionKey, storageKey, state]);

  useEffect(() => {
    return crmCloudSync.registerCollectionHandler(
      collectionKey,
      ({ items }) => {
        if (!items || typeof items !== 'object' || Array.isArray(items)) return;
        const remoteTyped = items as T;
        setState((prev) => {
          const merged = nonDestructiveMergeSingleton(prev, remoteTyped);
          if (!merged.changedLocal) return prev;
          const mergedHash = stableHashString(JSON.stringify(merged.value));
          const remoteHash = stableHashString(JSON.stringify(remoteTyped));
          skipNextRemotePushRef.current = mergedHash === remoteHash;
          return merged.value;
        });
      },
      () => stateRef.current
    );
  }, [collectionKey, setState]);
}

export const QuotationProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  runCleanEmptyWipeIfNeeded(false);

  const [quotations, setQuotations] = useState<Quotation[]>(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY_QUOTATIONS);
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed)) {
          return parsed.map((q) => {
            if (!q || typeof q !== 'object') return q;
            const rawCover = String(q.coverImageUrl || '').trim();
            const rawLower = rawCover.toLowerCase();
            if (
              rawCover &&
              (LEGACY_DESTINATION_LOWRES_URLS.has(rawLower) ||
                /^\/crmimage\/covers\/[^/]+\.png$/i.test(rawLower))
            ) {
              return {
                ...q,
                coverImageUrl: getDestinationDefaultCoverUrl(q.destination),
              };
            }
            return q;
          });
        }
      }
    } catch (e) {
      console.error('Failed to load quotations from localStorage:', e);
    }
    return initialQuotations;
  });

  const [clients, setClients] = useState<Client[]>(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY_CLIENTS);
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed)) {
          return parsed;
        }
      }
    } catch (e) {
      console.error('Failed to load clients from localStorage:', e);
    }
    return initialClients;
  });

  const [leads, setLeads] = useState<Lead[]>(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY_LEADS);
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed)) {
          return parsed;
        }
      }
    } catch (e) {
      console.error('Failed to load leads from localStorage:', e);
    }
    return [];
  });

  const [currentAgent] = useState<Agent>(mockCurrentAgent);

  const [authUser, setAuthUser] = useState<AuthUser | null>(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY_AUTH);
      if (stored) {
        const parsed = JSON.parse(stored);
        if (parsed && parsed.username && parsed.role && parsed.isAuthenticated) {
          return parsed;
        }
      }
    } catch (e) {
      console.error('Failed to load auth user from localStorage:', e);
    }
    return null;
  });

  const [sessionExpired, setSessionExpired] = useState<boolean>(false);

  const login = (username: string, role: UserRole) => {
    setSessionExpired(false);
    const user: AuthUser = {
      username,
      role,
      isAuthenticated: true,
    };
    setAuthUser(user);
    if (role === 'Company Admin') {
      setUserEmailState('info@travelcrm.in');
      try {
        localStorage.setItem(STORAGE_KEY_USER_EMAIL, 'info@travelcrm.in');
      } catch (e) {
        console.error(e);
      }
    }
    try {
      localStorage.setItem(STORAGE_KEY_AUTH, JSON.stringify(user));
    } catch (e) {
      console.error('Failed to save auth to localStorage:', e);
    }
  };

  const logout = () => {
    setAuthUser(null);
    setSessionExpired(false);
    try {
      localStorage.removeItem(STORAGE_KEY_AUTH);
    } catch (e) {
      console.error('Failed to remove auth from localStorage:', e);
    }
  };

  const triggerSessionTimeout = () => {
    setAuthUser(null);
    setSessionExpired(true);
    try {
      localStorage.removeItem(STORAGE_KEY_AUTH);
    } catch (e) {
      console.error('Failed to remove auth from localStorage:', e);
    }
  };

  const [theme, setThemeState] = useState<AppTheme>(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY_THEME);
      if (stored === 'light' || stored === 'dark' || stored === 'system') {
        return stored;
      }
    } catch (e) {
      console.error('Failed to load theme from localStorage:', e);
    }
    return 'light';
  });

  const setTheme = (newTheme: AppTheme) => {
    setThemeState(newTheme);
    try {
      localStorage.setItem(STORAGE_KEY_THEME, newTheme);
    } catch (e) {
      console.error('Failed to save theme to localStorage:', e);
    }
  };

  useEffect(() => {
    const root = document.documentElement;
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');

    const applyTheme = () => {
      if (theme === 'dark') {
        root.classList.add('dark');
      } else if (theme === 'light') {
        root.classList.remove('dark');
      } else {
        // system
        if (mediaQuery.matches) {
          root.classList.add('dark');
        } else {
          root.classList.remove('dark');
        }
      }
    };

    applyTheme();

    if (theme === 'system') {
      const handler = (e: MediaQueryListEvent) => {
        if (e.matches) {
          root.classList.add('dark');
        } else {
          root.classList.remove('dark');
        }
      };
      mediaQuery.addEventListener('change', handler);
      return () => mediaQuery.removeEventListener('change', handler);
    }
  }, [theme]);

  const [userEmail, setUserEmailState] = useState<string>(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY_USER_EMAIL);
      if (stored) return stored;
    } catch (e) {
      console.error('Failed to load userEmail from localStorage:', e);
    }
    return 'info@travelcrm.in';
  });

  const setUserEmail = (email: string) => {
    setUserEmailState(email);
    try {
      localStorage.setItem(STORAGE_KEY_USER_EMAIL, email);
    } catch (e) {
      console.error('Failed to save userEmail to localStorage:', e);
    }
  };

  const [notifications, setNotifications] = useState<NotificationItem[]>(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY_NOTIFICATIONS);
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch (e) {
      console.error('Failed to load notifications from localStorage:', e);
    }
    return initialNotifications;
  });

  const addNotification = (item: Omit<NotificationItem, 'id' | 'timestamp' | 'read'>) => {
    const nowIso = new Date().toISOString();
    const newItem: NotificationItem = {
      ...item,
      id: `notif-${Date.now().toString(36)}`,
      timestamp: nowIso,
      updatedAt: nowIso,
      read: false,
    };
    setNotifications((prev) => [newItem, ...prev]);
  };

  const markNotificationAsRead = (id: string) => {
    const nowIso = new Date().toISOString();
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, read: true, updatedAt: nowIso } : n))
    );
  };

  const markAllNotificationsAsRead = () => {
    const nowIso = new Date().toISOString();
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true, updatedAt: nowIso })));
  };

  const deleteNotification = (id: string) => {
    recordLocalTombstone('notifications', id);
    setNotifications((prev) => prev.filter((n) => n.id !== id));
  };

  const clearNotifications = () => {
    recordLocalTombstone('notifications', notifications.map((n) => n.id));
    setNotifications([]);
  };

  useSyncedCollection('notifications', STORAGE_KEY_NOTIFICATIONS, notifications, setNotifications);

  const [leadReminders, setLeadReminders] = useState<LeadReminder[]>(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY_LEAD_REMINDERS);
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch (e) {
      console.error('Failed to load lead reminders from localStorage:', e);
    }
    return initialLeadReminders;
  });

  const addLeadReminder = (
    reminder: Omit<LeadReminder, 'id' | 'createdAt'>
  ): LeadReminder => {
    const nowIso = new Date().toISOString();
    const newReminder: LeadReminder = {
      ...reminder,
      id: `lrem-${Date.now().toString(36)}`,
      createdAt: nowIso,
      updatedAt: nowIso,
    };
    setLeadReminders((prev) => [newReminder, ...prev]);
    return newReminder;
  };

  const updateLeadReminder = (id: string, updates: Partial<LeadReminder>) => {
    const nowIso = new Date().toISOString();
    setLeadReminders((prev) =>
      prev.map((r) => (r.id === id ? { ...r, ...updates, updatedAt: nowIso } : r))
    );
  };

  const toggleLeadReminderComplete = (id: string) => {
    const nowIso = new Date().toISOString();
    setLeadReminders((prev) =>
      prev.map((r) =>
        r.id === id
          ? {
              ...r,
              status: r.status === 'completed' ? 'active' : 'completed',
              updatedAt: nowIso,
            }
          : r
      )
    );
  };

  const snoozeLeadReminder = (id: string, hoursOrDate?: number | string) => {
    const nowIso = new Date().toISOString();
    setLeadReminders((prev) =>
      prev.map((r) => {
        if (r.id !== id) return r;
        let newDue: string;
        if (typeof hoursOrDate === 'string') {
          newDue = hoursOrDate;
        } else {
          const hours = typeof hoursOrDate === 'number' ? hoursOrDate : 24;
          newDue = new Date(Date.now() + hours * 60 * 60 * 1000).toISOString();
        }
        return {
          ...r,
          status: 'snoozed',
          snoozedUntil: newDue,
          dueDateTime: newDue,
          updatedAt: nowIso,
        };
      })
    );
  };

  const deleteLeadReminder = (id: string) => {
    recordLocalTombstone('leadReminders', id);
    setLeadReminders((prev) => prev.filter((r) => r.id !== id));
  };

  useSyncedCollection('leadReminders', STORAGE_KEY_LEAD_REMINDERS, leadReminders, setLeadReminders);

  const [conversations, setConversations] = useState<ClientConversation[]>(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY_CONVERSATIONS);
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch (e) {
      console.error('Failed to load conversations from localStorage:', e);
    }
    return [];
  });

  const sendChatMessage = (conversationId: string, text: string) => {
    const newMessage: ChatMessage = {
      id: `msg-${Date.now().toString(36)}`,
      sender: 'agent',
      text: text.trim(),
      timestamp: new Date().toISOString(),
    };
    setConversations((prev) =>
      prev.map((c) =>
        c.id === conversationId
          ? {
              ...c,
              messages: [...c.messages, newMessage],
              updatedAt: new Date().toISOString(),
            }
          : c
      )
    );
  };

  const markConversationAsRead = (conversationId: string) => {
    setConversations((prev) =>
      prev.map((c) =>
        c.id === conversationId ? { ...c, unreadCount: 0 } : c
      )
    );
  };

  const addConversation = (
    conv: Omit<ClientConversation, 'id' | 'updatedAt'>
  ): ClientConversation => {
    const newConv: ClientConversation = {
      ...conv,
      id: `conv-${Date.now().toString(36)}`,
      updatedAt: new Date().toISOString(),
    };
    setConversations((prev) => [newConv, ...prev]);
    return newConv;
  };

  const deleteConversation = (id: string) => {
    recordLocalTombstone('conversations', id);
    setConversations((prev) => prev.filter((c) => c.id !== id));
  };

  const seedSampleConversations = () => {
    setConversations([]);
  };

  useSyncedCollection('conversations', STORAGE_KEY_CONVERSATIONS, conversations, setConversations);

  const [customers, setCustomers] = useState<Customer[]>(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY_CUSTOMERS);
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch (e) {
      console.error('Failed to load customers from localStorage:', e);
    }
    return initialCustomers;
  });

  const addCustomer = (
    data: Omit<Customer, 'id' | 'customerCode' | 'createdAt'>
  ): Customer => {
    const nextNum = customers.length + 1;
    const now = new Date();
    const createdDateStr = now.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
    const code = `C${String(nextNum).padStart(6, '0')}`;

    const newCustomer: Customer = {
      ...data,
      id: `cust-${Date.now().toString(36)}`,
      customerCode: code,
      createdAt: createdDateStr,
      updatedAt: now.toISOString(),
    };

    setCustomers((prev) => [newCustomer, ...prev]);
    return newCustomer;
  };

  const updateCustomer = (id: string, updates: Partial<Customer>) => {
    const nowIso = new Date().toISOString();
    setCustomers((prev) =>
      prev.map((c) => (c.id === id ? { ...c, ...updates, updatedAt: nowIso } : c))
    );
  };

  const deleteCustomer = (id: string) => {
    recordLocalTombstone('customers', id);
    setCustomers((prev) => prev.filter((c) => c.id !== id));
  };

  useSyncedCollection('customers', STORAGE_KEY_CUSTOMERS, customers, setCustomers);

  const [vendors, setVendors] = useState<Vendor[]>(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY_VENDORS);
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch (e) {
      console.error('Failed to load vendors from localStorage:', e);
    }
    return initialVendors;
  });

  const addVendor = (
    data: Omit<Vendor, 'id' | 'vendorCode' | 'createdAt'>
  ): Vendor => {
    const nextNum = vendors.length + 1;
    const now = new Date();
    const createdDateStr = now.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
    const code = `V${String(nextNum).padStart(6, '0')}`;

    const newVendor: Vendor = {
      ...data,
      id: `ven-${Date.now().toString(36)}`,
      vendorCode: code,
      createdAt: createdDateStr,
      updatedAt: now.toISOString(),
    };

    setVendors((prev) => [newVendor, ...prev]);
    return newVendor;
  };

  const updateVendor = (id: string, updates: Partial<Vendor>) => {
    const nowIso = new Date().toISOString();
    setVendors((prev) =>
      prev.map((v) => (v.id === id ? { ...v, ...updates, updatedAt: nowIso } : v))
    );
  };

  const deleteVendor = (id: string) => {
    recordLocalTombstone('vendors', id);
    setVendors((prev) => prev.filter((v) => v.id !== id));
  };

  useSyncedCollection('vendors', STORAGE_KEY_VENDORS, vendors, setVendors);

  // Master Cities
  const [masterCities, setMasterCities] = useState<MasterCity[]>(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY_MASTER_CITIES);
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return mergeWithInitialMasterCities(parsed);
        }
      }
    } catch (e) {
      console.error('Failed to load master cities:', e);
    }
    return initialMasterCities;
  });

  const addCity = (data: Omit<MasterCity, 'id' | 'createdAt'>): MasterCity => {
    const cleanName = data.name.trim().replace(/\s+/g, ' ');
    const cleanCountry = (data.country || 'India').trim().replace(/\s+/g, ' ');
    const cleanCode = (data.airportCode || '').trim().toUpperCase();
    const existing = masterCities.find(
      (c) =>
        c.name.trim().toLowerCase() === cleanName.toLowerCase() &&
        c.country.trim().toLowerCase() === cleanCountry.toLowerCase()
    );
    if (existing) {
      const nextCode = cleanCode && !existing.airportCode ? cleanCode : undefined;
      const nextDestId =
        !existing.destinationId && data.destinationId ? data.destinationId : undefined;
      const nextDestName =
        !existing.destinationName && data.destinationName ? data.destinationName : undefined;
      if (nextCode || nextDestId || nextDestName) {
        const patch: Partial<MasterCity> = {
          ...(nextCode ? { airportCode: nextCode } : {}),
          ...(nextDestId ? { destinationId: nextDestId } : {}),
          ...(nextDestName ? { destinationName: nextDestName } : {}),
        };
        updateCity(existing.id, patch);
        return { ...existing, ...patch };
      }
      return existing;
    }
    const newCity: MasterCity = {
      ...data,
      name: cleanName,
      country: cleanCountry,
      destinationId: data.destinationId?.trim() || undefined,
      destinationName: data.destinationName?.trim() || undefined,
      airportCode: cleanCode,
      id: `city-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 5)}`,
      createdAt: new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }),
      updatedAt: new Date().toISOString(),
    };
    setMasterCities((prev) => deduplicateMasterCities([newCity, ...prev]));
    return newCity;
  };

  const deleteCity = (id: string) => {
    recordLocalTombstone('masterCities', id);
    setMasterCities((prev) => prev.filter((c) => c.id !== id));
  };

  const updateCity = (id: string, updates: Partial<MasterCity>) => {
    const nowIso = new Date().toISOString();
    setMasterCities((prev) =>
      deduplicateMasterCities(
        prev.map((c) =>
          c.id === id
            ? {
                ...c,
                ...updates,
                airportCode:
                  updates.airportCode !== undefined
                    ? updates.airportCode.trim().toUpperCase()
                    : c.airportCode,
                updatedAt: nowIso,
              }
            : c
        )
      )
    );
  };

  useSyncedCollection(
    'masterCities',
    STORAGE_KEY_MASTER_CITIES,
    masterCities,
    setMasterCities,
    deduplicateMasterCities,
    (c) =>
      `${normalizeDestinationKey(c.destinationName || c.country || '')}::${String(
        c.name || ''
      )
        .trim()
        .toLowerCase()}`
  );

  // Master Destinations
  const [masterDestinations, setMasterDestinations] = useState<MasterDestination[]>(() => {
    try {
      const stored =
        localStorage.getItem(STORAGE_KEY_MASTER_DESTINATIONS) ??
        localStorage.getItem('travelcrm_master_destinations_v3');
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return mergeWithInitialMasterDestinations(parsed, masterCities);
        }
      }
    } catch (e) {
      console.error('Failed to load master destinations:', e);
    }
    return buildInitialMasterDestinationEntities(masterCities);
  });

  const addDestination = (data: Omit<MasterDestination, 'id' | 'createdAt'>): MasterDestination => {
    const cleanName = cleanDestinationName(data.name);
    const nameKey = normalizeDestinationKey(cleanName);
    const existing = findDuplicateMasterDestination(
      { ...data, name: cleanName },
      masterDestinations
    );
    if (existing) {
      const merged = stampRecordForSync(
        mergeMasterDestinationRecords(existing, {
          ...existing,
          ...data,
          id: existing.id,
          name: cleanName || existing.name,
        })
      );
      setMasterDestinations((prev) =>
        deduplicateMasterDestinations(
          prev.map((d) => (String(d.id) === String(existing.id) ? merged : d))
        )
      );
      const nextImg = (data.coverImageUrl || data.imageUrl || '').trim();
      if (nextImg) {
        syncPdfCoverFromDestination(merged.name, nextImg);
      }
      return merged;
    }

    const resolvedImg =
      data.coverImageUrl ||
      data.imageUrl ||
      DESTINATION_COVER_IMAGES[nameKey] ||
      undefined;
    const newDest: MasterDestination = {
      ...data,
      name: cleanName,
      country: cleanDestinationName(data.country || ''),
      imageUrl: resolvedImg,
      coverImageUrl: resolvedImg,
      id: `dest-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 5)}`,
      createdAt: new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }),
      updatedAt: new Date().toISOString(),
    };
    setMasterDestinations((prev) => deduplicateMasterDestinations([newDest, ...prev]));
    if (resolvedImg) {
      syncPdfCoverFromDestination(newDest.name, resolvedImg);
    }
    return newDest;
  };

  const deleteDestination = (id: string) => {
    recordLocalTombstone('masterDestinations', id);
    setMasterDestinations((prev) => prev.filter((d) => d.id !== id));
  };

  const updateDestination = (id: string, updates: Partial<MasterDestination>) => {
    const matched = masterDestinations.find((d) => d.id === id);
    const nextDestName =
      updates.name !== undefined ? cleanDestinationName(updates.name) : matched?.name || '';
    const nextImg = (updates.coverImageUrl || updates.imageUrl || '').trim();
    const nowIso = new Date().toISOString();
    setMasterDestinations((prev) =>
      deduplicateMasterDestinations(
        prev.map((d) =>
          d.id === id
            ? {
                ...d,
                ...updates,
                ...(nextImg ? { imageUrl: nextImg, coverImageUrl: nextImg } : {}),
                name:
                  updates.name !== undefined ? cleanDestinationName(updates.name) : d.name,
                country:
                  updates.country !== undefined
                    ? cleanDestinationName(updates.country)
                    : d.country,
                updatedAt: nowIso,
              }
            : d
        )
      )
    );
    if (nextImg && nextDestName) {
      syncPdfCoverFromDestination(nextDestName, nextImg);
    }
  };

  useSyncedCollection(
    'masterDestinations',
    STORAGE_KEY_MASTER_DESTINATIONS,
    masterDestinations,
    setMasterDestinations,
    deduplicateMasterDestinations,
    (d) => normalizeDestinationKey(d.name)
  );

  // Master Hotels
  const [masterHotels, setMasterHotels] = useState<MasterHotel[]>(() => {
    try {
      const stored =
        localStorage.getItem(STORAGE_KEY_MASTER_HOTELS) ??
        localStorage.getItem('travelcrm_master_hotels_v3');
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed)) {
          return mergeWithInitialMasterHotels(parsed);
        }
      }
    } catch (e) {
      console.error('Failed to load master hotels:', e);
    }
    return initialMasterHotels;
  });

  const addHotel = (data: Omit<MasterHotel, 'id' | 'createdAt'>): MasterHotel => {
    const cleanedName = cleanHotelName(data.name);
    const cleanedCity = cleanHotelLocationText(data.city || '');
    const cleanedDest = cleanHotelLocationText(data.destination || '');
    const createdStamp = new Date().toLocaleDateString('en-GB', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });

    if (isExcludedHotelEntry({ name: cleanedName })) {
      setMasterHotels((prev) => deduplicateMasterHotels(prev));
      return {
        ...data,
        id: 'excluded-hotel',
        name: cleanedName,
        city: cleanedCity,
        destination: cleanedDest,
        createdAt: createdStamp,
      };
    }

    const existing = findDuplicateMasterHotel(
      { name: cleanedName, city: cleanedCity },
      masterHotels
    );
    if (existing) {
      const merged = stampRecordForSync(
        mergeMasterHotelRecords(
          {
            ...existing,
            ...data,
            id: existing.id,
            name: cleanedName || existing.name,
            city: cleanedCity || existing.city,
            destination: cleanedDest || existing.destination,
          },
          existing
        )
      );
      setMasterHotels((prev) =>
        deduplicateMasterHotels(
          prev.map((h) => (String(h.id) === String(existing.id) ? merged : h))
        )
      );
      return merged;
    }

    const takenUrls = new Set(
      masterHotels.map((h) => String(h.imageUrl || '').trim()).filter(Boolean)
    );
    const incomingUrl = String(data.imageUrl ?? data.imagePath ?? '').trim();
    const isCustomUpload = /^(data:|blob:)/i.test(incomingUrl);
    const uniqueImg =
      incomingUrl && (isCustomUpload || !takenUrls.has(incomingUrl))
        ? incomingUrl
        : resolveHospitalityFallbackImage({
            hotelName: cleanedName,
            city: cleanedCity,
            destination: cleanedDest,
            starCategory: data.starCategory,
            excludeUrls: takenUrls,
          });

    const newHotel: MasterHotel = {
      ...data,
      id: `htl-${Date.now().toString(36)}`,
      name: cleanedName,
      city: cleanedCity,
      destination: cleanedDest,
      imageUrl: uniqueImg,
      imagePath: uniqueImg,
      createdAt: createdStamp,
      updatedAt: new Date().toISOString(),
    };
    setMasterHotels((prev) => ensureUniqueMasterHotelImages(deduplicateMasterHotels([newHotel, ...prev])));
    return newHotel;
  };

  const deleteHotel = (id: string) => {
    recordLocalTombstone('masterHotels', id);
    setMasterHotels((prev) => prev.filter((h) => h.id !== id));
  };

  const updateHotel = (id: string, updates: Partial<MasterHotel>) => {
    const nowIso = new Date().toISOString();
    setMasterHotels((prev) =>
      ensureUniqueMasterHotelImages(
        deduplicateMasterHotels(
        prev
          .map((h) =>
            h.id === id
              ? {
                  ...h,
                  ...updates,
                  name:
                    updates.name !== undefined
                      ? cleanHotelName(updates.name)
                      : cleanHotelName(h.name),
                  city:
                    updates.city !== undefined
                      ? cleanHotelLocationText(updates.city)
                      : cleanHotelLocationText(h.city),
                  destination:
                    updates.destination !== undefined
                      ? cleanHotelLocationText(updates.destination)
                      : cleanHotelLocationText(h.destination),
                  imageUrl:
                    updates.imageUrl !== undefined
                      ? updates.imageUrl
                      : updates.imagePath !== undefined
                        ? updates.imagePath
                        : h.imageUrl,
                  imagePath:
                    updates.imagePath !== undefined
                      ? updates.imagePath
                      : updates.imageUrl !== undefined
                        ? updates.imageUrl
                        : h.imagePath ?? h.imageUrl,
                  updatedAt: nowIso,
                }
              : h
          )
          .filter((h) => !isExcludedHotelEntry(h))
        )
      )
    );
  };

  useSyncedCollection(
    'masterHotels',
    STORAGE_KEY_MASTER_HOTELS,
    masterHotels,
    setMasterHotels,
    (items) => ensureUniqueMasterHotelImages(deduplicateMasterHotels(items))
  );

  // Master Airlines
  const [masterAirlines, setMasterAirlines] = useState<MasterAirline[]>(() => {
    try {
      const stored =
        localStorage.getItem(STORAGE_KEY_MASTER_AIRLINES) ??
        localStorage.getItem('travelcrm_master_airlines_v3');
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed)) {
          return mergeWithInitialMasterAirlines(parsed);
        }
      }
    } catch (e) {
      console.error('Failed to load master airlines:', e);
    }
    return initialMasterAirlines;
  });

  const addAirline = (data: Omit<MasterAirline, 'id' | 'createdAt'>): MasterAirline => {
    const cleanedName = cleanAirlineName(data.name);
    const cleanCode = (data.iataCode || cleanedName.replace(/[^A-Za-z0-9]/g, '').slice(0, 2)).trim().toUpperCase();
    const existing = findDuplicateMasterAirline(
      { ...data, name: cleanedName, iataCode: cleanCode },
      masterAirlines
    );

    if (existing) {
      const merged = stampRecordForSync(
        mergeMasterAirlineRecords(existing, {
          ...existing,
          ...data,
          id: existing.id,
          name: cleanedName,
          iataCode: cleanCode || existing.iataCode,
        })
      );
      setMasterAirlines((prev) =>
        deduplicateMasterAirlines(
          prev.map((a) => (String(a.id) === String(existing.id) ? merged : a))
        )
      );
      return merged;
    }

    const newAirline: MasterAirline = {
      ...data,
      name: cleanedName,
      iataCode: cleanCode,
      id: `air-${Date.now().toString(36)}`,
      createdAt: new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }),
      updatedAt: new Date().toISOString(),
    };
    setMasterAirlines((prev) => deduplicateMasterAirlines([newAirline, ...prev]));
    return newAirline;
  };

  const deleteAirline = (id: string) => {
    recordLocalTombstone('masterAirlines', id);
    setMasterAirlines((prev) => prev.filter((a) => a.id !== id));
  };

  const updateAirline = (id: string, updates: Partial<MasterAirline>) => {
    const nowIso = new Date().toISOString();
    setMasterAirlines((prev) =>
      deduplicateMasterAirlines(
        prev.map((a) =>
          a.id === id
            ? {
                ...a,
                ...updates,
                name: updates.name !== undefined ? cleanAirlineName(updates.name) : a.name,
                iataCode:
                  updates.iataCode !== undefined
                    ? updates.iataCode.trim().toUpperCase()
                    : a.iataCode,
                updatedAt: nowIso,
              }
            : a
        )
      )
    );
  };

  useSyncedCollection(
    'masterAirlines',
    STORAGE_KEY_MASTER_AIRLINES,
    masterAirlines,
    setMasterAirlines,
    deduplicateMasterAirlines,
    (a) =>
      `${cleanAirlineName(a.name).toLowerCase()}::${String(a.iataCode || '')
        .trim()
        .toUpperCase()}`
  );

  // Master Cruises
  const [masterCruises, setMasterCruises] = useState<MasterCruise[]>(() => {
    try {
      const stored =
        localStorage.getItem(STORAGE_KEY_MASTER_CRUISES) ??
        localStorage.getItem('travelcrm_master_cruises_v3');
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed)) {
          return mergeWithInitialMasterCruises(parsed);
        }
      }
    } catch (e) {
      console.error('Failed to load master cruises:', e);
    }
    return initialMasterCruises;
  });

  const addCruise = (data: Omit<MasterCruise, 'id' | 'createdAt'>): MasterCruise => {
    const cleanName = (data.name || '').trim().replace(/\s+/g, ' ');
    const cleanCity = (data.city || '').trim().replace(/\s+/g, ' ');
    const existing = masterCruises.find(
      (c) =>
        c.name.trim().toLowerCase() === cleanName.toLowerCase() &&
        (!cleanCity || !c.city || c.city.trim().toLowerCase() === cleanCity.toLowerCase())
    );
    if (existing) {
      return existing;
    }
    const newCruise: MasterCruise = {
      ...data,
      name: cleanName,
      city: cleanCity || undefined,
      id: `cru-${Date.now().toString(36)}`,
      createdAt: new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }),
      updatedAt: new Date().toISOString(),
    };
    setMasterCruises((prev) => deduplicateMasterCruises([newCruise, ...prev]));
    return newCruise;
  };

  const deleteCruise = (id: string) => {
    recordLocalTombstone('masterCruises', id);
    setMasterCruises((prev) => prev.filter((c) => c.id !== id));
  };

  const updateCruise = (id: string, updates: Partial<MasterCruise>) => {
    const nowIso = new Date().toISOString();
    setMasterCruises((prev) =>
      deduplicateMasterCruises(
        prev.map((c) => (c.id === id ? { ...c, ...updates, updatedAt: nowIso } : c))
      )
    );
  };

  useSyncedCollection(
    'masterCruises',
    STORAGE_KEY_MASTER_CRUISES,
    masterCruises,
    setMasterCruises,
    deduplicateMasterCruises
  );

  // Master Vehicles
  const [masterVehicles, setMasterVehicles] = useState<MasterVehicle[]>(() => {
    try {
      const stored =
        localStorage.getItem(STORAGE_KEY_MASTER_VEHICLES) ??
        localStorage.getItem('travelcrm_master_vehicles_v3');
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed)) {
          return mergeWithInitialMasterVehicles(parsed);
        }
      }
    } catch (e) {
      console.error('Failed to load master vehicles:', e);
    }
    return initialMasterVehicles;
  });

  const addVehicle = (data: Omit<MasterVehicle, 'id' | 'createdAt'>): MasterVehicle => {
    const cleanName = (data.name || '').trim().replace(/\s+/g, ' ');
    const existing = masterVehicles.find(
      (v) => v.name.trim().toLowerCase() === cleanName.toLowerCase()
    );
    if (existing) {
      return existing;
    }
    const newVehicle: MasterVehicle = {
      ...data,
      name: cleanName,
      id: `veh-${Date.now().toString(36)}`,
      createdAt: new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }),
      updatedAt: new Date().toISOString(),
    };
    setMasterVehicles((prev) => deduplicateMasterVehicles([newVehicle, ...prev]));
    return newVehicle;
  };

  const deleteVehicle = (id: string) => {
    recordLocalTombstone('masterVehicles', id);
    setMasterVehicles((prev) => prev.filter((v) => v.id !== id));
  };

  const updateVehicle = (id: string, updates: Partial<MasterVehicle>) => {
    const nowIso = new Date().toISOString();
    setMasterVehicles((prev) =>
      deduplicateMasterVehicles(
        prev.map((v) => (v.id === id ? { ...v, ...updates, updatedAt: nowIso } : v))
      )
    );
  };

  useSyncedCollection(
    'masterVehicles',
    STORAGE_KEY_MASTER_VEHICLES,
    masterVehicles,
    setMasterVehicles,
    deduplicateMasterVehicles
  );

  // Master Sightseeing
  const [masterSightseeing, setMasterSightseeing] = useState<MasterSightseeingItem[]>(() => {
    try {
      const stored =
        localStorage.getItem(STORAGE_KEY_MASTER_SIGHTSEEING) ??
        localStorage.getItem('travelcrm_master_sightseeing_v3');
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed)) {
          const needsForceSync =
            localStorage.getItem(STORAGE_KEY_MASTER_SIGHTSEEING_VERSION) !==
            MASTER_SIGHTSEEING_SCHEMA_VERSION;
          const migrated = mergeWithInitialMasterSightseeing(
            parsed,
            masterDestinations,
            undefined,
            needsForceSync
          );
          if (needsForceSync) {
            try {
              localStorage.setItem(STORAGE_KEY_MASTER_SIGHTSEEING, JSON.stringify(migrated));
              localStorage.setItem(
                STORAGE_KEY_MASTER_SIGHTSEEING_VERSION,
                MASTER_SIGHTSEEING_SCHEMA_VERSION
              );
            } catch (writeErr) {
              console.warn('Could not persist migrated sightseeing store immediately:', writeErr);
            }
          }
          return migrated;
        }
      }
    } catch (e) {
      console.error('Failed to load master sightseeing:', e);
    }
    try {
      localStorage.setItem(
        STORAGE_KEY_MASTER_SIGHTSEEING_VERSION,
        MASTER_SIGHTSEEING_SCHEMA_VERSION
      );
    } catch {
      // Ignore storage quota / private mode failures
    }
    return syncMasterSightseeingDestinationImages(initialMasterSightseeing, masterDestinations);
  });

  const addSightseeing = (data: Omit<MasterSightseeingItem, 'id' | 'createdAt'>): MasterSightseeingItem => {
    const cleanedTitle = cleanSightseeingTitle(data.title);
    const cleanedCity = cleanSightseeingCity(data.city || '');
    const cleanedDest = String(data.destination || '')
      .replace(/\u00a0/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
    const resolvedDestImageUrl =
      resolveCrmImageUrl(data.destinationImageUrl) ||
      resolveSightseeingDestinationImageUrl(cleanedDest, masterDestinations, pdfCoverPhotos);
    const resolvedImageUrl =
      (isLegacyOrLowResSightseeingImage(data.imageUrl)
        ? undefined
        : resolveCrmImageUrl(data.imageUrl)) ||
      getSightseeingPhoto(cleanedTitle, cleanedCity, cleanedDest, resolvedDestImageUrl);
    const createdStamp = new Date().toLocaleDateString('en-GB', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });

    if (isJunkSightseeingTitle(cleanedTitle)) {
      setMasterSightseeing((prev) => deduplicateMasterSightseeing(prev));
      return {
        ...data,
        id: 'excluded-sightseeing',
        title: cleanedTitle,
        city: cleanedCity,
        destination: cleanedDest,
        imageUrl: resolvedImageUrl,
        destinationImageUrl: resolvedDestImageUrl,
        createdAt: createdStamp,
      };
    }

    const existing = findDuplicateMasterSightseeing(
      { title: cleanedTitle, city: cleanedCity },
      masterSightseeing
    );
    if (existing) {
      const merged = stampRecordForSync(
        mergeMasterSightseeingRecords(
          {
            ...existing,
            ...data,
            id: existing.id,
            title: cleanedTitle || existing.title,
            city: cleanedCity || existing.city,
            destination: cleanedDest || existing.destination,
            imageUrl: data.imageUrl ? resolvedImageUrl : existing.imageUrl || resolvedImageUrl,
            destinationImageUrl: resolvedDestImageUrl || existing.destinationImageUrl,
          },
          existing
        )
      );
      setMasterSightseeing((prev) =>
        deduplicateMasterSightseeing(
          prev.map((s) => (String(s.id) === String(existing.id) ? merged : s))
        )
      );
      return merged;
    }

    const newItem: MasterSightseeingItem = {
      ...data,
      id: `ss-${Date.now().toString(36)}`,
      title: cleanedTitle,
      city: cleanedCity,
      destination: cleanedDest,
      imageUrl: resolvedImageUrl,
      destinationImageUrl: resolvedDestImageUrl,
      createdAt: createdStamp,
      updatedAt: new Date().toISOString(),
    };
    setMasterSightseeing((prev) => deduplicateMasterSightseeing([newItem, ...prev]));
    return newItem;
  };

  const deleteSightseeing = (id: string) => {
    recordLocalTombstone('masterSightseeing', id);
    setMasterSightseeing((prev) => prev.filter((s) => s.id !== id));
  };

  const updateSightseeing = (id: string, updates: Partial<MasterSightseeingItem>) => {
    const nowIso = new Date().toISOString();
    setMasterSightseeing((prev) =>
      deduplicateMasterSightseeing(
        prev
          .map((s) => {
            if (s.id !== id) return s;
            const nextTitle =
              updates.title !== undefined
                ? cleanSightseeingTitle(updates.title)
                : cleanSightseeingTitle(s.title);
            const nextCity =
              updates.city !== undefined
                ? cleanSightseeingCity(updates.city)
                : cleanSightseeingCity(s.city);
            const nextDest =
              updates.destination !== undefined
                ? String(updates.destination || '')
                    .replace(/\u00a0/g, ' ')
                    .replace(/\s+/g, ' ')
                    .trim()
                : String(s.destination || '')
                    .replace(/\u00a0/g, ' ')
                    .replace(/\s+/g, ' ')
                    .trim();
            const syncedDestImg =
              resolveCrmImageUrl(updates.destinationImageUrl) ||
              resolveSightseeingDestinationImageUrl(
                nextDest,
                masterDestinations,
                pdfCoverPhotos
              );
            const candidateImg =
              updates.imageUrl !== undefined ? updates.imageUrl : s.imageUrl;
            const syncedImg =
              (isLegacyOrLowResSightseeingImage(candidateImg)
                ? undefined
                : resolveCrmImageUrl(candidateImg)) ||
              getSightseeingPhoto(nextTitle, nextCity, nextDest, syncedDestImg);
            return {
              ...s,
              ...updates,
              title: nextTitle,
              city: nextCity,
              destination: nextDest,
              imageUrl: syncedImg,
              destinationImageUrl: syncedDestImg,
              updatedAt: nowIso,
            };
          })
          .filter((s) => !isJunkSightseeingTitle(s.title))
      )
    );
  };

  const swapSightseeingOrder = (id1: string, id2: string) => {
    const nowIso = new Date().toISOString();
    setMasterSightseeing((prev) => {
      const item1 = prev.find((s) => s.id === id1);
      const item2 = prev.find((s) => s.id === id2);
      if (!item1 || !item2) return prev;
      const order1 = item1.order ?? 1;
      const order2 = item2.order ?? 2;
      return prev.map((s) => {
        if (s.id === id1) return { ...s, order: order2, updatedAt: nowIso };
        if (s.id === id2) return { ...s, order: order1, updatedAt: nowIso };
        return s;
      });
    });
  };

  useSyncedCollection(
    'masterSightseeing',
    STORAGE_KEY_MASTER_SIGHTSEEING,
    masterSightseeing,
    setMasterSightseeing,
    deduplicateMasterSightseeing
  );

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY_MASTER_SIGHTSEEING_VERSION,
        MASTER_SIGHTSEEING_SCHEMA_VERSION
      );
    } catch (e) {
      console.error('Failed to save master sightseeing version:', e);
    }
  }, [masterSightseeing]);

  // Master Add-on Services
  const [masterAddonServices, setMasterAddonServices] = useState<MasterAddonService[]>(() => {
    try {
      const stored =
        localStorage.getItem(STORAGE_KEY_MASTER_ADDON_SERVICES) ??
        localStorage.getItem('travelcrm_master_addons_v3');
      if (stored) {
        const parsed = JSON.parse(stored);
        if (
          Array.isArray(parsed) ||
          (parsed && typeof parsed === 'object' && Array.isArray((parsed as { items?: unknown }).items))
        ) {
          return mergeWithInitialMasterAddonServices(parsed);
        }
      }
    } catch (e) {
      console.error('Failed to load master add-on services:', e);
    }
    return initialMasterAddonServices;
  });

  const addAddonService = (data: Omit<MasterAddonService, 'id' | 'createdAt'>): MasterAddonService => {
    const cleanedName = cleanAddonServiceName(data.name);
    const cleanedDesc = stripAddonFormatting(data.description || '');
    const existing = findDuplicateMasterAddonService(
      { ...data, name: cleanedName },
      masterAddonServices
    );

    if (existing) {
      const merged = stampRecordForSync(
        mergeMasterAddonRecords(
          {
            ...existing,
            ...data,
            id: existing.id,
            name: cleanedName || existing.name,
            description: cleanedDesc && cleanedDesc !== '—' ? cleanedDesc : existing.description,
            price: Number.isFinite(Number(data.price)) ? Number(data.price) : existing.price,
          },
          existing
        )
      );
      setMasterAddonServices((prev) =>
        deduplicateMasterAddonServices(
          prev.map((a) => (String(a.id) === String(existing.id) ? merged : a))
        )
      );
      return merged;
    }

    const newService: MasterAddonService = {
      ...data,
      name: cleanedName,
      description: cleanedDesc || 'Optional travel add-on service.',
      price: Number(data.price) || 0,
      id: `addon-${Date.now().toString(36)}`,
      createdAt: new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }),
      updatedAt: new Date().toISOString(),
    };
    setMasterAddonServices((prev) => deduplicateMasterAddonServices([newService, ...prev]));
    return newService;
  };

  const deleteAddonService = (id: string) => {
    recordLocalTombstone('masterAddonServices', id);
    setMasterAddonServices((prev) => prev.filter((a) => a.id !== id));
  };

  const updateAddonService = (id: string, updates: Partial<MasterAddonService>) => {
    const nowIso = new Date().toISOString();
    setMasterAddonServices((prev) =>
      deduplicateMasterAddonServices(
        prev.map((a) =>
          a.id === id
            ? {
                ...a,
                ...updates,
                name: updates.name !== undefined ? cleanAddonServiceName(updates.name) : a.name,
                description:
                  updates.description !== undefined
                    ? stripAddonFormatting(updates.description) || '—'
                    : a.description,
                updatedAt: nowIso,
              }
            : a
        )
      )
    );
  };

  useSyncedCollection(
    'masterAddonServices',
    STORAGE_KEY_MASTER_ADDON_SERVICES,
    masterAddonServices,
    setMasterAddonServices,
    deduplicateMasterAddonServices
  );

  // Master Visa Types
  const deduplicateMasterVisaTypes = (list: MasterVisaType[]): MasterVisaType[] => {
    const deduped: MasterVisaType[] = [];
    const seenIds = new Set<string>();
    const seenKeys = new Set<string>();
    for (const v of list) {
      if (!v || !v.name) continue;
      const cleanName = v.name.trim().replace(/\s+/g, ' ');
      const cleanDest = (v.destination || '').trim().replace(/\s+/g, ' ');
      const idKey = String(v.id || '').trim();
      const key = `${cleanName.toLowerCase()}::${cleanDest.toLowerCase()}`;
      if ((idKey && seenIds.has(idKey)) || seenKeys.has(key)) continue;
      if (idKey) seenIds.add(idKey);
      seenKeys.add(key);
      deduped.push({ ...v, name: cleanName, destination: cleanDest });
    }
    return deduped;
  };

  const [masterVisaTypes, setMasterVisaTypes] = useState<MasterVisaType[]>(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY_MASTER_VISA_TYPES);
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed)) return deduplicateMasterVisaTypes(parsed);
      }
    } catch (e) {
      console.error('Failed to load master visa types:', e);
    }
    return initialMasterVisaTypes;
  });

  const addVisaType = (data: Omit<MasterVisaType, 'id' | 'createdAt'>): MasterVisaType => {
    const cleanName = (data.name || '').trim().replace(/\s+/g, ' ');
    const cleanDest = (data.destination || '').trim().replace(/\s+/g, ' ');
    const existing = masterVisaTypes.find(
      (v) =>
        v.name.trim().toLowerCase() === cleanName.toLowerCase() &&
        v.destination.trim().toLowerCase() === cleanDest.toLowerCase()
    );
    if (existing) {
      return existing;
    }
    const newItem: MasterVisaType = {
      ...data,
      name: cleanName,
      destination: cleanDest,
      id: `visa-${Date.now().toString(36)}`,
      createdAt: new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }),
      updatedAt: new Date().toISOString(),
    };
    setMasterVisaTypes((prev) => deduplicateMasterVisaTypes([newItem, ...prev]));
    return newItem;
  };

  const deleteVisaType = (id: string) => {
    recordLocalTombstone('masterVisaTypes', id);
    setMasterVisaTypes((prev) => prev.filter((v) => v.id !== id));
  };

  const updateVisaType = (id: string, updates: Partial<MasterVisaType>) => {
    const nowIso = new Date().toISOString();
    setMasterVisaTypes((prev) =>
      deduplicateMasterVisaTypes(
        prev.map((v) => (v.id === id ? { ...v, ...updates, updatedAt: nowIso } : v))
      )
    );
  };

  useSyncedCollection(
    'masterVisaTypes',
    STORAGE_KEY_MASTER_VISA_TYPES,
    masterVisaTypes,
    setMasterVisaTypes,
    deduplicateMasterVisaTypes
  );

  // Master Testimonials
  const [masterTestimonials, setMasterTestimonials] = useState<MasterTestimonial[]>(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY_MASTER_TESTIMONIALS);
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch (e) {
      console.error('Failed to load master testimonials:', e);
    }
    return initialMasterTestimonials;
  });

  const addTestimonial = (data: Omit<MasterTestimonial, 'id' | 'createdAt'>): MasterTestimonial => {
    const newItem: MasterTestimonial = {
      ...data,
      id: `test-${Date.now().toString(36)}`,
      createdAt: new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }),
      updatedAt: new Date().toISOString(),
    };
    setMasterTestimonials((prev) => [newItem, ...prev]);
    return newItem;
  };

  const deleteTestimonial = (id: string) => {
    recordLocalTombstone('masterTestimonials', id);
    setMasterTestimonials((prev) => prev.filter((t) => t.id !== id));
  };

  const updateTestimonial = (id: string, updates: Partial<MasterTestimonial>) => {
    const nowIso = new Date().toISOString();
    setMasterTestimonials((prev) =>
      prev.map((t) => (t.id === id ? { ...t, ...updates, updatedAt: nowIso } : t))
    );
  };

  useSyncedCollection(
    'masterTestimonials',
    STORAGE_KEY_MASTER_TESTIMONIALS,
    masterTestimonials,
    setMasterTestimonials
  );

  // Guest Reviews (PDF Brochure Page, persisted under skyra_guest_reviews)
  const [guestReviews, setGuestReviews] = useState<GuestReview[]>(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY_GUEST_REVIEWS);
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed) && parsed.length > 0) {
          const clean = deduplicateGuestReviews(parsed);
          if (clean.length > 0) return clean;
        }
      }
    } catch (e) {
      console.error('Failed to load guest reviews:', e);
    }
    return DEFAULT_SKYRA_GUEST_REVIEWS;
  });

  const addGuestReview = (
    data: Omit<GuestReview, 'id' | 'createdAt' | 'sortOrder'>
  ): GuestReview => {
    const cleanName = (data.name || '').trim().replace(/\s+/g, ' ');
    const cleanTag = (data.tripTag || '').trim().replace(/\s+/g, ' ');
    const cleanQuote = (data.quote || '').trim().replace(/\s+/g, ' ');
    const existing = guestReviews.find(
      (r) =>
        r.name.trim().toLowerCase() === cleanName.toLowerCase() &&
        (r.tripTag || '').trim().toLowerCase() === cleanTag.toLowerCase() &&
        r.quote.trim().toLowerCase() === cleanQuote.toLowerCase()
    );
    if (existing) {
      return existing;
    }
    const maxSort = guestReviews.reduce(
      (max, item) => Math.max(max, item.sortOrder || 0),
      0
    );
    const newReview: GuestReview = {
      ...data,
      name: cleanName,
      tripTag: cleanTag,
      quote: cleanQuote,
      id: `grev-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 5)}`,
      sortOrder: maxSort + 1,
      createdAt: new Date().toLocaleDateString('en-GB', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      }),
      updatedAt: new Date().toISOString(),
    };
    setGuestReviews((prev) => deduplicateGuestReviews([...prev, newReview]));
    return newReview;
  };

  const updateGuestReview = (id: string, updates: Partial<GuestReview>) => {
    const nowIso = new Date().toISOString();
    setGuestReviews((prev) =>
      deduplicateGuestReviews(
        prev.map((r) => (r.id === id ? { ...r, ...updates, updatedAt: nowIso } : r))
      )
    );
  };

  const deleteGuestReview = (id: string) => {
    recordLocalTombstone('guestReviews', id);
    setGuestReviews((prev) =>
      prev
        .filter((r) => r.id !== id)
        .map((r, idx) => ({ ...r, sortOrder: idx + 1 }))
    );
  };

  const toggleGuestReviewInPdf = (id: string) => {
    const nowIso = new Date().toISOString();
    setGuestReviews((prev) =>
      prev.map((r) =>
        r.id === id ? { ...r, showInPdf: !r.showInPdf, updatedAt: nowIso } : r
      )
    );
  };

  const moveGuestReview = (id: string, direction: 'up' | 'down') => {
    const nowIso = new Date().toISOString();
    setGuestReviews((prev) => {
      const ordered = prev
        .slice()
        .sort((a, b) => (a.sortOrder ?? 999) - (b.sortOrder ?? 999));
      const idx = ordered.findIndex((r) => r.id === id);
      if (idx === -1) return prev;
      const swapIdx = direction === 'up' ? idx - 1 : idx + 1;
      if (swapIdx < 0 || swapIdx >= ordered.length) return prev;
      const copy = ordered.slice();
      const temp = copy[idx];
      copy[idx] = copy[swapIdx];
      copy[swapIdx] = temp;
      return copy.map((r, i) => ({ ...r, sortOrder: i + 1, updatedAt: nowIso }));
    });
  };

  const resetDefaultGuestReviews = () => {
    setGuestReviews(DEFAULT_SKYRA_GUEST_REVIEWS);
  };

  useSyncedCollection(
    'guestReviews',
    STORAGE_KEY_GUEST_REVIEWS,
    guestReviews,
    setGuestReviews,
    deduplicateGuestReviews
  );

  // Master PDF Cover Photos (Guaranteed 48-Destination Backfill + Primary Sync)
  const loadDeletedSeedCoverIds = (): string[] => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY_PDF_COVERS_DELETED_IDS);
      if (!raw) return [];
      const arr = JSON.parse(raw);
      return Array.isArray(arr) ? arr.map(String) : [];
    } catch {
      return [];
    }
  };

  const saveDeletedSeedCoverIds = (ids: string[]) => {
    try {
      localStorage.setItem(STORAGE_KEY_PDF_COVERS_DELETED_IDS, JSON.stringify(ids));
    } catch {
      // ignore storage errors
    }
  };

  const [pdfCoverPhotos, setPdfCoverPhotos] = useState<PdfCoverPhoto[]>(() => {
    const deletedIds = loadDeletedSeedCoverIds();
    try {
      const stored =
        localStorage.getItem(STORAGE_KEY_PDF_COVER_PHOTOS) ??
        localStorage.getItem(STORAGE_KEY_LEGACY_PDF_COVER_PHOTOS);
      const alreadySeeded = localStorage.getItem(STORAGE_KEY_PDF_COVERS_CRM_SEEDED) === '1';
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed)) {
          const merged = mergeWithInitialPdfCoverPhotos(parsed, deletedIds);
          if (!alreadySeeded || parsed.length === 0 || merged.length > parsed.length) {
            localStorage.setItem(STORAGE_KEY_PDF_COVERS_CRM_SEEDED, '1');
            return merged;
          }
          return merged;
        }
      }
      localStorage.setItem(STORAGE_KEY_PDF_COVERS_CRM_SEEDED, '1');
    } catch (e) {
      console.error('Failed to load PDF cover photos:', e);
    }
    return INITIAL_CRM_PDF_COVER_PHOTOS.filter((p) => !deletedIds.includes(p.id));
  });

  const syncMasterDestinationCoverUrl = (destinationName: string, coverUrl?: string) => {
    const cleanUrl = String(coverUrl || '').trim();
    if (!cleanUrl || !destinationName.trim()) return;
    const nowIso = new Date().toISOString();
    setMasterDestinations((prev) => {
      const matched = findMasterDestinationMatch(destinationName, prev);
      if (
        !matched ||
        ((matched.imageUrl || '').trim() === cleanUrl &&
          (matched.coverImageUrl || '').trim() === cleanUrl)
      ) {
        return prev;
      }
      return prev.map((d) =>
        d.id === matched.id
          ? { ...d, imageUrl: cleanUrl, coverImageUrl: cleanUrl, updatedAt: nowIso }
          : d
      );
    });
  };

  function syncPdfCoverFromDestination(destinationName: string, coverUrl: string) {
    const cleanDest = cleanDestinationName(destinationName);
    const canonDest = canonicalDestinationKey(cleanDest);
    const cleanUrl = String(coverUrl || '').trim();
    if (!canonDest || !cleanUrl) return;
    const nowIso = new Date().toISOString();
    setPdfCoverPhotos((prev) => {
      const existingIdx = prev.findIndex(
        (p) =>
          canonicalDestinationKey(p.destination) === canonDest &&
          p.imageDataUrl.trim() === cleanUrl
      );
      const cleared = prev.map((p) =>
        canonicalDestinationKey(p.destination) === canonDest
          ? { ...p, isDefaultCover: false, isPrimary: false, updatedAt: nowIso }
          : p
      );
      if (existingIdx !== -1) {
        return cleared.map((p, idx) =>
          idx === existingIdx
            ? { ...p, isDefaultCover: true, isPrimary: true, updatedAt: nowIso }
            : p
        );
      }
      const newEntry: PdfCoverPhoto = {
        id: `pcp-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
        destination: cleanDest,
        title: `${cleanDest} Custom Cover`,
        imageDataUrl: cleanUrl,
        isDefaultCover: true,
        isPrimary: true,
        createdAt: new Date().toLocaleDateString('en-GB', {
          day: '2-digit',
          month: 'short',
          year: 'numeric',
        }),
        updatedAt: nowIso,
      };
      return [newEntry, ...cleared];
    });
  }

  // Keep every sightseeing item's exact destinationImageUrl synced with masterDestinations & pdfCoverPhotos
  useEffect(() => {
    setMasterSightseeing((prev) => {
      const next = syncMasterSightseeingDestinationImages(
        prev,
        masterDestinations,
        pdfCoverPhotos
      );
      const changed = next.some(
        (item, idx) =>
          item.destinationImageUrl !== prev[idx]?.destinationImageUrl ||
          item.imageUrl !== prev[idx]?.imageUrl
      );
      return changed ? next : prev;
    });
  }, [masterDestinations, pdfCoverPhotos]);

  const addPdfCoverPhoto = (
    data: Omit<PdfCoverPhoto, 'id' | 'createdAt'>
  ): PdfCoverPhoto => {
    const destCanon = canonicalDestinationKey(data.destination || '');
    const isPrim = Boolean(data.isDefaultCover || data.isPrimary);
    const newItem: PdfCoverPhoto = {
      ...data,
      destination: data.destination.trim(),
      title: data.title.trim() || (data.destination.trim() + ' Cover'),
      isDefaultCover: isPrim,
      isPrimary: isPrim,
      id: `pcp-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
      createdAt: new Date().toLocaleDateString('en-GB', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      }),
      updatedAt: new Date().toISOString(),
    };
    setPdfCoverPhotos((prev) => {
      const base = isPrim
        ? prev.map((p) =>
            canonicalDestinationKey(p.destination) === destCanon
              ? { ...p, isDefaultCover: false, isPrimary: false }
              : p
          )
        : prev;
      return [newItem, ...base];
    });
    if (isPrim) {
      syncMasterDestinationCoverUrl(newItem.destination, newItem.imageDataUrl);
    }
    return newItem;
  };

  const updatePdfCoverPhoto = (id: string, updates: Partial<PdfCoverPhoto>) => {
    let targetAfter: PdfCoverPhoto | undefined;
    const promoting = updates.isDefaultCover === true || updates.isPrimary === true;
    const nowIso = new Date().toISOString();
    const normalizedUpdates: Partial<PdfCoverPhoto> = {
      ...updates,
      updatedAt: nowIso,
      ...(updates.isDefaultCover !== undefined || updates.isPrimary !== undefined
        ? {
            isDefaultCover: Boolean(updates.isDefaultCover ?? updates.isPrimary),
            isPrimary: Boolean(updates.isPrimary ?? updates.isDefaultCover),
          }
        : {}),
    };
    setPdfCoverPhotos((prev) => {
      const target = prev.find((p) => p.id === id);
      const nextDestCanon = canonicalDestinationKey(
        updates.destination || target?.destination || ''
      );
      return prev.map((p) => {
        if (p.id === id) {
          targetAfter = { ...p, ...normalizedUpdates };
          return targetAfter;
        }
        if (promoting && canonicalDestinationKey(p.destination) === nextDestCanon) {
          return { ...p, isDefaultCover: false, isPrimary: false, updatedAt: nowIso };
        }
        return p;
      });
    });
    if (
      targetAfter &&
      (promoting ||
        ((targetAfter.isDefaultCover || targetAfter.isPrimary) &&
          updates.imageDataUrl !== undefined))
    ) {
      syncMasterDestinationCoverUrl(targetAfter.destination, targetAfter.imageDataUrl);
    }
  };

  const deletePdfCoverPhoto = (id: string) => {
    recordLocalTombstone('pdfCoverPhotos', id);
    if (String(id).startsWith('pcp-crm-')) {
      const existing = loadDeletedSeedCoverIds();
      if (!existing.includes(id)) {
        saveDeletedSeedCoverIds([...existing, id]);
      }
    }
    const nowIso = new Date().toISOString();
    setPdfCoverPhotos((prev) => {
      const target = prev.find((p) => p.id === id);
      const remaining = prev.filter((p) => p.id !== id);
      if (target?.isDefaultCover || target?.isPrimary) {
        const destCanon = canonicalDestinationKey(target.destination);
        const fallbackIdx = remaining.findIndex(
          (p) => canonicalDestinationKey(p.destination) === destCanon
        );
        if (fallbackIdx !== -1) {
          const promoted = {
            ...remaining[fallbackIdx],
            isDefaultCover: true,
            isPrimary: true,
            updatedAt: nowIso,
          };
          syncMasterDestinationCoverUrl(promoted.destination, promoted.imageDataUrl);
          return remaining.map((p, idx) => (idx === fallbackIdx ? promoted : p));
        }
      }
      return remaining;
    });
  };

  const setDefaultPdfCoverPhoto = (id: string) => {
    const target = pdfCoverPhotos.find((p) => p.id === id);
    if (!target) return;
    const destCanon = canonicalDestinationKey(target.destination);
    const nowIso = new Date().toISOString();
    setPdfCoverPhotos((prev) =>
      prev.map((p) =>
        canonicalDestinationKey(p.destination) === destCanon
          ? {
              ...p,
              isDefaultCover: p.id === id,
              isPrimary: p.id === id,
              updatedAt: nowIso,
            }
          : p
      )
    );
    syncMasterDestinationCoverUrl(target.destination, target.imageDataUrl);
  };

  const resetDestinationCoverPhoto = (destinationName: string): boolean => {
    const destCanon = canonicalDestinationKey(destinationName);
    if (!destCanon) return false;
    const seedMatch = INITIAL_CRM_PDF_COVER_PHOTOS.find(
      (p) => canonicalDestinationKey(p.destination) === destCanon
    );
    if (!seedMatch) return false;
    const existingDeleted = loadDeletedSeedCoverIds();
    if (existingDeleted.includes(seedMatch.id)) {
      saveDeletedSeedCoverIds(existingDeleted.filter((dId) => dId !== seedMatch.id));
    }
    const nowIso = new Date().toISOString();
    setPdfCoverPhotos((prev) => {
      const cleared = prev.map((p) =>
        canonicalDestinationKey(p.destination) === destCanon
          ? { ...p, isDefaultCover: false, isPrimary: false, updatedAt: nowIso }
          : p
      );
      const existingIdx = cleared.findIndex(
        (p) =>
          p.id === seedMatch.id ||
          (canonicalDestinationKey(p.destination) === destCanon &&
            p.imageDataUrl.trim().toLowerCase() === seedMatch.imageDataUrl.toLowerCase())
      );
      if (existingIdx !== -1) {
        return cleared.map((p, idx) =>
          idx === existingIdx
            ? {
                ...p,
                imageDataUrl: seedMatch.imageDataUrl,
                isDefaultCover: true,
                isPrimary: true,
                updatedAt: nowIso,
              }
            : p
        );
      }
      return [{ ...seedMatch, updatedAt: nowIso }, ...cleared];
    });
    syncMasterDestinationCoverUrl(seedMatch.destination, seedMatch.imageDataUrl);
    return true;
  };

  const getCoverPhotosForDestination = (destination: string): PdfCoverPhoto[] => {
    const targetCanon = canonicalDestinationKey(destination || '');
    if (!targetCanon) return [];
    const matchedMaster = findMasterDestinationMatch(destination || '', masterDestinations);
    const masterCanon = matchedMaster ? canonicalDestinationKey(matchedMaster.name) : '';
    return pdfCoverPhotos.filter((photo) => {
      const pCanon = canonicalDestinationKey(photo.destination || '');
      if (!pCanon) return false;
      return (
        pCanon === targetCanon ||
        (masterCanon && pCanon === masterCanon) ||
        targetCanon.includes(pCanon) ||
        pCanon.includes(targetCanon)
      );
    });
  };

  const getCoverPhotoForDestination = (
    destination: string
  ): PdfCoverPhoto | undefined => {
    const matches = getCoverPhotosForDestination(destination);
    if (matches.length === 0) return undefined;
    const primary = matches.find((p) => p.isPrimary || p.isDefaultCover);
    return primary || matches[0];
  };

  useSyncedCollection(
    'pdfCoverPhotos',
    STORAGE_KEY_PDF_COVER_PHOTOS,
    pdfCoverPhotos,
    setPdfCoverPhotos
  );

  // Company Profile
  const [companyProfile, setCompanyProfile] = useState<CompanyProfile>(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY_COMPANY_PROFILE);
      if (stored) {
        const parsed = JSON.parse(stored);
        if (
          !parsed?.name ||
          /^(travel crm|honeybee|hbt)/i.test(parsed.name.trim())
        ) {
          parsed.name = 'Skyra Holidays';
        }
        if (!parsed?.tagline || !parsed.tagline.trim()) {
          parsed.tagline = 'Fly Beyond Limits';
        }
        if (!parsed?.logoUrl || !parsed.logoUrl.trim()) {
          parsed.logoUrl = '/skyra-logo-header.webp';
        }
        if (!parsed?.faviconUrl || !parsed.faviconUrl.trim()) {
          parsed.faviconUrl = '/skyra-logo-header.webp';
        }
        if (
          !parsed?.phone ||
          parsed.phone === '8660123608'
        ) {
          parsed.phone = '9148306006';
        }
        if (
          !parsed?.email ||
          parsed.email === 'info@travelcrm.in' ||
          parsed.email === 'info@skyraholidays.com'
        ) {
          parsed.email = 'skyraholidays.travel@gmail.com';
        }
        if (
          !parsed?.address ||
          parsed.address.includes('Bharathi Enclave')
        ) {
          parsed.address = 'No 200, 4th Block, Ramakrishna Nagar, Bengaluru, Karnataka 560096';
        }
        if (
          !parsed?.subscription?.plan ||
          /dolphin|annual enterprise|cloudelixir/i.test(parsed.subscription.plan)
        ) {
          parsed.subscription = {
            ...parsed.subscription,
            plan: 'Skyra Holidays Enterprise Plan',
          };
        }
        return {
          ...initialCompanyProfile,
          ...parsed,
          subscription: {
            ...initialCompanyProfile.subscription,
            ...(parsed.subscription || {}),
          },
          bankDetails: {
            ...initialCompanyProfile.bankDetails,
            ...(parsed.bankDetails || {}),
          },
          upiDetails: {
            ...initialCompanyProfile.upiDetails,
            ...(parsed.upiDetails || {}),
          },
          socialMedia: {
            ...initialCompanyProfile.socialMedia,
            ...(parsed.socialMedia || {}),
          },
        };
      }
    } catch (e) {
      console.error('Failed to load company profile:', e);
    }
    return initialCompanyProfile;
  });

  const updateCompanyProfile = (updates: Partial<CompanyProfile>) => {
    setCompanyProfile((prev) => ({
      ...prev,
      ...updates,
      updatedAt: new Date().toISOString(),
    }));
  };

  useSyncedSingleton(
    'companyProfile',
    STORAGE_KEY_COMPANY_PROFILE,
    companyProfile,
    setCompanyProfile
  );

  useEffect(() => {
    if (typeof document === 'undefined') return;
    const iconHref = companyProfile.faviconUrl || '/skyra-logo-header.webp';
    const link = document.querySelector("link[rel~='icon']") as HTMLLinkElement | null;
    if (link && link.getAttribute('href') !== iconHref) {
      link.href = iconHref;
    }
  }, [companyProfile.faviconUrl]);

  const [bookingReminders, setBookingReminders] = useState<BookingReminder[]>(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY_REMINDERS);
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch (e) {
      console.error('Failed to load reminders from localStorage:', e);
    }
    return initialBookingReminders;
  });

  const [quotationTemplates, setQuotationTemplates] = useState<QuotationTemplate[]>(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY_TEMPLATES);
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed)) {
          return parsed;
        }
      }
    } catch (e) {
      console.error('Failed to load quotation templates from localStorage:', e);
    }
    return initialQuotationTemplates;
  });

  const [bookings, setBookings] = useState<Booking[]>(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY_BOOKINGS);
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch (e) {
      console.error('Failed to load bookings from localStorage:', e);
    }
    return defaultMockBookings;
  });

  useSyncedCollection('bookings', STORAGE_KEY_BOOKINGS, bookings, setBookings);

  const addBooking = (
    data: Omit<Booking, 'id' | 'bookingCode' | 'createdAt'>
  ): Booking => {
    const nextSeq = bookings.length + 1;
    const now = new Date();
    const createdDateStr = now.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
    const bookingMonth = now.toLocaleDateString('en-GB', { month: 'short', year: 'numeric' });

    let travelMonth = data.travelMonth;
    if (!travelMonth && data.travelDate) {
      const tDate = new Date(data.travelDate);
      if (!isNaN(tDate.getTime())) {
        travelMonth = tDate.toLocaleDateString('en-GB', { month: 'short', year: 'numeric' });
      }
    }

    const newBooking: Booking = {
      ...data,
      id: `bk-${Date.now().toString(36)}`,
      bookingCode: `BK${String(nextSeq).padStart(6, '0')}`,
      bookingMonth: data.bookingMonth || bookingMonth,
      travelMonth: travelMonth || bookingMonth,
      createdAt: createdDateStr,
    };

    setBookings((prev) => [newBooking, ...prev]);

    // Live cross-module sync: Create or update Customer record
    if (data.customerName) {
      setCustomers((prevCusts) => {
        const existing = prevCusts.find(
          (c) =>
            (data.customerCode && c.customerCode === data.customerCode) ||
            c.name.toLowerCase() === data.customerName.toLowerCase() ||
            (data.customerPhone && c.phone && c.phone.replace(/\s+/g, '') === data.customerPhone.replace(/\s+/g, ''))
        );
        if (existing) {
          return prevCusts.map((c) =>
            c.id === existing.id
              ? {
                  ...c,
                  bookingsCount: (c.bookingsCount || 0) + 1,
                  totalSpent: (c.totalSpent || 0) + (data.totalPayable || data.customerAmount || 0),
                  totalPaid: (c.totalPaid || 0) + (data.paidAmount || 0),
                }
              : c
          );
        } else {
          const nextCustSeq = 35 + prevCusts.length;
          const newCustomer: Customer = {
            id: `cust-${Date.now().toString(36)}`,
            customerCode: data.customerCode || `C${String(nextCustSeq).padStart(6, '0')}`,
            name: data.customerName,
            phone: data.customerPhone || '+91 98450 00000',
            email: `${data.customerName.toLowerCase().replace(/\s+/g, '')}@example.com`,
            type: 'Individual',
            tier: 'Silver',
            state: data.destination?.split(',')[0] || 'Karnataka',
            status: 'Active',
            bookingsCount: 1,
            totalSpent: data.totalPayable || data.customerAmount || 0,
            totalPaid: data.paidAmount || 0,
            createdAt: createdDateStr,
          };
          return [newCustomer, ...prevCusts];
        }
      });
    }

    // Live cross-module sync: Update linked lead status if booking originated from a lead
    if (data.leadId) {
      setLeads((prev) =>
        prev.map((l) =>
          l.id === data.leadId || l.leadId === data.leadId
            ? { ...l, stage: 'Won / Booked', status: 'Converted' }
            : l
        )
      );
    }

    return newBooking;
  };

  const updateBooking = (id: string, updates: Partial<Booking>) => {
    const nowIso = new Date().toISOString();
    setBookings((prev) =>
      prev.map((b) => (b.id === id ? { ...b, ...updates, updatedAt: nowIso } : b))
    );
  };

  const deleteBooking = (id: string) => {
    recordLocalTombstone('bookings', id);
    setBookings((prev) => prev.filter((b) => b.id !== id));
  };

  const addBookingReminder = (reminder: Omit<BookingReminder, 'id'>): BookingReminder => {
    const nowIso = new Date().toISOString();
    const newReminder: BookingReminder = {
      ...reminder,
      id: `rem-${Date.now().toString(36)}`,
      createdAt: reminder.createdAt || nowIso,
      updatedAt: nowIso,
    };
    setBookingReminders((prev) => [newReminder, ...prev]);
    return newReminder;
  };

  const updateBookingReminderStatus = (id: string, status: BookingReminder['status']) => {
    const nowIso = new Date().toISOString();
    setBookingReminders((prev) =>
      prev.map((r) =>
        r.id === id
          ? {
              ...r,
              status,
              updatedAt: nowIso,
              ...(status === 'sent' ? { sentAt: nowIso } : {}),
              ...(status === 'completed' ? { completedAt: nowIso } : {}),
            }
          : r
      )
    );
  };

  const updateBookingReminder = (id: string, updates: Partial<BookingReminder>) => {
    const nowIso = new Date().toISOString();
    setBookingReminders((prev) =>
      prev.map((r) => (r.id === id ? { ...r, ...updates, updatedAt: nowIso } : r))
    );
  };

  const deleteBookingReminder = (id: string) => {
    recordLocalTombstone('bookingReminders', id);
    setBookingReminders((prev) => prev.filter((r) => r.id !== id));
  };

  const addQuotationTemplate = (
    data: Omit<QuotationTemplate, 'id' | 'createdAt' | 'usageCount'>
  ): QuotationTemplate => {
    const newTemplate: QuotationTemplate = {
      ...data,
      id: `tmpl-${Date.now().toString(36)}`,
      usageCount: 0,
      createdAt: new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }),
      updatedAt: new Date().toISOString(),
    };
    setQuotationTemplates((prev) => [newTemplate, ...prev]);
    return newTemplate;
  };

  const getQuotationTemplateById = (id: string): QuotationTemplate | undefined => {
    return quotationTemplates.find((t) => t.id === id);
  };

  const saveQuotationAsTemplate = (
    quotationId: string,
    customTitle?: string
  ): QuotationTemplate | undefined => {
    const quotation = quotations.find(
      (q) =>
        q.id === quotationId ||
        q.quotationNumber.toLowerCase() === quotationId.toLowerCase()
    );
    if (!quotation) return undefined;
    const payload = buildTemplatePayloadFromQuotation(
      quotation,
      authUser?.name || currentAgent?.name || 'Harish',
      customTitle
    );
    return addQuotationTemplate(payload);
  };

  const updateQuotationTemplate = (id: string, updates: Partial<QuotationTemplate>) => {
    const nowIso = new Date().toISOString();
    setQuotationTemplates((prev) =>
      prev.map((t) => (t.id === id ? { ...t, ...updates, updatedAt: nowIso } : t))
    );
  };

  const deleteQuotationTemplate = (id: string) => {
    recordLocalTombstone('quotationTemplates', id);
    setQuotationTemplates((prev) => prev.filter((t) => t.id !== id));
  };

  const toggleTemplateStatus = (id: string) => {
    const nowIso = new Date().toISOString();
    setQuotationTemplates((prev) =>
      prev.map((t) =>
        t.id === id
          ? {
              ...t,
              status: t.status === 'Active' ? 'Inactive' : 'Active',
              updatedAt: nowIso,
            }
          : t
      )
    );
  };

  const incrementTemplateUsage = (id: string) => {
    const nowIso = new Date().toISOString();
    setQuotationTemplates((prev) =>
      prev.map((t) =>
        t.id === id
          ? { ...t, usageCount: (t.usageCount || 0) + 1, updatedAt: nowIso }
          : t
      )
    );
  };

  useSyncedCollection(
    'quotationTemplates',
    STORAGE_KEY_TEMPLATES,
    quotationTemplates,
    setQuotationTemplates
  );

  useSyncedCollection(
    'bookingReminders',
    STORAGE_KEY_REMINDERS,
    bookingReminders,
    setBookingReminders
  );

  useSyncedCollection('quotations', STORAGE_KEY_QUOTATIONS, quotations, setQuotations);

  useSyncedCollection('clients', STORAGE_KEY_CLIENTS, clients, setClients);

  useSyncedCollection('leads', STORAGE_KEY_LEADS, leads, setLeads);

  const getQuotationById = (id: string): Quotation | undefined => {
    return quotations.find((q) => q.id === id || q.quotationNumber.toLowerCase() === id.toLowerCase());
  };

  const addQuotation = (
    data: Omit<Quotation, 'id' | 'quotationNumber' | 'createdAt' | 'updatedAt' | 'version'> & { version?: number | string }
  ): Quotation => {
    const nextNum = quotations.length + 1;
    const now = new Date().toISOString();
    const newQuotation: Quotation = {
      ...data,
      id: `tcr-q-${Date.now().toString(36)}`,
      quotationNumber: `QT-${new Date().getFullYear()}-${String(nextNum).padStart(3, '0')}`,
      version: data.version || 1,
      createdAt: now,
      updatedAt: now,
    };

    setQuotations((prev) => [newQuotation, ...prev]);

    // Live Cross-Module Sync: update linked lead
    const targetLeadId = data.leadId;
    const clientName = data.client?.name;
    const grandTotal = data.pricing?.totalAmount;

    if (targetLeadId || clientName) {
      const nowIso = new Date().toISOString();
      setLeads((prev) =>
        prev.map((l) => {
          if (
            (targetLeadId && (l.id === targetLeadId || l.leadId === targetLeadId)) ||
            (clientName && l.name.toLowerCase() === clientName.toLowerCase())
          ) {
            return {
              ...l,
              budget: grandTotal || l.budget,
              quotationNumber: newQuotation.quotationNumber,
              quotationStatus: 'sent',
              stage: 'Proposal Sent',
              weblink: `https://quotation.travelcrm.in/view/${newQuotation.id}`,
              updatedAt: nowIso,
            };
          }
          return l;
        })
      );
    }

    return newQuotation;
  };

  const updateQuotation = (id: string, updates: Partial<Quotation>) => {
    let targetLeadId: string | undefined = updates.leadId;
    let grandTotal: number | undefined = updates.pricing?.totalAmount;
    let clientName = updates.client?.name;
    let versionVal = updates.version;

    setQuotations((prev) =>
      prev.map((q) => {
        if (q.id === id) {
          if (!targetLeadId) targetLeadId = q.leadId;
          if (!grandTotal && q.pricing) grandTotal = q.pricing.totalAmount;
          if (!clientName && q.client) clientName = q.client.name;
          if (!versionVal) versionVal = q.version;

          return {
            ...q,
            ...updates,
            updatedAt: new Date().toISOString(),
          };
        }
        return q;
      })
    );

    // Live Cross-Module Sync: update linked lead on quotation update
    if (targetLeadId || clientName) {
      const nowIso = new Date().toISOString();
      setLeads((prev) =>
        prev.map((l) => {
          if (
            (targetLeadId && (l.id === targetLeadId || l.leadId === targetLeadId)) ||
            (clientName && l.name.toLowerCase() === clientName.toLowerCase())
          ) {
            return {
              ...l,
              ...(grandTotal ? { budget: grandTotal } : {}),
              stage: 'Proposal Sent',
              weblink: `https://quotation.travelcrm.in/view/${id}`,
              updatedAt: nowIso,
            };
          }
          return l;
        })
      );
    }
  };

  const deleteQuotation = (id: string) => {
    recordLocalTombstone('quotations', id);
    setQuotations((prev) => prev.filter((q) => q.id !== id));
  };

  const duplicateQuotation = (id: string): Quotation | undefined => {
    const existing = quotations.find((q) => q.id === id);
    if (!existing) return undefined;

    const nextNum = quotations.length + 101;
    const now = new Date().toISOString();
    const duplicated: Quotation = {
      ...existing,
      id: `hb-q-${Date.now().toString(36)}`,
      quotationNumber: `QT-${new Date().getFullYear()}-${String(nextNum).padStart(3, '0')}`,
      title: `${existing.title} (Copy)`,
      status: 'draft',
      version: 1,
      createdAt: now,
      updatedAt: now,
    };

    setQuotations((prev) => [duplicated, ...prev]);
    return duplicated;
  };

  const updateQuotationStatus = (id: string, status: QuotationStatus) => {
    updateQuotation(id, { status });
  };

  const addClient = (data: Omit<Client, 'id' | 'createdAt'>): Client => {
    const nowIso = new Date().toISOString();
    const newClient: Client = {
      ...data,
      id: `cli-${Date.now().toString(36)}`,
      createdAt: nowIso,
      updatedAt: nowIso,
    };
    setClients((prev) => [newClient, ...prev]);
    return newClient;
  };

  const [leadLogs, setLeadLogs] = useState<LeadLog[]>(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY_LEAD_LOGS);
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed)) {
          return parsed;
        }
      }
    } catch (e) {
      console.error('Failed to load lead logs:', e);
    }
    return [];
  });

  const addLeadLog = (logData: Omit<LeadLog, 'id' | 'timestamp'>): LeadLog => {
    const newLog: LeadLog = {
      ...logData,
      id: `log-${Date.now().toString(36)}-${Math.random().toString(36).substring(2, 6)}`,
      timestamp: new Date().toISOString(),
    };
    setLeadLogs((prev) => [newLog, ...prev]);
    return newLog;
  };

  const clearLeadLogs = () => {
    setLeadLogs([]);
  };

  useSyncedCollection('leadLogs', STORAGE_KEY_LEAD_LOGS, leadLogs, setLeadLogs);

  const addLead = (data: Omit<Lead, 'id' | 'leadId' | 'createdAt'>): Lead => {
    const nextNum = leads.length + 1;
    const now = new Date().toISOString();
    const newLead: Lead = {
      ...data,
      id: `ld-${Date.now().toString(36)}`,
      leadId: `TCR${String(nextNum).padStart(7, '0')}`,
      createdAt: now,
      updatedAt: now,
    };
    setLeads((prev) => [newLead, ...prev]);

    // Automatically record lead activity log
    addLeadLog({
      leadId: newLead.leadId,
      leadName: newLead.name,
      stage: newLead.stage || newLead.status || 'New Lead',
      actionText: `Lead created for ${newLead.destination || 'trip'} with ${newLead.adults || 2} adults`,
      createdBy: newLead.assignee || 'Venkay',
    });

    return newLead;
  };

  const updateLead = (id: string, updates: Partial<Lead>) => {
    const nowIso = new Date().toISOString();
    setLeads((prev) => {
      const existing = prev.find((l) => l.id === id);
      if (existing) {
        const actionDesc = updates.stage
          ? `Stage updated to ${updates.stage}`
          : updates.status
          ? `Status changed to ${updates.status}`
          : updates.destination
          ? `Destination updated to ${updates.destination}`
          : `Lead details updated`;

        addLeadLog({
          leadId: existing.leadId,
          leadName: updates.name || existing.name,
          stage: updates.stage || existing.stage || 'Updated',
          actionText: actionDesc,
          createdBy: existing.assignee || 'Venkay',
        });
      }
      return prev.map((l) => (l.id === id ? { ...l, ...updates, updatedAt: nowIso } : l));
    });
  };

  const deleteLead = (id: string) => {
    recordLocalTombstone('leads', id);
    setLeads((prev) => prev.filter((l) => l.id !== id));
  };

  // Staff Users State
  const [staffUsers, setStaffUsers] = useState<CompanyStaffUser[]>(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY_STAFF_USERS);
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed;
        }
      }
    } catch (e) {
      console.error('Failed to load staff users:', e);
    }
    return initialStaffUsers;
  });

  useSyncedCollection('staffUsers', STORAGE_KEY_STAFF_USERS, staffUsers, setStaffUsers);

  // Permission Templates State
  const [permissionTemplates, setPermissionTemplates] = useState<PermissionTemplate[]>(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY_PERMISSION_TEMPLATES);
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed;
        }
      }
    } catch (e) {
      console.error('Failed to load permission templates:', e);
    }
    return initialPermissionTemplates;
  });

  useSyncedCollection(
    'permissionTemplates',
    STORAGE_KEY_PERMISSION_TEMPLATES,
    permissionTemplates,
    setPermissionTemplates
  );

  const [syncStatus, setSyncStatus] = useState<CrmSyncState>(() => crmCloudSync.getState());

  useEffect(() => {
    const unsubscribe = crmCloudSync.subscribeState(setSyncStatus);
    crmCloudSync.start(SYNC_STORAGE_KEY_MAP);
    return unsubscribe;
  }, []);

  const triggerManualSync = async () => {
    await crmCloudSync.triggerManualSync();
  };

  const addStaffUser = (
    user: Omit<CompanyStaffUser, 'id' | 'idNumber' | 'createdAt' | 'lastLogin' | 'pagesGranted'> &
      Partial<CompanyStaffUser>
  ) => {
    const nextIdNumber = Math.max(...staffUsers.map((u) => u.idNumber || 0), 0) + 1;
    const newUser: CompanyStaffUser = {
      id: `usr-${Date.now()}`,
      idNumber: nextIdNumber,
      username: user.username,
      name: user.name,
      email: user.email,
      phone: user.phone,
      role: user.role,
      status: user.status || 'Active',
      lastLogin: 'Never',
      createdAt: new Date().toLocaleDateString('en-GB', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      }),
      updatedAt: new Date().toISOString(),
      pagesGranted: user.pagesGranted || 74,
      permissionTemplate: user.permissionTemplate || 'Basic access only',
    };
    setStaffUsers((prev) => [newUser, ...prev]);
  };

  const updateStaffUser = (id: string, updates: Partial<CompanyStaffUser>) => {
    const nowIso = new Date().toISOString();
    setStaffUsers((prev) =>
      prev.map((u) => (u.id === id ? { ...u, ...updates, updatedAt: nowIso } : u))
    );
  };

  const toggleStaffStatus = (id: string) => {
    const nowIso = new Date().toISOString();
    setStaffUsers((prev) =>
      prev.map((u) =>
        u.id === id
          ? { ...u, status: u.status === 'Active' ? 'Inactive' : 'Active', updatedAt: nowIso }
          : u
      )
    );
  };

  const resetStaffPassword = (id: string) => {
    console.log(`Password reset for staff user ${id}`);
  };

  const updateUserPagesGranted = (id: string, pages: number) => {
    const nowIso = new Date().toISOString();
    setStaffUsers((prev) =>
      prev.map((u) => (u.id === id ? { ...u, pagesGranted: pages, updatedAt: nowIso } : u))
    );
  };

  const bulkUpdateUserPermissions = (userIds: string[], pages: number) => {
    const nowIso = new Date().toISOString();
    setStaffUsers((prev) =>
      prev.map((u) =>
        userIds.includes(u.id) ? { ...u, pagesGranted: pages, updatedAt: nowIso } : u
      )
    );
  };

  const addPermissionTemplate = (
    tpl: Omit<PermissionTemplate, 'id' | 'updatedAt'> & { id?: string }
  ): PermissionTemplate => {
    const newTpl: PermissionTemplate = {
      id: tpl.id || `tpl-${Date.now()}`,
      name: tpl.name,
      description: tpl.description,
      pagesCount: tpl.pagesCount,
      creator: tpl.creator || 'Harish',
      updatedAt: new Date().toLocaleDateString('en-GB', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      }),
      isDefault: tpl.isDefault,
      permissions: tpl.permissions,
    };
    setPermissionTemplates((prev) => [
      newTpl,
      ...(tpl.isDefault ? prev.map((p) => ({ ...p, isDefault: false })) : prev),
    ]);
    return newTpl;
  };

  const updatePermissionTemplate = (id: string, updates: Partial<PermissionTemplate>) => {
    setPermissionTemplates((prev) =>
      prev.map((t) =>
        t.id === id
          ? {
              ...t,
              ...updates,
              updatedAt: new Date().toLocaleDateString('en-GB', {
                day: '2-digit',
                month: 'short',
                year: 'numeric',
              }),
            }
          : updates.isDefault
          ? { ...t, isDefault: false }
          : t
      )
    );
  };

  const deletePermissionTemplate = (id: string) => {
    recordLocalTombstone('permissionTemplates', id);
    setPermissionTemplates((prev) => prev.filter((t) => t.id !== id));
  };

  const wipeAllCrmData = () => {
    setQuotations([]);
    setClients([]);
    setLeads([]);
    setNotifications([]);
    setBookingReminders([]);
    setLeadReminders([]);
    setQuotationTemplates([]);
    setBookings([]);
    setConversations([]);
    setCustomers([]);
    setVendors([]);
    setMasterCities(initialMasterCities);
    setMasterDestinations(buildInitialMasterDestinationEntities(initialMasterCities));
    setMasterHotels(initialMasterHotels);
    setMasterAirlines(initialMasterAirlines);
    setMasterCruises(initialMasterCruises);
    setMasterVehicles(initialMasterVehicles);
    setMasterSightseeing(initialMasterSightseeing);
    setMasterAddonServices(initialMasterAddonServices);
    setMasterVisaTypes([]);
    setMasterTestimonials([]);
    setGuestReviews(DEFAULT_SKYRA_GUEST_REVIEWS);
    saveDeletedSeedCoverIds([]);
    try {
      window.localStorage.setItem(STORAGE_KEY_PDF_COVERS_CRM_SEEDED, '1');
    } catch {
      // ignore storage errors
    }
    setPdfCoverPhotos(INITIAL_CRM_PDF_COVER_PHOTOS);
    setLeadLogs([]);
    setStaffUsers(initialStaffUsers);
    runCleanEmptyWipeIfNeeded(true);
  };

  const resetDemoData = wipeAllCrmData;
  const resetToMockData = wipeAllCrmData;

  return (
    <QuotationContext.Provider
      value={{
        quotations,
        clients,
        leads,
        currentAgent,
        getQuotationById,
        addQuotation,
        updateQuotation,
        deleteQuotation,
        duplicateQuotation,
        updateQuotationStatus,
        addClient,
        addLead,
        updateLead,
        deleteLead,
        resetToMockData,
        resetDemoData,
        wipeAllCrmData,
        authUser,
        login,
        logout,
        sessionExpired,
        setSessionExpired,
        triggerSessionTimeout,
        theme,
        setTheme,
        userEmail,
        setUserEmail,
        notifications,
        addNotification,
        markNotificationAsRead,
        markAllNotificationsAsRead,
        deleteNotification,
        clearNotifications,
        bookingReminders,
        addBookingReminder,
        updateBookingReminderStatus,
        updateBookingReminder,
        deleteBookingReminder,
        leadReminders,
        addLeadReminder,
        updateLeadReminder,
        toggleLeadReminderComplete,
        snoozeLeadReminder,
        deleteLeadReminder,
        quotationTemplates,
        addQuotationTemplate,
        saveQuotationAsTemplate,
        getQuotationTemplateById,
        updateQuotationTemplate,
        deleteQuotationTemplate,
        toggleTemplateStatus,
        incrementTemplateUsage,
        bookings,
        addBooking,
        updateBooking,
        deleteBooking,
        conversations,
        sendChatMessage,
        markConversationAsRead,
        addConversation,
        deleteConversation,
        seedSampleConversations,
        customers,
        addCustomer,
        updateCustomer,
        deleteCustomer,
        vendors,
        addVendor,
        updateVendor,
        deleteVendor,
        masterCities,
        addCity,
        updateCity,
        deleteCity,
        addMasterCity: addCity,
        updateMasterCity: updateCity,
        deleteMasterCity: deleteCity,
        masterDestinations,
        addDestination,
        updateDestination,
        deleteDestination,
        addMasterDestination: addDestination,
        updateMasterDestination: updateDestination,
        deleteMasterDestination: deleteDestination,
        masterHotels,
        addHotel,
        updateHotel,
        deleteHotel,
        addMasterHotel: addHotel,
        updateMasterHotel: updateHotel,
        deleteMasterHotel: deleteHotel,
        masterAirlines,
        addAirline,
        updateAirline,
        deleteAirline,
        addMasterAirline: addAirline,
        updateMasterAirline: updateAirline,
        deleteMasterAirline: deleteAirline,
        masterCruises,
        addCruise,
        updateCruise,
        deleteCruise,
        addMasterCruise: addCruise,
        updateMasterCruise: updateCruise,
        deleteMasterCruise: deleteCruise,
        masterVehicles,
        addVehicle,
        updateVehicle,
        deleteVehicle,
        addMasterVehicle: addVehicle,
        updateMasterVehicle: updateVehicle,
        deleteMasterVehicle: deleteVehicle,
        masterSightseeing,
        addSightseeing,
        updateSightseeing,
        deleteSightseeing,
        addMasterSightseeing: addSightseeing,
        updateMasterSightseeing: updateSightseeing,
        deleteMasterSightseeing: deleteSightseeing,
        swapSightseeingOrder,
        masterAddonServices,
        addAddonService,
        updateAddonService,
        deleteAddonService,
        addMasterAddonService: addAddonService,
        updateMasterAddonService: updateAddonService,
        deleteMasterAddonService: deleteAddonService,
        masterVisaTypes,
        addVisaType,
        updateVisaType,
        deleteVisaType,
        masterTestimonials,
        addTestimonial,
        updateTestimonial,
        deleteTestimonial,
        guestReviews,
        addGuestReview,
        updateGuestReview,
        deleteGuestReview,
        toggleGuestReviewInPdf,
        moveGuestReview,
        resetDefaultGuestReviews,
        pdfCoverPhotos,
        addPdfCoverPhoto,
        updatePdfCoverPhoto,
        deletePdfCoverPhoto,
        setDefaultPdfCoverPhoto,
        resetDestinationCoverPhoto,
        getCoverPhotosForDestination,
        getCoverPhotoForDestination,
        companyProfile,
        updateCompanyProfile,
        leadLogs,
        addLeadLog,
        clearLeadLogs,
        staffUsers,
        addStaffUser,
        updateStaffUser,
        toggleStaffStatus,
        resetStaffPassword,
        updateUserPagesGranted,
        bulkUpdateUserPermissions,
        permissionTemplates,
        addPermissionTemplate,
        updatePermissionTemplate,
        deletePermissionTemplate,
        syncStatus,
        isCloudSyncConfigured: syncStatus.isCloudConfigured,
        triggerManualSync,
      }}
    >
      {children}
    </QuotationContext.Provider>
  );
};

export const useQuotation = (): QuotationContextType => {
  const context = useContext(QuotationContext);
  if (!context) {
    throw new Error('useQuotation must be used within a QuotationProvider');
  }
  return context;
};
