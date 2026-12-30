"use client";

import { useEffect, useState } from "react";
import { Modal } from "@/components/modals/Modal";
import ConfirmationModal from "@/components/modals/ConfirmationModal";
import { ButtonLabel } from "@/components/ui/ButtonLabel";
import { FormSubmission } from "@/lib/forms/FormSubmission";
import { updatePlayer } from "@/app/actions/player";
import { DeleteButton } from "@/components/ui/DeleteButton";
import { InputRow } from "@/components/ui/InputRow";
import { VisibilityField } from "@/components/hunters/VisibilityField";
import Avatar from "@/components/ui/Avatar";
import { ErrorBubble } from "@/components/ui/ErrorBubble";
import { DeleteHunterPhotoModal } from "./DeleteHunterPhotoModal";
import { approvalStatuses } from "@/lib/constants";
import { isNonEmptyFile } from "@/lib/forms/formFields";
import { stripCacheBust, withCacheBust } from "@/lib/photos/photoUrls";
import { preparePhotoForUpload } from "@/lib/photos/preparePhotoForUpload";

const listFormat = new Intl.ListFormat("en-GB");

export function EditProfileModal({
    hunter,
    photoUrl,
    forceVisible = false,
    onClose,
    onPhotoDeleted,
    onProfileUpdated,
}) {
    const [currentHunter, setCurrentHunter] = useState(hunter);
    const [isInvisible, setIsInvisible] = useState(
        forceVisible ? false : Boolean(hunter?.invisible)
    );
    // Only to show what is missing: the form itself reads these from the inputs
    const [character, setCharacter] = useState(hunter?.character ?? "");
    const [series, setSeries] = useState(hunter?.series ?? "");
    const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
    const [showUpdateConfirm, setShowUpdateConfirm] = useState(false);
    const [pendingForm, setPendingForm] = useState(null);
    const [selectedPhotoUrl, setSelectedPhotoUrl] = useState(photoUrl || null);
    const [formVersion, setFormVersion] = useState(0);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    const [preparedPhotoFile, setPreparedPhotoFile] = useState(null);
    const [preparingPhoto, setPreparingPhoto] = useState(false);

    useEffect(() => {
        setCurrentHunter(hunter);
    }, [hunter]);

    useEffect(() => {
        setIsInvisible(forceVisible ? false : Boolean(hunter?.invisible));
    }, [hunter?.invisible, forceVisible]);

    useEffect(() => {
        setSelectedPhotoUrl(photoUrl || null);
    }, [photoUrl]);

    useEffect(() => {
        if (!selectedPhotoUrl?.startsWith("blob:")) return;
        return () => {
            URL.revokeObjectURL(selectedPhotoUrl);
        };
    }, [selectedPhotoUrl]);

    // Not selectedPhotoUrl: every Hunter has a photo address, even without a photo
    const hasPhoto = Boolean(preparedPhotoFile || currentHunter?.image_url);
    const avatarName =
        isInvisible && !hasPhoto
            ? currentHunter?.name
            : currentHunter?.character || currentHunter?.name;

    const missingFields = [
        !hasPhoto && "a photo",
        !character.trim() && "a character",
        !series.trim() && "a series",
    ].filter(Boolean);

    const handlePhotoChange = async (e) => {
        const file = e.target.files?.[0];
        if (!file) return;

        setError("");
        setPreparingPhoto(true);

        try {
            const photoFile = await preparePhotoForUpload(file);
            setPreparedPhotoFile(photoFile);

            const blobUrl = URL.createObjectURL(photoFile);
            setSelectedPhotoUrl(blobUrl);
            // Who adds a photo wants to be seen. The switch can still be turned back on
            setIsInvisible(false);
        } catch (err) {
            e.target.value = "";
            setPreparedPhotoFile(null);
            setError(err?.message || "Invalid photo file.");
        } finally {
            setPreparingPhoto(false);
        }
    };

    const handleRemovePhotoClick = () => {
        if (!selectedPhotoUrl) return;
        setShowDeleteConfirm(true);
    };

    const handlePhotoDeleted = async () => {
        setPreparedPhotoFile(null);
        setSelectedPhotoUrl(null);
        setIsInvisible(true);
        setCurrentHunter((prev) => (prev ? { ...prev, invisible: true, image_url: null } : prev));
        // Puts the saved values back in the inputs
        setFormVersion((prev) => prev + 1);
        setCharacter(currentHunter?.character ?? "");
        setSeries(currentHunter?.series ?? "");

        if (onPhotoDeleted) {
            await onPhotoDeleted();
        }
    };

    function handleFormSubmit(e) {
        e.preventDefault();
        setError("");

        if (preparingPhoto) {
            setError("Please wait until your photo finishes processing.");
            return;
        }

        setPendingForm({
            formData: new FormData(e.currentTarget),
            photoPreviewUrl: selectedPhotoUrl,
        });
        setShowUpdateConfirm(true);
    }

    async function handleSubmit(e) {
        e?.preventDefault?.();
        if (!pendingForm?.formData) {
            return;
        }

        setSaving(true);
        setError("");

        const { formData, photoPreviewUrl } = pendingForm;

        // Replace raw file in FormData with the converted File if present
        if (preparedPhotoFile) {
            formData.set("photo", preparedPhotoFile, preparedPhotoFile.name);
        }

        const playerUid = currentHunter?.app_uid ?? hunter?.app_uid;
        const hasUploadedFile = isNonEmptyFile(formData.get("photo"));

        const res = await FormSubmission({
            action: updatePlayer,
            extraArgs: [playerUid],
            formData,
            onSuccess: async (updatedPlayer) => {
                // updatePlayer also puts the profile back to pending
                const nextInvisible =
                    typeof updatedPlayer?.invisible === "boolean"
                        ? updatedPlayer.invisible
                        : formData.get("invisible") === "on";

                const nextApproved =
                    updatedPlayer?.approved ?? approvalStatuses.PENDING;

                const nextRejectReason = updatedPlayer?.reject_reason ?? null;

                const nextHunter = updatedPlayer
                    ? {
                        ...currentHunter,
                        ...updatedPlayer,
                        approved: nextApproved,
                        reject_reason: nextRejectReason,
                        invisible: nextInvisible,
                    }
                    : {
                        ...currentHunter,
                        name: formData.get("name") ?? currentHunter?.name,
                        contact: formData.get("contact") ?? currentHunter?.contact,
                        description: formData.get("description") ?? currentHunter?.description,
                        invisible: nextInvisible,
                        character: formData.get("character") ?? currentHunter?.character,
                        series: formData.get("series") ?? currentHunter?.series,
                        approved: nextApproved,
                        reject_reason: nextRejectReason,
                    };

                const version = Date.now();
                const routeCandidate =
                    stripCacheBust(photoUrl) ||
                    (photoPreviewUrl && !photoPreviewUrl.startsWith("blob:")
                        ? stripCacheBust(photoPreviewUrl)
                        : null);

                const baseUrl =
                    hasUploadedFile && photoPreviewUrl?.startsWith("blob:")
                        ? photoPreviewUrl
                        : routeCandidate || photoPreviewUrl || photoUrl;

                const nextPhotoUrl = withCacheBust(baseUrl, version);

                setCurrentHunter(nextHunter);
                setIsInvisible(Boolean(nextHunter?.invisible));
                if (nextPhotoUrl) {
                    setSelectedPhotoUrl(nextPhotoUrl);
                }

                onProfileUpdated?.(nextHunter, nextPhotoUrl, version);
            },
            onError: (err) => {
                console.error(
                    `%c[EditProfileModal] updatePlayer failed:`,
                    "color: #ef4444; font-weight: bold;",
                    err
                );
            },
        });

        setSaving(false);

        if (!res.ok) {
            setError(res.error);
            return;
        }

        setPreparedPhotoFile(null);
        setShowUpdateConfirm(false);
        setPendingForm(null);
    }

    return (
        <Modal
            labelledBy="profile-edit-title"
            onClose={() => {
                onClose?.();
            }}
            backdropClassName="z-[70] bg-black/70"
            panelClassName="max-w-2xl rounded-3xl border border-parchment/10 bg-ink-light"
        >
            <h2 id="profile-edit-title" className="font-display text-2xl text-parchment mb-4">
                Edit Profile
            </h2>

            <form key={formVersion} onSubmit={handleFormSubmit}>
                <div className="mb-5">
                    <VisibilityField isInvisible={isInvisible} onChange={setIsInvisible}>
                        <p
                            role="status"
                            className={`mt-3 border-t border-parchment/10 pt-3 text-sm font-semibold ${!isInvisible && missingFields.length > 0 ? "text-amber-200" : "text-parchment"}`}
                        >
                            {isInvisible
                                ? "You are invisible to other Hunters."
                                : missingFields.length > 0
                                    ? `To become visible, add ${listFormat.format(missingFields)}.`
                                    : "You are visible. Other Hunters can get you as a Target after approval."}
                        </p>
                    </VisibilityField>
                </div>

                <div className="grid w-full min-h-0 grid-cols-1 sm:grid-cols-2 gap-4 items-stretch">
                    <section className="flex min-h-0 min-w-0 h-full w-full flex-col items-center justify-between gap-4 p-1 text-center">
                        <div className="flex min-h-0 w-full flex-1 items-center justify-center">
                            <Avatar
                                src={selectedPhotoUrl}
                                name={avatarName}
                                className="w-full aspect-square rounded-2xl text-lg"
                            />
                        </div>

                        <div className="w-full shrink-0 text-left">
                            <label className="eyebrow mb-2 block" htmlFor="photo">
                                Change photo
                            </label>
                            <div className="flex items-center gap-2">
                                <input
                                    id="photo"
                                    name="photo"
                                    type="file"
                                    accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
                                    disabled={saving || preparingPhoto}
                                    onChange={handlePhotoChange}
                                    className="field-file"
                                    required={!isInvisible && !hasPhoto}
                                />
                                <DeleteButton
                                    label="Delete photo"
                                    disabled={!hasPhoto || saving}
                                    onClick={handleRemovePhotoClick}
                                />
                            </div>
                        </div>
                    </section>

                    <section className="flex h-full w-full flex-col justify-center py-2">
                        <div className="w-full">
                            <span className="eyebrow mb-2 block">Hunter Details</span>
                            <dl className="grid w-full grid-cols-[max-content_minmax(0,1fr)]">
                                <InputRow
                                    label="Nickname"
                                    value={currentHunter?.name}
                                    name="name"
                                    placeholder="Name on leaderboard"
                                    required={true}
                                />
                                <InputRow
                                    label="Socials"
                                    value={currentHunter?.contact}
                                    name="contact"
                                    placeholder="@handle or contact"
                                />
                                <InputRow
                                    label="About"
                                    value={currentHunter?.description}
                                    name="description"
                                    placeholder="Short bio"
                                    type="textarea"
                                />
                                <InputRow
                                    label="Character"
                                    value={currentHunter?.character}
                                    name="character"
                                    placeholder="Character name"
                                    onChange={(e) => setCharacter(e.target.value)}
                                    required={!isInvisible}
                                />
                                <InputRow
                                    label="Series"
                                    value={currentHunter?.series}
                                    name="series"
                                    placeholder="Anime, game, movie, etc."
                                    onChange={(e) => setSeries(e.target.value)}
                                    required={!isInvisible}
                                />
                            </dl>
                        </div>
                    </section>
                </div>

                {/* While confirming, the confirmation modal shows the error */}
                {!showUpdateConfirm && <ErrorBubble message={error} className="mt-4" />}

                <div className="mt-8 mb-2 flex flex-wrap items-center justify-center gap-4">
                    <button
                        type="button"
                        onClick={() => {
                            onClose?.();
                        }}
                        className="btn-secondary"
                        disabled={saving}
                    >
                        Cancel
                    </button>
                    <button type="submit" className="btn-primary" disabled={saving || preparingPhoto}>
                        <ButtonLabel states={[[saving, "Saving"], [preparingPhoto, "Processing"]]}>
                            Submit changes
                        </ButtonLabel>
                    </button>
                </div>
            </form>

            {/* Update Confirmation Modal */}
            <ConfirmationModal
                isOpen={showUpdateConfirm}
                onClose={() => {
                    if (saving) return;
                    setShowUpdateConfirm(false);
                    setError("");
                }}
                onConfirm={handleSubmit}
                title="Confirm Profile Changes"
                description="Are you sure that you want to change your profile data? Your profile will have to be reapproved by staff."
                confirmLabel="Save"
                loadingLabel="Saving"
                isLoading={saving}
                error={error}
            />

            {/* Delete Photo Confirmation Modal */}
            <DeleteHunterPhotoModal
                isOpen={showDeleteConfirm}
                hunterUid={currentHunter?.app_uid}
                onClose={() => {
                    setShowDeleteConfirm(false);
                }}
                onDeleted={handlePhotoDeleted}
            />
        </Modal>
    );
}