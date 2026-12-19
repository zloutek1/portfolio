// PROTOTYPE — throwaway. The dark editorial page (variant D), de-slopped per docs/design-principles.md:
// one type family, left-aligned headlines, no kickers, no glows, no reveal-on-every-block.
// Motion budget: the hero ring, the APL scroll chapter and the AoC formula walkthroughs.
import React, { useRef, useState } from "react";
import { motion, useMotionValueEvent, useScroll } from "motion/react";
import "./editorial.css";
import { FragmentRing } from "./FragmentRing";
import { aplSteps, aplTokens } from "./fragments";
import { AocSection, CodeShowcase, GameSwitcher, ProjectTiles, WorkSection } from "./sections";

export type Mood = "dark";

function Section({ id, title, intro, children, className = "" }: { id: string; title: string; intro?: React.ReactNode; children?: React.ReactNode; className?: string }) {
  return (
    <section id={id} className={`relative scroll-mt-16 px-5 py-28 sm:px-8 sm:py-40 ${className}`}>
      <div className="mx-auto max-w-5xl">
        <h2 className="font-display max-w-4xl text-[clamp(2.5rem,7vw,6rem)]">{title}</h2>
        {intro && <p className="mt-8 max-w-xl text-lg text-[var(--muted)] md:ml-[33%] sm:text-xl">{intro}</p>}
      </div>
      {children}
    </section>
  );
}

function AplChapter() {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const [step, setStep] = useState(0);
  useMotionValueEvent(scrollYProgress, "change", (p) => setStep(Math.min(5, Math.max(0, Math.floor(p * 6.2)))));
  const s = aplSteps[step];
  return (
    <div ref={ref} className="relative h-[420vh]">
      <div className="sticky top-0 flex h-screen flex-col items-center justify-center px-4">
        <div className="max-w-full overflow-x-auto">
          <div className="font-apl whitespace-nowrap text-center leading-none" style={{ fontSize: "min(6.2vw, 4.5rem)" }}>
            {aplTokens.map((tok, i) => (
              <span
                key={i}
                className={`transition-colors duration-500 ${tok.step === step ? "text-white underline decoration-[var(--accent)] decoration-2 underline-offset-[0.25em]" : "text-white/20"}`}
              >{tok.t}</span>
            ))}
          </div>
        </div>
        <div className="mt-12 h-36 max-w-xl text-center">
          <div className="text-sm tabular-nums text-[var(--faint)]">Step {step + 1} of 6</div>
          <motion.div key={step} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.35 }}>
            <div className="mt-2 text-2xl font-semibold sm:text-3xl" style={{ fontStretch: "110%" }}>{s.what}</div>
            <div className="font-apl mt-3 text-sm text-[var(--muted)]">{s.result}</div>
          </motion.div>
        </div>
        <div className="mt-4 flex gap-1.5" aria-hidden>
          {aplSteps.map((_, i) => (
            <span key={i} className={`h-[3px] w-6 rounded-sm transition-colors ${i === step ? "bg-[var(--accent)]" : i < step ? "bg-white/50" : "bg-white/15"}`} />
          ))}
        </div>
      </div>
    </div>
  );
}

export function EditorialPage(_: { mood?: Mood }): React.JSX.Element {
  return (
    <div className="editorial relative min-h-screen overflow-x-clip">
      {/* ---------- top bar: opaque, no glass ---------- */}
      <header className="fixed inset-x-0 top-0 z-50 border-b border-[var(--line)] bg-black">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-3.5 sm:px-8">
          <a href="#top" className="font-display text-xl">TL</a>
          <nav className="hidden items-center gap-7 text-sm text-[var(--muted)] sm:flex">
            {[["work", "Work"], ["glyphs", "APL"], ["aoc", "Advent of Code"], ["games", "Games"], ["more", "GitHub"]].map(([id, label]) => (
              <a key={id} href={`#${id}`} className="transition-colors hover:text-white">{label}</a>
            ))}
          </nav>
          <a href="#hi" className="rounded-[5px] bg-white px-3.5 py-1.5 text-sm font-semibold text-black hover:bg-[var(--accent)]">Say hi</a>
        </div>
      </header>

      {/* ---------- hero ---------- */}
      <section id="top" className="relative flex min-h-screen flex-col justify-center pt-24">
        <div className="mx-auto w-full max-w-5xl px-5 sm:px-8">
          <motion.h1
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
            className="font-display text-[clamp(3.5rem,12vw,6rem)]"
          >
            Tomáš Ljutenko
          </motion.h1>
          <p className="mt-6 max-w-lg text-lg text-[var(--muted)] md:ml-[33%] sm:text-xl">
            Backend engineer at NetSuite. Off the clock I solve Advent of Code in Excel and APL, and mod the games I play.
          </p>
        </div>
        <div className="relative mt-10 w-full sm:mt-14">
          <FragmentRing mood="dark" />
        </div>
      </section>

      <Section id="work" title="Four years at InQool, now NetSuite." intro="Most of my work lives behind a company login, so here is what it does rather than how it looks.">
        <WorkSection />
      </Section>

      <Section id="glyphs" title="One line of APL." intro="All primes below 100. Scroll, and it reads itself one glyph at a time." className="pb-0 sm:pb-0">
        <AplChapter />
        <CodeShowcase />
      </Section>

      <Section id="aoc" title="Advent of Code, in a spreadsheet." intro="Every December I pick a constraint. Lately it is one Excel formula per puzzle, with a write-up that walks through it.">
        <AocSection />
      </Section>

      <Section id="games" title="Mods, datapacks and a colony that runs itself." intro="The games I play are also where I learned that any UI can be rewritten and any world can compute.">
        <GameSwitcher />
      </Section>

      <Section id="more" title="Everything else is on GitHub.">
        <ProjectTiles />
      </Section>

      {/* ---------- say hi ---------- */}
      <section id="hi" className="relative px-5 pb-20 pt-24 sm:px-8">
        <div className="mx-auto max-w-5xl border-t border-[var(--line)] pt-16">
          <h2 className="font-display text-[clamp(3rem,10vw,6rem)]">Say hi.</h2>
          <div className="mt-8 flex flex-wrap gap-3">
            <a href="mailto:tomas.ljutenko@gmail.com" className="rounded-[5px] bg-white px-5 py-2.5 font-semibold text-black hover:bg-[var(--accent)]">tomas.ljutenko@gmail.com</a>
            <a href="https://github.com/zloutek1" className="rounded-[5px] border border-[var(--line)] px-5 py-2.5 text-white/85 hover:border-white/30">GitHub</a>
          </div>
          <p className="mt-16 text-sm text-[var(--faint)]">Built with Claude, in the open.</p>
        </div>
      </section>
    </div>
  );
}
