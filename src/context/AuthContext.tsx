import React, { createContext, useContext, useMemo, useState, useEffect, ReactNode } from 'react';
import { useQuotation } from './QuotationContext';
import { AuthUser, CompanyStaffUser, UserRole } from '@/types/quotation';
import {
  getDefaultSalesExecutivePermissions,
  getDataEntryOperatorPermissions,
  getManagerPermissions,
  getViewOnlyPermissions,
} from '@/data/permissionMatrixData';

export interface AuthContextType {
  authUser: AuthUser | null;
  currentUser: CompanyStaffUser | null;
  users: CompanyStaffUser[];
  isAdmin: boolean;
  isAgent: boolean;
  displayName: string;
  displayRole: string;
  userEmail: string;
  sessionExpired: boolean;
  deactivatedNotice: string | null;
  clearDeactivatedNotice: () => void;
  login: (username: string, role?: UserRole | string, password?: string) => { success: boolean; error?: string };
  logout: () => void;
  switchUser: (userIdOrUsername: string) => { success: boolean; error?: string };
  triggerSessionTimeout: () => void;
  setSessionExpired: (expired: boolean) => void;
  setUserEmail: (email: string) => void;
  hasPermission: (permissionKey: string) => boolean;
  canAccessRoute: (pathname: string) => boolean;
  getDataScope: (module?: string) => 'own' | 'team' | 'all';
  addUser: (user: Omit<CompanyStaffUser, 'id' | 'idNumber' | 'createdAt' | 'lastLogin' | 'pagesGranted'> & Partial<CompanyStaffUser>) => void;
  updateUser: (id: string, updates: Partial<CompanyStaffUser>) => void;
  toggleUserStatus: (id: string) => void;
  resetUserPassword: (id: string) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const {
    authUser: qAuthUser,
    login: qLogin,
    logout: qLogout,
    sessionExpired,
    setSessionExpired,
    triggerSessionTimeout,
    userEmail: qUserEmail,
    setUserEmail,
    staffUsers,
    addStaffUser,
    updateStaffUser,
    toggleStaffStatus,
    resetStaffPassword,
  } = useQuotation();

  const [deactivatedNotice, setDeactivatedNotice] = useState<string | null>(null);

  // Match currentUser from staffUsers
  const currentUser = useMemo(() => {
    if (!qAuthUser) return null;
    return (
      staffUsers.find(
        (u) =>
          u.username.toLowerCase() === qAuthUser.username.toLowerCase() ||
          u.id === qAuthUser.id ||
          u.email.toLowerCase() === qAuthUser.email?.toLowerCase() ||
          u.name.toLowerCase() === qAuthUser.username.toLowerCase()
      ) || null
    );
  }, [qAuthUser, staffUsers]);

  // If currently active user was marked inactive in admin, revoke session immediately
  useEffect(() => {
    if (currentUser && currentUser.status === 'Inactive' && qAuthUser?.isAuthenticated) {
      qLogout();
      setDeactivatedNotice('Account deactivated by Admin. Contact Harish.');
    }
  }, [currentUser?.status, qAuthUser?.isAuthenticated]);

  const isAdmin =
    currentUser?.role === 'Agency Admin' ||
    currentUser?.role === 'Company Admin' ||
    qAuthUser?.role === 'Agency Admin' ||
    qAuthUser?.role === 'Company Admin' ||
    (qAuthUser?.role as any) === 'admin';

  const isAgent = !isAdmin;

  const displayName =
    currentUser?.name ||
    qAuthUser?.name ||
    (isAdmin ? 'Harish' : currentUser?.username || qAuthUser?.username || 'Venkay');

  const displayRole =
    currentUser?.role ||
    (isAdmin ? 'Agency Admin' : qAuthUser?.role || 'Company User');

  const userEmail =
    currentUser?.email ||
    qAuthUser?.email ||
    qUserEmail ||
    (isAdmin ? 'harish@travelcrm.in' : 'venkay@travelcrm.in');

  // Permission evaluation
  const hasPermission = (permissionKey: string): boolean => {
    if (!qAuthUser || !qAuthUser.isAuthenticated) return false;
    if (currentUser?.status === 'Inactive') return false;

    // Full admin access
    if (
      isAdmin ||
      currentUser?.role === 'Agency Admin' ||
      currentUser?.role === 'Company Admin' ||
      currentUser?.username === 'admin_tcr' ||
      currentUser?.dataScope === 'all' ||
      (currentUser?.pagesGranted ?? 0) >= 102
    ) {
      return true;
    }

    // Reminders & Notifications: enabled for all active staff users by default
    if (
      permissionKey === 'reminders_list' ||
      permissionKey === 'reminders_create' ||
      permissionKey === 'reminders_booking' ||
      permissionKey === 'reminders_notifications' ||
      permissionKey === 'reminders_logs'
    ) {
      if (currentUser?.permissions && currentUser.permissions[permissionKey] !== undefined) {
        return Boolean(currentUser.permissions[permissionKey].granted);
      }
      return true;
    }

    // Specific assigned permissions override
    if (currentUser?.permissions && currentUser.permissions[permissionKey] !== undefined) {
      return Boolean(currentUser.permissions[permissionKey].granted);
    }

    // Template evaluation
    const templateName = currentUser?.permissionTemplate || 'Sales Executive';
    if (templateName === 'Sales Executive') {
      // By default Sales Executive has Core access, while Admin modules are restricted
      if (
        permissionKey.startsWith('users_') ||
        permissionKey.startsWith('settings_') ||
        permissionKey.startsWith('master_') ||
        permissionKey.startsWith('reports_') ||
        permissionKey.startsWith('vendors_')
      ) {
        return false;
      }
      const defaultPerms = getDefaultSalesExecutivePermissions();
      return Boolean(defaultPerms[permissionKey]?.granted);
    }

    if (templateName === 'Data Entry Operator') {
      const dePerms = getDataEntryOperatorPermissions();
      return Boolean(dePerms[permissionKey]?.granted);
    }

    if (templateName === 'Manager') {
      const mgrPerms = getManagerPermissions();
      return Boolean(mgrPerms[permissionKey]?.granted);
    }

    if (templateName === 'View Only User') {
      const voPerms = getViewOnlyPermissions();
      return Boolean(voPerms[permissionKey]?.granted);
    }

    // Default fallback
    if (
      permissionKey.startsWith('users_') ||
      permissionKey.startsWith('settings_') ||
      permissionKey.startsWith('master_') ||
      permissionKey.startsWith('reports_') ||
      permissionKey.startsWith('vendors_')
    ) {
      return false;
    }
    const defaultPerms = getDefaultSalesExecutivePermissions();
    return Boolean(defaultPerms[permissionKey]?.granted);
  };

  // Route evaluation
  const canAccessRoute = (pathname: string): boolean => {
    if (!qAuthUser || !qAuthUser.isAuthenticated) return false;
    if (currentUser?.status === 'Inactive') return false;
    if (isAdmin || currentUser?.role === 'Agency Admin' || currentUser?.role === 'Company Admin') return true;

    const path = pathname.toLowerCase();

    // Public / Fallbacks
    if (path === '/' || path === '/login') return true;

    // Dashboard
    if (path === '/dashboard') return hasPermission('dashboard_access');

    // Leads
    if (path === '/leads/new') return hasPermission('leads_create');
    if (path === '/leads/import') return hasPermission('leads_import');
    if (path === '/leads/logs') return hasPermission('leads_logs');
    if (path.includes('/leads/') && path.includes('/edit')) return hasPermission('leads_edit');
    if (path.startsWith('/leads')) return hasPermission('leads_list');

    // Quotations
    if (path === '/quotations/new') return hasPermission('quote_create');
    if (path === '/quotations/templates') return hasPermission('quote_templates_list') || isAdmin;
    if (path.includes('/quotations/') && path.includes('/edit')) return hasPermission('quote_edit');
    if (path.startsWith('/quotations')) return hasPermission('quote_view') || hasPermission('quote_create');

    // Bookings
    if (path === '/bookings/new') return hasPermission('bookings_create');
    if (path === '/bookings/payment-deadlines') return hasPermission('bookings_deadlines');
    if (path.startsWith('/bookings')) return hasPermission('bookings_list');

    // Reminders & Notifications
    if (path === '/reminders' || path === '/reminders/my') return hasPermission('reminders_list');
    if (path === '/reminders/bookings') return hasPermission('reminders_booking');
    if (path === '/reminders/notifications' || path === '/notifications' || path.startsWith('/notifications')) return hasPermission('reminders_notifications');
    if (path === '/reminders/settings') return hasPermission('settings_notifications') || isAdmin;
    if (path.startsWith('/reminders')) return hasPermission('reminders_list');

    // Chats
    if (path.startsWith('/chats')) return hasPermission('chats_access');

    // Customers & Clients
    if (path === '/customers/new') return hasPermission('customers_create');
    if (path.startsWith('/customers') || path.startsWith('/clients')) return hasPermission('customers_list');

    // Vendors
    if (path === '/vendors/new') return hasPermission('vendors_create');
    if (path.startsWith('/vendors')) return hasPermission('vendors_list');

    // Masters
    if (path.startsWith('/masters/cities') || path.startsWith('/master-data/cities')) return hasPermission('master_city_list');
    if (path.startsWith('/masters/destinations') || path.startsWith('/master-data/destinations')) return hasPermission('master_dest_list');
    if (path.startsWith('/masters/hotels') || path.startsWith('/master-data/hotels')) return hasPermission('master_hotel_list');
    if (path.startsWith('/masters/airlines') || path.startsWith('/master-data/airlines')) return hasPermission('master_airline_list');
    if (path.startsWith('/masters/cruises') || path.startsWith('/master-data/cruises')) return hasPermission('master_cruise_view') || hasPermission('master_cruise_create');
    if (path.startsWith('/masters/vehicles') || path.startsWith('/master-data/vehicles')) return hasPermission('master_vehicle_list');
    if (path.startsWith('/masters/sightseeing') || path.startsWith('/master-data/sightseeing')) return hasPermission('master_sightseeing_list');
    if (path.startsWith('/masters/addons') || path.startsWith('/master-data/addons')) return hasPermission('master_addon_list');
    if (path.startsWith('/masters/visa') || path.startsWith('/master-data/visa')) return hasPermission('master_visa_list') || isAdmin;
    if (path.startsWith('/masters/testimonials') || path.startsWith('/master-data/testimonials')) return hasPermission('master_testimonial_view') || isAdmin;
    if (path.startsWith('/masters/guest-reviews') || path.startsWith('/master-data/guest-reviews')) {
      return isAdmin || hasPermission('master_guest_review_list') || hasPermission('master_testimonial_view');
    }
    if (path.startsWith('/masters/pdf-cover-photos') || path.startsWith('/master-data/pdf-cover-photos')) {
      return hasPermission('master_pdf_cover_list');
    }
    if (path.startsWith('/masters') || path.startsWith('/master-data')) {
      return isAdmin || hasPermission('master_city_list') || hasPermission('master_dest_list') || hasPermission('master_pdf_cover_list') || hasPermission('master_guest_review_list');
    }

    // Reports
    if (path.startsWith('/reports')) return isAdmin || hasPermission('reports_sales');

    // Users
    if (path.startsWith('/users') || path.startsWith('/admin/users')) return isAdmin || hasPermission('users_list');

    // Settings
    if (path.startsWith('/settings') || path.startsWith('/company-profile')) {
      return isAdmin || hasPermission('settings_email') || hasPermission('settings_whatsapp');
    }

    return true;
  };

  // Data scope helper
  const getDataScope = (_module?: string): 'own' | 'team' | 'all' => {
    if (isAdmin || currentUser?.role === 'Agency Admin' || currentUser?.role === 'Company Admin') return 'all';
    if (currentUser?.dataScope) return currentUser.dataScope;
    if (currentUser?.permissionTemplate === 'Manager') return 'team';
    if (currentUser?.permissionTemplate === 'Data Entry Operator') return 'all';
    return 'own';
  };

  // Switch User handler
  const switchUser = (userIdOrUsername: string): { success: boolean; error?: string } => {
    const target = staffUsers.find(
      (u) =>
        u.id === userIdOrUsername ||
        u.username.toLowerCase() === userIdOrUsername.toLowerCase() ||
        u.name.toLowerCase() === userIdOrUsername.toLowerCase()
    );

    if (!target) {
      return { success: false, error: 'User not found.' };
    }

    if (target.status === 'Inactive') {
      const err = 'Account deactivated by Admin. Contact Harish.';
      setDeactivatedNotice(err);
      return { success: false, error: err };
    }

    setDeactivatedNotice(null);
    const role: UserRole = target.role;
    qLogin(target.username, role);
    setUserEmail(target.email);
    return { success: true };
  };

  // Login handler
  const login = (
    usernameInput: string,
    roleInput?: UserRole | string
  ): { success: boolean; error?: string } => {
    const target = staffUsers.find(
      (u) =>
        u.username.toLowerCase() === usernameInput.trim().toLowerCase() ||
        u.name.toLowerCase() === usernameInput.trim().toLowerCase() ||
        u.email.toLowerCase() === usernameInput.trim().toLowerCase()
    );

    if (target && target.status === 'Inactive') {
      const err = 'Account deactivated by Admin. Contact Harish.';
      setDeactivatedNotice(err);
      return { success: false, error: err };
    }

    setDeactivatedNotice(null);
    const role = target ? target.role : (roleInput || (usernameInput.toLowerCase().includes('admin') ? 'Agency Admin' : 'Company User'));
    qLogin(target?.username || usernameInput.trim(), role as UserRole);
    if (target?.email) {
      setUserEmail(target.email);
    }
    return { success: true };
  };

  const logout = () => {
    setDeactivatedNotice(null);
    qLogout();
  };

  const clearDeactivatedNotice = () => {
    setDeactivatedNotice(null);
  };

  return (
    <AuthContext.Provider
      value={{
        authUser: qAuthUser,
        currentUser,
        users: staffUsers,
        isAdmin,
        isAgent,
        displayName,
        displayRole,
        userEmail,
        sessionExpired,
        deactivatedNotice,
        clearDeactivatedNotice,
        login,
        logout,
        switchUser,
        triggerSessionTimeout,
        setSessionExpired,
        setUserEmail,
        hasPermission,
        canAccessRoute,
        getDataScope,
        addUser: addStaffUser,
        updateUser: updateStaffUser,
        toggleUserStatus: toggleStaffStatus,
        resetUserPassword: resetStaffPassword,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export default AuthContext;
