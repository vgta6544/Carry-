import type {
  CartItem,
  CheckoutFormInput,
  ContactFormInput,
  CustomerMessage,
  CustomerSummary,
  Order,
  Product,
  ProductFilterOptions,
  StoreSettings,
} from '../types/store';

export const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
export const ID_REGEX = /^[a-zA-Z0-9_-]+$/;
export const SLUG_REGEX = /^[a-z0-9-]+$/;

export function roundCurrency(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

export function getEffectivePrice(product: Pick<Product, 'price' | 'salePrice'>): number {
  if (
    typeof product.salePrice === 'number' &&
    Number.isFinite(product.salePrice) &&
    product.salePrice > 0 &&
    product.salePrice < product.price
  ) {
    return roundCurrency(product.salePrice);
  }
  return roundCurrency(product.price);
}

export function getDiscountPercent(product: Pick<Product, 'price' | 'salePrice'>): number {
  const effective = getEffectivePrice(product);
  if (effective >= product.price || product.price <= 0) return 0;
  return Math.round(((product.price - effective) / product.price) * 100);
}

export function formatMoney(amount: number, currency = 'USD'): string {
  const safe = Number.isFinite(amount) ? amount : 0;
  try {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currency.toUpperCase().slice(0, 3) || 'USD',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(safe);
  } catch {
    return `$${safe.toFixed(2)}`;
  }
}

export function slugify(text: string): string {
  const cleaned = text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
  return (cleaned || 'item').slice(0, 140);
}

export function makeDocId(prefix: string): string {
  const safePrefix = prefix.replace(/[^a-zA-Z0-9_-]/g, '') || 'doc';
  const rand = Math.random().toString(36).slice(2, 8);
  const ts = Date.now().toString(36);
  return `${safePrefix}_${ts}_${rand}`.slice(0, 120);
}

export function isValidEmail(email: string): boolean {
  const trimmed = email.trim();
  return trimmed.length >= 5 && trimmed.length <= 160 && EMAIL_REGEX.test(trimmed);
}

export function makeCartItemKey(productId: string, color: string, size: string): string {
  return `${productId}__${color || 'default'}__${size || 'default'}`;
}

export function addItemToCart(
  cart: CartItem[],
  product: Product,
  color: string,
  size: string,
  quantity: number
): CartItem[] {
  const safeQty = Math.max(1, Math.floor(quantity));
  const maxStock = Math.max(1, Math.floor(product.stock));
  const chosenColor = color || product.colors[0] || 'Standard';
  const chosenSize = size || product.sizes[0] || 'One Size';
  const key = makeCartItemKey(product.id, chosenColor, chosenSize);
  const effectivePrice = getEffectivePrice(product);

  const existingIndex = cart.findIndex((item) => item.key === key);
  if (existingIndex >= 0) {
    return cart.map((item, idx) =>
      idx === existingIndex
        ? {
            ...item,
            price: effectivePrice,
            originalPrice: product.price,
            maxStock,
            quantity: Math.min(maxStock, item.quantity + safeQty),
          }
        : item
    );
  }

  return [
    ...cart,
    {
      key,
      productId: product.id,
      name: product.name,
      slug: product.slug,
      image: product.images[0] || '',
      price: effectivePrice,
      originalPrice: product.price,
      color: chosenColor,
      size: chosenSize,
      quantity: Math.min(maxStock, safeQty),
      maxStock,
    },
  ];
}

export function updateCartItemQty(cart: CartItem[], key: string, delta: number): CartItem[] {
  return cart
    .map((item) => {
      if (item.key !== key) return item;
      const next = item.quantity + delta;
      if (next <= 0) return null;
      return { ...item, quantity: Math.min(item.maxStock, next) };
    })
    .filter((item): item is CartItem => item !== null);
}

export function removeCartItem(cart: CartItem[], key: string): CartItem[] {
  return cart.filter((item) => item.key !== key);
}

export function calculateCartTotals(
  items: CartItem[],
  settings: Pick<StoreSettings, 'freeShippingThreshold' | 'shippingFee'>
): {
  itemCount: number;
  subtotal: number;
  shippingFee: number;
  total: number;
  remainingForFreeShipping: number;
  freeShippingProgress: number;
} {
  const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = roundCurrency(
    items.reduce((sum, item) => sum + item.price * item.quantity, 0)
  );
  const threshold = Math.max(0, settings.freeShippingThreshold);
  const shippingFee =
    items.length === 0
      ? 0
      : threshold > 0 && subtotal >= threshold
      ? 0
      : roundCurrency(Math.max(0, settings.shippingFee));
  const total = roundCurrency(subtotal + shippingFee);
  const remainingForFreeShipping =
    threshold > 0 ? roundCurrency(Math.max(0, threshold - subtotal)) : 0;
  const freeShippingProgress =
    threshold > 0 ? Math.min(100, Math.round((subtotal / threshold) * 100)) : 100;

  return {
    itemCount,
    subtotal,
    shippingFee,
    total,
    remainingForFreeShipping,
    freeShippingProgress,
  };
}

export function filterProducts(
  products: Product[],
  options: ProductFilterOptions
): Product[] {
  const q = (options.query || '').trim().toLowerCase();
  const collection = (options.collection || '').trim().toLowerCase();
  const category = (options.category || '').trim().toLowerCase();

  let filtered = products.filter((p) => p.active);

  if (collection && collection !== 'all') {
    filtered = filtered.filter(
      (p) => p.collection.toLowerCase() === collection || slugify(p.collection) === collection
    );
  }

  if (category && category !== 'all') {
    filtered = filtered.filter(
      (p) => p.category.toLowerCase() === category || slugify(p.category) === category
    );
  }

  if (q) {
    filtered = filtered.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.collection.toLowerCase().includes(q) ||
        p.colors.some((c) => c.toLowerCase().includes(q))
    );
  }

  const sort = options.sort || 'featured';
  const sorted = [...filtered];
  if (sort === 'price_asc') {
    sorted.sort((a, b) => getEffectivePrice(a) - getEffectivePrice(b));
  } else if (sort === 'price_desc') {
    sorted.sort((a, b) => getEffectivePrice(b) - getEffectivePrice(a));
  } else if (sort === 'newest') {
    sorted.sort((a, b) => Number(b.isNew) - Number(a.isNew));
  } else {
    sorted.sort((a, b) => Number(b.featured) - Number(a.featured));
  }

  return sorted;
}

export function getRelatedProducts(
  current: Product,
  allProducts: Product[],
  limit = 4
): Product[] {
  const others = allProducts.filter((p) => p.active && p.id !== current.id);
  const sameCollection = others.filter((p) => p.collection === current.collection);
  const rest = others.filter((p) => p.collection !== current.collection);
  return [...sameCollection, ...rest].slice(0, limit);
}

export function generateOrderNumber(): string {
  const digits = Math.floor(10000 + Math.random() * 89999);
  return `ARZ-${digits}`;
}

export function validateCheckoutForm(
  form: CheckoutFormInput
): Record<string, string> {
  const errors: Record<string, string> = {};
  if (form.customerName.trim().length < 2) {
    errors.customerName = 'Please enter your full name.';
  } else if (form.customerName.trim().length > 120) {
    errors.customerName = 'Name must be 120 characters or fewer.';
  }
  if (!isValidEmail(form.customerEmail)) {
    errors.customerEmail = 'Please enter a valid email address.';
  }
  if (form.customerPhone.trim().length < 6) {
    errors.customerPhone = 'Please enter a valid phone number.';
  } else if (form.customerPhone.trim().length > 40) {
    errors.customerPhone = 'Phone number is too long.';
  }
  if (form.country.trim().length < 2) {
    errors.country = 'Please enter your country.';
  }
  if (form.city.trim().length < 2) {
    errors.city = 'Please enter your city.';
  }
  if (form.shippingAddress.trim().length < 5) {
    errors.shippingAddress = 'Please enter your full shipping address.';
  } else if (form.shippingAddress.trim().length > 300) {
    errors.shippingAddress = 'Shipping address must be 300 characters or fewer.';
  }
  if (form.notes.length > 600) {
    errors.notes = 'Order notes must be 600 characters or fewer.';
  }
  return errors;
}

export function validateContactForm(
  form: ContactFormInput
): Record<string, string> {
  const errors: Record<string, string> = {};
  if (form.name.trim().length < 2) {
    errors.name = 'Please enter your name.';
  }
  if (!isValidEmail(form.email)) {
    errors.email = 'Please enter a valid email address.';
  }
  if (form.subject.trim().length < 2) {
    errors.subject = 'Please add a short subject.';
  }
  if (form.body.trim().length < 5) {
    errors.body = 'Please write a brief message.';
  } else if (form.body.trim().length > 2000) {
    errors.body = 'Message must be 2,000 characters or fewer.';
  }
  return errors;
}

export function deriveCustomersFromOrders(orders: Order[]): CustomerSummary[] {
  const map = new Map<string, CustomerSummary>();
  for (const order of orders) {
    const key = order.customerEmail.trim().toLowerCase();
    const existing = map.get(key);
    const spend = order.status === 'cancelled' ? 0 : order.total;
    if (existing) {
      existing.orderCount += 1;
      existing.totalSpent = roundCurrency(existing.totalSpent + spend);
    } else {
      map.set(key, {
        email: order.customerEmail,
        name: order.customerName,
        phone: order.customerPhone,
        city: order.city,
        country: order.country,
        orderCount: 1,
        totalSpent: roundCurrency(spend),
        lastOrderNumber: order.orderNumber,
      });
    }
  }
  return Array.from(map.values()).sort((a, b) => b.totalSpent - a.totalSpent);
}

export function computeDashboardStats(
  products: Product[],
  orders: Order[],
  messages: CustomerMessage[]
): {
  totalRevenue: number;
  orderCount: number;
  pendingOrders: number;
  productCount: number;
  lowStockCount: number;
  unreadMessages: number;
} {
  const totalRevenue = roundCurrency(
    orders
      .filter((o) => o.status !== 'cancelled')
      .reduce((sum, o) => sum + o.total, 0)
  );
  const pendingOrders = orders.filter(
    (o) => o.status === 'pending' || o.status === 'processing'
  ).length;
  const lowStockCount = products.filter((p) => p.stock <= 5).length;
  const unreadMessages = messages.filter((m) => m.status === 'new').length;

  return {
    totalRevenue,
    orderCount: orders.length,
    pendingOrders,
    productCount: products.length,
    lowStockCount,
    unreadMessages,
  };
}
