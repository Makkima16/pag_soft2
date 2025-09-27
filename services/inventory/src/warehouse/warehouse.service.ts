/* eslint-disable prettier/prettier */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-call */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-unsafe-argument */

import { Injectable, NotFoundException } from '@nestjs/common';
// Import Prisma for createMany input type
import { PrismaClient, Warehouse, Prisma } from '../../generated/prisma';
import { CreateWarehouseDto, UpdateWarehouseDto } from './dto/warehouse.dto';
import { parse } from 'csv-parse/sync';
import { WarehouseStatus } from './entity/warehouse.entity';
import axios from 'axios';

const prisma = new PrismaClient();

@Injectable()
export class WarehouseService {
  async create(dto: CreateWarehouseDto): Promise<Warehouse> {
    return await prisma.warehouse.create({ data: { ...dto } });
  }

  async findAll(): Promise<Warehouse[]> {
    return await prisma.warehouse.findMany();
  }

  async findOne(id: string): Promise<Warehouse> {
    const warehouse = await prisma.warehouse.findUnique({ where: { id } });
    if (!warehouse) throw new NotFoundException('Warehouse not found');
    return warehouse;
  }

  async update(id: string, dto: UpdateWarehouseDto): Promise<Warehouse> {
    await this.findOne(id); // throws if not found
    return await prisma.warehouse.update({ where: { id }, data: { ...dto } });
  }

  async remove(id: string): Promise<{ deleted: boolean }> {
    await this.findOne(id); // throws if not found
    await prisma.warehouse.delete({ where: { id } });
    return { deleted: true };
  }

  async importWarehousesFromCsv(
    file: any,
  ): Promise<{ imported: number; warehouses: Warehouse[] }> {
    const AUTH_URL = process.env.AUTH_SERVICE_URL || 'http://localhost:3000';
    const csv = file.buffer.toString('utf-8');
    const records = parse(csv, {
      columns: true,
      delimiter: ';',
      skip_empty_lines: true,
      trim: true,
    });

    const warehouseCreateInputs: Prisma.WarehouseCreateManyInput[] = [];
    // const createdWarehouseIdentifiers: string[] = []; // Optional: for fetching created records later

    for (const row of records) {
      const warehouseIdFromCsv = String(row.id_almacen || '').trim();
      if (!warehouseIdFromCsv) {
        console.log('Skipping row due to empty or missing id_almacen:', row);
        continue;
      }

      // Departamento
      let departmentId: string | undefined;
      const departmentName = String(row.departamento || '').trim();
      if (departmentName) {
        try {
          let department = await prisma.department.findFirst({
            where: { name: departmentName },
          });
          if (!department) {
            department = await prisma.department.create({
              data: { name: departmentName },
            });
          }
          departmentId = department.id;
        } catch (error: any) {
          console.error(
            `Error processing department '${departmentName}' for warehouse ${warehouseIdFromCsv}: ${error.message}. Skipping this row.`,
          );
          continue;
        }
      } else {
        console.warn(
          `Warehouse import for ID ${warehouseIdFromCsv} skipped: Department name is empty.`,
        );
        continue;
      }

      // Ciudad
      let cityId: string | undefined;
      const cityName = String(row.ciudad || '').trim();
      const cityZipCode = String(row.codigo_postal || '').trim();
      if (cityName && departmentId) {
        // departmentId must be valid here
        try {
          let city = await prisma.city.findFirst({
            where: { name: cityName, departmentId: departmentId },
          });
          if (!city) {
            city = await prisma.city.create({
              data: {
                name: cityName,
                departmentId: departmentId,
                zipCodes: cityZipCode ? [cityZipCode] : [],
              },
            });
          }
          cityId = city.id;
        } catch (error: any) {
          console.error(
            `Error processing city '${cityName}' for warehouse ${warehouseIdFromCsv}: ${error.message}. Skipping this row.`,
          );
          continue;
        }
      } else {
        if (!departmentId) {
          console.warn(
            `Warehouse import for ID ${warehouseIdFromCsv} skipped: Department could not be processed.`,
          );
        } else {
          // departmentId is valid, but cityName is empty
          console.warn(
            `Warehouse import for ID ${warehouseIdFromCsv} skipped: City name is empty.`,
          );
        }
        continue;
      }

      // Gerente (usuario) via microservicio Authentication
      let managerId: string | undefined = undefined;
      const email = String(row.email || '').trim();
      const gerenteName = String(row.gerente || '').trim();

      // Process phone number to handle scientific notation and ensure it's a string
      const rawTelefonoInput = String(row.telefono || '').trim();
      let telefono = ''; // Final phone number string for API call and checks
      if (rawTelefonoInput) {
        const potentialNum = parseFloat(rawTelefonoInput.replace(',', '.'));
        if (!isNaN(potentialNum)) {
          // Convert scientific notation (e.g., 5.73E+11) to plain number string (e.g., "573000000000")
          telefono = potentialNum.toString();
        } else {
          // If not parseable as a float (e.g., contains letters not part of sci-notation, or already formatted like "123-456"),
          // use the raw (trimmed) input. The auth service will then perform its own validation.
          telefono = rawTelefonoInput;
        }
      }
      // Now 'telefono' is a plain number string, the original non-float string, or '' if the CSV field was empty.

      if (email && gerenteName && telefono) {
        try {
          // Attempt to find user
          try {
            const userRes = await axios.get(`${AUTH_URL}/api/v1/users`, {
              params: { email },
            });
            if (userRes.data?.user?._id) {
              managerId = userRes.data.user._id;
            }
          } catch (findError: any) {
            // User not found or other error (e.g., network), proceed to create if applicable
            if (findError.response?.status !== 404) {
              // Log if it's not a simple "not found"
              console.log(
                `Error finding user with email ${email} (warehouse ${warehouseIdFromCsv}): ${findError.message}. Attempting to create.`,
              );
            } else {
              console.log(
                `User with email ${email} not found (warehouse ${warehouseIdFromCsv}), attempting to create.`,
              );
            }
          }

          // If not found by previous step, try to create
          if (!managerId) {
            const nameParts = gerenteName
              .split(' ')
              .filter((part) => part.length > 0);
            const firstName = nameParts[0] || '';
            let lastName = nameParts.slice(1).join(' ');
            if (firstName && !lastName) lastName = firstName; // Fallback for single-word names

            if (!email || !lastName || !telefono || !firstName) {
              // Added firstName check
              console.error(
                `Validation failed for manager for warehouse ${warehouseIdFromCsv}: Email, FirstName, LastName, or PhoneNumber is missing. Email: '${email}', Name: '${gerenteName}', Phone: '${telefono}'`,
              );
            } else {
              const createUserData = {
                email,
                firstName,
                lastName,
                password: 'changeme',
                phoneNumber: telefono, // Use the processed telefono string
              };
              const createRes = await axios.post(
                `${AUTH_URL}/api/v1/users/register`,
                createUserData,
                { validateStatus: () => true },
              );

              if (
                createRes.status >= 200 &&
                createRes.status < 300 &&
                (createRes.data?.user?._id || createRes.data?.user?.id)
              ) {
                managerId =
                  createRes.data?.user?._id || createRes.data?.user?.id;
              } else {
                console.error(
                  `Error creating manager for ${email} (warehouse ${warehouseIdFromCsv}): ${createRes.status} - ${JSON.stringify(createRes.data)}`,
                );
              }
            }
          }
        } catch (processingError: any) {
          // Catch any unexpected errors during manager find/create logic
          console.error(
            `Unexpected error processing manager for ${email} (warehouse ${warehouseIdFromCsv}): ${processingError.message}`,
          );
        }
      } else {
        console.warn(
          `Manager details (email, gerente, or telefono) are missing for warehouse ID ${warehouseIdFromCsv}. Manager will not be created or assigned. Email: '${email}', Gerente: '${gerenteName}', Telefono: '${telefono}'`,
        );
      }

      if (!managerId) {
        console.error(
          `Warehouse import for ID ${warehouseIdFromCsv} skipped: Manager could not be obtained or created. Check previous logs for details.`,
        );
        continue; // Skip this warehouse row
      }

      // Estado
      let status: WarehouseStatus = WarehouseStatus.ACTIVE;
      const estadoCsv = String(row.estado || '')
        .toLowerCase()
        .trim();
      if (estadoCsv === 'inactivo') status = WarehouseStatus.INACTIVE;
      if (estadoCsv.startsWith('manten')) status = WarehouseStatus.MAINTENANCE;

      const warehouseInput: Prisma.WarehouseCreateManyInput = {
        id: warehouseIdFromCsv,
        name: String(row.nombre_almacen || '').trim(),
        address: String(row.direccion || '').trim(),
        cityId: cityId, // Ensured to be valid if we reach here
        managerId: managerId, // Ensured to be valid if we reach here
        capacityM2: parseFloat(
          String(row.capacidad_m2 || '0').replace(',', '.'),
        ),
        status,
        lat: parseFloat(String(row.latitud || '0').replace(',', '.')),
        long: parseFloat(String(row.longitud || '0').replace(',', '.')),
      };
      warehouseCreateInputs.push(warehouseInput);
      // createdWarehouseIdentifiers.push(warehouseIdFromCsv); // If needed later
    }

    if (warehouseCreateInputs.length > 0) {
      try {
        const createManyResult = await prisma.warehouse.createMany({
          data: warehouseCreateInputs,
          skipDuplicates: true, // This will skip if a warehouse with the same unique ID already exists
        });
        console.log(
          `Successfully imported ${createManyResult.count} warehouses.`,
        );
        // Note: createMany returns a count. The 'warehouses' array in the return will be empty.
        return { imported: createManyResult.count, warehouses: [] };
      } catch (error: any) {
        console.error('Error during bulk warehouse creation:', error.message);
        throw new Error(`Bulk warehouse import failed: ${error.message}`);
      }
    } else {
      console.log('No valid warehouse data to import.');
      return { imported: 0, warehouses: [] };
    }
  }

  // Returns warehouse info with city and department name
  async findWithLocation(id: string): Promise<any> {
    const warehouse = await prisma.warehouse.findUnique({
      where: { id },
      include: {
        city: {
          include: {
            departments: true,
          },
        },
      },
    });
    if (!warehouse) throw new NotFoundException('Warehouse not found');
    return {
      id: warehouse.id,
      name: warehouse.name,
      address: warehouse.address,
      lat: warehouse.lat,
      long: warehouse.long,
      city: warehouse.city?.name || null,
      department: warehouse.city?.departments?.name || null,
    };
  }
}
