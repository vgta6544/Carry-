import { useEffect, useMemo, useRef, useState } from 'react';
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from 'framer-motion';
import { ArrowRight, ChevronLeft, ChevronRight, Phone } from 'lucide-react';
import type { Product, StoreSettings } from '../types/store';
import { formatMoney, getEffectivePrice } from '../utils/storeLogic';
import { Magnetic, OBSIDIAN_EASE, useIsFinePointer } from './MotionPrimitives';
import { StoreImage } from './StoreImage';

interface HangingRailShowcaseProps {
  products: Product[];
  settings: StoreSettings;
  eyebrow?: string;
  tagline?: string;
  onInspectProduct: (product: Product) => void;
  onShopAll: () => void;
}

/**
 * Computes exact pixel Y along the SVG quadratic Bezier wire (M 0 16 Q 600 96 1200 16)
 * so every hook ring rests directly on the curved steel cable across all widths.
 */
function getWireY(t: number, svgTopPx: number, svgHeightPx: number): number {
  const clamped = Math.max(0.02, Math.min(0.98, t));
  const ySvg = 16 + 160 * clamped * (1 - clamped); // out of viewBox height 120
  return Math.round(svgTopPx + (ySvg / 120) * svgHeightPx);
}

export function HangingRailShowcase(props: HangingRailShowcaseProps) {
  const activeProducts = useMemo(
    () => props.products.filter((p) => p.active),
    [props.products]
  );

  if (activeProducts.length === 0) return null;

  return <HangingRailStage {...props} activeProducts={activeProducts} />;
}

function HangingRailStage({
  activeProducts,
  settings,
  eyebrow = 'New Collection · Everyday Carry',
  tagline = 'Structured in weather-ready twill. Balanced for everyday carry. Made to last.',
  onInspectProduct,
  onShopAll,
}: Omit<HangingRailShowcaseProps, 'products'> & { activeProducts: Product[] }) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const [stageWidth, setStageWidth] = useState<number>(
    typeof window !== 'undefined' ? window.innerWidth : 1200
  );
  const [focusedIndex, setFocusedIndex] = useState<number>(0);
  const [hasInteracted, setHasInteracted] = useState(false);
  const [dragOffset, setDragOffset] = useState(0);
  const pointerStartX = useRef<number | null>(null);
  const didDrag = useRef(false);

  const finePointer = useIsFinePointer();
  const reduced = useReducedMotion();
  const enableParallax = finePointer && !reduced;

  // Scroll-linked subtle depth parallax (safe because sectionRef always mounts here)
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start start', 'end start'],
  });
  const stageParallaxY = useTransform(scrollYProgress, [0, 1], [0, 44]);
  const wireParallaxY = useTransform(scrollYProgress, [0, 1], [0, 16]);
  const ambientParallaxY = useTransform(scrollYProgress, [0, 1], [0, -32]);

  // Smooth mouse-position parallax (desktop fine pointer only)
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const smoothMX = useSpring(mouseX, { stiffness: 110, damping: 24, mass: 0.6 });
  const smoothMY = useSpring(mouseY, { stiffness: 110, damping: 24, mass: 0.6 });
  const orbX = useTransform(smoothMX, [-1, 1], [-18, 18]);
  const orbY = useTransform(smoothMY, [-1, 1], [-12, 12]);
  const stageTiltX = useTransform(smoothMY, [-1, 1], [2.2, -2.2]);
  const stageTiltY = useTransform(smoothMX, [-1, 1], [-2.5, 2.5]);

  const handleStageMouseMove = (e: React.PointerEvent<HTMLElement>) => {
    if (!enableParallax || !sectionRef.current) return;
    const rect = sectionRef.current.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1;
    mouseX.set(nx);
    mouseY.set(ny);
  };

  const handleStageMouseLeave = () => {
    mouseX.set(0);
    mouseY.set(0);
  };

  // Measure live stage width so hooks stay locked on the curved wire
  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const update = () => setStageWidth(el.clientWidth || window.innerWidth);
    update();
    window.addEventListener('resize', update);
    if (typeof ResizeObserver === 'undefined') {
      return () => window.removeEventListener('resize', update);
    }
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => {
      window.removeEventListener('resize', update);
      ro.disconnect();
    };
  }, []);

  // Keep focused index valid when admin adds/deletes products
  useEffect(() => {
    if (activeProducts.length === 0) return;
    setFocusedIndex((prev) => Math.min(prev, activeProducts.length - 1));
  }, [activeProducts.length]);

  const count = activeProducts.length;
  const focusedProduct = activeProducts[focusedIndex] || null;

  const isMobile = stageWidth < 640;
  const isTablet = stageWidth >= 640 && stageWidth < 1024;
  const svgTopPx = isMobile ? 16 : 24;
  const svgHeightPx = isMobile ? 84 : 112;

  const stepFocus = (delta: number) => {
    if (count === 0) return;
    setHasInteracted(true);
    setFocusedIndex((prev) => (prev + delta + count) % count);
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    pointerStartX.current = e.clientX;
    didDrag.current = false;
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (pointerStartX.current === null) return;
    const dx = e.clientX - pointerStartX.current;
    if (Math.abs(dx) > 10) didDrag.current = true;
    setDragOffset(Math.max(-90, Math.min(90, dx * 0.45)));
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (pointerStartX.current !== null) {
      const dx = e.clientX - pointerStartX.current;
      if (dx < -48 && count > 1) stepFocus(1);
      else if (dx > 48 && count > 1) stepFocus(-1);
    }
    pointerStartX.current = null;
    setDragOffset(0);
  };

  const handleBagClick = (index: number) => {
    if (didDrag.current) return;
    const product = activeProducts[index];
    if (!product) return;

    if (focusedIndex === index && hasInteracted) {
      onInspectProduct(product);
    } else {
      setHasInteracted(true);
      setFocusedIndex(index);
    }
  };

  // Horizontal slot index relative to center
  const getSlotOffset = (index: number): number => {
    if (count <= 1) return 0;
    if (count === 2) {
      return index === 0 ? -0.5 : 0.5;
    }
    let diff = index - focusedIndex;
    if (diff > count / 2) diff -= count;
    if (diff < -count / 2) diff += count;
    return diff;
  };

  // Clean non-overlapping center-to-center pixel spacing across breakpoints
  const cardGapSpacing = useMemo(() => {
    if (count === 2) {
      if (isMobile) return Math.min(188, Math.max(170, Math.round(stageWidth * 0.47)));
      if (isTablet) return Math.min(340, Math.round(stageWidth * 0.42));
      return Math.min(390, Math.round(stageWidth * 0.29));
    }
    if (isMobile) return 195;
    if (isTablet) return 270;
    return 315;
  }, [count, isMobile, isTablet, stageWidth]);

  return (
    <section
      ref={sectionRef}
      onPointerMove={handleStageMouseMove}
      onPointerLeave={handleStageMouseLeave}
      aria-label="Interactive ARZO collection rail"
      className="relative w-full overflow-hidden border-b border-[#E5E9F0] select-none"
      style={{
        background:
          'radial-gradient(circle at 22% 92%, rgba(23,59,99,0.11) 0%, transparent 45%), radial-gradient(circle at 82% 18%, rgba(40,86,129,0.08) 0%, transparent 40%), linear-gradient(180deg, #F8F9FB 0%, #EFF2F6 62%, #E6ECF3 100%)',
      }}
    >
      {/* Subtle drifting atmospheric light orbs (zero visual noise) */}
      <motion.div
        aria-hidden="true"
        style={reduced ? undefined : { x: orbX, y: ambientParallaxY }}
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        <div
          className="motion-ambient-drift absolute -top-24 left-[12%] w-[360px] h-[360px] sm:w-[460px] sm:h-[460px] rounded-full"
          style={{
            background:
              'radial-gradient(circle, rgba(23,59,99,0.09) 0%, rgba(23,59,99,0) 70%)',
          }}
        />
        <div
          className="motion-ambient-drift-reverse absolute -bottom-28 right-[10%] w-[340px] h-[340px] sm:w-[440px] sm:h-[440px] rounded-full"
          style={{
            background:
              'radial-gradient(circle, rgba(40,86,129,0.09) 0%, rgba(40,86,129,0) 70%)',
          }}
        />
      </motion.div>

      <div className="relative pt-5 sm:pt-7 pb-7 sm:pb-10 flex flex-col justify-between min-h-[520px] sm:min-h-[600px] lg:min-h-[650px]">
        {/* Top Eyebrow Strip */}
        <motion.div
          initial={reduced ? undefined : { opacity: 0, y: -10, filter: 'blur(3px)' }}
          animate={reduced ? undefined : { opacity: 1, y: 0, filter: 'blur(0px)' }}
          transition={{ duration: 0.65, delay: 0.15, ease: OBSIDIAN_EASE }}
          className="w-full max-w-7xl mx-auto px-4 sm:px-6 flex items-center justify-between gap-4"
        >
          <p className="text-[11px] sm:text-xs font-medium tracking-[0.18em] text-[#4B5563] uppercase truncate">
            {eyebrow}
          </p>
          <div className="flex items-center gap-4 shrink-0">
            {settings.supportPhone && (
              <Magnetic strength={0.18}>
                <a
                  href={`tel:${settings.supportPhone.replace(/[^+\d]/g, '')}`}
                  className="inline-flex items-center gap-1.5 text-[11px] sm:text-xs font-medium text-[#173B63] hover:text-[#080808] transition-colors tabular-nums whitespace-nowrap"
                >
                  <Phone className="w-3.5 h-3.5 shrink-0" strokeWidth={1.8} />
                  <span>{settings.supportPhone}</span>
                </a>
              </Magnetic>
            )}
            <p className="hidden sm:block text-xs font-medium text-[#64748B] tabular-nums">
              {String(focusedIndex + 1).padStart(2, '0')} / {String(count).padStart(2, '0')}
            </p>
          </div>
        </motion.div>

        {/* Full-Width Interactive Curved Rail & Hanging Bags Stage */}
        <motion.div
          ref={stageRef}
          className="relative flex-1 w-full flex items-start justify-center mt-2 sm:mt-4 touch-pan-y cursor-grab active:cursor-grabbing"
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          style={{
            perspective: '1200px',
            ...(reduced ? {} : { y: stageParallaxY }),
            ...(enableParallax ? { rotateX: stageTiltX, rotateY: stageTiltY } : {}),
          }}
        >
          {/* Edge-to-Edge Curved Catenary Cable with smooth draw-in */}
          <motion.svg
            viewBox="0 0 1200 120"
            preserveAspectRatio="none"
            aria-hidden="true"
            style={{
              top: `${svgTopPx}px`,
              height: `${svgHeightPx}px`,
              ...(reduced ? {} : { y: wireParallaxY }),
            }}
            className="pointer-events-none absolute inset-x-0 w-full z-10 overflow-visible"
          >
            {/* Subtle wall anchor shadow */}
            <motion.path
              d="M 0 16 Q 600 96 1200 16"
              fill="none"
              stroke="rgba(23,59,99,0.12)"
              strokeWidth="4"
              transform="translate(0, 6)"
              initial={reduced ? undefined : { pathLength: 0, opacity: 0 }}
              animate={reduced ? undefined : { pathLength: 1, opacity: 1 }}
              transition={{ duration: 0.9, ease: OBSIDIAN_EASE }}
            />
            {/* Steel wire rail */}
            <motion.path
              d="M 0 16 Q 600 96 1200 16"
              fill="none"
              stroke="#1E293B"
              strokeWidth="2.5"
              initial={reduced ? undefined : { pathLength: 0, opacity: 0 }}
              animate={reduced ? undefined : { pathLength: 1, opacity: 1 }}
              transition={{ duration: 0.85, ease: OBSIDIAN_EASE }}
            />
            {/* Specular highlight */}
            <motion.path
              d="M 0 15 Q 600 95 1200 15"
              fill="none"
              stroke="rgba(255,255,255,0.65)"
              strokeWidth="1"
              initial={reduced ? undefined : { pathLength: 0, opacity: 0 }}
              animate={reduced ? undefined : { pathLength: 1, opacity: 1 }}
              transition={{ duration: 0.95, delay: 0.1, ease: OBSIDIAN_EASE }}
            />
          </motion.svg>

          {/* Hanging Product Items seated precisely along the curved wire */}
          <div className="relative w-full h-[335px] sm:h-[420px] lg:h-[465px] flex items-start justify-center">
            {activeProducts.map((product, index) => {
              const slot = getSlotOffset(index);
              const isFocused = index === focusedIndex;
              const absSlot = Math.abs(slot);
              const isVisible = count <= 3 || absSlot <= 2.2;
              if (!isVisible) return null;

              const xPx = Math.round(slot * cardGapSpacing + dragOffset);
              const t = 0.5 + xPx / Math.max(stageWidth, 320);
              const wireY = getWireY(t, svgTopPx, svgHeightPx);
              const itemTopPx = wireY - 7; // aligns ring center directly on the cable
              const effectivePrice = getEffectivePrice(product);
              const tagOnLeft = isMobile && slot < 0;

              return (
                <motion.div
                  key={product.id}
                  initial={false}
                  animate={{
                    x: xPx,
                    y: itemTopPx,
                    scale: isFocused
                      ? hasInteracted
                        ? 1.07
                        : 1.02
                      : Math.max(0.84, 0.96 - absSlot * 0.06),
                    rotateY:
                      isFocused && hasInteracted ? 0 : slot < 0 ? 12 : slot > 0 ? -12 : 0,
                    rotateZ:
                      isFocused
                        ? dragOffset * 0.03
                        : (slot < 0 ? -1.4 : 1.4) + dragOffset * 0.04,
                    opacity: absSlot > 1.85 ? 0.45 : 1,
                    zIndex: isFocused ? 30 : Math.max(10, 25 - Math.round(absSlot * 5)),
                  }}
                  transition={{
                    type: 'spring',
                    stiffness: 220,
                    damping: 22,
                    mass: 0.9,
                  }}
                  style={{
                    position: 'absolute',
                    top: 0,
                    transformOrigin: 'top center',
                    transformStyle: 'preserve-3d',
                  }}
                  className="flex flex-col items-center"
                >
                  {/* Metal Hook / Clamp sitting directly on the steel wire */}
                  <div
                    aria-hidden="true"
                    className="relative z-20 flex flex-col items-center pointer-events-none"
                  >
                    <div className="w-3.5 h-3.5 rounded-full border-2 border-[#0F172A] bg-[#F8F9FB] shadow-sm" />
                    <div className="w-[2px] h-7 sm:h-9 bg-gradient-to-b from-[#334155] to-[#0F172A]" />
                    <div className="w-10 h-2.5 bg-[#0F172A] rounded-[2px] shadow-sm" />

                    {/* Realistic Hanging Paper Price Tag */}
                    <motion.div
                      animate={{
                        rotate: isFocused && hasInteracted ? (tagOnLeft ? -4 : 4) : tagOnLeft ? 4 : -5,
                      }}
                      transition={{
                        type: 'spring',
                        stiffness: 180,
                        damping: 12,
                      }}
                      className={`absolute ${
                        tagOnLeft
                          ? 'right-4 origin-top-right'
                          : 'left-4 origin-top-left'
                      } top-2.5 sm:top-3 bg-white border border-black/10 px-2 py-1 shadow-[0_4px_12px_rgba(8,8,8,0.12)] whitespace-nowrap`}
                    >
                      <span
                        aria-hidden="true"
                        className={`absolute ${
                          tagOnLeft ? '-right-2.5' : '-left-2.5'
                        } top-1/2 -translate-y-1/2 w-3 h-[1px] bg-[#64748B]`}
                      />
                      <span className="inline-block w-1.5 h-1.5 rounded-full border border-[#94A3B8] mr-1.5 align-middle" />
                      <span className="text-[11px] sm:text-xs font-bold text-[#080808] tabular-nums align-middle">
                        {formatMoney(effectivePrice, settings.currency)}
                      </span>
                    </motion.div>
                  </div>

                  {/* Interactive Bag Card */}
                  <button
                    type="button"
                    onClick={() => handleBagClick(index)}
                    aria-label={
                      isFocused && hasInteracted
                        ? `Inspect ${product.name}`
                        : `Turn ${product.name} forward`
                    }
                    className={`group motion-sheen relative mt-[-2px] w-[156px] sm:w-[235px] lg:w-[272px] aspect-[4/4.25] bg-white overflow-hidden cursor-pointer focus-visible:outline-2 focus-visible:outline-[#173B63] transition-shadow duration-300 ${
                      isFocused
                        ? 'shadow-[0_26px_50px_-14px_rgba(23,59,99,0.28)] ring-1 ring-[#173B63]/15'
                        : 'shadow-[0_14px_28px_-12px_rgba(8,8,8,0.22)] ring-1 ring-black/5'
                    }`}
                  >
                    <StoreImage
                      src={product.images[0] || ''}
                      alt={product.name}
                      eager
                      className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.045]"
                    />
                    <div
                      aria-hidden="true"
                      className={`absolute inset-0 bg-gradient-to-t from-[#080808]/18 via-transparent to-transparent transition-opacity ${
                        isFocused && hasInteracted ? 'opacity-100' : 'opacity-0'
                      }`}
                    />
                  </button>

                  {/* Soft Grounded Studio Shadow */}
                  <div
                    aria-hidden="true"
                    className={`mt-4 h-3 w-[72%] rounded-full bg-[#173B63]/15 blur-md transition-opacity duration-300 pointer-events-none ${
                      isFocused ? 'opacity-90' : 'opacity-45'
                    }`}
                  />
                </motion.div>
              );
            })}
          </div>

          {/* Desktop / Tablet Navigation Arrows */}
          {count > 1 && (
            <>
              <button
                type="button"
                onClick={() => stepFocus(-1)}
                aria-label="Previous bag on rail"
                className="hidden sm:flex absolute left-4 lg:left-8 top-1/2 -translate-y-1/2 z-40 w-10 h-10 bg-white/88 backdrop-blur-sm border border-[#CBD5E1] text-[#080808] items-center justify-center hover:bg-white hover:border-[#173B63] transition-colors cursor-pointer shadow-sm"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button
                type="button"
                onClick={() => stepFocus(1)}
                aria-label="Next bag on rail"
                className="hidden sm:flex absolute right-4 lg:right-8 top-1/2 -translate-y-1/2 z-40 w-10 h-10 bg-white/88 backdrop-blur-sm border border-[#CBD5E1] text-[#080808] items-center justify-center hover:bg-white hover:border-[#173B63] transition-colors cursor-pointer shadow-sm"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </>
          )}
        </motion.div>

        {/* Bottom Interactive Editorial Bar (matches video reference) */}
        <motion.div
          initial={reduced ? undefined : { opacity: 0, y: 16, filter: 'blur(3px)' }}
          animate={reduced ? undefined : { opacity: 1, y: 0, filter: 'blur(0px)' }}
          transition={{ duration: 0.72, delay: 0.25, ease: OBSIDIAN_EASE }}
          className="w-full max-w-7xl mx-auto px-4 sm:px-6 pt-4 sm:pt-6 border-t border-[#080808]/10 flex flex-col sm:flex-row sm:items-end justify-between gap-4"
        >
          <div className="min-w-0">
            <AnimatePresence mode="wait">
              {focusedProduct && hasInteracted ? (
                <motion.div
                  key={focusedProduct.id}
                  initial={reduced ? undefined : { opacity: 0, y: 8, filter: 'blur(3px)' }}
                  animate={reduced ? undefined : { opacity: 1, y: 0, filter: 'blur(0px)' }}
                  exit={reduced ? undefined : { opacity: 0, y: -6, filter: 'blur(2px)' }}
                  transition={{ duration: 0.28, ease: OBSIDIAN_EASE }}
                >
                  <p className="font-display text-sm sm:text-base font-bold text-[#080808] truncate">
                    {focusedProduct.name}
                  </p>
                  <div className="mt-0.5 flex flex-wrap items-center gap-2 text-xs text-[#4B5563]">
                    <span className="font-semibold text-[#173B63] tabular-nums">
                      {formatMoney(getEffectivePrice(focusedProduct), settings.currency)}
                    </span>
                    <span aria-hidden="true">·</span>
                    <button
                      type="button"
                      onClick={() => onInspectProduct(focusedProduct)}
                      className="underline underline-offset-4 hover:text-[#173B63] cursor-pointer"
                    >
                      Tap again to look closer
                    </button>
                  </div>
                </motion.div>
              ) : (
                <motion.p
                  key="hint"
                  initial={reduced ? undefined : { opacity: 0, y: 6 }}
                  animate={reduced ? undefined : { opacity: 1, y: 0 }}
                  exit={reduced ? undefined : { opacity: 0, y: -6 }}
                  transition={{ duration: 0.24 }}
                  className="text-xs sm:text-sm text-[#4B5563] max-w-xs leading-relaxed"
                >
                  Tap a bag to turn it forward · tap again to look closer.
                </motion.p>
              )}
            </AnimatePresence>
          </div>

          <div className="flex flex-col sm:items-end gap-2.5 shrink-0">
            <p className="hidden md:block text-xs sm:text-[13px] font-medium text-[#1E293B] text-right max-w-sm leading-snug">
              {tagline}
            </p>
            <div className="flex flex-wrap items-center gap-3">
              {focusedProduct && hasInteracted && (
                <Magnetic strength={0.2}>
                  <button
                    type="button"
                    onClick={() => onInspectProduct(focusedProduct)}
                    className="motion-sheen px-4 py-2.5 bg-[#173B63] text-white text-xs font-semibold hover:bg-[#285681] active:scale-[0.97] transition-all cursor-pointer whitespace-nowrap"
                  >
                    Inspect Bag
                  </button>
                </Magnetic>
              )}
              <Magnetic strength={0.18}>
                <button
                  type="button"
                  onClick={onShopAll}
                  className="group inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-[#080808] border-b border-[#080808] pb-0.5 hover:text-[#173B63] hover:border-[#173B63] transition-colors cursor-pointer whitespace-nowrap"
                >
                  <span>Shop the Collection</span>
                  <ArrowRight className="w-3.5 h-3.5 transition-transform duration-300 group-hover:translate-x-1" />
                </button>
              </Magnetic>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
