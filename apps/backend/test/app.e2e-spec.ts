import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { AppModule } from '../src/app.module';

describe('GraphQL API (e2e)', () => {
  let app: INestApplication;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    await app.init();
  });

  afterAll(async () => {
    await app.close();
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
});
