import { ObjectType, Field, ID } from '@nestjs/graphql';
import { CartItem } from './cart-item.model';
import { CartDiscount } from './cart-discount.model';

@ObjectType({ description: 'A shopping cart' })
export class Cart {
  @Field(() => ID)
  id: string;

  @Field(() => [CartItem])
  items: CartItem[];

  @Field(() => [CartDiscount])
  discounts: CartDiscount[];
}
