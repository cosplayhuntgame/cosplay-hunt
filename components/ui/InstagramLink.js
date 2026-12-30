const INSTAGRAM_HANDLE = "cosplay.hunt.game";

/** Link to the Instagram of Cosplay Hunt. The icon has the same color as the text. */
export function InstagramLink({ className = "" }) {
    return (
        <a
            href={`https://www.instagram.com/${INSTAGRAM_HANDLE}`}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Cosplay Hunt on Instagram: @${INSTAGRAM_HANDLE} (opens in a new tab)`}
            className={`inline-flex items-center gap-2.5 py-2.5 text-parchment/70 transition-colors hover:text-flare ${className}`}
        >
            <svg
                viewBox="0 0 24 24"
                className="h-6 w-6 shrink-0"
                fill="none"
                stroke="currentColor"
                strokeWidth={2}
                aria-hidden="true"
            >
                <rect x="2" y="2" width="20" height="20" rx="5.5" />
                <circle cx="12" cy="12" r="4.5" />
                <circle cx="17.5" cy="6.5" r="1.25" fill="currentColor" stroke="none" />
            </svg>
            <span>@{INSTAGRAM_HANDLE}</span>
        </a>
    );
}
