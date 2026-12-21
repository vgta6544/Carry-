import { useEffect, useRef, useState } from 'react';
import {
  createAuraBoutiqueHeroScene,
  type AuraCameraPreset,
  type AuraHeroController,
} from './AuraBoutiqueHeroScene';

interface AuraHero3DProps {
  preset: AuraCameraPreset;
  pointer: { x: number; y: number };
  scrollProgress: number;
  className?: string;
}

export function AuraHero3D({
  preset,
  pointer,
  scrollProgress,
  className = '',
}: AuraHero3DProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const controllerRef = useRef<AuraHeroController | null>(null);
  const [webglUnavailable, setWebglUnavailable] = useState(false);

  useEffect(() => {
    const el = mountRef.current;
    if (!el) return;

    const reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const isMobile = typeof window !== 'undefined' && window.innerWidth < 768;

    let controller: AuraHeroController | null = null;
    try {
      controller = createAuraBoutiqueHeroScene(el, { isMobile, reducedMotion });
      controllerRef.current = controller;
    } catch {
      setWebglUnavailable(true);
      return;
    }

    const observer = new ResizeObserver((entries) => {
      for (const entry of entries) {
        controller?.resize(entry.contentRect.width, entry.contentRect.height);
      }
    });
    observer.observe(el);

    return () => {
      observer.disconnect();
      controller?.dispose();
      controllerRef.current = null;
    };
  }, []);

  useEffect(() => {
    controllerRef.current?.setPreset(preset);
  }, [preset]);

  useEffect(() => {
    controllerRef.current?.setPointer(pointer.x, pointer.y);
  }, [pointer.x, pointer.y]);

  useEffect(() => {
    controllerRef.current?.setScrollProgress(scrollProgress);
  }, [scrollProgress]);

  if (webglUnavailable) {
    return (
      <div
        className={`w-full h-full aura-marble-surface flex items-center justify-center ${className}`}
        aria-hidden="true"
      >
        <div className="w-64 h-64 rounded-full bg-gradient-to-br from-[#d1b178]/35 via-[#f4eee4]/60 to-transparent blur-2xl" />
      </div>
    );
  }

  return (
    <div
      ref={mountRef}
      className={`w-full h-full aura-marble-surface ${className}`}
      aria-hidden="true"
    />
  );
}
