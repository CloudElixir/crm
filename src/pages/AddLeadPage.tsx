import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, PlusCircle } from 'lucide-react';
import { useQuotation } from '@/context/QuotationContext';
import { LeadTemperature } from '@/types/quotation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export const AddLeadPage: React.FC = () => {
  const navigate = useNavigate();
  const { addLead } = useQuotation();

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [destination, setDestination] = useState('');
  const [temperature, setTemperature] = useState<LeadTemperature>('Fresh');
  const [tripDuration, setTripDuration] = useState('5N/6D');
  const [budget, setBudget] = useState<number>(75000);
  const [assignee, setAssignee] = useState('Venkay');
  const [followUpDate, setFollowUpDate] = useState('');
  const [tag, setTag] = useState<'domestic' | 'international'>('international');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !phone || !destination) return;

    addLead({
      name,
      phone,
      email,
      destination,
      temperature,
      tripDuration,
      budget: Number(budget),
      assignee,
      status: 'In Progress',
      followUpDate: followUpDate || undefined,
      tags: [tag],
    });

    navigate('/leads');
  };

  return (
    <div className="bg-[#F4F6FB] min-h-[calc(100vh-56px)] p-6">
      <div className="max-w-3xl mx-auto space-y-6">
        {/* Top Header */}
        <div className="flex items-center gap-3 border-b border-slate-200 pb-4">
          <Button
            variant="outline"
            size="sm"
            onClick={() => navigate('/leads')}
            className="gap-1.5 rounded-full"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Back to Leads</span>
          </Button>
          <div>
            <h1 className="text-xl font-bold text-slate-900">Add New Lead</h1>
            <p className="text-xs text-slate-500">Capture inquiry details and assign to sales workflow.</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <Card className="border-slate-200 shadow-sm rounded-2xl">
            <CardHeader className="py-4 px-6 border-b border-slate-100">
              <CardTitle className="text-sm font-bold text-slate-900">Lead Contact & Trip Details</CardTitle>
            </CardHeader>
            <CardContent className="p-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1">
                  Customer Name *
                </label>
                <Input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Ramesh Patel"
                  required
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1">
                  Phone Number *
                </label>
                <Input
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="e.g. +91 98234 56789"
                  required
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1">
                  Email Address
                </label>
                <Input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="e.g. ramesh@example.com"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1">
                  Desired Destination *
                </label>
                <Input
                  value={destination}
                  onChange={(e) => setDestination(e.target.value)}
                  placeholder="e.g. Switzerland or Bali"
                  required
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1">
                  Lead Temperature
                </label>
                <select
                  value={temperature}
                  onChange={(e) => setTemperature(e.target.value as LeadTemperature)}
                  className="w-full h-9 rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-xs focus:outline-none focus:ring-1 focus:ring-[#5B46F6]"
                >
                  <option value="Fresh">Fresh (New Inquiry)</option>
                  <option value="Hot">Hot (Ready to Book)</option>
                  <option value="Warm">Warm (Exploring Options)</option>
                  <option value="Cold">Cold (Future Consideration)</option>
                </select>
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1">
                  Trip Duration
                </label>
                <Input
                  value={tripDuration}
                  onChange={(e) => setTripDuration(e.target.value)}
                  placeholder="e.g. 5N/6D"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1">
                  Estimated Budget (₹)
                </label>
                <Input
                  type="number"
                  value={budget}
                  onChange={(e) => setBudget(Number(e.target.value))}
                  step={5000}
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1">
                  Travel Type
                </label>
                <select
                  value={tag}
                  onChange={(e) => setTag(e.target.value as any)}
                  className="w-full h-9 rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-xs focus:outline-none focus:ring-1 focus:ring-[#5B46F6]"
                >
                  <option value="international">International</option>
                  <option value="domestic">Domestic</option>
                </select>
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1">
                  Assignee
                </label>
                <Input
                  value={assignee}
                  onChange={(e) => setAssignee(e.target.value)}
                  placeholder="Assigned agent"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1">
                  Next Follow-Up Date
                </label>
                <Input
                  type="date"
                  value={followUpDate}
                  onChange={(e) => setFollowUpDate(e.target.value)}
                />
              </div>
            </CardContent>
          </Card>

          <div className="flex items-center justify-end gap-3">
            <Button
              type="button"
              variant="outline"
              onClick={() => navigate('/leads')}
              className="rounded-full"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              className="bg-gradient-to-r from-[#5B46F6] to-[#4F6EF7] text-white rounded-full font-semibold gap-2 shadow-sm hover:opacity-95"
            >
              <PlusCircle className="w-4 h-4" />
              <span>Save Lead</span>
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddLeadPage;
