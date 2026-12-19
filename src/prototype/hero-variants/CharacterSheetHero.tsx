// PROTOTYPE — throwaway. Hero variant "Character sheet" (MMO-inspired, original art).
// Numbers marked TODO are placeholders, not real facts.
import React, { useState } from "react";

type Rarity = "common" | "rare" | "epic" | "legendary";
type Item = { slot: string; name: string; rarity: Rarity; lore: string; stats: string[] };

const rarityColor: Record<Rarity, string> = {
  common: "#d4d4d4",
  rare: "#4f9cff",
  epic: "#b36bff",
  legendary: "#ff9b3d",
};

const equipment: Item[] = [
  { slot: "Main hand", name: "Java of the Long Service", rarity: "legendary", lore: "Forged at InQool, tempered at NetSuite.", stats: ["+40 Backend", "+25 Spring Boot", "Equip: never NullPointer (sometimes)"] },
  { slot: "Off hand", name: "Kafka Stream Buckler", rarity: "epic", lore: "Absorbs 30k parcels a month.", stats: ["+30 Event-driven", "+15 Throughput"] },
  { slot: "Head", name: "Crown of Nix Reproducibility", rarity: "epic", lore: "Same system, every reboot.", stats: ["+20 Determinism", "+10 Hyprland"] },
  { slot: "Chest", name: "Postgres Plate", rarity: "rare", lore: "Heavy, reliable, ACID-resistant.", stats: ["+18 Data integrity"] },
  { slot: "Ring", name: "Ring of APL ⍴⍳⌽", rarity: "legendary", lore: "One line. No one can read it. Not even you.", stats: ["+50 Terseness", "-30 Readability"] },
  { slot: "Ring", name: "Band of Agda Proofs", rarity: "epic", lore: "Your types are also your tests.", stats: ["+35 Correctness"] },
  { slot: "Trinket", name: "Excel LAMBDA Talisman", rarity: "rare", lore: "Solved Advent of Code in a spreadsheet.", stats: ["Use: LET it be"] },
  { slot: "Trinket", name: "Claude Familiar", rarity: "epic", lore: "Summoned companion. Writes skills, drafts plans.", stats: ["+∞ Experiments"] },
];

const talents = [
  { name: "Backend Arts", points: 5, max: 5 },
  { name: "Esoteric Tongues", points: 4, max: 5 },
  { name: "Spreadsheet Sorcery", points: 3, max: 5 },
  { name: "AI Tinkering", points: 4, max: 5 },
  { name: "Game Modding", points: 3, max: 5 },
];

const tabs = {
  quests: [
    { name: "Deliver the Parcels", where: "Balíkovna · InQool", done: true },
    { name: "Diary of the Builders", where: "Electronic Construction Diary · InQool", done: true },
    { name: "The Resource Ledger", where: "ZSD ERP · InQool", done: true },
    { name: "Projects of the Suite", where: "Project management · NetSuite", done: false },
    { name: "Rice the Desktop", where: "NixOS config · personal", done: true },
  ],
  achievements: [
    { name: "Star Collector", desc: "Advent of Code stars: TODO" },
    { name: "Why Would You", desc: "Solved an AoC day in pure Excel" },
    { name: "Proof Positive", desc: "Wrote a working proof in Agda" },
    { name: "Addon Author", desc: "Shipped a WoW addon" },
    { name: "Block Wizard", desc: "Built a Minecraft datapack" },
  ],
  guild: [
    { name: "Oracle NetSuite", when: "2025 – now", rank: "Engineer" },
    { name: "InQool", when: "2022 – 2025", rank: "Backend Developer" },
    { name: "InQool", when: "2021 – 2022", rank: "Intern" },
  ],
};

function Frame({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <div
      className={`relative rounded-md border border-amber-700/60 bg-gradient-to-b from-stone-900/95 to-stone-950/95 shadow-[inset_0_0_0_1px_rgba(0,0,0,0.8),inset_0_0_24px_rgba(0,0,0,0.6)] ${className}`}
    >
      {/* corner studs */}
      {["top-1 left-1", "top-1 right-1", "bottom-1 left-1", "bottom-1 right-1"].map((p) => (
        <span key={p} className={`absolute ${p} h-1.5 w-1.5 rotate-45 bg-amber-500/70`} />
      ))}
      {children}
    </div>
  );
}

function Tooltip({ item }: { item: Item }) {
  return (
    <div className="w-64 rounded border border-stone-500/60 bg-stone-950/95 p-3 text-left text-xs shadow-2xl">
      <div className="text-sm font-bold" style={{ color: rarityColor[item.rarity] }}>{item.name}</div>
      <div className="text-stone-400">{item.slot}</div>
      {item.stats.map((s) => (
        <div key={s} className={s.startsWith("Use") || s.startsWith("Equip") ? "text-green-400" : "text-white"}>{s}</div>
      ))}
      <div className="mt-2 italic text-amber-200/80">"{item.lore}"</div>
    </div>
  );
}

function Slot({ item, onPick, selected }: { item: Item; onPick: () => void; selected: boolean }) {
  const [hover, setHover] = useState(false);
  return (
    <div className="relative" onMouseEnter={() => setHover(true)} onMouseLeave={() => setHover(false)}>
      <button
        onClick={onPick}
        className="flex h-14 w-14 items-center justify-center rounded border-2 bg-stone-800 font-mono text-lg font-bold transition-transform hover:scale-105 sm:h-16 sm:w-16"
        style={{ borderColor: rarityColor[item.rarity], boxShadow: selected ? `0 0 16px ${rarityColor[item.rarity]}` : undefined, color: rarityColor[item.rarity] }}
        aria-label={item.name}
      >
        {item.name.split(" ").filter((w) => /^[A-Z]/.test(w))[0]?.slice(0, 2) ?? "?"}
      </button>
      {/* desktop hover tooltip */}
      {hover && (
        <div className="pointer-events-none absolute left-full top-0 z-30 ml-2 hidden md:block">
          <Tooltip item={item} />
        </div>
      )}
    </div>
  );
}

export function CharacterSheetHero(): React.JSX.Element {
  const [picked, setPicked] = useState<Item | null>(null);
  const [tab, setTab] = useState<keyof typeof tabs>("quests");

  return (
    <section
      className="relative min-h-screen overflow-hidden bg-[radial-gradient(ellipse_at_top,#2a1f14,#0a0806_70%)] px-3 pb-16 pt-24 font-serif text-stone-200 sm:px-6"
    >
      <div className="mx-auto max-w-6xl">
        {/* Nameplate */}
        <Frame className="mb-4 flex items-center gap-4 p-4">
          <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full border-2 border-amber-500 bg-[conic-gradient(from_45deg,#7c2d12,#b45309,#7c2d12,#451a03,#7c2d12)] font-bold text-amber-100 shadow-[0_0_20px_rgba(245,158,11,0.4)] sm:h-20 sm:w-20">
            <span className="text-2xl sm:text-3xl">TL</span>
          </div>
          <div className="min-w-0">
            <h1 className="truncate text-2xl font-bold text-amber-300 sm:text-4xl">Tomáš Ljutenko</h1>
            <div className="text-sm text-stone-300 sm:text-base">
              Level <span className="text-white">27</span>{/* TODO real number */} Backend Engineer
              <span className="ml-2 text-green-400">&lt;Oracle NetSuite&gt;</span>
            </div>
          </div>
        </Frame>

        <div className="grid gap-4 md:grid-cols-[auto_1fr_auto]">
          {/* Equipment */}
          <Frame className="p-4">
            <h2 className="mb-3 text-xs uppercase tracking-widest text-amber-400">Equipment</h2>
            <div className="grid grid-cols-4 gap-2 md:grid-cols-2">
              {equipment.map((it) => (
                <Slot key={it.name} item={it} selected={picked === it} onPick={() => setPicked(picked === it ? null : it)} />
              ))}
            </div>
          </Frame>

          {/* Log */}
          <Frame className="flex min-h-[320px] flex-col p-4">
            <div className="mb-3 flex gap-1 border-b border-amber-800/50">
              {(Object.keys(tabs) as (keyof typeof tabs)[]).map((t) => (
                <button
                  key={t}
                  onClick={() => setTab(t)}
                  className={`rounded-t px-3 py-1.5 text-xs uppercase tracking-wider sm:text-sm ${tab === t ? "bg-amber-900/60 text-amber-200" : "text-stone-400 hover:text-stone-200"}`}
                >
                  {t === "quests" ? "Quest log" : t === "achievements" ? "Achievements" : "Guild history"}
                </button>
              ))}
            </div>
            <ul className="space-y-2 text-sm">
              {tab === "quests" && tabs.quests.map((q) => (
                <li key={q.name} className="flex items-start gap-2">
                  <span className={q.done ? "text-yellow-400" : "text-stone-500"}>{q.done ? "✔" : "!"}</span>
                  <div>
                    <div className="font-semibold text-yellow-200">{q.name}</div>
                    <div className="text-xs text-stone-400">{q.where}</div>
                  </div>
                </li>
              ))}
              {tab === "achievements" && tabs.achievements.map((a) => (
                <li key={a.name} className="flex items-center gap-3 rounded border border-stone-700 bg-stone-900/60 p-2">
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-amber-700/50 text-amber-200">★</span>
                  <div>
                    <div className="font-semibold">{a.name}</div>
                    <div className="text-xs text-stone-400">{a.desc}</div>
                  </div>
                </li>
              ))}
              {tab === "guild" && tabs.guild.map((g) => (
                <li key={g.when} className="flex justify-between border-b border-stone-800 pb-1">
                  <span className="text-green-400">&lt;{g.name}&gt; <span className="text-stone-300">{g.rank}</span></span>
                  <span className="text-xs text-stone-500">{g.when}</span>
                </li>
              ))}
            </ul>
          </Frame>

          {/* Talents */}
          <Frame className="p-4 md:w-60">
            <h2 className="mb-3 text-xs uppercase tracking-widest text-amber-400">Talents</h2>
            <ul className="space-y-3">
              {talents.map((t) => (
                <li key={t.name}>
                  <div className="flex justify-between text-sm"><span>{t.name}</span><span className="text-green-400">{t.points}/{t.max}</span></div>
                  <div className="mt-1 flex gap-1">
                    {Array.from({ length: t.max }).map((_, i) => (
                      <span key={i} className={`h-2 flex-1 rounded-sm ${i < t.points ? "bg-gradient-to-r from-amber-500 to-yellow-300" : "bg-stone-700"}`} />
                    ))}
                  </div>
                </li>
              ))}
            </ul>
          </Frame>
        </div>

        {/* XP bar */}
        <div className="mt-4">
          <div className="relative h-4 overflow-hidden rounded-full border border-stone-600 bg-stone-900">
            <div className="h-full w-[62%] bg-gradient-to-r from-purple-700 to-fuchsia-400" />
            <span className="absolute inset-0 flex items-center justify-center text-[10px] tracking-widest text-white/90">XP · next level: "ship the new portfolio"</span>
          </div>
        </div>
      </div>

      {/* Mobile tap tooltip as bottom sheet */}
      {picked && (
        <div className="fixed inset-x-0 bottom-16 z-40 flex justify-center px-4 md:hidden" onClick={() => setPicked(null)}>
          <Tooltip item={picked} />
        </div>
      )}
    </section>
  );
}
