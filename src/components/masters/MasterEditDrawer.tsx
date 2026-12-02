import React, { useEffect } from 'react';
import { X, Check } from 'lucide-react';

interface MasterEditDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  onSubmit?: (e: React.FormEvent) => void;
  submitLabel?: string;
  maxWidth?: string;
  children: React.ReactNode;
}

export const MasterEditDrawer: React.FC<MasterEditDrawerProps> = ({
  isOpen,
  onClose,
  title,
  subtitle,
  onSubmit,
  submitLabel = 'Update',
  maxWidth = 'max-w-[440px]',
  children,
}) => {
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = 'unset';
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/45 backdrop-blur-[1px] animate-in fade-in duration-200">
      {/* Clickable Backdrop overlay */}
      <div className="absolute inset-0" onClick={onClose} />

      {/* Drawer Panel */}
      <div className={`relative w-full ${maxWidth} h-full bg-white dark:bg-[#151B2E] shadow-2xl flex flex-col justify-between overflow-hidden animate-in slide-in-from-right duration-200 z-10`}>
        {/* Indigo Gradient Header */}
        <div className="bg-gradient-to-r from-[#5B46F6] to-[#6366F1] px-6 py-5 text-white relative shrink-0 shadow-xs">
          <button
            type="button"
            onClick={onClose}
            className="w-7 h-7 rounded-full flex items-center justify-center text-white/80 hover:text-white hover:bg-white/10 absolute right-5 top-5 transition cursor-pointer"
            title="Close drawer"
          >
            <X className="w-4 h-4" />
          </button>
          <h2 className="text-[19px] font-bold tracking-tight">{title}</h2>
          {subtitle && (
            <p className="text-[12.5px] text-white/85 leading-relaxed mt-1 pr-6">
              {subtitle}
            </p>
          )}
        </div>

        {/* Scrollable Form Body */}
        <form onSubmit={onSubmit} id="master-drawer-form" className="flex-1 overflow-y-auto p-6 space-y-5">
          {children}
        </form>

        {/* Sticky Bottom Action Footer */}
        <div className="px-6 py-4 border-t border-[#F1F5F9] dark:border-[#232C47] bg-white dark:bg-[#151B2E] flex items-center justify-end gap-3 shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-[13.5px] font-semibold text-[#475569] dark:text-[#CBD5E1] hover:text-[#0F172A] dark:hover:text-white cursor-pointer transition"
          >
            Cancel
          </button>
          <button
            type="submit"
            form="master-drawer-form"
            className="bg-[#5B46F6] hover:bg-[#4F46E5] text-white rounded-xl px-6 py-2 text-[13.5px] font-semibold shadow-xs cursor-pointer transition inline-flex items-center gap-1.5"
          >
            <Check className="w-4 h-4" />
            <span>{submitLabel}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
