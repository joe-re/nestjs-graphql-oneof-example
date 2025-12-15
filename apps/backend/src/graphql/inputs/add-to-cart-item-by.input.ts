import { InputType, Field, ID, Directive } from '@nestjs/graphql';
import { IsOptional, IsString } from 'class-validator';
import { OneOf } from '../validators/one-of.decorator';

@InputType({ description: 'Specify item by one identifier (productId, sku, or barcode)' })
@OneOf()
@Directive('@oneOf')
export class AddToCartItemBy {
  @Field(() => ID, { nullable: true })
  @IsOptional()
  @IsString()
  productId?: string | null;

  @Field(() => String, { nullable: true })
  @IsOptional()
  @IsString()
  sku?: string | null;

  @Field(() => String, { nullable: true })
  @IsOptional()
  @IsString()
  barcode?: string | null;
}
