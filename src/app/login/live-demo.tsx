"use client";

import { useState } from "react";
import { Check, Plus, RotateCcw, Trash2 } from "lucide-react";
import { dollarsToCents, formatCurrencyFromCents as cash } from "@/lib/currency";
import { splitEvenly } from "@/lib/expense-split";

const members = ["Alex", "Noor", "Sam"];
const initial = [
  { title: "Groceries", amount: 8450, people: members },
  { title: "Electricity", amount: 12900, people: members },
  { title: "Dinner", amount: 5600, people: members.slice(0, 2) },
];
const tasks = ["Water the plants", "Take out recycling", "Clean the kitchen"];
const budget = 50000;

export function LiveDemo({ urdu }: { urdu: boolean }) {
  const [bills, setBills] = useState(initial);
  const [done, setDone] = useState([false, true, false]);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const total = bills.reduce((sum, bill) => sum + bill.amount, 0);
  const t = (en: string, ur: string) => (urdu ? ur : en);
  function reset() {
    document.querySelector<HTMLFormElement>("#demo-expense")?.reset();
    setBills(initial);
    setDone([false, true, false]);
    setError("");
    setMessage(t("Sample household restored.", "مثال بحال ہو گئی۔"));
  }
  return (
    <section id="demo" className="tour-block">
      <div className="tour-title">
        <p>{t("Live demo", "لائیو ڈیمو")}</p>
        <h2>{t("Try a day at Willow House.", "ولو ہاؤس میں ایک دن آزمائیں۔")}</h2>
        <span>
          {t(
            "No account needed. Sample changes stay on this page and clear on refresh.",
            "اکاؤنٹ کی ضرورت نہیں۔ تبدیلیاں صرف اس صفحے پر رہیں گی اور ریفریش کرنے پر ختم ہو جائیں گی۔",
          )}
        </span>
      </div>
      <div className="demo-grid">
        <div className="demo-summary">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3>{t("Monthly spending", "ماہانہ خرچ")}</h3>
            <button
              type="button"
              className="inline-flex items-center gap-1.5 rounded-full border border-white/30 px-3 py-1 text-xs"
              onClick={reset}
            >
              <RotateCcw size={13} />
              {t("Reset demo", "دوبارہ شروع کریں")}
            </button>
          </div>
          <strong className="my-4 block text-4xl tabular-nums" dir="ltr">
            {cash(total)}
          </strong>
          <div className="h-2 overflow-hidden rounded-full bg-white/15">
            <div
              className="h-full rounded-full transition-[width] duration-700"
              style={{
                width: Math.min(100, (total / budget) * 100) + "%",
                background: total > budget ? "#ffab89" : "#efd194",
              }}
            />
          </div>
          <p className="mt-3 text-sm">
            {cash(Math.abs(budget - total))}{" "}
            {total > budget ? t("over budget", "بجٹ سے زیادہ") : t("left", "باقی")} · {cash(budget)}{" "}
            {t("budget", "بجٹ")}
          </p>
          <div className="my-6 grid grid-cols-3 gap-2">
            {members.map((person) => (
              <div key={person} className="rounded-xl bg-white/10 p-2 text-center text-sm">
                <span>{person}</span>
                <strong className="mt-1 block" dir="ltr">
                  {cash(
                    bills.reduce(
                      (sum, b) =>
                        sum + (splitEvenly(b.amount, b.people).find((s) => s.userId === person)?.shareCents ?? 0),
                      0,
                    ),
                  )}
                </strong>
              </div>
            ))}
          </div>
          <h3>{t("Weekly chores", "ہفتہ وار کام")}</h3>
          {tasks.map((task, i) => (
            <button
              key={task}
              type="button"
              aria-pressed={done[i]}
              onClick={() => setDone(done.map((d, j) => (j === i ? !d : d)))}
              className="mt-3 flex w-full items-center gap-3 text-sm"
            >
              <span className="grid size-6 place-items-center rounded-full border border-white/50">
                {done[i] && <Check size={15} />}
              </span>
              <span className={done[i] ? "line-through opacity-70" : ""}>
                {t(task, ["پودوں کو پانی دیں", "ری سائیکلنگ باہر رکھیں", "باورچی خانہ صاف کریں"][i])}
              </span>
              <span className="ms-auto text-xs text-[#efd194]">{members[i]}</span>
            </button>
          ))}
        </div>
        <div className="demo-entry">
          <h3>{t("Split an expense", "خرچ تقسیم کریں")}</h3>
          <form
            id="demo-expense"
            onSubmit={(event) => {
              event.preventDefault();
              const data = new FormData(event.currentTarget);
              const title = String(data.get("title")).trim();
              const amount = dollarsToCents(String(data.get("amount")));
              const people = data.getAll("people").map(String);
              if (!title || !amount || !people.length) {
                setError(
                  t(
                    "Enter a name, a positive amount and at least one person.",
                    "نام، رقم اور کم از کم ایک شخص منتخب کریں۔",
                  ),
                );
                return;
              }
              setBills([{ title, amount, people }, ...bills]);
              setError("");
              setMessage(t("Expense added. Shares updated.", "خرچ شامل اور حصے تقسیم ہو گئے۔"));
              event.currentTarget.reset();
            }}
          >
            <div className="mt-4 grid grid-cols-[1.4fr_1fr] gap-2">
              <label>
                {t("Description", "تفصیل")}
                <input name="title" maxLength={60} placeholder={t("Coffee", "کافی")} required />
              </label>
              <label>
                {t("Amount ($)", "رقم ($)")}
                <input
                  name="amount"
                  type="number"
                  inputMode="decimal"
                  min=".01"
                  max="999999"
                  step=".01"
                  placeholder="18.00"
                  required
                />
              </label>
            </div>
            <fieldset className="my-4">
              <legend className="mb-2 text-xs font-bold">{t("Split between", "حصے دار")}</legend>
              {members.map((name) => (
                <label className="me-4 inline-flex items-center gap-1.5" key={name}>
                  <input type="checkbox" defaultChecked value={name} name="people" />
                  {name}
                </label>
              ))}
            </fieldset>
            {error && (
              <p role="alert" className="mb-2 text-sm text-red-600">
                {error}
              </p>
            )}
            <button className="gold-button w-full">
              <Plus size={16} />
              {t("Add sample expense", "مثالی خرچ شامل کریں")}
            </button>
          </form>
          <p className="sr-only" role="status">
            {message}
          </p>
          <ul className="mt-4 max-h-44 overflow-y-auto">
            {bills.map((bill, i) => (
              <li key={i} className="flex items-center gap-2 border-t border-current/10 py-1.5 text-sm">
                <span className="min-w-0 flex-1 truncate">{bill.title}</span>
                <strong>{cash(bill.amount)}</strong>
                <button
                  type="button"
                  aria-label={t("Remove ", "حذف کریں ") + bill.title}
                  className="grid size-8 place-items-center"
                  onClick={() => {
                    setBills(bills.filter((_, index) => index !== i));
                    setMessage(t("Expense removed.", "خرچ حذف ہوا۔"));
                  }}
                >
                  <Trash2 size={15} />
                </button>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
