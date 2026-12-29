/** The company file as an object: a manila folder with a hinged cover, and a rubber stamp. */
import * as THREE from "three";

const MANILA = 0xe0b872;

function canvas(w: number, h: number, draw: (g: CanvasRenderingContext2D) => void): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  draw(c.getContext("2d")!);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

function lines(g: CanvasRenderingContext2D, text: string, width: number, max: number): string[] {
  const out: string[] = [];
  for (const word of text.split(/\s+/)) {
    const last = out.at(-1);
    if (last !== undefined && g.measureText(`${last} ${word}`).width <= width) out[out.length - 1] = `${last} ${word}`;
    else if (out.length < max) out.push(word);
    else { out[out.length - 1] = `${out[out.length - 1]}…`; break; }
  }
  return out;
}

/** One unit wide and 1.3 tall; the caller scales it to the screen. */
export function createFolder(name: string, detail: string, tabText = "") {
  const group = new THREE.Group();
  const card = new THREE.MeshStandardMaterial({ color: MANILA, roughness: 0.82 });
  const front = canvas(768, 1000, (g) => {
    g.fillStyle = "#e0b872";
    g.fillRect(0, 0, 768, 1000);
    // Fibres, so the card reads as card and not a flat fill.
    for (let i = 0; i < 5200; i++) {
      const x = (i * 193.3) % 768, y = (i * 411.7) % 1000;
      g.fillStyle = i % 2 ? "#6b4a1610" : "#fff2d014";
      g.fillRect(x, y, 2 + (i % 5), 1);
    }
    g.fillStyle = "#fbf6e8";
    g.fillRect(84, 170, 600, 360);
    g.strokeStyle = "#8a6a2f55";
    g.lineWidth = 3;
    g.strokeRect(100, 186, 568, 328);
    g.fillStyle = "#1c1410";
    g.textAlign = "center";
    g.font = "500 62px 'Bricolage Grotesque Variable', sans-serif";
    const rows = lines(g, name, 520, 3);
    rows.forEach((row, i) => g.fillText(row, 384, 330 - (rows.length - 1) * 36 + i * 72, 520));
    g.font = "400 30px 'Public Sans Variable', sans-serif";
    g.fillStyle = "#6f5f55";
    g.fillText(detail, 384, 470, 520);
    g.strokeStyle = "#8a6a2f66";
    g.lineWidth = 3;
    for (let i = 0; i < 3; i++) { g.beginPath(); g.moveTo(84, 640 + i * 70); g.lineTo(520, 640 + i * 70); g.stroke(); }
    g.textAlign = "left";
    g.font = "600 30px 'Public Sans Variable', sans-serif";
    g.fillStyle = "#6b4f1d";
    ["Accounts", "Annual returns", "Loans, shares, directors"].forEach((row, i) => g.fillText(row, 84, 628 + i * 70));
  });
  const board = new THREE.BoxGeometry(1, 1.3, 0.014);

  const back = new THREE.Mesh(board, card);
  back.position.z = -0.045;
  const tab = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.09, 0.014), card);
  tab.position.set(0.27, 0.69, -0.045);
  const spine = new THREE.Mesh(new THREE.BoxGeometry(0.022, 1.3, 0.11), card);
  spine.position.set(-0.5, 0, 0);

  const hinge = new THREE.Group();
  hinge.position.set(-0.5, 0, 0.055);
  const face = new THREE.MeshStandardMaterial({ map: front, roughness: 0.8 });
  const cover = new THREE.Mesh(board, [card, card, card, card, face, card]);
  cover.position.x = 0.5;
  hinge.add(cover);

  // What is written on the tab, the way a shelf of files is read.
  const label = new THREE.Mesh(new THREE.PlaneGeometry(0.28, 0.052), new THREE.MeshStandardMaterial({ roughness: 0.9, map: canvas(512, 96, (g) => {
    g.fillStyle = "#fbf6e8";
    g.fillRect(0, 0, 512, 96);
    g.fillStyle = "#1c1410";
    g.textAlign = "center";
    g.font = "600 52px 'Public Sans Variable', sans-serif";
    g.fillText(tabText || "Filings", 256, 66, 480);
  }) }));
  label.position.set(0.27, 0.695, -0.037);
  group.add(label);

  // A wire clip over the top edge of the cover.
  const path = new THREE.CatmullRomCurve3([[-0.03, -0.12], [-0.03, 0.05], [0, 0.075], [0.03, 0.05], [0.03, -0.09], [0, -0.11], [-0.012, -0.09], [-0.012, 0.03], [0.012, 0.03], [0.012, -0.06]].map(([x, y]) => new THREE.Vector3(x, y, 0)));
  const clip = new THREE.Mesh(new THREE.TubeGeometry(path, 80, 0.0055, 8), new THREE.MeshStandardMaterial({ color: 0xc9ccd3, metalness: 0.9, roughness: 0.3 }));
  clip.position.set(0.8, 0.63, 0.016);
  clip.castShadow = true;
  hinge.add(clip);

  for (const m of [back, tab, spine, cover]) m.castShadow = m.receiveShadow = true;
  group.add(back, tab, spine, hinge);
  return { group, hinge, cover };
}

export function createStamp(count: number) {
  const group = new THREE.Group();
  const wood = new THREE.MeshPhysicalMaterial({ color: 0x5a2a14, roughness: 0.35, clearcoat: 0.8 });
  const rubber = new THREE.MeshStandardMaterial({ color: 0x9c2f1f, roughness: 0.7 });
  const pad = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.05, 48), rubber);
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.215, 0.215, 0.07, 48), wood);
  base.position.y = 0.06;
  const profile = [[0, 0], [0.11, 0], [0.07, 0.07], [0.05, 0.18], [0.09, 0.27], [0.1, 0.33], [0.07, 0.38], [0, 0.39]].map(([x, y]) => new THREE.Vector2(x, y));
  const handle = new THREE.Mesh(new THREE.LatheGeometry(profile, 40), wood);
  handle.position.y = 0.095;
  group.add(pad, base, handle);
  group.traverse((o) => { o.castShadow = true; });
  group.rotation.x = Math.PI / 2;

  const ink = canvas(512, 512, (g) => {
    g.strokeStyle = g.fillStyle = count ? "#a3301d" : "#9b2c22";
    g.lineWidth = 16;
    g.beginPath(); g.arc(256, 256, 236, 0, Math.PI * 2); g.stroke();
    g.lineWidth = 6;
    g.beginPath(); g.arc(256, 256, 204, 0, Math.PI * 2); g.stroke();
    g.textAlign = "center";
    g.font = "600 190px 'Bricolage Grotesque Variable', sans-serif";
    g.fillText(String(count), 256, 272);
    g.font = "600 46px 'Public Sans Variable', sans-serif";
    g.fillText(count === 1 ? "thing to check" : "things to check", 256, 350);
    // Uneven inking, like a real impression.
    g.globalCompositeOperation = "destination-out";
    for (let i = 0; i < 2600; i++) g.fillRect((i * 137.7) % 512, (i * 291.1) % 512, 1 + (i % 4), 1 + (i % 3));
  });
  const mark = new THREE.Mesh(new THREE.PlaneGeometry(0.46, 0.46), new THREE.MeshBasicMaterial({ map: ink, transparent: true, opacity: 0, depthWrite: false }));
  return { group, mark };
}
