import { Suspense, type ReactNode } from "react";
import { redirect } from "next/navigation";
import { ArrowDown, Home, Sparkles } from "lucide-react";
import { auth } from "@/auth";
import { getHouseholdRoute } from "@/lib/household-routing";
import { OnboardingForm } from "@/app/onboarding/onboarding-form";

async function HouseholdSetup(): Promise<ReactNode> {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");
  const destination = await getHouseholdRoute(session.user.id);
  if (destination === "/dashboard") redirect(destination);
  return <OnboardingForm />;
}

function SetupSkeleton() {
  return <div className="grid gap-5 md:grid-cols-2" aria-label="Loading household setup"><div className="h-72 animate-pulse rounded-[1.75rem] bg-white/70" /><div className="h-72 animate-pulse rounded-[1.75rem] bg-white/70" /></div>;
}

export default function OnboardingPage() {
  return (
    <main className="min-h-screen overflow-hidden bg-[#f6f5ef] px-4 py-8 text-[#172a22] sm:px-6 sm:py-12">
      <div className="pointer-events-none absolute -right-24 top-10 h-80 w-80 rounded-full bg-[#e5edcf] blur-3xl" />
      <div className="relative mx-auto max-w-6xl">
        <div className="flex items-center justify-between">
          <div className="inline-flex items-center gap-2 text-xs font-bold tracking-[.16em] text-[#315f49]"><span className="grid h-9 w-9 place-items-center rounded-xl bg-[#214b38] text-white"><Home size={17} /></span> HOMEFOLIO</div>
          <span className="hidden items-center gap-2 text-xs font-semibold text-[#87938c] sm:flex">ONE SMALL STEP <ArrowDown size={14} /></span>
        </div>
        <div className="mb-8 mt-14 max-w-2xl sm:mt-20">
          <p className="inline-flex items-center gap-2 rounded-full bg-[#e8efdf] px-3 py-1.5 text-xs font-bold text-[#41664e]"><Sparkles size={14} /> YOUR SHARED SPACE STARTS HERE</p>
          <h1 className="mt-5 text-4xl font-semibold tracking-[-.045em] sm:text-5xl">Make it a <span className="text-[#769651]">shared home.</span></h1>
          <p className="mt-4 max-w-xl text-sm leading-7 text-[#68786e] sm:text-base">Create a household for your people or join one with an invite. Your shared spending and everyday routines will have a home of their own.</p>
        </div>
        <Suspense fallback={<SetupSkeleton />}><HouseholdSetup /></Suspense>
        <p className="mt-7 text-center text-xs text-[#87938c]">You can always invite more people later.</p>
      </div>
    </main>
  );
}
