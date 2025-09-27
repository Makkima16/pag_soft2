import {
  Injectable,
  Logger,
  BadRequestException,
  NotFoundException,
} from '@nestjs/common';
import {
  Prisma,
  DealerAssignment as PrismaDealerAssignment,
  Order as PrismaOrder, // eslint-disable-line @typescript-eslint/no-unused-vars
} from '../../generated/prisma/client'; // Adjusted import path
import { PrismaService } from '../prisma.service'; // Corrected path
import { CreateDealerAssignmentDto } from './dto/create-dealer-assignment.dto';
const PdfPrinter = require('pdfmake');
const pdfFonts = require('pdfmake/build/vfs_fonts.js');
PdfPrinter.prototype.vfs = pdfFonts;

import { TDocumentDefinitions } from 'pdfmake/interfaces';
import { HttpService } from '@nestjs/axios'; // Importar HttpService
import { firstValueFrom } from 'rxjs'; // Para usar con HttpService
import { io, Socket as SocketIoClient } from 'socket.io-client'; // Añadido para socket.io-client
import { URL } from 'url'; // Importar URL para parsear

const AUTH_SERVICE_URL =
  process.env.AUTH_SERVICE_URL || 'http://localhost:3000';

const GEOLOCATION_SERVICE_URL_ENV =
  process.env.GEOLOCATION_SERVICE_URL || 'http://localhost:3008'; // Asegúrate que el puerto es correcto

// Define the fields to select from the Order model
const orderSelectFields = {
  id: true,
  code: true,
  orderLocation: true,
  status: true, // Status of the Order itself
  customerEmail: true, // Added customerEmail
} as const; // Use 'as const' for stricter typing of the select object

// Type alias for DealerAssignment with selected Order fields
type DealerAssignmentWithOrder = Prisma.DealerAssignmentGetPayload<{
  include: { order: { select: typeof orderSelectFields } };
}>;

// Type for the included order, derived from the select
type IncludedOrder = Prisma.OrderGetPayload<{
  select: typeof orderSelectFields;
}>;

interface DealerLocation {
  userId: string;
  lat: number;
  lng: number;
  lastUpdate: number;
  // Optional: city and department might also come from geolocation service in the future
  // city?: string;
  // department?: string;
}

// Define a type for the dealer's information including location and operational area
interface ValidatedDealerInfo {
  isValid: boolean;
  id: string;
  city?: string;
  department?: string;
  lat?: number; // If available from onlineDealers list
  lng?: number; // If available from onlineDealers list
}

const GEOLOCATION_SERVICE_URL =
  process.env.GEOLOCATION_SERVICE_URL || 'http://localhost:3008'; // Asegúrate que el puerto es correcto

@Injectable()
export class DealerAssignmentService {
  private readonly logger = new Logger(DealerAssignmentService.name);
  private geolocationSocket: SocketIoClient;

  constructor(
    private prisma: PrismaService,
    private readonly httpService: HttpService, // Inyectar HttpService
  ) {
    this.connectToGeolocationService();
  }

  private connectToGeolocationService(): void {
    try {
      const parsedUrl = new URL(GEOLOCATION_SERVICE_URL_ENV);
      // Construir la URL base para Socket.IO (protocolo://host)
      const socketIoServerBaseUrl = `${parsedUrl.protocol}//${parsedUrl.host}`;
      const namespace = 'geolocation';
      // La URL de conexión para Socket.IO cliente es la URL base + / + namespace
      const connectionUrl = `${socketIoServerBaseUrl}/${namespace}`;

      this.logger.log(
        `Attempting to connect to Geolocation WebSocket at ${connectionUrl} (derived from ${GEOLOCATION_SERVICE_URL_ENV})`,
      );

      this.geolocationSocket = io(connectionUrl, {
        transports: ['websocket'],
        // Consider adding reconnection options if needed
        // e.g., reconnectionAttempts: 5, reconnectionDelay: 1000
      });

      this.geolocationSocket.on('connect', () => {
        this.logger.log(
          `Successfully connected to Geolocation Service via WebSocket at ${connectionUrl}`,
        );
      });

      this.geolocationSocket.on('disconnect', (reason) => {
        this.logger.warn(
          `Disconnected from Geolocation Service (${connectionUrl}): ${reason}`,
        );
        // Implementar lógica de reconexión si es necesario o deseado
      });

      this.geolocationSocket.on('connect_error', (error) => {
        this.logger.error(
          `Geolocation Service (${connectionUrl}) connection error: ${error.message}`,
          error.stack,
        );
      });

      // Escuchar la lista de repartidores online
      this.geolocationSocket.on(
        'onlineDealersList',
        (dealers: DealerLocation[]) => {
          this.logger.log(
            `Received online dealers list: ${dealers.length} dealers`,
          );
        },
      );
    } catch (error) {
      this.logger.error(
        `Failed to parse GEOLOCATION_SERVICE_URL_ENV ('${GEOLOCATION_SERVICE_URL_ENV}') or establish initial socket connection: ${error.message}`,
        error.stack,
      );
    }
  }

  private async getOnlineDealers(): Promise<DealerLocation[]> {
    return new Promise((resolve, reject) => {
      if (!this.geolocationSocket || !this.geolocationSocket.connected) {
        this.logger.warn(
          'Geolocation socket not connected. Attempting to reconnect or failing.',
        );
        return reject(new Error('Not connected to Geolocation Service'));
      }

      this.geolocationSocket.emit('getOnlineDealers');
      this.logger.log(
        'Requested online dealers list from Geolocation Service.',
      );

      const timeout = setTimeout(() => {
        this.logger.error('Timeout waiting for onlineDealersList event');
        reject(new Error('Timeout waiting for online dealers list'));
        this.geolocationSocket.off('onlineDealersList', listener); // Limpiar listener
      }, 10000); // 10 segundos de timeout

      const listener = (dealers: DealerLocation[]) => {
        clearTimeout(timeout);
        this.logger.log(
          `Received onlineDealersList event with ${dealers.length} dealers.`,
        );
        resolve(dealers);
        this.geolocationSocket.off('onlineDealersList', listener); // Limpiar listener después de recibir la respuesta
      };

      this.geolocationSocket.once('onlineDealersList', listener);
    });
  }

  // Función para calcular distancia (Haversine)
  private calculateDistance(
    lat1: number,
    lon1: number,
    lat2: number,
    lon2: number,
  ): number {
    const R = 6371; // Radio de la Tierra en km
    const dLat = this.deg2rad(lat2 - lat1);
    const dLon = this.deg2rad(lon2 - lon1);
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(this.deg2rad(lat1)) *
        Math.cos(this.deg2rad(lat2)) *
        Math.sin(dLon / 2) *
        Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    const distance = R * c; // Distancia en km
    return distance;
  }

  private deg2rad(deg: number): number {
    return deg * (Math.PI / 180);
  }

  async create(
    data: CreateDealerAssignmentDto,
    orderLocation?: {
      lat: number;
      lng: number;
      city: string;
      department: string;
    },
  ): Promise<DealerAssignmentWithOrder> {
    let finalDealerId = data.dealerId;

    if (orderLocation && !finalDealerId) {
      this.logger.log(
        `Attempting automatic assignment for order ${data.orderId} at location: ${orderLocation.city}, ${orderLocation.department}`,
      );
      try {
        const onlineDealers = await this.getOnlineDealers();
        this.logger.log(
          `Found ${onlineDealers.length} dealers online initially.`,
        );

        if (onlineDealers && onlineDealers.length > 0) {
          const suitableDealers: DealerLocation[] = [];
          for (const onlineDealer of onlineDealers) {
            this.logger.log(
              `Validating online dealer ${onlineDealer.userId} for area match...`,
            );
            const dealerInfo = await this.validateDealer(onlineDealer.userId);
            if (
              dealerInfo.isValid &&
              dealerInfo.city === orderLocation.city &&
              dealerInfo.department === orderLocation.department
            ) {
              this.logger.log(
                `Dealer ${onlineDealer.userId} is valid and operates in ${orderLocation.city}, ${orderLocation.department}. Adding to suitable list.`,
              );
              // Add lat/lng from onlineDealers to dealerInfo if not present, or ensure consistency
              suitableDealers.push({
                ...onlineDealer, // Contains lat, lng, lastUpdate from GeolocationService
                // city: dealerInfo.city, // Already confirmed by the condition
                // department: dealerInfo.department, // Already confirmed
              });
            } else {
              this.logger.log(
                `Dealer ${onlineDealer.userId} is not suitable. Valid: ${dealerInfo.isValid}, Area: ${dealerInfo.city}/${dealerInfo.department}`,
              );
            }
          }

          this.logger.log(
            `Found ${suitableDealers.length} suitable dealers in the same area.`,
          );

          if (suitableDealers.length > 0) {
            let closestDealer: DealerLocation | null = null;
            let minDistance = Infinity;

            for (const dealer of suitableDealers) {
              const distance = this.calculateDistance(
                orderLocation.lat,
                orderLocation.lng,
                dealer.lat, // lat/lng from GeolocationService
                dealer.lng, // lat/lng from GeolocationService
              );
              this.logger.log(
                `Calculated distance for dealer ${dealer.userId}: ${distance.toFixed(2)} km`,
              );
              if (distance < minDistance) {
                minDistance = distance;
                closestDealer = dealer;
              }
            }

            if (closestDealer) {
              finalDealerId = closestDealer.userId;
              this.logger.log(
                `Order ${data.orderId} automatically assigned to dealer ${finalDealerId} (distance: ${minDistance.toFixed(2)} km)`,
              );
            } else {
              this.logger.warn(
                `No suitable online dealer found in the same area for order ${data.orderId} after distance calculation (this shouldn't happen if suitableDealers was > 0).`,
              );
            }
          } else {
            this.logger.warn(
              `No online dealers found in the same city/department as order ${data.orderId} (${orderLocation.city}, ${orderLocation.department}) after validation with Auth service.`,
            );
          }
        } else {
          this.logger.warn(
            `No online dealers available for automatic assignment of order ${data.orderId}.`,
          );
        }
      } catch (error) {
        this.logger.error(
          `Error during automatic dealer assignment for order ${data.orderId}: ${error.message}`,
          error.stack, // Log stack for more details
        );
      }
    }

    // Si después de la lógica de auto-asignación (o si no aplicaba) no hay dealerId, y es mandatorio,
    // entonces lanzar un error. Si dealerId es opcional en la creación de la asignación, esto podría no ser necesario.
    if (!finalDealerId) {
      throw new BadRequestException(
        `Dealer ID is required for assignment, and automatic assignment failed or was not applicable for order ${data.orderId}.`,
      );
    }

    // Validación y conteo de asignaciones para el dealerId final
    const dealerValidationInfo = await this.validateDealer(finalDealerId);
    if (!dealerValidationInfo.isValid) {
      throw new BadRequestException(
        `Dealer with ID ${finalDealerId} is not valid or does not exist.`,
      );
    }

    // Verificar si el repartidor opera en el área del pedido (si aplica y la información está disponible)
    if (
      orderLocation &&
      dealerValidationInfo.city &&
      dealerValidationInfo.department &&
      (dealerValidationInfo.city !== orderLocation.city ||
        dealerValidationInfo.department !== orderLocation.department)
    ) {
      this.logger.warn(
        `Dealer ${finalDealerId} (${dealerValidationInfo.city}, ${dealerValidationInfo.department}) is being assigned to an order outside their primary operational area (${orderLocation.city}, ${orderLocation.department}).`,
      );
      // Dependiendo de las reglas de negocio, esto podría ser un error o solo una advertencia.
      // throw new BadRequestException(`Dealer ${finalDealerId} does not operate in the order's area.`);
    }

    const assignmentDate = new Date(data.date);
    const startDate = new Date(assignmentDate);
    startDate.setUTCHours(0, 0, 0, 0);
    const endDate = new Date(assignmentDate);
    endDate.setUTCHours(23, 59, 59, 999);

    const assignmentsCount = await this.prisma.dealerAssignment.count({
      where: {
        dealerId: finalDealerId,
        date: {
          gte: startDate,
          lte: endDate,
        },
      },
    });

    if (assignmentsCount >= 8) {
      this.logger.warn(
        `Dealer ${finalDealerId} already has ${assignmentsCount} assignments for ${assignmentDate.toISOString().split('T')[0]}. Max 8 allowed.`,
      );
      throw new BadRequestException(
        `El dealer ${finalDealerId} ya tiene ${assignmentsCount} pedidos asignados para la fecha ${assignmentDate.toISOString().split('T')[0]}. No se pueden asignar más de 8.`,
      );
    }

    return this.prisma.dealerAssignment.create({
      data: {
        ...data,
        date: assignmentDate,
        dealerId: finalDealerId, // Asegurarse de que el dealerId final se use aquí
      },
      include: { order: { select: orderSelectFields } },
    });
  }

  async findAll(): Promise<DealerAssignmentWithOrder[]> {
    return this.prisma.dealerAssignment.findMany({
      include: { order: { select: orderSelectFields } },
    });
  }

  async findOne(id: string): Promise<DealerAssignmentWithOrder | null> {
    const assignment = await this.prisma.dealerAssignment.findUnique({
      where: { id },
      include: { order: { select: orderSelectFields } },
    });
    if (!assignment) {
      throw new NotFoundException(`Asignación con ID ${id} no encontrada.`);
    }
    return assignment;
  }

  async update(
    id: string,
    data: Partial<CreateDealerAssignmentDto>,
  ): Promise<DealerAssignmentWithOrder> {
    const assignmentToUpdate = await this.prisma.dealerAssignment.findUnique({
      where: { id },
    });

    if (!assignmentToUpdate) {
      throw new NotFoundException(`Asignación con ID ${id} no encontrada.`);
    }

    const newDealerId = data.dealerId ?? assignmentToUpdate.dealerId;
    const newAssignmentDate = data.date
      ? new Date(data.date)
      : new Date(assignmentToUpdate.date);

    if (data.dealerId && data.dealerId !== assignmentToUpdate.dealerId) {
      const dealerExists = await this.validateDealer(data.dealerId);
      if (!dealerExists) {
        throw new BadRequestException(
          `El nuevo dealer con ID ${data.dealerId} no es válido o no tiene el rol adecuado.`,
        );
      }
    }

    const isDealerChanging = newDealerId !== assignmentToUpdate.dealerId;
    const isDateChanging =
      newAssignmentDate.toISOString().split('T')[0] !==
      new Date(assignmentToUpdate.date).toISOString().split('T')[0];

    if (isDealerChanging || isDateChanging) {
      const startDate = new Date(newAssignmentDate);
      startDate.setUTCHours(0, 0, 0, 0);
      const endDate = new Date(newAssignmentDate);
      endDate.setUTCHours(23, 59, 59, 999);

      const assignmentsCount = await this.prisma.dealerAssignment.count({
        where: {
          dealerId: newDealerId,
          date: {
            gte: startDate,
            lte: endDate,
          },
          NOT: {
            id: isDealerChanging || isDateChanging ? undefined : id,
          },
        },
      });

      if (assignmentsCount >= 8) {
        throw new BadRequestException(
          `El dealer ${newDealerId} ya tendría ${assignmentsCount + 1} pedidos asignados para la fecha ${newAssignmentDate.toISOString().split('T')[0]}. No se pueden asignar más de 8.`,
        );
      }
    }

    const updatePayload: Prisma.DealerAssignmentUpdateInput = {};
    if (data.dealerId !== undefined) updatePayload.dealerId = data.dealerId;
    if (data.orderId !== undefined) {
      updatePayload.order = { connect: { id: data.orderId } };
    }
    if (data.date !== undefined) updatePayload.date = new Date(data.date);
    if (data.status !== undefined) updatePayload.status = data.status;

    return this.prisma.dealerAssignment.update({
      where: { id },
      data: updatePayload,
      include: { order: { select: orderSelectFields } },
    });
  }

  async remove(id: string): Promise<PrismaDealerAssignment> {
    const assignmentExists = await this.prisma.dealerAssignment.findUnique({
      where: { id },
    });
    if (!assignmentExists) {
      throw new NotFoundException(`Asignación con ID ${id} no encontrada.`);
    }
    return this.prisma.dealerAssignment.delete({
      where: { id },
    });
  }

  public async validateDealer(dealerId: string): Promise<ValidatedDealerInfo> {
    const targetUrl = `${AUTH_SERVICE_URL}/api/v1/users/${dealerId}`; // Added /api/v1 prefix
    this.logger.log(`Validating dealer ${dealerId}. Target URL: ${targetUrl}`);

    try {
      const response = await firstValueFrom(
        this.httpService.get<{
          id: string;
          email: string;
          firstName?: string;
          lastName?: string;
          city?: string;
          department?: string;
          roleId?: string; // Expect roleId
          roleName?: string;
        }>(targetUrl),
      );

      this.logger.log(
        `Auth service response for dealer ${dealerId}: Status ${response.status}, Data: ${JSON.stringify(response.data)}`,
      );

      if (response.status === 200 && response.data) {
        const user = response.data;
        // Check if the user has a roleId
        const hasValidRole = user.roleId && user.roleId.trim() !== '';

        if (hasValidRole) {
          this.logger.log(
            `Dealer ${dealerId} validated successfully. User has a roleId. City: ${user.city}, Department: ${user.department}`,
          );
          return {
            isValid: true,
            id: dealerId,
            city: user.city,
            department: user.department,
          };
        }
        this.logger.warn(
          `Dealer ${dealerId} does not have a valid roleId. User's roleId: ${user.roleId}. User data: ${JSON.stringify(user)}`,
        );
        return { isValid: false, id: dealerId };
      }
      this.logger.warn(
        `Dealer ${dealerId} not found or invalid response structure from Auth service. Status: ${response.status}, Data: ${JSON.stringify(response.data)}`,
      );
      return { isValid: false, id: dealerId };
    } catch (error) {
      this.logger.error(
        `Error validating dealer ${dealerId} with Auth service at ${targetUrl}: ${error.message}`,
      );
      if (error.isAxiosError && error.response) {
        this.logger.error(
          `Auth service (Axios) responded with status: ${error.response.status}, Data: ${JSON.stringify(error.response.data)}`,
        );
      } else if (error.response) {
        // Handle cases where it might not be an AxiosError but has a response
        this.logger.error(
          `Auth service (Non-Axios) responded with status: ${error.response.status}, Data: ${JSON.stringify(error.response.data)}`,
        );
      } else {
        this.logger.error(`Error details: ${JSON.stringify(error)}`);
      }
      return { isValid: false, id: dealerId };
    }
  }

  async getAssignmentsByDealerAndDate(
    dealerId: string,
    targetDate: Date,
  ): Promise<DealerAssignmentWithOrder[]> {
    const startDate = new Date(targetDate);
    startDate.setUTCHours(0, 0, 0, 0);
    const endDate = new Date(targetDate);
    endDate.setUTCHours(23, 59, 59, 999);

    return this.prisma.dealerAssignment.findMany({
      where: {
        dealerId,
        date: {
          gte: startDate,
          lte: endDate,
        },
      },
      include: { order: { select: orderSelectFields } },
      orderBy: { date: 'asc' },
    });
  }

  async getTodaysAssignmentsByDealer(
    dealerId: string,
  ): Promise<DealerAssignmentWithOrder[]> {
    const today = new Date();
    return this.getAssignmentsByDealerAndDate(dealerId, today);
  }

  async generateTodaysAssignmentsPdf(dealerId: string): Promise<Buffer> {
    const assignments = await this.getTodaysAssignmentsByDealer(dealerId);
    if (assignments.length === 0) {
      throw new NotFoundException(
        `No hay asignaciones para el dealer ${dealerId} para el día de hoy.`,
      );
    }

    let dealerName = `Repartidor ID: ${dealerId}`;
    try {
      // Ensure the expected structure of the response matches what's being accessed.
      // If the auth service returns { name: string } directly instead of { user: { name: string } },
      // this needs to be adjusted. For now, assuming previous structure was intended.
      const dealerInfoResponse = await this.httpService.get<{
        user?: { name?: string };
        name?: string;
      }>(`${AUTH_SERVICE_URL}/api/v1/users/${dealerId}`);
      const dealerInfo = await firstValueFrom(dealerInfoResponse);

      // Check multiple possible locations for the name based on common API response patterns
      if (dealerInfo.data) {
        if (dealerInfo.data.user && dealerInfo.data.user.name) {
          dealerName = dealerInfo.data.user.name;
        } else if (dealerInfo.data.name) {
          // Fallback if name is directly on data
          dealerName = dealerInfo.data.name;
        }
      }
    } catch (error) {
      this.logger.warn(
        `Could not fetch dealer name for ${dealerId}: ${error.message}`,
      );
    }

    const fonts = {
      Roboto: {
        normal: Buffer.from(
          pdfFonts['Roboto-Regular.ttf'], // Changed: Use module-scoped pdfFonts
          'base64',
        ),
        bold: Buffer.from(
          pdfFonts['Roboto-Medium.ttf'], // Changed: Use module-scoped pdfFonts
          'base64',
        ),
      },
    };
    const printer = new PdfPrinter(fonts);

    const documentDefinition: TDocumentDefinitions = {
      content: [
        { text: `Hoja de Ruta - ${dealerName}`, style: 'header' },
        {
          text: `Fecha: ${new Date().toLocaleDateString()}`,
          style: 'subheader',
        },
        {
          table: {
            headerRows: 1,
            widths: ['auto', '20%', '*', '25%', 'auto', 'auto', 'auto'], // Adjusted widths for better fitting
            body: [
              [
                { text: 'Cód. Pedido', style: 'tableHeader' },
                { text: 'ID Pedido (FK)', style: 'tableHeader' },
                { text: 'Dirección', style: 'tableHeader' },
                { text: 'Email Cliente', style: 'tableHeader' }, // New column
                { text: 'Estado Pedido', style: 'tableHeader' }, // New column
                { text: 'Total', style: 'tableHeader' },
                { text: 'Estado Asign.', style: 'tableHeader' },
              ],
              // Cast to IncludedOrder for type safety if needed, though GetPayload should be fine
              ...(
                assignments as (Omit<
                  Prisma.DealerAssignmentGetPayload<{
                    include: { order: { select: typeof orderSelectFields } };
                  }>,
                  'order'
                > & { order: IncludedOrder | null })[]
              ).map((assignment) => [
                assignment.order?.code ?? 'N/A',
                assignment.orderId,
                assignment.order?.orderLocation ?? 'N/A',
                assignment.order?.customerEmail ?? 'N/A', // New data
                assignment.order?.status ?? 'N/A', // New data (Order status)
                'N/A', // Placeholder for totalAmount
                assignment.status, // Assignment status
              ]),
            ],
          },
        },
      ],
      styles: {
        header: { fontSize: 18, bold: true, margin: [0, 0, 0, 10] },
        subheader: { fontSize: 14, margin: [0, 0, 0, 10] },
        tableHeader: { bold: true, fontSize: 12, color: 'black' },
      },
      defaultStyle: { font: 'Roboto' },
    };

    const pdfDoc = printer.createPdfKitDocument(documentDefinition);

    return new Promise<Buffer>((resolve, reject) => {
      const chunks: Buffer[] = [];
      pdfDoc.on('data', (chunk) => chunks.push(chunk));
      pdfDoc.on('end', () => resolve(Buffer.concat(chunks)));
      pdfDoc.on('error', reject);
      pdfDoc.end();
    });
  }

  async generateTodaysAssignmentsExcel(dealerId: string): Promise<Buffer> {
    const assignments = await this.getTodaysAssignmentsByDealer(dealerId);
    if (assignments.length === 0) {
      throw new NotFoundException(
        `No hay asignaciones para el dealer ${dealerId} para el día de hoy.`,
      );
    }

    const ExcelJS = await import('exceljs');
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet('Asignaciones de Hoy');

    let dealerName = `Repartidor ID: ${dealerId}`;
    try {
      const dealerInfoResponse = await this.httpService.get<{
        user?: { name?: string }; // Adjusted to be optional as per previous fix
        name?: string; // Adjusted to be optional
      }>(`${AUTH_SERVICE_URL}/api/v1/users/${dealerId}`);
      const dealerInfo = await firstValueFrom(dealerInfoResponse);
      if (dealerInfo.data) {
        if (dealerInfo.data.user && dealerInfo.data.user.name) {
          dealerName = dealerInfo.data.user.name;
        } else if (dealerInfo.data.name) {
          dealerName = dealerInfo.data.name;
        }
      }
    } catch (error) {
      this.logger.warn(
        `Could not fetch dealer name for ${dealerId}: ${error.message}`,
      );
    }

    worksheet.addRow([`Hoja de Ruta - ${dealerName}`]);
    worksheet.addRow([`Fecha: ${new Date().toLocaleDateString()}`]);
    worksheet.addRow([]);

    worksheet.columns = [
      { header: 'Cód. Pedido', key: 'orderCode', width: 20 },
      { header: 'ID Pedido (FK)', key: 'orderIdentifier', width: 30 },
      { header: 'Dirección', key: 'address', width: 40 },
      { header: 'Email Cliente', key: 'customerEmail', width: 30 }, // New column
      { header: 'Estado Pedido', key: 'orderStatus', width: 20 }, // New column (Order status)
      { header: 'Total', key: 'total', width: 15 },
      { header: 'Estado Asignación', key: 'assignmentStatus', width: 20 },
      // Removed 'Estado Pedido (Incl.)' as it's now 'Estado Pedido'
    ];

    (
      assignments as (Omit<
        Prisma.DealerAssignmentGetPayload<{
          include: { order: { select: typeof orderSelectFields } };
        }>,
        'order'
      > & { order: IncludedOrder | null })[]
    ).forEach((assignment) => {
      worksheet.addRow({
        orderCode: assignment.order?.code ?? 'N/A',
        orderIdentifier: assignment.orderId,
        address: assignment.order?.orderLocation ?? 'N/A',
        customerEmail: assignment.order?.customerEmail ?? 'N/A', // New data
        orderStatus: assignment.order?.status ?? 'N/A', // New data (Order status)
        total: 'N/A', // Placeholder for totalAmount
        assignmentStatus: assignment.status, // Assignment status
      });
    });

    worksheet.getRow(4).font = { bold: true }; // Adjust row index if header rows change

    const buffer = await workbook.xlsx.writeBuffer();
    return buffer as unknown as Buffer; // Cast ExcelJS.Buffer to Node.js Buffer
  }

  /**
   * Calcula la ruta óptima para todos los pedidos asignados a un dealer para hoy.
   * Usa el warehouse del primer producto como origen y las direcciones de los pedidos como destinos.
   */
  async getOptimalRouteForDealer(dealerId: string) {
    // 1. Obtener todos los pedidos asignados al dealer para hoy
    const today = new Date();
    today.setUTCHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(today.getDate() + 1);

    const assignments = await this.prisma.dealerAssignment.findMany({
      where: {
        dealerId,
        date: {
          gte: today,
          lt: tomorrow,
        },
      },
      include: {
        order: { select: orderSelectFields },
      },
    });
    if (!assignments.length) {
      throw new NotFoundException(
        'No hay pedidos asignados a este repartidor para hoy.',
      );
    }

    // 2. Obtener los detalles de los pedidos (OrderDetail) y productos
    const orderIds = assignments.map((a) => a.orderId);
    const orderDetails = await this.prisma.orderDetail.findMany({
      where: { orderId: { in: orderIds } },
      select: { productId: true },
    });
    if (!orderDetails.length) {
      throw new NotFoundException(
        'No se encontraron productos para los pedidos.',
      );
    }

    // 3. Consultar a Inventory para obtener el warehouse del primer producto
    const firstProductId = orderDetails[0].productId;
    const inventoryUrl =
      process.env.INVENTORY_SERVICE_URL || 'http://localhost:3004';
    const productResp = await firstValueFrom(
      this.httpService.get(`${inventoryUrl}/product/${firstProductId}`),
    );
    const product = productResp.data;
    let warehouseId: string | undefined;
    if (product && product.warehouseId) {
      warehouseId = product.warehouseId;
    } else if (
      product &&
      Array.isArray(product._productToWarehouse) &&
      product._productToWarehouse.length > 0
    ) {
      warehouseId = product._productToWarehouse[0].warehouseId;
    } else if (
      product &&
      Array.isArray(product.warehouses) &&
      product.warehouses.length > 0
    ) {
      warehouseId = product.warehouses[0].id;
    }
    if (!warehouseId) {
      throw new NotFoundException('No se encontró warehouse para el producto.');
    }
    // Obtener datos del warehouse
    const warehouseResp = await firstValueFrom(
      this.httpService.get(`${inventoryUrl}/warehouse/${warehouseId}/location`),
    );
    const warehouse = warehouseResp.data;
    if (!warehouse) {
      throw new NotFoundException('No se encontró información del warehouse.');
    }

    // 4. Preparar origen y destinos robustos usando city/department si existen
    let origin: string;
    if (
      warehouse.city &&
      typeof warehouse.city === 'string' &&
      warehouse.city.trim() &&
      warehouse.department &&
      typeof warehouse.department === 'string' &&
      warehouse.department.trim()
    ) {
      origin = `${warehouse.city.trim()}, ${warehouse.department.trim()}`;
    } else if (
      typeof warehouse.address === 'string' &&
      warehouse.address.trim()
    ) {
      origin = warehouse.address.trim();
    } else {
      throw new NotFoundException(
        'No se encontró una ciudad/departamento válida para el warehouse.',
      );
    }

    // Destinos: direcciones de los pedidos
    let allLocations = assignments
      .map((a) => {
        const order = a.order as any;
        if (
          order.city &&
          typeof order.city.name === 'string' &&
          order.city.name.trim() &&
          order.city.department &&
          typeof order.city.department.name === 'string' &&
          order.city.department.name.trim()
        ) {
          return `${order.city.name.trim()}, ${order.city.department.name.trim()}`;
        } else if (
          typeof order.orderLocation === 'string' &&
          order.orderLocation.trim()
        ) {
          return order.orderLocation.trim();
        }
        return null;
      })
      .filter((loc) => typeof loc === 'string' && loc.trim().length > 0);
    if (!allLocations.length) {
      throw new NotFoundException('No hay ubicaciones de entrega válidas.');
    }

    // Agregar 'Colombia' por defecto si no está presente
    const ensureColombia = (address: string) =>
      /colombia/i.test(address) ? address : `${address}, Colombia`;
    origin = ensureColombia(origin);
    allLocations = allLocations.map(ensureColombia);

    // 5. Llamar a geolocation para calcular la ruta óptima
    const geoUrl =
      process.env.GEOLOCATION_SERVICE_URL || 'http://localhost:3008';
    let routeResp;
    try {
      let geoPayload: any;
      if (allLocations.length === 1) {
        geoPayload = {
          origin,
          destination: allLocations[0],
        };
      } else {
        const waypoints = allLocations
          .slice(0, -1)
          .filter((w) => typeof w === 'string' && w.trim().length > 0);
        geoPayload = {
          origin,
          destination: allLocations[allLocations.length - 1],
          ...(waypoints.length > 0 ? { waypoints } : {}),
        };
      }
      this.logger.log(
        `Enviando payload a geolocation: ${JSON.stringify(geoPayload)}`,
      );
      routeResp = await firstValueFrom(
        this.httpService.post(
          `${geoUrl}/geolocation/route-waypoints`,
          geoPayload,
        ),
      );
      return routeResp.data;
    } catch (error) {
      this.logger.error(
        `Error al calcular la ruta óptima con el servicio de geolocalización: ${error.message}`,
        error.stack,
      );
      if (error.response && error.response.data) {
        this.logger.error(
          `Respuesta del servicio de geolocalización: ${JSON.stringify(error.response.data)}`,
        );
      }
      throw new BadRequestException(
        'No se pudo calcular la ruta óptima. Intente más tarde o contacte a soporte.',
      );
    }
  }
}
