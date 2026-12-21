import {
  useEffect,
  useRef,
  useState,
  type MouseEvent,
  type ReactNode,
} from 'react';
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
} from 'framer-motion';
import { BRAND_LOGO_URL, BRAND_NAME } from '../../data/auraCatalog';

export const AURA_EASE = [0.22, 1, 0.36, 1] as const;

export function AuraPreloader({ onComplete }: { onComplete: () => void }) {
  const prefersReduced = useReducedMotion();
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const duration = prefersReduced ? 120 : 880;
    const timer = window.setTimeout(() => {
      setVisible(false);
      onComplete();
    }, duration);
    return () => window.clearTimeout(timer);
  }, [onComplete, prefersReduced]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="aura-preloader"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.55, ease: AURA_EASE } }}
          className="fixed inset-0 z-[90] flex flex-col items-center justify-center bg-[#0B1F3A] pointer-events-none"
          aria-hidden="true"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.55, ease: AURA_EASE }}
            className="w-16 h-16 rounded-full bg-white overflow-hidden border border-white/30 shadow-xl mb-4"
          >
            <img
              src={BRAND_LOGO_URL}
              alt="ALPHA CARRY logo"
              className="w-full h-full object-cover scale-[1.26]"
            />
          </motion.div>
          <motion.p
            initial={{ opacity: 0, y: 14, letterSpacing: '0.35em' }}
            animate={{ opacity: 1, y: 0, letterSpacing: '0.24em' }}
            transition={{ duration: 0.65, ease: AURA_EASE }}
            className="font-display text-3xl sm:text-4xl font-medium text-white pl-[0.24em] text-center"
          >
            {BRAND_NAME}
          </motion.p>
          <div className="mt-5 w-32 h-px bg-white/18 overflow-hidden">
            <motion.div
              initial={{ x: '-100%' }}
              animate={{ x: '0%' }}
              transition={{ duration: 0.72, ease: AURA_EASE }}
              className="w-full h-full bg-gradient-to-r from-[#2A69B8] via-[#9EC4F0] to-white"
            />
          </div>
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.85 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="mt-3 text-[11px] tracking-[0.26em] uppercase text-[#9EC4F0]"
          >
            Atelier &amp; Boutique
          </motion.p>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export function AuraSoftCursor() {
  const prefersReduced = useReducedMotion();
  const [enabled, setEnabled] = useState(false);
  const [hovering, setHovering] = useState(false);
  const x = useMotionValue(-100);
  const y = useMotionValue(-100);
  const smoothX = useSpring(x, { stiffness: 320, damping: 32, mass: 0.5 });
  const smoothY = useSpring(y, { stiffness: 320, damping: 32, mass: 0.5 });

  useEffect(() => {
    if (prefersReduced || typeof window === 'undefined') return;
    const mq = window.matchMedia('(pointer: fine)');
    if (!mq.matches) return;
    setEnabled(true);

    const onMove = (e: globalThis.MouseEvent) => {
      x.set(e.clientX);
      y.set(e.clientY);
      const target = e.target as HTMLElement | null;
      setHovering(Boolean(target?.closest('button, a, select, input, [role="button"]')));
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    return () => window.removeEventListener('pointermove', onMove);
  }, [prefersReduced, x, y]);

  if (!enabled) return null;

  return (
    <motion.div
      aria-hidden="true"
      className="fixed top-0 left-0 z-[80] pointer-events-none hidden lg:block"
      style={{
        x: smoothX,
        y: smoothY,
        translateX: '-50%',
        translateY: '-50%',
      }}
    >
      <motion.div
        animate={{
          width: hovering ? 46 : 26,
          height: hovering ? 46 : 26,
          borderColor: hovering ? 'rgba(42, 105, 184, 0.85)' : 'rgba(123, 174, 227, 0.55)',
          backgroundColor: hovering ? 'rgba(42, 105, 184, 0.12)' : 'rgba(255, 255, 255, 0)',
        }}
        transition={{ duration: 0.22, ease: AURA_EASE }}
        className="rounded-full border flex items-center justify-center"
      >
        <div className="w-1 h-1 rounded-full bg-[#2A69B8]" />
      </motion.div>
    </motion.div>
  );
}

interface AuraMagneticProps {
  children: ReactNode;
  className?: string;
  strength?: number;
}

export function AuraMagnetic({
  children,
  className = '',
  strength = 0.2,
}: AuraMagneticProps) {
  const prefersReduced = useReducedMotion();
  const ref = useRef<HTMLDivElement | null>(null);
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const sx = useSpring(mx, { stiffness: 260, damping: 20 });
  const sy = useSpring(my, { stiffness: 260, damping: 20 });

  const handleMove = (e: MouseEvent<HTMLDivElement>) => {
    if (prefersReduced || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const dx = e.clientX - (rect.left + rect.width / 2);
    const dy = e.clientY - (rect.top + rect.height / 2);
    mx.set(dx * strength);
    my.set(dy * strength);
  };

  const handleLeave = () => {
    mx.set(0);
    my.set(0);
  };

  return (
    <motion.div
      ref={ref}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      style={{ x: sx, y: sy }}
      className={`inline-block ${className}`}
    >
      {children}
    </motion.div>
  );
}

interface AuraRippleButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  children: ReactNode;
}

export function AuraRippleButton({
  children,
  onClick,
  className = '',
  ...rest
}: AuraRippleButtonProps) {
  const [ripple, setRipple] = useState<{ x: number; y: number; id: number } | null>(null);

  const handleClick = (e: MouseEvent<HTMLButtonElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    setRipple({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
      id: Date.now(),
    });
    window.setTimeout(() => setRipple(null), 600);
    onClick?.(e);
  };

  return (
    <button
      {...rest}
      onClick={handleClick}
      className={`aura-btn-sheen aura-ripple-click ${className}`}
    >
      {ripple && (
        <span
          key={ripple.id}
          aria-hidden="true"
          style={{ left: ripple.x, top: ripple.y }}
          className="absolute w-32 h-32 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white/30 pointer-events-none animate-ping"
        />
      )}
      <span className="relative z-10 inline-flex items-center justify-center gap-2">
        {children}
      </span>
    </button>
  );
}
