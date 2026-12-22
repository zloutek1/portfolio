import React, { lazy, Suspense } from "react";
import { RoomsSite } from "@/prototype/rooms/RoomsSite";
import { upgradeOldLink } from "@/prototype/rooms/useQuery";

upgradeOldLink();

// So that a room also works on refresh, the build writes a page for every room (see vite.config.ts):
//   /                the wall of doors
//   /excel           a room; where you are inside it is in the query, e.g. /excel?sheet=2023
//   /?aoc=2026-02    an older scroll-driven write-up
//   /?page=editorial the previous main page, only while developing: it still has unfinished placeholder text
const EditorialPage = import.meta.env.DEV ? lazy(() => import("@/prototype/editorial/EditorialPage").then((m) => ({ default: m.EditorialPage }))) : undefined;
const writeups: Record<string, React.ComponentType> = {
  "2026-02": lazy(() => import("@/prototype/aoc/Day2026_02").then((m) => ({ default: m.Day2026_02 }))),
  "2026-03": lazy(() => import("@/prototype/aoc/Day2026_03").then((m) => ({ default: m.Day2026_03 }))),
};

function App(): React.JSX.Element {
  const params = new URLSearchParams(window.location.search);
  const Older = params.get("page") === "editorial" ? EditorialPage : writeups[params.get("aoc") ?? ""];
  return Older ? <Suspense fallback={null}><Older /></Suspense> : <RoomsSite />;
}

export default App;
