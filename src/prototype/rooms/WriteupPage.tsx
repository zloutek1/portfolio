// PROTOTYPE. Renders any entry in aoc/writeups.ts. The code stays put while you scroll the steps.
import React, { useEffect, useRef, useState } from "react";
import { locate } from "./aoc/kit";
import { WRITEUPS } from "./aoc/writeups";
import { hrefTo, stay } from "./useQuery";

function Marked({ code, mark }: { code: string; mark: string }) {
  const at = locate(code, mark);
  if (!at) return <>{code}</>;
  return <>{code.slice(0, at[0])}<mark key={mark}>{code.slice(...at)}</mark>{code.slice(at[1])}</>;
}

export function WriteupPage({ id, room, back }: { id: string; room: string; back: Record<string, string> }): React.JSX.Element {
  const w = WRITEUPS[id];
  const [input, setInput] = useState(w.input.initial);
  const [active, setActive] = useState(0);
  const list = useRef<HTMLOListElement>(null);
  const code = useRef<HTMLPreElement>(null);
  const result = w.trace(input);
  const ok = typeof result !== "string";
  // keep the last good steps on screen while someone is halfway through typing
  const [steps, setSteps] = useState(() => (ok ? result : []));
  if (ok && JSON.stringify(result) !== JSON.stringify(steps)) setSteps(result);

  useEffect(() => { window.scrollTo({ top: 0, behavior: "instant" }); }, []);
  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setActive(Number((e.target as HTMLElement).dataset.step))),
      { rootMargin: "-55% 0px -40% 0px" },
    );
    list.current!.querySelectorAll("li").forEach((li) => io.observe(li));
    return () => io.disconnect();
  }, []);

  // long code scrolls inside its own box, so keep the marked part in view
  useEffect(() => {
    const box = code.current, mark = box?.querySelector("mark");
    if (box && mark) box.scrollTo({ top: mark.offsetTop - box.clientHeight / 3, left: mark.offsetLeft + mark.offsetWidth > box.clientWidth ? mark.offsetLeft - 24 : 0, behavior: "smooth" });
  }, [active]);

  const field = {
    className: "font-code", value: input, maxLength: w.input.max, spellCheck: false, autoCapitalize: "off", autoComplete: "off", "aria-invalid": !ok,
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setInput(e.target.value),
  };
  return (
    <article className="walkthrough">
      <a className="quiet-link" href={hrefTo(room, back)} onClick={stay}>All languages</a>
      <header>
        <p>Advent of Code {w.when}, in {w.language}</p>
        <h1 className="font-display">{w.title}</h1>
        <p className="lead">{w.puzzle}</p>
      </header>

      <div className="walk">
        <div className="walk-code">
          <pre ref={code} className={`font-code ${w.big ? "is-big" : ""}`} tabIndex={0} aria-label={`${w.language} code`}><Marked code={w.code} mark={steps[Math.min(active, steps.length - 1)].mark} /></pre>
          <label>
            <span>{w.input.label}</span>
            {w.input.lines ? <textarea rows={w.input.lines} {...field} /> : <input {...field} />}
          </label>
          <p className="walk-error" role="status">{ok ? "" : result}</p>
        </div>
        <ol ref={list}>
          {steps.map((s, i) => (
            <li key={s.title} data-step={i} className={i === active ? "is-active" : ""}>
              <h2>{s.title}</h2>
              <p>{s.note}</p>
              <pre className="font-code">{s.value}</pre>
            </li>
          ))}
        </ol>
      </div>

      {w.after && <section className="walk-after"><h2 className="font-display">{w.after.title}</h2><p>{w.after.text}</p></section>}
      <p className="walk-source"><a className="quiet-link" href={w.source}>The original file on GitHub</a></p>
    </article>
  );
}
