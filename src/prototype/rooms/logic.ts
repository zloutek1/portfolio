// PROTOTYPE. JS ports of Tomáš's two Excel formulas (Advent of Code 2026, days 2 and 3).
// Ground truth: day 3 example is 5, a full 7x7 grid is 196; day 2 "obbvb" is 16 in order, 25 farthest first.
import { useEffect, useState } from "react";
import { useReducedMotion } from "motion/react";

export type RC = [number, number]; // [row, col], 0-based
export type Square = { id: string; pts: RC[]; tilted: boolean };

/** Every square whose four corners are filled. A square is the vector (a, b) and its quarter turn (b, -a). */
export function findSquares(g: boolean[][]): Square[] {
  const R = g.length, C = g[0].length, out: Square[] = [];
  for (let y = 0; y < R; y++)
    for (let x = 0; x < C; x++) {
      if (!g[y][x]) continue;
      for (let a = 0; a < R; a++)
        for (let b = 1; b < C; b++) {
          const pts: RC[] = [[y, x], [y + a, x + b], [y + a + b, x + b - a], [y + b, x - a]];
          if (pts.every(([r, c]) => g[r]?.[c])) out.push({ id: `${y},${x},${a},${b}`, pts, tilted: a > 0 });
        }
    }
  return out;
}

export const WHEEL = "roygbv";
/** Clicks to turn forward from one colour to the next; landing on the same colour is a full turn. */
const clicks = (from: number, ch: string) => (WHEEL.indexOf(ch) - from + 6) % 6 || 6;

export function spinInOrder(s: string): number[] {
  let pos = 0;
  return [...s].map((ch) => { const d = clicks(pos, ch); pos = WHEEL.indexOf(ch); return d; });
}
export function spinFarthestFirst(s: string): number {
  const bag = [...s];
  let pos = 0, sum = 0;
  while (bag.length) {
    const best = bag.reduce((m, ch) => (clicks(pos, ch) > clicks(pos, m) ? ch : m));
    sum += clicks(pos, best);
    pos = WHEEL.indexOf(best);
    bag.splice(bag.indexOf(best), 1);
  }
  return sum;
}
export const sum = (n: number[]) => n.reduce((a, b) => a + b, 0);

/** A counter that ticks every `ms`; it stays at 0 for people who prefer reduced motion. */
export function useTick(ms: number): number {
  const [t, setT] = useState(0);
  const still = useReducedMotion();
  useEffect(() => {
    if (still) return;
    const id = setInterval(() => { if (!document.hidden) setT((n) => n + 1); }, ms);
    return () => clearInterval(id);
  }, [ms, still]);
  return t;
}

/** The part of `code` from one phrase up to (not including) another. */
export function part(code: string, from: string, to?: string): string {
  const a = code.indexOf(from);
  return code.slice(a, to ? code.indexOf(to, a) : undefined).trimEnd();
}
