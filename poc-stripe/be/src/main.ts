import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ConfigService } from '@nestjs/config';
import { ValidationPipe } from '@nestjs/common';

async function bootstrap() {
  const app = await NestFactory.create(AppModule, {
    rawBody: true,
  });

  app.useGlobalPipes(new ValidationPipe());

  const config = app.get(ConfigService);
  const port = +config.get('PORT');

  if (!port) {
    console.error('PORT is not defined in the environment variables');
    process.exit(1);
  }
  app.enableCors({
    origin: '*',
  });

  await app.listen(port);

  console.log(`Application is running on: ${await app.getUrl()}`);
}

bootstrap();
