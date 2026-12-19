import { useState } from 'react';
import {
  ArrowRight,
  Globe,
  LogOut,
  Minus,
  Settings,
  Sparkles,
  Square,
  User,
  Users,
  X,
} from 'lucide-react';
import { ASSETS, formatFaNumber } from '../data/catalog';

type GameScreen = 'menu' | 'singleplayer' | 'multiplayer' | 'cosmetics' | 'options' | 'quit';

export function HeroClientPreview() {
  const [screen, setScreen] = useState<GameScreen>('menu');
  const [fov, setFov] = useState(90);
  const [fpsLimit, setFpsLimit] = useState<'unlimited' | '144' | '60'>('unlimited');
  const [fullbright, setFullbright] = useState(true);
  const [smoothLighting, setSmoothLighting] = useState(true);
  const [activeCape, setActiveCape] = useState<'iran' | 'nex' | 'dragon'>('iran');

  const backToMenu = () => setScreen('menu');

  return (
    <div className="nex-enter-d2 relative mx-auto w-full max-w-[680px]">
      {/* Soft tricolor ambient glow behind the game window */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-4 rounded-[34px] opacity-55 blur-[58px]"
        style={{
          background:
            'linear-gradient(180deg, rgba(34, 197, 94, 0.36) 0%, rgba(248, 250, 252, 0.16) 50%, rgba(220, 38, 38, 0.36) 100%)',
        }}
      />

      {/* Game Window Frame */}
      <div className="relative overflow-hidden rounded-[24px] border border-white/20 bg-[#070914]/95 shadow-[0_32px_90px_-20px_rgba(0,0,0,0.95),inset_0_1px_0_rgba(255,255,255,0.2)]">
        {/* Native Window Title Bar */}
        <div className="relative z-20 flex h-9 items-center justify-between border-b border-white/10 bg-[#060812]/95 px-3.5 text-[11.5px]">
          <div className="flex items-center gap-2">
            <img src={ASSETS.logo} alt="" className="h-4 w-4 object-contain" />
            <span className="ltr font-bold text-white/90">
              Minecraft 1.8.9 — Moein Client
            </span>
          </div>

          <div className="flex items-center gap-2">
            <span className="hidden rounded bg-white/8 px-2 py-0.5 text-[10px] font-semibold text-white/65 sm:inline-block">
              منوی اصلی بازی
            </span>
            <div className="ltr flex items-center gap-1 text-white/45">
              <span className="flex h-5 w-5 items-center justify-center rounded hover:bg-white/10">
                <Minus className="h-3 w-3" />
              </span>
              <span className="flex h-5 w-5 items-center justify-center rounded hover:bg-white/10">
                <Square className="h-2.5 w-2.5" />
              </span>
              <span className="flex h-5 w-5 items-center justify-center rounded hover:bg-red-500/40 hover:text-white">
                <X className="h-3 w-3" />
              </span>
            </div>
          </div>
        </div>

        {/* In-Game Viewport (16:10) */}
        <div className="relative aspect-[16/10] w-full overflow-hidden">
          {/* Iranian Flag Fullscreen Panoramic Background */}
          <div
            className={`absolute inset-0 transition-transform duration-500 ${
              screen !== 'menu' ? 'scale-105 blur-[3px]' : 'scale-100'
            }`}
            aria-hidden="true"
          >
            {/* Top Green Stripe */}
            <div
              className="absolute inset-x-0 top-0 h-[33.6%]"
              style={{
                background:
                  'linear-gradient(125deg, #0b6629 0%, #1ea846 42%, #2bc95c 76%, #15803d 100%)',
              }}
            />

            {/* Middle White Stripe */}
            <div
              className="absolute inset-x-0 top-[33.3%] h-[33.5%]"
              style={{
                background:
                  'linear-gradient(115deg, #dbe3ec 0%, #f8fafc 45%, #f1f5f9 75%, #cbd5e1 100%)',
              }}
            />

            {/* Bottom Red Stripe */}
            <div
              className="absolute inset-x-0 bottom-0 h-[33.6%]"
              style={{
                background:
                  'linear-gradient(125deg, #8f161e 0%, #dc2626 46%, #ef4444 76%, #b91c1c 100%)',
              }}
            />

            {/* Subtle geometric border pattern along stripe edges */}
            <div
              className="absolute inset-x-0 top-[33.1%] h-[5px] opacity-70"
              style={{
                backgroundImage:
                  'repeating-linear-gradient(90deg, rgba(255,255,255,0.95) 0 11px, transparent 11px 16px)',
              }}
            />
            <div
              className="absolute inset-x-0 bottom-[33.1%] h-[5px] opacity-70"
              style={{
                backgroundImage:
                  'repeating-linear-gradient(90deg, rgba(255,255,255,0.95) 0 11px, transparent 11px 16px)',
              }}
            />

            {/* Centered National Emblem Silhouette */}
            <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
              <svg
                viewBox="0 0 120 120"
                className="h-28 w-28 opacity-28 drop-shadow-[0_0_20px_rgba(220,38,38,0.4)] sm:h-36 sm:w-36"
                fill="#c8102e"
              >
                <path d="M60 18c-3.5 14-5 29-5 44s1.5 30 5 44c3.5-14 5-29 5-44s-1.5-30-5-44z" />
                <path d="M47 26C31 39 24 58 29 77c4 14 14 23 26 27-9-9-15-21-15-35 0-17 4-32 7-43z" />
                <path d="M73 26c16 13 23 32 18 51-4 14-14 23-26 27 9-9 15-21 15-35 0-17-4-32-7-43z" />
                <path d="M35 36c-11 11-16 27-12 43 3 12 10 21 20 26-7-8-11-19-11-31 0-15 1-27 3-38z" opacity="0.72" />
                <path d="M85 36c11 11 16 27 12 43-3 12-10 21-20 26 7-8 11-19 11-31 0-15-1-27-3-38z" opacity="0.72" />
              </svg>
            </div>

            {/* Fabric wave sheen animation */}
            <div className="iran-wave-sheen absolute inset-0" />

            {/* Subtle Minecraft sky/panorama vignette for crisp button contrast */}
            <div
              className="absolute inset-0"
              style={{
                background:
                  'radial-gradient(ellipse 68% 68% at 50% 48%, rgba(8, 10, 20, 0.28) 0%, rgba(4, 6, 14, 0.68) 100%)',
              }}
            />

            {/* Subtle pixel grid texture */}
            <div
              className="absolute inset-0 opacity-15"
              style={{
                backgroundImage:
                  'linear-gradient(rgba(255,255,255,0.14) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.14) 1px, transparent 1px)',
                backgroundSize: '32px 32px',
              }}
            />
          </div>

          {/* Subtle dark tint when a sub-screen is open */}
          {screen !== 'menu' && (
            <div className="absolute inset-0 z-10 bg-[#050712]/55 backdrop-blur-[2px]" />
          )}

          {/* MAIN GAME UI LAYER */}
          <div className="relative z-20 flex h-full flex-col justify-between p-3 sm:p-4">
            {/* Top HUD Corners */}
            <div className="flex items-center justify-between gap-2">
              {/* Top-Right (RTL): Player badge */}
              <div className="flex items-center gap-2 rounded-xl border border-white/25 bg-[#070a18]/65 px-2.5 py-1.5 backdrop-blur-md">
                <span className="flex h-6 w-6 items-center justify-center rounded-md bg-gradient-to-br from-emerald-500/70 to-teal-600/70 text-white">
                  <User className="h-3.5 w-3.5" />
                </span>
                <div className="text-right leading-tight">
                  <span className="block text-[11px] font-bold text-white">بازیکن معین</span>
                  <span className="ltr block text-[9.5px] text-white/70">1.8.9 Profile</span>
                </div>
              </div>

              {/* Top-Left (RTL): Quick corner icons */}
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setScreen('cosmetics')}
                  title="کازمتیک‌ها"
                  aria-label="کازمتیک‌ها"
                  className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-xl border border-white/20 bg-[#070a18]/65 text-white/90 backdrop-blur-md transition hover:border-white/40 hover:bg-white/15"
                >
                  <Sparkles className="h-3.5 w-3.5 text-cyan-300" />
                </button>
                <button
                  type="button"
                  onClick={() => setScreen('options')}
                  title="تنظیمات"
                  aria-label="تنظیمات"
                  className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-xl border border-white/20 bg-[#070a18]/65 text-white/90 backdrop-blur-md transition hover:border-white/40 hover:bg-white/15"
                >
                  <Settings className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            {/* Center: Classic In-Game Title Screen */}
            {screen === 'menu' && (
              <div className="my-auto flex flex-col items-center px-2">
                {/* Brand Lockup */}
                <div className="nex-soft-appear mb-4 flex flex-col items-center sm:mb-5">
                  <img
                    src={ASSETS.logo}
                    alt="لوگوی Moein Client"
                    className="h-12 w-12 object-contain drop-shadow-[0_6px_22px_rgba(0,0,0,0.9)] sm:h-16 sm:w-16"
                  />
                  <h2
                    className="nex-soft-appear-d1 ltr mt-1.5 text-[24px] leading-none font-black tracking-wider text-white sm:text-[32px]"
                    style={{
                      textShadow: '0 4px 18px rgba(0,0,0,0.92), 0 1px 0 rgba(0,0,0,0.85)',
                    }}
                  >
                    MOEIN CLIENT
                  </h2>
                  <span className="nex-soft-appear-d1 mt-1 rounded-md border border-white/20 bg-[#070a18]/60 px-2.5 py-0.5 text-[10px] font-bold text-white/90 backdrop-blur-sm sm:text-[11px]">
                    نسخه ایران · ماینکرفت ۱.۸.۹
                  </span>
                </div>

                {/* Classic Minecraft Main Menu Button Stack */}
                <div className="nex-soft-appear-d2 grid w-full max-w-[270px] gap-2 sm:max-w-[290px]">
                  <button
                    type="button"
                    onClick={() => setScreen('singleplayer')}
                    className="flex h-9 w-full cursor-pointer items-center justify-center gap-2 rounded-lg border border-white/30 bg-[#090c1a]/75 text-[13px] font-extrabold text-white shadow-[0_6px_18px_-4px_rgba(0,0,0,0.75)] backdrop-blur-md transition hover:scale-[1.015] hover:border-emerald-300/70 hover:bg-emerald-950/75 sm:h-10 sm:text-[13.5px]"
                  >
                    <Globe className="h-4 w-4 text-emerald-300" />
                    <span>تک‌نفره (Singleplayer)</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setScreen('multiplayer')}
                    className="flex h-9 w-full cursor-pointer items-center justify-center gap-2 rounded-lg border border-white/30 bg-[#090c1a]/75 text-[13px] font-extrabold text-white shadow-[0_6px_18px_-4px_rgba(0,0,0,0.75)] backdrop-blur-md transition hover:scale-[1.015] hover:border-cyan-300/70 hover:bg-blue-950/75 sm:h-10 sm:text-[13.5px]"
                  >
                    <Users className="h-4 w-4 text-cyan-300" />
                    <span>چندنفره (Multiplayer)</span>
                  </button>

                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setScreen('cosmetics')}
                      className="flex h-8.5 cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-white/25 bg-[#090c1a]/70 text-[12px] font-bold text-white backdrop-blur-md transition hover:border-violet-300/70 hover:bg-violet-950/75 sm:h-9"
                    >
                      <Sparkles className="h-3.5 w-3.5 text-violet-300" />
                      <span>کازمتیک</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setScreen('options')}
                      className="flex h-8.5 cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-white/25 bg-[#090c1a]/70 text-[12px] font-bold text-white backdrop-blur-md transition hover:border-white/55 hover:bg-white/15 sm:h-9"
                    >
                      <Settings className="h-3.5 w-3.5 text-white/85" />
                      <span>تنظیمات</span>
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => setScreen('quit')}
                    className="flex h-8 cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-rose-300/25 bg-[#1b080e]/70 text-[11.5px] font-bold text-rose-100 backdrop-blur-md transition hover:border-rose-400/70 hover:bg-rose-900/75"
                  >
                    <LogOut className="h-3.5 w-3.5" />
                    <span>خروج از بازی</span>
                  </button>
                </div>
              </div>
            )}

            {/* Sub-Screen: Singleplayer */}
            {screen === 'singleplayer' && (
              <div className="nex-fade-in my-auto mx-auto w-full max-w-[380px] rounded-2xl border border-white/20 bg-[#070a18]/85 p-4 text-center backdrop-blur-xl">
                <h3 className="text-[16px] font-black text-white">جهان‌های تک‌نفره</h3>
                <div className="mt-3 space-y-2 text-right">
                  <div className="rounded-xl border border-white/12 bg-white/5 px-3 py-2.5">
                    <span className="block text-[13px] font-bold text-white">Survival World</span>
                    <span className="block text-[11px] text-white/60">حالت بقا · نسخه ۱.۸.۹</span>
                  </div>
                  <div className="rounded-xl border border-white/12 bg-white/5 px-3 py-2.5">
                    <span className="block text-[13px] font-bold text-white">PvP Practice</span>
                    <span className="block text-[11px] text-white/60">تمرین کامبو و پل‌زدن</span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={backToMenu}
                  className="mt-4 inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-lg border border-white/25 bg-white/10 px-4 text-[12.5px] font-bold text-white transition hover:bg-white/20"
                >
                  <ArrowRight className="h-3.5 w-3.5" />
                  <span>بازگشت به منوی اصلی</span>
                </button>
              </div>
            )}

            {/* Sub-Screen: Multiplayer */}
            {screen === 'multiplayer' && (
              <div className="nex-fade-in my-auto mx-auto w-full max-w-[400px] rounded-2xl border border-white/20 bg-[#070a18]/85 p-4 text-center backdrop-blur-xl">
                <h3 className="text-[16px] font-black text-white">فهرست سرورها</h3>
                <p className="mt-2 rounded-xl border border-amber-400/25 bg-amber-500/10 p-3 text-[12px] leading-relaxed text-amber-100">
                  این بخش پیش‌نمایش منوی بازی است و وضعیت زنده یا تعداد بازیکنان سرورها در اینجا نمایش داده نمی‌شود.
                </p>
                <div className="mt-3 rounded-xl border border-white/12 bg-white/5 px-3.5 py-2.5 text-right">
                  <span className="block text-[13px] font-bold text-white">اتصال مستقیم به سرور دلخواه</span>
                  <span className="ltr block text-[11px] text-cyan-300">Direct Connect · 1.8.9</span>
                </div>
                <button
                  type="button"
                  onClick={backToMenu}
                  className="mt-4 inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-lg border border-white/25 bg-white/10 px-4 text-[12.5px] font-bold text-white transition hover:bg-white/20"
                >
                  <ArrowRight className="h-3.5 w-3.5" />
                  <span>بازگشت به منوی اصلی</span>
                </button>
              </div>
            )}

            {/* Sub-Screen: Cosmetics */}
            {screen === 'cosmetics' && (
              <div className="nex-fade-in my-auto mx-auto w-full max-w-[390px] rounded-2xl border border-white/20 bg-[#070a18]/85 p-4 text-center backdrop-blur-xl">
                <h3 className="text-[16px] font-black text-white">کازمتیک‌های داخل بازی</h3>
                <div className="mt-3 grid grid-cols-3 gap-2">
                  {[
                    { id: 'iran' as const, label: 'شنل ایران', tone: 'from-emerald-500 via-white to-rose-500' },
                    { id: 'nex' as const, label: 'معین بنفش', tone: 'from-violet-600 via-purple-500 to-cyan-400' },
                    { id: 'dragon' as const, label: 'بال اژدها', tone: 'from-indigo-600 via-violet-500 to-fuchsia-500' },
                  ].map((c) => (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => setActiveCape(c.id)}
                      className={`cursor-pointer rounded-xl border p-2.5 transition ${
                        activeCape === c.id
                          ? 'border-white/70 bg-white/15'
                          : 'border-white/12 bg-white/5 hover:bg-white/10'
                      }`}
                    >
                      <span className={`mx-auto block h-10 w-7 rounded bg-gradient-to-b ${c.tone} shadow-lg`} />
                      <span className="mt-2 block text-[11px] font-bold text-white">{c.label}</span>
                    </button>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={backToMenu}
                  className="mt-4 inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-lg border border-white/25 bg-white/10 px-4 text-[12.5px] font-bold text-white transition hover:bg-white/20"
                >
                  <ArrowRight className="h-3.5 w-3.5" />
                  <span>بازگشت به منوی اصلی</span>
                </button>
              </div>
            )}

            {/* Sub-Screen: Options */}
            {screen === 'options' && (
              <div className="nex-fade-in my-auto mx-auto w-full max-w-[400px] rounded-2xl border border-white/20 bg-[#070a18]/85 p-4 text-center backdrop-blur-xl">
                <h3 className="text-[16px] font-black text-white">تنظیمات بازی</h3>
                <div className="mt-3 space-y-2.5 text-right text-[12px]">
                  <div className="rounded-xl border border-white/12 bg-white/5 px-3 py-2">
                    <div className="flex justify-between font-bold text-white">
                      <span>میدان دید (FOV)</span>
                      <span className="ltr tabular-nums text-emerald-300">{formatFaNumber(fov)}</span>
                    </div>
                    <input
                      type="range"
                      min={60}
                      max={110}
                      value={fov}
                      onChange={(e) => setFov(Number(e.target.value))}
                      className="mt-1.5 w-full cursor-pointer accent-emerald-400"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setFullbright((p) => !p)}
                      className={`h-9 cursor-pointer rounded-lg border font-bold ${
                        fullbright ? 'border-emerald-400/50 bg-emerald-600/35 text-white' : 'border-white/15 bg-white/5 text-white/70'
                      }`}
                    >
                      روشنایی: {fullbright ? 'روشن' : 'خاموش'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setSmoothLighting((p) => !p)}
                      className={`h-9 cursor-pointer rounded-lg border font-bold ${
                        smoothLighting ? 'border-cyan-400/50 bg-cyan-600/35 text-white' : 'border-white/15 bg-white/5 text-white/70'
                      }`}
                    >
                      نور نرم: {smoothLighting ? 'روشن' : 'خاموش'}
                    </button>
                  </div>
                  <div className="flex items-center justify-between gap-2 rounded-xl border border-white/12 bg-white/5 px-3 py-2">
                    <span className="font-bold text-white">سقف FPS</span>
                    <div className="flex gap-1">
                      {(['60', '144', 'unlimited'] as const).map((val) => (
                        <button
                          key={val}
                          type="button"
                          onClick={() => setFpsLimit(val)}
                          className={`cursor-pointer rounded px-2 py-0.5 text-[10.5px] font-bold ${
                            fpsLimit === val ? 'bg-emerald-500 text-white' : 'bg-white/10 text-white/70'
                          }`}
                        >
                          {val === 'unlimited' ? 'نامحدود' : formatFaNumber(Number(val))}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={backToMenu}
                  className="mt-4 inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-lg border border-white/25 bg-white/10 px-4 text-[12.5px] font-bold text-white transition hover:bg-white/20"
                >
                  <ArrowRight className="h-3.5 w-3.5" />
                  <span>ذخیره و بازگشت</span>
                </button>
              </div>
            )}

            {/* Sub-Screen: Quit confirmation */}
            {screen === 'quit' && (
              <div className="nex-fade-in my-auto mx-auto w-full max-w-[340px] rounded-2xl border border-rose-300/30 bg-[#12060c]/90 p-5 text-center backdrop-blur-xl">
                <h3 className="text-[16px] font-black text-white">می‌خواهید برگردید؟</h3>
                <p className="mt-2 text-[12.5px] text-white/75">
                  این پنجره فقط یک پیش‌نمایش تعاملی از منوی اصلی معین کلاینت است.
                </p>
                <button
                  type="button"
                  onClick={backToMenu}
                  className="mt-4 h-9 cursor-pointer rounded-lg bg-emerald-600 px-5 text-[12.5px] font-bold text-white transition hover:bg-emerald-500"
                >
                  ادامه در منو
                </button>
              </div>
            )}

            {/* Classic Bottom Corner Copyright / Build Text */}
            <div className="flex flex-wrap items-center justify-between gap-2 text-[10px] font-semibold text-white/85 drop-shadow-[0_1px_4px_rgba(0,0,0,0.9)] sm:text-[10.5px]">
              <span>Moein Client v1.3 beta · نسخه فارسی</span>
              <span className="ltr">Minecraft 1.8.9 · مستقل از Mojang AB</span>
            </div>
          </div>
        </div>

        {/* Crisp bottom Iran tricolor rim strip */}
        <div className="flex h-1 w-full" aria-hidden="true">
          <span className="h-full flex-1 bg-emerald-500" />
          <span className="h-full flex-1 bg-white" />
          <span className="h-full flex-1 bg-rose-600" />
        </div>
      </div>
    </div>
  );
}
