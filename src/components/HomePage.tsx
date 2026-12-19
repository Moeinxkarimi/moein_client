import { useState } from 'react';
import {
  ArrowLeft,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Download,
  Eye,
  Feather,
  Flag,
  Gift,
  Info,
  Maximize2,
  Play,
  RefreshCw,
  Server,
  ShieldCheck,
  ShoppingCart,
  SlidersHorizontal,
  Sparkles,
  User,
  Users,
  Wifi,
  X,
  Zap,
} from 'lucide-react';
import {
  ASSETS,
  CATALOG,
  FAQ_ITEMS,
  FEATURED_COSMETIC_IDS,
  FEATURES,
  formatFaNumber,
  getDiscountPercent,
  SHOWCASE_ASSETS,
  STEPS,
  TYPE_LABELS,
} from '../data/catalog';
import { CosmeticItem, FeatureItem, PageRoute } from '../types';
import { HeroClientPreview } from './HeroClientPreview';
import { Nex3DPreview } from './Nex3DPreview';
import { SmoothReveal } from './SmoothReveal';

interface HomePageProps {
  onNavigate: (route: PageRoute, sectionId?: string) => void;
  onSelectProduct: (item: CosmeticItem) => void;
  onAddToCart: (id: string) => void;
}

function FeatureIcon({ icon }: { icon: FeatureItem['icon'] }) {
  const cls = 'h-5 w-5';
  switch (icon) {
    case 'bolt':
      return <Zap className={cls} />;
    case 'wing':
      return <Feather className={cls} />;
    case 'sliders':
      return <SlidersHorizontal className={cls} />;
    case 'sync':
      return <RefreshCw className={cls} />;
    case 'shield':
      return <ShieldCheck className={cls} />;
    case 'gift':
      return <Gift className={cls} />;
    case 'user':
      return <User className={cls} />;
    case 'flag':
      return <Flag className={cls} />;
  }
}

export function HomePage({ onNavigate, onSelectProduct, onAddToCart }: HomePageProps) {
  const [activeSlide, setActiveSlide] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [videoNotice, setVideoNotice] = useState(false);
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const featuredCosmetics = FEATURED_COSMETIC_IDS.map((id) =>
    CATALOG.find((item) => item.id === id)
  ).filter((item): item is CosmeticItem => Boolean(item));

  const currentAsset = SHOWCASE_ASSETS[activeSlide];

  const prevSlide = () =>
    setActiveSlide((prev) => (prev - 1 + SHOWCASE_ASSETS.length) % SHOWCASE_ASSETS.length);
  const nextSlide = () => setActiveSlide((prev) => (prev + 1) % SHOWCASE_ASSETS.length);

  return (
    <div className="relative z-10">
      {/* 1. HERO SECTION */}
      <section className="relative px-4 pt-10 pb-16 sm:px-6 md:pt-14 lg:pt-16 lg:pb-24">
        <div className="mx-auto grid max-w-[1260px] items-center gap-10 lg:grid-cols-[0.94fr_1.06fr] lg:gap-12">
          {/* Hero text column */}
          <div className="text-right">
            <div className="nex-enter inline-flex items-center gap-2.5 rounded-xl border border-violet-300/20 bg-violet-950/45 px-3.5 py-2 text-[13px] font-bold text-violet-100 backdrop-blur-md">
              <img src={ASSETS.logo} alt="" className="h-5 w-5 object-contain" />
              <span className="ltr">Moein Client</span>
              <span className="h-1 w-1 rounded-full bg-cyan-400" />
              <span className="ltr text-cyan-300">Minecraft 1.8.9</span>
            </div>

            <h1 className="nex-enter-d1 mt-6 text-[clamp(2.25rem,4.6vw,3.9rem)] leading-[1.22] font-black tracking-tight text-white">
              تجربه‌ای متفاوت از{' '}
              <span className="nex-grad-text">دنیای گیمینگ</span>
            </h1>

            <p className="nex-enter-d2 mt-5 max-w-[46ch] text-[17px] leading-9 text-[#cbc4e8] sm:text-[18px]">
              با <span className="ltr font-bold text-white">Moein Client</span> وارد نسل جدیدی از تجربه گیمینگ شو.
            </p>

            <p className="nex-enter-d2 mt-2 max-w-[50ch] text-[14.5px] leading-8 text-[#9e95c7]">
              کلاینت و لانچر تخصصی ماینکرفت ۱.۸.۹ با طراحی شیشه‌ای تاریک، شخصی‌سازی پیشرفته، عملکرد روان برای رقابت‌های PvP و BedWars و مجموعه کازمتیک‌های اختصاصی.
            </p>

            <div className="nex-enter-d3 mt-8 flex flex-wrap items-center gap-3.5">
              <button
                type="button"
                onClick={() => onNavigate('download')}
                className="nex-glow-btn flex h-14 cursor-pointer items-center gap-2.5 rounded-2xl px-7 text-[15.5px] font-extrabold"
              >
                <Download className="h-5 w-5" />
                <span>دانلود کلاینت</span>
              </button>

              <button
                type="button"
                onClick={() => onNavigate('shop')}
                className="nex-outline-btn flex h-14 cursor-pointer items-center gap-2.5 rounded-2xl px-7 text-[15.5px] font-bold"
              >
                <ShoppingCart className="h-5 w-5 text-cyan-300" />
                <span>مشاهده فروشگاه</span>
              </button>
            </div>

            <div className="nex-enter-d3 mt-8 flex flex-wrap items-center gap-x-6 gap-y-2.5 text-[13.5px] text-[#b9b0da]">
              <span className="flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-violet-400 shadow-[0_0_8px_#a78bfa]" />
                سازگار با ویندوز ۷، ۱۰ و ۱۱
              </span>
              <span className="flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-cyan-400 shadow-[0_0_8px_#22d3ee]" />
                مناسب PvP و BedWars
              </span>
              <span className="flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-blue-400 shadow-[0_0_8px_#60a5fa]" />
                محیط کاملاً فارسی
              </span>
            </div>
          </div>

          {/* Hero visual: interactive Moein Client home screen with Iranian flag background */}
          <HeroClientPreview />
        </div>
      </section>

      {/* 2. STATISTICS SECTION (Honest API-pending values, no fabricated stats) */}
      <section aria-label="آمار و وضعیت کلاینت" className="px-4 pb-16 sm:px-6 lg:pb-24">
        <div className="mx-auto max-w-[1260px]">
          <SmoothReveal>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="nex-glass-card rounded-2xl p-5">
              <div className="flex items-center justify-between">
                <span className="text-[13.5px] font-bold text-[#b9b0da]">تعداد کاربران</span>
                <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-violet-300/15 bg-violet-500/12 text-violet-300">
                  <Users className="h-5 w-5" />
                </span>
              </div>
              <p className="tabular-nums mt-4 text-[24px] font-black text-white">—</p>
              <p className="mt-1 text-[12px] text-[#8c82b8]">در انتظار اتصال به API</p>
            </div>

            <div className="nex-glass-card rounded-2xl p-5">
              <div className="flex items-center justify-between">
                <span className="text-[13.5px] font-bold text-[#b9b0da]">کاربران آنلاین</span>
                <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-cyan-300/15 bg-cyan-500/12 text-cyan-300">
                  <Wifi className="h-5 w-5" />
                </span>
              </div>
              <p className="tabular-nums mt-4 text-[24px] font-black text-white">—</p>
              <p className="mt-1 text-[12px] text-[#8c82b8]">نیازمند ارتباط زنده با سرور</p>
            </div>

            <div className="nex-glass-card rounded-2xl p-5">
              <div className="flex items-center justify-between">
                <span className="text-[13.5px] font-bold text-[#b9b0da]">نسخه فعلی</span>
                <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-blue-300/15 bg-blue-500/12 text-blue-300">
                  <Sparkles className="h-5 w-5" />
                </span>
              </div>
              <p className="ltr mt-4 text-right text-[24px] font-black text-white">v1.3 beta</p>
              <p className="mt-1 text-[12px] text-[#9e95c7]">بر پایه Minecraft 1.8.9</p>
            </div>

            <div className="nex-glass-card rounded-2xl p-5">
              <div className="flex items-center justify-between">
                <span className="text-[13.5px] font-bold text-[#b9b0da]">وضعیت سرورها</span>
                <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-violet-300/15 bg-violet-500/12 text-violet-300">
                  <Server className="h-5 w-5" />
                </span>
              </div>
              <p className="mt-4 text-[20px] font-black text-amber-200">نامشخص</p>
              <p className="mt-1 text-[12px] text-[#8c82b8]">اتصال به سرویس بررسی فعال نیست</p>
            </div>
          </div>
          </SmoothReveal>
        </div>
      </section>

      {/* 3. FEATURES SECTION */}
      <section id="features" className="scroll-mt-28 px-4 py-16 sm:px-6 lg:py-20">
        <div className="mx-auto max-w-[1260px]">
          <SmoothReveal className="mx-auto max-w-[660px] text-center">
            <span className="inline-flex items-center gap-2 rounded-lg border border-violet-300/20 bg-violet-500/10 px-3 py-1 text-[12.5px] font-bold text-violet-200">
              امکانات کلیدی
            </span>
            <h2 className="mt-4 text-[clamp(1.85rem,3.4vw,2.7rem)] font-black text-white">
              فراتر از یک <span className="nex-grad-text">کلاینت معمولی</span>
            </h2>
            <p className="mt-3 text-[15.5px] leading-8 text-[#b9b0da]">
              ابزارهای کاربردی، شخصی‌سازی عمیق و ظاهری یکپارچه؛ همه در یک لانچر سریع و مدرن برای گیمرهای ایرانی.
            </p>
          </SmoothReveal>

          <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {FEATURES.map((feat, idx) => (
              <SmoothReveal key={feat.title} delay={idx * 55} distance="sm">
                <article className="nex-glass-card h-full rounded-2xl p-6">
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-violet-300/20 bg-gradient-to-br from-violet-600/30 to-blue-600/20 text-cyan-300 shadow-[0_8px_20px_-8px_rgba(139,92,246,0.7)]">
                    <FeatureIcon icon={feat.icon} />
                  </div>
                  <h3 className="mt-5 text-[17.5px] font-extrabold text-white">{feat.title}</h3>
                  <p className="mt-2.5 text-[14px] leading-7 text-[#b9b0da]">{feat.description}</p>
                </article>
              </SmoothReveal>
            ))}
          </div>
        </div>
      </section>

      {/* 4. CLIENT & VISUAL SHOWCASE */}
      <section className="px-4 py-16 sm:px-6 lg:py-20">
        <div className="mx-auto max-w-[1260px]">
          <SmoothReveal>
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div>
              <span className="inline-flex items-center gap-2 rounded-lg border border-cyan-300/20 bg-cyan-500/10 px-3 py-1 text-[12.5px] font-bold text-cyan-200">
                گالری بصری Moein Client
              </span>
              <h2 className="mt-4 text-[clamp(1.8rem,3.2vw,2.5rem)] font-black text-white">
                نمایش هویت و <span className="nex-grad-text">آثار اصلی برند</span>
              </h2>
            </div>

            <p className="max-w-[44ch] text-[13.5px] leading-7 text-[#a9a0cf]">
              تمام تصاویر این گالری از فایل‌های اصلی آپلودشده معین کلاینت هستند. تصاویر محیط داخلی بازی پس از آپلود به این بخش اضافه می‌شوند.
            </p>
          </div>
          </SmoothReveal>

          <SmoothReveal delay={100}>
          <div className="nex-glass mt-8 overflow-hidden rounded-[28px] p-4 sm:p-6">
            <div className="grid gap-6 lg:grid-cols-[1.35fr_0.65fr]">
              {/* Main glass stage */}
              <div className="relative flex aspect-[16/10] items-center justify-center overflow-hidden rounded-2xl border border-violet-300/15 bg-gradient-to-br from-[#0e0826] via-[#060313] to-[#0a102b] p-6">
                <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_45%,rgba(139,92,246,0.22),transparent_65%)]" />
                <img
                  key={currentAsset.id}
                  src={currentAsset.src}
                  alt={currentAsset.title}
                  className={`nex-fade-in relative z-10 max-h-full max-w-full object-contain ${
                    currentAsset.blend ? 'dragon-blend' : ''
                  }`}
                />

                {/* Preview controls */}
                <div className="absolute right-4 bottom-4 left-4 z-20 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={nextSlide}
                      aria-label="تصویر بعدی"
                      className="nex-outline-btn flex h-10 w-10 cursor-pointer items-center justify-center rounded-xl bg-[#09051c]/80"
                    >
                      <ChevronRight className="h-5 w-5" />
                    </button>
                    <button
                      type="button"
                      onClick={prevSlide}
                      aria-label="تصویر قبلی"
                      className="nex-outline-btn flex h-10 w-10 cursor-pointer items-center justify-center rounded-xl bg-[#09051c]/80"
                    >
                      <ChevronLeft className="h-5 w-5" />
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => setLightboxOpen(true)}
                    className="nex-outline-btn flex h-10 cursor-pointer items-center gap-2 rounded-xl bg-[#09051c]/80 px-3.5 text-[13px] font-bold"
                  >
                    <Maximize2 className="h-4 w-4 text-cyan-300" />
                    <span>نمایش بزرگ</span>
                  </button>
                </div>
              </div>

              {/* Info + thumbnails */}
              <div className="flex flex-col justify-between gap-6">
                <div>
                  <span className="inline-flex rounded-lg border border-violet-300/20 bg-violet-500/15 px-2.5 py-1 text-[12px] font-bold text-violet-200">
                    {currentAsset.tag}
                  </span>
                  <h3 className="mt-4 text-[22px] font-black text-white">
                    {currentAsset.title}
                  </h3>
                  <p className="mt-1 text-[13.5px] font-semibold text-cyan-300">
                    {currentAsset.subtitle}
                  </p>
                  <p className="mt-4 text-[14px] leading-8 text-[#c7bfe8]">
                    {currentAsset.description}
                  </p>
                </div>

                <div className="grid grid-cols-4 gap-2.5 sm:grid-cols-4">
                  {SHOWCASE_ASSETS.map((asset, idx) => (
                    <button
                      key={asset.id}
                      type="button"
                      onClick={() => setActiveSlide(idx)}
                      aria-label={asset.title}
                      className={`aspect-square cursor-pointer overflow-hidden rounded-xl border p-1.5 transition ${
                        idx === activeSlide
                          ? 'border-cyan-400 bg-violet-500/20 shadow-[0_0_18px_-4px_rgba(34,211,238,0.55)]'
                          : 'border-violet-300/15 bg-[#070416]/70 opacity-70 hover:opacity-100'
                      }`}
                    >
                      <img
                        src={asset.src}
                        alt={asset.title}
                        className={`h-full w-full object-contain ${asset.blend ? 'dragon-blend' : ''}`}
                      />
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
          </SmoothReveal>
        </div>
      </section>

      {/* 5. VIDEO PRESENTATION SECTION */}
      <section className="px-4 py-16 sm:px-6 lg:py-20">
        <div className="mx-auto max-w-[1040px]">
          <SmoothReveal className="mx-auto max-w-[620px] text-center">
            <span className="inline-flex items-center gap-2 rounded-lg border border-violet-300/20 bg-violet-500/10 px-3 py-1 text-[12.5px] font-bold text-violet-200">
              معرفی ویدیویی
            </span>
            <h2 className="mt-4 text-[clamp(1.8rem,3.2vw,2.5rem)] font-black text-white">
              معین کلاینت را <span className="nex-grad-text">از نزدیک ببینید</span>
            </h2>
          </SmoothReveal>

          <SmoothReveal delay={100}>
          <div className="nex-glass relative mt-10 aspect-video overflow-hidden rounded-[28px] p-3">
            <div className="relative flex h-full w-full items-center justify-center overflow-hidden rounded-2xl border border-violet-300/15 bg-gradient-to-br from-[#120b2e] via-[#060314] to-[#08152e]">
              <img
                src={ASSETS.dragonLine}
                alt="پیش‌نمایش معرفی Moein Client"
                className="dragon-blend absolute inset-0 h-full w-full object-contain opacity-30"
              />
              <img
                src={ASSETS.logo}
                alt=""
                className="pointer-events-none absolute h-28 w-28 object-contain opacity-25 sm:h-40 sm:w-40"
              />

              {!videoNotice ? (
                <button
                  type="button"
                  onClick={() => setVideoNotice(true)}
                  aria-label="پخش ویدیو معرفی"
                  className="group relative z-10 flex cursor-pointer flex-col items-center gap-4"
                >
                  <span className="flex h-20 w-20 items-center justify-center rounded-full border border-white/25 bg-gradient-to-br from-violet-600/90 to-blue-600/90 text-white shadow-[0_0_50px_-6px_rgba(139,92,246,0.9)] backdrop-blur-md transition duration-300 group-hover:scale-110">
                    <Play className="mr-1 h-8 w-8 fill-current" />
                  </span>
                  <span className="rounded-xl border border-violet-300/20 bg-[#070416]/75 px-4 py-1.5 text-[14px] font-bold text-white backdrop-blur-md">
                    پخش تریلر معرفی
                  </span>
                </button>
              ) : (
                <div className="nex-fade-in relative z-10 mx-4 max-w-[460px] rounded-2xl border border-amber-400/25 bg-[#09051c]/90 p-6 text-center backdrop-blur-xl">
                  <Info className="mx-auto h-7 w-7 text-amber-300" />
                  <h3 className="mt-3 text-[17px] font-extrabold text-white">
                    فایل ویدیوی معرفی هنوز بارگذاری نشده است
                  </h3>
                  <p className="mt-2 text-[13.5px] leading-7 text-[#c7bfe8]">
                    در فایل‌های آپلودشده این پروژه، فایل ویدیویی <span className="ltr">trailer.mp4</span> وجود نداشت. پس از قرار دادن فایل ویدیو، پخش‌کننده به‌صورت کامل فعال می‌شود.
                  </p>
                  <button
                    type="button"
                    onClick={() => setVideoNotice(false)}
                    className="nex-outline-btn mt-4 h-10 cursor-pointer rounded-xl px-5 text-[13px] font-bold"
                  >
                    بازگشت
                  </button>
                </div>
              )}
            </div>
          </div>
          </SmoothReveal>
        </div>
      </section>

      {/* 6. COSMETICS & 3D SHOWCASE */}
      <section className="px-4 py-16 sm:px-6 lg:py-20">
        <div className="mx-auto max-w-[1260px]">
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div>
              <span className="inline-flex items-center gap-2 rounded-lg border border-violet-300/20 bg-violet-500/10 px-3 py-1 text-[12.5px] font-bold text-violet-200">
                فروشگاه کازمتیک و پیش‌نمایش سه‌بعدی
              </span>
              <h2 className="mt-4 text-[clamp(1.85rem,3.3vw,2.6rem)] font-black text-white">
                استایل خودت را <span className="nex-grad-text">متفاوت کن</span>
              </h2>
            </div>

            <button
              type="button"
              onClick={() => onNavigate('shop')}
              className="nex-outline-btn inline-flex h-11 cursor-pointer items-center gap-2 self-start rounded-xl px-5 text-[14px] font-bold md:self-auto"
            >
              <span>مشاهده همه کازمتیک‌ها</span>
              <ArrowLeft className="h-4 w-4" />
            </button>
          </div>

          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {featuredCosmetics.map((item, idx) => {
              const discount = getDiscountPercent(item);
              return (
                <SmoothReveal key={item.id} delay={idx * 65} distance="sm">
                <article
                  className="nex-glass-card flex h-full flex-col overflow-hidden rounded-2xl"
                >
                  <div className="relative h-[220px] bg-gradient-to-b from-[#130c2e] to-[#060313]">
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
                          {formatFaNumber(discount)}٪ تخفیف
                        </span>
                      )
                    )}
                  </div>

                  <div className="flex flex-1 flex-col justify-between p-5">
                    <div>
                      <h3 className="text-[17px] font-extrabold text-white">{item.fa}</h3>
                      <p className="ltr mt-0.5 text-right text-[12.5px] text-[#9b92c4]">
                        {item.title}
                      </p>
                    </div>

                    <div className="mt-4">
                      <div className="flex items-baseline gap-2.5">
                        {item.free ? (
                          <span className="text-[16.5px] font-black text-emerald-300">
                            رایگان برای همه
                          </span>
                        ) : (
                          <>
                            <span className="tabular-nums text-[17.5px] font-black text-white">
                              {formatFaNumber(item.price)}{' '}
                              <span className="text-[12px] font-semibold text-[#b9b0da]">
                                تومان
                              </span>
                            </span>
                            {item.orig && item.orig > item.price && (
                              <span className="tabular-nums text-[12.5px] text-[#8c82b8] line-through">
                                {formatFaNumber(item.orig)}
                              </span>
                            )}
                          </>
                        )}
                      </div>

                      <div className="mt-4 grid grid-cols-2 gap-2">
                        <button
                          type="button"
                          onClick={() => onSelectProduct(item)}
                          className="nex-outline-btn flex h-10 cursor-pointer items-center justify-center gap-1.5 rounded-xl text-[13px] font-bold"
                        >
                          <Eye className="h-4 w-4 text-violet-300" />
                          <span>جزئیات</span>
                        </button>
                        {item.free ? (
                          <button
                            type="button"
                            onClick={() => onSelectProduct(item)}
                            className="flex h-10 cursor-pointer items-center justify-center rounded-xl border border-emerald-400/25 bg-emerald-500/15 text-[13px] font-bold text-emerald-200 transition hover:bg-emerald-500/25"
                          >
                            مشاهده
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => onAddToCart(item.id)}
                            className="nex-glow-btn flex h-10 cursor-pointer items-center justify-center gap-1.5 rounded-xl text-[13px] font-bold"
                          >
                            <ShoppingCart className="h-4 w-4" />
                            <span>افزودن</span>
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                </article>
                </SmoothReveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* 7. HOW TO GET STARTED */}
      <section id="guide" className="scroll-mt-28 px-4 py-16 sm:px-6 lg:py-20">
        <div className="mx-auto max-w-[1260px]">
          <SmoothReveal className="mx-auto max-w-[620px] text-center">
            <span className="inline-flex items-center gap-2 rounded-lg border border-cyan-300/20 bg-cyan-500/10 px-3 py-1 text-[12.5px] font-bold text-cyan-200">
              آموزش شروع کار
            </span>
            <h2 className="mt-4 text-[clamp(1.8rem,3.2vw,2.5rem)] font-black text-white">
              از دانلود تا ورود به بازی در <span className="nex-grad-text">چهار قدم</span>
            </h2>
          </SmoothReveal>

          <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {STEPS.map((item, idx) => (
              <SmoothReveal key={item.step} delay={idx * 75} distance="sm">
                <div className="nex-glass-card h-full rounded-2xl p-6">
                  <span className="tabular-nums inline-flex h-11 w-11 items-center justify-center rounded-xl border border-cyan-400/25 bg-gradient-to-br from-violet-600/35 to-cyan-500/20 text-[16px] font-black text-cyan-200">
                    {item.step}
                  </span>
                  <h3 className="mt-5 text-[18px] font-extrabold text-white">{item.title}</h3>
                  <p className="mt-2.5 text-[14px] leading-7 text-[#b9b0da]">
                    {item.description}
                  </p>
                </div>
              </SmoothReveal>
            ))}
          </div>
        </div>
      </section>

      {/* 8. ABOUT US */}
      <section id="about" className="scroll-mt-28 px-4 py-16 sm:px-6 lg:py-20">
        <div className="mx-auto max-w-[1260px]">
          <SmoothReveal>
          <div className="nex-glass relative overflow-hidden rounded-[30px] p-7 sm:p-10 lg:p-12">
            <img
              src={ASSETS.dragonShadedAlt}
              alt=""
              aria-hidden="true"
              className="dragon-blend pointer-events-none absolute -top-12 -left-16 w-[300px] opacity-[0.18] sm:w-[400px]"
            />

            <div className="relative z-10 grid items-center gap-8 lg:grid-cols-[1.2fr_0.8fr]">
              <div>
                <span className="inline-flex items-center gap-2 rounded-lg border border-violet-300/20 bg-violet-500/10 px-3 py-1 text-[12.5px] font-bold text-violet-200">
                  درباره معین کلاینت
                </span>
                <h2 className="mt-4 text-[clamp(1.75rem,3vw,2.45rem)] font-black text-white">
                  ساخته‌شده با تمرکز بر <span className="nex-grad-text">جامعه گیمرهای ایرانی</span>
                </h2>
                <p className="mt-4 max-w-[60ch] text-[15px] leading-8 text-[#cbc4e8]">
                  معین کلاینت یک پروژه مستقل برای علاقه‌مندان به ماینکرفت ۱.۸.۹ و رقابت‌های PvP و BedWars است. هدف ما ارائه لانچری سبک، سریع و زیبا با پشتیبانی از زبان فارسی، تنظیمات دقیق و کازمتیک‌های اختصاصی است.
                </p>
                <div className="mt-7 flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={() => onNavigate('download')}
                    className="nex-glow-btn flex h-12 cursor-pointer items-center gap-2 rounded-xl px-6 text-[14.5px] font-bold"
                  >
                    <Download className="h-4 w-4" />
                    <span>صفحه دانلود</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onNavigate('support')}
                    className="nex-outline-btn flex h-12 cursor-pointer items-center gap-2 rounded-xl px-6 text-[14.5px] font-bold"
                  >
                    <span>ارتباط با پشتیبانی</span>
                  </button>
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-1">
                <div className="rounded-2xl border border-violet-300/15 bg-[#070416]/55 p-4">
                  <h3 className="text-[15.5px] font-bold text-white">پروژه مستقل</h3>
                  <p className="mt-1 text-[13px] text-[#b9b0da]">
                    بدون وابستگی رسمی به Mojang یا Microsoft؛ با تمرکز بر تجربه روان کاربران.
                  </p>
                </div>
                <div className="rounded-2xl border border-violet-300/15 bg-[#070416]/55 p-4">
                  <h3 className="text-[15.5px] font-bold text-white">طراحی Dark Liquid Glass</h3>
                  <p className="mt-1 text-[13px] text-[#b9b0da]">
                    الهام‌گرفته از تم اژدهای بنفش نئونی، رنگ‌های تیره لوکس و تایپوگرافی فارسی خوانا.
                  </p>
                </div>
              </div>
            </div>
          </div>
          </SmoothReveal>
        </div>
      </section>

      {/* 9. FAQ */}
      <section id="faq" className="scroll-mt-28 px-4 py-12 sm:px-6 lg:py-16">
        <div className="mx-auto max-w-[920px]">
          <SmoothReveal className="text-center">
            <span className="inline-flex items-center gap-2 rounded-lg border border-violet-300/20 bg-violet-500/10 px-3 py-1 text-[12.5px] font-bold text-violet-200">
              سؤالات پرتکرار
            </span>
            <h2 className="mt-4 text-[clamp(1.75rem,3vw,2.35rem)] font-black text-white">
              پاسخ به پرسش‌های <span className="nex-grad-text">متداول</span>
            </h2>
          </SmoothReveal>

          <SmoothReveal delay={80} className="mt-9 space-y-3">
            {FAQ_ITEMS.map((faq, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div
                  key={faq.question}
                  className="nex-glass overflow-hidden rounded-2xl transition"
                >
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    aria-expanded={isOpen}
                    className="flex w-full cursor-pointer items-center justify-between gap-4 px-5 py-4 text-right"
                  >
                    <span className="text-[15.5px] font-bold text-white">{faq.question}</span>
                    <ChevronDown
                      className={`h-5 w-5 shrink-0 text-violet-300 transition-transform duration-200 ${
                        isOpen ? 'rotate-180 text-cyan-300' : ''
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="nex-fade-in border-t border-violet-300/10 px-5 py-4 text-[14px] leading-8 text-[#c7bfe8]">
                      {faq.answer}
                    </div>
                  )}
                </div>
              );
            })}
          </SmoothReveal>
        </div>
      </section>

      {/* Lightbox for showcase gallery */}
      {lightboxOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label={currentAsset.title}
        >
          <div
            className="nex-fade-in absolute inset-0 bg-black/85 backdrop-blur-md"
            onClick={() => setLightboxOpen(false)}
          />
          <div className="nex-glass nex-modal-in relative z-10 max-h-[88vh] w-full max-w-[820px] overflow-hidden rounded-3xl p-4 sm:p-6">
            <div className="flex items-center justify-between gap-3 pb-3">
              <div>
                <h3 className="text-[18px] font-extrabold text-white">{currentAsset.title}</h3>
                <p className="text-[12.5px] text-cyan-300">{currentAsset.subtitle}</p>
              </div>
              <button
                type="button"
                onClick={() => setLightboxOpen(false)}
                aria-label="بستن"
                className="nex-outline-btn flex h-10 w-10 cursor-pointer items-center justify-center rounded-xl"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="flex h-[55vh] items-center justify-center rounded-2xl bg-[#05030f] p-4">
              <img
                src={currentAsset.src}
                alt={currentAsset.title}
                className={`max-h-full max-w-full object-contain ${
                  currentAsset.blend ? 'dragon-blend' : ''
                }`}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
