import { Theme, Outfit, BackgroundOption, PresetPet, Feature, Testimonial, FAQ } from './types';

// The occasions a portrait can be made for. To add one: add its id to ThemeId in
// types.ts, a row here, then outfits and backgrounds below that use its themeId.
export const THEMES: Theme[] = [
  {
    id: 'christmas',
    name: 'Christmas',
    emoji: '🎄',
    label: 'Christmas',
    promptPortrait: 'festive, photorealistic Christmas',
    promptScene: 'holiday scene with warm festive lighting, seasonal decorations, and cozy Christmas atmosphere'
  },
  {
    id: 'storybook',
    name: 'Storybook',
    emoji: '📖',
    label: 'Storybook',
    promptPortrait: 'whimsical, photorealistic storybook',
    promptScene: 'scene with cinematic lighting, rich storybook details, and an adventurous atmosphere'
  },
  {
    id: 'classic',
    name: 'Classic',
    emoji: '🖼️',
    label: 'Classic',
    promptPortrait: 'timeless, elegant',
    promptScene: 'setting with soft, flattering light and a calm, dignified atmosphere',
    promptFinish: 'High quality, detailed, professional pet portrait. Do not add any writing or signature.',
    outfitTitle: 'Choose a style',
    outfitHint: 'Keep your pet natural, or dress it up as a gentleman or a lady.'
  },
  {
    id: 'birthday',
    name: 'Birthday',
    emoji: '🎂',
    label: 'Birthday',
    promptPortrait: 'joyful, photorealistic birthday',
    promptScene: 'scene with bright cheerful lighting, colorful birthday decorations, and a happy party atmosphere'
  },
  {
    id: 'valentine',
    name: "Valentine's",
    emoji: '💝',
    label: 'Valentine',
    promptPortrait: "sweet, photorealistic Valentine's Day",
    promptScene: "scene with soft romantic lighting, tasteful red and pink Valentine's Day decorations, and a loving atmosphere"
  },
  {
    id: 'halloween',
    name: 'Halloween',
    emoji: '🎃',
    label: 'Halloween',
    promptPortrait: 'playful, photorealistic Halloween',
    promptScene: 'scene with moody golden lighting, friendly Halloween decorations, and a fun, not scary, atmosphere'
  }
];

// Christmas is offered only in season. The first theme left is the one preselected.
export const themesFor = (isChristmas: boolean) =>
  THEMES.filter((theme) => isChristmas || theme.id !== 'christmas');

// Outfits shown in the studio, grouped by theme
export const OUTFITS: Outfit[] = [
  {
    id: 'santa',
    themeId: 'christmas',
    name: "Santa's Suit",
    emoji: '🧑‍🎄',
    iconName: 'SantaSuit',
    tagline: "SANTA'S SUIT",
    promptAccent: 'dressed in a plush crimson velvet Santa Claus suit with fuzzy white trim, complete with a floppy matching Santa hat on its head'
  },
  {
    id: 'elf',
    themeId: 'christmas',
    name: 'Elf Costume',
    emoji: '🧝',
    iconName: 'ElfCostume',
    tagline: 'ELF COSTUME',
    promptAccent: 'attired in a whimsical green and red velvet elf tunic with golden shiny jingle bells, and an adorable pointed helper hat with ears'
  },
  {
    id: 'reindeer',
    themeId: 'christmas',
    name: 'Reindeer Hoodie',
    emoji: '🦌',
    iconName: 'ReindeerHoodie',
    tagline: 'REINDEER HOODIE',
    promptAccent: 'wearing a soft brown fleece reindeer hoody with plush reindeer antlers, soft white belly patch, and a tiny shiny red nose badge'
  },
  {
    id: 'sweater',
    themeId: 'christmas',
    name: 'Cozy Sweater',
    emoji: '🧥',
    iconName: 'CozySweater',
    tagline: 'COZY SWEATER',
    promptAccent: 'wearing a bulky hand-crafted knitted retro Christmas wool sweater with charming red, green, and white Nordic winter snowflake designs'
  },
  {
    id: 'winter',
    themeId: 'christmas',
    name: 'Winter Wonderland',
    emoji: '❄️',
    iconName: 'WinterWonderland',
    tagline: 'WINTER WONDERLAND',
    promptAccent: 'wrapped snugly in a vibrant red and green knit holiday scarf with thick matching winter earmuffs, sitting happily'
  },
  {
    id: 'gift',
    themeId: 'christmas',
    name: 'Gift Box Surprise',
    emoji: '🎁',
    iconName: 'GiftBoxSurprise',
    tagline: 'GIFT BOX SURPRISE',
    promptAccent: 'nestled inside a giant glistening green and red striped gift wrapping paper catalog box, crowned with a large gold decorative silk bow'
  },
  {
    id: 'cupid',
    themeId: 'valentine',
    name: 'Cupid Wings',
    emoji: '💘',
    iconName: 'CupidWings',
    tagline: 'CUPID WINGS',
    promptAccent: 'wearing small fluffy white cupid wings and a soft red sash decorated with tiny gold hearts'
  },
  {
    id: 'bow-tie',
    themeId: 'valentine',
    name: 'Dapper Bow Tie',
    emoji: '🎀',
    iconName: 'DapperBowTie',
    tagline: 'DAPPER BOW TIE',
    promptAccent: 'wearing a smart red satin bow tie and a neat little black velvet waistcoat with a rose in the pocket'
  },
  {
    id: 'heart-sweater',
    themeId: 'valentine',
    name: 'Heart Sweater',
    emoji: '💗',
    iconName: 'HeartSweater',
    tagline: 'HEART SWEATER',
    promptAccent: 'wearing a cozy hand-knitted pink sweater with a pattern of small red hearts'
  },
  {
    id: 'party-hat',
    themeId: 'birthday',
    name: 'Party Hat',
    emoji: '🥳',
    iconName: 'PartyHat',
    tagline: 'PARTY HAT',
    promptAccent: 'wearing a colorful striped cone party hat with a fluffy pom-pom on top and a matching party bandana'
  },
  {
    id: 'birthday-crown',
    themeId: 'birthday',
    name: 'Birthday Crown',
    emoji: '👑',
    iconName: 'BirthdayCrown',
    tagline: 'BIRTHDAY CROWN',
    promptAccent: 'wearing a sparkling gold birthday crown and a shiny blue satin sash'
  },
  {
    id: 'confetti-tuxedo',
    themeId: 'birthday',
    name: 'Party Tuxedo',
    emoji: '🎉',
    iconName: 'PartyTuxedo',
    tagline: 'PARTY TUXEDO',
    promptAccent: 'wearing a smart little black tuxedo with a rainbow confetti-patterned bow tie'
  },
  {
    id: 'pumpkin',
    themeId: 'halloween',
    name: 'Pumpkin Suit',
    emoji: '🎃',
    iconName: 'PumpkinSuit',
    tagline: 'PUMPKIN SUIT',
    promptAccent: 'wearing a round plush orange pumpkin costume with a little green leaf collar and stem hat'
  },
  {
    id: 'wizard',
    themeId: 'halloween',
    name: 'Little Wizard',
    emoji: '🧙',
    iconName: 'LittleWizard',
    tagline: 'LITTLE WIZARD',
    promptAccent: 'wearing a flowing purple wizard robe with silver stars and a matching tall pointed hat'
  },
  {
    id: 'vampire',
    themeId: 'halloween',
    name: 'Friendly Vampire',
    emoji: '🧛',
    iconName: 'FriendlyVampire',
    tagline: 'FRIENDLY VAMPIRE',
    promptAccent: 'wearing a black satin vampire cape with a tall red-lined collar and a small ruby medallion'
  },
  {
    id: 'royal',
    themeId: 'storybook',
    name: 'Royal Robe',
    emoji: '🤴',
    iconName: 'RoyalRobe',
    tagline: 'ROYAL ROBE',
    promptAccent: 'wearing a regal deep blue velvet robe with white fur trim and a small golden jeweled crown'
  },
  {
    id: 'superhero',
    themeId: 'storybook',
    name: 'Superhero Cape',
    emoji: '🦸',
    iconName: 'SuperheroCape',
    tagline: 'SUPERHERO CAPE',
    promptAccent: 'wearing a bright red superhero cape and a blue suit with a gold paw print emblem on the chest'
  },
  {
    id: 'astronaut',
    themeId: 'storybook',
    name: 'Astronaut Suit',
    emoji: '🧑‍🚀',
    iconName: 'AstronautSuit',
    tagline: 'ASTRONAUT SUIT',
    promptAccent: 'wearing a detailed white astronaut suit with colorful mission patches and an open helmet collar'
  },
  {
    id: 'knight',
    themeId: 'storybook',
    name: 'Knight Armor',
    emoji: '🛡️',
    iconName: 'KnightArmor',
    tagline: 'KNIGHT ARMOR',
    promptAccent: 'wearing a detailed suit of polished steel knight armor made to fit its body, with riveted shoulder plates, leg guards, and black leather straps, and with its head and paws uncovered'
  },
  {
    id: 'oil-painting',
    themeId: 'classic',
    name: 'Framed Oil Painting',
    emoji: '🖼️',
    iconName: 'FramedOilPainting',
    tagline: 'FRAMED OIL PAINTING',
    promptAccent: 'Paint it as an old master oil painting with rich colors and visible brushstrokes, shown inside an ornate antique gold frame that fills the edges of the picture. Keep any collar or harness the pet is wearing'
  },
  {
    id: 'gentleman',
    themeId: 'classic',
    name: 'Distinguished Gentleman',
    emoji: '🎩',
    iconName: 'DistinguishedGentleman',
    tagline: 'DISTINGUISHED GENTLEMAN',
    promptAccent: 'Paint it as an old master oil painting with rich colors and visible brushstrokes, shown inside an ornate antique gold frame that fills the edges of the picture. Dress the pet as a distinguished Victorian gentleman in a tailored dark tailcoat, a patterned silk waistcoat with a gold pocket watch chain, a white cravat, and a black top hat that leaves its eyes and ears visible'
  },
  {
    id: 'lady',
    themeId: 'classic',
    name: 'Distinguished Lady',
    emoji: '👒',
    iconName: 'DistinguishedLady',
    tagline: 'DISTINGUISHED LADY',
    promptAccent: 'Paint it as an old master oil painting with rich colors and visible brushstrokes, shown inside an ornate antique gold frame that fills the edges of the picture. Dress the pet as a distinguished Victorian lady in an elegant emerald green velvet gown with a white lace collar, a pearl necklace, and a small feathered hat that leaves its eyes and ears visible'
  },
  {
    id: 'watercolor',
    themeId: 'classic',
    name: 'Watercolor',
    emoji: '🎨',
    iconName: 'Watercolor',
    tagline: 'WATERCOLOR',
    promptAccent: 'Paint it as a delicate watercolor on white textured paper, with soft washes of color and loose edges. Keep any collar or harness the pet is wearing'
  },
  {
    id: 'studio-photo',
    themeId: 'classic',
    name: 'Studio Photo',
    emoji: '📷',
    iconName: 'StudioPhoto',
    tagline: 'STUDIO PHOTO',
    promptAccent: 'Make it a realistic professional studio photograph with sharp focus on the eyes. Keep any collar or harness the pet is wearing'
  }
];

// Backgrounds shown in the studio, grouped by theme. The name is also used in the AI prompt.
export const BACKGROUNDS: BackgroundOption[] = [
  {
    id: 'fireplace',
    themeId: 'christmas',
    name: 'Cozy Fireplace',
    style: 'linear-gradient(to right, #1e1b4b, #311005)',
    colorClass: 'bg-amber-950 text-amber-200',
    emoji: '🔥'
  },
  {
    id: 'snowy-forest',
    themeId: 'christmas',
    name: 'Snowy Pine Forest',
    style: 'linear-gradient(to bottom, #0f172a, #1e3a8a)',
    colorClass: 'bg-slate-900 text-sky-200',
    emoji: '🌲'
  },
  {
    id: 'warm-lights',
    themeId: 'christmas',
    name: 'Warm Joyous Lights',
    style: 'radial-gradient(circle, #270606 0%, #0c0202 100%)',
    colorClass: 'bg-red-950 text-red-100',
    emoji: '✨'
  },
  {
    id: 'starry-night',
    themeId: 'christmas',
    name: 'Midnight Stars',
    style: 'linear-gradient(to right, #020617, #0f172a)',
    colorClass: 'bg-neutral-950 text-indigo-300',
    emoji: '🌌'
  },
  {
    id: 'candy-cane',
    themeId: 'christmas',
    name: 'Candy Cane Red',
    style: 'linear-gradient(45deg, #7f1d1d, #991b1b)',
    colorClass: 'bg-red-900 text-pink-100',
    emoji: '🍭'
  },
  {
    id: 'vintage-gold',
    themeId: 'christmas',
    name: 'Vintage Luxe Gold',
    style: 'linear-gradient(to right, #451a03, #78350f)',
    colorClass: 'bg-yellow-950 text-yellow-200',
    emoji: '👑'
  },
  {
    id: 'rose-garden',
    themeId: 'valentine',
    name: 'Rose Garden',
    style: 'linear-gradient(to right, #9f1239, #fb7185)',
    colorClass: 'bg-slate-900 text-white',
    emoji: '🌹'
  },
  {
    id: 'candlelit-room',
    themeId: 'valentine',
    name: 'Candlelit Room',
    style: 'linear-gradient(to right, #450a0a, #b45309)',
    colorClass: 'bg-slate-900 text-white',
    emoji: '🕯️'
  },
  {
    id: 'heart-balloons',
    themeId: 'valentine',
    name: 'Heart Balloon Studio',
    style: 'linear-gradient(to right, #be185d, #f9a8d4)',
    colorClass: 'bg-slate-900 text-white',
    emoji: '🎈'
  },
  {
    id: 'balloon-party',
    themeId: 'birthday',
    name: 'Balloon Party Room',
    style: 'linear-gradient(to right, #1d4ed8, #f472b6)',
    colorClass: 'bg-slate-900 text-white',
    emoji: '🎈'
  },
  {
    id: 'cake-table',
    themeId: 'birthday',
    name: 'Birthday Cake Table',
    style: 'linear-gradient(to right, #9d174d, #fbbf24)',
    colorClass: 'bg-slate-900 text-white',
    emoji: '🎂'
  },
  {
    id: 'garden-party',
    themeId: 'birthday',
    name: 'Garden Party',
    style: 'linear-gradient(to right, #166534, #86efac)',
    colorClass: 'bg-slate-900 text-white',
    emoji: '🌼'
  },
  {
    id: 'pumpkin-patch',
    themeId: 'halloween',
    name: 'Pumpkin Patch',
    style: 'linear-gradient(to right, #7c2d12, #f97316)',
    colorClass: 'bg-slate-900 text-white',
    emoji: '🎃'
  },
  {
    id: 'moonlit-manor',
    themeId: 'halloween',
    name: 'Moonlit Old Manor',
    style: 'linear-gradient(to right, #1e1b4b, #6d28d9)',
    colorClass: 'bg-slate-900 text-white',
    emoji: '🌕'
  },
  {
    id: 'autumn-forest',
    themeId: 'halloween',
    name: 'Foggy Autumn Forest',
    style: 'linear-gradient(to right, #431407, #a16207)',
    colorClass: 'bg-slate-900 text-white',
    emoji: '🍂'
  },
  {
    id: 'castle-hall',
    themeId: 'storybook',
    name: 'Castle Throne Room',
    style: 'linear-gradient(to right, #1e3a8a, #ca8a04)',
    colorClass: 'bg-slate-900 text-white',
    emoji: '🏰'
  },
  {
    id: 'city-skyline',
    themeId: 'storybook',
    name: 'City Skyline Rooftop',
    style: 'linear-gradient(to right, #0f172a, #0ea5e9)',
    colorClass: 'bg-slate-900 text-white',
    emoji: '🏙️'
  },
  {
    id: 'outer-space',
    themeId: 'storybook',
    name: 'Deep Space Starfield',
    style: 'linear-gradient(to right, #020617, #581c87)',
    colorClass: 'bg-slate-900 text-white',
    emoji: '🚀'
  },
  {
    id: 'storybook-own-photo',
    themeId: 'storybook',
    name: 'My Own Photo',
    style: 'linear-gradient(to right, #334155, #94a3b8)',
    colorClass: 'bg-slate-900 text-white',
    emoji: '🏠',
    promptPlace: 'Keep the pose and the background exactly as they are in the reference image, and change only what the pet is wearing.'
  },
  {
    id: 'velvet-cushion',
    themeId: 'classic',
    name: 'Red Velvet Cushion',
    style: 'linear-gradient(to right, #1a2e05, #7f1d1d)',
    colorClass: 'bg-slate-900 text-white',
    emoji: '🛋️',
    promptPlace: 'Seat the pet on a deep red velvet cushion in front of dark green and gold drapes, with soft, warm light.'
  },
  {
    id: 'studio-backdrop',
    themeId: 'classic',
    name: 'Plain Studio Backdrop',
    style: 'linear-gradient(to right, #57534e, #d6d3d1)',
    colorClass: 'bg-slate-900 text-white',
    emoji: '🎞️',
    promptPlace: 'Place the pet in front of a plain, softly lit studio backdrop in a warm neutral color.'
  },
  {
    id: 'classic-own-photo',
    themeId: 'classic',
    name: 'My Own Photo',
    style: 'linear-gradient(to right, #334155, #94a3b8)',
    colorClass: 'bg-slate-900 text-white',
    emoji: '🏠',
    promptPlace: 'Keep the pose and the background from the reference image.'
  }
];

// Preset cute pets that can be selected immediately to test the portrait builder
export const PRESET_PETS: PresetPet[] = [
  {
    id: 'bailey',
    name: 'Bailey',
    species: 'dog',
    breed: 'Beagle Puppy',
    imageUrl: 'https://images.unsplash.com/photo-1543466835-00a7907e9de1?q=80&w=600&auto=format&fit=crop'
  },
  {
    id: 'milo',
    name: 'Milo',
    species: 'cat',
    breed: 'Fluffy Ragdoll',
    imageUrl: 'https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?q=80&w=600&auto=format&fit=crop'
  },
  {
    id: 'luna',
    name: 'Luna',
    species: 'corgi',
    breed: 'Pembroke Welsh Corgi',
    imageUrl: 'https://images.unsplash.com/photo-1612536057832-2ff7ead58194?q=80&w=600&auto=format&fit=crop'
  },
  {
    id: 'oliver',
    name: 'Oliver',
    species: 'rabbit',
    breed: 'Angora Rabbit',
    imageUrl: 'https://images.unsplash.com/photo-1585110396000-c9ffd4e4b308?q=80&w=600&auto=format&fit=crop'
  }
];

// Elegant functional features of the application
export const FEATURES: Feature[] = [
  {
    id: 'outfits',
    title: 'One-Click Outfits',
    description: 'Pick a theme and dress your pet in a matching outfit with one click.',
    icon: 'Sparkles'
  },
  {
    id: 'scenes',
    title: 'Scenes & Props',
    description: 'Choose a background that suits the occasion, from a rose garden to a castle or outer space.',
    icon: 'Image'
  },
  {
    id: 'downloads',
    title: 'High-Quality Downloads',
    description: 'Get pixel-perfect results in pristine resolutions ready for print greeting cards or social sharing.',
    icon: 'Download'
  },
  {
    id: 'multiple',
    title: 'Multiple Styles from One Photo',
    description: 'Try as many looks as you like from the same photo and keep your favorite.',
    icon: 'Palette'
  },
  {
    id: 'fast',
    title: 'Fast & Simple',
    description: 'Upload ➔ customize ➔ download. No expert editing skills, layers, or designer tools needed.',
    icon: 'Zap'
  },
  {
    id: 'private',
    title: 'Private by Default',
    description: 'We respect your family privacy. Uploaded pet photos are processed securely and deleted automatically.',
    icon: 'ShieldCheck'
  }
];

// Testimonials matching high rating and screenshot representation
export const TESTIMONIALS: Testimonial[] = [
  {
    id: 'emma',
    rating: 5,
    quote: '"My cat looks incredible in the elf outfit—instant warmth and amazing holiday vibes. Best card ever!"',
    author: 'Emma',
    role: 'CAT LOVER',
    avatarUrl: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?q=80&w=150&auto=format&fit=crop'
  },
  {
    id: 'lucas',
    rating: 5,
    quote: '"We made Christmas portraits for our golden retriever dog and bunny rabbit. Super fun, fast, and easy to adjust."',
    author: 'Lucas',
    role: 'DOG DAD',
    avatarUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=150&auto=format&fit=crop'
  },
  {
    id: 'nina',
    rating: 5,
    quote: '"Perfect for our local pet shop\'s holiday newsletter promos—our customers and pet parents absolutely loved it!"',
    author: 'Nina',
    role: 'SHOP OWNER',
    avatarUrl: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?q=80&w=150&auto=format&fit=crop'
  }
];

// FAQs matching screenshot design
export const FAQS: FAQ[] = [
  {
    id: 'skill',
    question: 'Do I need professional design or editing skills?',
    answer: 'Not at all! Pick an outfit, upload a photo of your pet, and press Generate. Our AI does the rest, and you can download your finished portrait with one click.'
  },
  {
    id: 'work-best',
    question: 'What pet photos work best for custom uploads?',
    answer: 'High-quality, well-lit photos where your dog, cat, or pet is looking directly at the camera work best. Try to use photos where your pet\'s head and collar chest area are fully visible with clear natural lighting!'
  },
  {
    id: 'how-long',
    question: 'How long does it take to make a portrait?',
    answer: 'Usually less than a minute. Keep the page open while the AI dresses up your pet, and your portrait appears as soon as it is ready.'
  },
  {
    id: 'multi',
    question: 'Can I generate multiple styles with the same pet photo?',
    answer: 'Yes! Pick a different theme, outfit, or background and generate again with the same photo. Each new portrait uses 20 credits.'
  },
  {
    id: 'free',
    question: 'How much does it cost?',
    answer: 'Creating an account is free. Each portrait uses 20 credits, and you can buy credits on our Pricing page. You are only charged credits when a portrait is created successfully.'
  },
  {
    id: 'safety',
    question: 'Do you store or sell my pet\'s private photos?',
    answer: 'Absolutely not. Your privacy is our highest priority. Uploaded images are only processed locally inside your high-performance browser sandbox or generated securely, and are never shared or stored long term without your explicit permission.'
  }
];
