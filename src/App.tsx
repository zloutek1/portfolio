import React from "react";
import { EditorialPage } from "@/prototype/editorial/EditorialPage";
import { Day2026_02 } from "@/prototype/aoc/Day2026_02";
import { Day2026_03 } from "@/prototype/aoc/Day2026_03";

// Routes are query params so the site works on GitHub Pages without a server rewrite:
//   /              the main page
//   /?aoc=2026-02  a write-up
const writeups: Record<string, () => React.JSX.Element> = {
  "2026-02": Day2026_02,
  "2026-03": Day2026_03,
};

function App(): React.JSX.Element {
  const aoc = new URLSearchParams(window.location.search).get("aoc");
  const Writeup = aoc ? writeups[aoc] : undefined;
  return Writeup ? <Writeup /> : <EditorialPage />;
}

export default App;
