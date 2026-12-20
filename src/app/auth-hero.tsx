import Image from "next/image";
import Link from "next/link";
import { House } from "lucide-react";

export function AuthHero({ registering = false }: { registering?: boolean }) {
  return (
    <section className="relative isolate flex flex-col overflow-hidden bg-[#182e1d] text-white">
      <Image
        src="/illustrations/homefolio.webp"
        alt=""
        width={1086}
        height={1448}
        loading="eager"
        sizes="(min-width: 1200px) 622px, (min-width: 1024px) 54vw, 250px"
        className="absolute right-0 bottom-0 -z-10 w-[51%] max-w-[250px] [mask-image:linear-gradient(to_right,transparent,black_20%)] lg:w-full lg:max-w-none lg:[mask-image:linear-gradient(to_bottom,transparent,black_43%)]"
      />
      <div className="flex flex-1 flex-col justify-center px-5 py-[16%] sm:py-20 lg:px-10 lg:py-10 xl:px-12">
        <Link href="/" className="inline-flex w-fit items-center gap-2 text-xs font-bold tracking-[.16em] lg:gap-3 lg:text-sm">
          <span className="grid size-8 place-items-center rounded-xl bg-[#d4f08a] text-[#173d30] lg:size-11 lg:rounded-2xl"><House size={18} /></span>
          HOMEFOLIO
        </Link>
        <div className="mt-9 hidden lg:block">
          <h1 className="font-serif text-[2.9rem] leading-[1.02] tracking-[-.04em] text-balance xl:text-[3.45rem]">
            {registering ? <>A home is better when it’s <span className="text-[#d4f08a] italic">shared.</span></> : <>Good homes run on<br /> <span className="text-[#d4f08a] italic">good teamwork.</span></>}
          </h1>
          <p className="mt-5 max-w-sm text-[15px] leading-6 text-white/80">
            {registering
              ? "Bring your people into one calm, clear space for expenses, chores, and all the bits in between."
              : "Keep the everyday details in one place, so there’s more room to enjoy being home."}
          </p>
        </div>
      </div>
      <div aria-hidden className="hidden aspect-[1.45] lg:block" />
    </section>
  );
}

export function AuthShell({ children, registering = false }: { children: React.ReactNode; registering?: boolean }) {
  return (
    <main className="grid min-h-svh place-items-center bg-[radial-gradient(ellipse_at_top_left,#dce8d9,transparent_60%),linear-gradient(135deg,#f8f7f1,#f0ede2)] p-3 text-[#172a22] sm:p-6 lg:p-8">
      <div className="grid w-full grid-cols-1 max-w-6xl overflow-hidden rounded-[2rem] bg-white shadow-[0_32px_90px_-38px_rgba(21,48,36,.36)] ring-1 ring-black/5 lg:grid-cols-[1.04fr_1fr]">
        <AuthHero registering={registering} />
        <section className="flex min-w-0 items-center justify-center px-6 py-9 sm:px-12 sm:py-12">
          <div className="w-full min-w-0 max-w-[390px]">{children}</div>
        </section>
      </div>
    </main>
  );
}
