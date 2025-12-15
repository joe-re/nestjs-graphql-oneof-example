import { InputType, Field, ID, Int } from '@nestjs/graphql';
import { IsNotEmpty, IsInt, Min, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';
import { AddToCartItemBy } from './add-to-cart-item-by.input';

@InputType({ description: 'Input for adding an item to the cart' })
export class AddToCartInput {
  @Field(() => ID)
  @IsNotEmpty({ message: 'cartId is required' })
  cartId: string;

  @Field(() => AddToCartItemBy)
  @ValidateNested()
  @Type(() => AddToCartItemBy)
  itemBy: AddToCartItemBy;

  @Field(() => Int)
  @IsInt({ message: 'quantity must be an integer' })
  @Min(1, { message: 'quantity must be at least 1' })
  quantity: number;
}
