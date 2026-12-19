import { Info, ShieldAlert, X } from 'lucide-react';
import { ASSETS, LINKS } from '../data/catalog';

interface AuthModalProps {
  open: boolean;
  onClose: () => void;
}

export function AuthModal({ open, onClose }: AuthModalProps) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label="حساب کاربری"
    >
      <div
        className="nex-fade-in absolute inset-0 bg-black/75 backdrop-blur-sm"
        onClick={onClose}
      />

      <div className="nex-glass nex-modal-in relative z-10 w-full max-w-[440px] rounded-3xl p-6 text-center">
        <button
          type="button"
          onClick={onClose}
          aria-label="بستن"
          className="nex-outline-btn absolute top-4 left-4 flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl"
        >
          <X className="h-4 w-4" />
        </button>

        <img
          src={ASSETS.logo}
          alt="Moein Client"
          className="mx-auto h-16 w-16 object-contain drop-shadow-[0_6px_22px_rgba(139,92,246,0.55)]"
        />

        <h2 className="mt-4 text-[21px] font-black text-white">ورود و حساب کاربری</h2>
        <p className="mt-2 text-[14px] leading-relaxed text-[#b9b0da]">
          سیستم احراز هویت و همگام‌سازی کازمتیک‌ها از طریق سرور اختصاصی معین کلاینت انجام می‌شود.
        </p>

        <div className="mt-5 flex items-start gap-3 rounded-2xl border border-amber-400/25 bg-amber-500/10 p-4 text-right text-[13px] leading-7 text-amber-100">
          <ShieldAlert className="mt-1 h-5 w-5 shrink-0 text-amber-300" />
          <p>
            در این نسخه نمایشی، بک‌اند و API ورود کاربران متصل نیست؛ بنابراین فرم ورود یا ثبت‌نام غیرواقعی نمایش داده نمی‌شود. پس از اتصال به سرور اصلی، حساب کاربری فعال خواهد شد.
          </p>
        </div>

        <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-violet-300/15 bg-violet-950/35 p-3.5 text-right text-[12.5px] text-[#c7bfe8]">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-cyan-300" />
          <p>
            برای بازی کردن بدون نیاز به حساب سایت می‌توانید از لانچر رسمی استفاده کنید و برای دریافت پشتیبانی به کانال روبیکا مراجعه نمایید.
          </p>
        </div>

        <div className="mt-6 grid grid-cols-2 gap-2.5">
          <a
            href={LINKS.rubikaChannel}
            target="_blank"
            rel="noopener noreferrer"
            className="nex-glow-btn flex h-11 items-center justify-center rounded-xl text-[13.5px] font-bold"
          >
            کانال روبیکا
          </a>
          <button
            type="button"
            onClick={onClose}
            className="nex-outline-btn h-11 cursor-pointer rounded-xl text-[13.5px] font-bold"
          >
            متوجه شدم
          </button>
        </div>
      </div>
    </div>
  );
}
