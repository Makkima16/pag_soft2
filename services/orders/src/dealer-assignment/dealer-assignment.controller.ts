import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Patch,
  Delete,
  Query, // Import Query decorator
  // ParseUUIDPipe, // Removed as dealerId is not a UUID
  ParseDatePipe, // Import ParseDatePipe for date validation
  Res, // Import Res decorator for response handling
} from '@nestjs/common';
import { Response } from 'express'; // Import Response from express
import { DealerAssignmentService } from './dealer-assignment.service';
// If you need the DealerAssignment type, import it from its correct location, e.g.:
// import { DealerAssignment } from './entities/dealer-assignment.entity';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiQuery,
  ApiParam,
} from '@nestjs/swagger'; // Import ApiQuery and ApiParam
import { CreateDealerAssignmentDto } from './dto/create-dealer-assignment.dto';
import { DealerAssignment } from 'generated/prisma';

@ApiTags('DealerAssignment')
@Controller('dealer-assignment')
export class DealerAssignmentController {
  constructor(
    private readonly dealerAssignmentService: DealerAssignmentService,
  ) {}

  @Post()
  @ApiOperation({ summary: 'Crear una asignación de repartidor' })
  @ApiResponse({ status: 201, description: 'Asignación creada.' })
  create(
    @Body() createDealerAssignmentDto: CreateDealerAssignmentDto,
  ): Promise<DealerAssignment> {
    return this.dealerAssignmentService.create(createDealerAssignmentDto);
  }

  @Get()
  @ApiOperation({ summary: 'Obtener todas las asignaciones de repartidor' })
  @ApiResponse({ status: 200, description: 'Lista de asignaciones.' })
  findAll() {
    return this.dealerAssignmentService.findAll();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Obtener una asignación por ID' })
  @ApiResponse({ status: 200, description: 'Asignación encontrada.' })
  findOne(@Param('id') id: string) {
    return this.dealerAssignmentService.findOne(id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Actualizar una asignación de repartidor' })
  @ApiResponse({ status: 200, description: 'Asignación actualizada.' })
  update(
    @Param('id') id: string,
    @Body() updateDealerAssignmentDto: CreateDealerAssignmentDto,
  ) {
    return this.dealerAssignmentService.update(id, updateDealerAssignmentDto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Eliminar una asignación de repartidor' })
  @ApiResponse({ status: 200, description: 'Asignación eliminada.' })
  remove(@Param('id') id: string) {
    return this.dealerAssignmentService.remove(id);
  }

  // Endpoint para obtener asignaciones de un dealer para hoy
  @Get('dealer/:dealerId/today')
  @ApiOperation({
    summary: 'Obtener los pedidos asignados a un repartidor para el día de hoy',
  })
  @ApiParam({
    name: 'dealerId',
    description: 'ID del repartidor (UUID)',
    type: String,
  })
  @ApiResponse({
    status: 200,
    description: 'Lista de asignaciones del repartidor para hoy.',
  })
  getTodaysAssignmentsByDealer(
    @Param('dealerId') dealerId: string, // Removed ParseUUIDPipe
  ) {
    return this.dealerAssignmentService.getTodaysAssignmentsByDealer(dealerId);
  }

  // Endpoint para obtener asignaciones de un dealer para una fecha específica
  @Get('dealer/:dealerId/date')
  @ApiOperation({
    summary:
      'Obtener los pedidos asignados a un repartidor para una fecha específica',
  })
  @ApiParam({
    name: 'dealerId',
    description: 'ID del repartidor (UUID)',
    type: String,
  })
  @ApiQuery({
    name: 'targetDate',
    required: true,
    description: 'Fecha para la cual obtener las asignaciones (YYYY-MM-DD)',
    example: '2024-07-15',
  })
  @ApiResponse({
    status: 200,
    description:
      'Lista de asignaciones del repartidor para la fecha especificada.',
  })
  getAssignmentsByDealerAndDate(
    @Param('dealerId') dealerId: string, // Removed ParseUUIDPipe
    @Query('targetDate', new ParseDatePipe()) targetDate: Date,
  ) {
    return this.dealerAssignmentService.getAssignmentsByDealerAndDate(
      dealerId,
      targetDate,
    );
  }

  // Endpoint para generar PDF de asignaciones de un dealer para hoy
  @Get('dealer/:dealerId/today/pdf')
  @ApiOperation({
    summary:
      'Generar un PDF de los pedidos asignados a un repartidor para el día de hoy',
  })
  @ApiParam({
    name: 'dealerId',
    description: 'ID del repartidor (UUID)',
    type: String,
  })
  @ApiResponse({
    status: 200,
    description: 'PDF generado de las asignaciones del repartidor para hoy.',
    content: {
      'application/pdf': {
        schema: {
          type: 'string',
          format: 'binary',
        },
      },
    },
  })
  async getTodaysAssignmentsByDealerAsPdf(
    @Param('dealerId') dealerId: string, // Removed ParseUUIDPipe
    @Res() res: Response, // Use Express Response object
  ) {
    const pdfBuffer =
      await this.dealerAssignmentService.generateTodaysAssignmentsPdf(dealerId);
    res.set({
      'Content-Type': 'application/pdf',
      'Content-Disposition': `attachment; filename="assignments_today_${dealerId}.pdf"`,
    });
    res.send(pdfBuffer);
  }

  // Endpoint para generar Excel de asignaciones de un dealer para hoy
  @Get('dealer/:dealerId/today/excel')
  @ApiOperation({
    summary:
      'Generar un Excel de los pedidos asignados a un repartidor para el día de hoy',
  })
  @ApiParam({
    name: 'dealerId',
    description: 'ID del repartidor (UUID)',
    type: String,
  })
  @ApiResponse({
    status: 200,
    description: 'Excel generado de las asignaciones del repartidor para hoy.',
    content: {
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': {
        schema: {
          type: 'string',
          format: 'binary',
        },
      },
    },
  })
  async getTodaysAssignmentsByDealerAsExcel(
    @Param('dealerId') dealerId: string, // Removed ParseUUIDPipe
    @Res() res: Response, // Use Express Response object
  ) {
    const excelBuffer =
      await this.dealerAssignmentService.generateTodaysAssignmentsExcel(
        dealerId,
      );
    res.set({
      'Content-Type':
        'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'Content-Disposition': `attachment; filename="assignments_today_${dealerId}.xlsx"`,
    });
    res.send(excelBuffer);
  }

  // Endpoint para obtener la ruta óptima de los pedidos del dealer
  @Get('dealer/:dealerId/optimal-route')
  @ApiOperation({
    summary:
      'Obtener la ruta óptima para entregar todos los pedidos asignados a un repartidor',
  })
  @ApiParam({
    name: 'dealerId',
    description: 'ID del repartidor',
    type: String,
  })
  @ApiResponse({
    status: 200,
    description: 'Ruta óptima calculada.',
  })
  async getOptimalRouteForDealer(@Param('dealerId') dealerId: string) {
    return this.dealerAssignmentService.getOptimalRouteForDealer(dealerId);
  }
}
