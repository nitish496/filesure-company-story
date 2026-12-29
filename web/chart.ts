/** A report-style chart: revenue, and profit or loss, as two panels with their own labelled scales. */
import type { FiscalYear } from "../src/types.ts";
import { clamp, el, svg } from "./dom.ts";
import { fy, money, shortFy } from "./words.ts";

const short = (n: number) => money(n).replace(" crore", " Cr").replace(" lakh", " L");

/** Gridline values: steps of 1, 2 or 5 times a power of ten. */
function ticks(min: number, max: number, count: number): number[] {
  const raw = (max - min || 1) / count, power = 10 ** Math.floor(Math.log10(raw));
  const step = power * (raw / power > 5 ? 10 : raw / power > 2 ? 5 : raw / power > 1 ? 2 : 1);
  const out: number[] = [];
  for (let v = Math.floor(min / step) * step; v < max + step * 0.999; v += step) out.push(v);
  return out;
}

export function createChart(years: FiscalYear[], onPick: (i: number) => void) {
  const plot = svg("svg", { class: "chart", role: "img" });
  plot.setAttribute("aria-label", "Revenue and profit by financial year. The same figures are in the table below.");
  const tip = el("div", { class: "tip", hidden: true });
  const holder = el("div", { class: "plot" }, plot, tip);
  const readout = el("p", { class: "graph__now" });
  const table = el("details", { class: "graph__table" }, el("summary", {}, "View as a table"),
    el("div", { class: "graph__scroll" }, el("table", {},
      el("thead", {}, el("tr", {}, ...["Year", "Revenue", "Profit or loss", "Note"].map((h) => el("th", { scope: "col" }, h)))),
      el("tbody", {}, ...years.map((y) => el("tr", {},
        el("th", { scope: "row" }, fy(y.fy)),
        el("td", {}, y.accounts ? money(y.accounts.revenueInr) : "—"),
        el("td", {}, y.accounts ? money(y.accounts.profitInr) : "—"),
        el("td", {}, y.accounts ? (y.accounts.status === "suspect" ? "Looks wrong" : "") : "No figures"))))))); 
  const key = el("p", { class: "graph__key", "aria-hidden": "true" },
    el("span", { class: "k k--rev" }, "Revenue and profit"), el("span", { class: "k k--loss" }, "Loss"), el("span", { class: "k k--odd" }, "Filed, but looks wrong"));
  const title = el("b", {}, "Revenue and profit");
  const root = el("figure", { class: "graph" }, el("figcaption", {}, title, readout), key, holder, table);

  let draw: (u: number) => void = () => {};
  let last = 0;

  function layout() {
    const w = holder.clientWidth, h = holder.clientHeight;
    if (w < 40 || h < 40) return;
    plot.setAttribute("viewBox", `0 0 ${w} ${h}`);
    plot.replaceChildren();
    const left = 58, right = 6;
    const col = (w - left - right) / years.length;
    const x = (i: number) => left + col * (i + 0.5);
    const values = years.flatMap((y) => (y.accounts ? [y.accounts] : []));
    const bar = Math.max(2, Math.min(34, col * 0.56));
    const every = Math.ceil(46 / col);

    function panel(title: string, top: number, bottom: number, pick: (a: NonNullable<FiscalYear["accounts"]>) => number, count: number) {
      const all = values.map(pick);
      const marks = ticks(Math.min(0, ...all), Math.max(1, ...all), count);
      const lo = marks[0]!, hi = marks.at(-1)!;
      const y = (v: number) => bottom - ((v - lo) / (hi - lo)) * (bottom - top);
      plot.append(svg("text", { x: 0, y: top - 14, class: "chart__title" }, title));
      for (const v of marks) {
        plot.append(svg("line", { x1: left, x2: w - right, y1: y(v), y2: y(v), class: v === 0 ? "chart__zero" : "chart__grid" }),
          svg("text", { x: left - 8, y: y(v) + 3.5, class: "chart__tick" }, v === 0 ? "0" : short(v)));
      }
      return years.map((year, i) => {
        const a = year.accounts;
        if (!a) return null;
        const v = pick(a), zero = y(0), end = y(v), length = Math.max(1.5, Math.abs(end - zero)), r = Math.min(4, length, bar / 2);
        const dir = v >= 0 ? -1 : 1, x0 = x(i) - bar / 2, tipY = zero + dir * length;
        // Rounded at the data end only, square where it meets the baseline.
        const node = svg("path", {
          d: `M${x0} ${zero}V${tipY - dir * r}Q${x0} ${tipY} ${x0 + r} ${tipY}H${x0 + bar - r}Q${x0 + bar} ${tipY} ${x0 + bar} ${tipY - dir * r}V${zero}Z`,
          class: `chart__bar${a.status === "suspect" ? " chart__bar--odd" : v < 0 ? " chart__bar--loss" : ""}`,
          style: `transform-origin: 0 ${zero}px`,
        });
        plot.append(node);
        return { node, i, v, tipY, dir, odd: a.status === "suspect" };
      });
    }

    // A short chart (a phone) has room for one clear panel; profit is then in the readout above it.
    const narrow = h < 260;
    key.classList.toggle("is-one", narrow);
    title.textContent = narrow ? "Revenue" : "Revenue and profit";
    const split = narrow ? h - 20 : Math.round(h * 0.6);
    const rev = panel("Revenue", 34, split - 14, (a) => a.revenueInr, 4);
    const pro = narrow ? [] : panel("Profit or loss, on its own scale", split + 30, h - 34, (a) => a.profitInr, 2);
    const labels = svg("g", {});
    plot.append(labels);

    years.forEach((year, i) => {
      if (i === years.length - 1 || (i % every === 0 && years.length - 1 - i >= every))
        plot.append(svg("text", { x: x(i), y: h - 6, class: "chart__year" }, shortFy(year.fy)));
      if (!year.accounts) plot.append(svg("text", { x: x(i), y: split * 0.36, class: "chart__none", transform: `rotate(-90 ${x(i)} ${split * 0.36})` }, year.accountsState === "not_yet_expected" ? "not yet due" : "no accounts"));
      const hit = svg("rect", { x: x(i) - col / 2, y: 0, width: col, height: h, class: "chart__hit" });
      const show = () => {
        const a = year.accounts;
        tip.replaceChildren(el("b", {}, fy(year.fy)),
          el("span", {}, a ? `Revenue ${money(a.revenueInr)}` : "No figures for this year"),
          ...(a ? [el("span", {}, a.profitInr < 0 ? `Loss ${money(-a.profitInr)}` : `Profit ${money(a.profitInr)}`)] : []),
          ...(a?.status === "suspect" ? [el("em", {}, "This figure looks wrong")] : []));
        tip.hidden = false;
        tip.style.left = `${clamp(x(i) - tip.offsetWidth / 2, 0, w - tip.offsetWidth)}px`;
      };
      hit.addEventListener("pointerenter", show);
      hit.addEventListener("pointerleave", () => { tip.hidden = true; });
      hit.addEventListener("click", () => { show(); onPick(i); });
      plot.append(hit);
    });

    draw = (u: number) => {
      const active = Math.round(clamp(u, 0, years.length - 1));
      for (const b of [...rev, ...pro]) {
        if (!b) continue;
        // Always full height, so no bar ever reads as a smaller figure than was filed.
        b.node.style.opacity = b.i === active ? "1" : b.i < active ? "0.45" : "0.2";
      }
      labels.replaceChildren();
      for (const b of [rev[active], pro[active]]) {
        if (b) labels.append(svg("text", { x: clamp(x(b.i), left + 28, w - 30), y: b.tipY + (b.dir < 0 ? -7 : 15), class: "chart__value" }, short(b.v)));
      }
      const year = years[active]!;
      const a = year.accounts;
      readout.textContent = `${fy(year.fy)} · ${!a ? "no figures" : narrow ? `${money(a.revenueInr)}, ${a.profitInr < 0 ? "loss" : "profit"} ${money(Math.abs(a.profitInr))}` : money(a.revenueInr)}`;
    };
    draw(last);
  }

  return { root, layout, frame: (u: number) => { last = u; draw(u); } };
}
