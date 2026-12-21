import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  Minus,
  Plus,
  RefreshCw,
  ShieldCheck,
  Truck,
  X,
  ZoomIn,
} from 'lucide-react';
import type { Product, StoreSettings } from '../types/store';
import {
  formatMoney,
  getDiscountPercent,
  getEffectivePrice,
  getRelatedProducts,
} from '../utils/storeLogic';
import { ProductCard } from './ProductCard';
import { StoreImage } from './StoreImage';

interface ProductDetailPageProps {
  product: Product;
  allProducts: Product[];
  settings: StoreSettings;
  onBack: () => void;
  onSelectProduct: (product: Product) => void;
  onAddToCart: (product: Product, color: string, size: string, quantity: number) => void;
  onBuyNow: (product: Product, color: string, size: string, quantity: number) => void;
}

export function ProductDetailPage({
  product,
  allProducts,
  settings,
  onBack,
  onSelectProduct,
  onAddToCart,
  onBuyNow,
}: ProductDetailPageProps) {
  const images = product.images.length > 0 ? product.images : [''];
  const [activeIndex, setActiveIndex] = useState(0);
  const [selectedColor, setSelectedColor] = useState(product.colors[0] || 'Standard');
  const [selectedSize, setSelectedSize] = useState(product.sizes[0] || 'One Size');
  const [quantity, setQuantity] = useState(1);
  const [zoomOpen, setZoomOpen] = useState(false);

  useEffect(() => {
    setActiveIndex(0);
    setSelectedColor(product.colors[0] || 'Standard');
    setSelectedSize(product.sizes[0] || 'One Size');
    setQuantity(1);
    setZoomOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [product.id]);

  const effectivePrice = getEffectivePrice(product);
  const discount = getDiscountPercent(product);
  const outOfStock = product.stock <= 0;
  const related = getRelatedProducts(product, allProducts, 4);

  const stepImage = (delta: number) => {
    setActiveIndex((prev) => (prev + delta + images.length) % images.length);
  };

  return (
    <div className="w-full bg-white pb-24 lg:pb-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-5 sm:pt-8">
        {/* Back Breadcrumb */}
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 text-sm text-[#4B5563] hover:text-[#173B63] transition-colors mb-6 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Shop</span>
        </button>

        {/* Contiguous Two-Column PDP Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          {/* Swipeable Gallery Left */}
          <div className="lg:col-span-6 lg:sticky lg:top-24">
            <div className="relative aspect-square lg:max-h-[580px] w-full overflow-hidden bg-[#F5F7FA] select-none">
              <AnimatePresence mode="wait">
                <motion.div
                  key={`${product.id}-${activeIndex}`}
                  initial={{ opacity: 0.4, scale: 1.02 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0.4 }}
                  transition={{ duration: 0.25 }}
                  drag={images.length > 1 ? 'x' : false}
                  dragConstraints={{ left: 0, right: 0 }}
                  dragElastic={0.18}
                  onDragEnd={(_, info) => {
                    if (info.offset.x < -50) stepImage(1);
                    if (info.offset.x > 50) stepImage(-1);
                  }}
                  className="w-full h-full cursor-zoom-in"
                  onClick={() => setZoomOpen(true)}
                >
                  <StoreImage
                    src={images[activeIndex]}
                    alt={`${product.name} — view ${activeIndex + 1}`}
                    eager
                    className="w-full h-full object-cover"
                  />
                </motion.div>
              </AnimatePresence>

              {/* Zoom Button */}
              <button
                type="button"
                onClick={() => setZoomOpen(true)}
                aria-label="Zoom product image"
                className="absolute bottom-4 right-4 w-10 h-10 bg-white/92 backdrop-blur-sm text-[#080808] flex items-center justify-center shadow-sm hover:bg-white transition-colors cursor-pointer"
              >
                <ZoomIn className="w-4 h-4" />
              </button>

              {images.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={() => stepImage(-1)}
                    aria-label="Previous image"
                    className="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 bg-white/90 text-[#080808] flex items-center justify-center hover:bg-white transition-colors cursor-pointer"
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => stepImage(1)}
                    aria-label="Next image"
                    className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 bg-white/90 text-[#080808] flex items-center justify-center hover:bg-white transition-colors cursor-pointer"
                  >
                    <ChevronRight className="w-5 h-5" />
                  </button>
                </>
              )}
            </div>

            {images.length > 1 && (
              <div className="mt-4 flex items-center gap-3 overflow-x-auto no-scrollbar pb-1">
                {images.map((img, idx) => (
                  <button
                    key={`${img}-${idx}`}
                    type="button"
                    onClick={() => setActiveIndex(idx)}
                    aria-label={`Show image ${idx + 1}`}
                    className={`w-20 h-20 shrink-0 overflow-hidden bg-[#F5F7FA] border-2 transition-colors cursor-pointer ${
                      idx === activeIndex ? 'border-[#173B63]' : 'border-transparent opacity-70 hover:opacity-100'
                    }`}
                  >
                    <StoreImage
                      src={img}
                      alt={`${product.name} thumbnail ${idx + 1}`}
                      className="w-full h-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Purchase Module Right */}
          <div className="lg:col-span-6 lg:sticky lg:top-24">
            <p className="text-xs font-medium text-[#64748B]">
              {product.collection}
              <span aria-hidden="true" className="mx-1.5">·</span>
              <span>{product.category}</span>
            </p>

            <h1 className="mt-2 font-display text-2xl sm:text-3xl font-bold tracking-[-0.02em] text-[#080808] leading-tight">
              {product.name}
            </h1>

            {/* Price & Stock */}
            <div className="mt-4 flex flex-wrap items-baseline gap-3 tabular-nums">
              <span className="text-2xl font-bold text-[#080808]">
                {formatMoney(effectivePrice, settings.currency)}
              </span>
              {discount > 0 && (
                <>
                  <span className="text-base text-[#64748B] line-through">
                    {formatMoney(product.price, settings.currency)}
                  </span>
                  <span className="text-xs font-semibold text-[#173B63]">
                    Save {discount}%
                  </span>
                </>
              )}
            </div>

            <p className="mt-2 text-xs font-medium text-[#4B5563]">
              {outOfStock
                ? 'Currently out of stock'
                : product.stock <= 5
                ? `Low stock · Only ${product.stock} left`
                : `In stock · ${product.stock} ready to ship`}
            </p>

            <div className="my-6 border-t border-[#E5E9F0]" />

            {/* Color Selector */}
            {product.colors.length > 0 && (
              <div className="mb-6">
                <p className="text-xs font-semibold text-[#080808] mb-2.5">
                  Color: <span className="font-normal text-[#4B5563]">{selectedColor}</span>
                </p>
                <div className="flex flex-wrap gap-2">
                  {product.colors.map((color) => {
                    const active = color === selectedColor;
                    return (
                      <button
                        key={color}
                        type="button"
                        onClick={() => setSelectedColor(color)}
                        className={`px-4 py-2 text-xs font-medium border transition-colors cursor-pointer whitespace-nowrap ${
                          active
                            ? 'border-[#173B63] bg-[#173B63] text-white'
                            : 'border-[#E5E9F0] bg-white text-[#080808] hover:border-[#173B63]'
                        }`}
                      >
                        {color}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Size Selector */}
            {product.sizes.length > 0 && (
              <div className="mb-6">
                <p className="text-xs font-semibold text-[#080808] mb-2.5">
                  Size: <span className="font-normal text-[#4B5563]">{selectedSize}</span>
                </p>
                <div className="flex flex-wrap gap-2">
                  {product.sizes.map((size) => {
                    const active = size === selectedSize;
                    return (
                      <button
                        key={size}
                        type="button"
                        onClick={() => setSelectedSize(size)}
                        className={`px-4 py-2 text-xs font-medium border transition-colors cursor-pointer whitespace-nowrap ${
                          active
                            ? 'border-[#173B63] bg-[#173B63] text-white'
                            : 'border-[#E5E9F0] bg-white text-[#080808] hover:border-[#173B63]'
                        }`}
                      >
                        {size}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Quantity Selector */}
            <div className="mb-6">
              <p className="text-xs font-semibold text-[#080808] mb-2.5">Quantity</p>
              <div className="inline-flex items-center border border-[#CBD5E1]">
                <button
                  type="button"
                  disabled={quantity <= 1 || outOfStock}
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  aria-label="Decrease quantity"
                  className="w-11 h-11 flex items-center justify-center text-[#080808] hover:bg-[#F5F7FA] disabled:opacity-40 cursor-pointer"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="w-12 text-center text-sm font-semibold tabular-nums">
                  {quantity}
                </span>
                <button
                  type="button"
                  disabled={quantity >= product.stock || outOfStock}
                  onClick={() => setQuantity((q) => Math.min(product.stock, q + 1))}
                  aria-label="Increase quantity"
                  className="w-11 h-11 flex items-center justify-center text-[#080808] hover:bg-[#F5F7FA] disabled:opacity-40 cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Primary CTAs */}
            <div className="flex flex-col gap-3">
              <button
                type="button"
                disabled={outOfStock}
                onClick={() => onAddToCart(product, selectedColor, selectedSize, quantity)}
                className="w-full py-3.5 bg-[#173B63] text-white text-sm font-semibold hover:bg-[#285681] active:scale-[0.99] transition-all disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer"
              >
                {outOfStock
                  ? 'Out of Stock'
                  : `Add to Cart · ${formatMoney(effectivePrice * quantity, settings.currency)}`}
              </button>
              <button
                type="button"
                disabled={outOfStock}
                onClick={() => onBuyNow(product, selectedColor, selectedSize, quantity)}
                className="w-full py-3.5 border border-[#080808] bg-white text-[#080808] text-sm font-semibold hover:bg-[#080808] hover:text-white transition-colors disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer"
              >
                Buy Now
              </button>
            </div>

            {/* Description */}
            <div className="mt-8 pt-6 border-t border-[#E5E9F0]">
              <h2 className="text-sm font-semibold text-[#080808] mb-2">Description</h2>
              <p className="text-sm text-[#4B5563] leading-relaxed whitespace-pre-line">
                {product.description}
              </p>
            </div>

            {/* Benefits */}
            <div className="mt-6 pt-6 border-t border-[#E5E9F0] space-y-3 text-xs text-[#4B5563]">
              <div className="flex items-center gap-3">
                <Truck className="w-4 h-4 text-[#173B63] shrink-0" />
                <span>
                  Free shipping on orders over{' '}
                  {formatMoney(settings.freeShippingThreshold, settings.currency)}
                </span>
              </div>
              <div className="flex items-center gap-3">
                <ShieldCheck className="w-4 h-4 text-[#173B63] shrink-0" />
                <span>Cash on delivery available at checkout</span>
              </div>
              <div className="flex items-center gap-3">
                <RefreshCw className="w-4 h-4 text-[#173B63] shrink-0" />
                <span>30-day return &amp; exchange policy</span>
              </div>
            </div>
          </div>
        </div>

        {/* Related Products */}
        {related.length > 0 && (
          <section className="mt-16 sm:mt-24 pt-12 border-t border-[#E5E9F0]">
            <h2 className="font-display text-2xl font-bold tracking-[-0.02em] text-[#080808] mb-7">
              You may also like
            </h2>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
              {related.map((item) => (
                <ProductCard
                  key={item.id}
                  product={item}
                  settings={settings}
                  onSelect={onSelectProduct}
                  onQuickAdd={(p) =>
                    onAddToCart(p, p.colors[0] || 'Standard', p.sizes[0] || 'One Size', 1)
                  }
                />
              ))}
            </div>
          </section>
        )}
      </div>

      {/* Sticky Mobile Bottom Purchase Bar */}
      <div className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-white border-t border-[#E5E9F0] px-4 py-3 flex items-center gap-3 shadow-[0_-4px_16px_rgba(0,0,0,0.06)]">
        <div className="min-w-0">
          <p className="text-[11px] text-[#64748B] truncate">{product.name}</p>
          <p className="text-sm font-bold text-[#080808] tabular-nums">
            {formatMoney(effectivePrice * quantity, settings.currency)}
          </p>
        </div>
        <button
          type="button"
          disabled={outOfStock}
          onClick={() => onAddToCart(product, selectedColor, selectedSize, quantity)}
          className="ml-auto px-5 py-3 bg-[#173B63] text-white text-xs font-semibold hover:bg-[#285681] disabled:opacity-45 shrink-0 whitespace-nowrap"
        >
          {outOfStock ? 'Sold Out' : 'Add to Cart'}
        </button>
      </div>

      {/* Image Zoom Lightbox */}
      <AnimatePresence>
        {zoomOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            role="dialog"
            aria-modal="true"
            aria-label="Zoomed product image"
            onClick={() => setZoomOpen(false)}
            className="fixed inset-0 z-50 bg-[#080808]/92 flex items-center justify-center p-4 sm:p-8"
          >
            <button
              type="button"
              onClick={() => setZoomOpen(false)}
              aria-label="Close zoom preview"
              className="absolute top-4 right-4 w-11 h-11 bg-white/10 text-white flex items-center justify-center hover:bg-white/20 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
            <motion.img
              initial={{ scale: 0.92 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.92 }}
              src={images[activeIndex]}
              alt={product.name}
              onClick={(e) => e.stopPropagation()}
              className="max-w-full max-h-[88vh] object-contain"
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
