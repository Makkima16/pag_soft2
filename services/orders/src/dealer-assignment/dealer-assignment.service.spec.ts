import { Test, TestingModule } from '@nestjs/testing';
import { DealerAssignmentService } from './dealer-assignment.service';

describe('DealerAssignmentService', () => {
  let service: DealerAssignmentService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [DealerAssignmentService],
    }).compile();

    service = module.get<DealerAssignmentService>(DealerAssignmentService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
