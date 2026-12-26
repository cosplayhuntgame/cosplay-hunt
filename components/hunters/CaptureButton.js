"use client";

import { Camera, Check } from "lucide-react";
import { LoadingDots } from "@/components/ui/LoadingDots";

export function CaptureButton({
    captured,
    onClick,
    onMouseDown,
    disabled = false,
    loading = false,
    className = "",
    label = "Capture",
    loadingLabel = "Capturing",
    capturedLabel = "Logged",
}) {
    const isCaptured = Boolean(captured);
    const isDisabled = isCaptured || disabled || loading;

    return (
        <button
            type="button"
            onClick={onClick}
            onMouseDown={onMouseDown}
            disabled={isDisabled}
            aria-busy={loading}
            className={`flex w-full items-center justify-center gap-2 rounded-xl py-3 font-body text-[14.5px] font-semibold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-ink-light ${isCaptured
                    ? "cursor-default border border-sage/40 bg-sage/10 text-sage opacity-90"
                    : `cursor-pointer bg-flare text-ink hover:bg-flare-dim active:scale-[0.98] focus-visible:ring-flare/50 disabled:cursor-default ${loading ? "disabled:opacity-80" : "disabled:opacity-45"}`
                } ${className}`}
        >
            {isCaptured ? (
                <>
                    <Check size={17} strokeWidth={2.25} />
                    <span>{capturedLabel}</span>
                </>
            ) : (
                <>
                    <Camera size={17} strokeWidth={2.25} />
                    <span>{loading ? <>{loadingLabel}<LoadingDots /></> : label}</span>
                </>
            )}
        </button>
    );
}
