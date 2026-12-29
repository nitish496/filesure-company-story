import { adapt } from "./dom.ts";
/** The opening in real 3D: paper sheets with a curl, light and shadows, then solid revenue columns. */ // main.ts renders only while on screen; design-lint-ignore: offscreen-3d
import * as THREE from "three";
import { createFolder } from "./folder.ts";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";

/** Positions are in CSS pixels from the top left of the pinned screen, so the page's own layout drives the scene. */
export interface SheetState { x: number; y: number; z: number; rx: number; ry: number; rz: number; sx: number; sy: number; opacity: number; curl: number }
export interface ColumnState { across?: boolean; x: number; bottom: number; w: number; h: number; grow: number }
export interface SheetFace { title: string; date: string; accounts: boolean; flag: boolean; id: string; year: string; fields: [string, string][] }
export type ColumnKind = "ok" | "loss" | "odd" | "gap";
/** Where the file sits: centre and height in pixels, how far the cover has swung, how far it has left. */
export interface FolderState { x: number; y: number; h: number; open: number; gone: number; turn: number }

const RAD = Math.PI / 180;
const FOV = 30;

/** The cut edges of a ream: thin uneven lines, so a column reads as filed paper pressed together. */
function ream(tint: string): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 4;
  c.height = 256;
  const g = c.getContext("2d")!;
  g.fillStyle = tint;
  g.fillRect(0, 0, 4, 256);
  for (let y = 0; y < 256; y += 5) {
    g.fillStyle = y % 35 === 0 ? "#00000055" : "#00000024";
    g.fillRect(0, y, 4, 1);
    g.fillStyle = "#ffffff30";
    g.fillRect(0, y + 1, 4, 1);
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function face({ title, date, accounts, flag, id, year, fields }: SheetFace): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 320;
  c.height = 400;
  const g = c.getContext("2d")!;
  g.fillStyle = flag ? "#ffe3a1" : "#f8f4e8";
  g.fillRect(0, 0, 320, 400);
  g.fillStyle = accounts ? "#9b2c22" : "#2a1c16";
  g.fillRect(0, 0, 320, 16);
  // The ledger margin, and a staple.
  g.fillStyle = "#d9730f66";
  g.fillRect(34, 16, 2, 384);
  g.strokeStyle = "#7d7f86";
  g.lineWidth = 4;
  g.beginPath(); g.moveTo(12, 46); g.lineTo(27, 31); g.stroke();
  g.fillStyle = "#171008";
  g.font = "600 34px 'Bricolage Grotesque Variable', sans-serif";
  g.fillText(title, 48, 62, 252);
  g.fillStyle = "#5a4a40";
  g.font = "400 17px 'IBM Plex Mono', monospace";
  g.fillText(date, 48, 92);
  g.textAlign = "right";
  g.fillText(id, 298, 92, 96);
  g.textAlign = "left";
  g.strokeStyle = "#1710081f";
  g.lineWidth = 2;
  for (let i = 0; i < 9; i++) {
    const y = 134 + i * 28;
    g.beginPath(); g.moveTo(48, y); g.lineTo(298, y); g.stroke();
  }
  // What the filing actually says.
  fields.slice(0, 3).forEach(([label, value], i) => {
    const y = 126 + i * 56;
    g.fillStyle = "#6f5f55";
    g.font = "400 17px 'Public Sans Variable', sans-serif";
    g.fillText(label, 48, y);
    g.fillStyle = "#171008";
    g.font = "600 25px 'Public Sans Variable', sans-serif";
    g.fillText(value, 48, y + 28, 250);
  });
  g.strokeStyle = g.fillStyle = flag ? "#b3261e" : "#9b2c22";
  g.globalAlpha = 0.75;
  g.lineWidth = 4;
  g.beginPath(); g.arc(250, 346, 40, 0, Math.PI * 2); g.stroke();
  g.lineWidth = 1.5;
  g.beginPath(); g.arc(250, 346, 32, 0, Math.PI * 2); g.stroke();
  g.textAlign = "center";
  g.font = "600 17px 'Public Sans Variable', sans-serif";
  g.fillText(year, 250, 352, 60);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

export function createScene(canvas: HTMLCanvasElement, faces: SheetFace[], kinds: ColumnKind[], name: string, detail: string, tabText: string) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(FOV, 1, 10, 12000);

  scene.add(new THREE.HemisphereLight(0xfff8ee, 0x5a1a0c, 1.35));
  const sun = new THREE.DirectionalLight(0xffedd0, 2.45);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.bias = -0.0006;
  sun.shadow.radius = 9;
  scene.add(sun);
  const rim = new THREE.DirectionalLight(0xffb52e, 2.1);
  rim.position.set(1, -0.6, 0.35);
  scene.add(rim);
  const wall = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.ShadowMaterial({ opacity: 0.55, color: 0x2a0500 }));
  wall.position.z = -170;
  wall.receiveShadow = true;
  scene.add(wall);

  // One sheet shape, a little thick, with a second shape for its curled corner-to-corner bend.
  const paper = new THREE.BoxGeometry(1, 1, 1, 14, 1, 1);
  const flat = paper.getAttribute("position");
  const curled = flat.clone();
  for (let i = 0; i < flat.count; i++) curled.setZ(i, flat.getZ(i) + Math.sin((flat.getX(i) + 0.5) * Math.PI) * 26 - 13 + flat.getY(i) * flat.getX(i) * 22);
  paper.morphAttributes.position = [curled];

  const sheets = faces.map((f) => {
    const edge = new THREE.MeshStandardMaterial({ color: f.flag ? 0xd9ad5f : 0xcfcbc0, roughness: 0.9, transparent: true });
    const front = new THREE.MeshStandardMaterial({ map: face(f), roughness: 0.78, transparent: true });
    const mesh = new THREE.Mesh(paper, [edge, edge, edge, edge, front, edge]);
    mesh.castShadow = mesh.receiveShadow = true;
    scene.add(mesh);
    return mesh;
  });

  const block = new RoundedBoxGeometry(1, 1, 1, 2, 0.025);
  const columns = kinds.map((kind) => {
    const solid = kind === "ok" || kind === "loss";
    const tint = kind === "loss" ? "#e06a35" : "#f1e8d0";
    const side = new THREE.MeshStandardMaterial({ map: solid ? ream(tint) : null, color: solid ? 0xffffff : kind === "odd" ? 0xe8b04b : 0x8d978f, roughness: 0.85, transparent: !solid, opacity: solid ? 1 : 0.1 });
    // A coloured cover on top: the year's binding.
    const cover = solid ? new THREE.MeshPhysicalMaterial({ color: kind === "loss" ? 0xc4501c : 0xffc247, roughness: 0.45, clearcoat: 0.6 }) : side;
    const mesh = new THREE.Mesh(solid ? new THREE.BoxGeometry(1, 1, 1) : block, solid ? [side, side, cover, side, side, side] : side);
    mesh.castShadow = solid;
    mesh.receiveShadow = true;
    if (!solid) mesh.add(new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(1, 1, 1)), new THREE.LineBasicMaterial({ color: kind === "odd" ? 0xe8b04b : 0x8d978f })));
    scene.add(mesh);
    return mesh;
  });
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.ShadowMaterial({ opacity: 0.45 }));
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  scene.add(floor);

  const file = createFolder(name, detail, tabText);
  scene.add(file.group);
  for (const s of sheets) renderer.initTexture((s.material as THREE.MeshStandardMaterial[])[4]!.map!);
  renderer.compile(scene, camera);

  let width = 1, height = 1;
  const pointer = { x: 0, y: 0 };

  let quality = 1;
  const watch = adapt((q) => { quality = q; resize(width, height); });

  function resize(w: number, h: number) {
    width = w;
    height = h;
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2, Math.sqrt(4_200_000 / (w * h))) * quality);
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    wall.scale.set(w * 3, h * 3, 1);
    const reach = Math.max(w, h) * 0.75;
    Object.assign(sun.shadow.camera, { left: -reach, right: reach, top: reach, bottom: -reach, near: 1, far: 4000 });
    sun.shadow.camera.updateProjectionMatrix();
    sun.position.set(-w * 0.28, h * 0.5, 900);
  }

  /** tilt 0..1 raises the camera as the pile becomes columns, which is what shows their depth. */
  function render(states: SheetState[], bars: ColumnState[], sheetW: number, sheetH: number, tilt: number, look: { x: number; y: number }, folder: FolderState) {
    pointer.x += (look.x - pointer.x) * 0.06;
    pointer.y += (look.y - pointer.y) * 0.06;
    const distance = height / 2 / Math.tan((FOV / 2) * RAD);
    // The camera swings round and rises as the pile turns into stacks.
    const flat = bars[0]?.across ? 0 : 1;
    camera.position.set(pointer.x * 90 + Math.sin(tilt * Math.PI) * width * 0.12 * flat, tilt * height * 0.16 * flat - pointer.y * 60, distance);
    if (bars[0]) {
      floor.position.y = height / 2 - bars[0].bottom;
      floor.scale.set(width * 2, 500, 1);
    }
    camera.lookAt(0, 0, 0);

    states.forEach((s, i) => {
      const mesh = sheets[i]!;
      mesh.visible = s.opacity > 0.01;
      if (!mesh.visible) return;
      mesh.position.set(s.x - width / 2, height / 2 - s.y, s.z);
      mesh.rotation.set(s.rx * RAD, s.ry * RAD, s.rz * RAD);
      mesh.scale.set(sheetW * s.sx, sheetH * Math.max(0.01, s.sy), 2.5);
      // The curl is stored in pixels, and the mesh is 2.5 deep, so undo that stretch here.
      mesh.morphTargetInfluences![0] = s.curl / 2.5;
      for (const m of mesh.material as THREE.MeshStandardMaterial[]) m.opacity = s.opacity;
    });
    bars.forEach((b, i) => {
      const mesh = columns[i]!;
      mesh.visible = b.grow > 0.005;
      const h = Math.max(1, b.h * b.grow);
      mesh.scale.set(b.w, h, b.w * 0.85);
      // One sheet line every few pixels, however tall the stack is.
      const map = (Array.isArray(mesh.material) ? mesh.material[0] : mesh.material) as THREE.MeshStandardMaterial;
      map.map?.repeat.set(1, h / 200);
      if (b.across) {
        mesh.position.set(b.x + h / 2 - width / 2, height / 2 - b.bottom, 0);
        mesh.rotation.set(0.35 * tilt, 0, -Math.PI / 2);
      } else {
        mesh.position.set(b.x - width / 2, height / 2 - b.bottom + h / 2, 0);
        mesh.rotation.set(0, -0.5 * tilt, 0);
      }
    });
    floor.visible = !bars[0]?.across;
    const unit = folder.h / 1.3;
    file.group.visible = folder.gone < 0.999;
    file.group.scale.setScalar(unit);
    file.group.position.set(folder.x - width / 2 + folder.open * unit * 0.3, height / 2 - folder.y - folder.gone * height, -20 - folder.gone * 300);
    file.group.rotation.set(-0.12 + pointer.y * 0.2, -0.3 * (1 - folder.open) + folder.turn + pointer.x * 0.35, 0.04 - folder.gone * 0.5);
    file.hinge.rotation.y = -folder.open * Math.PI * 0.84;
    watch();
    renderer.render(scene, camera);
  }

  function dispose() {
    for (const s of sheets) for (const m of s.material as THREE.MeshStandardMaterial[]) { m.map?.dispose(); m.dispose(); }
    renderer.dispose();
    renderer.forceContextLoss();
  }

  return { resize, render, dispose };
}
