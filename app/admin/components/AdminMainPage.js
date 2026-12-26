"use client";

import { useState, useEffect } from "react";
import { loadConventions } from "@/app/actions/convention";
import { useAdminSession } from "@/hooks/useAdminSession";
import { supabase } from "@/lib/supabase/client";
import { LoadingDots } from "@/components/ui/LoadingDots";
import ConventionList from "./ConventionList";
import ConventionForm from "./ConventionForm";

export default function AdminPage() {
    const { session, loading } = useAdminSession();
    const [conventions, setConventions] = useState([]);
    const [fetching, setFetching] = useState(true);
    const [signingOut, setSigningOut] = useState(false);

    useEffect(() => {
        if (!session) return;
        loadConventionsFromDb();
    }, [session]);

    async function loadConventionsFromDb() {
        setFetching(true);
        const data = await loadConventions();
        setConventions(data ?? []);
        setFetching(false);
    }

    async function handleSignOut() {
        setSigningOut(true);
        await supabase.auth.signOut();
        setSigningOut(false);
    }

    if (loading || !session) {
        return <p className="text-parchment/50">Checking credentials…</p>;
    }

    return (
        <div>
            <div className="mb-8 flex items-center justify-between">
                <div>
                    <h1 className="text-4xl font-bold">Conventions</h1>
                </div>
                <button className="btn-secondary" onClick={handleSignOut} disabled={signingOut}>
                    {signingOut ? <>Signing out<LoadingDots /></> : "Sign out"}
                </button>
            </div>

            <div className="grid gap-8 sm:grid-cols-2">
                <ConventionList
                    conventions={conventions}
                    fetching={fetching}
                    onConventionDeleted={loadConventionsFromDb}
                />
                <ConventionForm
                    onConventionCreated={loadConventionsFromDb}
                />
            </div>
        </div>
    );
}