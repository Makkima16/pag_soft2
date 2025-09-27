/* eslint-disable prettier/prettier */
/* eslint-disable @typescript-eslint/no-unsafe-return */
import {
  Controller,
  Post,
  Body,
  Get,
  Param,
  Patch,
  Delete,
  UseInterceptors,
  UploadedFile,
  ParseFilePipe,
  BadRequestException,
} from '@nestjs/common';
import {
  ApiTags,
  ApiResponse,
  ApiBody,
  ApiParam,
  ApiConsumes,
} from '@nestjs/swagger';
import { ProductService } from './product.service';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { FileInterceptor } from '@nestjs/platform-express';
import { Multer } from 'multer'; // Reverted import to 'multer'

@ApiTags('Product')
@Controller('product')
export class ProductController {
  constructor(private readonly productService: ProductService) {}

  @Post('/import-csv')
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    description:
      'CSV file containing product data. Headers expected: id_producto,id_almacen,nombre_producto,categoria,descripcion,sku,codigo_barras,precio_unitario,cantidad_stock,umbral_stock,nivel_reorden,ultima_reposicion,fecha_vencimiento,id_proveedor,peso_kg,dimensiones_cm,es_fragil,requiere_refrigeracion,estado',
    schema: {
      type: 'object',
      properties: {
        file: {
          type: 'string',
          format: 'binary',
        },
      },
    },
  })
  @UseInterceptors(FileInterceptor('file'))
  @ApiResponse({ status: 201, description: 'Products imported successfully.' })
  @ApiResponse({ status: 400, description: 'Invalid file or data.' })
  async importProductsFromCsv(
    @UploadedFile(
      new ParseFilePipe({
        validators: [],
      }),
    )
    file: Multer.File, // Reverted to Multer.File
  ) {
    if (!file) {
      throw new BadRequestException('CSV file is required.');
    }
    return this.productService.importProductsFromCsv(file);
  }

  @Post()
  @ApiBody({ type: CreateProductDto })
  @ApiResponse({ status: 201, description: 'Product created successfully.' })
  @ApiResponse({ status: 400, description: 'Invalid input.' })
  create(@Body() dto: CreateProductDto) {
    return this.productService.create(dto);
  }

  @Get()
  @ApiResponse({ status: 200, description: 'List of products.' })
  findAll() {
    return this.productService.findAll();
  }

  @Get(':id')
  @ApiParam({ name: 'id', description: 'Product ID' })
  @ApiResponse({ status: 200, description: 'Product found.' })
  @ApiResponse({ status: 404, description: 'Product not found.' })
  async findOne(@Param('id') id: string) {
    // Usar el nuevo método para incluir warehouseId
    return this.productService.findOneWithWarehouse(id);
  }

  @Patch(':id')
  @ApiParam({ name: 'id', description: 'Product ID' })
  @ApiBody({ type: UpdateProductDto })
  @ApiResponse({ status: 200, description: 'Product updated successfully.' })
  @ApiResponse({ status: 404, description: 'Product not found.' })
  update(@Param('id') id: string, @Body() dto: UpdateProductDto) {
    return this.productService.update(id, dto);
  }

  @Delete(':id')
  @ApiParam({ name: 'id', description: 'Product ID' })
  @ApiResponse({ status: 200, description: 'Product deleted successfully.' })
  @ApiResponse({ status: 404, description: 'Product not found.' })
  remove(@Param('id') id: string) {
    return this.productService.remove(id);
  }
}
