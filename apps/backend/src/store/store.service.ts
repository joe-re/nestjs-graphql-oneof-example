import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import {
  Item,
  Cart,
  CartItem,
  CartDiscount,
  DiscountKind,
  AddToCartItemBy,
  DiscountBy,
} from '../graphql/index';

@Injectable()
export class StoreService {
  private items: Map<string, Item> = new Map();
  private carts: Map<string, Cart> = new Map();

  constructor() {
    this.initializeItems();
    this.initializeCarts();
  }

  private initializeItems(): void {
    const sampleItems: Item[] = [
      { id: 'item-1', sku: 'SKU-001', barcode: '4901234567890', name: 'Wireless Mouse' },
      { id: 'item-2', sku: 'SKU-002', barcode: '4901234567891', name: 'Mechanical Keyboard' },
      { id: 'item-3', sku: 'SKU-003', barcode: null, name: 'USB-C Hub' },
      { id: 'item-4', sku: 'SKU-004', barcode: '4901234567893', name: 'Monitor Stand' },
      { id: 'item-5', sku: 'SKU-005', barcode: '4901234567894', name: 'Desk Lamp' },
    ];

    for (const item of sampleItems) {
      this.items.set(item.id, item);
    }
  }

  private initializeCarts(): void {
    const defaultCart: Cart = {
      id: 'cart-1',
      items: [],
      discounts: [],
    };
    this.carts.set(defaultCart.id, defaultCart);
  }

  findAllItems(filter?: string): Item[] {
    const allItems = Array.from(this.items.values());
    if (!filter) {
      return allItems;
    }
    const lowerFilter = filter.toLowerCase();
    return allItems.filter(
      (item) =>
        item.name.toLowerCase().includes(lowerFilter) ||
        item.sku.toLowerCase().includes(lowerFilter) ||
        (item.barcode && item.barcode.includes(filter)),
    );
  }

  findItemById(id: string): Item | undefined {
    return this.items.get(id);
  }

  findItemBySku(sku: string): Item | undefined {
    return Array.from(this.items.values()).find((item) => item.sku === sku);
  }

  findItemByBarcode(barcode: string): Item | undefined {
    return Array.from(this.items.values()).find((item) => item.barcode === barcode);
  }

  getCart(cartId: string): Cart {
    const cart = this.carts.get(cartId);
    if (!cart) {
      throw new NotFoundException(`Cart with id "${cartId}" not found`);
    }
    return cart;
  }

  addToCart(
    cartId: string,
    itemBy: AddToCartItemBy,
    quantity: number,
  ): Cart {
    if (quantity < 1 || !Number.isInteger(quantity)) {
      throw new BadRequestException('Quantity must be a positive integer');
    }

    const cart = this.getCart(cartId);

    let item: Item | undefined;

    if (itemBy.productId) {
      item = this.findItemById(itemBy.productId);
      if (!item) {
        throw new NotFoundException(`Item with id "${itemBy.productId}" not found`);
      }
    } else if (itemBy.sku) {
      item = this.findItemBySku(itemBy.sku);
      if (!item) {
        throw new NotFoundException(`Item with sku "${itemBy.sku}" not found`);
      }
    } else if (itemBy.barcode) {
      item = this.findItemByBarcode(itemBy.barcode);
      if (!item) {
        throw new NotFoundException(`Item with barcode "${itemBy.barcode}" not found`);
      }
    } else {
      // Fallback validation for @oneOf constraint.
      // This serves as a defensive check in case the GraphQL validation rule
      // (oneOfValidationRule) is bypassed or not properly configured.
      // The primary validation is performed by the GraphQL layer.
      throw new BadRequestException('One of productId, sku, or barcode must be provided');
    }

    const existingItem = cart.items.find((ci: CartItem) => ci.key === item!.id);
    if (existingItem) {
      existingItem.quantity += quantity;
    } else {
      cart.items.push({ key: item.id, quantity });
    }

    return cart;
  }

  applyDiscount(
    cartId: string,
    discountBy: DiscountBy,
  ): Cart {
    const cart = this.getCart(cartId);

    let discount: CartDiscount;

    if (discountBy.couponCode) {
      discount = { kind: DiscountKind.COUPON, value: discountBy.couponCode };
    } else if (discountBy.giftCardCode) {
      discount = { kind: DiscountKind.GIFT_CARD, value: discountBy.giftCardCode };
    } else if (discountBy.promotionId) {
      discount = { kind: DiscountKind.PROMOTION, value: discountBy.promotionId };
    } else {
      // Fallback validation for @oneOf constraint.
      // This serves as a defensive check in case the GraphQL validation rule
      // (oneOfValidationRule) is bypassed or not properly configured.
      // The primary validation is performed by the GraphQL layer.
      throw new BadRequestException(
        'One of couponCode, giftCardCode, or promotionId must be provided',
      );
    }

    const existingDiscount = cart.discounts.find(
      (d: CartDiscount) => d.kind === discount.kind && d.value === discount.value,
    );
    if (!existingDiscount) {
      cart.discounts.push(discount);
    }

    return cart;
  }

  createCart(cartId?: string): Cart {
    const id = cartId || `cart-${Date.now()}`;
    const cart: Cart = {
      id,
      items: [],
      discounts: [],
    };
    this.carts.set(id, cart);
    return cart;
  }

  resetCart(cartId: string): Cart {
    const cart = this.getCart(cartId);
    cart.items = [];
    cart.discounts = [];
    return cart;
  }
}
