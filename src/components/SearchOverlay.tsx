import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, Search, X } from 'lucide-react';
import type { Product, StoreSettings } from '../types/store';
import { filterProducts, formatMoney, getEffectivePrice } from '../utils/storeLogic';
import { StoreImage } from './StoreImage';

interface SearchOverlayProps {
  open: boolean;
  products: Product[];
  settings: StoreSettings;
  onClose: () => void;
  onSelectProduct: (product: Product) => void;
  onViewAll: (query: string) => void;
}

export function SearchOverlay({
  open,
  products,
  settings,
  onClose,
  onSelectProduct,
  onViewAll,
}: SearchOverlayProps) {
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) {
      setTimeout(() => inputRef.current?.focus(), 60);
    } else {
      setQuery('');
    }
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  const matches = filterProducts(products, { query }).slice(0, 6);

  return (
    <AnimatePresence>
      {open && (
        <div
          className="fixed inset-0 z-50 flex flex-col"
          role="dialog"
          aria-modal="true"
          aria-label="Search ARZO catalog"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-[#080808]/45 backdrop-blur-[2px]"
          />

          <motion.div
            initial={{ y: -24, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: -24, opacity: 0 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            className="relative w-full bg-white border-b border-[#E5E9F0] shadow-lg"
          >
            <div className="max-w-4xl mx-auto px-4 sm:px-6 py-5 sm:py-6">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  onViewAll(query);
                  onClose();
                }}
                className="flex items-center gap-3 border-b border-[#080808] pb-3"
              >
                <Search className="w-5 h-5 text-[#4B5563] shrink-0" />
                <input
                  ref={inputRef}
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search sling bags, shoulder bags, camo, navy..."
                  aria-label="Search products"
                  className="w-full text-base sm:text-lg text-[#080808] placeholder:text-[#94A3B8] focus:outline-none bg-transparent"
                />
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close search"
                  className="p-2 text-[#4B5563] hover:text-[#080808] transition-colors cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </form>

              <div className="mt-5 max-h-[60vh] overflow-y-auto">
                {matches.length === 0 ? (
                  <p className="py-8 text-center text-sm text-[#64748B]">
                    No products match &ldquo;{query}&rdquo;. Try searching for &ldquo;sling&rdquo; or &ldquo;shoulder&rdquo;.
                  </p>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {matches.map((product) => (
                      <button
                        key={product.id}
                        type="button"
                        onClick={() => {
                          onSelectProduct(product);
                          onClose();
                        }}
                        className="flex items-center gap-4 p-2 text-left hover:bg-[#F5F7FA] transition-colors cursor-pointer"
                      >
                        <StoreImage
                          src={product.images[0] || ''}
                          alt={product.name}
                          className="w-16 h-16 object-cover bg-[#F5F7FA] shrink-0"
                        />
                        <div className="min-w-0 flex-1">
                          <p className="text-xs text-[#64748B] truncate">{product.category}</p>
                          <p className="text-sm font-semibold text-[#080808] truncate">
                            {product.name}
                          </p>
                          <p className="text-sm text-[#173B63] font-medium tabular-nums">
                            {formatMoney(getEffectivePrice(product), settings.currency)}
                          </p>
                        </div>
                      </button>
                    ))}
                  </div>
                )}

                {matches.length > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      onViewAll(query);
                      onClose();
                    }}
                    className="mt-5 inline-flex items-center gap-2 text-sm font-medium text-[#173B63] hover:text-[#285681] cursor-pointer"
                  >
                    <span>View all results in Shop</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
