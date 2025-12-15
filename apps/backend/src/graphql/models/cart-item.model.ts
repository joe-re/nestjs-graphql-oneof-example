import { ObjectType, Field, Int } from '@nestjs/graphql';

@ObjectType({ description: 'An item in the shopping cart' })
export class CartItem {
  @Field(() => String)
  key: string;

  @Field(() => Int)
  quantity: number;
}
