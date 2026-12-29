import "@fontsource-variable/bricolage-grotesque";
import "@fontsource-variable/public-sans";
import "@fontsource/ibm-plex-mono/400.css";
import "@fontsource/ibm-plex-mono/500.css";
import "./style.css";
import Lenis from "lenis";
import sampleStory from "../data/out/company-story.json";
import sampleText from "../data/raw/filings.json?raw";
import type { CompanyStory } from "../src/types.ts";
import { createChart } from "./chart.ts";
import { clamp, el } from "./dom.ts";
import { overview } from "./words.ts";
import { filedRows } from "./raw.ts";
import { createFinale } from "./finale.ts";
import { createHero } from "./hero.ts";
import { createMotion } from "./motion.ts";
import { chapter, checks, digest, divider, tally } from "./sections.ts";

const app = document.querySelector<HTMLDivElement>("#app")!;
const still = matchMedia("(prefers-reduced-motion: reduce)");
const lenis = still.matches ? null : new Lenis({ lerp: 0.1, anchors: true });

let view: { layout(): void; frame(time: number, dt: number): void; dispose(): void } | null = null;

const picker = el("input", { type: "file", accept: ".json,application/json", class: "sr", id: "file" });
const notice = el("p", { class: "notice", role: "alert", hidden: true });

function say(message: string) {
  notice.textContent = message;
  notice.hidden = !message;
}

/** Counts the reader's choices, so a slow file cannot replace a later one. */
let request = 0;
/** Draws what a link points at before anything scrolls to it; set by the page on screen. */
let reveal = (_id: string) => {};

function uncover(hash: string): HTMLElement | null {
  const id = hash.slice(1);
  reveal(id);
  const target = document.getElementById(id);
  for (let d = target?.closest("details"); d; d = d.parentElement?.closest("details")) d.open = true;
  return target;
}

/** Runs the same parser as the build, in the browser. The file never leaves the device. */
async function open(file: File) {
  const mine = ++request;
  const name = file.name.slice(0, 80);
  const busy = el("div", { class: "busy", role: "status" }, el("p", {}, "Reading your file…"), el("i", {}), el("i", {}), el("i", {}));
  document.body.append(busy);
  try {
    let lib: typeof import("../src/story.ts");
    try {
      lib = await import("../src/story.ts");
    } catch {
      if (mine === request) say("The file reader did not load. Check your connection and reload the page; a very old browser cannot run it.");
      return;
    }
    let story: CompanyStory, rows: unknown[];
    try {
      if (file.size > lib.LIMITS.bytes) throw new lib.InputError("That file is larger than 5 MB.");
      const bytes = await file.arrayBuffer();
      const text = new TextDecoder("utf-8", { fatal: true }).decode(bytes);
      const hash = [...new Uint8Array(await crypto.subtle.digest("SHA-256", bytes))].map((b) => b.toString(16).padStart(2, "0")).join("");
      story = lib.buildStory(text, hash, new Date(Date.now() + 86_400_000).toISOString().slice(0, 10));
      rows = filedRows(text);
    } catch (e) {
      if (mine === request) say(`Could not read “${name}”. ${e instanceof lib.InputError ? e.message : "It is not a readable text file."} The page still shows the previous story.`);
      return;
    }
    if (mine !== request) return;
    say("");
    try {
      show(story, rows, file.name);
    } catch (e) {
      console.error(e);
      sample();
      say(`“${name}” was read, but the page could not draw it, so the sample is shown.`);
    }
  } finally {
    busy.remove();
  }
}

function show(story: CompanyStory, rows: unknown[], fileName: string | null) {
  view?.dispose();
  view = null;
  reveal = () => {};
  const bar = el("header", { class: "bar" },
    el("span", { class: "bar__name" }, fileName ? `Your file: ${fileName}` : "Company story · sample data"),
    el("span", { class: "bar__actions" },
      fileName ? el("button", { type: "button", class: "btn btn--small", id: "reset" }, "Back to sample") : null,
      el("label", { class: "btn btn--small", for: "file", tabindex: 0 }, "Open a filings file")));
  bar.querySelector("label")!.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); picker.click(); } });
  bar.querySelector("#reset")?.addEventListener("click", () => { request++; say(""); sample(); });

  const foot = el("footer", { class: "foot" },
    el("p", { class: "foot__big" }, "Every figure here is shown ", el("em", {}, "as it was filed")),
    el("p", {}, story.source.disclaimer || "Figures are shown as filed."),
    el("p", { class: "muted" }, `${story.source.recordCount} rows read · file fingerprint ${story.source.sha256.slice(0, 12)} · files you open are read on your device and are not uploaded.`));

  if (!story.years.length) {
    app.replaceChildren(bar, notice, el("main", { class: "empty" },
      el("h1", {}, story.company.name),
      el("p", {}, story.source.recordCount ? "None of the rows in this file could be placed in a year." : "This file has no filings, so there is no story to tell yet."),
      el("p", { class: "muted" }, "Open a different file with the button above.")),
      ...(story.rejected.length ? [checks(story, rows).root] : []), foot, picker);
    view = null;
    scrollTo(0, 0);
    return;
  }

  const hero = createHero(story);
  const chapters = story.years.map((y) => chapter(story, y));
  const jump = (i: number) => {
    const top = chapters[i]!.getBoundingClientRect().top + scrollY - innerHeight * (innerWidth < 900 ? 0.52 : 0.3);
    if (lenis) lenis.scrollTo(top); else scrollTo(0, top);
  };
  const chart = createChart(story.years, jump);
  const years = el("section", { class: "sheet-section years", id: "years", "data-tab": "Year by year", "aria-labelledby": "years-title" },
    el("div", { class: "block" },
      el("header", {},
        el("h2", { id: "years-title" }, "What happened, ", el("em", {}, "year by year")),
        el("p", { class: "lede" }, "Indian financial years run April to March. The chart follows the year you are reading.")),
      tally(story),
      el("div", { class: "journey" }, el("div", { class: "journey__chart" }, chart.root), el("div", { class: "journey__text" }, ...chapters))));

  const turn = divider(story);
  const finale = createFinale(story);
  // A year rail: where you are in the story, with the doubtful years marked.
  const serious = new Set(overview(story).serious.map((i) => i.id));
  const ticks = story.years.map((y, i) => {
    const bad = y.issueIds.some((id) => serious.has(id));
    const b = el("button", { type: "button", class: bad ? "tick tick--flag" : "tick", "aria-label": `Go to FY ${y.fy}${bad ? ", needs checking" : ""}` }, el("span", {}, y.fy.slice(2)));
    b.addEventListener("click", () => jump(i));
    return b;
  });
  const rail = el("nav", { class: "rail", "aria-label": "Years" }, ...ticks.slice(-24));
  const progress = el("i", { class: "progress", "aria-hidden": "true" });
  // Where you are, and a way to jump: it appears once the opening has been left behind.
  finale.root.id = "end";
  const stops: [string, string, Element | null][] = [["Start", "company-name", hero.root], ["Years", "years", years], ["Problems", "turn-title", turn?.root ?? null], ["Record", "checks", null], ["Close", "end", finale.root]];
  const links = stops.filter((s) => s[1] !== "turn-title" || turn).map(([label, id]) => el("a", { href: id === "company-name" ? "#top" : `#${id}` }, label));
  const dock = el("nav", { class: "dock", "aria-label": "Sections" }, ...links);

  const findings = checks(story, rows);
  const evidence = findings.root;
  reveal = findings.reveal;
  app.replaceChildren(progress, bar, notice, rail, dock, el("main", { id: "top" }, hero.root, years, ...(turn ? [turn.root] : []), evidence, finale.root, digest(story, overview(story).sentence)), foot, picker);
  scrollTo(0, 0);
  lenis?.scrollTo(0, { immediate: true });
  // One key light per scene, moved by the scroll itself (see .light in the stylesheet).
  for (const host of app.querySelectorAll(".hero__pin, .years, .turn__pin, .checks, .finale__pin, .digest")) host.append(el("i", { class: "light", "aria-hidden": "true" }));
  const motion = createMotion(app, still.matches);

  // Eased values chase the scroll position, so wheel steps and flicks both come out smooth.
  let heroAt = 0, chartAt = 0, endAt = 0, turnAt = 0, openAt = 0, lifted = -1, drawn = -1, lit = -1;
  view = {
    dispose: () => { hero.dispose(); finale.dispose(); },
    layout() {
      drawn = lit = -1;
      hero.layout();
      chart.layout();
      finale.layout();
    },
    frame(time, dt) {
      const k = still.matches ? 1 : 1 - Math.exp(-dt / 110);
      const r = hero.root.getBoundingClientRect();
      const target = still.matches ? 0.56 : clamp(-r.top / Math.max(1, r.height - innerHeight * 2.5));
      const cover = still.matches ? 0 : clamp((innerHeight * 2 - r.bottom) / innerHeight);
      heroAt += (target - heroAt) * k;
      if (r.bottom > 0) hero.frame(heroAt, still.matches ? 0 : time, cover);

      const line = innerHeight * (innerWidth < 900 ? 0.68 : 0.5);
      const tops = chapters.map((c) => c.getBoundingClientRect().top);
      motion(innerHeight, k);
      let i = 0;
      while (i < tops.length - 1 && tops[i + 1]! <= line) i++;
      const next = tops[i + 1];
      const u = next === undefined ? i : i + clamp((line - tops[i]!) / (next - tops[i]!));
      chartAt += (u - chartAt) * k;
      if (Math.abs(chartAt - drawn) > 0.002) chart.frame((drawn = chartAt));
      const active = Math.round(chartAt);
      chapters.forEach((c, n) => {
        if (active !== lit) c.classList.toggle("is-active", n === active);
        if (tops[n]! < innerHeight * 0.9) c.classList.add("is-seen");
      });
      if (active !== lit) story.years.forEach((_, n) => ticks[n]?.classList.toggle("is-on", n === active));
      lit = active;
      const box = years.getBoundingClientRect();
      rail.classList.toggle("is-shown", box.top < innerHeight * 0.4 && box.bottom > innerHeight * 0.6);

      // The chart card swings up into place as the section arrives.
      const lean = still.matches ? 0 : 1 - clamp((innerHeight - box.top) / (innerHeight * 0.9));
      chart.root.style.transform = lean > 0.001 ? `perspective(1200px) rotateX(${lean * 28}deg) translate3d(0,${lean * 60}px,0) scale(${1 - lean * 0.08})` : "";

      if (turn && !still.matches) {
        const t = turn.root.getBoundingClientRect();
        turnAt += (-t.top / innerHeight - turnAt) * k;
        openAt += (clamp(2 - t.bottom / innerHeight) - openAt) * k;
        if (t.top < innerHeight && t.bottom > 0) turn.frame(turnAt, openAt);
      }

      // The last paper page lifts away and tips back, uncovering the ending underneath.
      const bottom = evidence.getBoundingClientRect().bottom;
      const lift = still.matches ? 0 : clamp((innerHeight - bottom) / innerHeight);
      if (lift !== lifted) {
        lifted = lift;
        evidence.style.transform = lift > 0.001 ? `perspective(1400px) rotateX(${-lift * 16}deg) scale(${1 - lift * 0.1})` : "";
      }

      const f = finale.root.getBoundingClientRect();
      const goal = still.matches ? 1 : clamp((-f.top - innerHeight * 0.4) / Math.max(1, f.height - innerHeight * 1.5));
      endAt += (goal - endAt) * k;
      finale.root.style.setProperty("--shown", String(still.matches ? 1 : clamp((innerHeight - bottom) / innerHeight)));
      if (f.top < innerHeight * 3) finale.load();
      if (f.top < innerHeight && f.bottom > 0 && bottom < innerHeight) finale.frame(endAt);
      const marks = [hero.root, years, ...(turn ? [turn.root] : []), evidence, finale.root];
      // The record slides in under the turning page, so it only counts once it reaches the upper half.
      let here = 0;
      marks.forEach((m, n) => { if (m.getBoundingClientRect().top <= innerHeight * (m === evidence && turn ? -0.5 : 0.5)) here = n; });
      links.forEach((a, n) => { if (n === here) a.setAttribute("aria-current", "true"); else a.removeAttribute("aria-current"); });
      dock.classList.toggle("is-shown", here > 0 && here < marks.length - 1);
      progress.style.transform = `scaleX(${clamp(scrollY / Math.max(1, document.documentElement.scrollHeight - innerHeight))})`;
    },
  };
  view.layout();
}

const sample = () => {
  if (sampleStory.schemaVersion !== "1.0") throw new Error("Unexpected story version");
  show(sampleStory as CompanyStory, filedRows(sampleText), null);
};

picker.addEventListener("change", () => {
  const file = picker.files?.[0];
  if (file) void open(file);
  picker.value = "";
});
addEventListener("dragover", (e) => e.preventDefault());
addEventListener("drop", (e) => {
  e.preventDefault();
  const file = e.dataTransfer?.files[0];
  if (file) void open(file);
});

let queued = 0;
addEventListener("resize", () => { cancelAnimationFrame(queued); queued = requestAnimationFrame(() => view?.layout()); });

// On the way down, so it runs before the smooth scroll measures where to go.
document.addEventListener("click", (e) => {
  const link = (e.target as Element).closest('a[href^="#"]');
  if (link) uncover(link.getAttribute("href")!);
}, true);

sample();
// A link opened in a new tab arrives before the page is drawn, so it is followed here.
if (location.hash) uncover(location.hash)?.scrollIntoView();
void document.fonts.ready.then(() => view?.layout());

let before = performance.now();
requestAnimationFrame(function loop(time) {
  lenis?.raf(time);
  view?.frame(time, Math.min(64, time - before));
  before = time;
  requestAnimationFrame(loop);
});
