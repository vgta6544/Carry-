import { useRef } from 'react';
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from 'framer-motion';
import { Plus } from 'lucide-react';
import type { Product, StoreSettings } from '../types/store';
import {
  formatMoney,
  getDiscountPercent,
  getEffectivePrice,
} from '../utils/storeLogic';
import { OBSIDIAN_EASE, useIsFinePointer } from './MotionPrimitives';
import { StoreImage } from './StoreImage';

interface ProductCardProps {
  product: Product;
  settings: StoreSettings;
  onSelect: (product: Product) => void;
  onQuickAdd: (product: Product) => void;
  index?: number;
}

export function ProductCard({
  product,
  settings,
  onSelect,
  onQuickAdd,
  index = 0,
}: ProductCardProps) {
  const effectivePrice = getEffectivePrice(product);
  const discount = getDiscountPercent(product);
  const outOfStock = product.stock <= 0;

  const cardRef = useRef<HTMLElement | null>(null);
  const finePointer = useIsFinePointer();
  const reduced = useReducedMotion();
  const enableTilt = finePointer && !reduced;

  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const smx = useSpring(mx, { stiffness: 260, damping: 22, mass: 0.5 });
  const smy = useSpring(my, { stiffness: 260, damping: 22, mass: 0.5 });
  const rotateX = useTransform(smy, [-0.5, 0.5], [4.5, -4.5]);
  const rotateY = useTransform(smx, [-0.5, 0.5], [-4.5, 4.5]);

  const handleMove = (e: React.PointerEvent<HTMLElement>) => {
    if (!enableTilt || !cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    mx.set((e.clientX - rect.left) / rect.width - 0.5);
    my.set((e.clientY - rect.top) / rect.height - 0.5);
  };

  const handleLeave = () => {
    mx.set(0);
    my.set(0);
  };

  return (
    <motion.article
      ref={cardRef}
      onPointerMove={handleMove}
      onPointerLeave={handleLeave}
      initial={reduced ? undefined : { opacity: 0, y: 24, filter: 'blur(3px)' }}
      whileInView={reduced ? undefined : { opacity: 1, y: 0, filter: 'blur(0px)' }}
      viewport={{ once: false, amount: 0.14 }}
      transition={{
        duration: 0.65,
        delay: Math.min(index * 0.06, 0.28),
        ease: OBSIDIAN_EASE,
      }}
      whileHover={reduced ? undefined : { y: -4 }}
      style={
        enableTilt
          ? { rotateX, rotateY, transformPerspective: 900, transformStyle: 'preserve-3d' }
          : undefined
      }
      className="group flex flex-col h-full bg-white will-change-transform"
    >
      <div className="relative aspect-square w-full overflow-hidden bg-[#F5F7FA] transition-shadow duration-500 group-hover:shadow-[0_22px_40px_-18px_rgba(23,59,99,0.28)]">
        <button
          type="button"
          onClick={() => onSelect(product)}
          aria-label={`View ${product.name}`}
          className="motion-sheen block w-full h-full text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-[#173B63]"
        >
          <StoreImage
            src={product.images[0] || ''}
            alt={product.name}
            className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.06]"
          />
        </button>

        {/* Single subtle text indicator (max 1 per card, clean typography) */}
        {(outOfStock || discount > 0) && (
          <span className="absolute top-3 left-3 bg-white/92 backdrop-blur-sm px-2 py-1 text-[11px] font-semibold tracking-wide text-[#080808] tabular-nums pointer-events-none transition-transform duration-300 group-hover:translate-y-[-1px]">
            {outOfStock ? 'Sold out' : `Save ${discount}%`}
          </span>
        )}

        {/* Quick add button */}
        <button
          type="button"
          disabled={outOfStock}
          onClick={() => onQuickAdd(product)}
          aria-label={`Quick add ${product.name} to cart`}
          className="group/btn motion-sheen absolute bottom-3 right-3 h-10 px-3 sm:px-3.5 bg-[#173B63] text-white text-xs font-medium inline-flex items-center gap-1.5 shadow-sm hover:bg-[#285681] active:scale-[0.95] transition-all duration-300 disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer md:opacity-0 md:translate-y-2 md:group-hover:opacity-100 md:group-hover:translate-y-0 focus-visible:opacity-100 focus-visible:translate-y-0"
        >
          <Plus className="w-3.5 h-3.5 transition-transform duration-300 group-hover/btn:rotate-90" />
          <span className="hidden sm:inline whitespace-nowrap">Add</span>
        </button>
      </div>

      <div className="pt-3.5 pb-1 flex flex-col flex-1 transition-transform duration-300 group-hover:translate-y-[-1px]">
        <p className="text-[11px] sm:text-xs text-[#64748B] truncate">
          {product.category}
          {product.colors.length > 0 && (
            <>
              <span aria-hidden="true" className="mx-1.5">·</span>
              <span>{product.colors[0]}</span>
            </>
          )}
        </p>

        <button
          type="button"
          onClick={() => onSelect(product)}
          className="mt-1 text-left text-sm sm:text-[15px] font-semibold text-[#080808] leading-snug hover:text-[#173B63] transition-colors line-clamp-2 cursor-pointer"
        >
          {product.name}
        </button>

        <div className="mt-auto pt-2 flex items-baseline gap-2 tabular-nums">
          <span className="text-sm sm:text-[15px] font-semibold text-[#080808]">
            {formatMoney(effectivePrice, settings.currency)}
          </span>
          {discount > 0 && (
            <span className="text-xs sm:text-[13px] text-[#64748B] line-through">
              {formatMoney(product.price, settings.currency)}
            </span>
          )}
        </div>
      </div>
    </motion.article>
  );
}
