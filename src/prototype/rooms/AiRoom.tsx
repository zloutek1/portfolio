// PROTOTYPE. The AI room. Its first exhibit is true and already exists: how this site got made.
// TODO(Tomáš): this quotes our working sessions, so check you are happy with every line before it goes live.
import React from "react";
import { HOME } from "./useQuery";

const VERSIONS = [
  { name: "A glowing ring", what: "The site I had before: a CV with a nice background.", verdict: "Ugly and out of date." },
  { name: "A character sheet and a terminal", what: "Two openings the agent built, one like an online game and one you could type into.", verdict: "Too gimmicky." },
  { name: "Dark and serious", what: "Huge type and one idea per screen. The agent researched what makes a page look generated, and we wrote rules against it.", verdict: "Good bones, but not enough passion." },
  { name: "A giant cog", what: "The menu was a gear that turned as you scrolled.", verdict: "I didn't like the cog." },
  { name: "Doors", what: "One room for each thing I love, in very loud colours.", verdict: "Yes. But softer." },
];

const RULES = [
  "No glowing accents or decorative blur.",
  "No emoji or arrows standing in for icons.",
  "Show the real formula or the real code, never an illustration of it.",
  "If someone could guess the look from “developer portfolio”, change it.",
];

export function AiRoom({ onHome }: { onHome: (e: React.MouseEvent) => void }): React.JSX.Element {
  return (
    <main className="paper ai" tabIndex={-1}>
      <a href={HOME} className="quiet-link room-back" onClick={onHome}>Back to the doors</a>
      <h1 className="font-display room-title">You are standing in my AI project.</h1>
      <p className="lead">I built this site by talking to a coding agent. Most of the work was saying no.</p>
      <ol className="versions">
        {VERSIONS.map((v) => (
          <li key={v.name}>
            <h2 className="font-display">{v.name}</h2>
            <p>{v.what}</p>
            <p className="verdict">{v.verdict}</p>
          </li>
        ))}
      </ol>
      <section>
        <h2 className="font-display">Rules the agent works under</h2>
        <ul className="rules">{RULES.map((r) => <li key={r}>{r}</li>)}</ul>
      </section>
    </main>
  );
}
