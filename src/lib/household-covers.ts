export const householdCovers = ["COZY", "CITY", "GARDEN"] as const;
export type HouseholdCover = typeof householdCovers[number];
export const coverDetails: Record<HouseholdCover, { label: string; image: string }> = {
  COZY: { label: "Cozy cottage", image: "/illustrations/cozy-home.svg" },
  CITY: { label: "City apartment", image: "/illustrations/city-home.svg" },
  GARDEN: { label: "Garden retreat", image: "/illustrations/garden-home.svg" },
};
