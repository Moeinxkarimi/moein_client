import { useEffect, useMemo, useRef, useState } from 'react';
import { AuthModal } from './components/AuthModal';
import { BackgroundEffects } from './components/BackgroundEffects';
import { CartDrawer } from './components/CartDrawer';
import { DownloadPage } from './components/DownloadPage';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { HomePage } from './components/HomePage';
import { ProductModal } from './components/ProductModal';
import { ShopPage } from './components/ShopPage';
import { SupportPage } from './components/SupportPage';
import { CATALOG } from './data/catalog';
import { CartItem, CosmeticItem, PageRoute } from './types';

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
          entry.qty > 0 &&
          CATALOG.some((c) => c.id === entry.id && !c.free)
      )
      .map((entry) => ({ id: entry.id, qty: Math.min(99, Math.floor(entry.qty)) }));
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
      // Ignore storage errors in restricted browsing modes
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

  // Close panels on Escape key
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

  // Lock body scroll when overlay is open
  useEffect(() => {
    const locked = cartOpen || authOpen || Boolean(selectedProduct);
    document.body.style.overflow = locked ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [cartOpen, authOpen, selectedProduct]);

  // Clean up toast timer on unmount
  useEffect(() => {
    return () => {
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    };
  }, []);

  const notify = (message: string) => {
    setToast(message);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => {
      setToast(null);
    }, 2800);
  };

  const navigate = (targetRoute: PageRoute, sectionId?: string) => {
    setCartOpen(false);
    setAuthOpen(false);
    setSelectedProduct(null);
    setRoute(targetRoute);
    setActiveSection(sectionId || '');

    if (sectionId) {
      window.setTimeout(() => {
        const el = document.getElementById(sectionId);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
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
          entry.id === id ? { ...entry, qty: entry.qty + delta } : entry
        )
        .filter((entry) => entry.qty > 0)
    );
  };

  const handleRemoveItem = (id: string) => {
    setCart((prev) => prev.filter((entry) => entry.id !== id));
  };

  const handleClearCart = () => {
    setCart([]);
    notify('سبد خرید خالی شد.');
  };

  const cartCount = useMemo(
    () => cart.reduce((sum, entry) => sum + entry.qty, 0),
    [cart]
  );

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
        <div key={route} className="nex-page-in">
          {route === 'home' && (
            <HomePage
              onNavigate={navigate}
              onSelectProduct={setSelectedProduct}
              onAddToCart={handleAddToCart}
            />
          )}

          {route === 'shop' && (
            <ShopPage
              cartIds={cartIds}
              onSelectProduct={setSelectedProduct}
              onAddToCart={handleAddToCart}
              onNotify={notify}
            />
          )}

          {route === 'download' && <DownloadPage onNavigate={navigate} />}

          {route === 'support' && <SupportPage onNotify={notify} />}
        </div>
      </main>

      <Footer onNavigate={navigate} />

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

      {/* Toast notification */}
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
