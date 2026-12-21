import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, ChevronLeft, ChevronRight, X } from 'lucide-react';
import type { Product, StoreSettings } from '../types/store';
import {
  formatMoney,
  getDiscountPercent,
  getEffectivePrice,
} from '../utils/storeLogic';
import { StoreImage } from './StoreImage';

interface ProductQuickViewModalProps {
  product: Product | null;
  products: Product[];
  settings: StoreSettings;
  onClose: () => void;
  onSwitchProduct: (product: Product) => void;
  onAddToCart: (product: Product, color: string, size: string, quantity: number) => void;
  onViewFullPage: (product: Product) => void;
}

export function ProductQuickViewModal({
  product,
  products,
  settings,
  onClose,
  onSwitchProduct,
  onAddToCart,
  onViewFullPage,
}: ProductQuickViewModalProps) {
  const [viewSide, setViewSide] = useState<'front' | 'back'>('front');
  const [selectedColor, setSelectedColor] = useState('');
  const [selectedSize, setSelectedSize] = useState('');

  useEffect(() => {
    if (!product) return;
    setViewSide('front');
    setSelectedColor(product.colors[0] || 'Standard');
    setSelectedSize(product.sizes[0] || 'One Size');
  }, [product?.id]);

  useEffect(() => {
    if (!product) return;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKey);
    };
  }, [product, onClose]);

  const activeList = products.filter((p) => p.active);
  const currentIdx = product ? activeList.findIndex((p) => p.id === product.id) : -1;

  const stepProduct = (delta: number) => {
    if (activeList.length <= 1 || currentIdx < 0) return;
    const nextIdx = (currentIdx + delta + activeList.length) % activeList.length;
    onSwitchProduct(activeList[nextIdx]);
  };

  return (
    <AnimatePresence>
      {product && (
        <motion.div
          key="quick-view-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          role="dialog"
          aria-modal="true"
          aria-label={product.name}
          className="fixed inset-0 z-50 bg-[#F7F8FA]/98 backdrop-blur-md flex flex-col overflow-y-auto"
        >
          {/* Minimal Top Bar */}
          <div className="w-full max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between shrink-0">
            <span className="font-display text-lg font-extrabold tracking-[0.22em] text-[#080808]">
              ARZO
            </span>
            <button
              type="button"
              onClick={onClose}
              className="inline-flex items-center gap-1.5 text-sm font-medium text-[#080808] hover:text-[#173B63] transition-colors cursor-pointer py-2 px-1"
            >
              <span>Close</span>
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Center Product Showcase */}
          <div className="flex-1 w-full max-w-md mx-auto px-5 pb-10 flex flex-col items-center justify-center">
            <div className="relative w-full max-w-[360px] flex items-center justify-center">
              {activeList.length > 1 && (
                <button
                  type="button"
                  onClick={() => stepProduct(-1)}
                  aria-label="Previous product"
                  className="absolute -left-2 sm:-left-12 z-20 w-9 h-9 bg-white/90 border border-[#E5E9F0] flex items-center justify-center text-[#080808] hover:border-[#173B63] cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
              )}

              {/* Animated Front/Back Product Image */}
              <div
                className="w-[260px] sm:w-[310px] aspect-square flex items-center justify-center"
                style={{ perspective: '1000px' }}
              >
                <AnimatePresence mode="wait">
                  <motion.div
                    key={`${product.id}-${viewSide}`}
                    initial={{ rotateY: viewSide === 'front' ? -24 : 24, opacity: 0.35, scale: 0.94 }}
                    animate={{ rotateY: 0, opacity: 1, scale: 1 }}
                    exit={{ rotateY: viewSide === 'front' ? 24 : -24, opacity: 0.25, scale: 0.94 }}
                    transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
                    className="w-full h-full bg-white shadow-[0_24px_48px_-16px_rgba(23,59,99,0.22)] overflow-hidden"
                  >
                    <StoreImage
                      src={
                        viewSide === 'back' && product.images.length > 1
                          ? product.images[1]
                          : product.images[0] || ''
                      }
                      alt={`${product.name} — ${viewSide} view`}
                      eager
                      className="w-full h-full object-cover"
                    />
                  </motion.div>
                </AnimatePresence>
              </div>

              {activeList.length > 1 && (
                <button
                  type="button"
                  onClick={() => stepProduct(1)}
                  aria-label="Next product"
                  className="absolute -right-2 sm:-right-12 z-20 w-9 h-9 bg-white/90 border border-[#E5E9F0] flex items-center justify-center text-[#080808] hover:border-[#173B63] cursor-pointer"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              )}
            </div>

            {/* Index counter */}
            <p className="mt-5 text-[11px] font-medium tracking-[0.2em] text-[#64748B] tabular-nums">
              {String(Math.max(1, currentIdx + 1)).padStart(2, '0')} /{' '}
              {String(Math.max(1, activeList.length)).padStart(2, '0')}
            </p>

            {/* Product Title & Price */}
            <h2 className="mt-2 font-display text-lg sm:text-xl font-bold text-[#080808] text-center leading-snug">
              {product.name}
            </h2>
            <div className="mt-1.5 flex items-baseline gap-2 tabular-nums">
              <span className="text-sm sm:text-base font-semibold text-[#080808]">
                {formatMoney(getEffectivePrice(product), settings.currency)}
              </span>
              {getDiscountPercent(product) > 0 && (
                <span className="text-xs text-[#64748B] line-through">
                  {formatMoney(product.price, settings.currency)}
                </span>
              )}
            </div>

            {/* Front / Back Toggle */}
            <div className="mt-5 flex items-center gap-6 border-b border-[#E5E9F0] px-2">
              {(['front', 'back'] as const).map((side) => {
                const active = viewSide === side;
                const label =
                  side === 'front'
                    ? 'Front'
                    : product.images.length > 1
                    ? 'Detail / Back'
                    : 'Back';
                return (
                  <button
                    key={side}
                    type="button"
                    onClick={() => setViewSide(side)}
                    className={`relative pb-2 text-xs font-semibold transition-colors cursor-pointer ${
                      active ? 'text-[#080808]' : 'text-[#64748B] hover:text-[#080808]'
                    }`}
                  >
                    {label}
                    {active && (
                      <motion.span
                        layoutId="qv-view-underline"
                        className="absolute inset-x-0 -bottom-[1px] h-[2px] bg-[#080808]"
                      />
                    )}
                  </button>
                );
              })}
            </div>

            {/* Color selector if multiple */}
            {product.colors.length > 1 && (
              <div className="mt-5 w-full text-center">
                <p className="text-[11px] font-medium text-[#64748B] tracking-[0.14em] uppercase mb-2">
                  Color · {selectedColor}
                </p>
                <div className="flex flex-wrap items-center justify-center gap-2">
                  {product.colors.map((color) => {
                    const active = color === selectedColor;
                    return (
                      <button
                        key={color}
                        type="button"
                        onClick={() => setSelectedColor(color)}
                        className={`px-3.5 py-1.5 rounded-full text-xs font-medium border transition-colors cursor-pointer ${
                          active
                            ? 'bg-[#080808] text-white border-[#080808]'
                            : 'bg-white text-[#080808] border-[#CBD5E1] hover:border-[#080808]'
                        }`}
                      >
                        {color}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Circular Size Pills matching video reference */}
            {product.sizes.length > 0 && (
              <div className="mt-5 w-full text-center">
                <p className="text-[11px] font-medium text-[#64748B] tracking-[0.14em] uppercase mb-2">
                  Size
                </p>
                <div className="flex flex-wrap items-center justify-center gap-2">
                  {product.sizes.map((size) => {
                    const active = size === selectedSize;
                    return (
                      <button
                        key={size}
                        type="button"
                        onClick={() => setSelectedSize(size)}
                        className={`min-w-[44px] h-10 px-4 rounded-full text-xs font-semibold border transition-colors cursor-pointer ${
                          active
                            ? 'bg-[#080808] text-white border-[#080808]'
                            : 'bg-white text-[#080808] border-[#CBD5E1] hover:border-[#080808]'
                        }`}
                      >
                        {size}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Primary Add to Cart Button */}
            <button
              type="button"
              disabled={product.stock <= 0}
              onClick={() => {
                onAddToCart(
                  product,
                  selectedColor || product.colors[0] || 'Standard',
                  selectedSize || product.sizes[0] || 'One Size',
                  1
                );
                onClose();
              }}
              className="mt-7 w-full py-3.5 rounded-full bg-[#080808] text-white text-sm font-semibold hover:bg-[#173B63] active:scale-[0.98] transition-all disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer"
            >
              {product.stock <= 0 ? 'Out of stock' : 'Add to cart'}
            </button>

            <button
              type="button"
              onClick={() => {
                const target = product;
                onClose();
                onViewFullPage(target);
              }}
              className="mt-4 inline-flex items-center gap-1.5 text-xs font-medium text-[#4B5563] hover:text-[#173B63] transition-colors cursor-pointer"
            >
              <span>View full product details</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
