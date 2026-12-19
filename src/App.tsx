import { lazy, Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { BackgroundEffects } from './components/BackgroundEffects';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { CATALOG } from './data/catalog';
import { CartItem, CosmeticItem, PageRoute } from './types';

const AuthModal = lazy(() => import('./components/AuthModal').then((m) => ({ default: m.AuthModal })));
const CartDrawer = lazy(() => import('./components/CartDrawer').then((m) => ({ default: m.CartDrawer })));
const DownloadPage = lazy(() => import('./components/DownloadPage').then((m) => ({ default: m.DownloadPage })));
const HomePage = lazy(() => import('./components/HomePage').then((m) => ({ default: m.HomePage })));
const ProductModal = lazy(() => import('./components/ProductModal').then((m) => ({ default: m.ProductModal })));
const ShopPage = lazy(() => import('./components/ShopPage').then((m) => ({ default: m.ShopPage })));
const SupportPage = lazy(() => import('./components/SupportPage').then((m) => ({ default: m.SupportPage })));

const CART_STORAGE_KEY = 'nex.client.cart.v2';

function loadInitialCart(): CartItem[] {
  try {
    const raw = localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter(
        (entry): entry is CartItem =>
          Boolean(entry) &&
          typeof entry.id === 'string' &&
          typeof entry.qty === 'number' &&
          Number.isFinite(entry.qty) &&
          entry.qty > 0 &&
          CATALOG.some((c) => c.id === entry.id && !c.free)
      )
      .map((entry) => ({ id: entry.id, qty: Math.min(99, Math.floor(entry.qty)) }))
      .filter((entry) => entry.qty > 0);
  } catch {
    return [];
  }
}

export default function App() {
  const [route, setRoute] = useState<PageRoute>('home');
  const [activeSection, setActiveSection] = useState<string>('');
  const [cart, setCart] = useState<CartItem[]>(loadInitialCart);
  const [cartOpen, setCartOpen] = useState(false);
  const [authOpen, setAuthOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<CosmeticItem | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // Storage can be unavailable in private or restricted browsing modes.
    }
  }, [cart]);

  useEffect(() => {
    const titles: Record<PageRoute, string> = {
      home: 'Moein Client — معین کلاینت | تجربه‌ای متفاوت از دنیای گیمینگ',
      shop: 'فروشگاه کازمتیک | Moein Client — معین کلاینت',
      download: 'دانلود Moein Client v1.3 beta | معین کلاینت',
      support: 'پشتیبانی و ارتباط | Moein Client — معین کلاینت',
    };
    document.title = titles[route];
  }, [route]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setCartOpen(false);
        setAuthOpen(false);
        setSelectedProduct(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  useEffect(() => {
    const locked = cartOpen || authOpen || Boolean(selectedProduct);
    document.body.style.overflow = locked ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [cartOpen, authOpen, selectedProduct]);

  useEffect(() => () => {
    if (toastTimerRef.current !== null) window.clearTimeout(toastTimerRef.current);
  }, []);

  const notify = (message: string) => {
    setToast(message);
    if (toastTimerRef.current !== null) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToast(null), 2800);
  };

  const navigate = (targetRoute: PageRoute, sectionId?: string) => {
    setCartOpen(false);
    setAuthOpen(false);
    setSelectedProduct(null);
    setRoute(targetRoute);
    setActiveSection(sectionId || '');

    if (sectionId) {
      window.setTimeout(() => {
        document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 60);
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleAddToCart = (id: string) => {
    const product = CATALOG.find((c) => c.id === id);
    if (!product || product.free) return;

    setCart((prev) => {
      const existing = prev.find((entry) => entry.id === id);
      if (existing) {
        return prev.map((entry) =>
          entry.id === id ? { ...entry, qty: Math.min(99, entry.qty + 1) } : entry
        );
      }
      return [...prev, { id, qty: 1 }];
    });
    notify(`«${product.fa}» به سبد خرید اضافه شد.`);
  };

  const handleUpdateQty = (id: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((entry) =>
          entry.id === id
            ? { ...entry, qty: Math.max(0, Math.min(99, entry.qty + delta)) }
            : entry
        )
        .filter((entry) => entry.qty > 0)
    );
  };

  const handleRemoveItem = (id: string) => setCart((prev) => prev.filter((entry) => entry.id !== id));
  const handleClearCart = () => {
    setCart([]);
    notify('سبد خرید خالی شد.');
  };

  const cartCount = useMemo(() => cart.reduce((sum, entry) => sum + entry.qty, 0), [cart]);
  const cartIds = useMemo(() => new Set(cart.map((entry) => entry.id)), [cart]);

  return (
    <div className="relative min-h-screen overflow-x-clip text-[#f5f2ff]">
      <BackgroundEffects />
      <Header
        activeRoute={route}
        activeSection={activeSection}
        cartCount={cartCount}
        onNavigate={navigate}
        onOpenCart={() => setCartOpen(true)}
        onOpenAuth={() => setAuthOpen(true)}
      />

      <main className="relative z-10 min-h-[70vh]">
        <Suspense fallback={<div className="min-h-[70vh]" aria-label="در حال بارگذاری صفحه" />}>
          <div key={route} className="nex-page-in">
            {route === 'home' && (
              <HomePage onNavigate={navigate} onSelectProduct={setSelectedProduct} onAddToCart={handleAddToCart} />
            )}
            {route === 'shop' && (
              <ShopPage cartIds={cartIds} onSelectProduct={setSelectedProduct} onAddToCart={handleAddToCart} onNotify={notify} />
            )}
            {route === 'download' && <DownloadPage onNavigate={navigate} />}
            {route === 'support' && <SupportPage onNotify={notify} />}
          </div>
        </Suspense>
      </main>

      <Footer onNavigate={navigate} />

      <Suspense fallback={null}>
        <CartDrawer
          open={cartOpen}
          items={cart}
          onClose={() => setCartOpen(false)}
          onUpdateQty={handleUpdateQty}
          onRemove={handleRemoveItem}
          onClear={handleClearCart}
          onBrowseShop={() => navigate('shop')}
          onNotify={notify}
        />
        <ProductModal
          item={selectedProduct}
          inCart={selectedProduct ? cartIds.has(selectedProduct.id) : false}
          onClose={() => setSelectedProduct(null)}
          onAddToCart={(id) => {
            handleAddToCart(id);
            setSelectedProduct(null);
            setCartOpen(true);
          }}
        />
        <AuthModal open={authOpen} onClose={() => setAuthOpen(false)} />
      </Suspense>

      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="nex-glass nex-modal-in fixed bottom-5 left-1/2 z-[60] -translate-x-1/2 rounded-2xl border border-cyan-400/35 bg-[#0b0722]/92 px-5 py-3 text-[13.5px] font-bold whitespace-nowrap text-white shadow-[0_18px_42px_-14px_rgba(34,211,238,0.45)]"
        >
          {toast}
        </div>
      )}
    </div>
  );
}
