import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ChevronDown,
  Menu,
  Phone,
  Search,
  ShieldCheck,
  ShoppingBag,
  User as UserIcon,
  X,
} from 'lucide-react';
import {
  AURA_CONTACT_PHONE,
  AURA_CONTACT_TEL,
  BRAND_LOGO_URL,
  BRAND_NAME,
} from '../../data/auraCatalog';
import type { AuraCollection, AuraCollectionSlug } from '../../types/aura';
import { AURA_EASE, AuraRippleButton } from './AuraMotion';

interface AuraNavbarProps {
  collections: AuraCollection[];
  cartCount: number;
  userEmail: string | null;
  isAdmin: boolean;
  onNavigateSection: (id: string) => void;
  onSelectCollection: (slug: AuraCollectionSlug) => void;
  onOpenSearch: () => void;
  onOpenCart: () => void;
  onOpenLogin: () => void;
  onOpenAdmin: () => void;
  onQuickAddFeatured: () => void;
}

export function AuraNavbar({
  collections,
  cartCount,
  userEmail,
  isAdmin,
  onNavigateSection,
  onSelectCollection,
  onOpenSearch,
  onOpenCart,
  onOpenLogin,
  onOpenAdmin,
  onQuickAddFeatured,
}: AuraNavbarProps) {
  const [scrolled, setScrolled] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 36);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const onClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', onClickOutside);
    return () => document.removeEventListener('mousedown', onClickOutside);
  }, []);

  return (
    <>
      <header
        className={`fixed top-0 inset-x-0 z-40 transition-all duration-500 ${
          scrolled
            ? 'h-16 bg-[#0B1F3A]/95 backdrop-blur-md border-b border-white/14 shadow-[0_14px_34px_-22px_rgba(4,12,26,0.75)]'
            : 'h-20 sm:h-22 bg-[#0B1F3A]/72 backdrop-blur-sm border-b border-white/10'
        }`}
      >
        <div className="max-w-[1440px] mx-auto h-full px-4 sm:px-8 grid grid-cols-[1fr_auto_1fr] items-center gap-4">
          {/* Left Zone: Hamburger + Home, Products, Collection Dropdown */}
          <div className="flex items-center gap-5 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              className="p-2 -ml-2 text-white hover:text-[#9EC4F0] transition-colors cursor-pointer shrink-0"
            >
              <Menu className="w-5 h-5" strokeWidth={1.5} />
            </button>

            <nav aria-label="Primary navigation" className="hidden lg:flex items-center gap-7">
              <button
                type="button"
                onClick={() => onNavigateSection('hero')}
                className="aura-nav-link text-[13px] font-medium tracking-[0.08em] uppercase text-white/92 hover:text-[#9EC4F0] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Home
              </button>
              <button
                type="button"
                onClick={() => {
                  onSelectCollection('all');
                  onNavigateSection('products');
                }}
                className="aura-nav-link text-[13px] font-medium tracking-[0.08em] uppercase text-white/92 hover:text-[#9EC4F0] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Products
              </button>

              <div ref={dropdownRef} className="relative">
                <button
                  type="button"
                  aria-expanded={dropdownOpen}
                  aria-haspopup="menu"
                  onClick={() => setDropdownOpen((prev) => !prev)}
                  className="aura-nav-link inline-flex items-center gap-1 text-[13px] font-medium tracking-[0.08em] uppercase text-white/92 hover:text-[#9EC4F0] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <span>Collection</span>
                  <ChevronDown
                    className={`w-3.5 h-3.5 transition-transform duration-300 ${
                      dropdownOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>

                <AnimatePresence>
                  {dropdownOpen && (
                    <motion.div
                      role="menu"
                      initial={{ opacity: 0, y: 10, scale: 0.98 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 6, scale: 0.98 }}
                      transition={{ duration: 0.22, ease: AURA_EASE }}
                      className="absolute left-0 top-full mt-4 w-72 bg-[#F0F5FB] border border-[#0B1F3A]/12 p-3 aura-soft-shadow"
                    >
                      <button
                        type="button"
                        role="menuitem"
                        onClick={() => {
                          onSelectCollection('all');
                          setDropdownOpen(false);
                          onNavigateSection('products');
                        }}
                        className="w-full text-left px-3 py-2.5 text-xs uppercase tracking-[0.14em] font-medium text-[#0B1F3A] hover:bg-[#DCE7F5] transition-colors cursor-pointer"
                      >
                        View All Collections
                      </button>
                      <div className="my-1.5 h-px bg-[#0B1F3A]/10" />
                      {collections.map((col) => (
                        <button
                          key={col.id}
                          type="button"
                          role="menuitem"
                          onClick={() => {
                            onSelectCollection(col.slug);
                            setDropdownOpen(false);
                            onNavigateSection('products');
                          }}
                          className="w-full flex items-center gap-3 px-3 py-2 text-left hover:bg-[#DCE7F5] transition-colors cursor-pointer"
                        >
                          {col.image ? (
                            <img
                              src={col.image}
                              alt={col.title}
                              className="w-10 h-12 object-cover shrink-0 bg-[#D7E4F3]"
                            />
                          ) : (
                            <span
                              aria-hidden="true"
                              className="w-10 h-12 shrink-0 bg-[#E3ECF7] border border-[#1D4F91]/25 flex items-center justify-center font-display text-sm tracking-wider text-[#1D4F91]"
                            >
                              AC
                            </span>
                          )}
                          <div className="min-w-0">
                            <p className="font-display text-base font-medium text-[#0B1F3A] truncate">
                              {col.title}
                            </p>
                            <p className="text-[11px] text-[#455B7A] truncate">
                              {col.itemCountLabel}
                            </p>
                          </div>
                        </button>
                      ))}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </nav>
          </div>

          {/* Center Zone: Circular Logo Emblem + ALPHA CARRY Brand Wordmark */}
          <button
            type="button"
            onClick={() => onNavigateSection('hero')}
            aria-label="ALPHA CARRY home"
            className="inline-flex items-center gap-2.5 sm:gap-3 whitespace-nowrap shrink-0 cursor-pointer group"
          >
            <span
              className={`rounded-full bg-white overflow-hidden border border-white/30 shadow-sm shrink-0 transition-all duration-500 ${
                scrolled ? 'w-8 h-8 sm:w-9 sm:h-9' : 'w-9 h-9 sm:w-10 sm:h-10'
              }`}
            >
              <img
                src={BRAND_LOGO_URL}
                alt="ALPHA CARRY emblem"
                className="w-full h-full object-cover scale-[1.26]"
              />
            </span>
            <span
              className={`font-display font-medium text-white transition-all duration-500 group-hover:text-[#9EC4F0] ${
                scrolled
                  ? 'text-lg sm:text-[22px] tracking-[0.2em]'
                  : 'text-xl sm:text-[26px] tracking-[0.22em]'
              }`}
            >
              {BRAND_NAME}
            </span>
          </button>

          {/* Right Zone: Admin, Log in, Sapphire Add to Cart CTA, Search, Cart Bag */}
          <div className="flex items-center justify-end gap-2 sm:gap-4 shrink-0">
            <button
              type="button"
              onClick={onOpenAdmin}
              className={`hidden md:inline-flex items-center gap-1.5 text-[11px] font-medium tracking-[0.1em] uppercase px-3 py-1.5 border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                isAdmin
                  ? 'border-[#9EC4F0] bg-[#1D4F91] text-white hover:bg-[#2A69B8]'
                  : 'border-white/25 text-white/92 hover:border-[#9EC4F0] hover:text-[#9EC4F0]'
              }`}
            >
              <ShieldCheck className="w-3.5 h-3.5" strokeWidth={1.7} />
              <span>Admin</span>
            </button>

            <button
              type="button"
              onClick={onOpenLogin}
              className="hidden sm:inline-flex items-center gap-1.5 text-[12px] font-medium tracking-[0.08em] uppercase text-white/92 hover:text-[#9EC4F0] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <UserIcon className="w-3.5 h-3.5" strokeWidth={1.6} />
              <span>{userEmail ? 'Account' : 'Log in'}</span>
            </button>

            <AuraRippleButton
              type="button"
              onClick={onQuickAddFeatured}
              className="hidden xl:inline-flex aura-gold-gradient text-white px-5 py-2.5 rounded-full text-[11px] font-medium tracking-[0.14em] uppercase border border-white/20 shadow-[0_10px_24px_-10px_rgba(29,79,145,0.8)] hover:brightness-110 transition-all whitespace-nowrap shrink-0 cursor-pointer"
            >
              Add to Cart
            </AuraRippleButton>

            <button
              type="button"
              onClick={onOpenSearch}
              aria-label="Search boutique"
              className="p-2 text-white hover:text-[#9EC4F0] transition-colors cursor-pointer shrink-0"
            >
              <Search className="w-[18px] h-[18px]" strokeWidth={1.6} />
            </button>

            <button
              type="button"
              onClick={onOpenCart}
              aria-label={`Shopping bag with ${cartCount} items`}
              className="relative p-2 -mr-2 text-white hover:text-[#9EC4F0] transition-colors cursor-pointer shrink-0"
            >
              <ShoppingBag className="w-[18px] h-[18px]" strokeWidth={1.6} />
              <span
                className="absolute top-0.5 right-0.5 min-w-[17px] h-[17px] px-1 rounded-full bg-white text-[#0B1F3A] text-[10px] font-semibold flex items-center justify-center tabular-nums"
                data-testid="cart-badge"
              >
                {cartCount}
              </span>
            </button>
          </div>
        </div>
      </header>

      {/* Slide-out Mobile / Full Navigation Drawer */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <div className="fixed inset-0 z-50 flex">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.25 }}
              onClick={() => setMobileMenuOpen(false)}
              className="absolute inset-0 bg-[#071426]/60"
              aria-hidden="true"
            />
            <motion.aside
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ duration: 0.42, ease: AURA_EASE }}
              aria-label="Boutique menu"
              className="relative z-10 w-[86vw] max-w-sm h-full bg-[#0B1F3A] text-white p-8 flex flex-col justify-between shadow-2xl border-r border-white/10"
            >
              <div>
                <div className="flex items-center justify-between pb-6 border-b border-white/14">
                  <div className="flex items-center gap-2.5">
                    <span className="w-9 h-9 rounded-full bg-white overflow-hidden border border-white/25 shrink-0">
                      <img
                        src={BRAND_LOGO_URL}
                        alt="ALPHA CARRY emblem"
                        className="w-full h-full object-cover scale-[1.26]"
                      />
                    </span>
                    <span className="font-display text-xl tracking-[0.2em] text-white">
                      {BRAND_NAME}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setMobileMenuOpen(false)}
                    aria-label="Close navigation menu"
                    className="p-2 text-white/85 hover:text-[#9EC4F0] cursor-pointer"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <div className="mt-8 space-y-5">
                  {[
                    { label: 'Home', id: 'hero' },
                    { label: 'Craftsmanship', id: 'usp' },
                    { label: 'Products', id: 'products' },
                    { label: 'Collections', id: 'collections' },
                  ].map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        setMobileMenuOpen(false);
                        onNavigateSection(item.id);
                      }}
                      className="block w-full text-left font-display text-3xl font-medium text-white hover:text-[#9EC4F0] transition-colors cursor-pointer"
                    >
                      {item.label}
                    </button>
                  ))}
                </div>

                <div className="mt-8 pt-6 border-t border-white/14">
                  <p className="text-[11px] tracking-[0.2em] uppercase text-[#9EC4F0] mb-4">
                    Curated Edits
                  </p>
                  <div className="space-y-3">
                    {collections.map((col) => (
                      <button
                        key={col.id}
                        type="button"
                        onClick={() => {
                          setMobileMenuOpen(false);
                          onSelectCollection(col.slug);
                          onNavigateSection('products');
                        }}
                        className="block text-sm text-white/85 hover:text-[#9EC4F0] transition-colors cursor-pointer"
                      >
                        {col.title}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="pt-6 border-t border-white/14 space-y-2.5">
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onOpenAdmin();
                  }}
                  className="w-full py-3 aura-gold-gradient text-white text-xs uppercase tracking-[0.16em] font-medium inline-flex items-center justify-center gap-2 hover:brightness-110 transition-all cursor-pointer"
                >
                  <ShieldCheck className="w-4 h-4" />
                  <span>Admin Panel</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onOpenLogin();
                  }}
                  className="w-full py-3 border border-white/25 text-xs uppercase tracking-[0.16em] font-medium text-white hover:bg-white hover:text-[#0B1F3A] transition-colors cursor-pointer"
                >
                  {userEmail ? `Signed in · ${userEmail}` : 'Log in / Account'}
                </button>
                <a
                  href={AURA_CONTACT_TEL}
                  className="inline-flex items-center gap-2 text-xs text-[#DCE8F6] hover:text-[#9EC4F0] transition-colors tabular-nums pt-1"
                >
                  <Phone className="w-3.5 h-3.5 text-[#9EC4F0]" strokeWidth={1.6} />
                  <span>Contact: {AURA_CONTACT_PHONE}</span>
                </a>
                <p className="text-xs text-[#B6CDE8]">
                  Complimentary worldwide express shipping over $500.
                </p>
              </div>
            </motion.aside>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
