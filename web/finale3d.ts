import { adapt } from "./dom.ts";
/** The ending: the sheets go back into the file, the cover closes, and the stamp comes down. */ // main.ts renders only while on screen; design-lint-ignore: offscreen-3d
import * as THREE from "three";
import { createFolder, createStamp } from "./folder.ts";

const clamp = (v: number) => Math.min(1, Math.max(0, v));
const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
const span = (p: number, a: number, b: number) => ease(clamp((p - a) / (b - a)));
const noise = (i: number, s: number) => { const x = Math.sin(i * 91.7 + s * 47.3) * 43758.5453; return x - Math.floor(x); };

export function createFinaleScene(canvas: HTMLCanvasElement, name: string, detail: string, count: number, sheetCount: number) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(28, 1, 0.1, 100);
  scene.add(new THREE.HemisphereLight(0xfff8ee, 0x3a0a04, 1.3));
  const sun = new THREE.DirectionalLight(0xffedd0, 2.6);
  sun.position.set(-2, 3, 4);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  sun.shadow.radius = 7;
  sun.shadow.bias = -0.0005;
  Object.assign(sun.shadow.camera, { left: -3, right: 3, top: 3, bottom: -3 });
  scene.add(sun);
  const rim = new THREE.DirectionalLight(0xffb52e, 2);
  rim.position.set(3, -1, 0.6);
  scene.add(rim);

  const desk = new THREE.Mesh(new THREE.PlaneGeometry(20, 20), new THREE.ShadowMaterial({ opacity: 0.38 }));
  desk.position.z = -0.16;
  desk.receiveShadow = true;
  scene.add(desk);

  const file = createFolder(name, detail, detail.replace(/^FY (\d\d)(\d\d)-\d\d to \d{4}-(\d\d)$/, "FY $2 to $3"));
  const stamp = createStamp(count);
  stamp.mark.position.set(0.14, -0.33, 0.009);
  stamp.mark.rotation.z = -0.16;
  file.cover.add(stamp.mark);
  const whole = new THREE.Group();
  whole.add(file.group);
  scene.add(whole, stamp.group);

  const paper = new THREE.BoxGeometry(0.62, 0.8, 0.004);
  const tones = [0xfbf8ef, 0xf3eee0, 0xf6e3b4];
  const sheets = Array.from({ length: Math.min(18, sheetCount) }, (_, i) => {
    const mesh = new THREE.Mesh(paper, new THREE.MeshStandardMaterial({ color: tones[i % 3]!, roughness: 0.9 }));
    mesh.castShadow = mesh.receiveShadow = true;
    scene.add(mesh);
    return mesh;
  });

  /** box: the part of the canvas, in pixels, that the open file has to fit. */
  let quality = 1;
  let size: Parameters<typeof resize> | undefined;
  const watch = adapt((q) => { quality = q; if (size) resize(...size); });

  function resize(w: number, h: number, box: { x: number; y: number; w: number; h: number }) {
    size = [w, h, box];
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2, Math.sqrt(4.2e6 / (w * h))) * quality);
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    const perUnit = Math.min(box.w / 2.3, box.h / 2.1);
    camera.position.set(0, -1.6, h / (2 * Math.tan((14 * Math.PI) / 180) * perUnit));
    camera.lookAt(0, 0, 0);
    camera.setViewOffset(w, h, w / 2 - box.x, h / 2 - box.y, w, h);
  }

  function render(p: number) {
    const close = span(p, 0.46, 0.66);
    file.hinge.rotation.y = -(1 - close) * Math.PI * 0.86;
    whole.position.x = (1 - close) * 0.46;
    whole.rotation.z = -0.05 * close;
    sheets.forEach((s, i) => {
      const t = span(p, 0.04 + (i / sheets.length) * 0.22, 0.26 + (i / sheets.length) * 0.22);
      const rest = 1 - t;
      s.position.set(
        whole.position.x + (noise(i, 1) - 0.5) * 3.4 * rest + (noise(i, 4) - 0.5) * 0.03,
        (noise(i, 2) - 0.5) * 2.6 * rest + Math.sin(t * Math.PI) * 0.25,
        -0.03 + i * 0.004 + (0.4 + noise(i, 3) * 1.1) * rest,
      );
      s.rotation.set((noise(i, 5) - 0.5) * 2.4 * rest, (noise(i, 6) - 0.5) * 2.8 * rest, (noise(i, 7) - 0.5) * 2 * rest + (noise(i, 8) - 0.5) * 0.04);
    });
    const down = span(p, 0.68, 0.78), up = span(p, 0.8, 0.92);
    stamp.group.visible = p > 0.66 && up < 0.999;
    stamp.group.position.set(whole.position.x + 0.16 + up * 1.5, -0.34 + up * 0.7, 0.1 + (1 - down) * 1.6 + up * 1.2);
    (stamp.mark.material as THREE.MeshBasicMaterial).opacity = p >= 0.78 ? 0.92 : 0;
    // A small knock through the file as the stamp lands.
    whole.position.z = -Math.max(0, Math.sin(clamp((p - 0.775) / 0.04) * Math.PI)) * 0.05;
    watch();
    renderer.render(scene, camera);
  }

  // Upload textures and compile shaders now, during the opening pause, not mid-scroll.
  scene.traverse((o) => { const m = (o as THREE.Mesh).material; for (const one of Array.isArray(m) ? m : m ? [m] : []) { const map = (one as THREE.MeshStandardMaterial).map; if (map) renderer.initTexture(map); } });
  renderer.compile(scene, camera);

  return { resize, render, dispose: () => { renderer.dispose(); renderer.forceContextLoss(); } };
}
