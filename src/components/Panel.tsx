"use client";

import { useEffect, useRef } from "react";
import { ui } from "@/content";

type Props = { title: string; onClose: () => void; children: React.ReactNode; className?: string };

export default function Panel({ title, onClose, children, className = "" }: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  const top = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const d = ref.current;
    if (d && !d.open) d.showModal();
    // Otherwise the browser focuses the button at the end and scrolls past the text.
    top.current?.focus({ preventScroll: true });
    d?.scrollTo(0, 0);
  }, []);

  return (
    <dialog
      ref={ref}
      aria-label={title}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => e.target === ref.current && onClose()}
      className="max-h-dvh w-full max-w-xl overflow-y-auto overscroll-contain p-5"
    >
      <div ref={top} tabIndex={-1} className={`pixel-frame relative outline-none ${className}`}>{children}</div>
      <button
        type="button"
        onClick={onClose}
        className="pixel-frame mx-auto mt-6 mb-2 block bg-amber px-6 py-2 text-lg text-ink hover:bg-paper"
      >
        {ui.back}
      </button>
    </dialog>
  );
}
