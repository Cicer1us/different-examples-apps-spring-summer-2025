import { Test, TestingModule } from '@nestjs/testing';
import { MongoModelsService } from './mongo-models.service';

describe('MongoModelsService', () => {
  let service: MongoModelsService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [MongoModelsService],
    }).compile();

    service = module.get<MongoModelsService>(MongoModelsService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
