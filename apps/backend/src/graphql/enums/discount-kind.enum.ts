import { registerEnumType } from '@nestjs/graphql';

export enum DiscountKind {
  COUPON = 'COUPON',
  GIFT_CARD = 'GIFT_CARD',
  PROMOTION = 'PROMOTION',
}

registerEnumType(DiscountKind, {
  name: 'DiscountKind',
  description: 'The type of discount applied to a cart',
});
