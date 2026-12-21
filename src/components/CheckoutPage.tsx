import { useState } from 'react';
import { ArrowLeft, CheckCircle2, Lock } from 'lucide-react';
import { createOrder } from '../lib/storeService';
import type {
  CartItem,
  CheckoutFormInput,
  Order,
  OrderItem,
  StoreSettings,
} from '../types/store';
import {
  calculateCartTotals,
  formatMoney,
  validateCheckoutForm,
} from '../utils/storeLogic';
import { StoreImage } from './StoreImage';

interface CheckoutPageProps {
  items: CartItem[];
  settings: StoreSettings;
  onBack: () => void;
  onOrderComplete: (order: Order) => void;
}

export function CheckoutPage({
  items,
  settings,
  onBack,
  onOrderComplete,
}: CheckoutPageProps) {
  const [form, setForm] = useState<CheckoutFormInput>({
    customerName: '',
    customerEmail: '',
    customerPhone: '',
    country: '',
    city: '',
    shippingAddress: '',
    notes: '',
    paymentMethod: 'cod',
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');

  const totals = calculateCartTotals(items, settings);

  const handleChange = (field: keyof CheckoutFormInput, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (items.length === 0) return;
    const validation = validateCheckoutForm(form);
    if (Object.keys(validation).length > 0) {
      setErrors(validation);
      return;
    }
    setSubmitting(true);
    setSubmitError('');
    try {
      const orderItems: OrderItem[] = items.map((item) => ({
        productId: item.productId,
        name: item.name,
        image: item.image,
        color: item.color,
        size: item.size,
        quantity: item.quantity,
        unitPrice: item.price,
        lineTotal: Math.round((item.price * item.quantity + Number.EPSILON) * 100) / 100,
      }));
      const order = await createOrder(form, orderItems, totals.subtotal, totals.shippingFee);
      onOrderComplete(order);
    } catch {
      setSubmitError('Unable to place your order right now. Please check your details and try again.');
    } finally {
      setSubmitting(false);
    }
  };

  if (items.length === 0) {
    return (
      <div className="max-w-2xl mx-auto px-4 sm:px-6 py-20 text-center">
        <h1 className="font-display text-2xl font-bold text-[#080808]">Your cart is empty</h1>
        <p className="mt-2 text-sm text-[#4B5563]">
          Add a bag to your cart before proceeding to checkout.
        </p>
        <button
          type="button"
          onClick={onBack}
          className="mt-6 px-6 py-3 bg-[#173B63] text-white text-sm font-semibold hover:bg-[#285681] cursor-pointer"
        >
          Return to Shop
        </button>
      </div>
    );
  }

  return (
    <div className="w-full bg-[#F5F7FA] py-8 sm:py-12 min-h-[75vh]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 text-sm text-[#4B5563] hover:text-[#173B63] transition-colors mb-6 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to shopping</span>
        </button>

        <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-[-0.02em] text-[#080808] mb-8">
          Checkout
        </h1>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Shipping Form */}
          <form
            onSubmit={handleSubmit}
            noValidate
            className="lg:col-span-7 bg-white border border-[#E5E9F0] p-5 sm:p-8 space-y-5"
          >
            <h2 className="font-display text-lg font-bold text-[#080808]">
              Contact &amp; Shipping Details
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="checkout-name" className="block text-xs font-semibold text-[#080808] mb-1.5">
                  Full Name *
                </label>
                <input
                  id="checkout-name"
                  type="text"
                  value={form.customerName}
                  onChange={(e) => handleChange('customerName', e.target.value)}
                  className="w-full px-3.5 py-2.5 border border-[#CBD5E1] text-sm focus:outline-none focus:border-[#173B63]"
                  placeholder="Alex Morgan"
                />
                {errors.customerName && (
                  <p className="mt-1 text-xs text-red-700">{errors.customerName}</p>
                )}
              </div>

              <div>
                <label htmlFor="checkout-email" className="block text-xs font-semibold text-[#080808] mb-1.5">
                  Email Address *
                </label>
                <input
                  id="checkout-email"
                  type="email"
                  value={form.customerEmail}
                  onChange={(e) => handleChange('customerEmail', e.target.value)}
                  className="w-full px-3.5 py-2.5 border border-[#CBD5E1] text-sm focus:outline-none focus:border-[#173B63]"
                  placeholder="alex@example.com"
                />
                {errors.customerEmail && (
                  <p className="mt-1 text-xs text-red-700">{errors.customerEmail}</p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="checkout-phone" className="block text-xs font-semibold text-[#080808] mb-1.5">
                  Phone Number *
                </label>
                <input
                  id="checkout-phone"
                  type="tel"
                  value={form.customerPhone}
                  onChange={(e) => handleChange('customerPhone', e.target.value)}
                  className="w-full px-3.5 py-2.5 border border-[#CBD5E1] text-sm focus:outline-none focus:border-[#173B63]"
                  placeholder="+1 555 019 2834"
                />
                {errors.customerPhone && (
                  <p className="mt-1 text-xs text-red-700">{errors.customerPhone}</p>
                )}
              </div>

              <div>
                <label htmlFor="checkout-country" className="block text-xs font-semibold text-[#080808] mb-1.5">
                  Country *
                </label>
                <input
                  id="checkout-country"
                  type="text"
                  value={form.country}
                  onChange={(e) => handleChange('country', e.target.value)}
                  className="w-full px-3.5 py-2.5 border border-[#CBD5E1] text-sm focus:outline-none focus:border-[#173B63]"
                  placeholder="United States"
                />
                {errors.country && (
                  <p className="mt-1 text-xs text-red-700">{errors.country}</p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="checkout-city" className="block text-xs font-semibold text-[#080808] mb-1.5">
                  City *
                </label>
                <input
                  id="checkout-city"
                  type="text"
                  value={form.city}
                  onChange={(e) => handleChange('city', e.target.value)}
                  className="w-full px-3.5 py-2.5 border border-[#CBD5E1] text-sm focus:outline-none focus:border-[#173B63]"
                  placeholder="New York"
                />
                {errors.city && (
                  <p className="mt-1 text-xs text-red-700">{errors.city}</p>
                )}
              </div>

              <div>
                <label htmlFor="checkout-address" className="block text-xs font-semibold text-[#080808] mb-1.5">
                  Shipping Address *
                </label>
                <input
                  id="checkout-address"
                  type="text"
                  value={form.shippingAddress}
                  onChange={(e) => handleChange('shippingAddress', e.target.value)}
                  className="w-full px-3.5 py-2.5 border border-[#CBD5E1] text-sm focus:outline-none focus:border-[#173B63]"
                  placeholder="Street address, apartment, postal code"
                />
                {errors.shippingAddress && (
                  <p className="mt-1 text-xs text-red-700">{errors.shippingAddress}</p>
                )}
              </div>
            </div>

            <div>
              <label htmlFor="checkout-notes" className="block text-xs font-semibold text-[#080808] mb-1.5">
                Order Notes (optional)
              </label>
              <textarea
                id="checkout-notes"
                rows={3}
                value={form.notes}
                onChange={(e) => handleChange('notes', e.target.value)}
                className="w-full px-3.5 py-2.5 border border-[#CBD5E1] text-sm focus:outline-none focus:border-[#173B63]"
                placeholder="Delivery instructions or gift note..."
              />
              {errors.notes && <p className="mt-1 text-xs text-red-700">{errors.notes}</p>}
            </div>

            {/* Payment Method */}
            <div className="pt-2">
              <p className="text-xs font-semibold text-[#080808] mb-2.5">Payment Method</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => handleChange('paymentMethod', 'cod')}
                  className={`p-3.5 border text-left transition-colors cursor-pointer ${
                    form.paymentMethod === 'cod'
                      ? 'border-[#173B63] bg-[#F5F7FA]'
                      : 'border-[#E5E9F0] bg-white hover:border-[#CBD5E1]'
                  }`}
                >
                  <p className="text-sm font-semibold text-[#080808]">Cash on Delivery</p>
                  <p className="text-xs text-[#64748B] mt-0.5">Pay when your bag arrives</p>
                </button>
                <button
                  type="button"
                  onClick={() => handleChange('paymentMethod', 'card_manual')}
                  className={`p-3.5 border text-left transition-colors cursor-pointer ${
                    form.paymentMethod === 'card_manual'
                      ? 'border-[#173B63] bg-[#F5F7FA]'
                      : 'border-[#E5E9F0] bg-white hover:border-[#CBD5E1]'
                  }`}
                >
                  <p className="text-sm font-semibold text-[#080808]">Pay on Arrival (Card)</p>
                  <p className="text-xs text-[#64748B] mt-0.5">Courier mobile card terminal</p>
                </button>
              </div>
            </div>

            {submitError && (
              <p className="text-xs text-red-700 bg-red-50 border border-red-200 p-3">
                {submitError}
              </p>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3.5 bg-[#173B63] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 hover:bg-[#285681] transition-colors disabled:opacity-60 cursor-pointer"
            >
              <Lock className="w-4 h-4" />
              <span>
                {submitting
                  ? 'Placing Order...'
                  : `Place Order · ${formatMoney(totals.total, settings.currency)}`}
              </span>
            </button>
          </form>

          {/* Order Summary */}
          <aside className="lg:col-span-5 bg-white border border-[#E5E9F0] p-5 sm:p-7">
            <h2 className="font-display text-lg font-bold text-[#080808] mb-5">
              Order Summary
            </h2>
            <div className="divide-y divide-[#E5E9F0]">
              {items.map((item) => (
                <div key={item.key} className="py-3 flex items-center gap-3.5">
                  <StoreImage
                    src={item.image}
                    alt={item.name}
                    className="w-16 h-16 object-cover bg-[#F5F7FA] shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-[#080808] truncate">{item.name}</p>
                    <p className="text-xs text-[#64748B]">
                      {item.color} · {item.size} · Qty {item.quantity}
                    </p>
                  </div>
                  <p className="text-sm font-semibold text-[#080808] tabular-nums shrink-0">
                    {formatMoney(item.price * item.quantity, settings.currency)}
                  </p>
                </div>
              ))}
            </div>

            <div className="mt-5 pt-4 border-t border-[#E5E9F0] space-y-2.5 text-sm">
              <div className="flex justify-between text-[#4B5563]">
                <span>Subtotal</span>
                <span className="tabular-nums">
                  {formatMoney(totals.subtotal, settings.currency)}
                </span>
              </div>
              <div className="flex justify-between text-[#4B5563]">
                <span>Shipping</span>
                <span className="tabular-nums">
                  {totals.shippingFee === 0
                    ? 'Free'
                    : formatMoney(totals.shippingFee, settings.currency)}
                </span>
              </div>
              <div className="flex justify-between text-base font-bold text-[#080808] pt-3 border-t border-[#E5E9F0]">
                <span>Total</span>
                <span className="tabular-nums">
                  {formatMoney(totals.total, settings.currency)}
                </span>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}

interface OrderConfirmedProps {
  order: Order;
  settings: StoreSettings;
  onContinue: () => void;
}

export function OrderConfirmedPage({
  order,
  settings,
  onContinue,
}: OrderConfirmedProps) {
  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 py-16 sm:py-24">
      <div className="bg-white border border-[#E5E9F0] p-6 sm:p-10 text-center">
        <CheckCircle2 className="w-12 h-12 text-[#173B63] mx-auto" strokeWidth={1.6} />
        <h1 className="mt-4 font-display text-2xl sm:text-3xl font-bold text-[#080808]">
          Order {order.orderNumber} Confirmed
        </h1>
        <p className="mt-2 text-sm text-[#4B5563] max-w-md mx-auto">
          Thank you, {order.customerName}. We have received your order and will prepare shipment to{' '}
          {order.city}, {order.country}.
        </p>

        <div className="mt-8 text-left border-t border-[#E5E9F0] pt-6 space-y-3">
          {order.items.map((item, idx) => (
            <div key={`${item.productId}-${idx}`} className="flex justify-between text-sm gap-4">
              <span className="text-[#080808]">
                {item.name} ({item.color}, {item.size}) &times; {item.quantity}
              </span>
              <span className="font-semibold tabular-nums shrink-0">
                {formatMoney(item.lineTotal, settings.currency)}
              </span>
            </div>
          ))}
          <div className="pt-3 border-t border-[#E5E9F0] flex justify-between font-bold text-[#080808] tabular-nums">
            <span>Total</span>
            <span>{formatMoney(order.total, settings.currency)}</span>
          </div>
          <p className="text-xs text-[#64748B] pt-2">
            Payment method: {order.paymentMethod === 'cod' ? 'Cash on Delivery' : 'Card on Arrival'}
          </p>
        </div>

        <button
          type="button"
          onClick={onContinue}
          className="mt-8 px-7 py-3.5 bg-[#173B63] text-white text-sm font-semibold hover:bg-[#285681] transition-colors cursor-pointer"
        >
          Continue Shopping
        </button>
      </div>
    </div>
  );
}
