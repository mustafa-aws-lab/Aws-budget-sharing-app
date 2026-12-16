import { ChoreActions } from "@/app/dashboard/chore-actions";

export type ActiveChore = {
  id: string;
  title: string;
  dueDate: Date;
  frequency: "ONCE" | "WEEKLY";
  assignedUser: {
    name: string;
  };
};

type ActiveChoresListProps = {
  chores: ActiveChore[];
};

const dateFormatter = new Intl.DateTimeFormat("en-US", {
  weekday: "short",
  month: "short",
  day: "numeric",
  year: "numeric",
  timeZone: "UTC",
});

export function ActiveChoresList({ chores }: ActiveChoresListProps) {
  const today = new Date().toISOString().slice(0, 10);

  return (
    <section className="overflow-hidden rounded-3xl border border-zinc-200 bg-white shadow-sm">
      <div className="border-b border-zinc-100 px-6 py-5 sm:px-8">
        <p className="text-sm font-semibold text-emerald-800">HOUSEHOLD ROUTINE</p>
        <div className="mt-1 flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="text-xl font-semibold text-zinc-950">Active chores</h2>
          <p className="text-sm text-zinc-500">{chores.length} open</p>
        </div>
      </div>

      {chores.length === 0 ? (
        <p className="px-6 py-10 text-center text-sm text-zinc-500 sm:px-8">
          No active chores. Add a task to get your household routine started.
        </p>
      ) : (
        <ul className="divide-y divide-zinc-100">
          {chores.map((chore) => {
            const dueDate = chore.dueDate.toISOString().slice(0, 10);
            const overdue = dueDate < today;

            return (
              <li key={chore.id} className="flex flex-col gap-4 px-6 py-5 sm:px-8 lg:flex-row lg:items-center lg:justify-between">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-semibold text-zinc-950">{chore.title}</h3>
                    <span className="rounded-full bg-violet-50 px-2.5 py-1 text-xs font-semibold text-violet-800">
                      {chore.frequency === "WEEKLY" ? "Weekly" : "One time"}
                    </span>
                  </div>
                  <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm">
                    <span className="text-zinc-600">Assigned to {chore.assignedUser.name}</span>
                    <span className={overdue ? "font-semibold text-rose-700" : "text-zinc-500"}>
                      {overdue ? "Overdue · " : "Due "}{dateFormatter.format(chore.dueDate)}
                    </span>
                  </div>
                  {chore.frequency === "WEEKLY" && (
                    <p className="mt-1 text-xs text-zinc-500">
                      Completing this moves the due date forward 7 days and rotates the assignee.
                    </p>
                  )}
                </div>
                <ChoreActions choreId={chore.id} frequency={chore.frequency} />
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
