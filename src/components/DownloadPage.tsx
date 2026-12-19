import { AlertCircle, Monitor, ShieldCheck } from 'lucide-react';
import { PageRoute } from '../types';
import { SmoothReveal } from './SmoothReveal';

interface DownloadPageProps {
  onNavigate: (route: PageRoute, sectionId?: string) => void;
}

const INSTALLERS = [
  {
    id: 'win10',
    title: 'ویندوز ۱۰ و ۱۱',
    arch: '64-bit',
    badge: 'پیشنهادی',
    description: 'نسخه پیشنهادی برای سیستم‌های جدید با ویندوز ۱۰ و ۱۱ (۶۴بیتی).',
    filename: 'MoeinLauncher-Setup-v1.3beta-Win10-11-64bit.exe',
  },
  {
    id: 'win7x64',
    title: 'ویندوز ۷',
    arch: '64-bit',
    badge: 'x64',
    description: 'نسخه مخصوص کاربران ویندوز ۷ با معماری ۶۴بیتی.',
    filename: 'MoeinLauncher-Setup-v1.3beta-Win7-64bit.exe',
  },
  {
    id: 'win7x86',
    title: 'ویندوز ۷',
    arch: '32-bit',
    badge: 'x86',
    description: 'نسخه مخصوص کاربران ویندوز ۷ با معماری ۳۲بیتی.',
    filename: 'MoeinLauncher-Setup-v1.3beta-Win7-32bit.exe',
  },
];

export function DownloadPage({ onNavigate }: DownloadPageProps) {
  return (
    <section className="relative z-10 px-4 pt-10 pb-20 sm:px-6">
      <div className="mx-auto max-w-[1160px]">
        <div className="mx-auto max-w-[680px] text-center">
          <span className="inline-flex items-center gap-2 rounded-lg border border-cyan-300/20 bg-cyan-500/10 px-3 py-1 text-[12.5px] font-bold text-cyan-200">
            مرکز دانلود رسمی
          </span>
          <h1 className="mt-4 text-[clamp(2rem,3.6vw,3rem)] font-black text-white">
            دانلود <span className="nex-grad-text">Moein Client</span>
          </h1>
          <p className="mt-3 text-[15px] leading-8 text-[#b9b0da]">
            نسخه نصب‌کننده را دقیقاً مطابق نسخه ویندوز و معماری سیستم خود انتخاب کنید. لینک دریافت مستقیم هر فایل پس از بارگذاری روی هاست رسمی فعال خواهد شد.
          </p>
        </div>

        <div className="mt-10 grid gap-5 md:grid-cols-3">
          {INSTALLERS.map((pkg, idx) => (
            <SmoothReveal key={pkg.id} delay={idx * 80} distance="sm">
            <article
              className="nex-glass-card flex h-full flex-col justify-between rounded-3xl p-6"
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="flex h-12 w-12 items-center justify-center rounded-xl border border-violet-300/20 bg-gradient-to-br from-violet-600/30 to-blue-600/20 text-cyan-300">
                    <Monitor className="h-6 w-6" />
                  </span>
                  <span
                    className={`rounded-lg px-2.5 py-1 text-[12px] font-bold ${
                      pkg.id === 'win10'
                        ? 'border border-cyan-400/30 bg-cyan-500/15 text-cyan-200'
                        : 'border border-violet-300/20 bg-violet-500/12 text-violet-200'
                    }`}
                  >
                    {pkg.badge}
                  </span>
                </div>

                <h2 className="mt-5 text-[21px] font-black text-white">{pkg.title}</h2>
                <p className="ltr mt-1 text-right text-[14px] font-bold text-cyan-300">
                  {pkg.arch} · v1.3 beta
                </p>
                <p className="mt-3 text-[14px] leading-7 text-[#b9b0da]">
                  {pkg.description}
                </p>

                <div className="mt-4 rounded-xl border border-violet-300/12 bg-[#070416]/65 px-3 py-2">
                  <span className="ltr block truncate text-left text-[11.5px] text-[#9e95c7]">
                    {pkg.filename}
                  </span>
                </div>
              </div>

              <div className="mt-6">
                <button
                  type="button"
                  disabled
                  className="flex h-11 w-full cursor-not-allowed items-center justify-center gap-2 rounded-xl border border-violet-300/15 bg-violet-950/35 text-[13.5px] font-bold text-[#9e95c7]"
                >
                  <AlertCircle className="h-4 w-4 text-amber-300" />
                  <span>فایل نصب هنوز بارگذاری نشده</span>
                </button>
              </div>
            </article>
            </SmoothReveal>
          ))}
        </div>

        {/* Honest guidance */}
        <SmoothReveal delay={160}>
        <div className="nex-glass mt-8 flex flex-col items-start justify-between gap-4 rounded-2xl p-6 sm:flex-row sm:items-center">
          <div className="flex items-start gap-3.5">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-violet-300/20 bg-violet-500/15 text-violet-300">
              <ShieldCheck className="h-5 w-5" />
            </span>
            <div>
              <h3 className="text-[16px] font-extrabold text-white">نکته مهم قبل از نصب</h3>
              <p className="mt-1 max-w-[66ch] text-[13.5px] leading-7 text-[#c7bfe8]">
                در این نسخه نمایشی فایل‌های اجرایی EXE قرار ندارند تا از ایجاد لینک دانلود جعلی جلوگیری شود. ویندوز ۷ از بیلد جداگانه استفاده می‌کند و نسخه ویندوز ۱۰/۱۱ فقط ۶۴بیتی است.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onNavigate('support')}
            className="nex-outline-btn h-11 shrink-0 cursor-pointer rounded-xl px-5 text-[13.5px] font-bold"
          >
            نیاز به راهنمایی؟
          </button>
        </div>
        </SmoothReveal>
      </div>
    </section>
  );
}
