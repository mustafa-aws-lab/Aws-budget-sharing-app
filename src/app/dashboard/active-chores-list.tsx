import { ChoreActions } from "@/app/dashboard/chore-actions";
import { CalendarDays, CheckCircle2, Repeat2 } from "lucide-react";

export type ActiveChore = {
  id: string;
  title: string;
  dueDate: Date;
  frequency: "ONCE" | "WEEKLY";
  assignedUser: {
    name: string;
  };
  createdByUserId: string;
};

type ActiveChoresListProps = {
  chores: ActiveChore[];
  currentUserId: string;
};

const dateFormatter = new Intl.DateTimeFormat("en-US", {
  weekday: "short",
  month: "short",
  day: "numeric",
  year: "numeric",
  timeZone: "UTC",
});

export function ActiveChoresList({ chores, currentUserId }: ActiveChoresListProps) {
  const today = new Date().toISOString().slice(0, 10);

  return (
    <section className="overflow-hidden rounded-[1.75rem] border border-[#e7e9e1] bg-white shadow-[0_15px_45px_-35px_rgba(18,57,39,.36)]">
      <div className="border-b border-[#edf0e9] px-6 py-5 sm:px-8">
        <p className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[.18em] text-[#a48662]"><CalendarDays size={14}/> HOUSEHOLD ROUTINE</p>
        <div className="mt-1 flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="text-xl font-semibold tracking-[-.025em] text-[#1b3427]">Active chores</h2>
          <p className="rounded-full bg-[#f4f3ed] px-3 py-1 text-xs font-semibold text-[#77847a]">{chores.length} open</p>
        </div>
      </div>

      {chores.length === 0 ? (
        <div className="px-6 py-12 text-center sm:px-8"><span className="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-[#f2f4ed] text-[#829274]"><CheckCircle2 size={22}/></span><p className="mt-4 text-sm text-[#829087]">
          No active chores. Add a task to get your household routine started.
        </p></div>
      ) : (
        <ul className="divide-y divide-zinc-100">
          {chores.map((chore) => {
            const dueDate = chore.dueDate.toISOString().slice(0, 10);
            const overdue = dueDate < today;

            return (
              <li key={chore.id} className="flex flex-col gap-4 px-6 py-5 transition hover:bg-[#fbfcf9] sm:px-8 lg:flex-row lg:items-center lg:justify-between">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-semibold text-[#273d30]">{chore.title}</h3>
                    <span className="inline-flex items-center gap-1 rounded-full bg-[#f0eff8] px-2.5 py-1 text-[11px] font-semibold text-[#6f6b96]">
                      <Repeat2 size={12}/>
                      {chore.frequency === "WEEKLY" ? "Weekly" : "One time"}
                    </span>
                  </div>
                  <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm">
                    <span className="text-[#748078]">Assigned to <span className="font-semibold text-[#53685b]">{chore.assignedUser.name}</span></span>
                    <span className={overdue ? "font-semibold text-[#b6473c]" : "text-[#849188]"}>
                      {overdue ? "Overdue · " : "Due "}{dateFormatter.format(chore.dueDate)}
                    </span>
                  </div>
                  {chore.frequency === "WEEKLY" && (
                    <p className="mt-1 text-xs text-[#929c95]">
                      Completing this moves the due date forward 7 days and rotates the assignee.
                    </p>
                  )}
                </div>
                <ChoreActions choreId={chore.id} frequency={chore.frequency} canDelete={chore.createdByUserId === currentUserId} />
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
