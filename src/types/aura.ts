export type AuraCollectionSlug = 'all' | 'top-handle' | 'totes' | 'crossbody';

export type AuraSortOption = 'default' | 'price_asc' | 'price_desc' | 'new';

export interface AuraProductImage {
  src: string;
  alt: string;
  label?: string;
}

export interface AuraProduct {
  id: string;
  name: string;
  slug: string;
  category: string;
  collection: Exclude<AuraCollectionSlug, 'all'>;
  price: number;
  compareAtPrice?: number;
  rating: number;
  reviewCount: number;
  tag?: 'New' | 'Best Seller' | 'Limited Edition';
  image: string;
  alternateImage: string;
  /** Multiple angles of the same product grouped like a scrollable carousel post */
  images?: AuraProductImage[];
  imageAlt: string;
  description: string;
  fabric: string;
  colors: { name: string; hex: string }[];
  sizes: string[];
  isNew: boolean;
  inStock: boolean;
  isUserUploaded?: boolean;
}

export interface AuraCollection {
  id: string;
  slug: Exclude<AuraCollectionSlug, 'all'>;
  title: string;
  subtitle: string;
  itemCountLabel: string;
  image?: string;
}

export interface AuraHeroSlide {
  id: string;
  eyebrow: string;
  headlineLines: string[];
  description: string;
  primaryCtaLabel: string;
  primaryCtaType: 'shop' | 'add_to_cart';
  primaryCtaGold?: boolean;
  featuredProductId: string;
  cameraPreset: 'atelier' | 'noir-bag' | 'champagne-bag';
}

export interface AuraUspItem {
  id: string;
  icon: 'globe' | 'diamond' | 'knot';
  label: string;
  description: string;
  detail: string;
}

export interface AuraCartItem {
  key: string;
  productId: string;
  name: string;
  image: string;
  price: number;
  color: string;
  size: string;
  quantity: number;
}
