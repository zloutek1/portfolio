// PROTOTYPE. One format for every language except Excel, which explains itself inside the workbook (sheets.ts): real code, a few steps that each point at
// a piece of it, and a JS port that shows the actual value at that step for whatever the reader types.
// To add a day: add an entry keyed year-day. languages.ts links to it by itself.
import type { Writeup } from "./kit";
import { A } from "./w2021a";
import { B } from "./w2021b";
import { APL } from "./w2022";
import { PY } from "./w2024";

const REPO = "https://github.com/zloutek1/advent-of-code/tree/main";

export const WRITEUPS: Record<string, Writeup> = {
  ...A, ...B, ...APL, ...PY,
  "2022-06": {
    language: "APL", when: "2022, day 6", title: "One line to find a run of different letters", big: true,
    puzzle: "Read a string from the left. How many letters go by before the last four are all different?",
    code: "find_unique ← {⍺+ ⍺⍳⍨ ≢¨ ⍺∪/ ⍵}",
    source: `${REPO}/2022/day6`,
    input: { label: "Letters to search", initial: "bananagram", max: 14 },
    trace: (s) => {
      if (s.length < 4) return "Type at least four letters.";
      const windows = Array.from({ length: s.length - 3 }, (_, i) => [...new Set(s.slice(i, i + 4))].join(""));
      const sizes = windows.map((w) => w.length);
      const hit = sizes.indexOf(4);
      const at = hit < 0 ? sizes.length : hit; // like APL, a miss gives one past the end
      return [
        { mark: "⍵", title: "⍵ is the text", note: "In APL, ⍵ is the argument on the right and ⍺ is the one on the left. Here ⍺ is 4, the length of the run. APL reads from right to left, so we start at the end.", value: `⍺ = 4\n⍵ = ${s}` },
        { mark: "⍺∪/ ⍵", title: "Slide a window, drop repeats", note: "A number to the left of / slides a window of that size along the text. ∪ joins the letters in each window and keeps every letter once.", value: windows.join("  ") },
        { mark: "≢¨", title: "Measure each window", note: "≢ counts and ¨ means each. A window with no repeats still has all four letters.", value: sizes.join(" ") },
        { mark: "⍺⍳⍨", title: "Find the first 4", note: "⍳ looks up a position, counting from zero. ⍨ swaps its two sides, which saves a pair of brackets.", value: hit < 0 ? `${at}  (not found, so one past the end)` : String(at) },
        { mark: "⍺+", title: "Add the window", note: "The position is where the window starts. Adding its length gives the number of letters read.", value: hit < 0 ? "No run of four different letters here." : `4 + ${at} = ${4 + at}` },
      ];
    },
    after: { title: "Part 2 changes one number", text: "The second half of the puzzle asks for a run of 14 instead. So part 1 is 4∘find_unique and part 2 is 14∘find_unique." },
  },

  "2024-05": {
    language: "Python", when: "2024, day 5", title: "Sorting pages with nothing but swaps",
    puzzle: "Some pages must be printed before others. Find the lists that break a rule, fix their order and add up the middle pages.",
    code: `before = {}
for (a, b) in rules:
    before.setdefault(a, [])
    before[a].append(b)

mids = []
for order in orders:
    correct = True
    for i in range(1, len(order)):
        for j in range(i):
            if order[j] in before.get(order[i], []):
                order[i], order[j] = order[j], order[i]
                correct = False

    if not correct:
        mid = order[len(order) // 2]
        mids.append(mid)

print(sum(mids))`,
    source: `${REPO}/2024/05`,
    input: { label: "Pages to print. The rules want 30, 10, 50, 20, 40", initial: "10, 20, 30, 40, 50", max: 24 },
    trace: (s) => {
      const RIGHT = [30, 10, 50, 20, 40];
      const order = s.split(",").map((x) => Number(x.trim()));
      if (order.length < 3 || order.length % 2 === 0 || new Set(order).size < order.length || order.some((x) => !RIGHT.includes(x)))
        return "Use three or five different pages out of 10, 20, 30, 40 and 50, with commas between them.";
      const swaps: string[] = [];
      for (let i = 1; i < order.length; i++)
        for (let j = 0; j < i; j++)
          if (RIGHT.indexOf(order[i]) < RIGHT.indexOf(order[j])) {
            const was = `${order[j]} and ${order[i]}`;
            [order[i], order[j]] = [order[j], order[i]];
            swaps.push(`swap ${was}:  ${order.join(" ")}`);
          }
      const mid = order[Math.floor(order.length / 2)];
      return [
        { mark: "before = {}\nfor (a, b) in rules:\n    before.setdefault(a, [])\n    before[a].append(b)", title: "Turn the rules into a lookup", note: "For every page, keep the pages it has to come before.", value: RIGHT.slice(0, -1).map((p, i) => `${p}: before ${RIGHT.slice(i + 1).join(", ")}`).join("\n") },
        { mark: "    for i in range(1, len(order)):\n        for j in range(i):\n            if order[j] in before.get(order[i], []):", title: "Compare every pair", note: "Look at each page and everything to its left. If something on the left should come later, the rule is broken.", value: swaps.length ? `${swaps.length} ${swaps.length === 1 ? "pair needs" : "pairs need"} fixing` : "No rule is broken." },
        { mark: "                order[i], order[j] = order[j], order[i]", title: "Swap them on the spot", note: "The list is repaired while it is being checked. By the time the loops finish, it is sorted.", value: swaps.join("\n") || "Nothing to swap." },
        { mark: "    if not correct:\n        mid = order[len(order) // 2]\n        mids.append(mid)", title: "Keep the middle page", note: "Only lists that needed fixing count.", value: swaps.length ? `middle page: ${mid}` : "Already in order, so it is skipped." },
      ];
    },
    after: { title: "Two lines away from part 1", text: "Part 1 only asks for the lists that were already right. My two files differ by the swap and by the word not." },
  },
};
