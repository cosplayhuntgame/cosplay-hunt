"use client";

import { useId } from "react";
import { LoadingDots } from "@/components/ui/LoadingDots";
import { CenteredModal } from "@/components/modals/CenteredModal";

export default function ConfirmationModal({
    isOpen = true,
    onClose,
    onConfirm,
    title = "Are you sure?",
    description,
    itemName,
    confirmLabel = "Confirm",
    loadingLabel = "Processing",
    cancelLabel = "Cancel",
    isLoading = false,
    error = null,
    labelledBy,
}) {
    const generatedId = useId();
    const headingId = labelledBy || generatedId;

    if (!isOpen) {
        return null;
    }

    return (
        <CenteredModal
            labelledBy={headingId}
            onClose={onClose}
        >
            <div className="pt-1 text-center">

                <h3
                    id={headingId}
                    className="font-display text-2xl font-bold mb-3 text-parchment pr-8"
                >
                    {title}
                </h3>

                {(description || itemName) && (
                    <p className="font-body text-sm text-parchment/70 mb-5">
                        {description || (
                            <>
                                Are you sure you want to delete{" "}
                                {itemName && <b className="text-parchment">{itemName}</b>}? This
                                action cannot be undone.
                            </>
                        )}
                    </p>
                )}

                {error && (
                    <p className="text-sm text-flare mb-4 font-body">{error}</p>
                )}

                <div className="flex items-center justify-center gap-3 pb-1 pt-2">
                    <button
                        type="button"
                        className="btn-secondary"
                        onClick={onClose}
                        disabled={isLoading}
                    >
                        {cancelLabel}
                    </button>

                    <button
                        type="button"
                        className="btn-primary"
                        onClick={onConfirm}
                        disabled={isLoading}
                    >
                        {isLoading ? <>{loadingLabel}<LoadingDots /></> : confirmLabel}
                    </button>
                </div>
            </div>
        </CenteredModal>
    );
}