import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { getHouseholdRoute } from "@/lib/household-routing";
import { LoginForm } from "@/app/login/login-form";

export default async function LoginPage() {
  const session = await auth();
  if (session?.user?.id) redirect(await getHouseholdRoute(session.user.id));

  return (
    <main className="flex min-h-screen items-center justify-center bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-emerald-100 via-stone-50 to-stone-100 px-4 py-12">
      <section className="w-full max-w-md rounded-3xl border border-white bg-white/90 p-7 shadow-xl shadow-emerald-950/5 sm:p-10">
        <Link href="/" className="text-sm font-semibold tracking-wide text-emerald-800">
          HOMEFOLIO
        </Link>
        <h1 className="mt-8 text-3xl font-semibold tracking-tight text-zinc-950">Welcome back</h1>
        <p className="mt-2 text-sm leading-6 text-zinc-600">
          Log in to keep household expenses and chores in sync.
        </p>
        <LoginForm />
      </section>
    </main>
  );
}
