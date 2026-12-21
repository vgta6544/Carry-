import { useState } from 'react';
import { ArrowRight, Check, RefreshCw, ShieldCheck, Truck } from 'lucide-react';
import { subscribeNewsletter } from '../lib/storeService';
import type { Collection, RouteView, StoreSettings } from '../types/store';
import { formatMoney, isValidEmail } from '../utils/storeLogic';
import { RevealSection } from './MotionPrimitives';

interface FooterProps {
  settings: StoreSettings;
  collections: Collection[];
  onNavigate: (view: RouteView, options?: { collection?: string }) => void;
}

export function Footer({ settings, collections, onNavigate }: FooterProps) {
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle');
  const [feedback, setFeedback] = useState('');

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isValidEmail(email)) {
      setStatus('error');
      setFeedback('Please enter a valid email address.');
      return;
    }
    setStatus('submitting');
    setFeedback('');
    try {
      await subscribeNewsletter(email);
      setStatus('success');
      setFeedback('Subscribed. Welcome to ARZO.');
      setEmail('');
    } catch {
      setStatus('error');
      setFeedback('Could not subscribe right now. Please try again.');
    }
  };

  return (
    <footer className="w-full bg-white border-t border-[#E5E9F0]">
      {/* Customer Benefits Strip */}
      <div className="bg-[#F5F7FA] border-b border-[#E5E9F0]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 grid grid-cols-1 sm:grid-cols-3 gap-8">
          <RevealSection delay={0}>
            <div className="flex items-start gap-3.5">
              <Truck className="w-5 h-5 text-[#173B63] shrink-0 mt-0.5" strokeWidth={1.75} />
              <div>
                <h3 className="text-sm font-semibold text-[#080808]">Fast Dispatch</h3>
                <p className="mt-1 text-xs text-[#4B5563] leading-relaxed">
                  Free shipping on orders over{' '}
                  <span className="tabular-nums">
                    {formatMoney(settings.freeShippingThreshold, settings.currency)}
                  </span>
                  . Cash on delivery available.
                </p>
              </div>
            </div>
          </RevealSection>

          <RevealSection delay={0.08}>
            <div className="flex items-start gap-3.5">
              <ShieldCheck className="w-5 h-5 text-[#173B63] shrink-0 mt-0.5" strokeWidth={1.75} />
              <div>
                <h3 className="text-sm font-semibold text-[#080808]">Built to Last</h3>
                <p className="mt-1 text-xs text-[#4B5563] leading-relaxed">
                  Reinforced seams, weather-resistant twill, and heavy-duty hardware inspected before dispatch.
                </p>
              </div>
            </div>
          </RevealSection>

          <RevealSection delay={0.16}>
            <div className="flex items-start gap-3.5">
              <RefreshCw className="w-5 h-5 text-[#173B63] shrink-0 mt-0.5" strokeWidth={1.75} />
              <div>
                <h3 className="text-sm font-semibold text-[#080808]">Easy 30-Day Returns</h3>
                <p className="mt-1 text-xs text-[#4B5563] leading-relaxed">
                  Unworn items may be exchanged or returned within 30 days of delivery.
                </p>
              </div>
            </div>
          </RevealSection>
        </div>
      </div>

      {/* Main Footer Grid */}
      <RevealSection className="max-w-7xl mx-auto px-4 sm:px-6 py-14 sm:py-16 grid grid-cols-1 md:grid-cols-12 gap-10 lg:gap-12">
        {/* Newsletter Column */}
        <div className="md:col-span-5">
          <p className="font-display text-xl font-extrabold tracking-[0.22em] text-[#080808]">
            {settings.storeName || 'ARZO'}
          </p>
          <p className="mt-3 text-sm text-[#4B5563] leading-relaxed max-w-sm">
            {settings.tagline}
          </p>

          <form onSubmit={handleSubscribe} className="mt-6 max-w-sm">
            <label htmlFor="newsletter-email" className="block text-xs font-semibold text-[#080808] mb-2">
              Join the ARZO list
            </label>
            <div className="flex items-stretch border border-[#CBD5E1] focus-within:border-[#173B63] transition-colors bg-white">
              <input
                id="newsletter-email"
                type="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (status !== 'idle') setStatus('idle');
                }}
                placeholder="you@example.com"
                className="flex-1 min-w-0 px-3.5 py-2.5 text-sm text-[#080808] placeholder:text-[#94A3B8] focus:outline-none bg-transparent"
              />
              <button
                type="submit"
                disabled={status === 'submitting'}
                aria-label="Subscribe to newsletter"
                className="motion-sheen px-4 bg-[#173B63] text-white text-xs font-medium hover:bg-[#285681] active:scale-[0.96] transition-all inline-flex items-center justify-center shrink-0 cursor-pointer disabled:opacity-60"
              >
                {status === 'success' ? (
                  <Check className="w-4 h-4" />
                ) : (
                  <ArrowRight className="w-4 h-4" />
                )}
              </button>
            </div>
            {feedback && (
              <p
                className={`mt-2 text-xs ${
                  status === 'error' ? 'text-red-700' : 'text-[#173B63]'
                }`}
              >
                {feedback}
              </p>
            )}
          </form>
        </div>

        {/* Navigation Links */}
        <div className="md:col-span-2">
          <h3 className="text-xs font-semibold text-[#080808] tracking-wide mb-4">Shop</h3>
          <ul className="space-y-2.5 text-sm text-[#4B5563]">
            <li>
              <button
                type="button"
                onClick={() => onNavigate('shop', { collection: 'all' })}
                className="hover:text-[#173B63] transition-colors cursor-pointer"
              >
                All Bags
              </button>
            </li>
            {collections.map((col) => (
              <li key={col.id}>
                <button
                  type="button"
                  onClick={() => onNavigate('shop', { collection: col.name })}
                  className="hover:text-[#173B63] transition-colors cursor-pointer"
                >
                  {col.name}
                </button>
              </li>
            ))}
          </ul>
        </div>

        <div className="md:col-span-2">
          <h3 className="text-xs font-semibold text-[#080808] tracking-wide mb-4">Company</h3>
          <ul className="space-y-2.5 text-sm text-[#4B5563]">
            <li>
              <button
                type="button"
                onClick={() => onNavigate('about')}
                className="hover:text-[#173B63] transition-colors cursor-pointer"
              >
                About ARZO
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => onNavigate('contact')}
                className="hover:text-[#173B63] transition-colors cursor-pointer"
              >
                Contact
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => onNavigate('admin')}
                className="hover:text-[#173B63] transition-colors cursor-pointer"
              >
                Admin Portal
              </button>
            </li>
          </ul>
        </div>

        <div className="md:col-span-3">
          <h3 className="text-xs font-semibold text-[#080808] tracking-wide mb-4">Support</h3>
          <p className="text-sm text-[#4B5563] break-all">{settings.supportEmail}</p>
          {settings.supportPhone && (
            <a
              href={`tel:${settings.supportPhone.replace(/[^+\d]/g, '')}`}
              className="mt-1.5 inline-block text-sm text-[#4B5563] hover:text-[#173B63] transition-colors tabular-nums"
            >
              {settings.supportPhone}
            </a>
          )}
          <p className="mt-3 text-xs text-[#64748B] leading-relaxed">
            Monday – Saturday · 9:00 AM – 6:00 PM
          </p>
        </div>
      </RevealSection>

      {/* Bottom Copyright */}
      <div className="border-t border-[#E5E9F0] py-5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-[#64748B]">
          <p>&copy; {new Date().getFullYear()} ARZO. All rights reserved.</p>
          <p>Designed for everyday carry.</p>
        </div>
      </div>
    </footer>
  );
}
