import { Resolver, Query, Mutation, Args, ID } from '@nestjs/graphql';
import { StoreService } from '../store/store.service';
import { Cart, AddToCartInput, ApplyDiscountInput } from '../graphql';

@Resolver(() => Cart)
export class CartResolver {
  constructor(private readonly storeService: StoreService) {}

  @Query(() => Cart, { description: 'Get a cart by ID' })
  cart(@Args('cartId', { type: () => ID }) cartId: string): Cart {
    return this.storeService.getCart(cartId);
  }

  @Mutation(() => Cart, { description: 'Add an item to the cart' })
  addToCart(@Args('input') input: AddToCartInput): Cart {
    return this.storeService.addToCart(input.cartId, input.itemBy, input.quantity);
  }

  @Mutation(() => Cart, { description: 'Apply a discount to the cart' })
  applyDiscount(@Args('input') input: ApplyDiscountInput): Cart {
    return this.storeService.applyDiscount(input.cartId, input.discountBy);
  }
}
