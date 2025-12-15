import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { AppModule } from '../src/app.module';
import { StoreService } from '../src/store/store.service';

describe('GraphQL API (e2e)', () => {
  let app: INestApplication;
  let storeService: StoreService;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    storeService = moduleFixture.get<StoreService>(StoreService);
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  beforeEach(() => {
    storeService.resetCart('cart-1');
  });

  describe('ping query', () => {
    it('should return "pong"', () => {
      return request(app.getHttpServer())
        .post('/graphql')
        .send({
          query: '{ ping }',
        })
        .expect(200)
        .expect((res) => {
          expect(res.body.data.ping).toBe('pong');
        });
    });
  });

  describe('items query', () => {
    it('should return all items', () => {
      return request(app.getHttpServer())
        .post('/graphql')
        .send({
          query: '{ items { id sku barcode name } }',
        })
        .expect(200)
        .expect((res) => {
          expect(res.body.data.items).toHaveLength(5);
          expect(res.body.data.items[0]).toHaveProperty('id');
          expect(res.body.data.items[0]).toHaveProperty('sku');
          expect(res.body.data.items[0]).toHaveProperty('name');
        });
    });

    it('should filter items by name', () => {
      return request(app.getHttpServer())
        .post('/graphql')
        .send({
          query: '{ items(filter: "Mouse") { id name } }',
        })
        .expect(200)
        .expect((res) => {
          expect(res.body.data.items).toHaveLength(1);
          expect(res.body.data.items[0].name).toBe('Wireless Mouse');
        });
    });
  });

  describe('cart query', () => {
    it('should return empty cart', () => {
      return request(app.getHttpServer())
        .post('/graphql')
        .send({
          query: '{ cart(cartId: "cart-1") { id items { key quantity } discounts { kind value } } }',
        })
        .expect(200)
        .expect((res) => {
          expect(res.body.data.cart.id).toBe('cart-1');
          expect(res.body.data.cart.items).toEqual([]);
          expect(res.body.data.cart.discounts).toEqual([]);
        });
    });

    it('should return error for non-existent cart', () => {
      return request(app.getHttpServer())
        .post('/graphql')
        .send({
          query: '{ cart(cartId: "non-existent") { id } }',
        })
        .expect(200)
        .expect((res) => {
          expect(res.body.errors).toBeDefined();
          expect(res.body.errors[0].message).toContain('not found');
        });
    });
  });

  describe('addToCart mutation', () => {
    describe('@oneOf validation - AddToCartItemBy', () => {
      it('should add item by productId (valid @oneOf)', () => {
        return request(app.getHttpServer())
          .post('/graphql')
          .send({
            query: `
              mutation {
                addToCart(input: {
                  cartId: "cart-1"
                  itemBy: { productId: "item-1" }
                  quantity: 2
                }) {
                  id
                  items { key quantity }
                }
              }
            `,
          })
          .expect(200)
          .expect((res) => {
            expect(res.body.errors).toBeUndefined();
            expect(res.body.data.addToCart.items).toHaveLength(1);
            expect(res.body.data.addToCart.items[0].key).toBe('item-1');
            expect(res.body.data.addToCart.items[0].quantity).toBe(2);
          });
      });

      it('should add item by sku (valid @oneOf)', () => {
        return request(app.getHttpServer())
          .post('/graphql')
          .send({
            query: `
              mutation {
                addToCart(input: {
                  cartId: "cart-1"
                  itemBy: { sku: "SKU-002" }
                  quantity: 1
                }) {
                  id
                  items { key quantity }
                }
              }
            `,
          })
          .expect(200)
          .expect((res) => {
            expect(res.body.errors).toBeUndefined();
            expect(res.body.data.addToCart.items).toHaveLength(1);
            expect(res.body.data.addToCart.items[0].key).toBe('item-2');
          });
      });

      it('should add item by barcode (valid @oneOf)', () => {
        return request(app.getHttpServer())
          .post('/graphql')
          .send({
            query: `
              mutation {
                addToCart(input: {
                  cartId: "cart-1"
                  itemBy: { barcode: "4901234567893" }
                  quantity: 3
                }) {
                  id
                  items { key quantity }
                }
              }
            `,
          })
          .expect(200)
          .expect((res) => {
            expect(res.body.errors).toBeUndefined();
            expect(res.body.data.addToCart.items).toHaveLength(1);
            expect(res.body.data.addToCart.items[0].key).toBe('item-4');
          });
      });

      it('should reject empty @oneOf input', () => {
        return request(app.getHttpServer())
          .post('/graphql')
          .send({
            query: `
              mutation {
                addToCart(input: {
                  cartId: "cart-1"
                  itemBy: {}
                  quantity: 1
                }) {
                  id
                }
              }
            `,
          })
          .expect(400)
          .expect((res) => {
            expect(res.body.errors).toBeDefined();
            expect(res.body.errors[0].message).toMatch(/exactly one/i);
          });
      });

      it('should reject multiple fields in @oneOf input', () => {
        return request(app.getHttpServer())
          .post('/graphql')
          .send({
            query: `
              mutation {
                addToCart(input: {
                  cartId: "cart-1"
                  itemBy: { productId: "item-1", sku: "SKU-001" }
                  quantity: 1
                }) {
                  id
                }
              }
            `,
          })
          .expect(400)
          .expect((res) => {
            expect(res.body.errors).toBeDefined();
            expect(res.body.errors[0].message).toMatch(/exactly one/i);
          });
      });

      it('should reject null value in @oneOf field', () => {
        return request(app.getHttpServer())
          .post('/graphql')
          .send({
            query: `
              mutation {
                addToCart(input: {
                  cartId: "cart-1"
                  itemBy: { productId: null }
                  quantity: 1
                }) {
                  id
                }
              }
            `,
          })
          .expect(400)
          .expect((res) => {
            expect(res.body.errors).toBeDefined();
          });
      });
    });

    describe('quantity validation', () => {
      it('should reject quantity of 0', () => {
        return request(app.getHttpServer())
          .post('/graphql')
          .send({
            query: `
              mutation {
                addToCart(input: {
                  cartId: "cart-1"
                  itemBy: { productId: "item-1" }
                  quantity: 0
                }) {
                  id
                }
              }
            `,
          })
          .expect(200)
          .expect((res) => {
            expect(res.body.errors).toBeDefined();
          });
      });

      it('should reject negative quantity', () => {
        return request(app.getHttpServer())
          .post('/graphql')
          .send({
            query: `
              mutation {
                addToCart(input: {
                  cartId: "cart-1"
                  itemBy: { productId: "item-1" }
                  quantity: -1
                }) {
                  id
                }
              }
            `,
          })
          .expect(200)
          .expect((res) => {
            expect(res.body.errors).toBeDefined();
          });
      });
    });

    describe('error handling', () => {
      it('should return error for non-existent product', () => {
        return request(app.getHttpServer())
          .post('/graphql')
          .send({
            query: `
              mutation {
                addToCart(input: {
                  cartId: "cart-1"
                  itemBy: { productId: "non-existent" }
                  quantity: 1
                }) {
                  id
                }
              }
            `,
          })
          .expect(200)
          .expect((res) => {
            expect(res.body.errors).toBeDefined();
            expect(res.body.errors[0].message).toContain('not found');
          });
      });

      it('should return error for non-existent cart', () => {
        return request(app.getHttpServer())
          .post('/graphql')
          .send({
            query: `
              mutation {
                addToCart(input: {
                  cartId: "non-existent"
                  itemBy: { productId: "item-1" }
                  quantity: 1
                }) {
                  id
                }
              }
            `,
          })
          .expect(200)
          .expect((res) => {
            expect(res.body.errors).toBeDefined();
            expect(res.body.errors[0].message).toContain('not found');
          });
      });
    });
  });

  describe('applyDiscount mutation', () => {
    describe('@oneOf validation - DiscountBy', () => {
      it('should apply coupon code (valid @oneOf)', () => {
        return request(app.getHttpServer())
          .post('/graphql')
          .send({
            query: `
              mutation {
                applyDiscount(input: {
                  cartId: "cart-1"
                  discountBy: { couponCode: "SAVE10" }
                }) {
                  id
                  discounts { kind value }
                }
              }
            `,
          })
          .expect(200)
          .expect((res) => {
            expect(res.body.errors).toBeUndefined();
            expect(res.body.data.applyDiscount.discounts).toHaveLength(1);
            expect(res.body.data.applyDiscount.discounts[0].kind).toBe('COUPON');
            expect(res.body.data.applyDiscount.discounts[0].value).toBe('SAVE10');
          });
      });

      it('should apply gift card code (valid @oneOf)', () => {
        return request(app.getHttpServer())
          .post('/graphql')
          .send({
            query: `
              mutation {
                applyDiscount(input: {
                  cartId: "cart-1"
                  discountBy: { giftCardCode: "GIFT-ABC-123" }
                }) {
                  id
                  discounts { kind value }
                }
              }
            `,
          })
          .expect(200)
          .expect((res) => {
            expect(res.body.errors).toBeUndefined();
            expect(res.body.data.applyDiscount.discounts).toHaveLength(1);
            expect(res.body.data.applyDiscount.discounts[0].kind).toBe('GIFT_CARD');
            expect(res.body.data.applyDiscount.discounts[0].value).toBe('GIFT-ABC-123');
          });
      });

      it('should apply promotion id (valid @oneOf)', () => {
        return request(app.getHttpServer())
          .post('/graphql')
          .send({
            query: `
              mutation {
                applyDiscount(input: {
                  cartId: "cart-1"
                  discountBy: { promotionId: "promo-1" }
                }) {
                  id
                  discounts { kind value }
                }
              }
            `,
          })
          .expect(200)
          .expect((res) => {
            expect(res.body.errors).toBeUndefined();
            expect(res.body.data.applyDiscount.discounts).toHaveLength(1);
            expect(res.body.data.applyDiscount.discounts[0].kind).toBe('PROMOTION');
            expect(res.body.data.applyDiscount.discounts[0].value).toBe('promo-1');
          });
      });

      it('should reject empty @oneOf input', () => {
        return request(app.getHttpServer())
          .post('/graphql')
          .send({
            query: `
              mutation {
                applyDiscount(input: {
                  cartId: "cart-1"
                  discountBy: {}
                }) {
                  id
                }
              }
            `,
          })
          .expect(400)
          .expect((res) => {
            expect(res.body.errors).toBeDefined();
            expect(res.body.errors[0].message).toMatch(/exactly one/i);
          });
      });

      it('should reject multiple fields in @oneOf input', () => {
        return request(app.getHttpServer())
          .post('/graphql')
          .send({
            query: `
              mutation {
                applyDiscount(input: {
                  cartId: "cart-1"
                  discountBy: { couponCode: "SAVE10", giftCardCode: "GIFT-ABC-123" }
                }) {
                  id
                }
              }
            `,
          })
          .expect(400)
          .expect((res) => {
            expect(res.body.errors).toBeDefined();
            expect(res.body.errors[0].message).toMatch(/exactly one/i);
          });
      });

      it('should reject null value in @oneOf field', () => {
        return request(app.getHttpServer())
          .post('/graphql')
          .send({
            query: `
              mutation {
                applyDiscount(input: {
                  cartId: "cart-1"
                  discountBy: { couponCode: null }
                }) {
                  id
                }
              }
            `,
          })
          .expect(400)
          .expect((res) => {
            expect(res.body.errors).toBeDefined();
          });
      });
    });

    describe('error handling', () => {
      it('should return error for non-existent cart', () => {
        return request(app.getHttpServer())
          .post('/graphql')
          .send({
            query: `
              mutation {
                applyDiscount(input: {
                  cartId: "non-existent"
                  discountBy: { couponCode: "SAVE10" }
                }) {
                  id
                }
              }
            `,
          })
          .expect(200)
          .expect((res) => {
            expect(res.body.errors).toBeDefined();
            expect(res.body.errors[0].message).toContain('not found');
          });
      });
    });
  });

  describe('complex scenarios', () => {
    it('should handle multiple items and discounts', async () => {
      await request(app.getHttpServer())
        .post('/graphql')
        .send({
          query: `
            mutation {
              addToCart(input: {
                cartId: "cart-1"
                itemBy: { productId: "item-1" }
                quantity: 2
              }) { id }
            }
          `,
        });

      await request(app.getHttpServer())
        .post('/graphql')
        .send({
          query: `
            mutation {
              addToCart(input: {
                cartId: "cart-1"
                itemBy: { sku: "SKU-002" }
                quantity: 1
              }) { id }
            }
          `,
        });

      await request(app.getHttpServer())
        .post('/graphql')
        .send({
          query: `
            mutation {
              applyDiscount(input: {
                cartId: "cart-1"
                discountBy: { couponCode: "SAVE10" }
              }) { id }
            }
          `,
        });

      return request(app.getHttpServer())
        .post('/graphql')
        .send({
          query: '{ cart(cartId: "cart-1") { id items { key quantity } discounts { kind value } } }',
        })
        .expect(200)
        .expect((res) => {
          expect(res.body.data.cart.items).toHaveLength(2);
          expect(res.body.data.cart.discounts).toHaveLength(1);
        });
    });

    it('should accumulate quantity for same item', async () => {
      await request(app.getHttpServer())
        .post('/graphql')
        .send({
          query: `
            mutation {
              addToCart(input: {
                cartId: "cart-1"
                itemBy: { productId: "item-1" }
                quantity: 2
              }) { id }
            }
          `,
        });

      return request(app.getHttpServer())
        .post('/graphql')
        .send({
          query: `
            mutation {
              addToCart(input: {
                cartId: "cart-1"
                itemBy: { productId: "item-1" }
                quantity: 3
              }) {
                id
                items { key quantity }
              }
            }
          `,
        })
        .expect(200)
        .expect((res) => {
          expect(res.body.data.addToCart.items).toHaveLength(1);
          expect(res.body.data.addToCart.items[0].quantity).toBe(5);
        });
    });
  });
});
