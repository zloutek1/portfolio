# Design principles: de-slopping the portfolio

Rules for keeping this site from reading as a default AI-generated page. Written 2026-12-19
against the `src/prototype/editorial` (variant D) and `src/prototype/aoc` prototypes.

## Sources

1. **Impeccable** by Paul Bakaus (Apache 2.0). It is a design skill for coding agents plus a deterministic detector.
   - https://github.com/pbakaus/impeccable
   - `.agent/skills/impeccable/reference/craft-floor.md`: the "Refuse" list of page and surface habits.
   - `skill/reference/new-work.md`: the reflex-font list and the "calibration" of saturated AI looks.
   - `crates/foundation/src/constants.rs`: `OVERUSED_FONTS`, the list the detector flags.
2. **Anthropic, `frontend-design` skill.** It has a calibration list of what AI design clusters around, plus type and copy rules.
   https://github.com/anthropics/skills/blob/main/skills/frontend-design/SKILL.md
3. **Jeff Humble (The Fountain Institute), "7 Tells that a UI is AI-Generated".** This is the source for status dots on everything, side tabs, nested cards, glow and emoji.
   https://pages.thefountaininstitute.com/posts/7-tells-that-a-ui-is-ai-generated
4. **Refero design skill, `anti-ai-slop.md`.** It covers the one-word italic serif, everything centered, cards as the default container, and over-written copy.
   https://raw.githubusercontent.com/referodesign/refero_skill/f78b4eccf112d7a179b92afeafdd7e8684560ac2/references/anti-ai-slop.md

The sources agree with each other closely, so the overlap is the signal. Two looks in Impeccable's calibration
describe this site almost word for word:
- "near-black with one neon accent and glowing edges"
- "broadsheet-editorial hairlines, italic display serif, and small tracked mono labels"

## Rules

### Typography
- **Don't** accent one word of a headline in italic, a second font, or another colour. Anthropic lists this
  first among "the commonest tells of a generated page". This is the `font-serif-i italic` word in every headline.
- **Don't** use tracked ALL-CAPS labels, and don't put a kicker or eyebrow above a heading. Impeccable marks the
  eyebrow as a *ban*: "no brief earns it back; delete the label".
- **Don't** use a monospace face as a "technical" costume for small meta labels. Mono is for code, data and measurement only.
- **Don't** use the fonts on the reflex lists: Inter (Inter Tight is the same design), Instrument Serif/Sans, Space Grotesk/Mono,
  Geist, Fraunces, Playfair Display, Cormorant, Lora, Newsreader, IBM Plex, DM Sans/Serif, Syne, Outfit,
  Plus Jakarta Sans, Mona Sans, Recoleta, Roboto, Montserrat, Open Sans, Lato.
- **Do** use one or two families with clearly different jobs. Get hierarchy from weight, width and size, not from a decorative third face.
- **Do** cap the display size at about 6rem and keep tracking no tighter than -0.04em (Impeccable). Keep body text at 65–75ch.
  Use `text-wrap: balance` on headings and `pretty` on body.
- **Do** give light-on-dark text slightly more line-height and tracking, and one weight step more.

### Structure and layout
- **Don't** number sections (01 / 02 / 03) unless the content really is a sequence.
- **Don't** use the hero-metric template (big number, small label, supporting stats) or a grid of identical same-size cards.
- **Don't** join meta strings with middle dots (`A · B · C`) by reflex, and don't add `→` to link text.
- **Don't** centre everything. A centred stack has no tension.
- **Do** let structural devices (rules, numbers, labels) carry information, or remove them.

### Surface
- **Don't** add radial glows, a glowing accent word (`text-shadow`), zero-offset coloured halos, or blur as decoration.
- **Don't** add a status dot unless it shows live state. Never use a pulsing dot to dress up a sentence.
- **Don't** put a bar down one side of a highlighted box (`border-l-2`). Use a full tint or a gutter marker instead.
- **Don't** use emoji or Unicode glyphs (⭐ ✓ ▲ ❯ →) as icons. Use one SVG icon set with one stroke weight.
- **Don't** use placeholder skeleton bars, sparklines or soft rounded rectangles in place of real content.
- **Don't** give every container the same radius. `rounded-full` or `rounded-3xl` on everything reads as the SaaS card kit.
- **Don't** stand in a tinted near-black (#0B0B0B, #111, #04060b) for black without a reason. Anthropic flags this.

### Motion
- **Don't** fade and slide up every section, and don't add a hover transition to every card. Both are "the generic default".
- **Do** build one orchestrated moment. Motion that answers the user, such as scroll-driven steps or opening a thing, is fine.
- **Do** use an exponential ease-out from a visible default state, and respect `prefers-reduced-motion`.

### Copy
- **Don't** write the "X by day, Y by night" line or triads of cute self-labels. Don't repeat one headline template.
- **Do** write specific first-person sentences that a competitor couldn't paste: real numbers, real names, real dates.
- **Do** cut copy by about 30% (Refero). Every word has one job.

## Audit of current code

In the table, "ER" is `editorial/EditorialPage.tsx`, "FR" is `editorial/FragmentRing.tsx`, "CSS" is `editorial/editorial.css`,
"FW" is `aoc/FormulaWalkthrough.tsx`, and "D2"/"D3" are `aoc/Day2026_02.tsx` and `aoc/Day2026_03.tsx`.

| # | Where | Tell | Replace with |
|---|---|---|---|
| 1 | ER 71, 134, 234, 255; D2 284, 298, 307; D3 310, 333, 346 | One italic Instrument Serif word in every headline (`Headline` component) | Set the whole headline in the display face. If something must stand out, make the *content* carry it, e.g. the actual APL glyph or a real number. |
| 2 | ER 98; FW 365; ER 118, D2/D3 `tl.` logo | Italic serif for step titles and the logo | Step titles in the display face at weight 600. Logo as a drawn wordmark or plain display caps. |
| 3 | CSS 1–4 | Instrument Serif + Inter Tight, both on the reflex lists | See Typography below |
| 4 | ER 119–121 | Pill with a pulsing green dot: "currently: …" (owner flagged) | Delete it. If the current job matters, say it in the work section as a sentence. |
| 5 | ER 76–78, 152, 172, 195, 213 | `01 / work` tracked-caps section kickers | Delete. The headline is the label. |
| 6 | ER 89, 147, 164, 180, 187, 236; D2 282, 296; D3 308, 320, 331; FW 345 | `uppercase tracking-[0.3em]` micro labels ("scroll", "then part 2 happened", "Advent of Code 2026 · Day 02 · Excel 365") | Remove most. Keep the AoC day/year as a normal-case line in the text face, e.g. "Advent of Code 2026, day 2, solved in Excel 365". |
| 7 | ER 66–74 | The "I build in **Java**." / "I speak in **glyphs**." / "I mod **after hours**." / "I think out **loud**." template repeated four times | Write a different headline for each section, phrased for its content. |
| 8 | ER 21, 127, 253; D2 281; D3 307; FR 270 | Radial blue/violet glows and floor glow | Remove. Get depth from the ring's own lighting or a real image. |
| 9 | ER 22, 55 | Glowing `text-shadow` on the accent word and the active APL token | Show the active token as full-white text on a dim ground, optionally with an underline or box. No halo. |
| 10 | ER 44–49 and every `{...reveal}` | Fade-and-slide-up on every block, staggered cards | Remove `reveal` from body content. Keep the hero load and the two scroll-driven chapters (APL, formula walkthrough) as the only motion. |
| 11 | ER 159–167; `fragments.ts` `workStats` | Hero-metric triple: big italic number, small label, caps tag, in three equal `rounded-3xl` cards | One work timeline: InQool (Balíkovna, ZSD) then NetSuite. Show logos, real role and scope ("project management for N customer companies"). Also, "ZSD · NetSuite" is factually wrong: ZSD was InQool. |
| 12 | ER 216–225; ER 183, 223 | Journal rows as cards with `→`, and "Walk through…" with `→` | Owner may drop the journal. Elsewhere use plain underlined links, with no arrow glyph. |
| 13 | ER 243; D2 153; D3 156, 249, 317–318 | Middle-dot meta strings (`tags.join(" · ")`, "part 1 · example → 5") | Commas or separate columns. "Part 1 example: 5" in plain text. |
| 14 | ER 241 | `01 02 03` row numbers in the fragment index | Drop them, or show the year as the leading column. |
| 15 | ER 117; D2 275; D3 300 | Glass header (`backdrop-blur-md` over a translucent bg) | An opaque header that hides on scroll, or no fixed header at all. |
| 16 | ER 122, 258–259; D2 310–311; D3 349–350 | `rounded-full` pill buttons everywhere | One button shape with a small radius (4–6px) that matches the cards' corner. Save `full` for something that really is round. |
| 17 | FR 9–20 | Every ring card has a small grey `title` with a `meta` in mono on the right (window-chrome costume) | Owner already flagged the dot. Now go further: show the title only where it names a real file, and set it in the text face. |
| 18 | FR 56 ▲, 168/173 ❯, 172 ✓; D2 203, D3 221/287 ⭐; D3 174/195 → ✓ ✗ | Unicode glyphs and emoji standing in for icons | AoC star as an authored SVG in AoC yellow (#ffff66), check and cross as SVG. A prompt glyph inside a real terminal transcript is fine. |
| 19 | FR 157–159 | Green status dot, "All goals solved" | Plain text in the Agda colour scheme, which is what Emacs actually shows. No dot. |
| 20 | FR 183–188 | Journal card made of skeleton placeholder bars | Real text from an actual entry, or drop the card. |
| 21 | FR 48–70 | Sparkline + "30k+" + ▲: a hero metric in a card | A real artefact, e.g. a parcel-state diagram or a slice of the real event log (anonymised). |
| 22 | FR 108, 201 | Zero-offset coloured `shadow` halos (Kafka dots, grass block) | Flat dots, and a normal offset shadow under the block. |
| 23 | FR 22–28, FW 308, D2/D3 inline `text-sky-300`/`violet-300` | Four ad-hoc Tailwind accents (sky, violet, amber, emerald) used in both code and UI | One syntax theme defined as tokens (CSS variables), and one UI accent. Code colours never leak into headings (the violet "wheel" in D2). |
| 24 | FW 356 | `border-l-2 border-sky-400` side bar on active formula lines | Tint the whole line, or mark the line number in the gutter. |
| 25 | ER 13, D2/D3 | `#04060b` blue-tinted near-black | A deliberate ground. Either true `#000` (cinematic, OLED) or a named dark with a reason (see Positive moves). |
| 26 | ER 68, 132, 254 | Display sizes at 13–22vw / 11–12rem with `tracking-tighter` | Use `clamp()` with a 6rem cap and tracking no tighter than -0.04em. Big type comes from weight and width, not scale. |
| 27 | ER 142 | "Backend engineer by day. Glyph collector, spreadsheet abuser and MMO tourist by night." | One concrete sentence, e.g. "Backend engineer at NetSuite. Off the clock I solve Advent of Code in Excel and APL." |
| 28 | ER 197–199, `fragments.ts` games | TODO copy and placeholder years | Real addon and datapack names, versions and screenshots before shipping. |

Also checked:
- **APL overflow (ER 90).** At 6.5vw the line is about 21 glyphs × 0.6em, roughly 82vw plus 32px of padding. That fits at 375px but has no margin.
  Use `font-size: min(6.5vw, 4.5rem)` with `max-width: 100%` and `overflow-x: auto` as a fallback. A long formula would need `cqi` units.
- **Film grain (CSS 22–25) and the 3D ring.** These are authored choices, not template defaults. Keep them; they are the "one bold thing".

## Typography recommendation

The constraints are: no italic-accent serif, nothing on the reflex lists, Czech diacritics (Tomáš) in `latin-ext`, and APL
glyphs. Every package below was checked with `npm view` on 2026-12-19, and the variable packages ship `latin-ext`.

Keep **JuliaMono** (`@fontsource/juliamono` 5.2.2, family `"JuliaMono"`) for code only. It has full APL/Unicode math coverage,
which JetBrains Mono and Fira Code lack, and it isn't on any list. Use it only inside `<pre>`, `<code>` and formula views, never for meta labels.

### A. Recommended: Archivo, one family with a width axis
- Package: `@fontsource-variable/archivo` 5.3.1. Import `@fontsource-variable/archivo/wdth.css` to get width 62–125% and weight 100–900.
- `font-family: "Archivo Variable", system-ui, sans-serif;`
- **Display:** `font-stretch: 118%; font-weight: 780; letter-spacing: -0.02em;`. Wide, heavy and planted.
- **Text:** `font-stretch: 100%; font-weight: 400;`. A sober grotesque that reads well at 16–18px on dark.
- **Small labels:** `font-stretch: 88%; font-weight: 500;` in sentence case. Narrow width separates them, not caps.
- **Why it fits:**
  - Omnibus-Type built Archivo for both print and screen, from 19th-century American grotesques.
  - The width axis gives a strong display voice without a second family. That is the hierarchy-through-weight-and-width move both skill sources ask for.
  - Wide heavy caps have the same "game key-art title" energy as battle.net tiles, so the WoW and Minecraft section gets character for free.
  - It is not on any tell list.

### B. Game-forward: Big Shoulders + Hanken Grotesk
- Display: `@fontsource-variable/big-shoulders` 5.3.1 (`opsz.css`), family `"Big Shoulders Variable"`. It is a condensed
  face drawn for Chicago's civic signage, and its optical-size axis runs from text to poster.
- Text: `@fontsource-variable/hanken-grotesk` 5.3.1, family `"Hanken Grotesk Variable"`.
- **Why it fits:** tall condensed headlines suit the battle.net-style tiles and long names like "WoW Forever".
- **Risk:** it can tip into sports or poster territory if it is used for everything, so keep it to headlines.

### C. Reading-forward: Schibsted Grotesk + Literata
- Display/UI: `@fontsource-variable/schibsted-grotesk` 5.3.1, family `"Schibsted Grotesk Variable"`. It is the
  in-house grotesk of a Nordic news publisher: editorial, not trendy.
- Long-form text: `@fontsource-variable/literata` 5.3.1 (`opsz.css`), family `"Literata Variable"`. It is an upright
  book serif with an optical-size axis.
- **Why it fits:** the AoC write-ups are long reads, and a real text serif in roman (never italic) makes them feel like an essay, not a landing page.
- **Risk:** it is two families, so the roles must stay strict (serif = prose only).

Avoid Bricolage Grotesque. It isn't on the published lists, but it has been everywhere since 2024; this is a judgement
call, not a sourced rule.

Use the font names exactly as written below, in `editorial.css`:

```css
@import "@fontsource-variable/archivo/wdth.css";
@import "@fontsource/juliamono/400.css";
.editorial { font-family: "Archivo Variable", system-ui, sans-serif; }
.font-display { font-stretch: 118%; font-weight: 780; letter-spacing: -0.02em; }
.font-code { font-family: "JuliaMono", ui-monospace, monospace; }
```

## Positive moves

These are specific to this site. Each one replaces a default with something only this owner could have made.

1. **One signature, everything else quiet.** The APL scroll chapter and the formula walkthrough are the memorable things.
   Remove the glows, per-section reveals and card hovers so they stand out.
2. **Real artefacts instead of illustrations.**
   - Show in-game screenshots of the actual WoW addon and a Minecraft world running the datapack, in battle.net-style
     tiles: full-bleed key art, the title set in the display face on a bottom scrim, and a hover that scales the image by about 3%.
   - Render real cells from the actual `.xlsx` instead of invented numbers.
3. **Employer logos, done properly.** Use single-colour (white at about 70%) SVG wordmarks of InQool and NetSuite,
   following their brand guidelines and at the height of the text, placed in a left-aligned timeline: InQool (Balíkovna, ZSD), then NetSuite
   (project and resource management for N customer companies). Logos replace the hero-metric cards.
4. **Colour from the owner's world, not from Tailwind.**
   - Pick one accent with a reason, e.g. Advent of Code's own star yellow `#ffff66` and green `#009900` on the AoC pages,
     or WoW's legendary orange `#ff8000` for the games section.
   - Write the palette as 4–6 named hex tokens, and use one hue for each surface.
5. **Left-aligned, asymmetric grid.** Hang headlines on a strong left edge with prose in a narrower column offset to the
   right, and stop centring every block.
6. **Syntax highlighting as a designed theme.** Use Shiki with a custom theme built from the palette tokens: 2–3 hues,
   comments in a dimmed text colour. Use the same theme for Excel, Agda, APL, Lua and mcfunction so the code blocks look related.
7. **Style the browser surfaces.** Set `::selection` in the accent, add a thin dark scrollbar, a 2px accent `:focus-visible`
   ring with offset, `text-underline-offset: 0.2em` on links, and `font-variant-numeric: tabular-nums` in tables and counters.
8. **AoC as a section, not a link.** Add a year grid of solved days (one cell per day, a filled star where solved, in
   AoC colours). Each cell opens that day's write-up. It is data the owner owns and it doubles as navigation.
9. **Copy that is checkably true.** Use addon download counts, the year of each datapack, numbers of stars per year,
   and the number of NetSuite customers. Replace every TODO and every invented metric before shipping.
10. **The mirror test.** Before shipping a section, ask whether someone could guess its look from "dark developer
    portfolio" alone. If yes, change it. Then take one accessory off.
