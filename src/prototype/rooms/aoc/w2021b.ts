// PROTOTYPE. 2021, a new language every day: days 13 to 25.
import code from "./code.json";
import { add, grid, lines, NEXT, nums, plural, range, show, step, uniq, type Writeup } from "./kit";

const src = (dir: string) => `https://github.com/zloutek1/advent-of-code/tree/main/2021/${dir}`;
const big = (n: number) => n.toLocaleString("en");

type Snail = number | [Snail, Snail];
const isSnail = (v: unknown): v is Snail => (typeof v === "number" && Number.isInteger(v) && v >= 0 && v < 100) || (Array.isArray(v) && v.length === 2 && v.every(isSnail));
const depthOf = (v: Snail): number => (typeof v === "number" ? 0 : 1 + Math.max(...v.map(depthOf)));
export const magnitude = (v: Snail): number => (typeof v === "number" ? v : 3 * magnitude(v[0]) + 2 * magnitude(v[1]));
/** One change to the text of a snailfish number, in the order the Bash script looks for them. */
export function reduceOnce(s: string): { kind: "explode" | "split"; s: string } | null {
  const t = s.match(/\d+|[[\],]/g)!;
  let depth = 0;
  for (let i = 0; i < t.length; i++) {
    if (t[i] === "[" && ++depth === 5) {
      const [a, b] = [Number(t[i + 1]), Number(t[i + 3])];
      const l = t.slice(0, i).findLastIndex((x) => /\d/.test(x)), r = t.findIndex((x, j) => j > i + 4 && /\d/.test(x));
      if (l >= 0) t[l] = String(Number(t[l]) + a);
      if (r >= 0) t[r] = String(Number(t[r]) + b);
      return { kind: "explode", s: [...t.slice(0, i), "0", ...t.slice(i + 5)].join("") };
    }
    if (t[i] === "]") depth--;
  }
  const i = t.findIndex((x) => Number(x) >= 10);
  if (i < 0) return null;
  const n = Number(t[i]);
  return { kind: "split", s: [...t.slice(0, i), `[${Math.floor(n / 2)},${Math.ceil(n / 2)}]`, ...t.slice(i + 1)].join("") };
}

export function dijkstra(g: number[][]) {
  const h = g.length, w = g[0].length, best = new Map<number, { risk: number; from: number }>([[0, { risk: 0, from: -1 }]]), done = new Set<number>(), order: number[] = [];
  for (;;) {
    let cur = -1;
    for (const [k, v] of best) if (!done.has(k) && (cur < 0 || v.risk < best.get(cur)!.risk)) cur = k;
    done.add(cur); order.push(cur);
    if (cur === w * h - 1) break;
    const x = cur % w, y = Math.floor(cur / w);
    for (const [dx, dy] of NEXT) {
      const v = g[y + dy]?.[x + dx], k = cur + dx + dy * w;
      if (v !== undefined && !done.has(k) && best.get(cur)!.risk + v < (best.get(k)?.risk ?? Infinity)) best.set(k, { risk: best.get(cur)!.risk + v, from: cur });
    }
  }
  const path: number[] = [];
  for (let k = w * h - 1; k >= 0; k = best.get(k)!.from) path.push(k);
  return { risk: best.get(w * h - 1)!.risk, path, order };
}

const OPS: Record<number, [string, (v: number[]) => number]> = {
  0: ["sum", add], 1: ["product", (v) => v.reduce((a, b) => a * b, 1)], 2: ["smallest", (v) => Math.min(...v)], 3: ["largest", (v) => Math.max(...v)],
  5: ["first is bigger", ([a, b]) => Number(a > b)], 6: ["first is smaller", ([a, b]) => Number(a < b)], 7: ["equal", ([a, b]) => Number(a === b)],
};
export function readPacket(hex: string) {
  const bits = [...hex].map((c) => parseInt(c, 16).toString(2).padStart(4, "0")).join("");
  let at = 0;
  const log: string[] = [], literals: string[] = [], lengths: string[] = [];
  const eat = (n: number) => { if (at + n > bits.length) throw new Error("short"); at += n; return bits.slice(at - n, at); };
  const int = (n: number) => parseInt(eat(n), 2);
  const packet = (depth: number): number => {
    eat(3);
    const type = int(3), line = log.push("") - 1;
    let value: number, name = "number";
    if (type === 4) {
      let n = "", part: string, raw = "";
      do { part = eat(5); n += part.slice(1); raw += `${part} `; } while (part[0] === "1");
      value = parseInt(n, 2); literals.push(`${raw}→ ${n} = ${value}`);
    } else {
      const kids: number[] = [];
      if (eat(1) === "0") { const len = int(15), end = at + len; lengths.push(`${OPS[type][0]}: the next ${len} bits`); while (at < end) kids.push(packet(depth + 1)); }
      else { const n = int(11); lengths.push(`${OPS[type][0]}: the next ${plural(n, "packet")}`); for (let i = 0; i < n; i++) kids.push(packet(depth + 1)); }
      if (!kids.length || (type > 4 && kids.length !== 2)) throw new Error("operands");
      name = OPS[type][0]; value = OPS[type][1](kids);
    }
    log[line] = `${"  ".repeat(depth)}${name}: ${value}`;
    return value;
  };
  return { value: packet(0), bits, log, literals, lengths };
}

export const B: Record<string, Writeup> = {
  "2021-13": {
    language: "Agda", when: "2021, day 13", title: "Folding paper in a proof assistant", code: code["2021-13"], source: src("13-agda"),
    puzzle: "A see-through sheet is covered in dots. Fold it along the given lines and read what the dots spell.",
    input: { label: "Seven by seven dots. We fold up, then left", initial: "#....#.\n.......\n.#...#.\n.......\n.......\n.....#.\n..#....", max: 60, lines: 7 },
    trace: (s) => {
      const g = grid(s, /[.#]/, 7, 7);
      if (!g || g.length !== 7 || g[0].length !== 7) return "Use seven rows of seven, made of . and #.";
      if (g[3].includes("#") || g.some((r) => r[3] === "#")) return "The fold runs through the middle row and column, so those have to stay empty.";
      const pts = g.flatMap((r, y) => r.flatMap((c, x) => (c === "#" ? [[x, y]] : [])));
      const draw = (p: number[][], w: number, h: number) => show(range(h).map((y) => range(w).map((x) => (p.some(([a, b]) => a === x && b === y) ? "#" : "."))));
      const dedupe = (p: number[][]) => uniq(p.map(String)).map((k) => k.split(",").map(Number));
      const down = pts.filter((p) => p[1] > 3), flip = down.map(([x, y]) => [x, 6 - y]);
      const up = dedupe([...pts.filter((p) => p[1] <= 3), ...flip]);
      const end = dedupe(up.map(([x, y]) => [x > 3 ? 6 - x : x, y]));
      return [
        step("partition (_≥?_ y ∘ proj₂) points", "Split the sheet at the fold", "Agda lets you make up operators from almost any symbol. This line asks each dot whether the fold is at or below it, and makes two piles.", `stay: ${plural(pts.length - down.length, "dot")}\nfold over: ${plural(down.length, "dot")}`),
        step("(x1 , 2 * y ∸ y1)", "Mirror a dot", "A dot three rows below the fold lands three rows above it. ∸ is minus for numbers that can't go below zero: it stops there.", down.map(([x, y], i) => `(${x}, ${y}) → (${flip[i].join(", ")})`).join("\n") || "Nothing below the fold."),
        step("nub $ up   ++ map (foldAlong action) down", "Lay the halves together", "++ joins the piles and nub removes dots that landed on top of each other.", draw(up, 7, 3)),
        step("nub $ left ++ map (foldAlong action) right", "Fold the other way", "The same thing sideways, with x in place of y. After all the folds, the dots form letters.", `${draw(end, 3, 3)}\n${plural(end.length, "dot")} left`),
        step("{-# TERMINATING #-}", "“Trust me, this ends”", "Agda wants to be sure that every function finishes. It can't see that this one, which lists the numbers from one to another, ever will. This note tells it not to check.", `0 ⋯ 6 = ${range(7).join(" ")}`),
      ];
    },
  },

  "2021-14": {
    language: "Clojure", when: "2021, day 14", title: "Counting pairs instead of letters", code: code["2021-14"], source: src("14-lisp"),
    puzzle: "Between every pair of letters a new one grows, following a list of rules. After 40 rounds, how much more common is the top letter than the rarest?",
    input: { label: "Starting letters, then the rules", initial: "ABBA\nAA -> B\nAB -> A\nBA -> A\nBB -> B", max: 90, lines: 6 },
    trace: (s) => {
      const [start, ...rest] = lines(s), rules = rest.map((l) => l.match(/^([A-Z]{2})\s*->\s*([A-Z])$/));
      if (!/^[A-Z]{2,10}$/.test(start ?? "") || !rest.length || rules.some((r) => !r)) return "Start with a few capital letters, then rules like AB -> A.";
      const R = new Map(rules.map((r) => [r![1], r![2]]));
      const inc = (m: Map<string, number>, k: string, n: number) => m.set(k, (m.get(k) ?? 0) + n);
      const first = new Map<string, number>(); for (const i of range(start.length - 1)) inc(first, start.slice(i, i + 2), 1);
      let missing = "";
      const next = (m: Map<string, number>) => { const out = new Map<string, number>(); for (const k of m.keys()) if (!R.has(k)) missing = k; for (const [k, l] of R) if (m.has(k)) { inc(out, k[0] + l, m.get(k)!); inc(out, l + k[1], m.get(k)!); } return out; };
      const run = (n: number) => { const c = new Map<string, number>(); for (const [k, v] of range(n).reduce(next, first)) inc(c, k[0], v); inc(c, start[start.length - 1], 1); return c; };
      const c40 = run(40), c10 = run(10);
      if (missing) return `The rules lead to the pair ${missing}, which has no rule yet.`;
      const pairs = (m: Map<string, number>) => [...m].map(([k, v]) => `${k}: ${v}`).join("\n"), gap = (m: Map<string, number>) => Math.max(...m.values()) - Math.min(...m.values());
      return [
        step('(map #(str/join "" %) (partition 2 1 start))', "Cut the text into pairs", "partition 2 1 takes two letters, moves one step and takes two again. From here on only the number of each pair matters, not the order.", pairs(first)),
        step("left (str left (last rule))\n    right (str (last rule) right)", "One pair becomes two", "The new letter lands in the middle. It closes one pair and opens the next.", [...R].map(([k, l]) => `${k} → ${k[0]}${l} and ${l}${k[1]}`).join("\n")),
        step("with-left (assoc new-occurences left (+ amount (get new-occurences left 0)))", "Move the whole count at once", "A million identical pairs take the same work as one. assoc never changes a map, it returns a new one with that key set.", `after one round\n${pairs(next(first))}`),
        step("(reduce #(step %1 rules %2) occurences (range steps))", "Repeat", "reduce feeds the result of each round into the next one.", `letters after 40 rounds: ${big(add([...c40.values()]))}`),
        step("(assoc occured-letters (last start) (inc (get occured-letters (last start) 0)))", "Don't lose the last letter", "Counting the first letter of each pair counts every letter once, except the very last. That one never changes, so it is added by hand.", `${[...c40].map(([k, v]) => `${k}: ${big(v)}`).join("\n")}\n\nafter 10 rounds the gap is ${big(gap(c10))}\nafter 40 rounds it is ${big(gap(c40))}`),
      ];
    },
  },

  "2021-15": {
    language: "Lua", when: "2021, day 15", title: "The safest way across", code: code["2021-15"], source: src("15-lua"),
    puzzle: "Every square of a cavern has a risk. Get from the top left to the bottom right with the lowest total.",
    input: { label: "Risk map, as wide as it is tall", initial: "19111\n19191\n11191\n99991\n88881", max: 60, lines: 6 },
    trace: (s) => {
      const g = grid(s, /[1-9]/, 7, 7)?.map((r) => r.map(Number));
      if (!g || g.length < 2 || g.length !== g[0].length) return "Use a square of digits from 1 to 9, up to 7 by 7.";
      const w = g.length, r = dijkstra(g), at = (k: number) => g[Math.floor(k / w)][k % w];
      const wide = range(w * 5).map((y) => range(w * 5).map((x) => ((g[y % w][x % w] + Math.floor(x / w) + Math.floor(y / w) - 1) % 9) + 1));
      return [
        step("queue = PriorityQueue()\n    queue:put(0, start)", "A queue that sorts itself", "This is Dijkstra's algorithm. The queue always hands back the square that is cheapest to reach. It begins with the start, which costs nothing.", "0, start"),
        step("queue:put(risk + graph[x][y], neighbor)", "Look around", "Every neighbour goes into the queue with the risk so far plus its own.", `right: ${g[0][1]}\ndown: ${g[1][0]}`),
        step("if visited[current] ~= nil then\n            goto continue\n        end", "Skip old news", "A square can be queued more than once. The first time it comes out is the cheapest, so later ones are ignored. Lua has no continue, so the code jumps to a label with that name.", `${r.order.length} of ${w * w} squares looked at`),
        step("if current == goal then\n            return risk\n        end", "First arrival wins", "When the goal comes out of the queue, nothing cheaper can be left.", `${show(range(w).map((y) => range(w).map((x) => (r.path.includes(y * w + x) ? g[y][x] : "."))), " ")}\n\n${r.path.slice(0, -1).reverse().map(at).join(" + ")} = ${r.risk}`),
        step("function dijkstra(graph, start, goal)", "Part 2: a bigger cave", "The map repeats five times in each direction, with the risk going up by one each time. The search stays the same.", `${w * 5} by ${w * 5} squares, risk ${dijkstra(wide).risk}`),
      ];
    },
    after: { title: "A mix-up that doesn't matter", text: "The grid is stored row first, but the search reads graph[x][y]. That flips the map along its diagonal. The start and the goal both sit on that diagonal, so the cheapest route costs the same." },
  },

  "2021-16": {
    language: "Dart", when: "2021, day 16", title: "Packets inside packets", code: code["2021-16"], source: src("16-dart"),
    puzzle: "A message is a calculation packed into bits, where every packet can contain more packets. Unpack it and work out the result.",
    input: { label: "Message in hexadecimal", initial: "2600842886", max: 40 },
    trace: (s) => {
      if (!/^[\da-fA-F]{2,40}$/.test(s)) return "Use hexadecimal: digits and the letters A to F.";
      let p: ReturnType<typeof readPacket>;
      try { p = readPacket(s); } catch { return "That isn't a complete message. Try 2600842886."; }
      return [
        step("packet.version = parse_version();\n    packet.type_id = parse_type_id();", "Read the label", "Each hex digit is four bits. A packet starts with three bits for its version and three for its type.", `${p.bits.slice(0, 40)}${p.bits.length > 40 ? "…" : ""}\n\nversion ${p.bits.slice(0, 3)}\ntype ${p.bits.slice(3, 6)} = ${parseInt(p.bits.slice(3, 6), 2)}`),
        step("} while (part[0] == '1');", "Numbers come in slices", "Type 4 is a plain number. It arrives five bits at a time, and the first bit says if there is more to come.", p.literals.join("\n")),
        step("var length_type_id = parse_length_type_id();…packet.value = parse_operator_of_packets(packet, count);", "How much is inside?", "Any other type is an operation on the packets inside it. One bit tells if the size is given in bits or as a number of packets.", p.lengths.join("\n") || "This message is just a number."),
        step("operands.add(parse_packet());", "The function calls itself", "A packet inside a packet is still a packet, so the same function reads it. It returns a value rather than a tree, so the answer is ready when the reading is done.", p.log.join("\n")),
      ];
    },
  },

  "2021-17": {
    language: "Swift", when: "2021, day 17", title: "Try every throw", code: code["2021-17"], source: src("17-swift"),
    puzzle: "Launch a probe so that it passes through a target below you. How high can it go, and how many launches hit?",
    input: { label: "Target", initial: "x=10..14, y=-8..-5", max: 26 },
    trace: (s) => {
      const m = s.match(/^\s*x=(\d+)\.\.(\d+),\s*y=(-\d+)\.\.(-\d+)\s*$/);
      const [x1, x2, y1, y2] = m ? m.slice(1).map(Number) : [];
      if (!m || x1 < 1 || x2 > 60 || y1 < -60 || x1 > x2 || y1 > y2) return "Write it like x=10..14, y=-8..-5. Keep x up to 60 and y down to -60.";
      const fly = (vx: number, vy: number) => { let x = 0, y = 0; const p = [[0, 0]]; while (x <= x2 && y >= y1) { x += vx; y += vy; vx -= Math.sign(vx); vy--; p.push([x, y]); if (x >= x1 && x <= x2 && y >= y1 && y <= y2) return { hit: true, p }; } return { hit: false, p }; };
      const hits = range(-2 * y1 + 1, y1).flatMap((vy) => range(x2 + 1).flatMap((vx) => { const f = fly(vx, vy); return f.hit ? [{ vx, vy, p: f.p }] : []; }));
      if (!hits.length) return "Nothing can hit that target. Try a wider one.";
      const top = hits.reduce((a, b) => (b.vy > a.vy ? b : a)), high = top.vy > 0 ? (top.vy * (top.vy + 1)) / 2 : 0;
      return [
        step("current.x += velocity.x…velocity.y -= gravity", "Fly one step", "Move, then let drag slow the probe down sideways while gravity pulls it down.", `launch ${top.vx}, ${top.vy}\n${top.p.slice(0, 7).map((q) => q.join(", ")).join("\n")}${top.p.length > 7 ? "\n…" : ""}`),
        step("while current.x <= goal.xs.upperBound && current.y >= goal.ys.lowerBound", "Know when to give up", "Once the probe is past the target or below it, it can't come back.", `stop after x ${x2} or below y ${y1}`),
        step("for y in -2000...2000 {\n        for x in 0...2000 {", "Try them all", "There is a clever way to narrow this down. The code launches the probe 8,006,001 times instead. This page only tries the launches that could possibly hit.", `${big((x2 + 1) * (-2 * y1 + 1))} tries here`),
        step("if height.y > largestHeight {", "Remember the highest", "Another function follows the probe up until it stops climbing.", `best launch: ${top.vx}, ${top.vy}\nheight: ${high}`),
        step("velocities.append((x: x, y: y))", "Count the hits", "Part 2 asks how many launches work, and the list already has them all.", `${plural(hits.length, "launch", "launches")}\n${hits.slice(0, 8).map((h) => `(${h.vx}, ${h.vy})`).join("  ")}${hits.length > 8 ? "  …" : ""}`),
      ];
    },
  },

  "2021-18": {
    language: "Bash", when: "2021, day 18", title: "A number made of folders", code: code["2021-18"], source: src("18-bash"),
    puzzle: "Snailfish write numbers as pairs inside pairs. Pairs that sit too deep explode, and numbers that get too big split in two.",
    input: { label: "Snailfish number", initial: "[[[[[7,6],5],1],9],3]", max: 44 },
    trace: (s) => {
      let v: unknown; try { v = JSON.parse(s); } catch { v = null; }
      if (!isSnail(v) || typeof v === "number" || depthOf(v) > 5) return "Use pairs like [[1,2],3], up to five deep.";
      const start = JSON.stringify(v), log: { kind: string; s: string }[] = [];
      for (let cur = start, r = reduceOnce(cur); r && log.length < 200; r = reduceOnce(cur)) { log.push(r); cur = r.s; }
      const end = log.length ? log[log.length - 1].s : start;
      const folders = (n: Snail, path: string): string[] => (typeof n === "number" ? [`${path}${n}`] : [...folders(n[0], `${path}left/`), ...folders(n[1], `${path}right/`)]);
      const ex = log.findIndex((l) => l.kind === "explode"), sp = log.findIndex((l) => l.kind === "split"), before = (i: number) => (i ? log[i - 1].s : start);
      return [
        step("mkdir left right\n    echo $left > left/$left\n    echo $right > right/$right", "A pair is two folders", "Bash has no trees, but the disk is one. Each pair becomes a left and a right folder. A number is a file, and its name is the value.", folders(v, "").join("\n")),
        step("pred=$(cd left; predecessor)…mv -n \"$pred/$pred_val\" \"$pred/$new_val\"", "Find the neighbour by walking", "When a pair is too deep, its left value goes to the number before it. The script gets there with cd, then adds by renaming the file.", ex < 0 ? "Nothing is deep enough to explode." : `${before(ex)}\n→ ${log[ex].s}`),
        step("rm -r left right\n    touch 0", "Leave a zero behind", "The exploded pair is deleted, and an empty file called 0 takes its place.", ex < 0 ? "Nothing to delete." : plural(log.filter((l) => l.kind === "explode").length, "explosion")),
        step("left=$(($value / 2))\n    right=$((($value + 1) / 2))", "Split what got too big", "Ten or more becomes a pair. Bash rounds down when it divides, so adding one first rounds the right half up.", sp < 0 ? "Nothing is 10 or more." : `${before(sp)}\n→ ${log[sp].s}`),
        step("echo $((3 * $left + 2 * $right))", "Add it all up", "Three times the left plus two times the right, all the way down. Every call starts a new shell that steps into a folder.", `${end}\n= ${big(magnitude(JSON.parse(end)))}`),
      ];
    },
  },

  "2021-20": {
    language: "Go", when: "2021, day 20", title: "Nine pixels make a number", code: code["2021-20"], source: src("20-go"),
    puzzle: "Clean up an image that goes on forever. Each new pixel depends on the nine old ones around it.",
    input: { label: "Image", initial: "#####\n#.###\n###.#\n#####", max: 60, lines: 5 },
    trace: (s) => {
      const g = grid(s, /[.#]/, 7, 6)?.map((r) => r.map((c) => Number(c === "#")));
      if (!g || g.length < 2 || g[0].length < 2) return "Draw with . and #, up to 7 wide and 6 tall.";
      const around = (v: number[][], x: number, y: number, d: number) => range(9).map((i) => v[y - 1 + Math.floor(i / 3)]?.[x - 1 + (i % 3)] ?? d);
      const next = (v: number[][], d: number) => range(v.length + 2, -1).map((y) => range(v[0].length + 2, -1).map((x) => Number(add(around(v, x, y, d)) < 5)));
      const pic = (v: number[][]) => show(v.map((r) => r.map((b) => (b ? "#" : "."))));
      const bits = around(g, 1, 1, 0), one = next(g, 0), two = next(one, 1);
      return [
        step("result[index] = value", "Collect the nine", "Take a pixel and everything around it, row by row. This is the one in the second row and column.", show([bits.slice(0, 3), bits.slice(3, 6), bits.slice(6)].map((r) => r.map((b) => (b ? "#" : "."))))),
        step("result = result << 1 + value;", "Read them as a binary number", "Coming from C this looks like a bug, because there + goes first. In Go << goes first, so it shifts and then adds.", `${bits.join("")} = ${parseInt(bits.join(""), 2)}`),
        step("if algorithm[index] == 46 {", "Look up the new pixel", "The puzzle comes with 512 answers, one for each possible number. 46 is the character code of a dot. For this page I made up a simple list: light becomes dark and dark becomes light, by majority.", pic(one)),
        step("if step % 2 != 0 {\n    default_val = 1\n}", "Infinity blinks", "In the dark, nine dots look up answer 0. If that one is lit, the endless background switches on, and off again a step later. So the outside counts as lit on every odd step.", "step 0: dark outside\nstep 1: lit outside"),
        step("newboard[key] = 1", "Write to a new board", "Reading from one board and writing to another keeps the pixels from influencing each other halfway. Part 1 does two steps, part 2 does fifty.", `${pic(two)}\n${plural(add(two.flat()), "lit pixel")}`),
      ];
    },
  },

  "2021-22": {
    language: "Python", when: "2021, day 22", title: "Switching cubes, and an unfinished half", code: code["2021-22"], source: src("22-python"),
    puzzle: "Switch boxes of tiny cubes on and off, one instruction after another. How many cubes are on at the end?",
    input: { label: "Instructions, up to 12 cubes along each side", initial: "on x=0..3,y=0..3,z=0..3\noff x=2..5,y=2..5,z=2..5\non x=3..3,y=3..3,z=0..9", max: 160, lines: 4 },
    trace: (s) => {
      const L = lines(s).map((l) => ({ l, m: l.match(/^(on|off) x=(-?\d+)\.\.(-?\d+),y=(-?\d+)\.\.(-?\d+),z=(-?\d+)\.\.(-?\d+)$/) }));
      const box = L.map(({ m }) => (m ? m.slice(2).map(Number) : []));
      if (!L.length || L.length > 6 || box.some((b) => !b.length || [0, 2, 4].some((i) => b[i] > b[i + 1] || b[i + 1] - b[i] > 11))) return "Use lines like on x=0..3,y=0..3,z=0..3, with small numbers first and up to 12 cubes along each side.";
      const on = new Set<string>(), log: string[] = [], inside = (v: number[]) => v.every((n) => n >= -50 && n <= 50), size: string[] = [];
      L.forEach(({ m }, i) => {
        const b = box[i], use = inside([b[0], b[2], b[4]]) || inside([b[1], b[3], b[5]]);
        size.push(use ? `${b[1] - b[0] + 1} × ${b[3] - b[2] + 1} × ${b[5] - b[4] + 1} cubes` : "outside, skipped");
        if (use) for (const x of range(b[1] - b[0] + 1, b[0])) for (const y of range(b[3] - b[2] + 1, b[2])) for (const z of range(b[5] - b[4] + 1, b[4])) if (inside([x, y, z])) on[m![1] === "on" ? "add" : "delete"](`${x},${y},${z}`);
        log.push(`${m![1].padEnd(3)}  →  ${on.size} on`);
      });
      return [
        step("if not any(map(in_range, zip(xs, ys, zs))):\n        return reactor", "Skip boxes that are far away", "Part 1 only cares about positions from -50 to 50. zip turns three ranges into two opposite corners, and if neither is close enough the box is ignored.", size.join("\n")),
        step("reactor[(x, y, z)] = action", "Flip cubes one at a time", "The dictionary holds one entry per cube, with its coordinates as the key. Later instructions simply overwrite earlier ones.", log.join("\n")),
        step("on = sum(map(int, reactor.values()))", "Count what is on", "To Python, True is 1 and False is 0. So counting is adding.", `${on.size} on`),
      ];
    },
    after: { title: "Part 2 never got finished", text: "Without the limit there are far too many cubes to store one by one. My file starts on a better idea, which is to cut space only where a box begins or ends and count whole blocks. But nothing ever gets switched on in it, so it prints 0." },
  },

  "2021-23": {
    language: "Paper", when: "2021, day 23", title: "The day without code", code: code["2021-23"], source: src("23-python"),
    puzzle: "Four kinds of amphipods are in the wrong rooms. Moving costs energy, and some kinds need much more than others. Get everyone home as cheaply as you can.",
    input: { label: "Energy per step for A, B, C and D", initial: "1, 10, 100, 1000", max: 30 },
    trace: (s) => {
      const e = nums(s);
      if (e.length !== 4 || e.some((n) => n < 0 || n > 1e6)) return "Give four numbers, one for each kind.";
      const moves = code["2021-23"].split("\n").map((l) => l.split(" * ")), steps = ["A", "B", "C", "D"].map((k) => moves.filter((m) => m[0] === k).map((m) => Number(m[1])));
      const cost = steps.map((v, i) => add(v) * e[i]), total = add(cost);
      return [
        step("A * 3", "One line is one move", "The letter says who moves and the number says how far. This is the whole solution file.", plural(moves.length, "move")),
        step("D * 5\nD * 6", "Move the expensive ones once", "D costs a thousand per step. In this list both of them go straight home, and never move again.", `(${steps[3].join(" + ")}) × ${big(e[3])} = ${big(cost[3])}`),
        step("A * 3\nC * 3", "Let the cheap ones step aside", "A costs next to nothing, so A can afford the detours.", `(${steps[0].join(" + ")}) × ${big(e[0])} = ${big(cost[0])}`),
        step("A * 3…A * 9", "Add it up", "Multiply every distance by the energy it takes.", `${steps.map((v, i) => `${"ABCD"[i]}: ${add(v)} × ${big(e[i])} = ${big(cost[i])}`).join("\n")}\ntotal: ${big(total)}`),
      ];
    },
  },

  "2021-25": {
    language: "Perl", when: "2021, day 25", title: "Two herds, one traffic jam", code: code["2021-25"], source: src("25-perl"),
    puzzle: "Sea cucumbers move east or south whenever there is room, and come back in on the other side. When does everybody get stuck?",
    input: { label: "Sea floor", initial: "..>..\n.>>v>\nv>>v>\n>vv.>", max: 60, lines: 5 },
    trace: (s) => {
      const g0 = grid(s, /[.>v]/, 8, 7);
      if (!g0) return "Use only > v and . in rows of the same length, up to 8 by 7.";
      const h = g0.length, w = g0[0].length;
      const herd = (g: string[][], c: string) => { const n = g.map((r) => [...r]); let moved = 0; g.forEach((r, y) => r.forEach((v, x) => { const [a, b] = c === ">" ? [(x + 1) % w, y] : [x, (y + 1) % h]; if (v === c && g[b][a] === ".") { n[y][x] = "."; n[b][a] = c; moved++; } })); return { g: n, moved }; };
      const east = herd(g0, ">"), south = herd(east.g, "v");
      let g = g0, count = 0, moved = 1;
      while (moved && count < 500) { const a = herd(g, ">"), b = herd(a.g, "v"); g = b.g; moved = a.moved + b.moved; count++; }
      return [
        step("my @newgrid = @{ dclone(\\@grid) };", "Look at the old, write to the new", "Everybody decides at the same moment. A copy of the grid keeps the first move from opening up space for the second.", show(g0)),
        step("$grid[$y][($x + 1) % $width] eq '.'", "East goes first", "% makes the edge wrap around, so the last column is next to the first.", `${show(east.g)}\n${plural(east.moved, "move")}`),
        step("$newgrid[($y + 1) % $height][$x] = 'v';", "Then south", "The second herd sees where the first one ended up, so the grid is copied again in between.", `${show(south.g)}\n${plural(south.moved, "move")}`),
        step("while ($changed == 1) {…}", "Until nothing moves", "The answer is the first step in which nobody could go anywhere.", moved ? "This one is still moving after 500 steps. It needs more cucumbers." : `${show(g)}\nstuck at step ${count}`),
      ];
    },
  },
};
