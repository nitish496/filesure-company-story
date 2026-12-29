/** The opening scene: every filing is a sheet; scrolling sorts the loose pile into years. */
import type { CompanyStory, StoryEvent } from "../src/types.ts";
import { clamp, ease, el } from "./dom.ts";
import type { ColumnKind, SheetState } from "./hero3d.ts";
import { date, money, overview, percent, shortFy } from "./words.ts";

const MAX_SHEETS = 60;
const MAX_COLUMNS = 16;
const KIND: Record<StoryEvent["type"], string> = {
  incorporation: "Incorporation", accounts: "Accounts", annual_return: "Annual return", share_allotment: "Shares",
  loan_registered: "Loan", loan_repaid: "Loan repaid", director_left: "Director out", director_joined: "Director in", unrecognised: "Filing",
};
/** The few things a filing states, to print on its sheet. */
function fields(e: StoryEvent): [string, string][] {
  const d = e.details;
  const out: [string, string | undefined][] = [
    ["Revenue", d.revenueInr === undefined ? undefined : money(d.revenueInr)],
    ["Profit", d.profitInr === undefined ? undefined : money(d.profitInr)],
    ["Shareholders", d.shareholders?.toLocaleString("en-IN")],
    ["Raised", d.raisedInr === undefined ? undefined : money(d.raisedInr)],
    ["Loan amount", d.amountInr === undefined ? undefined : money(d.amountInr)],
    ["Lender", d.lender],
    ["Director", d.name ?? d.directors?.join(", ")],
    ["Capital", d.capitalInr === undefined ? undefined : money(d.capitalInr)],
    ["Form", d.form],
  ];
  return out.filter((f): f is [string, string] => !!f[1]);
}

/** Repeatable scatter, so the pile looks the same on every visit. */
const noise = (i: number, salt: number) => { const x = Math.sin(i * 127.1 + salt * 311.7) * 43758.5453; return x - Math.floor(x); };

export function createHero(story: CompanyStory) {
  const o = overview(story);
  const years = story.years.slice(-MAX_COLUMNS);
  const shown = story.events.filter((e) => years.some((y) => y.fy === e.fy)).slice(-MAX_SHEETS);
  const flagged = new Set(o.serious.map((i) => i.id));

  const sheets = shown.map((e, i) => {
    const bad = e.issueIds.some((id) => flagged.has(id));
    const node = el("div", { class: bad ? "sheet sheet--flag" : "sheet", "data-type": e.type },
      el("b", {}, KIND[e.type]), el("span", {}, date(e.filedOn)), el("i", {}), el("i", {}), el("i", {}));
    return { node, e, i };
  });

  const labels = years.map((y) => {
    const a = y.accounts;
    return el("div", { class: `col-label${!a ? " col-label--gap" : a.status === "suspect" ? " col-label--odd" : ""}` },
      el("b", {}, shortFy(y.fy)), el("span", {}, a ? money(a.revenueInr).replace(" crore", " Cr").replace(" lakh", " L") : "no accounts"));
  });
  const bars = years.map((y) => {
    const a = y.accounts;
    return el("div", { class: `bar3${!a ? " bar3--gap" : a.status === "suspect" ? " bar3--odd" : a.profitInr < 0 ? " bar3--loss" : ""}` });
  });
  const canvas = el("canvas", { class: "stage3d", "aria-hidden": "true" });
  const field = el("div", { class: "field", "aria-hidden": "true" }, ...bars, ...sheets.map((s) => s.node), ...labels);
  const acts = [
    `${story.source.recordCount} filing rows, in no order`,
    "Sorted into the years they belong to",
    "Stacked by revenue. Pick a year",
  ];
  const caption = el("p", { class: "act", "aria-hidden": "true" }, acts[0]!);

  const facts: [string, string][] = [];
  if (o.last) facts.push([money(o.last.accounts!.revenueInr), `revenue, FY ${o.last.fy}`]);
  if (o.last) facts.push([money(o.last.accounts!.profitInr), o.last.accounts!.profitInr < 0 ? "loss that year" : "profit that year"]);
  const cagr = story.summary.revenueCagrPct;
  if (cagr.value !== null) facts.push([percent(cagr.value), `a year average ${cagr.value < 0 ? "fall" : "growth"}, FY ${story.summary.cagrFrom} to ${story.summary.cagrTo}`]);
  if (o.good.length) facts.push([`${o.profitable} of ${o.good.length}`, "years with good figures were profitable"]);

  // Things to do with the file: open it, jump to a flagged problem, or pick a year off the desk.
  const open = el("button", { type: "button", class: "open" }, el("span", {}, "Open the file"));
  const seal = o.serious.length ? el("a", { class: "seal", href: "#turn-title", "aria-label": `${o.serious.length} things to check` }, el("b", {}, String(o.serious.length)), el("span", {}, "to check")) : null;
  const picks = years.map((y) => el("a", { class: "pick", href: `#fy-${y.fy}`, "aria-label": `FY ${y.fy}, ${y.accounts ? `revenue ${money(y.accounts.revenueInr)}` : "no accounts"}. Read this year` },
    el("span", {}, `${y.accounts ? money(y.accounts.revenueInr) : "No accounts"}. Read FY ${y.fy}`)));
  const nav = el("div", { class: "picks" }, ...picks);
  const count = el("b", {}, "00");
  const total = String(sheets.length).padStart(2, "0");

  const root = el("section", { class: "hero", "aria-labelledby": "company-name" },
    el("div", { class: "hero__pin" },
      canvas,
      el("div", { class: "hero__copy" },
        el("h1", { id: "company-name", class: story.company.name.length > 55 ? "is-long" : "", title: story.company.name }, story.company.name),
        el("p", { class: "hero__lede" }, o.sentence),
        el("dl", { class: "facts" }, ...facts.map(([v, k]) => el("div", {}, el("dt", {}, k), el("dd", {}, v)))),
        el("div", { class: "hero__actions" },
          el("a", { class: "btn btn--solid", href: "#years" }, "Read the years"),
          o.serious.length ? el("a", { class: "btn", href: "#checks" }, `${o.serious.length} thing${o.serious.length > 1 ? "s" : ""} to check`) : null)),
      caption,
      field,
      open,
      seal,
      nav,
      el("p", { class: "telemetry", "aria-hidden": "true" },
        el("span", {}, "Filings sorted ", count, ` / ${total}`, story.events.length > sheets.length ? " (latest shown)" : ""),
        el("span", { class: "hero__hint" }, "Scroll ↓"))));

  const actions = root.querySelector<HTMLElement>(".hero__actions")!;

  // Layout is measured once per resize; the frame loop only writes transforms.
  let places: { from: number[]; to: number[] }[] = [];
  let columns: { x: number; bottom: number; w: number; h: number; across?: boolean }[] = [];
  let size = [80, 100];

  // Real 3D where the device can; the flat sheets below stay as the fallback.
  let gl: ReturnType<typeof import("./hero3d.ts").createScene> | null = null;
  let gone = false;
  const look = { x: 0, y: 0 };
  // The pointer (or a finger) brushes loose sheets aside.
  const ptr = { x: -1e4, y: -1e4 };
  const pushed: { x: number; y: number }[] = [];
  let peek = 0, lifted = -1, fileAt = { x: 0, y: 0, h: 0 };
  const forget = () => { ptr.x = ptr.y = -1e4; };
  root.addEventListener("pointerleave", forget);
  root.addEventListener("pointerup", (e) => { if (e.pointerType !== "mouse") forget(); });
  root.addEventListener("pointercancel", forget);
  picks.forEach((a, i) => {
    for (const on of ["pointerenter", "focus"]) a.addEventListener(on, () => { lifted = i; });
    for (const off of ["pointerleave", "blur"]) a.addEventListener(off, () => { lifted = -1; });
  });
  open.addEventListener("click", () => scrollTo({ top: root.offsetTop + (root.offsetHeight - innerHeight * 2.5) * 0.9, behavior: "smooth" }));
  root.addEventListener("pointermove", (e) => {
    const box = canvas.getBoundingClientRect();
    ptr.x = e.clientX - box.left;
    ptr.y = e.clientY - box.top;
    if (e.pointerType !== "mouse") return;
    look.x = e.clientX / innerWidth - 0.5;
    look.y = e.clientY / innerHeight - 0.5;
  });
  const kinds: ColumnKind[] = years.map((y) => (!y.accounts ? "gap" : y.accounts.status === "suspect" ? "odd" : y.accounts.profitInr < 0 ? "loss" : "ok"));
  root.classList.add("is-loading3d");
  void Promise.all([import("./hero3d.ts"), document.fonts.load("600 62px 'Bricolage Grotesque Variable'"), document.fonts.load("600 25px 'Public Sans Variable'"), document.fonts.ready]).then(([m]) => {
    if (gone || !document.createElement("canvas").getContext("webgl2")) return;
    try {
      gl = m.createScene(canvas, sheets.map((s) => ({ title: KIND[s.e.type], date: date(s.e.filedOn), accounts: s.e.type === "accounts", flag: s.node.classList.contains("sheet--flag"), id: s.e.id, year: s.e.fy.slice(2), fields: fields(s.e) })), kinds, story.company.name, `${story.source.recordCount} filing rows${story.years.length ? `, FY ${story.years[0]!.fy} to ${story.years.at(-1)!.fy}` : ""}`, years.length ? `FY ${years[0]!.fy.slice(2, 4)} to ${years.at(-1)!.fy.slice(5)}` : "");
      root.classList.add("has3d");
      layout();
    } catch {
      gl = null;
    }
  }).catch(() => {}).finally(() => root.classList.remove("is-loading3d"));
  canvas.addEventListener("webglcontextlost", () => { gl = null; root.classList.remove("has3d"); });
  let born = 0;
  function dispose() { gone = true; gl?.dispose(); gl = null; }
  function layout() {
    const w = field.clientWidth, h = field.clientHeight;
    if (!w || !h) return;
    const col = w / years.length;
    const stack = years.map((y) => sheets.filter((s) => s.e.fy === y.fy));
    const tallest = Math.max(1, ...stack.map((s) => s.length));
    let sw = Math.min(116, col - 6), sh = Math.min(sw * 1.18, 128);
    const room = h - 56; // the year labels sit below
    const step = Math.min(sh * 0.56, tallest > 1 ? (room - sh) / (tallest - 1) : 0);
    field.style.setProperty("--sw", `${sw}px`);
    field.style.setProperty("--sh", `${sh}px`);
    field.classList.toggle("field--tight", sw < 76);
    places = sheets.map((s) => {
      const c = years.findIndex((y) => y.fy === s.e.fy);
      const r = stack[c]!.indexOf(s);
      const spread = w > 700 ? 0.92 : 0.8;
      return {
        from: [
          (0.04 + noise(s.i, 1) * spread) * (w - sw), noise(s.i, 2) * Math.max(0, h - sh), noise(s.i, 3) * 260 - 130,
          (noise(s.i, 4) - 0.5) * 50, (noise(s.i, 5) - 0.5) * 60, (noise(s.i, 6) - 0.5) * 34,
        ],
        to: [c * col + (col - sw) / 2, room - sh - r * step, r * 2, 0, 0, 0],
      };
    });
    const max = Math.max(1, ...years.map((y) => y.accounts?.revenueInr ?? 0));
    const tall = room;
    columns = years.map((y, i) => {
      const a = y.accounts;
      const height = !a ? room * 0.5 : Math.max(5, (Math.max(0, a.revenueInr) / max) * (tall - 26));
      const width = Math.min(72, col * 0.58);
      Object.assign(bars[i]!.style, { left: `${i * col + (col - width) / 2}px`, top: `${room - height}px`, width: `${width}px`, height: `${height}px` });
      return { x: field.offsetLeft + i * col + col / 2, bottom: field.offsetTop + room, w: width, h: height };
    });
    if (w < 600) {
      const row = h / years.length;
      const th = Math.min(44, row - 6), tw = th / 1.18, start = 76;
      const gap = Math.min(tw * 0.7, (w - start - tw) / Math.max(1, tallest - 1));
      places = places.map((place, i) => {
        const s = sheets[i]!;
        const c = years.findIndex((y) => y.fy === s.e.fy);
        const r = stack[c]!.indexOf(s);
        return { from: place.from, to: [start + r * gap, c * row + (row - th) / 2, r * 2, 0, 0, 0] };
      });
      columns = years.map((y, i) => {
        const a = y.accounts;
        const length = !a ? (w - start) * 0.5 : Math.max(5, (Math.max(0, a.revenueInr) / max) * (w - start - 8));
        const thick = Math.min(26, row * 0.56), mid = i * row + row / 2;
        Object.assign(bars[i]!.style, { left: `${start}px`, top: `${mid - thick / 2}px`, width: `${length}px`, height: `${thick}px` });
        return { x: field.offsetLeft + start, bottom: field.offsetTop + mid, w: thick, h: length, across: true };
      });
      sw = tw;
      sh = th;
      field.style.setProperty("--sw", `${sw}px`);
      field.style.setProperty("--sh", `${sh}px`);
      field.classList.add("field--tight");
    }
    field.classList.toggle("field--rows", w < 600);
    labels.forEach((l, i) => {
      const row = h / years.length;
      l.style.width = w < 600 ? "68px" : `${col}px`;
      l.style.transform = w < 600 ? `translate(0px, ${i * row}px)` : `translateX(${i * col}px)`;
      l.style.height = w < 600 ? `${row}px` : "";
    });
    size = [sw, sh];
    columns.forEach((c, i) => {
      Object.assign(picks[i]!.style, c.across
        ? { left: `${field.offsetLeft}px`, top: `${c.bottom - h / years.length / 2}px`, width: `${w}px`, height: `${h / years.length}px` }
        : { left: `${field.offsetLeft + i * col}px`, top: `${field.offsetTop}px`, width: `${col}px`, height: `${h}px` });
    });
    gl?.resize(canvas.clientWidth, canvas.clientHeight);
  }

  function frame(p: number, time: number, cover = 0) {
    root.style.setProperty("--cover", String(cover));
    born ||= time;
    let sorted = 0;
    const states: SheetState[] = [];
    // The file starts large beside the words, then moves to the middle of the stage as it opens.
    const wide = canvas.clientWidth > 900;
    // On a narrow screen it takes whatever room is left under the buttons.
    const under = (actions.parentElement?.offsetTop ?? 0) + actions.offsetTop + actions.offsetHeight + 40;
    const room = canvas.clientHeight - under - 40;
    const start = wide
      ? { x: canvas.clientWidth * 0.77, y: canvas.clientHeight * 0.54, h: Math.min(canvas.clientHeight * 0.64, canvas.clientWidth * 0.42) }
      : { x: canvas.clientWidth * 0.5, y: under + room / 2, h: Math.max(150, Math.min(room, canvas.clientWidth * 0.9)) };
    const move = ease(clamp(p / 0.12));
    const file = {
      x: start.x + (canvas.clientWidth / 2 - start.x) * move,
      y: start.y + (field.offsetTop + field.clientHeight * 0.62 - start.y) * move,
      h: start.h + (Math.min(start.h * 0.6, field.clientHeight * 0.66) - start.h) * move,
      open: ease(clamp((p - 0.03) / 0.12)), gone: ease(clamp((p - 0.19) / 0.17)), turn: 0,
    };
    // Hovering the closed file lifts its cover a little.
    const over = p < 0.03 && Math.abs(ptr.x - file.x) < file.h * 0.4 && Math.abs(ptr.y - file.y) < file.h * 0.55;
    peek += ((over || document.activeElement === open ? 1 : 0) - peek) * 0.1;
    file.open = Math.max(file.open, peek * 0.2);
    fileAt = file;
    const [sw, sh] = size as [number, number];
    sheets.forEach((s, i) => {
      const at = places[i];
      if (!at) return;
      const order = i / sheets.length;
      const t = ease(clamp((p - 0.24 - order * 0.14) / 0.26));
      const press = ease(clamp((p - 0.66 - order * 0.08) / 0.14));
      if (t > 0.98) sorted++;
      const [x, y, z, rx, ry, rz] = at.from.map((v, k) => v + (at.to[k]! - v) * t) as [number, number, number, number, number, number];
      // In flight each sheet lifts toward the reader and turns once before it lands.
      const arc = Math.sin(t * Math.PI);
      if (gl) {
        // Each sheet starts inside the closed file and bursts out as the cover opens.
        const out = ease(clamp((p - 0.07 - order * 0.09) / 0.13));
        const fly = Math.sin(out * Math.PI);
        const spread = (i % 7) - 3;
        const landed = time ? clamp((time - born - 500 - i * 45) / 700) : 1;
        const rise = 1 - (1 - landed) ** 3;
        const inside = { x: file.x + spread * file.h * 0.055, y: file.y - file.h * (0.14 + 0.1 * rise - Math.abs(spread) * 0.012) };
        const px = field.offsetLeft + x + sw / 2, py = field.offsetTop + y + sh / 2 - arc * 60 + press * sh * 0.4;
        const fit = (file.h * 0.72) / sh;
        const shrink = fit + (1 - fit) * out;
        states[i] = {
          x: inside.x + (px - inside.x) * out, y: inside.y + (py - inside.y) * out - fly * file.h * 0.35,
          z: -22 - (i % 7) * 0.6 + (z + 22) * out + arc * 170 + fly * 260,
          rx: (rx - t * 6 + arc * 24) * out + fly * 50, ry: (ry - t * 14) * out + arc * (i % 2 ? 150 : -150) * (1 - t) + fly * (i % 2 ? 90 : -90), rz: rz * out - spread * 7 * (1 - out),
          sx: shrink * (1 - press * 0.45), sy: shrink * (1 - press), opacity: 1 - press * press, curl: ((1 - t) * (i % 2 ? 1 : -1) + arc * 0.8) * out,
        };
        const st = states[i]!, dx = st.x - ptr.x, dy = st.y - ptr.y, d = Math.hypot(dx, dy) || 1;
        const k = d < 170 ? (1 - d / 170) ** 2 * out * (1 - press) * (1 - clamp((p - 0.5) / 0.1)) : 0;
        const at2 = (pushed[i] ||= { x: 0, y: 0 });
        at2.x += ((dx / d) * k * 130 - at2.x) * 0.12;
        at2.y += ((dy / d) * k * 130 - at2.y) * 0.12;
        const force = Math.hypot(at2.x, at2.y);
        st.x += at2.x; st.y += at2.y; st.z += force * 1.6; st.ry += at2.x * 0.5; st.rx -= at2.y * 0.5;
      } else {
        s.node.style.transform = `translate3d(${x}px,${y - arc * 40}px,${z}px) rotateX(${rx}deg) rotateY(${ry}deg) rotateZ(${rz}deg) scale(${1 - press * 0.7}, ${1 - press})`;
        s.node.style.opacity = String(1 - press);
      }
    });
    const grown = columns.map((c, i) => ({ ...c, grow: ease(clamp((p - 0.68 - i * 0.01) / 0.15)) * (i === lifted ? 1.06 : 1) }));
    const ready = p > 0.8 && cover < 0.3;
    nav.hidden = !ready;
    open.hidden = p > 0.02;
    open.style.cssText = `left:${fileAt.x}px;top:${fileAt.y + fileAt.h * 0.36}px`;
    if (seal) {
      seal.style.cssText = `left:${fileAt.x + fileAt.h * 0.34}px;top:${fileAt.y - fileAt.h * 0.42}px`;
      seal.hidden = p > 0.02;
    }
    gl?.render(states, grown, sw, sh, ease(clamp((p - 0.5) / 0.36)), look, file);
    bars.forEach((b, i) => { const g = grown[i]?.grow ?? 0; b.style.transform = columns[i]?.across ? `scaleX(${g})` : `scaleY(${g})`; });
    // The summary steps aside once the sheets are sorted, giving the columns the stage.
    const away = ease(clamp((p - 0.06) / 0.14));
    root.style.setProperty("--away", String(away));
    actions.inert = away > 0.6;
    const text = String(sorted).padStart(2, "0");
    if (count.textContent !== text) count.textContent = text;
    const act = acts[p < 0.24 ? 0 : p < 0.66 ? 1 : 2]!;
    if (caption.textContent !== act) caption.textContent = act;
    root.style.setProperty("--p", String(p));
    root.style.setProperty("--sorted", String(clamp((p - 0.5) / 0.12)));
    root.style.setProperty("--moved", String(clamp(p * 8)));
  }

  return { root, layout, frame, dispose };
}
