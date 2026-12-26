"use client";

import { useLinkStatus } from "next/link";
import { LoadingDots } from "@/components/ui/LoadingDots";

// Text of a button that opens another page. Must be inside a <Link>: shows the
// loading dots from the click until the new page is there.
export function LinkLabel({ children, loadingLabel = "Loading" }) {
    const { pending } = useLinkStatus();

    return pending ? <span>{loadingLabel}<LoadingDots /></span> : children;
}
