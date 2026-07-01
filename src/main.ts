import { NestFactory } from '@nestjs/core';
import { Transport, MicroserviceOptions } from '@nestjs/microservices';
import { ConfigService } from '@nestjs/config';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.createMicroservice<MicroserviceOptions>(
    AppModule,
    {
      transport: Transport.NATS,
      options: {
        servers: [
          `nats://${process.env.NATS_HOST}:${process.env.NATS_PORT}`,
        ],
      },
    },
  );

  await app.listen();

  console.log('Auth Service conectado a NATS');
}

bootstrap();