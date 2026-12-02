import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams, useLocation } from 'react-router-dom';
import {
  Info,
  ShieldCheck,
  Users,
  User,
  Lock,
  Eye,
  EyeOff,
  AlertTriangle,
  Plane,
  Hotel,
  Car,
  Palmtree,
  Globe,
  Headphones,
  Check,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { UserRole } from '@/types/quotation';
import { SkyraLogo } from '@/components/common/SkyraLogo';

export const LoginPage: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams, setSearchParams] = useSearchParams();
  const { login, sessionExpired, setSessionExpired, deactivatedNotice, clearDeactivatedNotice } = useAuth();

  // Service selector state: 'flights' | 'hotels' | 'transfers' | 'packages'
  const [activeService, setActiveService] = useState<'flights' | 'hotels' | 'transfers' | 'packages'>('flights');

  // Role selector state: 'admin' (Agency Admin -> 'Agency Admin') | 'agent' (Travel Agent -> 'Company User')
  const [selectedRole, setSelectedRole] = useState<'admin' | 'agent'>('admin');

  // Input states
  const [username, setUsername] = useState('admin_tcr');
  const [password, setPassword] = useState('Travel@2026');
  const [showPassword, setShowPassword] = useState(false);

  // Validation error state
  const [hasError, setHasError] = useState(false);
  const [generalError, setGeneralError] = useState<string | null>(null);
  const [usernameError, setUsernameError] = useState(false);
  const [passwordError, setPasswordError] = useState(false);

  // Session expired banner
  const isExplicitExpired = searchParams.get('expired') === 'true' || sessionExpired;
  const [showExpiredBanner, setShowExpiredBanner] = useState<boolean>(isExplicitExpired);

  useEffect(() => {
    if (searchParams.get('expired') === 'true' || sessionExpired) {
      setShowExpiredBanner(true);
    }
    if (location.state?.deactivated) {
      setGeneralError('Account deactivated by Admin. Contact Harish.');
    }
  }, [searchParams, sessionExpired, location.state]);

  const clearExpiredNotice = () => {
    if (showExpiredBanner) setShowExpiredBanner(false);
    if (sessionExpired) setSessionExpired(false);
    clearDeactivatedNotice();
    setGeneralError(null);
    if (searchParams.get('expired')) {
      const nextParams = new URLSearchParams(searchParams);
      nextParams.delete('expired');
      setSearchParams(nextParams, { replace: true });
    }
  };

  const handleUsernameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setUsername(e.target.value);
    clearExpiredNotice();
    if (usernameError) setUsernameError(false);
    if (hasError && e.target.value.trim() && password.trim()) setHasError(false);
  };

  const handlePasswordChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setPassword(e.target.value);
    clearExpiredNotice();
    if (passwordError) setPasswordError(false);
    if (hasError && username.trim() && e.target.value.trim()) setHasError(false);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const isUserEmpty = !username.trim();
    const isPassEmpty = !password.trim();

    if (isUserEmpty || isPassEmpty) {
      setHasError(true);
      setUsernameError(isUserEmpty);
      setPasswordError(isPassEmpty);
      return;
    }

    clearExpiredNotice();

    // Map UI role to Context UserRole
    const userRole: UserRole = selectedRole === 'admin' ? 'Agency Admin' : 'Company User';
    const result = login(username.trim(), userRole, password);
    if (!result.success) {
      setGeneralError(result.error || 'Login failed.');
      return;
    }
    navigate('/leads');
  };

  return (
    <div className="min-h-screen w-full grid grid-cols-1 lg:grid-cols-2 bg-[#0A101F] overflow-hidden">
      {/* ========================================================= */}
      {/* LEFT HERO COLUMN                                          */}
      {/* ========================================================= */}
      <div className="relative hidden lg:flex flex-col justify-between p-8 xl:p-14 min-h-screen select-none overflow-hidden bg-[#0A101F]">
        {/* Full-bleed mountain sunset background */}
        <div
          className="absolute inset-0 bg-cover bg-center transition-all duration-700 pointer-events-none"
          style={{
            backgroundImage:
              "url('/mountain-sunset.svg'), url('https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=1920&q=80')",
            backgroundPosition: 'center bottom',
          }}
        />

        {/* Ambient warm sunset glow orbs */}
        <div className="pointer-events-none absolute bottom-1/4 -right-10 w-[420px] h-[420px] rounded-full bg-amber-500/20 blur-[110px]" />
        <div className="pointer-events-none absolute bottom-1/3 left-1/3 w-[300px] h-[300px] rounded-full bg-orange-500/15 blur-[90px]" />

        {/* Dark gradient overlay */}
        <div className="bg-gradient-to-t from-[#0A101F]/95 via-[#0A101F]/40 to-black/30 absolute inset-0 pointer-events-none" />

        {/* --------------------------------------------------------- */}
        {/* 1. HEADER ROW                                             */}
        {/* --------------------------------------------------------- */}
        <div className="relative z-10 flex items-center justify-between shrink-0 mb-4 w-full">
          {/* Brand Logo */}
          <SkyraLogo variant="header" />

          {/* Right Status Pills */}
          <div className="flex items-center gap-3 text-[12px] font-medium text-white/90">
            {/* Pill 1: Real-Time Bookings */}
            <div className="bg-black/40 backdrop-blur-md px-3.5 py-1.5 rounded-full border border-white/15 inline-flex items-center gap-1.5 shadow-xs">
              <span className="w-2 h-2 rounded-full bg-emerald-400 shadow-[0_0_8px_#34D399] animate-pulse" />
              <span>Real-Time Bookings</span>
            </div>

            {/* Pill 2: Global Coverage */}
            <div className="bg-black/40 backdrop-blur-md px-3.5 py-1.5 rounded-full border border-white/15 inline-flex items-center gap-1.5 shadow-xs">
              <Plane className="w-3.5 h-3.5 text-white/80" />
              <span>Global Coverage</span>
            </div>
          </div>
        </div>

        {/* --------------------------------------------------------- */}
        {/* 2. CENTER STACK (Service Cards + Headline + Arc)          */}
        {/* --------------------------------------------------------- */}
        <div className="relative z-10 my-auto py-6 flex flex-col items-start max-w-[540px] w-full text-left">
          {/* Service Cards Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 w-full shrink-0 mb-8">
            {/* 1. Flights */}
            <button
              type="button"
              onClick={() => setActiveService('flights')}
              className={`backdrop-blur-xl border rounded-2xl p-4 flex flex-col items-center text-center cursor-pointer transition-all duration-300 ${
                activeService === 'flights'
                  ? 'bg-white/[0.12] border-sky-400/50 shadow-lg shadow-sky-500/10'
                  : 'bg-white/[0.08] border-white/15 hover:bg-white/[0.12]'
              }`}
            >
              <Plane
                className={`w-5 h-5 mb-2 transition-colors ${
                  activeService === 'flights' ? 'text-sky-400' : 'text-white/80'
                }`}
              />
              <span className="text-white font-semibold text-[13px]">Flights</span>
              {activeService === 'flights' && (
                <span className="w-8 h-1 bg-sky-400 rounded-full mt-2 shadow-[0_0_8px_#38BDF8]" />
              )}
            </button>

            {/* 2. Hotels */}
            <button
              type="button"
              onClick={() => setActiveService('hotels')}
              className={`backdrop-blur-xl border rounded-2xl p-4 flex flex-col items-center text-center cursor-pointer transition-all duration-300 ${
                activeService === 'hotels'
                  ? 'bg-white/[0.12] border-sky-400/50 shadow-lg shadow-sky-500/10'
                  : 'bg-white/[0.08] border-white/15 hover:bg-white/[0.12]'
              }`}
            >
              <Hotel
                className={`w-5 h-5 mb-2 transition-colors ${
                  activeService === 'hotels' ? 'text-sky-400' : 'text-white/80'
                }`}
              />
              <span className="text-white font-semibold text-[13px]">Hotels</span>
              {activeService === 'hotels' && (
                <span className="w-8 h-1 bg-sky-400 rounded-full mt-2 shadow-[0_0_8px_#38BDF8]" />
              )}
            </button>

            {/* 3. Transfers */}
            <button
              type="button"
              onClick={() => setActiveService('transfers')}
              className={`backdrop-blur-xl border rounded-2xl p-4 flex flex-col items-center text-center cursor-pointer transition-all duration-300 ${
                activeService === 'transfers'
                  ? 'bg-white/[0.12] border-sky-400/50 shadow-lg shadow-sky-500/10'
                  : 'bg-white/[0.08] border-white/15 hover:bg-white/[0.12]'
              }`}
            >
              <Car
                className={`w-5 h-5 mb-2 transition-colors ${
                  activeService === 'transfers' ? 'text-sky-400' : 'text-white/80'
                }`}
              />
              <span className="text-white font-semibold text-[13px]">Transfers</span>
              {activeService === 'transfers' && (
                <span className="w-8 h-1 bg-sky-400 rounded-full mt-2 shadow-[0_0_8px_#38BDF8]" />
              )}
            </button>

            {/* 4. Holiday Packages */}
            <button
              type="button"
              onClick={() => setActiveService('packages')}
              className={`backdrop-blur-xl border rounded-2xl p-4 flex flex-col items-center text-center cursor-pointer transition-all duration-300 ${
                activeService === 'packages'
                  ? 'bg-white/[0.12] border-sky-400/50 shadow-lg shadow-sky-500/10'
                  : 'bg-white/[0.08] border-white/15 hover:bg-white/[0.12]'
              }`}
            >
              <Palmtree
                className={`w-5 h-5 mb-2 transition-colors ${
                  activeService === 'packages' ? 'text-sky-400' : 'text-white/80'
                }`}
              />
              <span className="text-white font-semibold text-[13px] leading-tight">
                Holiday Packages
              </span>
              {activeService === 'packages' && (
                <span className="w-8 h-1 bg-sky-400 rounded-full mt-2 shadow-[0_0_8px_#38BDF8]" />
              )}
            </button>
          </div>

          {/* Hero Typography */}
          <div className="space-y-3 mb-4 w-full">
            <h1 className="text-[44px] xl:text-[52px] font-extrabold tracking-tight text-white leading-[1.1]">
              <span>Plan. Book. </span>
              <span className="italic bg-gradient-to-r from-sky-400 via-sky-300 to-indigo-200 bg-clip-text text-transparent">
                Explore.
              </span>
            </h1>
            <p className="text-[14.5px] text-white/80 leading-relaxed mt-3 max-w-[440px]">
              Your trusted travel partner for seamless journeys across the globe.
            </p>
          </div>

          {/* Dashed Flight Arc SVG */}
          <div className="relative w-full max-w-[340px] h-10 my-2 pointer-events-none">
            <svg
              className="w-full h-full overflow-visible"
              viewBox="0 0 340 40"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              {/* Origin Marker */}
              <circle cx="10" cy="30" r="7" fill="#0284C7" fillOpacity="0.25" className="animate-ping" />
              <circle cx="10" cy="30" r="4" fill="#38BDF8" />
              <circle cx="10" cy="30" r="1.5" fill="#FFFFFF" />

              {/* Dotted Flight Path */}
              <path
                d="M 10 30 Q 160 -10 320 25"
                stroke="#FFFFFF"
                strokeWidth="1.75"
                strokeDasharray="4 6"
                strokeLinecap="round"
                opacity="0.85"
              />

              {/* Banking Airplane */}
              <g transform="translate(320, 25) rotate(15)">
                <path
                  d="M 0 0 L 12 -3 L 15 -1 L 7 3 L 10 9 L 7 9 L 3 5 L -2 5 L 0 0 Z"
                  fill="#FFFFFF"
                  filter="drop-shadow(0 2px 4px rgba(0,0,0,0.6))"
                />
              </g>
            </svg>
          </div>
        </div>

        {/* --------------------------------------------------------- */}
        {/* 3. BOTTOM STATISTICS STRIP                                */}
        {/* --------------------------------------------------------- */}
        <div className="relative z-10 pt-6 border-t border-white/10 grid grid-cols-3 gap-4 text-white/90 shrink-0 mt-auto w-full">
          {/* Stat 1: 300+ Destinations */}
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-white/[0.08] border border-white/10 flex items-center justify-center shrink-0">
              <Globe className="w-5 h-5 text-sky-400" />
            </div>
            <div>
              <div className="text-[14px] font-bold text-white leading-tight">300+</div>
              <div className="text-[11.5px] text-white/60">Destinations</div>
            </div>
          </div>

          {/* Stat 2: Best Price Guaranteed */}
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-white/[0.08] border border-white/10 flex items-center justify-center shrink-0">
              <ShieldCheck className="w-5 h-5 text-emerald-400" />
            </div>
            <div>
              <div className="text-[14px] font-bold text-white leading-tight">Best Price</div>
              <div className="text-[11.5px] text-white/60">Guaranteed</div>
            </div>
          </div>

          {/* Stat 3: 24x7 Travel Support */}
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-white/[0.08] border border-white/10 flex items-center justify-center shrink-0">
              <Headphones className="w-5 h-5 text-amber-400" />
            </div>
            <div>
              <div className="text-[14px] font-bold text-white leading-tight">24x7</div>
              <div className="text-[11.5px] text-white/60">Travel Support</div>
            </div>
          </div>
        </div>
      </div>

      {/* ========================================================= */}
      {/* RIGHT LOGIN COLUMN                                        */}
      {/* ========================================================= */}
      <div className="relative flex items-center justify-center p-6 sm:p-10 bg-[#070C18] min-h-screen overflow-hidden">
        {/* Ambient Glow: Warm amber radial light */}
        <div className="absolute w-[450px] h-[450px] rounded-full bg-amber-500/10 blur-[130px] pointer-events-none" />

        {/* Tropical Palm Fronds / Tree Shadows in Top Right */}
        <div className="pointer-events-none absolute -top-4 -right-4 w-[380px] h-[380px] z-0 select-none overflow-hidden opacity-85">
          <svg viewBox="0 0 380 380" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-full">
            <g opacity="0.9" filter="drop-shadow(-10px 15px 25px rgba(0,0,0,0.8))">
              <path d="M 380 0 Q 280 80 140 180" stroke="#0E1B2D" strokeWidth="4" strokeLinecap="round" />
              <path d="M 320 40 Q 260 20 220 50" stroke="#162942" strokeWidth="3" strokeLinecap="round" />
              <path d="M 300 60 Q 220 50 170 90" stroke="#162942" strokeWidth="3.5" strokeLinecap="round" />
              <path d="M 280 75 Q 190 70 130 120" stroke="#122137" strokeWidth="3.5" strokeLinecap="round" />
              <path d="M 250 95 Q 160 100 100 160" stroke="#122137" strokeWidth="3.5" strokeLinecap="round" />
              <path d="M 220 120 Q 140 130 80 200" stroke="#0E1B2D" strokeWidth="3.5" strokeLinecap="round" />
              <path d="M 190 145 Q 120 170 70 240" stroke="#0A1524" strokeWidth="3" strokeLinecap="round" />
              <path d="M 160 165 Q 110 200 60 280" stroke="#08101C" strokeWidth="2.5" strokeLinecap="round" />

              <path d="M 380 70 Q 290 160 180 310" stroke="#0A1524" strokeWidth="3.5" strokeLinecap="round" />
              <path d="M 330 110 Q 260 120 200 170" stroke="#14253B" strokeWidth="3" strokeLinecap="round" />
              <path d="M 300 140 Q 220 160 160 220" stroke="#101F33" strokeWidth="3" strokeLinecap="round" />
              <path d="M 270 180 Q 200 210 140 280" stroke="#0D1A2B" strokeWidth="3" strokeLinecap="round" />
              <path d="M 230 230 Q 170 270 120 350" stroke="#091321" strokeWidth="2.5" strokeLinecap="round" />

              <path d="M 380 20 Q 240 120 110 250" stroke="#02050B" strokeWidth="18" strokeLinecap="round" opacity="0.45" filter="blur(12px)" />
              <path d="M 380 90 Q 260 200 150 340" stroke="#02050B" strokeWidth="16" strokeLinecap="round" opacity="0.4" filter="blur(14px)" />
            </g>
          </svg>
        </div>

        {/* Passport & Boarding Pass in Bottom Right Corner */}
        <div className="hidden sm:block absolute -bottom-8 -right-6 pointer-events-none opacity-85 select-none rotate-12 transition-transform hover:rotate-6 z-0">
          <div className="relative w-44 h-56 bg-gradient-to-br from-[#0c1a36] to-[#060c1c] rounded-2xl border border-white/20 p-4 shadow-[0_20px_50px_rgba(0,0,0,0.8)] text-white">
            <div className="absolute -top-6 -left-4 w-36 h-20 bg-sky-100/95 text-slate-800 rounded-lg -rotate-12 border border-sky-300 p-2 shadow-md">
              <div className="flex items-center justify-between text-[8px] font-bold tracking-wider text-sky-800 uppercase">
                <span>Boarding Pass</span>
                <span>GATE 4B</span>
              </div>
              <div className="text-[10px] font-extrabold mt-1">BLR ✈ DXB</div>
              <div className="mt-1 border-t border-dashed border-sky-400/60 pt-0.5 text-[7px] text-slate-500">
                CLASS: FIRST / SEAT 02A
              </div>
            </div>

            <div className="text-center pt-8">
              <div className="text-[8px] tracking-[0.25em] text-white/50 uppercase font-bold">
                PASSPORT
              </div>
              <div className="my-3 flex justify-center">
                <Globe className="w-10 h-10 text-amber-400/70" strokeWidth={1.25} />
              </div>
              <div className="text-[7px] tracking-[0.2em] text-white/40 uppercase">
                GLOBAL ACCESS
              </div>
            </div>
          </div>
        </div>

        {/* Frosted Glass Login Card */}
        <div className="w-full max-w-[460px] bg-white/[0.06] backdrop-blur-2xl border border-white/20 rounded-[28px] p-8 sm:p-10 shadow-[0_30px_90px_rgba(0,0,0,0.6)] relative z-10 text-left">
          {/* Centered Official Brand Logo Lockup */}
          <div className="flex flex-col items-center text-center mb-6">
            <SkyraLogo variant="full" size="md" />
            <p className="text-[13px] font-semibold text-[#38BDF8] mt-3 tracking-wide">
              Sign in to Skyra Holidays CRM
            </p>
          </div>

          {/* Welcome Header */}
          <div className="mb-4">
            <h2 className="text-[24px] font-extrabold text-white tracking-tight">
              Welcome back
            </h2>
            <p className="text-[13px] text-white/60 mt-1 leading-relaxed">
              Log in to manage your bookings, enquiries and travel plans.
            </p>
          </div>

          {/* Session Expired Banner if applicable */}
          {showExpiredBanner && (
            <div className="mt-4 rounded-xl bg-amber-500/15 border border-amber-500/30 px-3.5 py-2.5 flex items-start gap-2.5 text-amber-200 text-[12.5px]">
              <Info className="w-4 h-4 text-amber-400 mt-0.5 shrink-0" />
              <span>Your session has expired. Please log in again.</span>
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} noValidate>
            {/* "Sign in as" Role Selector */}
            <div className="mt-6 mb-2 text-[12.5px] font-medium text-white/70">
              Sign in as
            </div>
            <div className="grid grid-cols-2 gap-3.5">
              {/* Card 1: Agency Admin */}
              <button
                type="button"
                onClick={() => setSelectedRole('admin')}
                className={`rounded-2xl p-3.5 text-left relative transition-all duration-200 cursor-pointer ${
                  selectedRole === 'admin'
                    ? 'bg-[#0B132B]/80 border-[1.5px] border-[#38BDF8] text-white shadow-lg'
                    : 'bg-white/[0.04] border border-white/10 text-white/70 hover:bg-white/[0.08]'
                }`}
              >
                {selectedRole === 'admin' && (
                  <div className="absolute top-2.5 right-2.5 w-5 h-5 rounded-full bg-[#38BDF8] text-[#0A101F] flex items-center justify-center shadow-xs">
                    <Check className="w-3 h-3 stroke-[3]" />
                  </div>
                )}
                <div
                  className={`w-8 h-8 rounded-xl flex items-center justify-center mb-2 ${
                    selectedRole === 'admin'
                      ? 'bg-sky-500/20 text-[#38BDF8]'
                      : 'bg-white/10 text-white/70'
                  }`}
                >
                  <Users className="w-4 h-4" />
                </div>
                <div className="font-semibold text-[13.5px] text-white">Agency Admin</div>
                <div className="text-[11.5px] text-white/60 mt-0.5">Full system access</div>
              </button>

              {/* Card 2: Travel Agent */}
              <button
                type="button"
                onClick={() => setSelectedRole('agent')}
                className={`rounded-2xl p-3.5 text-left relative transition-all duration-200 cursor-pointer ${
                  selectedRole === 'agent'
                    ? 'bg-[#0B132B]/80 border-[1.5px] border-[#38BDF8] text-white shadow-lg'
                    : 'bg-white/[0.04] border border-white/10 text-white/70 hover:bg-white/[0.08]'
                }`}
              >
                {selectedRole === 'agent' && (
                  <div className="absolute top-2.5 right-2.5 w-5 h-5 rounded-full bg-[#38BDF8] text-[#0A101F] flex items-center justify-center shadow-xs">
                    <Check className="w-3 h-3 stroke-[3]" />
                  </div>
                )}
                <div
                  className={`w-8 h-8 rounded-xl flex items-center justify-center mb-2 ${
                    selectedRole === 'agent'
                      ? 'bg-sky-500/20 text-[#38BDF8]'
                      : 'bg-white/10 text-white/70'
                  }`}
                >
                  <User className="w-4 h-4" />
                </div>
                <div className="font-semibold text-[13.5px] text-white">Travel Agent</div>
                <div className="text-[11.5px] text-white/60 mt-0.5">Manage bookings only</div>
              </button>
            </div>

            {/* Inputs */}
            <div className="mt-6 space-y-4">
              {/* Username Field */}
              <div>
                <label
                  htmlFor="username"
                  className="block text-[12.5px] font-medium text-white/80 mb-1.5"
                >
                  Username
                </label>
                <div
                  className={`h-11 rounded-xl px-3.5 flex items-center gap-3 border transition-all ${
                    usernameError
                      ? 'border-red-400 bg-red-500/10'
                      : 'border-white/15 bg-white/[0.06] focus-within:border-[#38BDF8] focus-within:ring-2 focus-within:ring-[#38BDF8]/20'
                  }`}
                >
                  <User className="w-4 h-4 text-white/50 shrink-0" />
                  <input
                    id="username"
                    type="text"
                    value={username}
                    onChange={handleUsernameChange}
                    placeholder="Enter your username"
                    className="w-full text-[13.5px] text-white placeholder:text-white/30 outline-none bg-transparent"
                    autoComplete="username"
                  />
                </div>
              </div>

              {/* Password Field */}
              <div>
                <label
                  htmlFor="password"
                  className="block text-[12.5px] font-medium text-white/80 mb-1.5"
                >
                  Password
                </label>
                <div
                  className={`h-11 rounded-xl px-3.5 flex items-center gap-3 border transition-all ${
                    passwordError
                      ? 'border-red-400 bg-red-500/10'
                      : 'border-white/15 bg-white/[0.06] focus-within:border-[#38BDF8] focus-within:ring-2 focus-within:ring-[#38BDF8]/20'
                  }`}
                >
                  <Lock className="w-4 h-4 text-white/50 shrink-0" />
                  <input
                    id="password"
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={handlePasswordChange}
                    placeholder="Enter your password"
                    className="w-full text-[13.5px] text-white placeholder:text-white/30 outline-none bg-transparent"
                    autoComplete="current-password"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="text-white/50 hover:text-white p-1 transition-colors cursor-pointer"
                    tabIndex={-1}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </div>
            </div>

            {/* General / Deactivation Error Banner */}
            {(generalError || deactivatedNotice) && (
              <div className="mt-3.5 rounded-xl bg-red-500/15 border border-red-500/30 px-3.5 py-2.5 flex items-center gap-2 text-red-200 text-[12.5px]">
                <AlertTriangle className="w-4 h-4 text-red-400 shrink-0" />
                <span>{generalError || deactivatedNotice}</span>
              </div>
            )}

            {/* Validation Error Banner */}
            {hasError && (
              <div className="mt-3.5 rounded-xl bg-red-500/15 border border-red-500/30 px-3.5 py-2.5 flex items-center gap-2 text-red-200 text-[12.5px]">
                <AlertTriangle className="w-4 h-4 text-red-400 shrink-0" />
                <span>Please enter both username and password</span>
              </div>
            )}

            {/* Submit Button */}
            <button
              type="submit"
              className="w-full mt-6 py-3.5 px-6 rounded-xl bg-gradient-to-r from-[#38BDF8] via-[#60A5FA] to-[#6D28D9] hover:opacity-95 text-white font-semibold text-[14px] shadow-[0_10px_30px_rgba(56,189,248,0.3)] flex items-center justify-center gap-2 transition-all cursor-pointer active:scale-[0.99]"
            >
              <span>Log in →</span>
            </button>
          </form>

          {/* Security Footer */}
          <div className="mt-6 pt-4 border-t border-white/10 flex items-center justify-center gap-1.5 text-[12px] text-white/50 text-center">
            <Lock className="w-3.5 h-3.5 shrink-0" />
            <span>
              Secure sign-in · Trouble logging in?{' '}
              <a
                href="#support"
                onClick={(e) => {
                  e.preventDefault();
                  alert('Please contact your administrator or email support@skyraholidays.com');
                }}
                className="text-white/80 underline hover:text-white transition-colors"
              >
                Contact Support
              </a>
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
