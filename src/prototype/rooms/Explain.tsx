// PROTOTYPE. The side pane that explains a formula, after Excel's own "Evaluate Formula" window.
// A sheet hands over its steps, already filled in with whatever is on the sheet right now.
import React, { useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { locate } from "./aoc/kit";
import { stay } from "./useQuery";

export type Cell = { name: string; text: string };
export type ExplainStep = { cell: Cell; mark: string; title: string; note: string; value: string };

type Props = { pane: HTMLElement | null; steps: ExplainStep[]; step: number; onStep: (i: number) => void; onSelect: (c: Cell) => void; closeHref: string };

export function Explain({ pane, steps, step, onStep, onSelect, closeHref }: Props): React.JSX.Element | null {
  const s = steps[step];
  const code = useRef<HTMLPreElement>(null);
  const box = useRef<HTMLDivElement>(null);
  const cell = useRef(s.cell);
  cell.current = s.cell;

  useEffect(() => { if (pane) box.current?.focus({ preventScroll: true }); }, [pane]);
  useEffect(() => {
    if (!pane) return;
    onSelect(cell.current); // the formula bar follows along
    const mark = code.current?.querySelector("mark");
    if (code.current && mark) code.current.scrollTo({ top: mark.offsetTop - 24, behavior: "smooth" });
  }, [pane, step, onSelect]);

  if (!pane) return null;
  const text = s.cell.text, at = locate(text, s.mark);
  return createPortal(
    <div className="explain" ref={box} tabIndex={-1} role="region" aria-label="Formula explained">
      <div className="explain-top">
        <b>Evaluate formula</b>
        <a className="quiet-link" href={closeHref} onClick={stay}>Close</a>
      </div>
      <pre className="font-code" ref={code} tabIndex={0} aria-label={`Formula in ${s.cell.name}`}>
        {at ? <>{text.slice(0, at[0])}<mark key={step}>{text.slice(...at)}</mark>{text.slice(at[1])}</> : text}
      </pre>
      <div className="explain-step" aria-live="polite">
        <h2>{s.title}</h2>
        <p>{s.note}</p>
        <output className="font-code">{s.value}</output>
      </div>
      <div className="explain-nav">
        <button type="button" disabled={step === 0} onClick={() => onStep(step - 1)}>Back</button>
        <span>{step + 1} of {steps.length}</span>
        <button type="button" disabled={step === steps.length - 1} onClick={() => onStep(step + 1)}>Next</button>
      </div>
    </div>,
    pane,
  );
}
