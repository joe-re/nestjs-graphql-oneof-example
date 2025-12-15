
/*
 * -------------------------------------------------------
 * THIS FILE WAS AUTOMATICALLY GENERATED (DO NOT MODIFY)
 * -------------------------------------------------------
 */

/* tslint:disable */
/* eslint-disable */

export enum DiscountKind {
    COUPON = "COUPON",
    GIFT_CARD = "GIFT_CARD",
    PROMOTION = "PROMOTION"
}

export class AddToCartItemBy {
    productId?: Nullable<string>;
    sku?: Nullable<string>;
    barcode?: Nullable<string>;
}

export class AddToCartInput {
    cartId: string;
    itemBy: AddToCartItemBy;
    quantity: number;
}

export class DiscountBy {
    couponCode?: Nullable<string>;
    giftCardCode?: Nullable<string>;
    promotionId?: Nullable<string>;
}

export class ApplyDiscountInput {
    cartId: string;
    discountBy: DiscountBy;
}

export abstract class IQuery {
    abstract ping(): string | Promise<string>;

    abstract items(filter?: Nullable<string>): Item[] | Promise<Item[]>;

    abstract cart(cartId: string): Cart | Promise<Cart>;
}

export abstract class IMutation {
    abstract addToCart(input: AddToCartInput): Cart | Promise<Cart>;

    abstract applyDiscount(input: ApplyDiscountInput): Cart | Promise<Cart>;
}

export class Item {
    id: string;
    sku: string;
    barcode?: Nullable<string>;
    name: string;
}

export class Cart {
    id: string;
    items: CartItem[];
    discounts: CartDiscount[];
}

export class CartItem {
    key: string;
    quantity: number;
}

export class CartDiscount {
    kind: DiscountKind;
    value: string;
}

type Nullable<T> = T | null;
