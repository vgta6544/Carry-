import { useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  ArrowRight,
  Compass,
  Images,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { AURA_EASE } from './AuraMotion';

export type AuraDoorTarget = 'products' | 'usp' | 'collections' | 'admin';

interface DoorDefinition {
  id: AuraDoorTarget;
  numeral: string;
  label: string;
  subtitle: string;
  icon: typeof Images;
  accentFrom: string;
  accentTo: string;
}

const DOORS: DoorDefinition[] = [
  {
    id: 'products',
    numeral: 'I',
    label: 'Products',
    subtitle: 'Multi-angle handbag gallery & swipeable posts',
    icon: Images,
    accentFrom: '#1D4F91',
    accentTo: '#0B1F3A',
  },
  {
    id: 'usp',
    numeral: 'II',
    label: 'Unique Theme',
    subtitle: 'Craftsmanship, shipping & atelier services',
    icon: Sparkles,
    accentFrom: '#2A69B8',
    accentTo: '#0F2C54',
  },
  {
    id: 'collections',
    numeral: 'III',
    label: 'Collections',
    subtitle: 'Top-handle, structured totes & evening edits',
    icon: Compass,
    accentFrom: '#18447D',
    accentTo: '#08182E',
  },
  {
    id: 'admin',
    numeral: 'IV',
    label: 'Admin Salon',
    subtitle: 'Manage bag posts, orders & private list',
    icon: ShieldCheck,
    accentFrom: '#133768',
    accentTo: '#071426',
  },
];

interface AuraDoorPortalSectionProps {
  onTeleport: (target: AuraDoorTarget) => void;
}

/**
 * Grand Architectural Doorways mirroring the top navigation bar.
 * Clicking any door swings open its 3D double doors, pours out glowing light,
 * zooms straight through the doorway, and teleports the user to that destination.
 */
export function AuraDoorPortalSection({ onTeleport }: AuraDoorPortalSectionProps) {
  const prefersReduced = useReducedMotion();
  const [activeDoor, setActiveDoor] = useState<DoorDefinition | null>(null);
  const [phase, setPhase] = useState<'idle' | 'opening' | 'entering'>('idle');

  const handleEnterDoor = (door: DoorDefinition) => {
    if (phase !== 'idle') return;
    if (prefersReduced) {
      onTeleport(door.id);
      return;
    }

    setActiveDoor(door);
    setPhase('opening');

    // Step 1: Doors swing wide open (0 -> 580ms)
    window.setTimeout(() => {
      setPhase('entering');
    }, 560);

    // Step 2: Teleport directly into the room as zoom peaks (1120ms)
    window.setTimeout(() => {
      onTeleport(door.id);
    }, 1080);

    // Step 3: Cleanly dismiss portal veil
    window.setTimeout(() => {
      setActiveDoor(null);
      setPhase('idle');
    }, 1360);
  };

  return (
    <>
      <section
        id="doors"
        aria-labelledby="doors-heading"
        className="aura-theme-soft-band relative w-full py-20 sm:py-26 bg-[#F0F5FB] border-b border-[#0B1F3A]/10 overflow-hidden"
      >
        {/* Subtle architectural corridor light */}
        <div
          aria-hidden="true"
          className="absolute inset-x-0 top-0 h-44 bg-gradient-to-b from-[#0B1F3A]/8 to-transparent pointer-events-none"
        />

        <div className="relative max-w-[1440px] mx-auto px-6 sm:px-10 lg:px-14">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.7, ease: AURA_EASE }}
            className="text-center max-w-2xl mx-auto mb-14"
          >
            <p className="aura-theme-accent text-[11px] uppercase tracking-[0.26em] text-[#1D4F91] font-medium">
              Grand Corridor · Click a Door to Enter
            </p>
            <h2
              id="doors-heading"
              className="aura-theme-ink mt-2.5 font-display text-3xl sm:text-5xl font-medium text-[#0B1F3A]"
            >
              Step Inside Every Room
            </h2>
            <p className="aura-theme-muted mt-3 text-sm sm:text-base font-light text-[#455B7A]">
              Choose any doorway below — the double doors swing open and teleport you straight into that wing of the boutique.
            </p>
          </motion.div>

          {/* Row of 4 Sculpted Arched Double Doors */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-7 sm:gap-8">
            {DOORS.map((door, idx) => {
              const Icon = door.icon;
              return (
                <motion.button
                  key={door.id}
                  type="button"
                  initial={{ opacity: 0, y: 26 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.65, delay: idx * 0.09, ease: AURA_EASE }}
                  onClick={() => handleEnterDoor(door)}
                  className="group relative flex flex-col items-center text-center cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4F91] pt-3"
                >
                  {/* Arched Doorway Frame */}
                  <div className="aura-door-scene relative w-full max-w-[270px] aspect-[3/4.1] rounded-t-full p-2.5 bg-gradient-to-b from-[#CADAF0] via-[#8FB3DE] to-[#0B1F3A] shadow-[0_24px_48px_-24px_rgba(11,31,58,0.45)] transition-transform duration-500 group-hover:-translate-y-1.5">
                    {/* Inner Dark Room Glow visible behind swinging doors */}
                    <div
                      className="relative w-full h-full rounded-t-full overflow-hidden flex items-center justify-center"
                      style={{
                        background:
                          'radial-gradient(circle at 50% 42%, #FFFFFF 0%, #9EC4F0 42%, #1D4F91 80%, #0B1F3A 100%)',
                      }}
                    >
                      <div className="flex flex-col items-center px-3 text-[#0B1F3A] opacity-85 group-hover:scale-105 transition-transform duration-500">
                        <Icon className="w-7 h-7 text-[#0B1F3A]" strokeWidth={1.5} />
                        <span className="mt-2 text-[10px] font-semibold uppercase tracking-[0.2em]">
                          Enter
                        </span>
                      </div>

                      {/* Left Door Leaf — peeks slightly open on hover */}
                      <div
                        style={{
                          background: `linear-gradient(155deg, ${door.accentFrom}, ${door.accentTo})`,
                          transformOrigin: 'left center',
                        }}
                        className="aura-door-leaf absolute inset-y-0 left-0 w-1/2 border-r border-white/25 transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:[transform:rotateY(-26deg)] flex flex-col justify-between p-3"
                      >
                        <span className="text-[10px] font-display text-[#9EC4F0]/80 text-left">
                          {door.numeral}
                        </span>
                        {/* Recessed panel moulding */}
                        <div className="w-full h-1/2 border border-[#9EC4F0]/25 rounded-sm my-auto" />
                        {/* Brushed-silver handle */}
                        <span
                          aria-hidden="true"
                          className="absolute right-2 top-[54%] -translate-y-1/2 w-1.5 h-7 rounded-full bg-gradient-to-b from-white via-[#B8D2EE] to-[#6E8EB4] shadow-sm"
                        />
                      </div>

                      {/* Right Door Leaf — peeks slightly open on hover */}
                      <div
                        style={{
                          background: `linear-gradient(205deg, ${door.accentFrom}, ${door.accentTo})`,
                          transformOrigin: 'right center',
                        }}
                        className="aura-door-leaf absolute inset-y-0 right-0 w-1/2 border-l border-white/25 transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:[transform:rotateY(26deg)] flex flex-col justify-between p-3"
                      >
                        <span className="text-[10px] font-display text-[#9EC4F0]/80 text-right opacity-0">
                          {door.numeral}
                        </span>
                        <div className="w-full h-1/2 border border-[#9EC4F0]/25 rounded-sm my-auto" />
                        <span
                          aria-hidden="true"
                          className="absolute left-2 top-[54%] -translate-y-1/2 w-1.5 h-7 rounded-full bg-gradient-to-b from-white via-[#B8D2EE] to-[#6E8EB4] shadow-sm"
                        />
                      </div>

                      {/* Top Crest Emblem */}
                      <span className="absolute top-3 left-1/2 -translate-x-1/2 w-7 h-7 rounded-full bg-[#0B1F3A] border border-[#9EC4F0]/60 text-[#DCE8F6] flex items-center justify-center z-10 shadow-md">
                        <Icon className="w-3.5 h-3.5" strokeWidth={1.6} />
                      </span>
                    </div>
                  </div>

                  {/* Door Floor Threshold */}
                  <div className="w-full max-w-[292px] h-2 bg-gradient-to-r from-transparent via-[#1D4F91]/40 to-transparent rounded-full mt-1" />

                  {/* Door Title & CTA */}
                  <div className="mt-4">
                    <h3 className="aura-theme-ink font-display text-2xl sm:text-[26px] font-medium text-[#0B1F3A] group-hover:text-[#1D4F91] transition-colors">
                      {door.label}
                    </h3>
                    <p className="aura-theme-muted mt-1 text-xs font-light text-[#455B7A] max-w-[230px] mx-auto">
                      {door.subtitle}
                    </p>
                    <span className="aura-theme-accent mt-2.5 inline-flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#1D4F91]">
                      <span>Open Door</span>
                      <ArrowRight className="w-3 h-3 transition-transform duration-300 group-hover:translate-x-1" />
                    </span>
                  </div>
                </motion.button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Full-Viewport 3D Door Walk-Through Teleport Portal */}
      <AnimatePresence>
        {activeDoor && (
          <motion.div
            key={`portal-${activeDoor.id}`}
            role="status"
            aria-live="polite"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="fixed inset-0 z-[85] bg-[#051020]/94 backdrop-blur-sm flex items-center justify-center overflow-hidden"
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0.95 }}
              animate={
                phase === 'entering'
                  ? { scale: 3.1, opacity: 0 }
                  : { scale: 1.06, opacity: 1 }
              }
              transition={
                phase === 'entering'
                  ? { duration: 0.56, ease: [0.4, 0, 0.2, 1] }
                  : { duration: 0.5, ease: AURA_EASE }
              }
              className="aura-door-scene relative w-[76vw] max-w-[380px] aspect-[3/4.2] rounded-t-full p-3.5 bg-gradient-to-b from-[#DCE8F6] via-[#7BAEE3] to-[#0B1F3A] shadow-[0_0_90px_rgba(123,174,227,0.45)]"
            >
              {/* Luminous Interior Room Beyond the Doors */}
              <div
                className="relative w-full h-full rounded-t-full overflow-hidden flex flex-col items-center justify-center"
                style={{
                  background:
                    'radial-gradient(circle at 50% 45%, #FFFFFF 0%, #BBD7F6 42%, #2A69B8 85%, #0B1F3A 100%)',
                }}
              >
                <motion.div
                  initial={{ opacity: 0, scale: 0.85 }}
                  animate={{ opacity: 1, scale: phase === 'entering' ? 1.15 : 1 }}
                  transition={{ duration: 0.45, delay: 0.12 }}
                  className="text-center px-6 text-[#0B1F3A]"
                >
                  <p className="text-[11px] uppercase tracking-[0.28em] font-semibold text-[#1D4F91]">
                    Entering Room {activeDoor.numeral}
                  </p>
                  <p className="mt-2 font-display text-4xl sm:text-5xl font-medium">
                    {activeDoor.label}
                  </p>
                </motion.div>

                {/* Left Swinging Double Door */}
                <motion.div
                  initial={{ rotateY: 0 }}
                  animate={{ rotateY: -102 }}
                  transition={{ duration: 0.68, ease: [0.22, 1, 0.36, 1] }}
                  style={{
                    transformOrigin: 'left center',
                    background: `linear-gradient(155deg, ${activeDoor.accentFrom}, ${activeDoor.accentTo})`,
                  }}
                  className="aura-door-leaf absolute inset-y-0 left-0 w-1/2 border-r border-white/30 flex items-center justify-center p-5"
                >
                  <div className="w-full h-3/5 border border-[#9EC4F0]/35" />
                  <span className="absolute right-3 top-[54%] -translate-y-1/2 w-2 h-10 rounded-full bg-gradient-to-b from-white via-[#B8D2EE] to-[#6E8EB4]" />
                </motion.div>

                {/* Right Swinging Double Door */}
                <motion.div
                  initial={{ rotateY: 0 }}
                  animate={{ rotateY: 102 }}
                  transition={{ duration: 0.68, ease: [0.22, 1, 0.36, 1] }}
                  style={{
                    transformOrigin: 'right center',
                    background: `linear-gradient(205deg, ${activeDoor.accentFrom}, ${activeDoor.accentTo})`,
                  }}
                  className="aura-door-leaf absolute inset-y-0 right-0 w-1/2 border-l border-white/30 flex items-center justify-center p-5"
                >
                  <div className="w-full h-3/5 border border-[#9EC4F0]/35" />
                  <span className="absolute left-3 top-[54%] -translate-y-1/2 w-2 h-10 rounded-full bg-gradient-to-b from-white via-[#B8D2EE] to-[#6E8EB4]" />
                </motion.div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
