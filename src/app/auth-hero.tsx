import Image from "next/image";
import Link from "next/link";
import { ArrowDown, House } from "lucide-react";

export function AuthHero({
  registering = false,
  landing = false,
}: {
  registering?: boolean;
  landing?: boolean;
}) {
  return (
    <section className="auth-landscape relative isolate flex flex-col overflow-hidden bg-[#182e1d] text-white">
      <div className="absolute inset-0 -z-20">
        <Image
          src={registering ? "/illustrations/garden-home.webp" : "/illustrations/cozy-home.webp"}
          alt=""
          fill
          loading="eager"
          sizes="(min-width: 1024px) 1800px, 100vw"
          className="object-cover object-[72%_60%]"
        />
      </div>
      <div className="absolute inset-0 -z-10 bg-linear-to-r from-[#072c24]/95 to-transparent lg:bg-linear-to-b lg:from-[#062b21]/95 lg:via-[#0a3026]/60 lg:to-[#0c2119]/10" />
      <div className="flex flex-1 flex-col justify-center px-5 py-14 sm:py-20 lg:px-10 lg:py-10 xl:px-12">
        <Link
          href="/"
          className="auth-brand inline-flex w-fit items-center gap-2 text-xs font-bold tracking-[.16em] lg:gap-3 lg:text-sm"
        >
          <span className="grid size-8 place-items-center rounded-xl bg-[#d4f08a] text-[#173d30] lg:size-11 lg:rounded-2xl">
            <House size={18} />
          </span>
          HOMEFOLIO
        </Link>
        <div className="auth-copy mt-9 hidden lg:block">
          <h1 className="font-serif text-[2.9rem] leading-[1.02] tracking-[-.04em] text-balance xl:text-[3.45rem]">
            {registering ? (
              <>
                A home is better when it’s <span className="text-[#d4f08a] italic">shared.</span>
              </>
            ) : (
              <>
                Good homes run on
                <br /> <span className="text-[#d4f08a] italic">good teamwork.</span>
              </>
            )}
          </h1>
          <p className="mt-5 max-w-sm text-[15px] leading-6 text-white/80">
            {registering
              ? "Bring your people into one calm, clear space for expenses, chores, and all the bits in between."
              : "Keep the everyday details in one place, so there’s more room to enjoy being home."}
          </p>
        </div>
      </div>
      <div aria-hidden className="hidden aspect-[1.75] lg:block" />
      {landing && (
        <a
          href="#explore"
          className="auth-explore absolute bottom-9 left-12 hidden items-center gap-3 rounded-full border border-white/30 bg-[#0b281f]/60 px-5 py-3 text-sm font-semibold backdrop-blur-md transition hover:bg-[#0b281f]/85 lg:inline-flex"
        >
          Explore Homefolio <ArrowDown size={16} />
        </a>
      )}
    </section>
  );
}

export function AuthShell({
  children,
  registering = false,
  preview,
}: {
  children: React.ReactNode;
  registering?: boolean;
  preview?: React.ReactNode;
}) {
  return (
    <main className="bg-[radial-gradient(ellipse_at_top_left,#dce8d9,transparent_60%),linear-gradient(135deg,#f8f7f1,#f0ede2)] text-[#172a22]">
      <div id="sign-in" className="grid min-h-svh place-items-center p-3 sm:p-6 lg:p-8">
        <div className="auth-panel grid w-full grid-cols-1 max-w-6xl overflow-hidden rounded-[2rem] bg-white shadow-[0_32px_90px_-38px_rgba(21,48,36,.36)] ring-1 ring-black/5 lg:grid-cols-[1.04fr_1fr]">
          <AuthHero registering={registering} landing={!!preview} />
          <section className="flex min-w-0 items-center justify-center px-6 py-9 sm:px-12 sm:py-12">
            <div className="auth-form w-full min-w-0 max-w-[390px]">{children}</div>
          </section>
        </div>
        {preview && (
          <a
            href="#explore"
            className="mt-4 inline-flex items-center gap-2 py-2 text-sm font-semibold text-[#305840] lg:hidden"
          >
            Explore Homefolio <ArrowDown size={16} />
          </a>
        )}
      </div>
      {preview}
    </main>
  );
}
