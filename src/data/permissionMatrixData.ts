export type PermissionScope = 'own' | 'team' | 'all';

export interface PermissionItem {
  id: string;
  name: string;
  path: string;
  submodule?: string;
}

export interface PermissionModule {
  id: string;
  title: string;
  section: 'CORE FUNCTIONS' | 'ADMIN FUNCTIONS';
  headerGradient: string;
  badgeBg: string;
  items: PermissionItem[];
}

export const PERMISSION_MODULES: PermissionModule[] = [
  // SECTION 1: CORE FUNCTIONS
  {
    id: 'dashboard',
    title: 'Dashboard',
    section: 'CORE FUNCTIONS',
    headerGradient: 'from-[#5B46F6] to-[#6366F1]',
    badgeBg: 'bg-[#5B46F6]',
    items: [
      { id: 'dashboard_access', name: 'Dashboard Access', path: 'company/dashboard.php' },
    ],
  },
  {
    id: 'leads',
    title: 'Lead Management',
    section: 'CORE FUNCTIONS',
    headerGradient: 'from-[#0284C7] to-[#0EA5E9]',
    badgeBg: 'bg-[#0284C7]',
    items: [
      { id: 'leads_list', name: 'List Leads', path: 'company/leads/index.php' },
      { id: 'leads_create', name: 'Create Lead', path: 'company/leads/create.php' },
      { id: 'leads_edit', name: 'Edit Lead', path: 'company/leads/edit.php' },
      { id: 'leads_view', name: 'View Lead', path: 'company/leads/view.php' },
      { id: 'leads_delete', name: 'Delete Lead', path: 'company/leads/delete.php' },
      { id: 'leads_import', name: 'Import Leads', path: 'company/leads/import.php' },
      { id: 'leads_logs', name: 'Lead Logs', path: 'company/leads/logs.php' },
      { id: 'leads_add_log', name: 'Add Lead Log', path: 'company/leads/add_log.php' },
    ],
  },
  {
    id: 'reminders',
    title: 'Reminders',
    section: 'CORE FUNCTIONS',
    headerGradient: 'from-[#059669] to-[#10B981]',
    badgeBg: 'bg-[#059669]',
    items: [
      { id: 'reminders_list', name: 'My Reminders', path: 'company/reminders/index.php' },
      { id: 'reminders_create', name: 'Create Reminder', path: 'company/reminders/create_reminder.php' },
      { id: 'reminders_notifications', name: 'Notifications', path: 'company/reminders/notifications.php' },
      { id: 'reminders_logs', name: 'Reminder Logs', path: 'company/reminders/logs.php' },
      { id: 'reminders_booking', name: 'Booking Reminders', path: 'company/reminders/booking_reminders.php' },
    ],
  },
  {
    id: 'chats',
    title: 'Chats',
    section: 'CORE FUNCTIONS',
    headerGradient: 'from-[#D97706] to-[#F59E0B]',
    badgeBg: 'bg-[#D97706]',
    items: [
      { id: 'chats_access', name: 'Chat Feature', path: 'company/chats/index.php' },
    ],
  },
  {
    id: 'master_data',
    title: 'Master Data',
    section: 'CORE FUNCTIONS',
    headerGradient: 'from-[#7C3AED] to-[#8B5CF6]',
    badgeBg: 'bg-[#7C3AED]',
    items: [
      // City
      { id: 'master_city_list', name: 'List Cities', path: 'company/masters/cities/index.php', submodule: 'City' },
      { id: 'master_city_create', name: 'Create City', path: 'company/masters/cities/create.php', submodule: 'City' },
      { id: 'master_city_edit', name: 'Edit City', path: 'company/masters/cities/edit.php', submodule: 'City' },
      { id: 'master_city_view', name: 'View City', path: 'company/masters/cities/view.php', submodule: 'City' },
      { id: 'master_city_delete', name: 'Delete City', path: 'company/masters/cities/delete.php', submodule: 'City' },

      // Destination
      { id: 'master_dest_list', name: 'List Destinations', path: 'company/masters/destinations/index.php', submodule: 'Destination' },
      { id: 'master_dest_create', name: 'Create Destination', path: 'company/masters/destinations/create.php', submodule: 'Destination' },
      { id: 'master_dest_edit', name: 'Edit Destination', path: 'company/masters/destinations/edit.php', submodule: 'Destination' },
      { id: 'master_dest_view', name: 'View Destination', path: 'company/masters/destinations/view.php', submodule: 'Destination' },
      { id: 'master_dest_delete', name: 'Delete Destination', path: 'company/masters/destinations/delete.php', submodule: 'Destination' },

      // Hotel
      { id: 'master_hotel_list', name: 'List Hotels', path: 'company/masters/hotels/index.php', submodule: 'Hotel' },
      { id: 'master_hotel_create', name: 'Create Hotel', path: 'company/masters/hotels/create.php', submodule: 'Hotel' },
      { id: 'master_hotel_edit', name: 'Edit Hotel', path: 'company/masters/hotels/edit.php', submodule: 'Hotel' },
      { id: 'master_hotel_view', name: 'View Hotel', path: 'company/masters/hotels/view.php', submodule: 'Hotel' },
      { id: 'master_hotel_delete', name: 'Delete Hotel', path: 'company/masters/hotels/delete.php', submodule: 'Hotel' },

      // Airline
      { id: 'master_airline_list', name: 'List Airlines', path: 'company/masters/airlines/index.php', submodule: 'Airline' },
      { id: 'master_airline_create', name: 'Create Airline', path: 'company/masters/airlines/create.php', submodule: 'Airline' },
      { id: 'master_airline_edit', name: 'Edit Airline', path: 'company/masters/airlines/edit.php', submodule: 'Airline' },
      { id: 'master_airline_view', name: 'View Airline', path: 'company/masters/airlines/view.php', submodule: 'Airline' },
      { id: 'master_airline_delete', name: 'Delete Airline', path: 'company/masters/airlines/delete.php', submodule: 'Airline' },

      // Cruise
      { id: 'master_cruise_list', name: 'List Cruises', path: 'company/masters/cruises/index.php', submodule: 'Cruise' },
      { id: 'master_cruise_create', name: 'Create Cruise', path: 'company/masters/cruises/create.php', submodule: 'Cruise' },
      { id: 'master_cruise_edit', name: 'Edit Cruise', path: 'company/masters/cruises/edit.php', submodule: 'Cruise' },
      { id: 'master_cruise_view', name: 'View Cruise', path: 'company/masters/cruises/view.php', submodule: 'Cruise' },
      { id: 'master_cruise_delete', name: 'Delete Cruise', path: 'company/masters/cruises/delete.php', submodule: 'Cruise' },

      // Vehicle
      { id: 'master_vehicle_list', name: 'List Vehicles', path: 'company/masters/vehicles/index.php', submodule: 'Vehicle' },
      { id: 'master_vehicle_create', name: 'Create Vehicle', path: 'company/masters/vehicles/create.php', submodule: 'Vehicle' },
      { id: 'master_vehicle_edit', name: 'Edit Vehicle', path: 'company/masters/vehicles/edit.php', submodule: 'Vehicle' },
      { id: 'master_vehicle_view', name: 'View Vehicle', path: 'company/masters/vehicles/view.php', submodule: 'Vehicle' },
      { id: 'master_vehicle_delete', name: 'Delete Vehicle', path: 'company/masters/vehicles/delete.php', submodule: 'Vehicle' },

      // Sightseeing
      { id: 'master_sightseeing_list', name: 'List Sightseeing', path: 'company/masters/sightseeing/index.php', submodule: 'Sightseeing' },
      { id: 'master_sightseeing_create', name: 'Create Sightseeing', path: 'company/masters/sightseeing/create.php', submodule: 'Sightseeing' },
      { id: 'master_sightseeing_edit', name: 'Edit Sightseeing', path: 'company/masters/sightseeing/edit.php', submodule: 'Sightseeing' },
      { id: 'master_sightseeing_view', name: 'View Sightseeing', path: 'company/masters/sightseeing/view.php', submodule: 'Sightseeing' },
      { id: 'master_sightseeing_delete', name: 'Delete Sightseeing', path: 'company/masters/sightseeing/delete.php', submodule: 'Sightseeing' },

      // Add-on Services
      { id: 'master_addon_list', name: 'List Add-on Services', path: 'company/masters/addons/index.php', submodule: 'Add-on Services' },
      { id: 'master_addon_create', name: 'Create Add-on Service', path: 'company/masters/addons/create.php', submodule: 'Add-on Services' },
      { id: 'master_addon_edit', name: 'Edit Add-on Service', path: 'company/masters/addons/edit.php', submodule: 'Add-on Services' },
      { id: 'master_addon_view', name: 'View Add-on Service', path: 'company/masters/addons/view.php', submodule: 'Add-on Services' },
      { id: 'master_addon_delete', name: 'Delete Add-on Service', path: 'company/masters/addons/delete.php', submodule: 'Add-on Services' },

      // Testimonial
      { id: 'master_testimonial_list', name: 'List Testimonials', path: 'company/masters/testimonials/index.php', submodule: 'Testimonial' },
      { id: 'master_testimonial_create', name: 'Create Testimonial', path: 'company/masters/testimonials/create.php', submodule: 'Testimonial' },
      { id: 'master_testimonial_edit', name: 'Edit Testimonial', path: 'company/masters/testimonials/edit.php', submodule: 'Testimonial' },
      { id: 'master_testimonial_view', name: 'View Testimonial', path: 'company/masters/testimonials/view.php', submodule: 'Testimonial' },
      { id: 'master_testimonial_delete', name: 'Delete Testimonial', path: 'company/masters/testimonials/delete.php', submodule: 'Testimonial' },

      // Visa Types
      { id: 'master_visa_list', name: 'List Visa Types', path: 'company/masters/visas/index.php', submodule: 'Visa Types' },
      { id: 'master_visa_create', name: 'Create Visa Type', path: 'company/masters/visas/create.php', submodule: 'Visa Types' },
      { id: 'master_visa_edit', name: 'Edit Visa Type', path: 'company/masters/visas/edit.php', submodule: 'Visa Types' },
      { id: 'master_visa_view', name: 'View Visa Type', path: 'company/masters/visas/view.php', submodule: 'Visa Types' },
      { id: 'master_visa_delete', name: 'Delete Visa Type', path: 'company/masters/visas/delete.php', submodule: 'Visa Types' },

      // PDF Cover Photos
      { id: 'master_pdf_cover_list', name: 'List PDF Cover Photos', path: 'company/masters/pdf_cover_photos/index.php', submodule: 'PDF Cover Photos' },
      { id: 'master_pdf_cover_create', name: 'Upload PDF Cover Photos', path: 'company/masters/pdf_cover_photos/create.php', submodule: 'PDF Cover Photos' },
      { id: 'master_pdf_cover_edit', name: 'Edit PDF Cover Photos', path: 'company/masters/pdf_cover_photos/edit.php', submodule: 'PDF Cover Photos' },
      { id: 'master_pdf_cover_delete', name: 'Delete PDF Cover Photos', path: 'company/masters/pdf_cover_photos/delete.php', submodule: 'PDF Cover Photos' },

      // Guest Reviews
      { id: 'master_guest_review_list', name: 'List Guest Reviews', path: 'company/masters/guest_reviews/index.php', submodule: 'Guest Reviews' },
      { id: 'master_guest_review_create', name: 'Create Guest Review', path: 'company/masters/guest_reviews/create.php', submodule: 'Guest Reviews' },
      { id: 'master_guest_review_edit', name: 'Edit Guest Review', path: 'company/masters/guest_reviews/edit.php', submodule: 'Guest Reviews' },
      { id: 'master_guest_review_delete', name: 'Delete Guest Review', path: 'company/masters/guest_reviews/delete.php', submodule: 'Guest Reviews' },
    ],
  },
  {
    id: 'quotations',
    title: 'Quotations',
    section: 'CORE FUNCTIONS',
    headerGradient: 'from-[#E11D48] to-[#F43F5E]',
    badgeBg: 'bg-[#E11D48]',
    items: [
      { id: 'quote_create', name: 'Create Quotation', path: 'company/quotations/create.php' },
      { id: 'quote_edit', name: 'Edit Quotation', path: 'company/quotations/edit.php' },
      { id: 'quote_view', name: 'View Quotation', path: 'company/quotations/view.php' },
      { id: 'quote_pdf_designer', name: 'PDF Designer', path: 'company/quotations/pdf_designer/index.php' },
      { id: 'quote_templates_list', name: 'Quotation Templates', path: 'company/quotations/templates/index.php' },
      { id: 'quote_templates_create', name: 'Create Template', path: 'company/quotations/templates/create.php' },
      { id: 'quote_templates_edit', name: 'Edit Quotation Template', path: 'company/quotations/templates/edit.php' },
      { id: 'quote_templates_delete', name: 'Delete Quotation Template', path: 'company/quotations/templates/delete.php' },
    ],
  },

  // SECTION 2: ADMIN FUNCTIONS
  {
    id: 'users',
    title: 'User Management',
    section: 'ADMIN FUNCTIONS',
    headerGradient: 'from-[#1E293B] to-[#334155]',
    badgeBg: 'bg-[#1E293B]',
    items: [
      { id: 'users_list', name: 'List Users', path: 'company/users/list.php' },
      { id: 'users_create', name: 'Create User', path: 'company/users/create.php' },
      { id: 'users_edit', name: 'Edit User', path: 'company/users/edit.php' },
      { id: 'users_delete', name: 'Delete User', path: 'company/users/delete.php' },
      { id: 'users_permissions', name: 'Manage Permissions', path: 'company/users/permissions.php' },
      { id: 'users_templates', name: 'Permission Templates', path: 'company/users/permission_templates.php' },
    ],
  },
  {
    id: 'bookings',
    title: 'Bookings',
    section: 'ADMIN FUNCTIONS',
    headerGradient: 'from-[#5B46F6] to-[#6366F1]',
    badgeBg: 'bg-[#5B46F6]',
    items: [
      { id: 'bookings_list', name: 'List Bookings', path: 'company/bookings/index.php' },
      { id: 'bookings_create', name: 'Create Booking', path: 'company/bookings/create.php' },
      { id: 'bookings_edit', name: 'Edit Booking', path: 'company/bookings/edit.php' },
      { id: 'bookings_view', name: 'View Booking', path: 'company/bookings/view.php' },
      { id: 'bookings_cancel', name: 'Cancel Booking', path: 'company/bookings/cancel.php' },
      { id: 'bookings_payments', name: 'Manage Payments', path: 'company/bookings/payments.php' },
      { id: 'bookings_refunds', name: 'Process Refunds', path: 'company/bookings/refunds.php' },
      { id: 'bookings_deadlines', name: 'Payment Deadlines', path: 'company/bookings/deadlines.php' },
    ],
  },
  {
    id: 'customers',
    title: 'Customers',
    section: 'ADMIN FUNCTIONS',
    headerGradient: 'from-[#0284C7] to-[#0EA5E9]',
    badgeBg: 'bg-[#0284C7]',
    items: [
      { id: 'customers_list', name: 'List Customers', path: 'company/customers/index.php' },
      { id: 'customers_create', name: 'Create Customer', path: 'company/customers/create.php' },
      { id: 'customers_edit', name: 'Edit Customer', path: 'company/customers/edit.php' },
      { id: 'customers_view', name: 'View Customer', path: 'company/customers/view.php' },
      { id: 'customers_delete', name: 'Delete Customer', path: 'company/customers/delete.php' },
    ],
  },
  {
    id: 'vendors',
    title: 'Vendors',
    section: 'ADMIN FUNCTIONS',
    headerGradient: 'from-[#059669] to-[#10B981]',
    badgeBg: 'bg-[#059669]',
    items: [
      { id: 'vendors_list', name: 'List Vendors', path: 'company/vendors/index.php' },
      { id: 'vendors_create', name: 'Create Vendor', path: 'company/vendors/create.php' },
      { id: 'vendors_edit', name: 'Edit Vendor', path: 'company/vendors/edit.php' },
      { id: 'vendors_view', name: 'View Vendor', path: 'company/vendors/view.php' },
      { id: 'vendors_delete', name: 'Delete Vendor', path: 'company/vendors/delete.php' },
      { id: 'vendors_services', name: 'Vendor Services', path: 'company/vendors/services.php' },
    ],
  },
  {
    id: 'settings',
    title: 'Settings',
    section: 'ADMIN FUNCTIONS',
    headerGradient: 'from-[#D97706] to-[#F59E0B]',
    badgeBg: 'bg-[#D97706]',
    items: [
      { id: 'settings_email', name: 'Email Configuration', path: 'company/settings/email.php' },
      { id: 'settings_email_test', name: 'Test Email Settings', path: 'company/settings/email_test.php' },
      { id: 'settings_notifications', name: 'Notification Settings', path: 'company/settings/notifications.php' },
      { id: 'settings_whatsapp', name: 'WhatsApp Settings', path: 'company/settings/whatsapp.php' },
    ],
  },
];

export const ALL_PERMISSION_ITEMS: PermissionItem[] = PERMISSION_MODULES.flatMap((m) => m.items);
export const TOTAL_PERMISSIONS_COUNT = ALL_PERMISSION_ITEMS.length; // 102

// Default Sales Executive Preset (74 of 102 checked)
export const getDefaultSalesExecutivePermissions = (): Record<string, { granted: boolean; scope: PermissionScope }> => {
  const result: Record<string, { granted: boolean; scope: PermissionScope }> = {};

  // Initially set all to false, scope 'own'
  ALL_PERMISSION_ITEMS.forEach((item) => {
    result[item.id] = { granted: false, scope: 'own' };
  });

  // 1. Dashboard (1)
  result['dashboard_access'] = { granted: true, scope: 'own' };

  // 2. Leads (8)
  [
    'leads_list',
    'leads_create',
    'leads_edit',
    'leads_view',
    'leads_delete',
    'leads_import',
    'leads_logs',
    'leads_add_log',
  ].forEach((id) => {
    result[id] = { granted: true, scope: 'own' };
  });

  // 3. Reminders (5/5)
  [
    'reminders_list',
    'reminders_create',
    'reminders_notifications',
    'reminders_logs',
    'reminders_booking',
  ].forEach((id) => {
    result[id] = { granted: true, scope: 'own' };
  });

  // 4. Chats (0/1) - chats_access is false

  // 5. Master Data (36/50)
  // City (4): List, Create, Edit, View
  ['master_city_list', 'master_city_create', 'master_city_edit', 'master_city_view'].forEach((id) => {
    result[id] = { granted: true, scope: 'own' };
  });

  // Destination (5): all 5
  ['master_dest_list', 'master_dest_create', 'master_dest_edit', 'master_dest_view', 'master_dest_delete'].forEach((id) => {
    result[id] = { granted: true, scope: 'own' };
  });

  // Hotel (4): List, Create, Edit, View
  ['master_hotel_list', 'master_hotel_create', 'master_hotel_edit', 'master_hotel_view'].forEach((id) => {
    result[id] = { granted: true, scope: 'own' };
  });

  // Airline (5): all 5
  ['master_airline_list', 'master_airline_create', 'master_airline_edit', 'master_airline_view', 'master_airline_delete'].forEach((id) => {
    result[id] = { granted: true, scope: 'own' };
  });

  // Cruise (3): Create, Edit, View
  ['master_cruise_create', 'master_cruise_edit', 'master_cruise_view'].forEach((id) => {
    result[id] = { granted: true, scope: 'own' };
  });

  // Vehicle (4): List, Create, Edit, View
  ['master_vehicle_list', 'master_vehicle_create', 'master_vehicle_edit', 'master_vehicle_view'].forEach((id) => {
    result[id] = { granted: true, scope: 'own' };
  });

  // Sightseeing (4): List, Create, Edit, View
  ['master_sightseeing_list', 'master_sightseeing_create', 'master_sightseeing_edit', 'master_sightseeing_view'].forEach((id) => {
    result[id] = { granted: true, scope: 'own' };
  });

  // Add-on Services (4): List, Create, Edit, View
  ['master_addon_list', 'master_addon_create', 'master_addon_edit', 'master_addon_view'].forEach((id) => {
    result[id] = { granted: true, scope: 'own' };
  });

  // Testimonial (3): Create, Edit, View
  ['master_testimonial_create', 'master_testimonial_edit', 'master_testimonial_view'].forEach((id) => {
    result[id] = { granted: true, scope: 'own' };
  });

  // Guest Reviews (3): List, Create, Edit
  ['master_guest_review_list', 'master_guest_review_create', 'master_guest_review_edit'].forEach((id) => {
    result[id] = { granted: true, scope: 'own' };
  });

  // Visa Types (0): all 5 false

  // 6. Quotations (5/8)
  [
    'quote_create',
    'quote_edit',
    'quote_view',
    'quote_templates_list',
    'quote_templates_create',
  ].forEach((id) => {
    result[id] = { granted: true, scope: 'own' };
  });

  // 7. Users (6/6)
  [
    'users_list',
    'users_create',
    'users_edit',
    'users_delete',
    'users_permissions',
    'users_templates',
  ].forEach((id) => {
    result[id] = { granted: true, scope: 'own' };
  });

  // 8. Bookings (6/8)
  [
    'bookings_list',
    'bookings_create',
    'bookings_edit',
    'bookings_view',
    'bookings_payments',
    'bookings_refunds',
  ].forEach((id) => {
    result[id] = { granted: true, scope: 'own' };
  });

  // 9. Customers (4/5)
  [
    'customers_list',
    'customers_create',
    'customers_edit',
    'customers_view',
  ].forEach((id) => {
    result[id] = { granted: true, scope: 'own' };
  });

  // 10. Vendors (4/6)
  [
    'vendors_list',
    'vendors_create',
    'vendors_edit',
    'vendors_view',
  ].forEach((id) => {
    result[id] = { granted: true, scope: 'own' };
  });

  // 11. Settings (0/4) - all false

  return result;
};

// Data Entry Operator Preset (25 pages)
export const getDataEntryOperatorPermissions = (): Record<string, { granted: boolean; scope: PermissionScope }> => {
  const result: Record<string, { granted: boolean; scope: PermissionScope }> = {};
  ALL_PERMISSION_ITEMS.forEach((item) => {
    result[item.id] = { granted: false, scope: 'all' };
  });
  // 25 Master Data pages: City (5), Destination (5), Hotel (5), Airline (5), Vehicle (5)
  const deIds = [
    'master_city_list', 'master_city_create', 'master_city_edit', 'master_city_view', 'master_city_delete',
    'master_dest_list', 'master_dest_create', 'master_dest_edit', 'master_dest_view', 'master_dest_delete',
    'master_hotel_list', 'master_hotel_create', 'master_hotel_edit', 'master_hotel_view', 'master_hotel_delete',
    'master_airline_list', 'master_airline_create', 'master_airline_edit', 'master_airline_view', 'master_airline_delete',
    'master_vehicle_list', 'master_vehicle_create', 'master_vehicle_edit', 'master_vehicle_view', 'master_vehicle_delete',
  ];
  deIds.forEach((id) => {
    result[id] = { granted: true, scope: 'all' };
  });
  return result;
};

// Manager Preset (21 pages or core team functions)
export const getManagerPermissions = (): Record<string, { granted: boolean; scope: PermissionScope }> => {
  const result: Record<string, { granted: boolean; scope: PermissionScope }> = {};
  ALL_PERMISSION_ITEMS.forEach((item) => {
    result[item.id] = { granted: false, scope: 'team' };
  });
  const mgrIds = [
    'dashboard_access',
    'leads_list', 'leads_create', 'leads_edit', 'leads_view', 'leads_logs',
    'reminders_list', 'reminders_create', 'reminders_notifications', 'reminders_booking', 'reminders_logs',
    'quote_create', 'quote_edit', 'quote_view', 'quote_templates_list',
    'bookings_list', 'bookings_create', 'bookings_edit', 'bookings_view', 'bookings_payments',
    'customers_list', 'customers_view',
    'vendors_list',
  ];
  mgrIds.forEach((id) => {
    result[id] = { granted: true, scope: 'team' };
  });
  return result;
};

// View Only User Preset (11 pages)
export const getViewOnlyPermissions = (): Record<string, { granted: boolean; scope: PermissionScope }> => {
  const result: Record<string, { granted: boolean; scope: PermissionScope }> = {};
  ALL_PERMISSION_ITEMS.forEach((item) => {
    result[item.id] = { granted: false, scope: 'own' };
  });
  const voIds = [
    'dashboard_access',
    'leads_list', 'leads_view',
    'reminders_list', 'reminders_notifications', 'reminders_booking',
    'quote_view',
    'bookings_list', 'bookings_view',
    'customers_list', 'customers_view',
    'vendors_list',
  ];
  voIds.forEach((id) => {
    result[id] = { granted: true, scope: 'own' };
  });
  return result;
};

// Agency Admin Preset (102 pages - Full access)
export const getAdminPermissions = (): Record<string, { granted: boolean; scope: PermissionScope }> => {
  const result: Record<string, { granted: boolean; scope: PermissionScope }> = {};
  ALL_PERMISSION_ITEMS.forEach((item) => {
    result[item.id] = { granted: true, scope: 'all' };
  });
  return result;
};
