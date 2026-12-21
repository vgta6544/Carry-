import { useRef } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import type { Product, StoreSettings } from '../types/store';
import { ProductCard } from './ProductCard';

interface ProductCarouselProps {
  title: string;
  subtitle?: string;
  products: Product[];
  settings: StoreSettings;
  onSelectProduct: (product: Product) => void;
  onQuickAdd: (product: Product) => void;
}

export function ProductCarousel({
  title,
  subtitle,
  products,
  settings,
  onSelectProduct,
  onQuickAdd,
}: ProductCarouselProps) {
  const scrollRef = useRef<HTMLDivElement>(null);

  const scrollByAmount = (direction: 'prev' | 'next') => {
    const el = scrollRef.current;
    if (!el) return;
    const delta = Math.max(260, el.clientWidth * 0.75);
    el.scrollBy({ left: direction === 'next' ? delta : -delta, behavior: 'smooth' });
  };

  if (products.length === 0) return null;

  return (
    <section className="w-full py-12 sm:py-16 border-b border-[#E5E9F0]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex items-end justify-between gap-4 mb-7 sm:mb-8">
          <div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-[-0.02em] text-[#080808]">
              {title}
            </h2>
            {subtitle && (
              <p className="mt-1.5 text-sm text-[#4B5563]">{subtitle}</p>
            )}
          </div>

          {products.length > 2 && (
            <div className="hidden sm:flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => scrollByAmount('prev')}
                aria-label="Scroll carousel left"
                className="w-10 h-10 border border-[#E5E9F0] flex items-center justify-center text-[#080808] hover:border-[#173B63] hover:text-[#173B63] transition-colors cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => scrollByAmount('next')}
                aria-label="Scroll carousel right"
                className="w-10 h-10 border border-[#E5E9F0] flex items-center justify-center text-[#080808] hover:border-[#173B63] hover:text-[#173B63] transition-colors cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>

        <div
          ref={scrollRef}
          className="flex gap-4 sm:gap-6 overflow-x-auto snap-x snap-mandatory no-scrollbar pb-2 -mx-4 px-4 sm:mx-0 sm:px-0"
        >
          {products.map((product) => (
            <div
              key={product.id}
              className="snap-start shrink-0 w-[76%] sm:w-[46%] lg:w-[31%]"
            >
              <ProductCard
                product={product}
                settings={settings}
                onSelect={onSelectProduct}
                onQuickAdd={onQuickAdd}
              />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
