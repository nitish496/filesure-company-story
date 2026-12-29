/** The ending: the file closes and is stamped with what still needs checking. */
import type { CompanyStory } from "../src/types.ts";
import { clamp, ease, el } from "./dom.ts";
import { HANDLED, anchor, fy, money, overview } from "./words.ts";

export function createFinale(story: CompanyStory) {
  const o = overview(story);
  const count = o.serious.length;
  const span = `${fy(story.years[0]!.fy)} to ${fy(story.years.at(-1)!.fy)}`;
  const stamp = el("div", { class: `stamp${count ? "" : " stamp--clear"}` }, el("b", {}, String(count)), el("span", {}, count === 1 ? "thing to check" : "things to check"));
  const rows: [string, string][] = [
    ["Years covered", span],
    ["Latest good revenue", o.last ? money(o.last.accounts!.revenueInr) : "none"],
    ["Profitable years", o.good.length ? `${o.profitable} of ${o.good.length} with good figures` : "none"],
  ];
  const open = el("label", { class: "btn btn--solid", for: "file", tabindex: 0 }, "Open your own filings file");
  open.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); open.click(); } });
  const words = el("div", { class: "closing" },
    el("h2", { id: "finale-title" }, "The file on ", el("em", {}, story.company.name)),
    el("dl", {}, ...rows.map(([k, v]) => el("div", {}, el("dt", {}, k), el("dd", {}, v)))),
    count ? el("ul", {}, ...o.serious.slice(0, 4).map((i) => el("li", {}, el("a", { href: `#${anchor(story, i.id)}` }, HANDLED[i.code][0])))) : el("p", {}, "Nothing major to check."),
    el("div", { class: "closing__actions" }, open, el("a", { class: "btn", href: "#top" }, "Back to the start")),
    stamp);
  const canvas = el("canvas", { class: "closing__scene", "aria-hidden": "true" });
  // The canvas covers the whole screen so nothing is cut off; this marks where the file should sit.
  const stage = el("div", { class: "closing__stage", "aria-hidden": "true" });
  const root = el("section", { class: "finale", "aria-labelledby": "finale-title" }, el("div", { class: "finale__pin" }, canvas, words, stage));

  let gl: ReturnType<typeof import("./finale3d.ts").createFinaleScene> | null = null;
  let asked = false, gone = false, progress = 0;

  /** The second scene is only built once the reader is on the way to it. */
  function load() {
    if (asked) return;
    asked = true;
    root.classList.add("is-loading3d");
    void Promise.all([import("./finale3d.ts"), document.fonts.ready]).then(([m]) => {
      if (gone || !document.createElement("canvas").getContext("webgl2")) return;
      root.classList.add("has3d-end");
      gl = m.createFinaleScene(canvas, story.company.name, span, count, story.events.length);
      layout();
    }).catch(() => root.classList.remove("has3d-end")).finally(() => root.classList.remove("is-loading3d"));
  }
  function layout() {
    if (!gl || !canvas.clientWidth || !stage.clientWidth) return;
    gl.resize(canvas.clientWidth, canvas.clientHeight, {
      x: stage.offsetLeft + stage.clientWidth / 2, y: stage.offsetTop + stage.clientHeight / 2, w: stage.clientWidth, h: stage.clientHeight,
    });
    gl.render(progress);
  }
  canvas.addEventListener("webglcontextlost", () => { gl = null; root.classList.remove("has3d-end"); });

  function frame(p: number) {
    progress = p;
    gl?.render(p);
    const hit = clamp((p - 0.66) / 0.14);
    stamp.style.opacity = String(clamp(hit * 3));
    stamp.style.transform = `rotate(-9deg) scale(${1 + (1 - ease(hit)) * 1.4})`;
  }

  // Build ahead while the reader is still on the opening screen.
  setTimeout(load, 900);

  return { root, frame, load, layout, dispose: () => { gone = true; gl?.dispose(); gl = null; } };
}
