import {
  Controller,
  Post,
  Body,
  Get,
  Param,
  Patch,
  Delete,
} from '@nestjs/common';
import { ApiTags, ApiResponse, ApiBody, ApiParam } from '@nestjs/swagger';
import { PurchaseService } from './purchase.service';
import { CreatePurchaseDto, UpdatePurchaseDto } from './dto/purchase.dto';

@ApiTags('Purchase')
@Controller('purchase')
export class PurchaseController {
  constructor(private readonly purchaseService: PurchaseService) {}

  @Post()
  @ApiBody({ type: CreatePurchaseDto })
  @ApiResponse({ status: 201, description: 'Purchase created successfully.' })
  @ApiResponse({ status: 400, description: 'Invalid input.' })
  create(@Body() dto: CreatePurchaseDto) {
    return this.purchaseService.create(dto);
  }

  @Get()
  @ApiResponse({ status: 200, description: 'List of purchases.' })
  findAll() {
    return this.purchaseService.findAll();
  }

  @Get(':id')
  @ApiParam({ name: 'id', description: 'Purchase ID' })
  @ApiResponse({ status: 200, description: 'Purchase found.' })
  @ApiResponse({ status: 404, description: 'Purchase not found.' })
  findOne(@Param('id') id: string) {
    return this.purchaseService.findOne(id);
  }

  @Patch(':id')
  @ApiParam({ name: 'id', description: 'Purchase ID' })
  @ApiBody({ type: UpdatePurchaseDto })
  @ApiResponse({ status: 200, description: 'Purchase updated successfully.' })
  @ApiResponse({ status: 404, description: 'Purchase not found.' })
  update(@Param('id') id: string, @Body() dto: UpdatePurchaseDto) {
    return this.purchaseService.update(id, dto);
  }

  @Delete(':id')
  @ApiParam({ name: 'id', description: 'Purchase ID' })
  @ApiResponse({ status: 200, description: 'Purchase deleted successfully.' })
  @ApiResponse({ status: 404, description: 'Purchase not found.' })
  remove(@Param('id') id: string) {
    return this.purchaseService.remove(id);
  }
}
