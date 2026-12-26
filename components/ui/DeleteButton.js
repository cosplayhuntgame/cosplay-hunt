import { X } from "lucide-react";

// Red cross that deletes the item next to it. `label` is read out by screen readers.
export function DeleteButton({ label, ...buttonProps }) {
  return (
    <button
      type="button"
      aria-label={label}
      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-sm text-red-500 transition hover:text-red-400 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-flare/50 disabled:opacity-40"
      {...buttonProps}
    >
      <X size={24} strokeWidth={3} />
    </button>
  );
}
