/** All text goes in as text, never as HTML: the story's strings come from an untrusted file. */
type Attrs = Record<string, string | number | boolean | undefined>;
type Child = Node | string | null | undefined | false;

function build<T extends Element>(node: T, attrs: Attrs, children: Child[]): T {
  for (const [k, v] of Object.entries(attrs)) if (v !== undefined && v !== false) node.setAttribute(k, v === true ? "" : String(v));
  for (const c of children) if (c || c === "") node.append(c);
  return node;
}

export const el = <K extends keyof HTMLElementTagNameMap>(tag: K, attrs: Attrs = {}, ...children: Child[]) =>
  build(document.createElement(tag), attrs, children);

export const svg = <K extends keyof SVGElementTagNameMap>(tag: K, attrs: Attrs = {}, ...children: Child[]) =>
  build(document.createElementNS("http://www.w3.org/2000/svg", tag), attrs, children);

export const clamp = (v: number, min = 0, max = 1) => Math.min(max, Math.max(min, v));
export const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);

/** Call once per drawn frame. When 45 frames average under 40 a second, calls `lower` with the next quality step. */
export function adapt(lower: (quality: number) => void) {
  let last = 0, sum = 0, frames = 0, level = 0;
  return () => {
    const now = performance.now(), gap = now - last;
    last = now;
    // A gap over a second is a pause between redraws, not a slow frame.
    if (gap > 1000 || level > 2) return;
    sum += gap;
    // Very slow devices decide sooner, on about two seconds of frames.
    if (++frames < 45 && sum < 2000) return;
    if (sum / frames > 25) lower([1, 0.75, 0.55, 0.45][++level]!);
    sum = frames = 0;
  };
}
