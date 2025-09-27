import { Module } from '@nestjs/common';
import { HttpModule } from '@nestjs/axios'; // Importar HttpModule
import { DealerAssignmentService } from './dealer-assignment.service';
import { DealerAssignmentController } from './dealer-assignment.controller';
import { PrismaService } from '../prisma.service';

@Module({
  imports: [HttpModule], // Añadir HttpModule a los imports
  controllers: [DealerAssignmentController],
  providers: [DealerAssignmentService, PrismaService],
  exports: [DealerAssignmentService], // Exportar DealerAssignmentService
})
export class DealerAssignmentModule {}
