import { Injectable } from '@nestjs/common';

@Injectable()
export class CatsAppService {
  getHello(): string {
    return 'Hello Cats!';
  }
}
