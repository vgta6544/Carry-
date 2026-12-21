import { useEffect, useState } from 'react';
import { motion, useReducedMotion, useScroll, useSpring } from 'framer-motion';

const CHAPTERS = [
  { id: 'chapter-rail', index: '01', label: 'COLLECTION RAIL' },
  { id: 'chapter-overture', index: '02', label: 'OVERTURE' },
  { id: 'chapter-shop', index: '03', label: 'LATEST RELEASE' },
  { id: 'chapter-collections', index: '04', label: 'COLLECTIONS' },
  { id: 'chapter-editorial', index: '05', label: 'CRAFT' },
];

/**
 * Minimal Obsidian Assembly-inspired scroll telemetry chrome:
 * - Bottom-left live chapter indicator (desktop)
 * - Right-edge vertical hairline scroll progress gauge with live 00–100 tick (desktop)
 */
export function ObsidianScrollHud() {
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll();
  const smoothScale = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 28,
    restDelta: 0.001,
  });

  const [pct, setPct] = useState(0);
  const [activeChapter, setActiveChapter] = useState(CHAPTERS[0]);

  useEffect(() => {
    const unsub = scrollYProgress.on('change', (v) => {
      setPct(Math.round(Math.max(0, Math.min(1, v)) * 100));
    });

    const onScroll = () => {
      if (window.scrollY < 160) {
        setActiveChapter(CHAPTERS[0]);
        return;
      }
      const midY = window.innerHeight * 0.45;
      let current = CHAPTERS[0];
      for (const ch of CHAPTERS) {
        const el = document.getElementById(ch.id);
        if (el) {
          const rect = el.getBoundingClientRect();
          if (rect.height > 0 && rect.top <= midY) current = ch;
        }
      }
      setActiveChapter(current);
    };

    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      unsub();
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [scrollYProgress]);

  if (reduced) return null;

  return (
    <>
      {/* Right-edge vertical hairline progress gauge */}
      <div
        aria-hidden="true"
        className="hidden lg:flex fixed right-6 top-1/2 -translate-y-1/2 z-30 flex-col items-center gap-3 pointer-events-none select-none"
      >
        <span className="text-[10px] tracking-[0.2em] text-[#64748B] tabular-nums [writing-mode:vertical-rl]">
          00
        </span>
        <div className="relative w-[1px] h-40 bg-[#080808]/14 overflow-hidden">
          <motion.div
            style={{ scaleY: smoothScale, transformOrigin: '50% 0%' }}
            className="absolute inset-0 bg-[#173B63]"
          />
        </div>
        <span className="text-[10px] tracking-[0.2em] text-[#173B63] font-semibold tabular-nums [writing-mode:vertical-rl]">
          {String(pct).padStart(2, '0')}
        </span>
      </div>

      {/* Bottom-left live chapter readout */}
      <motion.div
        aria-hidden="true"
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.4 }}
        className="hidden lg:flex fixed bottom-6 left-6 z-30 items-center gap-2.5 pointer-events-none select-none bg-white/75 backdrop-blur-sm px-3 py-1.5 border border-[#080808]/8"
      >
        <span className="text-[10px] font-bold tracking-[0.18em] text-[#173B63] tabular-nums">
          {activeChapter.index}
        </span>
        <span className="text-[10px] tracking-[0.22em] text-[#4B5563]">
          {activeChapter.label}
        </span>
      </motion.div>
    </>
  );
}
