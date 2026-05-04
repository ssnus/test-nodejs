import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import type { Server } from 'node:http';
import { randomUUID } from 'node:crypto';
import request from 'supertest';
import { TelegramApiClient } from '../src/infrastructure/telegram-api.client';
import { TelegramModule } from '../src/telegram.module';

describe('Telegram (e2e)', () => {
  let app: INestApplication;

  beforeEach(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [TelegramModule],
    })
      .overrideProvider(TelegramApiClient)
      .useValue({
        sendMessage: jest.fn().mockResolvedValue(undefined),
      })
      .compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
        transformOptions: { enableImplicitConversion: true },
      }),
    );
    await app.init();
  });

  afterEach(async () => {
    if (app) {
      await app.close();
    }
  });

  it('health endpoint responds', async () => {
    await request(app.getHttpServer() as Server)
      .get('/health')
      .expect(200)
      .expect({ status: 'ok' });
  });

  it('accepts internal notification', async () => {
    await request(app.getHttpServer() as Server)
      .post('/v1/notifications')
      .set('x-internal-token', 'internal-secret')
      .send({ messageId: randomUUID(), text: 'hello' })
      .expect(204);
  });
});
