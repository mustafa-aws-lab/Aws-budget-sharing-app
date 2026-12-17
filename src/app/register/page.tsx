import { Suspense } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowUpRight, Check, House, Sparkles, UsersRound } from "lucide-react";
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
    <main className="min-h-screen bg-[#f6f5ef] p-4 text-[#172a22] sm:p-6 lg:p-8">
      <Suspense fallback={<span className="sr-only">Checking your session</span>}><RedirectSignedInUser /></Suspense>
      <div className="mx-auto grid min-h-[calc(100vh-4rem)] max-w-6xl overflow-hidden rounded-[2rem] bg-white shadow-[0_30px_100px_-48px_rgba(21,48,36,.38)] lg:grid-cols-[.92fr_1.08fr]">
        <section className="relative hidden overflow-hidden bg-[#173d30] p-12 text-white lg:flex lg:flex-col lg:justify-between xl:p-16">
          <div className="absolute -bottom-28 -left-20 h-96 w-96 rounded-full border border-white/10" />
          <Link href="/" className="relative inline-flex items-center gap-3 text-sm font-bold tracking-[.18em]"><span className="grid h-11 w-11 place-items-center rounded-2xl bg-[#d4f08a] text-[#173d30]"><House size={20} /></span> HOMEFOLIO</Link>
          <div className="relative max-w-lg">
            <p className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-semibold text-[#d4f08a]"><Sparkles size={14} /> The little things, together</p>
            <h1 className="text-5xl font-semibold leading-[1.08] tracking-[-.045em] xl:text-6xl">A home is better when it’s <span className="text-[#d4f08a]">shared.</span></h1>
            <p className="mt-6 max-w-md text-base leading-7 text-white/70">Bring your people into one calm, clear space for expenses, chores, and all the bits in between.</p>
            <div className="mt-10 space-y-4 text-sm text-white/80"><p className="flex items-center gap-3"><Check size={17} className="text-[#d4f08a]" /> Split shared costs without the guesswork</p><p className="flex items-center gap-3"><Check size={17} className="text-[#d4f08a]" /> Keep the weekly routine moving</p><p className="flex items-center gap-3"><Check size={17} className="text-[#d4f08a]" /> Invite everyone with one simple code</p></div>
          </div>
          <div className="relative flex items-center gap-3 text-sm text-white/60"><UsersRound size={18} className="text-[#d4f08a]" /> Made for the people you call home.</div>
        </section>
        <section className="flex items-center justify-center px-5 py-10 sm:px-10 lg:px-12 xl:px-16">
          <div className="w-full max-w-md">
            <Link href="/" className="inline-flex items-center gap-2 text-xs font-bold tracking-[.16em] text-[#315f49] lg:hidden"><House size={17} /> HOMEFOLIO</Link>
            <p className="mt-7 text-xs font-bold uppercase tracking-[.19em] text-[#668071] lg:mt-0">Start with your household</p>
            <h2 className="mt-3 text-4xl font-semibold tracking-[-.04em]">Let’s make room.</h2>
            <p className="mt-3 text-sm leading-6 text-[#6b7972]">Create your account. Your shared home is just a few steps away.</p>
            <RegisterForm />
            <Link href="/login" className="group mt-5 flex items-center justify-between rounded-2xl border border-[#e4e9e4] px-4 py-3 text-sm text-[#50645a] transition hover:border-[#b7c9bd] hover:bg-[#f8faf7]">Already have an account? <span className="inline-flex items-center gap-1 font-semibold text-[#315f49]">Sign in <ArrowUpRight size={15} /></span></Link>
          </div>
        </section>
      </div>
    </main>
  );
}
