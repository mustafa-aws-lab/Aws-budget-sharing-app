import { Suspense } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { LandingPreview } from "./landing-preview";
import { AuthShell } from "@/app/auth-hero";

import { auth } from "@/auth";
import { getHouseholdRoute } from "@/lib/household-routing";
import { LoginForm } from "@/app/login/login-form";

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
    <AuthShell preview={<LandingPreview />}>
      <Suspense fallback={<LoginRedirectFallback />}>
        <RedirectSignedInUser />
      </Suspense>
      <h2 className="font-serif text-[2.65rem] leading-tight tracking-[-.045em]">Welcome back</h2>
      <p className="mt-2 text-[15px] text-[#607266]">Sign in to your Homefolio account.</p>
      <LoginForm />
      <p className="mt-8 border-t border-[#e6ebe5] pt-6 text-center text-sm text-[#607266]">
        New to Homefolio?{" "}
        <Link href="/register" className="font-semibold text-[#25583f] underline-offset-4 hover:underline">Create an account</Link>
      </p>
    </AuthShell>
  );
}
