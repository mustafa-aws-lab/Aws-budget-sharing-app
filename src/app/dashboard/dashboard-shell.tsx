import { DashboardMotion } from "./dashboard-motion";
import Link from "next/link";

import { type ReactNode } from "react";
import { House, LayoutGrid, ReceiptText, ListChecks, Settings2, LogOut } from "lucide-react";
import { signOutAction } from "@/app/actions/auth";

const sections = [
  ["overview", "Overview", LayoutGrid],
  ["expenses", "Expenses", ReceiptText],
  ["chores", "Chores", ListChecks],
  ["settings", "Household", Settings2],
] as const;

export function DashboardShell({ panels, name, tab }: {
  tab?: string | string[];
  panels: Record<typeof sections[number][0], ReactNode>;
  name: string;
}) {
  const current = sections.find(([key]) => key === tab)?.[0] ?? "overview";
  return (
    <main className="dashboard min-h-svh bg-[#f4f6f2] pb-16 text-[#162f27]">
      <header className="sticky top-0 z-20 border-b border-[#dae3dc] bg-white/95 backdrop-blur-lg">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-y-2 px-4 py-3 sm:px-8 lg:py-4">
          <Link href="/dashboard" className="flex items-center gap-2.5 text-xs font-black tracking-[.16em]"><span className="grid size-9 place-items-center rounded-xl bg-[#153f32] text-[#d4f08a]"><House size={19}/></span> HOMEFOLIO</Link>
          <nav className="order-last flex w-full justify-between gap-1 md:order-none md:w-auto" aria-label="Dashboard">
            {sections.map(([key,label,Icon]) => <Link key={key} href={"/dashboard?tab="+key} aria-current={current === key ? "page" : undefined}
              className="flex flex-auto whitespace-nowrap items-center justify-center gap-2 rounded-xl px-1 py-2.5 text-xs font-semibold text-[#53685f] hover:bg-[#f3f6f1] aria-current:bg-[#e6f1e6] aria-current:text-[#184831] sm:px-3 sm:text-sm">
              <Icon className="hidden lg:block" size={16}/>{label}
            </Link>)}
          </nav>
          <div className="flex items-center gap-3">
            <span title={name} className="grid size-9 place-items-center rounded-full bg-[#f9e7c6] text-sm font-bold text-[#74471d]">{name.slice(0,1).toUpperCase()}</span>
            <form action={signOutAction}><button className="flex items-center gap-2 text-xs font-semibold text-[#52665d]" title="Sign out" aria-label="Sign out"><LogOut size={17}/><span className="hidden xl:block">Sign out</span></button></form>
          </div>
        </div>
      </header>
      <DashboardMotion key={current}>{panels[current]}</DashboardMotion>
    </main>
  );
}
