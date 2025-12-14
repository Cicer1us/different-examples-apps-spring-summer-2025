import { Module } from '@nestjs/common';
import { AppController } from './root-module/app.controller';
import { AppService } from './root-module/app.service';
import { ConfigModule } from '@nestjs/config';
import { RabbitMQProducerModule } from './rabbitmq-module/producer/rabbitmq-producer.module';
import { RabbitMQConsumerModule } from './rabbitmq-module/consumer/rabbitmq-consumer.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      expandVariables: true,
      cache: true,
    }),

    RabbitMQProducerModule,
    RabbitMQConsumerModule,
  ],

  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
