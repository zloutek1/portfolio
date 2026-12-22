// PROTOTYPE. 2021, a new language every day: days 1 to 12. The code is cut from the repo into code.json; only the words and the JS ports live here.
import code from "./code.json";
import { add, grid, lines, NEXT, nums, plural, range, show, step, uniq, type Writeup } from "./kit";

const src = (dir: string) => `https://github.com/zloutek1/advent-of-code/tree/main/2021/${dir}`;

export const BINGO = [[8, 14, 3, 21, 10], [17, 2, 25, 6, 12], [9, 19, 1, 24, 5], [22, 4, 16, 11, 18], [7, 23, 13, 20, 15]];
export function bingo(calls: number[]) {
  const b = BINGO.map((r) => [...r]);
  const won = () => range(5).some((i) => b[i].every((v) => v < 0) || b.every((r) => r[i] < 0));
  let turn = 0;
  while (turn < calls.length && !won()) { for (const r of b) r.forEach((v, x) => { if (v === calls[turn]) r[x] = -1; }); turn++; }
  return { b, turn, won: won(), left: add(b.flat().filter((v) => v > 0)) };
}

const SEGMENTS = ["abcefg", "cf", "acdeg", "acdfg", "bcdf", "abdfg", "abdefg", "acf", "abcdefg", "abcdfg"];
const WIRES: Record<string, string> = { a: "d", b: "g", c: "a", d: "f", e: "b", f: "e", g: "c" };
export const scramble = (d: number) => [...SEGMENTS[d]].map((c) => WIRES[c]).sort().join("");

export const A: Record<string, Writeup> = {
  "2021-01": {
    language: "Python", when: "2021, day 1", title: "Is the sea floor going down?", code: code["2021-01"], source: src("01-python"),
    puzzle: "A submarine measures the depth below it, over and over. How often is a reading deeper than the one before?",
    input: { label: "Depths", initial: "120 130 125 140 150 145", max: 40 },
    trace: (s) => {
      const d = nums(s);
      if (d.length < 4) return "Type at least four depths, with spaces between them.";
      const win = range(d.length - 2).map((i) => add(d.slice(i, i + 3)));
      const ups = (xs: number[]) => xs.slice(1).filter((y, i) => xs[i] < y).length;
      return [
        step("x, *xs = depths", "Split off the first reading", "The star collects everything that is left. Now x is the previous reading, and the loop walks over the rest.", `x = ${d[0]}\nxs = ${d.slice(1).join(", ")}`),
        step("if x < y:…increments += 1", "Compare neighbours", "Count one whenever the next reading is bigger. Then y becomes the new x.", d.slice(1).map((y, i) => `${d[i]} → ${y}  ${d[i] < y ? "deeper" : "no"}`).join("\n") + `\ntotal: ${ups(d)}`),
        step("yield sum(depths[i:i+size])", "Part 2: smooth it first", "Single readings are noisy, so part 2 compares sums of three. yield hands them over one at a time, and the counting function from part 1 works on them unchanged.", `${win.join(", ")}\ntotal: ${ups(win)}`),
      ];
    },
  },

  "2021-02": {
    language: "Haskell", when: "2021, day 2", title: "Steering with a fold", code: code["2021-02"], source: src("02-haskell"),
    puzzle: "Follow a list of steering commands. Multiply how far you went by how deep you ended up.",
    input: { label: "Commands", initial: "forward 4\ndown 3\nforward 2\nup 1", max: 120, lines: 5 },
    trace: (s) => {
      const c = lines(s).map((l) => l.split(/\s+/));
      if (!c.length || c.some(([w, n, x]) => !["forward", "down", "up"].includes(w) || !/^\d{1,3}$/.test(n ?? "") || x)) return "Use lines like: forward 4, down 3 or up 1.";
      let [x, y, aim, y2] = [0, 0, 0, 0];
      const p1: string[] = [], p2: string[] = [];
      for (const [w, n] of c) {
        const by = Number(n);
        if (w === "forward") { x += by; y2 += aim * by; } else { y += w === "down" ? by : -by; aim = y; }
        p1.push(`${w} ${by}  →  [${x}, ${y}]`); p2.push(`${w} ${by}  →  [${x}, ${y2}, ${aim}]`);
      }
      return [
        step("foldl updatePosition [0, 0]", "Carry the position along", "Nothing changes in place in Haskell. A fold starts with [0, 0] and builds a new position from each command.", "start  →  [0, 0]"),
        step("updatePosition [x, y] (Forward by) = [x + by, y]…[x, y - by]", "One line per command", "There is no if. Haskell picks the line whose pattern fits the command.", p1.join("\n")),
        step("foldr (*) 1 . take 2", "Multiply the first two", "take 2 looks pointless here, since there are only two numbers. In part 2 there are three.", `${x} × ${y} = ${x * y}`),
        step("[x + by, y + aim * by, aim]", "Part 2: down only aims", "Now up and down tilt the submarine, and moving forward changes the depth. That takes a third number to remember, and take 2 drops it at the end.", `${p2.join("\n")}\n${x} × ${y2} = ${x * y2}`),
      ];
    },
  },

  "2021-03": {
    language: "TypeScript", when: "2021, day 3", title: "Let every column vote", code: code["2021-03"], source: src("03-typescript"),
    puzzle: "Take a list of binary numbers. Build a new number from the most common bit in each column.",
    input: { label: "Binary numbers", initial: "10110\n01100\n10011\n11101\n00110", max: 80, lines: 6 },
    trace: (s) => {
      const g = grid(s, /[01]/, 10, 12);
      if (!g || g.length < 2) return "Use two or more binary numbers of the same length, one per line.";
      const most = (rows: string[][], i: number) => { const n = rows.filter((r) => r[i] === "1").length; return n * 2 >= rows.length ? "1" : "0"; };
      const cols = range(g[0].length);
      if (cols.some((i) => new Set(g.map((r) => r[i])).size < 2)) return "This code needs both a 0 and a 1 in every column.";
      const gamma = cols.map((i) => most(g, i)).join(""), eps = [...gamma].map((b) => (b === "1" ? "0" : "1")).join("");
      let left = g; const log: string[] = [];
      for (const i of cols) {
        if (left.length === 1) break;
        if (new Set(left.map((r) => r[i])).size < 2) return "This code needs both a 0 and a 1 in every column it looks at. Try changing a number.";
        const b = most(left, i); left = left.filter((r) => r[i] === b);
        log.push(`column ${i + 1}, keep ${b}:  ${left.map((r) => r.join("")).join(" ")}`);
      }
      return [
        step("result.push(getCommonBit(bytes.map(byte => byte[i]), cmp));", "Read down a column", "map takes the same position from every number. That turns a column into a list that can be counted.", cols.map((i) => `column ${i + 1}:  ${g.map((r) => r[i]).join("")}`).join("\n")),
        step("counter[a] == counter[b] ? b : counter[a] > counter[b] ? a : b", "Pick the winner", "The rule is passed in as a function, so the same code can find the most common bit or the least common one. A tie goes to 1.", `most:   ${gamma}\nleast:  ${eps}`),
        step('parseInt( result.join(""), 2)', "Read it as binary", "The 2 tells parseInt which base to use.", `${gamma} = ${parseInt(gamma, 2)}\n${eps} = ${parseInt(eps, 2)}\nmultiplied: ${parseInt(gamma, 2) * parseInt(eps, 2)}`),
        step("bytes = bytes.filter(byte => byte[i] === getCommonBit(bytes.map(byte => byte[i]), cmp))", "Part 2: vote people out", "After each column, drop every number that disagrees with it. The next column only asks the ones that are left.", log.join("\n")),
      ];
    },
  },

  "2021-04": {
    language: "C", when: "2021, day 4", title: "Bingo with minus one", code: code["2021-04"], source: src("04-C"),
    puzzle: "Numbers are called one by one. Find the bingo board that wins, add up what is left on it and multiply by the last number called.",
    input: { label: "Numbers called. The board has 1 to 25", initial: "17 2 9 25 6 12 4", max: 70 },
    trace: (s) => {
      const calls = nums(s);
      if (!calls.length || calls.some((n) => n < 1 || n > 25)) return "Call some numbers from 1 to 25.";
      const { b, turn, won, left } = bingo(calls);
      const draw = (g: number[][]) => g.map((r) => r.map((v) => (v < 0 ? "xx" : String(v)).padStart(2)).join(" ")).join("\n");
      return [
        step("board[y][x] = -1;", "Cross out with a -1", "A bingo number is never negative, so -1 can mean “already called”. No second grid of true and false is needed.", draw(b)),
        step("if (board[y][x] != -1) {…break;", "Give up on a row early", "One number that is still there is enough to know the row hasn't won. Columns get a twin of this function.", won ? "A full line. This board wins." : "No full line yet."),
        step("while ((board_won = did_win_part1(game)) < 0) {…}", "Call until somebody wins", "The function returns the number of the winning board, or -1 if there is none. The loop keeps calling numbers while it gets -1.", won ? `won after ${plural(turn, "number")}` : "Still playing. The real program relies on somebody winning."),
        step("sum_of_unmarked * called_number", "Work out the score", "Everything that isn't -1 gets added up.", won ? `${left} × ${calls[turn - 1]} = ${left * calls[turn - 1]}` : "No score yet."),
      ];
    },
    after: { title: "C makes you do the shopping", text: "About half of the file is not bingo at all. It asks for memory, grows arrays when they fill up and gives everything back at the end." },
  },

  "2021-05": {
    language: "Java", when: "2021, day 5", title: "Drawing lines on a grid of zeros", code: code["2021-05"], source: src("05-java"),
    puzzle: "Draw a set of lines on a grid. On how many points do at least two of them overlap?",
    input: { label: "Lines, coordinates from 0 to 7", initial: "6,1 -> 1,1\n3,0 -> 3,5\n1,3 -> 5,7\n5,2 -> 1,6", max: 110, lines: 5 },
    trace: (s) => {
      const L = lines(s).map(nums);
      if (!L.length || L.some((l) => l.length !== 4 || l.some((n) => n < 0 || n > 7))) return "Use lines like 0,3 -> 5,3, with numbers from 0 to 7.";
      if (L.some(([a, b, c, d]) => a !== c && b !== d && Math.abs(a - c) !== Math.abs(b - d))) return "Lines must be straight, or diagonal at exactly 45 degrees.";
      const sorted = L.map(([a, b, c, d]) => (a > c || (a === c && b > d) ? [c, d, a, b] : [a, b, c, d]));
      const g = range(8).map(() => Array<number>(8).fill(0));
      for (const [a, b, c, d] of sorted) for (let i = 0; i <= Math.max(c - a, Math.abs(d - b)); i++) g[b + Math.sign(d - b) * i][a + Math.sign(c - a) * i]++;
      return [
        step("if (start[0] > end[0]…start = tmp;", "Always draw left to right", "Swapping the ends up front means x never has to count down. That removes half of the cases.", sorted.map(([a, b, c, d]) => `${a},${b} -> ${c},${d}`).join("\n")),
        step("return toX - fromX == -(toY - fromY);", "Which way does it lean?", "After the swap, a diagonal can only go up or down. This one line tells them apart.", sorted.map(([a, b, c, d]) => (b === d ? "flat" : a === c ? "upright" : c - a === -(d - b) ? "diagonal, y goes down" : "diagonal, y goes up")).join("\n")),
        step("space[y][x] += 1;", "Count visits, don't draw", "Every point starts at zero and goes up by one each time a line crosses it.", show(g.map((r) => r.map((v) => v || "."))," ")),
        step("space[y][x] += 1;", "Count the crossings", "What is left is counting the points above 1.", plural(g.flat().filter((v) => v > 1).length, "crossing")),
      ];
    },
  },

  "2021-06": {
    language: "Rust", when: "2021, day 6", title: "A billion fish in nine boxes", code: code["2021-06"], source: src("06-rust"),
    puzzle: "Every fish has a timer. When it runs out, the fish starts again at 6 and a new one appears at 8. How many are there after 256 days?",
    input: { label: "Timers, from 0 to 8", initial: "0, 3, 1, 7, 1, 0", max: 30 },
    trace: (s) => {
      const f = nums(s);
      if (!f.length || f.some((n) => n < 0 || n > 8)) return "Use timers from 0 to 8, with commas between them.";
      let d = range(9).map((i) => f.filter((x) => x === i).length);
      const start = d, next = (v: number[]) => { const r = [...v.slice(1), v[0]]; r[6] += v[0]; return r; };
      const log = range(5).map((i) => { if (i) d = next(d); return `day ${i}:  ${d.join(" ")}`; });
      const after = (n: number) => add(range(n).reduce((v) => next(v), start));
      return [
        step("days[*value] += 1;", "Count timers, not fish", "All fish with the same timer behave the same. So keep nine counters instead of a list that would never fit in memory.", `timer:  0 1 2 3 4 5 6 7 8\nfish:   ${start.join(" ")}`),
        step("let parents: usize = fishes[0];", "Who is having a baby?", "The fish at zero are the parents. Remember how many there are before everything moves.", `parents today: ${start[0]}`),
        step("fishes.rotate_left(1);", "A day passes", "Every timer drops by one, so every counter moves one box to the left. The zeros wrap around to box 8, which is exactly where the babies belong.", [...start.slice(1), start[0]].join(" ")),
        step("fishes[6] += parents;", "Parents start over", "The parents themselves go back to 6. That is the entire simulation.", log.join("\n")),
        step("fn next_day(mut fishes: Vec<usize>)", "Run it 256 times", "It takes nine numbers on the first day and nine numbers on the last.", `after 80 days:   ${after(80).toLocaleString("en")}\nafter 256 days:  ${after(256).toLocaleString("en")}`),
      ];
    },
  },

  "2021-07": {
    language: "OCaml", when: "2021, day 7", title: "Where should the crabs meet?", code: code["2021-07"], source: src("07-ocaml"),
    puzzle: "Crabs sit at different spots on a line. Find the spot where they can all meet using the least fuel.",
    input: { label: "Crab positions, up to 40", initial: "9, 1, 4, 2, 2, 12", max: 34 },
    trace: (s) => {
      const c = nums(s);
      if (c.length < 2 || c.some((n) => n < 0 || n > 40) || uniq(c).length < 2) return "Use at least two different positions from 0 to 40.";
      const lo = Math.min(...c), goals = range(Math.max(...c) - lo, lo + 1);
      const cost = (f: (n: number) => number) => goals.map((g) => add(c.map((x) => f(Math.abs(x - g)))));
      const one = cost((n) => n), two = cost((n) => (n * (n + 1)) / 2);
      const best = (v: number[]) => `spot ${goals[v.indexOf(Math.min(...v))]}, ${Math.min(...v)} fuel`;
      return [
        step("range (maxi - mini)", "List every meeting spot", "No clever maths. Write down each spot between the crabs and try them all.", goals.join(" ")),
        step("let attempt goal = data |> List.map (f goal) |> sum in", "Price one spot", "|> is a pipe: the list goes in on the left and comes out as a total. f is the price of one crab's trip, and it is passed in from outside.", goals.slice(0, 8).map((g, i) => `spot ${g}:  ${one[i]}`).join("\n") + (goals.length > 8 ? "\n…" : "")),
        step("List.map attempt |>\n    min_list;;", "Keep the cheapest", "Price every spot, then take the smallest total.", best(one)),
        step("n * ( n + 1) / 2", "Part 2: every step costs more", "The first step costs 1, the next 2, then 3. This formula adds them up without a loop. Everything else stays as it was.", best(two)),
      ];
    },
    after: { title: "One spot is never tried", text: "succ makes the list start at 1, so the spot of the leftmost crab itself is skipped. It only matters when most of the crabs are already there. Try 1, 1, 1, 5." },
  },

  "2021-08": {
    language: "C++", when: "2021, day 8", title: "Decoding a broken display with bits", code: code["2021-08"], source: src("08-cpp"),
    puzzle: "The wires of a digital display are mixed up. Work out which signal is which digit, using only the ten patterns you can see.",
    input: { label: "Digits to show on the broken display", initial: "2021", max: 4 },
    trace: (s) => {
      if (!/^\d{1,4}$/.test(s)) return "Type one to four digits.";
      const bits = (t: string) => [...t].reduce((v, c) => v | (1 << (c.charCodeAt(0) - 97)), 0);
      const name = (v: number) => [..."abcdefg"].filter((_, i) => v & (1 << i)).join("") || "-";
      const bin = (v: number) => v.toString(2).padStart(7, "0");
      const d = range(10).map((n) => bits(scramble(n))), all = [...d];
      // the same deductions as decode()
      const by = (n: number) => all.find((v) => name(v).length === n)!;
      const g = Array<number>(10).fill(0); g[1] = by(2); g[7] = by(3); g[4] = by(4); g[8] = by(7);
      const one = range(7).map((i) => 1 << i).filter((b) => g[1] & b);
      g[2] = one.map((b) => all.filter((v) => !(v & b))).find((m) => m.length === 1)![0];
      g[3] = all.find((v) => name(v & ~g[2]).length === 1 && v & ~g[2] && name(v & ~g[7]).length === 2)!;
      const a = g[7] & ~g[1], f = g[3] & ~g[2], c = g[1] & ~f, dd = g[3] & ~g[1] & g[4], e = g[2] & ~g[3], b = g[4] & ~g[1] & ~dd;
      g[0] = g[8] & ~dd; g[6] = g[8] & ~c; g[5] = g[6] & ~e; g[9] = g[8] & ~e;
      return [
        step("value |= 1 << by;", "Turn letters into bits", "There are seven segments, so a digit fits in seven bits. Each letter switches on one of them.", [...s].map((ch) => `${scramble(Number(ch)).padEnd(8)} ${bin(d[Number(ch)])}`).join("\n")),
        step("switch (bits.count()) {…case 7: digits[8] = observation; break;", "Four digits give themselves away", "1, 7, 4 and 8 are the only digits that light 2, 3, 4 and 7 segments. Counting the bits is enough.", [1, 7, 4, 8].map((n) => `${n} = ${name(g[n])}`).join("\n")),
        step("int a = digits[7] & ~digits[1];", "Subtract one digit from another", "& ~ means “but not in”. What a 7 has and a 1 doesn't is the top segment.", `${name(g[7])} without ${name(g[1])} = ${name(a)}`),
        step("int d = digits[3] & ~digits[1] & digits[4];…int b = digits[4] & ~digits[1] & ~d;", "Corner the rest", "After finding 2 and 3, the same trick isolates the other segments one by one.", `middle:        ${name(dd)}\nbottom left:   ${name(e)}\ntop left:      ${name(b)}`),
        step("digits[0] = digits[8] & ~d;…digits[9] = digits[8] & ~e;", "Build the digits that are left", "An 8 without its middle is a 0. An 8 without its bottom left is a 9. Now the display can be read.", [...s].map((ch) => `${scramble(Number(ch)).padEnd(8)} ${g.indexOf(d[Number(ch)])}`).join("\n")),
      ];
    },
  },

  "2021-09": {
    language: "Minecraft", when: "2021, day 9", title: "Armour stands that compare notes", code: code["2021-09"], source: src("09-minecraft"),
    puzzle: "On a map of heights, find every point that is lower than all of its neighbours. Then find how big the basins around them are.",
    input: { label: "Height map", initial: "972898\n971898\n299916\n468949", max: 70, lines: 6 },
    trace: (s) => {
      const g = grid(s, /\d/, 8, 8)?.map((r) => r.map(Number));
      if (!g) return "Use rows of digits, all the same length, up to 8 by 8.";
      const around = (x: number, y: number) => NEXT.map(([dx, dy]) => [x + dx, y + dy]).filter(([a, b]) => g[b]?.[a] !== undefined);
      const lows = g.flatMap((r, y) => r.flatMap((v, x) => (v < Math.min(999, ...around(x, y).map(([a, b]) => g[b][a])) ? [[x, y]] : [])));
      const id = g.map((r) => r.map(() => 0));
      lows.forEach(([x, y], i) => { const todo = [[x, y]]; id[y][x] = i + 1; while (todo.length) { const [a, b] = todo.pop()!; for (const [c, d] of around(a, b)) if (!id[d][c] && g[d][c] <= 8) { id[d][c] = i + 1; todo.push([c, d]); } } });
      const sizes = lows.map((_, i) => id.flat().filter((v) => v === i + 1).length), top = [...sizes].sort((a, b) => b - a).slice(0, 3);
      return [
        step("scoreboard players set lowest vars 999", "Every digit is an armour stand", "A script turns the input into armour stands floating in the world, one per digit. Their height value is a score. Each stand starts by assuming the lowest neighbour is 999.", `${plural(g.flat().length, "armour stand")}\n${show(g)}`),
        step("execute positioned ~1 ~ ~ run scoreboard players operation lowest vars < @e", "Ask the neighbours", "~1 means one block over. The < is Minecraft's way to say “keep the smaller number”. Four commands ask four neighbours, and at the edge of the map there is nobody to answer.", lows.map(([x, y]) => `the ${g[y][x]} at column ${x + 1}, row ${y + 1}: lowest neighbour ${Math.min(999, ...around(x, y).map(([a, b]) => g[b][a]))}`).join("\n") || "Nobody is lower than all of its neighbours."),
        step("run tag @s add lowest", "Stick a tag on the winners", "@s is the stand running the command. The answer to part 1 is every low point plus one, added up. The code also makes the winners glow.", `${lows.map(([x, y]) => g[y][x] + 1).join(" + ") || "0"} = ${add(lows.map(([x, y]) => g[y][x] + 1))}`),
        step("execute positioned ~1 ~ ~ as @e[tag=!visited,distance=0,scores={values=..8}] at @s run function part2:spread", "Part 2: pass it on", "The function calls itself on every neighbour that hasn't been visited. scores={values=..8} stops it at the 9s, which are the ridges between basins.", show(id.map((r) => r.map((v) => (v ? String.fromCharCode(64 + v) : "."))))),
        step("basins = @s basins", "Multiply the three largest", "Each stand carries the number of its basin, so measuring a basin is counting stands.", sizes.length < 3 ? `sizes: ${sizes.join(", ")}\nThe puzzle needs at least three basins.` : `${top.join(" × ")} = ${top.reduce((a, b) => a * b)}`),
      ];
    },
    after: { title: "It needs a longer leash", text: "Minecraft stops a chain of commands that gets too long. The install step raises maxCommandChainLength to 655,360, so the recursion can finish." },
  },

  "2021-10": {
    language: "Pascal", when: "2021, day 10", title: "A stack that knows what comes next", code: code["2021-10"], source: src("10-pascal"),
    puzzle: "Lines of brackets should close in the right order. Find the first bracket that closes the wrong one.",
    input: { label: "Brackets", initial: "[{}<(>]", max: 24 },
    trace: (s) => {
      if (!/^[()[\]{}<>]+$/.test(s)) return "Use only brackets: ( ) [ ] { } < >";
      const O = "([{<", C = ")]}>", st: string[] = [], log: string[] = [];
      let bad = "";
      for (const c of s) {
        if (O.includes(c)) st.push(c);
        else { const t = st.pop(); if (!t) return "That closes a bracket that was never opened."; if (O.indexOf(t) !== C.indexOf(c)) { bad = `${t} was open, but ${c} came`; log.push(`${c}   wrong`); break; } }
        log.push(`${c}   ${st.join("") || "empty"}`);
      }
      const last = [...log].pop()!, sc = bad ? [3, 57, 1197, 25137][C.indexOf(last[0])] : 0;
      let score = 0; const fix = [...st].reverse().map((t) => { score = score * 5 + O.indexOf(t) + 1; return `${C[O.indexOf(t)]}   ${score}`; });
      return [
        step("seen_stack.push(c_obj);", "Remember what is open", "Every opening bracket goes on top of a pile. Pascal's stack only takes objects, so each character gets wrapped in one first.", log.join("\n")),
        step("If (pos(top.value, OPEN_BRACKETS) <> pos(c, CLOSE_BRACKETS)) Then", "Do they belong together?", "Both lists are in the same order. So a pair fits when both brackets have the same position in their list.", bad || "Every pair fits."),
        step("SCORE_MAP[pos(c, CLOSE_BRACKETS)]", "Look up the penalty", "That position picks the score too.", bad ? `${last[0]} costs ${sc}` : "Nothing wrong, so 0."),
        step("score := score * 5 + SCORE_MAP[pos(top.value, OPEN_BRACKETS)];", "Part 2: finish the line", "If nothing was wrong, whatever is still on the pile is what's missing. Taking it off from the top gives the right order.", bad ? "Broken lines are skipped here. Try [{(<" : fix.join("\n") || "Nothing is missing."),
      ];
    },
  },

  "2021-11": {
    language: "C#", when: "2021, day 11", title: "Octopuses that set each other off", code: code["2021-11"], source: src("11-csharp"),
    puzzle: "Each octopus gains energy every step. Above 9 it flashes, which gives energy to everyone around it, and may set them off too.",
    input: { label: "Energy levels", initial: "8119\n1991\n1891\n3115", max: 54, lines: 5 },
    trace: (s) => {
      const g0 = grid(s, /\d/, 6, 6)?.map((r) => r.map(Number));
      if (!g0) return "Use rows of digits, all the same length, up to 6 by 6.";
      const run = (g: number[][]) => {
        const v = g.map((r) => r.map((n) => n + 1)), up = v.map((r) => [...r]), done = v.map((r) => r.map(() => false));
        const todo = v.flatMap((r, y) => r.flatMap((n, x) => (n > 9 ? [[x, y]] : []))); const first = todo.length; let n = 0;
        while (todo.length) { const [x, y] = todo.pop()!; if (done[y][x]) continue; done[y][x] = true; n++; for (const dy of [-1, 0, 1]) for (const dx of [-1, 0, 1]) if (v[y + dy]?.[x + dx] !== undefined && ++v[y + dy][x + dx] > 9 && !done[y + dy][x + dx]) todo.push([x + dx, y + dy]); }
        return { up, first, n, end: v.map((r) => r.map((e) => (e > 9 ? 0 : e))) };
      };
      const one = run(g0);
      let g = g0, total = 0, sync = 0;
      for (let i = 1; i <= 2000 && (i <= 100 || !sync); i++) { const r = run(g); g = r.end; if (i <= 100) total += r.n; if (!sync && r.n === g.flat().length) sync = i; }
      return [
        step("grid[y][x] += 1;", "Everyone gains one", "A step starts by charging each octopus.", show(one.up, " ")),
        step("charged.Push((x, y));", "Queue up whoever is over 9", "Flashing right away would get messy. A charged octopus goes on a stack instead, and waits its turn.", `${plural(one.first, "octopus", "octopuses")} ready to flash`),
        step("if (flashed.Contains((x, y))) continue;…ChargeOctopus(grid, (x1, y1));", "Flash, and charge the neighbours", "Neighbours may end up on the stack more than once, but each octopus can only flash once per step. When the stack is empty, the chain reaction is over.", `${plural(one.n, "flash", "flashes")} in this step`),
        step("grid[y][x] = 0;", "Everyone who flashed starts over", "The code runs this step 100 times and counts the flashes.", `${show(one.end, " ")}\n\nafter 100 steps: ${plural(total, "flash", "flashes")}`),
        step("while (charged.Count > 0)", "Part 2: all at once", "Sooner or later they fall into rhythm. Part 2 repeats the step until every energy level is zero.", sync ? `all together at step ${sync}` : "Not in the first 2,000 steps."),
      ];
    },
  },

  "2021-12": {
    language: "Julia", when: "2021, day 12", title: "Every way through the caves", code: code["2021-12"], source: src("12-julia"),
    puzzle: "Count the paths from start to end through a cave system. Small caves, in lowercase, may be visited once. Big ones, as often as you like.",
    input: { label: "Tunnels", initial: "start-A\nstart-b\nA-b\nA-c\nA-end\nb-end", max: 90, lines: 7 },
    trace: (s) => {
      const E = lines(s).map((l) => l.split("-"));
      if (!E.length || E.length > 9 || E.some((e) => e.length !== 2 || e.some((c) => !/^([A-Z]+|[a-z]+)$/.test(c)))) return "Use lines like start-A or b-end, nine at most.";
      if (E.some((e) => e.every((c) => /[A-Z]/.test(c)))) return "Two big caves next to each other would make endless paths.";
      const edges: Record<string, string[]> = {};
      for (const [a, b] of E) { (edges[a] ??= []).push(b); (edges[b] ??= []).push(a); }
      if (!edges.start || !edges.end) return "There has to be a start and an end.";
      const walk = (at: string, seen: string[], twice: boolean, path: string): string[] => edges[at].flatMap((o) => {
        if (o === "end") return [`${path} end`]; if (o === "start") return [];
        const again = /[a-z]/.test(o) && seen.includes(o); if (again && twice) return [];
        return walk(o, /[a-z]/.test(o) ? [...seen, o] : seen, twice || again, `${path} ${o}`);
      });
      const p1 = walk("start", [], true, "start"), p2 = walk("start", [], false, "start");
      return [
        step("for option in edges[current]", "Try every tunnel", "Standing in a cave, look at each way out. This is a depth first search: follow one path to its end, then come back and try the next.", Object.entries(edges).map(([k, v]) => `${k}: ${v.join(", ")}`).join("\n")),
        step("visited_copy = copy(visited)", "Everyone carries their own list", "Each branch gets a copy of the visited caves. What happens on one path can't spoil another.", p1.slice(0, 6).join("\n") + (p1.length > 6 ? "\n…" : "") || "No way through."),
        step("paths += dfs(", "Add up what comes back", "The function calls itself, and every call returns how many paths it found.", plural(p1.length, "path")),
        step('result = dfs(edges, "start", [], true)…result = dfs(edges, "start", [], false)', "Part 2 flips one switch", "Now a single small cave may be visited twice. Part 1 is the same search, told from the beginning that its second visit has already been used.", plural(p2.length, "path")),
      ];
    },
  },
};
