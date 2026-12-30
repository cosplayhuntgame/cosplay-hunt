import { headers } from "next/headers";

/**
 * Server only. Address of the live site, from SITE_URL. Without it, this is the
 * address that the visitor used to open the page.
 */
export async function getSiteUrl() {
    const siteUrl = process.env.SITE_URL?.trim().replace(/\/+$/, "");

    if (siteUrl) {
        return /^https?:\/\//i.test(siteUrl) ? siteUrl : `https://${siteUrl}`;
    }

    const requestHeaders = await headers();
    const protocol = requestHeaders.get("x-forwarded-proto") ?? "http";
    return `${protocol}://${requestHeaders.get("host")}`;
}
