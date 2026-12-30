import { OUTFITS, BACKGROUNDS, THEMES } from "@/components/pets-santa/data";

export function buildPortraitPrompt(
  outfitId: string,
  backgroundId: string,
): string {
  const outfit = OUTFITS.find((item) => item.id === outfitId) ?? OUTFITS[0];
  // The outfit decides the theme, so the wording always matches the occasion.
  const theme = THEMES.find((item) => item.id === outfit.themeId) ?? THEMES[0];
  const themeBackgrounds = BACKGROUNDS.filter(
    (item) => item.themeId === theme.id,
  );
  const background =
    themeBackgrounds.find((item) => item.id === backgroundId) ??
    themeBackgrounds[0];

  return [
    `Create a ${theme.promptPortrait} portrait of the pet in the reference image.`,
    outfit.promptAccent + ".",
    background.promptPlace ??
      `Place the pet in a ${background.name} ${theme.promptScene}.`,
    "Preserve the pet's facial features, fur texture, and expression.",
    theme.promptFinish ??
      "High quality, detailed, professional pet portrait photography.",
  ].join(" ");
}
