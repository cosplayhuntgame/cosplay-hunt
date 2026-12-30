"use client";

import { useEffect, useState } from "react";
import { syncAdminTokenCookie } from "@/lib/auth/adminSession";

// Loaded after the page, so visitors don't have to wait for code that only Admins need
const loadSupabase = async () => (await import("@/lib/supabase/client")).supabase;

/** Links in the header. Admins who are logged in can also sign out here. */
export function HeaderNav() {
  const [isAdmin, setIsAdmin] = useState(false);
  const [signingOut, setSigningOut] = useState(false);

  useEffect(() => {
    let isMounted = true;
    let subscription;

    loadSupabase()
      .then((supabase) => {
        if (!isMounted) return;
        // Also called right away, with the current session
        ({ data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
          setIsAdmin(Boolean(session));
        }));
      })
      .catch((err) => console.error("[HeaderNav] Could not check the Admin login:", err));

    return () => {
      isMounted = false;
      subscription?.unsubscribe();
    };
  }, []);

  async function handleSignOut() {
    setSigningOut(true);

    try {
      const supabase = await loadSupabase();
      const { error } = await supabase.auth.signOut();
      if (error) throw error;

      // Admin pages also do this, but this button is on every page
      syncAdminTokenCookie(null);
    } catch (err) {
      console.error("[HeaderNav] Could not sign out:", err);
    } finally {
      setSigningOut(false);
    }
  }

  return (
    <nav className="flex items-center gap-2 font-mono text-xs uppercase tracking-widest text-parchment/60">
      {isAdmin && (
        <>
          <button
            type="button"
            onClick={handleSignOut}
            disabled={signingOut}
            aria-busy={signingOut}
            className="uppercase tracking-widest transition-colors hover:text-flare disabled:opacity-40"
          >
            Sign out
          </button>
          <span aria-hidden="true">-</span>
        </>
      )}
      <a href="/admin" className="hover:text-flare">Admin</a>
    </nav>
  );
}
