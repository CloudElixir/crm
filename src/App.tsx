import React from 'react';
import { BrowserRouter, Routes, Route, Navigate, Outlet, useLocation } from 'react-router-dom';
import { QuotationProvider } from '@/context/QuotationContext';
import { AuthProvider, useAuth } from '@/context/AuthContext';
import { ErrorBoundary } from '@/components/common/ErrorBoundary';
import { AppLayout } from '@/components/layout/AppLayout';
import { LoginPage } from '@/pages/LoginPage';
import { LeadsPage } from '@/pages/LeadsPage';
import { NewLeadPage } from '@/pages/NewLeadPage';
import { ImportLeadsPage } from '@/pages/ImportLeadsPage';
import { LeadLogsPage } from '@/pages/LeadLogsPage';
import { LeadDetailPage } from '@/pages/LeadDetailPage';
import { EditLeadPage } from '@/pages/EditLeadPage';
import { BookingRemindersPage } from '@/pages/BookingRemindersPage';
import { MyRemindersPage } from '@/pages/MyRemindersPage';
import { NotificationsPage } from '@/pages/NotificationsPage';
import { NotificationSettingsPage } from '@/pages/NotificationSettingsPage';
import { ChatsPage } from '@/pages/ChatsPage';
import { CustomersPage } from '@/pages/CustomersPage';
import { CustomerDetailPage } from '@/pages/CustomerDetailPage';
import { VendorsPage } from '@/pages/VendorsPage';
import { VendorDetailPage } from '@/pages/VendorDetailPage';
import { CitiesPage } from '@/pages/master/CitiesPage';
import { DestinationsPage } from '@/pages/master/DestinationsPage';
import { HotelsPage } from '@/pages/master/HotelsPage';
import { AirlinesPage } from '@/pages/master/AirlinesPage';
import { CruisesPage } from '@/pages/master/CruisesPage';
import { VehiclesPage } from '@/pages/master/VehiclesPage';
import { SightseeingPage } from '@/pages/master/SightseeingPage';
import { AddonServicesPage } from '@/pages/master/AddonServicesPage';
import { VisaTypesPage } from '@/pages/master/VisaTypesPage';
import { TestimonialsPage } from '@/pages/master/TestimonialsPage';
import { GuestReviewsPage } from '@/pages/master/GuestReviewsPage';
import { PdfCoverPhotosPage } from '@/pages/master/PdfCoverPhotosPage';
import { MastersHubPage } from '@/pages/master/MastersHubPage';
import { CompanyProfilePage } from '@/pages/CompanyProfilePage';
import { BookingsPage } from '@/pages/BookingsPage';
import { PaymentDeadlinesPage } from '@/pages/PaymentDeadlinesPage';
import { DashboardPage } from '@/pages/DashboardPage';
import { QuotationsListPage } from '@/pages/QuotationsListPage';
import { QuotationTemplatesPage } from '@/pages/QuotationTemplatesPage';
import { QuotationDetailPage } from '@/pages/QuotationDetailPage';
import { CreateQuotationPage } from '@/pages/CreateQuotationPage';
import { ClientsListPage } from '@/pages/ClientsListPage';
import { SettingsPage } from '@/pages/SettingsPage';
import { EmailSettingsPage } from '@/pages/EmailSettingsPage';
import { WhatsAppSettingsPage } from '@/pages/WhatsAppSettingsPage';
import { ReportsPage } from '@/pages/ReportsPage';
import { ReportDetailPage } from '@/pages/ReportDetailPage';
import { ActivityReportsPage } from '@/pages/ActivityReportsPage';
import { UsersPage } from '@/pages/UsersPage';
import { CreateUserPage } from '@/pages/CreateUserPage';
import { EditUserPage } from '@/pages/EditUserPage';
import { UserPermissionsPage } from '@/pages/UserPermissionsPage';
import { PermissionTemplatesPage } from '@/pages/PermissionTemplatesPage';
import { EditPermissionTemplatePage } from '@/pages/EditPermissionTemplatePage';

// Root redirect component: / -> /leads if logged in, /login if logged out
const RootRedirect: React.FC = () => {
  const { authUser } = useAuth();
  if (authUser?.isAuthenticated) {
    return <Navigate to="/leads" replace />;
  }
  return <Navigate to="/login" replace />;
};

// Protected routes wrapper
const ProtectedRoute: React.FC = () => {
  const { authUser, currentUser, logout } = useAuth();
  if (!authUser?.isAuthenticated) {
    return <Navigate to="/login" replace />;
  }
  if (currentUser && currentUser.status === 'Inactive') {
    logout();
    return <Navigate to="/login" replace state={{ deactivated: true }} />;
  }
  return <Outlet />;
};

// Dynamic Permission Route Guard
export const RequirePermission: React.FC<{ route?: string; children: React.ReactNode }> = ({ route, children }) => {
  const { authUser, canAccessRoute, isAdmin } = useAuth();
  const location = useLocation();
  const targetRoute = route || location.pathname;

  if (!authUser?.isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (!isAdmin && !canAccessRoute(targetRoute)) {
    return <Navigate to="/dashboard" replace state={{ accessDenied: true }} />;
  }

  return <>{children}</>;
};

// AdminRoute uses RequirePermission under the hood
const AdminRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  return <RequirePermission>{children}</RequirePermission>;
};

// Login route wrapper - redirect to /leads if already authenticated
const PublicLoginRoute: React.FC = () => {
  const { authUser } = useAuth();
  if (authUser?.isAuthenticated) {
    return <Navigate to="/leads" replace />;
  }
  return <LoginPage />;
};

// Simple module placeholder for side routes until upcoming phases
const SectionPlaceholder: React.FC<{ title: string }> = ({ title }) => (
  <div className="p-8 max-w-4xl mx-auto">
    <div className="bg-white rounded-2xl border border-[#E2E8F0] p-8 shadow-sm">
      <h2 className="text-xl font-bold text-[#0F172A]">{title}</h2>
      <p className="text-sm text-[#64748B] mt-1">
        This section is configured in the Skyra Holidays CRM shell and ready for upcoming phase implementations.
      </p>
    </div>
  </div>
);

export const App: React.FC = () => {
  return (
    <ErrorBoundary>
      <QuotationProvider>
        <AuthProvider>
          <BrowserRouter>
        <Routes>
          {/* Public Root & Login Routes */}
          <Route path="/" element={<RootRedirect />} />
          <Route path="/login" element={<PublicLoginRoute />} />

          {/* Protected Application Routes */}
          <Route element={<ProtectedRoute />}>
            <Route element={<AppLayout />}>
              <Route path="leads" element={<LeadsPage />} />
              <Route path="leads/new" element={<NewLeadPage />} />
              <Route path="leads/import" element={<ImportLeadsPage />} />
              <Route path="leads/logs" element={<LeadLogsPage />} />
              <Route path="leads/:id" element={<LeadDetailPage />} />
              <Route path="leads/:id/edit" element={<EditLeadPage />} />
              <Route path="dashboard" element={<DashboardPage />} />
              <Route path="quotations" element={<QuotationsListPage />} />
              <Route path="quotations/list" element={<QuotationsListPage />} />
              <Route
                path="quotations/templates"
                element={
                  <AdminRoute>
                    <QuotationTemplatesPage />
                  </AdminRoute>
                }
              />
              <Route path="quotations/new" element={<CreateQuotationPage />} />
              <Route path="quotations/:id" element={<QuotationDetailPage />} />
              <Route path="quotations/:id/preview" element={<QuotationDetailPage />} />
              <Route path="quotations/:id/edit" element={<CreateQuotationPage />} />
              <Route path="clients" element={<ClientsListPage />} />
              <Route path="settings" element={<Navigate to="/settings/email" replace />} />
              <Route path="settings/general" element={<AdminRoute><SettingsPage /></AdminRoute>} />
              <Route
                path="settings/email"
                element={
                  <AdminRoute>
                    <EmailSettingsPage />
                  </AdminRoute>
                }
              />
              <Route
                path="settings/whatsapp"
                element={
                  <AdminRoute>
                    <WhatsAppSettingsPage />
                  </AdminRoute>
                }
              />

              {/* Side navigation shell routes */}
              <Route path="learning-center" element={<Navigate to="/dashboard" replace />} />
              <Route
                path="reports"
                element={
                  <AdminRoute>
                    <ReportsPage />
                  </AdminRoute>
                }
              />
              <Route
                path="reports/activity"
                element={
                  <AdminRoute>
                    <ActivityReportsPage />
                  </AdminRoute>
                }
              />
              <Route
                path="reports/:reportSlug"
                element={
                  <AdminRoute>
                    <ReportDetailPage />
                  </AdminRoute>
                }
              />
              <Route path="bookings" element={<BookingsPage />} />
              <Route path="bookings/new" element={<BookingsPage />} />
              <Route path="bookings/:id" element={<BookingsPage />} />
              <Route path="bookings/payment-deadlines" element={<PaymentDeadlinesPage />} />
              <Route path="reminders" element={<MyRemindersPage />} />
              <Route path="reminders/my" element={<MyRemindersPage />} />
              <Route path="reminders/bookings" element={<BookingRemindersPage />} />
              <Route path="reminders/notifications" element={<NotificationsPage />} />
              <Route path="notifications" element={<NotificationsPage />} />
              <Route
                path="reminders/settings"
                element={
                  <AdminRoute>
                    <NotificationSettingsPage />
                  </AdminRoute>
                }
              />
              <Route path="chats" element={<ChatsPage />} />
              <Route path="customers" element={<CustomersPage />} />
              <Route path="customers/new" element={<CustomersPage />} />
              <Route path="customers/:id" element={<CustomerDetailPage />} />
              <Route
                path="vendors"
                element={
                  <AdminRoute>
                    <VendorsPage />
                  </AdminRoute>
                }
              />
              <Route
                path="vendors/new"
                element={
                  <AdminRoute>
                    <VendorsPage />
                  </AdminRoute>
                }
              />
              <Route
                path="vendors/:id"
                element={
                  <AdminRoute>
                    <VendorDetailPage />
                  </AdminRoute>
                }
              />
              {/* Master Data Routes under /masters/* (Admin Only) */}
              <Route
                path="masters"
                element={
                  <AdminRoute>
                    <MastersHubPage />
                  </AdminRoute>
                }
              />
              <Route
                path="masters/cities"
                element={
                  <AdminRoute>
                    <CitiesPage />
                  </AdminRoute>
                }
              />
              <Route
                path="masters/destinations"
                element={
                  <AdminRoute>
                    <DestinationsPage />
                  </AdminRoute>
                }
              />
              <Route
                path="masters/hotels"
                element={
                  <AdminRoute>
                    <HotelsPage />
                  </AdminRoute>
                }
              />
              <Route
                path="masters/airlines"
                element={
                  <AdminRoute>
                    <AirlinesPage />
                  </AdminRoute>
                }
              />
              <Route
                path="masters/cruises"
                element={
                  <AdminRoute>
                    <CruisesPage />
                  </AdminRoute>
                }
              />
              <Route
                path="masters/vehicles"
                element={
                  <AdminRoute>
                    <VehiclesPage />
                  </AdminRoute>
                }
              />
              <Route
                path="masters/sightseeing"
                element={
                  <AdminRoute>
                    <SightseeingPage />
                  </AdminRoute>
                }
              />
              <Route
                path="masters/addons"
                element={
                  <AdminRoute>
                    <AddonServicesPage />
                  </AdminRoute>
                }
              />
              <Route
                path="masters/visa-types"
                element={
                  <AdminRoute>
                    <VisaTypesPage />
                  </AdminRoute>
                }
              />
              <Route
                path="masters/testimonials"
                element={
                  <AdminRoute>
                    <TestimonialsPage />
                  </AdminRoute>
                }
              />
              <Route
                path="masters/guest-reviews"
                element={
                  <AdminRoute>
                    <GuestReviewsPage />
                  </AdminRoute>
                }
              />
              <Route
                path="masters/pdf-cover-photos"
                element={
                  <AdminRoute>
                    <PdfCoverPhotosPage />
                  </AdminRoute>
                }
              />

              {/* Backward compatibility for master-data/* routes */}
              <Route path="master-data" element={<AdminRoute><MastersHubPage /></AdminRoute>} />
              <Route path="master-data/cities" element={<AdminRoute><CitiesPage /></AdminRoute>} />
              <Route path="master-data/destinations" element={<AdminRoute><DestinationsPage /></AdminRoute>} />
              <Route path="master-data/hotels" element={<AdminRoute><HotelsPage /></AdminRoute>} />
              <Route path="master-data/airlines" element={<AdminRoute><AirlinesPage /></AdminRoute>} />
              <Route path="master-data/cruises" element={<AdminRoute><CruisesPage /></AdminRoute>} />
              <Route path="master-data/vehicles" element={<AdminRoute><VehiclesPage /></AdminRoute>} />
              <Route path="master-data/sightseeing" element={<AdminRoute><SightseeingPage /></AdminRoute>} />
              <Route path="master-data/add-on-services" element={<AdminRoute><AddonServicesPage /></AdminRoute>} />
              <Route path="master-data/addon-services" element={<AdminRoute><AddonServicesPage /></AdminRoute>} />
              <Route path="master-data/addons" element={<AdminRoute><AddonServicesPage /></AdminRoute>} />
              <Route path="master-data/visa-types" element={<AdminRoute><VisaTypesPage /></AdminRoute>} />
              <Route path="master-data/testimonials" element={<AdminRoute><TestimonialsPage /></AdminRoute>} />
              <Route path="master-data/guest-reviews" element={<AdminRoute><GuestReviewsPage /></AdminRoute>} />
              <Route path="master-data/pdf-cover-photos" element={<AdminRoute><PdfCoverPhotosPage /></AdminRoute>} />

              {/* Users & RBAC Suite (Admin Only) */}
              <Route
                path="users"
                element={
                  <AdminRoute>
                    <UsersPage />
                  </AdminRoute>
                }
              />
              <Route
                path="users/new"
                element={
                  <AdminRoute>
                    <CreateUserPage />
                  </AdminRoute>
                }
              />
              <Route
                path="users/:id/edit"
                element={
                  <AdminRoute>
                    <EditUserPage />
                  </AdminRoute>
                }
              />
              <Route
                path="users/:id"
                element={
                  <AdminRoute>
                    <EditUserPage />
                  </AdminRoute>
                }
              />
              <Route
                path="users/permissions"
                element={
                  <AdminRoute>
                    <UserPermissionsPage />
                  </AdminRoute>
                }
              />
              <Route
                path="users/permission-templates"
                element={
                  <AdminRoute>
                    <PermissionTemplatesPage />
                  </AdminRoute>
                }
              />
              <Route
                path="users/permission-templates/:id"
                element={
                  <AdminRoute>
                    <EditPermissionTemplatePage />
                  </AdminRoute>
                }
              />
              <Route
                path="admin/users"
                element={
                  <AdminRoute>
                    <UsersPage />
                  </AdminRoute>
                }
              />
              <Route
                path="company-profile"
                element={
                  <AdminRoute>
                    <CompanyProfilePage />
                  </AdminRoute>
                }
              />
              <Route path="admin" element={<SectionPlaceholder title="Team & Administration" />} />
            </Route>
          </Route>

          {/* Wildcard Fallback */}
          <Route path="*" element={<RootRedirect />} />
        </Routes>
      </BrowserRouter>
      </AuthProvider>
    </QuotationProvider>
    </ErrorBoundary>
  );
};

export default App;
