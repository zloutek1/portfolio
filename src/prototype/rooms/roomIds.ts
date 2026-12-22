// Every room has its own address, e.g. /excel. Also read by vite.config.ts, which writes a page for each one.
export const ROOM_IDS = ["excel", "languages", "games", "work", "ai"] as const;
export type DoorId = (typeof ROOM_IDS)[number];
