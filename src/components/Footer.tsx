import { Heart, MessageCircle, PlaySquare, Send } from 'lucide-react';
import { ASSETS, LINKS } from '../data/catalog';
import { PageRoute } from '../types';
import { SmoothReveal } from './SmoothReveal';

interface FooterProps {
  onNavigate: (route: PageRoute, sectionId?: string) => void;
}

export function Footer({ onNavigate }: FooterProps) {
  return (
    <footer className="relative z-10 mt-20 px-4 pb-8 sm:px-6">
      <SmoothReveal distance="sm">
      <div className="nex-glass relative mx-auto max-w-[1260px] overflow-hidden rounded-[28px] p-7 sm:p-10">
        {/* Decorative blended dragon inside footer */}
        <img
          src={ASSETS.dragonShaded}
          alt=""
          aria-hidden="true"
          className="dragon-blend pointer-events-none absolute -bottom-16 -left-12 w-[300px] opacity-[0.14] sm:w-[380px]"
        />

        <div className="relative z-10 grid gap-10 md:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1fr_1.1fr]">
          {/* Brand column */}
          <div>
            <button
              type="button"
              onClick={() => onNavigate('home')}
              className="flex cursor-pointer items-center gap-3 text-right"
            >
              <img
                src={ASSETS.logo}
                alt="Moein Client"
                className="h-12 w-12 object-contain drop-shadow-[0_6px_18px_rgba(139,92,246,0.55)]"
              />
              <span className="ltr text-[22px] font-black text-white">
                Moein<span className="nex-grad-text">Client</span>
              </span>
            </button>

            <p className="mt-4 max-w-[38ch] text-[14px] leading-8 text-[#b9b0da]">
              معین کلاینت با تمرکز بر کیفیت، عملکرد روان و طراحی مدرن ساخته شده تا تجربه‌ای متفاوت از ماینکرفت ۱.۸.۹ برای رقابت‌های PvP و BedWars ارائه دهد.
            </p>
          </div>

          {/* Quick links */}
          <div>
            <h3 className="text-[15.5px] font-extrabold text-white">دسترسی سریع</h3>
            <ul className="mt-4 space-y-2.5 text-[14px] text-[#b9b0da]">
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('home')}
                  className="cursor-pointer transition hover:text-cyan-300"
                >
                  صفحه اصلی
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('home', 'features')}
                  className="cursor-pointer transition hover:text-cyan-300"
                >
                  امکانات کلاینت
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('shop')}
                  className="cursor-pointer transition hover:text-cyan-300"
                >
                  فروشگاه کازمتیک
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('download')}
                  className="cursor-pointer transition hover:text-cyan-300"
                >
                  دانلود کلاینت
                </button>
              </li>
            </ul>
          </div>

          {/* Support links */}
          <div>
            <h3 className="text-[15.5px] font-extrabold text-white">راهنما و پشتیبانی</h3>
            <ul className="mt-4 space-y-2.5 text-[14px] text-[#b9b0da]">
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('home', 'guide')}
                  className="cursor-pointer transition hover:text-cyan-300"
                >
                  راهنمای شروع و نصب
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('home', 'faq')}
                  className="cursor-pointer transition hover:text-cyan-300"
                >
                  سؤالات پرتکرار
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('support')}
                  className="cursor-pointer transition hover:text-cyan-300"
                >
                  پشتیبانی و ارتباط
                </button>
              </li>
              <li>
                <a
                  href={LINKS.rubikaStoreUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="transition hover:text-cyan-300"
                >
                  سفارش از روبیکا
                </a>
              </li>
            </ul>
          </div>

          {/* Social & Support card */}
          <div>
            <h3 className="text-[15.5px] font-extrabold text-white">ارتباط با ما</h3>
            <div className="mt-4 flex flex-wrap gap-2">
              <a
                href={LINKS.aparat}
                target="_blank"
                rel="noopener noreferrer"
                className="nex-outline-btn inline-flex h-10 items-center gap-2 rounded-xl px-3.5 text-[13px] font-bold"
              >
                <PlaySquare className="h-4 w-4 text-violet-300" />
                <span>آپارات</span>
              </a>
              <a
                href={LINKS.rubikaChannel}
                target="_blank"
                rel="noopener noreferrer"
                className="nex-outline-btn inline-flex h-10 items-center gap-2 rounded-xl px-3.5 text-[13px] font-bold"
              >
                <Send className="h-4 w-4 text-cyan-300" />
                <span>روبیکا</span>
              </a>
              <a
                href={LINKS.daramet}
                target="_blank"
                rel="noopener noreferrer"
                className="nex-outline-btn inline-flex h-10 items-center gap-2 rounded-xl px-3.5 text-[13px] font-bold"
              >
                <Heart className="h-4 w-4 text-rose-400" />
                <span>حمایت</span>
              </a>
            </div>

            <a
              href={LINKS.rubikaStoreUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-4 flex items-center gap-3 rounded-2xl border border-violet-300/15 bg-violet-950/35 p-3.5 transition hover:border-cyan-400/35"
            >
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-violet-600/30 to-cyan-500/20 text-cyan-300">
                <MessageCircle className="h-5 w-5" />
              </span>
              <span className="min-w-0 text-right">
                <strong className="block text-[13px] font-bold text-white">
                  پشتیبانی فروشگاه در روبیکا
                </strong>
                <span className="ltr block text-[12px] text-[#b9b0da]">
                  {LINKS.rubikaStoreId}
                </span>
              </span>
            </a>
          </div>
        </div>

        {/* Bottom disclaimer & copyright */}
        <div className="relative z-10 mt-10 flex flex-col items-start justify-between gap-4 border-t border-violet-300/12 pt-6 text-[12.5px] text-[#9b92c4] sm:flex-row sm:items-center">
          <p>
            معین کلاینت یک پروژه مستقل است و هیچ وابستگی رسمی به Mojang یا Microsoft ندارد.
          </p>
          <p className="ltr shrink-0 font-semibold text-[#c7bfe8]">
            © 2026 Moein Client — تمامی حقوق محفوظ است.
          </p>
        </div>
      </div>
      </SmoothReveal>
    </footer>
  );
}
