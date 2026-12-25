import { redirect } from "next/navigation";
import { LoginGate } from "@/components/auth/login-gate";
import { SetupNotice } from "@/components/setup-notice";
import { gateContent } from "@/content/invitation";
import { hasSupabase, isDemo } from "@/lib/config";
import { getViewer } from "@/lib/session";
import { safeNext } from "@/lib/utils";

export default async function GatePage({ searchParams }: { searchParams: Promise<{ next?: string; error?: string }> }) {
  if (!isDemo && !hasSupabase) return <SetupNotice />;
  const { next, error } = await searchParams;
  const viewer = await getViewer();
  const destination = safeNext(next);
  // Visitors stay here so they can sign in. `next` is only followed by full accounts.
  if (viewer.access === "member" || viewer.access === "admin") redirect(destination);

  return (
    <LoginGate
      {...gateContent}
      next={destination}
      demo={isDemo}
      signedInAs={viewer.userId && !isDemo ? viewer.email : null}
      initialError={error ? "That sign-in link has expired. Try again." : null}
    />
  );
}
