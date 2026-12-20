import { Armchair, CarFront, Ellipsis, ShoppingBasket, UtensilsCrossed, Zap } from "lucide-react";
import { categoryColors, type ExpenseCategory } from "@/lib/expense-categories";

const icons = { GROCERIES: ShoppingBasket, UTILITIES: Zap, TRANSPORT: CarFront, DINING: UtensilsCrossed, HOME: Armchair, OTHER: Ellipsis };
export function CategoryIcon({ category }: { category: ExpenseCategory }) {
  const Icon = icons[category];
  return <span className="inline-grid h-10 w-10 shrink-0 place-items-center rounded-xl" style={{ color: categoryColors[category], backgroundColor: `${categoryColors[category]}1f` }}><Icon size={19} aria-hidden="true"/></span>;
}
