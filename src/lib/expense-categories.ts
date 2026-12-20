export const expenseCategories = ["GROCERIES", "UTILITIES", "TRANSPORT", "DINING", "HOME", "OTHER"] as const;
export type ExpenseCategory = typeof expenseCategories[number];
export const categoryLabels: Record<ExpenseCategory, string> = {
  GROCERIES: "Groceries", UTILITIES: "Utilities", TRANSPORT: "Transport", DINING: "Dining", HOME: "Home", OTHER: "Other",
};
export const categoryColors: Record<ExpenseCategory, string> = {
  GROCERIES: "#527d54", UTILITIES: "#b78341", TRANSPORT: "#527d86", DINING: "#b66c54", HOME: "#80749a", OTHER: "#78877a",
};
