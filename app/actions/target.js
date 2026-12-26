"use server";

import { supabase } from "@/lib/supabase/server";
import { requireHunter } from "@/lib/auth/requireHunter";
import {
  CAPTURE_REWARD,
  REFRESH_COOLDOWN_MILLISECONDS,
  REFRESH_COOLDOWN_MINUTES,
} from "@/lib/constants";
import { insertCapture } from "@/lib/data/captures";
import { checkPlayerCode, getCurrentScore, incrementScore } from "@/lib/data/players";
import {
  addNewTargets,
  getHunterTargetIds,
  getTargetProfiles,
  isPoolExhausted,
  loadPossibleTargets,
  replaceCapturedTarget,
  replaceUnavailableTargets,
  saveTargetIds,
} from "@/lib/data/targets";
import { stringFromTargetList, targetListFromString } from "@/lib/data/targetList";
import { throwOnError } from "@/lib/errors/dbErrors";

/* What the hunter page checks regularly: the hunter's own status, and their targets after replacing
   the unavailable ones. Many hunters call this at once, so the target profiles are only
   included when the list differs from knownTargetIds. Otherwise, targets is null */
export async function loadHunterUpdates(conventionId, hunterId, knownTargetIds) {
  await requireHunter(hunterId, conventionId);

  const { data: hunter, error } = await supabase
    .from("players")
    .select("approved, reject_reason, invisible, targets")
    .eq("convention_id", conventionId)
    .eq("app_uid", hunterId)
    .single();

  throwOnError(error, "Could not load the hunter's updates");

  const { targets: savedTargets, ...status } = hunter;
  const { targetIds, poolExhausted } = await replaceUnavailableTargets(
    conventionId,
    hunterId,
    targetListFromString(savedTargets)
  );
  const isChanged = stringFromTargetList(targetIds) !== stringFromTargetList(knownTargetIds);

  return {
    status,
    poolExhausted,
    targets: isChanged ? await getTargetProfiles(conventionId, hunterId) : null,
  };
}

/* Fill the open slots in the hunter's target list. Never removes targets, so it needs no cooldown.
   Returns the updated targets and how many were added */
export async function fillTargetList(conventionId, hunterId) {
  await requireHunter(hunterId, conventionId);

  const [currentTargets, possibleTargets] = await Promise.all([
    getHunterTargetIds(conventionId, hunterId),
    loadPossibleTargets(conventionId, hunterId),
  ]);
  const newTargets = addNewTargets(currentTargets, possibleTargets);
  const added = newTargets.length - currentTargets.length;

  if (added > 0) {
    await saveTargetIds(conventionId, hunterId, newTargets);
  }

  return { targets: await getTargetProfiles(conventionId, hunterId), added };
}

/* Replace the hunter's whole target list, at most once per cooldown.
   Returns { ok: true, targets, lastRefresh }, { ok: false, error, lastRefresh } during the cooldown,
   or { ok: false, poolExhausted: true } if there is nothing to refresh */
export async function refreshTargets(conventionId, hunterId) {
  await requireHunter(hunterId, conventionId);

  // Check this first, so a pointless refresh doesn't start the cooldown
  const [currentTargets, possibleTargets] = await Promise.all([
    getHunterTargetIds(conventionId, hunterId),
    loadPossibleTargets(conventionId, hunterId),
  ]);

  if (isPoolExhausted(currentTargets, possibleTargets)) {
    return { ok: false, poolExhausted: true };
  }

  const now = Date.now();
  const lastRefresh = new Date(now).toISOString();
  const cooldownStart = new Date(now - REFRESH_COOLDOWN_MILLISECONDS).toISOString();

  // Check and start the cooldown in one query, so two requests at once can't both pass
  const { data: refreshed, error } = await supabase
    .from("players")
    .update({ last_refresh: lastRefresh })
    .eq("convention_id", conventionId)
    .eq("app_uid", hunterId)
    .or(`last_refresh.is.null,last_refresh.lte."${cooldownStart}"`)
    .select("app_uid");

  throwOnError(error, "Could not start the refresh");

  if (refreshed.length === 0) {
    return refreshRefused(conventionId, hunterId);
  }

  try {
    await saveTargetIds(conventionId, hunterId, addNewTargets([], possibleTargets));
  } catch (err) {
    // The old list is still in place, so let the hunter try again right away
    await cancelCooldown(conventionId, hunterId);
    throw err;
  }

  return { ok: true, targets: await getTargetProfiles(conventionId, hunterId), lastRefresh };
}

async function cancelCooldown(conventionId, hunterId) {
  const { error } = await supabase
    .from("players")
    .update({ last_refresh: null })
    .eq("convention_id", conventionId)
    .eq("app_uid", hunterId);

  if (error) {
    console.error("Could not cancel the refresh cooldown:", error);
  }
}

async function refreshRefused(conventionId, hunterId) {
  const { data: hunter, error } = await supabase
    .from("players")
    .select("last_refresh")
    .eq("convention_id", conventionId)
    .eq("app_uid", hunterId)
    .maybeSingle();

  if (error || !hunter?.last_refresh) {
    console.error("[refreshTargets] Hunter not found:", error);
    throw new Error("Could not refresh targets");
  }

  return {
    ok: false,
    error: `You can only refresh once every ${REFRESH_COOLDOWN_MINUTES} minutes.`,
    lastRefresh: hunter.last_refresh,
  };
}

// Postgres error code for a row that a unique index refuses
const UNIQUE_VIOLATION = "23505";

/* Check the target's code, log the capture, award its points and replace the target.
   Returns the updated target list, or { wrongCode: true } if the code doesn't match.
   A repeated capture gives no points and sets alreadyCaptured. */
export async function performCapture(conventionId, hunterId, targetId, code) {
  await requireHunter(hunterId, conventionId);

  if (hunterId === targetId || !(await checkPlayerCode(conventionId, targetId, code))) {
    return { wrongCode: true };
  }

  // 1. Log the capture. The unique index on captures refuses duplicates, also from a second tab or device
  const insertError = await insertCapture(conventionId, hunterId, targetId);
  const alreadyCaptured = insertError?.code === UNIQUE_VIOLATION;

  if (insertError && !alreadyCaptured) {
    console.error("[performCapture] Could not insert capture:", insertError);
    return { error: insertError };
  }

  // 2. Award the points first: a retry is refused as a duplicate, so they can't be added later
  const score = alreadyCaptured
    ? await getCurrentScore(conventionId, hunterId)
    : await incrementScore(conventionId, hunterId, CAPTURE_REWARD);

  // 3. Replace the target. Also for a duplicate, in case this step failed the first time
  await replaceCapturedTarget(conventionId, hunterId, targetId);

  return {
    alreadyCaptured,
    score,
    targets: await getTargetProfiles(conventionId, hunterId),
  };
}
