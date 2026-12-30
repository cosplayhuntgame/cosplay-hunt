import { Toggle } from "@/components/ui/Toggle";

/**
 * Box to hide a Hunter from others, for the forms to join and to edit a profile.
 *
 * @param {boolean} isInvisible
 * @param {Function} onChange Receives whether the Hunter is invisible, not the event
 * @param {React.ReactNode} [children] Shown below the explanation
 */
export function VisibilityField({ isInvisible, onChange, children }) {
    return (
        <div className="rounded-sm border border-parchment/20 bg-ink-light p-4">
            <div className="flex items-center justify-between gap-4">
                <label htmlFor="invisible" className="cursor-pointer font-bold">
                    Hide me from other Hunters
                </label>
                <Toggle
                    id="invisible"
                    name="invisible"
                    aria-describedby="invisible-help"
                    checked={isInvisible}
                    onChange={(e) => onChange(e.target.checked)}
                />
            </div>
            <p id="invisible-help" className="mt-2 text-sm text-parchment/60">
                Turn this on to take a break, or if you only want to hunt others. Nobody will
                see your cosplay or get you as a Target, and you don&rsquo;t need a photo.
            </p>
            {children}
        </div>
    );
}
