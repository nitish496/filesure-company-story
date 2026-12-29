/** Scroll-linked entrances. Each value eases toward the scroll position, so wheel steps never show. */
import { clamp } from "./dom.ts";

const out = (t: number) => 1 - (1 - t) ** 3;

export function createMotion(root: ParentNode, still: boolean) {
  const heads = [...root.querySelectorAll<HTMLElement>(".block > header > *")];
  const chapters = [...root.querySelectorAll<HTMLElement>(".chapter")].map((c) => ({ c, parts: [...c.children].filter((n): n is HTMLElement => n instanceof HTMLElement) }));
  // Live, because more findings are drawn as the reader asks for them.
  const findings = (root as Element).getElementsByClassName("finding") as HTMLCollectionOf<HTMLElement>;
  const now = new WeakMap<HTMLElement, number>();
  let k = 1;

  function set(node: HTMLElement, goal: number, apply: (e: number) => void) {
    const from = now.get(node);
    const to = clamp(goal);
    let v = from === undefined ? 0 : from + (to - from) * k;
    if (Math.abs(to - v) < 0.002) v = to;
    if (v === from) return;
    now.set(node, v);
    apply(out(v));
  }
  const rise = (n: HTMLElement, far = 28) => (e: number) => {
    n.style.opacity = e > 0.999 ? "" : String(e);
    n.style.transform = e > 0.999 ? "" : `translate3d(0,${(1 - e) * far}px,0)`;
  };

  return function frame(vh: number, ease: number) {
    if (still) return;
    k = ease;
    // 0 when a block's top is at the bottom of the screen, 1 once it has travelled that much further.
    const entered = (n: Element, span: number) => (vh - n.getBoundingClientRect().top) / (vh * span);
    // Read every position first, then write. Alternating makes the browser lay the page out once per item.
    const jobs: Parameters<typeof set>[] = heads.map((n) => [n, entered(n, 0.3), rise(n, 44)]);
    for (const { c, parts } of chapters) {
      const at = entered(c, 0.34);
      if (at < -0.5 || at > 3) continue;
      parts.forEach((n, i) => jobs.push([n, at - i * 0.08, rise(n)]));
    }
    for (const f of findings) {
      jobs.push([f, entered(f, 0.3), rise(f, 60)]);
      // --k drives the drawing of the evidence: lines extend, bars grow, years drop in.
      const proof = f.lastElementChild as HTMLElement;
      jobs.push([proof, entered(proof, 0.5), (e) => proof.style.setProperty("--k", e.toFixed(3))]);
    }
    for (const job of jobs) set(...job);
  };
}
