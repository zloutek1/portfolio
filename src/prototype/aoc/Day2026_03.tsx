// PROTOTYPE — throwaway. Write-up: Advent of Code 2026, day 3, solved in Excel 365.
// Formulas are Tomáš's, lightly re-indented. Visuals run a JS port of the same logic,
// which reproduces the workbook's cached answers (part 1 example → 5, part 2 example → 196).
import React from "react";
import "../editorial/editorial.css";
import { FormulaWalkthrough, type Step } from "./FormulaWalkthrough";

/* ---------- data & logic ---------- */

type Grid = string[][];
type RC = [number, number]; // [row, col], 1-based like INDEX
const parse = (rows: string[]): Grid => rows.map((r) => r.split(""));
const example1 = parse(["#.#.#", ".....", "#.#.#", ".....", "#.#.#"]);
const example3 = parse(Array(7).fill("#######"));
const at = (g: Grid, [r, c]: RC) => g[r - 1]?.[c - 1];
const allHash = (g: Grid, k: RC[]) => k.every((p) => at(g, p) === "#");

// part 1: sides(x, y, size) — note INDEX(grid, x, y) makes x the row
const sides1 = (x: number, y: number, s: number): RC[] => [[x, y], [x + s, y], [x, y + s], [x + s, y + s]];
const outline1 = (x: number, y: number, s: number): RC[] => [[x, y], [x, y + s], [x + s, y + s], [x + s, y]];
// part 2: sides(y, x, a, b) — a square is the vector (a, b) and its quarter turn (b, -a)
const sides2 = (y: number, x: number, a: number, b: number): RC[] => [[y, x], [y + a, x + b], [y + b, x - a], [y + a + b, x + b - a]];
const outline2 = (y: number, x: number, a: number, b: number): RC[] => [[y, x], [y + a, x + b], [y + a + b, x + b - a], [y + b, x - a]];

function part1(g: Grid) {
  const R = g.length, C = g[0].length, out: { x: number; y: number; s: number }[] = [];
  for (let x = 1; x <= C - 1; x++)
    for (let y = 1; y <= R - 1; y++)
      for (let s = 1; s <= Math.min(C - x, R - y); s++) if (allHash(g, sides1(x, y, s))) out.push({ x, y, s });
  return out;
}
function part2(g: Grid, only?: RC) {
  const R = g.length, C = g[0].length, out: { y: number; x: number; a: number; b: number }[] = [];
  for (let y = 1; y <= R - 1; y++)
    for (let x = 1; x <= C - 1; x++) {
      if (only && (only[0] !== y || only[1] !== x)) continue;
      for (let a = 0; a <= R - y; a++)
        for (let b = 1; b <= C - x + 1; b++) if (allHash(g, sides2(y, x, a, b))) out.push({ y, x, a, b });
    }
  return out;
}
const p1 = part1(example1); // 5
const p2 = part2(example3); // 196
const p2corner = part2(example3, [1, 4]);
const sixth = part2(example1).find((q) => q.a > 0)!; // the tilted one hiding in example1

/* ---------- grid visual ---------- */

type Poly = { pts: RC[]; tone: "ok" | "bad" | "faint" | "ghost" };
function GridSvg({ g, polys = [], rings = [], labels = [], arrows = [] }: { g: Grid; polys?: Poly[]; rings?: RC[]; labels?: { at: RC; text: string }[]; arrows?: { from: RC; to: RC; color: string }[] }) {
  const cs = 40;
  const R = g.length, C = g[0].length;
  const P = ([r, c]: RC) => [(c - 0.5) * cs, (r - 0.5) * cs];
  const stroke = { ok: "rgb(125 211 252)", bad: "rgb(248 113 113)", faint: "rgba(125,211,252,0.55)", ghost: "rgba(125,211,252,0.18)" };
  return (
    <svg viewBox={`-8 -8 ${C * cs + 16} ${R * cs + 16}`} className="w-full">
      <defs>
        <marker id="ah" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse">
          <path d="M0,0 L10,5 L0,10 z" fill="context-stroke" />
        </marker>
      </defs>
      {g.map((row, r) =>
        row.map((ch, c) => {
          const [cx, cy] = P([r + 1, c + 1]);
          return ch === "#" ? (
            <rect key={`${r}-${c}`} x={cx - 9} y={cy - 9} width={18} height={18} rx={4} fill="rgba(255,255,255,0.88)" />
          ) : (
            <circle key={`${r}-${c}`} cx={cx} cy={cy} r={2} fill="rgba(255,255,255,0.18)" />
          );
        }),
      )}
      {polys.map((p, i) => (
        <polygon
          key={i}
          points={p.pts.map((q) => P(q).join(",")).join(" ")}
          fill={p.tone === "ok" ? "rgba(56,189,248,0.10)" : "none"}
          stroke={stroke[p.tone]}
          strokeWidth={p.tone === "ghost" ? 1 : 2.5}
          strokeDasharray={p.tone === "bad" ? "6 5" : undefined}
          strokeLinejoin="round"
        />
      ))}
      {arrows.map((a, i) => {
        const [x1, y1] = P(a.from), [x2, y2] = P(a.to);
        return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke={a.color} strokeWidth={2.5} markerEnd="url(#ah)" />;
      })}
      {rings.map((q, i) => {
        const [cx, cy] = P(q);
        const ok = at(g, q) === "#";
        return <circle key={i} cx={cx} cy={cy} r={15} fill="none" stroke={ok ? "rgb(125 211 252)" : "rgb(248 113 113)"} strokeWidth={2} />;
      })}
      {labels.map((l, i) => {
        const [cx, cy] = P(l.at);
        return (
          <text key={i} x={cx + 11} y={cy - 9} fontSize={13} fontWeight={700} fill="rgb(125 211 252)" fontFamily="JuliaMono, monospace">{l.text}</text>
        );
      })}
    </svg>
  );
}

function Readout({ children }: { children: React.ReactNode }) {
  return <div className="font-apl mt-4 flex flex-wrap items-center justify-center gap-2 text-[11px] text-white/60 sm:text-xs">{children}</div>;
}
function Cell({ v, ok }: { v: string; ok?: boolean }) {
  return <span className={`inline-flex h-6 w-6 items-center justify-center rounded-md ring-1 ${ok === undefined ? "ring-white/15" : ok ? "bg-sky-400/10 text-sky-300 ring-sky-400/50" : "bg-red-400/10 text-red-300 ring-red-400/50"}`}>{v}</span>;
}

/* ---------- formulas ---------- */

const formula1 = `=LET(grid, example1[],
     sides, LAMBDA(x, y, size, VSTACK(
         INDEX(grid, x, y),
         INDEX(grid, x+size, y),
         INDEX(grid, x, y+size),
         INDEX(grid, x+size, y+size))),
     squares, LAMBDA(x, y, SUM(MAP(
         SEQUENCE(MIN(COLUMNS(grid) - x, ROWS(grid) - y)),
         LAMBDA(size, 1 * AND(
             sides(x, y, size) = "#"
         ))))),
     SUM(MAP(SEQUENCE(COLUMNS(grid) - 1),
         LAMBDA(x, SUM(MAP(SEQUENCE(ROWS(grid) - 1),
             LAMBDA(y, squares(x, y)))))))
)`;

const formula2 = `=LET(grid, ANCHORARRAY(B2),
     sides, LAMBDA(y, x, a, b, VSTACK(
         INDEX(grid, y, x),
         INDEX(grid, y+a, x+b),
         INDEX(grid, y+b, x-a),
         INDEX(grid, y+a+b, x+b-a))),
     squares, LAMBDA(y, x, SUM(MAP(SEQUENCE(ROWS(grid) - y + 1) - 1, LAMBDA(a,
         SUM(MAP(SEQUENCE(COLUMNS(grid) - x + 1), LAMBDA(b,
             IFERROR(1 * AND(sides(y, x, a, b) = "#"), 0)
         ))))))),
     SUM(MAP(SEQUENCE(ROWS(grid) - 1),
         LAMBDA(y, SUM(MAP(SEQUENCE(COLUMNS(grid) - 1),
             LAMBDA(x, squares(y, x)))))))
)`;

const names = ["grid", "sides", "squares", "x", "y", "size", "a", "b"];

/* ---------- steps ---------- */

const candidates: [number, number, number][] = [[1, 1, 2], [1, 2, 2], [3, 3, 2], [1, 1, 1], [3, 1, 2], [2, 2, 2]];

const steps1: Step[] = [
  {
    title: "Name the grid.",
    lines: [1, 1],
    note: <>The puzzle input lands in an Excel table, so the whole grid is one name. Everything after this is just arithmetic on <code className="text-sky-300">grid</code>.</>,
    visual: () => (
      <>
        <GridSvg g={example1} />
        <Readout>example1, a 5 × 5 grid</Readout>
      </>
    ),
  },
  {
    title: "Four corners, one column.",
    lines: [2, 6],
    note: <>Given a top-left corner and a size, <code className="text-sky-300">sides</code> fetches the four corners and stacks them into a single column. Then one comparison, <code>= "#"</code>, checks all four at once: no four nested IFs.</>,
    visual: (t) => {
      const [x, y, s] = candidates[t % candidates.length];
      const k = sides1(x, y, s);
      const ok = allHash(example1, k);
      return (
        <>
          <GridSvg g={example1} polys={[{ pts: outline1(x, y, s), tone: ok ? "ok" : "bad" }]} rings={k} />
          <Readout>
            <span>sides({x}, {y}, {s}) =</span>
            {k.map((p, i) => <Cell key={i} v={at(example1, p)!} ok={at(example1, p) === "#"} />)}
            <span>then AND gives</span>
            <span className={ok ? "text-sky-300" : "text-red-300"}>{ok ? "TRUE" : "FALSE"}</span>
          </Readout>
        </>
      );
    },
  },
  {
    title: "Try every size from one corner.",
    lines: [7, 11],
    note: <><code className="text-sky-300">squares(x, y)</code> walks every size that still fits in the grid and counts how many pass the corner check. <code>1 * AND(…)</code> turns TRUE into something SUM can add.</>,
    visual: (t) => {
      const cur = (t % 4) + 1;
      const seen = t >= 4 ? 4 : cur;
      return (
        <>
          <GridSvg g={example1} polys={[{ pts: outline1(1, 1, cur), tone: allHash(example1, sides1(1, 1, cur)) ? "ok" : "bad" }]} rings={sides1(1, 1, cur)} />
          <Readout>
            <span>squares(1, 1):</span>
            {[1, 2, 3, 4].map((s) => {
              const ok = allHash(example1, sides1(1, 1, s));
              return <span key={s} className={s > seen ? "opacity-20" : ok ? "text-sky-300" : "text-red-300/80"}>size {s}: {ok ? "yes" : "no"}</span>;
            })}
            <span className={t >= 4 ? "text-white" : "opacity-20"}>= 2</span>
          </Readout>
        </>
      );
    },
  },
  {
    title: "Every cell is a corner.",
    lines: [12, 14],
    note: <>Two nested MAPs run <code className="text-sky-300">squares</code> from every cell and SUM the lot. Fun detail: <code>INDEX(grid, x, y)</code> takes the row first, so <code>x</code> is really walking rows. It only works because every grid is square.</>,
    visual: (t) => {
      const shown = Math.min(p1.length, t + 1);
      const counts = new Map<string, number>();
      p1.forEach((q) => counts.set(`${q.x},${q.y}`, (counts.get(`${q.x},${q.y}`) ?? 0) + 1));
      return (
        <>
          <GridSvg
            g={example1}
            polys={p1.slice(0, shown).map((q, i) => ({ pts: outline1(q.x, q.y, q.s), tone: i === shown - 1 ? "ok" : "faint" }))}
            labels={[...counts].map(([k, n]) => ({ at: k.split(",").map(Number) as RC, text: String(n) }))}
          />
          <Readout>
            <span>SUM =</span>
            <span className="text-2xl font-semibold tabular-nums text-white">{shown}</span>
            <span className="text-white/35">of 5</span><svg viewBox="0 0 24 24" width="18" height="18" aria-hidden><path d="M12 2.5l2.9 6.1 6.6.8-4.9 4.6 1.3 6.6L12 17.3l-5.9 3.3 1.3-6.6-4.9-4.6 6.6-.8z" fill="#ffff66" /></svg>
          </Readout>
        </>
      );
    },
  },
];

const vectors: [number, number][] = [[0, 1], [1, 1], [2, 2], [3, 1], [1, 3], [0, 3]];

const steps2: Step[] = [
  {
    title: "A square is a vector and its turn.",
    lines: [2, 6],
    note: <>Tilted squares broke the old <code>size</code> idea. Instead: walk the vector <code className="text-sky-300">(a, b)</code> to the next corner, then turn it a quarter, to <code className="text-violet-300">(b, −a)</code>. Four corners from two numbers, any angle.</>,
    visual: (t) => {
      const [a, b] = vectors[t % vectors.length];
      const [y, x] = [1, 4];
      const k = sides2(y, x, a, b);
      return (
        <>
          <GridSvg
            g={example3}
            polys={[{ pts: outline2(y, x, a, b), tone: "ok" }]}
            arrows={[{ from: [y, x], to: k[1], color: "rgb(125 211 252)" }, { from: [y, x], to: k[2], color: "rgb(196 181 253)" }]}
          />
          <Readout>
            <span>a = {a}, b = {b}</span>
                        <span className="text-sky-300">({a}, {b})</span>
            <span className="text-violet-300">({b}, {-a})</span>
          </Readout>
        </>
      );
    },
  },
  {
    title: "Every vector from one corner.",
    lines: [7, 10],
    note: <>Now <code className="text-sky-300">squares</code> loops over <code>a</code> and <code>b</code> instead of a size. Vectors that fall off the grid make INDEX error out, and <code>IFERROR(…, 0)</code> quietly counts them as nothing.</>,
    visual: (t) => {
      const shown = Math.min(p2corner.length, t + 1);
      return (
        <>
          <GridSvg g={example3} polys={p2corner.slice(0, shown).map((q, i) => ({ pts: outline2(q.y, q.x, q.a, q.b), tone: i === shown - 1 ? "ok" : "faint" }))} rings={[[1, 4]]} />
          <Readout>
            <span>squares(1, 4) =</span>
            <span className="text-xl font-semibold tabular-nums text-white">{shown}</span>
            <span className="text-white/35">/ {p2corner.length}</span>
          </Readout>
        </>
      );
    },
  },
  {
    title: "From every corner: 196.",
    lines: [11, 13],
    note: <>Same two nested MAPs as part 1. On a full 7 × 7 grid that's 196 squares, which matches the closed form n²(n²−1)/12. A nice way to check the formula is right.</>,
    visual: (t) => {
      const shown = Math.min(p2.length, (t + 1) * 28);
      return (
        <>
          <GridSvg g={example3} polys={p2.slice(0, shown).map((q) => ({ pts: outline2(q.y, q.x, q.a, q.b), tone: "ghost" }))} />
          <Readout>
            <span>SUM =</span>
            <span className="text-2xl font-semibold tabular-nums text-white">{shown}</span>
            <span className="text-white/35">of 196</span><svg viewBox="0 0 24 24" width="18" height="18" aria-hidden><path d="M12 2.5l2.9 6.1 6.6.8-4.9 4.6 1.3 6.6L12 17.3l-5.9 3.3 1.3-6.6-4.9-4.6 6.6-.8z" fill="#ffff66" /></svg>
          </Readout>
        </>
      );
    },
  },
];

/* ---------- page ---------- */

export function Day2026_03(): React.JSX.Element {
  return (
    <div className="editorial min-h-screen overflow-x-clip text-white">
      <header className="fixed inset-x-0 top-0 z-50 flex items-center justify-between border-b border-[var(--line)] bg-black px-5 py-3.5 sm:px-8">
        <a href={import.meta.env.BASE_URL} className="font-display text-xl">TL</a>
        <span className="text-sm text-white/45">aoc / 2026 / 03</span>
      </header>

      {/* intro */}
      <section className="relative flex min-h-[85vh] flex-col items-center justify-center px-5 pt-20 text-center">
        <div className="relative text-white/55">Advent of Code 2026, day 3, solved in Excel 365</div>
        <h1 className="relative mt-6 font-display text-[clamp(3rem,11vw,6rem)]">
          Counting squares.
        </h1>
        {/* TODO(Tomáš): check this summary against the puzzle */}
        <p className="relative mt-8 max-w-xl text-lg text-white/55">
          A grid of dots and hashes. Count every square whose four corners all land on a <code className="font-apl text-white">#</code>. One cell, one formula, no VBA.
        </p>
        <div className="relative mt-8 flex flex-wrap justify-center gap-6 text-white/55">
          <span>Part 1 example: <span className="text-white">5</span></span>
          <span>Part 2 example: <span className="text-white">196</span></span>
        </div>
      </section>

      <FormulaWalkthrough label="part 1" formula={formula1} names={names} steps={steps1} />

      {/* interlude */}
      <section className="mx-auto flex max-w-4xl flex-col items-center gap-10 px-5 py-32 md:flex-row md:gap-16">
        <div className="w-full max-w-[280px] shrink-0">
          <GridSvg g={example1} polys={[...p1.map((q) => ({ pts: outline1(q.x, q.y, q.s), tone: "ghost" as const })), { pts: outline2(sixth.y, sixth.x, sixth.a, sixth.b), tone: "ok" }]} />
        </div>
        <div className="text-center md:text-left">
          <h2 className="mt-4 text-5xl font-display sm:text-6xl">
            Squares can tilt.
          </h2>
          <p className="mt-6 text-lg text-white/55">
            Look again at the part 1 grid. There's a sixth square hiding in it, standing on its corner. The <code className="font-apl">size</code> approach can't see it.
          </p>
        </div>
      </section>

      <FormulaWalkthrough label="part 2" formula={formula2} names={names} steps={steps2} />

      {/* outro */}
      <section className="flex min-h-[60vh] flex-col items-center justify-center gap-6 px-5 pb-24 text-center">
        <h2 className="font-display text-5xl sm:text-6xl">
          Two stars.
        </h2>
        <div className="flex flex-wrap justify-center gap-3">
          <a href="https://github.com/zloutek1/advent-of-code/tree/main/2026/03" className="rounded-[5px] bg-white px-5 py-2.5 font-semibold text-black hover:bg-[var(--accent)]">Workbook on GitHub</a>
          <a href="?aoc=2026-02" className="rounded-[5px] border border-[var(--line)] px-5 py-2.5 text-white/85 hover:border-white/30">Previous: day 2</a>
        </div>
      </section>
    </div>
  );
}
