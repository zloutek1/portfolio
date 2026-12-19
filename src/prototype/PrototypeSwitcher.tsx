// PROTOTYPE — throwaway. Floating variant switcher, dev builds only.
import React, { useEffect } from "react";

export function useVariant(keys: string[]): [string, (k: string) => void] {
  const [v, setV] = React.useState(() => {
    const p = new URLSearchParams(window.location.search).get("variant");
    return p && keys.includes(p) ? p : keys[0];
  });
  const set = (k: string) => {
    const url = new URL(window.location.href);
    url.searchParams.set("variant", k);
    window.history.replaceState(null, "", url);
    setV(k);
  };
  return [v, set];
}

export function PrototypeSwitcher({
  variants,
  current,
  onChange,
}: {
  variants: { key: string; name: string }[];
  current: string;
  onChange: (k: string) => void;
}): React.JSX.Element | null {
  const idx = variants.findIndex((v) => v.key === current);
  const go = (d: number) => onChange(variants[(idx + d + variants.length) % variants.length].key);

  useEffect(() => {
    const h = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      if (t.closest("input, textarea, [contenteditable]")) return;
      if (e.key === "ArrowLeft") go(-1);
      if (e.key === "ArrowRight") go(1);
    };
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  });

  if (!import.meta.env.DEV) return null;
  return (
    <div className="fixed bottom-4 left-1/2 z-[100] flex -translate-x-1/2 items-center gap-1 rounded-full bg-white px-2 py-1 font-sans text-sm text-black shadow-[0_4px_24px_rgba(0,0,0,0.5)] ring-2 ring-pink-500">
      <button onClick={() => go(-1)} className="rounded-full px-3 py-1 hover:bg-black/10" aria-label="previous variant">←</button>
      <span className="min-w-[11rem] text-center font-semibold">
        {current} · {variants[idx]?.name}
      </span>
      <button onClick={() => go(1)} className="rounded-full px-3 py-1 hover:bg-black/10" aria-label="next variant">→</button>
    </div>
  );
}
