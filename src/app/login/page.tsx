import { Suspense } from "react";

import { redirect } from "next/navigation";
import { LandingPreview } from "./landing-preview";

import { auth } from "@/auth";
import { getHouseholdRoute } from "@/lib/household-routing";

async function RedirectSignedInUser(): Promise<null> {
  const session = await auth();
  if (session?.user?.id) redirect(await getHouseholdRoute(session.user.id));
  return null;
}

function LoginRedirectFallback() {
  return <span className="sr-only">Checking your session</span>;
}

export default function LoginPage() {
  return (
    <>
      <Suspense fallback={<LoginRedirectFallback />}>
        <RedirectSignedInUser />
      </Suspense>
      <LandingPreview google={Boolean(process.env.AUTH_GOOGLE_ID && process.env.AUTH_GOOGLE_SECRET)} />
    </>
  );
}
