import { useEffect, useRef, useState, type MouseEvent } from 'react';
import {
  AnimatePresence,
  motion,
  useReducedMotion,
} from 'framer-motion';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import type { AuraHeroSlide, AuraProduct } from '../../types/aura';
import { formatAuraPrice } from '../../utils/auraStore';
import { AuraHero3D } from '../three/AuraHero3D';
import { AURA_EASE, AuraMagnetic, AuraRippleButton } from './AuraMotion';

interface AuraHeroCarouselProps {
  slides: AuraHeroSlide[];
  products: AuraProduct[];
  onShopNow: () => void;
  onAddFeatured: (product: AuraProduct) => void;
  onInspectProduct: (product: AuraProduct) => void;
}

export function AuraHeroCarousel({
  slides,
  products,
  onShopNow,
  onAddFeatured,
  onInspectProduct,
}: AuraHeroCarouselProps) {
  const prefersReduced = useReducedMotion();
  const [activeIndex, setActiveIndex] = useState(0);
  const [pointer, setPointer] = useState({ x: 0, y: 0 });
  const [scrollProgress, setScrollProgress] = useState(0);
  const [paused, setPaused] = useState(false);
  const sectionRef = useRef<HTMLElement | null>(null);

  const activeSlide = slides[activeIndex] || slides[0];
  const featuredProduct = activeSlide.featuredProductId
    ? products.find((p) => p.id === activeSlide.featuredProductId)
    : undefined;

  useEffect(() => {
    if (prefersReduced || paused) return;
    const id = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % slides.length);
    }, 8500);
    return () => window.clearInterval(id);
  }, [prefersReduced, paused, slides.length, activeIndex]);

  useEffect(() => {
    const onScroll = () => {
      const el = sectionRef.current;
      if (!el) return;
      const height = Math.max(1, el.offsetHeight);
      const progress = Math.min(1.2, Math.max(0, window.scrollY / height));
      setScrollProgress(progress);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleMouseMove = (e: MouseEvent<HTMLElement>) => {
    if (prefersReduced) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1;
    setPointer({ x: nx, y: ny });
  };

  const goPrev = () =>
    setActiveIndex((prev) => (prev - 1 + slides.length) % slides.length);
  const goNext = () => setActiveIndex((prev) => (prev + 1) % slides.length);

  return (
    <section
      id="hero"
      ref={sectionRef}
      onMouseMove={handleMouseMove}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => {
        setPaused(false);
        setPointer({ x: 0, y: 0 });
      }}
      aria-label="ALPHA CARRY luxury bag showcase"
      className="relative w-full h-[100svh] min-h-[660px] max-h-[960px] overflow-hidden bg-[#0D213D]"
    >
      {/* Full-Screen Midnight Blue & White 3D Boutique Canvas */}
      <div className="absolute inset-0 z-0">
        <AuraHero3D
          preset={activeSlide.cameraPreset}
          pointer={pointer}
          scrollProgress={scrollProgress}
        />
      </div>

      {/* Desktop deep navy left scrim so crisp white typography pops effortlessly */}
      <div
        aria-hidden="true"
        className="hidden sm:block absolute inset-0 z-[1] pointer-events-none bg-gradient-to-r from-[#08172D]/88 via-[#0B1F3A]/48 to-transparent sm:w-[70%] lg:w-[62%]"
      />
      {/* Mobile bottom-up navy scrim so handbags shine above bottom white copy */}
      <div
        aria-hidden="true"
        className="sm:hidden absolute inset-x-0 bottom-0 h-[56%] z-[1] pointer-events-none bg-gradient-to-t from-[#08172D]/95 via-[#0B1F3A]/78 to-transparent"
      />
      <div
        aria-hidden="true"
        className="hidden sm:block absolute inset-x-0 bottom-0 h-28 z-[1] pointer-events-none bg-gradient-to-t from-[#091A32]/75 via-[#0B1F3A]/20 to-transparent"
      />

      {/* Semantic Slide Copy Overlay */}
      <div className="relative z-10 max-w-[1440px] mx-auto h-full px-6 sm:px-10 lg:px-14 flex flex-col justify-end sm:justify-center pt-20 pb-22 sm:pt-16 sm:pb-20">
        <div className="max-w-xl">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeSlide.id}
              initial={{ opacity: 0.96 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.32, ease: AURA_EASE }}
            >
              <div className="overflow-hidden">
                <motion.p
                  initial={{ y: '100%', opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ duration: 0.45, ease: AURA_EASE }}
                  className="text-[11px] sm:text-xs font-medium tracking-[0.22em] uppercase text-[#9EC4F0]"
                >
                  {activeSlide.eyebrow}
                </motion.p>
              </div>

              <h1 className="mt-3 sm:mt-4 font-display font-medium text-white leading-[1.03] tracking-[-0.015em] text-[clamp(2.45rem,6vw,5.4rem)]">
                {activeSlide.headlineLines.map((line, i) => (
                  <span key={line} className="block overflow-hidden pb-1">
                    <motion.span
                      className="block"
                      initial={{ y: '108%', opacity: 0 }}
                      animate={{ y: 0, opacity: 1 }}
                      transition={{
                        duration: 0.72,
                        delay: 0.08 + i * 0.12,
                        ease: AURA_EASE,
                      }}
                    >
                      {line}
                    </motion.span>
                  </span>
                ))}
              </h1>

              <motion.p
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.65, delay: 0.28, ease: AURA_EASE }}
                className="mt-5 max-w-md text-sm sm:text-base font-light text-[#DCE8F6] leading-relaxed"
              >
                {activeSlide.description}
              </motion.p>

              {activeSlide.primaryCtaType === 'add_to_cart' && featuredProduct && (
                <motion.p
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.55, delay: 0.34, ease: AURA_EASE }}
                  className="mt-4 text-sm text-white tabular-nums"
                >
                  <span className="font-medium">
                    {formatAuraPrice(featuredProduct.price)}
                  </span>
                  {featuredProduct.compareAtPrice && (
                    <span className="ml-2.5 text-[#9CB4D1] line-through">
                      {formatAuraPrice(featuredProduct.compareAtPrice)}
                    </span>
                  )}
                </motion.p>
              )}

              <motion.div
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.65, delay: 0.38, ease: AURA_EASE }}
                className="mt-8 flex flex-wrap items-center gap-3.5"
              >
                {activeSlide.primaryCtaType === 'add_to_cart' && featuredProduct ? (
                  <>
                    <AuraMagnetic>
                      <AuraRippleButton
                        type="button"
                        onClick={() => onAddFeatured(featuredProduct)}
                        className="px-8 py-3.5 rounded-full aura-gold-gradient text-white text-xs font-medium tracking-[0.16em] uppercase shadow-[0_14px_30px_-10px_rgba(42,105,184,0.65)] hover:brightness-110 transition-all cursor-pointer border border-[#9EC4F0]/35"
                      >
                        {activeSlide.primaryCtaLabel}
                      </AuraRippleButton>
                    </AuraMagnetic>
                    <AuraMagnetic strength={0.3}>
                      <button
                        type="button"
                        onClick={() => onInspectProduct(featuredProduct)}
                        aria-label={`Inspect ${featuredProduct.name}`}
                        className="w-12 h-12 rounded-full bg-white/12 backdrop-blur-md border border-white/30 text-white hover:bg-white hover:text-[#0B1F3A] flex items-center justify-center transition-all cursor-pointer"
                      >
                        <ArrowRight className="w-4 h-4" strokeWidth={1.6} />
                      </button>
                    </AuraMagnetic>
                  </>
                ) : activeSlide.primaryCtaGold ? (
                  <AuraMagnetic>
                    <AuraRippleButton
                      type="button"
                      onClick={onShopNow}
                      className="px-9 py-3.5 rounded-full aura-gold-gradient text-white text-xs font-medium tracking-[0.16em] uppercase shadow-[0_14px_30px_-10px_rgba(42,105,184,0.65)] hover:brightness-110 transition-all cursor-pointer border border-[#9EC4F0]/35"
                    >
                      {activeSlide.primaryCtaLabel}
                      <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.6} />
                    </AuraRippleButton>
                  </AuraMagnetic>
                ) : (
                  <AuraMagnetic>
                    <AuraRippleButton
                      type="button"
                      onClick={onShopNow}
                      className="px-9 py-3.5 rounded-full bg-white text-[#0B1F3A] text-xs font-medium tracking-[0.16em] uppercase shadow-lg hover:bg-[#DCE8F6] transition-colors cursor-pointer"
                    >
                      {activeSlide.primaryCtaLabel}
                      <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.6} />
                    </AuraRippleButton>
                  </AuraMagnetic>
                )}
              </motion.div>
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Bottom Carousel Navigation */}
        <div className="absolute inset-x-6 sm:inset-x-10 lg:inset-x-14 bottom-8 flex items-center justify-between">
          <div className="flex items-center gap-2.5" role="tablist" aria-label="Hero slides">
            {slides.map((slide, idx) => {
              const isActive = idx === activeIndex;
              return (
                <button
                  key={slide.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  aria-label={`Go to slide ${idx + 1}: ${slide.eyebrow}`}
                  onClick={() => setActiveIndex(idx)}
                  className={`h-2 rounded-full transition-all duration-500 cursor-pointer ${
                    isActive
                      ? 'w-9 bg-[#7BAEE3]'
                      : 'w-2 bg-white/35 hover:bg-white/65'
                  }`}
                />
              );
            })}
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={goPrev}
              aria-label="Previous hero slide"
              className="w-10 h-10 rounded-full bg-white/12 backdrop-blur-sm border border-white/25 text-white hover:bg-white hover:text-[#0B1F3A] flex items-center justify-center transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" strokeWidth={1.5} />
            </button>
            <button
              type="button"
              onClick={goNext}
              aria-label="Next hero slide"
              className="w-10 h-10 rounded-full bg-white/12 backdrop-blur-sm border border-white/25 text-white hover:bg-white hover:text-[#0B1F3A] flex items-center justify-center transition-colors cursor-pointer"
            >
              <ArrowRight className="w-4 h-4" strokeWidth={1.5} />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
