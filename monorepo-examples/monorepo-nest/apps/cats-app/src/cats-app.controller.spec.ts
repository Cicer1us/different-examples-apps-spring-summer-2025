import { Test, TestingModule } from '@nestjs/testing';
import { CatsAppController } from './cats-app.controller';
import { CatsAppService } from './cats-app.service';

describe('CatsAppController', () => {
  let catsAppController: CatsAppController;

  beforeEach(async () => {
    const app: TestingModule = await Test.createTestingModule({
      controllers: [CatsAppController],
      providers: [CatsAppService],
    }).compile();

    catsAppController = app.get<CatsAppController>(CatsAppController);
  });

  describe('root', () => {
    it('should return "Hello World!"', () => {
      expect(catsAppController.getHello()).toBe('Hello World!');
    });
  });
});
