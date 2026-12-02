import React from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import {
  Building2,
  Camera,
  Car,
  FileCheck2,
  Globe,
  Hotel,
  Image as ImageIcon,
  MapPin,
  MessageSquareQuote,
  PackagePlus,
  Plane,
  Ship,
  Star,
} from 'lucide-react';
import { useQuotation } from '@/context/QuotationContext';
import { useAuth } from '@/context/AuthContext';

export const MastersHubPage: React.FC = () => {
  const navigate = useNavigate();
  const { isAdmin, hasPermission } = useAuth();
  const {
    masterCities,
    masterDestinations,
    masterHotels,
    masterAirlines,
    masterCruises,
    masterVehicles,
    masterSightseeing,
    masterAddonServices,
    masterVisaTypes,
    masterTestimonials,
    guestReviews,
    pdfCoverPhotos,
  } = useQuotation();

  const canAccessAnyMaster =
    isAdmin ||
    hasPermission('master_city_list') ||
    hasPermission('master_dest_list') ||
    hasPermission('master_pdf_cover_list') ||
    hasPermission('master_guest_review_list');

  if (!canAccessAnyMaster) {
    return <Navigate to="/dashboard" replace state={{ accessDenied: true }} />;
  }

  const cards = [
    {
      title: 'Cities',
      description: 'Domestic and international hub cities and airport codes.',
      route: '/masters/cities',
      count: masterCities.length,
      icon: Building2,
      color: 'bg-sky-50 text-sky-600 dark:bg-sky-950/40 dark:text-sky-400',
    },
    {
      title: 'Destinations',
      description: 'States, countries, stops, and default policy templates.',
      route: '/masters/destinations',
      count: masterDestinations.length,
      icon: Globe,
      color: 'bg-indigo-50 text-[#5B46F6] dark:bg-indigo-950/40 dark:text-indigo-400',
    },
    {
      title: 'PDF Cover Photos',
      description: 'Destination-wise cover hero photography for Quotation PDF Page 1.',
      route: '/masters/pdf-cover-photos',
      count: pdfCoverPhotos.length,
      icon: ImageIcon,
      color: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/40 dark:text-emerald-400',
    },
    {
      title: 'Hotels',
      description: 'Curated stays, star categories, room types, and meal plans.',
      route: '/masters/hotels',
      count: masterHotels.length,
      icon: Hotel,
      color: 'bg-amber-50 text-amber-600 dark:bg-amber-950/40 dark:text-amber-400',
    },
    {
      title: 'Airlines',
      description: 'Airline carriers and IATA codes for flight sectors.',
      route: '/masters/airlines',
      count: masterAirlines.length,
      icon: Plane,
      color: 'bg-blue-50 text-blue-600 dark:bg-blue-950/40 dark:text-blue-400',
    },
    {
      title: 'Cruises',
      description: 'Cruise liners and cabin inventory.',
      route: '/masters/cruises',
      count: masterCruises.length,
      icon: Ship,
      color: 'bg-cyan-50 text-cyan-600 dark:bg-cyan-950/40 dark:text-cyan-400',
    },
    {
      title: 'Vehicles',
      description: 'Private cars, SUVs, coaches, and seating capacities.',
      route: '/masters/vehicles',
      count: masterVehicles.length,
      icon: Car,
      color: 'bg-violet-50 text-violet-600 dark:bg-violet-950/40 dark:text-violet-400',
    },
    {
      title: 'Sightseeing',
      description: 'Excursions, entry highlights, and day-wise activities.',
      route: '/masters/sightseeing',
      count: masterSightseeing.length,
      icon: Camera,
      color: 'bg-rose-50 text-rose-600 dark:bg-rose-950/40 dark:text-rose-400',
    },
    {
      title: 'Add-on Services',
      description: 'Optional upgrades, transfers, and special arrangements.',
      route: '/masters/addons',
      count: masterAddonServices.length,
      icon: PackagePlus,
      color: 'bg-teal-50 text-teal-600 dark:bg-teal-950/40 dark:text-teal-400',
    },
    {
      title: 'Visa Types',
      description: 'Visa checklists, requirements, and processing notes.',
      route: '/masters/visa-types',
      count: masterVisaTypes.length,
      icon: FileCheck2,
      color: 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300',
    },
    {
      title: 'Testimonials',
      description: 'Verified traveller feedback and trip reviews.',
      route: '/masters/testimonials',
      count: masterTestimonials.length,
      icon: MessageSquareQuote,
      color: 'bg-fuchsia-50 text-fuchsia-600 dark:bg-fuchsia-950/40 dark:text-fuchsia-400',
    },
    {
      title: 'Guest Reviews',
      description: 'Curated 5-star reviews printed on the Quotation PDF brochure.',
      route: '/masters/guest-reviews',
      count: guestReviews.length,
      icon: Star,
      color: 'bg-amber-50 text-amber-600 dark:bg-amber-950/40 dark:text-amber-400',
    },
  ];

  return (
    <div className="bg-[#F4F6FB] dark:bg-[#0E1324] min-h-[calc(100vh-56px)] p-6 space-y-5 transition-colors">
      <div>
        <h1 className="text-[22px] font-bold text-[#0F172A] dark:text-white tracking-tight inline-flex items-center gap-2">
          <MapPin className="w-5 h-5 text-[#5B46F6]" />
          <span>Master Data Hub</span>
        </h1>
        <p className="text-[13px] text-[#64748B] dark:text-[#8E98B8] mt-0.5">
          Manage all reusable travel catalogs, cover photography, and destination libraries for Skyra Holidays.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <button
              key={card.route}
              type="button"
              onClick={() => navigate(card.route)}
              className="text-left bg-white dark:bg-[#151B2E] rounded-2xl border border-[#E2E8F0] dark:border-[#232C47] hover:border-[#5B46F6] p-5 shadow-2xs transition-all flex flex-col justify-between gap-4 cursor-pointer group"
            >
              <div className="flex items-start justify-between gap-3">
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${card.color}`}>
                  <Icon className="w-5 h-5" />
                </div>
                <span className="px-2.5 py-0.5 rounded-full bg-[#F1F5F9] dark:bg-[#1E2640] text-[#475569] dark:text-[#CBD5E1] text-[11px] font-bold">
                  {card.count}
                </span>
              </div>
              <div>
                <h2 className="text-[15px] font-bold text-[#0F172A] dark:text-white group-hover:text-[#5B46F6] transition-colors">
                  {card.title}
                </h2>
                <p className="text-[12px] text-[#64748B] dark:text-[#8E98B8] mt-1 leading-relaxed">
                  {card.description}
                </p>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default MastersHubPage;
