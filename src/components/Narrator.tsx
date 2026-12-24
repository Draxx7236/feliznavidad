"use client";

import { useEffect, useState } from "react";
import { ui } from "@/content";

type Props = { lines: string[]; action?: string; onDone: () => void };

/** The text box. Tap once to finish the line, tap again for the next one. */
export default function Narrator({ lines, action, onDone }: Props) {
  const [line, setLine] = useState(0);
  const [shown, setShown] = useState(0);
  const text = lines[line];
  const full = shown >= text.length;
  const isLast = line === lines.length - 1;

  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setShown(text.length);
      return;
    }
    const id = setInterval(() => setShown((n) => (n >= text.length ? n : n + 1)), 34);
    return () => clearInterval(id);
  }, [text]);

  function next() {
    if (!full) setShown(text.length);
    else if (isLast) onDone();
    else {
      setShown(0);
      setLine(line + 1);
    }
  }

  return (
    <button
      type="button"
      onClick={next}
      className="pixel-frame relative block min-h-22 w-full bg-night px-5 pt-3 pb-8 text-left text-xl leading-snug text-snow [--edge:var(--color-frost)] short:min-h-14 short:pb-3"
    >
      <span className="sr-only" aria-live="polite">{text}</span>
      {/* The hidden remainder keeps the box from changing size as it types. */}
      <span aria-hidden>
        {text.slice(0, shown)}
        <span className="invisible">{text.slice(shown)}</span>
      </span>
      {full && (
        <span className="nudge absolute right-4 bottom-2 text-base text-amber">
          {isLast && action ? action : isLast ? ui.close : ui.next}
        </span>
      )}
    </button>
  );
}
