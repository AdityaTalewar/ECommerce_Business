import heroFlagshipImg from '../assets/images/hero_ecommerce_flagship_1796971466336.jpg';
import showcaseElectronicsImg from '../assets/images/showcase_electronics_studio_1796971465788.jpg';
import showcaseHomeImg from '../assets/images/showcase_home_living_1796971467419.jpg';
import showcaseFashionImg from '../assets/images/showcase_fashion_carry_1796971467320.jpg';
import productHeadphonesImg from '../assets/images/product_audio_headphones_1796971466576.jpg';
import productWatchImg from '../assets/images/product_smart_watch_1796971468810.jpg';

export type CategoryId = 'all' | 'electronics' | 'home' | 'fashion' | 'audio';
export type StoreId = 'amazon' | 'flipkart';
export type EditionId = 'standard' | 'bundle' | 'care';

export interface ProductItem {
  id: string;
  name: string;
  category: Exclude<CategoryId, 'all'>;
  categoryLabel: string;
  tagline: string;
  imageSrc?: string;
  svgVariant?: 'keyboard' | 'kettle' | 'lamp';
  imageAlt: string;
  amazonPrice: number;
  flipkartPrice: number;
  amazonEta: string;
  flipkartEta: string;
  warranty: string;
  returnPolicy: string;
}

export const EDITION_OPTIONS: {
  id: EditionId;
  label: string;
  priceDelta: number;
  scale: number;
}[] = [
  { id: 'standard', label: 'Standard', priceDelta: 0, scale: 0.97 },
  { id: 'bundle', label: 'Accessory Kit', priceDelta: 1490, scale: 1.0 },
  { id: 'care', label: '2-Year Care', priceDelta: 2490, scale: 1.03 },
];

export const HERO_MEDIA = {
  flagship: heroFlagshipImg,
  electronics: showcaseElectronicsImg,
  home: showcaseHomeImg,
  fashion: showcaseFashionImg,
  headphones: productHeadphonesImg,
  watch: productWatchImg,
};

export const HERO_SPOTLIGHTS = [
  {
    id: 'flagship',
    label: 'All Flagships',
    productId: 'studio-bundle',
    name: 'Curated Tech & Home Set',
    stores: 'Electronics · Audio · Home',
    amazonPrice: 42990,
    flipkartPrice: 39990,
    src: heroFlagshipImg,
    alt: 'Curated flagship products arranged on a mineral stone pedestal',
  },
  {
    id: 'headphones',
    label: 'Studio Audio',
    productId: 'anc-headphones',
    name: 'Nordic ANC Over-Ear',
    stores: 'Audio · Wireless 48h',
    amazonPrice: 21990,
    flipkartPrice: 23490,
    src: productHeadphonesImg,
    alt: 'Minimalist matte slate wireless headphones on travertine stone',
  },
  {
    id: 'watch',
    label: 'Wearables',
    productId: 'titanium-watch',
    name: 'Kinetic Titanium Watch',
    stores: 'Wearables · Dual-Band GPS',
    amazonPrice: 28990,
    flipkartPrice: 26490,
    src: productWatchImg,
    alt: 'Brushed titanium smartwatch with woven olive strap and dock',
  },
];

export const SHOWCASE_STAGES = [
  {
    src: showcaseElectronicsImg,
    alt: 'Aluminum laptop, studio headphones, and mechanical keyboard on a basalt studio desk',
    title: 'Electronics & Computing',
    sub: 'Flagship laptops, displays, and studio peripherals verified across Amazon and Flipkart.',
  },
  {
    src: showcaseHomeImg,
    alt: 'Sunlit modern kitchen counter with matte black espresso machine and brushed steel kettle',
    title: 'Home & Kitchen',
    sub: 'Espresso machines, smart appliances, and architectural cookware at direct store rates.',
  },
  {
    src: showcaseFashionImg,
    alt: 'Waxed canvas weekender bag, leather sneakers, and field watch on travertine blocks',
    title: 'Fashion & Carry',
    sub: 'Footwear, travel packs, and everyday watches sourced from official brand storefronts.',
  },
  {
    src: heroFlagshipImg,
    alt: 'Curated multi-category flagship collection on honed mineral stone',
    title: 'One Unified Cart',
    sub: 'Compare Prime and Flipkart Plus delivery windows side by side before checking out.',
  },
];

export const CATALOG_PRODUCTS: ProductItem[] = [
  {
    id: 'anc-headphones',
    name: 'Nordic ANC Studio Headphones',
    category: 'audio',
    categoryLabel: 'Audio',
    tagline: '48-hour active noise cancellation with multipoint Bluetooth',
    imageSrc: productHeadphonesImg,
    imageAlt: 'Matte slate wireless over-ear headphones on travertine stone',
    amazonPrice: 21990,
    flipkartPrice: 23490,
    amazonEta: 'Tomorrow by 10 AM',
    flipkartEta: '2-day delivery',
    warranty: '2-year brand warranty',
    returnPolicy: '7-day replacement',
  },
  {
    id: 'titanium-watch',
    name: 'Kinetic Titanium Smartwatch',
    category: 'electronics',
    categoryLabel: 'Electronics',
    tagline: 'Grade-5 titanium case with sapphire glass and fast magnetic dock',
    imageSrc: productWatchImg,
    imageAlt: 'Brushed titanium smartwatch with olive woven strap and charging dock',
    amazonPrice: 28990,
    flipkartPrice: 26490,
    amazonEta: '2-day delivery',
    flipkartEta: 'Tomorrow by 11 AM',
    warranty: '1-year manufacturer warranty',
    returnPolicy: '10-day easy return',
  },
  {
    id: 'studio-ultrabook',
    name: 'ProBook 14 Aluminum Workstation',
    category: 'electronics',
    categoryLabel: 'Electronics',
    tagline: '14-inch matte reference display with 18-hour battery life',
    imageSrc: showcaseElectronicsImg,
    imageAlt: 'Aluminum laptop workstation and peripherals on honed basalt desk',
    amazonPrice: 89990,
    flipkartPrice: 86490,
    amazonEta: 'Tomorrow by 2 PM',
    flipkartEta: 'Tomorrow by 9 AM',
    warranty: '1-year onsite warranty',
    returnPolicy: '7-day service center replacement',
  },
  {
    id: 'barista-espresso',
    name: 'Monolith Dual-Boiler Espresso',
    category: 'home',
    categoryLabel: 'Home & Kitchen',
    tagline: 'PID temperature stability with matte steel steam wand',
    imageSrc: showcaseHomeImg,
    imageAlt: 'Matte black espresso machine and pour-over kettle on sunlit counter',
    amazonPrice: 34490,
    flipkartPrice: 36990,
    amazonEta: 'Tomorrow by 6 PM',
    flipkartEta: '3-day delivery',
    warranty: '2-year appliance warranty',
    returnPolicy: '10-day replacement',
  },
  {
    id: 'weekender-kit',
    name: 'Field Canvas Weekender & Trainers',
    category: 'fashion',
    categoryLabel: 'Fashion',
    tagline: 'Waxed organic cotton travel bag paired with full-grain sneakers',
    imageSrc: showcaseFashionImg,
    imageAlt: 'Olive canvas weekender bag, white leather sneakers, and field watch',
    amazonPrice: 11490,
    flipkartPrice: 9990,
    amazonEta: '2-day delivery',
    flipkartEta: 'Tomorrow by 4 PM',
    warranty: '6-month stitch guarantee',
    returnPolicy: '14-day size exchange',
  },
  {
    id: 'studio-bundle',
    name: 'All-Category Desk & Living Pack',
    category: 'audio',
    categoryLabel: 'Audio & Tech',
    tagline: 'Curated headphones, wearable, and espresso kit in one checkout',
    imageSrc: heroFlagshipImg,
    imageAlt: 'Curated flagship products on mineral stone pedestal',
    amazonPrice: 42990,
    flipkartPrice: 39990,
    amazonEta: '2-day combined shipping',
    flipkartEta: 'Tomorrow by 5 PM',
    warranty: '1-year unified coverage',
    returnPolicy: '10-day return window',
  },
  {
    id: 'tactile-keyboard',
    name: 'Keycraft 75% Wireless Mechanical',
    category: 'electronics',
    categoryLabel: 'Electronics',
    tagline: 'Gasket-mounted aluminum frame with hot-swappable tactile switches',
    svgVariant: 'keyboard',
    imageAlt: 'Architectural wireframe diagram of 75% mechanical keyboard',
    amazonPrice: 8490,
    flipkartPrice: 9190,
    amazonEta: 'Tomorrow by 10 AM',
    flipkartEta: '2-day delivery',
    warranty: '1-year brand warranty',
    returnPolicy: '7-day replacement',
  },
  {
    id: 'precision-kettle',
    name: 'Thermal Gooseneck Kettle 0.9L',
    category: 'home',
    categoryLabel: 'Home & Kitchen',
    tagline: 'Degree-accurate digital base in brushed 304 stainless steel',
    svgVariant: 'kettle',
    imageAlt: 'Minimalist gooseneck pour-over kettle illustration',
    amazonPrice: 5490,
    flipkartPrice: 4990,
    amazonEta: '2-day delivery',
    flipkartEta: 'Tomorrow by 1 PM',
    warranty: '2-year warranty',
    returnPolicy: '10-day return',
  },
  {
    id: 'task-lamp',
    name: 'Cantilever Architectural Desk Lamp',
    category: 'home',
    categoryLabel: 'Home & Living',
    tagline: 'CRI 97 glare-free LED bar with stepless rotary dimmer',
    svgVariant: 'lamp',
    imageAlt: 'Minimalist cantilever desk lamp illustration',
    amazonPrice: 4290,
    flipkartPrice: 4590,
    amazonEta: 'Tomorrow by 12 PM',
    flipkartEta: '2-day delivery',
    warranty: '2-year LED warranty',
    returnPolicy: '10-day replacement',
  },
];

export function formatINR(amount: number): string {
  return `₹${amount.toLocaleString('en-IN')}`;
}
