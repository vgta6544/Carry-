import { useState } from 'react';
import { motion } from 'framer-motion';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import type { AuraUspItem } from '../../types/aura';
import { AuraUspIcon3D } from '../three/AuraUspIcon3D';
import { AURA_EASE } from './AuraMotion';

interface AuraUspSectionProps {
  items: AuraUspItem[];
}

export function AuraUspSection({ items }: AuraUspSectionProps) {
  const [activeIndex, setActiveIndex] = useState(1);
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  const handlePrev = () =>
    setActiveIndex((prev) => (prev - 1 + items.length) % items.length);
  const handleNext = () =>
    setActiveIndex((prev) => (prev + 1) % items.length);

  return (
    <section
      id="usp"
      aria-labelledby="usp-heading"
      className="aura-theme-light-band relative w-full py-20 sm:py-28 bg-[#E3ECF7] border-y border-[#0B1F3A]/10 transition-colors duration-500"
    >
      <div className="max-w-[1360px] mx-auto px-6 sm:px-10">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.7, ease: AURA_EASE }}
          className="text-center max-w-2xl mx-auto"
        >
          <p className="aura-theme-accent text-[11px] uppercase tracking-[0.26em] text-[#1D4F91] font-medium">
            Maison Promise
          </p>
          <h2
            id="usp-heading"
            className="aura-theme-ink mt-3 font-display text-3xl sm:text-5xl font-medium tracking-[-0.01em] text-[#0B1F3A]"
          >
            Unique Selling Proposition
          </h2>
          <p className="aura-theme-muted mt-3 text-sm sm:text-base font-light text-[#3C5473]">
            Effortless global delivery, heirloom-grade leatherwork, and safeguarded luxury checkout.
          </p>
        </motion.div>

        <div className="relative mt-14 sm:mt-18 flex items-center gap-4">
          <button
            type="button"
            onClick={handlePrev}
            aria-label="Highlight previous promise"
            className="hidden md:flex w-11 h-11 rounded-full bg-[#F4F8FD] border border-[#0B1F3A]/15 text-[#0B1F3A] hover:border-[#1D4F91] hover:text-[#1D4F91] items-center justify-center shrink-0 transition-colors cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" strokeWidth={1.6} />
          </button>

          <div className="flex-1 grid grid-cols-1 md:grid-cols-3 gap-10 md:gap-8 lg:gap-12">
            {items.map((item, idx) => {
              const isHighlighted = idx === activeIndex;
              const isHovered = hoveredId === item.id;
              return (
                <motion.div
                  key={item.id}
                  initial={{ opacity: 0, scale: 0.9, y: 24 }}
                  whileInView={{ opacity: 1, scale: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.25 }}
                  transition={{
                    duration: 0.72,
                    delay: idx * 0.14,
                    ease: AURA_EASE,
                  }}
                  onMouseEnter={() => {
                    setHoveredId(item.id);
                    setActiveIndex(idx);
                  }}
                  onMouseLeave={() => setHoveredId(null)}
                  onClick={() => setActiveIndex(idx)}
                  className={`aura-theme-card group text-center px-6 py-8 border transition-all duration-500 cursor-pointer ${
                    isHighlighted
                      ? 'bg-white border-[#1D4F91]/40 aura-soft-shadow'
                      : 'bg-[#F4F8FD]/70 border-[#0B1F3A]/8 hover:bg-white hover:border-[#1D4F91]/25'
                  }`}
                >
                  <AuraUspIcon3D icon={item.icon} hovered={isHovered || isHighlighted} />
                  <h3 className="aura-theme-ink mt-4 font-sans text-xs font-semibold tracking-[0.22em] text-[#0B1F3A] uppercase">
                    {item.label}
                  </h3>
                  <p className="aura-theme-muted mt-3 text-sm font-light text-[#364D6B] leading-relaxed max-w-xs mx-auto">
                    {item.description}
                  </p>
                  <p className="aura-theme-accent mt-3 text-[11px] tracking-[0.06em] text-[#1D4F91]">
                    {item.detail}
                  </p>
                </motion.div>
              );
            })}
          </div>

          <button
            type="button"
            onClick={handleNext}
            aria-label="Highlight next promise"
            className="hidden md:flex w-11 h-11 rounded-full bg-[#F4F8FD] border border-[#0B1F3A]/15 text-[#0B1F3A] hover:border-[#1D4F91] hover:text-[#1D4F91] items-center justify-center shrink-0 transition-colors cursor-pointer"
          >
            <ChevronRight className="w-4 h-4" strokeWidth={1.6} />
          </button>
        </div>

        <div className="mt-10 flex items-center justify-center gap-2.5">
          {items.map((item, idx) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveIndex(idx)}
              aria-label={`Select ${item.label}`}
              className={`h-1.5 rounded-full transition-all duration-400 cursor-pointer ${
                idx === activeIndex
                  ? 'w-8 bg-[#1D4F91]'
                  : 'w-2 bg-[#0B1F3A]/20 hover:bg-[#0B1F3A]/40'
              }`}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
