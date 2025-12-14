import { Processor } from '@nestjs/bullmq';
import { Job } from 'bullmq';
import { MEDIA_GENERATION_RESULT_QUEUE } from 'src/constants';

@Processor(MEDIA_GENERATION_RESULT_QUEUE)
export class ImageGenrationResultConsumer {
  async process(job: Job<any, any, string>) {
    console.log('Image Generation Result Consumer', job.name, job.id, job.data);
    // Process the job data here
    // For example, you can save the result to a database or send it to another service
  }
}
