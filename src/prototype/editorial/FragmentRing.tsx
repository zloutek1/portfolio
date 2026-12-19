// PROTOTYPE — throwaway. CSS-3D ring of crafted "fragment" cards.
// One material for every card (near-black, hairline border, top sheen, grain);
// each card carries a real mini-visual instead of a text label.
import React, { useEffect, useRef } from "react";
import type { Mood } from "./EditorialPage";

/* ---------- shared material ---------- */

function Shell({ title, meta, children }: { title: string; meta?: string; children: React.ReactNode }) {
  return (
    <div className="frag-card relative flex h-full w-full flex-col overflow-hidden rounded-[10px] bg-[#0e0e0e] text-white ring-1 ring-white/[0.09] shadow-[inset_0_1px_0_rgba(255,255,255,0.07),0_40px_80px_-30px_rgba(0,0,0,0.9)]">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-white/[0.05] to-transparent" />
      <div className="relative flex items-center gap-1.5 px-3.5 pt-3">
        <span className="truncate text-[10px] font-medium text-white/55">{title}</span>
        {meta && <span className="ml-auto shrink-0 whitespace-nowrap text-[9px] text-white/30">{meta}</span>}
      </div>
      <div className="relative flex min-h-0 flex-1 flex-col">{children}</div>
    </div>
  );
}

const G = {
  w: "text-sky-300",
  op: "text-violet-300",
  n: "text-amber-200",
  dim: "text-white/35",
  str: "text-emerald-300",
};

/* ---------- cards ---------- */

function AplCard() {
  return (
    <Shell title="primes.apl" meta="Dyalog">
      <div className="flex flex-1 flex-col justify-center gap-3 px-3.5 font-apl text-[12px] leading-relaxed sm:text-[13px]">
        <div className="break-all">
          <span className={G.dim}>{"{("}</span><span className={G.n}>2</span><span className={G.op}>=+⌿</span>
          <span className={G.n}>0</span><span className={G.op}>=</span><span className={G.w}>⍵</span><span className={G.op}>∘.|</span>
          <span className={G.w}>⍵</span><span className={G.dim}>)</span><span className={G.op}>/</span><span className={G.w}>⍵</span>
          <span className={G.dim}>{"}"}</span><span className={G.op}>⍳</span><span className={G.n}>100</span>
        </div>
        <div className="border-t border-white/[0.06] pt-2 text-[10px] leading-snug text-white/45">2 3 5 7 11 13 17 19 23 29 31 37 41 43 47 53 …</div>
      </div>
    </Shell>
  );
}

function ParcelsCard() {
  // the shape of a Balíkovna parcel's life: every transition is one Kafka event
  const states = ["Created", "Handed over", "In transit", "In the box", "Picked up"];
  const current = 3;
  return (
    <Shell title="Balíkovna" meta="parcel states">
      <ol className="relative flex flex-1 flex-col justify-center gap-2.5 px-3.5">
        <span className="absolute bottom-[22%] left-[17.5px] top-[22%] w-px bg-white/15" />
        {states.map((st, i) => (
          <li key={st} className="relative flex items-center gap-2.5 text-[10.5px]">
            <span className={`relative z-10 h-2 w-2 rounded-full ${i < current ? "bg-white/50" : i === current ? "bg-white" : "border border-white/25 bg-[#0e0e0e]"}`} />
            <span className={i === current ? "font-semibold text-white" : i < current ? "text-white/55" : "text-white/30"}>{st}</span>
          </li>
        ))}
      </ol>
      <div className="px-3.5 pb-3 text-[9px] text-white/35">30k+ parcels a month</div>
    </Shell>
  );
}

function GanttCard() {
  const rows = [
    [0, 35], [20, 40], [30, 25], [50, 35], [62, 30], [10, 20],
  ];
  return (
    <Shell title="Project plan" meta="NetSuite">
      <div className="relative flex flex-1 flex-col justify-center gap-2 px-3.5">
        <div className="absolute bottom-2 top-2 w-px bg-sky-400/60" style={{ left: "calc(14px + 55% * 0.85)" }} />
        {rows.map(([s, w], i) => (
          <div key={i} className="flex items-center gap-2">
            <span className="h-1 w-3 rounded-full bg-white/15" />
            <div className="relative h-2.5 flex-1">
              <div
                className={`absolute h-full rounded-full ${i === 3 ? "bg-sky-400" : "bg-white/[0.14]"}`}
                style={{ left: `${s}%`, width: `${w}%` }}
              />
            </div>
          </div>
        ))}
      </div>
      <div className="flex justify-between px-3.5 pb-3 font-apl text-[8px] text-white/25"><span>W1</span><span>W2</span><span>W3</span><span>W4</span></div>
    </Shell>
  );
}

function KafkaCard() {
  return (
    <Shell title="parcel.state.changed">
      <div className="flex flex-1 flex-col justify-center gap-4 px-3.5">
        {[0, 1, 2].map((p) => (
          <div key={p} className="flex items-center gap-2">
            <span className="w-4 font-apl text-[9px] text-white/30">p{p}</span>
            <div className="relative h-px flex-1 bg-white/10">
              {[0, 1, 2].map((k) => (
                <span
                  key={k}
                  className="kafka-dot absolute -top-[3px] h-[7px] w-[7px] rounded-full bg-sky-300"
                  style={{ animationDelay: `${-(p * 0.9 + k * 1.3)}s`, animationDuration: `${3.4 + p * 0.6}s` }}
                />
              ))}
            </div>
          </div>
        ))}
      </div>
      <div className="px-3.5 pb-3 font-apl text-[9px] text-white/30">offset 18 442 091</div>
    </Shell>
  );
}

function ExcelCard() {
  const cols = ["A", "B", "C"];
  const data = [["6 750", "3 120", "9 870"], ["1 204", "8 005", "4 410"], ["5 532", "2 098", "7 761"], ["", "", "69 528"]];
  return (
    <Shell title="aoc-2022.xlsx" meta="day 1">
      <div className="mx-3.5 mt-2.5 flex items-center gap-1.5 rounded-md bg-white/[0.04] px-2 py-1 font-apl text-[9px]">
        <span className="italic text-white/35">fx</span>
        <span className="truncate text-white/75">=LET(s, MAP(…), MAX(s))</span>
      </div>
      <div className="mx-3.5 mb-3 mt-2 flex-1 overflow-hidden rounded-md ring-1 ring-white/[0.06]">
        <div className="grid grid-cols-[14px_1fr_1fr_1fr] font-apl text-[9px]">
          <span />
          {cols.map((c) => <span key={c} className="border-b border-white/[0.06] py-0.5 text-center text-white/30">{c}</span>)}
          {data.map((r, i) => (
            <React.Fragment key={i}>
              <span className="py-1 text-center text-white/25">{i + 1}</span>
              {r.map((v, j) => (
                <span key={j} className={`border-l border-t border-white/[0.05] px-1 py-1 text-right tabular-nums ${i === 3 && j === 2 ? "bg-emerald-400/10 text-emerald-300 ring-1 ring-inset ring-emerald-400/70" : "text-white/60"}`}>{v}</span>
              ))}
            </React.Fragment>
          ))}
        </div>
      </div>
    </Shell>
  );
}

function AgdaCard() {
  return (
    <Shell title="Identity.agda" meta="agda">
      <div className="flex flex-1 flex-col justify-center gap-1 px-3.5 font-apl text-[8.5px] leading-relaxed sm:text-[9.5px]">
        <div><span className={G.w}>+-identityʳ</span> <span className={G.dim}>:</span> <span className={G.op}>∀</span> n <span className={G.dim}>→</span> n + 0 <span className={G.op}>≡</span> n</div>
        <div><span className={G.w}>+-identityʳ</span> zero <span className={G.dim}>=</span> <span className={G.str}>refl</span></div>
        <div><span className={G.w}>+-identityʳ</span> (suc n) <span className={G.dim}>=</span></div>
        <div className="pl-3">cong suc <span className={G.dim}>(</span>+-identityʳ n<span className={G.dim}>)</span></div>
      </div>
      <div className="border-t border-white/[0.06] px-3.5 py-2 text-[9px] text-emerald-300/80">*All Done*</div>
    </Shell>
  );
}

function NixCard() {
  return (
    <Shell title="zsh" meta="yoga">
      <div className="flex flex-1 flex-col justify-end gap-0.5 px-3.5 pb-3 font-apl text-[9.5px] leading-relaxed">
        <div className="text-white/80"><span className="text-emerald-400">❯</span> nixos-rebuild switch</div>
        <div className="text-white/35">building system…</div>
        <div className="text-white/35">activating…</div>
        <div className="text-white/35">setting up /etc…</div>
        <div className="text-sky-300">same system, every machine</div>
        <div className="text-white/80"><span className="text-emerald-400">❯</span> <span className="cursor-blink inline-block h-2.5 w-1.5 translate-y-0.5 bg-white/70" /></div>
      </div>
    </Shell>
  );
}

function JournalCard() {
  return (
    <Shell title="AI journal" meta="#01">
      <div className="flex flex-1 flex-col justify-center gap-2 px-3.5 text-[10px] leading-snug">
        <div className="ml-auto max-w-[85%] rounded-2xl rounded-br-md bg-white/[0.09] px-2.5 py-1.5 text-white/85">my portfolio looks generic. fix it.</div>
        <div className="max-w-[90%] rounded-2xl rounded-bl-md bg-white/[0.04] px-2.5 py-1.5 text-white/70 ring-1 ring-white/10">first, what do the two references actually do?</div>
      </div>
    </Shell>
  );
}

function DatapackCard() {
  // 8x8 generic grass-block pixel tile
  const px = "GGGGGGGGGGgGGgGGGgDDgGDgDDDDDDDDDdDDDdDDDDDDDdDDDdDDDDDDDDDDdDDD";
  const c: Record<string, string> = { G: "#4ade80", g: "#22c55e", D: "#8b5a2b", d: "#6b4423" };
  return (
    <Shell title="tick.mcfunction" meta="datapack">
      <div className="flex flex-1 items-center justify-center">
        <div className="grid grid-cols-8 overflow-hidden rounded-[3px] shadow-[0_6px_10px_rgba(0,0,0,0.7)]" style={{ width: 56, height: 56 }}>
          {px.split("").map((k, i) => <span key={i} style={{ background: c[k] }} />)}
        </div>
      </div>
      <div className="px-3.5 pb-3 font-apl text-[9px] leading-relaxed">
        <span className={G.op}>execute</span> <span className="text-white/60">as</span> <span className={G.n}>@a</span> <span className="text-white/60">at</span> <span className={G.n}>@s</span>
        <span className="text-white/35"> run function</span> <span className={G.str}>tl:tick</span>
      </div>
    </Shell>
  );
}

function AddonCard() {
  const bars = [["Tomáš", 100, "1.24k"], ["Healbot", 78, "968"], ["Tank", 61, "757"], ["Pet", 34, "421"]] as const;
  return (
    <Shell title="Meter.lua" meta="addon">
      <div className="mx-3.5 mt-3 font-apl text-[9px] leading-relaxed">
        <span className={G.op}>local</span> f <span className={G.dim}>=</span> <span className={G.w}>CreateFrame</span><span className={G.dim}>(</span><span className={G.str}>"Frame"</span><span className={G.dim}>)</span>
      </div>
      <div className="mx-3.5 mb-3 mt-auto space-y-1 rounded-lg bg-black/40 p-2 ring-1 ring-white/[0.06]">
        {bars.map(([n, w, v], i) => (
          <div key={n} className="relative h-3.5 overflow-hidden rounded-[3px] bg-white/[0.04]">
            <div className={`absolute inset-y-0 left-0 ${i === 0 ? "bg-amber-400/70" : "bg-white/15"}`} style={{ width: `${w}%` }} />
            <div className="relative flex h-full items-center justify-between px-1.5 text-[8.5px] text-white/85"><span>{n}</span><span className="tabular-nums">{v}</span></div>
          </div>
        ))}
      </div>
    </Shell>
  );
}

const CARDS = [AplCard, ParcelsCard, AgdaCard, AddonCard, ExcelCard, JournalCard, NixCard, DatapackCard, GanttCard, KafkaCard];

/* ---------- ring ---------- */

export function FragmentRing({ mood: _mood }: { mood: Mood }): React.JSX.Element {
  const ringRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<(HTMLDivElement | null)[]>([]);
  const n = CARDS.length;

  useEffect(() => {
    let angle = 0;
    let boost = 0;
    let lastY = window.scrollY;
    let raf = 0;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const tick = () => {
      const y = window.scrollY;
      boost = boost * 0.92 + Math.min(Math.abs(y - lastY), 80) * 0.02;
      lastY = y;
      if (!reduce) angle += 0.07 + boost;
      if (ringRef.current) ringRef.current.style.transform = `rotateX(-6deg) rotateY(${angle}deg)`;
      // depth shading: cards facing the viewer are bright, side cards fade into the dark
      cardRefs.current.forEach((el, i) => {
        if (!el) return;
        const facing = Math.cos(((angle - (360 / n) * i) * Math.PI) / 180);
        const t = (facing + 1) / 2;
        el.style.opacity = String(0.15 + 0.85 * t * t);
        el.style.filter = `brightness(${0.45 + 0.55 * t})`;
      });
      if (!reduce) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [n]);

  return (
    <div className="ring-scene pointer-events-none relative mx-auto h-[300px] w-full sm:h-[380px]" style={{ perspective: "1600px" }}>
      <div ref={ringRef} className="absolute left-1/2 top-1/2 h-0 w-0" style={{ transformStyle: "preserve-3d" }}>
        {CARDS.map((C, i) => (
          <div
            key={i}
            ref={(el) => { cardRefs.current[i] = el; }}
            className="ring-card absolute"
            style={{ transform: `rotateY(${-(360 / n) * i}deg) translateZ(var(--ring-r))`, backfaceVisibility: "hidden" }}
          >
            <C />
          </div>
        ))}
      </div>
    </div>
  );
}
