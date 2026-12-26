"use client";

import { useState } from "react";
import Link from "next/link";
import { formatNumberDate } from "@/lib/format/formatDateTime";
import { removeConvention } from "@/app/actions/convention";
import { DeleteButton } from "@/components/ui/DeleteButton";
import ConfirmationModal from "@/components/modals/ConfirmationModal";

export default function ConventionList({ conventions, fetching, onConventionDeleted }) {
    const [conventionToDelete, setConventionToDelete] = useState(null);
    const [deleting, setDeleting] = useState(false);
    const [error, setError] = useState("");

    async function handleDeleteConfirm() {
        if (!conventionToDelete) return;

        setDeleting(true);
        setError("");

        try {
            // Call the consolidated server action
            const actionError = await removeConvention(conventionToDelete.id);

            if (actionError) {
                throw new Error("Failed to delete the convention and its related data.");
            }

            // Success flow
            setConventionToDelete(null);
            if (onConventionDeleted) {
                onConventionDeleted();
            }
        } catch (err) {
            console.error("Deletion process failed:", err);
            setError(err.message || "An unexpected error occurred.");
        } finally {
            setDeleting(false);
        }
    }

    return (
        <section>
            <h2 className="mb-4 font-display text-xl font-bold">View existing</h2>
            {fetching && <p className="text-parchment/50">Loading…</p>}
            {!fetching && conventions.length === 0 && (
                <div className="card-shell">
                    <p className="text-sm text-parchment/60">
                        No conventions yet — create your first one.
                    </p>
                </div>
            )}
            <ul className="space-y-3">
                {conventions.map((c) => (
                    <li key={c.id} className="card-shell flex items-center justify-between p-0 overflow-hidden">
                        <Link
                            href={`/admin/conventions/${c.id}`}
                            className="flex-1 p-4 transition-colors hover:text-flare"
                        >
                            <span className="font-bold">{c.name}</span>
                            <span className="ml-2 font-mono text-xs text-parchment/40">
                                {formatNumberDate(c.start_date)} – {formatNumberDate(c.end_date)}
                            </span>
                        </Link>

                        <div className="flex items-center pr-4">
                            <DeleteButton
                                label={`Delete ${c.name}`}
                                onClick={() => setConventionToDelete(c)}
                            />
                        </div>
                    </li>
                ))}
            </ul>

            {/* Deletion Confirmation Modal */}
            {conventionToDelete && (
                <ConfirmationModal
                    isOpen={Boolean(conventionToDelete)}
                    onClose={() => setConventionToDelete(null)}
                    onConfirm={handleDeleteConfirm}
                    title="Delete Convention?"
                    itemName={conventionToDelete?.name}
                    confirmLabel="Delete"
                    loadingLabel="Deleting"
                    isLoading={deleting}
                    error={error}
                />
            )}
        </section>
    );
}