import { Check, Hand, Send, ShoppingCart, X } from 'lucide-react';
import {
  formatFaNumber,
  getCosmeticDescription,
  getDiscountPercent,
  LINKS,
  TYPE_LABELS,
} from '../data/catalog';
import { CosmeticItem } from '../types';
import { Nex3DPreview } from './Nex3DPreview';

interface ProductModalProps {
  item: CosmeticItem | null;
  inCart: boolean;
  onClose: () => void;
  onAddToCart: (id: string) => void;
}

export function ProductModal({ item, inCart, onClose, onAddToCart }: ProductModalProps) {
  if (!item) return null;

  const discount = getDiscountPercent(item);
  const description = getCosmeticDescription(item);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label={`جزئیات ${item.fa}`}
    >
      <div
        className="nex-fade-in absolute inset-0 bg-black/75 backdrop-blur-sm"
        onClick={onClose}
      />

      <div className="nex-glass nex-modal-in relative z-10 grid w-full max-w-[820px] overflow-hidden rounded-3xl md:grid-cols-[1.08fr_1fr]">
        {/* Interactive 3D Stage */}
        <div className="relative h-[300px] bg-gradient-to-b from-[#130c2e] to-[#060313] md:h-[440px]">
          <Nex3DPreview item={item} interactive />

          <div className="pointer-events-none absolute top-3.5 right-3.5 flex items-center gap-2 rounded-lg border border-violet-300/20 bg-[#070416]/75 px-3 py-1.5 text-[12px] font-bold text-violet-100 backdrop-blur-md">
            <span className="h-2 w-2 rounded-full bg-cyan-400 shadow-[0_0_8px_#22d3ee]" />
            <span>پیش‌نمایش تعاملی</span>
          </div>

          <div className="pointer-events-none absolute bottom-3.5 right-3.5 left-3.5 flex items-center justify-center gap-2 rounded-xl border border-violet-300/15 bg-[#070416]/70 px-3 py-2 text-[12px] text-[#c7bfe8] backdrop-blur-md">
            <Hand className="h-3.5 w-3.5 shrink-0 text-cyan-300" />
            <span>برای چرخش بکشید — با اسکرول زوم کنید</span>
          </div>
        </div>

        {/* Details panel */}
        <div className="flex flex-col justify-between p-6">
          <div>
            <div className="flex items-start justify-between gap-3">
              <span className="inline-flex rounded-lg border border-violet-300/20 bg-violet-500/15 px-2.5 py-1 text-[12px] font-bold text-violet-200">
                {TYPE_LABELS[item.type]}
              </span>
              <button
                type="button"
                onClick={onClose}
                aria-label="بستن"
                className="nex-outline-btn flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <h2 className="mt-4 text-[22px] font-black text-white">{item.fa}</h2>
            <p className="ltr mt-1 text-right text-[13px] font-semibold text-[#9e95c7]">
              {item.title}
            </p>

            {/* Price */}
            <div className="mt-5 flex flex-wrap items-baseline gap-3">
              {item.free ? (
                <span className="text-[22px] font-black text-emerald-300">
                  رایگان برای همه
                </span>
              ) : (
                <>
                  <span className="tabular-nums text-[24px] font-black text-white">
                    {formatFaNumber(item.price)}{' '}
                    <span className="text-[13px] font-semibold text-[#b9b0da]">تومان</span>
                  </span>
                  {item.orig && item.orig > item.price && (
                    <span className="tabular-nums text-[14px] text-[#8c82b8] line-through">
                      {formatFaNumber(item.orig)}
                    </span>
                  )}
                  {discount > 0 && (
                    <span className="rounded-md bg-emerald-500/15 px-2 py-0.5 text-[12px] font-bold text-emerald-300">
                      {formatFaNumber(discount)}٪ تخفیف
                    </span>
                  )}
                </>
              )}
            </div>

            <p className="mt-4 text-[14px] leading-8 text-[#cfc8ee]">{description}</p>

            <p className="mt-3 rounded-xl border border-violet-300/12 bg-violet-950/35 px-3.5 py-2.5 text-[12px] leading-relaxed text-[#b2a9d6]">
              نکته: فایل‌های خام رندر بازی در بسته ارسالی قرار نداشتند؛ این پیش‌نمایش سه‌بعدی با لوگوی رسمی و طرح‌های آپلودشده معین کلاینت ساخته شده است.
            </p>
          </div>

          <div className="mt-6 flex flex-col gap-2.5">
            {item.free ? (
              <div className="flex h-12 items-center justify-center gap-2 rounded-xl border border-emerald-400/25 bg-emerald-500/15 text-[14px] font-bold text-emerald-200">
                <Check className="h-4 w-4" />
                <span>رایگان و فعال در منوی Cosmetics کلاینت</span>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={() => onAddToCart(item.id)}
                  className="nex-glow-btn flex h-12 cursor-pointer items-center justify-center gap-2 rounded-xl px-4 text-[14px] font-bold"
                >
                  <ShoppingCart className="h-4 w-4" />
                  <span>{inCart ? 'افزودن مجدد به سبد' : 'افزودن به سبد خرید'}</span>
                </button>
                <a
                  href={LINKS.rubikaStoreUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="nex-outline-btn flex h-12 items-center justify-center gap-2 rounded-xl px-4 text-[14px] font-bold"
                >
                  <Send className="h-4 w-4 text-cyan-300" />
                  <span>سفارش در روبیکا</span>
                </a>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
