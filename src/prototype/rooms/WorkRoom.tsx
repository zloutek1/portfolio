// PROTOTYPE. The Work room: a toy Kafka topic, a connection pool you can starve, a decision that went wrong, then the jobs.
// Everything here is already public: the CV, or Tomáš's own notes. The simulations are toys, not anyone's real system.
import React, { useEffect, useReducer, useState } from "react";
import { noteUrl } from "./notes";
import { HOME } from "./useQuery";

type Click = (e: React.MouseEvent) => void;

/* ---------- Kafka ---------- */

const STATES = ["Waiting for posting", "Shipped", "Picked up"]; // from the note on state validation
const COLOURS = ["#d98d6e", "#7f9ed1", "#e6cb78", "#7fb58f", "#a99bc9"];
type Event = { parcel: number; state: number };
type Topic = { log: Event[]; coming: Event[]; read: number; running: boolean; parcels: number; beat: number };
const journey = (parcel: number): Event[] => STATES.map((_, state) => ({ parcel, state }));
const START: Topic = { log: journey(1), coming: [], read: 3, running: true, parcels: 1, beat: 0 };

function topic(t: Topic, action: "tick" | "send" | "toggle"): Topic {
  if (action === "send") return { ...t, parcels: t.parcels + 1, coming: [...t.coming, ...journey(t.parcels + 1)] };
  if (action === "toggle") return { ...t, running: !t.running };
  // events arrive every second beat; the consumer reads one per beat, so it can catch up
  const arrives = t.beat % 2 === 0 && t.coming.length > 0;
  return {
    ...t, beat: t.beat + 1,
    log: arrives ? [...t.log, t.coming[0]] : t.log,
    coming: arrives ? t.coming.slice(1) : t.coming,
    read: t.running && t.read < t.log.length ? t.read + 1 : t.read,
  };
}

const SHOWN = 12;
function Kafka() {
  const [t, send] = useReducer(topic, START);
  const busy = t.coming.length > 0 || (t.running && t.read < t.log.length);
  useEffect(() => {
    if (!busy) return;
    const id = setInterval(() => send("tick"), 550);
    return () => clearInterval(id);
  }, [busy]);
  const from = Math.max(0, t.log.length - SHOWN);
  const behind = t.log.length - t.read;
  const known = new Map(t.log.slice(0, t.read).map((e) => [e.parcel, e.state]));
  const parcels = Array.from({ length: Math.min(4, t.parcels) }, (_, i) => t.parcels - i);
  return (
    <section>
      <h2 className="font-display">Send a parcel. Then break something.</h2>
      <p className="lead">At InQool I worked on the backend of Balíkovna, a Czech parcel app. Kafka carried the state changes of 30,000 parcels a month. This is a toy version, to show why that is a nice way to do it.</p>
      <div className="exhibit">
        <div className="choices">
          <button className="is-main" disabled={t.coming.length > 9} onClick={() => send("send")}>Send a parcel</button>
          <button aria-pressed={!t.running} onClick={() => send("toggle")}>{t.running ? "Stop the consumer" : "Start the consumer"}</button>
        </div>
        <ol className="topic" start={from} aria-label="Events in the topic, oldest first">
          {Array.from({ length: SHOWN }, (_, i) => {
            const n = from + i, e = t.log[n];
            if (!e) return <li key={n} className="is-empty" aria-hidden />;
            return (
              <li key={n} className={n < t.read ? "is-read" : ""} style={{ "--parcel": COLOURS[(e.parcel - 1) % COLOURS.length] } as React.CSSProperties}>
                <small>{n}</small><b>#{e.parcel}</b><span>{STATES[e.state]}</span>
              </li>
            );
          })}
        </ol>
        <div className="exhibit-wide">
          <p role="status"><b>{t.running ? (behind ? `Catching up, ${behind} to go.` : "The consumer has read everything.") : behind ? `The consumer is down and ${behind} behind.` : "The consumer is down. Send a parcel now."}</b>{" "}
            {t.running ? "It remembers how far it got, so it can stop at any time and continue from there." : "The parcels keep moving and the events wait in line. The app only shows old news."}</p>
          <table className="parcels">
            <caption>What the app shows</caption>
            <tbody>{parcels.map((p) => <tr key={p}><th scope="row">Parcel #{p}</th><td>{known.has(p) ? STATES[known.get(p)!] : "Never heard of it"}</td></tr>)}</tbody>
          </table>
        </div>
      </div>
    </section>
  );
}

/* ---------- @Transactional ---------- */

const REQUESTS = 12, POOL = 3, API = 300, DB = 40, EVERY = 25;
type Bar = { wait: [number, number]; api: [number, number]; db: [number, number]; end: number };

function schedule(apiInside: boolean): Bar[] {
  const free = Array<number>(POOL).fill(0);
  return Array.from({ length: REQUESTS }, (_, i) => {
    const arrive = i * EVERY, ready = apiInside ? arrive : arrive + API;
    const slot = free.indexOf(Math.min(...free));
    const got = Math.max(ready, free[slot]);
    const dbStart = apiInside ? got + API : got;
    free[slot] = dbStart + DB;
    return { wait: [ready, got], api: apiInside ? [got, dbStart] : [arrive, ready], db: [dbStart, dbStart + DB], end: dbStart + DB };
  });
}

const BEFORE = `@Transactional
public ParcelDetail create(ParcelCreate view) {
    // This API call holds the database connection unnecessarily
    Address address = mapClient.fetchAddress(view.getStreet());`;
const AFTER = `// Create transaction only for database operation
TransactionTemplate transactionTemplate = new TransactionTemplate(transactionManager);
parcel = transactionTemplate.execute(status -> repository.create(address));`;

function Transactions() {
  const [inside, setInside] = useState(true);
  const bars = schedule(inside), most = Math.max(...schedule(true).map((b) => b.end)), end = Math.max(...bars.map((b) => b.end));
  const waited = Math.max(...bars.map((b) => b.wait[1] - b.wait[0]));
  const span = ([a, b]: [number, number]): React.CSSProperties => ({ left: `${(a / most) * 100}%`, width: `${((b - a) / most) * 100}%` });
  return (
    <section>
      <h2 className="font-display">The annotation that ate the connections</h2>
      <p className="lead">@Transactional is one word, so it is easy to put it on a whole method. If that method also calls another service, the database connection sits there and waits for the answer.</p>
      <div className="exhibit exhibit-wide">
        <div>
          <div className="gantt" role="img" aria-label={`${REQUESTS} requests sharing ${POOL} connections. All done after ${end} milliseconds; the longest wait for a connection is ${waited} milliseconds.`}>
            {bars.map((b, i) => <div key={i}><i className="g-wait" style={span(b.wait)} /><i className="g-api" style={span(b.api)} /><i className="g-db" style={span(b.db)} /></div>)}
          </div>
          <ul className="gantt-key"><li className="g-wait">waiting for a connection</li><li className="g-api">asking the map service</li><li className="g-db">saving to the database</li></ul>
        </div>
        <div>
          <div className="choices" role="group" aria-label="Where the map service is called">
            <button aria-pressed={inside} onClick={() => setInside(true)}>Inside the transaction</button>
            <button aria-pressed={!inside} onClick={() => setInside(false)}>Outside</button>
          </div>
          <pre className="font-code" tabIndex={0} aria-label="Java code">{inside ? BEFORE : AFTER}</pre>
          <p role="status"><b>{`All done after ${end} ms. ${waited ? `The longest wait for a connection was ${waited} ms.` : "Nobody waited for a connection."}`}</b></p>
          <p>The numbers are made up: {REQUESTS} requests, {POOL} connections, {API} ms for the map and {DB} ms for the database. <a className="quiet-link" href={noteUrl("The-Dangers-of-@Transactional-in-Spring-Boot")}>The whole note</a></p>
        </div>
      </div>
    </section>
  );
}

/* ---------- the rest ---------- */

const NOTES = [
  ["Elegant-State-Validation-in-Spring-Boot-Applications", "Can this parcel be shipped, and if not, why?"],
  ["Custom-Entity-Builders-in-Spring-Boot-Tests", "Tests that don't start with twenty setters"],
  ["Validating-DTO-Encapsulation-with-ArchUnit", "A test that catches entities leaking out of the API"],
  ["Implementing-Endpoint-Security-in-Spring-Boot", "No endpoint goes unprotected"],
];

export function WorkRoom({ onHome }: { onHome: Click }): React.JSX.Element {
  return (
    <main className="paper work" tabIndex={-1}>
      <a href={HOME} className="quiet-link room-back" onClick={onHome}>Back to the doors</a>
      <h1 className="font-display room-title">I work on the part you don't see.</h1>
      <p className="lead">I am a backend engineer, mostly in Java. You can't really look at a backend, so here are two problems from it that you can play with.</p>
      <Kafka />
      <Transactions />

      <section>
        <h2 className="font-display">We picked the wrong one</h2>
        <p className="lead">I led the backend of an electronic construction diary, used by workers, supervisors and administrators. We had to decide how permissions should work.</p>
        <ol className="versions">
          <li><h3 className="font-display">Permissions per person and thing</h3><p>An access control list. It matched what the client wanted.</p><p className="verdict">Too much time and money.</p></li>
          <li><h3 className="font-display">Permissions per role</h3><p>Simpler to build. We ended up with about 20 roles.</p><p className="verdict">We regretted it.</p></li>
          <li><h3 className="font-display">The list again</h3><p>We switched back to what fit in the first place.</p><p className="verdict">Should have started here.</p></li>
        </ol>
        <p className="room-more"><a className="quiet-link" href={noteUrl("Securing-Spring-Boot-Applications---From-Requirements-to-Implementation")}>The long version</a>, and <a className="quiet-link" href={noteUrl("Building-a-Flexible-Permission-System")}>how the permissions are built</a></p>
      </section>

      <section>
        <h2 className="font-display">Where I have worked</h2>
        <ul className="jobs">
          <li>
            <h3 className="font-display">Oracle NetSuite</h3>
            <p><b>Since 2025.</b> Project management inside a big ERP: projects, planning who works on what, and tracking their time. Java, JavaScript and SuiteScript.</p>
          </li>
          <li>
            <h3 className="font-display">InQool</h3>
            <div>
              <p><b>Until 2025.</b> I started as an intern and stayed as a backend developer.</p>
              <p><a className="quiet-link" href="https://www.balikovna.cz/en/app">Balíkovna</a>: parcel updates through Kafka, logging in with OAuth2, and card payments through ČSOB.</p>
              <p>Electronic construction diary: one application shared by several clients, users synchronised from LDAP, and qualified electronic signatures.</p>
            </div>
          </li>
          <li>
            <h3 className="font-display">Masaryk University</h3>
            <p>Software engineering. My <a className="quiet-link" href="https://is.muni.cz/th/t0dk9/">master's thesis</a> searches images and videos by what you write, or by another picture.</p>
          </li>
        </ul>
      </section>

      <section>
        <h2 className="font-display">More from my Spring notes</h2>
        <ul className="rules">{NOTES.map(([slug, title]) => <li key={slug}><a className="quiet-link" href={noteUrl(slug)}>{title}</a></li>)}</ul>
      </section>
    </main>
  );
}
