/* eslint-disable prettier/prettier */
/* eslint-disable @typescript-eslint/no-unnecessary-type-assertion */
/* eslint-disable @typescript-eslint/no-unsafe-call */
/* eslint-disable @typescript-eslint/no-unsafe-argument */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable prettier/prettier */
import {
  Injectable,
  NotFoundException,
  BadRequestException,
  InternalServerErrorException,
} from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import {
  Prisma,
  Product,
  ProductStatus,
  ProductMovementType,
} from '../../generated/prisma';
import * as Papa from 'papaparse';
import { File as MulterFile } from 'multer'; // Import File from multer

@Injectable()
export class ProductService {
  constructor(private readonly prisma: PrismaService) {}

  async create(createProductDto: CreateProductDto): Promise<Product> {
    try {
      // Map DTO to Product model fields if DTO names differ from schema
      // For now, assuming DTO fields match schema names like 'name', 'categoryId', etc.
      return await this.prisma.product.create({
        data: {
          name: createProductDto.name,
          description: createProductDto.description,
          currentStock: createProductDto.currentStock,
          umbralStock: createProductDto.umbralStock ?? 0, // Ensure number, default to 0 if DTO provides null/undefined
          categoryId: createProductDto.categoryId,
          sku: createProductDto.sku,
          barCode: createProductDto.barCode,
          weight: createProductDto.weight,
          dimensions: createProductDto.dimensions,
          fragile: createProductDto.fragile,
          refrigeration: createProductDto.refrigeration,
          status:
            (createProductDto.status as ProductStatus) || ProductStatus.ACTIVE,
          expirationDate: createProductDto.expirationDate,
          reorderLevel: createProductDto.reorderLevel,
          price: createProductDto.price,
          // Note: Warehouse linking for M-M needs separate handling if not done via nested write
        },
      });
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError) {
        throw new BadRequestException(
          `Error creating product: ${error.message}`,
        );
      }
      throw new InternalServerErrorException(
        `An unexpected error occurred: ${error.message}`,
      );
    }
  }

  async findAll(): Promise<Product[]> {
    return this.prisma.product.findMany();
  }

  async findOne(id: string): Promise<Product> {
    // ID is typically string for CUIDs
    const product = await this.prisma.product.findUnique({
      where: { id: id },
    });
    if (!product) {
      throw new NotFoundException(`Product with ID ${id} not found`);
    }
    return product;
  }

  async findOneWithWarehouse(id: string): Promise<any> {
    // Incluye la relación warehouses (M:N, pero en tu caso solo habrá uno)
    const product = await this.prisma.product.findUnique({
      where: { id },
      include: {
        warehouses: {
          select: {
            id: true,
            name: true,
            address: true,
            lat: true,
            long: true,
          },
        },
      },
    });
    if (!product) {
      throw new NotFoundException(`Product with ID ${id} not found`);
    }
    // Para conveniencia, si solo hay un warehouse, puedes devolverlo directo o como array
    // Aquí devuelvo el producto y el primer warehouseId (si existe)
    return {
      ...product,
      warehouseId: product.warehouses?.[0]?.id || null,
    };
  }

  async update(
    id: string,
    updateProductDto: UpdateProductDto,
  ): Promise<Product> {
    // ID is typically string
    await this.findOne(id); // Ensure product exists
    try {
      // Assuming UpdateProductDto contains fields matching the Product schema
      return await this.prisma.product.update({
        where: { id: id },
        data: {
          name: updateProductDto.name,
          description: updateProductDto.description,
          currentStock: updateProductDto.currentStock,
          umbralStock: updateProductDto.umbralStock,
          categoryId: updateProductDto.categoryId,
          sku: updateProductDto.sku,
          barCode: updateProductDto.barCode,
          weight: updateProductDto.weight,
          dimensions: updateProductDto.dimensions,
          fragile: updateProductDto.fragile,
          refrigeration: updateProductDto.refrigeration,
          status: updateProductDto.status as ProductStatus, // Cast to ProductStatus
          expirationDate: updateProductDto.expirationDate,
          reorderLevel: updateProductDto.reorderLevel,
          price: updateProductDto.price,
        },
      });
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError) {
        // e.g., unique constraint violation if SKU or barCode is updated to an existing one
        throw new BadRequestException(
          `Error updating product: ${error.message}`,
        );
      }
      throw new InternalServerErrorException(
        `An unexpected error occurred while updating product: ${error.message}`,
      );
    }
  }

  async remove(id: string): Promise<Product> {
    // ID is typically string
    await this.findOne(id); // Ensure product exists
    try {
      return await this.prisma.product.delete({
        where: { id: id },
      });
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError) {
        throw new BadRequestException(
          `Error deleting product: ${error.message}`,
        );
      }
      throw new InternalServerErrorException(
        `An unexpected error occurred while deleting product: ${error.message}`,
      );
    }
  }

  async importProductsFromCsv(file: MulterFile): Promise<{
    success: boolean;
    message: string;
    errors?: any[];
    createdCount?: number;
  }> {
    // Added createdCount to return type
    if (!file) {
      throw new BadRequestException('CSV file is required.');
    }

    const fileContent = file.buffer.toString('utf-8');
    const results = Papa.parse(fileContent, {
      header: true,
      skipEmptyLines: true,
      dynamicTyping: false, // Process types manually for better control and error reporting
      transformHeader: (header) => header.trim(),
    });

    if (results.errors.length > 0) {
      throw new BadRequestException(
        `Error parsing CSV: ${JSON.stringify(results.errors)}`,
      );
    }

    const productsData: Prisma.ProductCreateManyInput[] = [];
    const productWarehouseLinks: {
      productName: string;
      sku: string;
      warehouseId: string;
    }[] = []; // Store links
    const rowErrors: any[] = [];
    const uniqueWarehouseIdsFromCsv = new Set<string>();
    const uniqueCategoryNamesFromCsv = new Set<string>();

    // CSV headers expected: id_almacen, categoria, nombre_producto, descripcion, precio_unitario, cantidad_stock, umbral_stock, codigo_producto, fecha_vencimiento, estado, etc.
    results.data.forEach((row: any) => {
      if (
        row.id_almacen !== null &&
        row.id_almacen !== undefined &&
        String(row.id_almacen).trim() !== ''
      ) {
        uniqueWarehouseIdsFromCsv.add(String(row.id_almacen).trim());
      }
      if (
        row.categoria && // Changed from row.nombre_categoria
        typeof row.categoria === 'string' && // Changed from row.nombre_categoria
        row.categoria.trim() !== '' // Changed from row.nombre_categoria
      ) {
        uniqueCategoryNamesFromCsv.add(row.categoria.trim()); // Changed from row.nombre_categoria
      }
    });

    const existingWarehouses = await this.prisma.warehouse.findMany({
      where: { id: { in: Array.from(uniqueWarehouseIdsFromCsv) } }, // Query by correct field 'id'
      select: { id: true }, // Select by correct field 'id'
    });
    const existingWarehouseDbIds = new Set(existingWarehouses.map((w) => w.id));

    const existingCategories = await this.prisma.category.findMany({
      where: { name: { in: Array.from(uniqueCategoryNamesFromCsv) } }, // Query by correct field 'name'
      select: { id: true, name: true }, // Select by correct fields 'id' and 'name'
    });
    const categoryMap = new Map(existingCategories.map((c) => [c.name, c.id]));

    for (let i = 0; i < results.data.length; i++) {
      const row = results.data[i] as any;
      const rowIndex = i + 2; // CSV row number (1-based for header + 1 for 1-based data indexing)

      const csvWarehouseId =
        row.id_almacen !== null && row.id_almacen !== undefined
          ? String(row.id_almacen).trim()
          : null;
      const csvCategoryName = row.categoria // Changed from row.nombre_categoria
        ? String(row.categoria).trim() // Changed from row.nombre_categoria
        : null;

      // --- Basic Validations --- (can be expanded)
      if (!csvWarehouseId) {
        rowErrors.push({
          row: rowIndex,
          field: 'id_almacen',
          error: 'Warehouse ID (id_almacen) is missing.',
        });
        continue;
      }
      if (!existingWarehouseDbIds.has(csvWarehouseId)) {
        rowErrors.push({
          row: rowIndex,
          field: 'id_almacen',
          error: `Warehouse with ID '${csvWarehouseId}' not found.`,
        });
        continue;
      }
      if (!csvCategoryName) {
        rowErrors.push({
          row: rowIndex,
          field: 'categoria', // Changed from 'nombre_categoria'
          error: 'Category name (categoria) is missing.', // Changed from 'nombre_categoria'
        });
        continue;
      }
      let categoryId = categoryMap.get(csvCategoryName);
      if (!categoryId) {
        // Category not found, create it
        try {
          const newCategory = await this.prisma.category.create({
            data: {
              name: csvCategoryName,
              // description: `Category created from CSV import: ${csvCategoryName}`, // Temporarily removed
              // Add any other mandatory fields for category creation with default values based on schema
            },
          });
          categoryId = newCategory.id;
          categoryMap.set(csvCategoryName, newCategory.id); // Add to map for subsequent rows
        } catch (catError) {
          rowErrors.push({
            row: rowIndex,
            field: 'categoria',
            error: `Error creating category '${csvCategoryName}': ${catError.message}`,
          });
          continue;
        }
      }
      if (!row.nombre_producto || String(row.nombre_producto).trim() === '') {
        rowErrors.push({
          row: rowIndex,
          field: 'nombre_producto',
          error: 'Product name (nombre_producto) is required.',
        });
        continue;
      }
      // --- End Basic Validations ---

      const productName = String(row.nombre_producto).trim();
      const description = row.descripcion || ''; // Corrected: Use row.descripcion

      const priceStr = String(row.precio_unitario).trim();
      const priceNum = parseFloat(priceStr); // Parse to number for validation and rounding

      if (isNaN(priceNum) || priceNum < 0) {
        rowErrors.push({
          row: rowIndex,
          field: 'precio_unitario',
          error:
            'Sale price (precio_unitario) must be a valid non-negative number.',
        });
        continue;
      }
      // Format as a string with exactly 2 decimal places for Prisma
      const price = priceNum.toFixed(2);

      const currentStockStr = String(row.cantidad_stock).trim(); // Changed from row.stock
      const currentStock = parseInt(currentStockStr, 10);
      if (isNaN(currentStock) || currentStock < 0) {
        rowErrors.push({
          row: rowIndex,
          field: 'cantidad_stock', // Changed from row.stock
          error: 'Stock (cantidad_stock) must be a valid non-negative integer.', // Changed from row.stock
        });
        continue;
      }

      // Set umbralStock to a constant value of 10 as per new requirement
      const umbralStockCsv = 10;

      const sku = row.sku // Corrected from codigo_producto
        ? String(row.sku).trim() // Corrected from codigo_producto
        : null;
      if (!sku) {
        rowErrors.push({
          row: rowIndex,
          field: 'sku', // Corrected from codigo_producto
          error: 'Product code/SKU (sku) is required.', // Corrected from codigo_producto
        });
        continue;
      }

      // Assuming barCode is also required or generated, schema has it as unique.
      const csvBarcode = row.codigo_barras
        ? String(row.codigo_barras).trim()
        : null;
      // If CSV barcode is the placeholder or empty, use SKU as barcode, otherwise use the CSV barcode.
      // Adjust '7,89123E+12' if your placeholder is different or more varied.
      const barCode =
        csvBarcode && csvBarcode !== '7,89123E+12' ? csvBarcode : sku;

      const expirationDateStr = row.fecha_vencimiento // Changed from row.fecha_caducidad
        ? String(row.fecha_vencimiento).trim() // Changed from row.fecha_caducidad
        : null;
      let expirationDate: Date | null = null;
      if (expirationDateStr) {
        const dateParts = expirationDateStr.split('/');
        if (dateParts.length === 3) {
          const day = parseInt(dateParts[0], 10);
          const month = parseInt(dateParts[1], 10) - 1; // Month is 0-indexed in JavaScript Date
          const year = parseInt(dateParts[2], 10);
          expirationDate = new Date(year, month, day);
          // Check if the constructed date is valid and if the components match (e.g., no date rollovers)
          if (
            isNaN(expirationDate.getTime()) ||
            expirationDate.getFullYear() !== year ||
            expirationDate.getMonth() !== month ||
            expirationDate.getDate() !== day
          ) {
            rowErrors.push({
              row: rowIndex,
              field: 'fecha_vencimiento',
              error: `Invalid date format or value for fecha_vencimiento: '${expirationDateStr}'. Expected DD/MM/YYYY.`,
            });
            expirationDate = null; // Ensure it's null if parsing failed
            continue;
          }
        } else {
          rowErrors.push({
            row: rowIndex,
            field: 'fecha_vencimiento',
            error: `Invalid date format for fecha_vencimiento: '${expirationDateStr}'. Expected DD/MM/YYYY.`,
          });
          continue;
        }
      }

      const statusStrFromCsv = row.estado // Changed from row.status
        ? String(row.estado).trim().toLowerCase() // Convert to lowercase for case-insensitive comparison
        : 'activo'; // Default to 'activo' if missing, then map to ProductStatus.ACTIVE

      let status: ProductStatus;

      if (statusStrFromCsv === 'activo') {
        status = ProductStatus.ACTIVE;
      } else if (statusStrFromCsv === 'inactivo') {
        status = ProductStatus.INACTIVE;
      } else {
        rowErrors.push({
          row: rowIndex,
          field: 'estado',
          error: `Invalid status value: '${row.estado}'. Expected 'activo' or 'inactivo'.`, // Updated error message
        });
        continue;
      }

      // Defaulting weight, dimensions, fragile, refrigeration, reorderLevel as they are not in the user provided CSV example.
      // These should ideally be in the CSV or have clearer default logic.
      const weightStr =
        row.peso_kg !== undefined && row.peso_kg !== null // Changed from row.weight
          ? String(row.peso_kg).trim() // Changed from row.weight
          : '0';
      const weight = parseFloat(weightStr);
      if (isNaN(weight)) {
        rowErrors.push({
          row: rowIndex,
          field: 'peso_kg', // Changed from row.weight
          error: 'Invalid weight.',
        });
        continue;
      }
      const dimensions =
        row.dimensiones_cm !== undefined ? String(row.dimensiones_cm) : 'N/A'; // Changed from row.dimensions
      const fragile =
        row.es_fragil !== undefined // Changed from row.fragile
          ? String(row.es_fragil).toLowerCase() === 'true' // Changed from row.fragile
          : false;
      const refrigeration =
        row.requiere_refrigeracion !== undefined // Changed from row.refrigeration
          ? String(row.requiere_refrigeracion).toLowerCase() === 'true' // Changed from row.refrigeration
          : false;

      const reorderLevelStr =
        row.nivel_reorden !== undefined && row.nivel_reorden !== null // Changed from row.reorder_level
          ? String(row.nivel_reorden).trim() // Changed from row.reorder_level
          : null;
      let reorderLevel: number | null = null;
      if (reorderLevelStr) {
        reorderLevel = parseInt(reorderLevelStr, 10);
        if (isNaN(reorderLevel) || reorderLevel < 0) {
          rowErrors.push({
            row: rowIndex,
            field: 'nivel_reorden', // Changed from row.reorder_level
            error:
              'Invalid reorder level. Must be a non-negative integer if provided.',
          });
          continue;
        }
      }

      const productInput: Prisma.ProductCreateManyInput = {
        name: productName,
        description: description,
        currentStock,
        umbralStock: umbralStockCsv,
        categoryId: categoryId!, // categoryId is guaranteed to be set here
        sku,
        barCode,
        weight,
        dimensions,
        fragile,
        refrigeration,
        status,
        expirationDate,
        reorderLevel,
        price,
        // Warehouses will be linked after creation
      };
      productsData.push(productInput);
      // Store warehouse link information
      if (csvWarehouseId) {
        productWarehouseLinks.push({
          productName: productName,
          sku: sku,
          warehouseId: csvWarehouseId,
        });
      }
    }

    // --- Start of refactored post-loop logic ---

    if (productsData.length === 0) {
      return {
        success: false,
        message:
          'No valid products found in CSV to import. See errors for details.',
        errors: rowErrors.length > 0 ? rowErrors : undefined,
      };
    }

    let creationResult: Prisma.BatchPayload = { count: 0 };
    let createdOrExistingProductsForLinking: {
      id: string;
      sku: string;
      currentStock: number;
    }[] = [];
    const linkingErrors: any[] = [];

    try {
      creationResult = await this.prisma.product.createMany({
        data: productsData,
        skipDuplicates: true, // Skips if a product with a unique constraint (e.g., SKU) already exists
      });

      // Fetch products that were either newly created or already existed (if their SKUs were in productsData)
      // to get their IDs for linking.
      if (productsData.length > 0) {
        // Check productsData, not creationResult.count, as we want to link even pre-existing ones
        const productSkusFromCsv = productsData.map((p) => p.sku!);
        createdOrExistingProductsForLinking =
          await this.prisma.product.findMany({
            where: { sku: { in: productSkusFromCsv } },
            select: { id: true, sku: true, currentStock: true }, // Include currentStock
          });

        // Create product movements for new or updated products
        if (createdOrExistingProductsForLinking.length > 0) {
          const productMovements = createdOrExistingProductsForLinking.map(
            (product) => ({
              productId: product.id,
              date: new Date(),
              type: ProductMovementType.ENTRADA,
              amount: product.currentStock, // Use the actual current stock from the product
              observations: 'Carga masiva inicial de producto',
            }),
          );
          await this.prisma.productMovement.createMany({
            data: productMovements,
          });
        }
      }
    } catch (dbError) {
      // This error is for the batch creation itself (e.g., database connection issue)
      return {
        success: false,
        message: `Failed to process products in database: ${dbError.message}`,
        errors: rowErrors.length > 0 ? rowErrors : undefined, // Include prior row parsing/validation errors
      };
    }

    // Linking phase
    if (createdOrExistingProductsForLinking.length > 0) {
      const productSkuToIdMap = new Map(
        createdOrExistingProductsForLinking.map((p) => [p.sku, p.id]),
      );

      for (const link of productWarehouseLinks) {
        const productId = productSkuToIdMap.get(link.sku);
        if (productId) {
          try {
            await this.prisma.product.update({
              where: { id: productId },
              data: {
                warehouses: {
                  connect: { id: link.warehouseId },
                },
              },
            });
          } catch (linkError) {
            console.warn(
              `Failed to link product SKU ${link.sku} to warehouse ${link.warehouseId}: ${linkError.message}`,
            );
            linkingErrors.push({
              identifier: `SKU: ${link.sku}, WarehouseID: ${link.warehouseId}`,
              error: `Failed to link product to warehouse: ${linkError.message}`,
              type: 'LinkingError',
            });
          }
        } else {
          // This might happen if a product SKU was in productWarehouseLinks but somehow not found in productSkuToIdMap
          // (e.g. if it wasn't in productsData or an issue with fetching)
          console.warn(
            `Product with SKU ${link.sku} intended for linking was not found after create/fetch phase. Skipping link.`,
          );
          linkingErrors.push({
            identifier: `SKU: ${link.sku}, WarehouseID: ${link.warehouseId}`,
            error:
              'Product SKU not found for linking. It might have been invalid or skipped without error.',
            type: 'LinkingSkipped',
          });
        }
      }
    }

    const allErrors = [...rowErrors, ...linkingErrors];

    if (
      creationResult.count === 0 &&
      productsData.length > 0 &&
      allErrors.filter(
        (e) => e.type !== 'LinkingSkipped' && e.type !== 'LinkingError',
      ).length === 0
    ) {
      // This means productsData was not empty, no parsing errors, but createMany resulted in 0 new products.
      // This implies all products in the CSV (that were validly parsed) already existed.
      let message =
        'No new products were created. All valid products from CSV already exist.';
      if (linkingErrors.length > 0) {
        message += ' Some linking operations had issues.';
      } else if (createdOrExistingProductsForLinking.length > 0) {
        message +=
          ' Existing products were successfully (re)linked to warehouses as per CSV.';
      }
      return {
        success: true, // Considered success if all were duplicates and linking was attempted.
        message: message,
        errors: allErrors.length > 0 ? allErrors : undefined,
        createdCount: 0,
      };
    }

    if (allErrors.length > 0) {
      return {
        success:
          creationResult.count > 0 ||
          (creationResult.count === 0 &&
            productsData.length > 0 &&
            linkingErrors.length === 0 &&
            rowErrors.length === 0), // Success if some created, or all duplicates and no other errors
        message: `Import processed. Created ${creationResult.count} new products. ${rowErrors.length} row errors, ${linkingErrors.length} linking issues.`,
        errors: allErrors,
        createdCount: creationResult.count,
      };
    }

    return {
      success: true,
      message: `Successfully imported ${creationResult.count} products and linked them to warehouses.`,
      createdCount: creationResult.count,
    };
    // --- End of refactored post-loop logic ---
  }
  catch(error) {
    console.error('Prisma createMany error:', error);
    if (error instanceof Prisma.PrismaClientKnownRequestError) {
      throw new InternalServerErrorException(
        `Error importing products to database: ${error.message}. Code: ${error.code}`,
      );
    }
    throw new InternalServerErrorException(
      'An unexpected error occurred during product import.',
    );
  }
}
