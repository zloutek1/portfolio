// PROTOTYPE. The two walkthrough formats, and small helpers for the JS ports that fill them in.
import type { Cell } from "../Explain";

type Input = { label: string; initial: string; max: number; lines?: number };

/** One step of a code walkthrough. `mark` is a piece of the code, or "from…to" for everything between two pieces. */
export type Step = { mark: string; title: string; note: string; value: string };
export type Writeup = {
  language: string; when: string; title: string; puzzle: string; code: string; big?: boolean; source: string; input: Input;
  /** Steps for this input, or a message saying what is wrong with it. */
  trace: (input: string) => Step[] | string;
  after?: { title: string; text: string };
};

/** One step on a spreadsheet. `cells` spill onto the sheet; `extra` picks one of the other formulas. */
export type SheetStep = { mark: string; title: string; note: string; value?: string; head?: string[]; cells?: (string | number)[][]; hi?: (row: number, col: number) => boolean; extra?: number };
export type SheetWriteup = {
  title: string; text: string; input: Input; answer: string; extra?: Cell[];
  trace: (input: string) => { answer: string | number; steps: SheetStep[] } | string;
};

export function locate(code: string, mark: string): [number, number] | null {
  const [from, to] = mark.split("…");
  const i = code.indexOf(from);
  if (i < 0) return null;
  if (to === undefined) return [i, i + from.length];
  const j = code.indexOf(to, i + from.length);
  return j < 0 ? null : [i, j + to.length];
}

export const step = (mark: string, title: string, note: string, value: string | number): Step => ({ mark, title, note, value: String(value) });
export const nums = (s: string) => (s.match(/-?\d+/g) ?? []).map(Number);
export const lines = (s: string) => s.split("\n").map((l) => l.trim()).filter(Boolean);
export const add = (xs: number[]) => xs.reduce((a, b) => a + b, 0);
export const range = (n: number, from = 0) => Array.from({ length: Math.max(0, n) }, (_, i) => i + from);
export const uniq = <T,>(xs: T[]) => [...new Set(xs)];
export const show = (g: (string | number)[][], gap = "") => g.map((r) => r.join(gap)).join("\n");
export const plural = (n: number, one: string, many = `${one}s`) => `${n.toLocaleString("en")} ${n === 1 ? one : many}`;
export const NEXT = [[0, -1], [-1, 0], [0, 1], [1, 0]];

/** A rectangular grid made only of `allowed` characters, or null. */
export function grid(s: string, allowed: RegExp, maxW = 10, maxH = 10): string[][] | null {
  const g = lines(s).map((l) => [...l.replace(/ /g, "")]);
  return g.length && g.length <= maxH && g[0].length <= maxW && g.every((r) => r.length === g[0].length && r.every((c) => allowed.test(c))) ? g : null;
}
