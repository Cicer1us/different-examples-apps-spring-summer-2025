import { Module } from '@nestjs/common';
import { RabbitmqProducerService } from './rabbitmq-producer.service';
import { ConfigModule } from '@nestjs/config';
import { RabbitmqProducerController } from './rabbitmq-producer.controller';
import { RabbitMQModule } from '@golevelup/nestjs-rabbitmq';

@Module({
  imports: [
    ConfigModule,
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
  controllers: [RabbitmqProducerController],
  providers: [RabbitmqProducerService],
})
export class RabbitMQProducerModule {}
