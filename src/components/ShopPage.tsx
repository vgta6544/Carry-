import { motion } from 'framer-motion';
import { Search } from 'lucide-react';
import type { Collection, Product, ProductFilterOptions, StoreSettings } from '../types/store';
import { filterProducts } from '../utils/storeLogic';
import { OBSIDIAN_EASE, SplitText } from './MotionPrimitives';
import { ProductCard } from './ProductCard';

interface ShopPageProps {
  products: Product[];
  collections: Collection[];
  settings: StoreSettings;
  loading: boolean;
  filter: ProductFilterOptions;
  onChangeFilter: (next: ProductFilterOptions) => void;
  onSelectProduct: (product: Product) => void;
  onQuickAdd: (product: Product) => void;
}

export function ShopPage({
  products,
  collections,
  settings,
  loading,
  filter,
  onChangeFilter,
  onSelectProduct,
  onQuickAdd,
}: ShopPageProps) {
  const filtered = filterProducts(products, filter);
  const collectionNames = ['all', ...collections.map((c) => c.name)];

  return (
    <div className="w-full bg-white py-10 sm:py-14 min-h-[70vh]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-8 border-b border-[#E5E9F0]">
          <div>
            <p className="text-xs font-medium text-[#173B63] tracking-wide">ARZO Catalog</p>
            <SplitText
              as="h1"
              once
              text={
                filter.collection && filter.collection !== 'all'
                  ? filter.collection
                  : 'All Bags'
              }
              className="mt-1.5 font-display text-3xl sm:text-4xl font-bold tracking-[-0.02em] text-[#080808]"
            />
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="relative flex-1 sm:flex-none sm:w-64">
              <Search className="w-4 h-4 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={filter.query || ''}
                onChange={(e) => onChangeFilter({ ...filter, query: e.target.value })}
                placeholder="Search bags..."
                aria-label="Filter catalog by keyword"
                className="w-full pl-9 pr-3 py-2 border border-[#CBD5E1] text-sm focus:outline-none focus:border-[#173B63]"
              />
            </div>

            <select
              value={filter.sort || 'featured'}
              onChange={(e) =>
                onChangeFilter({
                  ...filter,
                  sort: e.target.value as ProductFilterOptions['sort'],
                })
              }
              aria-label="Sort products"
              className="px-3 py-2 border border-[#CBD5E1] text-sm bg-white focus:outline-none focus:border-[#173B63] cursor-pointer"
            >
              <option value="featured">Sort: Featured</option>
              <option value="newest">Sort: Newest</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
            </select>
          </div>
        </div>

        {/* Collection Filter Tabs */}
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-5">
          {collectionNames.map((name) => {
            const active =
              (filter.collection || 'all').toLowerCase() === name.toLowerCase();
            return (
              <button
                key={name}
                type="button"
                onClick={() => onChangeFilter({ ...filter, collection: name })}
                className={`relative px-4 py-2 text-xs font-semibold whitespace-nowrap shrink-0 border transition-colors cursor-pointer ${
                  active
                    ? 'border-[#173B63] text-white'
                    : 'bg-white border-[#E5E9F0] text-[#4B5563] hover:border-[#173B63] hover:text-[#080808]'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="shop-active-tab"
                    transition={{ duration: 0.3, ease: OBSIDIAN_EASE }}
                    className="absolute inset-0 bg-[#173B63] -z-0"
                  />
                )}
                <span className="relative z-10">
                  {name === 'all' ? 'All Collections' : name}
                </span>
              </button>
            );
          })}
          <span className="ml-auto text-xs text-[#64748B] whitespace-nowrap pl-4 tabular-nums">
            {filtered.length} product{filtered.length === 1 ? '' : 's'}
          </span>
        </div>

        {/* Grid */}
        {loading ? (
          <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-6 mt-2">
            {[0, 1, 2, 3].map((i) => (
              <div key={i} className="animate-pulse">
                <div className="aspect-square bg-[#F5F7FA]" />
                <div className="mt-3 h-3 w-20 bg-[#F5F7FA]" />
                <div className="mt-2 h-4 w-3/4 bg-[#F5F7FA]" />
                <div className="mt-2 h-4 w-16 bg-[#F5F7FA]" />
              </div>
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="py-20 text-center border border-[#E5E9F0] bg-[#F5F7FA] mt-4">
            <p className="text-base font-semibold text-[#080808]">No products found</p>
            <p className="mt-1 text-sm text-[#64748B]">
              Try clearing your search or selecting a different collection.
            </p>
            <button
              type="button"
              onClick={() => onChangeFilter({ query: '', collection: 'all', sort: 'featured' })}
              className="mt-5 px-5 py-2.5 bg-[#173B63] text-white text-xs font-semibold hover:bg-[#285681] cursor-pointer"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-6 mt-2">
            {filtered.map((product, idx) => (
              <ProductCard
                key={product.id}
                index={idx}
                product={product}
                settings={settings}
                onSelect={onSelectProduct}
                onQuickAdd={onQuickAdd}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
