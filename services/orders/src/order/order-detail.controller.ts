import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Patch,
  Delete,
} from '@nestjs/common';
import { OrderDetailService } from './order-detail.service';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { CreateOrderDetailDto } from './dto/create-order-details.dto';

@ApiTags('OrderDetail')
@Controller('order-detail')
export class OrderDetailController {
  constructor(private readonly orderDetailService: OrderDetailService) {}

  @Post()
  @ApiOperation({ summary: 'Crear un detalle de orden' })
  @ApiResponse({ status: 201, description: 'Detalle de orden creado.' })
  create(@Body() createOrderDetailDto: CreateOrderDetailDto) {
    return this.orderDetailService.create(createOrderDetailDto);
  }

  @Get()
  @ApiOperation({ summary: 'Obtener todos los detalles de orden' })
  @ApiResponse({ status: 200, description: 'Lista de detalles de orden.' })
  findAll() {
    return this.orderDetailService.findAll();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Obtener un detalle de orden por ID' })
  @ApiResponse({ status: 200, description: 'Detalle de orden encontrado.' })
  findOne(@Param('id') id: string) {
    return this.orderDetailService.findOne(id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Actualizar un detalle de orden' })
  @ApiResponse({ status: 200, description: 'Detalle de orden actualizado.' })
  update(
    @Param('id') id: string,
    @Body() updateOrderDetailDto: CreateOrderDetailDto,
  ) {
    return this.orderDetailService.update(id, updateOrderDetailDto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Eliminar un detalle de orden' })
  @ApiResponse({ status: 200, description: 'Detalle de orden eliminado.' })
  remove(@Param('id') id: string) {
    return this.orderDetailService.remove(id);
  }
}
