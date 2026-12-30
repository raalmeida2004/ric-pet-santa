// Wording that changes with the season: "christmas" shows during the dates in
// src/lib/season.ts and "everyday" shows the rest of the year.
const christmas = {
  metaTitle: 'Pet Pixie Studio - AI Christmas Portrait Generator',
  metaDescription:
    'Upload a photo and instantly dress your pet in Santa, Elf, or Reindeer outfits—perfect for holiday cards and family letters.',
  logo: '/pets-santa-logo.svg',
  authOrnaments: ['❄️', '🎄'],
  signInLine: 'Sign in to continue creating festive pet portraits',
  signUpLine: 'Join Pet Pixie Studio and start making festive pet portraits',
  showcaseTitle: 'AI Christmas Pet Photo Templates',
  showcaseText:
    'Upload a photo of your pet and let AI turn it into a festive holiday portrait. Dress your pet in Santa, Elf, or Reindeer outfits, add cozy winter scenes, Christmas trees, lights, and gifts—no manual photoshop editing needed.',
  featuresLine:
    'Everything you need to create festive pet portraits in seconds. Our AI handles the lighting, shadows, and composition.',
  promoTitle: 'Built for the Holidays',
  promoText:
    "Pet Pixie Studio helps you turn everyday pet snaps into festive high-fidelity holiday portraits you'll actually want to share. No complicated canvas tools, editing skills, or layout experience—just upload and generate.",
  promoBullet: 'Perfect for holiday greetings, card prints, and gifts',
  promoOrnaments: '🎄❄️',
  faqLine: 'Common questions about Pet Pixie Studio holiday portraits.',
  ctaPortrait: 'Christmas Portrait',
  ctaText:
    'Upload a photo of your cozy puppy, fluffy cat, or cute pet companion and generate your first festive card look in seconds.',
  ctaOrnaments: ['❄️', '🔔'],
  footerText:
    'Make beautiful, customizable holiday portraits in seconds. Dress your furry friends in high-fidelity Christmas outfits.',
  footerLove: 'Made with holiday love 🐾',
  pricingBadge: '🎁 Holiday Special: 2026 Season',
  pricingTitle: "Bring Christmas Joy to Your Pet's Photo",
  pricingText:
    'One simple pack. Top up your credits and generate festive portraits whenever inspiration strikes—no recurring subscriptions.',
  packName: 'Holiday Pack',
  packCredits: '200 Holiday Credits',
};

const everyday: typeof christmas = {
  metaTitle: 'Pet Pixie Studio - AI Pet Portrait Generator',
  metaDescription:
    'Upload a photo and dress your pet up for a birthday, Valentine’s Day, Halloween, or a storybook adventure.',
  logo: '/pet-pixie-logo.svg',
  authOrnaments: ['✨', '🐾'],
  signInLine: 'Sign in to continue creating pet portraits',
  signUpLine: 'Join Pet Pixie Studio and start making pet portraits',
  showcaseTitle: 'A Look for Every Occasion',
  showcaseText:
    'Upload a photo of your pet, pick a theme, and let AI do the dressing up. No photo editing needed.',
  featuresLine:
    'Everything you need to create pet portraits. Our AI handles the lighting, shadows, and composition.',
  promoTitle: 'Built for Every Occasion',
  promoText:
    "Pet Pixie Studio helps you turn everyday pet snaps into portraits you'll actually want to share. No complicated canvas tools, editing skills, or layout experience—just upload and generate.",
  promoBullet: 'Perfect for birthdays, greeting cards, and gifts',
  promoOrnaments: '✨🐾',
  faqLine: 'Common questions about Pet Pixie Studio portraits.',
  ctaPortrait: 'Next Portrait',
  ctaText:
    'Upload a photo of your puppy, cat, or other pet companion and generate your first look.',
  ctaOrnaments: ['✨', '🐾'],
  footerText:
    'Make beautiful, customizable pet portraits. Dress your furry friends up for birthdays, special days, and storybook adventures.',
  footerLove: 'Made with love 🐾',
  pricingBadge: '✨ One simple pack',
  pricingTitle: "Bring Some Magic to Your Pet's Photo",
  pricingText:
    'Top up your credits and generate portraits whenever inspiration strikes—no recurring subscriptions.',
  packName: 'Pixie Pack',
  packCredits: '200 Credits',
};

export const SITE_COPY = { christmas, everyday };
