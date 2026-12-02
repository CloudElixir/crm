import React, { useState } from 'react';
import { List, FileText, Plus, Trash2, Eraser } from 'lucide-react';

export function stripLeadingBulletChars(line: string): string {
  return (line || '').replace(/^[\s•▪\u2022\u25CF\u25E6\-\*]+/, '');
}

interface BulletListEditorProps {
  label?: string;
  value: string;
  onChange: (nextValue: string) => void;
  placeholder?: string;
  addButtonLabel?: string;
  helperText?: string;
  accentColor?: 'emerald' | 'rose' | 'amber' | 'sky' | 'indigo';
  textareaRows?: number;
}

export const BulletListEditor: React.FC<BulletListEditorProps> = ({
  value,
  onChange,
  placeholder = 'Enter point...',
  addButtonLabel = 'Add Point',
  helperText,
  accentColor = 'indigo',
  textareaRows = 7,
}) => {
  const [mode, setMode] = useState<'list' | 'bulk'>('list');

  // Preserve empty lines at the end ONLY if user explicitly clicked Add Point so they can type into it
  const rawLines = value === '' ? [] : value.split('\n');

  const updateLineAt = (idx: number, nextLine: string) => {
    const cleaned = stripLeadingBulletChars(nextLine);
    const updated = [...rawLines];
    updated[idx] = cleaned;
    onChange(updated.join('\n'));
  };

  const handleDeleteAt = (idx: number) => {
    const updated = rawLines.filter((_, i) => i !== idx);
    onChange(updated.join('\n'));
  };

  const handleAddPoint = () => {
    if (rawLines.length === 0) {
      onChange(' ');
      return;
    }
    onChange(`${value}\n`);
  };

  const handleClearAll = () => {
    onChange('');
  };

  const handleCleanPastedBullets = (text: string) => {
    const cleaned = text
      .split(/\r?\n/)
      .map((line) => stripLeadingBulletChars(line).trim())
      .filter((line) => line.length > 0)
      .join('\n');
    onChange(cleaned);
  };

  const dotColorClass =
    accentColor === 'emerald'
      ? 'bg-emerald-500 text-emerald-700 bg-emerald-50 border-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-800'
      : accentColor === 'rose'
        ? 'bg-rose-500 text-rose-700 bg-rose-50 border-rose-200 dark:bg-rose-950/50 dark:text-rose-300 dark:border-rose-800'
        : accentColor === 'amber'
          ? 'bg-amber-500 text-amber-700 bg-amber-50 border-amber-200 dark:bg-amber-950/50 dark:text-amber-300 dark:border-amber-800'
          : accentColor === 'sky'
            ? 'bg-sky-500 text-sky-700 bg-sky-50 border-sky-200 dark:bg-sky-950/50 dark:text-sky-300 dark:border-sky-800'
            : 'bg-indigo-500 text-indigo-700 bg-indigo-50 border-indigo-200 dark:bg-indigo-950/50 dark:text-indigo-300 dark:border-indigo-800';

  return (
    <div className="space-y-2.5">
      {/* Top Toolbar: Mode Switch + Quick Actions */}
      <div className="flex flex-wrap items-center justify-between gap-2 pb-1">
        <div className="inline-flex items-center rounded-lg bg-[#F1F5F9] dark:bg-[#111629] p-0.5 border border-[#E2E8F0] dark:border-[#232C47]">
          <button
            type="button"
            onClick={() => setMode('list')}
            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-semibold transition-colors cursor-pointer ${
              mode === 'list'
                ? 'bg-white dark:bg-[#1E2640] text-[#0F172A] dark:text-white shadow-2xs'
                : 'text-[#64748B] dark:text-[#8E98B8] hover:text-[#0F172A] dark:hover:text-white'
            }`}
          >
            <List className="w-3 h-3" />
            <span>Line-by-Line ({rawLines.length})</span>
          </button>
          <button
            type="button"
            onClick={() => setMode('bulk')}
            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-semibold transition-colors cursor-pointer ${
              mode === 'bulk'
                ? 'bg-white dark:bg-[#1E2640] text-[#0F172A] dark:text-white shadow-2xs'
                : 'text-[#64748B] dark:text-[#8E98B8] hover:text-[#0F172A] dark:hover:text-white'
            }`}
          >
            <FileText className="w-3 h-3" />
            <span>Bulk Paste</span>
          </button>
        </div>

        <div className="flex items-center gap-1.5">
          {value.trim().length > 0 && (
            <button
              type="button"
              onClick={handleClearAll}
              title="Clear all points in this section"
              className="inline-flex items-center gap-1 px-2 py-1 rounded-lg border border-[#E2E8F0] dark:border-[#26304D] bg-white dark:bg-[#111629] hover:bg-rose-50 dark:hover:bg-rose-950/30 hover:text-rose-600 dark:hover:text-rose-400 text-[#64748B] dark:text-[#8E98B8] text-[11px] font-semibold transition-colors cursor-pointer"
            >
              <Eraser className="w-3 h-3" />
              <span>Clear</span>
            </button>
          )}
        </div>
      </div>

      {mode === 'list' ? (
        <div className="space-y-1.5">
          {rawLines.length === 0 ? (
            <div className="rounded-xl border border-dashed border-[#CBD5E1] dark:border-[#2E3A5C] bg-[#F8FAFC] dark:bg-[#111629] px-4 py-4 text-center">
              <p className="text-[12px] text-[#64748B] dark:text-[#8E98B8]">
                No points added. This section will be hidden automatically on the PDF.
              </p>
              <button
                type="button"
                onClick={handleAddPoint}
                className="mt-2 inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#5B46F6] hover:bg-[#4F46E5] text-white text-[11.5px] font-semibold cursor-pointer transition-colors"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>{addButtonLabel}</span>
              </button>
            </div>
          ) : (
            <>
              <div className="space-y-1.5 max-h-[320px] overflow-y-auto pr-1">
                {rawLines.map((line, idx) => (
                  <div key={idx} className="flex items-center gap-2 group">
                    <span
                      className={`w-6 h-6 rounded-lg border text-[10.5px] font-bold flex items-center justify-center shrink-0 tabular-nums ${dotColorClass.split(' ').slice(1).join(' ')}`}
                    >
                      {idx + 1}
                    </span>
                    <input
                      type="text"
                      value={stripLeadingBulletChars(line)}
                      onChange={(e) => updateLineAt(idx, e.target.value)}
                      onPaste={(e) => {
                        const pasted = e.clipboardData.getData('text');
                        if (pasted.includes('\n')) {
                          e.preventDefault();
                          const pastedLines = pasted
                            .split(/\r?\n/)
                            .map((l) => stripLeadingBulletChars(l).trim())
                            .filter(Boolean);
                          if (pastedLines.length > 0) {
                            const updated = [
                              ...rawLines.slice(0, idx),
                              ...pastedLines,
                              ...rawLines.slice(idx + 1),
                            ];
                            onChange(updated.join('\n'));
                          }
                        }
                      }}
                      placeholder={placeholder}
                      className="flex-1 bg-[#F8FAFC] dark:bg-[#111629] border border-[#E2E8F0] dark:border-[#26304D] focus:border-[#5B46F6] rounded-lg px-2.5 py-1.5 text-[12px] text-[#0F172A] dark:text-white focus:outline-none transition-colors"
                    />
                    <button
                      type="button"
                      onClick={() => handleDeleteAt(idx)}
                      title="Delete this point"
                      className="p-1.5 rounded-lg text-[#94A3B8] hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30 transition-colors cursor-pointer shrink-0"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>

              <button
                type="button"
                onClick={handleAddPoint}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-dashed border-[#5B46F6]/40 bg-[#EEF2FF]/60 dark:bg-[#1E2540]/60 hover:bg-[#EEF2FF] dark:hover:bg-[#1E2540] text-[#5B46F6] dark:text-[#818CF8] text-[12px] font-semibold transition-colors cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>{addButtonLabel}</span>
              </button>
            </>
          )}
        </div>
      ) : (
        <textarea
          rows={textareaRows}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onBlur={(e) => handleCleanPastedBullets(e.target.value)}
          placeholder="Paste multiple points (one per line). Leading bullets (-, *, •) are cleaned automatically."
          className="w-full bg-[#F8FAFC] dark:bg-[#111629] border border-[#E2E8F0] dark:border-[#26304D] rounded-xl p-3 text-[12px] text-[#0F172A] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#5B46F6] resize-y leading-relaxed"
        />
      )}

      {helperText && (
        <span className="text-[11px] text-[#64748B] dark:text-[#8E98B8] block">
          {helperText}
        </span>
      )}
    </div>
  );
};

export default BulletListEditor;
