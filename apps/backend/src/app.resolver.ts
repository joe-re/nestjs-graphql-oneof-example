import { Args, Mutation, Query, Resolver } from '@nestjs/graphql';

// In-memory data stores
const items = [
  { id: '1', sku: 'SKU-001', barcode: '4901234567890', name: 'Organic Green Tea' },
  { id: '2', sku: 'SKU-002', barcode: '4901234567891', name: 'Wireless Bluetooth Headphones' },
  { id: '3', sku: 'SKU-003', barcode: '4901234567892', name: 'Stainless Steel Water Bottle' },
  { id: '4', sku: 'SKU-004', barcode: '4901234567893', name: 'Yoga Mat Premium' },
  { id: '5', sku: 'SKU-005', barcode: '4901234567894', name: 'Ceramic Coffee Mug' },
];

interface CartItem {
  key: string;
  quantity: number;
}

interface CartDiscount {
  kind: 'COUPON' | 'GIFT_CARD' | 'PROMOTION';
  value: string;
}

interface Cart {
  id: string;
  items: CartItem[];
  discounts: CartDiscount[];
}

const carts: Map<string, Cart> = new Map();

// Helper to get or create cart
function getOrCreateCart(cartId: string): Cart {
  if (!carts.has(cartId)) {
    carts.set(cartId, { id: cartId, items: [], discounts: [] });
  }
  return carts.get(cartId)!;
}

@Resolver()
export class AppResolver {
  @Query('ping')
  ping(): string {
    return 'pong';
  }

  @Query('items')
  getItems(@Args('filter') filter?: string) {
    if (!filter) {
      return items;
    }
    const lowerFilter = filter.toLowerCase();
    return items.filter(
      (item) =>
        item.name.toLowerCase().includes(lowerFilter) ||
        item.sku.toLowerCase().includes(lowerFilter) ||
        item.barcode.includes(filter),
    );
  }

  @Query('cart')
  getCart(@Args('cartId') cartId: string): Cart {
    return getOrCreateCart(cartId);
  }

  @Mutation('addToCart')
  addToCart(@Args('input') input: { cartId: string; itemBy: { productId?: string; sku?: string; barcode?: string }; quantity: number }): Cart {
    const cart = getOrCreateCart(input.cartId);
    const { itemBy, quantity } = input;

    let key: string;
    let foundItem;

    if (itemBy.productId) {
      foundItem = items.find((i) => i.id === itemBy.productId);
      key = `product:${itemBy.productId}`;
    } else if (itemBy.sku) {
      foundItem = items.find((i) => i.sku === itemBy.sku);
      key = `sku:${itemBy.sku}`;
    } else if (itemBy.barcode) {
      foundItem = items.find((i) => i.barcode === itemBy.barcode);
      key = `barcode:${itemBy.barcode}`;
    } else {
      throw new Error('One of productId, sku, or barcode must be provided');
    }

    if (!foundItem) {
      throw new Error('Item not found');
    }

    const existingItem = cart.items.find((ci) => ci.key === key);
    if (existingItem) {
      existingItem.quantity += quantity;
    } else {
      cart.items.push({ key, quantity });
    }

    return cart;
  }

  @Mutation('applyDiscount')
  applyDiscount(@Args('input') input: { cartId: string; discountBy: { couponCode?: string; giftCardCode?: string; promotionId?: string } }): Cart {
    const cart = getOrCreateCart(input.cartId);
    const { discountBy } = input;

    let kind: CartDiscount['kind'];
    let value: string;

    if (discountBy.couponCode) {
      kind = 'COUPON';
      value = discountBy.couponCode;
    } else if (discountBy.giftCardCode) {
      kind = 'GIFT_CARD';
      value = discountBy.giftCardCode;
    } else if (discountBy.promotionId) {
      kind = 'PROMOTION';
      value = discountBy.promotionId;
    } else {
      throw new Error('One of couponCode, giftCardCode, or promotionId must be provided');
    }

    // Check if already applied
    const alreadyApplied = cart.discounts.some((d) => d.kind === kind && d.value === value);
    if (!alreadyApplied) {
      cart.discounts.push({ kind, value });
    }

    return cart;
  }
}
