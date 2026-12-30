import { cookies } from "next/headers";
import CosplayHunt from "./components/CosplayHunt";
import { getCurrentConvention } from "@/lib/data/conventions";
import { loadPlayerFromUid } from "@/lib/data/players";
import { readHunterSession } from "@/lib/auth/hunterSession";

// Load the convention on every visit. Without this, a build without a current
// convention saves "Next convention: TBA!" as a fixed page until the next deploy
export const dynamic = "force-dynamic";

export default async function Page() {
  let convention;
  try {
    convention = await getCurrentConvention();
  } catch {
    // Already logged. Not the same as having no convention, so don't say that
    return (
      <p role="alert" className="py-12 text-center text-parchment/70">
        Something went wrong while loading the page. Please try again in a moment.
      </p>
    );
  }

  let hunter = null;
  if (convention) {
    const session = readHunterSession(await cookies());

    if (session && session.cid === String(convention.id)) {
      hunter = await loadPlayerFromUid(session.uid);
    }
  }

  return <CosplayHunt convention={convention} hunter={hunter} serverNow={Date.now()} />;
}
