import { Suspense } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { AuthShell } from "@/app/auth-hero";

import { auth } from "@/auth";
import { getHouseholdRoute } from "@/lib/household-routing";
import { RegisterForm } from "@/app/register/register-form";

async function RedirectSignedInUser(): Promise<null> {
  const session = await auth();
  if (session?.user?.id) redirect(await getHouseholdRoute(session.user.id));
  return null;
}

export default function RegisterPage() {
  return (
    <AuthShell registering>
      <Suspense fallback={<span className="sr-only">Checking your session</span>}><RedirectSignedInUser /></Suspense>
      <h2 className="font-serif text-[2.65rem] leading-tight tracking-[-.045em]">Create an account</h2>
      <p className="mt-2 text-[15px] text-[#607266]">Get started with your shared household.</p>
      <RegisterForm verify={process.env.VERIFY_REGISTRATION === "true"} />
      <p className="mt-8 border-t border-[#e6ebe5] pt-6 text-center text-sm text-[#607266]">
        Already have an account?{" "}
        <Link href="/login" className="font-semibold text-[#25583f] underline-offset-4 hover:underline">Sign in</Link>
      </p>
    </AuthShell>
  );
}
