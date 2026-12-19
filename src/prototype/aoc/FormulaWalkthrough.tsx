// PROTOTYPE — throwaway. Generic scroll-pinned formula walkthrough:
// the formula on one side, the current step's lines lit up, a live visual on the other.
import React, { useEffect, useRef, useState } from "react";
import { motion, useMotionValueEvent, useScroll } from "motion/react";

export type Step = {
  title: string;
  /** 1-based inclusive line range of the formula this step explains */
  lines: [number, number];
  note: React.ReactNode;
  visual: (tick: number) => React.ReactNode;
};

/** Minimal Excel syntax colouring: functions, names, strings, numbers. */
export function highlightExcel(line: string, names: string[]) {
  const re = /("[^"]*")|(\b[A-Z][A-Z0-9.]+(?=\())|(\b\d+\b)|(\b[a-z_][a-z0-9_]*\b)/g;
  const out: React.ReactNode[] = [];
  let last = 0;
  let m: RegExpExecArray | null;
  while ((m = re.exec(line))) {
    if (m.index > last) out.push(<span key={last} className="text-white/45">{line.slice(last, m.index)}</span>);
    const [tok] = m;
    const cls = m[1] ? "text-emerald-300" : m[2] ? "text-violet-300" : m[3] ? "text-amber-200" : names.includes(tok) ? "text-sky-300" : "text-white/85";
    out.push(<span key={m.index} className={cls}>{tok}</span>);
    last = m.index + tok.length;
  }
  if (last < line.length) out.push(<span key={last} className="text-white/45">{line.slice(last)}</span>);
  return out;
}

export function FormulaWalkthrough({ formula, names, steps, label }: { formula: string; names: string[]; steps: Step[]; label: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const [step, setStep] = useState(0);
  const [tick, setTick] = useState(0);
  useMotionValueEvent(scrollYProgress, "change", (p) => setStep(Math.min(steps.length - 1, Math.max(0, Math.floor(p * steps.length * 1.02)))));

  // restart the per-step animation clock on every step change
  useEffect(() => {
    setTick(0);
    const id = setInterval(() => setTick((t) => t + 1), 1100);
    return () => clearInterval(id);
  }, [step]);

  const jump = (i: number) => {
    const el = ref.current;
    if (!el) return;
    const top = el.getBoundingClientRect().top + window.scrollY;
    const span = el.offsetHeight - window.innerHeight;
    window.scrollTo({ top: top + (span * (i + 0.5)) / steps.length, behavior: "smooth" });
  };

  const s = steps[step];
  const lines = formula.split("\n");
  return (
    <div ref={ref} className="relative" style={{ height: `${steps.length * 110}vh` }}>
      <div className="sticky top-0 flex h-screen flex-col justify-center gap-5 px-4 pb-6 pt-20 md:grid md:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] md:items-center md:gap-12 md:px-10">
        {/* formula */}
        <div className="min-w-0">
          <div className="mb-3 flex items-center gap-3 text-sm text-white/45">
            <span>{label}</span>
            <span className="h-px flex-1 bg-white/10" />
            <span className="tabular-nums">Step {step + 1} of {steps.length}</span>
          </div>
          <pre className="font-apl overflow-x-auto rounded-lg bg-white/[0.03] p-4 text-[10.5px] leading-[1.7] ring-1 ring-white/[0.07] sm:text-[12.5px]">
            {lines.map((ln, i) => {
              const on = i + 1 >= s.lines[0] && i + 1 <= s.lines[1];
              return (
                <div
                  key={i}
                  className={`-mx-4 px-4 transition-all duration-500 ${on ? "bg-white/[0.07] opacity-100" : "hidden opacity-25 md:block"}`}
                >
                  {highlightExcel(ln, names)}
                  {"\u200b"}
                </div>
              );
            })}
          </pre>
          <motion.div key={step} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }} className="mt-5">
            <div className="text-2xl font-semibold text-white sm:text-3xl" style={{ fontStretch: "110%" }}>{s.title}</div>
            <div className="mt-2 max-w-xl text-sm leading-relaxed text-white/55 sm:text-base">{s.note}</div>
          </motion.div>
        </div>

        {/* visual */}
        <div className="flex min-h-0 flex-col items-center">
          <div className="w-full max-w-[340px] md:max-w-[420px]">{s.visual(tick)}</div>
          <div className="mt-5 flex gap-1.5">
            {steps.map((st, i) => (
              <button key={i} onClick={() => jump(i)} aria-label={st.title} className="py-2">
                <span className={`block h-[3px] w-7 rounded-sm transition-colors ${i === step ? "bg-[var(--accent)]" : i < step ? "bg-white/40" : "bg-white/15"}`} />
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
