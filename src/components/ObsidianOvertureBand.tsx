import { useRef } from 'react';
import {
  motion,
  type MotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from 'framer-motion';
import type { Product, StoreSettings } from '../types/store';
import { formatMoney, getEffectivePrice } from '../utils/storeLogic';
import { StoreImage } from './StoreImage';

interface ObsidianOvertureBandProps {
  products: Product[];
  settings: StoreSettings;
  onSelectProduct: (product: Product) => void;
}

/**
 * Obsidian Assembly-inspired sticky scroll-parting showcase:
 * Two monumental display words ("ARZO" / "Carry") sit centered on a hairline
 * and part outward as you scroll, revealing a fanned arc of floating bag cards.
 */
export function ObsidianOvertureBand({
  products,
  settings,
  onSelectProduct,
}: ObsidianOvertureBandProps) {
  const active = products.filter((p) => p.active);
  if (active.length === 0) return null;

  return (
    <OvertureInner
      products={active}
      settings={settings}
      onSelectProduct={onSelectProduct}
    />
  );
}

function OvertureInner({
  products,
  settings,
  onSelectProduct,
}: {
  products: Product[];
  settings: StoreSettings;
  onSelectProduct: (product: Product) => void;
}) {
  const containerRef = useRef<HTMLElement | null>(null);
  const reduced = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start start', 'end end'],
  });
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 150,
    damping: 26,
    mass: 0.4,
  });

  // Parting word horizontal drift
  const leftWordX = useTransform(smoothProgress, [0.05, 0.72], ['0%', '-72%']);
  const rightWordX = useTransform(smoothProgress, [0.05, 0.72], ['0%', '72%']);
  const wordsOpacity = useTransform(smoothProgress, [0.05, 0.55, 0.9], [1, 0.3, 0.14]);
  const lineScaleX = useTransform(smoothProgress, [0, 0.65], [1, 0.25]);
  const lineOpacity = useTransform(smoothProgress, [0, 0.65], [0.22, 0]);

  // Center fanned cards emerging out from behind the parted title
  const fanScale = useTransform(smoothProgress, [0.08, 0.58], [0.76, 1]);
  const fanOpacity = useTransform(smoothProgress, [0.06, 0.42], [0, 1]);
  const fanY = useTransform(smoothProgress, [0.08, 0.6], [34, 0]);
  const fanSpread = useTransform(smoothProgress, [0.1, 0.75], [0.35, 1]);

  // Subtitle fade
  const captionOpacity = useTransform(smoothProgress, [0.45, 0.8], [0, 1]);
  const captionY = useTransform(smoothProgress, [0.45, 0.8], [16, 0]);

  const fanCards = products.slice(0, 5);
  const count = fanCards.length;

  return (
    <section
      id="chapter-overture"
      ref={containerRef}
      aria-label="ARZO Editorial Overture"
      className={`relative w-full bg-[#F5F7FA] border-b border-[#E5E9F0] ${
        reduced ? 'py-20' : 'h-[190vh] sm:h-[210vh]'
      }`}
    >
      <div
        className={`${
          reduced
            ? 'relative flex flex-col items-center justify-center px-4'
            : 'sticky top-14 sm:top-16 h-[calc(100vh-3.5rem)] sm:h-[calc(100vh-4rem)] flex flex-col items-center justify-center overflow-hidden px-4'
        }`}
      >
        {/* Top corner archival coordinates */}
        <div className="absolute top-12 sm:top-14 inset-x-4 sm:inset-x-10 flex items-center justify-between text-[10px] sm:text-[11px] tracking-[0.22em] text-[#64748B] uppercase pointer-events-none select-none">
          <span>
            {String(count).padStart(2, '0')} Silhouette{count === 1 ? '' : 's'}
          </span>
          <span className="tabular-nums">Edition · ARZO</span>
        </div>

        {/* Razor-thin horizontal hairline behind parting words */}
        <motion.div
          aria-hidden="true"
          style={reduced ? undefined : { scaleX: lineScaleX, opacity: lineOpacity }}
          className="absolute left-0 right-0 top-1/2 h-[1px] bg-[#080808] origin-center pointer-events-none"
        />

        {/* Monumental Scroll-Parting Words */}
        <div className="relative z-10 flex items-center justify-center gap-3 sm:gap-6 pointer-events-none select-none">
          <motion.span
            style={reduced ? undefined : { x: leftWordX, opacity: wordsOpacity }}
            className="font-display text-[clamp(3rem,10vw,7.5rem)] font-bold tracking-[-0.04em] leading-none text-[#080808] will-change-transform"
          >
            ARZO
          </motion.span>
          <motion.span
            style={reduced ? undefined : { x: rightWordX, opacity: wordsOpacity }}
            className="font-display italic font-medium text-[clamp(3rem,10vw,7.5rem)] tracking-[-0.03em] leading-none text-[#173B63] will-change-transform"
          >
            Carry
          </motion.span>
        </div>

        {/* Fanned Arc of Floating Product Cards Emerging on Scroll */}
        <motion.div
          style={
            reduced
              ? undefined
              : { scale: fanScale, opacity: fanOpacity, y: fanY }
          }
          className={`${
            reduced ? 'mt-10' : 'absolute inset-0 flex items-center justify-center'
          } z-20 pointer-events-none`}
        >
          <div className="relative flex items-center justify-center gap-3 sm:gap-6">
            {fanCards.map((product, idx) => {
              const centerOffset = idx - (count - 1) / 2;
              const baseAngle = centerOffset * 6.5;
              const baseArcY = Math.abs(centerOffset) * 16;

              return (
                <FanCard
                  key={product.id}
                  product={product}
                  settings={settings}
                  centerOffset={centerOffset}
                  baseAngle={baseAngle}
                  baseArcY={baseArcY}
                  fanSpread={fanSpread}
                  reduced={!!reduced}
                  onSelect={onSelectProduct}
                />
              );
            })}
          </div>
        </motion.div>

        {/* Bottom Caption emerging once fanned cards open */}
        <motion.div
          style={reduced ? undefined : { opacity: captionOpacity, y: captionY }}
          className={`${
            reduced ? 'mt-10' : 'absolute bottom-8 sm:bottom-10 inset-x-4'
          } text-center pointer-events-none`}
        >
          <p className="text-xs sm:text-sm text-[#4B5563] max-w-md mx-auto leading-relaxed">
            Engineered silhouettes in structured twill &amp; canvas — tap any bag to inspect.
          </p>
        </motion.div>
      </div>
    </section>
  );
}

interface FanCardProps {
  product: Product;
  settings: StoreSettings;
  centerOffset: number;
  baseAngle: number;
  baseArcY: number;
  fanSpread: MotionValue<number>;
  reduced: boolean;
  onSelect: (product: Product) => void;
}

function FanCard({
  product,
  settings,
  centerOffset,
  baseAngle,
  baseArcY,
  fanSpread,
  reduced,
  onSelect,
}: FanCardProps) {
  const rotate = useTransform(fanSpread, (s) => centerOffset * 6.5 * s);
  const y = useTransform(fanSpread, (s) => baseArcY * s);
  const x = useTransform(fanSpread, (s) => centerOffset * 18 * s);

  return (
    <motion.button
      type="button"
      onClick={() => onSelect(product)}
      style={
        reduced
          ? { rotate: baseAngle, y: baseArcY }
          : { rotate, y, x }
      }
      whileHover={{ y: baseArcY - 12, scale: 1.05, zIndex: 40 }}
      transition={{ type: 'spring', stiffness: 260, damping: 20 }}
      aria-label={`Inspect ${product.name}`}
      className="group pointer-events-auto relative w-[142px] sm:w-[210px] lg:w-[248px] aspect-[4/4.6] bg-white shadow-[0_26px_54px_-16px_rgba(23,59,99,0.28)] overflow-hidden cursor-pointer ring-1 ring-black/6 focus-visible:outline-2 focus-visible:outline-[#173B63] will-change-transform"
    >
      <StoreImage
        src={product.images[0] || ''}
        alt={product.name}
        className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
      />
      <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#080808]/78 via-[#080808]/32 to-transparent p-3 text-left text-white opacity-95 transition-opacity">
        <p className="text-[11px] font-semibold leading-tight line-clamp-1">
          {product.name}
        </p>
        <p className="mt-0.5 text-[10px] text-white/85 tabular-nums">
          {formatMoney(getEffectivePrice(product), settings.currency)}
        </p>
      </div>
    </motion.button>
  );
}
