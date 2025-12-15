import { Resolver, Query, Mutation, Args } from '@nestjs/graphql';
import { BadRequestException } from '@nestjs/common';
import { StoreService } from '../store/store.service';
import { Cart, AddToCartInput, ApplyDiscountInput } from '../graphql';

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
