// PROTOTYPE. Where you are inside a room lives in the URL, e.g. /excel?sheet=2023.
import { useEffect, useState } from "react";
import { ROOM_IDS, type DoorId } from "./roomIds";

const CHANGED = "rooms:query";
const params = () => new URLSearchParams(window.location.search);

export function useQuery(room: string, key: string): string | null {
  const [value, setValue] = useState(() => params().get(key));
  useEffect(() => {
    // once the URL points at another room, keep the old value: this room is still on screen while the curtain closes
    const sync = () => { if (roomFromUrl() === room) setValue(params().get(key)); };
    window.addEventListener("popstate", sync);
    window.addEventListener(CHANGED, sync);
    return () => { window.removeEventListener("popstate", sync); window.removeEventListener(CHANGED, sync); };
  }, [room, key]);
  return value;
}

/** The wall of doors. */
export const HOME = import.meta.env.BASE_URL;

export function hrefTo(room: string, rest: Record<string, string> = {}): string {
  const query = new URLSearchParams(rest).toString();
  return HOME + room + (query && `?${query}`);
}

const isDoor = (v: string): v is DoorId => (ROOM_IDS as readonly string[]).includes(v);

export function roomFromUrl(): DoorId | "home" {
  const id = window.location.pathname.slice(HOME.length).replace(/\/$/, "");
  return isDoor(id) ? id : "home";
}

/** Links from before rooms had their own address, like /?room=excel&sheet=2023, move to the new one. */
export function upgradeOldLink(): void {
  const { room, ...rest } = Object.fromEntries(params());
  if (room === undefined) return;
  window.history.replaceState(null, "", isDoor(room) ? hrefTo(room, rest) : HOME);
}

/** Click handler for links that stay inside the current room. */
export function stay(e: React.MouseEvent<HTMLAnchorElement>) {
  if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
  e.preventDefault();
  window.history.pushState(null, "", e.currentTarget.getAttribute("href"));
  window.dispatchEvent(new Event(CHANGED));
}
