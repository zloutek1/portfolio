// PROTOTYPE. Walkthroughs of the Excel days, shown inside the spreadsheet. The main formula comes from the catalogue; helper formulas are copied
// from the workbooks into excelExtras.json. `extra: 1` on a step means the second helper. The JS ports below recalculate the sheet.
import extras from "./excelExtras.json";
import { add, grid, lines, nums, range, uniq, type SheetStep, type SheetWriteup } from "./kit";
import { bingo, scramble } from "./w2021a";

const fx = (id: string) => (extras as Record<string, { name: string; text: string }[]>)[id];
const big = (n: number) => n.toLocaleString("en");
const s = (mark: string, title: string, note: string, more: Omit<SheetStep, "mark" | "title" | "note"> = {}): SheetStep => ({ mark, title, note, ...more });
const col = (v: (string | number)[]) => v.map((x) => [x]);

const Y2021: Record<string, SheetWriteup> = {
  "2021-01": {
    title: "Is it getting deeper?", text: "Type some depths. The sheet counts how often one is bigger than the one before.",
    input: { label: "Depths", initial: "120 130 125 140 150 145", max: 40 }, answer: "Increases", extra: fx("2021-01"),
    trace: (t) => {
      const d = nums(t); if (d.length < 4 || d.length > 9) return "Use four to nine depths, with spaces between them.";
      const up = (v: number[]) => v.slice(1).map((y, i) => Number(v[i] < y)), win = range(d.length - 2).map((i) => add(d.slice(i, i + 3)));
      return { answer: add(up(d)), steps: [
        s("A1<A2", "Compare with the row below", "This formula is copied all the way down. Excel moves the references along, so every row looks at its own neighbour.", { head: ["Depth", "Deeper?"], cells: d.map((v, i) => [v, i ? up(d)[i - 1] : ""]), hi: (r, c) => c === 1 && r > 0 && up(d)[r - 1] === 1 }),
        s("SUM(B2:B2000)", "Add up the ones", "One for yes and zero for no means the sum is the count.", { extra: 0, cells: [[add(up(d))]] }),
        s("SUM(A1:A3)", "Part 2: groups of three", "Single readings jump around, so part 2 compares sums of three. ISTEXT checks if the list has run out: the last two rows have no full group.", { extra: 1, head: ["Sum of 3", "Deeper?"], cells: win.map((v, i) => [v, i ? up(win)[i - 1] : ""]), hi: (r, c) => c === 1 && r > 0 && up(win)[r - 1] === 1, value: `${win.join(", ")}\n${add(up(win))} increases` }),
      ] };
    },
  },

  "2021-02": {
    title: "Steering, one row at a time", text: "Each row knows the command and the position above it. Nothing else is needed.",
    input: { label: "Commands", initial: "forward 4\ndown 3\nforward 2\nup 1", max: 100, lines: 4 }, answer: "Distance × depth", extra: fx("2021-02"),
    trace: (t) => {
      const c = lines(t).map((l) => l.match(/^(forward|down|up) (\d{1,3})$/)); if (!c.length || c.length > 8 || c.some((m) => !m)) return "Use up to eight lines like forward 4, down 3 or up 1.";
      let x = 0, y = 0, a = 0, y2 = 0; const one: (string | number)[][] = [["start", 0, 0]], two: (string | number)[][] = [["start", 0, 0, 0]];
      for (const m of c) { const n = Number(m![2]); if (m![1] === "forward") { x += n; y2 += n * a; } else { y += m![1] === "down" ? n : -n; a = y; } one.push([m![0], x, y]); two.push([m![0], x, y2, a]); }
      return { answer: big(x * y), steps: [
        s('LEFT(A3, FIND(" ", A3)-1)', "Cut the command in two", "FIND looks for the space. LEFT takes everything before it, and a twin formula takes the number after it.", { extra: 0, head: ["Command", "Amount"], cells: c.map((m) => [m![1], m![2]]) }),
        s('IF(B3="forward", D2+C3, D2)', "Forward changes the distance", "Take the distance from the row above. If the command is forward, add the amount.", { extra: 1, head: ["Command", "Distance"], cells: one.map((r) => [r[0], r[1]]), hi: (_, k) => k === 1 }),
        s('IF(B3="up",E2-C3,\n  E2)', "Down and up change the depth", "The same idea with two cases. Anything else keeps the old depth.", { head: ["Command", "Distance", "Depth"], cells: one, hi: (_, k) => k === 2 }),
        s("F2*G2", "Multiply the last row", "Two helper cells pick the last distance and the last depth.", { extra: 2, cells: [[x, "×", y], ["", "=", x * y]] }),
        s('IF(B3="forward", E2+C3*F2, E2)', "Part 2: one more column", "Now up and down only tilt the submarine. That tilt gets its own column, and the depth changes when moving forward.", { extra: 3, head: ["Command", "Dist.", "Depth", "Aim"], cells: two, hi: (_, k) => k === 2, value: `${x} × ${y2} = ${big(x * y2)}` }),
      ] };
    },
  },

  "2021-03": {
    title: "Vote, then filter", text: "Find the most common bit in the first column and keep only the numbers that have it. Then do the next column.",
    input: { label: "Binary numbers", initial: "10110\n01100\n10011\n11101\n00110", max: 70, lines: 4 }, answer: "The one that is left", extra: fx("2021-03"),
    trace: (t) => {
      const g = grid(t, /[01]/, 8, 9); if (!g || g.length < 2) return "Use two to nine binary numbers of the same length, one per line.";
      let left = g; const lists = [left], bits: number[] = [];
      for (const i of range(g[0].length)) { const n = left.filter((r) => r[i] === "1").length, b = n === left.length || n === 0 ? Number(left[0][i]) : Number(n * 2 >= left.length); bits.push(b); left = left.filter((r) => Number(r[i]) === b); lists.push(left); }
      const ones = g.filter((r) => r[0] === "1").length, show = lists.slice(0, 5), tall = Math.max(...show.map((l) => l.length));
      return { answer: parseInt(left[0].join(""), 2), steps: [
        s("INT(RIGHT(LEFT(A2#, COLUMN(A:A)), 1))", "Pick one bit from every number", "LEFT takes the first few characters and RIGHT keeps the last of those. COLUMN(A:A) is just 1. One column over it turns into 2, so the formula can be copied sideways.", { extra: 0, head: ["Number", "Bit 1"], cells: g.map((r) => [r.join(""), r[0]]), hi: (_, c) => c === 1 }),
        s("TRANSPOSE(COUNTIF(B5#, {0,1}))", "Count zeros and ones", "Giving COUNTIF a list of two things to look for returns two counts.", { head: ["Zeros", "Ones"], cells: [[g.length - ones, ones]] }),
        s("IF(INDEX(occurences, 1) = INDEX(occurences, 2), 1, INT(INDEX(occurences, 1) < INDEX(occurences, 2)))", "The most common one wins", "A tie goes to 1. Otherwise the comparison gives TRUE or FALSE, and INT makes that 1 or 0.", { cells: [[bits[0]]] }),
        s("FILTER(A2#", "Keep the ones that agree", "The # means “this cell and everything that spills out of it”. So the list can get shorter without anybody changing a range.", { extra: 1, cells: col(lists[1].map((r) => r.join(""))) }),
        s("IFNA(INDEX(B5#, MATCH(common,B5#, 0)), B5)", "Repeat for every column", "The same pair of formulas is copied to the right until one number is left. If all remaining numbers have the same bit, the most common one may not exist, so IFNA takes what is there.", { head: show.map((_, i) => (i ? `Bit ${i}` : "All")), cells: range(tall).map((r) => show.map((l) => l[r]?.join("") ?? "")), value: `${left[0].join("")} = ${parseInt(left[0].join(""), 2)}` }),
      ] };
    },
  },

  "2021-04": {
    title: "Bingo that remembers every turn", text: "The board has the numbers 1 to 25. Call some, and the sheet makes a new copy of the board each turn.",
    input: { label: "Numbers called", initial: "17 2 9 25 6 12 4", max: 70 }, answer: "Score", extra: fx("2021-04"),
    trace: (t) => {
      const calls = nums(t); if (!calls.length || calls.some((n) => n < 1 || n > 25)) return "Call some numbers from 1 to 25.";
      const start = bingo([]).b, one = bingo(calls.slice(0, 1)).b, { b, turn, won, left } = bingo(calls), x = (v: number) => (v < 0 ? "xx" : v), pic = (g: number[][]) => g.map((r) => r.map(x)), hit = (g: number[][]) => (r: number, c: number) => g[r]?.[c] < 0;
      return { answer: won ? big(left * calls[turn - 1]) : "Nobody won", steps: [
        s("G8:K12", "Start from the board above", "Every turn gets its own board, six rows below the last one. This formula reads all 25 cells of the previous one together.", { cells: start }),
        s('IF(G8:K12 = $B14, "xx", G8:K12)', "Cross out the number", "$B14 is the number called this turn. Where a cell matches it becomes xx, and everything else is copied down.", { cells: pic(one), hi: hit(one), value: `${calls[0]} is called` }),
        s('IF($B14 = "", ""', "Stop when the calls run out", "The formula is copied far down. Rows without a number stay empty.", { cells: pic(b), hi: hit(b), value: won ? `somebody wins on turn ${turn}` : `${turn} numbers called, no full line yet` }),
        s("SUM(IFERROR(INT(winning_board), 0))", "Add what is left", "xx can't be turned into a number, so INT fails and IFERROR makes it a zero. That way the crossed out cells don't count.", { extra: 0, cells: [["Left on the board", left]] }),
        s("D8*D10", "Times the last number", "Because no turn is ever overwritten, you can scroll up and watch the whole game.", { extra: 1, cells: won ? [[left, "×", calls[turn - 1]], ["", "=", left * calls[turn - 1]]] : [["No winner yet"]] }),
      ] };
    },
  },

  "2021-05": {
    title: "A picture made of formulas", text: "Every cell of the drawing asks how many lines run through it. The sheet is the grid.",
    input: { label: "Straight lines, coordinates 0 to 7", initial: "6,1 -> 1,1\n3,0 -> 3,5\n0,4 -> 7,4\n5,1 -> 5,6", max: 100, lines: 4 }, answer: "Crossings", extra: fx("2021-05"),
    trace: (t) => {
      const L = lines(t).map((l) => l.match(/^(\d),(\d) -> (\d),(\d)$/)?.slice(1).map(Number) ?? []);
      if (!L.length || L.length > 8 || L.some((l) => !l.length || l.some((n) => n > 7) || (l[0] !== l[2] && l[1] !== l[3]))) return "Use lines like 6,1 -> 1,1, straight across or straight down, from 0 to 7.";
      const o = L.map(([a, b, c, d]) => [Math.min(a, c), Math.min(b, d), Math.max(a, c), Math.max(b, d)]), up = o.filter((l) => l[0] === l[2]);
      const g = range(8).map((y) => range(8).map((x) => o.filter(([a, b, c, d]) => a <= x && x <= c && b <= y && y <= d).length));
      return { answer: g.flat().filter((v) => v > 1).length, steps: [
        s('INT(LEFT(A2#, FIND(",",A2#) - 1))', "Take the text apart", "Everything before the first comma is x1. Three longer relatives of this formula find the other numbers.", { extra: 0, head: ["x1", "y1", "x2", "y2"], cells: L }),
        s("IF(B2#<=D2#,B2#,D2#)", "Small numbers first", "Some lines are written from right to left. Putting the smaller number first means later formulas only have to ask “is it between?”.", { extra: 1, head: ["x1", "y1", "x2", "y2"], cells: o }),
        s("FILTER(ROW($G$2#),$G$2#=$I$2#)", "Sort out the directions", "If both x are the same, the line goes straight down. Those get their own list, and so do the ones going across.", { extra: 2, head: ["x", "from y", "to y"], cells: up.length ? up.map((l) => [l[0], l[1], l[3]]) : [["none", "", ""]] }),
        s("IF(left <= y, IF(y <= right, 1, 0), 0)", "Every cell looks at every line", "A cell knows its own x and y from its place on the sheet. It finds the lines in its column and row and counts those that reach it.", { extra: 3, cells: g.map((r) => r.map((v) => v || ".")), hi: (r, c) => g[r]?.[c] > 0 }),
        s("SUM(IF(values>1, 1, 0))", "Count the busy cells", "Dots become zeros, and whatever is above 1 is a crossing.", { cells: g.map((r) => r.map((v) => v || ".")), hi: (r, c) => g[r]?.[c] > 1, value: `${g.flat().filter((v) => v > 1).length} crossings` }),
      ] };
    },
  },

  "2021-06": {
    title: "Fish, one row per day", text: "Nine columns hold the number of fish for each timer. A new day is a new row.",
    input: { label: "Timers, from 0 to 8", initial: "0, 3, 1, 7, 1, 0", max: 30 }, answer: "Fish after 80 days", extra: fx("2021-06"),
    trace: (t) => {
      const f = nums(t); if (!f.length || f.some((n) => n < 0 || n > 8)) return "Use timers from 0 to 8, with commas between them.";
      const next = (v: number[]) => { const r = [...v.slice(1), v[0]]; r[6] += v[0]; return r; }, first = range(9).map((i) => f.filter((x) => x === i).length), days = [first]; while (days.length <= 256) days.push(next(days[days.length - 1]));
      const head = ["Day", ...range(9).map(String)], rows = days.slice(0, 8).map((d, i) => [i, ...d]);
      return { answer: big(add(days[80])), steps: [
        s("COUNTIF($C$2:$C$641, H1)", "Count the timers", "It doesn't matter which fish is which. Only how many share a timer.", { extra: 0, head, cells: rows.slice(0, 1) }),
        s("I2:N2", "Everybody moves one to the left", "This single formula copies six cells from the row above, shifted by one. That is every timer from 0 to 5 done.", { extra: 1, head, cells: rows.slice(0, 2), hi: (r, c) => r === 1 && c > 0 && c < 7 }),
        s("H2+O2", "Two groups meet at 6", "Fish that had 7 left arrive here, and so do the parents who just started over.", { head, cells: rows.slice(0, 2), hi: (r, c) => r === 1 && c === 7, value: `${first[0]} + ${first[7]} = ${days[1][6]}` }),
        s("SUM(H2:P2)", "Fill down", "Select the row, drag it down 256 times, and the days pass. The last column adds up each row.", { extra: 3, head, cells: rows, value: `day 80: ${big(add(days[80]))}\nday 256: ${big(add(days[256]))}` }),
      ] };
    },
  },

  "2021-07": {
    title: "Every crab, every meeting spot", text: "One row per crab and one column per place to meet. The cheapest column wins.",
    input: { label: "Crab positions, from 0 to 9", initial: "9, 1, 4, 2, 2, 7", max: 24 }, answer: "Least fuel", extra: fx("2021-07"),
    trace: (t) => {
      const c = nums(t), lo = Math.min(...c), hi = Math.max(...c); if (c.length < 2 || c.length > 7 || lo < 0 || hi > 9 || lo === hi) return "Use two to seven positions from 0 to 9, not all the same.";
      const goals = range(hi - lo, lo), tab = (f: (n: number) => number) => c.map((x) => [x, ...goals.map((g) => f(Math.abs(x - g)))]), one = tab((n) => n), two = tab((n) => (n * (n + 1)) / 2);
      const sums = (v: number[][]) => goals.map((_, i) => add(v.map((r) => r[i + 1]))), a = sums(one), b = sums(two), head = ["Crab", ...goals.map(String)], best = (v: number[]) => v.indexOf(Math.min(...v)) + 1;
      return { answer: Math.min(...a), steps: [
        s('IF(H2+1 < $F$4, H2+1, "")', "Number the columns", "F3 and F4 hold the smallest and largest position. Each column is one more than the last until the largest is reached. IFERROR keeps the cells after that empty.", { cells: [goals], value: goals.join(" ") }),
        s("ABS($C3 - H$2)", "How far does each crab go?", "The dollar signs pin one half of each reference. The crab always comes from column C and the meeting spot always from row 2, wherever the formula is copied.", { extra: 1, head, cells: one }),
        s("SUM(H3:H26)", "Add up each column", "The total sits above its column. The smallest total is the answer.", { extra: 2, head, cells: [...one, ["Sum", ...a]], hi: (_, k) => k === best(a), value: `meet at ${goals[best(a) - 1]}, fuel ${Math.min(...a)}` }),
        s("n*(n+1)/2", "Part 2: longer trips cost more", "The first step costs 1, the second 2, and so on. Only the formula inside the table changes.", { extra: 3, head, cells: [...two, ["Sum", ...b]], hi: (_, k) => k === best(b), value: `meet at ${goals[best(b) - 1]}, fuel ${Math.min(...b)}` }),
      ] };
    },
  },

  "2021-08": {
    title: "Reading a display with crossed wires", text: "Type digits. They light up the wrong segments, and the sheet works out what they were.",
    input: { label: "Up to four digits", initial: "1748", max: 4 }, answer: "Easy digits", extra: fx("2021-08"),
    trace: (t) => {
      if (!/^\d{1,4}$/.test(t)) return "Type one to four digits.";
      const d = [...t].map(Number), sorted = d.map(scramble), raw = sorted.map((w, i) => w.slice(i + 1) + w.slice(0, i + 1)), easy = d.filter((n) => [1, 4, 7, 8].includes(n)).length, n = (k: number) => sorted.filter((w) => w.length === k).length;
      return { answer: easy, steps: [
        s("TRIM(MID($B$3,C3+1,D3-C3-1))", "Cut out one word", "C3 and D3 hold the positions of two spaces. The word sits between them.", { cells: col(raw) }),
        s('SORT(MID(text,ROW(INDIRECT("1:"&LEN(text))),1))', "Split it into letters and sort", "ROW(INDIRECT(“1:5”)) is an old trick to get the numbers 1 to 5. MID uses them to pick the letters one by one.", { cells: raw.map((w) => [...w].sort()), value: [...raw[0]].join(" ") + "  →  " + [...sorted[0]].join(" ") }),
        s('TEXTJOIN("",TRUE,sorted)', "Glue it back together", "The segments of a digit can be listed in any order. Once they are sorted, the same digit always gives the same word.", { cells: raw.map((w, i) => [w, sorted[i]]) }),
        s("SUM(INT(LEN($D6:$G6)=2))", "Part 1: count by length", "Only the 1 has two segments. The 4, 7 and 8 also have a length of their own, so three copies of this formula look for 4, 3 and 7.", { extra: 0, head: ["1s", "4s", "7s", "8s"], cells: [[n(2), n(4), n(3), n(7)]], value: `${easy} easy digits` }),
        s("MATCH(D6, $O$4:$X$4, 0)", "Part 2: look up the rest", "The second sheet works out the word for every digit. Because all words are sorted, reading the display is a plain lookup.", { extra: 3, cells: d.map((v, i) => [sorted[i], v]), hi: (_, c) => c === 1, value: d.join("") }),
      ] };
    },
  },
};

const Y2023: Record<string, SheetWriteup> = {
  "2023-02": {
    title: "Could this bag hold those cubes?", text: "Each game shows a few handfuls of cubes. The bag has 12 red, 13 green and 14 blue ones.",
    input: { label: "One game", initial: "Game 7: 5 blue, 11 red; 2 green, 12 red; 9 green, 14 blue", max: 90, lines: 3 }, answer: "Game counts for", extra: fx("2023-02"),
    trace: (t) => {
      const m = t.trim().match(/^Game (\d+): (.+)$/), hands = m?.[2].split("; ").map((h) => h.split(", ")) ?? [];
      if (!m || hands.length > 6 || hands.some((h) => h.some((p) => !/^\d+ (red|green|blue)$/.test(p)))) return "Write it like Game 7: 5 blue, 11 red; 2 green. Commas inside a handful, semicolons between them.";
      const C = ["red", "green", "blue"], limit = [12, 13, 14], count = hands.map((h) => C.map((c) => Number(h.find((p) => p.endsWith(c))?.split(" ")[0] ?? 0))), max = C.map((_, i) => Math.max(0, ...count.map((h) => h[i]))), ok = max.every((v, i) => v <= limit[i]);
      return { answer: ok ? Number(m[1]) : 0, steps: [
        s('INT(SUBSTITUTE(CHOOSECOLS(source, 1), "Game ", ""))', "Find the game number", "The text is split at the colon. Removing the word “Game” leaves the number.", { cells: [[Number(m[1])]] }),
        s('TEXTSPLIT(INDEX(CHOOSECOLS(source, 2), 1), "; ")', "One handful at a time", "Splitting the second half at the semicolons gives the handfuls.", { cells: col(hands.map((h) => h.join(", "))) }),
        s('MATCH({"red";"green";"blue"},colors,0)', "Put the colours in order", "Handfuls list their colours in any order and leave some out. Looking for all three in a fixed order lines them up, and a missing one becomes 0.", { head: C, cells: count }),
        s("BYROW(combined,LAMBDA(row,MAX(row)))", "The biggest handful decides", "The formula lays the handfuls side by side and takes the largest number of each colour.", { cells: C.map((c, i) => [c, ...count.map((h) => h[i]), max[i]]).slice(0, 3), hi: (_, c) => c === count.length + 1, value: C.map((c, i) => `${c}: ${max[i]}`).join("\n") }),
        s("INDEX(max_counts<=$D$2#, SEQUENCE(3), SEQUENCE(3))", "Compare, and take the diagonal", "The limits lie in a row but the maximums stand in a column, so Excel compares every colour with every limit. Only the diagonal compares red with red.", { head: ["", ...limit.map((v) => `≤ ${v}`)], cells: max.map((v, i) => [`${C[i]} ${v}`, ...limit.map((l) => (v <= l ? "TRUE" : "FALSE"))]), hi: (r, c) => c === r + 1 }),
        s("is_possible * id", "Yes times the number", "TRUE counts as 1 and FALSE as 0. So a possible game gives its number, and an impossible one gives nothing. A1 then adds up all the games.", { cells: [[ok ? "TRUE" : "FALSE", "×", Number(m[1])], ["", "=", ok ? Number(m[1]) : 0]] }),
      ] };
    },
  },

  "2023-03": {
    title: "Numbers that touch a symbol", text: "A drawing full of numbers and symbols. Only numbers with a symbol next to them count, corners included.",
    input: { label: "Drawing", initial: "48..107.\n...*....\n.33...92\n....#...\n715..6..", max: 90, lines: 5 }, answer: "Sum", extra: fx("2023-03"),
    trace: (t) => {
      const g = grid(t, /[\d.*#+$%&/@=-]/, 10, 8); if (!g) return "Use rows of the same length, up to 10 wide and 8 tall, with digits, dots and symbols like * or #.";
      const w = g[0].length, digit = (c?: string) => c !== undefined && /\d/.test(c), sym = (c?: string) => c !== undefined && c !== "." && !digit(c);
      const touch = g.map((r, y) => r.map((c, x) => digit(c) && range(9).some((i) => sym(g[y - 1 + Math.floor(i / 3)]?.[x - 1 + (i % 3)]))));
      const v = g.flat().map((c) => (digit(c) ? c : ".")), start = touch.flat(); let mask = start; const once = (m: boolean[]) => v.map((c, i) => c !== "." && (m[i] || m[i - 1] || (i + 1 < v.length && m[i + 1]))) as boolean[];
      for (const _ of range(4)) { void _; mask = once(mask); }
      const found = v.map((c, i) => (mask[i] ? c : ".")).join("").split(".").filter(Boolean).map(Number), pic = (m: boolean[]) => g.map((r, y) => r.map((_, x) => (m[y * w + x] ? v[y * w + x] : "."))), on = (m: boolean[]) => (r: number, c: number) => m[r * w + c];
      return { answer: big(add(found)), steps: [
        s("OFFSET(cell,-1,-1,3,3)", "Look around every cell", "OFFSET returns the three by three box around a cell.", { cells: g, hi: (r, c) => sym(g[r]?.[c]) }),
        s("IF(OR(mask) * ISNUMBER(INT(cell)), 1, \".\")", "Is this a digit next to a symbol?", "A symbol is anything that isn't a dot, isn't empty and can't be turned into a number.", { cells: pic(start), hi: on(start) }),
        s('CONCAT(IFERROR(B3#+0,"."))', "Lay it out as one long line", "Numbers only run sideways, so the rows can be glued together. After that a neighbour is just the next character. Adding 0 fails for symbols, and they turn into dots.", { cells: [[v.join("")]] }),
        s("REDUCE(explode_mask, SEQUENCE(4)", "Let the marks spread", "A digit next to a marked digit gets marked too. Repeating that four times is enough for the numbers in this puzzle, which have three digits at most.", { cells: pic(mask), hi: on(mask) }),
        s('TEXTSPLIT(CONCAT(digits), ".")', "Cut at the dots", "What survived is split into numbers, and the empty pieces are filtered out.", { cells: col(found) }),
        s("SUM(M1#)", "Add them up", "M1# is the whole spilled list, however long it is.", { extra: 0, cells: [[add(found)]] }),
      ] };
    },
  },

  "2023-04": {
    title: "Score a scratchcard", text: "Winning numbers on one side, yours on the other. The first match is worth one point, and each one after that doubles it.",
    input: { label: "Winning | yours", initial: "12 7 40 33 | 7 81 33 5 12 64", max: 60 }, answer: "Points", extra: fx("2023-04"),
    trace: (t) => {
      const [a, b, x] = t.split("|").map(nums); if (!a?.length || !b?.length || x || a.length > 9) return "Put numbers on both sides of a |, up to nine on the left.";
      const hit = a.map((n) => Number(b.includes(n))), k = add(hit), pts = k ? 2 ** (k - 1) : 0;
      return { answer: pts, steps: [
        s('TEXTSPLIT(TRIM(B3), " ")', "Split at the spaces", "The card pads small numbers with an extra space. TRIM squeezes those out first.", { head: ["Winning"], cells: col(a) }),
        s("OR(n = guessed) * 1", "Do I have this one?", "Comparing one number with a whole list gives a list of answers. OR is true if any of them is.", { head: ["Winning", "Match"], cells: a.map((n, i) => [n, hit[i]]), hi: (r) => hit[r] === 1 }),
        s("SUM(MAP(winning", "Count the matches", "MAP does that for every winning number, and SUM adds up the ones.", { cells: [[k]] }),
        s("IF(matches = 0, 0, POWER(2, matches - 1))", "Double, double, double", "One match gives 2 to the power of 0, which is 1. Without the check, no matches at all would be worth half a point.", { cells: [["Matches", k], ["Points", pts]] }),
      ] };
    },
  },

  "2023-05": {
    title: "Send seeds through the maps", text: "Every map moves some ranges of numbers. Where does each seed end up?",
    input: { label: "Seeds, then maps: to, from, how many", initial: "seeds: 8 30 51\n\nseed-to-box\n60 5 10\n20 50 5\n\nbox-to-shelf\n3 60 8", max: 160, lines: 6 }, answer: "Lowest place", extra: fx("2023-05"),
    trace: (t) => {
      const [h, ...rest] = t.trim().split(/\n\s*\n/), seeds = /^seeds: [\d ]+$/.test(h) ? nums(h) : [], maps = rest.map((m) => lines(m).slice(1).map(nums));
      if (!seeds.length || seeds.length > 6 || !maps.length || maps.length > 4 || maps.some((m) => !m.length || m.some((r) => r.length !== 3))) return "Start with seeds: 8 30, then an empty line and a map: a name, and rows of three numbers.";
      const go = (x: number, m: number[][]) => { const r = m.find(([, f, n]) => f <= x && x <= f + n - 1); return r ? r[0] + x - r[1] : x; }, stages = maps.reduce((a, m) => [...a, a[a.length - 1].map((x) => go(x, m))], [seeds]), end = stages[stages.length - 1], names = rest.map((m) => lines(m)[0]);
      return { answer: Math.min(...end), steps: [
        s("TEXTSPLIT(input, CHAR(10)&CHAR(10))", "One cell per map", "CHAR(10) is a line break, and two in a row are an empty line. That is where the blocks are cut.", { extra: 1, cells: col(["seeds", ...names]) }),
        s('TRANSPOSE(INT(DROP(TEXTSPLIT(A2, " ", ": "), 1)))', "Get the seeds", "Split at the spaces and drop the word in front.", { cells: col(seeds) }),
        s("AND(source <= source_value, source_value <= source + range - 1)", "Which row applies?", "Each row of a map says: numbers from here on, this many, move there. Check which row the seed falls into.", { head: ["To", "From", "Count"], cells: maps[0], hi: (r) => { const m = maps[0][r]; return !!m && m[1] <= seeds[0] && seeds[0] <= m[1] + m[2] - 1; }, value: `seed ${seeds[0]}` }),
        s("IFNA(dest + source_value - source, source_value)", "Move it, or leave it", "If no row fits, MATCH finds nothing and the result is #N/A. The puzzle says such a number stays the same, so IFNA is all it takes.", { cells: seeds.map((x, i) => [x, "→", stages[1][i]]) }),
        s("REDUCE(seeds, steps, LAMBDA(xs,step,", "Through every map", "REDUCE hands the result of one map to the next. The seeds go in and the places come out.", { head: stages.map((_, i) => (i ? `Map ${i}` : "Seed")), cells: seeds.map((_, i) => stages.map((v) => v[i])) }),
        s("MIN(C:C)", "The lowest one", "The puzzle asks for the smallest number at the end.", { extra: 0, cells: [[Math.min(...end)]] }),
      ] };
    },
  },

  "2023-08": {
    title: "Left, right, until the exit", text: "Follow the turns from AAA to ZZZ. If they run out, start them again.",
    input: { label: "Turns, then places: name, left, right", initial: "LRR\nAAA BBB CCC\nBBB CCC DDD\nCCC AAA DDD\nDDD BBB ZZZ\nZZZ ZZZ ZZZ", max: 160, lines: 6 }, answer: "Steps", extra: fx("2023-08"),
    trace: (t) => {
      const [p, ...rest] = lines(t), m = rest.map((l) => l.split(/\s+/)), map = new Map(m.map((r) => [r[0], r]));
      if (!/^[LR]{1,12}$/.test(p ?? "") || !m.length || m.length > 9 || m.some((r) => r.length !== 3 || r.some((x) => !/^[A-Z]{3}$/.test(x)))) return "Start with turns like LRR, then lines of three names like AAA BBB CCC.";
      if (!map.has("AAA") || m.some((r) => r.slice(1).some((x) => !map.has(x)))) return "Every name needs its own line, and one of them must be AAA.";
      let x = "AAA", n = 0; const walk: (string | number)[][] = []; while (n < 20000 && x !== "ZZZ") { const d = p[n % p.length]; x = map.get(x)![d === "R" ? 2 : 1]; n++; if (walk.length < 9) walk.push([n, d, x]); }
      const done = x === "ZZZ" && n > 0;
      return { answer: done ? n : x, steps: [
        s("MID(pattern, MOD(step - 1, LEN(pattern))+1, 1)", "Which way now?", "NextStep is a formula I gave a name, so it works like a built-in function. MOD makes the turns start over when they run out.", { extra: 0, cells: range(8).map((i) => [i + 1, p[i % p.length]]) }),
        s('VLOOKUP(inp,map,2+(dir="R")*1,FALSE)', "Look up the next place", "Column 2 is left and column 3 is right. The comparison is worth 1 for R, so it picks the column.", { extra: 0, head: ["Name", "Left", "Right"], cells: m, hi: (r, c) => m[r]?.[0] === "AAA" && c === (p[0] === "R" ? 2 : 1) }),
        s('REDUCE("AAA", SEQUENCE(20000)', "Walk 20,000 steps", "Excel has no “while”. So the formula takes a fixed number of steps, far more than it should need.", { head: ["Step", "Turn", "Place"], cells: walk }),
        s('IF(next="ZZZ", step,\n                 next)', "Swap the name for a number", "On arrival it returns the step number in place of the name.", { cells: [[done ? n : "Never arrives"]] }),
        s("IF(ISNUMBER(x), x,", "Then coast to the end", "If the value is already a number, the walk is over. All the remaining steps just pass it along.", { cells: [[done ? `${n} is passed along ${big(20000 - n)} times` : `Still at ${x} after 20,000 steps`]] }),
      ] };
    },
  },

  "2023-09": {
    title: "What comes next?", text: "Take the differences between neighbours, then the differences of those, until nothing is left. That predicts the next number.",
    input: { label: "A series", initial: "2 5 10 17 26", max: 40 }, answer: "Next number", extra: fx("2023-09"),
    trace: (t) => {
      const h = nums(t); if (h.length < 3 || h.length > 9) return "Use three to nine numbers.";
      const rows = [h]; while (rows[rows.length - 1].length > 1) rows.push(rows[rows.length - 1].slice(1).map((v, i) => v - rows[rows.length - 1][i]));
      const last = rows.map((r) => r[r.length - 1]), next = add(last), pad = (r: number[]) => h.map((_, i) => r[i] ?? "");
      return { answer: next, steps: [
        s("CHOOSEROWS($A$2#, ROW(1:1))", "Take one line", "ROW(1:1) is 1. In the next row it is 2, so the formula can be copied down for every series.", { cells: [h] }),
        s("DROP(x, 1) - x", "Subtract the list from itself", "One copy has its first number removed. So every number is lined up with the one after it.", { cells: [h.slice(1), h.slice(0, -1), rows[1]], hi: (r) => r === 2 }),
        s("REDUCE(history, SEQUENCE(n)", "Again and again", "MAP asks for one round of differences, then two, then three. REDUCE does that many rounds.", { cells: rows.map(pad) }),
        s("INDEX(new_step, ROWS(new_step))", "Only the ends matter", "The next number depends on the last number of every row.", { cells: rows.map(pad), hi: (r, c) => c === (rows[r]?.length ?? 0) - 1 }),
        s("last_value + SUM(last_steps)", "Add up the ends", "That gives the prediction. A1 does the final sum over all lines.", { cells: [[next]], value: `${last.join(" + ").replace(/\+ -/g, "- ")} = ${next}` }),
      ] };
    },
  },

  "2023-11": {
    title: "Distances in a growing universe", text: "Empty rows and columns are twice as wide as they look. Add up the distances between all pairs of galaxies.",
    input: { label: "Sky. # is a galaxy", initial: "..#....\n.......\n#....#.\n.......\n.....#.", max: 90, lines: 5 }, answer: "Sum of distances",
    trace: (t) => {
      const g = grid(t, /[.#]/, 10, 9); if (!g) return "Draw with . and #, up to 10 wide and 9 tall.";
      const star = g.flatMap((r, y) => r.flatMap((c, x) => (c === "#" ? [[y + 1, x + 1]] : []))), er = range(g.length, 1).filter((y) => !g[y - 1].includes("#")), ec = range(g[0].length, 1).filter((x) => g.every((r) => r[x - 1] === "."));
      if (star.length < 2 || star.length > 5) return "Use two to five galaxies.";
      if (!er.length || !ec.length) return "This formula needs at least one empty row and one empty column.";
      const between = (a: number, b: number, e: number[]) => e.filter((v) => (a < v && v < b) || (b < v && v < a)).length;
      const pairs = star.flatMap((_, j) => range(j).map((i) => [i, j])).map(([i, j]) => { const [a, b] = [star[i], star[j]], m = Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]), e = between(a[0], b[0], er) + between(a[1], b[1], ec); return [`${i + 1}, ${j + 1}`, m, e, m + e]; }), sum = add(pairs.map((p) => Number(p[3])));
      return { answer: sum, steps: [
        s("CHOOSE({1,2}, y_coords, x_coords)", "Find the galaxies", "Multiplying “is this a #” with the row number leaves the row number for galaxies and 0 for the rest. The zeros are filtered out.", { head: ["Row", "Column"], cells: star }),
        s('(SUBSTITUTE(CONCAT(row), ".", "") = "")', "Find the empty rows and columns", "Glue a row together and delete all the dots. If nothing is left, the row was empty.", { cells: g, hi: (r, c) => er.includes(r + 1) || ec.includes(c + 1), value: `rows ${er.join(", ")}\ncolumns ${ec.join(", ")}` }),
        s("FILTER(result, first_indexes < second_indexes)", "Every pair once", "MOD and INT count through all combinations, like two digits of a number. Keeping only first < second removes doubles.", { cells: col(pairs.map((p) => p[0])) }),
        s("SUM(ABS(first_galaxy - seconds_galaxy))", "Count the steps", "You can only move up, down, left and right. So the distance is the difference in rows plus the difference in columns.", { head: ["Pair", "Steps"], cells: pairs.map((p) => p.slice(0, 2)) }),
        s("expanded_rows, LET(first…expanded_cols, LET(first", "Add the stretched space", "The sky is never actually made bigger. Each empty row or column between two galaxies simply adds one.", { head: ["Pair", "Steps", "Extra"], cells: pairs.map((p) => p.slice(0, 3)), hi: (_, c) => c === 2 }),
        s("SUM(distance)", "Add up all pairs", "The whole puzzle fits in one cell.", { head: ["Pair", "Steps", "Extra", "Total"], cells: pairs, hi: (_, c) => c === 3, value: String(sum) }),
      ] };
    },
  },
};

const Y2024: Record<string, SheetWriteup> = {
  "2024-01": {
    title: "Pair up two lists", text: "Match the smallest number on the left with the smallest on the right, and so on. How far apart are they?",
    input: { label: "Two columns", initial: "8 3\n2 9\n5 3\n3 4\n7 3", max: 70, lines: 5 }, answer: "Total distance", extra: fx("2024-01"),
    trace: (t) => {
      const r = lines(t).map(nums); if (r.length < 2 || r.length > 8 || r.some((v) => v.length !== 2)) return "Use two to eight lines with two numbers each.";
      const up = (v: number[]) => [...v].sort((a, b) => a - b), a = up(r.map((v) => v[0])), b = up(r.map((v) => v[1])), d = a.map((x, i) => Math.abs(x - b[i])), n = r.map(([x]) => r.filter((v) => v[1] === x).length);
      return { answer: add(d), steps: [
        s("SORT(CHOOSECOLS(input, 1))", "Sort each side by itself", "input is a named range, so the formula reads almost like a sentence.", { head: ["Left", "Right"], cells: a.map((x, i) => [x, b[i]]) }),
        s("ABS(left_sorted - right_sorted)", "Subtract whole columns", "Excel subtracts row by row, and ABS drops the minus signs.", { head: ["Left", "Right", "Apart"], cells: a.map((x, i) => [x, b[i], d[i]]), hi: (_, c) => c === 2 }),
        s("SUM(ABS(left_sorted - right_sorted))", "Add it up", "Three lines, no helper cells.", { cells: [[add(d)]], value: `${d.join(" + ")} = ${add(d)}` }),
        s("VLOOKUP(left, occurances, 2, FALSE)", "Part 2: how often is it over there?", "This time each number on the left is multiplied by how often it shows up on the right. The formula counts everything on the right first and then looks it up. A number that never appears gives #N/A, which becomes 0.", { extra: 0, head: ["Left", "Times"], cells: r.map((v, i) => [v[0], n[i]]), value: `${r.map((v, i) => `${v[0]}×${n[i]}`).join(" + ")} = ${add(r.map((v, i) => v[0] * n[i]))}` }),
      ] };
    },
  },
};

export function shortestRepeat(w: string) {
  const fits = (by: number) => range(w.length).every((i) => uniq([...w].filter((c, j) => j % by === i % by && c !== "?")).length <= 1);
  return { fits, best: range(w.length, 1).find(fits)! };
}

/** One press of a button on the 2026 day 5 calculator, or null where Excel would give an error. */
export function press(acc: number, inst: string): number {
  const by = Number(inst.slice(1));
  let r: number;
  if (inst[0] === "*") r = acc * by;
  else if (inst[0] === "/") r = Math.floor(acc / by);
  else if (inst === "oct") r = Number(acc.toString(8));
  else if (inst === "bksp") r = Math.floor(acc / 10);
  else if (inst.includes("->")) { const [a, b] = inst.split("->"); r = Number(String(acc).split(a).join(b)); }
  else r = acc * 10 + Number(inst);
  return r > 9999 ? acc : r;
}

const Y2026: Record<string, SheetWriteup> = {
  "2026-01": {
    title: "The three most common numbers", text: "Find the three numbers that show up most often and multiply them.",
    input: { label: "Numbers", initial: "4 9 4 2 7 9 4 2 9 4 5 2", max: 60 }, answer: "Product",
    trace: (t) => {
      const v = nums(t), u = uniq(v); if (u.length < 3 || u.length > 9) return "Use between three and nine different numbers. They may repeat.";
      const n = (x: number) => v.filter((y) => y === x).length, by = [...u].sort((a, b) => n(b) - n(a)), top = by.slice(0, 3);
      return { answer: big(top.reduce((a, b) => a * b)), steps: [
        s("input[Column1]", "Name the column", "The numbers live in an Excel table, so the formula can ask for a column by name. New rows are included by themselves.", { cells: range(Math.ceil(v.length / 6)).map((i) => v.slice(i * 6, i * 6 + 6)) }),
        s("COUNTIF(numbers, UNIQUE(numbers))", "Count every number", "UNIQUE lists each number once. COUNTIF takes that list and returns a list of counts.", { head: ["Number", "Count"], cells: u.map((x) => [x, n(x)]) }),
        s("SORTBY(UNIQUE(numbers), COUNTIF(numbers, UNIQUE(numbers)), -1)", "Most common first", "SORTBY sorts one list by the values of another. -1 means from large to small.", { head: ["Number", "Count"], cells: by.map((x) => [x, n(x)]), hi: (r) => r < 3 }),
        s("PRODUCT(TAKE(counts, 3))", "Multiply the top three", "The variable is called counts, but it holds the numbers themselves, sorted by their count.", { cells: [[top.join(" × ")], [top.reduce((a, b) => a * b)]] }),
      ] };
    },
  },

  "2026-04": {
    title: "The shortest pattern that repeats", text: "Some letters are unknown and shown as a question mark. How short can the repeating piece be?",
    input: { label: "Letters", initial: "rg?r?brg", max: 10 }, answer: "Pattern length", extra: fx("2026-04"),
    trace: (t) => {
      if (!/^[a-z?]{2,10}$/.test(t)) return "Use two to ten small letters, with ? for the ones you don't know.";
      const { fits, best } = shortestRepeat(t), L = t.length, rows = (by: number) => range(by).map((i) => range(Math.ceil(L / by)).map((k) => t[i + k * by] ?? "")), bad = range(best - 1, 1).pop();
      const piece = range(best).map((i) => [...t].find((c, j) => j % best === i && c !== "?") ?? "?").join("");
      return { answer: best, steps: [
        s("MID(inp, SEQUENCE(LEN(inp)), 1)", "One letter per cell", "SEQUENCE counts from one to the length of the text, and MID picks each letter.", { cells: [[...t]] }),
        s("INDEX(arr, SEQUENCE(1, ROWS(arr), MOD(i - 1, by) + 1, by))", "Line up what should match", "To test a length, jump through the text in steps of that size. Letters that end up in the same row have to be the same.", { cells: rows(bad ?? best), value: `trying length ${bad ?? best}` }),
        s('FILTER(rw, (rw<>"") * (rw<>"?"), "x")', "Ignore the unknowns", "A question mark could be anything, so it is left out. If a whole row is unknown, a single x stands in for it.", { cells: rows(bad ?? best).map((r) => [r.filter((c) => c && c !== "?").join(" ") || "x"]) }),
        s("COLUMNS(UNIQUE(", "Is one letter left?", "UNIQUE removes repeats. The TRUE at the end makes it compare columns, and one column left means everybody agreed.", { head: ["Length", "Fits"], cells: range(L, 1).map((by) => [by, fits(by) ? "yes" : "no"]).slice(0, 9), hi: (r) => r + 1 === best }),
        s("IF(AND(options(split, i)), MIN(acc, i), acc)", "Keep the shortest", "REDUCE tries every length, starting from 99 as a placeholder, and remembers the smallest that fits.", { cells: [...piece].length ? [[...piece]] : [], value: `${piece}, length ${best}` }),
      ] };
    },
  },

  "2026-05": {
    title: "Everything a calculator can reach", text: "A calculator starts at 0 and has a few strange buttons. Which numbers can you get by pressing them, up to 9999?",
    input: { label: "Buttons", initial: "[3] [bksp] [3->12] [/2]", max: 50 }, answer: "Sum of them all", extra: fx("2026-05"),
    trace: (t) => {
      const b = t.trim().split(/\s+/).map((x) => x.replace(/[[\]]/g, "")); if (!t.trim() || b.length > 6 || b.some((x) => !/^(\d|\*\d{1,2}|\/[1-9]\d?|oct|bksp|\d{1,2}->\d{1,2})$/.test(x))) return "Use up to six buttons: a digit, *2, /2, oct, bksp or 1->7.";
      const seen = new Set([0]), levels = [[0]]; // B to Z is 25 columns
      while (levels.length < 25) { const next = uniq(levels[levels.length - 1].flatMap((a) => b.map((i) => press(a, i)))).filter((x) => !seen.has(x)); if (!next.length) break; next.forEach((x) => seen.add(x)); levels.push(next); }
      const w = levels.slice(0, 5), tall = Math.min(9, Math.max(...w.map((l) => l.length))), a = levels[1]?.[0] ?? 0, table = range(tall).map((r) => w.map((l) => l[r] ?? ""));
      return { answer: big(add([...seen])), steps: [
        s('REGEXREPLACE(C2#, "[\\[\\]]", "")', "Peel off the brackets", "The buttons are split at the spaces, and the pattern removes both kinds of bracket.", { extra: 0, cells: [b] }),
        s("inst=\"oct\", DEC2OCT(acc * 1) * 1,…ISNUMBER(inst * 1), acc * 10 + inst", "A function for every button", "IFS goes through the kinds of button until one fits. The function is defined right here in the formula, with the current number as acc.", { head: ["Button", `${a} becomes`], cells: b.map((i) => [i, press(a, i)]) }),
        s("IF(res>9999, acc, res)", "The display is full at 9999", "If a result has too many digits, the press does nothing.", { cells: b.slice(0, 6).map((i) => [`9876 ${i}`, press(9876, i)]) }),
        s("TOCOL(IFERROR(fn(B9,$C3#), 0))", "Press everything at once", "Give the function a column of numbers and a row of buttons, and Excel fills in the whole table. TOCOL stacks it into one list.", { head: ["", ...b], cells: levels[levels.length > 1 ? 1 : 0].slice(0, 6).map((x) => [x, ...b.map((i) => press(x, i))]) }),
        s("REDUCE(new, $B9:B9999, LAMBDA(acc,x, FILTER(acc, acc<>x)))", "Only keep what is new", "Go through all numbers found so far and remove each of them. Each column is one more press, and it only lists numbers nobody has seen before.", { head: w.map((_, i) => `${i} ${i === 1 ? "press" : "presses"}`), cells: table, value: `${big(seen.size)} different numbers` }),
        s("SUM(B9:Z1048576)", "Add up the whole sheet", "Row 1,048,576 is the last one Excel has.", { extra: 1, cells: [[big(add([...seen]))]] }),
      ] };
    },
  },

  "2026-06": {
    title: "Explore a network, one column per step", text: "Start at the loneliest places in a network and walk outwards. Each column holds what you reach next.",
    input: { label: "Links", initial: "1-2\n2-3,4\n3-5\n4-5,6\n6-7", max: 90, lines: 5 }, answer: "Columns filled", extra: fx("2026-06"),
    trace: (t) => {
      const L = lines(t); if (!L.length || L.length > 9 || L.some((l) => !/^\d{1,4}-\d{1,4}(,\d{1,4})*$/.test(l))) return "Use lines like 2-3,4, which links 2 to 3 and to 4.";
      const link = new Map<number, number[]>(), join = (a: number, b: number) => link.set(a, uniq([...(link.get(a) ?? []), b])); for (const l of L) { const [a, ...b] = nums(l.replace("-", " ")); if (b.includes(a)) return "A place can't link to itself."; for (const x of b) { join(a, x); join(x, a); } }
      if (link.size > 9 || [...link.values()].some((v) => v.length > 4)) return "Use up to nine places, with four links each at most.";
      const few = Math.min(...[...link.values()].map((v) => v.length)), start = [...link.keys()].filter((k) => link.get(k)!.length === few), seen = new Set(start), levels = [start];
      for (;;) { const next = uniq(levels[levels.length - 1].flatMap((k) => link.get(k)!)).filter((x) => !seen.has(x)); if (!next.length) break; next.forEach((x) => seen.add(x)); levels.push(next); }
      const rows = [...link].map(([k, v]) => [k, ...range(4).map((i) => v[i] ?? "")]), tall = Math.max(...levels.map((l) => l.length)), again = levels[0].flatMap((k) => link.get(k)!);
      return { answer: levels.length, steps: [
        s("HSTACK(known, inferred)", "Write every link both ways", "The list only names each link once. This formula finds the lines that mention a place and adds them to its own.", { extra: 0, head: ["Place", "Links", "", "", ""], cells: rows }),
        s("BYROW(data, LAMBDA(row, COUNTBLANK(row)))", "Who has the fewest links?", "Four columns are reserved for links. The more of them stay blank, the lonelier the place. All the loneliest ones are the start.", { extra: 1, head: ["Place", "Links", "", "", ""], cells: rows, hi: (r) => start.includes(Number(rows[r]?.[0])) }),
        s("INDEX($E$2:$H$1682, XMATCH(K3#,Part1!$D$2#), SEQUENCE(1, COLUMNS($E$2:$H$1682)))", "Look up all their links", "XMATCH finds the row of each place, and INDEX with a sequence returns the full row.", { cells: [again], value: again.join(" ") }),
        s("ISNA(XMATCH(next, TOCOL($K$3:K9999, 3)))", "Skip places you have been", "Search for each one in all the columns so far. Not finding it is the good case, so ISNA turns the error into a yes.", { cells: levels[1] ? [levels[1]] : [["nothing new"]] }),
        s("UNIQUE(FILTER(next", "Copy it to the right", "$K$3:K9999 starts at a fixed column and grows as the formula is copied. So each column knows about everything before it.", { head: levels.map((_, i) => (i ? `Step ${i}` : "Start")), cells: range(tall).map((r) => levels.map((l) => l[r] ?? "")) }),
      ] };
    },
  },
};

export const SHEETS: Record<string, SheetWriteup> = { ...Y2021, ...Y2023, ...Y2024, ...Y2026 };
