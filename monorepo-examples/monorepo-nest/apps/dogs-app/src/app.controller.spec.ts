import { Test, TestingModule } from '@nestjs/testing';
import { DogsController } from './dogs.controller';
import { AppService } from './dogs.service';

describe('AppController', () => {
  let appController: DogsController;

  beforeEach(async () => {
    const app: TestingModule = await Test.createTestingModule({
      controllers: [DogsController],
      providers: [AppService],
    }).compile();

    appController = app.get<DogsController>(DogsController);
  });

  describe('root', () => {
    it('should appController not be null', () => {
      expect(appController).not.toBeNull();
    });
  });
});
