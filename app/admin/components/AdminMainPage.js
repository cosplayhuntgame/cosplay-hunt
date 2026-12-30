"use client";

import { useState, useEffect } from "react";
import { loadConventions } from "@/app/actions/convention";
import { useAdminSession } from "@/hooks/useAdminSession";
import ConventionList from "./ConventionList";
import ConventionForm from "./ConventionForm";

export default function AdminPage() {
    const { session, loading } = useAdminSession();
    const [conventions, setConventions] = useState([]);
    const [fetching, setFetching] = useState(true);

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

    if (loading || !session) {
        return <p className="text-parchment/50">Checking credentials…</p>;
    }

    return (
        <div>
            <h1 className="mb-8 text-4xl font-bold">Conventions</h1>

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