// PROTOTYPE — throwaway. Hero variant "Live REPL": the terminal is the navigation.
// On phones, tappable command chips replace most of the typing.
import React, { useEffect, useRef, useState } from "react";
import { projects } from "@/data/projects";

type Line = { kind: "in" | "out" | "sys"; content: React.ReactNode };

const PROMPT = "guest@tomas:~$";

const BOOT = [
  "booting tomas.sh v2 ...",
  "loading backend skills ......... ok",
  "loading esoteric languages ..... ok (⍴⍳⌽ detected)",
  "loading excel formulas ......... ok (=LET(it, be))",
  "connecting to claude ........... ok",
];

const CHIPS = ["help", "whoami", "ls projects", "langs", "games", "journal", "clear"];

export function ReplHero(): React.JSX.Element {
  const [lines, setLines] = useState<Line[]>([]);
  const [booted, setBooted] = useState(false);
  const [input, setInput] = useState("");
  const [history, setHistory] = useState<string[]>([]);
  const [hIdx, setHIdx] = useState(-1);
  const inputRef = useRef<HTMLInputElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  // Boot sequence
  useEffect(() => {
    let i = 0;
    const id = setInterval(() => {
      if (i < BOOT.length) {
        const text = BOOT[i];
        setLines((l) => [...l, { kind: "sys", content: text }]);
        i++;
      } else {
        clearInterval(id);
        setLines((l) => [...l, { kind: "out", content: <Welcome /> }]);
        setBooted(true);
      }
    }, 220);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [lines]);

  const Cmd = ({ c, children }: { c: string; children?: React.ReactNode }) => (
    <button onClick={() => run(c)} className="text-cyan-300 underline decoration-dotted underline-offset-4 hover:text-cyan-100">
      {children ?? c}
    </button>
  );

  function Welcome() {
    return (
      <div className="my-3">
        <h1 className="text-3xl font-bold text-emerald-300 [text-shadow:0_0_18px_rgba(52,211,153,0.6)] sm:text-5xl">
          tomáš ljutenko<span className="animate-pulse">_</span>
        </h1>
        <div className="mt-2 text-stone-300">
          Backend engineer @ NetSuite. Writes Java by day, APL and Excel formulas by night.
        </div>
        <div className="mt-1 text-stone-400">
          Type <Cmd c="help" /> or tap a command below.
        </div>
      </div>
    );
  }

  function exec(raw: string): React.ReactNode {
    const [cmd, ...args] = raw.trim().split(/\s+/);
    const arg = args.join(" ");
    switch (cmd) {
      case "":
        return null;
      case "help":
        return (
          <div className="grid grid-cols-[auto_1fr] gap-x-4">
            {[
              ["whoami", "who is this guy"],
              ["ls projects", "list projects"],
              ["cat <id>", "read a project"],
              ["langs", "languages, the weird ones too"],
              ["games", "addons, datapacks, mods"],
              ["journal", "AI experiments log"],
              ["apl", "try a tiny APL expression"],
              ["clear", "clear the screen"],
            ].map(([c, d]) => (
              <React.Fragment key={c}>
                <Cmd c={c.split(" <")[0]}>{c}</Cmd>
                <span className="text-stone-400">{d}</span>
              </React.Fragment>
            ))}
          </div>
        );
      case "whoami":
        return (
          <div className="space-y-1">
            <div><span className="text-amber-300">2025–now</span> Oracle NetSuite: project management domain</div>
            <div><span className="text-amber-300">2021–2025</span> InQool: Balíkovna parcels, ZSD ERP, construction diary</div>
            <div className="text-stone-400">Likes: deterministic systems, terse languages, spreadsheets that shouldn't work.</div>
          </div>
        );
      case "ls":
        if (arg && arg !== "projects") return <span className="text-red-400">ls: {arg}: no such directory</span>;
        return (
          <div className="flex flex-wrap gap-x-6 gap-y-1">
            {projects.map((p) => (
              <Cmd key={p.id} c={`cat ${p.id}`}>{p.id}/</Cmd>
            ))}
          </div>
        );
      case "cat": {
        const p = projects.find((x) => x.id === arg);
        if (!p) return <span className="text-red-400">cat: {arg || "?"}: not found. try <Cmd c="ls projects" /></span>;
        return (
          <div className="border-l-2 border-emerald-600 pl-3">
            <div className="font-bold text-white">{p.title} <span className="text-stone-500">· {p.timeline}</span></div>
            <div className="text-stone-300">{p.shortDescription}</div>
            <div className="mt-1 text-emerald-300">{p.techStack.map((t) => `#${t}`).join(" ")}</div>
          </div>
        );
      }
      case "langs":
        return (
          <div>
            <div><span className="text-stone-400">daily   </span> Java, TypeScript, SuiteScript, SQL</div>
            <div><span className="text-stone-400">nix     </span> Nix (the whole OS)</div>
            <div><span className="text-stone-400">weird   </span> <span className="text-fuchsia-300">APL</span>, <span className="text-fuchsia-300">Agda</span>, Excel LAMBDA</div>
            <div className="text-stone-500">try <Cmd c="apl" /></div>
          </div>
        );
      case "games":
        return (
          <div>
            <div>wow-forever/   <span className="text-stone-400">addons (TODO list)</span></div>
            <div>minecraft/     <span className="text-stone-400">datapacks (TODO list)</span></div>
          </div>
        );
      case "journal":
        return (
          <div>
            <div><span className="text-stone-500">2026-12</span> Redesigning this site with Claude: the prompt that started it</div>
            <div><span className="text-stone-500">2026-??</span> Writing my own skills (TODO)</div>
          </div>
        );
      case "apl":
        return (
          <div>
            <div><span className="text-stone-400">      </span>+/⍳10</div>
            <div>55</div>
            <div><span className="text-stone-400">      </span>⌽'tomas'</div>
            <div>samot</div>
            <div className="text-stone-500">(real interpreter: TODO)</div>
          </div>
        );
      case "sudo":
        return <span className="text-red-400">nice try. this incident will be reported to /dev/null</span>;
      default:
        return <span className="text-red-400">{cmd}: command not found. try <Cmd c="help" /></span>;
    }
  }

  function run(raw: string) {
    if (raw.trim() === "clear") {
      setLines([]);
    } else {
      const out = exec(raw);
      setLines((l) => [...l, { kind: "in", content: raw }, ...(out ? [{ kind: "out" as const, content: out }] : [])]);
    }
    if (raw.trim()) setHistory((h) => [raw, ...h]);
    setHIdx(-1);
    setInput("");
  }

  function onKey(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Enter") run(input);
    else if (e.key === "ArrowUp") {
      e.preventDefault();
      const n = Math.min(hIdx + 1, history.length - 1);
      if (history[n] !== undefined) { setHIdx(n); setInput(history[n]); }
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      const n = hIdx - 1;
      setHIdx(n);
      setInput(n >= 0 ? history[n] : "");
    } else if (e.key === "Tab") {
      e.preventDefault();
      const all = [...CHIPS, "cat", "apl", ...projects.map((p) => `cat ${p.id}`)];
      const m = all.find((c) => c.startsWith(input) && c !== input);
      if (m) setInput(m);
    }
  }

  return (
    <section className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#05070a] px-3 pb-20 pt-24 font-mono text-sm text-stone-200 sm:px-8">
      {/* scanlines + glow */}
      <div className="pointer-events-none absolute inset-0 bg-[repeating-linear-gradient(0deg,rgba(255,255,255,0.025)_0px,rgba(255,255,255,0.025)_1px,transparent_1px,transparent_3px)]" />
      <div className="pointer-events-none absolute left-1/2 top-1/2 h-[60vh] w-[60vw] -translate-x-1/2 -translate-y-1/2 rounded-full bg-emerald-500/10 blur-3xl" />

      <div className="relative w-full max-w-3xl overflow-hidden rounded-lg border border-stone-700 bg-black/80 shadow-[0_0_60px_rgba(16,185,129,0.15)]">
        <div className="flex items-center gap-2 border-b border-stone-800 bg-stone-900/80 px-3 py-2">
          <span className="h-3 w-3 rounded-full bg-red-500/80" />
          <span className="h-3 w-3 rounded-full bg-yellow-500/80" />
          <span className="h-3 w-3 rounded-full bg-green-500/80" />
          <span className="ml-2 text-xs text-stone-400">tomas.sh</span>
        </div>

        <div ref={scrollRef} className="h-[60vh] overflow-y-auto p-4 sm:h-[480px]" onClick={() => inputRef.current?.focus()}>
          {lines.map((l, i) => (
            <div key={i} className="mb-1 break-words">
              {l.kind === "in" && <span><span className="text-emerald-400">{PROMPT}</span> {l.content}</span>}
              {l.kind === "sys" && <span className="text-stone-500">{l.content}</span>}
              {l.kind === "out" && l.content}
            </div>
          ))}
          {booted && (
            <div className="flex items-center">
              <span className="shrink-0 text-emerald-400">{PROMPT}</span>
              <input
                ref={inputRef}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={onKey}
                autoCapitalize="off"
                autoCorrect="off"
                spellCheck={false}
                className="ml-2 min-w-0 flex-1 bg-transparent text-stone-100 caret-emerald-400 outline-none"
                aria-label="terminal input"
              />
            </div>
          )}
        </div>

        {/* command chips — primary affordance on mobile, shortcut on desktop */}
        <div className="flex gap-2 overflow-x-auto border-t border-stone-800 bg-stone-950 p-2">
          {CHIPS.map((c) => (
            <button
              key={c}
              onClick={() => run(c)}
              className="shrink-0 rounded border border-emerald-800 bg-emerald-950/50 px-3 py-1.5 text-xs text-emerald-300 hover:bg-emerald-900/60"
            >
              {c}
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
