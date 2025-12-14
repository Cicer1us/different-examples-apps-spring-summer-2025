import { Module } from '@nestjs/common';
import { CatsAppController } from './cats-app.controller';
import { CatsAppService } from './cats-app.service';
import { ConfigModule } from '@nestjs/config';
import { configuration } from './config/config';
import { MongoModelsModule } from '@app/mongo-models';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      cache: true,
      load: [configuration],
    }),
    MongoModelsModule,
  ],
  controllers: [CatsAppController],
  providers: [CatsAppService],
})
export class CatsAppModule {}
