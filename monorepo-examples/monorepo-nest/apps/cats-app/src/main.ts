import { NestFactory } from '@nestjs/core';
import { CatsAppModule } from './cats-app.module';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import metadata from './metadata';

async function bootstrap() {
  const app = await NestFactory.create(CatsAppModule);

  const config = new DocumentBuilder()
    .setTitle('Docs cats example')
    .setDescription('The cats API description')
    .setVersion('1.0')
    .addTag('cats')
    .build();

  await SwaggerModule.loadPluginMetadata(metadata);

  const documentFactory = () => SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api', app, documentFactory);

  await app.listen(3010);

  console.log(`Cats app is running on: ${await app.getUrl()}`);
  console.log(`Swagger docs available at: ${await app.getUrl()}/api`);
}
bootstrap();
