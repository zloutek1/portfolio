// PROTOTYPE. A wall of doors; each opens into a room with its own palette.
//   ?room=home    the wall
//   ?room=excel, languages, ai   built rooms; games and work open as stubs
// The door's colour grows to fill the screen, then breaks into tiles to show the room. Going back runs it in reverse.
import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import "../editorial/editorial.css"; // fonts and .font-display
import "./rooms.css";
import { AiRoom } from "./AiRoom";
import { AiArt, ExcelArt, GamesArt, LanguagesArt, WorkArt } from "./doorArt";
import { ExcelRoom } from "./ExcelRoom";
import { LanguagesRoom } from "./LanguagesRoom";

type DoorId = "excel" | "languages" | "games" | "work" | "ai";
type RoomId = "home" | DoorId;
type Door = { title: string; line: string; colour: string; ink: string; Art: () => React.JSX.Element; plan: string };

const DOORS: Record<DoorId, Door> = {
  excel: { title: "Excel", line: "I solve puzzles in one cell.", colour: "#2f6f50", ink: "#fff", Art: ExcelArt, plan: "" },
  languages: { title: "Languages", line: "The stranger, the better.", colour: "#e6cb78", ink: "#2b2410", Art: LanguagesArt, plan: "" },
  games: { title: "Games", line: "Minecraft and Warcraft, mostly.", colour: "#a5c8d8", ink: "#17303d", Art: GamesArt, plan: "An Advent of Code puzzle solved by a Minecraft datapack, then my World of Warcraft addons." },
  work: { title: "Work", line: "Spring Boot, Kafka and a lot of parcels.", colour: "#d98d6e", ink: "#34150a", Art: WorkArt, plan: "Send a parcel through Kafka, break a consumer and watch it recover. Then InQool, NetSuite and my Spring articles." },
  ai: { title: "AI", line: "Agents, and keeping them in line.", colour: "#a99bc9", ink: "#231a3a", Art: AiArt, plan: "" },
};

const NOTES = [
  { title: "The dangers of @Transactional in Spring Boot", slug: "The-Dangers-of-@Transactional-in-Spring-Boot" },
  { title: "Self-hosting a World of Warcraft server", slug: "Self-hosting-a-World-of-Warcraft-server" },
  { title: "Fixing Nvidia issues on NixOS", slug: "Fixing-Nvidia-issues-on-NixOS" },
];

const isDoor = (v: string | null): v is DoorId => v !== null && v in DOORS;
const roomFromUrl = (): RoomId => { const r = new URLSearchParams(window.location.search).get("room"); return isDoor(r) ? r : "home"; };
const EASE = [0.76, 0, 0.24, 1] as const;
const FULL = "inset(0px 0px 0px 0px)";

function doorInset(id: DoorId): string {
  const r = document.querySelector(`[data-door="${id}"]`)?.getBoundingClientRect();
  if (!r) return "inset(50% 50% 50% 50%)";
  const w = document.documentElement.clientWidth, h = window.innerHeight;
  return `inset(${Math.max(0, r.top)}px ${Math.max(0, w - r.right)}px ${Math.max(0, h - r.bottom)}px ${Math.max(0, r.left)}px)`;
}

/* ---------- transition ---------- */

type Phase =
  | { kind: "grow" | "shrink"; door: DoorId; inset: string }
  | { kind: "dissolve" | "gather"; door: DoorId };

const TX = 12, TY = 8;
function Tiles({ mode, onDone }: { mode: "dissolve" | "gather"; onDone: () => void }) {
  return (
    <div className={`tiles tiles-${mode}`}>
      {Array.from({ length: TX * TY }, (_, i) => {
        const d = (i % TX) + Math.floor(i / TX);
        const last = i === TX * TY - 1;
        return <span key={i} style={{ animationDelay: `${d * 26}ms` }} onAnimationEnd={last ? onDone : undefined} />;
      })}
    </div>
  );
}

/* ---------- pages ---------- */

type Go = (to: RoomId) => void;

function follow(e: React.MouseEvent, go: Go, to: RoomId) {
  if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return; // let new-tab clicks through
  e.preventDefault();
  go(to);
}

function DoorTile({ id, go }: { id: DoorId; go: Go }) {
  const { title, line, colour, ink, Art } = DOORS[id];
  return (
    <a href={`?room=${id}`} data-door={id} className={`door door-${id}`} style={{ background: colour, color: ink }} onClick={(e) => follow(e, go, id)}>
      <span className="door-art"><Art /></span>
      <span className="door-label">
        <span className="font-display door-title">{title}</span>
        <span className="door-line">{line}</span>
      </span>
    </a>
  );
}

function Home({ go }: { go: Go }) {
  return (
    <main className="home">
      <div className="wall">
        <div className="wall-col wall-left">
          <header className="name-tile">
            <h1 className="font-display">Tomáš<br />Ljutenko</h1>
            <p>Backend engineer at NetSuite. Pick a door.</p>
          </header>
          <div className="wall-row">
            <DoorTile id="languages" go={go} />
            <DoorTile id="games" go={go} />
          </div>
        </div>
        <div className="wall-col wall-right">
          <DoorTile id="excel" go={go} />
          <div className="wall-row">
            <DoorTile id="work" go={go} />
            <DoorTile id="ai" go={go} />
          </div>
        </div>
      </div>
      <section className="after-wall">
        <h2 className="font-display">From my notes</h2>
        <ul>
          {NOTES.map((n) => <li key={n.slug}><a href={`https://blog.zloutek1.com/Main-Notes/${n.slug}`}>{n.title}</a></li>)}
        </ul>
        <footer>
          <a href="mailto:tomas.ljutenko@gmail.com">tomas.ljutenko@gmail.com</a>
          <a href="https://github.com/zloutek1">GitHub</a>
        </footer>
      </section>
    </main>
  );
}

function StubRoom({ id, go }: { id: "games" | "work"; go: Go }) {
  const { title, plan, colour, ink, Art } = DOORS[id];
  return (
    <main className="stub" tabIndex={-1} style={{ background: colour, color: ink }}>
      <a href="?room=home" className="stub-back" onClick={(e) => follow(e, go, "home")}>Back to the doors</a>
      <div className="stub-art"><Art /></div>
      <div>
        <h1 className="font-display">{title}</h1>
        <p>{plan}</p>
        <p className="stub-note">Not built yet. Excel, Languages and AI are open.</p>
      </div>
    </main>
  );
}

export function RoomsSite(): React.JSX.Element {
  const [room, setRoom] = useState<RoomId>(roomFromUrl);
  const [phase, setPhase] = useState<Phase | null>(null);
  const homeScroll = useRef(0);
  const still = useReducedMotion();

  /** Start moving to `to`. The URL is already right when the browser's own back/forward got us here. */
  const travel = useCallback((to: RoomId) => {
    if (to === room) return setPhase(null);
    if (room === "home") homeScroll.current = window.scrollY;
    if (still || phase) { setPhase(null); setRoom(to); return; }
    if (to !== "home") setPhase({ kind: "grow", door: to, inset: doorInset(to) });
    else if (room !== "home") setPhase({ kind: "gather", door: room });
  }, [room, phase, still]);

  const go: Go = (to) => {
    if (phase) return;
    window.history.pushState(null, "", `?room=${to}`);
    travel(to);
  };

  useEffect(() => {
    const onPop = () => travel(roomFromUrl());
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, [travel]);

  // on arrival: put the scroll back and move focus, before anything is painted
  const previous = useRef<RoomId>(room);
  useLayoutEffect(() => {
    const from = previous.current;
    if (from === room) return;
    previous.current = room;
    window.scrollTo({ top: room === "home" ? homeScroll.current : 0, behavior: "instant" });
    const target = room === "home" ? `[data-door="${from}"]` : "main";
    document.querySelector<HTMLElement>(target)?.focus({ preventScroll: true });
    if (room === "home" && isDoor(from)) setPhase((p) => (p ? { kind: "shrink", door: from, inset: doorInset(from) } : p));
  }, [room]);

  const onHome = (e: React.MouseEvent) => follow(e, go, "home");
  return (
    <div className="rooms">
      {room === "home" && <Home go={go} />}
      {room === "excel" && <ExcelRoom onHome={onHome} />}
      {room === "languages" && <LanguagesRoom onHome={onHome} onExcel={(e) => follow(e, go, "excel")} />}
      {room === "ai" && <AiRoom onHome={onHome} />}
      {(room === "games" || room === "work") && <StubRoom id={room} go={go} />}

      {phase && (
        <div className="curtain" aria-hidden style={{ "--door": DOORS[phase.door].colour } as React.CSSProperties}>
          {phase.kind === "grow" || phase.kind === "shrink" ? (
            <motion.div key={phase.kind} className="curtain-fill"
              initial={{ clipPath: phase.kind === "grow" ? phase.inset : FULL }}
              animate={{ clipPath: phase.kind === "grow" ? FULL : phase.inset }}
              transition={{ duration: 0.65, ease: EASE }}
              onAnimationComplete={() => {
                if (phase.kind === "shrink") return setPhase(null);
                setRoom(phase.door);
                setPhase({ kind: "dissolve", door: phase.door });
              }} />
          ) : (
            <Tiles key={phase.kind} mode={phase.kind} onDone={() => (phase.kind === "gather" ? setRoom("home") : setPhase(null))} />
          )}
        </div>
      )}
    </div>
  );
}
