import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Menu, Search, ShoppingBag, X } from 'lucide-react';
import type { Collection, RouteView, StoreSettings } from '../types/store';

interface HeaderProps {
  currentView: RouteView;
  cartCount: number;
  settings: StoreSettings;
  collections: Collection[];
  onNavigate: (view: RouteView, options?: { collection?: string }) => void;
  onOpenSearch: () => void;
  onOpenCart: () => void;
}

export function Header({
  currentView,
  cartCount,
  settings,
  collections,
  onNavigate,
  onOpenSearch,
  onOpenCart,
}: HeaderProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [announcementDismissed, setAnnouncementDismissed] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (menuOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [menuOpen]);

  const showAnnouncement =
    settings.announcementEnabled &&
    Boolean(settings.announcementText.trim()) &&
    !announcementDismissed &&
    currentView !== 'admin';

  const navItems: { label: string; view: RouteView; collection?: string }[] = [
    { label: 'Shop', view: 'shop', collection: 'all' },
    { label: 'Collections', view: 'shop', collection: collections[0]?.name || 'all' },
    { label: 'About', view: 'about' },
    { label: 'Contact', view: 'contact' },
    { label: 'Admin', view: 'admin' },
  ];

  const handleNavClick = (view: RouteView, collection?: string) => {
    setMenuOpen(false);
    onNavigate(view, { collection });
  };

  return (
    <>
      <div className="sticky top-0 z-40 w-full">
        {/* Slim dismissible announcement strip (<= 32px) */}
        <AnimatePresence initial={false}>
          {showAnnouncement && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="bg-[#173B63] text-white overflow-hidden"
            >
              <div className="max-w-7xl mx-auto px-4 sm:px-6 h-8 flex items-center justify-between gap-2 text-[11px] sm:text-xs font-medium tracking-wide">
                <p className="truncate mx-auto text-center">{settings.announcementText}</p>
                <button
                  type="button"
                  onClick={() => setAnnouncementDismissed(true)}
                  aria-label="Dismiss announcement"
                  className="p-1 -mr-1 opacity-80 hover:opacity-100 transition-opacity shrink-0 cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Main 3-Zone Top Bar */}
        <header
          className={`w-full bg-white/95 backdrop-blur-md border-b transition-all duration-300 ${
            scrolled
              ? 'border-[#E5E9F0] shadow-[0_8px_24px_-20px_rgba(8,8,8,0.28)]'
              : 'border-[#E5E9F0]/70'
          }`}
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 h-14 sm:h-16 flex items-center justify-between gap-4 md:gap-8">
            {/* Zone 1: Brand Wordmark (+ Mobile Menu trigger) */}
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setMenuOpen((prev) => !prev)}
                aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
                aria-expanded={menuOpen}
                className="md:hidden -ml-2 p-2.5 min-w-[44px] min-h-[44px] flex items-center justify-center text-[#080808] hover:text-[#173B63] transition-colors cursor-pointer"
              >
                <motion.span
                  key={menuOpen ? 'close' : 'menu'}
                  initial={{ rotate: -45, opacity: 0 }}
                  animate={{ rotate: 0, opacity: 1 }}
                  transition={{ duration: 0.16 }}
                  className="flex"
                >
                  {menuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
                </motion.span>
              </button>

              <button
                type="button"
                onClick={() => handleNavClick('home')}
                aria-label="ARZO home"
                className="font-display text-xl sm:text-[22px] font-extrabold tracking-[0.22em] text-[#080808] whitespace-nowrap shrink-0 cursor-pointer hover:opacity-80 transition-opacity"
              >
                ARZO
              </button>
            </div>

            {/* Zone 2: Desktop Single-Line Navigation Links */}
            <nav
              aria-label="Main navigation"
              className="hidden md:flex items-center gap-7 text-sm font-medium text-[#4B5563]"
            >
              {navItems.map((item) => {
                const isActive =
                  item.view === currentView &&
                  (item.label !== 'Collections' || currentView !== 'shop');
                return (
                  <button
                    key={item.label}
                    type="button"
                    onClick={() => handleNavClick(item.view, item.collection)}
                    className={`relative py-1 whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                      isActive ? 'text-[#080808]' : 'motion-nav-link hover:text-[#173B63]'
                    }`}
                  >
                    {item.label}
                    {isActive && (
                      <motion.span
                        layoutId="header-nav-underline"
                        className="absolute left-0 right-0 -bottom-0.5 h-[1.5px] bg-[#173B63]"
                        transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
                      />
                    )}
                  </button>
                );
              })}
            </nav>

            {/* Zone 3: Search & Cart Utility Actions */}
            <div className="flex items-center gap-1 sm:gap-2 shrink-0">
              <button
                type="button"
                onClick={onOpenSearch}
                aria-label="Search products"
                className="min-w-[44px] min-h-[44px] flex items-center justify-center text-[#080808] hover:text-[#173B63] transition-colors cursor-pointer"
              >
                <Search className="w-[19px] h-[19px]" strokeWidth={1.75} />
              </button>

              <button
                type="button"
                onClick={onOpenCart}
                aria-label={`Shopping cart with ${cartCount} item${cartCount === 1 ? '' : 's'}`}
                className="relative min-w-[44px] min-h-[44px] flex items-center justify-center gap-1.5 px-2 text-[#080808] hover:text-[#173B63] transition-colors cursor-pointer"
              >
                <ShoppingBag className="w-[19px] h-[19px] transition-transform duration-200 hover:-translate-y-0.5" strokeWidth={1.75} />
                <motion.span
                  key={cartCount}
                  initial={{ scale: 0.72, opacity: 0.5 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ type: 'spring', stiffness: 420, damping: 18 }}
                  className="text-xs font-semibold tabular-nums min-w-[16px] text-center"
                >
                  {cartCount}
                </motion.span>
              </button>
            </div>
          </div>
        </header>
      </div>

      {/* Animated Mobile Navigation Drawer */}
      <AnimatePresence>
        {menuOpen && (
          <div className="fixed inset-0 z-50 md:hidden" role="dialog" aria-modal="true" aria-label="Mobile menu">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={() => setMenuOpen(false)}
              className="absolute inset-0 bg-[#080808]/45 backdrop-blur-[2px]"
            />
            <motion.aside
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
              className="relative w-[84%] max-w-[320px] h-full bg-white flex flex-col justify-between overflow-y-auto"
            >
              <div>
                <div className="h-14 px-5 flex items-center justify-between border-b border-[#E5E9F0]">
                  <span className="font-display text-lg font-extrabold tracking-[0.22em] text-[#080808]">
                    ARZO
                  </span>
                  <button
                    type="button"
                    onClick={() => setMenuOpen(false)}
                    aria-label="Close navigation menu"
                    className="p-2 -mr-2 min-w-[44px] min-h-[44px] flex items-center justify-center text-[#080808]"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <motion.nav
                  initial="hidden"
                  animate="visible"
                  variants={{
                    hidden: {},
                    visible: { transition: { delayChildren: 0.08, staggerChildren: 0.045 } },
                  }}
                  className="px-5 py-6 flex flex-col divide-y divide-[#F5F7FA]"
                >
                  {[
                    { label: 'Home', view: 'home' as RouteView, collection: undefined, accent: false },
                    { label: 'Shop All Bags', view: 'shop' as RouteView, collection: 'all', accent: false },
                  ].map((item) => (
                    <motion.button
                      key={item.label}
                      type="button"
                      variants={{
                        hidden: { opacity: 0, x: -14, filter: 'blur(3px)' },
                        visible: { opacity: 1, x: 0, filter: 'blur(0px)' },
                      }}
                      transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                      onClick={() => handleNavClick(item.view, item.collection)}
                      className="py-4 text-left text-base font-medium text-[#080808]"
                    >
                      {item.label}
                    </motion.button>
                  ))}

                  {collections.length > 0 && (
                    <motion.div
                      variants={{
                        hidden: { opacity: 0, x: -14 },
                        visible: { opacity: 1, x: 0 },
                      }}
                      transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                      className="py-4"
                    >
                      <p className="text-xs font-medium text-[#64748B] mb-3">Collections</p>
                      <div className="flex flex-col gap-3 pl-2">
                        {collections.map((col) => (
                          <button
                            key={col.id}
                            type="button"
                            onClick={() => handleNavClick('shop', col.name)}
                            className="text-left text-sm font-medium text-[#173B63] hover:text-[#285681]"
                          >
                            {col.name}
                          </button>
                        ))}
                      </div>
                    </motion.div>
                  )}

                  {[
                    { label: 'About ARZO', view: 'about' as RouteView, accent: false },
                    { label: 'Contact Support', view: 'contact' as RouteView, accent: false },
                    { label: 'Admin Dashboard', view: 'admin' as RouteView, accent: true },
                  ].map((item) => (
                    <motion.button
                      key={item.label}
                      type="button"
                      variants={{
                        hidden: { opacity: 0, x: -14, filter: 'blur(3px)' },
                        visible: { opacity: 1, x: 0, filter: 'blur(0px)' },
                      }}
                      transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                      onClick={() => handleNavClick(item.view)}
                      className={`py-4 text-left text-base font-medium ${
                        item.accent ? 'text-[#173B63]' : 'text-[#080808]'
                      }`}
                    >
                      {item.label}
                    </motion.button>
                  ))}
                </motion.nav>
              </div>

              <div className="p-5 bg-[#F5F7FA] border-t border-[#E5E9F0]">
                <p className="text-xs text-[#4B5563] leading-relaxed">{settings.tagline}</p>
                <button
                  type="button"
                  onClick={() => handleNavClick('shop', 'all')}
                  className="mt-4 w-full py-3 bg-[#173B63] text-white text-sm font-medium hover:bg-[#285681] transition-colors"
                >
                  Shop Collection
                </button>
              </div>
            </motion.aside>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
