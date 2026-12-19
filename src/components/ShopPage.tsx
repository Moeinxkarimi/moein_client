import { useMemo, useState } from 'react';
import {
  Check,
  Copy,
  Eye,
  Info,
  Search,
  Send,
  ShoppingCart,
} from 'lucide-react';
import {
  CATALOG,
  formatFaNumber,
  GEAR_TYPES,
  getDiscountPercent,
  getShopRank,
  LINKS,
  SHOP_CATEGORIES,
  TYPE_LABELS,
} from '../data/catalog';
import { CosmeticItem, ShopCategory } from '../types';
import { Nex3DPreview } from './Nex3DPreview';
import { SmoothReveal } from './SmoothReveal';

interface ShopPageProps {
  cartIds: Set<string>;
  onSelectProduct: (item: CosmeticItem) => void;
  onAddToCart: (id: string) => void;
  onNotify: (msg: string) => void;
}

type SortOption = 'featured' | 'price-asc' | 'price-desc' | 'discount';

export function ShopPage({ cartIds, onSelectProduct, onAddToCart, onNotify }: ShopPageProps) {
  const [category, setCategory] = useState<ShopCategory>('all');
  const [query, setQuery] = useState('');
  const [sortBy, setSortBy] = useState<SortOption>('featured');
  const [copied, setCopied] = useState(false);

  const filteredItems = useMemo(() => {
    const q = query.trim().toLowerCase();
    return CATALOG.map((item, idx) => ({ item, rank: getShopRank(item, idx) }))
      .filter(({ item }) => {
        if (category === 'free' && !item.free) return false;
        if (category === 'gear' && !GEAR_TYPES.includes(item.type)) return false;
        if (
          category !== 'all' &&
          category !== 'free' &&
          category !== 'gear' &&
          item.type !== category
        ) {
          return false;
        }
        if (!q) return true;
        return (
          item.fa.toLowerCase().includes(q) ||
          item.title.toLowerCase().includes(q) ||
          TYPE_LABELS[item.type].toLowerCase().includes(q)
        );
      })
      .sort((a, b) => {
        if (sortBy === 'price-asc') return a.item.price - b.item.price;
        if (sortBy === 'price-desc') return b.item.price - a.item.price;
        if (sortBy === 'discount') {
          return getDiscountPercent(b.item) - getDiscountPercent(a.item);
        }
        return a.rank - b.rank;
      })
      .map((entry) => entry.item);
  }, [category, query, sortBy]);

  const copyRubika = async () => {
    try {
      await navigator.clipboard.writeText(LINKS.rubikaStoreId);
      setCopied(true);
      onNotify(`آیدی روبیکا کپی شد: ${LINKS.rubikaStoreId}`);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      onNotify(`آیدی روبیکا: ${LINKS.rubikaStoreId}`);
    }
  };

  return (
    <section className="relative z-10 px-4 pt-10 pb-20 sm:px-6">
      <div className="mx-auto max-w-[1260px]">
        {/* Store heading */}
        <div className="text-center">
          <span className="inline-flex items-center gap-2 rounded-lg border border-violet-300/20 bg-violet-500/10 px-3 py-1 text-[12.5px] font-bold text-violet-200">
            فروشگاه رسمی کازمتیک
          </span>
          <h1 className="mt-4 text-[clamp(2rem,3.6vw,3rem)] font-black text-white">
            فروشگاه <span className="nex-grad-text">معین کلاینت</span>
          </h1>
          <p className="mx-auto mt-3 max-w-[58ch] text-[15px] leading-8 text-[#b9b0da]">
            مجموعه کامل شنل‌ها، بال‌ها، پت‌ها، شیلدها و اکسسوری‌های Moein Client با پیش‌نمایش تعاملی سه‌بعدی و امکان جستجو و فیلتر.
          </p>
        </div>

        {/* Honest payment / ordering notice */}
        <SmoothReveal delay={60}>
        <div className="nex-glass mt-8 flex flex-col items-start justify-between gap-4 rounded-2xl p-5 md:flex-row md:items-center">
          <div className="flex items-start gap-3.5">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-amber-400/25 bg-amber-500/12 text-amber-300">
              <Info className="h-5 w-5" />
            </span>
            <div>
              <h2 className="text-[15.5px] font-extrabold text-white">
                پرداخت آنلاین در حال حاضر فعال نیست
              </h2>
              <p className="mt-1 text-[13.5px] leading-7 text-[#c7bfe8]">
                قیمت‌های نمایش‌داده‌شده مطابق کاتالوگ اصلی معین کلاینت است. برای سفارش واقعی هر کازمتیک به آیدی روبیکای زیر پیام دهید:
              </p>
            </div>
          </div>

          <div className="flex w-full shrink-0 flex-wrap items-center gap-2 md:w-auto">
            <button
              type="button"
              onClick={copyRubika}
              className="nex-outline-btn flex h-11 cursor-pointer items-center gap-2 rounded-xl px-4 text-[13.5px] font-bold"
            >
              {copied ? <Check className="h-4 w-4 text-emerald-300" /> : <Copy className="h-4 w-4 text-cyan-300" />}
              <span className="ltr">{LINKS.rubikaStoreId}</span>
            </button>

            <a
              href={LINKS.rubikaStoreUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="nex-glow-btn flex h-11 items-center gap-2 rounded-xl px-5 text-[13.5px] font-bold"
            >
              <Send className="h-4 w-4" />
              <span>سفارش در روبیکا</span>
            </a>
          </div>
        </div>
        </SmoothReveal>

        {/* Search, filter & sort controls */}
        <div className="mt-8 space-y-4">
          <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            <div className="relative flex-1 md:max-w-[440px]">
              <Search className="pointer-events-none absolute top-1/2 right-4 h-4 w-4 -translate-y-1/2 text-[#9b92c4]" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="جستجوی نام محصول، شنل، بال یا اکسسوری..."
                className="h-12 w-full rounded-xl border border-violet-300/20 bg-[#0b0720]/80 pr-11 pl-4 text-[14px] text-white placeholder-[#8c82b8] backdrop-blur-md transition focus:border-cyan-400/60 focus:outline-none"
              />
            </div>

            <div className="flex items-center gap-3">
              <span className="tabular-nums text-[13px] text-[#b9b0da]">
                {formatFaNumber(filteredItems.length)} محصول
              </span>

              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortOption)}
                aria-label="مرتب‌سازی محصولات"
                className="h-12 cursor-pointer rounded-xl border border-violet-300/20 bg-[#0b0720]/85 px-4 text-[13.5px] font-bold text-white backdrop-blur-md focus:border-cyan-400/60 focus:outline-none"
              >
                <option value="featured">پیشنهادی معین</option>
                <option value="price-asc">ارزان‌ترین</option>
                <option value="price-desc">گران‌ترین</option>
                <option value="discount">بیشترین تخفیف</option>
              </select>
            </div>
          </div>

          <div
            role="tablist"
            aria-label="دسته‌بندی محصولات"
            className="flex gap-2 overflow-x-auto pb-1"
          >
            {SHOP_CATEGORIES.map((cat) => {
              const active = category === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setCategory(cat.id)}
                  className={`h-10 shrink-0 cursor-pointer rounded-xl border px-4 text-[13.5px] font-bold whitespace-nowrap transition ${
                    active
                      ? 'border-cyan-400/50 bg-gradient-to-l from-violet-600 to-blue-600 text-white shadow-[0_8px_22px_-8px_rgba(79,70,229,0.85)]'
                      : 'border-violet-300/15 bg-[#0a0620]/60 text-[#b9b0da] hover:border-violet-300/35 hover:text-white'
                  }`}
                >
                  {cat.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Product grid */}
        {filteredItems.length === 0 ? (
          <div className="nex-glass mt-10 rounded-3xl px-6 py-16 text-center">
            <p className="text-[17px] font-bold text-white">محصولی با این مشخصات پیدا نشد</p>
            <p className="mt-2 text-[14px] text-[#b9b0da]">
              عبارت جستجو یا دسته‌بندی انتخاب‌شده را تغییر دهید.
            </p>
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setCategory('all');
              }}
              className="nex-outline-btn mt-5 h-10 cursor-pointer rounded-xl px-5 text-[13.5px] font-bold"
            >
              نمایش همه آیتم‌ها
            </button>
          </div>
        ) : (
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {filteredItems.map((item, idx) => {
              const discount = getDiscountPercent(item);
              const inCart = cartIds.has(item.id);
              return (
                <article
                  key={item.id}
                  style={{ animationDelay: `${Math.min(idx * 35, 350)}ms` }}
                  className="nex-soft-appear nex-glass-card flex flex-col overflow-hidden rounded-2xl"
                >
                  <button
                    type="button"
                    onClick={() => onSelectProduct(item)}
                    className="relative block h-[205px] w-full cursor-pointer bg-gradient-to-b from-[#130c2e] to-[#060313] text-right"
                    aria-label={`نمایش جزئیات ${item.fa}`}
                  >
                    <Nex3DPreview item={item} />

                    <span className="pointer-events-none absolute top-3 right-3 rounded-lg border border-violet-300/20 bg-[#070416]/75 px-2.5 py-1 text-[11.5px] font-bold text-violet-200 backdrop-blur-md">
                      {TYPE_LABELS[item.type]}
                    </span>

                    {item.free ? (
                      <span className="pointer-events-none absolute top-3 left-3 rounded-lg border border-emerald-400/25 bg-emerald-500/20 px-2.5 py-1 text-[11.5px] font-bold text-emerald-200 backdrop-blur-md">
                        رایگان
                      </span>
                    ) : (
                      discount > 0 && (
                        <span className="tabular-nums pointer-events-none absolute top-3 left-3 rounded-lg border border-cyan-400/25 bg-cyan-500/15 px-2.5 py-1 text-[11.5px] font-bold text-cyan-200 backdrop-blur-md">
                          {formatFaNumber(discount)}٪
                        </span>
                      )
                    )}

                    {item.partner && (
                      <span className="ltr pointer-events-none absolute right-3 bottom-3 rounded-md border border-amber-400/30 bg-amber-500/20 px-2 py-0.5 text-[10.5px] font-bold text-amber-200 backdrop-blur-md">
                        PARTNER · {item.partner}
                      </span>
                    )}
                  </button>

                  <div className="flex flex-1 flex-col justify-between p-4">
                    <div>
                      <h3 className="text-[16px] font-extrabold text-white">{item.fa}</h3>
                      <p className="ltr mt-0.5 text-right text-[12px] text-[#9b92c4]">
                        {item.title}
                      </p>
                    </div>

                    <div className="mt-4">
                      <div className="flex items-baseline gap-2">
                        {item.free ? (
                          <span className="text-[15.5px] font-black text-emerald-300">
                            رایگان
                          </span>
                        ) : (
                          <>
                            <span className="tabular-nums text-[16.5px] font-black text-white">
                              {formatFaNumber(item.price)}{' '}
                              <span className="text-[11.5px] font-semibold text-[#b9b0da]">
                                تومان
                              </span>
                            </span>
                            {item.orig && item.orig > item.price && (
                              <span className="tabular-nums text-[12px] text-[#8c82b8] line-through">
                                {formatFaNumber(item.orig)}
                              </span>
                            )}
                          </>
                        )}
                      </div>

                      <div className="mt-3.5 grid grid-cols-[auto_1fr] gap-2">
                        <button
                          type="button"
                          onClick={() => onSelectProduct(item)}
                          aria-label={`جزئیات ${item.fa}`}
                          className="nex-outline-btn flex h-10 w-10 cursor-pointer items-center justify-center rounded-xl"
                        >
                          <Eye className="h-4 w-4 text-violet-300" />
                        </button>

                        {item.free ? (
                          <button
                            type="button"
                            onClick={() => onSelectProduct(item)}
                            className="flex h-10 cursor-pointer items-center justify-center rounded-xl border border-emerald-400/25 bg-emerald-500/15 text-[13px] font-bold text-emerald-200 transition hover:bg-emerald-500/25"
                          >
                            فعال در کلاینت
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => onAddToCart(item.id)}
                            className="nex-glow-btn flex h-10 cursor-pointer items-center justify-center gap-1.5 rounded-xl px-3 text-[13px] font-bold"
                          >
                            {inCart ? (
                              <>
                                <Check className="h-4 w-4" />
                                <span>در سبد (افزودن)</span>
                              </>
                            ) : (
                              <>
                                <ShoppingCart className="h-4 w-4" />
                                <span>افزودن به سبد</span>
                              </>
                            )}
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
