// PROTOTYPE. 2024 in Python: days 4 and 6. Day 5 lives in writeups.ts.
import code from "./code.json";
import { grid, plural, range, show, step, uniq, type Writeup } from "./kit";

const src = (day: string) => `https://github.com/zloutek1/advent-of-code/tree/main/2024/${day}`;

export const PY: Record<string, Writeup> = {
  "2024-04": {
    language: "Python", when: "2024, day 4", title: "Searching for a word in every direction", code: code["2024-04"], source: src("04"),
    puzzle: "Find every XMAS in a grid of letters, in any direction. Then find every MAS that forms an X.",
    input: { label: "Letters", initial: "ASXMAS\nSXXAMS\nSMMMAS\nMXAAMA\nXSSSSM", max: 80, lines: 6 },
    trace: (s) => {
      const g = grid(s, /[A-Z]/, 8, 8);
      if (!g || g.length < 4 || g[0].length < 4) return "Use rows of capital letters, from 4 by 4 up to 8 by 8.";
      const w = g[0].length;
      const find = (dx: number, dy: number) => range(g.length).flatMap((y) => range(w).flatMap((x) => { const c = range(4).map((i) => [x + dx * i, y + dy * i]); return ["XMAS", "SAMX"].includes(c.map(([a, b]) => g[b]?.[a] ?? "").join("")) ? [c] : []; }));
      const all = [find(1, 0), find(0, 1), find(1, 1), find(-1, 1)];
      const pic = (cells: number[][]) => show(g.map((r, y) => r.map((c, x) => (cells.some(([a, b]) => a === x && b === y) ? c : "."))), " ");
      const X = range(g.length - 2).flatMap((y) => range(w - 2).flatMap((x) => (["MAS", "SAM"].includes(g[y][x] + g[y + 1][x + 1] + g[y + 2][x + 2]) && ["MAS", "SAM"].includes(g[y + 2][x] + g[y + 1][x + 1] + g[y][x + 2]) ? [[[x, y], [x + 1, y + 1], [x + 2, y + 2], [x, y + 2], [x + 2, y]]] : [])));
      return [
        step("window = m[i][j] + m[i][j+1] + m[i][j+2] + m[i][j+3]", "Read four letters", "Stand on a letter and glue it to the next three.", range(w - 3).map((x) => g[0].slice(x, x + 4).join("")).join(" ")),
        step('total += (window in ("XMAS", "SAMX"))', "Both directions at once", "Looking for the reversed word too means nothing has to be read backwards. True counts as 1, so it can be added directly.", `${pic(all[0].flat())}\nsideways: ${all[0].length}`),
        step("window = m[i][j] + m[i+1][j] + m[i+2][j] + m[i+3][j]", "The same, going down", "Only the row number moves now. Two more functions like this one follow the diagonals.", `down: ${all[1].length}\ndiagonal: ${all[2].length} and ${all[3].length}\ntotal: ${all.flat().length}`),
        step("left_window in (\"MAS\", \"SAM\") and\n                right_window in (\"MAS\", \"SAM\")", "Part 2: X marks the spot", "Look at three by three letters. Both diagonals have to spell MAS, in either direction.", `${pic(X.flat())}\n${plural(X.length, "X", "Xs")}`),
      ];
    },
    after: { title: "Minus four, not three", text: "Going down should stop three rows before the end, but the code stops four before. It still works, because splitting the file leaves one empty row at the bottom." },
  },

  "2024-06": {
    language: "Python", when: "2024, day 6", title: "Follow the guard", code: code["2024-06"], source: src("06"),
    puzzle: "A guard walks straight ahead and turns right at every obstacle. How many squares do they visit before they leave?",
    input: { label: "Map. ^ is the guard", initial: "..#...\n.....#\n......\n#.^...\n....#.\n......", max: 80, lines: 7 },
    trace: (s) => {
      const g = grid(s, /[.#^]/, 9, 9), flat = g?.flat() ?? [];
      if (!g || flat.filter((c) => c === "^").length !== 1) return "Draw a map with . and #, up to 9 by 9, and exactly one ^.";
      const w = g[0].length;
      let [x, y] = [flat.indexOf("^") % w, Math.floor(flat.indexOf("^") / w)], [dx, dy] = [0, -1], n = 0;
      const seen = [`${x},${y}`], turns: string[] = [], names: Record<string, string> = { "0,-1": "up", "1,0": "right", "0,1": "down", "-1,0": "left" };
      while (g[y + dy]?.[x + dx] !== undefined) {
        if (g[y + dy][x + dx] === "#") {
          const was = names[`${dx},${dy}`];
          [dx, dy] = [-dy || 0, dx];
          turns.push(`(${dx}, ${dy})  ${was} → ${names[`${dx},${dy}`]}`);
          if (g[y + dy]?.[x + dx] === undefined) return "The guard turns at the very edge here, which this code doesn't handle. Move an obstacle.";
          if (g[y + dy][x + dx] === "#") return "Here the guard has to turn twice in one spot. This code only turns once, so it would walk through a wall.";
        }
        x += dx; y += dy; seen.push(`${x},${y}`);
        if (++n > 400) return "This guard walks in circles forever. Move an obstacle.";
      }
      const all = uniq(seen);
      return [
        step("dx, dy = 0, -1", "Start by looking up", "Two numbers hold the direction. Row numbers grow downwards, so up is minus one.", `start at ${seen[0].replace(",", ", ")}`),
        step("while (0 <= x + dx and x + dx < width and 0 <= y + dy and y + dy < height):", "Look before stepping", "The loop ends when the next step would leave the map.", `${plural(n, "step")} until the edge`),
        step("dx, dy = -1 * dy, 1 * dx", "Turn right", "Swapping the two numbers and flipping one sign is a quarter turn. It needs no list of directions.", turns.join("\n") || "Nothing in the way."),
        step("seen.add((x, y))", "Remember where you were", "A set ignores duplicates, so crossing your own path doesn't count twice.", `${show(g.map((r, b) => r.map((c, a) => (all.includes(`${a},${b}`) ? "x" : c))))}\n${plural(all.length, "square")}`),
      ];
    },
    after: { title: "One turn, then a step", text: "The code turns once and moves on without looking again. Two obstacles in a corner would let the guard walk through one of them." },
  },
};
