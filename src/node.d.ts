/** Only the Node APIs build.ts uses, so no extra type package is needed. */
declare module "node:crypto" {
  export function createHash(a: "sha256"): { update(d: Uint8Array): { digest(e: "hex"): string } };
}
declare module "node:fs" {
  export function readFileSync(p: string): Uint8Array;
  type Stats = { size: number; dev: number; ino: number; isFile(): boolean };
  export function statSync(p: string): Stats;
  export function statSync(p: string, options: { throwIfNoEntry: false }): Stats | undefined;
  export function writeFileSync(p: string, data: string, options: { flag: "wx" }): void;
  export function renameSync(from: string, to: string): void;
  export function rmSync(p: string, options: { force: true }): void;
}
declare const process: { argv: string[]; exitCode: number; pid: number };
declare const console: { log(s: string): void; error(s: string): void };
declare class TextDecoder {
  constructor(label: "utf-8", options: { fatal: boolean });
  decode(input: Uint8Array): string;
}
