import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import type { Server } from 'node:http';
import { randomUUID } from 'node:crypto';
import { of } from 'rxjs';
import request from 'supertest';
import { AppModule } from '../src/app.module';
import { EVENT_PUBLISHER } from '../src/application/ports/event-publisher.port';

describe('Producer (e2e)', () => {
  let app: INestApplication;
  let publish: jest.Mock;

  beforeEach(async () => {
    publish = jest.fn().mockResolvedValue(undefined);
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    })
      .overrideProvider(EVENT_PUBLISHER)
      .useValue({
        publish,
        onModuleInit: jest.fn().mockResolvedValue(undefined),
        onModuleDestroy: jest.fn().mockResolvedValue(undefined),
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

  it('accepts notification event', async () => {
    const messageId = randomUUID();
    await request(app.getHttpServer() as Server)
      .post('/v1/notifications/events')
      .send({
        messageId,
        eventType: 'test.event',
        payload: { a: 1 },
      })
      .expect(202);
    expect(publish).toHaveBeenCalled();
  });
});
