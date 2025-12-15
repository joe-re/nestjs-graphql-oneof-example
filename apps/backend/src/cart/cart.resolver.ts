import { Resolver, Query, Mutation, Args } from '@nestjs/graphql';
import { BadRequestException } from '@nestjs/common';
import { StoreService, Cart } from '../store/store.service';

interface AddToCartInput {
  cartId: string;
  itemBy: {
    productId?: string;
    sku?: string;
    barcode?: string;
  };
  quantity: number;
}

interface ApplyDiscountInput {
  cartId: string;
  discountBy: {
    couponCode?: string;
    giftCardCode?: string;
    promotionId?: string;
  };
}

@Resolver('Cart')
export class CartResolver {
  constructor(private readonly storeService: StoreService) {}

  @Query('cart')
  getCart(@Args('cartId') cartId: string): Cart {
    return this.storeService.getCart(cartId);
  }

  @Mutation('addToCart')
  addToCart(@Args('input') input: AddToCartInput): Cart {
    if (input.quantity < 1 || !Number.isInteger(input.quantity)) {
      throw new BadRequestException('Quantity must be a positive integer');
    }
    return this.storeService.addToCart(input.cartId, input.itemBy, input.quantity);
  }

  @Mutation('applyDiscount')
  applyDiscount(@Args('input') input: ApplyDiscountInput): Cart {
    return this.storeService.applyDiscount(input.cartId, input.discountBy);
  }
}
