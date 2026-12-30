import * as THREE from 'three';

export interface HeroSceneController {
  domElement: HTMLCanvasElement;
  isSoftwareGl: boolean;
  resize: (width: number, height: number) => void;
  setPixelScale: (scale: number) => void;
  pulseSpin: (direction: number) => void;
  updateAndRender: (
    scrollProgress: number,
    pointerX: number,
    pointerY: number,
    dt: number,
    elapsed: number
  ) => void;
  dispose: () => void;
}

const WHITE_HEX = 0xf4f4f4;
const SILVER_HEX = 0xd2d2d2;
const GUNMETAL_HEX = 0x454545;

const _vec3 = new THREE.Vector3();
const _quat = new THREE.Quaternion();
const _mat4 = new THREE.Matrix4();
const _scale = new THREE.Vector3();

function detectSoftwareWebGL(): boolean {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2');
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
 * Lightweight transparent WebGL scene preserving ONLY the 3 concentric rotating
 * monochrome aperture rings and minimal tick marks — zero orbiting files, ultra-fast >=60fps,
 * leaving full native color integrity to the crisp PNG camera cutouts layered right in front.
 */
export function createHeroScene(container: HTMLElement): HeroSceneController {
  const isSoftwareGl = detectSoftwareWebGL();
  let width = container.clientWidth || window.innerWidth;
  let height = container.clientHeight || window.innerHeight;
  let pixelScale = 1.0;

  const scene = new THREE.Scene();

  const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 60);
  camera.position.set(0, 0, 9.2);

  const renderer = new THREE.WebGLRenderer({
    antialias: !isSoftwareGl,
    alpha: true,
    powerPreference: 'high-performance',
    premultipliedAlpha: true,
  });
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.NoToneMapping;
  renderer.setClearColor(0x000000, 0);

  const applyPixelRatio = () => {
    const baseDpr = isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2);
    renderer.setPixelRatio(Math.max(0.75, baseDpr * pixelScale));
  };
  applyPixelRatio();
  renderer.setSize(width, height, false);
  renderer.domElement.style.width = '100%';
  renderer.domElement.style.height = '100%';
  renderer.domElement.style.display = 'block';
  container.appendChild(renderer.domElement);

  const geometries: THREE.BufferGeometry[] = [];
  const materials: THREE.Material[] = [];

  const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
    geometries.push(g);
    return g;
  };
  const trackMat = <T extends THREE.Material>(m: T): T => {
    materials.push(m);
    return m;
  };

  // Pure neutral monochrome materials (no color tint)
  const outerRingMat = trackMat(
    new THREE.MeshBasicMaterial({
      color: SILVER_HEX,
      transparent: true,
      opacity: 0.72,
    })
  );
  const midRingMat = trackMat(
    new THREE.MeshBasicMaterial({
      color: WHITE_HEX,
      transparent: true,
      opacity: 0.42,
    })
  );
  const innerRingMat = trackMat(
    new THREE.MeshBasicMaterial({
      color: GUNMETAL_HEX,
      transparent: true,
      opacity: 0.85,
    })
  );
  const tickMat = trackMat(
    new THREE.MeshBasicMaterial({
      color: WHITE_HEX,
      transparent: true,
      opacity: 0.78,
    })
  );

  const ringsRoot = new THREE.Group();
  scene.add(ringsRoot);

  // Outer gimbaled aperture ring + 36 crisp radial tick marks
  const ringOuterGroup = new THREE.Group();
  const ringOuter = new THREE.Mesh(
    trackGeo(new THREE.TorusGeometry(3.48, 0.022, 10, 96)),
    outerRingMat
  );
  ringOuterGroup.add(ringOuter);

  const tickCount = 36;
  const tickGeo = trackGeo(new THREE.BoxGeometry(0.02, 0.14, 0.02));
  const tickInst = new THREE.InstancedMesh(tickGeo, tickMat, tickCount);
  for (let i = 0; i < tickCount; i++) {
    const a = (i / tickCount) * Math.PI * 2;
    _vec3.set(Math.cos(a) * 3.48, Math.sin(a) * 3.48, 0);
    _quat.setFromAxisAngle(THREE.Object3D.DEFAULT_UP, 0);
    const rq = new THREE.Quaternion().setFromAxisAngle(
      new THREE.Vector3(0, 0, 1),
      a - Math.PI / 2
    );
    const major = i % 6 === 0;
    _scale.set(major ? 1.5 : 0.75, major ? 1.45 : 0.72, 1);
    _mat4.compose(_vec3, rq, _scale);
    tickInst.setMatrixAt(i, _mat4);
  }
  tickInst.instanceMatrix.needsUpdate = true;
  tickInst.computeBoundingSphere();
  ringOuterGroup.add(tickInst);

  // Middle tilted gyroscope ring
  const ringMidGroup = new THREE.Group();
  const ringMid = new THREE.Mesh(
    trackGeo(new THREE.TorusGeometry(2.88, 0.016, 10, 84)),
    midRingMat
  );
  ringMidGroup.add(ringMid);

  // Inner counter-rotating dark gunmetal ring
  const ringInnerGroup = new THREE.Group();
  const ringInner = new THREE.Mesh(
    trackGeo(new THREE.TorusGeometry(2.26, 0.018, 8, 72)),
    innerRingMat
  );
  ringInnerGroup.add(ringInner);

  // Fine horizontal crosshair hairlines orbiting faintly at outer rim
  const dotGeo = trackGeo(new THREE.OctahedronGeometry(0.028, 0));
  const dotCount = 8;
  const dotInst = new THREE.InstancedMesh(dotGeo, tickMat, dotCount);
  for (let i = 0; i < dotCount; i++) {
    const a = (i / dotCount) * Math.PI * 2;
    _vec3.set(Math.cos(a) * 3.92, Math.sin(a) * 3.92, -0.2);
    _quat.identity();
    _scale.set(1, 1, 1);
    _mat4.compose(_vec3, _quat, _scale);
    dotInst.setMatrixAt(i, _mat4);
  }
  dotInst.instanceMatrix.needsUpdate = true;
  ringOuterGroup.add(dotInst);

  ringsRoot.add(ringOuterGroup, ringMidGroup, ringInnerGroup);

  let spinBoost = 0;
  let smoothX = 0;
  let smoothY = 0;

  const pulseSpin = (direction: number) => {
    spinBoost += (direction >= 0 ? 1 : -1) * 2.2;
  };

  const updateAndRender = (
    scrollProgress: number,
    pointerX: number,
    pointerY: number,
    dt: number,
    elapsed: number
  ) => {
    const p = Math.max(0, Math.min(1, scrollProgress));
    spinBoost = THREE.MathUtils.damp(spinBoost, 0, 3.8, dt);
    smoothX = THREE.MathUtils.damp(smoothX, pointerX, 6.2, dt);
    smoothY = THREE.MathUtils.damp(smoothY, pointerY, 6.2, dt);

    // Subtle parallax tilt on the entire 3-ring gimbal
    ringsRoot.rotation.y = smoothX * 0.24 + Math.sin(elapsed * 0.22) * 0.06;
    ringsRoot.rotation.x = smoothY * 0.16 + Math.cos(elapsed * 0.18) * 0.04;

    // Continuous alive rotation + scroll-linked sweeps + camera-switch impulse
    ringOuterGroup.rotation.x = 0.34 + p * 0.65;
    ringOuterGroup.rotation.y = -0.24 + p * 0.48;
    ringOuterGroup.rotation.z = 0.1 + elapsed * 0.08 + p * 2.6 + spinBoost * 0.35;

    ringMidGroup.rotation.x = -0.52 - p * 0.9;
    ringMidGroup.rotation.y = 0.38 + elapsed * 0.06 + spinBoost * 0.28;
    ringMidGroup.rotation.z = -0.25 - elapsed * 0.11 - p * 2.1;

    ringInnerGroup.rotation.x = 0.72 + p * 1.1;
    ringInnerGroup.rotation.y = -0.15 + elapsed * 0.14;
    ringInnerGroup.rotation.z = elapsed * 0.18 + spinBoost * 0.45;

    renderer.render(scene, camera);
  };

  const resize = (w: number, h: number) => {
    if (w <= 0 || h <= 0) return;
    width = w;
    height = h;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    applyPixelRatio();
    renderer.setSize(w, h, false);
  };

  const setPixelScale = (scale: number) => {
    const next = Math.max(0.7, Math.min(1, scale));
    if (Math.abs(next - pixelScale) < 0.04) return;
    pixelScale = next;
    applyPixelRatio();
    renderer.setSize(width, height, false);
  };

  const dispose = () => {
    geometries.forEach((g) => g.dispose());
    materials.forEach((m) => m.dispose());
    renderer.dispose();
    if (renderer.domElement.parentNode === container) {
      container.removeChild(renderer.domElement);
    }
  };

  return {
    domElement: renderer.domElement,
    isSoftwareGl,
    resize,
    setPixelScale,
    pulseSpin,
    updateAndRender,
    dispose,
  };
}
