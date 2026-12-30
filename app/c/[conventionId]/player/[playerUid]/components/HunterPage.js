"use client";

import { useState, useEffect } from "react";
import { RefreshCcw } from "lucide-react";
import {
  NR_TARGETS,
  REFRESH_COOLDOWN_MILLISECONDS,
  REFRESH_COOLDOWN_MINUTES,
  REFRESH_PERIOD,
} from "@/lib/constants";
import { loadHunterUpdates, performCapture, refreshTargets } from "@/app/actions/target";
import { usePageVisible } from "@/hooks/usePageVisible";
import { usePolling } from "@/hooks/usePolling";
import { formatMMSS } from "@/lib/format/formatDateTime";
import { getPhotoRoute } from "@/lib/photos/photoUrls";

// UI Components & Cards
import { MissionBar } from "./MissionBar";
import { TargetCard } from "./cards/TargetCard";
import { RequestNewTargetCard } from "./cards/RequestNewTargetCard";

// Modals & Shells
import { TargetInfoContent } from "@/components/hunters/TargetInfoModal";
import { CaptureModal } from "./modals/CaptureModal";
import { HunterProfileContent } from "./modals/HunterProfileModal";
import { NoCharFoundModal } from "./modals/NoCharFoundModal";
import ConfirmationModal from "@/components/modals/ConfirmationModal";
import { ErrorBubble } from "@/components/ui/ErrorBubble";
import { LoadingDots } from "@/components/ui/LoadingDots";

import { useRouter } from "next/navigation";
import { approvalStatuses } from "@/lib/constants";

// ---------------------------------------------------------------------------
// Page
// ---------------------------------------------------------------------------
export default function HunterPage({ convention, hunter, targets, initialPoolExhausted }) {
  const router = useRouter();
  const [currentHunter, setCurrentHunter] = useState(hunter);
  const [infoTargetId, setInfoTargetId] = useState(null);
  const [captureTarget, setCaptureTarget] = useState(null);
  const [profileOpen, setProfileOpen] = useState(false);
  const [capturedIds, setCapturedIds] = useState(() => new Set());
  const [score, setScore] = useState(hunter?.score ?? 0);
  const [isInvisible, setIsInvisible] = useState(Boolean(hunter?.invisible));
  const [currentTargets, setCurrentTargets] = useState(targets);
  const [poolExhausted, setPoolExhausted] = useState(initialPoolExhausted);
  const [showNoCharFoundModal, setShowNoCharFoundModal] = useState(false);
  const [refreshAll, setRefreshAll] = useState(null);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [refreshError, setRefreshError] = useState("");
  const [hunterPhotoUrl, setHunterPhotoUrl] = useState(
    getPhotoRoute(convention?.id, hunter?.app_uid)
  );

  useEffect(() => {
    setCurrentHunter(hunter);
    setIsInvisible(Boolean(hunter?.invisible));
  }, [hunter]);

  useEffect(() => {
    setHunterPhotoUrl(getPhotoRoute(convention?.id, hunter?.app_uid));
  }, [convention?.id, hunter?.app_uid]);

  // Sync visibility state if hunter prop updates externally
  useEffect(() => {
    setIsInvisible(Boolean(hunter?.invisible));
  }, [hunter?.invisible]);

  // Last refresh according to the server, which enforces the cooldown
  const [lastRefreshTime, setLastRefreshTime] = useState(
    hunter?.last_refresh ? new Date(hunter.last_refresh).getTime() : null
  );

  // Track remaining seconds for cooldown countdown
  const [timeLeftSeconds, setTimeLeftSeconds] = useState(0);

  // Sync state if hunter prop updates externally
  useEffect(() => {
    if (hunter?.last_refresh) {
      const parsedTime = new Date(hunter.last_refresh).getTime();
      setLastRefreshTime(parsedTime);
    }
  }, [hunter?.last_refresh]);

  // Countdown timer effect
  useEffect(() => {
    if (!lastRefreshTime) {
      setTimeLeftSeconds(0);
      return;
    }

    const calculateTimeLeft = () => {
      const now = Date.now();
      const nextAvailableTime = lastRefreshTime + REFRESH_COOLDOWN_MILLISECONDS;
      const diffMs = nextAvailableTime - now;
      const computedSeconds = diffMs <= 0 ? 0 : Math.ceil(diffMs / 1000);

      if (diffMs <= 0) {
        setTimeLeftSeconds(0);
      } else {
        setTimeLeftSeconds(computedSeconds);
      }
    };

    calculateTimeLeft(); // Run immediately

    const interval = setInterval(calculateTimeLeft, 1000);

    return () => {
      clearInterval(interval);
    };
  }, [lastRefreshTime]);

  // Follow changes by others: the hunter's own approval, and targets that became unavailable
  async function checkForUpdates() {
    try {
      const { status, targets, poolExhausted } = await loadHunterUpdates(
        convention.id,
        hunter.app_uid,
        currentTargets.map((target) => target.app_uid)
      );

      setCurrentHunter((prev) => ({ ...prev, ...status }));
      setIsInvisible(Boolean(status.invisible));
      setPoolExhausted(poolExhausted);
      if (targets) setCurrentTargets(targets);
    } catch (error) {
      // Keep showing the last data, and try again at the next check
      console.error("[checkForUpdates] Could not load updates:", error);
    }
  }

  // Pauses in the background, and checks right away when the hunter returns
  const isPageVisible = usePageVisible();
  usePolling(checkForUpdates, hunter && isPageVisible ? REFRESH_PERIOD * 1000 : null);

  // Saves the capture and updates the page. Returns "success", "wrong", "duplicate" or "failed"
  async function handleCapture(conventionId, hunterId, targetId, code) {
    const { targets, score, wrongCode, alreadyCaptured, error } = await performCapture(
      conventionId,
      hunterId,
      targetId,
      code
    );

    if (wrongCode) return "wrong";
    if (error) return "failed";

    setCapturedIds((prev) => new Set(prev).add(targetId));
    setScore(score);
    // Overwrite local UI state with exact DB target order
    setCurrentTargets(targets);
    checkForUpdates(); // The pool just got smaller

    return alreadyCaptured ? "duplicate" : "success";
  }

  async function handleTargetRefresh(conventionId, hunterId) {
    setIsRefreshing(true);
    setRefreshAll(null);
    setRefreshError("");

    try {
      const result = await refreshTargets(conventionId, hunterId);

      // The button shows why, so this needs no error message
      if (result.poolExhausted) {
        setPoolExhausted(true);
        return;
      }

      // Also when refused, so the countdown shows the time that is really left
      setLastRefreshTime(new Date(result.lastRefresh).getTime());

      if (result.ok) {
        setCurrentTargets(result.targets);
        checkForUpdates();
      } else {
        setRefreshError(result.error);
      }
    } catch (error) {
      console.error("[handleTargetRefresh] Refresh failed:", error);
      setRefreshError("Something went wrong, please try again.");
    } finally {
      setIsRefreshing(false);
    }
  }

  const handlePhotoDeleted = () => {
    setHunterPhotoUrl(null);
    setIsInvisible(true);
    setCurrentHunter((prev) => (prev ? { ...prev, invisible: true, image_url: null } : null));
  };

  const handleProfileUpdated = (updatedPlayer, nextPhotoUrl) => {
    setCurrentHunter((prev) => {
      if (!prev && !updatedPlayer) return null;
      return {
        ...prev,
        ...updatedPlayer,
        approved: updatedPlayer?.approved ?? approvalStatuses.PENDING,
        invisible:
          typeof updatedPlayer?.invisible === "boolean"
            ? updatedPlayer.invisible
            : prev?.invisible,
      };
    });

    if (typeof updatedPlayer?.invisible === "boolean") {
      setIsInvisible(updatedPlayer.invisible);
    }

    if (nextPhotoUrl) {
      setHunterPhotoUrl(nextPhotoUrl);
    }

    // Re-sync Next.js server cache with the updated DB row
    router.refresh();
  };

  const resolvedHunter = currentHunter
    ? { ...currentHunter, invisible: isInvisible }
    : null;

  const isCooldownActive = timeLeftSeconds > 0;
  const isRefreshDisabled = poolExhausted || isCooldownActive || isRefreshing;

  let refreshLabel = "Refresh all Targets";
  if (isRefreshing) {
    refreshLabel = <>Refreshing<LoadingDots /></>;
  } else if (poolExhausted) {
    refreshLabel = "No new Targets left";
  } else if (isCooldownActive) {
    refreshLabel = `New refresh in ${formatMMSS(timeLeftSeconds)}`;
  }

  const currentInfoTarget = currentTargets.find((t) => t?.app_uid === infoTargetId);

  if (!hunter) {
    return (
      <div className="bg-grain flex items-center justify-center bg-ink bg-repeat px-10 text-center">
        <p className="font-body text-parchment/60">
          No hunter profile found for this device. Check in at the
          registration desk to get your badge and target list.
        </p>
      </div>
    );
  }

  return (
    <div className="bg-grain relative mx-auto max-w-[560px] bg-ink bg-repeat font-body text-parchment">
      <MissionBar
        hunter={resolvedHunter}
        score={score}
        photoUrl={hunterPhotoUrl}
        onOpenProfile={() => setProfileOpen(true)}
      />

      <main className="pb-6 pt-5">
        <ul
          role="list"
          className="m-0 flex snap-x snap-mandatory gap-3.5 overflow-x-auto px-4 pb-2.5 pt-1 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {isRefreshing ? (
            <div className="w-full flex flex-col items-center justify-center p-8 space-y-3 min-h-[200px]">
              <div className="w-8 h-8 border-4 border-gray-300 border-t-blue-600 rounded-full animate-spin" />
              <p className="text-sm font-medium text-gray-600">Waiting for new targets...</p>
            </div>
          ) : (
            <>
              {/* Render assigned target cards */}
              {currentTargets.map((target, i) => (
                <TargetCard
                  key={`${target.app_uid}-${i}`}
                  target={target}
                  captured={capturedIds.has(target.app_uid)}
                  onOpenInfo={setInfoTargetId}
                  onOpenCapture={setCaptureTarget}
                />
              ))}

              {/* Render a single Request New Target card if under max targets limit */}
              {currentTargets.length < NR_TARGETS && (
                <RequestNewTargetCard
                  conventionId={convention?.id}
                  hunterId={hunter?.app_uid}
                  onNewTargets={setCurrentTargets}
                  onNoCharFound={setShowNoCharFoundModal}
                />
              )}
            </>
          )}
        </ul>

        {/* As wide as a card on phones, and as the whole row on larger screens */}
        <div className="mt-4 px-4">
          <button
            type="button"
            onClick={() => setRefreshAll(true)}
            disabled={isRefreshDisabled}
            // As round as a card, and quieter than its Capture button. Only the border and
            // icon fade when disabled, so the text stays readable
            className="btn-secondary w-[76vw] max-w-[320px] gap-2.5 whitespace-nowrap rounded-2xl border-parchment/15 px-3 text-parchment/60 tabular-nums sm:w-full sm:max-w-none disabled:border-parchment/10 disabled:opacity-100"
          >
            <RefreshCcw
              size={17}
              strokeWidth={2.25}
              aria-hidden="true"
              className={`shrink-0 ${isRefreshDisabled ? "opacity-40" : ""}`}
            />
            <span>{refreshLabel}</span>
          </button>
        </div>

        <ErrorBubble message={refreshError} className="mx-4 mt-3" />
      </main>

      {infoTargetId && currentInfoTarget && (
        <TargetInfoContent
          target={currentInfoTarget}
          captured={capturedIds.has(currentInfoTarget.app_uid)}
          onOpenCapture={setCaptureTarget}
          onClose={() => setInfoTargetId(null)}
        />
      )}

      <CaptureModal
        open={Boolean(captureTarget)}
        conventionId={convention.id}
        hunter={resolvedHunter}
        target={captureTarget}
        onClose={() => setCaptureTarget(null)}
        onCapture={handleCapture}
      />

      {profileOpen && (
        <HunterProfileContent
          hunter={resolvedHunter}
          score={score}
          photoUrl={hunterPhotoUrl}
          onClose={() => setProfileOpen(false)}
          onPhotoDeleted={handlePhotoDeleted}
          onProfileUpdated={handleProfileUpdated}
        />
      )}

      {showNoCharFoundModal && (
        <NoCharFoundModal onClose={() => setShowNoCharFoundModal(false)} />
      )}

      <ConfirmationModal
        isOpen={Boolean(refreshAll)}
        onClose={() => setRefreshAll(false)}
        onConfirm={() => handleTargetRefresh(convention.id, hunter.app_uid)}
        isLoading={isRefreshing}
        title="Refresh all Targets?"
        description={`Are you sure you want to replace all your Targets? You can only do this once every ${REFRESH_COOLDOWN_MINUTES} minutes!`}
        confirmLabel="Refresh"
      />
    </div>
  );
}