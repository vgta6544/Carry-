import { useEffect, useRef, useState, type ReactNode } from 'react';
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from 'framer-motion';

export const OBSIDIAN_EASE: [number, number, number, number] = [0.16, 1, 0.3, 1];
export const OBSIDIAN_SPRING = { type: 'spring' as const, stiffness: 260, damping: 24, mass: 0.85 };

export function useIsFinePointer(): boolean {
  const [fine, setFine] = useState(false);
  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(pointer: fine)');
    const sync = () => setFine(mq.matches);
    sync();
    mq.addEventListener?.('change', sync);
    return () => mq.removeEventListener?.('change', sync);
  }, []);
  return fine;
}

/**
 * Word-by-word masked split text reveal with zero layout shift.
 */
interface SplitTextProps {
  text: string;
  className?: string;
  as?: 'h1' | 'h2' | 'h3' | 'p' | 'span';
  delay?: number;
  stagger?: number;
  once?: boolean;
}

export function SplitText({
  text,
  className = '',
  as = 'h2',
  delay = 0,
  stagger = 0.045,
  once = false,
}: SplitTextProps) {
  const reduced = useReducedMotion();
  const words = text.split(' ');
  const Tag = motion[as];

  if (reduced) {
    const Plain = as;
    return <Plain className={className}>{text}</Plain>;
  }

  return (
    <Tag
      className={className}
      initial="hidden"
      whileInView="visible"
      viewport={{ once, amount: 0.35 }}
      variants={{
        hidden: {},
        visible: {
          transition: {
            delayChildren: delay,
            staggerChildren: stagger,
          },
        },
      }}
    >
      {words.map((word, idx) => (
        <span
          key={`${word}-${idx}`}
          className="inline-block overflow-hidden align-bottom"
        >
          <motion.span
            className="inline-block will-change-transform"
            variants={{
              hidden: {
                y: '108%',
                opacity: 0,
                filter: 'blur(4px)',
              },
              visible: {
                y: '0%',
                opacity: 1,
                filter: 'blur(0px)',
                transition: {
                  duration: 0.65,
                  ease: OBSIDIAN_EASE,
                },
              },
            }}
          >
            {word}
            {idx < words.length - 1 ? '\u00A0' : ''}
          </motion.span>
        </span>
      ))}
    </Tag>
  );
}

/**
 * Scroll-linked clipping mask & subtle zoom-out image reveal with vertical parallax.
 */
interface ParallaxImageFrameProps {
  children: ReactNode;
  className?: string;
  parallaxOffset?: number;
  delay?: number;
}

export function ParallaxImageFrame({
  children,
  className = '',
  parallaxOffset = 22,
  delay = 0,
}: ParallaxImageFrameProps) {
  const ref = useRef<HTMLDivElement | null>(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start end', 'end start'],
  });
  const y = useTransform(scrollYProgress, [0, 1], [-parallaxOffset, parallaxOffset]);
  const smoothY = useSpring(y, { stiffness: 160, damping: 28, mass: 0.5 });

  return (
    <motion.div
      ref={ref}
      initial={reduced ? undefined : { clipPath: 'inset(6% 0% 6% 0%)', opacity: 0.35 }}
      whileInView={reduced ? undefined : { clipPath: 'inset(0% 0% 0% 0%)', opacity: 1 }}
      viewport={{ once: false, amount: 0.2 }}
      transition={{ duration: 0.85, delay, ease: OBSIDIAN_EASE }}
      className={`relative overflow-hidden ${className}`}
    >
      <motion.div
        style={reduced ? undefined : { y: smoothY, scale: 1.07 }}
        className="w-full h-full will-change-transform"
      >
        {children}
      </motion.div>
    </motion.div>
  );
}

/**
 * Magnetic wrapper that subtly pulls interactive buttons/links toward the cursor
 * on fine-pointer desktop devices and stays neutral on touch devices.
 */
interface MagneticProps {
  children: ReactNode;
  className?: string;
  strength?: number;
}

export function Magnetic({ children, className = '', strength = 0.22 }: MagneticProps) {
  const ref = useRef<HTMLDivElement | null>(null);
  const finePointer = useIsFinePointer();
  const reduced = useReducedMotion();
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const sx = useSpring(x, { stiffness: 280, damping: 18, mass: 0.45 });
  const sy = useSpring(y, { stiffness: 280, damping: 18, mass: 0.45 });

  const enabled = finePointer && !reduced;

  const handleMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!enabled || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const dx = e.clientX - (rect.left + rect.width / 2);
    const dy = e.clientY - (rect.top + rect.height / 2);
    x.set(Math.max(-10, Math.min(10, dx * strength)));
    y.set(Math.max(-8, Math.min(8, dy * strength)));
  };

  const handleLeave = () => {
    x.set(0);
    y.set(0);
  };

  return (
    <motion.div
      ref={ref}
      style={enabled ? { x: sx, y: sy } : undefined}
      onPointerMove={handleMove}
      onPointerLeave={handleLeave}
      className={`inline-block ${className}`}
    >
      {children}
    </motion.div>
  );
}

/**
 * Subtle Obsidian scroll progress hairline at the very top of the viewport.
 */
export function ScrollProgressRail() {
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 220,
    damping: 32,
    restDelta: 0.001,
  });

  if (reduced) return null;

  return (
    <motion.div
      aria-hidden="true"
      style={{ scaleX, transformOrigin: '0% 50%' }}
      className="fixed top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-[#173B63] via-[#285681] to-[#080808] z-[70] pointer-events-none"
    />
  );
}

/**
 * Progressive section reveal container with natural scroll-up reverse.
 */
interface RevealSectionProps {
  children: ReactNode;
  className?: string;
  delay?: number;
  direction?: 'up' | 'down' | 'none';
}

export function RevealSection({
  children,
  className = '',
  delay = 0,
  direction = 'up',
}: RevealSectionProps) {
  const reduced = useReducedMotion();
  const initialY = direction === 'up' ? 28 : direction === 'down' ? -22 : 0;

  if (reduced) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: initialY, filter: 'blur(4px)' }}
      whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
      viewport={{ once: false, amount: 0.16 }}
      transition={{ duration: 0.72, delay, ease: OBSIDIAN_EASE }}
      className={className}
    >
      {children}
    </motion.div>
  );
}
