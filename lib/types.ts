export type Family = 'rods' | 'reels' | 'lures' | 'lines' | 'tackle';

export type CollectionSlug =
  | 'spinning'
  | 'feeder'
  | 'float'
  | 'lures'
  | 'reels'
  | 'rods'
  | 'lines'
  | 'tackle';

export type Purpose = 'spinning' | 'feeder' | 'float' | 'universal';

export type ProductTypeId =
  | 'spinning-rod'
  | 'feeder-rod'
  | 'float-rod'
  | 'spinning-reel'
  | 'baitcaster-reel'
  | 'feeder-reel'
  | 'float-reel'
  | 'wobbler'
  | 'soft-lure'
  | 'spoon'
  | 'spinner'
  | 'braid'
  | 'fluoro'
  | 'mono'
  | 'jighead'
  | 'hook'
  | 'leader'
  | 'feeder'
  | 'rig'
  | 'float'
  | 'sinker'
  | 'accessory';

export type ModelType =
  | 'crankbait'
  | 'spoon'
  | 'spinner'
  | 'soft'
  | 'reel'
  | 'baitcaster'
  | 'float'
  | 'feeder'
  | 'spool'
  | 'rod'
  | 'hooks'
  | 'jigheads'
  | 'rig'
  | 'swingarm'
  | 'rodpod'
  | 'splitshot';

export interface ModelSpec {
  type: ModelType;
  variant?: string;
  /** Relative size tweak used by packshot scenes. */
  scale?: number;
}

export interface Colorway {
  id: string;
  name: string;
  /** Colors used by the 3D model. */
  body: string;
  back?: string;
  belly?: string;
  stripe?: string;
  accent?: string;
  detail?: string;
  lip?: string;
  swatch: string[];
}

export interface SpecItem {
  label: string;
  value: string;
}

export interface SpecGroup {
  title: string;
  items: SpecItem[];
}

export type KitRole = 'rod' | 'reel' | 'line' | 'lure' | 'tackle' | 'accessory';

export type FishId =
  | 'pike'
  | 'perch'
  | 'zander'
  | 'trout'
  | 'bream'
  | 'carp'
  | 'crucian'
  | 'roach';

export type WaterId = 'river' | 'lake' | 'reservoir' | 'pond';
export type TraitId = 'distance' | 'light' | 'universal' | 'power' | 'sensitivity';

export interface SelectorMeta {
  roles: KitRole[];
  fish: FishId[];
  waters?: WaterId[];
  /** Preferred lure / feeder / float weight bracket in grams, used by the matching engine. */
  weightHint?: number;
}

export interface Product {
  slug: string;
  sku: string;
  name: string;
  brand: string;
  family: Family;
  type: ProductTypeId;
  typeLabel: string;
  purpose: Purpose[];
  price: number;
  shortDescription: string;
  description: string[];
  highlights: string[];
  keySpecs: SpecItem[];
  specGroups: SpecGroup[];
  /** Normalized numeric / string values used by catalog filters. */
  facets: Record<string, string | number>;
  images: string[];
  model: ModelSpec;
  colorways: Colorway[];
  badges?: Array<'new' | 'editor'>;
  compatibility: string[];
  accessories: string[];
  related?: string[];
  usageTips: string[];
  selector?: SelectorMeta;
  publishedAt: string;
}

export interface CartItem {
  slug: string;
  colorwayId?: string;
  qty: number;
  /** Optional bundle label (selector / configurator) shown in cart. */
  bundle?: string;
}

export interface FilterOption {
  value: string;
  label: string;
}

export interface RangeFacet {
  key: string;
  label: string;
  kind: 'range';
  min: number;
  max: number;
  step: number;
  unit?: string;
  hint?: string;
  format?: 'decimal' | 'integer';
}

export interface MultiFacet {
  key: string;
  label: string;
  kind: 'multi';
  options: FilterOption[];
  hint?: string;
}

export type ActiveFacet = RangeFacet | MultiFacet;

export interface FilterSelection {
  priceMin?: number;
  priceMax?: number;
  brands?: string[];
  purposes?: string[];
  facets?: Record<string, { min?: number; max?: number } | string[]>;
}

export type SortKey = 'recommended' | 'price-asc' | 'price-desc' | 'new';

export interface ArticleSection {
  id: string;
  title: string;
  paragraphs: string[];
  list?: string[];
  callout?: string;
}

export interface Article {
  slug: string;
  title: string;
  lead: string;
  category: 'Спиннинг' | 'Фидер' | 'Поплавок' | 'Снаряжение';
  readingTime: string;
  cover: string;
  coverAlt: string;
  author: string;
  publishedAt: string;
  publishedLabel: string;
  relatedMethod?: 'spinning' | 'feeder' | 'float';
  productSlugs: string[];
  sections: ArticleSection[];
  takeaway: string[];
}

export interface CollectionConfig {
  slug: CollectionSlug;
  kind: 'method' | 'category';
  name: string;
  shortName: string;
  navLabel: string;
  headline: string;
  lead: string;
  description: string;
  image: string;
  imageAlt: string;
  families: Family[];
  defaultFamily?: Family;
  facts: SpecItem[];
  catalogTitle: string;
  catalogNote: string;
  seoTitle: string;
  seoDescription: string;
  theme: 'dark' | 'split';
  bullets: string[];
}
