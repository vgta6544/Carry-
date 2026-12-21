import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import type { CartItem, StoreSettings } from '../types/store';
import { calculateCartTotals, formatMoney } from '../utils/storeLogic';
import { StoreImage } from './StoreImage';

interface CartDrawerProps {
  open: boolean;
  items: CartItem[];
  settings: StoreSettings;
  onClose: () => void;
  onUpdateQty: (key: string, delta: number) => void;
  onRemove: (key: string) => void;
  onCheckout: () => void;
}

export function CartDrawer({
  open,
  items,
  settings,
  onClose,
  onUpdateQty,
  onRemove,
  onCheckout,
}: CartDrawerProps) {
  const [discountOpen, setDiscountOpen] = useState(false);
  const [discountCode, setDiscountCode] = useState('');
  const [discountNote, setDiscountNote] = useState('');

  useEffect(() => {
    if (open) {
      document.body.style.overflow = 'hidden';
      const onKey = (e: KeyboardEvent) => {
        if (e.key === 'Escape') onClose();
      };
      window.addEventListener('keydown', onKey);
      return () => {
        document.body.style.overflow = '';
        window.removeEventListener('keydown', onKey);
      };
    }
    setDiscountOpen(false);
    setDiscountNote('');
    return undefined;
  }, [open, onClose]);

  const totals = calculateCartTotals(items, settings);

  return (
    <AnimatePresence>
      {open && (
        <div
          className="fixed inset-0 z-50 flex justify-end"
          role="dialog"
          aria-modal="true"
          aria-label="Shopping cart"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
            className="absolute inset-0 bg-[#080808]/45 backdrop-blur-[2px]"
          />

          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
            className="relative w-full max-w-md h-full bg-white flex flex-col shadow-2xl"
          >
            {/* Header */}
            <div className="px-5 h-16 border-b border-[#E5E9F0] flex items-center justify-between shrink-0">
              <div className="flex items-center gap-2">
                <h2 className="font-display text-base font-bold text-[#080808]">Your Cart</h2>
                <span className="text-xs text-[#64748B] tabular-nums">({totals.itemCount})</span>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close cart"
                className="p-2 -mr-2 min-w-[44px] min-h-[44px] flex items-center justify-center text-[#080808] hover:text-[#173B63] transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Free Shipping Progress */}
            {items.length > 0 && settings.freeShippingThreshold > 0 && (
              <div className="px-5 py-3 bg-[#F5F7FA] border-b border-[#E5E9F0] shrink-0">
                <p className="text-xs text-[#4B5563]">
                  {totals.remainingForFreeShipping <= 0 ? (
                    <span className="font-medium text-[#173B63]">
                      You have unlocked complimentary shipping.
                    </span>
                  ) : (
                    <>
                      Add{' '}
                      <span className="font-semibold text-[#080808] tabular-nums">
                        {formatMoney(totals.remainingForFreeShipping, settings.currency)}
                      </span>{' '}
                      more for complimentary shipping.
                    </>
                  )}
                </p>
                <div className="mt-2 h-1.5 w-full bg-[#E5E9F0] overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${totals.freeShippingProgress}%` }}
                    transition={{ duration: 0.35 }}
                    className="h-full bg-[#173B63]"
                  />
                </div>
              </div>
            )}

            {/* Cart Items */}
            <div className="flex-1 overflow-y-auto px-5 py-4 divide-y divide-[#E5E9F0]">
              {items.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center py-12">
                  <ShoppingBag className="w-10 h-10 text-[#94A3B8]" strokeWidth={1.3} />
                  <p className="mt-4 text-sm font-semibold text-[#080808]">Your cart is empty</p>
                  <p className="mt-1 text-xs text-[#64748B]">
                    Explore ARZO crossbody slings and multi-pocket shoulder bags.
                  </p>
                  <button
                    type="button"
                    onClick={onClose}
                    className="mt-6 px-6 py-2.5 bg-[#173B63] text-white text-xs font-semibold hover:bg-[#285681] transition-colors cursor-pointer"
                  >
                    Continue Shopping
                  </button>
                </div>
              ) : (
                items.map((item) => (
                  <div key={item.key} className="py-4 flex gap-4">
                    <StoreImage
                      src={item.image}
                      alt={item.name}
                      className="w-20 h-20 object-cover bg-[#F5F7FA] shrink-0"
                    />
                    <div className="flex-1 min-w-0 flex flex-col">
                      <div className="flex items-start justify-between gap-2">
                        <p className="text-sm font-semibold text-[#080808] leading-snug line-clamp-2">
                          {item.name}
                        </p>
                        <button
                          type="button"
                          onClick={() => onRemove(item.key)}
                          aria-label={`Remove ${item.name}`}
                          className="p-1 text-[#64748B] hover:text-red-700 transition-colors cursor-pointer shrink-0"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                      <p className="mt-1 text-xs text-[#64748B]">
                        {item.color}
                        <span aria-hidden="true" className="mx-1.5">·</span>
                        {item.size}
                      </p>

                      <div className="mt-auto pt-3 flex items-center justify-between gap-3">
                        <div className="inline-flex items-center border border-[#CBD5E1]">
                          <button
                            type="button"
                            onClick={() => onUpdateQty(item.key, -1)}
                            aria-label={`Decrease quantity of ${item.name}`}
                            className="w-8 h-8 flex items-center justify-center text-[#080808] hover:bg-[#F5F7FA] cursor-pointer"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <span className="w-8 text-center text-xs font-semibold tabular-nums">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            disabled={item.quantity >= item.maxStock}
                            onClick={() => onUpdateQty(item.key, 1)}
                            aria-label={`Increase quantity of ${item.name}`}
                            className="w-8 h-8 flex items-center justify-center text-[#080808] hover:bg-[#F5F7FA] disabled:opacity-40 cursor-pointer"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        <p className="text-sm font-semibold text-[#080808] tabular-nums">
                          {formatMoney(item.price * item.quantity, settings.currency)}
                        </p>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Footer Summary */}
            {items.length > 0 && (
              <div className="px-5 py-5 border-t border-[#E5E9F0] bg-white shrink-0 space-y-3">
                <div className="border-b border-[#E5E9F0] pb-3">
                  <button
                    type="button"
                    onClick={() => setDiscountOpen((v) => !v)}
                    aria-expanded={discountOpen}
                    className="w-full flex items-center justify-between text-xs font-medium text-[#4B5563] hover:text-[#080808] cursor-pointer"
                  >
                    <span>Discount</span>
                    <Plus
                      className={`w-3.5 h-3.5 transition-transform ${
                        discountOpen ? 'rotate-45' : ''
                      }`}
                    />
                  </button>
                  {discountOpen && (
                    <div className="mt-2.5 flex gap-2">
                      <input
                        type="text"
                        value={discountCode}
                        onChange={(e) => {
                          setDiscountCode(e.target.value);
                          setDiscountNote('');
                        }}
                        placeholder="Enter promo code"
                        aria-label="Discount code"
                        className="flex-1 min-w-0 px-3 py-2 border border-[#CBD5E1] text-xs focus:outline-none focus:border-[#173B63]"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setDiscountNote(
                            discountCode.trim()
                              ? 'Promo codes are verified at checkout.'
                              : 'Enter a code first.'
                          )
                        }
                        className="px-3.5 py-2 border border-[#080808] text-xs font-semibold text-[#080808] hover:bg-[#080808] hover:text-white transition-colors cursor-pointer"
                      >
                        Apply
                      </button>
                    </div>
                  )}
                  {discountNote && (
                    <p className="mt-1.5 text-[11px] text-[#64748B]">{discountNote}</p>
                  )}
                </div>

                <div className="flex items-center justify-between text-sm text-[#4B5563]">
                  <span>Estimated total</span>
                  <span className="tabular-nums text-base font-bold text-[#080808]">
                    {formatMoney(totals.total, settings.currency)} {settings.currency}
                  </span>
                </div>
                <p className="text-[11px] text-[#64748B]">
                  {totals.shippingFee === 0
                    ? 'Complimentary shipping included. Taxes calculated at checkout.'
                    : `Shipping (${formatMoney(totals.shippingFee, settings.currency)}) & taxes calculated at checkout.`}
                </p>

                <button
                  type="button"
                  onClick={onCheckout}
                  className="mt-2 w-full py-3.5 rounded-full bg-[#080808] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 hover:bg-[#173B63] active:scale-[0.99] transition-all cursor-pointer"
                >
                  <span>Check out</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            )}
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
