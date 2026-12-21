import type { Banner, Collection, Product, StoreSettings } from '../types/store';

export const STUDIO_MEDIA_LIBRARY: { label: string; url: string; category: string }[] = [
  {
    label: 'Camouflage Crossbody Sling Bag',
    url: '/assets/aistudio/WhatsApp_Image_2026-12-19_at_9.48.27_AM_78ba63e6.jpeg',
    category: 'Crossbody Slings',
  },
  {
    label: 'Navy & Gray Multi-Pocket Shoulder Bag',
    url: '/assets/aistudio/WhatsApp_Image_2026-12-19_at_9.48.24_AM_ba315450.jpeg',
    category: 'Shoulder Bags',
  },
  {
    label: 'Black Tactical Sling Bag (Front)',
    url: '/assets/aistudio/WhatsApp_Image_2026-12-19_at_9.48.14_AM_94aa3266.jpeg',
    category: 'Crossbody Slings',
  },
  {
    label: 'Black Tactical Sling Bag (Interior View)',
    url: '/assets/aistudio/WhatsApp_Image_2026-12-19_at_9.48.16_AM_21705b82.jpeg',
    category: 'Crossbody Slings',
  },
  {
    label: 'Black Pebbled Leather Waist Bag',
    url: '/assets/aistudio/WhatsApp_Image_2026-12-19_at_9.48.18_AM_5ed3229d.jpeg',
    category: 'Waist Bags',
  },
  {
    label: 'Black Leather Snakeskin Accent Bag',
    url: '/assets/aistudio/WhatsApp_Image_2026-12-19_at_9.48.19_AM_a3d1fd8f.jpeg',
    category: 'Waist Bags',
  },
  {
    label: 'Heather Gray Double-Zip Waist Bag',
    url: '/assets/aistudio/WhatsApp_Image_2026-12-19_at_9.48.22_AM_117422a2.jpeg',
    category: 'Waist Bags',
  },
  {
    label: 'Black Compact Utility Crossbody',
    url: '/assets/aistudio/WhatsApp_Image_2026-12-19_at_9.48.29_AM_019f38f3.jpeg',
    category: 'Crossbody Slings',
  },
];

// Strictly the two requested initial catalog products.
// Additional products are added dynamically via the Admin Dashboard.
export const INITIAL_PRODUCTS: Product[] = [
  {
    id: 'arzo_camo_crossbody_01',
    name: 'Camouflage-Pattern Crossbody Sling Bag',
    slug: 'camouflage-pattern-crossbody-sling-bag',
    description:
      'Built for effortless hands-free movement, this structured desert camouflage crossbody sling combines rugged woven canvas with matte black quick-release webbing. Thoughtfully proportioned front zip compartment holds phone, wallet, keys, and sunglasses while staying close to the body.',
    price: 58,
    salePrice: 44,
    category: 'Crossbody Slings',
    collection: 'Everyday Carry',
    images: [
      '/assets/aistudio/WhatsApp_Image_2026-12-19_at_9.48.27_AM_78ba63e6.jpeg',
      '/assets/aistudio/WhatsApp_Image_2026-12-19_at_9.48.16_AM_21705b82.jpeg',
    ],
    colors: ['Desert Camo', 'Earth Brown'],
    sizes: ['One Size'],
    stock: 18,
    featured: true,
    isNew: true,
    active: true,
  },
  {
    id: 'arzo_navy_gray_shoulder_02',
    name: 'Navy Blue & Gray Multi-Pocket Shoulder Bag',
    slug: 'navy-blue-gray-multi-pocket-shoulder-bag',
    description:
      'Engineered for organized daily commuting, the ARZO navy blue and slate gray shoulder bag pairs two easy-access gusseted front pockets with a generous top-zip main compartment. Durable water-repellent twill, reinforced cord pulls, and an adjustable wide strap keep essentials balanced from morning to evening.',
    price: 64,
    salePrice: 49,
    category: 'Shoulder Bags',
    collection: 'Urban Utility',
    images: [
      '/assets/aistudio/WhatsApp_Image_2026-12-19_at_9.48.24_AM_ba315450.jpeg',
      '/assets/aistudio/WhatsApp_Image_2026-12-19_at_9.48.29_AM_019f38f3.jpeg',
    ],
    colors: ['Navy / Slate Gray', 'Deep Navy'],
    sizes: ['One Size'],
    stock: 24,
    featured: true,
    isNew: true,
    active: true,
  },
];

export const INITIAL_COLLECTIONS: Collection[] = [
  {
    id: 'col_everyday_carry',
    name: 'Everyday Carry',
    slug: 'everyday-carry',
    description: 'Compact crossbody slings engineered to keep daily essentials close and effortless.',
    imageUrl: '/assets/aistudio/WhatsApp_Image_2026-12-19_at_9.48.27_AM_78ba63e6.jpeg',
    order: 1,
  },
  {
    id: 'col_urban_utility',
    name: 'Urban Utility',
    slug: 'urban-utility',
    description: 'Multi-pocket shoulder bags built for organized commuting, travel, and workdays.',
    imageUrl: '/assets/aistudio/WhatsApp_Image_2026-12-19_at_9.48.24_AM_ba315450.jpeg',
    order: 2,
  },
];

export const INITIAL_BANNERS: Banner[] = [
  {
    id: 'banner_hero',
    slot: 'hero',
    eyebrow: 'New Release · Carry Collection',
    title: 'Everyday bags, engineered to move with you.',
    subtitle:
      'Minimalist silhouettes in weather-ready fabrics with balanced weight distribution and dedicated quick-access pockets.',
    ctaLabel: 'Shop Now',
    ctaTarget: 'shop',
    imageUrl: '/assets/aistudio/WhatsApp_Image_2026-12-19_at_9.48.14_AM_94aa3266.jpeg',
    active: true,
  },
  {
    id: 'banner_promo_primary',
    slot: 'promo_primary',
    eyebrow: 'Inside the Design',
    title: 'Every essential in its place.',
    subtitle:
      'Full-opening interiors with padded phone sleeves, zipped mesh dividers, and reinforced seams built for years of daily rotation.',
    ctaLabel: 'Explore Carry',
    ctaTarget: 'Everyday Carry',
    imageUrl: '/assets/aistudio/WhatsApp_Image_2026-12-19_at_9.48.16_AM_21705b82.jpeg',
    active: true,
  },
  {
    id: 'banner_promo_secondary',
    slot: 'promo_secondary',
    eyebrow: 'Commuter Series',
    title: 'Structured form. Zero bulk.',
    subtitle:
      'Pair the Navy & Gray Multi-Pocket Shoulder Bag with quick-adjust straps for seamless city-to-weekend transitions.',
    ctaLabel: 'Shop Shoulder Bags',
    ctaTarget: 'Urban Utility',
    imageUrl: '/assets/aistudio/WhatsApp_Image_2026-12-19_at_9.48.22_AM_117422a2.jpeg',
    active: true,
  },
];

export const DEFAULT_STORE_SETTINGS: StoreSettings = {
  storeName: 'ALPHA CARRY',
  tagline: 'Minimalist crossbody slings and multi-pocket shoulder bags for everyday carry.',
  supportEmail: 'arzo123@gmail.com',
  supportPhone: '+92 323 2780369',
  currency: 'USD',
  freeShippingThreshold: 75,
  shippingFee: 7.5,
  announcementText: 'Free shipping over $75 · Cash on delivery',
  announcementEnabled: true,
};
