import Link from "next/link";
import { ArrowRight, ArrowUp, Check, ShoppingBasket, Repeat2 } from "lucide-react";

export function LandingPreview() {
  return (
    <section
      id="explore"
      aria-labelledby="preview-title"
      className="mx-auto max-w-6xl px-5 pt-12 pb-16 sm:px-8 lg:pt-20 lg:pb-24"
    >
      <div className="text-center">
        <p className="text-xs font-bold uppercase tracking-[.2em] text-[#42634f]">Inside Homefolio</p>
        <h2 id="preview-title" className="mt-4 font-serif text-4xl tracking-[-.045em] sm:text-6xl">
          A little less to <em className="text-[#467058]">keep track of.</em>
        </h2>
      </div>
      <div className="mt-10 grid gap-5 md:grid-cols-3">
        <article className="preview-card bg-white">
          <div aria-hidden="true" className="rounded-2xl bg-[#f0f5ec] p-4">
            <div className="flex items-center gap-2 text-sm font-semibold">
              <ShoppingBasket size={18} /> Groceries <span className="ml-auto">$84</span>
            </div>
            <div className="mt-4 flex items-center justify-between border-t border-black/10 pt-3">
              <div className="flex -space-x-1.5">
                {["A", "J", "M"].map((letter) => (
                  <span
                    key={letter}
                    className="grid size-8 place-items-center rounded-full border-2 border-[#f0f5ec] bg-[#d6eab7] text-xs font-bold even:bg-[#f3d5b9] last:bg-[#d0e0ef]"
                  >
                    {letter}
                  </span>
                ))}
              </div>
              <span className="text-sm">$28 each</span>
            </div>
          </div>
          <h3>Split the bill</h3>
          <p>Choose who shared a purchase and attach a photo of the receipt.</p>
        </article>
        <article className="preview-card trend-card text-white">
          <div
            aria-hidden="true"
            className="flex h-[126px] items-end justify-between gap-2 rounded-2xl bg-white/5 p-4"
          >
            {[38, 62, 52, 83, 65, 96].map((height, i) => (
              <span
                key={i}
                className="preview-bar flex-1 rounded-md bg-[#90bc96] last:bg-[#d4f08a]"
                style={{ height: height + "%" }}
              />
            ))}
          </div>
          <h3>See where it went</h3>
          <p>Compare six months of spending and check how much of this month’s budget is left.</p>
        </article>
        <article className="preview-card bg-white">
          <div
            aria-hidden="true"
            className="flex h-[126px] flex-col justify-center gap-4 rounded-2xl bg-[#fbf4e6] p-4 text-sm font-semibold"
          >
            <div className="flex items-center gap-2">
              <span className="grid size-6 place-items-center rounded-full bg-[#315f49] text-white">
                <Check size={15} />
              </span>
              <s>Take out recycling</s>
            </div>
            <div className="flex items-center gap-2">
              <Repeat2 size={22} /> Water the plants
            </div>
          </div>
          <h3>Take turns</h3>
          <p>Set up a weekly chore once. Each time it’s done, the next person takes over.</p>
        </article>
      </div>
      <div className="mt-10 flex flex-wrap items-center justify-center gap-6 text-sm font-semibold">
        <Link
          href="/register"
          className="inline-flex items-center gap-3 rounded-xl bg-[#1d4937] px-6 py-4 text-white transition hover:bg-[#123526]"
        >
          Create an account <ArrowRight size={17} />
        </Link>
        <a href="#sign-in" className="inline-flex items-center gap-2 py-3 text-[#315f49]">
          Back to sign in <ArrowUp size={16} />
        </a>
      </div>
    </section>
  );
}
