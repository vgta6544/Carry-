import { useEffect, useState } from 'react';
import { motion, useMotionValue, useReducedMotion, useSpring } from 'framer-motion';
import { useIsFinePointer } from './MotionPrimitives';

type CursorMode = 'default' | 'interactive' | 'image';

/**
 * Minimal trailing custom cursor enabled strictly on fine-pointer desktop devices.
 * Automatically disables on touch screens and when prefers-reduced-motion is active.
 */
export function ObsidianCursor() {
  const finePointer = useIsFinePointer();
  const reduced = useReducedMotion();
  const [visible, setVisible] = useState(false);
  const [mode, setMode] = useState<CursorMode>('default');
  const [pressed, setPressed] = useState(false);

  const rawX = useMotionValue(-100);
  const rawY = useMotionValue(-100);
  const ringX = useSpring(rawX, { stiffness: 260, damping: 26, mass: 0.45 });
  const ringY = useSpring(rawY, { stiffness: 260, damping: 26, mass: 0.45 });

  useEffect(() => {
    if (!finePointer || reduced) return;

    const handleMove = (e: PointerEvent) => {
      rawX.set(e.clientX);
      rawY.set(e.clientY);
      if (!visible) setVisible(true);

      const target = e.target as HTMLElement | null;
      if (!target) {
        setMode('default');
        return;
      }
      if (target.closest('button, a, input, select, textarea, [role="button"]')) {
        setMode('interactive');
      } else if (target.closest('img')) {
        setMode('image');
      } else {
        setMode('default');
      }
    };

    const handleDown = () => setPressed(true);
    const handleUp = () => setPressed(false);
    const handleLeave = () => setVisible(false);

    window.addEventListener('pointermove', handleMove, { passive: true });
    window.addEventListener('pointerdown', handleDown, { passive: true });
    window.addEventListener('pointerup', handleUp, { passive: true });
    document.addEventListener('mouseleave', handleLeave);

    return () => {
      window.removeEventListener('pointermove', handleMove);
      window.removeEventListener('pointerdown', handleDown);
      window.removeEventListener('pointerup', handleUp);
      document.removeEventListener('mouseleave', handleLeave);
    };
  }, [finePointer, reduced, rawX, rawY, visible]);

  if (!finePointer || reduced || !visible) return null;

  const ringSize =
    mode === 'interactive' ? (pressed ? 34 : 44) : mode === 'image' ? 52 : pressed ? 22 : 28;

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-[90]">
      {/* Trailing ring */}
      <motion.div
        style={{
          x: ringX,
          y: ringY,
          translateX: '-50%',
          translateY: '-50%',
        }}
        animate={{
          width: ringSize,
          height: ringSize,
          opacity: mode === 'default' ? 0.42 : 0.72,
          backgroundColor:
            mode === 'image'
              ? 'rgba(23, 59, 99, 0.08)'
              : mode === 'interactive'
              ? 'rgba(23, 59, 99, 0.06)'
              : 'rgba(23, 59, 99, 0)',
          borderColor: mode === 'interactive' ? '#173B63' : '#080808',
        }}
        transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
        className="fixed top-0 left-0 rounded-full border will-change-transform flex items-center justify-center"
      />
      {/* Crisp center dot */}
      <motion.div
        style={{
          x: rawX,
          y: rawY,
          translateX: '-50%',
          translateY: '-50%',
        }}
        animate={{
          scale: pressed ? 0.65 : mode === 'interactive' ? 1.35 : 1,
          opacity: 0.9,
          backgroundColor: mode === 'interactive' ? '#173B63' : '#080808',
        }}
        transition={{ duration: 0.16 }}
        className="fixed top-0 left-0 w-1 h-1 rounded-full will-change-transform"
      />
    </div>
  );
}
