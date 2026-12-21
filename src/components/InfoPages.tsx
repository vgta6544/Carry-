import { useState } from 'react';
import { CheckCircle2, Mail, MapPin, Phone } from 'lucide-react';
import { submitContactMessage } from '../lib/storeService';
import type { Banner, ContactFormInput, RouteView, StoreSettings } from '../types/store';
import { validateContactForm } from '../utils/storeLogic';
import { StoreImage } from './StoreImage';

interface AboutPageProps {
  promoBanner: Banner;
  onNavigate: (view: RouteView) => void;
}

export function AboutPage({ promoBanner, onNavigate }: AboutPageProps) {
  return (
    <div className="w-full bg-white">
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-14 sm:py-20 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
        <div className="lg:col-span-6">
          <p className="text-xs font-medium text-[#173B63] tracking-wide">About ARZO</p>
          <h1 className="mt-3 font-display text-3xl sm:text-4xl font-bold tracking-[-0.025em] text-[#080808] leading-tight">
            Thoughtfully built carry goods without unnecessary noise.
          </h1>
          <p className="mt-5 text-sm sm:text-base text-[#4B5563] leading-relaxed">
            ARZO designs everyday sling bags and multi-pocket shoulder bags around what people actually carry—phones, wallets, keys, eyewear, and daily tools—with structured pockets, durable fabrics, and clean proportions.
          </p>
          <p className="mt-4 text-sm sm:text-base text-[#4B5563] leading-relaxed">
            Every release focuses on balanced comfort across city commutes, travel days, and weekends away, finished in our signature deep blue and understated monochrome palette.
          </p>
          <div className="mt-8 flex flex-wrap gap-4">
            <button
              type="button"
              onClick={() => onNavigate('shop')}
              className="px-6 py-3 bg-[#173B63] text-white text-sm font-semibold hover:bg-[#285681] transition-colors cursor-pointer"
            >
              Shop Collection
            </button>
            <button
              type="button"
              onClick={() => onNavigate('contact')}
              className="px-6 py-3 border border-[#E5E9F0] text-[#080808] text-sm font-semibold hover:border-[#173B63] transition-colors cursor-pointer"
            >
              Get in Touch
            </button>
          </div>
        </div>

        <div className="lg:col-span-6">
          <StoreImage
            src={promoBanner.imageUrl}
            alt="ARZO bag craftsmanship interior view"
            className="w-full aspect-square object-cover bg-[#F5F7FA]"
          />
        </div>
      </section>
    </div>
  );
}

interface ContactPageProps {
  settings: StoreSettings;
}

export function ContactPage({ settings }: ContactPageProps) {
  const [form, setForm] = useState<ContactFormInput>({
    name: '',
    email: '',
    subject: '',
    body: '',
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const validation = validateContactForm(form);
    if (Object.keys(validation).length > 0) {
      setErrors(validation);
      return;
    }
    setSubmitting(true);
    setErrorMsg('');
    try {
      await submitContactMessage(form);
      setSubmitted(true);
      setForm({ name: '', email: '', subject: '', body: '' });
    } catch {
      setErrorMsg('Unable to send your message right now. Please try again later.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="w-full bg-[#F5F7FA] py-12 sm:py-16 min-h-[70vh]">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-10">
        <div className="lg:col-span-5">
          <p className="text-xs font-medium text-[#173B63] tracking-wide">Customer Care</p>
          <h1 className="mt-2 font-display text-3xl font-bold tracking-[-0.02em] text-[#080808]">
            Contact ARZO
          </h1>
          <p className="mt-3 text-sm text-[#4B5563] leading-relaxed">
            Questions about sizing, orders, shipping, or wholesale? Send us a message and our team will reply promptly.
          </p>

          <div className="mt-8 space-y-4 text-sm text-[#080808]">
            <div className="flex items-center gap-3">
              <Mail className="w-4 h-4 text-[#173B63] shrink-0" />
              <span className="break-all">{settings.supportEmail}</span>
            </div>
            {settings.supportPhone && (
              <div className="flex items-center gap-3">
                <Phone className="w-4 h-4 text-[#173B63] shrink-0" />
                <a
                  href={`tel:${settings.supportPhone.replace(/[^+\d]/g, '')}`}
                  className="tabular-nums hover:text-[#173B63] transition-colors"
                >
                  {settings.supportPhone}
                </a>
              </div>
            )}
            <div className="flex items-center gap-3">
              <MapPin className="w-4 h-4 text-[#173B63] shrink-0" />
              <span>Worldwide shipping · Cash on delivery</span>
            </div>
          </div>
        </div>

        <div className="lg:col-span-7 bg-white border border-[#E5E9F0] p-6 sm:p-8">
          {submitted ? (
            <div className="py-10 text-center">
              <CheckCircle2 className="w-10 h-10 text-[#173B63] mx-auto" />
              <h2 className="mt-3 font-display text-xl font-bold text-[#080808]">
                Message received
              </h2>
              <p className="mt-2 text-sm text-[#4B5563]">
                Thanks for reaching out. We will get back to you shortly.
              </p>
              <button
                type="button"
                onClick={() => setSubmitted(false)}
                className="mt-6 px-5 py-2.5 border border-[#173B63] text-[#173B63] text-xs font-semibold hover:bg-[#173B63] hover:text-white transition-colors cursor-pointer"
              >
                Send another message
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} noValidate className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="contact-name" className="block text-xs font-semibold text-[#080808] mb-1.5">
                    Name *
                  </label>
                  <input
                    id="contact-name"
                    type="text"
                    value={form.name}
                    onChange={(e) => {
                      setForm({ ...form, name: e.target.value });
                      setErrors({ ...errors, name: '' });
                    }}
                    className="w-full px-3.5 py-2.5 border border-[#CBD5E1] text-sm focus:outline-none focus:border-[#173B63]"
                  />
                  {errors.name && <p className="mt-1 text-xs text-red-700">{errors.name}</p>}
                </div>
                <div>
                  <label htmlFor="contact-email" className="block text-xs font-semibold text-[#080808] mb-1.5">
                    Email *
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    value={form.email}
                    onChange={(e) => {
                      setForm({ ...form, email: e.target.value });
                      setErrors({ ...errors, email: '' });
                    }}
                    className="w-full px-3.5 py-2.5 border border-[#CBD5E1] text-sm focus:outline-none focus:border-[#173B63]"
                  />
                  {errors.email && <p className="mt-1 text-xs text-red-700">{errors.email}</p>}
                </div>
              </div>

              <div>
                <label htmlFor="contact-subject" className="block text-xs font-semibold text-[#080808] mb-1.5">
                  Subject *
                </label>
                <input
                  id="contact-subject"
                  type="text"
                  value={form.subject}
                  onChange={(e) => {
                    setForm({ ...form, subject: e.target.value });
                    setErrors({ ...errors, subject: '' });
                  }}
                  className="w-full px-3.5 py-2.5 border border-[#CBD5E1] text-sm focus:outline-none focus:border-[#173B63]"
                />
                {errors.subject && <p className="mt-1 text-xs text-red-700">{errors.subject}</p>}
              </div>

              <div>
                <label htmlFor="contact-body" className="block text-xs font-semibold text-[#080808] mb-1.5">
                  Message *
                </label>
                <textarea
                  id="contact-body"
                  rows={5}
                  value={form.body}
                  onChange={(e) => {
                    setForm({ ...form, body: e.target.value });
                    setErrors({ ...errors, body: '' });
                  }}
                  className="w-full px-3.5 py-2.5 border border-[#CBD5E1] text-sm focus:outline-none focus:border-[#173B63]"
                />
                {errors.body && <p className="mt-1 text-xs text-red-700">{errors.body}</p>}
              </div>

              {errorMsg && <p className="text-xs text-red-700">{errorMsg}</p>}

              <button
                type="submit"
                disabled={submitting}
                className="w-full sm:w-auto px-7 py-3 bg-[#173B63] text-white text-sm font-semibold hover:bg-[#285681] transition-colors disabled:opacity-60 cursor-pointer"
              >
                {submitting ? 'Sending...' : 'Send Message'}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
