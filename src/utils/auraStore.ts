import type {
  AuraCartItem,
  AuraCollectionSlug,
  AuraProduct,
  AuraSortOption,
} from '../types/aura';

export function formatAuraPrice(amount: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}

export function getDiscountPercent(price: number, compareAtPrice?: number): number {
  if (!compareAtPrice || compareAtPrice <= price || compareAtPrice <= 0) return 0;
  return Math.round(((compareAtPrice - price) / compareAtPrice) * 100);
}

export function buildCartKey(productId: string, color: string, size: string): string {
  return `${productId}__${color.toLowerCase()}__${size.toLowerCase()}`;
}

export function addToAuraCart(
  cart: AuraCartItem[],
  product: AuraProduct,
  color?: string,
  size?: string,
  quantity = 1
): AuraCartItem[] {
  const chosenColor = color || product.colors[0]?.name || 'Signature';
  const chosenSize = size || product.sizes[0] || 'M';
  const qty = Math.max(1, Math.floor(quantity));
  const key = buildCartKey(product.id, chosenColor, chosenSize);

  const existingIndex = cart.findIndex((item) => item.key === key);
  if (existingIndex >= 0) {
    return cart.map((item, idx) =>
      idx === existingIndex
        ? { ...item, quantity: Math.min(20, item.quantity + qty) }
        : item
    );
  }

  return [
    ...cart,
    {
      key,
      productId: product.id,
      name: product.name,
      image: product.image,
      price: product.price,
      color: chosenColor,
      size: chosenSize,
      quantity: Math.min(20, qty),
    },
  ];
}

export function updateAuraCartQty(
  cart: AuraCartItem[],
  key: string,
  delta: number
): AuraCartItem[] {
  return cart
    .map((item) =>
      item.key === key
        ? { ...item, quantity: Math.min(20, item.quantity + delta) }
        : item
    )
    .filter((item) => item.quantity > 0);
}

export function removeFromAuraCart(cart: AuraCartItem[], key: string): AuraCartItem[] {
  return cart.filter((item) => item.key !== key);
}

export function calculateAuraCartTotals(cart: AuraCartItem[]) {
  const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const itemCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const complimentaryThreshold = 500;
  const shipping = subtotal === 0 || subtotal >= complimentaryThreshold ? 0 : 25;
  return {
    subtotal,
    shipping,
    total: subtotal + shipping,
    itemCount,
    complimentaryThreshold,
    remainingForFreeShipping: Math.max(0, complimentaryThreshold - subtotal),
  };
}

export function toggleWishlistId(wishlist: string[], productId: string): string[] {
  return wishlist.includes(productId)
    ? wishlist.filter((id) => id !== productId)
    : [...wishlist, productId];
}

export function filterAndSortAuraProducts(
  products: AuraProduct[],
  options: {
    collection?: AuraCollectionSlug;
    query?: string;
    sort?: AuraSortOption;
  }
): AuraProduct[] {
  const { collection = 'all', query = '', sort = 'default' } = options;
  const normalizedQuery = query.trim().toLowerCase();

  let result = products.filter((product) => {
    if (collection !== 'all' && product.collection !== collection) {
      return false;
    }
    if (!normalizedQuery) return true;
    return (
      product.name.toLowerCase().includes(normalizedQuery) ||
      product.category.toLowerCase().includes(normalizedQuery) ||
      product.fabric.toLowerCase().includes(normalizedQuery) ||
      product.description.toLowerCase().includes(normalizedQuery)
    );
  });

  if (sort === 'price_asc') {
    result = [...result].sort((a, b) => a.price - b.price);
  } else if (sort === 'price_desc') {
    result = [...result].sort((a, b) => b.price - a.price);
  } else if (sort === 'new') {
    result = [...result].sort((a, b) => Number(b.isNew) - Number(a.isNew));
  }

  return result;
}

export function validateAuraEmail(email: string): boolean {
  const trimmed = email.trim();
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(trimmed);
}
