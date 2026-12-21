import * as THREE from 'three';

/**
 * Detect software WebGL rasterizers (SwiftShader, llvmpipe, WARP) from the GPU
 * renderer string — never from user-agent sniffing.
 */
export function detectSoftwareGl(): boolean {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

/**
 * Generates serene luxury Blue & White marble textures:
 * - wall/floor: deep royal midnight blue stone with cool ice-silver veins
 * - podium: crisp porcelain-white marble with soft steel-blue veining
 */
export function createMarbleTexture(
  variant: 'wall' | 'floor' | 'podium',
  maxAnisotropy: number
): THREE.CanvasTexture {
  const size = variant === 'podium' ? 512 : 1024;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    const bg = ctx.createLinearGradient(0, 0, size, size);
    if (variant === 'wall') {
      bg.addColorStop(0, '#0f284b');
      bg.addColorStop(0.5, '#13315b');
      bg.addColorStop(1, '#0b1e39');
    } else if (variant === 'floor') {
      bg.addColorStop(0, '#0c203c');
      bg.addColorStop(0.5, '#122b4f');
      bg.addColorStop(1, '#0a192f');
    } else {
      bg.addColorStop(0, '#f5f8fc');
      bg.addColorStop(0.58, '#e8f0f9');
      bg.addColorStop(1, '#d7e4f3');
    }
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, size, size);

    let seed = variant === 'wall' ? 17 : variant === 'floor' ? 43 : 89;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };

    for (let i = 0; i < 28; i++) {
      const cx = rand() * size;
      const cy = rand() * size;
      const r = size * (0.09 + rand() * 0.24);
      const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, r);
      grad.addColorStop(
        0,
        variant === 'podium'
          ? i % 2 === 0
            ? 'rgba(255,255,255,0.45)'
            : 'rgba(130,165,208,0.22)'
          : i % 2 === 0
          ? 'rgba(62,118,186,0.18)'
          : 'rgba(8,20,38,0.28)'
      );
      grad.addColorStop(1, 'rgba(15,40,75,0)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, size, size);
    }

    const drawVein = (
      color: string,
      width: number,
      alpha: number,
      offsetY: number,
      freq: number
    ) => {
      ctx.save();
      ctx.beginPath();
      ctx.strokeStyle = color;
      ctx.globalAlpha = alpha;
      ctx.lineWidth = width;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';

      let y = offsetY;
      ctx.moveTo(0, y);
      const steps = 42;
      for (let i = 1; i <= steps; i++) {
        const x = (i / steps) * size;
        y +=
          Math.sin(i * freq + seed) * (size * 0.018) +
          (rand() - 0.46) * (size * 0.032);
        ctx.lineTo(x, y);
      }
      ctx.stroke();
      ctx.restore();
    };

    const veinCount = variant === 'podium' ? 10 : 16;
    for (let v = 0; v < veinCount; v++) {
      const yStart = (v / veinCount) * size + (rand() - 0.5) * 90;
      const isHighlight = v % 4 === 0;
      if (variant === 'podium') {
        drawVein(
          isHighlight ? '#3f76b5' : '#8eaad0',
          isHighlight ? 1.4 + rand() * 1.4 : 1.8 + rand() * 4.8,
          isHighlight ? 0.24 + rand() * 0.14 : 0.16 + rand() * 0.16,
          yStart,
          0.35 + rand() * 0.45
        );
      } else {
        drawVein(
          isHighlight ? '#a9c8ec' : '#3d6ea8',
          isHighlight ? 1.2 + rand() * 1.4 : 1.8 + rand() * 5.2,
          isHighlight ? 0.18 + rand() * 0.12 : 0.14 + rand() * 0.14,
          yStart,
          0.35 + rand() * 0.45
        );
      }
    }

    // Subtle cool silver floor tile seams
    if (variant === 'floor') {
      ctx.strokeStyle = 'rgba(158, 192, 230, 0.14)';
      ctx.lineWidth = 1.5;
      const tiles = 4;
      for (let i = 1; i < tiles; i++) {
        const pos = (i / tiles) * size;
        ctx.beginPath();
        ctx.moveTo(pos, 0);
        ctx.lineTo(pos, size);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(0, pos);
        ctx.lineTo(size, pos);
        ctx.stroke();
      }
    }
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.anisotropy = Math.min(8, Math.max(1, maxAnisotropy));
  if (variant === 'floor') {
    texture.repeat.set(3, 3);
  }
  texture.needsUpdate = true;
  return texture;
}

export function createContactShadowTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(
      size / 2,
      size / 2,
      size * 0.06,
      size / 2,
      size / 2,
      size * 0.48
    );
    grad.addColorStop(0, 'rgba(3, 10, 22, 0.56)');
    grad.addColorStop(0.55, 'rgba(6, 18, 36, 0.24)');
    grad.addColorStop(1, 'rgba(6, 18, 36, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/** Soft ice-silver bokeh mote texture for floating light particles. */
export function createGoldDustTexture(): THREE.CanvasTexture {
  const size = 64;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(32, 32, 1, 32, 32, 30);
    grad.addColorStop(0, 'rgba(235, 244, 255, 0.95)');
    grad.addColorStop(0.35, 'rgba(130, 178, 232, 0.55)');
    grad.addColorStop(1, 'rgba(130, 178, 232, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}
