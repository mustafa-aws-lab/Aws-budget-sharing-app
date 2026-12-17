const millisecondsInWeek = 7 * 24 * 60 * 60 * 1000;

export function nextWeeklyChoreTurn(memberIds: readonly string[], assignedUserId: string, dueDate: Date) {
  if (memberIds.length === 0) throw new Error("At least one household member is required.");
  const index = memberIds.indexOf(assignedUserId);
  return {
    assignedUserId: memberIds[index < 0 ? 0 : (index + 1) % memberIds.length],
    dueDate: new Date(dueDate.getTime() + millisecondsInWeek),
  };
}
