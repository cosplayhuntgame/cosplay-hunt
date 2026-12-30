"use client";

import { useEffect } from "react";
import { X } from "lucide-react";

/**
 * Every modal uses this one, so they all open in the same place: at the top of the
 * screen. That way, the keyboard of a phone doesn't cover the fields and buttons.
 *
 * @param {string} [backdropClassName] Stacking order and darkness of the backdrop
 * @param {string} [panelClassName] Width, border and color of the panel
 * @param {string} [contentClassName] Padding around the content
 */
export function Modal({
  onClose,
  labelledBy,
  backdropClassName = "z-[60] bg-black/70",
  panelClassName = "max-w-md rounded-3xl border border-parchment/10 bg-ink-light",
  contentClassName = "px-6 py-5",
  children,
}) {
  useEffect(() => {
    function onKey(e) {
      if (e.key === "Escape") onClose();
    }
    document.addEventListener("keydown", onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [onClose]);

  return (
    <div
      className={`fixed inset-0 flex items-start justify-center p-3 backdrop-blur-sm sm:px-4 sm:pt-12 ${backdropClassName}`}
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={labelledBy}
        onClick={(e) => e.stopPropagation()}
        className={`relative flex max-h-[86dvh] w-full flex-col overflow-hidden ${panelClassName}`}
      >
        {/* Outside the part that scrolls, so it always stays in view */}
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="absolute right-4 top-4 z-10 flex h-8 w-8 items-center justify-center rounded-full border border-parchment/10 bg-ink text-parchment transition-colors hover:border-parchment/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-flare/50"
        >
          <X size={18} strokeWidth={2.25} />
        </button>
        <div className={`min-h-0 overflow-y-auto ${contentClassName}`}>{children}</div>
      </div>
    </div>
  );
}
