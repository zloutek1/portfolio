// PROTOTYPE. Every Advent of Code day solved in Excel. `sheet` names the sheet that explains it: one of three hand-made ones, or an entry in sheets.ts. Titles say what the solution does, in our own words
// (the puzzle texts are not ours to copy). TODO(Tomáš): 2026 titles were read off the formulas, so check them.
import formulas from "./excelFormulas.json";

const REPO = "https://github.com/zloutek1/advent-of-code/tree/main";

export type ExcelDay = { year: number; day: number; title: string; cell: string; formula: string; code: string; sheet: string };

const excel = (year: number, day: number, title: string, code: string, sheet?: string): ExcelDay => {
  const id = `${year}-${String(day).padStart(2, "0")}`;
  const f = (formulas as Record<string, { cell: string; formula: string }>)[id];
  return { year, day, title, code, ...f, sheet: sheet ?? id };
};
const XL21 = "https://github.com/zloutek1/aoc2021-excel";

export const EXCEL_DAYS: ExcelDay[] = [
  excel(2021, 1, "Count how often the depth increases", XL21),
  excel(2021, 2, "Steer a submarine, one row per command", XL21),
  excel(2021, 3, "Most common bit in every column", XL21),
  excel(2021, 4, "Bingo, with a new copy of the board each turn", XL21),
  excel(2021, 5, "Draw lines, count where they cross", XL21),
  excel(2021, 6, "Fish that multiply, tracked by age", XL21),
  excel(2021, 7, "Cheapest place for crabs to line up", XL21),
  excel(2021, 8, "Decode a scrambled digital display", XL21),
  excel(2023, 2, "Could this bag hold those cubes?", `${REPO}/2023/day2`),
  excel(2023, 3, "Numbers that touch a symbol", `${REPO}/2023/day3`),
  excel(2023, 4, "Score a pile of scratchcards", `${REPO}/2023/day4`),
  excel(2023, 5, "Send seeds through seven maps", `${REPO}/2023/day5`),
  excel(2023, 6, "Ways to win a boat race", `${REPO}/2023/day6`, "Race"),
  excel(2023, 8, "Follow left and right to the exit", `${REPO}/2023/day8`),
  excel(2023, 9, "Predict the next number in a series", `${REPO}/2023/day9`),
  excel(2023, 11, "Distances between galaxies", `${REPO}/2023/day11`),
  excel(2024, 1, "Pair up two sorted lists", `${REPO}/2024/01`),
  excel(2026, 1, "Multiply the three most common numbers", `${REPO}/2026/01`),
  excel(2026, 2, "Spin a colour wheel", `${REPO}/2026/02`, "Wheel"),
  excel(2026, 3, "Count squares, then tilted ones", `${REPO}/2026/03`, "Squares"),
  excel(2026, 4, "Shortest pattern that repeats, with gaps", `${REPO}/2026/04`),
  excel(2026, 5, "Every number a strange calculator can reach", `${REPO}/2026/05`),
  excel(2026, 6, "Explore a network, one column per step", `${REPO}/2026/06`),
];
export const EXCEL_YEARS = [2026, 2024, 2023, 2021];
