import test from 'node:test';
import assert from 'node:assert/strict';
import {
  addToAuraCart,
  calculateAuraCartTotals,
  filterAndSortAuraProducts,
  formatAuraPrice,
  getDiscountPercent,
  removeFromAuraCart,
  toggleWishlistId,
  updateAuraCartQty,
  validateAuraEmail,
} from './auraStore';
import type { AuraProduct } from '../types/aura';

const mockProducts: AuraProduct[] = [
  {
    id: 'noir-bag',
    name: 'Noir Top-Handle Bag',
    slug: 'noir-top-handle-bag',
    category: 'Top-Handle Bags',
    collection: 'top-handle',
    price: 420,
    compareAtPrice: 520,
    rating: 4.9,
    reviewCount: 48,
    tag: 'Best Seller',
    image: '/noir-1.jpg',
    alternateImage: '/noir-2.jpg',
    images: [
      { src: '/noir-1.jpg', alt: 'Front', label: 'Front' },
      { src: '/noir-2.jpg', alt: 'Side', label: 'Side' },
      { src: '/noir-3.jpg', alt: 'Detail', label: 'Detail' },
    ],
    imageAlt: 'Noir Top-Handle Bag',
    description: 'Structured leather top-handle bag.',
    fabric: 'Full-Grain Calfskin',
    colors: [{ name: 'Obsidian', hex: '#141210' }],
    sizes: ['One Size'],
    isNew: false,
    inStock: true,
  },
  {
    id: 'champagne-tote',
    name: 'Champagne Atelier Tote',
    slug: 'champagne-atelier-tote',
    category: 'Structured Totes',
    collection: 'totes',
    price: 680,
    rating: 5.0,
    reviewCount: 31,
    tag: 'New',
    image: '/tote-1.jpg',
    alternateImage: '/tote-2.jpg',
    imageAlt: 'Champagne Atelier Tote',
    description: 'Warm camel sculpted tote.',
    fabric: 'Italian Pebbled Leather',
    colors: [{ name: 'Champagne', hex: '#C9A86A' }],
    sizes: ['One Size'],
    isNew: true,
    inStock: true,
  },
  {
    id: 'mini-crossbody',
    name: 'Ivory Sculpted Crossbody',
    slug: 'ivory-sculpted-crossbody',
    category: 'Crossbody & Evening',
    collection: 'crossbody',
    price: 890,
    compareAtPrice: 1050,
    rating: 4.8,
    reviewCount: 22,
    image: '/cross-1.jpg',
    alternateImage: '/cross-2.jpg',
    imageAlt: 'Ivory Crossbody',
    description: 'Compact evening crossbody.',
    fabric: 'Smooth Calfskin',
    colors: [{ name: 'Ivory', hex: '#EDE6D8' }],
    sizes: ['One Size'],
    isNew: false,
    inStock: true,
  },
];

test('formatAuraPrice and discount percentage format accurately', () => {
  assert.equal(formatAuraPrice(420), '$420');
  assert.equal(getDiscountPercent(420, 520), 19);
  assert.equal(getDiscountPercent(680, undefined), 0);
  assert.equal(getDiscountPercent(500, 400), 0);
});

test('cart add, quantity increment, decrement removal, and totals work', () => {
  let cart = addToAuraCart([], mockProducts[0], 'Obsidian', 'One Size', 1);
  assert.equal(cart.length, 1);
  assert.equal(cart[0].quantity, 1);

  cart = addToAuraCart(cart, mockProducts[0], 'Obsidian', 'One Size', 1);
  assert.equal(cart[0].quantity, 2);

  const totals = calculateAuraCartTotals(cart);
  assert.equal(totals.subtotal, 840);
  assert.equal(totals.shipping, 0);
  assert.equal(totals.total, 840);
  assert.equal(totals.itemCount, 2);

  cart = updateAuraCartQty(cart, cart[0].key, -1);
  const sub500 = calculateAuraCartTotals(cart);
  assert.equal(sub500.subtotal, 420);
  assert.equal(sub500.shipping, 25);
  assert.equal(sub500.remainingForFreeShipping, 80);

  cart = removeFromAuraCart(cart, cart[0].key);
  assert.equal(cart.length, 0);
});

test('wishlist toggle adds and removes IDs cleanly', () => {
  let list = toggleWishlistId([], 'noir-bag');
  assert.deepEqual(list, ['noir-bag']);
  list = toggleWishlistId(list, 'champagne-tote');
  assert.deepEqual(list, ['noir-bag', 'champagne-tote']);
  list = toggleWishlistId(list, 'noir-bag');
  assert.deepEqual(list, ['champagne-tote']);
});

test('filterAndSortAuraProducts filters by collection/query and sorts correctly', () => {
  assert.equal(
    filterAndSortAuraProducts(mockProducts, { collection: 'top-handle' }).length,
    1
  );
  assert.equal(
    filterAndSortAuraProducts(mockProducts, { query: 'pebbled' })[0].id,
    'champagne-tote'
  );
  assert.equal(
    filterAndSortAuraProducts(mockProducts, { sort: 'price_asc' })[0].id,
    'noir-bag'
  );
  assert.equal(
    filterAndSortAuraProducts(mockProducts, { sort: 'price_desc' })[0].id,
    'mini-crossbody'
  );
  assert.equal(
    filterAndSortAuraProducts(mockProducts, { sort: 'new' })[0].id,
    'champagne-tote'
  );
});

test('validateAuraEmail validates common email formats', () => {
  assert.equal(validateAuraEmail('atelier@aura.com'), true);
  assert.equal(validateAuraEmail('invalid-email'), false);
  assert.equal(validateAuraEmail('missing@domain'), false);
});
