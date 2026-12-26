"use client";

import { useState } from "react";
import ConfirmationModal from "@/components/modals/ConfirmationModal";
import { removeHunter } from "@/app/actions/player";

export function RemoveHunterModal({ hunter, onClose, onRemoved }) {
    const [isRemoving, setIsRemoving] = useState(false);
    const [error, setError] = useState(null);

    const handleRemove = async () => {
        setIsRemoving(true);
        setError(null);

        try {
            const result = await removeHunter(hunter.app_uid);

            if (result?.ok === false) {
                setError(result.error);
                return;
            }

            onRemoved(hunter.app_uid);
        } catch (err) {
            console.error("[RemoveHunterModal] Could not remove the hunter:", err);
            setError("Could not remove this Hunter. Please try again.");
        } finally {
            setIsRemoving(false);
        }
    };

    return (
        <ConfirmationModal
            onClose={() => {
                if (!isRemoving) onClose();
            }}
            onConfirm={handleRemove}
            title="Remove Hunter?"
            description={
                <>
                    This permanently deletes the profile and photo of{" "}
                    <b className="text-parchment">{hunter.name}</b>, and every capture they were
                    involved in. This action cannot be undone.
                </>
            }
            confirmLabel="Yes, remove"
            loadingLabel="Removing"
            isLoading={isRemoving}
            error={error}
            variant="danger"
        />
    );
}
