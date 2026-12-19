import { Check, Copy, Minus, Plus, Send, ShoppingCart, Trash2, X } from 'lucide-react';
import { useState } from 'react';
import { CATALOG, formatFaNumber, LINKS, TYPE_LABELS } from '../data/catalog';
import { CartItem } from '../types';
import { Nex3DPreview } from './Nex3DPreview';

interface CartDrawerProps {
  open: boolean;
  items: CartItem[];
  onClose: () => void;
  onUpdateQty: (id: string, delta: number) => void;
  onRemove: (id: string) => void;
  onClear: () => void;
  onBrowseShop: () => void;
  onNotify: (message: string) => void;
}

export function CartDrawer({
  open,
  items,
  onClose,
  onUpdateQty,
  onRemove,
  onClear,
  onBrowseShop,
  onNotify,
}: CartDrawerProps) {
  const [copied, setCopied] = useState(false);

  if (!open) return null;

  const resolved = items
    .map((entry) => {
      const product = CATALOG.find((c) => c.id === entry.id);
      return product ? { entry, product } : null;
    })
    .filter((row): row is { entry: CartItem; product: (typeof CATALOG)[number] } => row !== null);

  const subtotal = resolved.reduce((sum, r) => sum + r.product.price * r.entry.qty, 0);
  const savings = resolved.reduce((sum, r) => {
    const diff = r.product.orig && r.product.orig > r.product.price ? r.product.orig - r.product.price : 0;
    return sum + diff * r.entry.qty;
  }, 0);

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
    <div className="fixed inset-0 z-50 flex justify-end" role="dialog" aria-modal="true" aria-label="سبد خرید">
      <div
        className="nex-fade-in absolute inset-0 bg-black/70 backdrop-blur-sm"
        onClick={onClose}
      />

      <aside className="nex-drawer-in relative z-10 flex h-full w-full max-w-[420px] flex-col border-r border-violet-300/20 bg-[#09051c]/95 shadow-2xl backdrop-blur-2xl">
        {/* Drawer header */}
        <header className="flex items-center justify-between border-b border-violet-300/15 px-5 py-4">
          <div className="flex items-center gap-2.5">
            <ShoppingCart className="h-5 w-5 text-violet-300" />
            <h2 className="text-[18px] font-extrabold text-white">سبد خرید</h2>
            {resolved.length > 0 && (
              <span className="tabular-nums rounded-md bg-violet-500/20 px-2 py-0.5 text-[12px] font-bold text-violet-200">
                {formatFaNumber(resolved.reduce((acc, r) => acc + r.entry.qty, 0))} آیتم
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="بستن سبد خرید"
            className="nex-outline-btn flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl"
          >
            <X className="h-4 w-4" />
          </button>
        </header>

        {/* Drawer items */}
        <div className="flex-1 overflow-y-auto p-4">
          {resolved.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center px-6 text-center">
              <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl border border-violet-300/15 bg-violet-500/10 text-violet-300">
                <ShoppingCart className="h-7 w-7" />
              </div>
              <p className="text-[16px] font-bold text-white">سبد خرید شما خالی است</p>
              <p className="mt-1.5 text-[13.5px] text-[#b9b0da]">
                برای انتخاب بال‌ها، شنل‌ها و اکسسوری‌های اختصاصی وارد فروشگاه شوید.
              </p>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onBrowseShop();
                }}
                className="nex-glow-btn mt-5 h-11 cursor-pointer rounded-xl px-6 text-[14px] font-bold"
              >
                رفتن به فروشگاه
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {resolved.map(({ entry, product }) => (
                <div
                  key={product.id}
                  className="flex gap-3 rounded-2xl border border-violet-300/15 bg-violet-950/30 p-3"
                >
                  <div className="h-20 w-20 shrink-0 overflow-hidden rounded-xl border border-violet-300/15 bg-[#060313]">
                    <Nex3DPreview item={product} />
                  </div>

                  <div className="flex min-w-0 flex-1 flex-col justify-between">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <h3 className="truncate text-[14.5px] font-bold text-white">
                          {product.fa}
                        </h3>
                        <p className="text-[12px] text-[#9b92c4]">
                          {TYPE_LABELS[product.type]}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => onRemove(product.id)}
                        aria-label={`حذف ${product.fa}`}
                        className="cursor-pointer rounded-lg p-1.5 text-[#a49bc9] transition hover:bg-red-500/15 hover:text-red-300"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>

                    <div className="mt-2 flex items-center justify-between gap-2">
                      <div className="flex items-center gap-1 rounded-lg border border-violet-300/15 bg-[#070416]/70 p-0.5">
                        <button
                          type="button"
                          onClick={() => onUpdateQty(product.id, -1)}
                          aria-label="کاهش تعداد"
                          className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-md text-violet-200 transition hover:bg-violet-500/20"
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <span className="tabular-nums min-w-[24px] text-center text-[13px] font-bold text-white">
                          {formatFaNumber(entry.qty)}
                        </span>
                        <button
                          type="button"
                          onClick={() => onUpdateQty(product.id, 1)}
                          aria-label="افزایش تعداد"
                          className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-md text-violet-200 transition hover:bg-violet-500/20"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>

                      <div className="tabular-nums text-[14px] font-extrabold text-cyan-300">
                        {product.free
                          ? 'رایگان'
                          : `${formatFaNumber(product.price * entry.qty)} تومان`}
                      </div>
                    </div>
                  </div>
                </div>
              ))}

              <button
                type="button"
                onClick={onClear}
                className="w-full cursor-pointer rounded-xl py-2 text-[12.5px] font-semibold text-[#a49bc9] transition hover:text-red-300"
              >
                خالی کردن سبد خرید
              </button>
            </div>
          )}
        </div>

        {/* Drawer footer */}
        {resolved.length > 0 && (
          <footer className="space-y-3 border-t border-violet-300/15 bg-[#070416]/90 p-5">
            {savings > 0 && (
              <div className="flex items-center justify-between text-[13px] text-emerald-300">
                <span>سود شما از تخفیف</span>
                <span className="tabular-nums font-bold">{formatFaNumber(savings)} تومان</span>
              </div>
            )}

            <div className="flex items-center justify-between">
              <span className="text-[14px] text-[#b9b0da]">جمع کل سبد</span>
              <strong className="tabular-nums text-[19px] font-black text-white">
                {formatFaNumber(subtotal)} <span className="text-[13px] font-semibold text-[#b9b0da]">تومان</span>
              </strong>
            </div>

            <div className="rounded-xl border border-amber-400/25 bg-amber-500/10 p-3 text-[12.5px] leading-relaxed text-amber-100">
              درگاه پرداخت آنلاین در این نسخه متصل نیست. برای ثبت سفارش واقعی می‌توانید لیست آیتم‌ها را در روبیکا ارسال کنید.
            </div>

            <div className="grid grid-cols-[1fr_auto] gap-2">
              <a
                href={LINKS.rubikaStoreUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="nex-glow-btn flex h-11 items-center justify-center gap-2 rounded-xl px-4 text-[14px] font-bold"
              >
                <Send className="h-4 w-4" />
                <span>سفارش در روبیکا</span>
              </a>

              <button
                type="button"
                onClick={copyRubika}
                className="nex-outline-btn flex h-11 cursor-pointer items-center justify-center gap-1.5 rounded-xl px-3 text-[13px] font-bold"
                title="کپی آیدی روبیکا"
              >
                {copied ? <Check className="h-4 w-4 text-emerald-300" /> : <Copy className="h-4 w-4" />}
                <span className="ltr">{LINKS.rubikaStoreId}</span>
              </button>
            </div>
          </footer>
        )}
      </aside>
    </div>
  );
}
