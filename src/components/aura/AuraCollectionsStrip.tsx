import { useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import type { AuraCollection, AuraCollectionSlug } from '../../types/aura';
import { AURA_EASE } from './AuraMotion';

interface AuraCollectionsStripProps {
  collections: AuraCollection[];
  onSelectCollection: (slug: AuraCollectionSlug) => void;
}

export function AuraCollectionsStrip({
  collections,
  onSelectCollection,
}: AuraCollectionsStripProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start end', 'end start'],
  });
  const liftY = useTransform(scrollYProgress, [0, 0.5, 1], [32, 0, -24]);

  return (
    <section
      id="collections"
      ref={sectionRef}
      aria-labelledby="collections-heading"
      className="w-full py-20 sm:py-24 bg-[#0E2342] border-t border-white/10"
    >
      <div className="max-w-[1440px] mx-auto px-6 sm:px-10 lg:px-14">
        <motion.div
          style={{ y: liftY }}
          className="text-center max-w-xl mx-auto mb-12"
        >
          <p className="text-[11px] uppercase tracking-[0.26em] text-[#9EC4F0] font-medium">
            Handbag Categories
          </p>
          <h2
            id="collections-heading"
            className="mt-2 font-display text-3xl sm:text-5xl font-medium text-white"
          >
            The Collections
          </h2>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8">
          {collections.map((col, idx) => (
            <motion.button
              key={col.id}
              type="button"
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.7, delay: idx * 0.1, ease: AURA_EASE }}
              onClick={() => onSelectCollection(col.slug)}
              className={`group relative aspect-[4/3] md:aspect-[4/4] w-full overflow-hidden text-left cursor-pointer border transition-all duration-500 hover:-translate-y-1 shadow-[0_24px_54px_-28px_rgba(4,12,26,0.75)] ${
                col.image
                  ? 'bg-[#132E54] border-white/15'
                  : 'bg-[#132E54]/85 border-white/16 hover:border-[#9EC4F0]/65'
              }`}
            >
              {col.image ? (
                <>
                  <img
                    src={col.image}
                    alt={col.title}
                    loading="lazy"
                    className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                  />
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-gradient-to-t from-[#07162B]/90 via-[#0B1F3A]/35 to-transparent"
                  />
                </>
              ) : (
                <>
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-gradient-to-br from-[#193A68]/60 via-transparent to-[#09182E]/60"
                  />
                  <div
                    aria-hidden="true"
                    className="absolute top-6 right-7 font-display text-6xl font-light text-[#9EC4F0]/35 leading-none select-none"
                  >
                    0{idx + 1}
                  </div>
                </>
              )}

              <div className="absolute inset-x-0 bottom-0 p-7 text-white">
                <p className="text-[10px] tracking-[0.22em] uppercase text-[#9EC4F0]">
                  {col.itemCountLabel}
                </p>
                <h3 className="mt-1.5 font-display text-3xl font-medium text-white">
                  {col.title}
                </h3>
                <p className="mt-2 text-xs font-light leading-relaxed max-w-xs text-[#DCE8F6]">
                  {col.subtitle}
                </p>
                <span className="mt-4 inline-flex items-center gap-2 text-[11px] font-medium tracking-[0.16em] uppercase underline underline-offset-4 text-white group-hover:text-[#9EC4F0] transition-colors">
                  <span>Explore Category</span>
                  <ArrowRight className="w-3.5 h-3.5 transition-transform duration-300 group-hover:translate-x-1" />
                </span>
              </div>
            </motion.button>
          ))}
        </div>
      </div>
    </section>
  );
}
