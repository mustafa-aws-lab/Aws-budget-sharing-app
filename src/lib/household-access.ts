export function canManageCreatedRecord(currentUserId: string, createdByUserId: string) {
  return currentUserId === createdByUserId;
}
