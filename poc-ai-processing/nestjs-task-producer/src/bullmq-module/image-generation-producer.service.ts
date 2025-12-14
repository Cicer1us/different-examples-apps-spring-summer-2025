import { Injectable } from '@nestjs/common';
import { Queue } from 'bullmq';
import { InjectQueue } from '@nestjs/bullmq';
import { IMAGE_GENERARTION_JOB, MEDIA_GENERATION_QUEUE } from '../constants';
import { ImageGenerationTaskDto } from 'src/dtos/dtos.dto';

@Injectable()
export class ImageGenerationProducer {
  constructor(@InjectQueue(MEDIA_GENERATION_QUEUE) private queue: Queue) {}

  createImageGenerationTask(dto: ImageGenerationTaskDto) {
    return this.queue.add(IMAGE_GENERARTION_JOB, {
      ...dto,
    });
  }
}
