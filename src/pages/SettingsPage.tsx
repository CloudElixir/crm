import React from 'react';
import { Navigate } from 'react-router-dom';
import { useQuotation } from '@/context/QuotationContext';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Settings, Shield, Trash2 } from 'lucide-react';
import { SKYRA_DEFAULT_LOGO } from '@/components/common/SkyraLogo';
import { handleImageFallbackError } from '@/utils/crmImageRegistry';

export const SettingsPage: React.FC = () => {
  const { authUser, currentAgent, wipeAllCrmData, quotations } = useQuotation();

  const isAdmin = authUser?.role === 'Agency Admin' || authUser?.role === 'Company Admin' || (authUser?.role as any) === 'admin';
  if (!isAdmin) {
    return <Navigate to="/dashboard" replace state={{ accessDenied: true }} />;
  }

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h2 className="text-2xl font-bold tracking-tight text-slate-900">
          Portal Settings & Agency Profile
        </h2>
        <p className="text-sm text-slate-500 mt-1">
          Manage branding, currency rules, and agent credentials.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Agent Profile */}
        <Card className="border-slate-200">
          <CardHeader className="py-4 px-6 border-b border-slate-100">
            <CardTitle className="text-base font-bold flex items-center gap-2">
              <Shield className="h-4 w-4 text-amber-500" />
              Active Agent Profile
            </CardTitle>
          </CardHeader>
          <CardContent className="p-6 space-y-3 text-sm">
            <div className="flex items-center gap-4 pb-3 border-b border-slate-100">
              <div className="h-14 w-14 rounded-full bg-slate-200 overflow-hidden ring-2 ring-amber-400">
                <img
                  src={currentAgent.avatarUrl || SKYRA_DEFAULT_LOGO}
                  alt={currentAgent.name}
                  onError={(e) => handleImageFallbackError(e, SKYRA_DEFAULT_LOGO)}
                  className="h-full w-full object-cover"
                />
              </div>
              <div>
                <h4 className="font-bold text-slate-900 text-base">{currentAgent.name}</h4>
                <p className="text-xs text-amber-700 font-medium">{currentAgent.role}</p>
                <p className="text-xs text-slate-500">{currentAgent.agencyName}</p>
              </div>
            </div>
            <div className="space-y-2 text-xs text-slate-600">
              <div className="flex justify-between py-1 border-b border-slate-100">
                <span className="text-slate-400">Email</span>
                <span className="font-medium text-slate-900">{currentAgent.email}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-100">
                <span className="text-slate-400">Phone</span>
                <span className="font-medium text-slate-900">{currentAgent.phone}</span>
              </div>
              <div className="flex justify-between py-1">
                <span className="text-slate-400">Portal Domain</span>
                <span className="font-medium font-mono text-slate-900">quotation.travelcrm.in</span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Currency & Tax Rules */}
        <Card className="border-slate-200">
          <CardHeader className="py-4 px-6 border-b border-slate-100">
            <CardTitle className="text-base font-bold flex items-center gap-2">
              <Settings className="h-4 w-4 text-slate-600" />
              Tax & Invoicing Defaults
            </CardTitle>
          </CardHeader>
          <CardContent className="p-6 space-y-3 text-xs text-slate-600">
            <div className="flex justify-between py-1.5 border-b border-slate-100">
              <span className="text-slate-500">Base Currency</span>
              <span className="font-bold text-slate-900">INR (₹)</span>
            </div>
            <div className="flex justify-between py-1.5 border-b border-slate-100">
              <span className="text-slate-500">Standard GST</span>
              <span className="font-bold text-slate-900">5.0% on Tour Packages</span>
            </div>
            <div className="flex justify-between py-1.5 border-b border-slate-100">
              <span className="text-slate-500">Overseas Tour TCS</span>
              <span className="font-bold text-slate-900">5.0% / 20% on Outbound</span>
            </div>
            <div className="flex justify-between py-1.5 border-b border-slate-100">
              <span className="text-slate-500">Default Markup</span>
              <span className="font-bold text-slate-900">12%</span>
            </div>
            <div className="flex justify-between py-1.5">
              <span className="text-slate-500">Stored Quotations</span>
              <span className="font-bold text-slate-900">{quotations.length} records</span>
            </div>

            <div className="pt-4">
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  if (
                    confirm(
                      'Are you sure you want to permanently delete all leads, quotations, bookings, customers, vendors, reminders, and master data?'
                    )
                  ) {
                    wipeAllCrmData();
                    alert('All CRM data has been permanently deleted.');
                  }
                }}
                className="w-full gap-2 text-xs border-2 border-rose-400 text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/20"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Delete All CRM Data
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};
