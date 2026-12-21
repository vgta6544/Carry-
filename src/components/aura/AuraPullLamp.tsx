import { useState } from 'react';
import { motion } from 'framer-motion';

interface AuraPullLampProps {
  isDark: boolean;
  onToggleTheme: () => void;
}

/**
 * Interactive boutique pendant lamp with a spring-animated pull cord.
 * Pulling / clicking toggles between Light Mode (Lamp ON · Day Atelier)
 * and Dark Mode (Lamp OFF · Night Salon).
 */
export function AuraPullLamp({ isDark, onToggleTheme }: AuraPullLampProps) {
  const [pulling, setPulling] = useState(false);

  const handlePull = () => {
    setPulling(true);
    onToggleTheme();
    window.setTimeout(() => setPulling(false), 420);
  };

  return (
    <div
      className="fixed top-15 sm:top-15 right-2 sm:right-4 z-30 flex flex-col items-center select-none pointer-events-none scale-90 sm:scale-95 origin-top-right"
      aria-live="polite"
    >
      <motion.div
        animate={{ rotate: pulling ? [0, 3.5, -2.5, 1, 0] : [0, 0.8, 0, -0.8, 0] }}
        transition={
          pulling
            ? { duration: 0.55, ease: 'easeOut' }
            : { duration: 6.5, repeat: Infinity, ease: 'easeInOut' }
        }
        style={{ transformOrigin: 'top center' }}
        className="flex flex-col items-center pointer-events-auto"
      >
        {/* Suspension Cord */}
        <div
          className={`w-[1.5px] h-3 sm:h-4 transition-colors duration-500 ${
            isDark ? 'bg-[#7BAEE3]/60' : 'bg-[#9EC4F0]/90'
          }`}
        />

        {/* Lamp Cap & Shade */}
        <button
          type="button"
          onClick={handlePull}
          aria-label={isDark ? 'Turn lamp on for Light Mode' : 'Turn lamp off for Dark Mode'}
          aria-pressed={!isDark}
          title={isDark ? 'Turn lamp ON (Light Mode)' : 'Turn lamp OFF (Dark Mode)'}
          className="group relative flex flex-col items-center cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#7BAEE3] rounded-full"
        >
          {/* Ambient Light Cone when Lamp is ON */}
          <span
            aria-hidden="true"
            className={`absolute top-5 left-1/2 -translate-x-1/2 w-24 sm:w-32 h-20 sm:h-28 pointer-events-none rounded-b-full transition-opacity duration-700 blur-md ${
              isDark ? 'opacity-10' : 'opacity-70'
            }`}
            style={{
              background: isDark
                ? 'radial-gradient(ellipse at top, rgba(123,174,227,0.35), transparent 72%)'
                : 'radial-gradient(ellipse at top, rgba(255,244,214,0.85), rgba(158,196,240,0.28) 45%, transparent 74%)',
            }}
          />

          {/* Silver Finial */}
          <span className="w-3 h-1.5 rounded-t-sm bg-gradient-to-r from-[#8BA8CC] via-[#EBF2FA] to-[#6B88AE] border border-white/30" />

          {/* Sculpted Bell Shade */}
          <span
            className={`relative w-10 sm:w-12 h-5 sm:h-6 rounded-t-full border transition-all duration-500 shadow-lg flex items-end justify-center overflow-hidden ${
              isDark
                ? 'bg-gradient-to-b from-[#0E2342] via-[#132E54] to-[#08162B] border-[#7BAEE3]/50 shadow-[0_8px_22px_rgba(4,12,26,0.7)]'
                : 'bg-gradient-to-b from-[#1D4F91] via-[#2A69B8] to-[#0F2A4D] border-white/45 shadow-[0_8px_24px_rgba(255,236,186,0.35)]'
            }`}
          >
            {/* Subtle specular rim reflection */}
            <span className="absolute top-1 left-2 w-2.5 h-3 rounded-full bg-white/25 blur-[1px] -rotate-12" />
            <span
              className={`w-full h-[2px] transition-colors duration-500 ${
                isDark ? 'bg-[#7BAEE3]/50' : 'bg-[#FFF3CC]'
              }`}
            />
          </span>

          {/* Glowing Bulb */}
          <span
            className={`-mt-1 w-3.5 h-3 rounded-b-full transition-all duration-500 ${
              isDark
                ? 'bg-[#2C4D78] shadow-[0_0_6px_rgba(123,174,227,0.3)]'
                : 'bg-[#FFF8DC] shadow-[0_0_16px_5px_rgba(255,239,186,0.85)]'
            }`}
          />

          {/* Spring-Animated Pull Cord & Teardrop Bead */}
          <motion.span
            animate={{ y: pulling ? 10 : 0 }}
            transition={{ type: 'spring', stiffness: 460, damping: 14 }}
            className="flex flex-col items-center mt-0.5"
          >
            <span
              className={`w-[1.5px] h-5 sm:h-6 transition-colors duration-500 ${
                isDark ? 'bg-[#9EC4F0]/55' : 'bg-[#E5EDF8]'
              }`}
            />
            <span
              className={`w-2.5 h-3 rounded-full border transition-all duration-300 group-hover:scale-125 ${
                isDark
                  ? 'bg-[#7BAEE3] border-white/50 shadow-[0_0_10px_rgba(123,174,227,0.55)]'
                  : 'bg-white border-[#1D4F91]/40 shadow-[0_2px_10px_rgba(255,240,190,0.8)]'
              }`}
            />
          </motion.span>

          {/* Quiet Hover / Mode Label */}
          <span
            className={`mt-1.5 px-2 py-0.5 text-[9px] tracking-[0.16em] uppercase font-medium rounded-full border backdrop-blur-sm transition-opacity duration-300 ${
              isDark
                ? 'bg-[#0B1F3A]/85 text-[#9EC4F0] border-[#7BAEE3]/35 opacity-90 group-hover:opacity-100'
                : 'bg-[#0B1F3A]/80 text-white border-white/25 opacity-85 group-hover:opacity-100'
            }`}
          >
            {isDark ? 'Night' : 'Day'}
          </span>
        </button>
      </motion.div>
    </div>
  );
}
