export const householdCovers = ["COZY", "CITY", "GARDEN"] as const;
export type HouseholdCover = typeof householdCovers[number];
export const coverDetails: Record<HouseholdCover, { label: string; image: string }> = {
  COZY: { label: "Cozy cottage", image: "/illustrations/cozy-home.webp" },
  CITY: { label: "City apartment", image: "/illustrations/city-home.webp" },
  GARDEN: { label: "Garden retreat", image: "/illustrations/garden-home.webp" },
};
