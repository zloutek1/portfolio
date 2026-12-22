// PROTOTYPE. The Excel room: the page is a spreadsheet. Everything sits on whole cells, the sheet tabs are the
// navigation, and the formula bar shows Tomáš's real formulas with only the cell references moved to this sheet.
import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { EXCEL_DAYS, EXCEL_YEARS } from "./aoc/catalogue";
import { SHEETS } from "./aoc/sheets";
import { Explain, type Cell, type ExplainStep } from "./Explain";
import { plural, type SheetStep } from "./aoc/kit";
import { hrefTo, stay, useQuery } from "./useQuery";
import { findSquares, part, spinFarthestFirst, spinInOrder, sum, WHEEL, type Square } from "./logic";

/* ---------- sheet geometry ---------- */

type Geo = { fits: boolean; c: number; cols: number; rows: number; small: boolean };
const colName = (i: number) => (i < 26 ? "" : String.fromCharCode(64 + Math.floor(i / 26))) + String.fromCharCode(65 + (i % 26));
const ref = (col: number, row: number) => `${colName(col)}${row + 1}`;

/** A box snapped to the sheet: x, y, w and h are whole cells, 0-based. */
function At({ x, y, w = 1, h = 1, className = "", children }: { x: number; y: number; w?: number; h?: number; className?: string; children: React.ReactNode }) {
  const c = "var(--c)";
  return <div className={`at ${className}`} style={{ left: `calc(${x} * ${c})`, top: `calc(${y} * ${c})`, width: `calc(${w} * ${c})`, height: `calc(${h} * ${c})` }}>{children}</div>;
}

/** A cell you can select, so the formula bar shows what is in it. */
function Selectable({ cell, selected, onSelect, className = "", children }: { cell: Cell; selected: string; onSelect: (c: Cell) => void; className?: string; children: React.ReactNode }) {
  return (
    <button type="button" className={`selectable ${selected === cell.name ? "is-selected" : ""} ${className}`} onClick={() => onSelect(cell)} onFocus={() => onSelect(cell)}>
      {children}
    </button>
  );
}

function colourFormula(text: string) {
  return text.split(/("[^"]*"|[A-Z][A-Z0-9.]+(?=\()|\$?[A-Z]{1,2}\$?\d+(?::\$?[A-Z]{1,2}\$?\d+)?|\b\d+\b)/g).map((tok, i) => {
    if (i % 2 === 0) return tok;
    const cls = tok[0] === '"' ? "f-str" : /^\d/.test(tok) ? "f-num" : /\d$/.test(tok) ? "f-ref" : "f-fn";
    return <span key={i} className={cls}>{tok}</span>;
  });
}

/** `pane` is where the explanation goes, or null while it is closed. */
type SheetProps = { geo: Geo; selected: string; onSelect: (c: Cell) => void; pane: HTMLElement | null };

function ExplainLink({ sheet, open }: { sheet: string; open: boolean }) {
  return <a href={hrefTo("excel", open ? { sheet } : { sheet, explain: "1" })} onClick={stay}>{open ? "Close the explanation" : "Explain the formula"}</a>;
}

/* ---------- sheet 1: squares ---------- */

const N = 7;
const PRESETS: { name: string; w: number; rows: string[] }[] = [
  { name: "Example", w: 2, rows: [".......", ".#.#.#.", ".......", ".#.#.#.", ".......", ".#.#.#.", "......."] },
  { name: "Tilted", w: 2, rows: ["..#.#..", ".......", "#.....#", ".......", "#.....#", ".......", "..#.#.."] },
  { name: "Fill", w: 1, rows: Array(N).fill("#######") },
  { name: "Clear", w: 2, rows: Array(N).fill(".......") },
];
const parse = (rows: string[]) => rows.map((r) => [...r].map((c) => c === "#"));

const uprightFormula = (range: string) => `=LET(grid, ${range},
  sides, LAMBDA(x, y, size, VSTACK(
    INDEX(grid, x, y), INDEX(grid, x+size, y),
    INDEX(grid, x, y+size), INDEX(grid, x+size, y+size))),
  squares, LAMBDA(x, y, SUM(MAP(
    SEQUENCE(MIN(COLUMNS(grid) - x, ROWS(grid) - y)),
    LAMBDA(size, 1 * AND(sides(x, y, size) = "#"))))),
  SUM(MAP(SEQUENCE(COLUMNS(grid) - 1), LAMBDA(x,
    SUM(MAP(SEQUENCE(ROWS(grid) - 1), LAMBDA(y, squares(x, y))))))))`;
const allFormula = (range: string) => `=LET(grid, ${range},
  sides, LAMBDA(y, x, a, b, VSTACK(
    INDEX(grid, y, x), INDEX(grid, y+a, x+b),
    INDEX(grid, y+b, x-a), INDEX(grid, y+a+b, x+b-a))),
  squares, LAMBDA(y, x, SUM(MAP(SEQUENCE(ROWS(grid) - y + 1) - 1, LAMBDA(a,
    SUM(MAP(SEQUENCE(COLUMNS(grid) - x + 1), LAMBDA(b,
      IFERROR(1 * AND(sides(y, x, a, b) = "#"), 0)))))))),
  SUM(MAP(SEQUENCE(ROWS(grid) - 1), LAMBDA(y,
    SUM(MAP(SEQUENCE(COLUMNS(grid) - 1), LAMBDA(x, squares(y, x))))))))`;

/** The steps for whatever is on the board. `show` picks the squares that belong to each step. */
function explainSquares(grid: boolean[][], squares: Square[], cellUpright: Cell, cellAll: Cell, range: string) {
  const straight = squares.filter((s) => !s.tilted);
  const one = straight[0] as Square | undefined;
  const turned = squares.find((s) => s.tilted) ?? squares[0];
  const [r, c] = one ? one.pts[0] : [0, 0];
  const size = one ? one.pts[1][1] - c : 1;
  const here = straight.filter((s) => s.pts[0][0] === r && s.pts[0][1] === c);
  const sizes = Array.from({ length: Math.min(N - r, N - c) - 1 }, (_, i) => i + 1);
  const fits = (n: number) => [[r, c], [r + n, c], [r, c + n], [r + n, c + n]].map(([y, x]) => (grid[y][x] ? "#" : "."));
  const [a, b] = turned ? [turned.pts[1][0] - turned.pts[0][0], turned.pts[1][1] - turned.pts[0][1]] : [0, 0];
  const none = "No squares on the board yet. Try Example.";
  const u = cellUpright.text, t = cellAll.text;
  const steps: ExplainStep[] = [
    { cell: cellUpright, mark: `grid, ${range}`, title: "Name the grid", note: "LET gives a range a name, so the rest of the formula can say grid.", value: `${N} rows, ${N} columns, ${grid.flat().filter(Boolean).length} filled` },
    { cell: cellUpright, mark: part(u, "sides, ", "\n  squares,"), title: "Fetch four corners", note: "LAMBDA makes a small function. Give it a corner and a size, and it stacks the four corner cells in one column.", value: one ? `sides(${r + 1}, ${c + 1}, ${size}) = ${fits(size).join(" ")}` : none },
    { cell: cellUpright, mark: part(u, "squares, LAMBDA", "\n  SUM(MAP(SEQUENCE(COLUMNS"), title: "Try every size from one corner", note: "It is a square when all four corners are a #. Multiplying by 1 turns TRUE into a number that can be added.", value: one ? sizes.map((n) => `size ${n}: ${fits(n).join(" ")}  ${fits(n).includes(".") ? "no" : "yes"}`).join("\n") : none },
    { cell: cellUpright, mark: part(u, "SUM(MAP(SEQUENCE(COLUMNS(grid) - 1)"), title: "Start from every corner", note: "Two MAPs, one inside the other, visit every cell and add up what they find.", value: `${straight.length} upright` },
    { cell: cellAll, mark: part(t, "sides, ", "\n  squares,"), title: "Now let squares tilt", note: "A size can't describe a tilted square. An arrow can: go a down and b across, then turn the same arrow a quarter to find the next side.", value: turned ? `down ${a}, across ${b}\nturned: down ${b}, across ${-a}` : none },
    { cell: cellAll, mark: 'IFERROR(1 * AND(sides(y, x, a, b) = "#"), 0)', title: "Ignore arrows that miss", note: "Some arrows point off the grid and cause an error. IFERROR counts those as zero.", value: `${squares.length} in total, ${squares.length - straight.length} of them tilted` },
  ];
  return { steps, show: [[], one ? [one] : [], here, straight, turned ? [turned] : [], squares] };
}

function SquaresSheet({ geo, selected, onSelect, pane }: SheetProps) {
  const [step, setStep] = useState(0);
  const [grid, setGrid] = useState(() => parse(PRESETS[0].rows));
  const [cursor, setCursor] = useState<[number, number]>([0, 0]);
  const brush = useRef<boolean | null>(null); // what a mouse drag is painting
  const board = useRef<HTMLDivElement>(null);
  const squares = useMemo(() => findSquares(grid), [grid]);
  const upright = squares.filter((s) => !s.tilted).length;

  const pos = geo.small ? { gx: 0, gy: 4, rx: 0, ry: 12, rw: 4 } : { gx: 12, gy: 1, rx: 1, ry: 6, rw: 8 };
  const range = `${ref(pos.gx, pos.gy)}:${ref(pos.gx + N - 1, pos.gy + N - 1)}`;
  const r2 = geo.small ? { x: 4, y: 12 } : { x: 1, y: 8 };
  const cellUpright = { name: ref(pos.rx + pos.rw - 2, pos.ry), text: uprightFormula(range) };
  const cellAll = { name: ref(r2.x + pos.rw - 2, r2.y), text: allFormula(range) };

  // start on the first answer, so the formula is there before you touch anything
  const first = useRef(cellUpright);
  useLayoutEffect(() => onSelect(first.current), [onSelect]); // before the explanation picks its own cell
  useEffect(() => {
    const stop = () => { brush.current = null; };
    window.addEventListener("pointerup", stop);
    return () => window.removeEventListener("pointerup", stop);
  }, []);

  const put = (r: number, c: number, v: boolean) => {
    setGrid((g) => (g[r][c] === v ? g : g.map((row, i) => (i === r ? row.map((x, j) => (j === c ? v : x)) : row))));
    setCursor([r, c]);
    onSelect({ name: ref(pos.gx + c, pos.gy + r), text: v ? "#" : "" });
  };
  const onKey = (e: React.KeyboardEvent) => {
    const [r, c] = cursor;
    const move = { ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1] }[e.key];
    if (move) {
      e.preventDefault();
      const nr = Math.min(N - 1, Math.max(0, r + move[0])), nc = Math.min(N - 1, Math.max(0, c + move[1]));
      setCursor([nr, nc]);
      onSelect({ name: ref(pos.gx + nc, pos.gy + nr), text: grid[nr][nc] ? "#" : "" });
      board.current?.querySelector<HTMLElement>(`[data-rc="${nr},${nc}"]`)?.focus();
    } else if (e.key === "#") put(r, c, true);
    else if (e.key === "Backspace" || e.key === "Delete" || e.key === ".") put(r, c, false);
  };

  const explained = explainSquares(grid, squares, cellUpright, cellAll, range);
  const drawn = pane ? explained.show[step] : squares;

  return (
    <>
      <Explain pane={pane} steps={explained.steps} step={step} onStep={setStep} onSelect={onSelect} closeHref={hrefTo("excel", { sheet: "Squares" })} />
      <At x={geo.small ? 0 : 1} y={geo.small ? 0 : 1} w={geo.small ? 8 : 10} h={geo.small ? 2 : 3} className="sheet-head">
        <h1 className="font-display">This page is a spreadsheet.</h1>
      </At>
      <At x={geo.small ? 0 : 1} y={geo.small ? 2 : 4} w={geo.small ? 8 : 9} h={2} className="sheet-text">
        <p>Click cells to place a #. Two formulas I wrote for Advent of Code count every square whose corners you fill.</p>
      </At>

      <At x={pos.gx} y={pos.gy} w={N} h={N} className="board">
        <div ref={board} role="group" aria-label="Puzzle grid. Arrow keys move, space places or removes a hash." onKeyDown={onKey}>
          {grid.map((row, r) => row.map((on, c) => (
            <button key={`${r},${c}`} type="button" data-rc={`${r},${c}`} aria-pressed={on} aria-label={ref(pos.gx + c, pos.gy + r)}
              tabIndex={cursor[0] === r && cursor[1] === c ? 0 : -1}
              className={`${on ? "is-on" : ""} ${selected === ref(pos.gx + c, pos.gy + r) ? "is-selected" : ""}`}
              onPointerDown={(e) => { if (e.pointerType === "mouse" && e.button === 0) { brush.current = !on; put(r, c, !on); } }}
              onPointerEnter={() => { if (brush.current !== null) put(r, c, brush.current); }}
              onClick={(e) => {
                // a mouse already painted on pointerdown; this is for touch and the keyboard
                const viaMouse = (e.nativeEvent as PointerEvent).pointerType === "mouse" && e.detail > 0;
                if (!viaMouse) put(r, c, !on);
              }}
            >{on ? "#" : ""}</button>
          )))}
        </div>
        <svg viewBox={`0 0 ${N} ${N}`} aria-hidden>
          {drawn.map((s) => (
            <polygon key={s.id} className={`draw ${s.tilted ? "sq-tilted" : "sq-upright"}`} pathLength={1}
              style={{ opacity: drawn.length > 40 ? 0.22 : 0.95 }}
              points={s.pts.map(([r, c]) => `${c + 0.5},${r + 0.5}`).join(" ")} />
          ))}
        </svg>
      </At>

      {PRESETS.map((p, i) => (
        <At key={p.name} x={pos.gx + PRESETS.slice(0, i).reduce((a, q) => a + q.w, 0)} y={pos.gy + N} w={p.w} className="preset">
          <button type="button" onClick={() => { setGrid(parse(p.rows)); onSelect(cellAll); }}>{p.name}</button>
        </At>
      ))}

      <At x={pos.rx} y={pos.ry} w={pos.rw - 2} h={2} className="answer-label"><span><i className="key key-upright" />Upright squares</span></At>
      <At x={pos.rx + pos.rw - 2} y={pos.ry} w={2} h={2}>
        <Selectable cell={cellUpright} selected={selected} onSelect={onSelect} className="answer"><b key={upright}>{upright}</b></Selectable>
      </At>
      <At x={r2.x} y={r2.y} w={pos.rw - 2} h={2} className="answer-label"><span><i className="key key-tilted" />With tilted ones</span></At>
      <At x={r2.x + pos.rw - 2} y={r2.y} w={2} h={2}>
        <Selectable cell={cellAll} selected={selected} onSelect={onSelect} className="answer"><b key={squares.length}>{squares.length}</b></Selectable>
      </At>
      <At x={pos.gx} y={geo.small ? 14 : pos.gy + N + 1} w={N} className="writeup"><ExplainLink sheet="Squares" open={pane !== null} /></At>
      <span className="sr-only" aria-live="polite">{upright} upright, {squares.length} in total</span>
    </>
  );
}

/* ---------- sheet 2: wheel ---------- */

const HUE: Record<string, string> = { r: "#ef4444", o: "#ff8a1f", y: "#ffd21f", g: "#2fbf5b", b: "#3b82f6", v: "#9b5cf6" };
const COLOUR: Record<string, string> = { r: "red", o: "orange", y: "yellow", g: "green", b: "blue", v: "violet" };
const MAX = 7;

function wedge(i: number) {
  const a = ((i * 60 - 120) * Math.PI) / 180, b = ((i * 60 - 60) * Math.PI) / 180;
  return `M0,0 L${100 * Math.cos(a)},${100 * Math.sin(a)} A100,100 0 0 1 ${100 * Math.cos(b)},${100 * Math.sin(b)} Z`;
}

function WheelSheet({ geo, selected, onSelect, pane }: SheetProps) {
  const [step, setStep] = useState(0);
  const [seq, setSeq] = useState("obbvb");
  const dist = spinInOrder(seq);
  const inOrder = sum(dist);
  const s = geo.small;
  const y = s ? { pal: 9, seq: 10, res: 12 } : { pal: 6, seq: 7, res: 9 };
  const clickRow = y.seq + 1;
  const clickCell = (i: number): Cell => ({
    name: ref(1 + i, clickRow),
    text: `=LET(cycle, LAMBDA(arr, by, VSTACK(DROP(arr, by), TAKE(arr, by))),
  MATCH(${ref(1 + i, y.seq)}, cycle(wheel, MOD(SUM($${ref(0, clickRow)}:${ref(i, clickRow)}), 6) + 1), 0))`,
  });
  const cellSum = { name: ref(s ? 2 : 4, y.res), text: `=SUM(${ref(1, clickRow)}:${ref(MAX, clickRow)})` };
  const cellFar: Cell = {
    name: ref(s ? 6 : 9, y.res),
    text: `=LET(queue, REDUCE(input, played, LAMBDA(acc, item,
    FILTER(acc, SEQUENCE(, COLUMNS(acc)) <> IFNA(XMATCH(item, acc), 0), ""))),
  letters, UNIQUE(queue),
  distance, MATCH(letters, turned, 0),
  INDEX(turned, MAX(distance)))`,
  };
  // explain the last column, unless its turn is a full lap: then the list would look as if it never moved
  const moved = dist.map((_, i) => sum(dist.slice(0, i)) % 6 !== 5).lastIndexOf(true);
  const last = Math.max(0, moved);
  const c = clickCell(last), before = sum(dist.slice(0, last)), turn = before % 6;
  const spun = [...(WHEEL + WHEEL).slice(turn + 1), ...(WHEEL + WHEEL).slice(0, turn + 1)].join(" ");
  const empty = "Add a colour first.";
  const steps: ExplainStep[] = [
    { cell: c, mark: "wheel", title: "The wheel is a list", note: "All six colours, written down twice. However far it turns, one full lap is still in there.", value: [...(WHEEL + WHEEL)].join(" ") },
    { cell: c, mark: part(c.text, "SUM($", ", 6)"), title: "Where is the wheel now?", note: "Add up every click so far. This is the whole trick: each column reads the ones before it, so there is no loop.", value: seq ? `${before} clicks before ${COLOUR[seq[last]]}` : empty },
    { cell: c, mark: part(c.text, "MOD(", ", 0))"), title: "Forget the full laps", note: "Six clicks bring the wheel back to where it was, so only the remainder matters. Add 1 to look past the colour on top.", value: seq ? `${before} mod 6 = ${turn}, so turn by ${turn + 1}` : empty },
    { cell: c, mark: "VSTACK(DROP(arr, by), TAKE(arr, by))", title: "Turn the list", note: "Take the first few colours off the top and put them back at the bottom.", value: spun },
    { cell: c, mark: `MATCH(${ref(1 + last, y.seq)}`, title: "Find the colour", note: "Its place in the turned list is the number of clicks.", value: seq ? `${COLOUR[seq[last]]} is number ${dist[last]}` : empty },
    { cell: cellSum, mark: cellSum.text, title: "Add up the row", note: "In my workbook this row is 1,003 columns wide.", value: seq ? `${dist.join(" + ")} = ${inOrder}` : empty },
    { cell: cellFar, mark: "INDEX(turned, MAX(distance))", title: "Part 2: choose the order", note: "Now you may play the colours in any order. I always take the one that is farthest away. This version is shortened to show the idea.", value: `in order: ${inOrder}\nfarthest first: ${spinFarthestFirst(seq)}` },
  ];
  const first = useRef(cellSum);
  useLayoutEffect(() => onSelect(first.current), [onSelect]); // before the explanation picks its own cell

  const add = (ch: string) => setSeq((q) => (q.length < MAX ? q + ch : q));
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (WHEEL.includes(e.key) && e.key.length === 1) add(e.key);
      else if (e.key === "Backspace") setSeq((q) => q.slice(0, -1));
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <>
      <Explain pane={pane} steps={steps} step={step} onStep={setStep} onSelect={onSelect} closeHref={hrefTo("excel", { sheet: "Wheel" })} />
      <At x={s ? 0 : 1} y={s ? 0 : 1} w={s ? 8 : 11} h={s ? 2 : 3} className="sheet-head"><h1 className="font-display">Spin to every colour.</h1></At>
      <At x={s ? 0 : 1} y={s ? 2 : 4} w={s ? 8 : 9} h={2} className="sheet-text">
        <p>Add colours and count the clicks. Each column asks the ones before it where the wheel is, so the sheet itself is the loop.</p>
      </At>
      <At x={s ? 1.5 : 13} y={s ? 4 : 1} w={s ? 5 : 8} h={s ? 5 : 8} className="wheel">
        <svg viewBox="-112 -120 224 232" role="img" aria-label={`Colour wheel after ${inOrder} clicks`}>
          <g style={{ transform: `rotate(${-inOrder * 60}deg)` }}>
            {[...WHEEL].map((ch, i) => <path key={ch} d={wedge(i)} fill={HUE[ch]} stroke="#fff" strokeWidth={3} />)}
          </g>
          <circle r={34} fill="#fff" />
          <text textAnchor="middle" dominantBaseline="central" fontSize={30} fontWeight={750} fill="#12251a">{inOrder}</text>
          <path d="M-11,-118 L11,-118 L0,-96 Z" fill="#12251a" />
        </svg>
      </At>

      <At x={s ? 0 : 13} y={s ? 14 : 9} w={8} className="writeup"><ExplainLink sheet="Wheel" open={pane !== null} /></At>

      {[...WHEEL].map((ch, i) => (
        <At key={ch} x={(s ? 0 : 1) + i} y={y.pal} className="swatch">
          <button type="button" style={{ background: HUE[ch] }} disabled={seq.length >= MAX} onClick={() => add(ch)} aria-label={`Add ${COLOUR[ch]}`}>{ch}</button>
        </At>
      ))}
      <At x={s ? 6 : 7} y={y.pal} w={2} className="preset"><button type="button" disabled={!seq} onClick={() => setSeq((q) => q.slice(0, -1))}>Undo</button></At>

      {Array.from({ length: MAX }, (_, i) => (
        <React.Fragment key={i}>
          <At x={1 + i} y={y.seq} className="boxed">{seq[i] && <span className="letter" style={{ background: HUE[seq[i]] }}>{seq[i]}</span>}</At>
          <At x={1 + i} y={clickRow} className="boxed">
            {seq[i] && <Selectable cell={clickCell(i)} selected={selected} onSelect={onSelect}>{dist[i]}</Selectable>}
          </At>
        </React.Fragment>
      ))}

      <At x={s ? 0 : 1} y={y.res} w={s ? 2 : 3} h={2} className="answer-label"><span>In order</span></At>
      <At x={s ? 2 : 4} y={y.res} w={2} h={2}><Selectable cell={cellSum} selected={selected} onSelect={onSelect} className="answer"><b key={inOrder}>{inOrder}</b></Selectable></At>
      <At x={s ? 4 : 6} y={y.res} w={s ? 2 : 3} h={2} className="answer-label"><span>Farthest first</span></At>
      <At x={s ? 6 : 9} y={y.res} w={2} h={2}><Selectable cell={cellFar} selected={selected} onSelect={onSelect} className="answer"><b key={spinFarthestFirst(seq)}>{spinFarthestFirst(seq)}</b></Selectable></At>
    </>
  );
}

/* ---------- sheet: boat race (2023, day 6) ---------- */

const RACE = EXCEL_DAYS.find((d) => d.sheet === "Race")!;

function RaceSheet({ geo, selected, onSelect, pane }: SheetProps) {
  const [step, setStep] = useState(0);
  const [time, setTime] = useState(8);
  const [beat, setBeat] = useState("10");
  const s = geo.small;
  const p = s ? { in: 0, iy: 4, ans: 3, tx: 0, ty: 6, link: 15 } : { in: 1, iy: 6, ans: 4, tx: 12, ty: 1, link: 9 };
  const opts = Array.from({ length: time - 1 }, (_, i) => i + 1);
  const dist = opts.map((o) => (time - o) * o);
  const wins = dist.filter((d) => d > Number(beat)).length;
  const range = `${ref(p.in, p.iy + 1)}:${ref(p.in + 1, p.iy + 1)}`;
  const cell = { name: ref(p.ans + (s ? 3 : 4), p.iy), text: RACE.formula.replace("A2#", range).replace(/\n {6,}/g, (m) => "\n" + " ".repeat(Math.round((m.length - 1) / 3))) };
  const first = useRef(cell);
  useLayoutEffect(() => onSelect(first.current), [onSelect]); // before the explanation picks its own cell

  const steps: ExplainStep[] = [
    { cell, mark: part(cell.text, "BYROW(", "\n"), title: "One race per row", note: "BYROW hands over the input one row at a time, so one formula can answer every race. Here there is just one.", value: `time ${time}, distance to beat ${Number(beat)}` },
    { cell, mark: "SEQUENCE(t - 1)", title: "List every choice", note: "No loop. Write down every possible time to hold the button, all at once.", value: opts.join(" ") },
    { cell, mark: "t - opts", title: "Subtract the whole list", note: "One minus sign works on every number in the list. This is the time left to move.", value: opts.map((o) => time - o).join(" ") },
    { cell, mark: "speeds * opts", title: "Multiply list by list", note: "Speed times time is distance, for every choice in one go.", value: dist.join(" ") },
    { cell, mark: "SUM((final_dists > d) * 1)", title: "Count the winners", note: "The comparison gives TRUE or FALSE. Multiplying by 1 turns those into numbers that SUM can add.", value: `${dist.map((d) => (d > Number(beat) ? 1 : 0)).join(" + ")} = ${wins}` },
    { cell, mark: "opts, SEQUENCE(t - 1)", title: "Why part 2 broke it", note: "Part 2 is one race, but a very long one. My workbook shows an error there. The likely reason: a list can't be longer than the sheet, which ends at row 1,048,576.", value: "#VALUE!" },
  ];
  const columns = [
    { head: "opts", from: 1, cells: opts.map(String) },
    { head: "speeds", from: 2, cells: opts.map((o) => String(time - o)) },
    { head: "distance", from: 3, cells: dist.map(String) },
    { head: "wins", from: 4, cells: dist.map((d) => (d > Number(beat) ? "1" : "0")) },
  ];
  return (
    <>
      <Explain pane={pane} steps={steps} step={step} onStep={setStep} onSelect={onSelect} closeHref={hrefTo("excel", { sheet: "Race" })} />
      <At x={s ? 0 : 1} y={s ? 0 : 1} w={s ? 8 : 10} h={s ? 2 : 3} className="sheet-head"><h1 className="font-display">How many ways to win?</h1></At>
      <At x={s ? 0 : 1} y={s ? 2 : 4} w={s ? 8 : 9} h={2} className="sheet-text">
        <p>Hold a button to charge a toy boat, then let go. Charge longer and it goes faster, but has less time to move.</p>
      </At>
      <At x={p.in} y={p.iy} className="boxed txt mini">Time</At>
      <At x={p.in + 1} y={p.iy} className="boxed txt mini">Beat</At>
      <At x={p.in} y={p.iy + 1} className="cell-input">
        <input aria-label="Race time, 2 to 9" inputMode="numeric" value={time} onFocus={(e) => e.target.select()} onChange={(e) => { const d = Number(e.target.value.replace(/\D/g, "").slice(-1)); if (d >= 2) setTime(d); }} />
      </At>
      <At x={p.in + 1} y={p.iy + 1} className="cell-input">
        <input aria-label="Distance to beat" inputMode="numeric" value={beat} onFocus={(e) => e.target.select()} onChange={(e) => setBeat(e.target.value.replace(/\D/g, "").slice(0, 2))} />
      </At>
      <At x={p.ans} y={p.iy} w={s ? 3 : 4} h={2} className="answer-label"><span>Winning choices</span></At>
      <At x={p.ans + (s ? 3 : 4)} y={p.iy} w={2} h={2}><Selectable cell={cell} selected={selected} onSelect={onSelect} className="answer"><b key={wins}>{wins}</b></Selectable></At>
      {columns.map((col, i) => {
        const hidden = pane !== null && step < col.from;
        return (
          <React.Fragment key={col.head}>
            <At x={p.tx + i * 2} y={p.ty} w={2} className={`boxed race-head ${pane && step === col.from ? "is-now" : ""}`}>{col.head}</At>
            {!hidden && col.cells.map((v, r) => (
              <At key={r} x={p.tx + i * 2} y={p.ty + 1 + r} w={2} className={`boxed race ${dist[r] > Number(beat) && i > 1 ? "is-win" : ""}`}>
                {i === 2 && <i style={{ width: `${(dist[r] / Math.max(...dist)) * 100}%` }} />}<b>{v}</b>
              </At>
            ))}
          </React.Fragment>
        );
      })}
      <At x={s ? 0 : 1} y={p.link} w={s ? 8 : 9} className="writeup"><ExplainLink sheet="Race" open={pane !== null} /></At>
    </>
  );
}

/* ---------- first tab: the index ---------- */

// Star counts from Tomáš, 2026-12-22. TODO(Tomáš): confirm the 2024 rule, which is inferred from the repo.
const YEARS = [
  { year: 2021, short: "Languages", rule: "A new language every day", stars: 43 },
  { year: 2022, short: "APL", rule: "Only APL", stars: 25 },
  { year: 2023, short: "Excel", rule: "Only Excel", stars: 11 },
  { year: 2024, short: "Mixed", rule: "Excel, then Python", stars: 10 },
  { year: 2026, short: "Excel", rule: "Only Excel, again", stars: 14 },
];

function IndexSheet({ geo, selected, onSelect }: SheetProps) {
  const s = geo.small;
  const x0 = s ? 0 : 1, y0 = 4;
  const w = s ? { rule: 2, stars: 2 } : { rule: 7, stars: 7 };
  const xs = x0 + 2 + w.rule;
  const xl = xs + w.stars;
  const total = sum(YEARS.map((y) => y.stars));
  const cellTotal = { name: ref(xs, y0 + YEARS.length), text: `=SUM(${ref(xs, y0)}:${ref(xs, y0 + YEARS.length - 1)})` };
  const first = useRef(cellTotal);
  useLayoutEffect(() => onSelect(first.current), [onSelect]); // before the explanation picks its own cell
  return (
    <>
      <At x={x0} y={s ? 0 : 1} w={s ? 8 : 16} h={2} className="sheet-head"><h1 className="font-display">{total} stars, the hard way.</h1></At>
      <At x={x0} y={s ? 2 : 3} w={s ? 8 : 16} h={s ? 2 : 1} className="sheet-text"><p>Advent of Code is a December full of puzzles. I give every year a rule. Pick a year to open its formulas.</p></At>
      {YEARS.map((row, i) => (
        <React.Fragment key={row.year}>
          <At x={x0} y={y0 + i} w={2} className="boxed txt">{row.year}</At>
          {EXCEL_YEARS.includes(row.year)
            ? <At x={xl} y={y0 + i} w={s ? 2 : 3} className="go go-strong"><a href={hrefTo("excel", { sheet: String(row.year) })} onClick={stay} aria-label={`${row.year}: open the formulas`}>{plural(EXCEL_DAYS.filter((d) => d.year === row.year).length, "day")}</a></At>
            : <At x={xl} y={y0 + i} w={s ? 2 : 3} className="boxed txt no-excel">No Excel</At>}
          <At x={x0 + 2} y={y0 + i} w={w.rule} className="boxed txt rule">{s ? row.short : row.rule}</At>
          <At x={xs} y={y0 + i} w={w.stars} className="boxed bar">
            <Selectable cell={{ name: ref(xs, y0 + i), text: String(row.stars) }} selected={selected} onSelect={onSelect}>
              <i style={{ width: `${(row.stars / 43) * 100}%`, animationDelay: `${i * 90}ms` }} /><b>{row.stars}</b>
            </Selectable>
          </At>
        </React.Fragment>
      ))}
      <At x={x0} y={y0 + YEARS.length} w={2 + w.rule} className="boxed txt total">Total</At>
      <At x={xs} y={y0 + YEARS.length} w={w.stars} className="boxed bar total"><Selectable cell={cellTotal} selected={selected} onSelect={onSelect}><b>{total}</b></Selectable></At>
    </>
  );
}

/* ---------- one sheet per year ---------- */

function YearSheet({ geo, selected, onSelect, year }: SheetProps & { year: number }) {
  const s = geo.small;
  const days = EXCEL_DAYS.filter((d) => d.year === year);
  const x = s ? { day: 0, title: 1, line: 0, go: 6 } : { day: 1, title: 2, line: 10, go: 18 };
  const y0 = s ? 2 : 3;
  const first = useRef({ name: ref(x.title, y0), text: days[0].formula });
  useLayoutEffect(() => onSelect(first.current), [onSelect]); // before the explanation picks its own cell
  return (
    <>
      <At x={x.day} y={s ? 0 : 1} w={s ? 8 : 16} h={2} className="sheet-head">
        <h1 className="font-display">{year}: {days.length === 1 ? "one day" : `${days.length} days`} in Excel.</h1>
      </At>
      {days.map((d, i) => {
        const cell = { name: ref(x.title, y0 + i), text: d.formula };

        return (
          <React.Fragment key={d.day}>
            <At x={x.day} y={y0 + i} className="boxed txt day-cell">{d.day}</At>
            <At x={x.title} y={y0 + i} w={s ? 5 : 8} className="boxed left">
              <Selectable cell={cell} selected={selected} onSelect={onSelect}><span>{d.title}</span></Selectable>
            </At>
            {!s && <At x={x.line} y={y0 + i} w={8} className="boxed peek"><code className="font-code">{d.formula.replace(/\s*\n\s*/g, " ")}</code></At>}
            <At x={x.go} y={y0 + i} w={s ? 2 : 3} className="go go-strong">
              <a href={hrefTo("excel", { sheet: d.sheet })} onClick={stay} aria-label={`Open day ${d.day}: ${d.title}`}>Open</a>
            </At>
          </React.Fragment>
        );
      })}
    </>
  );
}

/* ---------- the room ---------- */

/* ---------- one sheet per day, driven by data ---------- */

function DaySheet({ geo, selected, onSelect, pane, name }: SheetProps & { name: string }) {
  const s = geo.small;
  const w = SHEETS[name];
  const day = EXCEL_DAYS.find((d) => d.sheet === name)!;
  const [input, setInput] = useState(w.input.initial);
  const [step, setStep] = useState(0);
  const result = w.trace(input);
  const ok = typeof result !== "string";
  const [live, setLive] = useState(() => (ok ? result : null)!); // the last good result stays while you type
  if (ok && JSON.stringify(result) !== JSON.stringify(live)) setLive(result);

  const main = { name: ref(s ? 5 : 6, s ? 5 : 7), text: day.formula };
  const first = useRef(main);
  useLayoutEffect(() => onSelect(first.current), [onSelect]); // before the explanation picks its own cell

  const at = Math.min(step, live.steps.length - 1);
  // while the explanation is closed, the sheet shows its fullest table
  const area = (t: SheetStep) => (t.cells ?? []).reduce((n, r) => n + r.length, 0);
  const now = pane ? live.steps[at] : live.steps.reduce((a, b) => (area(b) > area(a) ? b : a));
  const table = [...(now.head ? [now.head] : []), ...(now.cells ?? [])];
  const cols = Math.max(1, ...table.map((r) => r.length));
  const room = s ? 8 : 10;
  // phones have eight columns, so wider tables get narrower cells
  const span = cols > room ? room / cols : Math.min(cols > 1 ? 3 : table.length > 1 ? 5 : room, Math.floor(room / cols));
  const spill = s ? { x: 0, y: 8 } : { x: 12, y: 1 };
  const steps: ExplainStep[] = live.steps.map((t) => ({
    cell: t.extra === undefined ? main : w.extra![t.extra], mark: t.mark, title: t.title, note: t.note,
    value: t.value ?? (t.cells ?? []).map((r) => r.join(" ")).join("\n"),
  }));
  const field = {
    "aria-label": w.input.label, value: input, maxLength: w.input.max, spellCheck: false, autoCapitalize: "off", autoComplete: "off", "aria-invalid": !ok,
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setInput(e.target.value),
  };
  return (
    <>
      <Explain pane={pane} steps={steps} step={at} onStep={setStep} onSelect={onSelect} closeHref={hrefTo("excel", { sheet: name })} />
      <At x={s ? 0 : 1} y={s ? 0 : 1} w={s ? 8 : 10} h={s ? 2 : 3} className="sheet-head day-head"><h1 className="font-display">{w.title}</h1></At>
      <At x={s ? 0 : 1} y={s ? 2 : 4} w={s ? 8 : 10} h={2} className="sheet-text"><p>{ok ? w.text : <strong role="status">{result}</strong>}</p></At>
      <At x={s ? 0 : 1} y={s ? 4 : 6} w={5} h={3} className="cell-area">
        <label><span>{w.input.label}</span>{w.input.lines ? <textarea {...field} /> : <input {...field} />}</label>
      </At>
      <At x={s ? 5 : 6} y={s ? 4 : 6} w={s ? 3 : 4} className="boxed txt mini">{w.answer}</At>
      <At x={s ? 5 : 6} y={s ? 5 : 7} w={s ? 3 : 4} h={2}>
        <Selectable cell={main} selected={selected} onSelect={onSelect} className={`answer ${String(live.answer).length > 5 ? "is-long" : ""}`}><b key={live.answer}>{live.answer}</b></Selectable>
      </At>
      <At x={s ? 0 : 1} y={s ? 7 : 9} w={s ? 4 : 5} className="writeup"><ExplainLink sheet={name} open={pane !== null} /></At>
      <At x={s ? 4 : 6} y={s ? 7 : 9} w={4} className="writeup"><a href={day.code}>Workbook</a></At>
      <div className="spill" style={{ position: "absolute", top: `calc(${spill.y} * var(--c))` }} />
      {table.slice(0, 10).map((row, r) => row.map((v, c) => {
        const isHead = now.head !== undefined && r === 0;
        const hit = !isHead && now.hi?.(r - (now.head ? 1 : 0), c);
        return (
          <At key={`${at}-${r}-${c}`} x={spill.x + c * span} y={spill.y + r} w={span} className={`boxed spill-cell ${isHead ? "race-head" : ""} ${hit ? "is-hit" : ""}`}>
            <b title={String(v)}>{v}</b>
          </At>
        );
      }))}
    </>
  );
}

/* ---------- the room ---------- */

const OWN = { Squares: SquaresSheet, Wheel: WheelSheet, Race: RaceSheet };
const TABS = ["Index", ...EXCEL_YEARS.map(String)];
/** The year a day's sheet opens from: it has no tab of its own. */
const yearOf = (sheet: string) => EXCEL_DAYS.find((d) => d.sheet === sheet)?.year;

function Sheet({ name, ...props }: SheetProps & { name: string }) {
  const Own = OWN[name as keyof typeof OWN];
  if (Own) return <Own {...props} />;
  if (SHEETS[name]) return <DaySheet {...props} name={name} />;
  if (EXCEL_YEARS.includes(Number(name))) return <YearSheet {...props} year={Number(name)} />;
  return <IndexSheet {...props} />;
}

export function ExcelRoom({ onHome }: { onHome: (e: React.MouseEvent) => void }): React.JSX.Element {
  const sheet = useQuery("excel", "sheet") ?? "Index";
  const explain = useQuery("excel", "explain") !== null;
  const scroller = useRef<HTMLDivElement>(null);
  const [geo, setGeo] = useState<Geo | null>(null);
  const [cell, setCell] = useState<Cell>({ name: "A1", text: "" });
  const [open, setOpen] = useState(false);
  const [pane, setPane] = useState<HTMLElement | null>(null);
  // the pane takes half the screen when it sits below the sheet, so bring the cells it talks about into view
  useEffect(() => {
    const el = scroller.current;
    if (!pane || !el || !window.matchMedia("(max-width: 1199px)").matches) return;
    const subject = el.querySelector(".board, .swatch, .spill, .race-head");
    const headers = el.querySelector(".xl-cells");
    if (!subject || !headers) return;
    el.scrollTo({ top: subject.getBoundingClientRect().top - headers.getBoundingClientRect().top, behavior: "instant" });
  }, [pane]);

  useLayoutEffect(() => {
    const el = scroller.current!;
    const measure = () => {
      const w = el.clientWidth, h = el.clientHeight - 24;
      const small = w < 760;
      const c = small ? Math.floor((w - 28) / 8) : Math.max(36, Math.min(76, Math.floor((w - 40) / 22), Math.floor(h / 11)));
      setGeo({ fits: h >= c * (small ? 19 : 11), c, small, cols: small ? 8 : Math.max(22, Math.ceil((w - 40) / c)), rows: Math.max(small ? 19 : 11, Math.ceil(h / c)) });
    };
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    measure();
    return () => ro.disconnect();
  }, []);

  const tab = String(yearOf(sheet) ?? sheet);
  return (
    <main className="excel" tabIndex={-1}>
      <div className="xl-title">
        <a href="?room=home" onClick={onHome}>Back to the doors</a>
        <span>Excel</span>
      </div>
      <div className={`xl-bar ${open ? "is-open" : ""}`}>
        <span className="xl-name">{cell.name}</span>
        <span className="xl-fx" aria-hidden>fx</span>
        <pre className="font-code" tabIndex={0} aria-label="Formula">{colourFormula(open ? cell.text : cell.text.replace(/\s*\n\s*/g, " "))}</pre>
        <button type="button" onClick={() => setOpen(!open)} aria-expanded={open}>{open ? "Less" : "Whole formula"}</button>
      </div>
      <div className="xl-body">
        <div className={`xl-scroll ${geo?.fits ? "fits" : ""}`} ref={scroller}>
          {geo && (
            <div className="xl-sheet" style={{ "--c": `${geo.c}px`, "--cols": geo.cols, "--rows": geo.rows } as React.CSSProperties}>
              <div className="xl-corner" />
              <div className="xl-cols" aria-hidden>{Array.from({ length: geo.cols }, (_, i) => <span key={i} className={cell.name.replace(/\d+/, "") === colName(i) ? "is-in" : ""}>{colName(i)}</span>)}</div>
              <div className="xl-rows" aria-hidden>{Array.from({ length: geo.rows }, (_, i) => <span key={i} className={cell.name.replace(/\D+/, "") === String(i + 1) ? "is-in" : ""}>{i + 1}</span>)}</div>
              <div className="xl-cells"><Sheet key={`${sheet}${geo.small}`} name={sheet} geo={geo} selected={cell.name} onSelect={setCell} pane={pane} /></div>
            </div>
          )}
        </div>
        {explain && yearOf(sheet) && <aside className="xl-pane" ref={setPane} />}
      </div>
      <nav className="xl-tabs" aria-label="Sheets">
        {TABS.map((t) => <a key={t} href={hrefTo("excel", { sheet: t })} aria-current={t === tab ? "page" : undefined} onClick={stay}>{t}</a>)}
      </nav>
    </main>
  );
}
