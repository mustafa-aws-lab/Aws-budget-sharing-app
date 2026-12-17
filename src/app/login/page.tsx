import { Suspense } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowUpRight, Check, CircleDollarSign, House, Sparkles } from "lucide-react";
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
    <main className="min-h-screen bg-[#f6f5ef] p-4 text-[#172a22] sm:p-6 lg:p-8">
      <Suspense fallback={<LoginRedirectFallback />}>
        <RedirectSignedInUser />
      </Suspense>
      <div className="mx-auto grid min-h-[calc(100vh-4rem)] max-w-6xl overflow-hidden rounded-[2rem] bg-white shadow-[0_30px_100px_-48px_rgba(21,48,36,.38)] lg:grid-cols-[1.08fr_.92fr]">
        <section className="relative hidden overflow-hidden bg-[#173d30] p-12 text-white lg:flex lg:flex-col lg:justify-between xl:p-16">
          <div className="absolute -right-24 -top-24 h-96 w-96 rounded-full border border-white/10" />
          <div className="absolute -right-4 -top-4 h-72 w-72 rounded-full border border-white/10" />
          <div className="relative">
            <Link href="/" className="inline-flex items-center gap-3 text-sm font-bold tracking-[.18em]">
              <span className="grid h-11 w-11 place-items-center rounded-2xl bg-[#d4f08a] text-[#173d30]"><House size={20} /></span>
              HOMEFOLIO
            </Link>
            <div className="mt-24 max-w-lg">
              <p className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-semibold text-[#d4f08a]"><Sparkles size={14} /> A calmer way to share a home</p>
              <h1 className="text-5xl font-semibold leading-[1.08] tracking-[-.045em] xl:text-6xl">Good homes run on <span className="text-[#d4f08a]">good teamwork.</span></h1>
              <p className="mt-6 max-w-md text-base leading-7 text-white/70">Keep the everyday details in one place, so there’s more room to enjoy being home.</p>
            </div>
          </div>
          <div className="relative grid grid-cols-2 gap-3">
            <div className="rounded-2xl border border-white/10 bg-white/[.07] p-4"><CircleDollarSign className="mb-4 text-[#d4f08a]" size={21} /><p className="text-sm font-semibold">Shared spending</p><p className="mt-1 text-xs text-white/55">Clear, fair, up to date.</p></div>
            <div className="rounded-2xl border border-white/10 bg-white/[.07] p-4"><Check className="mb-4 text-[#d4f08a]" size={21} /><p className="text-sm font-semibold">Lighter routines</p><p className="mt-1 text-xs text-white/55">Everyone knows what’s next.</p></div>
          </div>
          <div className="pointer-events-none absolute bottom-36 right-10 grid h-36 w-36 place-items-center rounded-full bg-[#d4f08a] text-[#173d30] shadow-2xl shadow-black/20"><div className="text-center"><span className="block text-3xl font-semibold">home</span><span className="text-xs font-medium tracking-wide">in good order</span></div></div>
        </section>

        <section className="flex items-center justify-center px-5 py-12 sm:px-10 lg:px-12 xl:px-16">
          <div className="w-full max-w-md">
            <Link href="/" className="inline-flex items-center gap-2 text-xs font-bold tracking-[.16em] text-[#315f49] lg:hidden"><House size={17} /> HOMEFOLIO</Link>
            <p className="mt-8 text-xs font-bold uppercase tracking-[.19em] text-[#668071] lg:mt-0">Welcome back</p>
            <h2 className="mt-3 text-4xl font-semibold tracking-[-.04em]">Come on in.</h2>
            <p className="mt-3 text-sm leading-6 text-[#6b7972]">Sign in to pick up where your household left off.</p>
            <LoginForm />
            <p className="mt-8 text-center text-xs leading-5 text-[#87938c]">A little more in sync, every day.</p>
            <Link href="/register" className="group mt-5 flex items-center justify-between rounded-2xl border border-[#e4e9e4] px-4 py-3 text-sm text-[#50645a] transition hover:border-[#b7c9bd] hover:bg-[#f8faf7]">New to Homefolio? <span className="inline-flex items-center gap-1 font-semibold text-[#315f49]">Create an account <ArrowUpRight size={15} className="transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5" /></span></Link>
          </div>
        </section>
      </div>
    </main>
  );
}
