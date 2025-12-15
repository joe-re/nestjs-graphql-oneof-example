import { InputType, Field, ID, Directive } from '@nestjs/graphql';
import { IsOptional, IsString } from 'class-validator';
import { OneOf } from '../validators/one-of.decorator';

@InputType({ description: 'Specify discount by one identifier (couponCode, giftCardCode, or promotionId)' })
@OneOf()
@Directive('@oneOf')
export class DiscountBy {
  @Field(() => String, { nullable: true })
  @IsOptional()
  @IsString()
  couponCode?: string | null;

  @Field(() => String, { nullable: true })
  @IsOptional()
  @IsString()
  giftCardCode?: string | null;

  @Field(() => ID, { nullable: true })
  @IsOptional()
  @IsString()
  promotionId?: string | null;
}
