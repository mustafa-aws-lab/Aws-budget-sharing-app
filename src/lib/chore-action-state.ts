export type ChoreActionState = {
  error: string | null;
  success: string | null;
};

export const initialChoreActionState: ChoreActionState = {
  error: null,
  success: null,
};
