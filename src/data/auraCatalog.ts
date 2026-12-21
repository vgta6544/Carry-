import type {
  AuraCollection,
  AuraHeroSlide,
  AuraProduct,
  AuraUspItem,
} from '../types/aura';

export const BRAND_NAME = 'ALPHA CARRY';
export const BRAND_LOGO_URL =
  '/assets/aistudio/9da26fc3-02db-4d61-bced-3cc694664dd9_b7715b56.jpg';
export const BRAND_WORDMARK_URL =
  '/assets/aistudio/84e37826-9a73-496d-b18c-30839d7026f6_d7e3537b.jpg';
export const AURA_CONTACT_PHONE = '+92 323 2780369';
export const AURA_CONTACT_TEL = 'tel:+923232780369';

/**
 * Cleared of all clothing/coat/skirt/pant items per user request.
 * Ready to receive your real multi-angle handbag photos (grouped into swipeable posts).
 */
export const AURA_PRODUCTS: AuraProduct[] = [];

export const AURA_COLLECTIONS: AuraCollection[] = [
  {
    id: 'col-top-handle',
    slug: 'top-handle',
    title: 'Top-Handle Bags',
    subtitle: 'Structured architectural silhouettes with brushed-silver hardware.',
    itemCountLabel: 'No Product',
  },
  {
    id: 'col-totes',
    slug: 'totes',
    title: 'Structured Totes',
    subtitle: 'Refined everyday carryalls designed in midnight navy and porcelain leather tones.',
    itemCountLabel: 'No Product',
  },
  {
    id: 'col-crossbody',
    slug: 'crossbody',
    title: 'Crossbody & Evening',
    subtitle: 'Compact sculpted clutches and versatile day-to-night silhouettes.',
    itemCountLabel: 'No Product',
  },
];

export const AURA_HERO_SLIDES: AuraHeroSlide[] = [
  {
    id: 'slide-atelier',
    eyebrow: 'Luxury Leather Goods Maison',
    headlineLines: ['Quiet Luxury,', 'Sculpted in Leather'],
    description:
      'Signature structured handbags presented on porcelain-white marble with brushed-silver atelier hardware.',
    primaryCtaLabel: 'View Showcase',
    primaryCtaType: 'shop',
    primaryCtaGold: false,
    featuredProductId: '',
    cameraPreset: 'atelier',
  },
  {
    id: 'slide-noir-bag',
    eyebrow: 'Signature Silhouette · 01',
    headlineLines: ['The Sapphire', 'Top-Handle Bag'],
    description:
      'Clean architectural flap closure framed with hand-polished brushed-silver clasp details.',
    primaryCtaLabel: 'View Products',
    primaryCtaType: 'add_to_cart',
    primaryCtaGold: true,
    featuredProductId: '',
    cameraPreset: 'noir-bag',
  },
  {
    id: 'slide-champagne-bag',
    eyebrow: 'Signature Silhouette · 02',
    headlineLines: ['The Porcelain', 'Atelier Tote'],
    description:
      'Crisp porcelain-white leather accented with royal sapphire twin handles for effortless daily poise.',
    primaryCtaLabel: 'Explore Posts',
    primaryCtaType: 'shop',
    primaryCtaGold: false,
    featuredProductId: '',
    cameraPreset: 'champagne-bag',
  },
];

export const AURA_USP_ITEMS: AuraUspItem[] = [
  {
    id: 'usp-shipping',
    icon: 'globe',
    label: 'WORLDWIDE SHIPPING',
    description: 'Complimentary express courier delivery on orders over $500 to 65+ countries.',
    detail: 'Insured dust-bag & box packaging · 2–5 business days',
  },
  {
    id: 'usp-quality',
    icon: 'diamond',
    label: 'PREMIUM QUALITY',
    description: 'Full-grain Italian calfskin, suede interiors, and hand-finished brushed-silver hardware.',
    detail: 'Individually inspected inside our atelier',
  },
  {
    id: 'usp-payments',
    icon: 'knot',
    label: 'SECURE PAYMENTS',
    description: 'Encrypted luxury checkout supporting major cards, Apple Pay, and protected returns.',
    detail: '30-day complimentary exchanges worldwide',
  },
];
