export type ProductCategory = 'all' | 'powders' | 'bars' | 'rtd' | 'kits';

export type SortOption = 'featured' | 'price-asc' | 'protein-desc';

export interface ProductVariant {
  id: string;
  label: string;
  servingsLabel: string;
  price: number;
}

export interface NutritionFacts {
  servingSize: string;
  calories: number;
  protein: number;
  sugar: number;
  carbs: number;
  fat: number;
  fiber: number;
}

export interface Product {
  id: string;
  name: string;
  series: string;
  category: Exclude<ProductCategory, 'all'>;
  categoryLabel: string;
  tagline: string;
  description: string;
  basePrice: number;
  proteinPerServing: number;
  sugarPerServing: number;
  tag?: string;
  accentColor: string;
  image?: string;
  imageClassName?: string;
  artworkKind?: 'churro-bar' | 'starter-kit';
  flavorNote: string;
  ingredients: string[];
  nutrition: NutritionFacts;
  variants: ProductVariant[];
  badges: string[];
}

export interface FlavorProfile {
  id: string;
  name: string;
  shortLabel: string;
  productId: string;
  accentColor: string;
  tastingNotes: string;
  pairing: string;
  textureNote: string;
  sweetness: number; // 1–100
  richness: number; // 1–100
  brightness: number; // 1–100
  macros: {
    protein: string;
    sugar: string;
    calories: string;
    serving: string;
  };
}

export const HERO_IMAGE = '/src/assets/images/hero_proteinx_campaign_1798266265906.jpg';
export const MISSION_IMAGE = '/src/assets/images/mission_lifestyle_studio_1798266268002.jpg';

export const CATEGORY_FILTERS: { id: ProductCategory; label: string }[] = [
  { id: 'all', label: 'All Drops' },
  { id: 'powders', label: 'Protein Powders' },
  { id: 'bars', label: 'Protein Bars' },
  { id: 'rtd', label: 'Ready-to-Drink' },
  { id: 'kits', label: 'Starter Kits' },
];

export const PRODUCTS: Product[] = [
  {
    id: 'matcha-vanilla-balance',
    name: 'Matcha Vanilla Balance',
    series: 'ProteinX Balance',
    category: 'powders',
    categoryLabel: 'Protein Powder',
    tagline: 'Ceremonial-grade matcha meets smooth oat-milk vanilla.',
    description:
      'Cold-blended plant protein formulated so it dissolves cleanly in icy oat milk without gritty silt. Built for late lectures, morning lifts, and anyone tired of chalky chocolate tubs.',
    basePrice: 44,
    proteinPerServing: 24,
    sugarPerServing: 1,
    tag: 'Bestseller',
    accentColor: '#A8D836',
    image: '/src/assets/images/product_whey_matcha_1798266267552.jpg',
    flavorNote: 'Toasted matcha, creamy vanilla bean, subtle sea salt',
    ingredients: [
      'Organic pea & brown rice protein isolate',
      'Stone-milled Uji matcha powder',
      'Madagascar vanilla bean extract',
      'Acacia prebiotic fiber',
      'Monk fruit extract',
      'Sea salt',
    ],
    nutrition: {
      servingSize: '1 scoop (32g)',
      calories: 130,
      protein: 24,
      sugar: 1,
      carbs: 4,
      fat: 2,
      fiber: 3,
    },
    variants: [
      { id: 'single-tub', label: '1 Tub (900g)', servingsLabel: '30 servings', price: 44 },
      { id: 'twin-pack', label: '2-Tub Bundle', servingsLabel: '60 servings', price: 78 },
      { id: 'travel-sachets', label: '10 Travel Sachets', servingsLabel: '10 servings', price: 24 },
    ],
    badges: ['Plant-based', 'Zero gums', 'Lab verified'],
  },
  {
    id: 'fudge-crunch-bar',
    name: 'Salted Fudge Crunch',
    series: 'ProteinX Bar',
    category: 'bars',
    categoryLabel: 'Protein Bar',
    tagline: 'Dark cocoa shell, gooey salted caramel core, crisp puffs.',
    description:
      'Baked with real cocoa butter and puffed soy-rice crisps instead of dense rubbery paste. Snaps clean out of your tote bag whether you are rushing to studio or post-pilates.',
    basePrice: 36,
    proteinPerServing: 20,
    sugarPerServing: 2,
    tag: 'Fan Favorite',
    accentColor: '#C8FF2E',
    image: '/src/assets/images/product_bar_cocoa_1798266269871.jpg',
    flavorNote: '70% dark cocoa, sea-salted caramel ribbon, toasted crunch',
    ingredients: [
      'Grass-fed milk & whey protein blend',
      'Chicory root & tapioca fiber',
      'Unsweetened Dutch cocoa',
      'Roasted almond butter',
      'Crisped rice protein puffs',
      'Flaky sea salt',
    ],
    nutrition: {
      servingSize: '1 bar (60g)',
      calories: 210,
      protein: 20,
      sugar: 2,
      carbs: 19,
      fat: 7,
      fiber: 9,
    },
    variants: [
      { id: 'box-12', label: 'Box of 12 Bars', servingsLabel: '12 bars', price: 36 },
      { id: 'box-24', label: 'Case of 24 Bars', servingsLabel: '24 bars', price: 66 },
      { id: 'trial-4', label: '4-Bar Taster', servingsLabel: '4 bars', price: 15 },
    ],
    badges: ['No sugar alcohols', 'High fiber', 'Gluten-free'],
  },
  {
    id: 'yuzu-spritz-clear',
    name: 'Yuzu Citrus Clear Isolate',
    series: 'ProteinX Clear',
    category: 'powders',
    categoryLabel: 'Protein Powder',
    tagline: 'Crisp iced citrus refresher that drinks like lemonade.',
    description:
      'Zero milky heaviness. Ultra-filtered clear whey isolate whipped into a bright Japanese yuzu spritz—pour over ice after a sweaty run or sunny skate session.',
    basePrice: 48,
    proteinPerServing: 25,
    sugarPerServing: 0,
    tag: 'Limited Drop',
    accentColor: '#F3D43B',
    image: '/src/assets/images/product_clear_yuzu_1798266268032.jpg',
    imageClassName: 'object-cover scale-[1.82] origin-[86%_52%]',
    flavorNote: 'Bright Japanese yuzu zest, crisp lemon peel, light fizz feel',
    ingredients: [
      'Ultra-filtered whey protein isolate',
      'Natural yuzu & Meyer lemon juice crystals',
      'Citric acid',
      'Electrolyte sea mineral blend',
      'Organic stevia leaf extract',
    ],
    nutrition: {
      servingSize: '1 scoop (30g)',
      calories: 105,
      protein: 25,
      sugar: 0,
      carbs: 1,
      fat: 0,
      fiber: 0,
    },
    variants: [
      { id: 'single-jar', label: '1 Tub (600g)', servingsLabel: '20 servings', price: 48 },
      { id: 'duo-jar', label: '2-Tub Bundle', servingsLabel: '40 servings', price: 86 },
    ],
    badges: ['0g sugar', 'Lactose-friendly', 'Electrolytes'],
  },
  {
    id: 'berry-vibe-rtd',
    name: 'Berry Balance Cold Brew',
    series: 'ProteinX Vibe',
    category: 'rtd',
    categoryLabel: 'Ready-to-Drink',
    tagline: 'Chilled brushed-aluminum can with silky raspberry cream.',
    description:
      'Crack it straight from the fridge when your morning runs five minutes late. Blends silky protein with tart crushed raspberry notes and zero artificial dyes.',
    basePrice: 38,
    proteinPerServing: 18,
    sugarPerServing: 2,
    tag: 'New Release',
    accentColor: '#E5A3AD',
    image: '/src/assets/images/product_rtd_berry_1798266270342.jpg',
    flavorNote: 'Fresh crushed raspberry, chilled oat cream, light cacao finish',
    ingredients: [
      'Filtered water',
      'Milk protein isolate',
      'Freeze-dried raspberry puree',
      'Cold-steeped decaf botanical extract',
      'Natural vanilla aroma',
      'Monk fruit extract',
    ],
    nutrition: {
      servingSize: '1 can (250ml)',
      calories: 140,
      protein: 18,
      sugar: 2,
      carbs: 6,
      fat: 3,
      fiber: 2,
    },
    variants: [
      { id: 'pack-8', label: '8-Can Pack', servingsLabel: '8 cans', price: 38 },
      { id: 'pack-16', label: '16-Can Case', servingsLabel: '16 cans', price: 68 },
    ],
    badges: ['Ready chilled', 'Recyclable can', 'Zero dyes'],
  },
  {
    id: 'cinnamon-churro-bar',
    name: 'Cinnamon Churro Crunch',
    series: 'ProteinX Bar',
    category: 'bars',
    categoryLabel: 'Protein Bar',
    tagline: 'Warm Ceylon cinnamon dust folded around crisp waffle bites.',
    description:
      'Inspired by midnight boardwalk churros—minus the sugar crash. Built with soft browned-butter dough, crunchy toasted flakes, and a clean 20g protein punch.',
    basePrice: 36,
    proteinPerServing: 20,
    sugarPerServing: 2,
    accentColor: '#D98A4E',
    artworkKind: 'churro-bar',
    flavorNote: 'Toasted Ceylon cinnamon, brown-sugar glaze, crispy wafer crunch',
    ingredients: [
      'Cold-filtered whey & collagen-free plant blend',
      'Cashew butter',
      'Organic Ceylon cinnamon',
      'Toasted oat crisps',
      'Tapioca soluble fiber',
      'Himalayan pink salt',
    ],
    nutrition: {
      servingSize: '1 bar (60g)',
      calories: 205,
      protein: 20,
      sugar: 2,
      carbs: 18,
      fat: 6,
      fiber: 8,
    },
    variants: [
      { id: 'box-12', label: 'Box of 12 Bars', servingsLabel: '12 bars', price: 36 },
      { id: 'trial-4', label: '4-Bar Taster', servingsLabel: '4 bars', price: 15 },
    ],
    badges: ['Small batch', 'No palm oil', 'Gluten-free'],
  },
  {
    id: 'starter-drop-kit',
    name: 'The First-Time Drop Kit',
    series: 'ProteinX Bundle',
    category: 'kits',
    categoryLabel: 'Starter Kit',
    tagline: 'Full tub, 4 crunch bars, 2 chilled cans, ribbed glass shaker.',
    description:
      'Can not pick just one? Start here. Everything you need to retire dusty supplement shelves forever—packaged in our reusable matte black collector crate.',
    basePrice: 64,
    proteinPerServing: 25,
    sugarPerServing: 2,
    tag: 'Save 22%',
    accentColor: '#C8FF2E',
    artworkKind: 'starter-kit',
    flavorNote: 'Includes Matcha Balance, Salted Fudge, Churro, and Berry Vibe',
    ingredients: [
      '1× Matcha Vanilla Balance Tub (15-serving drop size)',
      '2× Salted Fudge Crunch Bars',
      '2× Cinnamon Churro Crunch Bars',
      '2× Berry Balance Cold Brew Cans',
      '1× Ribbed Tritan Glass-Look Shaker (500ml)',
    ],
    nutrition: {
      servingSize: 'Varies by item',
      calories: 145,
      protein: 25,
      sugar: 2,
      carbs: 9,
      fat: 4,
      fiber: 6,
    },
    variants: [
      { id: 'matcha-kit', label: 'Matcha Edition', servingsLabel: '22 pieces', price: 64 },
      { id: 'yuzu-kit', label: 'Yuzu Clear Edition', servingsLabel: '22 pieces', price: 68 },
    ],
    badges: ['Free shipping', 'Shaker included', 'Best value'],
  },
];

export const FLAVOR_PROFILES: FlavorProfile[] = [
  {
    id: 'matcha',
    name: 'Matcha Vanilla',
    shortLabel: 'Matcha',
    productId: 'matcha-vanilla-balance',
    accentColor: '#A8D836',
    tastingNotes:
      'Earthy Uji green tea upfront smoothed out by creamy oat-style vanilla bean and a whisper of sea salt so it tastes like a $8 cafe iced latte.',
    pairing: 'Morning commute, pre-class iced shaker, or post-yoga reset.',
    textureNote: 'Velvet-smooth cold foam without chalky sediment.',
    sweetness: 48,
    richness: 76,
    brightness: 62,
    macros: { protein: '24g', sugar: '1g', calories: '130', serving: '32g scoop' },
  },
  {
    id: 'yuzu',
    name: 'Yuzu Spritz',
    shortLabel: 'Yuzu',
    productId: 'yuzu-spritz-clear',
    accentColor: '#F3D43B',
    tastingNotes:
      'Sharp aromatic Japanese yuzu citrus balanced with cold Meyer lemon zest. Light, crisp, and zero milky aftertaste.',
    pairing: 'Over crushed ice after hot runs, pickleball, or late studio days.',
    textureNote: 'Water-light clear pour with crisp citrus snap.',
    sweetness: 52,
    richness: 22,
    brightness: 95,
    macros: { protein: '25g', sugar: '0g', calories: '105', serving: '30g scoop' },
  },
  {
    id: 'fudge',
    name: 'Salted Fudge Crunch',
    shortLabel: 'Fudge',
    productId: 'fudge-crunch-bar',
    accentColor: '#C8FF2E',
    tastingNotes:
      'Deep Dutch dark cocoa shell wrapped over soft gooey salted caramel and audible crispy puffs. Tastes closer to an artisan candy bar.',
    pairing: '3pm brain fog, backpack emergency snack, or sweet post-dinner fix.',
    textureNote: 'Snap shell + chewy caramel center + light crisp crunch.',
    sweetness: 68,
    richness: 92,
    brightness: 28,
    macros: { protein: '20g', sugar: '2g', calories: '210', serving: '60g bar' },
  },
  {
    id: 'berry',
    name: 'Berry Cold Brew',
    shortLabel: 'Berry',
    productId: 'berry-vibe-rtd',
    accentColor: '#E5A3AD',
    tastingNotes:
      'Bright freeze-dried raspberry meets soft dairy-smooth finish with gentle berry acidity that never gets syrupy.',
    pairing: 'Straight out of the fridge on zero-time mornings.',
    textureNote: 'Silky ready-to-drink chill, shake twice and crack open.',
    sweetness: 56,
    richness: 60,
    brightness: 82,
    macros: { protein: '18g', sugar: '2g', calories: '140', serving: '250ml can' },
  },
  {
    id: 'churro',
    name: 'Cinnamon Churro',
    shortLabel: 'Churro',
    productId: 'cinnamon-churro-bar',
    accentColor: '#D98A4E',
    tastingNotes:
      'Warm toasted Ceylon cinnamon paired with nutty cashew butter and subtle brown-sugar warmth—no artificial frosting burn.',
    pairing: 'Alongside an iced americano or tucked in your carry-on.',
    textureNote: 'Soft dough bite layered with golden toasted wafer flakes.',
    sweetness: 64,
    richness: 78,
    brightness: 42,
    macros: { protein: '20g', sugar: '2g', calories: '205', serving: '60g bar' },
  },
];

export const MISSION_PILLARS = [
  {
    num: '01',
    title: 'Kill the chalky gym-bro tub.',
    body: 'Old-school supplement shelves scream intimidation, giant neon jugs, and weird medicinal aftertastes. We design protein you actually want sitting on your kitchen counter.',
  },
  {
    num: '02',
    title: 'Flavor worthy of your cafe tab.',
    body: 'We source real Uji matcha, Dutch cocoa, freeze-dried berries, and yuzu peel so daily protein feels like a genuine treat instead of a punishment you chug nose-plugged.',
  },
  {
    num: '03',
    title: 'Radical clarity on every gram.',
    body: 'Zero proprietary blends, zero synthetic dyes, zero hidden sugar alcohols. Every batch is third-party tested for heavy metals and label accuracy before it ships.',
  },
];

export const COMPARISON_ROWS = [
  { metric: 'Protein per serving', legacy: '18g–20g', proteinx: '20g–25g' },
  { metric: 'Added sugar', legacy: '6g–14g', proteinx: '0g–2g' },
  { metric: 'Artificial dyes & gums', legacy: 'Common fillers', proteinx: 'Zero added' },
  { metric: 'Batch lab reports', legacy: 'Hidden', proteinx: 'Published per lot' },
];

export const STANDARDS = [
  {
    num: '01',
    title: 'Clean macro engineering',
    description:
      'Formulated alongside food scientists to hit 20g–25g complete amino acid profiles with minimal sugar and smooth digestion—no weird bloat after your shake.',
  },
  {
    num: '02',
    title: 'Independent lab testing',
    description:
      'Every production run passes third-party screening for purity, label potency, and heavy metals. Scan the lot code on any tub or carton to view the certificate.',
  },
  {
    num: '03',
    title: 'Planet-minded packaging',
    description:
      'Aluminum cans, mono-material pouches, and FSC-certified bar cartons built to recycle easily—so your daily fuel does not trash the block.',
  },
];

export const TESTIMONIALS = [
  {
    quote:
      'I threw out three half-empty tubs from other brands. Matcha Balance actually whisks into iced oat milk like my neighborhood cafe order, and my stomach stays calm during morning studios.',
    name: 'Maya Chen',
    role: 'Product Designer · Brooklyn',
  },
  {
    quote:
      'Salted Fudge Crunch replaced my vending machine habit between lectures. Getting 20g protein with an actual caramel pull and zero weird chalky finish feels like cheating.',
    name: 'Devon Brooks',
    role: 'Track Sprinter & CS Senior · Austin',
  },
  {
    quote:
      'Clear Yuzu Spritz made me care about hitting protein goals in the summer. Nobody wants heavy chocolate shakes at 95 degrees—this tastes crisp straight over ice.',
    name: 'Priya Nair',
    role: 'Creative Producer · Chicago',
  },
];
