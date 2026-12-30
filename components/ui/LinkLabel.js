"use client";

import { useLinkStatus } from "next/link";
import { ButtonLabel } from "@/components/ui/ButtonLabel";

// Text of a button that opens another page. Must be inside a <Link>: shows the
// loading dots from the click until the new page is there.
export function LinkLabel({ children, loadingLabel = "Loading" }) {
    const { pending } = useLinkStatus();

    return <ButtonLabel states={[[pending, loadingLabel]]}>{children}</ButtonLabel>;
}
