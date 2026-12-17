import { useState } from 'react';
import { Check, Package, ShoppingBag, X } from 'lucide-react';
import { TRANSLATIONS } from '../data/i18n';
import { SHOP_ITEMS } from '../data/mockData';
import { LanguageCode, ShopCategory, ShopItem } from '../types';
import { BookImage } from './BookImage';

interface ShopScreenProps {
  leaves: number;
  onRedeemItem: (item: ShopItem) => void;
  mobileFrameMode: boolean;
  language: LanguageCode;
  extraItems?: ShopItem[];
  useServerCatalog?: boolean;
}

const CATEGORIES: ShopCategory[] = ['All', 'Classics', 'Bestsellers'];

export function ShopScreen({
  leaves,
  onRedeemItem,
  mobileFrameMode,
  language,
  extraItems = [],
  useServerCatalog = false,
}: ShopScreenProps) {
  const t = TRANSLATIONS[language].shop;
  const [selectedCategory, setSelectedCategory] = useState<ShopCategory>('All');
  const [selectedItem, setSelectedItem] = useState<ShopItem | null>(null);
  const [notifiedIds, setNotifiedIds] = useState<string[]>([]);

  const allItems = useServerCatalog ? extraItems : SHOP_ITEMS;
  const filteredItems =
    selectedCategory === 'All'
      ? allItems
      : allItems.filter((item) => item.category === selectedCategory);

  const toggleNotify = (id: string) => {
    setNotifiedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  return (
    <div className="space-y-4">
      {/* Top Delivery Banner */}
      <div className="flex items-center justify-between gap-3 rounded-[20px] border border-emerald-500/25 bg-emerald-500/10 px-4 py-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-500/20 text-emerald-600 dark:text-emerald-400">
            <Package className="h-4 w-4" />
          </span>
          <div className="min-w-0">
            <p className="font-display text-xs font-bold text-slate-900 dark:text-white truncate">
              {t.deliveryTitle}
            </p>
            <p className="text-[11px] text-slate-600 dark:text-slate-300 truncate">
              {t.deliverySubtitle}
            </p>
          </div>
        </div>
        <span className="font-mono text-xs font-semibold text-emerald-700 dark:text-emerald-300 tabular-nums whitespace-nowrap shrink-0">
          {leaves.toLocaleString()} 💊
        </span>
      </div>

      {/* Category Filter Chips */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5" role="tablist" aria-label="Book categories">
          {CATEGORIES.map((category) => {
            const active = selectedCategory === category;
            const categoryLabel =
              category === 'All'
                ? t.all
                : category === 'Classics'
                ? t.classics
                : t.bestsellers;
            return (
              <button
                key={category}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setSelectedCategory(category)}
                className={`min-h-[40px] rounded-xl px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 ${
                  active
                    ? 'bg-emerald-500 text-slate-950 shadow-sm'
                    : 'border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#131B2E] text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {categoryLabel}
              </button>
            );
          })}
        </div>

        <span className="text-xs text-slate-500 dark:text-slate-400 tabular-nums whitespace-nowrap">
          {filteredItems.length} {t.editions}
        </span>
      </div>

      {/* 2-Column Grid (3 columns on wide desktop) */}
      <div
        className={`grid grid-cols-2 gap-3 ${
          mobileFrameMode ? '' : 'md:grid-cols-3 lg:gap-4'
        }`}
      >
        {filteredItems.map((item) => {
          const isSoldOut = Boolean(item.soldOut);
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setSelectedItem(item)}
              className="group flex flex-col overflow-hidden rounded-[20px] border border-slate-200/80 dark:border-white/[0.08] bg-white dark:bg-[#131B2E] text-left transition-transform duration-150 hover:border-emerald-500/35 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
            >
              <div className="relative aspect-[3/4] w-full overflow-hidden">
                <BookImage
                  src={item.image}
                  title={item.title}
                  author={item.author}
                  accentHex={item.accentHex}
                  className={`h-full w-full ${isSoldOut ? 'opacity-60 grayscale-[35%]' : ''}`}
                />
                {isSoldOut && (
                  <span className="absolute right-2.5 top-2.5 rounded-lg border border-white/15 bg-slate-950/85 px-2 py-1 text-[10px] font-semibold text-slate-200 backdrop-blur-sm">
                    {t.soldOut}
                  </span>
                )}
                {!isSoldOut && item.discountPercent && item.discountPercent > 0 && (
                  <span className="absolute left-2.5 top-2.5 rounded-lg bg-amber-500 px-2 py-0.5 text-[10px] font-bold text-slate-950 shadow-sm">
                    -{item.discountPercent}%
                  </span>
                )}
              </div>

              <div className="flex flex-1 flex-col justify-between p-3">
                <div>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                    {item.category} · {item.editionLabel}
                  </p>
                  <h3 className="mt-1 font-display text-sm font-bold leading-snug text-slate-900 dark:text-white line-clamp-2">
                    {item.title}
                  </h3>
                </div>

                <div className="mt-2.5 flex items-center justify-between pt-1">
                  <div className="flex items-center gap-1.5">
                    <span
                      className={`font-mono text-xs font-bold tabular-nums ${
                        isSoldOut
                          ? 'text-slate-400 dark:text-slate-500 line-through'
                          : 'text-emerald-600 dark:text-emerald-400'
                      }`}
                    >
                      {item.priceLeaves.toLocaleString()} 💊
                    </span>
                    {!isSoldOut && item.originalPriceLeaves && (
                      <span className="font-mono text-[10px] text-slate-400 line-through tabular-nums">
                        {item.originalPriceLeaves.toLocaleString()}
                      </span>
                    )}
                  </div>
                  {typeof item.stock === 'number' && !isSoldOut && (
                    <span className="text-[10px] font-medium text-slate-500 dark:text-slate-400">
                      {item.stock} ta
                    </span>
                  )}
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {/* Product Detail Sheet */}
      {selectedItem && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 backdrop-blur-sm sm:items-center sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-label={selectedItem.title}
          onClick={() => setSelectedItem(null)}
        >
          <div
            className="w-full max-w-[390px] sm:max-w-md rounded-t-3xl sm:rounded-3xl border border-slate-200 dark:border-white/[0.1] bg-white dark:bg-[#131B2E] p-5 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mx-auto mb-3 h-1.5 w-10 rounded-full bg-slate-300 dark:bg-slate-700 sm:hidden" />

            <div className="flex items-start justify-between gap-3">
              <div className="flex gap-3.5 min-w-0">
                <div className="h-24 w-18 shrink-0 overflow-hidden rounded-xl border border-slate-200 dark:border-white/[0.08]">
                  <BookImage
                    src={selectedItem.image}
                    title={selectedItem.title}
                    author={selectedItem.author}
                    accentHex={selectedItem.accentHex}
                    className="h-full w-full"
                  />
                </div>
                <div className="min-w-0">
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {selectedItem.author} · {selectedItem.pages} pages
                  </p>
                  <h3 className="mt-0.5 font-display text-base font-bold text-slate-900 dark:text-white leading-snug">
                    {selectedItem.title}
                  </h3>
                  <p className="mt-2 font-mono text-sm font-bold text-emerald-600 dark:text-emerald-400 tabular-nums">
                    {selectedItem.priceLeaves.toLocaleString()} 💊
                    {selectedItem.originalPriceLeaves && (
                      <span className="ml-2 text-xs font-normal text-slate-400 line-through">
                        {selectedItem.originalPriceLeaves.toLocaleString()} 💊
                      </span>
                    )}
                  </p>
                  {selectedItem.pdfUrl && (
                    <a
                      href={selectedItem.pdfUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-1.5 inline-flex items-center gap-1 rounded-lg bg-sky-500/15 px-2 py-1 text-[11px] font-semibold text-sky-400 hover:bg-sky-500/25"
                    >
                      📄 PDF yuklab olish
                    </a>
                  )}
                </div>
              </div>

              <button
                type="button"
                onClick={() => setSelectedItem(null)}
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-slate-500 hover:bg-slate-100 dark:hover:bg-white/[0.06]"
                aria-label="Close"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <p className="mt-4 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
              {selectedItem.description}
            </p>

            <div className="mt-4 rounded-2xl border border-slate-200/80 dark:border-white/[0.08] bg-slate-50 dark:bg-[#0B101B]/60 p-3 text-xs">
              <div className="flex items-center justify-between">
                <span className="text-slate-500 dark:text-slate-400">Your balance</span>
                <span className="font-mono font-bold text-slate-900 dark:text-white tabular-nums">
                  {leaves.toLocaleString()} 💊
                </span>
              </div>
              {!selectedItem.soldOut && leaves < selectedItem.priceLeaves && (
                <p className="mt-1 text-[11px] text-amber-600 dark:text-amber-400 tabular-nums">
                  Earn {(selectedItem.priceLeaves - leaves).toLocaleString()} more 💊 via reading, quizzes, and referrals.
                </p>
              )}
            </div>

            <div className="mt-4">
              {selectedItem.soldOut ? (
                <button
                  type="button"
                  onClick={() => toggleNotify(selectedItem.id)}
                  className="flex w-full min-h-[48px] items-center justify-center gap-2 rounded-xl border border-slate-200 dark:border-white/[0.12] bg-slate-100 dark:bg-white/[0.06] px-4 py-3 text-xs font-bold text-slate-800 dark:text-slate-100 hover:bg-slate-200/70 dark:hover:bg-white/[0.1] transition-colors"
                >
                  {notifiedIds.includes(selectedItem.id) ? (
                    <>
                      <Check className="h-4 w-4 text-emerald-500" />
                      <span>Restock Alert Active</span>
                    </>
                  ) : (
                    <span>Sold Out · Notify When Restocked</span>
                  )}
                </button>
              ) : (
                <button
                  type="button"
                  disabled={leaves < selectedItem.priceLeaves}
                  onClick={() => {
                    onRedeemItem(selectedItem);
                    setSelectedItem(null);
                  }}
                  className="flex w-full min-h-[48px] items-center justify-center gap-2 rounded-xl bg-emerald-500 px-4 py-3 text-xs font-bold text-slate-950 hover:bg-emerald-400 disabled:cursor-not-allowed disabled:opacity-45 transition-all"
                >
                  <ShoppingBag className="h-4 w-4" />
                  <span>
                    {leaves >= selectedItem.priceLeaves
                      ? 'Redeem for Saturday Delivery'
                      : `Need ${(selectedItem.priceLeaves - leaves).toLocaleString()} more 💊`}
                  </span>
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
