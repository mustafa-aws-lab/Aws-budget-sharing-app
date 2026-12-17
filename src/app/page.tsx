import { Suspense } from "react";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { getHouseholdRoute } from "@/lib/household-routing";

async function HomeRedirect(): Promise<null> {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");
  redirect(await getHouseholdRoute(session.user.id));
  return null;
}

export default function Home() {
  return (
    <Suspense fallback={<main className="grid min-h-screen place-items-center bg-[#f6f5ef] text-sm text-[#65716b]">Opening your home…</main>}>
      <HomeRedirect />
    </Suspense>
  );
}
