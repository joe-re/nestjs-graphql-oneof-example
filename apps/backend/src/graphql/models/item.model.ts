import { ObjectType, Field, ID } from '@nestjs/graphql';

@ObjectType({ description: 'A product item available in the store' })
export class Item {
  @Field(() => ID)
  id: string;

  @Field(() => String)
  sku: string;

  @Field(() => String, { nullable: true })
  barcode?: string | null;

  @Field(() => String)
  name: string;
}
