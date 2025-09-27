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
import { ProviderService } from './provider.service';
import { CreateProviderDto, UpdateProviderDto } from './dto/provider.dto';

@ApiTags('Provider')
@Controller('provider')
export class ProviderController {
  constructor(private readonly providerService: ProviderService) {}

  @Post()
  @ApiBody({ type: CreateProviderDto })
  @ApiResponse({ status: 201, description: 'Provider created successfully.' })
  @ApiResponse({ status: 400, description: 'Invalid input.' })
  create(@Body() dto: CreateProviderDto) {
    return this.providerService.create(dto);
  }

  @Get()
  @ApiResponse({ status: 200, description: 'List of providers.' })
  findAll() {
    return this.providerService.findAll();
  }

  @Get(':id')
  @ApiParam({ name: 'id', description: 'Provider ID' })
  @ApiResponse({ status: 200, description: 'Provider found.' })
  @ApiResponse({ status: 404, description: 'Provider not found.' })
  findOne(@Param('id') id: string) {
    return this.providerService.findOne(id);
  }

  @Patch(':id')
  @ApiParam({ name: 'id', description: 'Provider ID' })
  @ApiBody({ type: UpdateProviderDto })
  @ApiResponse({ status: 200, description: 'Provider updated successfully.' })
  @ApiResponse({ status: 404, description: 'Provider not found.' })
  update(@Param('id') id: string, @Body() dto: UpdateProviderDto) {
    return this.providerService.update(id, dto);
  }

  @Delete(':id')
  @ApiParam({ name: 'id', description: 'Provider ID' })
  @ApiResponse({ status: 200, description: 'Provider deleted successfully.' })
  @ApiResponse({ status: 404, description: 'Provider not found.' })
  remove(@Param('id') id: string) {
    return this.providerService.remove(id);
  }
}
