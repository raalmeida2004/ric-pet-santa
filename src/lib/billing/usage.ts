import { OUTFITS } from "@/components/pets-santa/data";

const PREFIX = "Portrait: ";

// The look is written into the credit history, so the sales report still knows
// it after the customer deletes the portrait.
export function usageDescription(outfitId: string | null): string {
  const outfit = OUTFITS.find((item) => item.id === outfitId);
  return outfit ? PREFIX + outfit.name : "Portrait generation";
}

/** The name of the look a credit was spent on, or null if it wasn't recorded. */
export function lookName(
  outfitId: string | null,
  description: string | null,
): string | null {
  const outfit = OUTFITS.find((item) => item.id === outfitId);
  if (outfit) return outfit.name;
  return description?.startsWith(PREFIX) ? description.slice(PREFIX.length) : null;
}
