import { supabase } from "@/lib/supabase/server";
import { logDbError, throwOnError } from "@/lib/errors/dbErrors";

// Server only. Conventions are public, so these need no login

// Returns null without a current or upcoming convention, and throws when loading failed
export async function getCurrentConvention() {
  const now = new Date().toISOString();

  const { data: convention, error } = await supabase
    .from("conventions")
    .select("*")
    .order("start_date", { ascending: true })
    .gt("end_date", now)
    .limit(1)
    .maybeSingle();

  throwOnError(error, "Could not load the current convention");

  return convention;
}

export async function loadConvention(conventionId) {
  if (!conventionId) {
    return null;
  }

  try {
    const { data, error } = await supabase
      .from("conventions")
      .select("*")
      .eq("id", conventionId);

    if (error) {
      logDbError("[loadConvention] Supabase Query Error", error);
      return null;
    }

    if (!data || data.length === 0) {
      return null;
    }

    return data[0];
  } catch (err) {
    console.error("❌ [loadConvention] Unexpected error during execution:", err);
    return null;
  }
}
