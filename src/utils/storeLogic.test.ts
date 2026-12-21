import test from 'node:test';
import assert from 'node:assert/strict';
import {
  addItemToCart,
  calculateCartTotals,
  computeDashboardStats,
  deriveCustomersFromOrders,
  filterProducts,
  getDiscountPercent,
  getEffectivePrice,
  getRelatedProducts,
  removeCartItem,
  slugify,
  updateCartItemQty,
  validateCheckoutForm,
  validateContactForm,
} from './storeLogic';
import type { Order, Product } from '../types/store';

const camoBag: Product = {
  id: 'prod_camo_01',
  name: 'Camouflage Crossbody Sling Bag',
  slug: 'camouflage-crossbody-sling-bag',
  description: 'Durable camo sling for everyday carry.',
  price: 58,
  salePrice: 44,
  category: 'Crossbody Bags',
  collection: 'Everyday Carry',
  images: ['/camo.jpg'],
  colors: ['Desert Camo', 'Olive'],
  sizes: ['One Size'],
  stock: 5,
  featured: true,
  isNew: true,
  active: true,
};

const navyBag: Product = {
  id: 'prod_navy_02',
  name: 'Navy & Gray Multi-Pocket Shoulder Bag',
  slug: 'navy-gray-multi-pocket-shoulder-bag',
  description: 'Spacious navy and gray shoulder organizer.',
  price: 64,
  salePrice: null,
  category: 'Shoulder Bags',
  collection: 'Everyday Carry',
  images: ['/navy.jpg'],
  colors: ['Navy / Gray'],
  sizes: ['One Size', 'Medium'],
  stock: 12,
  featured: true,
  isNew: false,
  active: true,
};

const hiddenBag: Product = {
  ...navyBag,
  id: 'prod_hidden_03',
  name: 'Archived Tote',
  active: false,
};

test('pricing helpers compute sale price and discount percentage', () => {
  assert.equal(getEffectivePrice(camoBag), 44);
  assert.equal(getDiscountPercent(camoBag), 24);
  assert.equal(getEffectivePrice(navyBag), 64);
  assert.equal(getDiscountPercent(navyBag), 0);
});

test('slugify generates clean Firestore-safe slugs', () => {
  assert.equal(slugify('Camouflage & Crossbody Bag!'), 'camouflage-crossbody-bag');
  assert.equal(slugify('   '), 'item');
});

test('cart add, quantity cap, update, and remove work accurately', () => {
  let cart = addItemToCart([], camoBag, 'Desert Camo', 'One Size', 2);
  assert.equal(cart.length, 1);
  assert.equal(cart[0].quantity, 2);
  assert.equal(cart[0].price, 44);

  // Stock cap at 5
  cart = addItemToCart(cart, camoBag, 'Desert Camo', 'One Size', 10);
  assert.equal(cart[0].quantity, 5);

  // Decrement removes at 0
  cart = updateCartItemQty(cart, cart[0].key, -4);
  assert.equal(cart[0].quantity, 1);
  cart = updateCartItemQty(cart, cart[0].key, -1);
  assert.equal(cart.length, 0);

  cart = addItemToCart(cart, navyBag, 'Navy / Gray', 'Medium', 1);
  cart = removeCartItem(cart, cart[0].key);
  assert.equal(cart.length, 0);
});

test('calculateCartTotals handles shipping threshold correctly', () => {
  const settings = { freeShippingThreshold: 80, shippingFee: 8 };
  const oneItem = addItemToCart([], camoBag, 'Desert Camo', 'One Size', 1);
  const t1 = calculateCartTotals(oneItem, settings);
  assert.equal(t1.subtotal, 44);
  assert.equal(t1.shippingFee, 8);
  assert.equal(t1.total, 52);
  assert.equal(t1.remainingForFreeShipping, 36);

  const twoItems = addItemToCart(oneItem, camoBag, 'Desert Camo', 'One Size', 1);
  const t2 = calculateCartTotals(twoItems, settings);
  assert.equal(t2.subtotal, 88);
  assert.equal(t2.shippingFee, 0);
  assert.equal(t2.total, 88);
  assert.equal(t2.freeShippingProgress, 100);
});

test('filterProducts excludes inactive items and sorts properly', () => {
  const all = [camoBag, navyBag, hiddenBag];
  assert.equal(filterProducts(all, {}).length, 2);
  assert.equal(filterProducts(all, { query: 'camouflage' }).length, 1);
  assert.equal(filterProducts(all, { category: 'Shoulder Bags' })[0].id, navyBag.id);

  const byPriceDesc = filterProducts(all, { sort: 'price_desc' });
  assert.equal(byPriceDesc[0].id, navyBag.id);
  const byPriceAsc = filterProducts(all, { sort: 'price_asc' });
  assert.equal(byPriceAsc[0].id, camoBag.id);
});

test('getRelatedProducts omits current product', () => {
  const related = getRelatedProducts(camoBag, [camoBag, navyBag, hiddenBag]);
  assert.equal(related.length, 1);
  assert.equal(related[0].id, navyBag.id);
});

test('checkout and contact validators catch missing fields', () => {
  const badCheckout = validateCheckoutForm({
    customerName: 'A',
    customerEmail: 'bad',
    customerPhone: '12',
    country: '',
    city: '',
    shippingAddress: '12',
    notes: '',
    paymentMethod: 'cod',
  });
  assert.ok(badCheckout.customerName);
  assert.ok(badCheckout.customerEmail);
  assert.ok(badCheckout.customerPhone);
  assert.ok(badCheckout.country);
  assert.ok(badCheckout.city);
  assert.ok(badCheckout.shippingAddress);

  const okCheckout = validateCheckoutForm({
    customerName: 'Ali Hassan',
    customerEmail: 'ali@example.com',
    customerPhone: '+15551234567',
    country: 'United States',
    city: 'Austin',
    shippingAddress: '400 Congress Ave Apt 4B',
    notes: 'Leave at door',
    paymentMethod: 'cod',
  });
  assert.equal(Object.keys(okCheckout).length, 0);

  const badContact = validateContactForm({
    name: '',
    email: 'nope',
    subject: '',
    body: 'hi',
  });
  assert.equal(Object.keys(badContact).length, 4);
});

test('customer derivation and dashboard stats aggregate orders accurately', () => {
  const orders: Order[] = [
    {
      id: 'ord_1',
      orderNumber: 'ARZ-10001',
      customerName: 'Sara Khan',
      customerEmail: 'sara@example.com',
      customerPhone: '+15550001111',
      country: 'UK',
      city: 'London',
      shippingAddress: '10 High St',
      notes: '',
      items: [],
      subtotal: 44,
      shippingFee: 8,
      total: 52,
      status: 'pending',
      paymentMethod: 'cod',
    },
    {
      id: 'ord_2',
      orderNumber: 'ARZ-10002',
      customerName: 'Sara Khan',
      customerEmail: 'sara@example.com',
      customerPhone: '+15550001111',
      country: 'UK',
      city: 'London',
      shippingAddress: '10 High St',
      notes: '',
      items: [],
      subtotal: 64,
      shippingFee: 0,
      total: 64,
      status: 'cancelled',
      paymentMethod: 'cod',
    },
  ];
  const customers = deriveCustomersFromOrders(orders);
  assert.equal(customers.length, 1);
  assert.equal(customers[0].orderCount, 2);
  assert.equal(customers[0].totalSpent, 52);

  const stats = computeDashboardStats(
    [camoBag, navyBag],
    orders,
    [{ id: 'm1', name: 'Joe', email: 'j@e.com', subject: 'Hi', body: 'Hello there', status: 'new' }]
  );
  assert.equal(stats.totalRevenue, 52);
  assert.equal(stats.pendingOrders, 1);
  assert.equal(stats.lowStockCount, 1);
  assert.equal(stats.unreadMessages, 1);
});
