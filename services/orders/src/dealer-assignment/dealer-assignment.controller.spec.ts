import { Test, TestingModule } from '@nestjs/testing';
import { DealerAssignmentController } from './dealer-assignment.controller';

describe('DealerAssignmentController', () => {
  let controller: DealerAssignmentController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [DealerAssignmentController],
    }).compile();

    controller = module.get<DealerAssignmentController>(
      DealerAssignmentController,
    );
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
