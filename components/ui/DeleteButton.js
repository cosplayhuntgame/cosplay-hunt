import { Trash2 } from "lucide-react";

// Red trash bin that deletes the item next to it. `label` is read out by screen
// readers, and shown when hovering.
export function DeleteButton({ label, ...buttonProps }) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-sm text-red-500 transition-colors hover:text-red-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-flare/50 disabled:opacity-40"
      {...buttonProps}
    >
      <Trash2 size={20} strokeWidth={2.25} aria-hidden="true" />
    </button>
  );
}
