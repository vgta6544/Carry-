import { useState, type FormEvent } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Heart,
  Minus,
  Plus,
  Search,
  Star,
  Trash2,
  X,
} from 'lucide-react';
import { BRAND_NAME, BRAND_WORDMARK_URL } from '../../data/auraCatalog';
import type { AuraCartItem, AuraProduct } from '../../types/aura';
import {
  calculateAuraCartTotals,
  formatAuraPrice,
} from '../../utils/auraStore';
import { AURA_EASE, AuraRippleButton } from './AuraMotion';

// -----------------------------------------------------------------------------
// Product Quick View Modal
// -----------------------------------------------------------------------------
export function AuraQuickViewModal({
  product,
  wishlisted,
  onClose,
  onToggleWishlist,
  onAddToCart,
}: {
  product: AuraProduct | null;
  wishlisted: boolean;
  onClose: () => void;
  onToggleWishlist: (id: string) => void;
  onAddToCart: (product: AuraProduct, color: string, size: string, qty: number) => void;
}) {
  const [selectedColor, setSelectedColor] = useState('');
  const [selectedSize, setSelectedSize] = useState('One Size');
  const [activeAngle, setActiveAngle] = useState(0);

  const gallery = product
    ? product.images && product.images.length > 0
      ? product.images
      : [
          { src: product.image, alt: product.imageAlt, label: 'Angle 1' },
          ...(product.alternateImage && product.alternateImage !== product.image
            ? [
                {
                  src: product.alternateImage,
                  alt: `${product.name} alternate view`,
                  label: 'Angle 2',
                },
              ]
            : []),
        ]
    : [];
  const safeAngle = gallery.length > 0 ? Math.min(activeAngle, gallery.length - 1) : 0;

  const activeColor =
    product && selectedColor && product.colors.some((c) => c.name === selectedColor)
      ? selectedColor
      : product?.colors[0]?.name || 'Signature';

  return (
    <AnimatePresence>
      {product && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => {
              setActiveAngle(0);
              onClose();
            }}
            className="absolute inset-0 bg-[#071426]/60"
            aria-hidden="true"
          />
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="quickview-title"
            initial={{ opacity: 0, y: 24, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.97 }}
            transition={{ duration: 0.36, ease: AURA_EASE }}
            className="relative z-10 w-full max-w-4xl bg-[#F0F5FB] grid grid-cols-1 md:grid-cols-2 overflow-hidden max-h-[92vh] shadow-2xl border border-white/20"
          >
            <button
              type="button"
              onClick={() => {
                setActiveAngle(0);
                onClose();
              }}
              aria-label="Close product view"
              className="absolute top-4 right-4 z-20 w-9 h-9 rounded-full bg-white/95 text-[#0B1F3A] hover:text-[#1D4F91] flex items-center justify-center cursor-pointer shadow-sm"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="relative bg-[#E3ECF7] aspect-[4/5] md:aspect-auto md:min-h-[540px] overflow-hidden flex flex-col">
              <div className="relative flex-1 overflow-hidden">
                <img
                  src={gallery[safeAngle]?.src || product.image}
                  alt={gallery[safeAngle]?.alt || product.imageAlt}
                  className="w-full h-full object-cover transition-all duration-500"
                />
                {gallery.length > 1 && (
                  <>
                    <span className="absolute top-4 left-4 bg-[#0B1F3A]/82 text-white text-[10px] tracking-[0.1em] px-2.5 py-1 rounded-full tabular-nums">
                      {safeAngle + 1} / {gallery.length}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setActiveAngle((safeAngle - 1 + gallery.length) % gallery.length)
                      }
                      aria-label="Previous angle"
                      className="absolute left-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white/92 text-[#0B1F3A] hover:bg-white flex items-center justify-center shadow-sm cursor-pointer"
                    >
                      <ArrowLeft className="w-4 h-4" strokeWidth={1.6} />
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveAngle((safeAngle + 1) % gallery.length)}
                      aria-label="Next angle"
                      className="absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white/92 text-[#0B1F3A] hover:bg-white flex items-center justify-center shadow-sm cursor-pointer"
                    >
                      <ArrowRight className="w-4 h-4" strokeWidth={1.6} />
                    </button>
                  </>
                )}
              </div>

              {gallery.length > 1 && (
                <div className="p-3 bg-[#E3ECF7] border-t border-[#0B1F3A]/10 flex items-center gap-2 overflow-x-auto no-scrollbar">
                  {gallery.map((g, idx) => (
                    <button
                      key={`thumb-${idx}`}
                      type="button"
                      onClick={() => setActiveAngle(idx)}
                      aria-label={`View angle ${idx + 1}`}
                      className={`w-14 h-16 shrink-0 overflow-hidden border-2 transition-all cursor-pointer ${
                        idx === safeAngle ? 'border-[#1D4F91]' : 'border-transparent opacity-70 hover:opacity-100'
                      }`}
                    >
                      <img src={g.src} alt={g.alt} className="w-full h-full object-cover" />
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="p-7 sm:p-10 flex flex-col overflow-y-auto">
              <p className="text-[11px] uppercase tracking-[0.22em] text-[#1D4F91]">
                {product.category}
              </p>
              <h2
                id="quickview-title"
                className="mt-2 font-display text-3xl sm:text-4xl font-medium text-[#0B1F3A]"
              >
                {product.name}
              </h2>

              <div className="mt-3 flex items-center gap-4 text-sm tabular-nums">
                <span className="font-medium text-[#0B1F3A]">
                  {product.price > 0 ? formatAuraPrice(product.price) : 'Price on request'}
                </span>
                {product.compareAtPrice && (
                  <span className="text-[#6980A0] line-through">
                    {formatAuraPrice(product.compareAtPrice)}
                  </span>
                )}
                <span className="inline-flex items-center gap-1 text-xs text-[#455B7A] ml-auto">
                  <Star className="w-3.5 h-3.5 fill-[#1D4F91] text-[#1D4F91]" />
                  {product.rating.toFixed(1)} ({product.reviewCount})
                </span>
              </div>

              <p className="mt-5 text-sm font-light text-[#314866] leading-relaxed">
                {product.description}
              </p>
              <p className="mt-3 text-xs text-[#455B7A]">{product.fabric}</p>

              {/* Color Swatches */}
              <div className="mt-6">
                <p className="text-[11px] uppercase tracking-[0.16em] text-[#0B1F3A] mb-2.5">
                  Shade: <span className="text-[#455B7A]">{activeColor}</span>
                </p>
                <div className="flex items-center gap-2.5">
                  {product.colors.map((c) => (
                    <button
                      key={c.name}
                      type="button"
                      onClick={() => setSelectedColor(c.name)}
                      aria-label={`Select shade ${c.name}`}
                      className={`w-7 h-7 rounded-full border-2 p-0.5 cursor-pointer transition-transform ${
                        activeColor === c.name
                          ? 'border-[#1D4F91] scale-110'
                          : 'border-[#0B1F3A]/15'
                      }`}
                    >
                      <span
                        className="block w-full h-full rounded-full"
                        style={{ backgroundColor: c.hex }}
                      />
                    </button>
                  ))}
                </div>
              </div>

              {/* Size Selector */}
              <div className="mt-6">
                <p className="text-[11px] uppercase tracking-[0.16em] text-[#0B1F3A] mb-2.5">
                  Size
                </p>
                <div className="flex items-center gap-2">
                  {product.sizes.map((size) => (
                    <button
                      key={size}
                      type="button"
                      onClick={() => setSelectedSize(size)}
                      className={`min-w-[44px] h-10 px-3 text-xs font-medium border transition-colors cursor-pointer ${
                        selectedSize === size
                          ? 'bg-[#0B1F3A] border-[#0B1F3A] text-white'
                          : 'border-[#0B1F3A]/20 text-[#0B1F3A] hover:border-[#1D4F91]'
                      }`}
                    >
                      {size}
                    </button>
                  ))}
                </div>
              </div>

              <div className="mt-auto pt-8 flex items-center gap-3">
                <AuraRippleButton
                  type="button"
                  onClick={() => {
                    onAddToCart(product, activeColor, selectedSize, 1);
                    onClose();
                  }}
                  className="flex-1 py-3.5 aura-gold-gradient text-white text-xs font-medium tracking-[0.16em] uppercase hover:brightness-110 cursor-pointer"
                >
                  Add to Cart
                </AuraRippleButton>
                <button
                  type="button"
                  onClick={() => onToggleWishlist(product.id)}
                  aria-label="Toggle wishlist"
                  className="w-12 h-12 border border-[#0B1F3A]/20 flex items-center justify-center hover:border-[#1D4F91] cursor-pointer"
                >
                  <Heart
                    className={`w-4 h-4 ${
                      wishlisted ? 'fill-[#1D4F91] text-[#1D4F91]' : 'text-[#0B1F3A]'
                    }`}
                  />
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

// -----------------------------------------------------------------------------
// Cart Slide-Over Drawer
// -----------------------------------------------------------------------------
export function AuraCartDrawer({
  open,
  items,
  onClose,
  onUpdateQty,
  onRemove,
  onClearCart,
}: {
  open: boolean;
  items: AuraCartItem[];
  onClose: () => void;
  onUpdateQty: (key: string, delta: number) => void;
  onRemove: (key: string) => void;
  onClearCart: () => void;
}) {
  const [orderPlacedRef, setOrderPlacedRef] = useState<string | null>(null);
  const totals = calculateAuraCartTotals(items);

  const handleCheckout = () => {
    const code = `AC-${Math.floor(10000 + Math.random() * 90000)}`;
    setOrderPlacedRef(code);
    onClearCart();
  };

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => {
              setOrderPlacedRef(null);
              onClose();
            }}
            className="absolute inset-0 bg-[#071426]/58"
            aria-hidden="true"
          />
          <motion.aside
            role="dialog"
            aria-modal="true"
            aria-label="Shopping bag"
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.42, ease: AURA_EASE }}
            className="relative z-10 w-full max-w-md h-full bg-[#F0F5FB] flex flex-col shadow-2xl"
          >
            <div className="px-6 py-5 bg-[#0B1F3A] text-white flex items-center justify-between">
              <h2 className="font-display text-2xl font-medium text-white">
                Shopping Bag ({totals.itemCount})
              </h2>
              <button
                type="button"
                onClick={() => {
                  setOrderPlacedRef(null);
                  onClose();
                }}
                aria-label="Close shopping bag"
                className="p-2 text-white/85 hover:text-[#9EC4F0] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {orderPlacedRef ? (
              <div className="flex-1 flex flex-col items-center justify-center p-8 text-center">
                <div className="w-14 h-14 rounded-full aura-gold-gradient text-white flex items-center justify-center">
                  <Check className="w-6 h-6" />
                </div>
                <h3 className="mt-5 font-display text-3xl font-medium text-[#0B1F3A]">
                  Order Reserved
                </h3>
                <p className="mt-2 text-sm font-light text-[#314866]">
                  Reference <span className="font-medium tabular-nums">{orderPlacedRef}</span> has been prepared inside our atelier.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setOrderPlacedRef(null);
                    onClose();
                  }}
                  className="mt-7 px-8 py-3 bg-[#0B1F3A] text-white text-xs uppercase tracking-[0.16em] cursor-pointer hover:bg-[#132E54] transition-colors"
                >
                  Continue Browsing
                </button>
              </div>
            ) : items.length === 0 ? (
              <div className="flex-1 flex flex-col items-center justify-center p-8 text-center">
                <p className="font-display text-2xl text-[#0B1F3A]">Your bag is empty</p>
                <p className="mt-2 text-sm font-light text-[#455B7A]">
                  Explore top-handle bags, structured totes, and crossbody silhouettes.
                </p>
                <button
                  type="button"
                  onClick={onClose}
                  className="mt-6 px-7 py-3 border border-[#0B1F3A]/25 text-xs uppercase tracking-[0.16em] text-[#0B1F3A] hover:bg-[#0B1F3A] hover:text-white transition-colors cursor-pointer"
                >
                  Explore Collection
                </button>
              </div>
            ) : (
              <>
                <div className="px-6 py-3 bg-[#E3ECF7] border-b border-[#0B1F3A]/10 text-xs text-[#314866]">
                  {totals.remainingForFreeShipping === 0
                    ? 'Complimentary worldwide express shipping unlocked.'
                    : `Add ${formatAuraPrice(totals.remainingForFreeShipping)} more for complimentary express shipping.`}
                </div>

                <div className="flex-1 overflow-y-auto px-6 py-5 divide-y divide-[#0B1F3A]/10">
                  {items.map((item) => (
                    <div key={item.key} className="py-4 flex gap-4">
                      <img
                        src={item.image}
                        alt={item.name}
                        className="w-20 h-26 object-cover bg-[#D7E4F3] shrink-0"
                      />
                      <div className="flex-1 min-w-0 flex flex-col">
                        <div className="flex items-start justify-between gap-2">
                          <h3 className="font-display text-lg font-medium text-[#0B1F3A] leading-tight">
                            {item.name}
                          </h3>
                          <button
                            type="button"
                            onClick={() => onRemove(item.key)}
                            aria-label={`Remove ${item.name}`}
                            className="p-1 text-[#6980A0] hover:text-red-700 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                        <p className="mt-1 text-xs text-[#455B7A]">
                          {item.color} · Size {item.size}
                        </p>
                        <div className="mt-auto pt-3 flex items-center justify-between">
                          <div className="inline-flex items-center border border-[#0B1F3A]/20 bg-white">
                            <button
                              type="button"
                              onClick={() => onUpdateQty(item.key, -1)}
                              aria-label="Decrease quantity"
                              className="w-7 h-7 flex items-center justify-center hover:bg-[#E3ECF7] cursor-pointer"
                            >
                              <Minus className="w-3 h-3" />
                            </button>
                            <span className="w-7 text-center text-xs tabular-nums">
                              {item.quantity}
                            </span>
                            <button
                              type="button"
                              onClick={() => onUpdateQty(item.key, 1)}
                              aria-label="Increase quantity"
                              className="w-7 h-7 flex items-center justify-center hover:bg-[#E3ECF7] cursor-pointer"
                            >
                              <Plus className="w-3 h-3" />
                            </button>
                          </div>
                          <span className="text-sm font-medium text-[#0B1F3A] tabular-nums">
                            {formatAuraPrice(item.price * item.quantity)}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="p-6 border-t border-[#0B1F3A]/10 bg-[#E3ECF7] space-y-3">
                  <div className="flex justify-between text-xs text-[#455B7A] tabular-nums">
                    <span>Subtotal</span>
                    <span>{formatAuraPrice(totals.subtotal)}</span>
                  </div>
                  <div className="flex justify-between text-xs text-[#455B7A] tabular-nums">
                    <span>Express Shipping</span>
                    <span>{totals.shipping === 0 ? 'Complimentary' : formatAuraPrice(totals.shipping)}</span>
                  </div>
                  <div className="pt-2 border-t border-[#0B1F3A]/10 flex justify-between text-base font-medium text-[#0B1F3A] tabular-nums">
                    <span>Estimated Total</span>
                    <span>{formatAuraPrice(totals.total)}</span>
                  </div>
                  <AuraRippleButton
                    type="button"
                    onClick={handleCheckout}
                    className="w-full py-3.5 bg-[#0B1F3A] text-white text-xs font-medium tracking-[0.16em] uppercase hover:bg-[#132E54] transition-colors cursor-pointer"
                  >
                    Proceed to Checkout
                  </AuraRippleButton>
                </div>
              </>
            )}
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}

// -----------------------------------------------------------------------------
// Search Overlay
// -----------------------------------------------------------------------------
export function AuraSearchOverlay({
  open,
  products,
  onClose,
  onSelectProduct,
}: {
  open: boolean;
  products: AuraProduct[];
  onClose: () => void;
  onSelectProduct: (product: AuraProduct) => void;
}) {
  const [query, setQuery] = useState('');
  const trimmed = query.trim().toLowerCase();
  const matches = trimmed
    ? products.filter(
        (p) =>
          p.name.toLowerCase().includes(trimmed) ||
          p.category.toLowerCase().includes(trimmed) ||
          p.fabric.toLowerCase().includes(trimmed)
      )
    : products.slice(0, 4);

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 flex flex-col">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-[#071426]/60"
          />
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Search boutique"
            initial={{ y: '-100%' }}
            animate={{ y: 0 }}
            exit={{ y: '-100%' }}
            transition={{ duration: 0.36, ease: AURA_EASE }}
            className="relative z-10 w-full bg-[#F0F5FB] border-b border-[#0B1F3A]/12 px-6 sm:px-10 py-8 shadow-xl"
          >
            <div className="max-w-4xl mx-auto">
              <div className="flex items-center gap-3 border-b border-[#0B1F3A]/25 pb-3">
                <Search className="w-5 h-5 text-[#1D4F91]" />
                <input
                  type="search"
                  autoFocus
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search top-handle bags, totes, crossbody..."
                  className="flex-1 bg-transparent text-lg font-display text-[#0B1F3A] placeholder:text-[#6980A0] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close search"
                  className="p-2 text-[#0B1F3A] hover:text-[#1D4F91] cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="mt-6 grid grid-cols-2 sm:grid-cols-4 gap-5">
                {matches.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => {
                      onSelectProduct(p);
                      onClose();
                    }}
                    className="group text-left cursor-pointer"
                  >
                    <div className="aspect-[3/4] overflow-hidden bg-[#D7E4F3]">
                      <img
                        src={p.image}
                        alt={p.imageAlt}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                    </div>
                    <p className="mt-2 font-display text-base font-medium text-[#0B1F3A] truncate">
                      {p.name}
                    </p>
                    <p className="text-xs text-[#455B7A] tabular-nums">
                      {p.price > 0 ? formatAuraPrice(p.price) : 'Price on request'}
                    </p>
                  </button>
                ))}
              </div>
              {matches.length === 0 && (
                <p className="py-6 text-sm text-[#455B7A]">
                  {products.length === 0
                    ? 'No bags published yet. Upload photos from the Admin Panel to showcase them here.'
                    : `No pieces found matching "${query}".`}
                </p>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

// -----------------------------------------------------------------------------
// Boutique Member Profile Modal (Local session, zero Firebase Auth)
// -----------------------------------------------------------------------------
export function AuraLoginModal({
  open,
  memberEmail,
  onSignInMember,
  onSignOutMember,
  onClose,
}: {
  open: boolean;
  memberEmail: string | null;
  onSignInMember: (email: string) => void;
  onSignOutMember: () => void;
  onClose: () => void;
}) {
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = email.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      setError('Please enter a valid email address.');
      return;
    }
    setError('');
    onSignInMember(trimmed);
    setEmail('');
    onClose();
  };

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-[#071426]/62"
          />
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="aura-login-title"
            initial={{ opacity: 0, y: 20, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.97 }}
            transition={{ duration: 0.3, ease: AURA_EASE }}
            className="relative z-10 w-full max-w-md bg-[#F0F5FB] p-8 sm:p-10 shadow-2xl border border-[#0B1F3A]/12"
          >
            <button
              type="button"
              onClick={onClose}
              aria-label="Close sign in"
              className="absolute top-4 right-4 p-2 text-[#0B1F3A] hover:text-[#1D4F91] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="text-center">
              <img
                src={BRAND_WORDMARK_URL}
                alt={BRAND_NAME}
                className="h-12 w-auto mx-auto object-contain mix-blend-multiply"
              />
              <h2
                id="aura-login-title"
                className="mt-3 font-display text-2xl font-medium text-[#0B1F3A]"
              >
                {memberEmail ? 'Atelier Profile' : 'Guest Salon Access'}
              </h2>
            </div>

            {memberEmail ? (
              <div className="mt-6 text-center space-y-4">
                <p className="text-sm text-[#314866]">
                  Active guest email:{' '}
                  <span className="font-medium text-[#0B1F3A]">{memberEmail}</span>
                </p>
                <button
                  type="button"
                  onClick={() => {
                    onSignOutMember();
                    onClose();
                  }}
                  className="w-full py-3 border border-[#0B1F3A]/25 text-xs uppercase tracking-[0.16em] text-[#0B1F3A] hover:bg-[#0B1F3A] hover:text-white transition-colors cursor-pointer"
                >
                  Clear Guest Profile
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="mt-6 space-y-4">
                <div>
                  <label
                    htmlFor="aura-login-email"
                    className="block text-[11px] uppercase tracking-[0.14em] text-[#0B1F3A] mb-1.5"
                  >
                    Email for Wishlist &amp; Bag Updates
                  </label>
                  <input
                    id="aura-login-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full bg-white border border-[#0B1F3A]/20 px-4 py-2.5 text-sm text-[#0B1F3A] focus:outline-none focus:border-[#1D4F91]"
                  />
                </div>
                {error && <p className="text-xs text-red-700">{error}</p>}
                <button
                  type="submit"
                  className="w-full py-3 bg-[#0B1F3A] text-white text-xs uppercase tracking-[0.16em] hover:bg-[#132E54] transition-colors cursor-pointer"
                >
                  Continue
                </button>
              </form>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
