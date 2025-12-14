import { Body, Controller, Post } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { ImageGenerationTaskDto } from 'src/dtos/dtos.dto';
import { ImageGenerationProducer } from './image-generation-producer.service';

@ApiTags('BullMQ')
@Controller('bullmq')
export class BullMQController {
  constructor(
    private readonly imageGenerationProducer: ImageGenerationProducer,
  ) {}

  @Post('image-generation-task')
  async createTask(@Body() dto: ImageGenerationTaskDto) {
    return this.imageGenerationProducer.createImageGenerationTask(dto);
  }
}
