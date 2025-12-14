import { Module } from '@nestjs/common';
import { MessagingService } from './consumer.service';
import { RabbitMQModule } from '@golevelup/nestjs-rabbitmq';

@Module({
  imports: [
    RabbitMQModule.forRoot({
      exchanges: [
        {
          name: 'media_generation',
          type: 'topic',
          options: {
            durable: true,
          },
        },
      ],
      uri: 'amqp://user:password@localhost:5672',

      connectionInitOptions: { wait: false },
    }),
  ],
  providers: [MessagingService],
  exports: [],
  controllers: [],
})
export class RabbitMQConsumerModule {}
