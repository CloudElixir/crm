import React, { useContext, useEffect, useState } from 'react';
import { QuotationContext } from '@/context/QuotationContext';

export const SKYRA_DEFAULT_LOGO = '/skyra-logo-header.webp';
export const SKYRA_DEFAULT_NAME = 'Skyra Holidays';
export const SKYRA_DEFAULT_TAGLINE = 'Fly Beyond Limits';

export interface SkyraLogoProps {
  variant?: 'full' | 'header' | 'pdf-badge';
  size?: 'sm' | 'md' | 'lg';
  collapsed?: boolean;
  logoUrl?: string;
  companyName?: string;
  tagline?: string;
  className?: string;
  titleClassName?: string;
  subtitleClassName?: string;
}

export const SkyraLogo: React.FC<SkyraLogoProps> = ({
  variant = 'full',
  size = 'md',
  collapsed = false,
  logoUrl,
  companyName,
  tagline,
  className = '',
  titleClassName = 'text-white',
  subtitleClassName = 'text-[#93C5FD]',
}) => {
  const ctx = useContext(QuotationContext);
  const resolvedLogo =
    logoUrl?.trim() ||
    ctx?.companyProfile?.logoUrl?.trim() ||
    SKYRA_DEFAULT_LOGO;
  const resolvedName =
    companyName?.trim() ||
    ctx?.companyProfile?.name?.trim() ||
    SKYRA_DEFAULT_NAME;
  const resolvedTagline =
    tagline?.trim() ||
    ctx?.companyProfile?.tagline?.trim() ||
    SKYRA_DEFAULT_TAGLINE;

  const [imgSrc, setImgSrc] = useState(resolvedLogo);

  useEffect(() => {
    setImgSrc(resolvedLogo);
  }, [resolvedLogo]);

  const handleImageError = () => {
    if (imgSrc !== SKYRA_DEFAULT_LOGO) {
      setImgSrc(SKYRA_DEFAULT_LOGO);
    }
  };

  if (variant === 'pdf-badge') {
    return (
      <div
        className={`inline-flex items-center gap-2.5 bg-white/95 backdrop-blur-xs px-3.5 py-2 rounded-xl shadow-md border border-white/80 ${className}`}
      >
        <img
          src={imgSrc}
          alt={`${resolvedName} — ${resolvedTagline}`}
          onError={handleImageError}
          className="h-11 w-auto object-contain select-none"
        />
      </div>
    );
  }

  if (variant === 'header') {
    return (
      <div className={`flex items-center gap-2.5 min-w-0 ${className}`}>
        <div className="w-9 h-9 rounded-xl bg-white p-1 flex items-center justify-center shrink-0 shadow-sm border border-white/80 overflow-hidden">
          <img
            src={imgSrc}
            alt={resolvedName}
            onError={handleImageError}
            className="w-full h-full object-contain select-none"
          />
        </div>
        {!collapsed && (
          <div className="min-w-0">
            <span
              className={`font-bold text-[15px] leading-tight tracking-tight truncate block ${titleClassName}`}
            >
              {resolvedName}
            </span>
            <span
              className={`text-[11px] font-medium tracking-tight truncate block ${subtitleClassName}`}
            >
              {resolvedTagline}
            </span>
          </div>
        )}
      </div>
    );
  }

  const sizeClass =
    size === 'sm' ? 'h-10' : size === 'lg' ? 'h-20' : 'h-14';

  return (
    <div
      className={`inline-flex items-center justify-center bg-white rounded-2xl px-5 py-2.5 shadow-sm border border-[#E2E8F0]/80 ${className}`}
    >
      <img
        src={imgSrc}
        alt={`${resolvedName} — ${resolvedTagline}`}
        onError={handleImageError}
        className={`${sizeClass} w-auto object-contain select-none`}
      />
    </div>
  );
};

export default SkyraLogo;
