import { getDownloadURL, ref, uploadBytes } from 'firebase/storage';
import { storage } from './firebase';
import {
  DEFAULT_STORE_SETTINGS,
  INITIAL_BANNERS,
  INITIAL_COLLECTIONS,
  INITIAL_PRODUCTS,
} from '../data/seedData';
import type {
  Banner,
  CheckoutFormInput,
  Collection,
  ContactFormInput,
  CustomerMessage,
  MessageStatus,
  NewsletterSubscriber,
  Order,
  OrderItem,
  OrderStatus,
  Product,
  StoreSettings,
} from '../types/store';
import {
  generateOrderNumber,
  makeDocId,
  roundCurrency,
} from '../utils/storeLogic';
import { fetchLocalAdminRecords } from './adminAuth';

export const BOOTSTRAP_ADMIN_EMAIL = 'arzo@gmail.com';

export interface StorefrontSnapshot {
  products: Product[];
  collections: Collection[];
  banners: Banner[];
  settings: StoreSettings;
  initialized: boolean;
}

export async function fetchStorefrontData(): Promise<StorefrontSnapshot> {
  return {
    products: INITIAL_PRODUCTS,
    collections: INITIAL_COLLECTIONS,
    banners: INITIAL_BANNERS,
    settings: DEFAULT_STORE_SETTINGS,
    initialized: false,
  };
}

export async function createOrder(
  form: CheckoutFormInput,
  items: OrderItem[],
  subtotal: number,
  shippingFee: number
): Promise<Order> {
  const id = makeDocId('ord');
  const orderNumber = generateOrderNumber();
  const safeSubtotal = roundCurrency(subtotal);
  const safeShipping = roundCurrency(shippingFee);
  const safeTotal = roundCurrency(safeSubtotal + safeShipping);

  const payload = {
    id,
    orderNumber,
    userId: null,
    customerName: form.customerName.trim().slice(0, 120),
    customerEmail: form.customerEmail.trim().toLowerCase().slice(0, 160),
    customerPhone: form.customerPhone.trim().slice(0, 40),
    country: form.country.trim().slice(0, 80),
    city: form.city.trim().slice(0, 80),
    shippingAddress: form.shippingAddress.trim().slice(0, 300),
    notes: form.notes.trim().slice(0, 600),
    items: items.slice(0, 25),
    subtotal: safeSubtotal,
    shippingFee: safeShipping,
    total: safeTotal,
    status: 'pending' as OrderStatus,
    paymentMethod: form.paymentMethod,
  };

  const res = await fetch('/api/orders', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    throw new Error('Could not submit order.');
  }
  const data = (await res.json()) as { order?: Order };
  return (
    data.order || {
      ...payload,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }
  );
}

export async function submitContactMessage(form: ContactFormInput): Promise<void> {
  const res = await fetch('/api/messages', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      name: form.name.trim().slice(0, 120),
      email: form.email.trim().toLowerCase().slice(0, 160),
      subject: form.subject.trim().slice(0, 160),
      body: form.body.trim().slice(0, 2000),
      status: 'new' as MessageStatus,
    }),
  });
  if (!res.ok) {
    throw new Error('Could not send message.');
  }
}

export async function subscribeNewsletter(email: string): Promise<void> {
  const normalized = email.trim().toLowerCase().slice(0, 160);
  const res = await fetch('/api/newsletter', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: normalized }),
  });
  if (!res.ok) {
    throw new Error('Could not subscribe to newsletter.');
  }
}

export async function fetchAdminData(): Promise<{
  products: Product[];
  collections: Collection[];
  banners: Banner[];
  settings: StoreSettings;
  orders: Order[];
  messages: CustomerMessage[];
  subscribers: NewsletterSubscriber[];
}> {
  const local = await fetchLocalAdminRecords();
  return {
    products: INITIAL_PRODUCTS,
    collections: INITIAL_COLLECTIONS,
    banners: INITIAL_BANNERS,
    settings: DEFAULT_STORE_SETTINGS,
    orders: local.orders,
    messages: [],
    subscribers: local.subscribers,
  };
}

async function compressImageFile(file: File, maxDim = 1200, quality = 0.82): Promise<Blob> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const objectUrl = URL.createObjectURL(file);
    img.onload = () => {
      URL.revokeObjectURL(objectUrl);
      let { width, height } = img;
      if (width > maxDim || height > maxDim) {
        if (width >= height) {
          height = Math.round((height * maxDim) / width);
          width = maxDim;
        } else {
          width = Math.round((width * maxDim) / height);
          height = maxDim;
        }
      }
      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        resolve(file);
        return;
      }
      ctx.drawImage(img, 0, 0, width, height);
      canvas.toBlob(
        (blob) => {
          if (blob) resolve(blob);
          else resolve(file);
        },
        'image/jpeg',
        quality
      );
    };
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error('Could not read image file.'));
    };
    img.src = objectUrl;
  });
}

export async function uploadProductImage(file: File): Promise<string> {
  const compressed = await compressImageFile(file);
  const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_').slice(0, 60);
  const fileRef = ref(storage, `products/${Date.now()}_${safeName}.jpg`);
  await uploadBytes(fileRef, compressed, { contentType: 'image/jpeg' });
  return getDownloadURL(fileRef);
}
