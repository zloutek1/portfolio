// PROTOTYPE. The Languages room: one wall, one style. A tile opens in place, below its own row.
import React from "react";
import { EXCEL_DAYS } from "./aoc/catalogue";
import { WRITEUPS } from "./aoc/writeups";
import { LanguageIcon } from "./LanguageIcon";
import { LANGUAGES, type Language } from "./languages";
import { HOME, hrefTo, stay, useQuery } from "./useQuery";
import { WriteupPage } from "./WriteupPage";

type Click = (e: React.MouseEvent) => void;

function summary(l: Language): string {
  if (l.room === "excel") return `${EXCEL_DAYS.length} puzzles`;
  const n = l.pieces.length;
  if (n > 1) return `${n} things`;
  return "1 thing";
}

function Details({ l, onExcel }: { l: Language; onExcel: Click }) {
  return (
    <li className="lang-open" id={`lang-${l.id}`}>
      <div>
        <h2 className="font-display">{l.name}</h2>
        <p>{l.about}</p>
      </div>
      {l.room === "excel" ? (
        <p className="lang-room"><a className="solid-link" href={hrefTo("excel")} onClick={onExcel}>Go to the Excel room</a></p>
      ) : (
        <ul className="pieces">
          {l.pieces.map((p) => (
            <li key={p.title}>
              <a href={p.read ? hrefTo("languages", { lang: l.id, read: p.read }) : p.href} onClick={p.read ? stay : undefined}>
                <span><b>{p.title}</b><small>{p.from}</small></span>
                <span className={p.read ? "solid-link" : "quiet-link"}>{p.read ? "Walkthrough" : p.go}</span>
              </a>
            </li>
          ))}
        </ul>
      )}
    </li>
  );
}

export function LanguagesRoom({ onHome, onExcel }: { onHome: Click; onExcel: Click }): React.JSX.Element {
  const read = useQuery("languages", "read");
  const open = useQuery("languages", "lang");
  return (
    <main className="paper languages" tabIndex={-1}>
      <a href={HOME} className="quiet-link room-back" onClick={onHome}>Back to the doors</a>
      {read && read in WRITEUPS ? <WriteupPage key={read} id={read} room="languages" back={open ? { lang: open } : {}} /> : (
        <>
          <h1 className="font-display room-title">Languages I have made something in.</h1>
          <p className="lead">Java pays the bills. Most of the others got a single puzzle, to see what they feel like.</p>
          <ul className="lang-wall">
            {LANGUAGES.map((l) => {
              const isOpen = open === l.id;
              const only = l.pieces.length === 1 ? l.pieces[0].read : undefined; // a single walkthrough opens straight away
              if (only) return (
                <li key={l.id}>
                  <a className="lang-tile" href={hrefTo("languages", { read: only })} onClick={stay}>
                    <LanguageIcon name={l.name} />
                    <b>{l.name}</b>
                    <small>Walkthrough</small>
                  </a>
                </li>
              );
              return (
                <React.Fragment key={l.id}>
                  <li>
                    <a className={`lang-tile ${isOpen ? "is-open" : ""}`} href={hrefTo("languages", isOpen ? {} : { lang: l.id })} onClick={stay} role="button" aria-expanded={isOpen} aria-controls={`lang-${l.id}`}
                      onKeyDown={(e) => { if (e.key === " ") { e.preventDefault(); e.currentTarget.click(); } }}>
                      <LanguageIcon name={l.name} />
                      <b>{l.name}</b>
                      <small>{summary(l)}</small>
                    </a>
                  </li>
                  {isOpen && <Details l={l} onExcel={onExcel} />}
                </React.Fragment>
              );
            })}
          </ul>
          <p className="lead lang-more">I have also tried Whitespace, Brainfuck and COBOL. That code isn't online yet.</p>
        </>
      )}
    </main>
  );
}
