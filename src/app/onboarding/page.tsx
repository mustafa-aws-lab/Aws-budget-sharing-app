import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { getHouseholdRoute } from "@/lib/household-routing";
import { OnboardingForm } from "@/app/onboarding/onboarding-form";

export default async function OnboardingPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");

  const destination = await getHouseholdRoute(session.user.id);
  if (destination === "/dashboard") redirect(destination);

  return (
    <main className="min-h-screen bg-stone-50 px-4 py-12 sm:px-6 sm:py-16">
      <div className="mx-auto max-w-5xl">
        <p className="text-sm font-semibold tracking-wide text-emerald-800">HOMEFOLIO · GET STARTED</p>
        <h1 className="mt-4 text-3xl font-semibold tracking-tight text-zinc-950 sm:text-4xl">
          Make it a shared home
        </h1>
        <p className="mt-3 max-w-2xl text-base leading-7 text-zinc-600">
          Create a household for your people, or join one with the code an owner sent you. Your
          expenses and chores will stay in one shared place.
        </p>
        <OnboardingForm />
      </div>
    </main>
  );
}
