// PROTOTYPE — throwaway. Write-up: Advent of Code 2026, day 2, solved in Excel 365.
// Formulas are Tomáš's, lightly re-indented. Visuals run a JS port of the same logic,
// which reproduces the workbook's cached answers on the real input (3485 and 6013).
// The real input is NOT shipped here; the page only uses the example strings.
import React from "react";
import "../editorial/editorial.css";
import { FormulaWalkthrough, type Step } from "./FormulaWalkthrough";

/* ---------- data & logic ---------- */

const WHEEL = "roygbv";
const HUE: Record<string, string> = { r: "#f87171", o: "#fb923c", y: "#facc15", g: "#4ade80", b: "#60a5fa", v: "#a78bfa" };
const EXAMPLE = "obbvb";

/** clicks to turn from colour index `pos` forward onto colour `ch` (a full turn if already there) */
const clicks = (pos: number, ch: string) => ((WHEEL.indexOf(ch) - pos + 6) % 6) || 6;
/** cycle(arr, by) = VSTACK(DROP(arr, by), TAKE(arr, by)) on the doubled wheel */
const cycle = (by: number) => { const arr = (WHEEL + WHEEL).split(""); return [...arr.slice(by), ...arr.slice(0, by)]; };

type Play = { ch: string; d: number; sumBefore: number };
function part1(s: string): Play[] {
  let pos = 0, sum = 0;
  return s.split("").map((ch) => { const d = clicks(pos, ch); const p = { ch, d, sumBefore: sum }; sum += d; pos = WHEEL.indexOf(ch); return p; });
}
function part2(s: string): (Play & { options: { ch: string; d: number }[] })[] {
  const bag = s.split("");
  let pos = 0, sum = 0;
  const out = [];
  while (bag.length) {
    const options = [...new Set(bag)].map((ch) => ({ ch, d: clicks(pos, ch) })).sort((a, b) => b.d - a.d);
    const best = options[0];
    bag.splice(bag.indexOf(best.ch), 1);
    out.push({ ch: best.ch, d: best.d, sumBefore: sum, options });
    sum += best.d;
    pos = WHEEL.indexOf(best.ch);
  }
  return out;
}
const run1 = part1(EXAMPLE); // total 16
const run2 = part2(EXAMPLE); // total 25
const total = (r: Play[]) => r.reduce((a, p) => a + p.d, 0);

/* ---------- visuals ---------- */

/** The wheel. `turns` is the cumulative click count, so it always spins forward. */
function Wheel({ turns, size = 220, highlight }: { turns: number; size?: number; highlight?: string }) {
  const r = 100;
  const wedge = (i: number) => {
    const a0 = ((i * 60 - 90 - 30) * Math.PI) / 180, a1 = ((i * 60 - 90 + 30) * Math.PI) / 180;
    return `M0,0 L${r * Math.cos(a0)},${r * Math.sin(a0)} A${r},${r} 0 0 1 ${r * Math.cos(a1)},${r * Math.sin(a1)} Z`;
  };
  return (
    <svg viewBox="-115 -125 230 240" style={{ width: size }} className="overflow-visible">
      <g style={{ transform: `rotate(${-turns * 60}deg)`, transition: "transform 0.8s cubic-bezier(.3,1.4,.5,1)" }}>
        {WHEEL.split("").map((ch, i) => (
          <g key={ch}>
            <path d={wedge(i)} fill={HUE[ch]} fillOpacity={highlight && highlight !== ch ? 0.25 : 0.85} stroke="#000" strokeWidth={3} />
            <text
              x={0} y={-68} textAnchor="middle" dominantBaseline="middle" fontSize={22} fontWeight={700} fill="#000"
              fontFamily="JuliaMono, monospace" transform={`rotate(${i * 60})`}
            >{ch}</text>
          </g>
        ))}
        <circle r={30} fill="#000" />
      </g>
      <path d="M-10,-122 L10,-122 L0,-102 Z" fill="white" />
      <text y={6} textAnchor="middle" fontSize={20} fontWeight={600} fill="white" fontFamily="Inter Tight Variable, sans-serif">{turns}</text>
    </svg>
  );
}

function Chip({ ch, dim, active, crossed, sub }: { ch: string; dim?: boolean; active?: boolean; crossed?: boolean; sub?: React.ReactNode }) {
  return (
    <div className="flex flex-col items-center gap-1">
      <span
        className={`font-apl relative flex h-9 w-9 items-center justify-center rounded-lg text-sm font-bold text-[#000] transition-all duration-500 ${active ? "scale-110 ring-2 ring-white" : ""}`}
        style={{ background: HUE[ch], opacity: dim ? 0.2 : 1 }}
      >
        {ch}
        {crossed && <span className="absolute inset-0 flex items-center justify-center text-2xl text-white/90">×</span>}
      </span>
      {sub !== undefined && <span className="font-apl h-4 text-[11px] tabular-nums text-white/60">{sub}</span>}
    </div>
  );
}

function Column({ cells, split }: { cells: string[]; split?: number }) {
  return (
    <div className="flex flex-col gap-0.5">
      {cells.map((ch, i) => (
        <div key={i} className="flex items-center gap-2">
          <span className="font-apl w-5 text-right text-[9px] text-white/25">{i + 1}</span>
          <span
            className="font-apl flex h-[18px] w-10 items-center justify-center rounded text-[10px] font-bold text-[#000] transition-all duration-500"
            style={{ background: HUE[ch], opacity: split !== undefined && i >= cells.length - split ? 0.35 : 0.9 }}
          >{ch}</span>
        </div>
      ))}
    </div>
  );
}

function Readout({ children }: { children: React.ReactNode }) {
  return <div className="font-apl mt-4 flex flex-wrap items-center justify-center gap-2 text-[11px] text-white/60 sm:text-xs">{children}</div>;
}

/* ---------- formulas ---------- */

const formula1 = `H2  =TRANSPOSE(REGEXEXTRACT("roygbvroygbv", ".", 1))
J2  =REGEXEXTRACT(input[Column1], ".", 1)
J3  =LET(cycle, LAMBDA(arr, by, VSTACK(DROP(arr, by), TAKE(arr, by))),
         MATCH(J2, cycle(ANCHORARRAY($H2), MOD(SUM($I3:I3), 6) + 1), 0)
    )
B2  =SUM(J3:ALX3)`;

const formula2 = `J2  =LET(queue, REDUCE(ANCHORARRAY($J3), $I2:I2, LAMBDA(acc, item,
             FILTER(acc, SEQUENCE(, COLUMNS(acc)) <> IFNA(XMATCH(item, acc), 0), ""))),
         letters, UNIQUE(queue),
         distance, MATCH(letters, ANCHORARRAY(J6), 0),
         INDEX(ANCHORARRAY(J6), MAX(distance))
    )
J4  =MATCH(J2, ANCHORARRAY(J6), 0)
J6  =LET(cycle, LAMBDA(arr, by, VSTACK(DROP(arr, by), TAKE(arr, by))),
         cycle(ANCHORARRAY($H3), MOD(SUM($I4:I4), 6) + 1)
    )
B3  =SUM(J4:ALX4)`;

const names = ["cycle", "arr", "by", "queue", "acc", "item", "letters", "distance"];

/* ---------- steps ---------- */

const steps1: Step[] = [
  {
    title: "The wheel, written down twice.",
    lines: [1, 1],
    note: <>Column H spills <code className="text-sky-300">roygbv</code> two laps long. However the wheel is rotated, a full lap is still in there for MATCH to find.</>,
    visual: () => (
      <div className="flex items-center justify-center gap-8">
        <Wheel turns={0} size={180} />
        <Column cells={(WHEEL + WHEEL).split("")} />
      </div>
    ),
  },
  {
    title: "One letter per column.",
    lines: [2, 2],
    note: <>The input is split across row 2, one colour per column: 1,003 columns for the real input. That's the trick of this sheet: <em>the spreadsheet is the loop</em>.</>,
    visual: () => (
      <>
        <div className="flex justify-center gap-2">
          {EXAMPLE.split("").map((ch, i) => <Chip key={i} ch={ch} sub={"JKLMN"[i]} />)}
        </div>
        <Readout>The example input: {EXAMPLE}</Readout>
      </>
    ),
  },
  {
    title: "Rotate by drop and re-stack.",
    lines: [3, 3],
    note: <><code className="text-sky-300">cycle</code> drops the first <code>by</code> cells and stacks them back on the bottom. Turning the wheel by one notch is just moving the top of the column to the end.</>,
    visual: (t) => {
      const by = (t % 6) + 1;
      return (
        <div className="flex items-center justify-center gap-8">
          <Wheel turns={by - 1} size={170} />
          <div>
            <Column cells={cycle(by)} split={by} />
            <div className="font-apl mt-2 text-center text-[11px] text-white/60">cycle(wheel, <span className="text-sky-300">{by}</span>)</div>
          </div>
        </div>
      );
    },
  },
  {
    title: "The sum so far is the position.",
    lines: [4, 5],
    note: <>Each column asks: where is the pointer now? It's simply the sum of every click before me, mod 6. Rotate one past it and MATCH the letter. The position in the column <em>is</em> the number of clicks.</>,
    visual: (t) => {
      const i = Math.min(run1.length, t % (run1.length + 2));
      const turns = run1.slice(0, i).reduce((a, p) => a + p.d, 0);
      return (
        <>
          <div className="flex justify-center"><Wheel turns={turns} size={190} highlight={i > 0 ? run1[i - 1].ch : undefined} /></div>
          <div className="mt-4 flex justify-center gap-2">
            {run1.map((p, k) => <Chip key={k} ch={p.ch} dim={k >= i} active={k === i - 1} sub={k < i ? `+${p.d}` : ""} />)}
          </div>
        </>
      );
    },
  },
  {
    title: "Add up the clicks.",
    lines: [6, 6],
    note: <>One SUM across the row. No REDUCE, no recursion: 1,003 columns, each depending on the one before. Excel recalculates it all in the blink of an eye.</>,
    visual: () => (
      <>
        <div className="flex justify-center gap-2">
          {run1.map((p, k) => <Chip key={k} ch={p.ch} sub={p.d} />)}
        </div>
        <Readout>
          <span>SUM =</span>
          <span className="text-2xl font-semibold tabular-nums text-white">{total(run1)}</span>
          <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden><path d="M12 2.5l2.9 6.1 6.6.8-4.9 4.6 1.3 6.6L12 17.3l-5.9 3.3 1.3-6.6-4.9-4.6 6.6-.8z" fill="#ffff66" /></svg>
        </Readout>
      </>
    ),
  },
];

const steps2: Step[] = [
  {
    title: "What's left in the bag?",
    lines: [1, 2],
    note: <>Now the order is ours to choose. <code className="text-sky-300">queue</code> starts as the whole input and REDUCE removes every letter already played, one occurrence each. XMATCH finds the first copy; FILTER drops just that index.</>,
    visual: (t) => {
      const played = Math.min(run2.length, t % (run2.length + 2));
      const used = new Map<number, boolean>();
      const letters = EXAMPLE.split("");
      run2.slice(0, played).forEach((p) => { const idx = letters.findIndex((c, k) => c === p.ch && !used.get(k)); used.set(idx, true); });
      return (
        <>
          <div className="flex justify-center gap-2">{letters.map((ch, k) => <Chip key={k} ch={ch} crossed={used.get(k)} dim={used.get(k)} />)}</div>
          <Readout>played: {run2.slice(0, played).map((p) => p.ch).join(" ") || "nothing yet"}</Readout>
        </>
      );
    },
  },
  {
    title: "Play the farthest colour.",
    lines: [3, 6],
    note: <>For every distinct letter left, MATCH it in the rotated wheel to get its distance, and play the MAX. Same colour again means a full turn, 6 clicks, so duplicates always win.</>,
    visual: (t) => {
      const k = t % run2.length;
      const p = run2[k];
      return (
        <>
          <div className="flex justify-center"><Wheel turns={p.sumBefore} size={180} /></div>
          <div className="mt-4 flex justify-center gap-3">
            {p.options.map((o) => <Chip key={o.ch} ch={o.ch} active={o.ch === p.ch} dim={o.ch !== p.ch} sub={o.d} />)}
          </div>
          <Readout>step {k + 1}: play <span style={{ color: HUE[p.ch] }}>{p.ch}</span> for {p.d}</Readout>
        </>
      );
    },
  },
  {
    title: "Greedy wins: 25 vs 16.",
    lines: [7, 11],
    note: <>J6 rotates the wheel exactly like part 1 and J4 reads off the clicks. Same input, smarter order: the example goes from 16 to 25.</>,
    visual: () => {
      const a = total(run1), b = total(run2);
      return (
        <div className="space-y-4">
          {[["in order", run1, a], ["greedy", run2, b]].map(([label, r, n]) => (
            <div key={label as string}>
              <div className="font-apl mb-1.5 flex justify-between text-[11px] text-white/50"><span>{label as string}</span><span className="text-white">{n as number}</span></div>
              <div className="flex h-7 gap-0.5 overflow-hidden rounded-md">
                {(r as Play[]).map((p, k) => (
                  <div key={k} className="font-apl flex items-center justify-center text-[10px] font-bold text-[#000]" style={{ background: HUE[p.ch], width: `${(p.d / 31) * 100}%` }}>{p.d}</div>
                ))}
              </div>
            </div>
          ))}
        </div>
      );
    },
  },
];

/* ---------- page ---------- */

export function Day2026_02(): React.JSX.Element {
  return (
    <div className="editorial min-h-screen overflow-x-clip text-white">
      <header className="fixed inset-x-0 top-0 z-50 flex items-center justify-between border-b border-[var(--line)] bg-black px-5 py-3.5 sm:px-8">
        <a href={import.meta.env.BASE_URL} className="font-display text-xl">TL</a>
        <span className="text-sm text-white/45">aoc / 2026 / 02</span>
      </header>

      <section className="relative flex min-h-[90vh] flex-col items-center justify-center px-5 pt-20 text-center">
        <div className="relative text-white/55">Advent of Code 2026, day 2, solved in Excel 365</div>
        <h1 className="relative mt-6 font-display text-[clamp(3rem,11vw,6rem)]">
          Spin the wheel.
        </h1>
        {/* TODO(Tomáš): check this summary against the puzzle */}
        <p className="relative mt-8 max-w-xl text-lg text-white/55">
          A six-colour wheel and a long string of colours. Turn the wheel forward to each colour in turn and count the clicks. Then: what if you could choose the order?
        </p>
        <div className="relative mt-10"><Wheel turns={0} size={150} /></div>
      </section>

      <FormulaWalkthrough label="part 1" formula={formula1} names={names} steps={steps1} />

      <section className="mx-auto max-w-3xl px-5 py-32 text-center">
        <h2 className="mt-4 text-5xl font-display sm:text-6xl">
          Any order you like.
        </h2>
        <p className="mt-6 text-lg text-white/55">Same wheel, same clicks, but now you pick which colour to play next. Maximise the spin.</p>
      </section>

      <FormulaWalkthrough label="part 2" formula={formula2} names={names} steps={steps2} />

      <section className="flex min-h-[60vh] flex-col items-center justify-center gap-6 px-5 pb-24 text-center">
        <h2 className="font-display text-5xl sm:text-6xl">
          Two stars.
        </h2>
        <div className="flex flex-wrap justify-center gap-3">
          <a href="https://github.com/zloutek1/advent-of-code/tree/main/2026/02" className="rounded-[5px] bg-white px-5 py-2.5 font-semibold text-black hover:bg-[var(--accent)]">Workbook on GitHub</a>
          <a href="?aoc=2026-03" className="rounded-[5px] border border-[var(--line)] px-5 py-2.5 text-white/85 hover:border-white/30">Next: day 3</a>
        </div>
      </section>
    </div>
  );
}
