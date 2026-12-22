// PROTOTYPE. Everything published, grouped by language. A piece with `read` has a walkthrough here; the rest link out.
// TODO(Tomáš): Whitespace, Brainfuck and COBOL are missing because their code isn't in a public repo.
import { WRITEUPS } from "./aoc/writeups";

const GH = "https://github.com/zloutek1";
const AOC = `${GH}/advent-of-code/tree/main`;
const NOTES = "https://blog.zloutek1.com/Main-Notes";

export type Piece = { title: string; from: string; href: string; go: "Code" | "Note"; read?: string };
export type Language = { id: string; name: string; about?: string; pieces: Piece[]; room?: "excel" };

const aoc = (year: number, day: number, title: string, folder: string): Piece => {
  const id = `${year}-${String(day).padStart(2, "0")}`;
  return { title, from: `Advent of Code ${year}, day ${day}`, href: `${AOC}/${year}/${folder}`, go: "Code", read: id in WRITEUPS ? id : undefined };
};
const repo = (name: string, title: string): Piece => ({ title, from: "Project", href: `${GH}/${name}`, go: "Code" });
const note = (slug: string, title: string): Piece => ({ title, from: "From my notes", href: `${NOTES}/${slug}`, go: "Note" });
const apl = (day: number, title: string) => aoc(2022, day, title, `day${day}`);

export const LANGUAGES: Language[] = [
  { id: "java", name: "Java", about: "The one I use at work, usually with Spring Boot.", pieces: [
    note("The-Dangers-of-@Transactional-in-Spring-Boot", "The dangers of @Transactional"),
    note("Custom-Entity-Builders-in-Spring-Boot-Tests", "Custom entity builders for tests"),
    note("Validating-DTO-Encapsulation-with-ArchUnit", "Keeping DTOs in their place with ArchUnit"),
    repo("historical-timeline", "Timelines for history teachers"),
    aoc(2021, 5, "Crossing lines", "05-java"),
  ] },
  { id: "apl", name: "APL", about: "One symbol does the work of a loop. I spent a whole December in it.", pieces: [
    apl(1, "Heaviest group"), apl(2, "Rock, paper, scissors"), apl(3, "The letter both halves share"), apl(4, "Ranges that overlap"),
    apl(5, "Move crates between stacks"), apl(6, "First run of different letters"), apl(7, "Which folder to delete"), apl(8, "Trees you can see"), apl(9, "A rope that follows its head"),
    apl(10, "A tiny CPU that draws letters"), apl(11, "Monkeys throwing numbers"),
    repo("problems_tryapl", "The TryAPL practice problems"),
  ] },
  { id: "excel", name: "Excel", about: "Yes, it counts. Formulas can define functions and call them, so I treat it as a language.", pieces: [], room: "excel" },
  { id: "python", name: "Python", about: "What I reach for when I just want the answer.", pieces: [
    aoc(2024, 5, "Put the pages in order", "05"),
    repo("MasarykBOT", "A Discord bot for my faculty"),
    repo("automata", "Finite automata and grammars"),
    repo("pseudocode", "A parser for pseudocode"),
    aoc(2024, 4, "Word search for XMAS", "04"), aoc(2024, 6, "Follow a guard around", "06"),
    aoc(2021, 1, "Count the increases", "01-python"), aoc(2021, 22, "Switch cubes on and off", "22-python"),
  ] },
  { id: "typescript", name: "TypeScript", about: "For things that live in a browser, including this page.", pieces: [
    repo("portfolio", "This website"),
    repo("screeps", "A colony for Screeps, a game you play by writing code"),
    repo("inqool-github-finder", "GitHub profile search, made for a job interview"),
    aoc(2021, 3, "Most common bits", "03-typescript"),
  ] },
  { id: "nix", name: "Nix", about: "It describes my computers, so I can rebuild them from a file.", pieces: [
    repo("nixos", "The configuration for my machines"),
    note("Switching-from-Arch-Linux-to-NixOS", "Switching from Arch Linux to NixOS"),
    note("Fixing-Nvidia-issues-on-NixOS", "Fixing Nvidia issues on NixOS"),
  ] },
  { id: "csharp", name: "C#", about: "One web app and one cave of octopuses.", pieces: [repo("BookReservationSystem", "A book reservation system"), aoc(2021, 11, "Flashing octopuses", "11-csharp")] },
  { id: "agda", name: "Agda", pieces: [aoc(2021, 13, "Folding paper", "13-agda")] },
  { id: "minecraft", name: "Minecraft", pieces: [aoc(2021, 9, "Lowest points on a map", "09-minecraft")] },
  { id: "bash", name: "Bash", pieces: [aoc(2021, 18, "Snailfish sums", "18-bash")] },
  { id: "haskell", name: "Haskell", pieces: [aoc(2021, 2, "Steer a submarine", "02-haskell")] },
  { id: "rust", name: "Rust", pieces: [aoc(2021, 6, "Multiplying fish", "06-rust")] },
  { id: "go", name: "Go", pieces: [aoc(2021, 20, "Sharpen an image", "20-go")] },
  { id: "c", name: "C", pieces: [aoc(2021, 4, "Bingo", "04-C")] },
  { id: "cpp", name: "C++", pieces: [aoc(2021, 8, "Scrambled display", "08-cpp")] },
  { id: "ocaml", name: "OCaml", pieces: [aoc(2021, 7, "Crabs in a line", "07-ocaml")] },
  { id: "clojure", name: "Clojure", pieces: [aoc(2021, 14, "A growing polymer", "14-lisp")] },
  { id: "julia", name: "Julia", pieces: [aoc(2021, 12, "Paths through caves", "12-julia")] },
  { id: "lua", name: "Lua", pieces: [aoc(2021, 15, "Safest path", "15-lua")] },
  { id: "dart", name: "Dart", pieces: [aoc(2021, 16, "Packets inside packets", "16-dart")] },
  { id: "swift", name: "Swift", pieces: [aoc(2021, 17, "Trick shots", "17-swift")] },
  { id: "pascal", name: "Pascal", pieces: [aoc(2021, 10, "Unbalanced brackets", "10-pascal")] },
  { id: "perl", name: "Perl", pieces: [aoc(2021, 25, "Sea cucumbers in traffic", "25-perl")] },
  { id: "paper", name: "Paper", pieces: [aoc(2021, 23, "Move the amphipods home", "23-python")] },
];
