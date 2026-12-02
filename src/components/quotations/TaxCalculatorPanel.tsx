import React from 'react';
import {
  GST_PRESET_PERCENTS,
  TCS_PRESET_PERCENTS,
  TaxCalcMode,
  TaxCalculationResult,
} from '@/lib/taxCalculator';

export interface TaxCalculatorPanelProps {
  taxNote: string;
  gstPercent: number | string;
  setGstPercent: (v: number | string) => void;
  tcsPercent: number | string;
  onChangeTcsPercent: (v: number | string) => void;
  taxCalcMode: TaxCalcMode;
  setTaxCalcMode: (m: TaxCalcMode) => void;
  tcsOnBaseOnly: boolean;
  setTcsOnBaseOnly: (v: boolean) => void;
  taxSummary: TaxCalculationResult;
  currencySymbol: string;
}

export const TaxCalculatorPanel: React.FC<TaxCalculatorPanelProps> = ({
  taxNote,
  gstPercent,
  setGstPercent,
  tcsPercent,
  onChangeTcsPercent,
  taxCalcMode,
  setTaxCalcMode,
  tcsOnBaseOnly,
  setTcsOnBaseOnly,
  taxSummary,
  currencySymbol,
}) => {
  const numericGst = Number(gstPercent) || 0;
  const numericTcs = Number(tcsPercent) || 0;

  const formatAmt = (amount: number) =>
    `${currencySymbol}${Math.round(amount).toLocaleString('en-IN')}`;

  return (
    <div className="rounded-xl border border-[#DBEAFE] dark:border-[#1E3A8A]/70 bg-[#F8FBFF] dark:bg-[#111936] p-3.5 space-y-3">
      {/* GST % and TCS % Inputs + Preset Chips */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {/* GST % */}
        <div>
          <div className="flex items-center justify-between gap-2 mb-1">
            <label className="text-[11.5px] font-semibold text-[#0F172A] dark:text-white">
              GST (%)
            </label>
            <div className="flex items-center gap-1">
              {GST_PRESET_PERCENTS.map((pct) => (
                <button
                  key={`gst-${pct}`}
                  type="button"
                  onClick={() => setGstPercent(pct)}
                  className={`px-1.5 py-0.5 rounded text-[10px] font-bold transition-colors cursor-pointer ${
                    numericGst === pct
                      ? 'bg-[#1D63B8] text-white'
                      : 'bg-white dark:bg-[#151B2E] border border-[#E2E8F0] dark:border-[#26304D] text-[#475569] dark:text-[#94A3B8] hover:border-[#1D63B8]'
                  }`}
                >
                  {pct}%
                </button>
              ))}
            </div>
          </div>
          <input
            type="number"
            min={0}
            max={100}
            step="0.5"
            value={gstPercent}
            onChange={(e) =>
              setGstPercent(e.target.value === '' ? '' : Number(e.target.value))
            }
            placeholder="5"
            className="w-full rounded-lg border border-[#E2E8F0] dark:border-[#26304D] bg-white dark:bg-[#151B2E] px-3 py-1.5 text-[12.5px] font-semibold text-[#0F172A] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#1D63B8]"
          />
        </div>

        {/* TCS % */}
        <div>
          <div className="flex items-center justify-between gap-2 mb-1">
            <label className="text-[11.5px] font-semibold text-[#0F172A] dark:text-white">
              TCS (%)
            </label>
            <div className="flex items-center gap-1">
              {TCS_PRESET_PERCENTS.map((pct) => (
                <button
                  key={`tcs-${pct}`}
                  type="button"
                  onClick={() => onChangeTcsPercent(pct)}
                  className={`px-1.5 py-0.5 rounded text-[10px] font-bold transition-colors cursor-pointer ${
                    numericTcs === pct
                      ? 'bg-[#1D63B8] text-white'
                      : 'bg-white dark:bg-[#151B2E] border border-[#E2E8F0] dark:border-[#26304D] text-[#475569] dark:text-[#94A3B8] hover:border-[#1D63B8]'
                  }`}
                >
                  {pct}%
                </button>
              ))}
            </div>
          </div>
          <input
            type="number"
            min={0}
            max={100}
            step="0.5"
            value={tcsPercent}
            onChange={(e) =>
              onChangeTcsPercent(
                e.target.value === '' ? '' : Number(e.target.value)
              )
            }
            placeholder="0"
            className="w-full rounded-lg border border-[#E2E8F0] dark:border-[#26304D] bg-white dark:bg-[#151B2E] px-3 py-1.5 text-[12.5px] font-semibold text-[#0F172A] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#1D63B8]"
          />
        </div>
      </div>

      {/* Tax Calculation Mode Override + TCS Basis Toggle */}
      <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
        <div className="inline-flex rounded-lg border border-[#DBEAFE] dark:border-[#26304D] bg-white dark:bg-[#151B2E] p-0.5 text-[10.5px] font-semibold">
          {(
            [
              ['auto', 'Auto (Synced)'],
              ['exclusive', 'Add Tax % to Total'],
              ['inclusive', 'Included in Base'],
            ] as const
          ).map(([val, label]) => (
            <button
              key={val}
              type="button"
              onClick={() => setTaxCalcMode(val)}
              className={`px-2 py-1 rounded-md transition-colors cursor-pointer ${
                taxCalcMode === val
                  ? 'bg-[#1D63B8] text-white shadow-sm'
                  : 'text-[#64748B] dark:text-[#8E98B8] hover:text-[#0F172A] dark:hover:text-white'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {taxSummary.effectiveBehavior === 'add_both' && numericTcs > 0 && (
          <label className="inline-flex items-center gap-1.5 text-[11px] font-medium text-[#475569] dark:text-[#94A3B8] cursor-pointer select-none">
            <input
              type="checkbox"
              checked={tcsOnBaseOnly}
              onChange={(e) => setTcsOnBaseOnly(e.target.checked)}
              className="rounded border-[#CBD5E1] text-[#1D63B8]"
            />
            <span>Calculate TCS on base only (excl. GST)</span>
          </label>
        )}
      </div>

      {/* Live Calculation Breakdown Summary Box */}
      <div className="rounded-lg bg-white dark:bg-[#151B2E] border border-[#E2E8F0] dark:border-[#232C47] px-3 py-2.5 space-y-1 text-[12px]">
        <div className="flex items-center justify-between text-[#475569] dark:text-[#94A3B8]">
          <span>Base Package Cost</span>
          <span className="font-semibold text-[#0F172A] dark:text-white tabular-nums">
            {formatAmt(taxSummary.baseAmount)}
          </span>
        </div>

        <div className="flex items-center justify-between text-[#475569] dark:text-[#94A3B8]">
          <span>GST ({taxSummary.gstPercent}%)</span>
          <span className="font-semibold text-[#0F172A] dark:text-white tabular-nums">
            {taxSummary.effectiveBehavior === 'add_both'
              ? `+ ${formatAmt(taxSummary.gstAdded)}`
              : taxSummary.effectiveBehavior === 'all_included' ||
                  taxSummary.effectiveBehavior === 'gst_included_tcs_extra'
                ? `Included (${formatAmt(taxSummary.gstAmount)})`
                : formatAmt(0)}
          </span>
        </div>

        <div className="flex items-center justify-between text-[#475569] dark:text-[#94A3B8]">
          <span>TCS ({taxSummary.tcsPercent}%)</span>
          <span className="font-semibold text-[#0F172A] dark:text-white tabular-nums">
            {taxSummary.effectiveBehavior === 'add_both' ||
            taxSummary.effectiveBehavior === 'gst_included_tcs_extra'
              ? `+ ${formatAmt(taxSummary.tcsAdded)}`
              : taxSummary.effectiveBehavior === 'all_included' &&
                  taxSummary.tcsAmount > 0
                ? `Included (${formatAmt(taxSummary.tcsAmount)})`
                : formatAmt(0)}
          </span>
        </div>

        <div className="pt-1.5 mt-1 border-t border-[#E2E8F0] dark:border-[#232C47] flex items-center justify-between">
          <div>
            <span className="font-bold text-[#0B2545] dark:text-white block">
              Final Total Amount
            </span>
            {taxNote && taxNote !== 'Do not show' && (
              <span className="text-[10.5px] text-[#64748B] dark:text-[#8E98B8]">
                {taxNote}
              </span>
            )}
          </div>
          <div className="text-right">
            <span className="text-[14px] font-extrabold text-[#1D63B8] dark:text-blue-400 tabular-nums block">
              {formatAmt(taxSummary.grandTotal)}
            </span>
            <span className="text-[10.5px] font-semibold text-[#475569] dark:text-[#94A3B8] tabular-nums">
              Per Person: {formatAmt(taxSummary.perPersonAmount)}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
