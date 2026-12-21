import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import type { Banner } from '../types/store';
import { StoreImage } from './StoreImage';

interface HeroSectionProps {
  banner: Banner;
  onCtaClick: (target: string) => void;
}

export function HeroSection({ banner, onCtaClick }: HeroSectionProps) {
  return (
    <section className="w-full bg-[#173B63] text-white overflow-hidden">
      <div className="w-full grid grid-cols-1 lg:grid-cols-12 lg:items-stretch">
        {/* Text column aligned with desktop container */}
        <div className="lg:col-span-5 px-5 sm:px-8 lg:pl-[max(2rem,calc((100vw-80rem)/2+1.5rem))] lg:pr-12 py-12 sm:py-16 lg:py-24 flex flex-col justify-center order-2 lg:order-1">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
          >
            {banner.eyebrow && (
              <p className="text-xs sm:text-[13px] font-medium text-white/75 tracking-wide">
                {banner.eyebrow}
              </p>
            )}
            <h1 className="mt-3 font-display text-[clamp(2rem,4vw,3.35rem)] font-bold leading-[1.08] tracking-[-0.025em] text-white">
              {banner.title}
            </h1>
            {banner.subtitle && (
              <p className="mt-5 text-sm sm:text-base text-white/80 leading-relaxed max-w-md">
                {banner.subtitle}
              </p>
            )}

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={() => onCtaClick(banner.ctaTarget || 'shop')}
                className="inline-flex items-center gap-2.5 px-7 py-3.5 bg-white text-[#173B63] text-sm font-semibold hover:bg-[#F5F7FA] active:scale-[0.98] transition-all cursor-pointer whitespace-nowrap"
              >
                <span>{banner.ctaLabel || 'Shop Now'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </motion.div>
        </div>

        {/* Full-bleed image column */}
        <div className="lg:col-span-7 relative min-h-[300px] sm:min-h-[420px] lg:min-h-[580px] order-1 lg:order-2 overflow-hidden bg-[#0f2947]">
          <motion.div
            initial={{ scale: 1.04, opacity: 0.9 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
            className="w-full h-full"
          >
            <StoreImage
              src={banner.imageUrl}
              alt={banner.title}
              eager
              className="w-full h-full object-cover object-center lg:absolute lg:inset-0"
            />
          </motion.div>
          <div
            aria-hidden="true"
            className="hidden lg:block absolute inset-y-0 left-0 w-28 bg-gradient-to-r from-[#173B63] to-transparent pointer-events-none"
          />
        </div>
      </div>
    </section>
  );
}
