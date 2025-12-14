import { Module } from '@nestjs/common';
import { BullModule } from '@nestjs/bullmq';

import { ImageGenerationProducer } from './image-generation-producer.service';
import { ConfigModule, ConfigService } from '@nestjs/config';
import {
  MEDIA_GENERATION_QUEUE,
  MEDIA_GENERATION_RESULT_QUEUE,
} from 'src/constants';

@Module({
  imports: [
    BullModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: async (configService: ConfigService) => {
        return {
          connection: {
            host: configService.get('REDIS_HOST'),
            port: +configService.get('REDIS_PORT'),
          },
        };
      },
      inject: [ConfigService],
    }),
    BullModule.registerQueueAsync(
      {
        name: MEDIA_GENERATION_QUEUE,
      },
      {
        name: MEDIA_GENERATION_RESULT_QUEUE,
      },
    ),
  ],
  providers: [
    ImageGenerationProducer,
    // {
    //   provide: REDIS_PROXY_CLIENT,
    //   useFactory: (configService: ConfigService) => {
    //     const host = configService.get('REDIS_HOST');
    //     const port = configService.get('REDIS_PORT');
    //     const client = ClientProxyFactory.create({
    //       transport: Transport.REDIS,
    //       options: {
    //         host,
    //         port,
    //       },
    //     });
    //     return client;
    //   },
    //   inject: [ConfigService],
    // },
  ],
})
export class BullMqModule {}
