import { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { OBSIDIAN_EASE } from './MotionPrimitives';

const INTRO_SESSION_KEY = 'arzo_intro_seen_v1';

/**
 * Brief, zero-blocking dark-to-visible cinematic entrance reveal inspired by Obsidian.
 * Plays once per session (~0.95s total) and immediately skips under reduced motion.
 */
export function IntroCurtain() {
  const reduced = useReducedMotion();
  const [show, setShow] = useState(() => {
    if (typeof window === 'undefined') return false;
    try {
      return !sessionStorage.getItem(INTRO_SESSION_KEY);
    } catch {
      return false;
    }
  });

  useEffect(() => {
    if (reduced) {
      setShow(false);
      return;
    }
    if (!show) return;
    try {
      sessionStorage.setItem(INTRO_SESSION_KEY, '1');
    } catch {
      // Ignore storage errors
    }
    const timer = window.setTimeout(() => setShow(false), 920);
    return () => window.clearTimeout(timer);
  }, [show, reduced]);

  if (reduced) return null;

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          key="obsidian-intro"
          aria-hidden="true"
          initial={{ opacity: 1, clipPath: 'inset(0% 0% 0% 0%)' }}
          exit={{
            opacity: 0.98,
            clipPath: 'inset(0% 0% 100% 0%)',
            transition: { duration: 0.62, ease: OBSIDIAN_EASE },
          }}
          className="fixed inset-0 z-[100] bg-[#080808] flex items-center justify-center pointer-events-none"
        >
          {/* Subtle diagonal specular sweep */}
          <motion.div
            initial={{ x: '-120%', opacity: 0 }}
            animate={{ x: '120%', opacity: [0, 0.35, 0] }}
            transition={{ duration: 0.85, ease: OBSIDIAN_EASE }}
            className="absolute inset-y-0 w-1/2 bg-gradient-to-r from-transparent via-[#285681]/30 to-transparent skew-x-[-18deg]"
          />

          <div className="relative flex flex-col items-center">
            <div className="overflow-hidden">
              <motion.p
                initial={{ y: '100%', opacity: 0, filter: 'blur(6px)' }}
                animate={{ y: '0%', opacity: 1, filter: 'blur(0px)' }}
                transition={{ duration: 0.55, ease: OBSIDIAN_EASE }}
                className="font-display text-3xl sm:text-4xl font-extrabold tracking-[0.34em] text-white pl-[0.34em]"
              >
                ARZO
              </motion.p>
            </div>
            <motion.div
              initial={{ scaleX: 0, opacity: 0 }}
              animate={{ scaleX: 1, opacity: 1 }}
              transition={{ duration: 0.5, delay: 0.18, ease: OBSIDIAN_EASE }}
              className="mt-3 h-[1px] w-20 bg-gradient-to-r from-transparent via-white/70 to-transparent origin-center"
            />
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
