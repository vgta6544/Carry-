import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import {
  createContactShadowTexture,
  createGoldDustTexture,
  createMarbleTexture,
  detectSoftwareGl,
} from './auraTextures';

export type AuraCameraPreset = 'atelier' | 'noir-bag' | 'champagne-bag';

export interface AuraHeroController {
  setPreset: (preset: AuraCameraPreset) => void;
  setPointer: (x: number, y: number) => void;
  setScrollProgress: (progress: number) => void;
  resize: (width: number, height: number) => void;
  dispose: () => void;
}

interface FloatingRibbon {
  mesh: THREE.Mesh;
  basePositions: Float32Array;
  baseY: number;
  baseX: number;
  baseZ: number;
  phase: number;
  speed: number;
  parallaxFactor: number;
}

interface FloatingShape {
  object: THREE.Object3D;
  baseY: number;
  phase: number;
  rotSpeedX: number;
  rotSpeedY: number;
  parallaxFactor: number;
}

// Pre-allocated scratch helpers to prevent per-frame GC
const _targetPos = new THREE.Vector3();
const _targetLook = new THREE.Vector3();
const _currentLook = new THREE.Vector3(0.38, 1.45, 0);

function createSilkAlphaTexture(): THREE.CanvasTexture {
  const w = 256;
  const h = 64;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, w, h);

    const gradX = ctx.createLinearGradient(0, 0, w, 0);
    gradX.addColorStop(0, 'rgba(255,255,255,0)');
    gradX.addColorStop(0.14, 'rgba(255,255,255,0.92)');
    gradX.addColorStop(0.86, 'rgba(255,255,255,0.92)');
    gradX.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = gradX;
    ctx.fillRect(0, 0, w, h);

    ctx.globalCompositeOperation = 'destination-in';
    const gradY = ctx.createLinearGradient(0, 0, 0, h);
    gradY.addColorStop(0, 'rgba(255,255,255,0)');
    gradY.addColorStop(0.18, 'rgba(255,255,255,1)');
    gradY.addColorStop(0.82, 'rgba(255,255,255,1)');
    gradY.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = gradY;
    ctx.fillRect(0, 0, w, h);
  }
  return new THREE.CanvasTexture(canvas);
}

/**
 * Minimalist gallery pedestal replacing clothing racks (pure marble + brushed gold).
 */
function buildGalleryPedestal(
  podiumMat: THREE.MeshStandardMaterial,
  goldMat: THREE.MeshPhysicalMaterial,
  height: number,
  radius: number
): THREE.Group {
  const group = new THREE.Group();

  const column = new THREE.Mesh(
    new THREE.CylinderGeometry(radius, radius * 1.03, height, 36),
    podiumMat
  );
  column.position.y = height / 2;
  column.castShadow = true;
  column.receiveShadow = true;

  const baseTrim = new THREE.Mesh(
    new THREE.TorusGeometry(radius * 1.04, 0.018, 12, 48),
    goldMat
  );
  baseTrim.rotation.x = Math.PI / 2;
  baseTrim.position.y = 0.025;

  const topCap = new THREE.Mesh(
    new THREE.CylinderGeometry(radius * 1.05, radius * 1.05, 0.035, 36),
    goldMat
  );
  topCap.position.y = height + 0.017;

  // Delicate architectural brass ring sculpture resting on the pedestal
  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(radius * 0.56, 0.018, 14, 48),
    goldMat
  );
  ring.position.y = height + radius * 0.62;
  ring.rotation.y = 0.35;

  const pearl = new THREE.Mesh(
    new THREE.SphereGeometry(radius * 0.24, 24, 24),
    new THREE.MeshPhysicalMaterial({
      color: 0xf4eee4,
      roughness: 0.2,
      metalness: 0.1,
      clearcoat: 0.65,
      clearcoatRoughness: 0.18,
    })
  );
  pearl.position.y = height + radius * 0.28;

  group.add(column, baseTrim, topCap, ring, pearl);
  return group;
}

/**
 * Bag 1: Sculpted Noir Calfskin Structured Top-Handle Handbag with brushed-gold hardware.
 */
function buildNoirTopHandleBag(goldMat: THREE.MeshPhysicalMaterial): THREE.Group {
  const group = new THREE.Group();

  const noirLeatherMat = new THREE.MeshPhysicalMaterial({
    color: 0x0f274a,
    roughness: 0.36,
    metalness: 0.08,
    clearcoat: 0.38,
    clearcoatRoughness: 0.3,
    sheen: 0.65,
    sheenRoughness: 0.44,
    sheenColor: new THREE.Color('#4d83c4'),
  });

  const trimLeatherMat = new THREE.MeshPhysicalMaterial({
    color: 0x0a1c36,
    roughness: 0.28,
    metalness: 0.1,
    clearcoat: 0.46,
    clearcoatRoughness: 0.24,
  });

  // Tapered trapezoid luxury silhouette built with beveled ExtrudeGeometry
  const bodyShape = new THREE.Shape();
  bodyShape.moveTo(-0.56, 0.04);
  bodyShape.lineTo(0.56, 0.04);
  bodyShape.quadraticCurveTo(0.6, 0.04, 0.58, 0.1);
  bodyShape.lineTo(0.47, 0.78);
  bodyShape.quadraticCurveTo(0.45, 0.84, 0.38, 0.84);
  bodyShape.lineTo(-0.38, 0.84);
  bodyShape.quadraticCurveTo(-0.45, 0.84, -0.47, 0.78);
  bodyShape.lineTo(-0.58, 0.1);
  bodyShape.quadraticCurveTo(-0.6, 0.04, -0.56, 0.04);

  const bodyGeo = new THREE.ExtrudeGeometry(bodyShape, {
    depth: 0.38,
    bevelEnabled: true,
    bevelThickness: 0.055,
    bevelSize: 0.045,
    bevelSegments: 5,
  });
  bodyGeo.center();
  const body = new THREE.Mesh(bodyGeo, noirLeatherMat);
  body.position.y = 0.48;
  body.castShadow = true;
  body.receiveShadow = true;
  group.add(body);

  // Subtle folded side gusset accents
  [-0.53, 0.53].forEach((gx) => {
    const gusset = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.62, 0.28), trimLeatherMat);
    gusset.position.set(gx, 0.45, 0);
    gusset.rotation.z = gx > 0 ? 0.14 : -0.14;
    group.add(gusset);
  });

  // Sculpted front flap overhanging the upper half
  const flapShape = new THREE.Shape();
  flapShape.moveTo(-0.46, 0.46);
  flapShape.lineTo(0.46, 0.46);
  flapShape.quadraticCurveTo(0.5, 0.46, 0.49, 0.52);
  flapShape.lineTo(0.44, 0.84);
  flapShape.quadraticCurveTo(0.42, 0.9, 0.36, 0.9);
  flapShape.lineTo(-0.36, 0.9);
  flapShape.quadraticCurveTo(-0.42, 0.9, -0.44, 0.84);
  flapShape.lineTo(-0.49, 0.52);
  flapShape.quadraticCurveTo(-0.5, 0.46, -0.46, 0.46);

  const flapGeo = new THREE.ExtrudeGeometry(flapShape, {
    depth: 0.06,
    bevelEnabled: true,
    bevelThickness: 0.025,
    bevelSize: 0.02,
    bevelSegments: 4,
  });
  flapGeo.center();
  const flap = new THREE.Mesh(flapGeo, trimLeatherMat);
  flap.position.set(0, 0.68, 0.235);
  flap.rotation.x = -0.05;
  flap.castShadow = true;
  group.add(flap);

  // Horizontal brushed-gold strap trim & signature turn-lock clasp
  const strapBar = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.032, 0.024), goldMat);
  strapBar.position.set(0, 0.55, 0.275);
  const claspPlate = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.12, 0.036), goldMat);
  claspPlate.position.set(0, 0.55, 0.285);
  const turnLock = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.065, 16), goldMat);
  turnLock.rotation.x = Math.PI / 2;
  turnLock.position.set(0, 0.55, 0.312);
  group.add(strapBar, claspPlate, turnLock);

  // Front top handle (smooth arched TubeGeometry) + brass D-rings
  const handleCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.28, 0.88, 0.02),
    new THREE.Vector3(-0.24, 1.24, 0.02),
    new THREE.Vector3(0, 1.32, 0.02),
    new THREE.Vector3(0.24, 1.24, 0.02),
    new THREE.Vector3(0.28, 0.88, 0.02),
  ]);
  const handle = new THREE.Mesh(new THREE.TubeGeometry(handleCurve, 28, 0.036, 14, false), trimLeatherMat);
  handle.castShadow = true;
  group.add(handle);

  [-0.28, 0.28].forEach((hx) => {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.052, 0.011, 10, 24), goldMat);
    ring.position.set(hx, 0.89, 0.02);
    ring.rotation.y = Math.PI / 2;
    const mount = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.042, 0.04, 16), goldMat);
    mount.position.set(hx, 0.86, 0.02);
    group.add(ring, mount);
  });

  // Delicate hanging brushed-gold clochette charm tag
  const tagCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.29, 0.88, 0.06),
    new THREE.Vector3(0.36, 0.72, 0.14),
    new THREE.Vector3(0.39, 0.58, 0.18),
  ]);
  const tagStrap = new THREE.Mesh(new THREE.TubeGeometry(tagCurve, 12, 0.008, 8, false), trimLeatherMat);
  const tagBody = new THREE.Mesh(new THREE.ConeGeometry(0.048, 0.12, 4), trimLeatherMat);
  tagBody.position.set(0.39, 0.54, 0.185);
  tagBody.rotation.y = Math.PI / 4;
  const tagRivet = new THREE.Mesh(new THREE.SphereGeometry(0.014, 12, 12), goldMat);
  tagRivet.position.set(0.39, 0.51, 0.215);
  group.add(tagStrap, tagBody, tagRivet);

  // Brass protective feet
  const footGeo = new THREE.CylinderGeometry(0.032, 0.038, 0.036, 14);
  [
    [-0.4, -0.14],
    [0.4, -0.14],
    [-0.4, 0.14],
    [0.4, 0.14],
  ].forEach(([fx, fz]) => {
    const foot = new THREE.Mesh(footGeo, goldMat);
    foot.position.set(fx, 0.018, fz);
    group.add(foot);
  });

  return group;
}

/**
 * Bag 2: Sculpted Champagne / Warm Camel Leather Tote Handbag with twin brass-mounted handles.
 */
function buildChampagneToteBag(goldMat: THREE.MeshPhysicalMaterial): THREE.Group {
  const group = new THREE.Group();

  const camelLeatherMat = new THREE.MeshPhysicalMaterial({
    color: 0xf1f5fa,
    roughness: 0.34,
    metalness: 0.05,
    clearcoat: 0.32,
    clearcoatRoughness: 0.3,
    sheen: 0.6,
    sheenRoughness: 0.42,
    sheenColor: new THREE.Color('#c8ddf5'),
  });

  const cognacTrimMat = new THREE.MeshPhysicalMaterial({
    color: 0x3569a8,
    roughness: 0.32,
    metalness: 0.1,
    clearcoat: 0.38,
    clearcoatRoughness: 0.26,
  });

  // Gently flared luxury atelier tote silhouette
  const bodyShape = new THREE.Shape();
  bodyShape.moveTo(-0.46, 0.04);
  bodyShape.lineTo(0.46, 0.04);
  bodyShape.quadraticCurveTo(0.52, 0.04, 0.54, 0.12);
  bodyShape.lineTo(0.62, 0.88);
  bodyShape.quadraticCurveTo(0.63, 0.94, 0.56, 0.94);
  bodyShape.lineTo(-0.56, 0.94);
  bodyShape.quadraticCurveTo(-0.63, 0.94, -0.62, 0.88);
  bodyShape.lineTo(-0.54, 0.12);
  bodyShape.quadraticCurveTo(-0.52, 0.04, -0.46, 0.04);

  const bodyGeo = new THREE.ExtrudeGeometry(bodyShape, {
    depth: 0.34,
    bevelEnabled: true,
    bevelThickness: 0.05,
    bevelSize: 0.04,
    bevelSegments: 5,
  });
  bodyGeo.center();
  const body = new THREE.Mesh(bodyGeo, camelLeatherMat);
  body.position.y = 0.52;
  body.castShadow = true;
  body.receiveShadow = true;
  group.add(body);

  // Architectural vertical belt bands on front face
  [-0.24, 0.24].forEach((bx) => {
    const band = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.86, 0.025), cognacTrimMat);
    band.position.set(bx, 0.53, 0.228);
    group.add(band);

    const buckle = new THREE.Mesh(new THREE.TorusGeometry(0.036, 0.008, 8, 20), goldMat);
    buckle.position.set(bx, 0.68, 0.242);
    group.add(buckle);
  });

  // Top gold zip/rim accent line + central brushed-gold emblem bar
  const rim = new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.02, 0.36), cognacTrimMat);
  rim.position.set(0, 0.985, 0);
  const logoBar = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.028, 0.024), goldMat);
  logoBar.position.set(0, 0.78, 0.232);
  const logoDot = new THREE.Mesh(new THREE.SphereGeometry(0.02, 16, 16), goldMat);
  logoDot.position.set(0, 0.78, 0.246);
  group.add(rim, logoBar, logoDot);

  // Twin graceful shoulder handles (front & back)
  [-0.14, 0.14].forEach((hz) => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.24, 0.94, hz),
      new THREE.Vector3(-0.23, 1.38, hz * 1.04),
      new THREE.Vector3(0, 1.48, hz * 1.04),
      new THREE.Vector3(0.23, 1.38, hz * 1.04),
      new THREE.Vector3(0.24, 0.94, hz),
    ]);
    const hMesh = new THREE.Mesh(new THREE.TubeGeometry(curve, 28, 0.028, 12, false), cognacTrimMat);
    hMesh.castShadow = true;
    group.add(hMesh);

    [-0.24, 0.24].forEach((hx) => {
      const eyelet = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.03, 16), goldMat);
      eyelet.rotation.x = Math.PI / 2;
      eyelet.position.set(hx, 0.92, hz > 0 ? hz + 0.06 : hz - 0.06);
      group.add(eyelet);
    });
  });

  // Brass bottom studs
  const footGeo = new THREE.CylinderGeometry(0.03, 0.036, 0.036, 14);
  [
    [-0.36, -0.12],
    [0.36, -0.12],
    [-0.36, 0.12],
    [0.36, 0.12],
  ].forEach(([fx, fz]) => {
    const foot = new THREE.Mesh(footGeo, goldMat);
    foot.position.set(fx, 0.018, fz);
    group.add(foot);
  });

  return group;
}

export function createAuraBoutiqueHeroScene(
  container: HTMLElement,
  options: { isMobile: boolean; reducedMotion: boolean }
): AuraHeroController {
  const isSoftwareGl = detectSoftwareGl();
  const width = Math.max(320, container.clientWidth || window.innerWidth);
  const height = Math.max(400, container.clientHeight || window.innerHeight);

  const renderer = new THREE.WebGLRenderer({
    antialias: !isSoftwareGl,
    alpha: false,
    powerPreference: 'high-performance',
  });
  renderer.setSize(width, height);
  renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.94;
  renderer.shadowMap.enabled = !isSoftwareGl;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.domElement.style.display = 'block';
  renderer.domElement.style.width = '100%';
  renderer.domElement.style.height = '100%';
  renderer.domElement.setAttribute('aria-hidden', 'true');

  container.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x0d213d);
  scene.fog = new THREE.Fog(0x0d213d, 12, 26);

  const camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 45);
  camera.position.set(-0.2, 1.9, 7.6);
  camera.lookAt(_currentLook);

  // Studio environment reflections so brushed silver and leather shimmer crisply
  const pmremGenerator = new THREE.PMREMGenerator(renderer);
  const roomEnv = new RoomEnvironment();
  const envTex = pmremGenerator.fromScene(roomEnv, 0.04).texture;
  scene.environment = envTex;
  roomEnv.dispose();
  pmremGenerator.dispose();

  // Balanced royal-blue & crisp studio lighting rig (<= 1 shadow caster)
  const hemiLight = new THREE.HemisphereLight(0xeef5ff, 0x16345d, 0.85);
  scene.add(hemiLight);

  const keyLight = new THREE.DirectionalLight(0xffffff, 1.95);
  keyLight.position.set(4.5, 7.2, 5.5);
  keyLight.castShadow = !isSoftwareGl;
  keyLight.shadow.mapSize.set(1024, 1024);
  keyLight.shadow.camera.near = 1;
  keyLight.shadow.camera.far = 22;
  keyLight.shadow.camera.left = -5;
  keyLight.shadow.camera.right = 5;
  keyLight.shadow.camera.top = 5;
  keyLight.shadow.camera.bottom = -5;
  keyLight.shadow.bias = -0.0005;
  keyLight.shadow.normalBias = 0.02;
  scene.add(keyLight);

  const fillLight = new THREE.DirectionalLight(0x88b8ee, 0.65);
  fillLight.position.set(-5.5, 4.0, 3.5);
  scene.add(fillLight);

  const rimLight = new THREE.DirectionalLight(0xdbe9fa, 1.05);
  rimLight.position.set(0.5, 4.5, -4.5);
  scene.add(rimLight);

  // Procedural marble, silk alpha & contact textures
  const maxAniso = renderer.capabilities.getMaxAnisotropy();
  const wallTex = createMarbleTexture('wall', maxAniso);
  const floorTex = createMarbleTexture('floor', maxAniso);
  const podiumTex = createMarbleTexture('podium', maxAniso);
  const shadowTex = createContactShadowTexture();
  const dustTex = createGoldDustTexture();
  const silkAlphaTex = createSilkAlphaTexture();

  // Shared PBR Materials — Brushed Platinum/Silver hardware for luxury Blue & White
  const goldMat = new THREE.MeshPhysicalMaterial({
    color: 0xcad8ea,
    metalness: 0.92,
    roughness: 0.18,
    anisotropy: 0.65,
    anisotropyRotation: Math.PI / 4,
    clearcoat: 0.28,
  });

  const lightPanelMat = new THREE.MeshStandardMaterial({
    color: 0xeef5ff,
    emissive: 0x9ec4f0,
    emissiveIntensity: 0.95,
    roughness: 0.35,
  });

  const podiumMat = new THREE.MeshStandardMaterial({
    map: podiumTex,
    roughness: 0.22,
    metalness: 0.06,
  });

  // 1. Marble Boutique Floor & Back Wall
  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(34, 24),
    new THREE.MeshStandardMaterial({
      map: floorTex,
      roughness: 0.26,
      metalness: 0.08,
    })
  );
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  scene.add(floor);

  const backWall = new THREE.Mesh(
    new THREE.PlaneGeometry(24, 9.5),
    new THREE.MeshStandardMaterial({
      map: wallTex,
      roughness: 0.42,
      metalness: 0.02,
    })
  );
  backWall.position.set(0, 4.75, -4.6);
  backWall.receiveShadow = true;
  scene.add(backWall);

  // Architectural brass arch framing the handbag podium
  const archFrame = new THREE.Mesh(
    new THREE.TorusGeometry(2.65, 0.045, 16, 64, Math.PI),
    goldMat
  );
  archFrame.position.set(1.0, 2.25, -4.46);
  scene.add(archFrame);

  // Vertical warm light pillars
  [-5.2, -2.8, 3.6, 5.8].forEach((px) => {
    const pillar = new THREE.Group();
    pillar.position.set(px, 3.2, -4.44);
    const frame = new THREE.Mesh(new THREE.BoxGeometry(0.16, 6.4, 0.08), goldMat);
    const strip = new THREE.Mesh(new THREE.BoxGeometry(0.05, 6.0, 0.09), lightPanelMat);
    strip.position.z = 0.02;
    pillar.add(frame, strip);
    scene.add(pillar);
  });

  // 2. Flanking Marble Gallery Pedestals (zero clothing racks, coats, skirts, or pants)
  const leftPedestal = buildGalleryPedestal(podiumMat, goldMat, 1.55, 0.42);
  leftPedestal.position.set(-2.95, 0, -2.75);
  scene.add(leftPedestal);

  const rightPedestal = buildGalleryPedestal(podiumMat, goldMat, 1.95, 0.46);
  rightPedestal.position.set(4.1, 0, -2.55);
  scene.add(rightPedestal);

  // 3. Center Gold-Rimmed White Marble Podium displaying TWO Luxury Handbags
  const podiumGroup = new THREE.Group();
  const podiumBaseX = options.isMobile ? 0 : 1.15;
  podiumGroup.position.set(podiumBaseX, 0, 0.15);

  const lowerTier = new THREE.Mesh(new THREE.CylinderGeometry(1.88, 1.94, 0.22, 56), podiumMat);
  lowerTier.position.y = 0.11;
  lowerTier.receiveShadow = true;
  lowerTier.castShadow = true;

  const lowerGoldRim = new THREE.Mesh(new THREE.TorusGeometry(1.9, 0.026, 14, 64), goldMat);
  lowerGoldRim.rotation.x = Math.PI / 2;
  lowerGoldRim.position.y = 0.22;

  const upperTier = new THREE.Mesh(new THREE.CylinderGeometry(1.48, 1.54, 0.4, 56), podiumMat);
  upperTier.position.y = 0.42;
  upperTier.receiveShadow = true;
  upperTier.castShadow = true;

  const upperGoldRim = new THREE.Mesh(new THREE.TorusGeometry(1.5, 0.026, 14, 64), goldMat);
  upperGoldRim.rotation.x = Math.PI / 2;
  upperGoldRim.position.y = 0.62;

  const riserX = options.isMobile ? 0.44 : 0.56;
  const riser = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.72, 0.34, 40), podiumMat);
  riser.position.set(riserX, 0.79, -0.26);
  riser.castShadow = true;
  riser.receiveShadow = true;
  const riserRim = new THREE.Mesh(new THREE.TorusGeometry(0.695, 0.016, 12, 48), goldMat);
  riserRim.rotation.x = Math.PI / 2;
  riserRim.position.set(riserX, 0.96, -0.26);

  const contactShadow = new THREE.Mesh(
    new THREE.PlaneGeometry(4.8, 4.8),
    new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      depthWrite: false,
      opacity: 0.65,
    })
  );
  contactShadow.rotation.x = -Math.PI / 2;
  contactShadow.position.y = 0.012;

  podiumGroup.add(lowerTier, lowerGoldRim, upperTier, upperGoldRim, riser, riserRim, contactShadow);

  // Bag 1: Noir Structured Top-Handle Bag (front-left on podium)
  const noirBag = buildNoirTopHandleBag(goldMat);
  noirBag.position.set(options.isMobile ? -0.44 : -0.56, 0.62, 0.24);
  noirBag.rotation.y = 0.28;
  noirBag.scale.setScalar(options.isMobile ? 0.92 : 1.06);

  // Bag 2: Champagne / Warm Camel Atelier Tote (elevated rear-right on riser)
  const champagneBag = buildChampagneToteBag(goldMat);
  champagneBag.position.set(options.isMobile ? 0.44 : 0.56, 0.96, -0.26);
  champagneBag.rotation.y = -0.34;
  champagneBag.scale.setScalar(options.isMobile ? 0.86 : 0.98);

  podiumGroup.add(noirBag, champagneBag);
  scene.add(podiumGroup);

  // 4. Floating Organic Tapered Silk Ribbons (Royal Sapphire, Ice Blue, Pearl White, Deep Cobalt)
  const ribbonSpecs = [
    { color: 0x265fa8, x: 0.25, y: 3.05, z: -2.15, rx: 0.22, ry: 0.34, rz: 0.24, w: 2.35, h: 0.48, phase: 0.2 },
    { color: 0x89b7e8, x: 3.45, y: 2.45, z: -1.15, rx: -0.18, ry: -0.58, rz: -0.26, w: 2.05, h: 0.44, phase: 1.9 },
    { color: 0xeaf2fb, x: 1.85, y: 3.35, z: -2.4, rx: 0.28, ry: 0.18, rz: -0.18, w: 2.5, h: 0.4, phase: 3.4 },
    { color: 0x163d73, x: 2.85, y: 0.96, z: -0.55, rx: 0.16, ry: -0.42, rz: 0.2, w: 1.75, h: 0.36, phase: 4.8 },
  ];

  const ribbons: FloatingRibbon[] = ribbonSpecs.map((spec, idx) => {
    const geo = new THREE.PlaneGeometry(spec.w, spec.h, 36, 8);
    const pos = geo.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < pos.count; i++) {
      const bx = pos.getX(i);
      const by = pos.getY(i);
      const u = bx / (spec.w * 0.5);
      const taper = Math.max(0.22, 1 - u * u * 0.68);
      const curveY = Math.sin(u * Math.PI * 0.9) * 0.15;
      const curveZ = Math.cos(u * Math.PI * 0.8) * 0.12;
      pos.setXYZ(i, bx, by * taper + curveY, curveZ);
    }
    geo.computeVertexNormals();
    const basePositions = new Float32Array(pos.array as Float32Array);

    const mat = new THREE.MeshPhysicalMaterial({
      color: spec.color,
      alphaMap: silkAlphaTex,
      transparent: true,
      opacity: 0.84,
      roughness: 0.3,
      metalness: 0.12,
      sheen: 1.0,
      sheenRoughness: 0.26,
      sheenColor: new THREE.Color(spec.color).lerp(new THREE.Color('#eef6ff'), 0.5),
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(spec.x, spec.y, spec.z);
    mesh.rotation.set(spec.rx, spec.ry, spec.rz);
    scene.add(mesh);

    return {
      mesh,
      basePositions,
      baseX: spec.x,
      baseY: spec.y,
      baseZ: spec.z,
      phase: spec.phase,
      speed: 0.58 + idx * 0.12,
      parallaxFactor: 0.34 + idx * 0.14,
    };
  });

  // 5. Floating Golden 3D Geometric Accents
  const shapes: FloatingShape[] = [];

  const cubeGroup = new THREE.Group();
  cubeGroup.add(
    new THREE.Mesh(
      new THREE.BoxGeometry(0.3, 0.3, 0.3),
      new THREE.MeshPhysicalMaterial({
        color: 0x3b78c2,
        metalness: 0.88,
        roughness: 0.16,
        clearcoat: 0.5,
      })
    )
  );
  cubeGroup.add(
    new THREE.LineSegments(
      new THREE.EdgesGeometry(new THREE.BoxGeometry(0.42, 0.42, 0.42)),
      new THREE.LineBasicMaterial({ color: 0x9ec3ec, transparent: true, opacity: 0.78 })
    )
  );
  cubeGroup.position.set(3.35, 3.05, -0.35);
  scene.add(cubeGroup);
  shapes.push({
    object: cubeGroup,
    baseY: 3.05,
    phase: 0.7,
    rotSpeedX: 0.2,
    rotSpeedY: 0.32,
    parallaxFactor: 0.56,
  });

  const ringGroup = new THREE.Group();
  const r1 = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.022, 16, 48), goldMat);
  const r2 = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.018, 16, 48), goldMat);
  r2.rotation.set(Math.PI / 2.2, 0.4, 0);
  ringGroup.add(r1, r2);
  ringGroup.position.set(-0.35, 2.88, -0.55);
  scene.add(ringGroup);
  shapes.push({
    object: ringGroup,
    baseY: 2.88,
    phase: 2.3,
    rotSpeedX: 0.15,
    rotSpeedY: 0.26,
    parallaxFactor: 0.44,
  });

  const knotMesh = new THREE.Mesh(
    new THREE.TorusKnotGeometry(0.2, 0.052, 72, 16, 2, 3),
    goldMat
  );
  knotMesh.position.set(2.35, 3.15, -0.55);
  scene.add(knotMesh);
  shapes.push({
    object: knotMesh,
    baseY: 3.15,
    phase: 4.1,
    rotSpeedX: 0.18,
    rotSpeedY: -0.22,
    parallaxFactor: 0.62,
  });

  // 6. Ambient Gold Dust Motes
  const particleCount = options.isMobile ? 42 : 105;
  const particlePos = new Float32Array(particleCount * 3);
  for (let i = 0; i < particleCount; i++) {
    particlePos[i * 3] = (Math.random() - 0.5) * 11;
    particlePos[i * 3 + 1] = 0.4 + Math.random() * 4.2;
    particlePos[i * 3 + 2] = -2.5 + Math.random() * 4.8;
  }
  const particleGeo = new THREE.BufferGeometry();
  particleGeo.setAttribute('position', new THREE.BufferAttribute(particlePos, 3));
  const particleMat = new THREE.PointsMaterial({
    map: dustTex,
    size: options.isMobile ? 0.095 : 0.115,
    transparent: true,
    opacity: 0.62,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const particles = new THREE.Points(particleGeo, particleMat);
  scene.add(particles);

  let preset: AuraCameraPreset = 'atelier';
  let pointerX = 0;
  let pointerY = 0;
  let scrollProgress = 0;
  let disposed = false;
  let frameId = 0;
  let lastTime = performance.now();
  let elapsed = 0;

  const getPresetVectors = (p: AuraCameraPreset, w: number, h: number) => {
    const mobileOffset = w / Math.max(1, h) < 0.85;
    const centerX = mobileOffset ? podiumGroup.position.x : 0;
    if (p === 'noir-bag') {
      return {
        camX: mobileOffset ? centerX - 0.38 : -0.32,
        camY: mobileOffset ? 1.95 : 1.72,
        camZ: mobileOffset ? 7.4 : 4.85,
        lookX: mobileOffset ? centerX - 0.3 : 0.18,
        lookY: mobileOffset ? 0.9 : 1.24,
        lookZ: 0.3,
      };
    }
    if (p === 'champagne-bag') {
      return {
        camX: mobileOffset ? centerX + 0.42 : 1.95,
        camY: mobileOffset ? 2.2 : 2.15,
        camZ: mobileOffset ? 7.9 : 5.35,
        lookX: mobileOffset ? centerX + 0.32 : 1.2,
        lookY: mobileOffset ? 1.05 : 1.56,
        lookZ: -0.1,
      };
    }
    return {
      camX: mobileOffset ? centerX : -0.18,
      camY: mobileOffset ? 2.1 : 1.88,
      camZ: mobileOffset ? 10.6 : 7.05,
      lookX: mobileOffset ? centerX : 0.38,
      lookY: mobileOffset ? 0.72 : 1.4,
      lookZ: 0.0,
    };
  };

  function afterDraw(cb: () => void) {
    const gl = renderer.getContext() as WebGL2RenderingContext;
    if (!gl || typeof gl.fenceSync !== 'function') {
      frameId = window.setTimeout(cb, 80);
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
        frameId = window.setTimeout(poll, 6);
      } else {
        if (sync) gl.deleteSync(sync);
        frameId = window.setTimeout(cb, 80);
      }
    };
    frameId = window.setTimeout(poll, 6);
  }

  const updateScene = (dt: number) => {
    const motionScale = options.reducedMotion ? 0.0 : 1.0;
    elapsed += dt * motionScale;

    const curW = container.clientWidth || width;
    const curH = container.clientHeight || height;
    const pv = getPresetVectors(preset, curW, curH);

    // Rich scroll-linked camera sweep & subtle pointer parallax
    _targetPos.set(
      pv.camX + pointerX * 0.44 * motionScale + scrollProgress * 0.9,
      pv.camY - pointerY * 0.2 * motionScale - scrollProgress * 0.48,
      pv.camZ + scrollProgress * 1.1
    );
    _targetLook.set(
      pv.lookX + pointerX * 0.14 * motionScale,
      pv.lookY - pointerY * 0.1 * motionScale - scrollProgress * 0.25,
      pv.lookZ
    );

    const lambda = isSoftwareGl ? 10 : 3.2;
    camera.position.x = THREE.MathUtils.damp(camera.position.x, _targetPos.x, lambda, dt);
    camera.position.y = THREE.MathUtils.damp(camera.position.y, _targetPos.y, lambda, dt);
    camera.position.z = THREE.MathUtils.damp(camera.position.z, _targetPos.z, lambda, dt);

    _currentLook.x = THREE.MathUtils.damp(_currentLook.x, _targetLook.x, lambda, dt);
    _currentLook.y = THREE.MathUtils.damp(_currentLook.y, _targetLook.y, lambda, dt);
    _currentLook.z = THREE.MathUtils.damp(_currentLook.z, _targetLook.z, lambda, dt);
    camera.lookAt(_currentLook);

    // Scroll-linked turntable rotation showcasing both bags from fresh angles
    const targetPodiumRot =
      (preset === 'noir-bag' ? 0.26 : preset === 'champagne-bag' ? -0.34 : 0.05) +
      scrollProgress * 0.72 * motionScale;
    podiumGroup.rotation.y = THREE.MathUtils.damp(
      podiumGroup.rotation.y,
      targetPodiumRot + Math.sin(elapsed * 0.28) * 0.06 * motionScale,
      2.8,
      dt
    );

    // Gentle prominence lift & micro-breathe per active slide
    const noirScale = preset === 'noir-bag' ? 1.14 : preset === 'champagne-bag' ? 0.96 : 1.06;
    const champScale = preset === 'champagne-bag' ? 1.1 : preset === 'noir-bag' ? 0.92 : 0.98;
    noirBag.scale.setScalar(THREE.MathUtils.damp(noirBag.scale.x, noirScale, 3.0, dt));
    champagneBag.scale.setScalar(THREE.MathUtils.damp(champagneBag.scale.x, champScale, 3.0, dt));
    noirBag.rotation.y = 0.28 + Math.sin(elapsed * 0.45) * 0.08 * motionScale + scrollProgress * 0.35;
    champagneBag.rotation.y = -0.34 + Math.cos(elapsed * 0.4) * 0.08 * motionScale - scrollProgress * 0.35;

    // Fluid silk scarf waves + scroll parallax
    ribbons.forEach((r) => {
      const posAttr = r.mesh.geometry.attributes.position as THREE.BufferAttribute;
      const arr = posAttr.array as Float32Array;
      const base = r.basePositions;
      for (let i = 0; i < posAttr.count; i++) {
        const bx = base[i * 3];
        const by = base[i * 3 + 1];
        const wave =
          Math.sin(bx * 2.6 + elapsed * r.speed + r.phase) * 0.14 +
          Math.cos(by * 3.1 + elapsed * r.speed * 0.8 + r.phase) * 0.045;
        arr[i * 3 + 2] = base[i * 3 + 2] + wave;
      }
      posAttr.needsUpdate = true;
      r.mesh.geometry.computeVertexNormals();

      r.mesh.position.y =
        r.baseY +
        Math.sin(elapsed * 0.55 + r.phase) * 0.12 * motionScale +
        scrollProgress * r.parallaxFactor * 1.45;
      r.mesh.position.x = r.baseX + pointerX * r.parallaxFactor * 0.28 * motionScale;
      r.mesh.rotation.y += dt * 0.04 * motionScale;
    });

    shapes.forEach((s) => {
      s.object.rotation.x += dt * s.rotSpeedX * motionScale;
      s.object.rotation.y += dt * s.rotSpeedY * motionScale;
      s.object.position.y =
        s.baseY +
        Math.sin(elapsed * 0.72 + s.phase) * 0.15 * motionScale +
        scrollProgress * s.parallaxFactor * 1.8;
    });

    particles.rotation.y = elapsed * 0.025 + scrollProgress * 0.4;
    particles.position.y = scrollProgress * 1.05;
  };

  function tick() {
    if (disposed) return;
    const now = performance.now();
    const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
    lastTime = now;

    updateScene(dt);
    renderer.render(scene, camera);

    if (isSoftwareGl) {
      afterDraw(tick);
    } else {
      frameId = requestAnimationFrame(tick);
    }
  }

  const onLost = (e: Event) => {
    e.preventDefault();
    cancelAnimationFrame(frameId);
    window.clearTimeout(frameId);
  };
  const onRestored = () => {
    if (!disposed) {
      lastTime = performance.now();
      tick();
    }
  };
  renderer.domElement.addEventListener('webglcontextlost', onLost);
  renderer.domElement.addEventListener('webglcontextrestored', onRestored);

  if (!isSoftwareGl) {
    renderer.compile(scene, camera);
  }
  tick();

  return {
    setPreset(nextPreset) {
      preset = nextPreset;
    },
    setPointer(x, y) {
      pointerX = THREE.MathUtils.clamp(x, -1, 1);
      pointerY = THREE.MathUtils.clamp(y, -1, 1);
    },
    setScrollProgress(progress) {
      scrollProgress = THREE.MathUtils.clamp(progress, 0, 1.5);
    },
    resize(nextW, nextH) {
      if (disposed || nextW < 10 || nextH < 10) return;
      camera.aspect = nextW / nextH;
      camera.updateProjectionMatrix();
      renderer.setSize(nextW, nextH);
    },
    dispose() {
      disposed = true;
      cancelAnimationFrame(frameId);
      window.clearTimeout(frameId);
      renderer.domElement.removeEventListener('webglcontextlost', onLost);
      renderer.domElement.removeEventListener('webglcontextrestored', onRestored);

      scene.traverse((obj) => {
        if (
          (obj as THREE.Mesh).isMesh ||
          (obj as THREE.Points).isPoints ||
          (obj as THREE.LineSegments).isLineSegments
        ) {
          const item = obj as THREE.Mesh;
          item.geometry?.dispose();
          if (Array.isArray(item.material)) {
            item.material.forEach((m) => m.dispose());
          } else {
            item.material?.dispose();
          }
        }
      });

      wallTex.dispose();
      floorTex.dispose();
      podiumTex.dispose();
      shadowTex.dispose();
      dustTex.dispose();
      silkAlphaTex.dispose();
      envTex.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    },
  };
}
