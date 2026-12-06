import "./index.css";
import * as THREE from "three";
import QRCode from "qrcode";
import gsap from "gsap";
import confetti from "canvas-confetti";

// ============================================================================
// CONSTANTS & TYPES
// ============================================================================
const LINKS = {
  instagram: "https://www.instagram.com/rexroshan00/",
  github: "https://github.com/rexroshan002/NEWOPS",
  linkedin: "https://www.linkedin.com/in/rexroshan002/",
} as const;

const SHARE_URL = "https://rexroshan002.github.io/NEWOPS/";

const UPI_ID = "rexroshan005-3@okicici";

interface Liker {
  name: string;
  initials: string;
  time: string;
  bg: string;
  fg: string;
  isSelf?: boolean;
}

interface TrackItem {
  query: string;
  title: string;
  artist: string;
  total: number;
  likes: number;
  liked: boolean;
  cover: string;
  fallbackGradient: [string, string, string];
  chords: number[][];
  stepMs: number;
  likers: Liker[];
}

interface ConstellationInfo {
  sign: string;
  dateRange: string;
  element: string;
  ruler: string;
  note: string;
  stars: Array<[number, number]>;
  lines: Array<[number, number]>;
}

type ArchetypeKey = "romantic" | "realist" | "observer" | "idealist";

interface MirrorOption {
  label: string;
  insight: string;
  trait: ArchetypeKey;
}

interface MirrorQuestion {
  prompt: string;
  options: MirrorOption[];
}

interface ArchetypeProfile {
  label: string;
  tagline: string;
  keepsakeLine: string;
}

// ============================================================================
// AESTHETIC UI FOLEY SOUND ENGINE (WEB AUDIO — ZERO EXTERNAL DEPENDENCIES)
// ============================================================================
let sharedAudioCtx: AudioContext | null = null;
let sfxEnabled = true;

function getSharedAudioCtx(): AudioContext | null {
  const Ctx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext })
      .webkitAudioContext;
  if (!Ctx) return null;
  if (!sharedAudioCtx) {
    sharedAudioCtx = new Ctx();
  }
  if (sharedAudioCtx.state === "suspended") {
    sharedAudioCtx.resume().catch(() => {});
  }
  return sharedAudioCtx;
}

type SfxKind =
  | "tap"
  | "select"
  | "peel"
  | "step"
  | "like"
  | "dodge"
  | "celebrate"
  | "coffee"
  | "slice"
  | "shatter"
  | "pour";

function playSfx(kind: SfxKind) {
  if (!sfxEnabled) return;
  const ctx = getSharedAudioCtx();
  if (!ctx) return;

  const now = ctx.currentTime;

  const tone = (
    freq: number,
    startOffset: number,
    dur: number,
    vol: number,
    type: OscillatorType = "sine",
    endFreq?: number,
  ) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = 2800;

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now + startOffset);
    if (endFreq !== undefined) {
      osc.frequency.exponentialRampToValueAtTime(
        endFreq,
        now + startOffset + dur,
      );
    }

    gain.gain.setValueAtTime(0.0001, now + startOffset);
    gain.gain.linearRampToValueAtTime(vol, now + startOffset + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + startOffset + dur);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now + startOffset);
    osc.stop(now + startOffset + dur + 0.02);
  };

  if (kind === "tap") {
    // Tactile rosewood glass click
    tone(520, 0, 0.045, 0.045, "triangle", 340);
    tone(1180, 0, 0.028, 0.018, "sine", 860);
  } else if (kind === "select") {
    // Warm celesta fifth
    tone(523.25, 0, 0.14, 0.042, "sine");
    tone(783.99, 0.045, 0.18, 0.034, "triangle");
  } else if (kind === "peel") {
    // Subtle paper swish + crisp wooden tick
    const bufSize = Math.floor(ctx.sampleRate * 0.09);
    const buffer = ctx.createBuffer(1, bufSize, ctx.sampleRate);
    const ch = buffer.getChannelData(0);
    for (let i = 0; i < bufSize; i++) {
      ch[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufSize * 0.38));
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buffer;
    const bp = ctx.createBiquadFilter();
    bp.type = "bandpass";
    bp.frequency.setValueAtTime(1900, now);
    bp.frequency.exponentialRampToValueAtTime(3400, now + 0.08);
    bp.Q.value = 1.4;
    const nGain = ctx.createGain();
    nGain.gain.setValueAtTime(0.055, now);
    nGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.09);
    noise.connect(bp);
    bp.connect(nGain);
    nGain.connect(ctx.destination);
    noise.start(now);
    tone(620, 0.015, 0.06, 0.03, "triangle", 460);
  } else if (kind === "step") {
    // Soft ascending twilight bloom
    tone(440, 0, 0.16, 0.032, "sine");
    tone(659.25, 0.055, 0.22, 0.028, "sine");
  } else if (kind === "like") {
    // Delicate sparkle triad
    tone(659.25, 0, 0.14, 0.036, "sine");
    tone(987.77, 0.04, 0.16, 0.03, "sine");
    tone(1318.5, 0.085, 0.2, 0.024, "triangle");
  } else if (kind === "dodge") {
    // Playful wooden marimba slide down
    tone(440, 0, 0.11, 0.045, "triangle", 230);
  } else if (kind === "coffee") {
    // Cozy ceramic cup clink
    tone(1480, 0, 0.09, 0.028, "sine", 1320);
    tone(1980, 0.03, 0.12, 0.02, "sine");
  } else if (kind === "celebrate") {
    // Lush major-9th twilight harp arpeggio
    const notes = [392.0, 493.88, 587.33, 739.99, 880.0];
    notes.forEach((n, idx) => {
      tone(n, idx * 0.065, 0.42, 0.036, idx % 2 === 0 ? "sine" : "triangle");
    });
  } else if (kind === "slice") {
    // Crisp air-blade katana whoosh + delicate champagne glass harmonic
    const bufSize = Math.floor(ctx.sampleRate * 0.13);
    const buffer = ctx.createBuffer(1, bufSize, ctx.sampleRate);
    const ch = buffer.getChannelData(0);
    for (let i = 0; i < bufSize; i++) {
      ch[i] = (Math.random() * 2 - 1) * Math.sin((i / bufSize) * Math.PI);
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buffer;
    const bp = ctx.createBiquadFilter();
    bp.type = "bandpass";
    bp.frequency.setValueAtTime(1100, now);
    bp.frequency.exponentialRampToValueAtTime(4200, now + 0.11);
    bp.Q.value = 1.8;
    const nGain = ctx.createGain();
    nGain.gain.setValueAtTime(0.06, now);
    nGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.13);
    noise.connect(bp);
    bp.connect(nGain);
    nGain.connect(ctx.destination);
    noise.start(now);
    tone(1046.5, 0.01, 0.11, 0.024, "sine", 1567.98);
  } else if (kind === "shatter") {
    // Crystalline sand-grain cascade shimmer
    const notes = [1760, 2093, 1396.9, 2637, 1567.98];
    notes.forEach((n, idx) => {
      tone(n, idx * 0.022, 0.075, 0.014, "triangle", n * 0.86);
    });
  } else if (kind === "pour") {
    // Soft ascending hourglass return chime
    tone(523.25, 0, 0.24, 0.018, "sine", 659.25);
    tone(783.99, 0.07, 0.28, 0.016, "triangle", 1046.5);
  }
}

function fireCelebrationConfetti(subtle = false) {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  void confetti({
    particleCount: subtle ? 36 : 70,
    spread: subtle ? 58 : 78,
    startVelocity: subtle ? 26 : 34,
    origin: { y: 0.62 },
    colors: ["#ecc59b", "#d95d72", "#fbf6f2", "#c997a6", "#f5d7b0"],
    ticks: 180,
    scalar: 0.9,
  });
}

// ============================================================================
// FALLBACK COVER ART & CONSTELLATION SVG
// ============================================================================
function makeFallbackCover(c1: string, c2: string, c3: string): string {
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" width="224" height="224" viewBox="0 0 224 224">
      <defs>
        <linearGradient id="g" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="${c1}"/>
          <stop offset="55%" stop-color="${c2}"/>
          <stop offset="100%" stop-color="${c3}"/>
        </linearGradient>
      </defs>
      <rect width="224" height="224" rx="24" fill="url(#g)"/>
      <circle cx="112" cy="112" r="56" fill="none" stroke="rgba(255,245,238,0.3)" stroke-width="2"/>
      <circle cx="112" cy="112" r="14" fill="rgba(255,245,238,0.22)"/>
    </svg>
  `.trim();
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

function buildConstellationSvg(info: ConstellationInfo): string {
  const lineMarkup = info.lines
    .map(([a, b]) => {
      const p1 = info.stars[a];
      const p2 = info.stars[b];
      if (!p1 || !p2) return "";
      return `<line x1="${p1[0]}" y1="${p1[1]}" x2="${p2[0]}" y2="${p2[1]}" stroke="rgba(236,197,155,0.65)" stroke-width="1.35" stroke-linecap="round"/>`;
    })
    .join("");

  const starMarkup = info.stars
    .map(
      ([x, y], idx) => `
      <circle cx="${x}" cy="${y}" r="${idx === 0 ? 4.8 : 3.3}" fill="rgba(236,197,155,0.24)"/>
      <circle cx="${x}" cy="${y}" r="${idx === 0 ? 2.4 : 1.7}" fill="#fbf6f2"/>
    `,
    )
    .join("");

  return `
    <svg viewBox="0 0 100 100" width="96" height="96" role="img" aria-label="${info.sign} constellation star chart">
      <circle cx="14" cy="18" r="0.8" fill="rgba(251,246,242,0.45)"/>
      <circle cx="84" cy="16" r="0.7" fill="rgba(251,246,242,0.36)"/>
      <circle cx="22" cy="84" r="0.7" fill="rgba(251,246,242,0.35)"/>
      <circle cx="88" cy="78" r="0.9" fill="rgba(251,246,242,0.42)"/>
      <circle cx="50" cy="10" r="0.6" fill="rgba(251,246,242,0.32)"/>
      ${lineMarkup}
      ${starMarkup}
    </svg>
  `;
}

// ============================================================================
// 1. THREE.JS 3D VOLUMETRIC CLOUD FLY-THROUGH + HARMONIZED TWILIGHT SKY
// ============================================================================
const skyCanvas = document.getElementById("skyCanvas") as HTMLCanvasElement;

const isSoftwareGl = (() => {
  try {
    const probe = document.createElement("canvas");
    const gl = probe.getContext("webgl2");
    if (!gl) return true;
    const ext = gl.getExtension("WEBGL_debug_renderer_info");
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param));
    gl.getExtension("WEBGL_lose_context")?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
})();

let targetCamZ = 36;
let targetFogDensity = 0.022;
let partFactor = 0;
let skyOpenness = 0;

function initCloudScene() {
  if (!skyCanvas) return;

  const prefersReducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)",
  ).matches;

  let renderer: THREE.WebGLRenderer;
  try {
    renderer = new THREE.WebGLRenderer({
      canvas: skyCanvas,
      antialias: !isSoftwareGl,
      powerPreference: "high-performance",
    });
  } catch {
    return;
  }

  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.04;
  renderer.setPixelRatio(
    isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2),
  );
  renderer.setSize(window.innerWidth, window.innerHeight);

  const scene = new THREE.Scene();
  const fog = new THREE.FogExp2(0x8d6884, 0.022);
  scene.fog = fog;

  const camera = new THREE.PerspectiveCamera(
    58,
    window.innerWidth / window.innerHeight,
    0.1,
    460,
  );
  camera.position.set(0, 1.4, 36);

  // Harmonized Twilight Velvet & Warm Champagne-Rose Sky Palette
  const skyStartTop = new THREE.Color(0x141932);
  const skyEndTop = new THREE.Color(0x0c1022);
  const skyStartMid = new THREE.Color(0x463a61);
  const skyEndMid = new THREE.Color(0x232645);
  const skyStartHorizon = new THREE.Color(0xd99ea8);
  const skyEndHorizon = new THREE.Color(0xc48a96);
  const fogStartColor = new THREE.Color(0x8d6884);
  const fogEndColor = new THREE.Color(0x23213e);

  const skyGeo = new THREE.SphereGeometry(280, 32, 24);
  const skyMat = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    uniforms: {
      uTop: { value: skyStartTop.clone() },
      uMid: { value: skyStartMid.clone() },
      uHorizon: { value: skyStartHorizon.clone() },
    },
    vertexShader: `
      varying vec3 vWorldPos;
      void main() {
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWorldPos = wp.xyz;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: `
      uniform vec3 uTop;
      uniform vec3 uMid;
      uniform vec3 uHorizon;
      varying vec3 vWorldPos;
      void main() {
        float h = normalize(vWorldPos).y;
        vec3 c = mix(uHorizon, uMid, smoothstep(-0.08, 0.28, h));
        c = mix(c, uTop, smoothstep(0.28, 0.85, h));
        gl_FragColor = vec4(c, 1.0);
      }
    `,
  });
  scene.add(new THREE.Mesh(skyGeo, skyMat));

  function buildStarTexture(): THREE.CanvasTexture {
    const c = document.createElement("canvas");
    c.width = 64;
    c.height = 64;
    const ctx = c.getContext("2d")!;
    const grad = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
    grad.addColorStop(0, "rgba(255, 248, 240, 1)");
    grad.addColorStop(0.26, "rgba(236, 197, 155, 0.72)");
    grad.addColorStop(1, "rgba(255, 248, 240, 0)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 64, 64);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  const starCount = 360;
  const starPositions = new Float32Array(starCount * 3);
  for (let i = 0; i < starCount; i++) {
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(0.15 + Math.random() * 0.85);
    const radius = 155 + Math.random() * 80;
    starPositions[i * 3] = radius * Math.sin(phi) * Math.cos(theta);
    starPositions[i * 3 + 1] = radius * Math.cos(phi) - 10;
    starPositions[i * 3 + 2] = radius * Math.sin(phi) * Math.sin(theta) - 40;
  }
  const starGeo = new THREE.BufferGeometry();
  starGeo.setAttribute("position", new THREE.BufferAttribute(starPositions, 3));
  const starMat = new THREE.PointsMaterial({
    size: 2.35,
    map: buildStarTexture(),
    transparent: true,
    opacity: 0.22,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    fog: false,
  });
  const starsPoints = new THREE.Points(starGeo, starMat);
  scene.add(starsPoints);

  function hash2(x: number, y: number): number {
    const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453123;
    return s - Math.floor(s);
  }

  function smoothNoise(x: number, y: number): number {
    const ix = Math.floor(x);
    const iy = Math.floor(y);
    const fx = x - ix;
    const fy = y - iy;
    const ux = fx * fx * (3 - 2 * fx);
    const uy = fy * fy * (3 - 2 * fy);
    const a = hash2(ix, iy);
    const b = hash2(ix + 1, iy);
    const c = hash2(ix, iy + 1);
    const d = hash2(ix + 1, iy + 1);
    return a + (b - a) * ux + (c - a) * uy + (a - b - c + d) * ux * uy;
  }

  function fbm(x: number, y: number, octaves = 5): number {
    let value = 0;
    let amp = 0.5;
    let freq = 1;
    for (let i = 0; i < octaves; i++) {
      value += amp * smoothNoise(x * freq, y * freq);
      freq *= 2.02;
      amp *= 0.5;
    }
    return value;
  }

  function buildVolumetricCloudTexture(): THREE.CanvasTexture {
    const size = 256;
    const c = document.createElement("canvas");
    c.width = size;
    c.height = size;
    const ctx = c.getContext("2d")!;
    const img = ctx.createImageData(size, size);
    const data = img.data;

    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const nx = (x / size) * 2 - 1;
        const ny = (y / size) * 2 - 1;
        const dist = Math.sqrt(nx * nx * 0.85 + ny * ny * 1.15);
        const radialMask = Math.max(0, 1 - Math.pow(dist, 1.65));
        const n = fbm((x / size) * 5.5 + 3.1, (y / size) * 5.5 + 7.4, 5);
        const density = Math.max(0, (n - 0.34) * 2.1) * radialMask;
        const alpha = Math.min(1, density) * 0.54;
        const shade = 0.86 + 0.14 * (1 - y / size);
        const idx = (y * size + x) * 4;
        data[idx] = Math.min(255, Math.round(252 * shade));
        data[idx + 1] = Math.min(255, Math.round(234 * shade));
        data[idx + 2] = Math.min(255, Math.round(235 * shade));
        data[idx + 3] = Math.round(alpha * 255);
      }
    }
    ctx.putImageData(img, 0, 0);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = Math.min(4, renderer.capabilities.getMaxAnisotropy());
    tex.needsUpdate = true;
    return tex;
  }

  const cloudTex = buildVolumetricCloudTexture();
  const planeGeo = new THREE.PlaneGeometry(38, 26);

  interface CloudItem {
    mesh: THREE.Mesh;
    baseX: number;
    speedZ: number;
    driftPhase: number;
  }

  const cloudPlanes: CloudItem[] = [];
  for (let i = 0; i < 72; i++) {
    const z = -120 + (i / 72) * 165;
    const denseStart = z > 6;
    const baseX = (Math.random() - 0.5) * (denseStart ? 24 : 62);
    const baseY = (Math.random() - 0.5) * 22 + 1.5;

    const mat = new THREE.MeshBasicMaterial({
      map: cloudTex,
      color: new THREE.Color().setHSL(0.95 + Math.random() * 0.04, 0.32, 0.87),
      transparent: true,
      opacity: denseStart ? 0.48 : 0.34,
      depthWrite: false,
    });

    const mesh = new THREE.Mesh(planeGeo, mat);
    mesh.position.set(baseX, baseY, z);
    mesh.rotation.z = (Math.random() - 0.5) * 0.4;
    const scale = 0.9 + Math.random() * 1.1;
    mesh.scale.set(scale, scale * 0.75, 1);
    scene.add(mesh);

    cloudPlanes.push({
      mesh,
      baseX,
      speedZ: 2.6 + Math.random() * 2.0,
      driftPhase: Math.random() * Math.PI * 2,
    });
  }

  let pointerX = 0;
  let pointerY = 0;
  let currentSkyBlend = 0;
  let contextLost = false;
  let frameId = 0;

  window.addEventListener("pointermove", (e) => {
    pointerX = (e.clientX / window.innerWidth) * 2 - 1;
    pointerY = -(e.clientY / window.innerHeight) * 2 + 1;
  });

  window.addEventListener("resize", () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
    if (prefersReducedMotion && !contextLost) {
      renderer.render(scene, camera);
    }
  });

  skyCanvas.addEventListener("webglcontextlost", (e) => {
    e.preventDefault();
    contextLost = true;
    cancelAnimationFrame(frameId);
    clearTimeout(frameId);
  });

  skyCanvas.addEventListener("webglcontextrestored", () => {
    contextLost = false;
    tick();
  });

  if (!isSoftwareGl) {
    renderer.compile(scene, camera);
  }

  const clock = new THREE.Clock();

  function afterDraw(cb: () => void) {
    const gl = renderer.getContext() as WebGL2RenderingContext;
    if (!gl || typeof gl.fenceSync !== "function") {
      frameId = window.setTimeout(cb, 80);
      return;
    }
    const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    gl.flush();
    const poll = () => {
      const state = sync ? gl.getSyncParameter(sync, gl.SYNC_STATUS) : gl.SIGNALED;
      if (state === gl.UNSIGNALED) {
        frameId = window.setTimeout(poll, 5);
      } else {
        if (sync) gl.deleteSync(sync);
        frameId = window.setTimeout(cb, 80);
      }
    };
    frameId = window.setTimeout(poll, 5);
  }

  function tick() {
    if (contextLost) return;

    const delta = Math.min(clock.getDelta(), 0.05);
    const elapsed = clock.getElapsedTime();

    camera.position.z = THREE.MathUtils.damp(
      camera.position.z,
      targetCamZ,
      1.8,
      delta,
    );
    fog.density = THREE.MathUtils.damp(fog.density, targetFogDensity, 1.8, delta);
    currentSkyBlend = THREE.MathUtils.damp(currentSkyBlend, skyOpenness, 1.6, delta);

    skyMat.uniforms.uTop.value
      .copy(skyStartTop)
      .lerp(skyEndTop, currentSkyBlend);
    skyMat.uniforms.uMid.value
      .copy(skyStartMid)
      .lerp(skyEndMid, currentSkyBlend);
    skyMat.uniforms.uHorizon.value
      .copy(skyStartHorizon)
      .lerp(skyEndHorizon, currentSkyBlend);
    fog.color.copy(fogStartColor).lerp(fogEndColor, currentSkyBlend);

    starMat.opacity = 0.2 + currentSkyBlend * 0.78;
    starsPoints.rotation.y = elapsed * 0.008;

    const targetX = prefersReducedMotion ? 0 : pointerX * 2.5;
    const targetY = prefersReducedMotion ? 1.4 : 1.4 + pointerY * 1.3;
    camera.position.x = THREE.MathUtils.damp(camera.position.x, targetX, 2.8, delta);
    camera.position.y = THREE.MathUtils.damp(camera.position.y, targetY, 2.8, delta);
    camera.lookAt(
      pointerX * 0.9,
      1.2 + pointerY * 0.7,
      camera.position.z - 50,
    );

    for (let i = 0; i < cloudPlanes.length; i++) {
      const item = cloudPlanes[i];
      if (!prefersReducedMotion) {
        item.mesh.position.z += item.speedZ * delta;
      }
      const side = item.baseX >= 0 ? 1 : -1;
      const corridorClearance =
        Math.abs(item.baseX) < 16 ? side * partFactor * 19 : 0;
      const gentleSway = prefersReducedMotion
        ? 0
        : Math.sin(elapsed * 0.35 + item.driftPhase) * 0.6;
      item.mesh.position.x = THREE.MathUtils.damp(
        item.mesh.position.x,
        item.baseX + corridorClearance + gentleSway,
        1.8,
        delta,
      );
      if (item.mesh.position.z > camera.position.z + 18) {
        item.mesh.position.z = -120;
      }
    }

    renderer.render(scene, camera);

    if (prefersReducedMotion) {
      frameId = window.setTimeout(tick, 220);
      return;
    }

    if (isSoftwareGl) {
      afterDraw(tick);
    } else {
      frameId = requestAnimationFrame(tick);
    }
  }

  tick();
}

initCloudScene();

// ============================================================================
// 2. TRACKS, GENERATED ART, REAL SYNCED AUDIO ENGINE + PLAYER CONTROLS
// ============================================================================
const TRENDING_TRACKS: TrackItem[] = [
  {
    query: "I Wanna Be Yours Arctic Monkeys",
    title: "I Wanna Be Yours",
    artist: "Arctic Monkeys",
    total: 184,
    likes: 24,
    liked: false,
    cover: `${import.meta.env.BASE_URL}src/assets/images/cover_wanna_be_yours_1796562926977.jpg`,
    fallbackGradient: ["#282654", "#553b6e", "#b57c8e"],
    chords: [
      [261.63, 311.13, 392.0],
      [233.08, 293.66, 349.23],
      [207.65, 261.63, 311.13],
      [196.0, 246.94, 293.66],
    ],
    stepMs: 920,
    likers: [
      { name: "Maya Chen", initials: "MC", time: "2h", bg: "#e8dfd5", fg: "#282236" },
      { name: "Leo Park", initials: "LP", time: "5h", bg: "#f2e2dc", fg: "#5c2b3b" },
      { name: "Sara Ito", initials: "SI", time: "1d", bg: "#e2e0ef", fg: "#242447" },
    ],
  },
  {
    query: "Die With A Smile Lady Gaga Bruno Mars",
    title: "Die With A Smile",
    artist: "Lady Gaga & Bruno Mars",
    total: 251,
    likes: 118,
    liked: false,
    cover: `${import.meta.env.BASE_URL}src/assets/images/cover_die_with_a_smile_1796562929524.jpg`,
    fallbackGradient: ["#6e283b", "#a85644", "#deb481"],
    chords: [
      [277.18, 329.63, 415.3],
      [246.94, 311.13, 369.99],
      [220.0, 277.18, 329.63],
      [185.0, 220.0, 277.18],
    ],
    stepMs: 880,
    likers: [
      { name: "Nina Alvarez", initials: "NA", time: "1h", bg: "#f2e1d9", fg: "#572630" },
      { name: "Theo Grant", initials: "TG", time: "3h", bg: "#e4e7ee", fg: "#223047" },
      { name: "June Ota", initials: "JO", time: "6h", bg: "#f5e3e5", fg: "#752638" },
    ],
  },
  {
    query: "Espresso Sabrina Carpenter",
    title: "Espresso",
    artist: "Sabrina Carpenter",
    total: 175,
    likes: 89,
    liked: false,
    cover: `${import.meta.env.BASE_URL}src/assets/images/cover_espresso_1796562928786.jpg`,
    fallbackGradient: ["#345470", "#9e6b7a", "#e8c8a0"],
    chords: [
      [293.66, 349.23, 440.0],
      [329.63, 392.0, 493.88],
      [261.63, 329.63, 392.0],
      [220.0, 261.63, 329.63],
    ],
    stepMs: 640,
    likers: [
      { name: "Rosa Lind", initials: "RL", time: "4h", bg: "#f3eadf", fg: "#4a3628" },
      { name: "Omar Reyes", initials: "OR", time: "2d", bg: "#e5e0ee", fg: "#2a2444" },
      { name: "Chloe Lin", initials: "CL", time: "3d", bg: "#f5e6d3", fg: "#634124" },
    ],
  },
  {
    query: "Sahiba Aditya Rikhari",
    title: "Sahiba",
    artist: "Aditya Rikhari",
    total: 196,
    likes: 76,
    liked: false,
    cover: `${import.meta.env.BASE_URL}src/assets/images/cover_sahiba_1796562928617.jpg`,
    fallbackGradient: ["#3e2c5c", "#7f4466", "#d9a2ab"],
    chords: [
      [246.94, 293.66, 369.99],
      [220.0, 277.18, 329.63],
      [196.0, 246.94, 293.66],
      [185.0, 220.0, 277.18],
    ],
    stepMs: 960,
    likers: [
      { name: "Aanya Verma", initials: "AV", time: "38m", bg: "#f4e1e6", fg: "#6b263d" },
      { name: "Kabir Mehta", initials: "KM", time: "4h", bg: "#e2e2f0", fg: "#2a2b52" },
      { name: "Dev Nair", initials: "DN", time: "1d", bg: "#efe8dc", fg: "#403728" },
    ],
  },
  {
    query: "Raabta Agent Vinod Arijit Singh",
    title: "Raabta",
    artist: "Arijit Singh",
    total: 242,
    likes: 134,
    liked: false,
    cover: `${import.meta.env.BASE_URL}src/assets/images/cover_raabta_1796562929031.jpg`,
    fallbackGradient: ["#1e2144", "#593d6c", "#d6949e"],
    chords: [
      [261.63, 329.63, 392.0],
      [220.0, 261.63, 329.63],
      [174.61, 220.0, 261.63],
      [196.0, 246.94, 293.66],
    ],
    stepMs: 900,
    likers: [
      { name: "Rhea Kapoor", initials: "RK", time: "19m", bg: "#ebe2f2", fg: "#46295c" },
      { name: "Arjun Rao", initials: "AR", time: "2h", bg: "#e2e6f2", fg: "#243154" },
      { name: "Zoya Khan", initials: "ZK", time: "9h", bg: "#f5e1e4", fg: "#6e2434" },
    ],
  },
  {
    query: "Pehle Bhi Main Animal Vishal Mishra",
    title: "Pehle Bhi Main",
    artist: "Vishal Mishra",
    total: 250,
    likes: 102,
    liked: false,
    cover: `${import.meta.env.BASE_URL}src/assets/images/cover_pehle_bhi_main_1796562930396.jpg`,
    fallbackGradient: ["#342148", "#783148", "#d68d92"],
    chords: [
      [220.0, 261.63, 329.63],
      [174.61, 220.0, 261.63],
      [261.63, 329.63, 392.0],
      [196.0, 246.94, 293.66],
    ],
    stepMs: 850,
    likers: [
      { name: "Meera Sen", initials: "MS", time: "50m", bg: "#f5e3e6", fg: "#632234" },
      { name: "Ishaan Roy", initials: "IR", time: "5h", bg: "#e3e8ee", fg: "#263a4d" },
      { name: "Tara Gill", initials: "TG", time: "1d", bg: "#ebe4f0", fg: "#422c59" },
    ],
  },
];

// All DOM references declared upfront (preventing any TDZ issues)
const playerCard = document.querySelector(".player") as HTMLElement;
const coversStack = document.getElementById("coversStack") as HTMLElement;
const loopAudio = document.getElementById("loopAudio") as HTMLAudioElement;
const playerVolume = document.getElementById("playerVolume") as HTMLInputElement;
const volLabel = document.getElementById("volLabel") as HTMLElement;
const muteBtn = document.getElementById("muteBtn") as HTMLButtonElement;
const volIconOn = document.getElementById("volIconOn") as unknown as SVGElement;
const volIconOff = document.getElementById("volIconOff") as unknown as SVGElement;
const loopBtn = document.getElementById("loopBtn") as HTMLButtonElement;
const audioModeLabel = document.getElementById("audioModeLabel") as HTMLElement;
const likeBtn = playerCard.querySelector(".t-like") as HTMLButtonElement;
const likesCountGroup = document.getElementById("likesCountGroup") as HTMLElement;
const likersFaces = document.getElementById("likersFaces") as HTMLElement;
const likersList = document.getElementById("likersList") as HTMLUListElement;
const playBtn = playerCard.querySelector(".play") as HTMLButtonElement;
const prevBtn = playerCard.querySelector(".prev") as HTMLButtonElement;
const nextBtn = playerCard.querySelector(".next") as HTMLButtonElement;
const barEl = playerCard.querySelector(".bar") as HTMLElement;
const barFill = playerCard.querySelector(".bar-fill") as HTMLElement;
const barThumb = playerCard.querySelector(".bar-thumb") as HTMLElement;
const elapsedEl = playerCard.querySelector(".elapsed") as HTMLElement;
const durationEl = playerCard.querySelector(".duration") as HTMLElement;
const playerTitleSwap = playerCard.querySelector(
  ".track-title .t-text-swap",
) as HTMLElement;
const playerArtistSwap = playerCard.querySelector(
  ".track-artist .t-text-swap",
) as HTMLElement;

const stageContent = document.getElementById("stageContent") as HTMLElement;
const railFill = document.getElementById("railFill") as HTMLElement;
const dots = Array.from(document.querySelectorAll<HTMLButtonElement>(".dot"));
const backBtn = document.getElementById("backBtn") as HTMLButtonElement;
const sfxToggleBtn = document.getElementById("sfxToggleBtn") as HTMLButtonElement;
const sfxToggleLabel = document.getElementById("sfxToggleLabel") as HTMLElement;
const eyebrowEl = document.getElementById("eyebrow") as HTMLElement;
const titleEl = document.getElementById("title") as HTMLElement;
const subtitleEl = document.getElementById("subtitle") as HTMLElement;
const dynamicArea = document.getElementById("dynamicArea") as HTMLElement;
const actionsEl = document.getElementById("actions") as HTMLElement;

// Story & Player State (declared upfront cleanly)
let currentStepIndex = 0;
let calendarPhase: "year" | "month" | "day" = "year";
let yearEra: "2000s" | "1980s" = "2000s";
let pickedYear: number | null = null;
let pickedMonthIdx: number | null = null;
let pickedDay: number | null = null;
let signData: ConstellationInfo | null = null;
let mirrorStep = 0;
let mirrorAnswers: Array<number | null> = [null, null, null];
let userDisplayName = "";
let noCount = 0;
let yesScale = 1;
let floatingNoBtn: HTMLButtonElement | null = null;
let isTransitioning = false;
let activeGsapTweens: gsap.core.Animation[] = [];

let activeTrackIdx = 0;
let isPlaying = false;
let isLooping = true;
let isMuted = false;
let currentVolume = 0.7;
let savedVolumeBeforeMute = 0.7;
let playbackMode: "idle" | "audio" | "synth" = "idle";
let currentTimeSec = 0;
let currentDurationSec = TRENDING_TRACKS[0].total;
let previewAbortController: AbortController | null = null;
const previewUrlCache = new Map<number, string | null>();
let isDraggingSeek = false;

let synthMasterGain: GainNode | null = null;
let synthNoteTimer: number | null = null;
let synthClockTimer: number | null = null;
let synthStepIdx = 0;

// SFX Toggle wiring
sfxToggleBtn.addEventListener("click", () => {
  sfxEnabled = !sfxEnabled;
  sfxToggleBtn.classList.toggle("is-on", sfxEnabled);
  sfxToggleBtn.setAttribute("aria-pressed", String(sfxEnabled));
  sfxToggleLabel.textContent = sfxEnabled ? "SFX" : "Muted";
  if (sfxEnabled) playSfx("select");
});

// Build stacked cover art images with fallback safety
const coverImgs: HTMLImageElement[] = TRENDING_TRACKS.map((tr, i) => {
  const img = document.createElement("img");
  img.className = `cover${i === 0 ? " is-active" : ""}`;
  img.width = 116;
  img.height = 116;
  img.alt = `${tr.title} cover art`;
  img.referrerPolicy = "no-referrer";
  img.src = tr.cover;
  img.onerror = () => {
    img.onerror = null;
    img.src = makeFallbackCover(...tr.fallbackGradient);
  };
  if (i > 0) img.setAttribute("aria-hidden", "true");
  coversStack.appendChild(img);
  return img;
});

function ensureSynthMaster(): AudioContext | null {
  const ctx = getSharedAudioCtx();
  if (!ctx) return null;
  if (!synthMasterGain) {
    synthMasterGain = ctx.createGain();
    synthMasterGain.gain.value = isMuted ? 0 : currentVolume;
    synthMasterGain.connect(ctx.destination);
  }
  return ctx;
}

function stopSynthEngine() {
  if (synthNoteTimer !== null) {
    clearInterval(synthNoteTimer);
    synthNoteTimer = null;
  }
  if (synthClockTimer !== null) {
    clearInterval(synthClockTimer);
    synthClockTimer = null;
  }
}

function playSynthChord(freqs: number[], durationSec: number) {
  const ctx = ensureSynthMaster();
  if (!ctx || !synthMasterGain || isMuted || currentVolume <= 0.005) return;
  const now = ctx.currentTime;
  freqs.forEach((freq, idx) => {
    const osc = ctx.createOscillator();
    const noteGain = ctx.createGain();
    osc.type = idx === 0 ? "triangle" : "sine";
    osc.frequency.setValueAtTime(freq, now + idx * 0.045);

    noteGain.gain.setValueAtTime(0.0001, now + idx * 0.045);
    noteGain.gain.linearRampToValueAtTime(0.042, now + idx * 0.045 + 0.07);
    noteGain.gain.exponentialRampToValueAtTime(
      0.0001,
      now + idx * 0.045 + durationSec,
    );

    osc.connect(noteGain);
    noteGain.connect(synthMasterGain!);
    osc.start(now + idx * 0.045);
    osc.stop(now + idx * 0.045 + durationSec + 0.05);
  });
}

function startSynthEngine() {
  stopSynthEngine();
  playbackMode = "synth";
  const track = TRENDING_TRACKS[activeTrackIdx];
  currentDurationSec = track.total;
  audioModeLabel.textContent = "Ambient synth · Playing";
  updateProgressUI();

  const triggerChord = () => {
    if (!isPlaying || playbackMode !== "synth") return;
    const chord = track.chords[synthStepIdx % track.chords.length];
    playSynthChord(chord, (track.stepMs / 1000) * 1.35);
    synthStepIdx += 1;
  };

  triggerChord();
  synthNoteTimer = window.setInterval(triggerChord, track.stepMs);

  let lastTick = performance.now();
  synthClockTimer = window.setInterval(() => {
    if (!isPlaying || playbackMode !== "synth") return;
    const now = performance.now();
    const dt = (now - lastTick) / 1000;
    lastTick = now;
    currentTimeSec += dt;
    if (currentTimeSec >= currentDurationSec) {
      if (isLooping) {
        currentTimeSec = 0;
      } else {
        void selectAndPlayTrack((activeTrackIdx + 1) % TRENDING_TRACKS.length);
        return;
      }
    }
    updateProgressUI();
  }, 200);
}

const fmtTime = (sec: number): string => {
  const s = Math.max(0, Math.floor(sec));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
};

const csRoot = getComputedStyle(document.documentElement);
const cssNum = (name: string, fb: number): number => {
  const v = parseFloat(csRoot.getPropertyValue(name));
  return Number.isFinite(v) ? v : fb;
};

function setDigits(container: HTMLElement, str: string) {
  const prev = (container.textContent || "").replace(/\s+/g, "");
  if (prev === str) return;
  let same = 0;
  while (same < prev.length && same < str.length && prev[same] === str[same]) {
    same++;
  }
  container.classList.remove("is-animating");
  container.replaceChildren();
  const chars = str.split("");
  chars.forEach((ch, i) => {
    const span = document.createElement("span");
    span.className = "t-digit";
    span.textContent = ch;
    if (i < same) span.dataset.same = "";
    if (i === chars.length - 2) span.dataset.stagger = "1";
    else if (i === chars.length - 1) span.dataset.stagger = "2";
    container.appendChild(span);
  });
  void container.offsetHeight;
  container.classList.add("is-animating");
}

function swapText(node: HTMLElement & { _swapTimer?: number }, text: string) {
  if (node.textContent === text && !node.classList.contains("is-exit")) return;
  if (node._swapTimer) clearTimeout(node._swapTimer);
  node.classList.remove("is-enter-start");
  node.classList.add("is-exit");
  node._swapTimer = window.setTimeout(() => {
    node.textContent = text;
    node.classList.remove("is-exit");
    node.classList.add("is-enter-start");
    void node.offsetWidth;
    node.classList.remove("is-enter-start");
  }, cssNum("--text-swap-dur", 165));
}

function extractCoverTint(img: HTMLImageElement) {
  try {
    const c = document.createElement("canvas");
    c.width = 8;
    c.height = 8;
    const x = c.getContext("2d");
    if (!x) return;
    x.drawImage(img, 0, 0, 8, 8);
    const d = x.getImageData(0, 0, 8, 8).data;

    const region = (x0: number, y0: number): string => {
      let r = 0,
        g = 0,
        b = 0,
        n = 0;
      for (let yy = y0; yy < y0 + 4; yy++) {
        for (let xx = x0; xx < x0 + 4; xx++) {
          const idx = (yy * 8 + xx) * 4;
          r += d[idx];
          g += d[idx + 1];
          b += d[idx + 2];
          n++;
        }
      }
      r /= n;
      g /= n;
      b /= n;
      const gray = (r + g + b) / 3;
      const boost = (v: number) =>
        Math.round(Math.min(255, Math.max(0, gray + (v - gray) * 1.35)));
      return `rgb(${boost(r)},${boost(g)},${boost(b)})`;
    };

    playerCard.style.setProperty("--cover-a", region(0, 0));
    playerCard.style.setProperty("--cover-b", region(4, 0));
    playerCard.style.setProperty("--cover-c", region(0, 4));

    let sum = 0;
    let sq = 0;
    for (let k = 0; k < 64; k++) {
      const lum =
        0.2126 * d[k * 4] + 0.7152 * d[k * 4 + 1] + 0.0722 * d[k * 4 + 2];
      sum += lum;
      sq += lum * lum;
    }
    const mean = sum / 64;
    const sd = Math.sqrt(Math.max(0, sq / 64 - mean * mean));
    const hc = cssNum("--tint-high-contrast", 0.58);
    playerCard.style.setProperty("--tint-strength", sd > 48 ? String(hc) : "1");
  } catch {
    const fb = TRENDING_TRACKS[activeTrackIdx].fallbackGradient;
    playerCard.style.setProperty("--cover-a", fb[0]);
    playerCard.style.setProperty("--cover-b", fb[1]);
    playerCard.style.setProperty("--cover-c", fb[2]);
  }
}

function tintWhenReady(img: HTMLImageElement) {
  if (img.complete && img.naturalWidth > 0) {
    extractCoverTint(img);
  } else {
    img.addEventListener(
      "load",
      () => {
        if (img.classList.contains("is-active")) extractCoverTint(img);
      },
      { once: true },
    );
  }
}

// Play/Pause morphing SVG animation
const ppA = playBtn.querySelector(".pp-a") as SVGPathElement;
const ppB = playBtn.querySelector(".pp-b") as SVGPathElement;
const PP = {
  a: [
    [8, 5, 13.5, 8.5, 13.5, 15.5, 8, 19],
    [6.5, 5.5, 9.5, 5.5, 9.5, 18.5, 6.5, 18.5],
  ],
  b: [
    [13.5, 8.5, 19, 12, 19, 12, 13.5, 15.5],
    [14.5, 5.5, 17.5, 5.5, 17.5, 18.5, 14.5, 18.5],
  ],
};
const ppCur = { a: PP.a[0].slice(), b: PP.b[0].slice() };
let ppRaf = 0;

function ppPathD(p: number[]): string {
  const f = (n: number) => n.toFixed(3);
  return `M${f(p[0])} ${f(p[1])}L${f(p[2])} ${f(p[3])}L${f(p[4])} ${f(p[5])}L${f(p[6])} ${f(p[7])}Z`;
}

function morphPlayIcon(playing: boolean) {
  const k = playing ? 1 : 0;
  const from = { a: ppCur.a.slice(), b: ppCur.b.slice() };
  cancelAnimationFrame(ppRaf);
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const dur = reduced ? 0 : cssNum("--pp-dur", 250);
  const t0 = performance.now();
  const easeOutCubic = (x: number) => 1 - Math.pow(1 - x, 3);

  function step(now: number) {
    const p = dur ? Math.min(1, Math.max(0, (now - t0) / dur)) : 1;
    const q = easeOutCubic(p);
    (["a", "b"] as const).forEach((key) => {
      for (let i = 0; i < 8; i++) {
        ppCur[key][i] = from[key][i] + (PP[key][k][i] - from[key][i]) * q;
      }
    });
    ppA.setAttribute("d", ppPathD(ppCur.a));
    ppB.setAttribute("d", ppPathD(ppCur.b));
    if (p < 1) ppRaf = requestAnimationFrame(step);
  }
  step(t0);
}

function setPlayButtonVisual(playing: boolean) {
  if (playBtn.classList.contains("is-playing") !== playing) {
    morphPlayIcon(playing);
  }
  playBtn.classList.toggle("is-playing", playing);
  playBtn.setAttribute("aria-pressed", String(playing));
  playBtn.setAttribute("aria-label", playing ? "Pause" : "Play");
}

function updateProgressUI() {
  const dur = Math.max(1, currentDurationSec);
  const pct = Math.min(1, Math.max(0, currentTimeSec / dur));
  barFill.style.setProperty("--p", pct.toFixed(4));
  barThumb.style.setProperty("--p", pct.toFixed(4));
  elapsedEl.textContent = fmtTime(currentTimeSec);
  setDigits(durationEl, fmtTime(dur));
  barEl.setAttribute("aria-valuemax", String(Math.round(dur)));
  barEl.setAttribute("aria-valuenow", String(Math.round(currentTimeSec)));
  barEl.setAttribute(
    "aria-valuetext",
    `${fmtTime(currentTimeSec)} of ${fmtTime(dur)}`,
  );
}

function renderLikersForTrack(trackIndex: number) {
  const track = TRENDING_TRACKS[trackIndex];
  const activeLikers: Liker[] = track.liked
    ? [
        {
          name: userDisplayName.trim() || "You",
          initials: (userDisplayName.trim().slice(0, 2) || "YO").toUpperCase(),
          time: "Just now",
          bg: "#f5dde0",
          fg: "#8c263b",
          isSelf: true,
        },
        ...track.likers,
      ]
    : [...track.likers];

  const avatarGroup = document.createElement("span");
  avatarGroup.className = "t-avatar-group";
  activeLikers.slice(0, 3).forEach((person) => {
    const outer = document.createElement("span");
    outer.className = "t-avatar";
    const inner = document.createElement("span");
    inner.className = "t-av";
    inner.style.setProperty("--av-bg", person.bg);
    inner.style.setProperty("--av-fg", person.fg);
    inner.style.setProperty("--av-size", "24px");
    inner.setAttribute("role", "img");
    inner.setAttribute("aria-label", person.name);
    inner.textContent = person.initials;
    outer.appendChild(inner);
    avatarGroup.appendChild(outer);
  });

  const avatars = Array.from(avatarGroup.querySelectorAll<HTMLElement>(".t-avatar"));
  const setShifts = (hoverIdx: number | null, phase: "in" | "out") => {
    const lift = cssNum("--avatar-lift", -4);
    const falloff = cssNum("--avatar-falloff", 0.45);
    const scale = cssNum("--avatar-scale", 1.07);
    const tf =
      phase === "out"
        ? "cubic-bezier(0.34, 3.2, 0.64, 1)"
        : "cubic-bezier(0.22, 1, 0.36, 1)";
    const shifts = avatars.map((_, i) =>
      hoverIdx === null ? 0 : lift * Math.pow(falloff, Math.abs(i - hoverIdx)),
    );
    avatars.forEach((el, i) => {
      el.style.transitionTimingFunction = tf;
      el.style.setProperty("--shift", `${shifts[i].toFixed(3)}px`);
      el.style.setProperty("--scale-active", i === hoverIdx ? String(scale) : "1");
      el.style.setProperty(
        "--cut-dy",
        `${(i < shifts.length - 1 ? shifts[i + 1] - shifts[i] : 0).toFixed(3)}px`,
      );
    });
  };
  avatars.forEach((el, i) => {
    el.addEventListener("mouseenter", () => setShifts(i, "in"));
  });
  avatarGroup.addEventListener("mouseleave", () => setShifts(null, "out"));

  likersFaces.replaceChildren(avatarGroup);

  likersList.replaceChildren();
  activeLikers.forEach((person) => {
    const li = document.createElement("li");
    li.innerHTML = `
      <span class="t-av" style="--av-bg:${person.bg};--av-fg:${person.fg};--av-size:24px" role="img" aria-label="${person.name}">${person.initials}</span>
      <span class="liker-name">${person.name}</span>
      <span class="liker-time">${person.time}</span>
    `;
    likersList.appendChild(li);
  });
}

function syncVolumeUI() {
  const effectiveVol = isMuted ? 0 : currentVolume;
  loopAudio.volume = effectiveVol;
  loopAudio.muted = isMuted;
  if (synthMasterGain && sharedAudioCtx) {
    synthMasterGain.gain.setTargetAtTime(
      effectiveVol,
      sharedAudioCtx.currentTime,
      0.04,
    );
  }
  playerVolume.value = String(effectiveVol);
  volLabel.textContent = `${Math.round(effectiveVol * 100)}%`;
  muteBtn.setAttribute("aria-pressed", String(isMuted));
  muteBtn.setAttribute("aria-label", isMuted ? "Unmute audio" : "Mute audio");
  volIconOn.toggleAttribute("hidden", isMuted || effectiveVol <= 0.005);
  volIconOff.toggleAttribute("hidden", !(isMuted || effectiveVol <= 0.005));
}

function syncPlayerTrackVisuals(trackIdx: number) {
  const tr = TRENDING_TRACKS[trackIdx];
  coverImgs.forEach((img, i) => {
    const on = i === trackIdx;
    img.classList.toggle("is-active", on);
    if (on) img.removeAttribute("aria-hidden");
    else img.setAttribute("aria-hidden", "true");
  });
  tintWhenReady(coverImgs[trackIdx]);
  swapText(playerTitleSwap, tr.title);
  swapText(playerArtistSwap, tr.artist);

  likeBtn.dataset.liked = String(tr.liked);
  likeBtn.setAttribute("aria-pressed", String(tr.liked));
  likeBtn.setAttribute("aria-label", tr.liked ? "Unlike" : "Like");
  setDigits(likesCountGroup, String(tr.likes));
  renderLikersForTrack(trackIdx);

  if (currentStepIndex === 0) {
    refreshSongTilesHighlight();
  }
  if (currentStepIndex === 5) {
    refreshKeepsakePreview();
  }
}

async function fetchTrackPreviewUrl(
  trackIdx: number,
  signal: AbortSignal,
): Promise<string | null> {
  if (previewUrlCache.has(trackIdx)) {
    return previewUrlCache.get(trackIdx) ?? null;
  }
  const track = TRENDING_TRACKS[trackIdx];
  try {
    const endpoint = `https://itunes.apple.com/search?term=${encodeURIComponent(track.query)}&media=music&limit=3`;
    const res = await fetch(endpoint, { signal });
    if (!res.ok) throw new Error("iTunes fetch failed");
    const json = (await res.json()) as { results?: Array<{ previewUrl?: string }> };
    const url = json.results?.find((r) => Boolean(r.previewUrl))?.previewUrl ?? null;
    previewUrlCache.set(trackIdx, url);
    return url;
  } catch (err) {
    if ((err as Error).name === "AbortError") throw err;
    previewUrlCache.set(trackIdx, null);
    return null;
  }
}

async function selectAndPlayTrack(trackIdx: number) {
  const normalizedIdx =
    ((trackIdx % TRENDING_TRACKS.length) + TRENDING_TRACKS.length) %
    TRENDING_TRACKS.length;

  activeTrackIdx = normalizedIdx;
  const track = TRENDING_TRACKS[activeTrackIdx];

  if (previewAbortController) {
    previewAbortController.abort();
  }
  previewAbortController = new AbortController();
  const { signal } = previewAbortController;

  stopSynthEngine();
  loopAudio.pause();
  currentTimeSec = 0;
  currentDurationSec = track.total;
  synthStepIdx = 0;

  isPlaying = true;
  setPlayButtonVisual(true);
  syncPlayerTrackVisuals(activeTrackIdx);
  updateProgressUI();
  audioModeLabel.textContent = "Loading preview...";

  try {
    const previewUrl = await fetchTrackPreviewUrl(activeTrackIdx, signal);
    if (signal.aborted) return;

    if (previewUrl) {
      playbackMode = "audio";
      loopAudio.src = previewUrl;
      loopAudio.loop = isLooping;
      loopAudio.currentTime = 0;
      syncVolumeUI();
      await loopAudio.play();
      audioModeLabel.textContent = isLooping
        ? "Preview · Looping"
        : "Preview · Playing";
      if (Number.isFinite(loopAudio.duration) && loopAudio.duration > 0) {
        currentDurationSec = loopAudio.duration;
      }
      updateProgressUI();
    } else {
      startSynthEngine();
    }
  } catch (err) {
    if ((err as Error).name === "AbortError") return;
    startSynthEngine();
  }
}

function togglePlayPause() {
  if (playbackMode === "idle") {
    void selectAndPlayTrack(activeTrackIdx);
    return;
  }

  if (isPlaying) {
    isPlaying = false;
    setPlayButtonVisual(false);
    if (playbackMode === "audio") {
      loopAudio.pause();
      audioModeLabel.textContent = "Preview · Paused";
    } else {
      stopSynthEngine();
      audioModeLabel.textContent = "Ambient synth · Paused";
    }
  } else {
    isPlaying = true;
    setPlayButtonVisual(true);
    if (playbackMode === "audio") {
      if (currentTimeSec >= currentDurationSec - 0.1) {
        loopAudio.currentTime = 0;
      }
      loopAudio.play().catch(() => startSynthEngine());
      audioModeLabel.textContent = isLooping
        ? "Preview · Looping"
        : "Preview · Playing";
    } else {
      if (currentTimeSec >= currentDurationSec - 0.1) {
        currentTimeSec = 0;
      }
      startSynthEngine();
    }
  }
  if (currentStepIndex === 0) refreshSongTilesHighlight();
}

function seekToTime(targetSec: number) {
  const clamped = Math.min(currentDurationSec, Math.max(0, targetSec));
  currentTimeSec = clamped;
  if (playbackMode === "audio" && Number.isFinite(loopAudio.duration)) {
    loopAudio.currentTime = Math.min(loopAudio.duration, clamped);
  }
  updateProgressUI();
}

loopAudio.addEventListener("loadedmetadata", () => {
  if (playbackMode === "audio" && Number.isFinite(loopAudio.duration)) {
    currentDurationSec = loopAudio.duration;
    updateProgressUI();
  }
});

loopAudio.addEventListener("timeupdate", () => {
  if (playbackMode === "audio" && !isDraggingSeek) {
    currentTimeSec = loopAudio.currentTime;
    if (Number.isFinite(loopAudio.duration) && loopAudio.duration > 0) {
      currentDurationSec = loopAudio.duration;
    }
    updateProgressUI();
  }
});

loopAudio.addEventListener("ended", () => {
  if (playbackMode !== "audio") return;
  if (!isLooping) {
    void selectAndPlayTrack((activeTrackIdx + 1) % TRENDING_TRACKS.length);
  }
});

playBtn.addEventListener("click", () => {
  playSfx("tap");
  togglePlayPause();
});
prevBtn.addEventListener("click", () => {
  playSfx("tap");
  void selectAndPlayTrack(activeTrackIdx - 1);
});
nextBtn.addEventListener("click", () => {
  playSfx("tap");
  void selectAndPlayTrack(activeTrackIdx + 1);
});

playerCard.querySelectorAll<HTMLButtonElement>(".seek").forEach((btn) => {
  btn.addEventListener("click", () => {
    playSfx("tap");
    const delta = Number(btn.dataset.seek || 0);
    if (playbackMode === "idle") {
      currentTimeSec = Math.min(
        currentDurationSec,
        Math.max(0, currentTimeSec + delta),
      );
      updateProgressUI();
    } else {
      seekToTime(currentTimeSec + delta);
    }
  });
});

playerVolume.addEventListener("input", () => {
  const val = parseFloat(playerVolume.value);
  currentVolume = Math.max(0, Math.min(1, val));
  isMuted = currentVolume <= 0.005;
  if (!isMuted) savedVolumeBeforeMute = currentVolume;
  syncVolumeUI();
});

muteBtn.addEventListener("click", () => {
  playSfx("tap");
  if (isMuted || currentVolume <= 0.005) {
    isMuted = false;
    currentVolume = savedVolumeBeforeMute > 0.05 ? savedVolumeBeforeMute : 0.7;
  } else {
    savedVolumeBeforeMute = currentVolume;
    isMuted = true;
  }
  syncVolumeUI();
});

loopBtn.addEventListener("click", () => {
  playSfx("tap");
  isLooping = !isLooping;
  loopAudio.loop = isLooping;
  loopBtn.classList.toggle("is-looping", isLooping);
  loopBtn.setAttribute("aria-pressed", String(isLooping));
  loopBtn.title = isLooping ? "Repeat track: On" : "Repeat track: Off (Auto-Next)";
  if (playbackMode === "audio" && isPlaying) {
    audioModeLabel.textContent = isLooping
      ? "Preview · Looping"
      : "Preview · Playing";
  }
});

function seekFromClientX(clientX: number) {
  const rect = barEl.getBoundingClientRect();
  const ratio = Math.min(1, Math.max(0, (clientX - rect.left) / rect.width));
  seekToTime(ratio * currentDurationSec);
}

barEl.addEventListener("pointerdown", (e) => {
  isDraggingSeek = true;
  barEl.classList.add("is-seeking");
  barEl.setPointerCapture(e.pointerId);
  seekFromClientX(e.clientX);
});
barEl.addEventListener("pointermove", (e) => {
  if (isDraggingSeek) seekFromClientX(e.clientX);
});
barEl.addEventListener("pointerup", () => {
  isDraggingSeek = false;
  barEl.classList.remove("is-seeking");
});
barEl.addEventListener("pointercancel", () => {
  isDraggingSeek = false;
  barEl.classList.remove("is-seeking");
});
barEl.addEventListener("keydown", (e) => {
  if (e.key === "ArrowRight") {
    e.preventDefault();
    seekToTime(currentTimeSec + 5);
  } else if (e.key === "ArrowLeft") {
    e.preventDefault();
    seekToTime(currentTimeSec - 5);
  } else if (e.key === "Home") {
    e.preventDefault();
    seekToTime(0);
  } else if (e.key === "End") {
    e.preventDefault();
    seekToTime(currentDurationSec);
  }
});

window.addEventListener("keydown", (e) => {
  if (e.code !== "Space") return;
  const tag = (document.activeElement?.tagName || "").toLowerCase();
  if (tag === "button" || tag === "input" || tag === "a" || tag === "textarea") {
    return;
  }
  e.preventDefault();
  togglePlayPause();
});

let burstTimer: number | null = null;
function triggerLikeBurst() {
  const dist = cssNum("--like-particle-dist", 22);
  const base = cssNum("--like-particle-dur", 680);
  let maxT = 0;
  likeBtn.querySelectorAll<HTMLElement>(".t-like-particles i").forEach((p, i) => {
    const a = (i / 8) * Math.PI * 2 + (Math.random() - 0.5) * 0.6;
    const d = dist * (0.8 + Math.random() * 0.5);
    const dur = base * (0.8 + Math.random() * 0.4);
    const delay = Math.random() * 45;
    maxT = Math.max(maxT, dur + delay);
    p.style.setProperty("--px", `${(Math.cos(a) * d).toFixed(2)}px`);
    p.style.setProperty("--py", `${(Math.sin(a) * d).toFixed(2)}px`);
    p.style.setProperty("--pdur", `${dur.toFixed(0)}ms`);
    p.style.setProperty("--pdelay", `${delay.toFixed(0)}ms`);
    p.style.setProperty("--psize", (0.8 + Math.random() * 0.5).toFixed(2));
    p.style.setProperty("--p-end-scale", (0.4 + Math.random() * 0.4).toFixed(2));
  });
  if (burstTimer !== null) clearTimeout(burstTimer);
  likeBtn.classList.remove("is-bursting");
  void likeBtn.offsetWidth;
  likeBtn.classList.add("is-bursting");
  burstTimer = window.setTimeout(
    () => likeBtn.classList.remove("is-bursting"),
    maxT + 25,
  );
}

likeBtn.addEventListener("click", () => {
  const tr = TRENDING_TRACKS[activeTrackIdx];
  tr.liked = !tr.liked;
  tr.likes += tr.liked ? 1 : -1;
  likeBtn.dataset.liked = String(tr.liked);
  likeBtn.setAttribute("aria-pressed", String(tr.liked));
  likeBtn.setAttribute("aria-label", tr.liked ? "Unlike" : "Like");
  if (tr.liked) {
    playSfx("like");
    triggerLikeBurst();
  } else {
    playSfx("tap");
  }
  setDigits(likesCountGroup, String(tr.likes));
  renderLikersForTrack(activeTrackIdx);
});

const accEl = playerCard.querySelector(".t-acc") as HTMLElement;
const accTrigger = accEl.querySelector(".t-acc-trigger") as HTMLButtonElement;
accTrigger.addEventListener("click", () => {
  playSfx("tap");
  const open = accEl.dataset.open !== "true";
  accEl.dataset.open = String(open);
  accTrigger.setAttribute("aria-expanded", String(open));
});

// ============================================================================
// 3. STORY FLOW: SOUNDTRACK -> CALENDAR -> STAR CHART -> THE MIRROR -> QUESTION -> KEEPSAKE
// ============================================================================
const MIRROR_QUESTIONS: MirrorQuestion[] = [
  {
    prompt:
      "A sealed envelope holds the exact date you meet the person who changes your life. Do you open it?",
    options: [
      {
        label: "Open it right now",
        insight:
          "You choose clarity over suspense — you would rather prepare your heart than be caught unguarded.",
        trait: "realist",
      },
      {
        label: "Burn it unread",
        insight:
          "You guard the magic of timing — spoilers cheapen a story you would rather feel unfold in real time.",
        trait: "romantic",
      },
    ],
  },
  {
    prompt:
      "For one day, a quiet number floats above everyone you pass. What do you choose it to measure?",
    options: [
      {
        label: "How often they thought of you this week",
        insight:
          "You tune into unspoken reciprocity — the quiet proof that someone carries you in their mind without saying it.",
        trait: "romantic",
      },
      {
        label: "The last thing they lied about",
        insight:
          "You trust observation over flattery — an uncomfortable truth always beats a polished illusion.",
        trait: "realist",
      },
      {
        label: "How close they are to their happiest day",
        insight:
          "You carry rare empathy — you naturally sense the unseen weather inside a room before a word is spoken.",
        trait: "idealist",
      },
    ],
  },
  {
    prompt:
      "You spend a whole winter snowed in with an exact clone of your own personality. How does it end?",
    options: [
      {
        label: "Unstoppable best friends",
        insight:
          "You genuinely enjoy your own mind — midnight tangents, niche humor, and zero need to perform.",
        trait: "idealist",
      },
      {
        label: "Rivals within forty-eight hours",
        insight:
          "Unmistakable main-character willpower — two minds that sharp were never meant to share one thermostat.",
        trait: "realist",
      },
      {
        label: "Quiet roommates who simply get it",
        insight:
          "You prize peaceful autonomy — rare ease in companionable silence without filling every second.",
        trait: "observer",
      },
    ],
  },
];

const ARCHETYPES: Record<ArchetypeKey, ArchetypeProfile> = {
  romantic: {
    label: "Midnight Romantic",
    tagline: "Protects the mystery of timing and notices every unspoken signal.",
    keepsakeLine: "May the best chapters still arrive unspoiled and right on time.",
  },
  realist: {
    label: "Velvet Realist",
    tagline: "Sharp-eyed, impossible to bluff, and quietly soft beneath the armor.",
    keepsakeLine: "Rare clarity paired with a heart that only opens for what is real.",
  },
  observer: {
    label: "Quiet Observer",
    tagline: "Finds peace in stillness and reads people ten steps ahead.",
    keepsakeLine: "Keep moving at your own calm frequency — the right people hear it.",
  },
  idealist: {
    label: "Luminous Idealist",
    tagline: "Carries warmth into every room and secretly roots for happy endings.",
    keepsakeLine: "Your warmth leaves a quiet glow everywhere you linger.",
  },
};

const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

const WEEKDAYS = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
];

function cleanupStepAnimations() {
  activeGsapTweens.forEach((tw) => tw.kill());
  activeGsapTweens = [];
}

function cleanupFloatingNoBtn() {
  if (floatingNoBtn) {
    floatingNoBtn.remove();
    floatingNoBtn = null;
  }
}

function transitionStage(renderCallback: () => void, sfx: SfxKind = "step") {
  if (isTransitioning) return;
  cleanupFloatingNoBtn();
  cleanupStepAnimations();
  playSfx(sfx);
  isTransitioning = true;
  stageContent.classList.add("is-leaving");

  window.setTimeout(() => {
    renderCallback();
    stageContent.classList.remove("is-leaving");
    stageContent.classList.add("is-entering");
    void stageContent.offsetWidth;

    requestAnimationFrame(() => {
      stageContent.classList.remove("is-entering");
    });

    window.setTimeout(() => {
      isTransitioning = false;
    }, 260);
  }, 195);
}

function setProgress(stepIndex: number) {
  currentStepIndex = stepIndex;
  const pct = (stepIndex / (dots.length - 1)) * 100;
  railFill.style.width = `${pct}%`;

  dots.forEach((dot, idx) => {
    const isDone = idx < stepIndex;
    const isActive = idx === stepIndex;
    dot.classList.toggle("done", isDone);
    dot.classList.toggle("active", isActive);
    dot.disabled = !isDone;
  });

  backBtn.hidden = stepIndex === 0 || stepIndex === 5;

  // Unlock hidden-until-scroll Gravity Letters finale strictly after Step 6
  const isFinale = stepIndex === 5;
  const shell = document.getElementById("appScrollShell");
  const gravitySec = document.getElementById("gravitySection");
  if (shell) {
    shell.classList.toggle("can-reveal-easter", isFinale);
    if (!isFinale) {
      shell.scrollTo({ top: 0, behavior: "auto" });
    }
  }
  if (gravitySec) {
    gravitySec.hidden = !isFinale;
  }
  gravityLettersCtrl?.setUnlocked(isFinale);

  const t = stepIndex / (dots.length - 1);
  targetCamZ = 36 - t * 84;
  targetFogDensity = 0.022 - t * 0.017;
  partFactor = Math.min(1, t * 1.25);
  skyOpenness = t;
}

dots.forEach((dot) => {
  dot.addEventListener("click", () => {
    const target = Number(dot.dataset.step);
    if (Number.isNaN(target) || target >= currentStepIndex) return;
    if (target === 0) transitionStage(showSongStep, "tap");
    else if (target === 1) transitionStage(showYearStep, "tap");
    else if (target === 2 && signData) transitionStage(showConstellationStep, "tap");
    else if (target === 3) {
      mirrorStep = 0;
      transitionStage(showMirrorStep, "tap");
    } else if (target === 4) transitionStage(showTrapStep, "tap");
  });
});

backBtn.addEventListener("click", () => {
  if (currentStepIndex === 1) {
    if (calendarPhase === "day") transitionStage(showMonthStep, "tap");
    else if (calendarPhase === "month") transitionStage(showYearStep, "tap");
    else transitionStage(showSongStep, "tap");
  } else if (currentStepIndex === 2) {
    transitionStage(showDayStep, "tap");
  } else if (currentStepIndex === 3) {
    if (mirrorStep > 0) {
      mirrorStep -= 1;
      transitionStage(showMirrorStep, "tap");
    } else {
      transitionStage(showConstellationStep, "tap");
    }
  } else if (currentStepIndex === 4) {
    mirrorStep = MIRROR_QUESTIONS.length - 1;
    transitionStage(showMirrorStep, "tap");
  }
});

function getConstellation(month: number, day: number): ConstellationInfo {
  if ((month === 3 && day >= 21) || (month === 4 && day <= 19)) {
    return {
      sign: "Aries",
      dateRange: "Mar 21 – Apr 19",
      element: "Fire",
      ruler: "Mars",
      note: "First to leap into an adventure, last to pretend you didn't mean every word.",
      stars: [[22, 34], [52, 42], [74, 56], [82, 72]],
      lines: [[0, 1], [1, 2], [2, 3]],
    };
  }
  if ((month === 4 && day >= 20) || (month === 5 && day <= 20)) {
    return {
      sign: "Taurus",
      dateRange: "Apr 20 – May 20",
      element: "Earth",
      ruler: "Venus",
      note: "Unrushed taste, steady warmth, and quiet standards nobody can counterfeit.",
      stars: [[20, 26], [42, 44], [54, 52], [44, 62], [26, 74], [78, 34], [72, 68]],
      lines: [[0, 1], [1, 2], [2, 3], [3, 4], [2, 5], [3, 6]],
    };
  }
  if ((month === 5 && day >= 21) || (month === 6 && day <= 20)) {
    return {
      sign: "Gemini",
      dateRange: "May 21 – Jun 20",
      element: "Air",
      ruler: "Mercury",
      note: "Quick wit, vivid curiosity, and midnight conversations that run past sunrise.",
      stars: [[32, 20], [66, 24], [36, 48], [62, 50], [28, 78], [70, 78]],
      lines: [[0, 1], [0, 2], [2, 4], [1, 3], [3, 5], [2, 3]],
    };
  }
  if ((month === 6 && day >= 21) || (month === 7 && day <= 22)) {
    return {
      sign: "Cancer",
      dateRange: "Jun 21 – Jul 22",
      element: "Water",
      ruler: "Moon",
      note: "Soft-hearted behind a selective shell, with memory for every small kindness.",
      stars: [[46, 20], [50, 44], [52, 58], [30, 76], [74, 72]],
      lines: [[0, 1], [1, 2], [2, 3], [2, 4]],
    };
  }
  if ((month === 7 && day >= 23) || (month === 8 && day <= 22)) {
    return {
      sign: "Leo",
      dateRange: "Jul 23 – Aug 22",
      element: "Fire",
      ruler: "Sun",
      note: "Effortless gravity and generous warmth that turns ordinary moments cinematic.",
      stars: [[30, 30], [42, 20], [54, 28], [48, 42], [44, 62], [74, 56], [84, 70]],
      lines: [[0, 1], [1, 2], [2, 3], [3, 4], [3, 5], [5, 6], [4, 6]],
    };
  }
  if ((month === 8 && day >= 23) || (month === 9 && day <= 22)) {
    return {
      sign: "Virgo",
      dateRange: "Aug 23 – Sep 22",
      element: "Earth",
      ruler: "Mercury",
      note: "Notices the subtle details everyone else misses — especially genuine effort.",
      stars: [[24, 30], [42, 38], [58, 30], [74, 44], [52, 56], [34, 66], [68, 76]],
      lines: [[0, 1], [1, 2], [2, 3], [1, 4], [4, 5], [4, 6]],
    };
  }
  if ((month === 9 && day >= 23) || (month === 10 && day <= 22)) {
    return {
      sign: "Libra",
      dateRange: "Sep 23 – Oct 22",
      element: "Air",
      ruler: "Venus",
      note: "Drawn to visual harmony, thoughtful gestures, and banter with real spark.",
      stars: [[50, 22], [28, 46], [72, 46], [36, 76], [66, 74]],
      lines: [[0, 1], [0, 2], [1, 2], [1, 3], [2, 4]],
    };
  }
  if ((month === 10 && day >= 23) || (month === 11 && day <= 21)) {
    return {
      sign: "Scorpio",
      dateRange: "Oct 23 – Nov 21",
      element: "Water",
      ruler: "Pluto",
      note: "Quietly observant, fiercely loyal, and impossible to impress with surface charm.",
      stars: [[22, 26], [34, 34], [44, 44], [48, 60], [56, 74], [72, 78], [80, 66]],
      lines: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6]],
    };
  }
  if ((month === 11 && day >= 22) || (month === 12 && day <= 21)) {
    return {
      sign: "Sagittarius",
      dateRange: "Nov 22 – Dec 21",
      element: "Fire",
      ruler: "Jupiter",
      note: "Restless curiosity, disarming honesty, and a soft spot for spontaneous detours.",
      stars: [[28, 62], [44, 44], [64, 44], [74, 62], [54, 24], [38, 74]],
      lines: [[0, 1], [1, 2], [2, 3], [0, 3], [1, 4], [2, 4], [0, 5]],
    };
  }
  if ((month === 12 && day >= 22) || (month === 1 && day <= 19)) {
    return {
      sign: "Capricorn",
      dateRange: "Dec 22 – Jan 19",
      element: "Earth",
      ruler: "Saturn",
      note: "Composed on the outside, dry wit underneath, and quietly two steps ahead.",
      stars: [[22, 34], [48, 40], [78, 30], [64, 62], [42, 74]],
      lines: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 0]],
    };
  }
  if ((month === 1 && day >= 20) || (month === 2 && day <= 18)) {
    return {
      sign: "Aquarius",
      dateRange: "Jan 20 – Feb 18",
      element: "Air",
      ruler: "Uranus",
      note: "Original mind moving by its own compass — allergic to anything predictable.",
      stars: [[20, 44], [36, 30], [54, 42], [68, 28], [82, 46], [58, 68], [34, 72]],
      lines: [[0, 1], [1, 2], [2, 3], [3, 4], [2, 5], [5, 6]],
    };
  }
  return {
    sign: "Pisces",
    dateRange: "Feb 19 – Mar 20",
    element: "Water",
    ruler: "Neptune",
    note: "Poetic intuition, quiet daydreamer, and deeply attuned to mood and music.",
    stars: [[24, 34], [36, 48], [50, 68], [66, 52], [78, 38], [76, 24]],
    lines: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5]],
  };
}

function getArchetypeProfile(): ArchetypeProfile {
  const counts: Record<ArchetypeKey, number> = {
    romantic: 0,
    realist: 0,
    observer: 0,
    idealist: 0,
  };
  MIRROR_QUESTIONS.forEach((q, idx) => {
    const choiceIdx = mirrorAnswers[idx];
    if (choiceIdx !== null && q.options[choiceIdx]) {
      counts[q.options[choiceIdx].trait] += 1;
    }
  });
  let best: ArchetypeKey = "romantic";
  let bestScore = -1;
  (["romantic", "realist", "idealist", "observer"] as ArchetypeKey[]).forEach(
    (key) => {
      if (counts[key] > bestScore) {
        bestScore = counts[key];
        best = key;
      }
    },
  );
  return ARCHETYPES[best];
}

function refreshSongTilesHighlight() {
  dynamicArea.querySelectorAll<HTMLButtonElement>(".song-tile").forEach((tile, i) => {
    const isSelected = i === activeTrackIdx;
    tile.classList.toggle("is-chosen", isSelected);
    const badge = tile.querySelector<HTMLElement>(".song-state");
    if (badge) {
      badge.textContent = isSelected ? (isPlaying ? "Playing" : "Selected") : "Preview";
    }
  });
}

function showSongStep() {
  setProgress(0);
  eyebrowEl.textContent = "01. Soundtrack";
  titleEl.textContent = "Choose a track for the climb";
  subtitleEl.hidden = false;
  subtitleEl.textContent =
    "Preview a song to set the mood, then step into the clouds.";
  dynamicArea.className = "interactive-grid stagger-4";
  dynamicArea.innerHTML = "";
  actionsEl.innerHTML = "";

  TRENDING_TRACKS.forEach((track, i) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = `song-tile${i === activeTrackIdx ? " is-chosen" : ""}`;

    const img = document.createElement("img");
    img.className = "song-thumb";
    img.src = track.cover;
    img.alt = `${track.title} cover`;
    img.referrerPolicy = "no-referrer";
    img.onerror = () => {
      img.onerror = null;
      img.src = makeFallbackCover(...track.fallbackGradient);
    };

    const copy = document.createElement("span");
    copy.className = "song-copy";
    copy.innerHTML = `
      <span class="song-name">${track.title}</span>
      <span class="song-artist">${track.artist}</span>
    `;

    const state = document.createElement("span");
    state.className = "song-state";
    state.textContent =
      i === activeTrackIdx ? (isPlaying ? "Playing" : "Selected") : "Preview";

    btn.append(img, copy, state);
    btn.addEventListener("click", () => {
      playSfx("select");
      if (i === activeTrackIdx && playbackMode !== "idle") {
        togglePlayPause();
      } else {
        void selectAndPlayTrack(i);
      }
    });
    dynamicArea.appendChild(btn);
  });

  const continueBtn = document.createElement("button");
  continueBtn.type = "button";
  continueBtn.className = "btn btn-primary";
  continueBtn.textContent = "Continue";
  continueBtn.addEventListener("click", () => {
    if (playbackMode === "idle") {
      void selectAndPlayTrack(activeTrackIdx);
    }
    transitionStage(showYearStep);
  });
  actionsEl.appendChild(continueBtn);
}

function showYearStep() {
  setProgress(1);
  calendarPhase = "year";
  eyebrowEl.textContent = "02. Calendar · Year";
  titleEl.textContent = "Tear off your birth year";
  subtitleEl.hidden = true;
  dynamicArea.className = "interactive-grid single-col stagger-4";
  actionsEl.innerHTML = "";

  const startYear = yearEra === "2000s" ? 2012 : 1999;
  const endYear = yearEra === "2000s" ? 2000 : 1985;
  const years: number[] = [];
  for (let y = startYear; y >= endYear; y--) years.push(y);

  dynamicArea.innerHTML = `
    <div class="tear-calendar">
      <div class="tear-phase-bar">
        <div class="tear-crumbs">
          <button type="button" class="tear-crumb-btn is-current">1. Year</button>
          <span aria-hidden="true">·</span>
          <button type="button" class="tear-crumb-btn" disabled>2. Month</button>
          <span aria-hidden="true">·</span>
          <button type="button" class="tear-crumb-btn" disabled>3. Day</button>
        </div>
        <div class="year-era-tabs" role="tablist" aria-label="Year range">
          <button type="button" class="era-tab${yearEra === "2000s" ? " is-active" : ""}" data-era="2000s">2000–2012</button>
          <button type="button" class="era-tab${yearEra === "1980s" ? " is-active" : ""}" data-era="1980s">1985–1999</button>
        </div>
      </div>
      <div class="tear-sheet is-arriving" id="tearSheet">
        <div class="tear-top-rim">
          <span>Year Page</span>
          <span>Pick one</span>
        </div>
        <div class="tear-grid" id="tearGrid"></div>
      </div>
    </div>
  `;

  dynamicArea.querySelectorAll<HTMLButtonElement>(".era-tab").forEach((tab) => {
    tab.addEventListener("click", () => {
      const nextEra = tab.dataset.era as "2000s" | "1980s";
      if (nextEra === yearEra) return;
      playSfx("tap");
      yearEra = nextEra;
      showYearStep();
    });
  });

  const sheet = document.getElementById("tearSheet")!;
  const grid = document.getElementById("tearGrid")!;

  years.forEach((yr) => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = `tear-option${pickedYear === yr ? " is-picked" : ""}`;
    b.textContent = String(yr);
    b.addEventListener("click", () => {
      playSfx("peel");
      pickedYear = yr;
      b.classList.add("is-picked");
      sheet.classList.add("is-tearing");
      window.setTimeout(() => transitionStage(showMonthStep, "tap"), 320);
    });
    grid.appendChild(b);
  });
}

function showMonthStep() {
  if (pickedYear === null) {
    showYearStep();
    return;
  }
  setProgress(1);
  calendarPhase = "month";
  eyebrowEl.textContent = `02. Calendar · ${pickedYear}`;
  titleEl.textContent = "Now tear off your birth month";
  subtitleEl.hidden = true;
  dynamicArea.className = "interactive-grid single-col stagger-4";
  actionsEl.innerHTML = "";

  dynamicArea.innerHTML = `
    <div class="tear-calendar">
      <div class="tear-phase-bar">
        <div class="tear-crumbs">
          <button type="button" class="tear-crumb-btn is-done" id="crumbYear">✓ ${pickedYear}</button>
          <span aria-hidden="true">·</span>
          <button type="button" class="tear-crumb-btn is-current">2. Month</button>
          <span aria-hidden="true">·</span>
          <button type="button" class="tear-crumb-btn" disabled>3. Day</button>
        </div>
      </div>
      <div class="tear-sheet is-arriving" id="tearSheet">
        <div class="tear-top-rim">
          <span>${pickedYear} · Month Page</span>
          <span>Pick one</span>
        </div>
        <div class="tear-grid" id="tearGrid"></div>
      </div>
    </div>
  `;

  document.getElementById("crumbYear")?.addEventListener("click", () => {
    transitionStage(showYearStep, "tap");
  });

  const sheet = document.getElementById("tearSheet")!;
  const grid = document.getElementById("tearGrid")!;

  MONTHS.forEach((mName, mIdx) => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = `tear-option${pickedMonthIdx === mIdx ? " is-picked" : ""}`;
    b.textContent = mName.slice(0, 3);
    b.setAttribute("aria-label", mName);
    b.addEventListener("click", () => {
      playSfx("peel");
      pickedMonthIdx = mIdx;
      b.classList.add("is-picked");
      sheet.classList.add("is-tearing");
      window.setTimeout(() => transitionStage(showDayStep, "tap"), 320);
    });
    grid.appendChild(b);
  });
}

function showDayStep() {
  if (pickedYear === null || pickedMonthIdx === null) {
    showYearStep();
    return;
  }
  setProgress(1);
  calendarPhase = "day";
  const monthLabel = MONTHS[pickedMonthIdx];
  const daysInMonth = new Date(pickedYear, pickedMonthIdx + 1, 0).getDate();

  eyebrowEl.textContent = `02. Calendar · ${monthLabel} ${pickedYear}`;
  titleEl.textContent = "And the exact day";
  subtitleEl.hidden = true;
  dynamicArea.className = "interactive-grid single-col stagger-4";
  actionsEl.innerHTML = "";

  dynamicArea.innerHTML = `
    <div class="tear-calendar">
      <div class="tear-phase-bar">
        <div class="tear-crumbs">
          <button type="button" class="tear-crumb-btn is-done" id="crumbYear">✓ ${pickedYear}</button>
          <span aria-hidden="true">·</span>
          <button type="button" class="tear-crumb-btn is-done" id="crumbMonth">✓ ${monthLabel.slice(0, 3)}</button>
          <span aria-hidden="true">·</span>
          <button type="button" class="tear-crumb-btn is-current">3. Day</button>
        </div>
      </div>
      <div class="tear-sheet is-arriving" id="tearSheet">
        <div class="tear-top-rim">
          <span>${monthLabel} ${pickedYear}</span>
          <span>${daysInMonth} days</span>
        </div>
        <div class="tear-grid is-days" id="tearGrid"></div>
      </div>
    </div>
  `;

  document.getElementById("crumbYear")?.addEventListener("click", () => {
    transitionStage(showYearStep, "tap");
  });
  document.getElementById("crumbMonth")?.addEventListener("click", () => {
    transitionStage(showMonthStep, "tap");
  });

  const sheet = document.getElementById("tearSheet")!;
  const grid = document.getElementById("tearGrid")!;

  for (let d = 1; d <= daysInMonth; d++) {
    const b = document.createElement("button");
    b.type = "button";
    b.className = `tear-option${pickedDay === d ? " is-picked" : ""}`;
    b.textContent = String(d);
    b.addEventListener("click", () => {
      playSfx("peel");
      pickedDay = d;
      b.classList.add("is-picked");
      signData = getConstellation(pickedMonthIdx! + 1, pickedDay);
      sheet.classList.add("is-tearing");
      window.setTimeout(() => transitionStage(showConstellationStep), 320);
    });
    grid.appendChild(b);
  }
}

function showConstellationStep() {
  if (
    !signData ||
    pickedYear === null ||
    pickedMonthIdx === null ||
    pickedDay === null
  ) {
    showYearStep();
    return;
  }
  setProgress(2);
  const birthDate = new Date(pickedYear, pickedMonthIdx, pickedDay);
  const weekday = WEEKDAYS[birthDate.getDay()];
  const formattedDate = `${MONTHS[pickedMonthIdx]} ${pickedDay}, ${pickedYear}`;

  eyebrowEl.textContent = "03. Star Chart";
  titleEl.textContent = `Written under ${signData.sign}`;
  subtitleEl.hidden = false;
  subtitleEl.textContent = `${formattedDate} · Born on a ${weekday}`;
  dynamicArea.className = "interactive-grid single-col stagger-4";
  dynamicArea.innerHTML = `
    <div class="insight-panel">
      <div class="constellation-chart">${buildConstellationSvg(signData)}</div>
      <div>
        <div class="insight-title">${signData.sign}</div>
        <div class="insight-meta">${signData.dateRange} · ${signData.element} · Ruled by ${signData.ruler}</div>
        <p class="insight-body">${signData.note}</p>
      </div>
    </div>
  `;

  actionsEl.innerHTML = "";
  const nextMirrorBtn = document.createElement("button");
  nextMirrorBtn.type = "button";
  nextMirrorBtn.className = "btn btn-primary";
  nextMirrorBtn.textContent = "Enter the Mirror";
  nextMirrorBtn.addEventListener("click", () => {
    mirrorStep = 0;
    mirrorAnswers = [null, null, null];
    transitionStage(showMirrorStep);
  });
  actionsEl.appendChild(nextMirrorBtn);
}

function showMirrorStep() {
  setProgress(3);
  const current = MIRROR_QUESTIONS[mirrorStep];
  const chosenIdx = mirrorAnswers[mirrorStep];

  eyebrowEl.textContent = `04. The Mirror · ${mirrorStep + 1} of ${MIRROR_QUESTIONS.length}`;
  titleEl.textContent = current.prompt;
  // Clean visual focus: no generic subtitle filler!
  subtitleEl.hidden = true;
  dynamicArea.className = "interactive-grid single-col stagger-4";
  dynamicArea.innerHTML = "";
  actionsEl.innerHTML = "";

  const choiceList = document.createElement("div");
  choiceList.className = "mirror-choice-list";

  current.options.forEach((opt, idx) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = `mirror-option-btn${chosenIdx === idx ? " is-selected" : ""}`;
    btn.disabled = chosenIdx !== null;
    btn.innerHTML = `
      <span>${opt.label}</span>
      <span class="mirror-option-index">0${idx + 1}</span>
    `;
    btn.addEventListener("click", () => {
      playSfx("select");
      mirrorAnswers[mirrorStep] = idx;
      showMirrorStep();
    });
    choiceList.appendChild(btn);
  });

  dynamicArea.appendChild(choiceList);

  if (chosenIdx !== null && current.options[chosenIdx]) {
    const selectedOpt = current.options[chosenIdx];
    const insightBox = document.createElement("div");
    insightBox.className = "tease-callout";
    insightBox.innerHTML = `
      <span class="tease-label">What that says about you</span>
      ${selectedOpt.insight}
    `;
    dynamicArea.appendChild(insightBox);

    if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const tw = gsap.fromTo(
        insightBox,
        { opacity: 0, y: 10 },
        { opacity: 1, y: 0, duration: 0.36, ease: "power3.out" },
      );
      activeGsapTweens.push(tw);
    }

    const continueBtn = document.createElement("button");
    continueBtn.type = "button";
    continueBtn.className = "btn btn-primary";
    continueBtn.textContent =
      mirrorStep < MIRROR_QUESTIONS.length - 1 ? "Next Prompt" : "See What It Leads To";
    continueBtn.addEventListener("click", () => {
      if (mirrorStep < MIRROR_QUESTIONS.length - 1) {
        mirrorStep += 1;
        transitionStage(showMirrorStep);
      } else {
        transitionStage(showTrapStep);
      }
    });
    actionsEl.appendChild(continueBtn);
  }
}

function showTrapStep() {
  setProgress(4);
  noCount = 0;
  yesScale = 1;
  cleanupFloatingNoBtn();

  const archetype = getArchetypeProfile();

  eyebrowEl.textContent = `05. The Real Question · ${archetype.label}`;
  titleEl.textContent = `Every cloud parted for one question, ${signData?.sign || "traveler"}. Will you go out with me?`;
  subtitleEl.hidden = false;
  subtitleEl.textContent = archetype.tagline;
  dynamicArea.className = "interactive-grid single-col stagger-4";
  dynamicArea.innerHTML = `<div class="tease-callout" id="trapTease">Your soundtrack is spinning and the sky finally opened — only one honest answer left.</div>`;
  actionsEl.innerHTML = "";

  const yesBtn = document.createElement("button");
  yesBtn.type = "button";
  yesBtn.className = "btn btn-primary";
  yesBtn.textContent = "Yes, let's go";

  const noBtn = document.createElement("button");
  noBtn.type = "button";
  noBtn.className = "btn btn-secondary";
  noBtn.textContent = "No";

  yesBtn.addEventListener("click", () => {
    cleanupFloatingNoBtn();
    fireCelebrationConfetti(false);
    transitionStage(showKeepsakeStep, "celebrate");
  });

  const handleNoDodge = () => {
    playSfx("dodge");
    noCount += 1;
    yesScale = Math.min(1.32, 1 + noCount * 0.1);
    yesBtn.style.transform = `scale(${yesScale})`;

    const teases = [
      `Bold move for a ${archetype.label}. Even ${signData?.sign || "the stars"} saw through that.`,
      "Careful — that button is losing altitude fast.",
      "One last gust before it drifts off the map entirely.",
      "Gone into the clouds. Looks like there is only one path left.",
    ];
    const teaseBox = document.getElementById("trapTease");
    if (teaseBox) {
      teaseBox.textContent = teases[Math.min(noCount - 1, teases.length - 1)];
    }

    if (noCount >= 4) {
      cleanupFloatingNoBtn();
      noBtn.remove();
      return;
    }

    if (noBtn.parentElement !== document.body) {
      const startRect = noBtn.getBoundingClientRect();
      document.body.appendChild(noBtn);
      noBtn.classList.add("dodging");
      noBtn.style.left = `${startRect.left}px`;
      noBtn.style.top = `${startRect.top}px`;
      floatingNoBtn = noBtn;
      void noBtn.offsetWidth;
    }

    const btnRect = noBtn.getBoundingClientRect();
    const yesRect = yesBtn.getBoundingClientRect();
    const pad = 24;
    const maxX = Math.max(pad, window.innerWidth - btnRect.width - pad);
    const maxY = Math.max(pad, window.innerHeight - btnRect.height - pad);

    let nextX = pad;
    let nextY = pad;
    for (let attempt = 0; attempt < 12; attempt++) {
      const candX = Math.floor(pad + Math.random() * Math.max(1, maxX - pad));
      const candY = Math.floor(pad + Math.random() * Math.max(1, maxY - pad));
      const overlapsYes =
        candX < yesRect.right + 20 &&
        candX + btnRect.width > yesRect.left - 20 &&
        candY < yesRect.bottom + 20 &&
        candY + btnRect.height > yesRect.top - 20;
      nextX = candX;
      nextY = candY;
      if (!overlapsYes) break;
    }

    noBtn.style.left = `${nextX}px`;
    noBtn.style.top = `${nextY}px`;
  };

  noBtn.addEventListener("click", handleNoDodge);

  actionsEl.append(yesBtn, noBtn);
}

// ============================================================================
// STEP 6: DOWNLOADABLE & SHAREABLE THANK-YOU KEEPSAKE + GSAP COFFEE QR
// ============================================================================
async function generateRealUpiQr(upiId: string): Promise<string> {
  const payload = `upi://pay?pa=${encodeURIComponent(upiId)}&pn=${encodeURIComponent("Rex Roshan")}&cu=INR`;
  return QRCode.toDataURL(payload, {
    width: 248,
    margin: 1,
    color: {
      dark: "#231b18",
      light: "#ffffff",
    },
  });
}

function getFormattedBirthday(): string {
  if (pickedMonthIdx !== null && pickedDay !== null && pickedYear !== null) {
    return `${MONTHS[pickedMonthIdx]} ${pickedDay}, ${pickedYear}`;
  }
  return "Starlit Evening";
}

function refreshKeepsakePreview() {
  const greetingEl = document.getElementById("keepsakeGreeting");
  const coverEl = document.getElementById("keepsakeCover") as HTMLImageElement | null;
  const songEl = document.getElementById("keepsakeSong");
  const detailsEl = document.getElementById("keepsakeDetails");

  const activeSong = TRENDING_TRACKS[activeTrackIdx];
  const archetype = getArchetypeProfile();
  const cleanName = userDisplayName.trim();

  if (greetingEl) {
    greetingEl.textContent = cleanName
      ? `Thank you, ${cleanName}.`
      : "Thank you for flying with me.";
  }
  if (coverEl) {
    coverEl.src = activeSong.cover;
    coverEl.alt = `${activeSong.title} cover`;
  }
  if (songEl) {
    songEl.textContent = `${activeSong.title} · ${activeSong.artist}`;
  }
  if (detailsEl) {
    detailsEl.textContent = `${signData?.sign || "Starlight"} · ${getFormattedBirthday()} · ${archetype.label}`;
  }
}

function loadImageForCanvas(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

function drawRoundedRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function wrapCanvasText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight: number,
): number {
  const words = text.split(" ");
  let line = "";
  let currY = y;
  for (let i = 0; i < words.length; i++) {
    const testLine = line ? `${line} ${words[i]}` : words[i];
    if (ctx.measureText(testLine).width > maxWidth && line) {
      ctx.fillText(line, x, currY);
      line = words[i];
      currY += lineHeight;
    } else {
      line = testLine;
    }
  }
  if (line) {
    ctx.fillText(line, x, currY);
    currY += lineHeight;
  }
  return currY;
}

function getUpiPayUrl(upiId: string): string {
  return `upi://pay?pa=${encodeURIComponent(upiId)}&pn=${encodeURIComponent("Rex Roshan")}&tn=${encodeURIComponent("Buy Rex a Coffee")}&cu=INR`;
}

function isMobileDevice(): boolean {
  return (
    window.matchMedia("(pointer: coarse)").matches ||
    /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent)
  );
}

function getKeepsakeIssueDate(): string {
  return new Date()
    .toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    })
    .toUpperCase();
}

function buildCuriosityShareText(
  sign: ConstellationInfo,
  archetype: ArchetypeProfile,
  activeSong: TrackItem,
): string {
  const cleanName = userDisplayName.trim();
  const intro = cleanName
    ? `${cleanName} just flew Through the Clouds and got "${archetype.label}"`
    : `I just flew Through the Clouds and got "${archetype.label}"`;

  // Information-Gap hook grounded in the user's Mirror answer
  let hookQuestion =
    "Question 1 stopped me cold: if a sealed envelope held the exact date you meet the person who changes your life, would you open it or burn it unread?";
  if (mirrorAnswers[0] === 0) {
    hookQuestion =
      "I opened the sealed envelope without hesitating — would you open it, or burn it unread?";
  } else if (mirrorAnswers[0] === 1) {
    hookQuestion =
      "I burned the sealed envelope unread — honestly, would you have opened it?";
  } else if (mirrorAnswers[1] === 0) {
    hookQuestion =
      "If a number floated above everyone you pass for one day, what would you make it measure?";
  } else if (mirrorAnswers[2] !== null) {
    hookQuestion =
      "Snowed in all winter with an exact clone of yourself — best friends, rivals in 48 hours, or quiet roommates?";
  }

  return `${intro} (${sign.sign} · Soundtrack: ${activeSong.title} by ${activeSong.artist}).\n\n${hookQuestion}\n\nTry the sky mirror & get your keepsake:\n${SHARE_URL}`;
}

async function renderKeepsakePngBlob(): Promise<Blob> {
  const W = 1080;
  const H = 1350;
  const c = document.createElement("canvas");
  c.width = W;
  c.height = H;
  const ctx = c.getContext("2d")!;

  const activeSong = TRENDING_TRACKS[activeTrackIdx];
  const archetype = getArchetypeProfile();
  const cleanName = userDisplayName.trim();
  const sign = signData ?? getConstellation(3, 24);
  const issueDate = getKeepsakeIssueDate();

  // Deep velvet twilight backdrop
  const bgGrad = ctx.createLinearGradient(0, 0, W, H);
  bgGrad.addColorStop(0, "#141731");
  bgGrad.addColorStop(0.52, "#171a34");
  bgGrad.addColorStop(1, "#271b38");
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, W, H);

  // Soft champagne & dusk-rose celestial halos
  const haloTop = ctx.createRadialGradient(870, 175, 24, 870, 175, 490);
  haloTop.addColorStop(0, "rgba(236, 197, 155, 0.24)");
  haloTop.addColorStop(1, "rgba(236, 197, 155, 0)");
  ctx.fillStyle = haloTop;
  ctx.fillRect(0, 0, W, H);

  const haloBot = ctx.createRadialGradient(210, 1185, 20, 210, 1185, 520);
  haloBot.addColorStop(0, "rgba(217, 93, 114, 0.22)");
  haloBot.addColorStop(1, "rgba(217, 93, 114, 0)");
  ctx.fillStyle = haloBot;
  ctx.fillRect(0, 0, W, H);

  // Scattered twilight stardust
  for (let i = 0; i < 110; i++) {
    const sx = ((i * 197 + 43) % (W - 96)) + 48;
    const sy = ((i * 313 + 71) % (H - 96)) + 48;
    const r = i % 7 === 0 ? 2.4 : i % 3 === 0 ? 1.5 : 1.0;
    ctx.fillStyle = `rgba(251, 246, 242, ${0.14 + (i % 5) * 0.11})`;
    ctx.beginPath();
    ctx.arc(sx, sy, r, 0, Math.PI * 2);
    ctx.fill();
  }

  // Archival double champagne frame
  drawRoundedRectPath(ctx, 52, 52, W - 104, H - 104, 42);
  ctx.strokeStyle = "rgba(236, 197, 155, 0.42)";
  ctx.lineWidth = 2.2;
  ctx.stroke();

  drawRoundedRectPath(ctx, 68, 68, W - 136, H - 136, 32);
  ctx.strokeStyle = "rgba(236, 197, 155, 0.18)";
  ctx.lineWidth = 1.4;
  ctx.stroke();

  // Clean archival header line
  ctx.fillStyle = "rgba(236, 197, 155, 0.88)";
  ctx.font = '600 21px "Plus Jakarta Sans", sans-serif';
  ctx.fillText("THROUGH THE CLOUDS", 116, 134);

  ctx.textAlign = "right";
  ctx.fillText(issueDate, W - 116, 134);
  ctx.textAlign = "left";

  ctx.strokeStyle = "rgba(236, 197, 155, 0.22)";
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(116, 160);
  ctx.lineTo(W - 116, 160);
  ctx.stroke();

  // Circular orbital constellation medallion (top-right)
  const medCx = 860;
  const medCy = 310;
  const medR = 104;

  ctx.save();
  ctx.beginPath();
  ctx.arc(medCx, medCy, medR, 0, Math.PI * 2);
  const medGrad = ctx.createRadialGradient(
    medCx - 24,
    medCy - 24,
    12,
    medCx,
    medCy,
    medR,
  );
  medGrad.addColorStop(0, "rgba(38, 42, 78, 0.94)");
  medGrad.addColorStop(1, "rgba(13, 16, 33, 0.96)");
  ctx.fillStyle = medGrad;
  ctx.fill();
  ctx.strokeStyle = "rgba(236, 197, 155, 0.42)";
  ctx.lineWidth = 2;
  ctx.stroke();

  // Dotted inner orbital ring
  ctx.setLineDash([5, 6]);
  ctx.beginPath();
  ctx.arc(medCx, medCy, medR - 12, 0, Math.PI * 2);
  ctx.strokeStyle = "rgba(236, 197, 155, 0.26)";
  ctx.lineWidth = 1.4;
  ctx.stroke();
  ctx.setLineDash([]);

  // Constellation lines & glowing stars inside medallion
  const chartBox = medR * 1.38;
  const chartOriginX = medCx - chartBox / 2;
  const chartOriginY = medCy - chartBox / 2;

  ctx.strokeStyle = "rgba(236, 197, 155, 0.72)";
  ctx.lineWidth = 2.4;
  sign.lines.forEach(([a, b]) => {
    const p1 = sign.stars[a];
    const p2 = sign.stars[b];
    if (!p1 || !p2) return;
    ctx.beginPath();
    ctx.moveTo(
      chartOriginX + (p1[0] / 100) * chartBox,
      chartOriginY + (p1[1] / 100) * chartBox,
    );
    ctx.lineTo(
      chartOriginX + (p2[0] / 100) * chartBox,
      chartOriginY + (p2[1] / 100) * chartBox,
    );
    ctx.stroke();
  });
  sign.stars.forEach(([sx, sy], idx) => {
    const px = chartOriginX + (sx / 100) * chartBox;
    const py = chartOriginY + (sy / 100) * chartBox;
    ctx.fillStyle = "rgba(236, 197, 155, 0.3)";
    ctx.beginPath();
    ctx.arc(px, py, idx === 0 ? 10 : 6.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#fbf6f2";
    ctx.beginPath();
    ctx.arc(px, py, idx === 0 ? 4.8 : 3.2, 0, Math.PI * 2);
    ctx.fill();
  });
  ctx.restore();

  // Editorial italic serif headline
  ctx.fillStyle = "#ecc59b";
  ctx.font = '600 22px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(archetype.label.toUpperCase(), 116, 234);

  ctx.fillStyle = "#fbf6f2";
  ctx.font = 'italic 600 84px "Cormorant Garamond", Georgia, serif';
  const headline = cleanName ? `Thank you, ${cleanName}.` : "Thank you for flying.";
  const afterTitleY = wrapCanvasText(ctx, headline, 116, 324, 600, 90);

  // Personal keepsake reflection
  ctx.fillStyle = "#d5cce2";
  ctx.font = '400 29px "Plus Jakarta Sans", sans-serif';
  wrapCanvasText(
    ctx,
    archetype.keepsakeLine,
    116,
    afterTitleY + 24,
    830,
    45,
  );

  // Perforated boarding-pass tear divider with edge cutouts
  const perfY = 588;
  ctx.save();
  ctx.setLineDash([10, 10]);
  ctx.strokeStyle = "rgba(236, 197, 155, 0.34)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(86, perfY);
  ctx.lineTo(W - 86, perfY);
  ctx.stroke();
  ctx.setLineDash([]);

  // Left & right boarding-pass semicircular notches
  ctx.fillStyle = "#0e1022";
  ctx.beginPath();
  ctx.arc(52, perfY, 22, -Math.PI / 2, Math.PI / 2);
  ctx.fill();
  ctx.strokeStyle = "rgba(236, 197, 155, 0.42)";
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(W - 52, perfY, 22, Math.PI / 2, -Math.PI / 2);
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // Center archetype & star-chart card
  const cardY = 634;
  drawRoundedRectPath(ctx, 112, cardY, W - 224, 212, 26);
  ctx.fillStyle = "rgba(255, 245, 238, 0.05)";
  ctx.fill();
  ctx.strokeStyle = "rgba(236, 197, 155, 0.2)";
  ctx.lineWidth = 1.6;
  ctx.stroke();

  ctx.fillStyle = "#ecc59b";
  ctx.font = '600 21px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(
    `${sign.sign}  ·  ${sign.element}  ·  ${getFormattedBirthday()}`,
    152,
    cardY + 56,
  );

  ctx.fillStyle = "#fbf6f2";
  ctx.font = 'italic 600 48px "Cormorant Garamond", Georgia, serif';
  ctx.fillText(archetype.label, 152, cardY + 114);

  ctx.fillStyle = "#c9c0d6";
  ctx.font = '400 24px "Plus Jakarta Sans", sans-serif';
  wrapCanvasText(ctx, archetype.tagline, 152, cardY + 158, W - 304, 34);

  // Soundtrack block with peeking vinyl disc + rounded album cover
  const trackY = 882;
  drawRoundedRectPath(ctx, 112, trackY, W - 224, 242, 26);
  ctx.fillStyle = "rgba(255, 245, 238, 0.05)";
  ctx.fill();
  ctx.strokeStyle = "rgba(236, 197, 155, 0.2)";
  ctx.lineWidth = 1.6;
  ctx.stroke();

  const imgX = 148;
  const imgY = trackY + 34;
  const imgSize = 174;

  // Peeking grooved vinyl disc behind the album sleeve
  const vinylCx = imgX + imgSize - 12;
  const vinylCy = imgY + imgSize / 2;
  const vinylR = 76;
  ctx.save();
  ctx.beginPath();
  ctx.arc(vinylCx, vinylCy, vinylR, 0, Math.PI * 2);
  ctx.fillStyle = "#0e1020";
  ctx.fill();
  ctx.strokeStyle = "rgba(236, 197, 155, 0.34)";
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(vinylCx, vinylCy, 54, 0, Math.PI * 2);
  ctx.strokeStyle = "rgba(255, 245, 238, 0.12)";
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(vinylCx, vinylCy, 22, 0, Math.PI * 2);
  ctx.fillStyle = "#ecc59b";
  ctx.fill();
  ctx.beginPath();
  ctx.arc(vinylCx, vinylCy, 7, 0, Math.PI * 2);
  ctx.fillStyle = "#171a34";
  ctx.fill();
  ctx.restore();

  const coverImage = await loadImageForCanvas(activeSong.cover);
  ctx.save();
  drawRoundedRectPath(ctx, imgX, imgY, imgSize, imgSize, 20);
  ctx.clip();
  if (coverImage) {
    ctx.drawImage(coverImage, imgX, imgY, imgSize, imgSize);
  } else {
    ctx.fillStyle = activeSong.fallbackGradient[0];
    ctx.fillRect(imgX, imgY, imgSize, imgSize);
  }
  ctx.restore();
  drawRoundedRectPath(ctx, imgX, imgY, imgSize, imgSize, 20);
  ctx.strokeStyle = "rgba(255, 245, 238, 0.26)";
  ctx.lineWidth = 1.8;
  ctx.stroke();

  const songTextX = imgX + imgSize + 84;
  ctx.fillStyle = "#ecc59b";
  ctx.font = '600 20px "Plus Jakarta Sans", sans-serif';
  ctx.fillText("SOUNDTRACK OF THE FLIGHT", songTextX, trackY + 84);

  ctx.fillStyle = "#fbf6f2";
  ctx.font = '700 40px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(activeSong.title, songTextX, trackY + 138);

  ctx.fillStyle = "#c9c0d6";
  ctx.font = '500 26px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(activeSong.artist, songTextX, trackY + 182);

  // Archival footer stamp
  ctx.strokeStyle = "rgba(236, 197, 155, 0.2)";
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(116, 1178);
  ctx.lineTo(W - 116, 1178);
  ctx.stroke();

  ctx.fillStyle = "#c9c0d6";
  ctx.font = '500 22px "Plus Jakarta Sans", sans-serif';
  ctx.fillText("Crafted above the clouds  ·  Rex Roshan", 116, 1232);

  ctx.fillStyle = "#ecc59b";
  ctx.font = '600 21px "Plus Jakarta Sans", sans-serif';
  ctx.textAlign = "right";
  ctx.fillText("rexroshan002.github.io/NEWOPS", W - 116, 1232);
  ctx.textAlign = "left";

  return new Promise((resolve, reject) => {
    c.toBlob((blob) => {
      if (blob) resolve(blob);
      else reject(new Error("Canvas export failed"));
    }, "image/png");
  });
}

function triggerBlobDownload(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1500);
}

function initCoffeeQrGsapAnimations() {
  cleanupStepAnimations();
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  // 1. Organic curling steam wisps rising from the coffee cup
  const steamPaths = document.querySelectorAll<SVGPathElement>(".coffee-steam");
  steamPaths.forEach((path, i) => {
    const tw = gsap.fromTo(
      path,
      { y: 5, opacity: 0, scaleY: 0.7, transformOrigin: "bottom center" },
      {
        y: -7,
        opacity: 0.85,
        scaleY: 1.08,
        duration: 1.4 + i * 0.22,
        delay: i * 0.32,
        repeat: -1,
        yoyo: true,
        ease: "sine.inOut",
      },
    );
    activeGsapTweens.push(tw);
  });

  // 2. Subtle warm breathing bob on the cup body
  const cupBody = document.getElementById("coffeeCupSvg");
  if (cupBody) {
    const tw = gsap.to(cupBody, {
      y: -2.5,
      duration: 1.8,
      repeat: -1,
      yoyo: true,
      ease: "sine.inOut",
    });
    activeGsapTweens.push(tw);
  }

  // 3. Hand-drawn curved arrow smoothly pointing & nudging toward the QR code
  const arrowGroup = document.getElementById("qrPointerSvg");
  if (arrowGroup) {
    const tw = gsap.to(arrowGroup, {
      x: 7,
      duration: 0.85,
      repeat: -1,
      yoyo: true,
      ease: "power1.inOut",
    });
    activeGsapTweens.push(tw);
  }

  const arrowTrail = document.getElementById("qrArrowTrail");
  if (arrowTrail) {
    const tw = gsap.fromTo(
      arrowTrail,
      { strokeDashoffset: 18 },
      {
        strokeDashoffset: 0,
        duration: 1.2,
        repeat: -1,
        ease: "none",
      },
    );
    activeGsapTweens.push(tw);
  }

  // 4. Staggered reveal of the Keepsake & Coffee QR cards
  const blocks = document.querySelectorAll(".keepsake-card, .coffee-qr-card");
  if (blocks.length > 0) {
    const tw = gsap.fromTo(
      blocks,
      { opacity: 0, y: 12 },
      {
        opacity: 1,
        y: 0,
        duration: 0.48,
        stagger: 0.1,
        ease: "power3.out",
      },
    );
    activeGsapTweens.push(tw);
  }
}

function showKeepsakeStep() {
  setProgress(5);
  const activeSong = TRENDING_TRACKS[activeTrackIdx];
  const archetype = getArchetypeProfile();
  const sign = signData ?? getConstellation(3, 24);
  const cleanName = userDisplayName.trim();

  eyebrowEl.textContent = "06. Sky Keepsake";
  titleEl.textContent = "Thank you for flying through the clouds.";
  subtitleEl.hidden = false;
  subtitleEl.textContent =
    "Sign your name below to personalize your keepsake card, download it, or share it.";
  dynamicArea.className = "interactive-grid single-col stagger-4";
  actionsEl.innerHTML = "";

  dynamicArea.innerHTML = `
    <div class="keepsake-stack">
      <div class="name-field-wrap">
        <input
          type="text"
          id="keepsakeNameInput"
          class="name-input"
          maxlength="28"
          value="${cleanName.replace(/"/g, "&quot;")}"
          placeholder="Enter your name for the keepsake..."
          aria-label="Your name for the keepsake card"
        />
      </div>

      <div class="keepsake-card">
        <div class="keepsake-head">
          <div>
            <div class="keepsake-kicker">${archetype.label} · ${sign.sign}</div>
            <div class="keepsake-greeting" id="keepsakeGreeting">${cleanName ? `Thank you, ${cleanName}.` : "Thank you for flying with me."}</div>
            <p class="keepsake-note">${archetype.keepsakeLine}</p>
          </div>
          <div class="keepsake-mini-chart">${buildConstellationSvg(sign)}</div>
        </div>

        <div class="keepsake-perf" aria-hidden="true"></div>

        <div class="keepsake-meta-row">
          <div class="keepsake-vinyl-wrap">
            <span class="keepsake-vinyl-disc" aria-hidden="true"></span>
            <img
              class="keepsake-cover"
              id="keepsakeCover"
              src="${activeSong.cover}"
              alt="${activeSong.title} cover"
              referrerpolicy="no-referrer"
            />
          </div>
          <div class="keepsake-meta-text">
            <div class="keepsake-song" id="keepsakeSong">${activeSong.title} · ${activeSong.artist}</div>
            <div class="keepsake-details" id="keepsakeDetails">${sign.sign} · ${getFormattedBirthday()} · ${archetype.label}</div>
          </div>
        </div>
      </div>

      <div class="keepsake-actions">
        <button type="button" class="btn btn-primary btn-inline-icon" id="downloadKeepsakeBtn">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
            <polyline points="7 10 12 15 17 10" />
            <line x1="12" y1="15" x2="12" y2="3" />
          </svg>
          <span>Download Keepsake</span>
        </button>

        <button type="button" class="btn btn-secondary btn-inline-icon" id="shareKeepsakeBtn">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <circle cx="18" cy="5" r="3" />
            <circle cx="6" cy="12" r="3" />
            <circle cx="18" cy="19" r="3" />
            <line x1="8.59" y1="13.51" x2="15.42" y2="17.49" />
            <line x1="15.41" y1="6.51" x2="8.59" y2="10.49" />
          </svg>
          <span>Share Card</span>
        </button>
      </div>

      <div class="coffee-qr-card">
        <div class="coffee-left">
          <div class="coffee-header">
            <button type="button" class="coffee-cup-trigger" id="coffeeCupBtn" aria-label="Buy Rex a coffee animation">
              <svg id="coffeeCupSvg" width="40" height="40" viewBox="0 0 48 48" fill="none" aria-hidden="true">
                <path class="coffee-steam" d="M17 14C15.5 11.5 18.5 9.5 17 7" stroke="#a83c52" stroke-width="2" stroke-linecap="round"/>
                <path class="coffee-steam" d="M23 13C21.5 10 24.5 8 23 5" stroke="#c88356" stroke-width="2" stroke-linecap="round"/>
                <path class="coffee-steam" d="M29 14C27.5 11.5 30.5 9.5 29 7" stroke="#a83c52" stroke-width="2" stroke-linecap="round"/>
                <path d="M11 20H33V28C33 33.5228 28.5228 38 23 38H21C15.4772 38 11 33.5228 11 28V20Z" fill="#fffaf5" stroke="#231b18" stroke-width="2.2" stroke-linejoin="round"/>
                <path d="M14 23H30V27.5C30 31.2 26.8 34.5 22 34.5C17.2 34.5 14 31.2 14 27.5V23Z" fill="#7c4a32" opacity="0.22"/>
                <path d="M33 22H36C38.2091 22 40 23.7909 40 26C40 28.2091 38.2091 30 36 30H33" stroke="#231b18" stroke-width="2.2" stroke-linecap="round"/>
                <path d="M9 41H35" stroke="#231b18" stroke-width="2.2" stroke-linecap="round"/>
              </svg>
            </button>
            <div style="text-align:left">
              <span class="coffee-title">Buy Rex a Coffee</span>
              <span class="coffee-sub">Tap Pay on mobile or scan via any UPI app</span>
            </div>
          </div>

          <div class="upi-row">
            <span class="upi-line">${UPI_ID}</span>
          </div>
          <div class="upi-actions">
            <a
              class="pay-upi-btn"
              id="payUpiBtn"
              href="${getUpiPayUrl(UPI_ID)}"
              aria-label="Pay via UPI app"
            >
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <path d="M13 2 3 14h9l-1 8 10-12h-9l1-8z" />
              </svg>
              <span>Pay via UPI</span>
            </a>
            <button type="button" class="copy-upi-btn" id="copyUpiBtn">Copy UPI</button>
          </div>
        </div>

        <div class="qr-pointer-wrap" aria-hidden="true">
          <span class="qr-pointer-caption">Scan or tap</span>
          <svg id="qrPointerSvg" class="qr-pointer-svg" width="52" height="32" viewBox="0 0 56 32" fill="none">
            <path id="qrArrowTrail" d="M4 22C16 11 31 11 48 16" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-dasharray="5 4"/>
            <path d="M41 9L49 16.5L40 22.5" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"/>
          </svg>
        </div>

        <a
          class="qr-frame"
          id="qrFrameLink"
          href="${getUpiPayUrl(UPI_ID)}"
          aria-label="Open UPI app to pay Rex Roshan"
        >
          <img class="qr-code-img" id="upiQrImg" alt="Scannable UPI QR code for ${UPI_ID}" />
        </a>
      </div>
    </div>
  `;

  // Name input live sync
  const nameInput = document.getElementById("keepsakeNameInput") as HTMLInputElement | null;
  if (nameInput) {
    nameInput.addEventListener("input", () => {
      userDisplayName = nameInput.value;
      refreshKeepsakePreview();
      if (TRENDING_TRACKS[activeTrackIdx].liked) {
        renderLikersForTrack(activeTrackIdx);
      }
    });
  }

  // Fallback cover image safety
  const keepsakeCover = document.getElementById("keepsakeCover") as HTMLImageElement | null;
  if (keepsakeCover) {
    keepsakeCover.onerror = () => {
      keepsakeCover.onerror = null;
      keepsakeCover.src = makeFallbackCover(...activeSong.fallbackGradient);
    };
  }

  // Real scannable QR code
  const qrImg = document.getElementById("upiQrImg") as HTMLImageElement | null;
  if (qrImg) {
    void generateRealUpiQr(UPI_ID).then((dataUrl) => {
      qrImg.src = dataUrl;
    });
  }

  // Coffee cup interactive clink animation
  const coffeeBtn = document.getElementById("coffeeCupBtn");
  const coffeeSvg = document.getElementById("coffeeCupSvg");
  if (coffeeBtn && coffeeSvg) {
    coffeeBtn.addEventListener("click", () => {
      playSfx("coffee");
      gsap.fromTo(
        coffeeSvg,
        { rotation: -10, scale: 0.92 },
        { rotation: 0, scale: 1, duration: 0.55, ease: "elastic.out(1.1, 0.4)" },
      );
    });
  }

  // Download Keepsake PNG
  const downloadBtn = document.getElementById("downloadKeepsakeBtn") as HTMLButtonElement | null;
  if (downloadBtn) {
    downloadBtn.addEventListener("click", async () => {
      const label = downloadBtn.querySelector("span")!;
      label.textContent = "Creating PNG...";
      try {
        const blob = await renderKeepsakePngBlob();
        const slug = (userDisplayName.trim() || "keepsake")
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/^-|-$/g, "");
        triggerBlobDownload(blob, `through-the-clouds-${slug || "sky"}.png`);
        playSfx("celebrate");
        fireCelebrationConfetti(true);
        label.textContent = "Saved PNG";
      } catch {
        label.textContent = "Try Again";
      }
      window.setTimeout(() => {
        label.textContent = "Download Keepsake";
      }, 2000);
    });
  }

  // Share Card (Curiosity-Gap Hook + Repo Link + PNG file when supported)
  const shareBtn = document.getElementById("shareKeepsakeBtn") as HTMLButtonElement | null;
  if (shareBtn) {
    shareBtn.addEventListener("click", async () => {
      playSfx("select");
      const label = shareBtn.querySelector("span")!;
      const shareText = buildCuriosityShareText(
        sign,
        archetype,
        TRENDING_TRACKS[activeTrackIdx],
      );

      try {
        const blob = await renderKeepsakePngBlob();
        const file = new File([blob], "through-the-clouds-keepsake.png", {
          type: "image/png",
        });

        if (
          typeof navigator.share === "function" &&
          typeof navigator.canShare === "function" &&
          navigator.canShare({ files: [file] })
        ) {
          await navigator.share({
            title: "Through the Clouds · Sky Keepsake",
            text: shareText,
            files: [file],
          });
          label.textContent = "Shared";
        } else if (typeof navigator.share === "function") {
          await navigator.share({
            title: "Through the Clouds · Sky Keepsake",
            text: shareText,
            url: SHARE_URL,
          });
          label.textContent = "Shared";
        } else {
          await navigator.clipboard.writeText(shareText);
          triggerBlobDownload(blob, "through-the-clouds-keepsake.png");
          label.textContent = "Copied + Saved";
        }
      } catch {
        try {
          await navigator.clipboard.writeText(shareText);
          label.textContent = "Copied Link";
        } catch {
          label.textContent = "Share Card";
        }
      }
      window.setTimeout(() => {
        label.textContent = "Share Card";
      }, 2200);
    });
  }

  // Direct Pay via UPI (automatic mobile app launch; desktop QR pulse + copy)
  const payUpiBtn = document.getElementById("payUpiBtn") as HTMLAnchorElement | null;
  const qrFrameLink = document.getElementById("qrFrameLink") as HTMLAnchorElement | null;
  const handleUpiPayTrigger = async (e: MouseEvent) => {
    playSfx("coffee");
    if (isMobileDevice()) {
      // Allow native mobile upi:// deep-link to automatically open installed UPI app
      return;
    }
    e.preventDefault();
    try {
      await navigator.clipboard.writeText(UPI_ID);
    } catch {
      /* ignore */
    }
    if (qrFrameLink && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      gsap.fromTo(
        qrFrameLink,
        { scale: 1, boxShadow: "0 0 0 0 rgba(168, 60, 82, 0.55)" },
        {
          scale: 1.05,
          boxShadow: "0 0 0 12px rgba(168, 60, 82, 0)",
          duration: 0.48,
          yoyo: true,
          repeat: 1,
          ease: "power2.out",
        },
      );
    }
    const paySpan = payUpiBtn?.querySelector("span");
    if (paySpan) {
      paySpan.textContent = "Scan QR · Copied";
      window.setTimeout(() => {
        paySpan.textContent = "Pay via UPI";
      }, 2000);
    }
  };
  payUpiBtn?.addEventListener("click", handleUpiPayTrigger);
  qrFrameLink?.addEventListener("click", handleUpiPayTrigger);

  // Copy UPI ID
  const copyBtn = document.getElementById("copyUpiBtn") as HTMLButtonElement | null;
  if (copyBtn) {
    copyBtn.addEventListener("click", async () => {
      playSfx("tap");
      try {
        await navigator.clipboard.writeText(UPI_ID);
        copyBtn.textContent = "Copied";
      } catch {
        const tmp = document.createElement("textarea");
        tmp.value = UPI_ID;
        document.body.appendChild(tmp);
        tmp.select();
        document.execCommand("copy");
        tmp.remove();
        copyBtn.textContent = "Copied";
      }
      window.setTimeout(() => {
        if (copyBtn) copyBtn.textContent = "Copy UPI";
      }, 1800);
    });
  }

  // Footer: icon-only social logos + Replay Journey
  const footerRow = document.createElement("div");
  footerRow.className = "finale-footer-row";
  footerRow.innerHTML = `
    <div class="social-logo-links" role="navigation" aria-label="Social links">
      <a
        class="social-logo-btn"
        href="${LINKS.instagram}"
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Instagram"
        title="Instagram"
      >
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <rect x="2.5" y="2.5" width="19" height="19" rx="5" />
          <circle cx="12" cy="12" r="4.2" />
          <circle cx="17.4" cy="6.6" r="1" fill="currentColor" stroke="none" />
        </svg>
      </a>
      <a
        class="social-logo-btn"
        href="${LINKS.linkedin}"
        target="_blank"
        rel="noopener noreferrer"
        aria-label="LinkedIn"
        title="LinkedIn"
      >
        <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M6.94 8.5H3.56V19.5H6.94V8.5ZM5.25 3.5C4.14 3.5 3.25 4.39 3.25 5.5C3.25 6.6 4.14 7.5 5.25 7.5C6.35 7.5 7.25 6.6 7.25 5.5C7.25 4.39 6.35 3.5 5.25 3.5ZM20.44 13.02C20.44 9.88 18.76 8.22 16.16 8.22C14.37 8.22 13.48 9.2 13.02 9.93V8.5H9.65C9.7 9.48 9.65 19.5 9.65 19.5H13.02V13.36C13.02 13.02 13.05 12.69 13.15 12.45C13.42 11.78 14.03 11.09 15.07 11.09C16.41 11.09 17.06 12.11 17.06 13.6V19.5H20.44V13.02Z" />
        </svg>
      </a>
      <a
        class="social-logo-btn"
        href="${LINKS.github}"
        target="_blank"
        rel="noopener noreferrer"
        aria-label="GitHub"
        title="GitHub"
      >
        <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path fill-rule="evenodd" clip-rule="evenodd" d="M12 2C6.477 2 2 6.59 2 12.253C2 16.783 4.865 20.627 8.839 21.983C9.339 22.078 9.521 21.76 9.521 21.488C9.521 21.245 9.512 20.601 9.508 19.747C6.726 20.367 6.139 18.372 6.139 18.372C5.684 17.187 5.028 16.872 5.028 16.872C4.12 16.235 5.097 16.248 5.097 16.248C6.101 16.32 6.629 17.304 6.629 17.304C7.521 18.871 8.97 18.419 9.54 18.157C9.631 17.495 9.889 17.043 10.175 16.787C7.954 16.528 5.62 15.648 5.62 11.716C5.62 10.596 6.01 9.681 6.65 8.963C6.547 8.703 6.204 7.659 6.747 6.246C6.747 6.246 7.587 5.97 9.497 7.297C10.295 7.07 11.15 6.956 12 6.952C12.85 6.956 13.705 7.07 14.504 7.297C16.413 5.97 17.252 6.246 17.252 6.246C17.796 7.659 17.453 8.703 17.351 8.963C17.992 9.681 18.38 10.596 18.38 11.716C18.38 15.658 16.042 16.525 13.814 16.779C14.173 17.096 14.492 17.721 14.492 18.678C14.492 20.049 14.48 21.154 14.48 21.488C14.48 21.763 14.66 22.083 15.168 21.982C19.138 20.623 22 16.781 22 12.253C22 6.59 17.522 2 12 2Z" />
        </svg>
      </a>
    </div>
  `;

  footerRow.querySelectorAll<HTMLAnchorElement>(".social-logo-btn").forEach((linkEl) => {
    linkEl.addEventListener("click", () => playSfx("tap"));
  });

  const replayBtn = document.createElement("button");
  replayBtn.type = "button";
  replayBtn.className = "topbar-btn";
  replayBtn.textContent = "Replay Journey";
  replayBtn.addEventListener("click", () => {
    pickedYear = null;
    pickedMonthIdx = null;
    pickedDay = null;
    signData = null;
    mirrorStep = 0;
    mirrorAnswers = [null, null, null];
    transitionStage(showSongStep, "tap");
  });
  footerRow.appendChild(replayBtn);
  actionsEl.appendChild(footerRow);

  initCoffeeQrGsapAnimations();
}

// ============================================================================
// 4. HIDDEN-UNTIL-SCROLL GRAVITY LETTERS ("MADE WITH REX💖") GLYPH SAND SLICER
// ============================================================================
interface SandGrain {
  x: number;
  y: number;
  homeX: number;
  homeY: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  alpha: number;
  state: "locked" | "falling" | "settled" | "pouring";
  timer: number;
  groupId: number;
  phase: number;
}

interface SlashPoint {
  x: number;
  y: number;
  age: number;
}

interface SlashSpark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  color: string;
  size: number;
}

interface GravityLettersController {
  setUnlocked: (unlocked: boolean) => void;
}

let gravityLettersCtrl: GravityLettersController | null = null;

function createGravityLettersController(): GravityLettersController {
  const section = document.getElementById("gravitySection") as HTMLElement | null;
  const canvas = document.getElementById("gravityCanvas") as HTMLCanvasElement | null;
  const returnBtn = document.getElementById("gravityReturnBtn") as HTMLButtonElement | null;
  const scrollShell = document.getElementById("appScrollShell") as HTMLElement | null;

  if (!section || !canvas) {
    return { setUnlocked: () => {} };
  }

  const ctx = canvas.getContext("2d")!;
  let width = window.innerWidth;
  let height = window.innerHeight;
  let dpr = Math.min(window.devicePixelRatio || 1, 2);

  let grains: SandGrain[] = [];
  let slashTrail: SlashPoint[] = [];
  let sparks: SlashSpark[] = [];
  let floorBins: Float32Array = new Float32Array(128);

  let isUnlocked = false;
  let isInView = false;
  let hasPlayedEntrance = false;
  let rafId = 0;
  let isSlicing = false;
  let activePointerId: number | null = null;
  let prevPx = 0;
  let prevPy = 0;
  let dragDistance = 0;
  let lastSliceSfxAt = 0;
  let lastShatterSfxAt = 0;
  let lastPourSfxAt = 0;

  returnBtn?.addEventListener("click", () => {
    playSfx("tap");
    scrollShell?.scrollTo({ top: 0, behavior: "smooth" });
  });

  function drawHeartPath(
    tCtx: CanvasRenderingContext2D,
    cx: number,
    cy: number,
    size: number,
  ) {
    const topCurveHeight = size * 0.32;
    tCtx.save();
    tCtx.translate(cx, cy - size * 0.42);
    tCtx.beginPath();
    tCtx.moveTo(0, topCurveHeight);
    tCtx.bezierCurveTo(
      0,
      0,
      -size * 0.55,
      0,
      -size * 0.55,
      topCurveHeight,
    );
    tCtx.bezierCurveTo(
      -size * 0.55,
      size * 0.66,
      0,
      size * 0.84,
      0,
      size,
    );
    tCtx.bezierCurveTo(
      0,
      size * 0.84,
      size * 0.55,
      size * 0.66,
      size * 0.55,
      topCurveHeight,
    );
    tCtx.bezierCurveTo(size * 0.55, 0, 0, 0, 0, topCurveHeight);
    tCtx.closePath();
    tCtx.fill();
    tCtx.restore();
  }

  function buildGlyphSand(animatePourIn = false) {
    width = Math.max(320, section!.clientWidth || window.innerWidth);
    height = Math.max(320, section!.clientHeight || window.innerHeight);
    dpr = Math.min(window.devicePixelRatio || 1, 2);

    canvas!.width = Math.round(width * dpr);
    canvas!.height = Math.round(height * dpr);
    canvas!.style.width = `${width}px`;
    canvas!.style.height = `${height}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    floorBins = new Float32Array(Math.max(64, Math.ceil(width / 10)));

    // Offscreen rasterization of "MADE WITH REX💖"
    const off = document.createElement("canvas");
    off.width = width;
    off.height = height;
    const octx = off.getContext("2d")!;
    octx.clearRect(0, 0, width, height);

    const isNarrow = width < 720;
    const fontSize = isNarrow
      ? Math.max(46, Math.min(width * 0.145, 86))
      : Math.max(64, Math.min(width * 0.088, 128));

    octx.textAlign = "left";
    octx.textBaseline = "middle";
    octx.font = `700 ${Math.round(fontSize)}px "Plus Jakarta Sans", -apple-system, sans-serif`;

    // Helper to color-tag regions via distinct RGB masks on offscreen canvas:
    // R=255,G=255,B=255 -> "MADE WITH" (Warm Ivory)
    // R=236,G=197,B=155 -> "REX" (Champagne Gold)
    // R=217,G=93,B=114  -> "💖" Heart (Dusk Rose + sparkles)
    const heartSize = fontSize * 0.86;
    const heartGap = fontSize * 0.16;

    if (isNarrow) {
      const line1 = "MADE WITH";
      const line2 = "REX";
      const w1 = octx.measureText(line1).width;
      const w2 = octx.measureText(line2).width;
      const totalW2 = w2 + heartGap + heartSize;
      const lineGap = fontSize * 1.18;
      const y1 = height * 0.5 - lineGap * 0.5;
      const y2 = height * 0.5 + lineGap * 0.5;

      octx.fillStyle = "#fbf6f2";
      octx.fillText(line1, (width - w1) / 2, y1);

      const x2 = (width - totalW2) / 2;
      octx.fillStyle = "#ecc59b";
      octx.fillText(line2, x2, y2);

      octx.fillStyle = "#d95d72";
      drawHeartPath(octx, x2 + w2 + heartGap + heartSize * 0.5, y2 + fontSize * 0.02, heartSize);
    } else {
      const part1 = "MADE WITH ";
      const part2 = "REX";
      const w1 = octx.measureText(part1).width;
      const w2 = octx.measureText(part2).width;
      const totalW = w1 + w2 + heartGap + heartSize;
      const startX = (width - totalW) / 2;
      const cy = height * 0.5;

      octx.fillStyle = "#fbf6f2";
      octx.fillText(part1, startX, cy);

      octx.fillStyle = "#ecc59b";
      octx.fillText(part2, startX + w1, cy);

      octx.fillStyle = "#d95d72";
      drawHeartPath(
        octx,
        startX + w1 + w2 + heartGap + heartSize * 0.5,
        cy + fontSize * 0.02,
        heartSize,
      );
    }

    const imgData = octx.getImageData(0, 0, width, height).data;
    const step = isNarrow
      ? Math.max(3, Math.round(fontSize / 19))
      : Math.max(4, Math.round(fontSize / 23));
    const groupWidth = Math.max(26, fontSize * 0.62);

    const nextGrains: SandGrain[] = [];
    for (let y = 0; y < height; y += step) {
      for (let x = 0; x < width; x += step) {
        const idx = (y * width + x) * 4;
        const a = imgData[idx + 3];
        if (a < 110) continue;

        const r = imgData[idx];
        const g = imgData[idx + 1];
        const b = imgData[idx + 2];

        let color = "#fbf6f2";
        if (r > 200 && g < 130) {
          // Heart dusk-rose sparkle variation
          color = Math.random() > 0.28 ? "#ee6e84" : "#f7a6b4";
        } else if (r > 220 && g < 215 && b < 180) {
          // REX champagne gold variation
          color = Math.random() > 0.35 ? "#ecc59b" : "#f8e0be";
        } else {
          // MADE WITH warm ivory / soft lilac grain variation
          color = Math.random() > 0.25 ? "#fbf6f2" : "#dfd6ea";
        }

        const jx = (Math.random() - 0.5) * step * 0.55;
        const jy = (Math.random() - 0.5) * step * 0.55;
        const homeX = x + jx;
        const homeY = y + jy;
        const colBucket = Math.floor(homeX / groupWidth);
        const rowBucket = isNarrow && homeY > height * 0.5 ? 100 : 0;

        nextGrains.push({
          x: animatePourIn ? homeX + (Math.random() - 0.5) * 90 : homeX,
          y: animatePourIn ? homeY - 120 - Math.random() * 180 : homeY,
          homeX,
          homeY,
          vx: 0,
          vy: 0,
          size: step * (0.44 + Math.random() * 0.22),
          color,
          alpha: Math.min(1, a / 255),
          state: animatePourIn ? "pouring" : "locked",
          timer: animatePourIn ? Math.random() * 0.22 : 0,
          groupId: rowBucket + colBucket,
          phase: Math.random() * Math.PI * 2,
        });
      }
    }

    grains = nextGrains;
  }

  function pointToSegmentDistSq(
    px: number,
    py: number,
    x1: number,
    y1: number,
    x2: number,
    y2: number,
  ): number {
    const dx = x2 - x1;
    const dy = y2 - y1;
    const lenSq = dx * dx + dy * dy;
    if (lenSq < 0.001) {
      const ex = px - x1;
      const ey = py - y1;
      return ex * ex + ey * ey;
    }
    const t = Math.max(0, Math.min(1, ((px - x1) * dx + (py - y1) * dy) / lenSq));
    const projX = x1 + t * dx;
    const projY = y1 + t * dy;
    const ex = px - projX;
    const ey = py - projY;
    return ex * ex + ey * ey;
  }

  function applySliceSegment(x1: number, y1: number, x2: number, y2: number) {
    const dx = x2 - x1;
    const dy = y2 - y1;
    const speed = Math.hypot(dx, dy);
    if (speed < 2) return;

    const bladeRadius = 26;
    const bladeRadiusSq = bladeRadius * bladeRadius;
    const hitGroups = new Set<number>();
    let directHits = 0;

    // Pass 1: shatter grains directly along the slash blade and collect intersected letter groups
    for (let i = 0; i < grains.length; i++) {
      const g = grains[i];
      if (g.state !== "locked") continue;
      const distSq = pointToSegmentDistSq(g.x, g.y, x1, y1, x2, y2);
      if (distSq <= bladeRadiusSq) {
        directHits++;
        hitGroups.add(g.groupId);
        const side = (g.x - x1) * dy - (g.y - y1) * dx >= 0 ? 1 : -1;
        const nx = (-dy / speed) * side;
        const ny = (dx / speed) * side;
        g.state = "falling";
        g.vx = nx * (2.6 + Math.random() * 4.4) + (dx / speed) * 2.2;
        g.vy = ny * (2.2 + Math.random() * 3.8) - 1.6 - Math.random() * 2.2;
        g.timer = 0;

        if (sparks.length < 120 && Math.random() < 0.16) {
          sparks.push({
            x: g.x,
            y: g.y,
            vx: g.vx * 1.45 + (Math.random() - 0.5) * 3,
            vy: g.vy * 1.35 - 1.5,
            life: 1,
            color: g.color,
            size: 1.8 + Math.random() * 1.8,
          });
        }
      }
    }

    if (directHits === 0) return;

    // Pass 2: sever cut pieces of intersected letter groups on the lower/cut side so whole sliced chunks fall & shatter!
    for (let i = 0; i < grains.length; i++) {
      const g = grains[i];
      if (g.state !== "locked" || !hitGroups.has(g.groupId)) continue;
      const cross = (g.x - x1) * dy - (g.y - y1) * dx;
      const isCutChunk = dx >= 0 ? cross < 0 : cross > 0;
      if (isCutChunk) {
        g.state = "falling";
        g.vx = (dx / speed) * (1.2 + Math.random() * 2.0) + (Math.random() - 0.5) * 1.8;
        g.vy = 0.6 + Math.random() * 2.4;
        g.timer = 0;
      }
    }

    const now = performance.now();
    if (now - lastSliceSfxAt > 140) {
      lastSliceSfxAt = now;
      playSfx("slice");
    }
  }

  function applyTapBurst(cx: number, cy: number) {
    const radius = Math.max(68, Math.min(width, height) * 0.14);
    const rSq = radius * radius;
    let hits = 0;
    for (let i = 0; i < grains.length; i++) {
      const g = grains[i];
      if (g.state !== "locked") continue;
      const dx = g.x - cx;
      const dy = g.y - cy;
      const dSq = dx * dx + dy * dy;
      if (dSq <= rSq) {
        hits++;
        const d = Math.max(1, Math.sqrt(dSq));
        const force = (1 - d / radius) * 7.5 + 1.8;
        g.state = "falling";
        g.vx = (dx / d) * force + (Math.random() - 0.5) * 2.2;
        g.vy = (dy / d) * force - 2.8 - Math.random() * 2.5;
        g.timer = 0;
      }
    }
    if (hits > 0) {
      playSfx("shatter");
    }
  }

  function getCanvasCoords(e: PointerEvent): { x: number; y: number } {
    const rect = canvas!.getBoundingClientRect();
    return {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    };
  }

  canvas.addEventListener("pointerdown", (e) => {
    if (!isUnlocked) return;
    const pt = getCanvasCoords(e);
    isSlicing = true;
    activePointerId = e.pointerId;
    prevPx = pt.x;
    prevPy = pt.y;
    dragDistance = 0;
    slashTrail.push({ x: pt.x, y: pt.y, age: 0 });
    try {
      canvas.setPointerCapture(e.pointerId);
    } catch {
      /* ignore */
    }
  });

  canvas.addEventListener("pointermove", (e) => {
    if (!isSlicing || e.pointerId !== activePointerId) return;
    const pt = getCanvasCoords(e);
    const stepDist = Math.hypot(pt.x - prevPx, pt.y - prevPy);
    dragDistance += stepDist;
    if (stepDist >= 3) {
      applySliceSegment(prevPx, prevPy, pt.x, pt.y);
      slashTrail.push({ x: pt.x, y: pt.y, age: 0 });
      if (slashTrail.length > 26) slashTrail.shift();
      prevPx = pt.x;
      prevPy = pt.y;
    }
  });

  const endSlice = (e: PointerEvent) => {
    if (e.pointerId !== activePointerId) return;
    if (isSlicing && dragDistance < 12) {
      const pt = getCanvasCoords(e);
      applyTapBurst(pt.x, pt.y);
    }
    isSlicing = false;
    activePointerId = null;
  };
  canvas.addEventListener("pointerup", endSlice);
  canvas.addEventListener("pointercancel", endSlice);

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  function tick() {
    if (!isUnlocked || !isInView) {
      rafId = 0;
      return;
    }
    rafId = requestAnimationFrame(tick);

    ctx.clearRect(0, 0, width, height);

    const floorY = height - 26;
    const binSize = width / floorBins.length;
    const gravity = 0.44;
    const now = performance.now();
    let newlySettled = 0;
    let newlyPouring = 0;

    // Gentle decay of sand dune pile heights as grains pour back
    for (let b = 0; b < floorBins.length; b++) {
      floorBins[b] *= 0.992;
    }

    for (let i = 0; i < grains.length; i++) {
      const g = grains[i];

      if (g.state === "locked") {
        // Ultra-subtle ambient breathing shimmer
        const driftY = reducedMotion.matches
          ? 0
          : Math.sin(now * 0.0014 + g.phase) * 0.55;
        ctx.fillStyle = g.color;
        ctx.globalAlpha = g.alpha;
        ctx.fillRect(g.homeX - g.size * 0.5, g.homeY + driftY - g.size * 0.5, g.size, g.size);
        continue;
      }

      if (g.state === "falling") {
        g.vy += gravity;
        g.vx *= 0.992;
        g.x += g.vx;
        g.y += g.vy;

        if (g.x < 8) {
          g.x = 8;
          g.vx *= -0.45;
        } else if (g.x > width - 8) {
          g.x = width - 8;
          g.vx *= -0.45;
        }

        const bin = Math.max(0, Math.min(floorBins.length - 1, Math.floor(g.x / binSize)));
        const ground = floorY - Math.min(54, floorBins[bin]);

        if (g.y >= ground) {
          g.y = ground;
          if (Math.abs(g.vy) > 2.8) {
            // Shatter bounce on floor impact
            g.vy = -g.vy * (0.24 + Math.random() * 0.16);
            g.vx += (Math.random() - 0.5) * 4.4;
            newlySettled++;
          } else {
            g.vy = 0;
            g.vx *= 0.65;
            g.state = "settled";
            g.timer = 1.05 + Math.random() * 0.65;
            floorBins[bin] = Math.min(54, floorBins[bin] + 0.65);
          }
        }
      } else if (g.state === "settled") {
        g.vx *= 0.84;
        g.x += g.vx;
        g.timer -= 0.016;
        if (g.timer <= 0) {
          g.state = "pouring";
          g.vx = (Math.random() - 0.5) * 1.4;
          g.vy = -1.2 - Math.random() * 1.8;
          newlyPouring++;
        }
      } else if (g.state === "pouring") {
        if (g.timer > 0) {
          g.timer -= 0.016;
        } else {
          const dx = g.homeX - g.x;
          const dy = g.homeY - g.y;
          const distSq = dx * dx + dy * dy;
          if (distSq < 1.35) {
            g.x = g.homeX;
            g.y = g.homeY;
            g.vx = 0;
            g.vy = 0;
            g.state = "locked";
          } else {
            // Graceful swirling reverse-hourglass pour back
            g.vx = g.vx * 0.8 + dx * 0.115 + Math.sin(now * 0.006 + g.phase) * 0.28;
            g.vy = g.vy * 0.8 + dy * 0.115;
            g.x += g.vx;
            g.y += g.vy;
          }
        }
      }

      ctx.fillStyle = g.color;
      ctx.globalAlpha = g.alpha;
      ctx.fillRect(g.x - g.size * 0.5, g.y - g.size * 0.5, g.size, g.size);
    }

    if (newlySettled > 14 && now - lastShatterSfxAt > 240) {
      lastShatterSfxAt = now;
      playSfx("shatter");
    }
    if (newlyPouring > 16 && now - lastPourSfxAt > 520) {
      lastPourSfxAt = now;
      playSfx("pour");
    }

    // Render slicing sparks
    for (let i = sparks.length - 1; i >= 0; i--) {
      const s = sparks[i];
      s.x += s.vx;
      s.y += s.vy;
      s.vy += 0.16;
      s.life -= 0.042;
      if (s.life <= 0) {
        sparks.splice(i, 1);
        continue;
      }
      ctx.globalAlpha = s.life;
      ctx.fillStyle = s.color;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.size * s.life, 0, Math.PI * 2);
      ctx.fill();
    }

    // Render luminous champagne-rose slash trail
    for (let i = slashTrail.length - 1; i >= 0; i--) {
      slashTrail[i].age += 0.095;
      if (slashTrail[i].age >= 1) {
        slashTrail.splice(i, 1);
      }
    }
    if (slashTrail.length >= 2) {
      ctx.save();
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      for (let i = 1; i < slashTrail.length; i++) {
        const p0 = slashTrail[i - 1];
        const p1 = slashTrail[i];
        const life = Math.max(0, 1 - p1.age);
        const progress = i / slashTrail.length;
        ctx.strokeStyle = `rgba(236, 197, 155, ${life * 0.82})`;
        ctx.lineWidth = Math.max(1, progress * 5.2 * life);
        ctx.beginPath();
        ctx.moveTo(p0.x, p0.y);
        ctx.lineTo(p1.x, p1.y);
        ctx.stroke();

        ctx.strokeStyle = `rgba(255, 248, 244, ${life * 0.92})`;
        ctx.lineWidth = Math.max(0.6, progress * 2.1 * life);
        ctx.beginPath();
        ctx.moveTo(p0.x, p0.y);
        ctx.lineTo(p1.x, p1.y);
        ctx.stroke();
      }
      ctx.restore();
    }

    ctx.globalAlpha = 1;
  }

  function startLoop() {
    if (!rafId && isUnlocked && isInView) {
      rafId = requestAnimationFrame(tick);
    }
  }

  function stopLoop() {
    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = 0;
    }
  }

  const observer = new IntersectionObserver(
    (entries) => {
      const entry = entries[0];
      isInView = Boolean(entry && entry.isIntersecting && entry.intersectionRatio > 0.15);
      if (isInView && isUnlocked) {
        if (!hasPlayedEntrance || grains.length === 0) {
          hasPlayedEntrance = true;
          buildGlyphSand(!reducedMotion.matches);
          if (!reducedMotion.matches) {
            playSfx("pour");
          }
        }
        startLoop();
      } else {
        stopLoop();
      }
    },
    { root: scrollShell, threshold: [0, 0.2, 0.5] },
  );
  observer.observe(section);

  let resizeTimer: number | null = null;
  window.addEventListener("resize", () => {
    if (!isUnlocked) return;
    if (resizeTimer) window.clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(() => {
      buildGlyphSand(false);
    }, 160);
  });

  return {
    setUnlocked(unlocked: boolean) {
      isUnlocked = unlocked;
      if (!unlocked) {
        stopLoop();
        hasPlayedEntrance = false;
      } else {
        // Prepare glyphs quietly in the background once Step 6 unlocks
        if (document.fonts && document.fonts.ready) {
          void document.fonts.ready.then(() => {
            if (isUnlocked) buildGlyphSand(false);
          });
        } else {
          buildGlyphSand(false);
        }
      }
    },
  };
}

// ============================================================================
// INITIALIZE APP (ALL STATE & DOM REFERENCES READY)
// ============================================================================
gravityLettersCtrl = createGravityLettersController();
syncVolumeUI();
syncPlayerTrackVisuals(0);
updateProgressUI();
showSongStep();
