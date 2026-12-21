import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { detectSoftwareGl } from './auraTextures';

interface AuraUspIcon3DProps {
  icon: 'globe' | 'diamond' | 'knot';
  hovered: boolean;
}

function buildSapphireIconMesh(
  icon: 'globe' | 'diamond' | 'knot',
  sapphireMat: THREE.MeshPhysicalMaterial,
  silverMat: THREE.MeshStandardMaterial
): THREE.Group {
  const group = new THREE.Group();

  if (icon === 'globe') {
    const core = new THREE.Mesh(
      new THREE.SphereGeometry(0.66, 24, 24),
      new THREE.MeshPhysicalMaterial({
        color: 0xe6effa,
        metalness: 0.25,
        roughness: 0.28,
        clearcoat: 0.55,
      })
    );
    group.add(core);

    const ringGeo = new THREE.TorusGeometry(0.76, 0.032, 12, 48);
    const eq = new THREE.Mesh(ringGeo, sapphireMat);
    eq.rotation.x = Math.PI / 2;
    const m1 = new THREE.Mesh(ringGeo, sapphireMat);
    const m2 = new THREE.Mesh(ringGeo, sapphireMat);
    m2.rotation.y = Math.PI / 3;
    const m3 = new THREE.Mesh(ringGeo, sapphireMat);
    m3.rotation.y = (Math.PI * 2) / 3;

    const tiltStand = new THREE.Mesh(
      new THREE.TorusGeometry(0.92, 0.038, 12, 48, Math.PI * 1.15),
      silverMat
    );
    tiltStand.rotation.z = -Math.PI * 0.48;
    group.add(eq, m1, m2, m3, tiltStand);
    group.rotation.x = 0.25;
  } else if (icon === 'diamond') {
    const crownPoints = [
      new THREE.Vector2(0.0, 0.42),
      new THREE.Vector2(0.46, 0.42),
      new THREE.Vector2(0.84, 0.14),
      new THREE.Vector2(0.0, -0.84),
    ];
    const gemGeo = new THREE.LatheGeometry(crownPoints, 8);
    gemGeo.computeVertexNormals();
    const gem = new THREE.Mesh(gemGeo, sapphireMat);
    gem.castShadow = true;

    const girdle = new THREE.Mesh(
      new THREE.TorusGeometry(0.85, 0.024, 8, 8),
      silverMat
    );
    girdle.rotation.x = Math.PI / 2;
    girdle.position.y = 0.14;
    group.add(gem, girdle);
    group.rotation.x = 0.18;
  } else {
    const knot = new THREE.Mesh(
      new THREE.TorusKnotGeometry(0.56, 0.13, 72, 16, 2, 3),
      sapphireMat
    );
    const halo = new THREE.Mesh(
      new THREE.TorusGeometry(0.92, 0.022, 10, 48),
      silverMat
    );
    halo.rotation.x = Math.PI / 2.6;
    group.add(knot, halo);
  }

  return group;
}

export function AuraUspIcon3D({ icon, hovered }: AuraUspIcon3DProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const hoveredRef = useRef(hovered);
  const visibleRef = useRef(true);
  const [fallback, setFallback] = useState(false);

  useEffect(() => {
    hoveredRef.current = hovered;
  }, [hovered]);

  useEffect(() => {
    const el = mountRef.current;
    if (!el) return;

    const isSoftwareGl = detectSoftwareGl();
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        alpha: true,
        powerPreference: 'default',
      });
    } catch {
      setFallback(true);
      return;
    }

    const size = 128;
    renderer.setSize(size, size);
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    renderer.setClearColor(0x000000, 0);
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.setAttribute('aria-hidden', 'true');
    el.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 20);
    camera.position.set(0, 0.2, 4.1);

    const pmrem = new THREE.PMREMGenerator(renderer);
    const room = new RoomEnvironment();
    const env = pmrem.fromScene(room, 0.04).texture;
    scene.environment = env;
    room.dispose();
    pmrem.dispose();

    const hemi = new THREE.HemisphereLight(0xf0f6ff, 0x3b6399, 1.05);
    const key = new THREE.DirectionalLight(0xffffff, 2.0);
    key.position.set(3, 4, 4);
    const rim = new THREE.DirectionalLight(0x8ab8eb, 1.0);
    rim.position.set(-3, 2, -2);
    scene.add(hemi, key, rim);

    const sapphireMat = new THREE.MeshPhysicalMaterial({
      color: 0x1d4f91,
      metalness: 0.78,
      roughness: 0.18,
      clearcoat: 0.65,
      clearcoatRoughness: 0.15,
    });
    const silverMat = new THREE.MeshStandardMaterial({
      color: 0xc2d4ea,
      metalness: 0.9,
      roughness: 0.22,
    });

    const meshGroup = buildSapphireIconMesh(icon, sapphireMat, silverMat);
    scene.add(meshGroup);

    const reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    let disposed = false;
    let frameId = 0;
    let last = performance.now();

    const io = new IntersectionObserver(
      (entries) => {
        visibleRef.current = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0.05 }
    );
    io.observe(el);

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (!gl || typeof gl.fenceSync !== 'function') {
        frameId = window.setTimeout(cb, 110);
        return;
      }
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) {
          if (sync) gl.deleteSync(sync);
          return;
        }
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 8);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 120);
        }
      };
      frameId = window.setTimeout(poll, 8);
    }

    const tick = () => {
      if (disposed) return;
      const now = performance.now();
      const dt = Math.min(0.05, Math.max(0.001, (now - last) / 1000));
      last = now;

      if (visibleRef.current) {
        const rotSpeed = reducedMotion ? 0 : hoveredRef.current ? 1.55 : 0.35;
        meshGroup.rotation.y += dt * rotSpeed;
        const targetScale = hoveredRef.current ? 1.1 : 1.0;
        meshGroup.scale.setScalar(
          THREE.MathUtils.damp(meshGroup.scale.x, targetScale, 5.5, dt)
        );
        renderer.render(scene, camera);
      }

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    };

    tick();

    return () => {
      disposed = true;
      io.disconnect();
      cancelAnimationFrame(frameId);
      window.clearTimeout(frameId);
      scene.traverse((obj) => {
        if ((obj as THREE.Mesh).isMesh) {
          const m = obj as THREE.Mesh;
          m.geometry?.dispose();
          if (Array.isArray(m.material)) m.material.forEach((mat) => mat.dispose());
          else m.material?.dispose();
        }
      });
      env.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === el) {
        el.removeChild(renderer.domElement);
      }
    };
  }, [icon]);

  return (
    <div
      className={`relative w-28 h-28 sm:w-32 sm:h-32 mx-auto flex items-center justify-center transition-transform duration-500 ${
        hovered ? 'scale-105' : ''
      }`}
    >
      <div
        className={`absolute inset-4 rounded-full bg-[#2a69b8]/22 blur-xl transition-opacity duration-500 ${
          hovered ? 'opacity-100' : 'opacity-35'
        }`}
        aria-hidden="true"
      />
      {!fallback ? (
        <div ref={mountRef} className="relative w-full h-full z-10" />
      ) : (
        <svg
          viewBox="0 0 64 64"
          className="relative z-10 w-20 h-20 text-[#1d4f91]"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.6"
          aria-hidden="true"
        >
          {icon === 'globe' && (
            <>
              <circle cx="32" cy="32" r="22" />
              <ellipse cx="32" cy="32" rx="10" ry="22" />
              <path d="M10 32h44M14 21h36M14 43h36" />
            </>
          )}
          {icon === 'diamond' && (
            <>
              <polygon points="32,8 52,24 32,56 12,24" />
              <path d="M12 24h40M22 24l10-16 10 16M22 24l10 32 10-32" />
            </>
          )}
          {icon === 'knot' && (
            <>
              <circle cx="25" cy="32" r="14" />
              <circle cx="39" cy="32" r="14" />
            </>
          )}
        </svg>
      )}
    </div>
  );
}
