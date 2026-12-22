// PROTOTYPE. The Games room: a datapack you can poke at, Minecraft servers that sleep, and a Warcraft server for two.
// Facts and config lines come from Tomáš's own notes and the datapack's source.
import React, { useEffect, useState } from "react";
import { survey, type Heights } from "./heights";
import { noteUrl } from "./notes";
import { HOME, hrefTo } from "./useQuery";

type Click = (e: React.MouseEvent) => void;

/* ---------- the datapack ---------- */

const MAP: Heights = ["43219654", "54329543", "65497432", "99986521", "45997643", "23499765", "12359876"].map((r) => [...r].map(Number));
const ROWS = MAP.length, COLS = MAP[0].length;
const W = 30, H = 17, UP = 5;
const BASINS = ["#d98d6e", "#7f9ed1", "#e6cb78", "#a99bc9", "#7fb58f", "#d58fa8", "#8cc4c4"];
const RIDGE = "#8f9698";

const VIEWS = {
  map: { label: "The map", code: "execute as @e[tag=input] store result score @s values run data get entity @s ArmorItems[3].tag.ascii", note: "In the game every number is an armour stand. Here I draw them as blocks, so you can see the heights." },
  low: { label: "Low points", code: "execute if score @s values < lowest vars run tag @s add lowest", note: "Every armour stand asks its four neighbours. If it is lower than all of them, it gets a tag." },
  basins: { label: "Basins", code: "execute positioned ~1 ~ ~ as @e[tag=!visited,distance=0,scores={values=..8}] at @s run function part2:spread", note: "Each low point spreads to its neighbours, and they spread to theirs. The 9s are ridges, so it stops there." },
} as const;
type View = keyof typeof VIEWS;

function shade(hex: string, by: number) {
  const n = parseInt(hex.slice(1), 16);
  return `rgb(${[n >> 16, (n >> 8) & 255, n & 255].map((v) => Math.round(v * by)).join(" ")})`;
}

function Terrain({ g, view, at, onPick, onRaise }: { g: Heights; view: View; at: [number, number]; onPick: (r: number, c: number) => void; onRaise: (r: number, c: number) => void }) {
  const s = survey(g);
  const colour = (r: number, c: number) => {
    if (view === "map") return g[r][c] === 9 ? RIDGE : "#93b877";
    if (view === "low") return s.low[r][c] ? "#e6cb78" : "#b9c7b0";
    return s.basin[r][c] ? BASINS[(s.basin[r][c] - 1) % BASINS.length] : RIDGE;
  };
  const onKey = (e: React.KeyboardEvent) => {
    const move = { ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1] }[e.key];
    if (move) onPick(Math.min(ROWS - 1, Math.max(0, at[0] + move[0])), Math.min(COLS - 1, Math.max(0, at[1] + move[1])));
    else if (e.key === "Enter" || e.key === " ") onRaise(...at);
    else return;
    e.preventDefault();
  };
  return (
    <svg className="terrain" viewBox={`${-ROWS * W} ${-9 * UP - H - 4} ${(ROWS + COLS) * W} ${(ROWS + COLS) * H + 9 * UP + 28}`} role="application" tabIndex={0} onKeyDown={onKey}
      aria-label={`Height map. Row ${at[0] + 1}, column ${at[1] + 1}, height ${g[at[0]][at[1]]}. Arrow keys move, Enter makes it one higher.`}>
      {g.flatMap((row, r) => row.map((v, c) => {
        const top = colour(r, c), tall = v * UP + 14, here = at[0] === r && at[1] === c;
        const delay = view === "basins" ? `${s.steps[r][c] * 110}ms` : "0ms";
        const fill = (by: number): React.CSSProperties => ({ fill: shade(top, by), transition: `fill .3s ${delay}` });
        return (
          <g key={`${r}-${c}`} transform={`translate(${(c - r) * W} ${(c + r) * H})`} onClick={() => { onPick(r, c); onRaise(r, c); }}>
            <g className="terrain-block" style={{ transform: `translateY(${-v * UP}px)` }}>
              <path d={`M${-W},0 L0,${H} V${H + tall} L${-W},${tall} Z`} style={fill(0.72)} />
              <path d={`M${W},0 L0,${H} V${H + tall} L${W},${tall} Z`} style={fill(0.58)} />
              <path className={here ? "terrain-top is-here" : "terrain-top"} d={`M0,${-H} L${W},0 L0,${H} L${-W},0 Z`} style={fill(1)} />
              <text y={5} textAnchor="middle">{v}</text>
            </g>
          </g>
        );
      }))}
    </svg>
  );
}

function Datapack() {
  const [g, setG] = useState(MAP);
  const [view, setView] = useState<View>("map");
  const [at, setAt] = useState<[number, number]>([6, 3]);
  const s = survey(g);
  const raise = (r: number, c: number) => setG((old) => old.map((row, y) => row.map((v, x) => (y === r && x === c ? (v + 1) % 10 : v))));
  const answer = view === "map" ? "Click a block to make it higher. After 9 it drops back to 0."
    : view === "low" ? `Part 1: add one to every low point and sum them. That is ${s.risk}.`
    : s.largest.length < 3 ? "Part 2 needs three basins, and this map has fewer." : `Part 2: multiply the three largest basins. ${s.largest.join(" × ")} = ${s.largest.reduce((a, b) => a * b)}.`;
  return (
    <section>
      <h2 className="font-display">A puzzle solved inside Minecraft</h2>
      <p className="lead">Advent of Code 2021, day 9: find the lowest points on a map, then the basins around them. I solved it with a datapack, so the game itself does the counting.</p>
      <div className="exhibit exhibit-wide">
        <Terrain g={g} view={view} at={at} onPick={(r, c) => setAt([r, c])} onRaise={raise} />
        <div>
          <div className="choices" role="group" aria-label="What the datapack is doing">
            {(Object.keys(VIEWS) as View[]).map((v) => <button key={v} aria-pressed={view === v} onClick={() => setView(v)}>{VIEWS[v].label}</button>)}
          </div>
          <p>{VIEWS[view].note}</p>
          <pre className="font-code" tabIndex={0} aria-label="The command from the datapack">{VIEWS[view].code}</pre>
          <p role="status"><b>{answer}</b></p>
          <p><a className="quiet-link" href={hrefTo("languages", { read: "2021-09" })}>Walk through the whole datapack</a></p>
        </div>
      </div>
    </section>
  );
}

/* ---------- servers that sleep ---------- */

type Sleep = "asleep" | "waking" | "playing" | "idle";
const NEXT_STATE: Partial<Record<Sleep, { after: number; to: Sleep }>> = { waking: { after: 3000, to: "playing" }, idle: { after: 6000, to: "asleep" } };
const STATUS: Record<Sleep, string> = {
  asleep: "Nobody is playing. The game servers are off, and only the front door is listening.",
  waking: "Someone knocked. The servers are starting, which takes about a minute in real life.",
  playing: "Everything is running. Walk through a portal in the lobby to change worlds.",
  idle: "Everyone left. After 30 quiet minutes the servers turn themselves off.",
};
const LABELS: { line: string; when: Sleep[] }[] = [
  { line: "lazytainer.group.minecraft.sleepMethod=stop", when: ["asleep"] },
  { line: "lazytainer.group.minecraft.ports=25565", when: ["playing"] },
  { line: "lazytainer.group.minecraft.minPacketThreshold=2", when: ["waking"] },
  { line: "lazytainer.group.minecraft.inactiveTimeout=1800", when: ["idle"] },
];

function SleepingServers() {
  const [state, setState] = useState<Sleep>("asleep");
  useEffect(() => {
    const next = NEXT_STATE[state];
    if (!next) return;
    const id = setTimeout(() => setState(next.to), next.after);
    return () => clearTimeout(id);
  }, [state]);
  const inside = state === "playing";
  return (
    <section>
      <h2 className="font-display">Minecraft servers that go to sleep</h2>
      <p className="lead">I set up a few Minecraft worlds behind one address. They don't need to eat memory while nobody plays, so they start when somebody joins.</p>
      <div className="exhibit exhibit-wide">
        <div className={`servers is-${state}`} aria-hidden>
          <div className="server server-door"><b>Velocity</b><small>the front door</small></div>
          {["lobby", "smp", "skyblock"].map((name, i) => <div key={name} className="server server-world" style={{ transitionDelay: `${i * 0.25}s`, animationDelay: `${i * 0.25}s` }}><b>{name}</b></div>)}
        </div>
        <div>
          <button className="big-button" disabled={state === "waking"} onClick={() => setState(inside ? "idle" : state === "idle" ? "playing" : "waking")}>
            {inside ? "Leave" : state === "waking" ? "Starting" : state === "idle" ? "Come back" : "Join the server"}
          </button>
          <p role="status">{STATUS[state]}</p>
          <pre className="font-code" tabIndex={0} aria-label="Lazytainer settings">{LABELS.map((l) => <React.Fragment key={l.line}>{l.when.includes(state) ? <mark>{l.line}</mark> : l.line}{"\n"}</React.Fragment>)}</pre>
          <p>Time runs faster here. The real settings are in my notes: <a className="quiet-link" href={noteUrl("Dockerizing-a-Minecraft-Server;-A-Comprehensive-Guide")}>one server</a>, <a className="quiet-link" href={noteUrl("Setting-Up-a-Minecraft-Server-Network-with-Velocity;-A-Comprehensive-Guide")}>several behind Velocity</a> and <a className="quiet-link" href={noteUrl("Lazytainer---start--and--stop-minecraft-servers")}>putting them to sleep</a>.</p>
        </div>
      </div>
    </section>
  );
}

/* ---------- Warcraft ---------- */

const REALM = [
  { problem: "An auction house needs a crowd", fix: "mod-ah-bot", how: "Bots buy and sell, so two players still get an economy." },
  { problem: "Raids need a raid", fix: "mod-solocraft", how: "It changes our stats to match the size of the group, so two people can go in." },
  { problem: "Quests are a lot of reading", fix: "Voiceover", how: "An addon that reads the quests out loud, with generated voices." },
];

function Realm() {
  return (
    <section>
      <h2 className="font-display">A World of Warcraft for two</h2>
      <p className="lead">World of Warcraft used to be my favourite game, and I wanted to play it again with my girlfriend. The new levelling was fast but boring, and on public servers we ended up playing as a duo anyway. So I hosted our own, with AzerothCore and Wrath of the Lich King.</p>
      <ul className="realm">
        {REALM.map((r) => (
          <li key={r.fix}>
            <h3 className="font-display">{r.problem}</h3>
            <p><code className="font-code">{r.fix}</code></p>
            <p>{r.how}</p>
          </li>
        ))}
      </ul>
      <p className="room-more"><a className="quiet-link" href={noteUrl("Self-hosting-a-World-of-Warcraft-server")}>How I set it up</a></p>
    </section>
  );
}

export function GamesRoom({ onHome }: { onHome: Click }): React.JSX.Element {
  return (
    <main className="paper games" tabIndex={-1}>
      <a href={HOME} className="quiet-link room-back" onClick={onHome}>Back to the doors</a>
      <h1 className="font-display room-title">I play the game, then I play with the server.</h1>
      <p className="lead">Minecraft and World of Warcraft, mostly. These are the parts where I ended up in a config file.</p>
      <Datapack />
      <SleepingServers />
      <Realm />
    </main>
  );
}
