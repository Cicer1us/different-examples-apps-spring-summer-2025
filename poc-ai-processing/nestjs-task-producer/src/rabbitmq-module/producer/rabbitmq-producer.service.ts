import { Injectable } from '@nestjs/common';
import { ImageGenerationTaskDto } from '../../dtos/dtos.dto';
import { AmqpConnection } from '@golevelup/nestjs-rabbitmq';

@Injectable()
export class RabbitmqProducerService {
  constructor(private readonly amqpConnection: AmqpConnection) {}

  async publishImageGenerationJob(task: ImageGenerationTaskDto) {
    return this.amqpConnection.publish(
      'media_generation',
      'media.generation',
      task,
    );
  }
}
