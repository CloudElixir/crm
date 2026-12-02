import React, { useState } from 'react';
import { useQuotation } from '@/context/QuotationContext';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Plus, Mail, Phone, MapPin, Building, Calendar } from 'lucide-react';
import { formatDate } from '@/lib/utils';

export const ClientsListPage: React.FC = () => {
  const { clients, addClient } = useQuotation();
  const [showAddModal, setShowAddModal] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [city, setCity] = useState('');
  const [company, setCompany] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !phone) return;
    addClient({
      name,
      email,
      phone,
      city,
      country: 'India',
      company,
    });
    setName('');
    setEmail('');
    setPhone('');
    setCity('');
    setCompany('');
    setShowAddModal(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Clients & Leads
          </h2>
          <p className="text-sm text-slate-500 dark:text-[#8E98B8] mt-1">
            Maintain your customer directory and quickly bind contacts to holiday quotations.
          </p>
        </div>
        <Button
          onClick={() => setShowAddModal(true)}
          className="bg-amber-500 hover:bg-amber-400 text-slate-950 font-semibold gap-2 self-start sm:self-auto cursor-pointer"
        >
          <Plus className="h-4 w-4" />
          Add New Client
        </Button>
      </div>

      {showAddModal && (
        <Card className="border-amber-200 dark:border-amber-900 bg-amber-50/30 dark:bg-amber-950/20">
          <CardContent className="p-5">
            <h3 className="text-base font-bold text-slate-900 dark:text-white mb-3">Add Client</h3>
            <form onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <Input
                placeholder="Full Name *"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                className="bg-white dark:bg-[#111629] dark:border-[#26304D] dark:text-white"
              />
              <Input
                placeholder="Phone Number *"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                required
                className="bg-white dark:bg-[#111629] dark:border-[#26304D] dark:text-white"
              />
              <Input
                type="email"
                placeholder="Email Address"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="bg-white dark:bg-[#111629] dark:border-[#26304D] dark:text-white"
              />
              <Input
                placeholder="City"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="bg-white dark:bg-[#111629] dark:border-[#26304D] dark:text-white"
              />
              <Input
                placeholder="Company / Organization"
                value={company}
                onChange={(e) => setCompany(e.target.value)}
                className="bg-white dark:bg-[#111629] dark:border-[#26304D] dark:text-white"
              />
              <div className="flex gap-2">
                <Button type="submit" className="bg-amber-500 text-slate-950 flex-1 font-semibold cursor-pointer">
                  Save
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setShowAddModal(false)}
                  className="cursor-pointer dark:border-[#26304D] dark:text-slate-300"
                >
                  Cancel
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      {/* Clients Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {clients.map((client) => (
          <Card key={client.id} className="border-slate-200 dark:border-[#232C47] bg-white dark:bg-[#151B2E] hover:shadow-xs transition">
            <CardContent className="p-5 space-y-3">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-full bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 font-bold flex items-center justify-center text-sm border border-amber-200 dark:border-amber-800">
                    {client.name.charAt(0)}
                  </div>
                  <div>
                    <h4 className="font-bold text-slate-900 dark:text-white text-base">{client.name}</h4>
                    {client.company && (
                      <p className="text-xs text-slate-500 dark:text-[#8E98B8] flex items-center gap-1">
                        <Building className="h-3 w-3" /> {client.company}
                      </p>
                    )}
                  </div>
                </div>
              </div>

              <div className="space-y-1.5 text-xs text-slate-600 dark:text-slate-300 pt-2 border-t border-slate-100 dark:border-[#232C47]">
                <div className="flex items-center gap-2">
                  <Phone className="h-3.5 w-3.5 text-slate-400" />
                  <span>{client.phone}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Mail className="h-3.5 w-3.5 text-slate-400" />
                  <span className="truncate">{client.email}</span>
                </div>
                {client.city && (
                  <div className="flex items-center gap-2">
                    <MapPin className="h-3.5 w-3.5 text-slate-400" />
                    <span>{client.city}, {client.country || 'India'}</span>
                  </div>
                )}
                <div className="flex items-center gap-2 text-slate-400 dark:text-slate-500 text-[11px] pt-1">
                  <Calendar className="h-3 w-3" />
                  <span>Added {formatDate(client.createdAt)}</span>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
};
