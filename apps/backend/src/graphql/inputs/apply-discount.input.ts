import { InputType, Field, ID } from '@nestjs/graphql';
import { IsNotEmpty, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';
import { DiscountBy } from './discount-by.input';

@InputType({ description: 'Input for applying a discount to the cart' })
export class ApplyDiscountInput {
  @Field(() => ID)
  @IsNotEmpty({ message: 'cartId is required' })
  cartId: string;

  @Field(() => DiscountBy)
  @ValidateNested()
  @Type(() => DiscountBy)
  discountBy: DiscountBy;
}
