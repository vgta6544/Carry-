import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion, MotionConfig } from 'framer-motion';
import Lenis from 'lenis';
import { Check } from 'lucide-react';
import { AuraAdminPanel } from './components/aura/AuraAdminPanel';
import { AuraCollectionsStrip } from './components/aura/AuraCollectionsStrip';
import {
  AuraDoorPortalSection,
  type AuraDoorTarget,
} from './components/aura/AuraDoorPortalSection';
import { AuraFooter } from './components/aura/AuraFooter';
import { AuraHeroCarousel } from './components/aura/AuraHeroCarousel';
import { AuraPreloader, AuraSoftCursor } from './components/aura/AuraMotion';
import { AuraNavbar } from './components/aura/AuraNavbar';
import {
  AuraCartDrawer,
  AuraLoginModal,
  AuraQuickViewModal,
  AuraSearchOverlay,
} from './components/aura/AuraOverlays';
import { AuraProductsSection } from './components/aura/AuraProductsSection';
import { AuraPullLamp } from './components/aura/AuraPullLamp';
import { AuraUspSection } from './components/aura/AuraUspSection';
import { ErrorBoundary } from './components/ErrorBoundary';
import {
  AURA_COLLECTIONS,
  AURA_HERO_SLIDES,
  AURA_PRODUCTS,
  AURA_USP_ITEMS,
} from './data/auraCatalog';
import {
  clearLocalAdminSession,
  deleteServerPost,
  fetchPublicPosts,
  saveServerPost,
} from './lib/adminAuth';
import type {
  AuraCartItem,
  AuraCollection,
  AuraCollectionSlug,
  AuraProduct,
  AuraSortOption,
} from './types/aura';
import {
  addToAuraCart,
  calculateAuraCartTotals,
  filterAndSortAuraProducts,
  removeFromAuraCart,
  toggleWishlistId,
  updateAuraCartQty,
} from './utils/auraStore';

const CART_KEY = 'aura_cart_v1';
const WISHLIST_KEY = 'aura_wishlist_v1';
const POSTS_KEY = 'aura_bag_posts_v1';
const THEME_KEY = 'aura_theme_mode';
const MEMBER_KEY = 'aura_member_email';

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as T) : fallback;
  } catch {
    return fallback;
  }
}

export default function App() {
  const lenisRef = useRef<Lenis | null>(null);
  const [preloaderDone, setPreloaderDone] = useState(false);

  const [isDark, setIsDark] = useState<boolean>(() => {
    try {
      return localStorage.getItem(THEME_KEY) === 'dark';
    } catch {
      return false;
    }
  });

  const [cart, setCart] = useState<AuraCartItem[]>(() => readStorage<AuraCartItem[]>(CART_KEY, []));
  const [wishlist, setWishlist] = useState<string[]>(() => readStorage<string[]>(WISHLIST_KEY, []));
  const [uploadedPosts, setUploadedPosts] = useState<AuraProduct[]>(() =>
    readStorage<AuraProduct[]>(POSTS_KEY, [])
  );
  const [activeCollection, setActiveCollection] = useState<AuraCollectionSlug>('all');
  const [sortBy, setSortBy] = useState<AuraSortOption>('default');

  const [quickViewProduct, setQuickViewProduct] = useState<AuraProduct | null>(null);
  const [cartOpen, setCartOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [loginOpen, setLoginOpen] = useState(false);
  const [adminOpen, setAdminOpen] = useState(false);
  const [adminEmail, setAdminEmail] = useState<string | null>(null);
  const [memberEmail, setMemberEmail] = useState<string | null>(() => {
    try {
      return localStorage.getItem(MEMBER_KEY);
    } catch {
      return null;
    }
  });
  const [toast, setToast] = useState<string | null>(null);
  const isAdmin = Boolean(adminEmail);

  const allProducts = useMemo(
    () => [...uploadedPosts, ...AURA_PRODUCTS],
    [uploadedPosts]
  );

  // Dynamically reflect uploaded product photos & counts inside Collections
  const dynamicCollections: AuraCollection[] = useMemo(
    () =>
      AURA_COLLECTIONS.map((col) => {
        const matching = allProducts.filter((p) => p.collection === col.slug);
        return {
          ...col,
          image: matching[0]?.image || col.image,
          itemCountLabel:
            matching.length === 0
              ? 'No Product'
              : `${String(matching.length).padStart(2, '0')} Product${matching.length === 1 ? '' : 's'}`,
        };
      }),
    [allProducts]
  );

  // Initialize Lenis silky smooth scroll
  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const lenis = new Lenis({
      duration: 1.1,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
    });
    lenisRef.current = lenis;

    let rafId = 0;
    const raf = (time: number) => {
      lenis.raf(time);
      rafId = requestAnimationFrame(raf);
    };
    rafId = requestAnimationFrame(raf);

    return () => {
      cancelAnimationFrame(rafId);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle('aura-dark', isDark);
    try {
      localStorage.setItem(THEME_KEY, isDark ? 'dark' : 'light');
    } catch {
      // ignore storage errors
    }
  }, [isDark]);

  // Sync published bag posts from local Express store on initial load
  useEffect(() => {
    let active = true;
    void fetchPublicPosts().then((serverPosts) => {
      if (!active || serverPosts.length === 0) return;
      setUploadedPosts((prev) => {
        const seen = new Set(serverPosts.map((p) => p.id));
        const merged = [...serverPosts, ...prev.filter((p) => !seen.has(p.id))];
        return merged;
      });
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(CART_KEY, JSON.stringify(cart));
    } catch {
      // ignore quota errors
    }
  }, [cart]);

  useEffect(() => {
    try {
      localStorage.setItem(WISHLIST_KEY, JSON.stringify(wishlist));
    } catch {
      // ignore quota errors
    }
  }, [wishlist]);

  useEffect(() => {
    try {
      localStorage.setItem(POSTS_KEY, JSON.stringify(uploadedPosts));
    } catch {
      // ignore quota errors when many large photos are stored locally
    }
  }, [uploadedPosts]);

  const showToast = useCallback((message: string) => {
    setToast(message);
    window.setTimeout(() => {
      setToast((prev) => (prev === message ? null : prev));
    }, 2600);
  }, []);

  const navigateSection = useCallback((id: string) => {
    const target = document.getElementById(id);
    if (!target) return;
    if (lenisRef.current) {
      lenisRef.current.scrollTo(target, { offset: -64, duration: 1.0 });
    } else {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, []);

  const handleDoorTeleport = useCallback(
    (target: AuraDoorTarget) => {
      if (target === 'admin') {
        setAdminOpen(true);
        return;
      }
      const el = document.getElementById(target);
      if (!el) return;
      const top = Math.max(0, el.offsetTop - 64);
      if (lenisRef.current) {
        lenisRef.current.scrollTo(top, { immediate: true });
      } else {
        window.scrollTo({ top, behavior: 'instant' as ScrollBehavior });
      }
    },
    []
  );

  const handleAddToCart = useCallback(
    (product: AuraProduct, color?: string, size?: string, qty = 1) => {
      setCart((prev) => addToAuraCart(prev, product, color, size, qty));
      showToast(`Added ${product.name} to bag`);
      setCartOpen(true);
    },
    [showToast]
  );

  const handleCreatePost = useCallback(
    (post: AuraProduct) => {
      setUploadedPosts((prev) => [post, ...prev]);
      setActiveCollection('all');
      void saveServerPost(post);
      showToast(
        `Published ${post.name} (${post.images?.length || 1} angle${
          (post.images?.length || 1) === 1 ? '' : 's'
        })`
      );
    },
    [showToast]
  );

  const handleDeletePost = useCallback(
    (productId: string) => {
      setUploadedPosts((prev) => prev.filter((p) => p.id !== productId));
      void deleteServerPost(productId);
      showToast('Post removed');
    },
    [showToast]
  );

  const handleToggleWishlist = useCallback(
    (productId: string) => {
      setWishlist((prev) => {
        const adding = !prev.includes(productId);
        const prod = allProducts.find((p) => p.id === productId);
        if (prod) {
          showToast(
            adding ? `Saved ${prod.name}` : `Removed ${prod.name} from wishlist`
          );
        }
        return toggleWishlistId(prev, productId);
      });
    },
    [allProducts, showToast]
  );

  const filteredProducts = useMemo(
    () =>
      filterAndSortAuraProducts(allProducts, {
        collection: activeCollection,
        sort: sortBy,
      }),
    [allProducts, activeCollection, sortBy]
  );

  const { itemCount } = calculateAuraCartTotals(cart);

  return (
    <ErrorBoundary>
      <MotionConfig reducedMotion="user">
        <div
          className="aura-theme-soft-band min-h-screen w-full bg-[#F0F5FB] text-[#0B1F3A] overflow-x-clip transition-colors duration-500"
          data-ready={preloaderDone ? 'true' : 'false'}
          data-theme={isDark ? 'dark' : 'light'}
        >
          <AuraPreloader onComplete={() => setPreloaderDone(true)} />
          <AuraSoftCursor />

          <AuraNavbar
            collections={dynamicCollections}
            cartCount={itemCount}
            userEmail={adminEmail ?? memberEmail}
            isAdmin={isAdmin}
            onNavigateSection={navigateSection}
            onSelectCollection={(slug) => setActiveCollection(slug)}
            onOpenSearch={() => setSearchOpen(true)}
            onOpenCart={() => setCartOpen(true)}
            onOpenLogin={() => setLoginOpen(true)}
            onOpenAdmin={() => setAdminOpen(true)}
            onQuickAddFeatured={() => {
              if (allProducts.length > 0) {
                handleAddToCart(allProducts[0]);
              } else {
                navigateSection('products');
              }
            }}
          />

          {/* Interactive Hanging Pull-Cord Lamp (Day / Night Mode Toggle) */}
          <AuraPullLamp
            isDark={isDark}
            onToggleTheme={() => {
              setIsDark((prev) => {
                const next = !prev;
                showToast(
                  next
                    ? 'Night Salon activated (Dark Mode)'
                    : 'Day Atelier illuminated (Light Mode)'
                );
                return next;
              });
            }}
          />

          <main className="w-full">
            <AuraHeroCarousel
              slides={AURA_HERO_SLIDES}
              products={allProducts}
              onShopNow={() => navigateSection('doors')}
              onAddFeatured={(p) => handleAddToCart(p)}
              onInspectProduct={(p) => setQuickViewProduct(p)}
            />

            {/* Interactive 3D Arched Double-Door Portal Navigation */}
            <AuraDoorPortalSection onTeleport={handleDoorTeleport} />

            <AuraUspSection items={AURA_USP_ITEMS} />

            <AuraProductsSection
              products={filteredProducts}
              allProductsCount={allProducts.length}
              collections={dynamicCollections}
              activeCollection={activeCollection}
              sortBy={sortBy}
              wishlist={wishlist}
              isAdmin={isAdmin}
              onChangeCollection={setActiveCollection}
              onChangeSort={setSortBy}
              onToggleWishlist={handleToggleWishlist}
              onAddToCart={(p) => handleAddToCart(p)}
              onSelectProduct={(p) => setQuickViewProduct(p)}
              onDeletePost={handleDeletePost}
            />

            <AuraCollectionsStrip
              collections={dynamicCollections}
              onSelectCollection={(slug) => {
                setActiveCollection(slug);
                navigateSection('products');
              }}
            />
          </main>

          <AuraFooter
            onNavigateSection={navigateSection}
            onSelectCollection={setActiveCollection}
            onOpenAdmin={() => setAdminOpen(true)}
          />

          {/* Interactive Overlays */}
          <AuraQuickViewModal
            product={quickViewProduct}
            wishlisted={quickViewProduct ? wishlist.includes(quickViewProduct.id) : false}
            onClose={() => setQuickViewProduct(null)}
            onToggleWishlist={handleToggleWishlist}
            onAddToCart={handleAddToCart}
          />

          <AuraCartDrawer
            open={cartOpen}
            items={cart}
            onClose={() => setCartOpen(false)}
            onUpdateQty={(key, delta) => setCart((prev) => updateAuraCartQty(prev, key, delta))}
            onRemove={(key) => setCart((prev) => removeFromAuraCart(prev, key))}
            onClearCart={() => setCart([])}
          />

          <AuraSearchOverlay
            open={searchOpen}
            products={allProducts}
            onClose={() => setSearchOpen(false)}
            onSelectProduct={(p) => setQuickViewProduct(p)}
          />

          <AuraLoginModal
            open={loginOpen}
            memberEmail={memberEmail}
            onSignInMember={(email) => {
              setMemberEmail(email);
              try {
                localStorage.setItem(MEMBER_KEY, email);
              } catch {
                // ignore storage errors
              }
              showToast(`Signed in as ${email}`);
            }}
            onSignOutMember={() => {
              setMemberEmail(null);
              try {
                localStorage.removeItem(MEMBER_KEY);
              } catch {
                // ignore storage errors
              }
              showToast('Signed out of profile');
            }}
            onClose={() => setLoginOpen(false)}
          />

          <AuraAdminPanel
            open={adminOpen}
            adminEmail={adminEmail}
            isAdmin={isAdmin}
            products={allProducts}
            collections={dynamicCollections}
            onClose={() => setAdminOpen(false)}
            onAdminAuthenticated={(email) => {
              setAdminEmail(email);
              showToast(`Admin signed in (${email})`);
            }}
            onAdminSignedOut={() => {
              clearLocalAdminSession();
              setAdminEmail(null);
              showToast('Signed out of Admin');
            }}
            onCreatePost={handleCreatePost}
            onDeletePost={handleDeletePost}
          />

          {/* Quiet Toast Feedback */}
          <AnimatePresence>
            {toast && (
              <motion.div
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 10 }}
                role="status"
                aria-live="polite"
                className="fixed bottom-6 left-1/2 -translate-x-1/2 z-[70] bg-[#0B1F3A] text-white px-5 py-3 text-xs tracking-[0.06em] inline-flex items-center gap-2.5 shadow-xl border border-white/15 max-w-[92vw]"
              >
                <Check className="w-3.5 h-3.5 text-[#7BAEE3] shrink-0" />
                <span className="truncate">{toast}</span>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </MotionConfig>
    </ErrorBoundary>
  );
}
