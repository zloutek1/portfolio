// A JS port of the datapack in advent-of-code/2021/09-minecraft: low points, then basins spreading out from them.
export type Heights = number[][];
export type Survey = { low: boolean[][]; basin: number[][]; steps: number[][]; risk: number; largest: number[] };

const NEXT = [[1, 0], [-1, 0], [0, 1], [0, -1]];

export function survey(g: Heights): Survey {
  const around = (r: number, c: number) => NEXT.map(([a, b]) => [r + a, c + b]).filter(([a, b]) => g[a]?.[b] !== undefined);
  const low = g.map((row, r) => row.map((v, c) => around(r, c).every(([a, b]) => v < g[a][b])));
  const basin = g.map((row) => row.map(() => 0)); // 0 is "no basin", like an armour stand nobody visited
  const steps = g.map((row) => row.map(() => 0));
  const sizes: number[] = [];
  low.forEach((row, r) => row.forEach((is, c) => {
    if (!is || basin[r][c]) return;
    const id = sizes.push(0), todo = [[r, c]];
    basin[r][c] = id;
    for (const [y, x] of todo) {
      sizes[id - 1]++;
      for (const [a, b] of around(y, x)) if (!basin[a][b] && g[a][b] <= 8) { basin[a][b] = id; steps[a][b] = steps[y][x] + 1; todo.push([a, b]); }
    }
  }));
  const risk = g.flat().reduce((sum, v, i) => sum + (low[Math.floor(i / g[0].length)][i % g[0].length] ? v + 1 : 0), 0);
  return { low, basin, steps, risk, largest: sizes.sort((a, b) => b - a).slice(0, 3) };
}
