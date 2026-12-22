// PROTOTYPE. The small living thing behind each door.
import { AnimatePresence, motion } from "motion/react";
import { findSquares, useTick } from "./logic";

/* ---------- Excel: a cursor edits cells, the count recalculates ---------- */

const START = ["#.#.#", ".....", "#.#.#", ".....", "#.#.#"];
const EDITS = [[1, 1], [1, 3], [3, 1], [3, 3], [0, 2], [2, 2], [3, 3], [0, 2], [1, 1], [2, 2], [1, 3], [3, 1]]; // each cell twice, so it loops

export function ExcelArt() {
  const t = useTick(2200) % EDITS.length;
  const g = START.map((r) => [...r].map((c) => c === "#"));
  EDITS.slice(0, t).forEach(([r, c]) => { g[r][c] = !g[r][c]; });
  const squares = findSquares(g);
  const [cr, cc] = EDITS[t];
  return (
    <svg viewBox="0 0 330 300" className="h-full w-full" aria-hidden>
      {"ABCDE".split("").map((l, i) => <text key={l} x={60 + i * 50} y={18} textAnchor="middle" className="art-head">{l}</text>)}
      {[1, 2, 3, 4, 5].map((n, i) => <text key={n} x={18} y={60 + i * 50} textAnchor="middle" className="art-head">{n}</text>)}
      {g.flatMap((row, r) => row.map((on, c) => (
        <g key={`${r}${c}`}>
          <rect x={35 + c * 50} y={30 + r * 50} width={50} height={50} fill={on ? "#fff" : "transparent"} stroke="rgba(255,255,255,.4)" style={{ transition: "fill .25s" }} />
          {on && <text x={60 + c * 50} y={63 + r * 50} textAnchor="middle" fontSize={22} fontWeight={700} fill="#24573f">#</text>}
        </g>
      )))}
      {squares.map((s) => (
        <polygon key={s.id} className="draw" pathLength={1} points={s.pts.map(([r, c]) => `${60 + c * 50},${55 + r * 50}`).join(" ")}
          fill="none" stroke={s.tilted ? "#e6cb78" : "#a9dcbd"} strokeWidth={2.5} strokeLinejoin="round" />
      ))}
      <rect x={0} y={0} width={50} height={50} fill="none" stroke="#fff" strokeWidth={5} style={{ transform: `translate(${35 + cc * 50}px, ${30 + cr * 50}px)`, transition: "transform .4s cubic-bezier(.16,1,.3,1)" }} />
    </svg>
  );
}

/* ---------- Languages: one glyph rolls into the next ---------- */

const GLYPHS = [
  { g: "⌽", name: "APL" }, { g: "∀", name: "Agda" }, { g: "[-]", name: "Brainfuck" },
  { g: "$_", name: "Perl" }, { g: "PIC", name: "COBOL" }, { g: " ", name: "Whitespace" },
];

export function LanguagesArt() {
  const { g, name } = GLYPHS[useTick(3400) % GLYPHS.length];
  return (
    <div className="glyph-art" aria-hidden>
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.div key={name} className="glyph" initial={{ y: "70%", opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: "-70%", opacity: 0 }}
          transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}>
          <span className={`font-apl glyph-${[...g].length}`}>{g}</span>
          <span className="glyph-name">{name}</span>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

/* ---------- Games: a block landscape with waves running through it ---------- */

const N = 7, W = 26, H = 15;
export function GamesArt() {
  const blocks = [];
  for (let r = 0; r < N; r++)
    for (let c = 0; c < N; c++) {
      const h = 1.6 + Math.sin(r * 0.9) + Math.cos(c * 0.8 + r * 0.3);
      const water = h < 0.8;
      blocks.push({ key: `${r}${c}`, x: (c - r) * W, y: (c + r) * H - (water ? 12 : h * 17), water, delay: (r + c) * -0.28 });
    }
  return (
    <svg viewBox="-195 -75 390 330" className="h-full w-full" aria-hidden>
      {blocks.map((b) => (
        <g key={b.key} transform={`translate(${b.x} ${b.y})`}>
          <g className="block-wave" style={{ animationDelay: `${b.delay}s` }}>
            <path d={`M0,${-H} L${W},0 L0,${H} L${-W},0 Z`} fill={b.water ? "#6f9fc4" : "#93b877"} />
            <path d={`M${-W},0 L0,${H} V${H + 46} L${-W},46 Z`} fill={b.water ? "#5684a8" : "#94755c"} />
            <path d={`M${W},0 L0,${H} V${H + 46} L${W},46 Z`} fill={b.water ? "#466f90" : "#7a5f4a"} />
            {!b.water && <path d={`M${-W},0 L0,${H} L${W},0 V9 L0,${H + 9} L${-W},9 Z`} fill="#77a05c" />}
          </g>
        </g>
      ))}
    </svg>
  );
}

/* ---------- Work: parcels on three lanes ---------- */

export function WorkArt() {
  return (
    <svg viewBox="0 0 600 210" preserveAspectRatio="xMidYMid slice" className="h-full w-full" aria-hidden>
      {[0, 1, 2].map((lane) => (
        <g key={lane} transform={`translate(0 ${40 + lane * 65})`}>
          <line x1={0} x2={600} y1={21} y2={21} stroke="#4a2214" strokeWidth={3} />
          {[0, 1, 2, 3].map((i) => (
            <g key={i} className="parcel" style={{ animationDuration: `${16 + lane * 4}s`, animationDelay: `${-(i * (16 + lane * 4)) / 4 - lane}s` }}>
              <rect x={-20} y={-20} width={40} height={40} fill={(i + lane) % 4 === 0 ? "#fff" : "#4a2214"} />
              <rect x={-5} y={-20} width={10} height={16} fill={(i + lane) % 4 === 0 ? "#4a2214" : "#f0c4b0"} />
            </g>
          ))}
        </g>
      ))}
    </svg>
  );
}

/* ---------- AI: a context window fills up, then gets summarised ---------- */

const COLS = 8, ROWS = 5, KEEP = 6;
export function AiArt() {
  const t = useTick(420) % (COLS * ROWS - KEEP + 6); // the last ticks hold it full
  const used = Math.min(COLS * ROWS, KEEP + t);
  return (
    <svg viewBox="0 0 320 200" className="h-full w-full" aria-hidden>
      {Array.from({ length: COLS * ROWS }, (_, i) => (
        <rect key={i} x={(i % COLS) * 40 + 3} y={Math.floor(i / COLS) * 40 + 3} width={34} height={34}
          fill={i < KEEP ? "#231a3a" : "#f1ecfa"} stroke="#231a3a" strokeWidth={2}
          style={{ fillOpacity: i < used ? 1 : 0, strokeOpacity: i < used ? 1 : 0.35, transition: `fill-opacity .5s ${i < used ? 0 : (COLS * ROWS - i) * 12}ms` }} />
      ))}
    </svg>
  );
}
