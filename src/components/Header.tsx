import { useState } from 'react';
import {
  Download,
  Menu,
  ShoppingCart,
  User,
  X,
} from 'lucide-react';
import { ASSETS, formatFaNumber } from '../data/catalog';
import { PageRoute } from '../types';

interface HeaderProps {
  activeRoute: PageRoute;
  activeSection: string;
  cartCount: number;
  onNavigate: (route: PageRoute, sectionId?: string) => void;
  onOpenCart: () => void;
  onOpenAuth: () => void;
}

interface NavItem {
  id: string;
  label: string;
  route: PageRoute;
  section?: string;
}

const NAV_ITEMS: NavItem[] = [
  { id: 'home', label: 'صفحه اصلی', route: 'home' },
  { id: 'features', label: 'امکانات', route: 'home', section: 'features' },
  { id: 'shop', label: 'فروشگاه', route: 'shop' },
  { id: 'guide', label: 'آموزش', route: 'home', section: 'guide' },
  { id: 'about', label: 'درباره ما', route: 'home', section: 'about' },
  { id: 'support', label: 'پشتیبانی', route: 'support' },
];

export function Header({
  activeRoute,
  activeSection,
  cartCount,
  onNavigate,
  onOpenCart,
  onOpenAuth,
}: HeaderProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const isActive = (item: NavItem) => {
    if (item.section) {
      return activeRoute === 'home' && activeSection === item.section;
    }
    if (item.route === 'home') {
      return activeRoute === 'home' && !activeSection;
    }
    return activeRoute === item.route;
  };

  const handleNav = (item: NavItem) => {
    setMobileOpen(false);
    onNavigate(item.route, item.section);
  };

  return (
    <header className="sticky top-3 z-50 px-3 sm:px-5">
      <div className="nex-glass mx-auto flex h-[68px] w-full max-w-[1260px] items-center justify-between gap-3 rounded-2xl px-3 sm:h-[72px] sm:px-4">
        {/* Brand lockup (right side in RTL) */}
        <button
          type="button"
          onClick={() => handleNav({ id: 'home', label: 'صفحه اصلی', route: 'home' })}
          className="group flex shrink-0 cursor-pointer items-center gap-2.5 text-right whitespace-nowrap focus-visible:rounded-xl"
        >
          <img
            src={ASSETS.logo}
            alt="Moein Client"
            className="h-10 w-10 object-contain drop-shadow-[0_4px_16px_rgba(139,92,246,0.55)] transition-transform duration-300 group-hover:scale-105 group-hover:-rotate-3 sm:h-11 sm:w-11"
          />
          <span className="ltr text-[19px] font-black tracking-tight text-white sm:text-[21px]">
            Moein<span className="nex-grad-text">Client</span>
          </span>
        </button>

        {/* Desktop navigation */}
        <nav
          aria-label="منوی اصلی"
          className="hidden items-center gap-1 rounded-xl border border-violet-300/10 bg-[#070416]/50 p-1 lg:flex"
        >
          {NAV_ITEMS.map((item) => {
            const active = isActive(item);
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNav(item)}
                className={`cursor-pointer rounded-lg px-3.5 py-2 text-[14px] font-bold whitespace-nowrap transition-all duration-200 ${
                  active
                    ? 'bg-gradient-to-l from-violet-600 to-blue-600 text-white shadow-[0_8px_20px_-8px_rgba(99,102,241,0.9)]'
                    : 'text-[#b9b0da] hover:bg-violet-400/10 hover:text-white'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Actions (left side in RTL) */}
        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={onOpenCart}
            aria-label="سبد خرید"
            title="سبد خرید"
            className="nex-outline-btn relative flex h-10 w-10 cursor-pointer items-center justify-center rounded-xl"
          >
            <ShoppingCart className="h-[18px] w-[18px]" />
            {cartCount > 0 && (
              <span className="tabular-nums absolute -top-1.5 -left-1.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-gradient-to-l from-violet-500 to-cyan-500 px-1 text-[11px] font-extrabold text-white shadow-[0_0_0_2px_#0a0620]">
                {formatFaNumber(cartCount)}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={onOpenAuth}
            className="nex-outline-btn hidden h-10 cursor-pointer items-center gap-2 rounded-xl px-3.5 text-[13.5px] font-bold whitespace-nowrap sm:inline-flex"
          >
            <User className="h-4 w-4 text-violet-300" />
            <span>حساب کاربری</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setMobileOpen(false);
              onNavigate('download');
            }}
            className="nex-glow-btn hidden h-10 cursor-pointer items-center gap-2 rounded-xl px-4 text-[13.5px] font-bold whitespace-nowrap md:inline-flex"
          >
            <Download className="h-4 w-4" />
            <span>دانلود کلاینت</span>
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'بستن منو' : 'باز کردن منو'}
            aria-expanded={mobileOpen}
            className="nex-outline-btn flex h-10 w-10 cursor-pointer items-center justify-center rounded-xl lg:hidden"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile navigation drawer */}
      {mobileOpen && (
        <div className="nex-glass nex-fade-in mx-auto mt-2 w-full max-w-[1260px] rounded-2xl p-3 lg:hidden">
          <nav aria-label="منوی موبایل" className="grid gap-1">
            {NAV_ITEMS.map((item) => {
              const active = isActive(item);
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNav(item)}
                  className={`flex h-11 cursor-pointer items-center justify-between rounded-xl px-4 text-right text-[14.5px] font-bold transition ${
                    active
                      ? 'bg-gradient-to-l from-violet-600/90 to-blue-600/90 text-white'
                      : 'text-[#d5cef0] hover:bg-violet-400/10 hover:text-white'
                  }`}
                >
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>

          <div className="mt-3 grid grid-cols-2 gap-2 border-t border-violet-300/10 pt-3">
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onOpenAuth();
              }}
              className="nex-outline-btn flex h-11 cursor-pointer items-center justify-center gap-2 rounded-xl text-[13.5px] font-bold"
            >
              <User className="h-4 w-4 text-violet-300" />
              <span>ورود / حساب</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onNavigate('download');
              }}
              className="nex-glow-btn flex h-11 cursor-pointer items-center justify-center gap-2 rounded-xl text-[13.5px] font-bold"
            >
              <Download className="h-4 w-4" />
              <span>دانلود کلاینت</span>
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
