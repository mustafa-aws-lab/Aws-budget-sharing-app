export type ExpenseActionState = {
  error: string | null;
  success: string | null;
};

export const initialExpenseActionState: ExpenseActionState = {
  error: null,
  success: null,
};
