// PROTOTYPE. Where you are inside a room lives in the URL, e.g. ?room=excel&sheet=2023.
import { useEffect, useState } from "react";

const CHANGED = "rooms:query";
const params = () => new URLSearchParams(window.location.search);

export function useQuery(room: string, key: string): string | null {
  const [value, setValue] = useState(() => params().get(key));
  useEffect(() => {
    // once the URL points at another room, keep the old value: this room is still on screen while the curtain closes
    const sync = () => { if (params().get("room") === room) setValue(params().get(key)); };
    window.addEventListener("popstate", sync);
    window.addEventListener(CHANGED, sync);
    return () => { window.removeEventListener("popstate", sync); window.removeEventListener(CHANGED, sync); };
  }, [room, key]);
  return value;
}

export const hrefTo = (room: string, rest: Record<string, string> = {}) => `?${new URLSearchParams({ room, ...rest })}`;

/** Click handler for links that stay inside the current room. */
export function stay(e: React.MouseEvent<HTMLAnchorElement>) {
  if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
  e.preventDefault();
  window.history.pushState(null, "", e.currentTarget.getAttribute("href"));
  window.dispatchEvent(new Event(CHANGED));
}
