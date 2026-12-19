// PROTOTYPE — throwaway. New sections for the dark editorial page (variant D):
// work (InQool + NetSuite), code showcase, Advent of Code, game switcher, project tiles.
import React, { useState } from "react";
import { motion } from "motion/react";
import { highlightExcel } from "../aoc/FormulaWalkthrough";



/* ---------- tiny highlighters ---------- */

function highlightWords(code: string, rules: [RegExp, string][]) {
  return code.split("\n").map((line, li) => {
    const out: React.ReactNode[] = [];
    let rest = line;
    let key = 0;
    while (rest.length) {
      let best: { i: number; len: number; cls: string } | null = null;
      for (const [re, cls] of rules) {
        const m = new RegExp(re.source, re.flags.replace("g", "")).exec(rest);
        if (m && (best === null || m.index < best.i)) best = { i: m.index, len: m[0].length || 1, cls };
      }
      if (!best) { out.push(<span key={key++}>{rest}</span>); break; }
      if (best.i > 0) out.push(<span key={key++}>{rest.slice(0, best.i)}</span>);
      out.push(<span key={key++} className={best.cls}>{rest.slice(best.i, best.i + best.len)}</span>);
      rest = rest.slice(best.i + best.len);
    }
    return <div key={li}>{out}{"\u200b"}</div>;
  });
}

const agdaRules: [RegExp, string][] = [
  [/\{-.*?-\}|--.*$/, "text-white/35"],
  [/\b(data|where|Set|with|module|open|import)\b/, "text-violet-300"],
  [/\b[a-z][A-Za-z]*(?=\s*:)/, "text-sky-300"],
  [/[→∸≡×ℕ]/, "text-amber-200"],
  [/\b\d+\b/, "text-amber-200"],
];
const mcRules: [RegExp, string][] = [
  [/#.*$/, "text-white/35"],
  [/\b(execute|scoreboard|run|function|tag|kill|data)\b/, "text-violet-300"],
  [/@[aesp](\[[^\]]*\])?/, "text-amber-200"],
  [/~-?\d*/, "text-emerald-300"],
  [/\b(positioned|as|at|if|score|players|operation|set|add)\b/, "text-sky-300"],
];

function CodeCard({ title, sub, href, children }: { title: string; sub: string; href?: string; children: React.ReactNode }) {
  return (
    <motion.figure className="flex min-w-0 flex-col overflow-hidden rounded-lg bg-[var(--surface)] ring-1 ring-white/[0.08]">
      <figcaption className="flex items-baseline justify-between gap-4 border-b border-white/[0.06] px-5 py-3">
        <span className="text-sm text-white/80">{title}</span>
        <span className="text-xs text-white/40">{sub}</span>
      </figcaption>
      <pre className="font-apl flex-1 overflow-x-auto p-5 text-[12px] leading-[1.75] text-white/80">{children}</pre>
      {href && (
        <a href={href} className="prose-link border-t border-white/[0.06] px-5 py-3 text-sm text-white/60 transition-colors hover:bg-white/[0.03] hover:text-white">
          <span>Source on GitHub</span>
        </a>
      )}
    </motion.figure>
  );
}

/* ---------- work ---------- */

const employers = [
  {
    name: "Oracle NetSuite",
    logo: "/images/NetSuite.jpg",
    years: "2025 — now",
    role: "Engineer",
    blurb: "Project management inside the NetSuite ERP: projects, resource planning and time allocation for X customer companies.", // TODO(Tomáš): real number / framing
    projects: [
      { name: "Project management", what: "Planning, resourcing and time tracking for customers running their projects in NetSuite.", stat: "X customers" },
    ],
  },
  {
    name: "InQool",
    logo: "/images/InQool.jpg",
    years: "2021 — 2025",
    role: "Intern, then backend developer",
    blurb: "Four years in a Brno software studio, from intern to backend developer on long-running client systems.",
    projects: [
      { name: "Balíkovna", what: "Backend of the parcel-tracking app: every parcel state change flows through Kafka.", stat: "30k+ parcels / mo" },
      { name: "ZSD ERP", what: "In-house ERP for ZSD to track its projects and resources.", stat: "ERP" },
      { name: "Construction diary", what: "Multi-tenant platform with LDAP sync and qualified electronic signatures.", stat: "e-sign" },
    ],
  },
];

export function WorkSection() {
  return (
    <div className="mx-auto mt-20 max-w-5xl space-y-4">
      {employers.map((e) => (
        <motion.article key={e.name}
          className="grid gap-8 rounded-lg bg-[var(--surface)] p-6 ring-1 ring-white/[0.08] sm:p-8 md:grid-cols-[220px_1fr]">
          <div>
            <img src={e.logo} alt={`${e.name} logo`} className="h-12 w-12 object-contain opacity-90 mix-blend-screen invert grayscale" />
            <h3 className="mt-5 text-2xl font-medium tracking-tight">{e.name}</h3>
            <div className="mt-1 text-sm tabular-nums text-white/45">{e.years}</div>
            <div className="mt-1 text-sm text-white/55">{e.role}</div>
          </div>
          <div>
            <p className="text-white/60">{e.blurb}</p>
            <ul className="mt-6 divide-y divide-white/[0.06] border-t border-white/[0.06]">
              {e.projects.map((p) => (
                <li key={p.name} className="grid grid-cols-1 gap-1 py-4 sm:grid-cols-[1fr_auto] sm:gap-6">
                  <div>
                    <div className="font-medium text-white">{p.name}</div>
                    <div className="text-sm text-white/50">{p.what}</div>
                  </div>
                  <div className="self-center text-sm tabular-nums text-[var(--accent)] sm:text-right">{p.stat}</div>
                </li>
              ))}
            </ul>
          </div>
        </motion.article>
      ))}
    </div>
  );
}

/* ---------- code showcase (under the APL walkthrough) ---------- */

const excelDay3 = `=LET(grid, example1[],
     sides, LAMBDA(x, y, size, VSTACK(
         INDEX(grid, x, y),
         INDEX(grid, x+size, y),
         INDEX(grid, x, y+size),
         INDEX(grid, x+size, y+size))),
     …`;

const agdaDay13 = `data Action : Set where
    foldup   : ℕ → Action
    foldleft : ℕ → Action

foldAlong : Action → Point → Point
foldAlong (foldup y)   (x1 , y1) = (x1 , 2 * y ∸ y1)
foldAlong (foldleft x) (x1 , y1) = (2 * x ∸ x1 , y1)`;

export function CodeShowcase() {
  return (
    <div className="mx-auto grid max-w-5xl gap-4 px-5 pb-32 md:grid-cols-2">
      <CodeCard title="Excel 365" sub="Advent of Code 2026, day 3" href="https://github.com/zloutek1/advent-of-code/tree/main/2026/03">
        {excelDay3.split("\n").map((l, i) => <div key={i}>{highlightExcel(l, ["grid", "sides", "x", "y", "size"])}{"\u200b"}</div>)}
      </CodeCard>
      <CodeCard title="Agda" sub="Advent of Code 2021, day 13" href="https://github.com/zloutek1/advent-of-code/tree/main/2021/13-agda">
        {highlightWords(agdaDay13, agdaRules)}
      </CodeCard>
    </div>
  );
}

/* ---------- advent of code ---------- */

const years = [
  { year: "2021", theme: "A different language every day", detail: "23 languages, from Pascal to Agda to a Minecraft datapack" },
  { year: "2022", theme: "APL", detail: "every day in glyphs" },
  { year: "2023", theme: "Excel 365", detail: "one formula per part, LAMBDA everything" },
  { year: "2024", theme: "Excel 365", detail: "again, because it worked" },
  { year: "2026", theme: "Excel 365", detail: "with write-ups" },
];

function MiniWheel() {
  const c = ["#f87171", "#fb923c", "#facc15", "#4ade80", "#60a5fa", "#a78bfa"];
  return (
    <svg viewBox="-50 -50 100 100" className="h-24 w-24 transition-transform duration-700 group-hover:rotate-[120deg]">
      {c.map((col, i) => {
        const a0 = ((i * 60 - 120) * Math.PI) / 180, a1 = ((i * 60 - 60) * Math.PI) / 180;
        return <path key={i} d={`M0,0 L${46 * Math.cos(a0)},${46 * Math.sin(a0)} A46,46 0 0 1 ${46 * Math.cos(a1)},${46 * Math.sin(a1)} Z`} fill={col} fillOpacity={0.85} stroke="#0e0e0e" strokeWidth={2} />;
      })}
      <circle r={14} fill="#0e0e0e" />
    </svg>
  );
}
function MiniGrid() {
  const g = ["#.#.#", ".....", "#.#.#", ".....", "#.#.#"];
  return (
    <svg viewBox="0 0 100 100" className="h-24 w-24">
      {g.flatMap((row, r) => row.split("").map((ch, c) =>
        ch === "#" ? <rect key={`${r}${c}`} x={c * 20 + 5} y={r * 20 + 5} width={10} height={10} rx={2} fill="rgba(255,255,255,.85)" />
          : <circle key={`${r}${c}`} cx={c * 20 + 10} cy={r * 20 + 10} r={1.5} fill="rgba(255,255,255,.2)" />))}
      <polygon points="50,10 90,50 50,90 10,50" fill="none" stroke="rgb(125 211 252)" strokeWidth={2} className="opacity-0 transition-opacity duration-500 group-hover:opacity-100" />
      <rect x={10} y={10} width={40} height={40} fill="none" stroke="rgb(125 211 252)" strokeWidth={2} className="transition-opacity duration-500 group-hover:opacity-0" />
    </svg>
  );
}

const writeups = [
  { href: "?aoc=2026-02", day: "day 2", title: "Spin the wheel", what: "The spreadsheet is the loop: 1,003 columns, each reading the ones before it.", art: <MiniWheel /> },
  { href: "?aoc=2026-03", day: "day 3", title: "Counting squares", what: "Corners as vectors, tilted squares, and a sixth square hiding in the example.", art: <MiniGrid /> },
];

/** AoC star, drawn (no emoji). Colour is Advent of Code's own. */
export function Star({ filled = true, size = 14 }: { filled?: boolean; size?: number }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} aria-hidden>
      <path d="M12 2.5l2.9 6.1 6.6.8-4.9 4.6 1.3 6.6L12 17.3l-5.9 3.3 1.3-6.6-4.9-4.6 6.6-.8z"
        fill={filled ? "#ffff66" : "none"} stroke={filled ? "#ffff66" : "rgba(255,255,255,.25)"} strokeWidth={1.4} strokeLinejoin="round" />
    </svg>
  );
}

// 2026 has 12 days. Days 1-6 solved in Excel; 2 and 3 have write-ups. TODO(Tomáš): confirm star counts.
const days2026 = Array.from({ length: 12 }, (_, i) => ({
  day: i + 1,
  stars: i < 6 ? 2 : 0,
  href: i === 1 ? "?aoc=2026-02" : i === 2 ? "?aoc=2026-03" : undefined,
}));

function StarGrid() {
  return (
    <div className="mt-12">
      <div className="flex items-baseline justify-between">
        <h3 className="text-xl font-semibold" style={{ fontStretch: "110%" }}>2026</h3>
        <span className="text-sm text-white/45">{days2026.reduce((a, d) => a + d.stars, 0)} of 24 stars, in Excel</span>
      </div>
      <div className="mt-4 grid grid-cols-6 gap-1.5 sm:grid-cols-12">
        {days2026.map((d) => {
          const inner = (
            <>
              <span className="text-sm tabular-nums text-white/70">{d.day}</span>
              <span className="flex gap-0.5"><Star filled={d.stars >= 1} size={12} /><Star filled={d.stars >= 2} size={12} /></span>
            </>
          );
          const cls = "flex aspect-square flex-col items-center justify-center gap-1.5 rounded-md ring-1";
          return d.href ? (
            <a key={d.day} href={d.href} className={`${cls} bg-white/[0.06] ring-[#ffff66]/40 hover:bg-white/[0.1]`} title={`Day ${d.day} write-up`}>{inner}</a>
          ) : (
            <div key={d.day} className={`${cls} ring-[var(--line)] ${d.stars ? "" : "opacity-50"}`}>{inner}</div>
          );
        })}
      </div>
      <p className="mt-3 text-sm text-white/40">Outlined days have a write-up.</p>
    </div>
  );
}

export function AocSection() {
  return (
    <div className="mx-auto mt-20 max-w-5xl">
      <div className="grid gap-4 sm:grid-cols-2">
        {writeups.map((w) => (
          <motion.a key={w.href} href={w.href}
            className="group flex items-center gap-6 rounded-lg bg-[var(--surface)] p-6 ring-1 ring-white/[0.08] transition-colors hover:ring-white/25">
            <div className="shrink-0">{w.art}</div>
            <div className="min-w-0">
              <div className="text-sm text-white/45">Advent of Code 2026, {w.day}</div>
              <div className="mt-1 text-2xl font-medium tracking-tight">{w.title}</div>
              <div className="mt-2 text-sm text-white/50">{w.what}</div>
            </div>
          </motion.a>
        ))}
      </div>
      <StarGrid />
      <motion.ol className="mt-12 divide-y divide-white/[0.06] border-y border-white/[0.06]">
        {years.map((y) => (
          <li key={y.year} className="grid grid-cols-[4.5rem_1fr] items-baseline gap-4 py-4 sm:grid-cols-[6rem_16rem_1fr]">
            <span className="text-sm tabular-nums text-white/45">{y.year}</span>
            <span className="text-lg text-white">{y.theme}</span>
            <span className="col-start-2 text-sm text-white/45 sm:col-start-3">{y.detail}</span>
          </li>
        ))}
      </motion.ol>
      <a href="https://github.com/zloutek1/advent-of-code" className="prose-link mt-6 inline-block text-sm text-white/60 hover:text-white">All solutions on GitHub</a>
    </div>
  );
}

/* ---------- game switcher ---------- */

type Game = {
  key: string; name: string; tint: string; emblem: React.ReactNode;
  headline: string; what: string; code?: { title: string; body: React.ReactNode }; href?: string;
};

const Emblem = ({ children, tint }: { children: React.ReactNode; tint: string }) => (
  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-sm font-bold ring-2" style={{ color: tint, background: `${tint}1f`, boxShadow: `inset 0 0 0 2px ${tint}55` }}>{children}</span>
);

const games: Game[] = [
  {
    key: "wow", name: "WoW Forever", tint: "#e5b45a", emblem: "WF",
    headline: "Addons for a game I keep coming back to.",
    what: "TODO(Tomáš): which addons, what they fix, and the moment you decided to write your own.",
  },
  {
    key: "mc", name: "Minecraft", tint: "#5fbf4a", emblem: "MC",
    headline: "Advent of Code 2021, day 9, as a datapack.",
    what: "The puzzle input becomes a grid of armor stands; scoreboards compare every stand with its four neighbours to find the low points.",
    code: { title: "part1/is_low.mcfunction", body: highlightWords(`# override value if lower
execute positioned ~1 ~ ~ run scoreboard players operation lowest vars < @e[tag=input, distance=0] values
execute positioned ~-1 ~ ~ run scoreboard players operation lowest vars < @e[tag=input, distance=0] values

# mark as lowest if lower then all neigbors
execute if score @s values < lowest vars run tag @s add lowest`, mcRules) },
    href: "https://github.com/zloutek1/advent-of-code/tree/main/2021/09-minecraft",
  },
  {
    key: "mcd", name: "Minecraft Dungeons", tint: "#c08a5a", emblem: "MD",
    headline: "Reverse-engineering the level format.",
    what: "Documentation and examples for the level and tile formats in Minecraft Dungeons, for anyone building custom levels.",
    href: "https://github.com/zloutek1/Dungeons-Level-Format",
  },
  {
    key: "screeps", name: "Screeps", tint: "#7aa7ff", emblem: "S",
    headline: "An MMO where you play by writing code.",
    what: "A colony that runs itself: TypeScript controlling every creep, around the clock.", // TODO(Tomáš): confirm framing
    href: "https://github.com/zloutek1/screeps",
  },
];

export function GameSwitcher() {
  const [active, setActive] = useState(games[1].key);
  const g = games.find((x) => x.key === active)!;
  return (
    <div className="mx-auto mt-20 max-w-5xl">
      <div className="hide-scrollbar flex gap-2 overflow-x-auto border-b border-white/[0.08] sm:justify-center sm:gap-6">
        {games.map((x) => {
          const on = x.key === active;
          return (
            <button key={x.key} onClick={() => setActive(x.key)}
              className={`relative flex shrink-0 items-center gap-3 px-3 pb-4 pt-2 transition-colors ${on ? "text-white" : "text-white/40 hover:text-white/70"}`}>
              <span className={on ? "" : "opacity-60 grayscale"}><Emblem tint={x.tint}>{x.emblem}</Emblem></span>
              <span className="text-lg font-semibold">{x.name}</span>
              {on && (
                <>
                  <motion.span layoutId="game-underline" className="absolute inset-x-2 -bottom-px h-[3px] rounded-sm" style={{ background: x.tint }} />
                </>
              )}
            </button>
          );
        })}
      </div>

      <motion.div key={g.key} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45 }}
        className="relative mt-8 overflow-hidden rounded-lg ring-1 ring-white/[0.08]">
        {/* key-art placeholder: swap for a real screenshot */}
        <div className="absolute inset-0" style={{ background: `radial-gradient(ellipse 80% 90% at 85% 10%, ${g.tint}40, transparent 60%), linear-gradient(180deg, #0e0e0e, #07090d)` }} />
        <div className="absolute inset-0 opacity-[0.06]" style={{ backgroundImage: "linear-gradient(rgba(255,255,255,1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,1) 1px, transparent 1px)", backgroundSize: "32px 32px" }} />
        <div className="relative grid gap-8 p-6 sm:p-10 md:grid-cols-[1fr_1.1fr] md:items-center">
          <div>
            <div className="flex items-center gap-3"><Emblem tint={g.tint}>{g.emblem}</Emblem><span className="text-white/60">{g.name}</span></div>
            <h3 className="mt-6 text-3xl font-medium leading-tight tracking-tight sm:text-4xl">{g.headline}</h3>
            <p className="mt-4 text-white/55">{g.what}</p>
            {g.href && <a href={g.href} className="mt-6 inline-flex rounded-[5px] bg-white px-4 py-2 text-sm font-semibold text-black hover:bg-[var(--accent)]">View on GitHub</a>}
          </div>
          {g.code ? (
            <div className="min-w-0 overflow-hidden rounded-lg bg-black/50 ring-1 ring-white/[0.08] backdrop-blur">
              <div className="font-apl border-b border-white/[0.06] px-4 py-2 text-[11px] text-white/40">{g.code.title}</div>
              <pre className="font-apl overflow-x-auto p-4 text-[11px] leading-[1.75] text-white/80">{g.code.body}</pre>
            </div>
          ) : (
            <div className="flex aspect-video items-center justify-center rounded-lg border border-dashed border-white/15 text-sm text-white/30">screenshot goes here</div>
          )}
        </div>
      </motion.div>
    </div>
  );
}

/* ---------- project tiles ---------- */

const tiles = [
  { name: "advent-of-code", what: "Five years of Advent of Code, a new constraint every year.", lang: "APL, Excel and 23 more languages", glyph: "⍟", span: "sm:col-span-2" },
  { name: "nixos", what: "One declarative config for every machine I own.", lang: "Nix", glyph: "λ", span: "" },
  { name: "MasarykBOT", what: "Discord bot for the Faculty of Informatics community at Masaryk University.", lang: "Python", glyph: "@", span: "" },
  { name: "problems_tryapl", what: "Working through the TryAPL problem set.", lang: "APL", glyph: "⍳", span: "" },
  { name: "aoc2021-excel", what: "The first Excel attempt, from before LAMBDA was everywhere.", lang: "Excel", glyph: "fx", span: "" },
  { name: "screeps", what: "A self-running colony in the programming MMO.", lang: "TypeScript", glyph: "◎", span: "" },
  { name: "Dungeons-Level-Format", what: "Docs for Minecraft Dungeons' level and tile formats.", lang: "Docs", glyph: "▦", span: "" },
  { name: "homelab", what: "The boxes under my desk, and the scripts that run them.", lang: "Shell", glyph: "▣", span: "" },
];

export function ProjectTiles() {
  return (
    <div className="mx-auto mt-16 grid max-w-5xl gap-3 sm:grid-cols-3">
      {tiles.map((p) => (
        <motion.a key={p.name} href={`https://github.com/zloutek1/${p.name}`}
          className={`group relative flex min-h-[180px] flex-col justify-between overflow-hidden rounded-lg bg-[var(--surface)] p-5 ring-1 ring-white/[0.08] hover:ring-white/25 ${p.span}`}>
          <div className="text-sm text-white/40">{p.lang}</div>
          <div>
            <div className="text-xl font-medium tracking-tight">{p.name}</div>
            <div className="mt-1 text-sm text-white/50">{p.what}</div>
          </div>
        </motion.a>
      ))}
    </div>
  );
}
