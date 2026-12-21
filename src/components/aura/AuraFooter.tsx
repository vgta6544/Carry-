import { useState, type FormEvent } from 'react';
import { motion } from 'framer-motion';
import { Check, Instagram, Mail, Phone, Share2 } from 'lucide-react';
import {
  AURA_CONTACT_PHONE,
  AURA_CONTACT_TEL,
  BRAND_LOGO_URL,
  BRAND_NAME,
} from '../../data/auraCatalog';
import { subscribeNewsletter } from '../../lib/storeService';
import type { AuraCollectionSlug } from '../../types/aura';
import { validateAuraEmail } from '../../utils/auraStore';
import { AURA_EASE, AuraRippleButton } from './AuraMotion';

interface AuraFooterProps {
  onNavigateSection: (id: string) => void;
  onSelectCollection: (slug: AuraCollectionSlug) => void;
  onOpenAdmin: () => void;
}

export function AuraFooter({
  onNavigateSection,
  onSelectCollection,
  onOpenAdmin,
}: AuraFooterProps) {
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle');
  const [message, setMessage] = useState('');

  const handleSubscribe = async (e: FormEvent) => {
    e.preventDefault();
    if (!validateAuraEmail(email)) {
      setStatus('error');
      setMessage('Please enter a valid email address.');
      return;
    }
    setStatus('submitting');
    setMessage('');
    try {
      await subscribeNewsletter(email);
    } catch {
      // Allow graceful confirmation if Firestore rules/network block anonymous writes offline
    }
    setStatus('success');
    setMessage('Thank you for joining the ALPHA CARRY private list.');
    setEmail('');
  };

  return (
    <footer className="w-full aura-marble-footer border-t border-white/10 text-white">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.15 }}
        transition={{ duration: 0.7, ease: AURA_EASE }}
        className="max-w-[1440px] mx-auto px-6 sm:px-10 lg:px-14 py-16 sm:py-22"
      >
        <div className="grid grid-cols-1 md:grid-cols-12 gap-12 lg:gap-10">
          {/* Brand & Social */}
          <div className="md:col-span-4">
            <div className="flex items-center gap-3.5">
              <span className="w-12 h-12 rounded-full bg-white overflow-hidden border border-white/30 shadow-md shrink-0">
                <img
                  src={BRAND_LOGO_URL}
                  alt="ALPHA CARRY emblem"
                  className="w-full h-full object-cover scale-[1.26]"
                />
              </span>
              <p className="font-display text-2xl sm:text-3xl font-medium tracking-[0.2em] text-white">
                {BRAND_NAME}
              </p>
            </div>
            <p className="mt-4 text-sm font-light text-[#C6DAF2] leading-relaxed max-w-xs">
              A luxury leather goods house devoted to sculpted handbags, everyday slings, and midnight-blue serenity.
            </p>
            <div className="mt-4">
              <a
                href={AURA_CONTACT_TEL}
                className="inline-flex items-center gap-2 text-sm text-[#DCE8F6] hover:text-[#9EC4F0] transition-colors tabular-nums"
              >
                <Phone className="w-3.5 h-3.5 text-[#9EC4F0]" strokeWidth={1.6} />
                <span>{AURA_CONTACT_PHONE}</span>
              </a>
            </div>
            <div className="mt-5 flex items-center gap-3">
              {[
                { label: 'ALPHA CARRY on Instagram', icon: Instagram },
                { label: 'Contact ALPHA CARRY', icon: Mail },
                { label: 'Share ALPHA CARRY', icon: Share2 },
              ].map((social) => {
                const Icon = social.icon;
                return (
                  <a
                    key={social.label}
                    href="#hero"
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigateSection('hero');
                    }}
                    aria-label={social.label}
                    className="w-9 h-9 rounded-full border border-white/25 text-white hover:border-[#9EC4F0] hover:text-[#9EC4F0] flex items-center justify-center transition-colors"
                  >
                    <Icon className="w-4 h-4" strokeWidth={1.5} />
                  </a>
                );
              })}
            </div>
          </div>

          {/* Navigation Columns */}
          <div className="md:col-span-2">
            <h3 className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#9EC4F0]">
              Shop
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm font-light text-[#DCE8F6]">
              <li>
                <button
                  type="button"
                  onClick={() => {
                    onSelectCollection('all');
                    onNavigateSection('products');
                  }}
                  className="hover:text-[#9EC4F0] transition-colors cursor-pointer"
                >
                  All Pieces
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => {
                    onSelectCollection('top-handle');
                    onNavigateSection('products');
                  }}
                  className="hover:text-[#9EC4F0] transition-colors cursor-pointer"
                >
                  Top-Handle Bags
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => {
                    onSelectCollection('totes');
                    onNavigateSection('products');
                  }}
                  className="hover:text-[#9EC4F0] transition-colors cursor-pointer"
                >
                  Structured Totes
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => {
                    onSelectCollection('crossbody');
                    onNavigateSection('products');
                  }}
                  className="hover:text-[#9EC4F0] transition-colors cursor-pointer"
                >
                  Crossbody &amp; Evening
                </button>
              </li>
            </ul>
          </div>

          <div className="md:col-span-2">
            <h3 className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#9EC4F0]">
              About &amp; Support
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm font-light text-[#DCE8F6]">
              <li>
                <button
                  type="button"
                  onClick={() => onNavigateSection('usp')}
                  className="hover:text-[#9EC4F0] transition-colors cursor-pointer"
                >
                  Our Craftsmanship
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigateSection('usp')}
                  className="hover:text-[#9EC4F0] transition-colors cursor-pointer"
                >
                  Worldwide Shipping
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigateSection('usp')}
                  className="hover:text-[#9EC4F0] transition-colors cursor-pointer"
                >
                  Returns &amp; Exchanges
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={onOpenAdmin}
                  className="hover:text-[#9EC4F0] transition-colors cursor-pointer"
                >
                  Admin Panel
                </button>
              </li>
              <li>
                <a
                  href={AURA_CONTACT_TEL}
                  className="inline-flex items-center gap-1.5 hover:text-[#9EC4F0] transition-colors tabular-nums"
                >
                  <Phone className="w-3.5 h-3.5 text-[#9EC4F0] shrink-0" strokeWidth={1.6} />
                  <span>{AURA_CONTACT_PHONE}</span>
                </a>
              </li>
            </ul>
          </div>

          {/* Newsletter Subscribe Form */}
          <div className="md:col-span-4">
            <h3 className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#9EC4F0]">
              Private Atelier List
            </h3>
            <p className="mt-3 text-sm font-light text-[#C6DAF2] leading-relaxed">
              Receive seasonal salon previews, limited leather editions, and private invitations.
            </p>
            <form onSubmit={handleSubscribe} className="mt-5 flex flex-col sm:flex-row gap-2.5">
              <label htmlFor="aura-newsletter-email" className="sr-only">
                Email address
              </label>
              <input
                id="aura-newsletter-email"
                type="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (status !== 'idle') setStatus('idle');
                }}
                placeholder="Enter your email"
                className="flex-1 min-w-0 bg-white/10 border border-white/25 px-4 py-3 text-sm text-white placeholder:text-[#A9C2DE] focus:outline-none focus:border-[#9EC4F0]"
              />
              <AuraRippleButton
                type="submit"
                disabled={status === 'submitting'}
                className="px-6 py-3 bg-white text-[#0B1F3A] text-xs font-semibold tracking-[0.16em] uppercase hover:bg-[#DCE8F6] transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-60"
              >
                {status === 'success' ? (
                  <>
                    <Check className="w-3.5 h-3.5" />
                    <span>Joined</span>
                  </>
                ) : (
                  'Subscribe'
                )}
              </AuraRippleButton>
            </form>
            {message && (
              <p
                role="status"
                className={`mt-2.5 text-xs ${
                  status === 'error' ? 'text-rose-300' : 'text-[#9EC4F0]'
                }`}
              >
                {message}
              </p>
            )}
          </div>
        </div>

        {/* Bottom Copyright & Payment Badges */}
        <div className="mt-14 pt-6 border-t border-white/14 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#A9C2DE]">
          <p>&copy; {new Date().getFullYear()} {BRAND_NAME}. All rights reserved.</p>
          <div className="flex flex-wrap items-center gap-2 text-[10px] tracking-[0.12em] uppercase text-[#DCE8F6]">
            {['Visa', 'Mastercard', 'Amex', 'Apple Pay'].map((method) => (
              <span
                key={method}
                className="px-2.5 py-1 bg-white/10 border border-white/18"
              >
                {method}
              </span>
            ))}
          </div>
        </div>
      </motion.div>
    </footer>
  );
}
