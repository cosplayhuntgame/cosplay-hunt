import { LoadingDots } from "@/components/ui/LoadingDots";

/**
 * Text of a button that waits for something. Keeps the button at one size: all texts
 * are in the same place, and the longest one sets the width. Only one is visible.
 *
 * @param {Array<[boolean, string]>} states Pairs of whether to show a loading text, and
 * that text. The first one that is on replaces the normal text (`children`).
 */
export function ButtonLabel({ states, children }) {
    const activeIndex = states.findIndex(([isActive]) => isActive);
    const className = (isShown) => `[grid-area:1/1] ${isShown ? "" : "invisible"}`;

    return (
        <span className="inline-grid justify-items-center">
            <span className={className(activeIndex === -1)}>{children}</span>
            {states.map(([, loadingLabel], index) => (
                <span key={loadingLabel} className={className(activeIndex === index)}>
                    {loadingLabel}<LoadingDots />
                </span>
            ))}
        </span>
    );
}
