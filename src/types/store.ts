export type RouteView =
  | 'home'
  | 'shop'
  | 'product'
  | 'checkout'
  | 'order_confirmed'
  | 'about'
  | 'contact'
  | 'admin';

export interface Product {
  id: string;
  name: string;
  slug: string;
  description: string;
  price: number;
  salePrice?: number | null;
  category: string;
  collection: string;
  images: string[];
  colors: string[];
  sizes: string[];
  stock: number;
  featured: boolean;
  isNew: boolean;
  active: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface Collection {
  id: string;
  name: string;
  slug: string;
  description: string;
  imageUrl: string;
  order: number;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export type BannerSlot = 'hero' | 'promo_primary' | 'promo_secondary';

export interface Banner {
  id: string;
  slot: BannerSlot;
  eyebrow: string;
  title: string;
  subtitle: string;
  ctaLabel: string;
  ctaTarget: string;
  imageUrl: string;
  active: boolean;
  updatedAt?: unknown;
}

export interface StoreSettings {
  storeName: string;
  tagline: string;
  supportEmail: string;
  supportPhone: string;
  currency: string;
  freeShippingThreshold: number;
  shippingFee: number;
  announcementText: string;
  announcementEnabled: boolean;
  updatedAt?: unknown;
}

export interface CartItem {
  key: string;
  productId: string;
  name: string;
  slug: string;
  image: string;
  price: number;
  originalPrice: number;
  color: string;
  size: string;
  quantity: number;
  maxStock: number;
}

export type OrderStatus = 'pending' | 'processing' | 'shipped' | 'delivered' | 'cancelled';
export type PaymentMethod = 'cod' | 'card_manual';

export interface OrderItem {
  productId: string;
  name: string;
  image: string;
  color: string;
  size: string;
  quantity: number;
  unitPrice: number;
  lineTotal: number;
}

export interface Order {
  id: string;
  orderNumber: string;
  userId?: string | null;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  country: string;
  city: string;
  shippingAddress: string;
  notes: string;
  items: OrderItem[];
  subtotal: number;
  shippingFee: number;
  total: number;
  status: OrderStatus;
  paymentMethod: PaymentMethod;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export type MessageStatus = 'new' | 'read' | 'resolved';

export interface CustomerMessage {
  id: string;
  name: string;
  email: string;
  subject: string;
  body: string;
  status: MessageStatus;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface NewsletterSubscriber {
  id: string;
  email: string;
  createdAt?: unknown;
}

export interface CustomerSummary {
  email: string;
  name: string;
  phone: string;
  city: string;
  country: string;
  orderCount: number;
  totalSpent: number;
  lastOrderNumber: string;
}

export interface CheckoutFormInput {
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  country: string;
  city: string;
  shippingAddress: string;
  notes: string;
  paymentMethod: PaymentMethod;
}

export interface ContactFormInput {
  name: string;
  email: string;
  subject: string;
  body: string;
}

export interface ProductFilterOptions {
  query?: string;
  collection?: string;
  category?: string;
  sort?: 'featured' | 'newest' | 'price_asc' | 'price_desc';
}
