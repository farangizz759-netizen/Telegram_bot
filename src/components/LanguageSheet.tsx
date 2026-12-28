import { useEffect, useState } from 'react';
import { Check, X } from 'lucide-react';
import { LANGUAGE_OPTIONS } from '../data/i18n';
import { LanguageCode } from '../types';

interface LanguageSheetProps {
  open: boolean;
  currentLanguage: LanguageCode;
  onApply: (lang: LanguageCode) => void;
  onClose: () => void;
}

export function LanguageSheet({
  open,
  currentLanguage,
  onApply,
  onClose,
}: LanguageSheetProps) {
  const [selectedLang, setSelectedLang] = useState<LanguageCode>(currentLanguage);

  useEffect(() => {
    if (open) {
      setSelectedLang(currentLanguage);
    }
  }, [open, currentLanguage]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/65 backdrop-blur-sm sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Language / Til / Язык"
      onClick={onClose}
    >
      <div
        className="w-full max-w-[390px] sm:max-w-md rounded-t-[24px] sm:rounded-[24px] border border-slate-200 dark:border-white/[0.1] bg-white dark:bg-[#131B2E] p-5 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Drag handle */}
        <div
          className="mx-auto mb-3.5 h-1.5 w-10 rounded-full bg-slate-300 dark:bg-white/[0.16]"
          aria-hidden="true"
        />

        {/* Header */}
        <div className="flex items-center justify-between gap-3 pb-3">
          <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
            Language / Til / Язык
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-slate-500 hover:bg-slate-100 dark:hover:bg-white/[0.06] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
            aria-label="Close language selector"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* 3 Selectable Language Rows */}
        <div className="mt-1 space-y-2.5" role="radiogroup" aria-label="Select language">
          {LANGUAGE_OPTIONS.map((option) => {
            const isSelected = selectedLang === option.code;
            return (
              <button
                key={option.code}
                type="button"
                role="radio"
                aria-checked={isSelected}
                onClick={() => setSelectedLang(option.code)}
                className={`flex min-h-[64px] w-full items-center justify-between gap-3 rounded-[18px] border px-4 py-3 text-left transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 ${
                  isSelected
                    ? 'border-[#10B981] bg-[#10B981]/12'
                    : 'border-slate-200/80 dark:border-white/[0.08] bg-slate-50/70 dark:bg-[#0B101B]/65 hover:border-slate-300 dark:hover:border-white/[0.18]'
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-slate-200/80 dark:border-white/[0.08] bg-white dark:bg-[#131B2E] text-lg leading-none">
                    {option.flag}
                  </span>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-display text-sm font-bold text-slate-900 dark:text-white">
                        {option.nativeName}
                      </span>
                      <span className="font-mono text-[10px] font-semibold text-slate-400 dark:text-slate-500">
                        {option.shortCode}
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {option.subtitle}
                    </p>
                  </div>
                </div>

                <span
                  className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border transition-colors ${
                    isSelected
                      ? 'border-[#10B981] bg-[#10B981] text-slate-950'
                      : 'border-slate-300 dark:border-white/[0.15] bg-transparent'
                  }`}
                >
                  {isSelected && <Check className="h-3.5 w-3.5 stroke-[2.8]" />}
                </span>
              </button>
            );
          })}
        </div>

        {/* Primary Full-Width Apply CTA */}
        <button
          type="button"
          onClick={() => {
            onApply(selectedLang);
            onClose();
          }}
          className="mt-5 w-full min-h-[48px] rounded-xl bg-[#10B981] px-4 py-3 text-xs font-bold text-slate-950 hover:bg-emerald-400 active:scale-[0.98] transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
        >
          Apply / Saqlash / Применить
        </button>
      </div>
    </div>
  );
}
