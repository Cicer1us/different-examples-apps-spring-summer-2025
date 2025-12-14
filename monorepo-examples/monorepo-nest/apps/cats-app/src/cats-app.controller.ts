import { Controller, Get } from '@nestjs/common';
import { CatsAppService } from './cats-app.service';

@Controller()
export class CatsAppController {
  constructor(private readonly catsAppService: CatsAppService) {}

  @Get()
  getHello(): string {
    return this.catsAppService.getHello();
  }
}
