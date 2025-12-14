import { IsString } from 'class-validator';

export class ImageGenerationTaskDto {
  @IsString()
  imageUrl: string;

  @IsString()
  data: string;
}
