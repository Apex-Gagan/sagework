import * as THREE from 'three';
import { MarchingCubes } from 'three/examples/jsm/objects/MarchingCubes.js';
import { prefersReducedMotion } from '../lib/motion';
import { createRenderer, disposeRenderer } from './studio';

/**
 * The SAGE Triad as three water droplets, from the designer's 4 Dec 2026 update: a drop falls into
 * still water, a single droplet rises out of the rings and buds into three, one per domain. Choosing
 * a droplet brings it forward and shows that domain's text below the stage.
 */

export interface DropDomain {
  /** Styles the detail panel: biology, environment or behaviour. */
  key: string;
  number: string;
  name: string;
  question: string;
  text: string;
  /** Picture shown inside the droplet. */
  image?: string;
}

export interface TriadDrops {
  dispose: () => void;
}

type Vec3 = [number, number, number];

interface Spot {
  p: Vec3;
  r: number;
}

interface Layout {
  /** Resting places of the three droplets. */
  base: Spot[];
  /** Where the chosen droplet comes to, and where the other two step back to. */
  front: Spot;
  back: Spot[];
  /** Region the camera keeps in frame: x from, x to, y from, y to. */
  box: [number, number, number, number];
  /** Metaball field: centre x, y, z and half size. */
  mc: [number, number, number, number];
}

const WIDE: Layout = {
  base: [
    { p: [0, 1.45, 0], r: 1.0 },
    { p: [2.6, 1.22, -0.35], r: 0.7 },
    { p: [-2.6, 1.22, -0.35], r: 0.7 },
  ],
  front: { p: [0, 1.52, 0.9], r: 1.12 },
  back: [
    { p: [3.0, 1.12, -1.7], r: 0.6 },
    { p: [-3.0, 1.12, -1.7], r: 0.6 },
  ],
  box: [-3.55, 3.55, -0.55, 2.75],
  mc: [0, 1.3, 0, 3.8],
};

const NARROW: Layout = {
  base: [
    { p: [0, 2.25, 0], r: 0.86 },
    { p: [1.22, 0.74, 0.8], r: 0.56 },
    { p: [-1.22, 0.74, 0.8], r: 0.56 },
  ],
  front: { p: [0, 1.7, 0.7], r: 0.98 },
  back: [
    { p: [1.42, 0.72, -1.0], r: 0.46 },
    { p: [-1.42, 0.72, -1.0], r: 0.46 },
  ],
  box: [-2.0, 2.0, -0.45, 3.25],
  mc: [0, 1.4, 0, 2.5],
};

const PAPER = 0xeeeeea;
const RIPPLES = 16;

/** Gentle surface wobble for the droplets, added to the physical material's vertex shader. */
const WOBBLE = `
  uniform float uT; uniform float uAmp; uniform float uSeed;
  float wob(vec3 p){ return 0.5*sin(3.0*p.y + uT*2.1 + uSeed) + 0.5*sin(2.7*p.x - uT*1.7 + uSeed*2.3)
    + 0.35*sin(3.3*p.z + uT*2.6 + uSeed*1.7) + 0.25*sin(5.1*(p.x + p.y) + uT*3.3); }
  vec3 wobG(vec3 p){
    float k = 0.25*5.1*cos(5.1*(p.x + p.y) + uT*3.3);
    return vec3(0.5*2.7*cos(2.7*p.x - uT*1.7 + uSeed*2.3) + k, 0.5*3.0*cos(3.0*p.y + uT*2.1 + uSeed) + k, 0.35*3.3*cos(3.3*p.z + uT*2.6 + uSeed*1.7)); }`;

const WATER_VERTEX = `uniform mat4 tm; varying vec4 vR; varying vec3 vW;
  void main(){ vec4 w = modelMatrix*vec4(position,1.0); vW = w.xyz; vR = tm*w; gl_Position = projectionMatrix*viewMatrix*w; }`;

const WATER_FRAGMENT = `
  uniform sampler2D tR; uniform float uT; uniform vec4 uRip[${RIPPLES}]; uniform vec4 uDrop[3];
  uniform vec3 uCam; uniform vec3 uPaper; uniform float uFogN; uniform float uFogF;
  varying vec4 vR; varying vec3 vW;
  float hgt(vec2 p){
    float h = 0.006*sin(p.x*1.7 + uT*0.9) + 0.005*sin(p.y*2.3 - uT*0.7 + p.x*0.6) + 0.0025*sin((p.x - p.y)*4.1 + uT*1.3);
    for (int i = 0; i < ${RIPPLES}; i++){
      vec4 r = uRip[i]; float age = uT - r.z;
      if (age < 0.0 || age > 7.5) continue;
      float d = distance(p, r.xy); float x = d - age*1.25;
      h += r.w*exp(-x*x*4.0)*exp(-age*0.55)/(1.0 + d*1.4)*sin(x*15.0);
    }
    return h;
  }
  float caus(vec2 p){
    float t = uT*0.32; vec2 i = p; float c = 0.0;
    for (int n = 0; n < 3; n++){
      float tt = t*(1.0 - 3.5/float(n + 1));
      i = p + vec2(cos(tt - i.x) + sin(tt + i.y), sin(tt - i.y) + cos(tt + i.x));
      c += 1.0/length(vec2(p.x/(sin(i.x + tt)/0.005), p.y/(cos(i.y + tt)/0.005)));
    }
    c = clamp(1.17 - pow(c/3.0, 1.4), 0.0, 1.0);
    return pow(c, 8.0);
  }
  void main(){
    vec2 p = vW.xz; float e = 0.012;
    float h0 = hgt(p);
    vec3 n = normalize(vec3(-(hgt(p + vec2(e, 0.0)) - h0)/e, 1.0, -(hgt(p + vec2(0.0, e)) - h0)/e));
    vec3 V = normalize(uCam - vW);
    float fr = 0.03 + 0.97*pow(1.0 - max(dot(n, V), 0.0), 5.0);
    vec3 refl = texture2D(tR, vR.xy/vR.w + n.xz*0.06).rgb;
    vec3 body = vec3(0.855, 0.885, 0.85);
    body += caus(p*1.25 + n.xz*3.0)*0.05;
    vec3 L = normalize(vec3(-0.25, 1.0, 0.35));
    for (int i = 0; i < 3; i++){
      vec4 d = uDrop[i]; if (d.w <= 0.0) continue;
      vec2 sp = d.xz - L.xz/L.y*d.y; float q = length(p - sp)/d.w;
      body *= 1.0 - 0.16*smoothstep(1.25, 0.3, q);
      body += vec3(0.10, 0.11, 0.09)*smoothstep(0.42, 0.0, q);
    }
    vec3 col = mix(body, refl, clamp(fr*0.85, 0.0, 1.0));
    col += pow(max(dot(reflect(-V, n), normalize(vec3(-0.15, 0.13, -1.0))), 0.0), 320.0)*0.35;
    col = mix(col, uPaper, smoothstep(uFogN, uFogF, length(vW - uCam)));
    gl_FragColor = vec4(col, 1.0);
  }`;

const SKY_VERTEX =
  'varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.0); }';
const SKY_FRAGMENT =
  'varying vec3 vP; void main(){ float y = vP.y; vec3 top = vec3(1.0); vec3 hor = vec3(0.93,0.94,0.9); vec3 bot = vec3(0.17,0.19,0.15);' +
  'vec3 c = y > 0.0 ? mix(hor, top, pow(y, 0.6)) : mix(hor, bot, pow(-y, 0.4)); gl_FragColor = vec4(c, 1.0); }';

interface Wobble {
  uT: { value: number };
  uAmp: { value: number };
  uSeed: { value: number };
}

/** three's MarchingCubes has an `update` method its type definitions leave out. */
type Metaballs = MarchingCubes & { update: () => void };

const clamp01 = (t: number) => Math.max(0, Math.min(1, t));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const ease = {
  out3: (t: number) => 1 - Math.pow(1 - t, 3),
  inOut3: (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2),
  outBack: (t: number) => {
    const c = 1.35;
    return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2);
  },
};

/**
 * Builds the scene inside `root`, which holds `.drops-stage` (with one `.drop-hit` button per
 * domain, `data-i` matching `domains`) and `.drops-detail`. Returns null without WebGL, so the
 * caller can show the plain columns instead.
 */
export function createTriadDrops(root: HTMLElement, domains: DropDomain[]): TriadDrops | null {
  const view = root.querySelector<HTMLElement>('.drops-stage');
  const det = root.querySelector<HTMLElement>('.drops-detail');
  if (!view || !det) return null;

  const renderer = createRenderer(
    { antialias: true, alpha: false, powerPreference: 'high-performance' },
    { maxPixelRatio: 1.75, exposure: 1 },
  );
  if (!renderer) return null;

  const reduce = prefersReducedMotion;
  const paper = new THREE.Color(PAPER);
  renderer.setClearColor(paper, 1);
  renderer.outputEncoding = THREE.LinearEncoding;
  renderer.toneMapping = THREE.NoToneMapping;
  renderer.domElement.className = 'drops-canvas';
  view.prepend(renderer.domElement);

  const listeners = new AbortController();
  const on = { signal: listeners.signal };
  const disposables = new Set<{ dispose: () => void }>();
  const keep = <T extends { dispose: () => void }>(item: T): T => {
    disposables.add(item);
    return item;
  };
  let disposed = false;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 140);
  const tanV = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));

  /* ---------- studio light environment (soft boxes + horizon) ---------- */
  {
    const pmrem = new THREE.PMREMGenerator(renderer);
    const env = new THREE.Scene();
    env.add(
      new THREE.Mesh(
        new THREE.SphereGeometry(40, 48, 24),
        new THREE.ShaderMaterial({
          side: THREE.BackSide,
          depthWrite: false,
          vertexShader: SKY_VERTEX,
          fragmentShader: SKY_FRAGMENT,
        }),
      ),
    );
    const box = (w: number, h: number, k: number, x: number, y: number, z: number) => {
      const mesh = new THREE.Mesh(
        new THREE.PlaneGeometry(w, h),
        new THREE.MeshBasicMaterial({
          color: new THREE.Color(1, 1, 1).multiplyScalar(k),
          side: THREE.DoubleSide,
        }),
      );
      mesh.position.set(x, y, z);
      mesh.lookAt(0, 0, 0);
      env.add(mesh);
    };
    box(26, 10, 5, 0, 22, 4);
    box(8, 14, 3.2, -20, 9, 12);
    box(10, 8, 2.4, 20, 6, -6);
    box(34, 3, 1.6, 0, 3, -30);
    box(6, 4, 2, 14, 12, 18);
    const envMap = keep(pmrem.fromScene(env, 0.012));
    scene.environment = envMap.texture;
    pmrem.dispose();
    env.traverse((object) => {
      if (object instanceof THREE.Mesh) {
        object.geometry.dispose();
        (object.material as THREE.Material).dispose();
      }
    });
  }

  /* ---------- materials ---------- */
  const waterMaterial = () => {
    const material = keep(
      new THREE.MeshPhysicalMaterial({
        color: 0xffffff,
        metalness: 0,
        roughness: 0.02,
        transmission: 1,
        ior: 1.333,
        clearcoat: 1,
        clearcoatRoughness: 0.02,
        envMapIntensity: 1.3,
        specularIntensity: 1,
        attenuationColor: new THREE.Color(0xe4f0e8),
        attenuationDistance: 5,
      }),
    );
    // Not in the constructor's type definitions, though three accepts it there.
    material.thickness = 1.35;
    return material;
  };

  const wobblyWater = () => {
    const material = waterMaterial();
    const wobble: Wobble = {
      uT: { value: 0 },
      uAmp: { value: 0.012 },
      uSeed: { value: Math.random() * 10 },
    };
    material.onBeforeCompile = (shader) => {
      Object.assign(shader.uniforms, wobble);
      shader.vertexShader = shader.vertexShader
        .replace('#include <common>', `#include <common>\n${WOBBLE}`)
        .replace(
          '#include <beginnormal_vertex>',
          'vec3 wg = wobG(position); vec3 objectNormal = normalize(normal - uAmp*(wg - dot(wg, normal)*normal));\n#ifdef USE_TANGENT\nvec3 objectTangent = vec3(tangent.xyz);\n#endif',
        )
        .replace(
          '#include <begin_vertex>',
          'vec3 transformed = position*(1.0 + uAmp*wob(position));',
        );
    };
    return { material, wobble };
  };

  /* ---------- water surface ---------- */
  const ripples = Array.from({ length: RIPPLES }, () => new THREE.Vector4(0, 0, -99, 0));
  let rippleIndex = 0;
  let clock = 0;
  const addRipple = (x: number, z: number, amp: number) => {
    ripples[rippleIndex].set(x, z, clock, amp);
    rippleIndex = (rippleIndex + 1) % RIPPLES;
  };
  const dropU = [new THREE.Vector4(), new THREE.Vector4(), new THREE.Vector4()];
  const reflRT = keep(new THREE.WebGLRenderTarget(2, 2, { samples: 4 }));
  const texMat = new THREE.Matrix4();
  const waterU = {
    tR: { value: reflRT.texture },
    tm: { value: texMat },
    uT: { value: 0 },
    uRip: { value: ripples },
    uDrop: { value: dropU },
    uCam: { value: new THREE.Vector3() },
    uPaper: { value: paper },
    uFogN: { value: 12 },
    uFogF: { value: 30 },
  };
  const water = new THREE.Mesh(
    keep(new THREE.PlaneGeometry(90, 70)),
    keep(
      new THREE.ShaderMaterial({
        uniforms: waterU,
        vertexShader: WATER_VERTEX,
        fragmentShader: WATER_FRAGMENT,
      }),
    ),
  );
  water.rotation.x = -Math.PI / 2;
  water.position.z = -18;
  scene.add(water);

  // planar reflection camera for y = 0
  const reflCam = new THREE.PerspectiveCamera();
  const clipPlane = new THREE.Vector4();
  const q = new THREE.Vector4();
  const plane = new THREE.Plane();
  const UP = new THREE.Vector3(0, 1, 0);
  const ORIGIN = new THREE.Vector3();
  const lookTarget = new THREE.Vector3();
  const renderReflection = () => {
    reflCam.position.set(camera.position.x, -camera.position.y, camera.position.z);
    reflCam.up.set(0, -1, 0);
    reflCam.lookAt(lookTarget.x, -lookTarget.y, lookTarget.z);
    reflCam.far = camera.far;
    reflCam.updateMatrixWorld();
    reflCam.projectionMatrix.copy(camera.projectionMatrix);
    texMat.set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1);
    texMat.multiply(reflCam.projectionMatrix).multiply(reflCam.matrixWorldInverse);
    plane.setFromNormalAndCoplanarPoint(UP, ORIGIN).applyMatrix4(reflCam.matrixWorldInverse);
    clipPlane.set(plane.normal.x, plane.normal.y, plane.normal.z, plane.constant);
    const pm = reflCam.projectionMatrix.elements;
    q.x = (Math.sign(clipPlane.x) + pm[8]) / pm[0];
    q.y = (Math.sign(clipPlane.y) + pm[9]) / pm[5];
    q.z = -1;
    q.w = (1 + pm[10]) / pm[14];
    clipPlane.multiplyScalar(2 / clipPlane.dot(q));
    pm[2] = clipPlane.x;
    pm[6] = clipPlane.y;
    pm[10] = clipPlane.z + 1 - 0.003;
    pm[14] = clipPlane.w;
    water.visible = false;
    renderer.setRenderTarget(reflRT);
    renderer.clear();
    renderer.render(scene, reflCam);
    renderer.setRenderTarget(null);
    water.visible = true;
  };

  /* ---------- droplets, each with its domain's picture inside ---------- */
  const pictureTexture = (src: string | undefined) => {
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 512;
    const g = canvas.getContext('2d')!;
    const texture = keep(new THREE.CanvasTexture(canvas));
    const paint = (picture?: HTMLImageElement) => {
      if (picture) g.drawImage(picture, 0, 0, 512, 512);
      else {
        g.fillStyle = '#DCE3D6';
        g.fillRect(0, 0, 512, 512);
      }
      const vignette = g.createRadialGradient(256, 256, 150, 256, 256, 256);
      vignette.addColorStop(0, 'rgba(0,0,0,0)');
      vignette.addColorStop(0.8, 'rgba(20,28,18,0.18)');
      vignette.addColorStop(1, 'rgba(226,232,224,0.9)');
      g.fillStyle = vignette;
      g.fillRect(0, 0, 512, 512);
      texture.needsUpdate = true;
    };
    // A soft fill until the picture arrives, and in its place if it cannot be used.
    paint();
    if (src) {
      const picture = new Image();
      // WebGL only accepts pictures from another site when that site allows it (CORS).
      picture.crossOrigin = 'anonymous';
      picture.onload = () => {
        if (!disposed) paint(picture);
      };
      picture.src = src;
    }
    return texture;
  };

  const sphereGeo = keep(new THREE.SphereGeometry(1, 128, 96));
  const discGeo = keep(new THREE.CircleGeometry(0.43, 128));
  const drops = domains.map((domain, i) => {
    const group = new THREE.Group();
    const { material, wobble } = wobblyWater();
    const disc = new THREE.Mesh(
      discGeo,
      keep(new THREE.MeshBasicMaterial({ map: pictureTexture(domain.image) })),
    );
    disc.scale.setScalar(0.001);
    group.add(disc, new THREE.Mesh(sphereGeo, material));
    group.visible = false;
    scene.add(group);
    return {
      group,
      disc,
      wobble,
      p: new THREE.Vector3(),
      v: new THREE.Vector3(),
      s: 1,
      sv: 0,
      tp: new THREE.Vector3(),
      ts: 1,
      imp: 0,
      hover: 0,
      img: 0,
      ph: i * 2.1 + 0.4,
    };
  });

  /* falling drop + splash */
  const fallWater = wobblyWater();
  const fall = new THREE.Mesh(keep(new THREE.SphereGeometry(1, 64, 48)), fallWater.material);
  fall.visible = false;
  scene.add(fall);
  const SPLASH = 30;
  const splash = keep(
    new THREE.InstancedMesh(keep(new THREE.SphereGeometry(1, 20, 14)), waterMaterial(), SPLASH),
  );
  splash.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  splash.frustumCulled = false;
  splash.visible = false;
  scene.add(splash);
  const spray = Array.from({ length: SPLASH }, () => ({
    p: new THREE.Vector3(),
    v: new THREE.Vector3(),
    r: 0,
    alive: false,
  }));
  const tmpM = new THREE.Matrix4();
  const tmpQ = new THREE.Quaternion();
  const tmpS = new THREE.Vector3();
  const tmpDir = new THREE.Vector3();

  /* metaball body for the pop-up and the split */
  const MCR = 56;
  const SUB = 12;
  const ISO = 80;
  const mcMaterial = waterMaterial();
  const mc = new MarchingCubes(MCR, mcMaterial, false, false, 60000) as Metaballs;
  keep(mc.geometry);
  mc.isolation = ISO;
  mc.visible = false;
  mc.frustumCulled = false;
  scene.add(mc);
  let mcS = 3.8;
  const mcStrength = (r: number) => (ISO + SUB) * Math.pow(r / (2 * mcS), 2);
  const mcBall = (x: number, y: number, z: number, r: number) => {
    if (r > 0.02) {
      mc.addBall(
        (x - mc.position.x) / (2 * mcS) + 0.5,
        (y - mc.position.y) / (2 * mcS) + 0.5,
        (z - mc.position.z) / (2 * mcS) + 0.5,
        mcStrength(r),
        SUB,
      );
    }
  };

  /* ---------- layout ---------- */
  let W = 1;
  let H = 1;
  let layout = WIDE;
  let selected = -1;
  const camBase = new THREE.Vector3();
  const camLook = new THREE.Vector3();
  let camMix = reduce ? 1 : 0; // 0 = opening wide shot, 1 = resting framing

  const applyCam = () => {
    const e = 1 - camMix;
    camera.position.set(
      camBase.x + Math.sin(clock * 0.25) * 0.18 * e,
      camBase.y + 1.0 * e,
      camBase.z + 3.4 * e,
    );
    camLook.set(lookTarget.x, lookTarget.y + 0.55 * e, lookTarget.z);
    camera.lookAt(camLook);
    camera.updateMatrixWorld();
  };

  const setTargets = () => {
    if (selected < 0) {
      drops.forEach((d, i) => {
        d.tp.fromArray(layout.base[i].p);
        d.ts = layout.base[i].r;
      });
      return;
    }
    const others = [0, 1, 2]
      .filter((i) => i !== selected)
      .sort((a, b) => drops[b].p.x - drops[a].p.x);
    drops[selected].tp.fromArray(layout.front.p);
    drops[selected].ts = layout.front.r;
    others.forEach((i, k) => {
      drops[i].tp.fromArray(layout.back[k].p);
      drops[i].ts = layout.back[k].r;
    });
  };

  const fit = () => {
    layout = W / H < 1.25 ? NARROW : WIDE;
    const [x0, x1, y0, y1] = layout.box;
    const aspect = W / H;
    const cy = (y0 + y1) / 2;
    const hw = (x1 - x0) / 2;
    const hh = (y1 - y0) / 2;
    const d = Math.max(hw / (tanV * aspect), hh / tanV) * 1.04 + 0.6;
    camera.aspect = aspect;
    camBase.set(0, cy + d * 0.21, d);
    lookTarget.set(0, cy - 0.05, 0);
    camera.updateProjectionMatrix();
    applyCam();
    waterU.uFogN.value = d + 3;
    waterU.uFogF.value = d + 22;
    mc.position.set(layout.mc[0], layout.mc[1], layout.mc[2]);
    mcS = layout.mc[3];
    mc.scale.setScalar(mcS);
    mcMaterial.thickness = 1.35 / mcS;
    setTargets();
  };

  /* ---------- hit areas, labels and details (real buttons for keyboard + screen readers) ---------- */
  const hits = Array.from(root.querySelectorAll<HTMLButtonElement>('.drop-hit')).sort(
    (a, b) => Number(a.dataset.i) - Number(b.dataset.i),
  );
  const field = (selector: string) => det.querySelector<HTMLElement>(selector)!;
  const [numberText, nameText, questionText, bodyText] = ['.dd-n', '.dd-h', '.dd-q', '.dd-p'].map(
    field,
  );
  const close = det.querySelector<HTMLButtonElement>('.dd-close')!;

  // The text panel always shows a domain: Biology by default, then whichever droplet is chosen or hovered.
  let shown = -1;
  const showInfo = (i: number, animate: boolean) => {
    if (i === shown) return;
    shown = i;
    const domain = domains[i];
    numberText.textContent = domain.number;
    nameText.textContent = domain.name;
    questionText.textContent = domain.question;
    bodyText.textContent = domain.text;
    hits.forEach((hit, j) => hit.classList.toggle('info', j === i));
    det.dataset.domain = domain.key;
    if (animate) {
      det.classList.remove('in');
      void det.offsetWidth;
      det.classList.add('in');
    }
  };

  let ready = false;
  const select = (index: number) => {
    const i = index === selected ? -1 : index;
    selected = i;
    setTargets();
    drops.forEach((d) => {
      d.imp = Math.min(0.06, d.imp + 0.03);
    });
    hits.forEach((hit, j) => hit.setAttribute('aria-pressed', String(j === i)));
    root.classList.toggle('has-sel', i >= 0);
    close.hidden = i < 0;
    showInfo(i < 0 ? 0 : i, true);
    if (i >= 0) {
      const t = drops[i].tp;
      addRipple(t.x, t.z, 0.05);
    }
  };

  close.hidden = true;
  close.addEventListener('click', () => select(-1), on);
  showInfo(0, false);
  hits.forEach((hit) => {
    const i = Number(hit.dataset.i);
    hit.addEventListener(
      'click',
      (event) => {
        event.stopPropagation();
        if (ready) select(i);
      },
      on,
    );
    hit.addEventListener(
      'pointerenter',
      (event) => {
        if (event.pointerType !== 'mouse' || !ready) return;
        drops[i].hover = 1;
        drops[i].imp = Math.min(0.08, drops[i].imp + 0.025);
        addRipple(drops[i].p.x, drops[i].p.z, 0.028);
        showInfo(i, true);
      },
      on,
    );
    hit.addEventListener(
      'pointerleave',
      () => {
        drops[i].hover = 0;
        showInfo(selected < 0 ? 0 : selected, true);
      },
      on,
    );
    hit.addEventListener('focus', () => (drops[i].hover = 1), on);
    hit.addEventListener('blur', () => (drops[i].hover = 0), on);
  });
  document.addEventListener(
    'keydown',
    (event) => {
      if (event.key === 'Escape' && selected >= 0) select(-1);
    },
    on,
  );
  view.addEventListener(
    'click',
    (event) => {
      if (!(event.target as Element).closest('.drop-hit') && selected >= 0) select(-1);
    },
    on,
  );

  // cursor ripples on the water
  const ray = new THREE.Raycaster();
  const ndc = new THREE.Vector2();
  const hitP = new THREE.Vector3();
  const waterPlane = new THREE.Plane(UP, 0);
  let lastRipple = 0;
  view.addEventListener(
    'pointermove',
    (event) => {
      if (reduce || event.pointerType !== 'mouse' || clock - lastRipple < 0.11) return;
      const r = view.getBoundingClientRect();
      ndc.set(((event.clientX - r.left) / r.width) * 2 - 1, -((event.clientY - r.top) / r.height) * 2 + 1);
      ray.setFromCamera(ndc, camera);
      if (ray.ray.intersectPlane(waterPlane, hitP) && hitP.z > -12) {
        addRipple(hitP.x, hitP.z, 0.012);
        lastRipple = clock;
      }
    },
    on,
  );

  /* ---------- intro: slow-motion fall, ripples, three drops rise out of the rings ---------- */
  const T_FALL = 2.5;
  const FALL_H = 4.8;
  const RISE = 1.35;
  let started = false;
  let rising = false;
  let jetR = 0; // how big Biology looks while it rises and splits, to hang its name under it
  let introT = 0;
  let impacted = false;
  let swapped = false;
  let swapAt = 0;
  let impactAt = 0;
  const pending: { at: number; fn: () => void }[] = [];
  const later = (seconds: number, fn: () => void) => pending.push({ at: clock + seconds, fn });

  const impact = () => {
    impacted = true;
    impactAt = introT;
    fall.visible = false;
    addRipple(0, 0, 0.12);
    later(0.55, () => addRipple(0, 0, 0.07));
    later(1.15, () => addRipple(0, 0, 0.04));
    splash.visible = true;
    spray.forEach((s, k) => {
      const crown = k < 20;
      const a = (k / (crown ? 20 : 10)) * Math.PI * 2 + Math.random() * 0.3;
      const out = crown ? 1.3 + Math.random() * 1.2 : 0.3 + Math.random() * 0.7;
      const up = crown ? 2.2 + Math.random() * 1.8 : 3.8 + Math.random() * 2.4;
      s.p.set(Math.cos(a) * 0.22, 0.04, Math.sin(a) * 0.22);
      s.v.set(Math.cos(a) * out, up, Math.sin(a) * out);
      s.r = crown ? 0.03 + Math.random() * 0.04 : 0.022 + Math.random() * 0.03;
      s.alive = true;
    });
  };

  const updateSplash = (dt: number) => {
    if (!splash.visible) return;
    let any = false;
    spray.forEach((s, k) => {
      if (s.alive) {
        s.v.y -= 14 * dt;
        s.p.addScaledVector(s.v, dt);
        if (s.p.y < -0.02 && s.v.y < 0) {
          s.alive = false;
          if (k % 3 === 0) addRipple(s.p.x, s.p.z, 0.012);
        }
      }
      any = any || s.alive;
      const stretch = s.v.length() * 0.05;
      tmpQ.setFromUnitVectors(UP, tmpDir.copy(s.v).normalize());
      tmpS.set(s.r, s.r * (1 + Math.min(stretch, 0.8)), s.r);
      tmpM.compose(s.p, tmpQ, s.alive ? tmpS : tmpS.setScalar(0.0001));
      splash.setMatrixAt(k, tmpM);
    });
    splash.instanceMatrix.needsUpdate = true;
    if (!any) splash.visible = false;
  };

  const swap = () => {
    swapped = true;
    swapAt = clock;
    mc.visible = false;
    drops.forEach((d, i) => {
      d.p.fromArray(layout.base[i].p);
      d.v.set(0, 0, 0);
      d.s = layout.base[i].r;
      d.sv = 0;
      d.imp = 0.05;
      d.group.visible = true;
    });
  };

  // The first drop rises out of the ripples; the other two bud out of it and stretch away, still connected.
  const RISE0 = 0.45;
  const HANG = 0.45;
  const SPLIT = 1.5;
  const intro = (dt: number) => {
    introT += dt;
    const t = introT;
    if (!impacted) {
      const s = clamp01(t / T_FALL);
      fall.visible = true;
      fall.position.set(0, Math.max(FALL_H - FALL_H * (0.3 * s + 0.7 * s * s), 0.08), 0);
      fall.scale.set(0.22, 0.22 * (1.12 + 0.1 * s), 0.22);
      dropU[0].set(0, fall.position.y, 0, 0.3 * s);
      if (t >= T_FALL) impact();
      return;
    }
    if (swapped) return;
    const tj = t - impactAt;
    const b = layout.base;
    const rc = b[0].r;
    const rs = b[1].r;
    const rs0 = rs * 0.5;
    const RB = Math.sqrt(rc * rc + 2 * rs0 * rs0);
    const [cx, cy, cz] = b[0].p;
    const u = (tj - RISE0) / RISE;
    mc.reset();
    if (u < 0) {
      mc.visible = false;
      return;
    }
    mc.visible = true;
    if (!rising) {
      // Biology's name comes up out of the water with its droplet.
      rising = true;
      root.classList.add('rising');
    }
    if (u < 1) {
      // Worthington jet: rises out of the ripple and pinches off from the surface
      const k = clamp01(u);
      const eo = ease.outBack(k);
      const y = lerp(-RB * 1.2, cy, eo);
      const rr = RB * lerp(0.55, 1, ease.out3(k));
      const neck = 1 - clamp01((k - 0.38) / 0.42);
      for (let c = 1; c <= 5; c++) {
        const f = c / 6;
        mcBall(cx, lerp(-0.4, y - rr * 0.55, f), cz, RB * 0.4 * neck * (0.7 + 0.3 * f));
      }
      mcBall(cx, y, cz, rr);
      dropU[0].set(cx, y, cz, rr);
      jetR = rr;
    } else {
      const h = (u - 1) * RISE;
      if (h < HANG) {
        const damp = Math.exp(-h * 3);
        const y = cy + 0.05 * Math.sin(h * 8) * damp;
        mcBall(cx, y, cz, RB * (1 + 0.03 * Math.sin(h * 11) * damp));
        dropU[0].set(cx, y, cz, RB);
        jetR = RB;
      } else {
        const s = ease.inOut3(clamp01((h - HANG) / SPLIT));
        mcBall(cx, cy, cz, rc);
        dropU[0].set(cx, cy, cz, rc);
        jetR = lerp(RB, rc, s); // the side drops leave its volume gradually
        for (let i = 1; i < 3; i++) {
          const [tx, ty, tz] = b[i].p;
          const x = lerp(cx, tx, s);
          const y = lerp(cy, ty, s) - Math.sin(s * Math.PI) * 0.18;
          const z = lerp(cz, tz, s);
          const r = lerp(rs0, rs, s);
          mcBall(x, y, z, r);
          // an elastic strand of water keeps them joined until it snaps
          const strand = 1 - clamp01((s - 0.35) / 0.4);
          for (let m = 1; m <= 2; m++) {
            const f = m / 3;
            mcBall(lerp(cx, x, f), lerp(cy, y, f) - 0.05, lerp(cz, z, f), rs * 0.34 * strand);
          }
          dropU[i].set(x, y, z, r);
        }
        if (h > HANG + SPLIT + 0.35) {
          swap();
          return;
        }
      }
    }
    mc.update();
  };

  const markReady = () => {
    ready = true;
    root.classList.add('ready');
    root.classList.remove('rising');
  };

  const skipIntro = () => {
    started = true;
    impacted = true;
    camMix = 1;
    fit();
    swap();
    drops.forEach((d) => {
      d.img = 1;
      d.imp = 0;
    });
    markReady();
  };

  /* ---------- main loop ---------- */
  const tmpV = new THREE.Vector3();
  const step = (dt: number) => {
    clock += dt;
    waterU.uT.value = clock;
    for (let k = pending.length - 1; k >= 0; k--) {
      if (clock >= pending[k].at) {
        pending[k].fn();
        pending.splice(k, 1);
      }
    }
    if (started && !swapped) intro(dt);
    updateSplash(impacted && !swapped ? dt * 0.5 : dt);
    if (started && camMix < 1) camMix = Math.min(1, ease.inOut3(clamp01(introT / (T_FALL + 4.2))));
    applyCam();
    if (swapped) {
      const k = 42;
      const c = 2 * Math.sqrt(k) * 0.55;
      drops.forEach((d, i) => {
        tmpV.subVectors(d.tp, d.p).multiplyScalar(k).addScaledVector(d.v, -c);
        d.v.addScaledVector(tmpV, dt);
        d.p.addScaledVector(d.v, dt);
        const targetScale = d.ts * (1 + 0.06 * d.hover);
        d.sv += ((targetScale - d.s) * k - d.sv * c) * dt;
        d.s += d.sv * dt;
        d.imp *= Math.exp(-dt * 2.0);
        const speed = d.v.length();
        d.wobble.uT.value = clock;
        d.wobble.uAmp.value = reduce
          ? 0.006
          : Math.min(0.065, 0.012 + d.imp + 0.012 * d.hover + speed * 0.008);
        const bob = reduce ? 0 : Math.sin(clock * 0.9 + d.ph) * 0.05;
        d.group.position.set(
          d.p.x + (reduce ? 0 : Math.sin(clock * 0.37 + d.ph) * 0.03),
          d.p.y + bob,
          d.p.z,
        );
        d.group.scale.setScalar(Math.max(0.01, d.s));
        // the picture grows inside after the split, then drifts gently
        const it = clamp01((clock - swapAt - 0.15) / 0.9);
        d.img = reduce ? 1 : it < 1 ? 1 - Math.pow(1 - it, 3) * Math.cos(it * 2.2) : 1;
        d.disc.scale.setScalar(Math.max(0.001, d.img));
        d.disc.quaternion.copy(camera.quaternion);
        d.disc.position.set(
          reduce ? 0 : Math.sin(clock * 0.6 + d.ph) * 0.035,
          reduce ? 0 : Math.cos(clock * 0.5 + d.ph) * 0.03,
          0,
        );
        dropU[i].set(d.group.position.x, d.group.position.y, d.group.position.z, d.s);
      });
      if (!ready && clock - swapAt > 0.9) markReady();
    }
    fallWater.wobble.uT.value = clock * 0.45;
    fallWater.wobble.uAmp.value = 0.045;
    waterU.uCam.value.copy(camera.position);
  };

  const projected = new THREE.Vector3();
  const placeHit = (i: number, at: THREE.Vector3, size: number) => {
    const fpx = H / 2 / tanV;
    projected.copy(at).project(camera);
    const x = ((projected.x + 1) / 2) * W;
    const y = ((1 - projected.y) / 2) * H;
    const dist = camera.position.distanceTo(at);
    const r = Math.max(18, (size * fpx) / dist);
    const hit = hits[i];
    hit.style.width = hit.style.height = `${(2 * r).toFixed(1)}px`;
    hit.style.transform = `translate(${(x - r).toFixed(1)}px, ${(y - r).toFixed(1)}px)`;
    const labelHeight = W < 480 ? 36 : 44; // keep the name pill inside the box
    hit.style.setProperty('--ly', `${Math.min(12, H - 10 - labelHeight - (y + r)).toFixed(0)}px`);
  };
  const jetAt = new THREE.Vector3();
  const placeHits = () => {
    if (swapped) {
      drops.forEach((d, i) => placeHit(i, d.group.position, d.s));
    } else if (rising) {
      // Until the split, Biology is the droplet rising out of the water: its name rides up with it.
      const jet = dropU[0];
      placeHit(0, jetAt.set(jet.x, jet.y, jet.z), jetR);
    }
  };

  let running = false;
  let last = 0;
  let raf = 0;
  const frame = (now: number) => {
    raf = 0;
    if (!running) return;
    const dt = Math.min(0.033, last ? (now - last) / 1000 : 0.016);
    last = now;
    step(dt);
    renderReflection();
    renderer.render(scene, camera);
    placeHits();
    raf = requestAnimationFrame(frame);
  };
  const start = () => {
    if (running || disposed) return;
    running = true;
    last = 0;
    if (!raf) raf = requestAnimationFrame(frame);
  };
  const stop = () => {
    running = false;
  };

  const resize = () => {
    const r = view.getBoundingClientRect();
    W = Math.max(1, Math.round(r.width));
    H = Math.max(1, Math.round(r.height));
    root.classList.toggle('small', W < 480);
    const ratio = Math.min(window.devicePixelRatio || 1, W < 700 ? 1.5 : 1.75);
    renderer.setPixelRatio(ratio);
    renderer.setSize(W, H, false);
    reflRT.setSize(Math.round(W * ratio * 0.75), Math.round(H * ratio * 0.75));
    fit();
    if (swapped && selected < 0) {
      drops.forEach((d) => {
        d.p.copy(d.tp);
        d.s = d.ts;
      });
    }
  };
  const sizeWatch = new ResizeObserver(() => resize());
  sizeWatch.observe(view);
  resize();

  let inView = false;
  const viewWatch = new IntersectionObserver(
    (entries) =>
      entries.forEach((entry) => {
        inView = entry.isIntersecting;
        if (!entry.isIntersecting) {
          stop();
          return;
        }
        start();
        if (!started && entry.intersectionRatio >= 0.35) {
          if (reduce) skipIntro();
          else started = true;
        }
      }),
    { threshold: [0, 0.35, 0.6] },
  );
  viewWatch.observe(view);
  document.addEventListener(
    'visibilitychange',
    () => {
      if (document.hidden) stop();
      else if (inView) start();
    },
    on,
  );

  // render the still water once so the stage is never blank
  step(0.016);
  renderReflection();
  renderer.render(scene, camera);

  return {
    dispose() {
      disposed = true;
      stop();
      cancelAnimationFrame(raf);
      listeners.abort();
      sizeWatch.disconnect();
      viewWatch.disconnect();
      disposables.forEach((item) => item.dispose());
      disposeRenderer(renderer);
      // React keeps this markup between mounts in development: leave it as it was rendered.
      root.classList.remove('ready', 'rising', 'has-sel', 'small');
      hits.forEach((hit) => {
        hit.removeAttribute('style');
        hit.setAttribute('aria-pressed', 'false');
        hit.classList.remove('info');
      });
      det.classList.remove('in');
      delete det.dataset.domain;
      close.hidden = true;
    },
  };
}
