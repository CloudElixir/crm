import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { X, ListChecks, LayoutList, Check } from 'lucide-react';

export const BUILDER_MODE_STORAGE_KEY = 'travel_crm_builder_mode';

export const getSavedBuilderMode = (): 'smart' | 'classic' | null => {
  try {
    const saved = localStorage.getItem(BUILDER_MODE_STORAGE_KEY);
    if (saved === 'smart' || saved === 'classic') {
      return saved;
    }
  } catch {
    // Ignore storage access errors
  }
  return null;
};

interface BuilderChooserModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (mode: 'smart' | 'classic', remember: boolean) => void;
  initialMode?: 'smart' | 'classic';
}

export const BuilderChooserModal: React.FC<BuilderChooserModalProps> = ({
  isOpen,
  onClose,
  onConfirm,
  initialMode = 'smart',
}) => {
  const [selectedMode, setSelectedMode] = useState<'smart' | 'classic'>(initialMode);
  const [rememberChoice, setRememberChoice] = useState<boolean>(false);

  useEffect(() => {
    if (isOpen) {
      setSelectedMode(initialMode);
      setRememberChoice(false);
    }
  }, [isOpen, initialMode]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleConfirm = () => {
    if (rememberChoice) {
      localStorage.setItem(BUILDER_MODE_STORAGE_KEY, selectedMode);
    }
    onConfirm(selectedMode, rememberChoice);
  };

  return createPortal(
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 backdrop-blur-[1px] p-4 text-left animate-in fade-in"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-[660px] rounded-2xl bg-white dark:bg-[#151B2E] shadow-2xl border border-[#E2E8F0] dark:border-[#232C47] p-6 space-y-5 relative"
      >
        {/* Top-right Close Button */}
        <button
          type="button"
          onClick={onClose}
          aria-label="Close modal"
          className="absolute top-5 right-5 w-8 h-8 rounded-lg text-[#64748B] hover:text-[#0F172A] dark:text-[#8E98B8] dark:hover:text-white hover:bg-slate-100 dark:hover:bg-[#1E2640] flex items-center justify-center transition-colors cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Header */}
        <div className="pr-8">
          <h2 className="text-[19px] font-bold text-[#0F172A] dark:text-white">
            Create a quotation
          </h2>
          <p className="text-[13px] text-[#64748B] dark:text-[#8E98B8] mt-0.5">
            Which builder do you want to use? Both save the quotation the same way.
          </p>
        </div>

        {/* ONLY 2 Mode Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {/* Card 1: Smart builder */}
          <button
            type="button"
            onClick={() => setSelectedMode('smart')}
            className={`cursor-pointer rounded-2xl p-5 transition-all text-left flex flex-col justify-between ${
              selectedMode === 'smart'
                ? 'border-2 border-[#5B46F6] bg-[#FAF9FF] dark:bg-indigo-950/25 shadow-xs'
                : 'border border-[#E2E8F0] dark:border-[#232C47] hover:border-[#CBD5E1] dark:hover:border-[#334155] bg-white dark:bg-[#111629]'
            }`}
          >
            <div>
              <div className="flex items-center justify-between">
                <div className="w-10 h-10 rounded-xl bg-[#F1F5F9] dark:bg-[#1E2640] text-[#475569] dark:text-[#CBD5E1] flex items-center justify-center">
                  <ListChecks className="w-5 h-5" />
                </div>
                <span className="bg-[#EEF2FF] dark:bg-indigo-950/60 text-[#5B46F6] dark:text-[#818CF8] text-[11px] font-bold px-2.5 py-0.5 rounded-full">
                  NEW
                </span>
              </div>

              <h3 className="text-[15.5px] font-bold text-[#0F172A] dark:text-white mt-3">
                Smart builder
              </h3>
              <p className="text-[12.5px] leading-relaxed text-[#64748B] dark:text-[#8E98B8] mt-1.5">
                One page of cards. What the lead already filled shows as short summaries; you finish only what is missing, with a live total.
              </p>
            </div>

            {selectedMode === 'smart' && (
              <div className="text-[12px] font-semibold text-[#5B46F6] dark:text-[#818CF8] mt-3 inline-flex items-center gap-1">
                <Check className="w-3.5 h-3.5" />
                <span>Selected</span>
              </div>
            )}
          </button>

          {/* Card 2: Classic builder */}
          <button
            type="button"
            onClick={() => setSelectedMode('classic')}
            className={`cursor-pointer rounded-2xl p-5 transition-all text-left flex flex-col justify-between ${
              selectedMode === 'classic'
                ? 'border-2 border-[#5B46F6] bg-[#FAF9FF] dark:bg-indigo-950/25 shadow-xs'
                : 'border border-[#E2E8F0] dark:border-[#232C47] hover:border-[#CBD5E1] dark:hover:border-[#334155] bg-white dark:bg-[#111629]'
            }`}
          >
            <div>
              <div className="flex items-center justify-between">
                <div className="w-10 h-10 rounded-xl bg-[#5B46F6] text-white flex items-center justify-center">
                  <LayoutList className="w-5 h-5" />
                </div>
                <span className="bg-[#F1F5F9] dark:bg-[#1E2640] text-[#475569] dark:text-[#94A3B8] text-[11px] font-bold px-2.5 py-0.5 rounded-full">
                  CURRENT
                </span>
              </div>

              <h3 className="text-[15.5px] font-bold text-[#0F172A] dark:text-white mt-3">
                Classic builder
              </h3>
              <p className="text-[12.5px] leading-relaxed text-[#64748B] dark:text-[#8E98B8] mt-1.5">
                The existing tabbed form, exactly as it works today.
              </p>
            </div>

            {selectedMode === 'classic' && (
              <div className="text-[12px] font-semibold text-[#5B46F6] dark:text-[#818CF8] mt-3 inline-flex items-center gap-1">
                <Check className="w-3.5 h-3.5" />
                <span>Selected</span>
              </div>
            )}
          </button>
        </div>

        {/* Footer Bar */}
        <div className="pt-4 border-t border-[#F1F5F9] dark:border-[#232C47] flex flex-wrap items-center justify-between gap-3">
          <label className="inline-flex items-center gap-2 cursor-pointer text-[13px] text-[#334155] dark:text-[#CBD5E1] select-none">
            <input
              type="checkbox"
              checked={rememberChoice}
              onChange={(e) => setRememberChoice(e.target.checked)}
              className="rounded border-[#E2E8F0] dark:border-[#26304D] text-[#5B46F6] focus:ring-[#5B46F6] w-4 h-4 cursor-pointer"
            />
            <span>Remember my choice and don&apos;t ask again</span>
          </label>

          <div className="flex items-center gap-2.5 ml-auto">
            <button
              type="button"
              onClick={onClose}
              className="bg-[#F8FAFC] hover:bg-[#F1F5F9] dark:bg-[#111629] dark:hover:bg-[#1E2640] border border-[#E2E8F0] dark:border-[#26304D] text-[#0F172A] dark:text-[#CBD5E1] rounded-xl px-4 py-2 text-[13px] font-semibold cursor-pointer transition-colors"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleConfirm}
              className="bg-[#5B46F6] hover:bg-[#4F46E5] text-white rounded-xl px-5 py-2 text-[13px] font-semibold cursor-pointer shadow-xs transition-colors"
            >
              {selectedMode === 'smart' ? 'Open Smart builder' : 'Open Classic builder'}
            </button>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
};
