// On/off slider. A real checkbox underneath, so it works in forms and with the keyboard.
export function Toggle({ className = "", ...inputProps }) {
  return (
    <input
      type="checkbox"
      role="switch"
      className={`relative h-6 w-11 shrink-0 cursor-pointer appearance-none rounded-full border border-parchment/30 bg-ink transition-colors before:absolute before:left-[3px] before:top-[3px] before:h-4 before:w-4 before:rounded-full before:bg-parchment/60 before:transition-all before:content-[''] checked:border-flare checked:bg-flare checked:before:translate-x-5 checked:before:bg-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-flare/50 disabled:cursor-default disabled:opacity-50 ${className}`}
      {...inputProps}
    />
  );
}
