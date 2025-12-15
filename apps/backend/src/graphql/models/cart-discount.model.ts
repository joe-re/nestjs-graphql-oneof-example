import { ObjectType, Field } from '@nestjs/graphql';
import { DiscountKind } from '../enums';

@ObjectType({ description: 'A discount applied to the cart' })
export class CartDiscount {
  @Field(() => DiscountKind)
  kind: DiscountKind;

  @Field(() => String)
  value: string;
}
