import './load-env';
import { NestFactory } from '@nestjs/core';
import { MicroserviceOptions, Transport } from '@nestjs/microservices';
import * as amqp from 'amqplib';
import { ConsumerModule } from './consumer.module';
import { validateConsumerEnv } from './infrastructure/config/env.validation';

async function setupTopology(env: any) {
  const conn = await amqp.connect(env.RMQ_URL);
  const ch = await conn.createChannel();
  
  const dlxExchange = `${env.RMQ_QUEUE}.dlx`;
  const retryQueue = `${env.RMQ_QUEUE}.retry`;
  
  await ch.assertExchange(dlxExchange, 'direct', { durable: true });
  
  await ch.assertQueue(retryQueue, {
    durable: true,
    deadLetterExchange: '',
    deadLetterRoutingKey: env.RMQ_QUEUE,
    messageTtl: 5000,
  });
  
  await ch.bindQueue(retryQueue, dlxExchange, env.RMQ_QUEUE);
  
  await ch.close();
  await conn.close();
}

async function bootstrap() {
  const env = validateConsumerEnv({ ...process.env });
  
  await setupTopology(env).catch(err => {
    console.error('Failed to setup RMQ topology', err);
    process.exit(1);
  });

  const options: MicroserviceOptions = {
    transport: Transport.RMQ,
    options: {
      urls: [env.RMQ_URL],
      queue: env.RMQ_QUEUE,
      noAck: false,
      queueOptions: {
        durable: true,
        arguments: {
          'x-dead-letter-exchange': `${env.RMQ_QUEUE}.dlx`,
          'x-dead-letter-routing-key': env.RMQ_QUEUE,
        },
      },
      prefetchCount: env.RMQ_PREFETCH,
      socketOptions: {
        heartbeatIntervalInSeconds: 60,
        reconnectTimeInSeconds: 5,
      },
    },
  };
  const app = await NestFactory.createMicroservice(ConsumerModule, options);
  await app.listen();
}

void bootstrap();
