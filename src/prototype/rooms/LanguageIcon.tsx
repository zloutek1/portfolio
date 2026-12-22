// PROTOTYPE. One ink for every language. Real logos where a free one exists, our own marks for the rest.
import React from "react";
import { LOGOS } from "./logos";

const GLYPH: Record<string, string> = { Agda: "∀", Pascal: ":=", "C#": "C#" };
const line = { fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinejoin: "round" } as const;
const DRAWN: Record<string, React.ReactNode> = {
  APL: <><circle {...line} cx={12} cy={12} r={10.8} /><polygon fill="currentColor" points="12.00,3.60 14.00,9.25 19.99,9.40 15.23,13.05 16.94,18.80 12.00,15.40 7.06,18.80 8.77,13.05 4.01,9.40 10.00,9.25" /></>, // the log symbol, ⍟
  Minecraft: <><path {...line} d="M12 1.5 22 7v10l-10 5.5L2 17V7Z" /><path fill="currentColor" d="M12 1.5 22 7l-10 5.5L2 7Z" /><path {...line} d="M12 12.5v10" /></>,
  Excel: <><rect {...line} x={1.5} y={3} width={21} height={18} /><path {...line} d="M8.5 3v18M15.5 3v18M1.5 9h21M1.5 15h21" /><path fill="currentColor" d="M8.5 9h7v6h-7z" /></>,
  Paper: <><path {...line} d="M4 1.5h11L20 7v15.5H4Z" /><path fill="currentColor" d="M15 1.5 20 7h-5Z" /><path {...line} d="M8 12h8M8 17h5" /></>,
};

export function LanguageIcon({ name }: { name: string }): React.JSX.Element {
  if (GLYPH[name]) return <span className={`lang-icon lang-glyph ${GLYPH[name].length > 1 ? "is-pair" : ""}`} aria-hidden>{GLYPH[name]}</span>;
  return <svg className="lang-icon" viewBox="0 0 24 24" aria-hidden>{DRAWN[name] ?? <path fill="currentColor" d={LOGOS[name]} />}</svg>;
}
