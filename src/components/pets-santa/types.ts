/**
 * Costume My Pet Types Definitions
 */

export type ThemeId = 'christmas' | 'valentine' | 'birthday' | 'halloween' | 'storybook' | 'classic';

// An occasion. Each outfit and background belongs to one theme through themeId.
export interface Theme {
  id: ThemeId;
  name: string; // Shown on the theme button
  emoji: string;
  label: string; // Used in "Create a ... Portrait"
  promptPortrait: string; // Completes "Create a ... portrait of the pet"
  promptScene: string; // Completes "Place the pet in a <background name> ..."
  promptFinish?: string; // Replaces the last line of the prompt, which asks for a photograph
  outfitTitle?: string; // Replaces "Choose an outfit"
  outfitHint?: string; // Replaces "Pick what your pet will wear."
}

export interface Outfit {
  id: string; // Unique across all themes; saved with each portrait
  themeId: ThemeId;
  name: string;
  emoji: string;
  iconName: string;
  tagline: string;
  promptAccent: string;
}

export interface BackgroundOption {
  id: string; // Unique across all themes; saved with each portrait
  themeId: ThemeId;
  name: string;
  style: string;
  colorClass: string;
  promptPlace?: string; // Replaces the whole "Place the pet in a ..." sentence
  emoji: string;
}

export interface PresetPet {
  id: string;
  name: string;
  species: 'dog' | 'cat' | 'rabbit' | 'corgi';
  breed: string;
  imageUrl: string;
}

export interface StickerInstance {
  id: string;
  type: 'emoji' | 'text' | 'preset_outfit';
  content: string; // Emoji character, preset outfit identifier, or text value
  label?: string; // Human readable name
  x: number; // Percent coordinate from left (0 to 100)
  y: number; // Percent coordinate from top (0 to 100)
  scale: number; // Scalar scaling factor, e.g. 1.2
  rotation: number; // Rotation angle in degrees, e.g. -15
  color?: string; // For text sticker
  fontSize?: number; // Base font size
}

export interface Testimonial {
  id: string;
  rating: number;
  quote: string;
  author: string;
  role: string;
  avatarUrl: string;
}

export interface Feature {
  id: string;
  title: string;
  description: string;
  icon: string;
}

export interface FAQ {
  id: string;
  question: string;
  answer: string;
}
