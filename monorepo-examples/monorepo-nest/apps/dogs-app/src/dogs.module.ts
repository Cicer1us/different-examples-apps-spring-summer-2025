import { Module } from '@nestjs/common';
import { DogsController } from './dogs.controller';
import { AppService } from './dogs.service';
import { ConfigModule } from '@nestjs/config';
import configuration from './config/config';
import { Dog, DogSchema, MongoModelsModule } from '@app/mongo-models';
import { MongooseModule } from '@nestjs/mongoose';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      cache: true,
      load: [configuration],
    }),
    MongoModelsModule,
    MongooseModule.forFeature([
      {
        name: Dog.name,
        schema: DogSchema,
      },
    ]),
  ],
  controllers: [DogsController],
  providers: [AppService],
})
export class DogsModule {}
