import { RabbitRPC } from '@golevelup/nestjs-rabbitmq';
import { Injectable } from '@nestjs/common';
import { ConsumeMessage } from 'amqplib';

@Injectable()
export class MessagingService {
  @RabbitRPC({
    exchange: 'media_generation',
    routingKey: 'media.generation_result',
    queue: 'media_generation_result_queue',
    queueOptions: {
      durable: true,
    },
  })
  public async pubSubHandler(msg: any, amqpMsg: ConsumeMessage) {
    console.log(msg, `Correlation id: ${amqpMsg.properties.correlationId}`);
  }
}
