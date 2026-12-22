// PROTOTYPE. 2022, only APL. Day 6 was the first walkthrough and lives in writeups.ts.
import code from "./code.json";
import { add, grid, lines, NEXT, nums, plural, range, show, step, uniq, type Writeup } from "./kit";

const src = (day: number) => `https://github.com/zloutek1/advent-of-code/tree/main/2022/day${day}`;
const big = (n: number) => n.toLocaleString("en");
const ABC = [..."abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ"];
const common = (parts: string[]) => uniq([...parts[0]]).filter((c) => parts.every((p) => p.includes(c)));

export const APL: Record<string, Writeup> = {
  "2022-01": {
    language: "APL", when: "2022, day 1", title: "Two loops that aren't there", code: code["2022-01"], source: src(1),
    puzzle: "Elves carry snacks, listed in groups with an empty line between them. How much does the heaviest group weigh?",
    input: { label: "Groups, with an empty line between them", initial: "300\n450\n\n900\n\n200\n100\n250\n\n700", max: 90, lines: 7 },
    trace: (s) => {
      const g = s.trim().split(/\n\s*\n/).map(nums);
      if (s.replace(/[\d\s]/g, "") || g.length < 3 || g.some((v) => !v.length)) return "Use at least three groups of numbers, with an empty line between them.";
      const t = g.map(add), top = [...t].sort((a, b) => b - a);
      return [
        step("((0=≢¨)⊂⊢)", "Cut at the empty lines", "≢¨ measures every line. Where the length is 0, ⊂ starts a new group. An extra empty line is glued on at the front so that the first group gets a start too.", g.map((v) => `[${v.join(" ")}]`).join("  ")),
        step("{⍎¨⍵}¨ 1↓¨", "Turn text into numbers", "1↓¨ drops the empty line at the start of each group. ⍎ runs text as APL code, and running “300” gives the number 300.", g.map((v) => v.join(" ")).join("   ")),
        step("+/¨", "Add up each group", "+/ puts a plus between all the numbers. ¨ does it for each group.", t.join(" ")),
        step("⌈/", "Keep the largest", "⌈ picks the larger of two numbers. With / it picks the largest of them all.", top[0]),
        step("3↑ array[⍒array", "Part 2: the top three", "⍒ doesn't sort. It gives the positions in the order you would need, and indexing with them does the sorting. 3↑ takes the first three.", `${top.slice(0, 3).join(" + ")} = ${add(top.slice(0, 3))}`),
      ];
    },
  },

  "2022-02": {
    language: "APL", when: "2022, day 2", title: "One table, read in two ways", code: code["2022-02"], source: src(2),
    puzzle: "Score a game of rock, paper, scissors. A, B, C is what they play. X, Y, Z is your move, and in part 2 it is how the round should end.",
    input: { label: "Rounds", initial: "C X\nA X\nB X\nC Z", max: 60, lines: 5 },
    trace: (s) => {
      const L = lines(s);
      if (!L.length || L.some((l) => !/^[ABC] [XYZ]$/.test(l))) return "Use lines like A Y: first A, B or C, then X, Y or Z.";
      const r = L.map((l) => ["ABC".indexOf(l[0]), "XYZ".indexOf(l[2])]);
      const map = [[[0, 2], [1, 0], [2, 1]], [[0, 0], [1, 1], [2, 2]], [[0, 1], [1, 2], [2, 0]]];
      const p1 = r.map(([o, m]) => map.findIndex((row) => row.some(([a, b]) => a === o && b === m)) * 3 + m + 1), p2 = r.map(([a, b]) => b * 3 + map[a][b][1] + 1);
      return [
        step("(65-⍨⎕UCS ⍵[0]) (88-⍨⎕UCS ⍵[2])", "Letters become 0, 1, 2", "⎕UCS gives the character code. A is 65 and X is 88, so subtracting those makes both start at zero.", r.map((v, i) => `${L[i]}  →  ${v.join(" ")}`).join("\n")),
        step("map ← ↑((0 2) (1 0) (2 1))((0 0) (1 1) (2 2))((0 1) (1 2) (2 0))", "Every possible round", "The rows are lose, draw and win. In each pair, their move comes first and yours second.", `lose  0 2   1 0   2 1\ndraw  0 0   1 1   2 2\nwin   0 1   1 2   2 0`),
        step("⊃⍸ map⍷⍨ ⊂convert_row ⍵", "Find the round in the table", "⍷ marks where something appears and ⍸ turns the mark into a position. The row number tells how the round ended.", r.map((v, i) => `${v.join(" ")}  →  ${["lose", "draw", "win"][(p1[i] - v[1] - 1) / 3]}`).join("\n")),
        step("(3×⍵[0])+(1+1⌷⊃⍵⌷map)", "Score it", "Three points per row, plus one to three for the shape you played.", `${p1.join(" + ")} = ${add(p1)}`),
        step("(3×pos[1])+(1+1⌷⊃pos⌷map)", "Part 2: skip the search", "Now the ending is known, so the two numbers are used as a position right away. Strictly speaking they are the wrong way round, row for column. The table gives you the same move either way.", `${p2.join(" + ")} = ${add(p2)}`),
      ];
    },
  },

  "2022-03": {
    language: "APL", when: "2022, day 3", title: "The letter they share", code: code["2022-03"], source: src(3),
    puzzle: "Every backpack has two halves with exactly one item in common. Find it, and add up what those items are worth.",
    input: { label: "Three backpacks. One more letter is in all of them, for part 2", initial: "catBoc\ntinDiG\nzetKaz", max: 100, lines: 4 },
    trace: (s) => {
      const L = lines(s);
      if (L.length !== 3 || L.some((l) => !/^[a-zA-Z]{2,32}$/.test(l) || l.length % 2)) return "Use three lines of letters, each with an even length.";
      const half = L.map((l) => [l.slice(0, l.length / 2), l.slice(l.length / 2)]), both = half.map(common), all = common(L);
      if (both.some((b) => !b.length)) return `The two halves of “${L[both.findIndex((b) => !b.length)]}” have no letter in common.`;
      if (!all.length) return "All three lines need one letter in common.";
      const worth = both.map((b) => ABC.indexOf(b[0]) + 1);
      return [
        step("2 (2÷⍨≢⍵)⍴⍵", "Fold the line in half", "⍴ pours the letters into a new shape: two rows, each half as long.", half.map((h) => h.join("\n")).join("\n\n")),
        step("∩/ ↓", "What do the rows share?", "↓ turns the table into two separate rows and ∩ keeps what is in both.", both.map((b, i) => `${L[i]}:  ${b.join("")}`).join("\n")),
        step("1+ ((⎕C,⊢)⎕A)∘ ⍳", "Look up its worth", "⎕A is the capital alphabet and ⎕C makes it lowercase. Joined together they are the price list. a is 1 and Z is 52.", `${both.map((b, i) => `${b[0]} = ${worth[i]}`).join("\n")}\ntotal: ${add(worth)}`),
        step("{(3÷⍨≢⍵) 3⍴⍵}", "Part 2: reshape again", "Now three neighbours have to share a letter. The same symbol puts the whole list into rows of three, and the rest stays as it was.", `${all[0]} = ${ABC.indexOf(all[0]) + 1}`),
      ];
    },
  },

  "2022-04": {
    language: "APL", when: "2022, day 4", title: "Overlap without an if", code: code["2022-04"], source: src(4),
    puzzle: "Pairs of elves clean ranges of rooms. In how many pairs does one range contain the other? And how many overlap at all?",
    input: { label: "Pairs of ranges", initial: "1-7,3-5\n2-4,4-9\n1-2,5-8", max: 70, lines: 4 },
    trace: (s) => {
      const L = lines(s), v = L.map((l) => l.match(/^(\d+)-(\d+),(\d+)-(\d+)$/)?.slice(1).map(Number) ?? []);
      if (!L.length || v.some(([a, b, c, d]) => a === undefined || a > b || c > d)) return "Use lines like 1-7,3-5, with the smaller number first.";
      const line = (f: (n: number[]) => [number, number]) => v.map((n, i) => { const [x, y] = f(n); return `${L[i]}:  ${x} × ${y} = ${x * y || 0}  ${x * y <= 0 ? "yes" : "no"}`; }).join("\n");
      const one = v.filter(([a, b, c, d]) => (a - c) * (b - d) <= 0).length, two = v.filter(([a, b, c, d]) => (a - d) * (b - c) <= 0).length;
      return [
        step("',-'∘(⍎¨(~∊⍨)⊆⊢)", "Pull out the numbers", "∊ asks which characters are a comma or a dash, ~ flips the answer and ⊆ keeps the pieces in between.", v.map((n) => n.join(" ")).join("\n")),
        step("a b c d ← parse ⍵", "Name them", "The first range runs from a to b and the second from c to d.", `a = ${v[0][0]}, b = ${v[0][1]}\nc = ${v[0][2]}, d = ${v[0][3]}`),
        step("0≥(a-c)×(b-d)", "Compare both ends at once", "If one range contains the other, it starts earlier but ends later. The two differences then have opposite signs, and their product is negative. Zero means they share an end.", line(([a, b, c, d]) => [a - c, b - d])),
        step("+/", "Count the ones", "A comparison in APL gives 1 or 0, so counting is just adding.", one),
        step("0≥(a-d)×(b-c)", "Part 2 swaps two letters", "Comparing the start of one with the end of the other tells if they touch at all.", `${line(([a, b, c, d]) => [a - d, b - c])}\ntotal: ${two}`),
      ];
    },
  },

  "2022-05": {
    language: "APL", when: "2022, day 5", title: "Two cranes, one symbol apart", code: code["2022-05"], source: src(5),
    puzzle: "A crane moves crates between stacks, one at a time. Which crates end up on top? And what if it could lift several at once?",
    input: { label: "Stacks from the top down, then the moves", initial: "KMP\nR\nTX\nmove 2 from 1 to 2\nmove 1 from 3 to 1", max: 130, lines: 6 },
    trace: (s) => {
      const L = lines(s), st = L.filter((l) => /^[A-Z]{1,8}$/.test(l)), mv = L.filter((l) => /^move \d+ from \d+ to \d+$/.test(l)).map(nums);
      if (st.length < 2 || !mv.length || st.length + mv.length < L.length) return "Start with two or more stacks, one per line, then moves like move 2 from 1 to 3.";
      if (mv.some(([, a, b]) => !st[a - 1] || !st[b - 1] || a === b)) return "One of the moves uses a stack that isn't there.";
      const run = (f: (x: string) => string) => { const v = [...st], log: string[] = []; for (const [k, a, b] of mv) { if (v[a - 1].length < k) return null; const x = v[a - 1].slice(0, k); v[a - 1] = v[a - 1].slice(k); v[b - 1] = f(x) + v[b - 1]; log.push(v.map((t) => t || "-").join("  ")); } return { log, top: v.map((t) => t[0] ?? " ").join("") }; };
      const one = run((x) => [...x].reverse().join("")), two = run((x) => x);
      if (!one || !two) return "One of the moves takes more crates than the stack has.";
      const [k, a, b] = mv[0], x = st[a - 1].slice(0, k);
      return [
        step("m ← ⌽", "Turn the moves around", "APL works from right to left, so the first move has to be last in line. -∘1@1 2 also lowers the stack numbers by one, because this code counts from zero.", mv.map((m) => `${m[0]} ${m[1] - 1} ${m[2] - 1}`).reverse().join("\n")),
        step("(k↑ pos⊃ ⍵)", "Take from the top", "k↑ takes the first k crates of a stack and k↓ is what stays behind.", `take ${x}, leave ${st[a - 1].slice(k) || "nothing"}`),
        step("((⊂ x, pos⊃ ⍵)@pos) ⍵", "Put them down", "@ replaces one stack and leaves the others alone.", `${x} onto ${st[b - 1]}`),
        step("⌽move/ parse ⍵", "Part 1: one crate at a time", "move takes a function on its left and applies it to the crates in the air. ⌽ turns them over, which is what happens when you move them one by one.", `${one.log.join("\n")}\ntop crates: ${one.top}`),
        step("⊢move/ parse ⍵", "Part 2: all at once", "⊢ does nothing, so the crates keep their order. That single symbol is the difference.", `${two.log.join("\n")}\ntop crates: ${two.top}`),
      ];
    },
  },

  "2022-07": {
    language: "APL", when: "2022, day 7", title: "A folder is a list inside a list", code: code["2022-07"], source: src(7),
    puzzle: "Rebuild a disk from a terminal session. Then find the smallest folder that frees enough space when you delete it.",
    input: { label: "Terminal session", initial: "$ cd /\n$ ls\n39960000 movie\ndir docs\n$ cd docs\n$ ls\n60000 cv\ndir old\n$ cd old\n$ ls\n30000 notes", max: 220, lines: 8 },
    trace: (s) => {
      type Dir = { name: string; kids: (Dir | number)[] };
      const L = lines(s), root: Dir = { name: "/", kids: [] }, path = [root], kept: string[] = [];
      if (L[0] !== "$ cd /" || L.slice(1).some((l) => !/^(\$ ls|\$ cd (\.\.|[a-z]+)|dir [a-z]+|\d+ [a-z.]+)$/.test(l))) return "Start with $ cd /, then use $ cd name, $ cd .., $ ls, dir name and lines like 300 notes.";
      for (const l of L) {
        const at = path[path.length - 1];
        if (/^\d/.test(l)) { kept.push(String(nums(l)[0])); at.kids.push(nums(l)[0]); }
        else if (l.startsWith("$ cd ")) { kept.push(l.slice(2)); if (l.endsWith("..")) { if (path.length < 2) return "You can't go up from the top folder."; path.pop(); } else if (l !== "$ cd /") { const d = { name: l.slice(5), kids: [] }; at.kids.push(d); path.push(d); } }
      }
      const empty = (d: Dir): boolean => !d.kids.length || d.kids.some((k) => typeof k === "object" && empty(k));
      if (empty(root)) return "Every folder needs at least one file or folder in it.";
      const text = (d: Dir): string => `(${d.kids.map((k) => (typeof k === "number" ? k : text(k))).join(" ")})`;
      const sizes: [string, number][] = [], size = (d: Dir): number => { const at = sizes.push([d.name, 0]) - 1; return (sizes[at][1] = add(d.kids.map((k) => (typeof k === "number" ? k : size(k))))); };
      const total = size(root), small = sizes.filter((v) => v[1] <= 100000), need = total - 4e7, fit = sizes.map((v) => v[1]).filter((v) => v >= need && v > 0);
      return [
        step("('cd .+|\\d+'⎕S'&')", "Keep only what matters", "⎕S searches with a regular expression. Only the cd commands and the sizes survive. File names don't matter.", kept.join("\n")),
        step("'c'∊x: ⍺ cd xs", "Going in opens a bracket", "The parser calls itself on every cd, and comes back at cd .. or at the end. What it builds is a nested list, so the disk turns into brackets.", text(root)),
        step("s←+/⍵ ⋄ s (×∘⍺⍺⍨s)", "Add up from the inside", "The innermost folders are plain numbers, so they can be summed. Every sum then counts as a file for the folder around it.", sizes.map(([n, v]) => `${n}: ${big(v)}`).join("\n")),
        step("(100000∘≥)", "Part 1: the small ones", "The test is passed into the search. A size is multiplied by the 1 or 0 it gives, so folders that fail count as nothing.", `${small.map((v) => v[1]).join(" + ") || "0"} = ${big(add(small.map((v) => v[1])))}`),
        step("(-∘4e7) ∘ (du⍣{⍬≡⍴⍵})", "Part 2: how much has to go?", "du replaces the innermost folders with their sum. ⍣ repeats that until a single number is left. The disk may hold 40 million, so the rest is too much.", need > 0 ? `${big(total)} - 40,000,000 = ${big(need)}` : "It already fits."),
        step("⌊/∘ (~∘0)", "The smallest that is big enough", "~∘0 throws away the zeros from folders that failed the test, and ⌊/ takes the minimum.", need > 0 ? big(Math.min(...fit)) : "Nothing to delete."),
      ];
    },
  },

  "2022-08": {
    language: "APL", when: "2022, day 8", title: "Look once, turn the forest four times", code: code["2022-08"], source: src(8),
    puzzle: "Given a map of tree heights, how many trees can be seen from outside? And which tree has the best view?",
    input: { label: "Tree heights, as wide as it is tall", initial: "52314\n34125\n21543\n64321\n13524", max: 60, lines: 6 },
    trace: (s) => {
      const g = grid(s, /\d/, 7, 7)?.map((r) => r.map(Number));
      if (!g || g.length < 3 || g.length !== g[0].length) return "Use a square of digits, from 3 by 3 up to 7 by 7.";
      const n = g.length, rot = (v: number[][]) => range(n).map((y) => range(n).map((x) => v[x][n - 1 - y]));
      const side = (v: number[][]) => v.map((r) => r.map((h, x) => Number(r.slice(0, x).every((b) => b < h))));
      const ray = (x: number, y: number, dx: number, dy: number) => { const v: number[] = []; for (let a = x + dx, b = y + dy; g[b]?.[a] !== undefined; a += dx, b += dy) v.push(g[b][a]); return v; };
      const seen = g.map((r, y) => r.map((h, x) => Number(NEXT.some(([dx, dy]) => ray(x, y, dx, dy).every((b) => b < h)))));
      const view = (x: number, y: number) => NEXT.map(([dx, dy]) => { const v = ray(x, y, dx, dy), i = v.findIndex((b) => b >= g[y][x]); return i < 0 ? v.length : i + 1; });
      const inner = range(n - 2, 1).flatMap((y) => range(n - 2, 1).map((x) => ({ x, y, v: view(x, y), s: view(x, y).reduce((a, b) => a * b) }))), best = inner.reduce((a, b) => (b.s > a.s ? b : a));
      return [
        step("∧/¨ ⍵> ↑∘⍵¨ ⍳≢⍵", "Is anything in the way?", "For each tree in a row, take all the trees before it. The tree is visible if it is taller than every one of them.", `${g[0].join(" ")}\n${side(g)[0].join(" ")}`),
        step("{⍉↑prefix¨,⌿⍵}", "From one side", "This does it for the whole forest, looking from one direction.", show(side(g), " ")),
        step("(⌽∘⍉)⍣⍺⊢⍵", "Turn the forest instead", "Flipping along the diagonal and then mirroring is a quarter turn. ⍣⍺ repeats it. So there is no code for the other three directions.", show(rot(g), " ")),
        step("+/+/⊃∨/", "Visible from anywhere", "Each result is turned back. Then ∨, which is “or”, stacks the four together and the ones are counted.", `${show(seen, " ")}\n${plural(add(seen.flat()), "tree")}`),
        step("×/ count_trees/¨", "Part 2: the best view", "For every tree inside the edge, count how far it sees in four directions and multiply. The view stops at the first tree that is just as tall.", `best: the ${g[best.y][best.x]} in row ${best.y + 1}, column ${best.x + 1}\n${best.v.join(" × ")} = ${best.s}`),
      ];
    },
  },

  "2022-09": {
    language: "APL", when: "2022, day 9", title: "A rope that follows its head", code: code["2022-09"], source: src(9),
    puzzle: "Drag the head of a rope around a grid. The tail follows when it has to. How many places does the tail visit?",
    input: { label: "Moves of the head", initial: "R 12\nU 9\nL 15\nD 12", max: 50, lines: 5 },
    trace: (s) => {
      const L = lines(s).map((l) => l.match(/^([UDLR]) (\d{1,2})$/));
      if (!L.length || L.some((m) => !m || Number(m[2]) < 1)) return "Use lines like R 5, with U, D, L or R.";
      const D: Record<string, number[]> = { U: [0, 1], D: [0, -1], L: [-1, 0], R: [1, 0] };
      const steps = L.flatMap((m) => Array<number[]>(Number(m![2])).fill(D[m![1]]));
      const pull = (n: number) => { let r = range(n).map(() => [0, 0]); return steps.map((d) => { r = r.reduce<number[][]>((a, p, i) => { if (!i) return [[p[0] + d[0], p[1] + d[1]]]; const h = a[i - 1], v = [h[0] - p[0], h[1] - p[1]]; return [...a, v.every((x) => Math.abs(x) <= 1) ? p : [p[0] + Math.sign(v[0]), p[1] + Math.sign(v[1])]]; }, []); return r; }); };
      const two = pull(2), ten = pull(10), count = (v: number[][][]) => uniq([[0, 0], ...v.map((r) => r[r.length - 1])].map(String));
      const seen = count(two), pts = seen.map((k) => k.split(",").map(Number)), [x0, y0] = [0, 1].map((i) => Math.min(...pts.map((p) => p[i]))), [x1, y1] = [0, 1].map((i) => Math.max(...pts.map((p) => p[i])));
      const i = two.findIndex((r, j) => String(r[1]) !== String(j ? two[j - 1][1] : [0, 0]));
      return [
        step("by/⊂dir", "Write out every single step", "A move of five becomes five moves of one. / copies the thing on its right as often as the number on its left says.", `${L.map((m) => m![1].repeat(Number(m![2]))).join(" ")}\n${plural(steps.length, "step")}`),
        step("∧/1≥|⍵-⍺: ⍺", "Close enough? Stay", "| drops the minus sign. If both distances are at most one, the knots still touch and nothing happens.", i < 0 ? "The tail never has to move." : i ? `It stays put for ${plural(i, "step")}.` : "It has to move right away."),
        step("⍺+ ×¨ ⍵-⍺", "Otherwise take one step closer", "With one argument, × gives the sign: -1, 0 or 1. That is exactly one step towards the other knot, and it covers diagonals too.", i < 0 ? "Nothing to do." : `head at ${two[i][0].join(", ")}\ntail to ${two[i][1].join(", ")}`),
        step("≢∪⊃", "Count different places", "∪ removes repeats and ≢ counts what is left.", (x1 - x0 < 24 && y1 - y0 < 14 ? `${show(range(y1 - y0 + 1).map((y) => range(x1 - x0 + 1).map((x) => (seen.includes(`${x + x0},${y1 - y}`) ? "#" : "."))))}\n` : "") + plural(seen.length, "place")),
        step("(parts 10)", "Part 2: ten knots", "Every knot follows the one before it with the same rule. Only the number of knots changes.", plural(count(ten).length, "place")),
      ];
    },
  },

  "2022-10": {
    language: "APL", when: "2022, day 10", title: "A tiny CPU that draws letters", code: code["2022-10"], source: src(10),
    puzzle: "A processor with a single number in memory controls an old screen, one pixel per tick. Run its program and read what appears.",
    input: { label: "Program. It repeats until the screen is full", initial: "addx 11\naddx 3\naddx 3\naddx 3\nnoop\naddx 15\naddx -35", max: 110, lines: 7 },
    trace: (s) => {
      const L = lines(s);
      if (!L.length || L.some((l) => !/^(noop|addx -?\d{1,3})$/.test(l))) return "Use only noop and lines like addx 4 or addx -3.";
      const ticks = L.flatMap((l) => (l === "noop" ? [0] : [0, nums(l)[0]])), xs: number[] = [];
      for (let x = 1, t = 0; t < 240; t++) { xs.push(x); x += ticks[t % ticks.length]; }
      const sig = [20, 60, 100, 140, 180, 220].map((t) => [t, xs[t - 1]]);
      const lit = xs.map((x, i) => (Math.abs(((i + 1) % 40) - 1 - x) <= 1 ? "x" : "."));
      return [
        step("(⍺ ⍺⍺ ('noop' 0)) ⍺⍺ ⍵", "addx is a noop first", "Adding takes two ticks, and the number only changes after the second. So addx runs a noop and then itself. Both take one tick each now.", L.slice(0, 6).map((l) => `${l}  →  ${l === "noop" ? "1 tick" : `noop, then ${l.slice(5)}`}`).join("\n")),
        step("r t x←⍺", "Three things to carry along", "r is the result so far, t the tick and x the number in memory. Each instruction takes all three and returns new ones.", range(6).map((i) => `tick ${i + 1}: x = ${xs[i]}`).join("\n")),
        step("0≡40|20-⍨t:", "Part 1: listen every 40 ticks", "| is the remainder. At ticks 20, 60, 100 and so on, the tick times x is added to the result.", `${sig.map(([t, x]) => `${t} × ${x} = ${t * x}`).join("\n")}\ntotal: ${add(sig.map(([t, x]) => t * x))}`),
        step("1≥|¯1+(40|p)-x:", "Part 2: is the beam there?", "x is now the middle of a bar three pixels wide. If the pixel being drawn is within one of it, the pixel lights up.", lit.slice(0, 40).join("")),
        step("6 40∘⍴", "Fold it into a screen", "Until now it was one long line. ⍴ cuts it into six rows of forty. With the real program, letters appear.", show(range(6).map((r) => lit.slice(r * 40, r * 40 + 40)))),
      ];
    },
  },

  "2022-11": {
    language: "APL", when: "2022, day 11", title: "Monkeys and very large numbers", code: code["2022-11"], source: src(11),
    puzzle: "Monkeys throw your things around, following simple rules. Which two monkeys handle the most items?",
    input: { label: "Per monkey: items ; change ; divide by ; if yes ; if no", initial: "12 7 ; * 5 ; 7 ; 1 ; 2\n9 ; + 4 ; 3 ; 2 ; 0\n21 8 30 ; * old ; 5 ; 0 ; 1", max: 170, lines: 5 },
    trace: (s) => {
      const M = lines(s).map((l) => l.match(/^([\d ]*);\s*([+*]) (old|\d{1,2})\s*;\s*(\d{1,2})\s*;\s*(\d)\s*;\s*(\d)$/)).map((m, i) => m && { it: nums(m[1]), op: m[2], n: m[3], d: Number(m[4]), t: Number(m[5]), f: Number(m[6]), i });
      if (M.length < 2 || M.length > 4 || M.some((m) => !m)) return "Use two to four lines like 12 7 ; * 5 ; 7 ; 1 ; 2.";
      if (M.some((m) => m!.d < 2 || m!.d > 23 || m!.t === m!.i || m!.f === m!.i || m!.t >= M.length || m!.f >= M.length)) return "Divide by 2 to 23, and throw to another monkey. The first one is number 0.";
      const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : a), lcm = M.map((m) => m!.d).reduce((a, b) => (a * b) / gcd(a, b));
      const calc = (m: NonNullable<(typeof M)[0]>, v: number) => { const r = m.n === "old" ? v : Number(m.n); return m.op === "+" ? v + r : v * r; };
      const run = (rounds: number, calm: (v: number) => number) => { const it = M.map((m) => [...m!.it]), n = M.map(() => 0); for (let r = 0; r < rounds; r++) M.forEach((m, i) => { const todo = it[i]; it[i] = []; for (const v of todo) { const w = calm(calc(m!, v)); it[w % m!.d ? m!.f : m!.t].push(w); n[i]++; } }); return { it, n }; };
      const third = (v: number) => Math.floor(v / 3), one = run(20, third), two = run(10000, (v) => v % lcm), top = (n: number[]) => { const [a, b] = [...n].sort((x, y) => y - x); return `${big(a)} × ${big(b)} = ${big(a * b)}`; };
      const m = M.find((k) => k!.it.length)!;
      if (!m) return "Give at least one monkey something to throw.";
      const v = m.it[0], w = third(calc(m, v)), list = (it: number[][]) => it.map((x, i) => `${i}: ${x.join(" ") || "-"}`).join("\n");
      return [
        step("'+'∊o: l+r ⋄ l×r", "The monkey changes the item", "The rule is stored as a left side, a sign and a right side. If the sign is a plus, add. Otherwise multiply.", `monkey ${m.i} takes ${v}\n${v} ${m.op === "+" ? "+" : "×"} ${m.n === "old" ? v : m.n} = ${calc(m, v)}`),
        step("0≡cond|it: t it ⋄ f it", "And decides who gets it", "First the number is divided by three and rounded down. If it then divides evenly, it goes to monkey t. If not, to monkey f.", `${calc(m, v)} becomes ${w}\n${w} divided by ${m.d} leaves ${w % m.d}\nthrow to monkey ${w % m.d ? m.f : m.t}`),
        step("⍣{⍬≡⊃m⌷⍺}", "Until the hands are empty", "⍣ repeats a function. With a test in place of a number it goes on until the test says stop: here, when the monkey has nothing left.", `after one round\n${list(run(1, third).it)}`),
        step("(⌊÷∘3) round ⍵}⍣20", "Part 1: twenty rounds", "Column 5 counts how many items each monkey handled. The two highest are multiplied.", `${one.n.join(" ")}\n${top(one.n)}`),
        step("((∧/2⌷[1]⍵)∘|) round ⍵}⍣1e4", "Part 2: keep the numbers small", "Nothing gets divided by three any more, so the numbers explode. Only the divisions matter, so it is enough to keep the remainder. In APL ∧ means “and” for ones and zeros, and the lowest common multiple for other numbers. That is exactly what to divide by.", `${M.map((k) => k!.d).join(" ∧ ")} = ${lcm}\n${two.n.join(" ")}\n${top(two.n)}`),
      ];
    },
  },
};
