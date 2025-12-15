import { Test, TestingModule } from '@nestjs/testing';
import { NotFoundException, BadRequestException } from '@nestjs/common';
import { StoreService } from './store.service';

describe('StoreService', () => {
  let service: StoreService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [StoreService],
    }).compile();

    service = module.get<StoreService>(StoreService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('findAllItems', () => {
    it('should return all items when no filter is provided', () => {
      const items = service.findAllItems();
      expect(items).toHaveLength(5);
    });

    it('should filter items by name', () => {
      const items = service.findAllItems('Mouse');
      expect(items).toHaveLength(1);
      expect(items[0].name).toBe('Wireless Mouse');
    });

    it('should filter items by SKU', () => {
      const items = service.findAllItems('SKU-002');
      expect(items).toHaveLength(1);
      expect(items[0].name).toBe('Mechanical Keyboard');
    });

    it('should filter items by barcode', () => {
      const items = service.findAllItems('4901234567890');
      expect(items).toHaveLength(1);
      expect(items[0].name).toBe('Wireless Mouse');
    });

    it('should return empty array when no items match filter', () => {
      const items = service.findAllItems('nonexistent');
      expect(items).toHaveLength(0);
    });

    it('should be case insensitive for name and SKU', () => {
      const items = service.findAllItems('wireless');
      expect(items).toHaveLength(1);
      expect(items[0].name).toBe('Wireless Mouse');
    });
  });

  describe('findItemById', () => {
    it('should return item by id', () => {
      const item = service.findItemById('item-1');
      expect(item).toBeDefined();
      expect(item!.name).toBe('Wireless Mouse');
    });

    it('should return undefined for non-existent id', () => {
      const item = service.findItemById('non-existent');
      expect(item).toBeUndefined();
    });
  });

  describe('findItemBySku', () => {
    it('should return item by SKU', () => {
      const item = service.findItemBySku('SKU-001');
      expect(item).toBeDefined();
      expect(item!.name).toBe('Wireless Mouse');
    });

    it('should return undefined for non-existent SKU', () => {
      const item = service.findItemBySku('NON-EXISTENT');
      expect(item).toBeUndefined();
    });
  });

  describe('findItemByBarcode', () => {
    it('should return item by barcode', () => {
      const item = service.findItemByBarcode('4901234567890');
      expect(item).toBeDefined();
      expect(item!.name).toBe('Wireless Mouse');
    });

    it('should return undefined for non-existent barcode', () => {
      const item = service.findItemByBarcode('0000000000000');
      expect(item).toBeUndefined();
    });
  });

  describe('getCart', () => {
    it('should return cart by id', () => {
      const cart = service.getCart('cart-1');
      expect(cart).toBeDefined();
      expect(cart.id).toBe('cart-1');
      expect(cart.items).toEqual([]);
      expect(cart.discounts).toEqual([]);
    });

    it('should throw NotFoundException for non-existent cart', () => {
      expect(() => service.getCart('non-existent')).toThrow(NotFoundException);
    });
  });

  describe('addToCart', () => {
    beforeEach(() => {
      service.resetCart('cart-1');
    });

    it('should add item to cart by productId', () => {
      const cart = service.addToCart('cart-1', { productId: 'item-1' }, 2);
      expect(cart.items).toHaveLength(1);
      expect(cart.items[0].key).toBe('item-1');
      expect(cart.items[0].quantity).toBe(2);
    });

    it('should add item to cart by SKU', () => {
      const cart = service.addToCart('cart-1', { sku: 'SKU-002' }, 1);
      expect(cart.items).toHaveLength(1);
      expect(cart.items[0].key).toBe('item-2');
      expect(cart.items[0].quantity).toBe(1);
    });

    it('should add item to cart by barcode', () => {
      const cart = service.addToCart('cart-1', { barcode: '4901234567893' }, 3);
      expect(cart.items).toHaveLength(1);
      expect(cart.items[0].key).toBe('item-4');
      expect(cart.items[0].quantity).toBe(3);
    });

    it('should increase quantity for existing item', () => {
      service.addToCart('cart-1', { productId: 'item-1' }, 2);
      const cart = service.addToCart('cart-1', { productId: 'item-1' }, 3);
      expect(cart.items).toHaveLength(1);
      expect(cart.items[0].quantity).toBe(5);
    });

    it('should throw BadRequestException for quantity less than 1', () => {
      expect(() => service.addToCart('cart-1', { productId: 'item-1' }, 0)).toThrow(
        BadRequestException,
      );
    });

    it('should throw BadRequestException for non-integer quantity', () => {
      expect(() => service.addToCart('cart-1', { productId: 'item-1' }, 1.5)).toThrow(
        BadRequestException,
      );
    });

    it('should throw NotFoundException for non-existent product', () => {
      expect(() => service.addToCart('cart-1', { productId: 'non-existent' }, 1)).toThrow(
        NotFoundException,
      );
    });

    it('should throw NotFoundException for non-existent SKU', () => {
      expect(() => service.addToCart('cart-1', { sku: 'NON-EXISTENT' }, 1)).toThrow(
        NotFoundException,
      );
    });

    it('should throw NotFoundException for non-existent barcode', () => {
      expect(() => service.addToCart('cart-1', { barcode: '0000000000000' }, 1)).toThrow(
        NotFoundException,
      );
    });

    it('should throw BadRequestException when no identifier provided', () => {
      expect(() => service.addToCart('cart-1', {}, 1)).toThrow(BadRequestException);
    });
  });

  describe('applyDiscount', () => {
    beforeEach(() => {
      service.resetCart('cart-1');
    });

    it('should apply coupon code', () => {
      const cart = service.applyDiscount('cart-1', { couponCode: 'SAVE10' });
      expect(cart.discounts).toHaveLength(1);
      expect(cart.discounts[0].kind).toBe('COUPON');
      expect(cart.discounts[0].value).toBe('SAVE10');
    });

    it('should apply gift card code', () => {
      const cart = service.applyDiscount('cart-1', { giftCardCode: 'GIFT-ABC-123' });
      expect(cart.discounts).toHaveLength(1);
      expect(cart.discounts[0].kind).toBe('GIFT_CARD');
      expect(cart.discounts[0].value).toBe('GIFT-ABC-123');
    });

    it('should apply promotion id', () => {
      const cart = service.applyDiscount('cart-1', { promotionId: 'promo-1' });
      expect(cart.discounts).toHaveLength(1);
      expect(cart.discounts[0].kind).toBe('PROMOTION');
      expect(cart.discounts[0].value).toBe('promo-1');
    });

    it('should allow multiple different discounts', () => {
      service.applyDiscount('cart-1', { couponCode: 'SAVE10' });
      const cart = service.applyDiscount('cart-1', { giftCardCode: 'GIFT-ABC-123' });
      expect(cart.discounts).toHaveLength(2);
    });

    it('should not duplicate same discount', () => {
      service.applyDiscount('cart-1', { couponCode: 'SAVE10' });
      const cart = service.applyDiscount('cart-1', { couponCode: 'SAVE10' });
      expect(cart.discounts).toHaveLength(1);
    });

    it('should throw BadRequestException when no discount type provided', () => {
      expect(() => service.applyDiscount('cart-1', {})).toThrow(BadRequestException);
    });

    it('should throw NotFoundException for non-existent cart', () => {
      expect(() => service.applyDiscount('non-existent', { couponCode: 'SAVE10' })).toThrow(
        NotFoundException,
      );
    });
  });

  describe('createCart', () => {
    it('should create a new cart with specified id', () => {
      const cart = service.createCart('new-cart');
      expect(cart.id).toBe('new-cart');
      expect(cart.items).toEqual([]);
      expect(cart.discounts).toEqual([]);
    });

    it('should create a new cart with auto-generated id', () => {
      const cart = service.createCart();
      expect(cart.id).toMatch(/^cart-\d+$/);
    });
  });

  describe('resetCart', () => {
    it('should reset cart items and discounts', () => {
      service.addToCart('cart-1', { productId: 'item-1' }, 2);
      service.applyDiscount('cart-1', { couponCode: 'SAVE10' });

      const cart = service.resetCart('cart-1');
      expect(cart.items).toEqual([]);
      expect(cart.discounts).toEqual([]);
    });
  });
});
