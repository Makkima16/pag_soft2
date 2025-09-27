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
import { CityService } from './city.service';
import { CreateCityDto, UpdateCityDto } from './dto/city.dto';

@ApiTags('City')
@Controller('city')
export class CityController {
  constructor(private readonly cityService: CityService) {}

  @Post()
  @ApiBody({ type: CreateCityDto })
  @ApiResponse({ status: 201, description: 'City created successfully.' })
  @ApiResponse({ status: 400, description: 'Invalid input.' })
  create(@Body() dto: CreateCityDto) {
    return this.cityService.create(dto);
  }

  @Get()
  @ApiResponse({ status: 200, description: 'List of cities.' })
  findAll() {
    return this.cityService.findAll();
  }

  @Get(':id')
  @ApiParam({ name: 'id', description: 'City ID' })
  @ApiResponse({ status: 200, description: 'City found.' })
  @ApiResponse({ status: 404, description: 'City not found.' })
  findOne(@Param('id') id: string) {
    return this.cityService.findOne(id);
  }

  @Patch(':id')
  @ApiParam({ name: 'id', description: 'City ID' })
  @ApiBody({ type: UpdateCityDto })
  @ApiResponse({ status: 200, description: 'City updated successfully.' })
  @ApiResponse({ status: 404, description: 'City not found.' })
  update(@Param('id') id: string, @Body() dto: UpdateCityDto) {
    return this.cityService.update(id, dto);
  }

  @Delete(':id')
  @ApiParam({ name: 'id', description: 'City ID' })
  @ApiResponse({ status: 200, description: 'City deleted successfully.' })
  @ApiResponse({ status: 404, description: 'City not found.' })
  remove(@Param('id') id: string) {
    return this.cityService.remove(id);
  }
}
