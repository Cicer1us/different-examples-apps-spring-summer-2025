import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ConfigService } from '@nestjs/config';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  configureSwagger(app);

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
      transformOptions: {
        enableImplicitConversion: true,
        exposeDefaultValues: true,
      },
    }),
  );
  const configService = app.get(ConfigService);
  const port = +configService.get('PORT');
  await app.listen(port);
  console.log(`Application is running on: ${await app.getUrl()}`);
}

export function configureSwagger(app: INestApplication) {
  const config = new DocumentBuilder()
    .setTitle('rabbit mq producer')
    .setDescription('The rabbit mq producer API description')
    .setVersion('1.0')
    .build();
  const doc = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api', app, doc);
}

bootstrap();
