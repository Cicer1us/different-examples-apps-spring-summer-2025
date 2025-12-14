import { Body, Controller, Post } from '@nestjs/common';
import { ImageGenerationTaskDto } from 'src/dtos/dtos.dto';
import { RabbitmqProducerService } from './rabbitmq-producer.service';

@Controller('rabbitmq')
export class RabbitmqProducerController {
  constructor(
    private readonly rabbitmqProducerService: RabbitmqProducerService,
  ) {}

  @Post('image-generation')
  async publishImageGenerationJob(@Body() task: ImageGenerationTaskDto) {
    return this.rabbitmqProducerService.publishImageGenerationJob(task);
  }
}
