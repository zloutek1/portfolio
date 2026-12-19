// PROTOTYPE — throwaway. Content for the editorial direction.
// Anything marked TODO is placeholder copy for Tomáš to replace.

export type FragmentKind = "code" | "stat" | "game" | "note";
export type Fragment = { kind: FragmentKind; label: string; body: string; hue: number };

// Cards on the 3D ring
export const ringFragments: Fragment[] = [
  { kind: "code", label: "APL · primes", body: "{(2=+⌿0=⍵∘.|⍵)/⍵}⍳100", hue: 210 },
  { kind: "stat", label: "Balíkovna", body: "30k+ parcels / month", hue: 30 },
  { kind: "code", label: "Agda", body: "cong suc (+-identityʳ n)", hue: 280 },
  { kind: "game", label: "WoW Forever", body: "addons", hue: 45 },
  { kind: "code", label: "Excel · AoC", body: "=LET(s, MAP(…), MAX(s))", hue: 140 },
  { kind: "note", label: "AI journal", body: "skills I wrote", hue: 330 },
  { kind: "stat", label: "NixOS", body: "one config, every machine", hue: 190 },
  { kind: "game", label: "Minecraft", body: "datapacks", hue: 100 },
  { kind: "stat", label: "NetSuite", body: "projects & resources", hue: 0 },
  { kind: "code", label: "Kafka", body: "parcel.state.changed", hue: 20 },
];

// The APL glyph breakdown chapter
export const aplTokens: { t: string; step: number | null }[] = [
  { t: "{(", step: null },
  { t: "2=", step: 4 },
  { t: "+⌿", step: 3 },
  { t: "0=", step: 2 },
  { t: "⍵∘.|⍵", step: 1 },
  { t: ")", step: null },
  { t: "/⍵", step: 5 },
  { t: "}", step: null },
  { t: "⍳100", step: 0 },
];

export const aplSteps = [
  { what: "Count from 1 to 100.", result: "1 2 3 4 5 6 7 8 9 10 … 100" },
  { what: "Every number mod every number: a 100 × 100 table.", result: "0 1 1 1 1 … / 0 0 2 2 2 … / …" },
  { what: "Mark where it's zero: those pairs divide.", result: "1 1 1 1 … / 0 1 0 1 … / …" },
  { what: "Sum each column: how many divisors each number has.", result: "1 2 2 3 2 4 2 4 3 4 …" },
  { what: "Primes have exactly two.", result: "0 1 1 0 1 0 1 0 0 0 …" },
  { what: "Keep only those.", result: "2 3 5 7 11 13 17 19 … 97" },
];

export const excelFormula = `=LET(
  elves, TEXTSPLIT(A1, , CHAR(10)&CHAR(10)),
  sums,  MAP(elves, LAMBDA(e,
           SUM(--TEXTSPLIT(e, , CHAR(10))))),
  MAX(sums))`; // TODO: replace with a real AoC formula of yours

export const agdaProof = `+-identityʳ : ∀ (n : ℕ) → n + zero ≡ n
+-identityʳ zero    = refl
+-identityʳ (suc n) = cong suc (+-identityʳ n)`;

export const workStats = [
  { big: "30k+", small: "parcels a month through the Balíkovna backend", where: "InQool" },
  { big: "e‑sign", small: "qualified electronic signatures on construction diaries", where: "InQool" },
  { big: "ERP", small: "projects, resources and time across the company", where: "ZSD · NetSuite" },
];

export const games = [
  { name: "WoW Forever", what: "Addons: TODO, what they do", year: "TODO" },
  { name: "Minecraft", what: "Datapacks: TODO, what they do", year: "TODO" },
];

export const journal = [
  { date: "2026‑12", title: "Redesigning my portfolio with Claude, from 'generic' to this" },
  { date: "TODO", title: "Skills I wrote, and the ones that didn't survive" },
  { date: "TODO", title: "What I learned writing prompts like specs" },
];

export const index = [
  { name: "Balíkovna backend", tags: ["Java", "Kafka", "Spring"], year: "2023" },
  { name: "Electronic construction diary", tags: ["Multi-tenant", "LDAP", "e-sign"], year: "2024" },
  { name: "NixOS configuration", tags: ["Nix", "Hyprland"], year: "2025" },
  { name: "Advent of Code in Excel", tags: ["LAMBDA", "LET"], year: "TODO" },
  { name: "APL & Agda notebooks", tags: ["Esoteric"], year: "TODO" },
  { name: "WoW Forever addons", tags: ["Lua"], year: "TODO" },
  { name: "Minecraft datapacks", tags: ["mcfunction"], year: "TODO" },
];
