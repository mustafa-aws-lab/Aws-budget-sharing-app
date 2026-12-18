export function everyoneAcknowledged(people: readonly { acknowledgedAt: Date | null }[]) {
  return people.length > 0 && people.every((person) => person.acknowledgedAt !== null);
}
