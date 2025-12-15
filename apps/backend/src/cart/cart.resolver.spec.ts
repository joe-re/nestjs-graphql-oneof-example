import { Test, TestingModule } from '@nestjs/testing';
import { BadRequestException } from '@nestjs/common';
import { CartResolver } from './cart.resolver';
import { StoreService } from '../store/store.service';
import { Cart, DiscountKind } from '../graphql';

describe('CartResolver', () => {
  let resolver: CartResolver;
  let storeService: StoreService;

  const mockCart: Cart = {
    id: 'cart-1',
    items: [],
    discounts: [],
  };

  const mockStoreService = {
    getCart: jest.fn(),
    addToCart: jest.fn(),
    applyDiscount: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        CartResolver,
        {
          provide: StoreService,
          useValue: mockStoreService,
        },
      ],
    }).compile();

    resolver = module.get<CartResolver>(CartResolver);
    storeService = module.get<StoreService>(StoreService);

    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(resolver).toBeDefined();
  });

  describe('getCart', () => {
    it('should return cart by id', () => {
      mockStoreService.getCart.mockReturnValue(mockCart);

      const result = resolver.getCart('cart-1');

      expect(storeService.getCart).toHaveBeenCalledWith('cart-1');
      expect(result).toEqual(mockCart);
    });
  });

  describe('addToCart', () => {
    it('should add item to cart by productId', () => {
      const cartWithItem: Cart = {
        ...mockCart,
        items: [{ key: 'item-1', quantity: 2 }],
      };
      mockStoreService.addToCart.mockReturnValue(cartWithItem);

      const result = resolver.addToCart({
        cartId: 'cart-1',
        itemBy: { productId: 'item-1' },
        quantity: 2,
      });

      expect(storeService.addToCart).toHaveBeenCalledWith(
        'cart-1',
        { productId: 'item-1' },
        2,
      );
      expect(result).toEqual(cartWithItem);
    });

    it('should add item to cart by SKU', () => {
      const cartWithItem: Cart = {
        ...mockCart,
        items: [{ key: 'item-2', quantity: 1 }],
      };
      mockStoreService.addToCart.mockReturnValue(cartWithItem);

      const result = resolver.addToCart({
        cartId: 'cart-1',
        itemBy: { sku: 'SKU-002' },
        quantity: 1,
      });

      expect(storeService.addToCart).toHaveBeenCalledWith('cart-1', { sku: 'SKU-002' }, 1);
      expect(result).toEqual(cartWithItem);
    });

    it('should add item to cart by barcode', () => {
      const cartWithItem: Cart = {
        ...mockCart,
        items: [{ key: 'item-3', quantity: 3 }],
      };
      mockStoreService.addToCart.mockReturnValue(cartWithItem);

      const result = resolver.addToCart({
        cartId: 'cart-1',
        itemBy: { barcode: '4901234567890' },
        quantity: 3,
      });

      expect(storeService.addToCart).toHaveBeenCalledWith(
        'cart-1',
        { barcode: '4901234567890' },
        3,
      );
      expect(result).toEqual(cartWithItem);
    });

    it('should throw BadRequestException for quantity less than 1', () => {
      expect(() =>
        resolver.addToCart({
          cartId: 'cart-1',
          itemBy: { productId: 'item-1' },
          quantity: 0,
        }),
      ).toThrow(BadRequestException);

      expect(storeService.addToCart).not.toHaveBeenCalled();
    });

    it('should throw BadRequestException for non-integer quantity', () => {
      expect(() =>
        resolver.addToCart({
          cartId: 'cart-1',
          itemBy: { productId: 'item-1' },
          quantity: 1.5,
        }),
      ).toThrow(BadRequestException);

      expect(storeService.addToCart).not.toHaveBeenCalled();
    });
  });

  describe('applyDiscount', () => {
    it('should apply coupon code', () => {
      const cartWithDiscount: Cart = {
        ...mockCart,
        discounts: [{ kind: DiscountKind.COUPON, value: 'SAVE10' }],
      };
      mockStoreService.applyDiscount.mockReturnValue(cartWithDiscount);

      const result = resolver.applyDiscount({
        cartId: 'cart-1',
        discountBy: { couponCode: 'SAVE10' },
      });

      expect(storeService.applyDiscount).toHaveBeenCalledWith('cart-1', {
        couponCode: 'SAVE10',
      });
      expect(result).toEqual(cartWithDiscount);
    });

    it('should apply gift card code', () => {
      const cartWithDiscount: Cart = {
        ...mockCart,
        discounts: [{ kind: DiscountKind.GIFT_CARD, value: 'GIFT-ABC-123' }],
      };
      mockStoreService.applyDiscount.mockReturnValue(cartWithDiscount);

      const result = resolver.applyDiscount({
        cartId: 'cart-1',
        discountBy: { giftCardCode: 'GIFT-ABC-123' },
      });

      expect(storeService.applyDiscount).toHaveBeenCalledWith('cart-1', {
        giftCardCode: 'GIFT-ABC-123',
      });
      expect(result).toEqual(cartWithDiscount);
    });

    it('should apply promotion id', () => {
      const cartWithDiscount: Cart = {
        ...mockCart,
        discounts: [{ kind: DiscountKind.PROMOTION, value: 'promo-1' }],
      };
      mockStoreService.applyDiscount.mockReturnValue(cartWithDiscount);

      const result = resolver.applyDiscount({
        cartId: 'cart-1',
        discountBy: { promotionId: 'promo-1' },
      });

      expect(storeService.applyDiscount).toHaveBeenCalledWith('cart-1', {
        promotionId: 'promo-1',
      });
      expect(result).toEqual(cartWithDiscount);
    });
  });
});
