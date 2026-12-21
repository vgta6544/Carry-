import { useRef, useState } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  ChevronDown,
  Heart,
  Images,
  ShoppingBag,
  Star,
  Trash2,
} from 'lucide-react';
import type {
  AuraCollection,
  AuraCollectionSlug,
  AuraProduct,
  AuraProductImage,
  AuraSortOption,
} from '../../types/aura';
import { formatAuraPrice } from '../../utils/auraStore';
import { AURA_EASE, AuraRippleButton } from './AuraMotion';

interface AuraProductsSectionProps {
  products: AuraProduct[];
  allProductsCount: number;
  collections: AuraCollection[];
  activeCollection: AuraCollectionSlug;
  sortBy: AuraSortOption;
  wishlist: string[];
  isAdmin: boolean;
  onChangeCollection: (slug: AuraCollectionSlug) => void;
  onChangeSort: (sort: AuraSortOption) => void;
  onToggleWishlist: (productId: string) => void;
  onAddToCart: (product: AuraProduct) => void;
  onSelectProduct: (product: AuraProduct) => void;
  onDeletePost: (productId: string) => void;
}

function getProductImages(product: AuraProduct): AuraProductImage[] {
  if (product.images && product.images.length > 0) return product.images;
  const list: AuraProductImage[] = [
    { src: product.image, alt: product.imageAlt, label: 'Angle 1' },
  ];
  if (product.alternateImage && product.alternateImage !== product.image) {
    list.push({
      src: product.alternateImage,
      alt: `${product.name} alternate angle`,
      label: 'Angle 2',
    });
  }
  return list;
}

/**
 * YouTube-Community-Post style multi-angle scrollable card.
 * Users can swipe/scroll horizontally through every angle photo of the same bag inside ONE post.
 */
function AuraPostCard({
  product,
  index,
  expandedAll,
  isWishlisted,
  isAdmin,
  onToggleWishlist,
  onAddToCart,
  onSelectProduct,
  onDeletePost,
}: {
  product: AuraProduct;
  index: number;
  expandedAll: boolean;
  isWishlisted: boolean;
  isAdmin: boolean;
  onToggleWishlist: (id: string) => void;
  onAddToCart: (p: AuraProduct) => void;
  onSelectProduct: (p: AuraProduct) => void;
  onDeletePost: (id: string) => void;
}) {
  const scrollerRef = useRef<HTMLDivElement | null>(null);
  const [slideIdx, setSlideIdx] = useState(0);
  const gallery = getProductImages(product);

  const handleScroll = () => {
    const el = scrollerRef.current;
    if (!el || el.clientWidth === 0) return;
    const next = Math.round(el.scrollLeft / el.clientWidth);
    if (next !== slideIdx) {
      setSlideIdx(Math.max(0, Math.min(gallery.length - 1, next)));
    }
  };

  const jumpTo = (target: number) => {
    const el = scrollerRef.current;
    if (!el) return;
    const clamped = Math.max(0, Math.min(gallery.length - 1, target));
    el.scrollTo({ left: clamped * el.clientWidth, behavior: 'smooth' });
    setSlideIdx(clamped);
  };

  return (
    <motion.article
      initial={{ opacity: 0, y: 28, scale: 0.98 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{
        duration: 0.65,
        delay: Math.min(index * 0.08, 0.32),
        ease: AURA_EASE,
      }}
      className={`group flex flex-col transition-transform duration-500 hover:-translate-y-1 ${
        expandedAll
          ? ''
          : 'sm:w-[calc(50%-14px)] lg:w-[calc(33.333%-19px)] sm:shrink-0 sm:snap-start'
      }`}
    >
      {/* Multi-Angle Post Media Frame (Swipe / Scroll Horizontally) */}
      <div className="relative aspect-[4/5] w-full overflow-hidden bg-[#E3ECF7] border border-[#0B1F3A]/10 transition-shadow duration-500 group-hover:shadow-[0_26px_54px_-22px_rgba(11,31,58,0.28)]">
        <div
          ref={scrollerRef}
          onScroll={handleScroll}
          className="w-full h-full flex overflow-x-auto snap-x snap-mandatory no-scrollbar scroll-smooth"
        >
          {gallery.map((img, i) => (
            <button
              key={`${product.id}-img-${i}`}
              type="button"
              onClick={() => onSelectProduct(product)}
              className="w-full h-full shrink-0 snap-center cursor-pointer block"
              aria-label={`View ${product.name} angle ${i + 1}`}
            >
              <img
                src={img.src}
                alt={img.alt}
                loading="lazy"
                className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
              />
            </button>
          ))}
        </div>

        {/* Top-Left Sapphire Post Tag & Angle Counter (like YouTube carousel posts) */}
        <div className="absolute top-3 left-3 flex items-center gap-2 pointer-events-none">
          {product.tag && (
            <span className="aura-gold-gradient text-white text-[10px] font-medium tracking-[0.14em] uppercase px-2.5 py-1">
              {product.tag}
            </span>
          )}
          {gallery.length > 1 && (
            <span className="bg-[#0B1F3A]/82 backdrop-blur-sm text-white text-[10px] font-medium tracking-[0.08em] px-2.5 py-1 rounded-full tabular-nums inline-flex items-center gap-1">
              <Images className="w-3 h-3" />
              {slideIdx + 1} / {gallery.length}
            </span>
          )}
        </div>

        {/* Top-Right Wishlist & admin-only delete */}
        <div className="absolute top-3 right-3 flex items-center gap-1.5">
          {isAdmin && product.isUserUploaded && (
            <button
              type="button"
              onClick={() => onDeletePost(product.id)}
              aria-label={`Remove ${product.name}`}
              className="w-9 h-9 rounded-full bg-[#F0F5FB]/92 text-[#455B7A] hover:text-red-700 hover:bg-white flex items-center justify-center transition-all cursor-pointer shadow-sm"
            >
              <Trash2 className="w-3.5 h-3.5" strokeWidth={1.6} />
            </button>
          )}
          <button
            type="button"
            onClick={() => onToggleWishlist(product.id)}
            aria-label={
              isWishlisted
                ? `Remove ${product.name} from wishlist`
                : `Add ${product.name} to wishlist`
            }
            aria-pressed={isWishlisted}
            className="w-9 h-9 rounded-full bg-[#F0F5FB]/92 text-[#0B1F3A] hover:bg-white flex items-center justify-center transition-all cursor-pointer shadow-sm"
          >
            <Heart
              className={`w-4 h-4 transition-colors ${
                isWishlisted ? 'fill-[#1D4F91] text-[#1D4F91]' : 'text-[#0B1F3A]'
              }`}
              strokeWidth={1.6}
            />
          </button>
        </div>

        {/* Left / Right Angle Stepper Arrows */}
        {gallery.length > 1 && (
          <>
            <button
              type="button"
              onClick={() => jumpTo(slideIdx - 1)}
              disabled={slideIdx === 0}
              aria-label="Previous angle"
              className="absolute left-2.5 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-[#F0F5FB]/90 text-[#0B1F3A] hover:bg-white flex items-center justify-center shadow-sm transition-opacity disabled:opacity-0 cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" strokeWidth={1.7} />
            </button>
            <button
              type="button"
              onClick={() => jumpTo(slideIdx + 1)}
              disabled={slideIdx === gallery.length - 1}
              aria-label="Next angle"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-[#F0F5FB]/90 text-[#0B1F3A] hover:bg-white flex items-center justify-center shadow-sm transition-opacity disabled:opacity-0 cursor-pointer"
            >
              <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.7} />
            </button>
          </>
        )}

        {/* Bottom Angle Dots + Hover Sapphire Add to Cart */}
        <div className="absolute inset-x-3 bottom-3 flex flex-col gap-2">
          {gallery.length > 1 && (
            <div className="flex items-center justify-center gap-1.5 py-1">
              {gallery.map((_, i) => (
                <button
                  key={`${product.id}-dot-${i}`}
                  type="button"
                  onClick={() => jumpTo(i)}
                  aria-label={`View angle ${i + 1}`}
                  className={`h-1.5 rounded-full transition-all duration-300 cursor-pointer shadow-sm ${
                    i === slideIdx ? 'w-6 bg-[#7BAEE3]' : 'w-1.5 bg-white/75 hover:bg-white'
                  }`}
                />
              ))}
            </div>
          )}
          <div className="translate-y-2 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 focus-within:translate-y-0 focus-within:opacity-100 transition-all duration-400">
            <AuraRippleButton
              type="button"
              onClick={() => onAddToCart(product)}
              className="w-full py-2.5 aura-gold-gradient text-white text-[11px] font-medium tracking-[0.16em] uppercase hover:brightness-110 transition-all cursor-pointer shadow-lg"
            >
              Add to Cart
            </AuraRippleButton>
          </div>
        </div>
      </div>

      {/* Post Details */}
      <div className="mt-4 flex flex-col flex-1">
        <div className="flex items-center justify-between gap-2 text-[11px] text-[#455B7A]">
          <span className="uppercase tracking-[0.12em] truncate">
            {product.category}
          </span>
          <span className="inline-flex items-center gap-1 shrink-0 tabular-nums">
            <Star
              className="w-3 h-3 fill-[#1D4F91] text-[#1D4F91]"
              aria-hidden="true"
            />
            <span>{product.rating.toFixed(1)}</span>
          </span>
        </div>

        <button
          type="button"
          onClick={() => onSelectProduct(product)}
          className="mt-1.5 text-left font-display text-xl font-medium text-[#0B1F3A] hover:text-[#1D4F91] transition-colors leading-snug cursor-pointer"
        >
          {product.name}
        </button>

        <div className="mt-auto pt-2 flex items-center justify-between gap-2 text-sm tabular-nums">
          <div className="flex items-center gap-2.5">
            <span className="font-medium text-[#0B1F3A]">
              {product.price > 0 ? formatAuraPrice(product.price) : 'Price on request'}
            </span>
            {product.compareAtPrice && (
              <span className="text-[#6980A0] line-through">
                {formatAuraPrice(product.compareAtPrice)}
              </span>
            )}
          </div>
          {gallery.length > 1 && (
            <span className="text-[11px] text-[#1D4F91]">
              {gallery.length} angles · Swipe
            </span>
          )}
        </div>
      </div>
    </motion.article>
  );
}

export function AuraProductsSection({
  products,
  allProductsCount,
  collections,
  activeCollection,
  sortBy,
  wishlist,
  isAdmin,
  onChangeCollection,
  onChangeSort,
  onToggleWishlist,
  onAddToCart,
  onSelectProduct,
  onDeletePost,
}: AuraProductsSectionProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const railRef = useRef<HTMLDivElement | null>(null);
  const [expandedAll, setExpandedAll] = useState(false);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start end', 'end start'],
  });
  const headerY = useTransform(scrollYProgress, [0, 0.5, 1], [24, 0, -16]);

  const scrollRail = (dir: -1 | 1) => {
    const el = railRef.current;
    if (!el) return;
    const step = Math.max(300, Math.round(el.clientWidth * 0.65));
    el.scrollBy({ left: dir * step, behavior: 'smooth' });
  };

  return (
    <section
      id="products"
      ref={sectionRef}
      aria-labelledby="products-heading"
      className="aura-theme-soft-band relative w-full py-20 sm:py-28 bg-[#F0F5FB] transition-colors duration-500"
    >
      <div className="max-w-[1440px] mx-auto px-6 sm:px-10 lg:px-14">
        {/* Header Row with subtle scroll parallax */}
        <div className="relative flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-8 border-b border-[#0B1F3A]/12">
          <div className="hidden lg:block lg:w-72" aria-hidden="true" />

          <motion.div
            style={{ y: headerY }}
            className="text-center lg:flex-1"
          >
            <p className="aura-theme-accent text-[11px] uppercase tracking-[0.26em] text-[#1D4F91] font-medium">
              Multi-Angle Handbag Showcase
            </p>
            <h2
              id="products-heading"
              className="aura-theme-ink mt-2 font-display text-3xl sm:text-5xl font-medium tracking-[-0.01em] text-[#0B1F3A]"
            >
              Products
            </h2>
          </motion.div>

          <div className="flex flex-wrap items-center justify-center lg:justify-end gap-4 lg:w-72 shrink-0">
            <div className="relative">
              <label htmlFor="aura-sort" className="sr-only">
                Sort products
              </label>
              <select
                id="aura-sort"
                value={sortBy}
                onChange={(e) => onChangeSort(e.target.value as AuraSortOption)}
                className="appearance-none bg-white/75 border border-[#0B1F3A]/18 hover:border-[#1D4F91] px-4 pr-9 py-2 text-xs tracking-[0.08em] uppercase text-[#0B1F3A] focus:outline-none focus:border-[#1D4F91] cursor-pointer transition-colors"
              >
                <option value="default">Sort: Default</option>
                <option value="price_asc">Price: Low to High</option>
                <option value="price_desc">Price: High to Low</option>
                <option value="new">New Arrivals</option>
              </select>
              <ChevronDown
                className="w-3.5 h-3.5 text-[#455B7A] pointer-events-none absolute right-3 top-1/2 -translate-y-1/2"
                aria-hidden="true"
              />
            </div>

            {products.length > 0 && (
              <button
                type="button"
                onClick={() => setExpandedAll((prev) => !prev)}
                className="inline-flex items-center gap-1.5 text-xs font-medium tracking-[0.14em] uppercase text-[#0B1F3A] hover:text-[#1D4F91] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>{expandedAll ? 'Carousel View' : 'See All'}</span>
                <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.6} />
              </button>
            )}
          </div>
        </div>

        {/* Category Filter Tabs */}
        <div className="mt-7 flex flex-wrap items-center justify-center gap-2 sm:gap-3">
          <button
            type="button"
            onClick={() => onChangeCollection('all')}
            className={`px-4 py-2 text-[11px] font-medium tracking-[0.16em] uppercase transition-all cursor-pointer ${
              activeCollection === 'all'
                ? 'bg-[#0B1F3A] text-white'
                : 'text-[#314866] bg-white/60 hover:bg-[#E3ECF7] hover:text-[#0B1F3A] border border-[#0B1F3A]/14'
            }`}
          >
            All ({allProductsCount})
          </button>
          {collections.map((col) => (
            <button
              key={col.id}
              type="button"
              onClick={() => onChangeCollection(col.slug)}
              className={`px-4 py-2 text-[11px] font-medium tracking-[0.16em] uppercase transition-all cursor-pointer ${
                activeCollection === col.slug
                  ? 'bg-[#0B1F3A] text-white'
                  : 'text-[#314866] bg-white/60 hover:bg-[#E3ECF7] hover:text-[#0B1F3A] border border-[#0B1F3A]/14'
              }`}
            >
              {col.title}
            </button>
          ))}
        </div>

        {/* Clean Empty State when no products are published yet */}
        {products.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: AURA_EASE }}
            className="aura-theme-light-band mt-12 bg-[#E3ECF7] border border-[#0B1F3A]/12 px-6 py-16 text-center aura-soft-shadow transition-colors duration-500"
          >
            <div className="mx-auto w-14 h-14 rounded-full bg-[#0B1F3A] text-white flex items-center justify-center shadow-sm">
              <ShoppingBag className="w-5 h-5" strokeWidth={1.6} />
            </div>
            <h3 className="aura-theme-ink mt-5 font-display text-2xl sm:text-3xl font-medium text-[#0B1F3A]">
              No Product
            </h3>
            <p className="aura-theme-muted mt-2 text-sm font-light text-[#314866] max-w-md mx-auto">
              {allProductsCount === 0
                ? 'No products have been added yet. Products published from the Admin Panel will appear here.'
                : 'No product found in this category yet.'}
            </p>
            {allProductsCount > 0 && activeCollection !== 'all' && (
              <button
                type="button"
                onClick={() => onChangeCollection('all')}
                className="mt-6 px-6 py-2.5 bg-[#0B1F3A] text-white text-[11px] font-medium uppercase tracking-[0.16em] hover:bg-[#132E54] transition-colors cursor-pointer"
              >
                View All Products
              </button>
            )}
          </motion.div>
        ) : (
          /* Scrollable Posts Carousel / Grid */
          <div className="relative mt-12">
            {!expandedAll && products.length > 3 && (
              <>
                <button
                  type="button"
                  onClick={() => scrollRail(-1)}
                  aria-label="Scroll products left"
                  className="hidden lg:flex absolute -left-5 top-[38%] -translate-y-1/2 z-20 w-11 h-11 rounded-full bg-white border border-[#0B1F3A]/15 text-[#0B1F3A] hover:border-[#1D4F91] hover:text-[#1D4F91] items-center justify-center aura-soft-shadow transition-all cursor-pointer"
                >
                  <ArrowLeft className="w-4 h-4" strokeWidth={1.6} />
                </button>
                <button
                  type="button"
                  onClick={() => scrollRail(1)}
                  aria-label="Scroll products right"
                  className="hidden lg:flex absolute -right-5 top-[38%] -translate-y-1/2 z-20 w-11 h-11 rounded-full bg-white border border-[#0B1F3A]/15 text-[#0B1F3A] hover:border-[#1D4F91] hover:text-[#1D4F91] items-center justify-center aura-soft-shadow transition-all cursor-pointer"
                >
                  <ArrowRight className="w-4 h-4" strokeWidth={1.6} />
                </button>
              </>
            )}

            <div
              ref={railRef}
              className={
                expandedAll
                  ? 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-7 gap-y-12'
                  : 'grid grid-cols-1 sm:flex sm:gap-7 sm:overflow-x-auto sm:no-scrollbar sm:snap-x sm:snap-mandatory sm:pb-4 gap-y-10'
              }
            >
              {products.map((product, idx) => (
                <AuraPostCard
                  key={product.id}
                  product={product}
                  index={idx}
                  expandedAll={expandedAll}
                  isWishlisted={wishlist.includes(product.id)}
                  isAdmin={isAdmin}
                  onToggleWishlist={onToggleWishlist}
                  onAddToCart={onAddToCart}
                  onSelectProduct={onSelectProduct}
                  onDeletePost={onDeletePost}
                />
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
